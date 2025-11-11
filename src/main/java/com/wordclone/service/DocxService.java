package com.wordclone.service;

import com.wordclone.model.DocumentContent;
import org.apache.poi.xwpf.usermodel.*;
import org.openxmlformats.schemas.wordprocessingml.x2006.main.CTRPr;
import org.openxmlformats.schemas.wordprocessingml.x2006.main.STHighlightColor;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.math.BigInteger;
import java.util.ArrayList;
import java.util.List;

public class DocxService {

    /**
     * Read DOCX file and convert to JSON structure
     */
    public DocumentContent readDocx(InputStream inputStream) throws IOException {
        List<DocumentContent.Paragraph> paragraphs = new ArrayList<>();

        try (XWPFDocument document = new XWPFDocument(inputStream)) {
            // Get document default font size by scanning first paragraph
            int documentDefaultFontSize = 11; // Fallback default
            boolean foundDefaultFontSize = false;

            for (XWPFParagraph para : document.getParagraphs()) {
                List<DocumentContent.Run> runs = new ArrayList<>();

                // Try to get font size from paragraph style or first run
                int paragraphDefaultFontSize = documentDefaultFontSize;

                // First, try to get from paragraph style
                if (!foundDefaultFontSize) {
                    try {
                        String styleId = para.getStyle();
                        System.err.println("Paragraph style ID: " + styleId);

                        if (styleId != null && document.getStyles() != null) {
                            XWPFStyle style = document.getStyles().getStyle(styleId);
                            if (style != null && style.getCTStyle() != null &&
                                style.getCTStyle().getRPr() != null) {
                                CTRPr rPr = style.getCTStyle().getRPr();

                                // Try sz (normal font size)
                                if (rPr.sizeOfSzArray() > 0) {
                                    Object szObj = rPr.getSzArray(0).getVal();
                                    if (szObj instanceof BigInteger) {
                                        int styleFontSize = ((BigInteger) szObj).intValue() / 2;
                                        paragraphDefaultFontSize = styleFontSize;
                                        documentDefaultFontSize = styleFontSize;
                                        foundDefaultFontSize = true;
                                        System.err.println("Found font size from paragraph style: " + styleFontSize);
                                    }
                                }

                                // Try szCs (complex script)
                                if (!foundDefaultFontSize && rPr.sizeOfSzCsArray() > 0) {
                                    Object szCsObj = rPr.getSzCsArray(0).getVal();
                                    if (szCsObj instanceof BigInteger) {
                                        int styleFontSize = ((BigInteger) szCsObj).intValue() / 2;
                                        paragraphDefaultFontSize = styleFontSize;
                                        documentDefaultFontSize = styleFontSize;
                                        foundDefaultFontSize = true;
                                        System.err.println("Found font size from paragraph style (szCs): " + styleFontSize);
                                    }
                                }
                            }
                        }
                    } catch (Exception e) {
                        System.err.println("Error reading paragraph style: " + e.getMessage());
                    }
                }

                // If not found in style, try first run
                if (!foundDefaultFontSize) {
                    for (XWPFRun scanRun : para.getRuns()) {
                        int scanFontSize = scanRun.getFontSize();
                        if (scanFontSize > 0) {
                            paragraphDefaultFontSize = scanFontSize;
                            documentDefaultFontSize = scanFontSize;
                            foundDefaultFontSize = true;
                            System.err.println("Found document default font size from run: " + scanFontSize);
                            break;
                        }
                    }
                }

                for (XWPFRun run : para.getRuns()) {
                    String text = run.getText(0);
                    if (text != null) {
                        DocumentContent.Run docRun = new DocumentContent.Run();
                        docRun.setText(text);
                        docRun.setBold(run.isBold());
                        docRun.setItalic(run.isItalic());
                        docRun.setUnderline(run.getUnderline() != UnderlinePatterns.NONE);
                        docRun.setStrike(run.isStrikeThrough());

                        // Font settings
                        String fontFamily = run.getFontFamily();
                        docRun.setFontFamily(fontFamily != null ? fontFamily : "Calibri");

                        // Get font size - try multiple methods for compatibility with different DOCX formats
                        int fontSize = -1;
                        String fontSizeMethod = "none";

                        // Method 1: Try getFontSize()
                        try {
                            fontSize = run.getFontSize();
                            if (fontSize > 0) fontSizeMethod = "getFontSize";
                        } catch (Exception e) {
                            // Ignore
                        }

                        // Method 2: Try getFontSizeAsDouble()
                        if (fontSize <= 0) {
                            try {
                                Double fontSizeDouble = run.getFontSizeAsDouble();
                                if (fontSizeDouble != null && fontSizeDouble > 0) {
                                    fontSize = fontSizeDouble.intValue();
                                    fontSizeMethod = "getFontSizeAsDouble";
                                }
                            } catch (Exception e) {
                                // Ignore
                            }
                        }

                        // Method 3: Try direct access to CTR sz (underlying XML object)
                        if (fontSize <= 0) {
                            try {
                                CTRPr rPr = run.getCTR().getRPr();
                                if (rPr != null && rPr.sizeOfSzArray() > 0) {
                                    // sz is in half-points, so divide by 2
                                    Object szValueObj = rPr.getSzArray(0).getVal();
                                    if (szValueObj instanceof BigInteger) {
                                        fontSize = ((BigInteger) szValueObj).intValue() / 2;
                                        fontSizeMethod = "CTR.getSzArray";
                                    }
                                }
                            } catch (Exception e) {
                                // Ignore
                            }
                        }

                        // Method 4: Try szCs (Complex Script - for Asian/Korean text)
                        if (fontSize <= 0) {
                            try {
                                CTRPr rPr = run.getCTR().getRPr();
                                if (rPr != null && rPr.sizeOfSzCsArray() > 0) {
                                    // szCs is in half-points, so divide by 2
                                    Object szCsValueObj = rPr.getSzCsArray(0).getVal();
                                    if (szCsValueObj instanceof BigInteger) {
                                        fontSize = ((BigInteger) szCsValueObj).intValue() / 2;
                                        fontSizeMethod = "CTR.getSzCsArray";
                                    }
                                }
                            } catch (Exception e) {
                                // Ignore
                            }
                        }

                        int finalFontSize = fontSize > 0 ? fontSize : paragraphDefaultFontSize;
                        docRun.setFontSize(finalFontSize);

                        // Debug logging
                        if (text != null && text.length() > 0) {
                            System.err.println("DEBUG: text='" + text.substring(0, Math.min(20, text.length())) +
                                "' fontSize=" + finalFontSize + " (method=" + fontSizeMethod +
                                ", raw=" + fontSize + ", paraDefault=" + paragraphDefaultFontSize + ")");

                            // Additional debug: check what's in rPr
                            try {
                                CTRPr rPr = run.getCTR().getRPr();
                                if (rPr != null) {
                                    System.err.println("  -> rPr exists: szArray=" + rPr.sizeOfSzArray() +
                                        ", szCsArray=" + rPr.sizeOfSzCsArray());
                                } else {
                                    System.err.println("  -> rPr is null");
                                }
                            } catch (Exception e) {
                                System.err.println("  -> Error checking rPr: " + e.getMessage());
                            }
                        }

                        // Color
                        String color = run.getColor();
                        docRun.setColor(color != null ? "#" + color : "#000000");

                        // Background color (highlight)
                        STHighlightColor.Enum highlight = run.getTextHighlightColor();
                        docRun.setBackgroundColor(highlight != null ? highlight.toString() : "");

                        runs.add(docRun);
                    }
                }

                // Paragraph properties
                DocumentContent.Paragraph docParagraph = new DocumentContent.Paragraph();
                docParagraph.setRuns(runs);

                // Alignment
                ParagraphAlignment alignment = para.getAlignment();
                docParagraph.setAlignment(alignment != null ? alignment.name() : "LEFT");

                // Indentation (in twips, convert to pixels)
                int indentation = para.getIndentationLeft();
                docParagraph.setIndentation(indentation / 20); // Convert twips to points

                paragraphs.add(docParagraph);
            }
        }

        DocumentContent content = new DocumentContent();
        content.setParagraphs(paragraphs);
        return content;
    }

    /**
     * Write JSON structure to DOCX file
     */
    public byte[] writeDocx(DocumentContent content) throws IOException {
        XWPFDocument document = new XWPFDocument();

        for (DocumentContent.Paragraph docParagraph : content.getParagraphs()) {
            XWPFParagraph paragraph = document.createParagraph();

            // Set alignment
            try {
                ParagraphAlignment alignment = ParagraphAlignment.valueOf(docParagraph.getAlignment().toUpperCase());
                paragraph.setAlignment(alignment);
            } catch (Exception e) {
                paragraph.setAlignment(ParagraphAlignment.LEFT);
            }

            // Set indentation
            if (docParagraph.getIndentation() > 0) {
                paragraph.setIndentationLeft(docParagraph.getIndentation() * 20); // Convert points to twips
            }

            // Add runs
            for (DocumentContent.Run docRun : docParagraph.getRuns()) {
                XWPFRun run = paragraph.createRun();
                run.setText(docRun.getText());
                run.setBold(docRun.isBold());
                run.setItalic(docRun.isItalic());

                if (docRun.isUnderline()) {
                    run.setUnderline(UnderlinePatterns.SINGLE);
                }

                if (docRun.isStrike()) {
                    run.setStrikeThrough(true);
                }

                // Font settings
                run.setFontFamily(docRun.getFontFamily());
                run.setFontSize(docRun.getFontSize());

                // Color (remove # prefix if present)
                String color = docRun.getColor();
                if (color != null && color.startsWith("#")) {
                    color = color.substring(1);
                }
                if (color != null && !color.isEmpty()) {
                    run.setColor(color);
                }

                // Background color (highlight)
                String bgColor = docRun.getBackgroundColor();
                if (bgColor != null && !bgColor.isEmpty()) {
                    try {
                        STHighlightColor.Enum highlightColor = STHighlightColor.Enum.forString(bgColor);
                        run.setTextHighlightColor(highlightColor.toString());
                    } catch (Exception e) {
                        // Invalid highlight color, skip
                    }
                }
            }
        }

        ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
        document.write(outputStream);
        document.close();

        return outputStream.toByteArray();
    }

    /**
     * Create a blank document
     */
    public DocumentContent createBlankDocument() {
        DocumentContent content = new DocumentContent();
        List<DocumentContent.Paragraph> paragraphs = new ArrayList<>();

        // Add one empty paragraph
        DocumentContent.Paragraph paragraph = new DocumentContent.Paragraph();
        List<DocumentContent.Run> runs = new ArrayList<>();

        DocumentContent.Run run = new DocumentContent.Run();
        run.setText("");
        run.setBold(false);
        run.setItalic(false);
        run.setUnderline(false);
        run.setStrike(false);
        run.setFontFamily("Calibri");
        run.setFontSize(11);
        run.setColor("#000000");
        run.setBackgroundColor("");

        runs.add(run);
        paragraph.setRuns(runs);
        paragraph.setAlignment("LEFT");
        paragraph.setIndentation(0);

        paragraphs.add(paragraph);
        content.setParagraphs(paragraphs);

        return content;
    }
}
