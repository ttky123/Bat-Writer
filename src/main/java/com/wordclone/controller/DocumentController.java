package com.wordclone.controller;

import com.wordclone.model.DocumentContent;
import com.wordclone.service.DocxService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;

@Slf4j
@RestController
@RequestMapping("/api/document")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class DocumentController {

    private final DocxService docxService;

    /**
     * Upload and parse DOCX file
     */
    @PostMapping("/upload")
    public ResponseEntity<DocumentContent> uploadDocument(@RequestParam("file") MultipartFile file) {
        try {
            log.info("Uploading document: {}", file.getOriginalFilename());

            if (!file.getOriginalFilename().endsWith(".docx")) {
                return ResponseEntity.badRequest().build();
            }

            DocumentContent content = docxService.readDocx(file.getInputStream());
            return ResponseEntity.ok(content);

        } catch (IOException e) {
            log.error("Error uploading document", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    /**
     * Convert JSON content to DOCX and download
     */
    @PostMapping("/download")
    public ResponseEntity<byte[]> downloadDocument(@RequestBody DocumentContent content,
                                                     @RequestParam(value = "filename", defaultValue = "document.docx") String filename) {
        try {
            log.info("Downloading document: {}", filename);

            byte[] docxBytes = docxService.writeDocx(content);

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_OCTET_STREAM);
            headers.setContentDispositionFormData("attachment", filename);
            headers.setContentLength(docxBytes.length);

            return new ResponseEntity<>(docxBytes, headers, HttpStatus.OK);

        } catch (IOException e) {
            log.error("Error downloading document", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    /**
     * Create a new blank document
     */
    @GetMapping("/new")
    public ResponseEntity<DocumentContent> createNewDocument() {
        log.info("Creating new blank document");
        DocumentContent content = docxService.createBlankDocument();
        return ResponseEntity.ok(content);
    }

    /**
     * Health check endpoint
     */
    @GetMapping("/health")
    public ResponseEntity<String> health() {
        return ResponseEntity.ok("OK");
    }
}
