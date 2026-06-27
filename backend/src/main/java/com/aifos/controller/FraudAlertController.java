package com.aifos.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/fraud-alerts")
@CrossOrigin(origins = "*")
public class FraudAlertController {

    @GetMapping
    public ResponseEntity<List<Map<String, Object>>> getFraudAlerts() {

        List<Map<String, Object>> alerts = List.of(

                Map.of(
                        "id", 1,
                        "message", "Large transaction detected above ₹10,000",
                        "severity", "HIGH",
                        "resolved", false
                ),

                Map.of(
                        "id", 2,
                        "message", "Multiple rapid transactions detected",
                        "severity", "MEDIUM",
                        "resolved", false
                )
        );

        return ResponseEntity.ok(alerts);
    }

    @PutMapping("/{id}/resolve")
    public ResponseEntity<?> resolveAlert(
            @PathVariable Long id
    ) {

        return ResponseEntity.ok(
                Map.of(
                        "message",
                        "Alert resolved successfully"
                )
        );
    }
}