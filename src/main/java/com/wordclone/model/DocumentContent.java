package com.wordclone.model;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class DocumentContent {
    private List<Paragraph> paragraphs;
    private List<Paragraph> header;  // Header content (paragraphs)
    private List<Paragraph> footer;  // Footer content (paragraphs)
    private PageLayout pageLayout;  // Page size, margins, orientation

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Paragraph {
        private String type;  // "text" or "table"
        private List<Run> runs;  // for text paragraphs
        private String alignment;
        private int indentation;
        private String listType;  // "ordered", "bullet", or null
        private int listLevel;    // 0, 1, 2, ... for nested lists
        private double lineSpacing;  // 1.0 (single), 1.5, 2.0 (double), etc.
        private Table table;  // for table paragraphs (when type = "table")
        private String style;  // Paragraph style: "Heading1", "Heading2", ..., "Normal", etc.
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Table {
        private List<TableRow> rows;
        private int borderWidth;  // in twips (20 twips = 1 pt)
        private String borderColor;  // hex color
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class TableRow {
        private List<TableCell> cells;
        private int height;  // in twips (optional, 0 = auto)
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class TableCell {
        private List<Paragraph> paragraphs;  // cell content
        private int colSpan;  // for merged cells (default 1)
        private int rowSpan;  // for merged cells (default 1)
        private String backgroundColor;  // hex color
        private int width;  // in twips (optional, 0 = auto)
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Run {
        private String text;
        private boolean bold;
        private boolean italic;
        private boolean underline;
        private boolean strike;
        private String fontFamily;
        private int fontSize;
        private String color;
        private String backgroundColor;

        // Image support
        @com.fasterxml.jackson.annotation.JsonProperty("image")
        private boolean isImage;  // true if this run contains an image
        private String imageData;  // base64 encoded image data
        private int imageWidth;    // width in EMUs (English Metric Units)
        private int imageHeight;   // height in EMUs
        private String imageType;  // "png", "jpg", "jpeg", "gif", etc.

        // Hyperlink support
        private String link;  // URL for hyperlink, null if not a link
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class PageLayout {
        private int pageWidth;      // in twips (20 twips = 1 pt, 1440 twips = 1 inch)
        private int pageHeight;     // in twips
        private int marginTop;      // in twips
        private int marginBottom;   // in twips
        private int marginLeft;     // in twips
        private int marginRight;    // in twips
        private String orientation; // "portrait" or "landscape"
    }
}
