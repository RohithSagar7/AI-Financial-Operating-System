package com.aifos.service;

import com.aifos.dto.BudgetRequest;
import com.aifos.model.Budget;
import com.aifos.model.User;
import com.aifos.repository.BudgetRepository;
import com.aifos.repository.ExpenseRepository;
import com.aifos.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
public class BudgetService {

    private final BudgetRepository budgetRepository;
    private final UserRepository userRepository;
    private final ExpenseRepository expenseRepository;

    public BudgetService(
            BudgetRepository budgetRepository,
            UserRepository userRepository,
            ExpenseRepository expenseRepository
    ) {

        this.budgetRepository = budgetRepository;
        this.userRepository = userRepository;
        this.expenseRepository = expenseRepository;
    }

    // SAVE OR UPDATE BUDGET
    public Budget saveBudget(
            Long userId,
            BudgetRequest request
    ) {

        User user = userRepository.findById(userId)
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        // GET EXISTING BUDGETS
        List<Budget> budgets =
                budgetRepository.findByUserIdAndMonthAndYear(
                        userId,
                        request.getMonth(),
                        request.getYear()
                );

        Budget budget = null;

        // CHECK SAME CATEGORY
        for (Budget b : budgets) {

            if (b.getCategory().equalsIgnoreCase(
                    request.getCategory()
            )) {

                budget = b;
                break;
            }
        }

        // CREATE NEW IF NOT EXISTS
        if (budget == null) {

            budget = new Budget();
            budget.setUser(user);
        }

        budget.setCategory(request.getCategory());
        budget.setMonthlyLimit(request.getMonthlyLimit());
        budget.setMonth(request.getMonth());
        budget.setYear(request.getYear());

        return budgetRepository.save(budget);
    }

    // GET BUDGETS WITH SPENDING
    public List<Map<String, Object>> getBudgetWithSpending(
            Long userId,
            int month,
            int year
    ) {

        List<Budget> budgets =
                budgetRepository.findByUserIdAndMonthAndYear(
                        userId,
                        month,
                        year
                );

        List<Object[]> spending =
                expenseRepository.findCategoryWiseTotals(
                        userId,
                        month,
                        year
                );

        List<Map<String, Object>> result =
                new ArrayList<>();

        for (Budget budget : budgets) {

            double spent = 0.0;

            for (Object[] row : spending) {

                if (row[0] != null &&
                        row[0].toString().equalsIgnoreCase(
                                budget.getCategory()
                        )) {

                    spent =
                            row[1] != null
                                    ? ((Number) row[1]).doubleValue()
                                    : 0.0;

                    break;
                }
            }

            Map<String, Object> map =
                    new HashMap<>();

            map.put("id", budget.getId());

            map.put("category",
                    budget.getCategory());

            map.put("limit",
                    budget.getMonthlyLimit());

            map.put("spent",
                    spent);

            map.put("remaining",
                    budget.getMonthlyLimit() - spent);

            map.put(
                    "percentage",
                    budget.getMonthlyLimit() > 0
                            ? (spent / budget.getMonthlyLimit()) * 100
                            : 0
            );

            result.add(map);
        }

        return result;
    }

    // DELETE BUDGET
    public void deleteBudget(
            Long userId,
            Long budgetId
    ) {

        Budget budget =
                budgetRepository.findById(budgetId)
                        .orElseThrow(() ->
                                new RuntimeException("Budget not found"));

        if (!budget.getUser().getId().equals(userId)) {

            throw new RuntimeException("Unauthorized");
        }

        budgetRepository.delete(budget);
    }
}