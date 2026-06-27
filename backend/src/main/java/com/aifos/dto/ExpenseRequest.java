package com.aifos.dto;

import lombok.Data;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;

@Data
public class ExpenseRequest {
    @NotBlank
    private String title;

    @NotNull
    private Double amount;

    @NotBlank
    private String category;

    private String description;

    @NotNull
    private LocalDate expenseDate;

    // INCOME or EXPENSE
    private String type = "EXPENSE";
}
