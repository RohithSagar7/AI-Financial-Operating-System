package com.aifos.service;

import com.aifos.dto.DashboardDTO;
import com.aifos.model.Expense;
import com.aifos.repository.ExpenseRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.*;

@Service
public class DashboardService {

    private final ExpenseRepository expenseRepository;

    public DashboardService(ExpenseRepository expenseRepository) {
        this.expenseRepository = expenseRepository;
    }

    public DashboardDTO getDashboardSummary(Long userId) {
        Double totalIncome = expenseRepository.sumAmountByUserIdAndType(userId, "INCOME");
        Double totalExpenses = expenseRepository.sumAmountByUserIdAndType(userId, "EXPENSE");

        totalIncome = totalIncome != null ? totalIncome : 0.0;
        totalExpenses = totalExpenses != null ? totalExpenses : 0.0;

        double balance = totalIncome - totalExpenses;
        double savings = balance > 0 ? balance : 0.0;

        List<Expense> all = expenseRepository.findByUserIdOrderByExpenseDateDesc(userId);

        return new DashboardDTO(totalIncome, totalExpenses, balance, savings, all.size());
    }

    public List<Expense> getRecentTransactions(Long userId) {
        List<Expense> all = expenseRepository.findByUserIdOrderByExpenseDateDesc(userId);
        return all.stream().limit(10).toList();
    }

    public List<Map<String, Object>> getMonthlyExpenseChart(Long userId) {
        List<Map<String, Object>> result = new ArrayList<>();
        int year = LocalDate.now().getYear();

        String[] months = {"Jan", "Feb", "Mar", "Apr", "May", "Jun",
                           "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"};

        for (int m = 1; m <= 12; m++) {
            List<Expense> expenses = expenseRepository.findByUserIdAndMonthAndYear(userId, m, year);

            double totalExpense = expenses.stream()
                    .filter(e -> "EXPENSE".equals(e.getType()))
                    .mapToDouble(Expense::getAmount).sum();

            double totalIncome = expenses.stream()
                    .filter(e -> "INCOME".equals(e.getType()))
                    .mapToDouble(Expense::getAmount).sum();

            Map<String, Object> map = new HashMap<>();
            map.put("month", months[m - 1]);
            map.put("expense", totalExpense);
            map.put("income", totalIncome);
            result.add(map);
        }

        return result;
    }
}
