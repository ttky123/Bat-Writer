package com.wordclone;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.wordclone.model.DocumentContent;
import com.wordclone.model.IpcMessage;
import com.wordclone.service.DocxService;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.util.Base64;

/**
 * Main application that communicates via stdin/stdout
 * No network dependencies - pure IPC
 */
public class WordCloneApp {

    private static final ObjectMapper objectMapper = new ObjectMapper();
    private static final DocxService docxService = new DocxService();

    public static void main(String[] args) {
        try (BufferedReader reader = new BufferedReader(new InputStreamReader(System.in))) {

            // Signal ready
            sendResponse(IpcMessage.Response.success(null, "ready", "Application started"));

            String line;
            while ((line = reader.readLine()) != null) {
                try {
                    processCommand(line);
                } catch (Exception e) {
                    sendResponse(IpcMessage.Response.error("Error processing command: " + e.getMessage()));
                }
            }

        } catch (Exception e) {
            System.err.println("Fatal error: " + e.getMessage());
            System.exit(1);
        }
    }

    private static void processCommand(String jsonInput) {
        try {
            IpcMessage.Request request = objectMapper.readValue(jsonInput, IpcMessage.Request.class);

            switch (request.getCommand()) {
                case "read":
                    handleRead(request);
                    break;

                case "write":
                    handleWrite(request);
                    break;

                case "new":
                    handleNew(request);
                    break;

                case "health":
                    sendResponse(IpcMessage.Response.success(request.getId(), "health", "OK"));
                    break;

                default:
                    sendResponse(IpcMessage.Response.error("Unknown command: " + request.getCommand()));
            }

        } catch (Exception e) {
            sendResponse(IpcMessage.Response.error("Error: " + e.getMessage()));
        }
    }

    private static void handleRead(IpcMessage.Request request) {
        try {
            // Decode base64 file content
            String base64Data = (String) request.getData();
            byte[] fileBytes = Base64.getDecoder().decode(base64Data);

            // Parse DOCX
            DocumentContent content = docxService.readDocx(new java.io.ByteArrayInputStream(fileBytes));

            // Send response
            sendResponse(IpcMessage.Response.success(request.getId(), "read", content));

        } catch (Exception e) {
            sendResponse(IpcMessage.Response.error("Error reading file: " + e.getMessage()));
        }
    }

    private static void handleWrite(IpcMessage.Request request) {
        try {
            // Parse document content
            DocumentContent content = objectMapper.convertValue(request.getData(), DocumentContent.class);

            // Generate DOCX
            byte[] docxBytes = docxService.writeDocx(content);

            // Encode to base64
            String base64Content = Base64.getEncoder().encodeToString(docxBytes);

            // Send response
            sendResponse(IpcMessage.Response.success(request.getId(), "write", base64Content));

        } catch (Exception e) {
            sendResponse(IpcMessage.Response.error("Error writing file: " + e.getMessage()));
        }
    }

    private static void handleNew(IpcMessage.Request request) {
        try {
            DocumentContent content = docxService.createBlankDocument();
            sendResponse(IpcMessage.Response.success(request.getId(), "new", content));
        } catch (Exception e) {
            sendResponse(IpcMessage.Response.error("Error creating document: " + e.getMessage()));
        }
    }

    private static void sendResponse(IpcMessage.Response response) {
        try {
            String json = objectMapper.writeValueAsString(response);
            System.out.println(json);
            System.out.flush();
        } catch (Exception e) {
            System.err.println("Error sending response: " + e.getMessage());
        }
    }
}
