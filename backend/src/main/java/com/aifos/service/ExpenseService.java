package com.aifos.service;

import com.aifos.dto.ExpenseRequest;
import com.aifos.model.Expense;
import com.aifos.model.FraudAlert;
import com.aifos.model.User;
import com.aifos.repository.ExpenseRepository;
import com.aifos.repository.FraudAlertRepository;
import com.aifos.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ExpenseService {

    private final ExpenseRepository expenseRepository;
    private final UserRepository userRepository;
    private final FraudAlertRepository fraudAlertRepository;

    @Value("${app.fraud.threshold}")
    private Double fraudThreshold;

    public ExpenseService(ExpenseRepository expenseRepository,
                          UserRepository userRepository,
                          FraudAlertRepository fraudAlertRepository) {
        this.expenseRepository = expenseRepository;
        this.userRepository = userRepository;
        this.fraudAlertRepository = fraudAlertRepository;
    }

    public Expense addExpense(Long userId, ExpenseRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Expense expense = new Expense();
        expense.setTitle(request.getTitle());
        expense.setAmount(request.getAmount());
        expense.setCategory(request.getCategory());
        expense.setDescription(request.getDescription());
        expense.setExpenseDate(request.getExpenseDate());
        expense.setType(request.getType() != null ? request.getType() : "EXPENSE");
        expense.setUser(user);

        Expense saved = expenseRepository.save(expense);

        // Fraud check
        if ("EXPENSE".equals(expense.getType()) && expense.getAmount() > fraudThreshold) {
            FraudAlert alert = new FraudAlert();
            alert.setUserId(userId);
            alert.setExpenseId(saved.getId());
            alert.setAmount(expense.getAmount());
            alert.setAlertMessage("Suspicious transaction detected! Amount ₹" + expense.getAmount() + " exceeds fraud threshold of ₹" + fraudThreshold);
            fraudAlertRepository.save(alert);
        }

        return saved;
    }

    public Expense updateExpense(Long userId, Long expenseId, ExpenseRequest request) {
        Expense expense = expenseRepository.findById(expenseId)
                .orElseThrow(() -> new RuntimeException("Expense not found"));

        if (!expense.getUser().getId().equals(userId)) {
            throw new RuntimeException("Unauthorized");
        }

        expense.setTitle(request.getTitle());
        expense.setAmount(request.getAmount());
        expense.setCategory(request.getCategory());
        expense.setDescription(request.getDescription());
        expense.setExpenseDate(request.getExpenseDate());
        if (request.getType() != null) expense.setType(request.getType());

        return expenseRepository.save(expense);
    }

    public void deleteExpense(Long userId, Long expenseId) {
        Expense expense = expenseRepository.findById(expenseId)
                .orElseThrow(() -> new RuntimeException("Expense not found"));

        if (!expense.getUser().getId().equals(userId)) {
            throw new RuntimeException("Unauthorized");
        }

        expenseRepository.delete(expense);
    }

    public List<Expense> getAllExpenses(Long userId) {
        return expenseRepository.findByUserIdOrderByExpenseDateDesc(userId);
    }

    public List<Expense> getExpensesByMonth(Long userId, int month, int year) {
        return expenseRepository.findByUserIdAndMonthAndYear(userId, month, year);
    }

    public List<Object[]> getCategoryWiseTotals(Long userId, int month, int year) {
        return expenseRepository.findCategoryWiseTotals(userId, month, year);
    }
}
