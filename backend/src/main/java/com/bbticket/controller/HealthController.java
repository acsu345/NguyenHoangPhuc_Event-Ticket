package com.bbticket.controller;

import com.bbticket.dto.response.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;
import java.util.Map;

@RestController
@RequestMapping("/api/health")
@Tag(name = "Health", description = "Kiểm tra trạng thái hoạt động của dịch vụ Backend")
public class HealthController {

    @GetMapping
    @Operation(summary = "Health check cho Render, Railway và Docker")
    public ResponseEntity<ApiResponse<Map<String, Object>>> health() {
        return ResponseEntity.ok(ApiResponse.ok(Map.of(
                "status", "UP",
                "service", "bbticket-backend",
                "timestamp", Instant.now().toString()
        )));
    }
}
