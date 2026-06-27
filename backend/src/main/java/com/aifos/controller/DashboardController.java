package com.aifos.controller;

import com.aifos.dto.DashboardDTO;
import com.aifos.model.Expense;
import com.aifos.service.DashboardService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/dashboard")
@CrossOrigin(origins = "*")
public class DashboardController {

    private final DashboardService dashboardService;

    public DashboardController(DashboardService dashboardService) {
        this.dashboardService = dashboardService;
    }

    // GET REAL USER ID FROM JWT TOKEN
    private Long getUserId(Authentication auth) {
        return (Long) auth.getCredentials();
    }

    @GetMapping("/summary")
    public ResponseEntity<DashboardDTO> getSummary(
            Authentication auth
    ) {

        return ResponseEntity.ok(
                dashboardService.getDashboardSummary(
                        getUserId(auth)
                )
        );
    }

    @GetMapping("/recent-transactions")
    public ResponseEntity<List<Expense>> getRecentTransactions(
            Authentication auth
    ) {

        return ResponseEntity.ok(
                dashboardService.getRecentTransactions(
                        getUserId(auth)
                )
        );
    }

    @GetMapping("/monthly-chart")
    public ResponseEntity<List<Map<String, Object>>> getMonthlyChart(
            Authentication auth
    ) {

        return ResponseEntity.ok(
                dashboardService.getMonthlyExpenseChart(
                        getUserId(auth)
                )
        );
    }
}