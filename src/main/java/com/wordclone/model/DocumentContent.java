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

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Paragraph {
        private List<Run> runs;
        private String alignment;
        private int indentation;
        private String listType;  // "ordered", "bullet", or null
        private int listLevel;    // 0, 1, 2, ... for nested lists
        private double lineSpacing;  // 1.0 (single), 1.5, 2.0 (double), etc.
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
    }
}
