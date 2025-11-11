package com.wordclone.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * IPC Message protocol for stdin/stdout communication
 */
public class IpcMessage {

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @JsonIgnoreProperties(ignoreUnknown = true)
    public static class Request {
        private String command;  // "read", "write", "new", "health"
        private Object data;     // Command-specific data
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @JsonInclude(JsonInclude.Include.NON_NULL)
    public static class Response {
        private boolean success;
        private String command;
        private Object data;
        private String error;

        public static Response success(String command, Object data) {
            return new Response(true, command, data, null);
        }

        public static Response error(String error) {
            return new Response(false, null, null, error);
        }
    }
}
