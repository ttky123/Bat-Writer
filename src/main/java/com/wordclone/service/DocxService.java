package com.wordclone.service;

import com.wordclone.model.DocumentContent;
import org.apache.poi.xwpf.usermodel.*;
import org.openxmlformats.schemas.wordprocessingml.x2006.main.CTRPr;
import org.openxmlformats.schemas.wordprocessingml.x2006.main.STHighlightColor;
import org.apache.poi.xwpf.usermodel.IBody;
import org.apache.poi.wp.usermodel.HeaderFooterType;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.math.BigInteger;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

public class DocxService {

    /**
     * Read DOCX file and convert to JSON structure
     */
    public DocumentContent readDocx(InputStream inputStream) throws IOException {
        List<DocumentContent.Paragraph> paragraphs = new ArrayList<>();
        List<DocumentContent.Paragraph> header = new ArrayList<>();
        List<DocumentContent.Paragraph> footer = new ArrayList<>();
        DocumentContent.PageLayout pageLayout = null;

        try (XWPFDocument document = new XWPFDocument(inputStream)) {
            int documentDefaultFontSize = 11; // Document-wide fallback default

            // Process body elements (paragraphs and tables) in order
            for (IBodyElement element : document.getBodyElements()) {
                if (element instanceof XWPFParagraph) {
                    XWPFParagraph para = (XWPFParagraph) element;
                    paragraphs.add(readParagraph(para, document, documentDefaultFontSize));
                } else if (element instanceof XWPFTable) {
                    XWPFTable table = (XWPFTable) element;
                    paragraphs.add(readTable(table, document, documentDefaultFontSize));
                }
            }

            // Read headers (default header)
            List<XWPFHeader> headers = document.getHeaderList();
            if (!headers.isEmpty()) {
                // Use the first header (DEFAULT header)
                XWPFHeader xwpfHeader = headers.get(0);
                for (IBodyElement element : xwpfHeader.getBodyElements()) {
                    if (element instanceof XWPFParagraph) {
                        header.add(readParagraph((XWPFParagraph) element, document, documentDefaultFontSize));
                    } else if (element instanceof XWPFTable) {
                        header.add(readTable((XWPFTable) element, document, documentDefaultFontSize));
                    }
                }
            }

            // Read footers (default footer)
            List<XWPFFooter> footers = document.getFooterList();
            if (!footers.isEmpty()) {
                // Use the first footer (DEFAULT footer)
                XWPFFooter xwpfFooter = footers.get(0);
                for (IBodyElement element : xwpfFooter.getBodyElements()) {
                    if (element instanceof XWPFParagraph) {
                        footer.add(readParagraph((XWPFParagraph) element, document, documentDefaultFontSize));
                    } else if (element instanceof XWPFTable) {
                        footer.add(readTable((XWPFTable) element, document, documentDefaultFontSize));
                    }
                }
            }

            // Read page layout settings
            pageLayout = readPageLayout(document);
        }

        DocumentContent content = new DocumentContent();
        content.setParagraphs(paragraphs);
        content.setHeader(header);
        content.setFooter(footer);
        content.setPageLayout(pageLayout);
        return content;
    }

    /**
     * Read page layout settings (size, margins, orientation)
     */
    private DocumentContent.PageLayout readPageLayout(XWPFDocument document) {
        DocumentContent.PageLayout pageLayout = new DocumentContent.PageLayout();

        // Default values (A4, portrait, 1 inch margins)
        int pageWidth = 11906;   // A4 width in twips (8.27 inches * 1440 twips/inch)
        int pageHeight = 16838;  // A4 height in twips (11.69 inches * 1440 twips/inch)
        int marginTop = 1440;    // 1 inch in twips
        int marginBottom = 1440;
        int marginLeft = 1440;
        int marginRight = 1440;
        String orientation = "portrait";

        try {
            // Get section properties from document
            org.openxmlformats.schemas.wordprocessingml.x2006.main.CTDocument1 ctDocument = document.getDocument();
            if (ctDocument != null && ctDocument.getBody() != null && ctDocument.getBody().getSectPr() != null) {
                org.openxmlformats.schemas.wordprocessingml.x2006.main.CTSectPr sectPr = ctDocument.getBody().getSectPr();

                // Read page size
                if (sectPr.getPgSz() != null) {
                    org.openxmlformats.schemas.wordprocessingml.x2006.main.CTPageSz pgSz = sectPr.getPgSz();
                    if (pgSz.getW() != null) {
                        pageWidth = ((BigInteger) pgSz.getW()).intValue();
                    }
                    if (pgSz.getH() != null) {
                        pageHeight = ((BigInteger) pgSz.getH()).intValue();
                    }
                    // Check orientation
                    if (pgSz.getOrient() != null) {
                        orientation = pgSz.getOrient().toString().toLowerCase();
                    }
                }

                // Read margins
                if (sectPr.getPgMar() != null) {
                    org.openxmlformats.schemas.wordprocessingml.x2006.main.CTPageMar pgMar = sectPr.getPgMar();
                    if (pgMar.getTop() != null) {
                        marginTop = ((BigInteger) pgMar.getTop()).intValue();
                    }
                    if (pgMar.getBottom() != null) {
                        marginBottom = ((BigInteger) pgMar.getBottom()).intValue();
                    }
                    if (pgMar.getLeft() != null) {
                        marginLeft = ((BigInteger) pgMar.getLeft()).intValue();
                    }
                    if (pgMar.getRight() != null) {
                        marginRight = ((BigInteger) pgMar.getRight()).intValue();
                    }
                }
            }
        } catch (Exception e) {
            // Use defaults if reading fails
            System.err.println("Failed to read page layout: " + e.getMessage());
        }

        pageLayout.setPageWidth(pageWidth);
        pageLayout.setPageHeight(pageHeight);
        pageLayout.setMarginTop(marginTop);
        pageLayout.setMarginBottom(marginBottom);
        pageLayout.setMarginLeft(marginLeft);
        pageLayout.setMarginRight(marginRight);
        pageLayout.setOrientation(orientation);

        return pageLayout;
    }

    /**
     * Read a single paragraph from DOCX
     */
    private DocumentContent.Paragraph readParagraph(XWPFParagraph para, XWPFDocument document, int documentDefaultFontSize) {
        List<DocumentContent.Run> runs = new ArrayList<>();

        // Try to get font size from THIS paragraph's style
        int paragraphDefaultFontSize = documentDefaultFontSize;

                // Read font size from paragraph style (each paragraph may have different style)
                try {
                    String styleId = para.getStyle();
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
                                }
                            }

                            // Try szCs (complex script - for Asian languages) if sz not found
                            if (paragraphDefaultFontSize == documentDefaultFontSize && rPr.sizeOfSzCsArray() > 0) {
                                Object szCsObj = rPr.getSzCsArray(0).getVal();
                                if (szCsObj instanceof BigInteger) {
                                    int styleFontSize = ((BigInteger) szCsObj).intValue() / 2;
                                    paragraphDefaultFontSize = styleFontSize;
                                }
                            }
                        }
                    }
                } catch (Exception e) {
                    // Ignore style reading errors
                }

                // If paragraph style didn't specify a font size, try to get from first run in this paragraph
                if (paragraphDefaultFontSize == documentDefaultFontSize) {
                    for (XWPFRun scanRun : para.getRuns()) {
                        int scanFontSize = scanRun.getFontSize();
                        if (scanFontSize > 0) {
                            paragraphDefaultFontSize = scanFontSize;
                            break;
                        }
                    }
                }

                for (XWPFRun run : para.getRuns()) {
                    DocumentContent.Run docRun = new DocumentContent.Run();

                    // Check for embedded images first
                    List<XWPFPicture> pictures = run.getEmbeddedPictures();
                    if (pictures != null && !pictures.isEmpty()) {
                        // This run contains an image
                        XWPFPicture picture = pictures.get(0); // Take first image
                        XWPFPictureData pictureData = picture.getPictureData();

                        try {
                            // Encode image as base64
                            byte[] imageBytes = pictureData.getData();
                            String base64Image = java.util.Base64.getEncoder().encodeToString(imageBytes);

                            System.err.println("📷 Found image: type=" + pictureData.suggestFileExtension() +
                                             ", size=" + imageBytes.length + " bytes");

                            docRun.setImage(true);
                            docRun.setImageData(base64Image);
                            docRun.setImageType(pictureData.suggestFileExtension());

                            // Get image dimensions from picture
                            // POI stores dimensions in EMUs (English Metric Units)
                            // 1 EMU = 1/914400 inch, 1 inch = 914400 EMUs
                            try {
                                org.openxmlformats.schemas.drawingml.x2006.picture.CTPicture ctPicture = picture.getCTPicture();
                                if (ctPicture != null && ctPicture.getSpPr() != null &&
                                    ctPicture.getSpPr().getXfrm() != null &&
                                    ctPicture.getSpPr().getXfrm().getExt() != null) {
                                    long cx = ctPicture.getSpPr().getXfrm().getExt().getCx();
                                    long cy = ctPicture.getSpPr().getXfrm().getExt().getCy();
                                    docRun.setImageWidth((int) cx);
                                    docRun.setImageHeight((int) cy);
                                }
                            } catch (Exception e) {
                                // Couldn't get dimensions, use defaults
                                docRun.setImageWidth(914400 * 2); // 2 inches default
                                docRun.setImageHeight(914400 * 2);
                            }

                            docRun.setText(""); // No text for image runs
                        } catch (Exception e) {
                            // Failed to read image, skip this run
                            System.err.println("Failed to read image: " + e.getMessage());
                            continue;
                        }
                    } else {
                        // Regular text run
                        String text = run.getText(0);
                        if (text == null) {
                            continue; // Skip empty runs
                        }

                        docRun.setImage(false);
                        docRun.setText(text);
                        docRun.setBold(run.isBold());
                        docRun.setItalic(run.isItalic());
                        docRun.setUnderline(run.getUnderline() != UnderlinePatterns.NONE);
                        docRun.setStrike(run.isStrikeThrough());

                        // Check for hyperlink - simplified (POI doesn't have easy hyperlink reading API)
                        // For now, we'll skip hyperlink reading and only support writing
                        String hyperlinkUrl = null;
                        // TODO: Implement hyperlink reading using CTHyperlink parsing

                        docRun.setLink(hyperlinkUrl);

                        // Font settings
                        String fontFamily = run.getFontFamily();
                        docRun.setFontFamily(fontFamily != null ? fontFamily : "Calibri");

                        // Get font size - try multiple methods for compatibility with different DOCX formats
                        int fontSize = -1;

                        // Method 1: Try getFontSize()
                        try {
                            fontSize = run.getFontSize();
                        } catch (Exception e) {
                            // Ignore
                        }

                        // Method 2: Try getFontSizeAsDouble()
                        if (fontSize <= 0) {
                            try {
                                Double fontSizeDouble = run.getFontSizeAsDouble();
                                if (fontSizeDouble != null && fontSizeDouble > 0) {
                                    fontSize = fontSizeDouble.intValue();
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
                                    }
                                }
                            } catch (Exception e) {
                                // Ignore
                            }
                        }

                        // Use paragraph default if no explicit font size found
                        int finalFontSize = fontSize > 0 ? fontSize : paragraphDefaultFontSize;
                        docRun.setFontSize(finalFontSize);

                        // Color
                        String color = run.getColor();
                        docRun.setColor(color != null ? "#" + color : "#000000");

                        // Background color (highlight)
                        STHighlightColor.Enum highlight = run.getTextHighlightColor();
                        docRun.setBackgroundColor(highlight != null ? highlight.toString() : "");
                    }

                    // Add run (text or image) to the list
                    runs.add(docRun);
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

                // List information
                String listType = null;
                int listLevel = 0;

                BigInteger numID = para.getNumID();
                if (numID != null) {
                    // This paragraph is part of a list
                    BigInteger ilvl = para.getNumIlvl();
                    if (ilvl != null) {
                        listLevel = ilvl.intValue();
                    }

                    // Determine if it's ordered or bullet by checking numbering format
                    try {
                        XWPFNum num = document.getNumbering().getNum(numID);
                        if (num != null && num.getCTNum().getAbstractNumId() != null) {
                            BigInteger abstractNumId = num.getCTNum().getAbstractNumId().getVal();
                            XWPFAbstractNum abstractNum = document.getNumbering().getAbstractNum(abstractNumId);

                            if (abstractNum != null && abstractNum.getCTAbstractNum() != null) {
                                org.openxmlformats.schemas.wordprocessingml.x2006.main.CTAbstractNum ctAbstractNum =
                                    abstractNum.getCTAbstractNum();

                                if (ctAbstractNum.getLvlArray() != null && listLevel < ctAbstractNum.getLvlArray().length) {
                                    org.openxmlformats.schemas.wordprocessingml.x2006.main.CTLvl lvl =
                                        ctAbstractNum.getLvlArray(listLevel);

                                    if (lvl != null && lvl.getNumFmt() != null) {
                                        String numFmt = lvl.getNumFmt().getVal().toString();
                                        // If numFmt is "bullet" or contains bullet-related format, it's a bullet list
                                        if (numFmt.equals("bullet") || numFmt.equals("none")) {
                                            listType = "bullet";
                                        } else {
                                            // decimal, lowerLetter, upperLetter, lowerRoman, upperRoman, etc.
                                            listType = "ordered";
                                        }
                                    }
                                }
                            }
                        }
                    } catch (Exception e) {
                        // If we can't determine the type, default to bullet
                        listType = "bullet";
                    }
                }

                docParagraph.setListType(listType);
                docParagraph.setListLevel(listLevel);

                // Line spacing (convert from LINE units to multiplier)
                // In DOCX, line spacing is stored as 240 units = 1.0 line spacing
                // So: 240 = 1.0, 360 = 1.5, 480 = 2.0, etc.
                double lineSpacing = 1.0; // Default single spacing
                try {
                    // Try to get line spacing from paragraph
                    // getSpacingBetween() returns int in some POI versions, double in others
                    double spacingBetween = (double) para.getSpacingBetween();
                    if (spacingBetween > 0) {
                        // Convert from 240-based units to multiplier (e.g., 240 -> 1.0, 360 -> 1.5)
                        lineSpacing = spacingBetween / 240.0;
                    }
                } catch (Exception e) {
                    // If line spacing is not set, use default 1.0
                }
        docParagraph.setLineSpacing(lineSpacing);

        // Read paragraph style
        String styleId = para.getStyle();
        docParagraph.setStyle(styleId);  // Can be "Heading1", "Heading2", "Normal", etc.

        // Set type as text paragraph
        docParagraph.setType("text");
        docParagraph.setTable(null);

        return docParagraph;
    }

    /**
     * Read a table from DOCX
     */
    private DocumentContent.Paragraph readTable(XWPFTable xwpfTable, XWPFDocument document, int documentDefaultFontSize) {
        DocumentContent.Table table = new DocumentContent.Table();
        List<DocumentContent.TableRow> rows = new ArrayList<>();

        // Read table properties
        int borderWidth = 4; // Default border width (4 twips = 0.2pt)
        String borderColor = "000000"; // Default black

        // Try to read border settings from first row/cell (simplified)
        try {
            if (xwpfTable.getNumberOfRows() > 0) {
                XWPFTableRow firstRow = xwpfTable.getRow(0);
                if (firstRow.getTableCells().size() > 0) {
                    // Border info can be read from CTTblPr, but it's complex
                    // For simplicity, use defaults
                }
            }
        } catch (Exception e) {
            // Use defaults
        }

        table.setBorderWidth(borderWidth);
        table.setBorderColor(borderColor);

        // First pass: Read all cells and track their structure
        List<List<XWPFTableCell>> allXwpfCells = new ArrayList<>();
        for (XWPFTableRow xwpfRow : xwpfTable.getRows()) {
            allXwpfCells.add(xwpfRow.getTableCells());
        }

        // Track which cells are the start of a vertical merge (vMerge="restart")
        Map<String, Integer> vMergeStarts = new HashMap<>();  // key: "rowIndex_colIndex", value: rowspan

        // Calculate rowspans for vertically merged cells
        for (int rowIdx = 0; rowIdx < allXwpfCells.size(); rowIdx++) {
            List<XWPFTableCell> rowCells = allXwpfCells.get(rowIdx);
            for (int colIdx = 0; colIdx < rowCells.size(); colIdx++) {
                XWPFTableCell xwpfCell = rowCells.get(colIdx);
                try {
                    if (xwpfCell.getCTTc() != null && xwpfCell.getCTTc().getTcPr() != null) {
                        if (xwpfCell.getCTTc().getTcPr().getVMerge() != null) {
                            String vMergeVal = xwpfCell.getCTTc().getTcPr().getVMerge().getVal() != null ?
                                    xwpfCell.getCTTc().getTcPr().getVMerge().getVal().toString() : "continue";

                            if ("restart".equals(vMergeVal)) {
                                // This is the start of a vertical merge
                                // Count how many cells below continue the merge
                                int rowSpan = 1;
                                for (int nextRow = rowIdx + 1; nextRow < allXwpfCells.size(); nextRow++) {
                                    if (colIdx < allXwpfCells.get(nextRow).size()) {
                                        XWPFTableCell nextCell = allXwpfCells.get(nextRow).get(colIdx);
                                        if (nextCell.getCTTc() != null && nextCell.getCTTc().getTcPr() != null &&
                                            nextCell.getCTTc().getTcPr().getVMerge() != null) {
                                            String nextVMerge = nextCell.getCTTc().getTcPr().getVMerge().getVal() != null ?
                                                    nextCell.getCTTc().getTcPr().getVMerge().getVal().toString() : "continue";
                                            if ("continue".equals(nextVMerge) || nextVMerge.isEmpty()) {
                                                rowSpan++;
                                            } else {
                                                break;
                                            }
                                        } else {
                                            break;
                                        }
                                    } else {
                                        break;
                                    }
                                }
                                vMergeStarts.put(rowIdx + "_" + colIdx, rowSpan);
                                System.err.println("📊 Found vMerge restart at row=" + rowIdx + " col=" + colIdx + " rowSpan=" + rowSpan);
                            }
                        }
                    }
                } catch (Exception e) {
                    // Ignore vMerge errors
                }
            }
        }

        // Second pass: Read each row and cell with proper rowspan values
        for (int rowIdx = 0; rowIdx < xwpfTable.getRows().size(); rowIdx++) {
            XWPFTableRow xwpfRow = xwpfTable.getRows().get(rowIdx);
            DocumentContent.TableRow row = new DocumentContent.TableRow();
            List<DocumentContent.TableCell> cells = new ArrayList<>();

            // Row height (optional)
            int rowHeight = 0;
            try {
                if (xwpfRow.getHeight() > 0) {
                    rowHeight = xwpfRow.getHeight();
                }
            } catch (Exception e) {
                // Height not set
            }
            row.setHeight(rowHeight);

            // Read each cell
            for (int colIdx = 0; colIdx < xwpfRow.getTableCells().size(); colIdx++) {
                XWPFTableCell xwpfCell = xwpfRow.getTableCells().get(colIdx);
                DocumentContent.TableCell cell = new DocumentContent.TableCell();
                List<DocumentContent.Paragraph> cellParagraphs = new ArrayList<>();

                // Read all paragraphs in the cell
                for (XWPFParagraph para : xwpfCell.getParagraphs()) {
                    cellParagraphs.add(readParagraph(para, document, documentDefaultFontSize));
                }

                if (cellParagraphs.isEmpty()) {
                    // Add empty paragraph if cell is empty
                    DocumentContent.Paragraph emptyPara = new DocumentContent.Paragraph();
                    emptyPara.setType("text");
                    emptyPara.setRuns(new ArrayList<>());
                    emptyPara.setAlignment("LEFT");
                    emptyPara.setIndentation(0);
                    emptyPara.setListType(null);
                    emptyPara.setListLevel(0);
                    emptyPara.setLineSpacing(1.0);
                    emptyPara.setTable(null);
                    cellParagraphs.add(emptyPara);
                }

                cell.setParagraphs(cellParagraphs);

                // Cell span (merged cells)
                // POI uses getGridSpan() for column span
                int colSpan = 1;
                try {
                    if (xwpfCell.getCTTc() != null && xwpfCell.getCTTc().getTcPr() != null) {
                        if (xwpfCell.getCTTc().getTcPr().getGridSpan() != null) {
                            colSpan = xwpfCell.getCTTc().getTcPr().getGridSpan().getVal().intValue();
                        }
                    }
                } catch (Exception e) {
                    // Default to 1
                }
                cell.setColSpan(colSpan);

                // Row span from vMerge calculation
                String cellKey = rowIdx + "_" + colIdx;
                int rowSpan = vMergeStarts.getOrDefault(cellKey, 1);
                cell.setRowSpan(rowSpan);

                // Background color
                String bgColor = "";
                try {
                    if (xwpfCell.getColor() != null) {
                        bgColor = xwpfCell.getColor();
                    }
                } catch (Exception e) {
                    // No background color
                }
                cell.setBackgroundColor(bgColor);

                // Cell width
                int cellWidth = 0;
                try {
                    if (xwpfCell.getWidth() > 0) {
                        cellWidth = xwpfCell.getWidth();
                    }
                } catch (Exception e) {
                    // Width not set
                }
                cell.setWidth(cellWidth);

                cells.add(cell);
            }

            row.setCells(cells);
            rows.add(row);
        }

        table.setRows(rows);

        // Create a "table paragraph" wrapper
        DocumentContent.Paragraph tableParagraph = new DocumentContent.Paragraph();
        tableParagraph.setType("table");
        tableParagraph.setTable(table);
        tableParagraph.setRuns(null);
        tableParagraph.setAlignment(null);
        tableParagraph.setIndentation(0);
        tableParagraph.setListType(null);
        tableParagraph.setListLevel(0);
        tableParagraph.setLineSpacing(1.0);
        tableParagraph.setStyle(null);

        return tableParagraph;
    }

    /**
     * Write JSON structure to DOCX file
     */
    public byte[] writeDocx(DocumentContent content) throws IOException {
        XWPFDocument document = new XWPFDocument();

        // Pre-create numbering definitions for lists
        BigInteger orderedNumId = null;
        BigInteger bulletNumId = null;

        for (DocumentContent.Paragraph docParagraph : content.getParagraphs()) {
            // Check if this is a table or a text paragraph
            if ("table".equals(docParagraph.getType()) && docParagraph.getTable() != null) {
                // Write table
                writeTable(document, docParagraph.getTable());
                continue;
            }

            // Write text paragraph
            XWPFParagraph paragraph = document.createParagraph();

            // Set paragraph style (Heading1, Heading2, Normal, etc.)
            if (docParagraph.getStyle() != null && !docParagraph.getStyle().isEmpty()) {
                paragraph.setStyle(docParagraph.getStyle());
            }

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

            // Set list formatting
            if (docParagraph.getListType() != null && !docParagraph.getListType().isEmpty()) {
                try {
                    if (document.getNumbering() == null) {
                        document.createNumbering();
                    }

                    BigInteger numId;
                    if (docParagraph.getListType().equals("ordered")) {
                        if (orderedNumId == null) {
                            // Create ordered list numbering
                            XWPFAbstractNum abstractNum = new XWPFAbstractNum(
                                org.openxmlformats.schemas.wordprocessingml.x2006.main.CTAbstractNum.Factory.newInstance()
                            );
                            // Configure for decimal numbering (9 levels)
                            for (int i = 0; i < 9; i++) {
                                org.openxmlformats.schemas.wordprocessingml.x2006.main.CTLvl lvl =
                                    abstractNum.getCTAbstractNum().addNewLvl();
                                lvl.addNewNumFmt().setVal(
                                    org.openxmlformats.schemas.wordprocessingml.x2006.main.STNumberFormat.DECIMAL
                                );
                                lvl.addNewLvlText().setVal("%" + (i + 1) + ".");
                                lvl.addNewStart().setVal(BigInteger.ONE);
                            }
                            BigInteger abstractNumId = document.getNumbering().addAbstractNum(abstractNum);
                            orderedNumId = document.getNumbering().addNum(abstractNumId);
                        }
                        numId = orderedNumId;
                    } else {
                        if (bulletNumId == null) {
                            // Create bullet list numbering
                            XWPFAbstractNum abstractNum = new XWPFAbstractNum(
                                org.openxmlformats.schemas.wordprocessingml.x2006.main.CTAbstractNum.Factory.newInstance()
                            );
                            // Configure for bullets (9 levels)
                            for (int i = 0; i < 9; i++) {
                                org.openxmlformats.schemas.wordprocessingml.x2006.main.CTLvl lvl =
                                    abstractNum.getCTAbstractNum().addNewLvl();
                                lvl.addNewNumFmt().setVal(
                                    org.openxmlformats.schemas.wordprocessingml.x2006.main.STNumberFormat.BULLET
                                );
                                lvl.addNewLvlText().setVal("•");
                            }
                            BigInteger abstractNumId = document.getNumbering().addAbstractNum(abstractNum);
                            bulletNumId = document.getNumbering().addNum(abstractNumId);
                        }
                        numId = bulletNumId;
                    }

                    paragraph.setNumID(numId);
                    paragraph.getCTP().getPPr().getNumPr().addNewIlvl().setVal(
                        BigInteger.valueOf(docParagraph.getListLevel())
                    );
                } catch (Exception e) {
                    // If numbering fails, just skip it
                    System.err.println("Failed to set list formatting: " + e.getMessage());
                }
            }

            // Set line spacing
            // Convert multiplier to 240-based units (1.0 -> 240, 1.5 -> 360, 2.0 -> 480)
            if (docParagraph.getLineSpacing() > 0) {
                int spacingValue = (int) (docParagraph.getLineSpacing() * 240);
                paragraph.setSpacingBetween(spacingValue);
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

        // Write header
        if (content.getHeader() != null && !content.getHeader().isEmpty()) {
            try {
                // Create header directly on document (POI 5.x API)
                // HeaderFooterType is in org.apache.poi.wp.usermodel package
                XWPFHeader xwpfHeader = document.createHeader(HeaderFooterType.DEFAULT);
                writeHeaderFooterContent(xwpfHeader, content.getHeader(), document);
            } catch (Exception e) {
                System.err.println("Failed to write header: " + e.getMessage());
            }
        }

        // Write footer
        if (content.getFooter() != null && !content.getFooter().isEmpty()) {
            try {
                // Create footer directly on document (POI 5.x API)
                // HeaderFooterType is in org.apache.poi.wp.usermodel package
                XWPFFooter xwpfFooter = document.createFooter(HeaderFooterType.DEFAULT);
                writeHeaderFooterContent(xwpfFooter, content.getFooter(), document);
            } catch (Exception e) {
                System.err.println("Failed to write footer: " + e.getMessage());
            }
        }

        // Write page layout settings
        if (content.getPageLayout() != null) {
            try {
                writePageLayout(document, content.getPageLayout());
            } catch (Exception e) {
                System.err.println("Failed to write page layout: " + e.getMessage());
            }
        }

        ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
        document.write(outputStream);
        document.close();

        return outputStream.toByteArray();
    }

    /**
     * Write a table to DOCX document
     */
    private void writeTable(XWPFDocument document, DocumentContent.Table table) {
        if (table == null || table.getRows() == null || table.getRows().isEmpty()) {
            return;
        }

        // Create table with rows and columns
        int numRows = table.getRows().size();
        int numCols = table.getRows().get(0).getCells().size();
        XWPFTable xwpfTable = document.createTable(numRows, numCols);

        // Set table borders (simplified)
        // Border width and color can be set through CTTblPr, but it's complex
        // For now, use default borders

        // Process each row
        for (int rowIdx = 0; rowIdx < table.getRows().size(); rowIdx++) {
            DocumentContent.TableRow docRow = table.getRows().get(rowIdx);
            XWPFTableRow xwpfRow = xwpfTable.getRow(rowIdx);

            // Set row height if specified
            if (docRow.getHeight() > 0) {
                xwpfRow.setHeight(docRow.getHeight());
            }

            // Process each cell
            for (int colIdx = 0; colIdx < docRow.getCells().size(); colIdx++) {
                DocumentContent.TableCell docCell = docRow.getCells().get(colIdx);
                XWPFTableCell xwpfCell;

                // Get or create cell
                if (colIdx < xwpfRow.getTableCells().size()) {
                    xwpfCell = xwpfRow.getCell(colIdx);
                } else {
                    xwpfCell = xwpfRow.createCell();
                }

                // Clear existing paragraphs in cell
                while (xwpfCell.getParagraphs().size() > 0) {
                    xwpfCell.removeParagraph(0);
                }

                // Add cell content (paragraphs)
                if (docCell.getParagraphs() != null && !docCell.getParagraphs().isEmpty()) {
                    for (DocumentContent.Paragraph docPara : docCell.getParagraphs()) {
                        XWPFParagraph cellPara = xwpfCell.addParagraph();
                        writeParagraphContent(cellPara, docPara);
                    }
                } else {
                    // Add empty paragraph if cell is empty
                    xwpfCell.addParagraph();
                }

                // Set cell background color
                if (docCell.getBackgroundColor() != null && !docCell.getBackgroundColor().isEmpty()) {
                    xwpfCell.setColor(docCell.getBackgroundColor());
                }

                // Set cell width if specified
                if (docCell.getWidth() > 0) {
                    xwpfCell.setWidth(String.valueOf(docCell.getWidth()));
                }

                // Set column span (merged cells)
                if (docCell.getColSpan() > 1) {
                    try {
                        if (xwpfCell.getCTTc().getTcPr() == null) {
                            xwpfCell.getCTTc().addNewTcPr();
                        }
                        xwpfCell.getCTTc().getTcPr().addNewGridSpan().setVal(BigInteger.valueOf(docCell.getColSpan()));
                    } catch (Exception e) {
                        // Failed to set grid span
                    }
                }

                // Note: Row span is more complex in POI, skipping for now
            }
        }
    }

    /**
     * Write paragraph content (text, formatting) to an existing XWPFParagraph
     */
    private void writeParagraphContent(XWPFParagraph paragraph, DocumentContent.Paragraph docParagraph) {
        // Set paragraph style
        if (docParagraph.getStyle() != null && !docParagraph.getStyle().isEmpty()) {
            paragraph.setStyle(docParagraph.getStyle());
        }

        // Set alignment
        try {
            if (docParagraph.getAlignment() != null) {
                ParagraphAlignment alignment = ParagraphAlignment.valueOf(docParagraph.getAlignment().toUpperCase());
                paragraph.setAlignment(alignment);
            }
        } catch (Exception e) {
            paragraph.setAlignment(ParagraphAlignment.LEFT);
        }

        // Set indentation
        if (docParagraph.getIndentation() > 0) {
            paragraph.setIndentationLeft(docParagraph.getIndentation() * 20);
        }

        // Set line spacing
        if (docParagraph.getLineSpacing() > 0) {
            int spacingValue = (int) (docParagraph.getLineSpacing() * 240);
            paragraph.setSpacingBetween(spacingValue);
        }

        // Add runs
        if (docParagraph.getRuns() != null) {
            for (DocumentContent.Run docRun : docParagraph.getRuns()) {
                XWPFRun run = paragraph.createRun();

                // Check if this is an image run
                if (docRun.isImage() && docRun.getImageData() != null && !docRun.getImageData().isEmpty()) {
                    try {
                        // Decode base64 image data
                        byte[] imageBytes = java.util.Base64.getDecoder().decode(docRun.getImageData());

                        // Determine picture type from file extension
                        String imageType = docRun.getImageType();
                        int pictureType = XWPFDocument.PICTURE_TYPE_PNG; // Default
                        if (imageType != null) {
                            imageType = imageType.toLowerCase();
                            switch (imageType) {
                                case "jpg":
                                case "jpeg":
                                    pictureType = XWPFDocument.PICTURE_TYPE_JPEG;
                                    break;
                                case "png":
                                    pictureType = XWPFDocument.PICTURE_TYPE_PNG;
                                    break;
                                case "gif":
                                    pictureType = XWPFDocument.PICTURE_TYPE_GIF;
                                    break;
                                case "bmp":
                                    pictureType = XWPFDocument.PICTURE_TYPE_BMP;
                                    break;
                                default:
                                    pictureType = XWPFDocument.PICTURE_TYPE_PNG;
                            }
                        }

                        // Add picture to run
                        // Convert EMUs to pixels for addPicture (approximate conversion)
                        // 1 inch = 914400 EMUs, 1 inch = 96 pixels (screen DPI)
                        int widthPixels = (int) (docRun.getImageWidth() * 96.0 / 914400.0);
                        int heightPixels = (int) (docRun.getImageHeight() * 96.0 / 914400.0);

                        java.io.ByteArrayInputStream bis = new java.io.ByteArrayInputStream(imageBytes);
                        run.addPicture(bis, pictureType, "image." + imageType,
                                      docRun.getImageWidth(), docRun.getImageHeight());
                        bis.close();
                    } catch (Exception e) {
                        // Failed to add image, add error text instead
                        run.setText("[Image: " + e.getMessage() + "]");
                        System.err.println("Failed to write image: " + e.getMessage());
                    }
                } else {
                    // Regular text run (with possible hyperlink)

                    // Check if this is a hyperlink
                    if (docRun.getLink() != null && !docRun.getLink().isEmpty()) {
                        try {
                            // Create hyperlink - POI's createHyperlinkRun is complex
                            // We'll use a simpler approach: create a hyperlink using the paragraph
                            String linkText = docRun.getText();
                            String linkUrl = docRun.getLink();

                            // Create hyperlink using XWPFHyperlinkRun
                            // Use the standard hyperlink relationship type
                            String rId = paragraph.getDocument().getPackagePart()
                                .addExternalRelationship(linkUrl,
                                    "http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink").getId();

                            // Set hyperlink through CTHyperlink
                            org.openxmlformats.schemas.wordprocessingml.x2006.main.CTHyperlink ctHyperlink =
                                paragraph.getCTP().addNewHyperlink();
                            ctHyperlink.setId(rId);

                            // Create run within hyperlink
                            org.openxmlformats.schemas.wordprocessingml.x2006.main.CTR ctRun = ctHyperlink.addNewR();
                            org.openxmlformats.schemas.wordprocessingml.x2006.main.CTText ctText = ctRun.addNewT();
                            ctText.setStringValue(linkText);

                            // Apply text formatting to the hyperlink run
                            org.openxmlformats.schemas.wordprocessingml.x2006.main.CTRPr rPr = ctRun.addNewRPr();

                            if (docRun.isBold()) {
                                rPr.addNewB().setVal(true);
                            }
                            if (docRun.isItalic()) {
                                rPr.addNewI().setVal(true);
                            }
                            if (docRun.isUnderline()) {
                                rPr.addNewU().setVal(org.openxmlformats.schemas.wordprocessingml.x2006.main.STUnderline.SINGLE);
                            }

                            // Font settings
                            rPr.addNewRFonts().setAscii(docRun.getFontFamily());
                            rPr.addNewSz().setVal(BigInteger.valueOf(docRun.getFontSize() * 2));  // half-points

                            // Skip creating regular run since we created hyperlink run
                            continue;
                        } catch (Exception e) {
                            // Failed to create hyperlink, fall through to regular text
                            System.err.println("Failed to create hyperlink: " + e.getMessage());
                        }
                    }

                    // Regular text run (no hyperlink)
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

                    // Color
                    String color = docRun.getColor();
                    if (color != null && color.startsWith("#")) {
                        color = color.substring(1);
                    }
                    if (color != null && !color.isEmpty()) {
                        run.setColor(color);
                    }

                    // Background color
                    String bgColor = docRun.getBackgroundColor();
                    if (bgColor != null && !bgColor.isEmpty()) {
                        try {
                            STHighlightColor.Enum highlightColor = STHighlightColor.Enum.forString(bgColor);
                            run.setTextHighlightColor(highlightColor.toString());
                        } catch (Exception e) {
                            // Invalid highlight color
                        }
                    }
                }
            }
        }
    }

    /**
     * Write header or footer content (paragraphs and tables)
     */
    private void writeHeaderFooterContent(XWPFHeaderFooter headerFooter, List<DocumentContent.Paragraph> paragraphs, XWPFDocument document) {
        if (paragraphs == null || paragraphs.isEmpty()) {
            return;
        }

        for (DocumentContent.Paragraph docParagraph : paragraphs) {
            // Check if this is a table or a text paragraph
            if ("table".equals(docParagraph.getType()) && docParagraph.getTable() != null) {
                // Write table to header/footer
                // Note: XWPFHeaderFooter implements IBody which supports createTable()
                DocumentContent.Table table = docParagraph.getTable();
                if (table.getRows() != null && !table.getRows().isEmpty()) {
                    int numRows = table.getRows().size();
                    int numCols = table.getRows().get(0).getCells().size();
                    XWPFTable xwpfTable = headerFooter.createTable(numRows, numCols);

                    // Process table rows (simplified version)
                    for (int rowIdx = 0; rowIdx < table.getRows().size(); rowIdx++) {
                        DocumentContent.TableRow docRow = table.getRows().get(rowIdx);
                        XWPFTableRow xwpfRow = xwpfTable.getRow(rowIdx);

                        for (int colIdx = 0; colIdx < docRow.getCells().size() && colIdx < xwpfRow.getTableCells().size(); colIdx++) {
                            DocumentContent.TableCell docCell = docRow.getCells().get(colIdx);
                            XWPFTableCell xwpfCell = xwpfRow.getCell(colIdx);

                            // Clear existing paragraphs
                            while (xwpfCell.getParagraphs().size() > 0) {
                                xwpfCell.removeParagraph(0);
                            }

                            // Add cell content
                            if (docCell.getParagraphs() != null && !docCell.getParagraphs().isEmpty()) {
                                for (DocumentContent.Paragraph docPara : docCell.getParagraphs()) {
                                    XWPFParagraph cellPara = xwpfCell.addParagraph();
                                    writeParagraphContent(cellPara, docPara);
                                }
                            } else {
                                xwpfCell.addParagraph();
                            }
                        }
                    }
                }
                continue;
            }

            // Write text paragraph
            XWPFParagraph paragraph = headerFooter.createParagraph();
            writeParagraphContent(paragraph, docParagraph);
        }
    }

    /**
     * Write page layout settings (size, margins, orientation)
     */
    private void writePageLayout(XWPFDocument document, DocumentContent.PageLayout pageLayout) {
        try {
            // Get or create section properties
            org.openxmlformats.schemas.wordprocessingml.x2006.main.CTDocument1 ctDocument = document.getDocument();
            if (ctDocument == null || ctDocument.getBody() == null) {
                return;
            }

            org.openxmlformats.schemas.wordprocessingml.x2006.main.CTBody body = ctDocument.getBody();
            org.openxmlformats.schemas.wordprocessingml.x2006.main.CTSectPr sectPr = body.isSetSectPr() ?
                body.getSectPr() : body.addNewSectPr();

            // Set page size
            org.openxmlformats.schemas.wordprocessingml.x2006.main.CTPageSz pgSz = sectPr.isSetPgSz() ?
                sectPr.getPgSz() : sectPr.addNewPgSz();
            pgSz.setW(BigInteger.valueOf(pageLayout.getPageWidth()));
            pgSz.setH(BigInteger.valueOf(pageLayout.getPageHeight()));

            // Set orientation
            if ("landscape".equalsIgnoreCase(pageLayout.getOrientation())) {
                pgSz.setOrient(org.openxmlformats.schemas.wordprocessingml.x2006.main.STPageOrientation.LANDSCAPE);
            } else {
                pgSz.setOrient(org.openxmlformats.schemas.wordprocessingml.x2006.main.STPageOrientation.PORTRAIT);
            }

            // Set margins
            org.openxmlformats.schemas.wordprocessingml.x2006.main.CTPageMar pgMar = sectPr.isSetPgMar() ?
                sectPr.getPgMar() : sectPr.addNewPgMar();
            pgMar.setTop(BigInteger.valueOf(pageLayout.getMarginTop()));
            pgMar.setBottom(BigInteger.valueOf(pageLayout.getMarginBottom()));
            pgMar.setLeft(BigInteger.valueOf(pageLayout.getMarginLeft()));
            pgMar.setRight(BigInteger.valueOf(pageLayout.getMarginRight()));

            // Set header and footer margins (reasonable defaults)
            pgMar.setHeader(BigInteger.valueOf(720));  // 0.5 inch
            pgMar.setFooter(BigInteger.valueOf(720));  // 0.5 inch
        } catch (Exception e) {
            System.err.println("Failed to write page layout: " + e.getMessage());
        }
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
        run.setImage(false);
        run.setImageData(null);
        run.setImageWidth(0);
        run.setImageHeight(0);
        run.setImageType(null);
        run.setLink(null);

        runs.add(run);
        paragraph.setRuns(runs);
        paragraph.setType("text");
        paragraph.setAlignment("LEFT");
        paragraph.setIndentation(0);
        paragraph.setListType(null);
        paragraph.setListLevel(0);
        paragraph.setLineSpacing(1.0);
        paragraph.setTable(null);
        paragraph.setStyle(null);

        paragraphs.add(paragraph);
        content.setParagraphs(paragraphs);
        content.setHeader(null);
        content.setFooter(null);

        // Set default page layout (A4, portrait, 1 inch margins)
        DocumentContent.PageLayout pageLayout = new DocumentContent.PageLayout();
        pageLayout.setPageWidth(11906);   // A4 width (8.27 inches)
        pageLayout.setPageHeight(16838);  // A4 height (11.69 inches)
        pageLayout.setMarginTop(1440);    // 1 inch
        pageLayout.setMarginBottom(1440);
        pageLayout.setMarginLeft(1440);
        pageLayout.setMarginRight(1440);
        pageLayout.setOrientation("portrait");
        content.setPageLayout(pageLayout);

        return content;
    }
}
