package com.aifos.controller;

import com.aifos.dto.ExpenseRequest;
import com.aifos.model.Expense;
import com.aifos.service.ExpenseService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/expenses")
public class ExpenseController {

    private final ExpenseService expenseService;

    public ExpenseController(ExpenseService expenseService) {
        this.expenseService = expenseService;
    }

    private Long getUserId(Authentication auth) {
        return (Long) auth.getCredentials();
    }

    @GetMapping
    public ResponseEntity<List<Expense>> getAllExpenses(Authentication auth) {
        return ResponseEntity.ok(expenseService.getAllExpenses(getUserId(auth)));
    }

    @GetMapping("/monthly")
    public ResponseEntity<List<Expense>> getMonthlyExpenses(
            @RequestParam int month,
            @RequestParam int year,
            Authentication auth) {
        return ResponseEntity.ok(expenseService.getExpensesByMonth(getUserId(auth), month, year));
    }

    @GetMapping("/category-totals")
    public ResponseEntity<List<Object[]>> getCategoryTotals(
            @RequestParam int month,
            @RequestParam int year,
            Authentication auth) {
        return ResponseEntity.ok(expenseService.getCategoryWiseTotals(getUserId(auth), month, year));
    }

    @PostMapping
    public ResponseEntity<?> addExpense(@Valid @RequestBody ExpenseRequest request, Authentication auth) {
        try {
            Expense expense = expenseService.addExpense(getUserId(auth), request);
            return ResponseEntity.ok(expense);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateExpense(@PathVariable Long id,
                                           @Valid @RequestBody ExpenseRequest request,
                                           Authentication auth) {
        try {
            Expense expense = expenseService.updateExpense(getUserId(auth), id, request);
            return ResponseEntity.ok(expense);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteExpense(@PathVariable Long id, Authentication auth) {
        try {
            expenseService.deleteExpense(getUserId(auth), id);
            return ResponseEntity.ok(Map.of("message", "Deleted successfully"));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}
