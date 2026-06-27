package com.aifos.dto;

import lombok.Data;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

@Data
public class BudgetRequest {
    @NotBlank
    private String category;

    @NotNull
    private Double monthlyLimit;

    @NotNull
    private Integer month;

    @NotNull
    private Integer year;
}
