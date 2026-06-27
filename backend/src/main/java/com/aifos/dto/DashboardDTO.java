package com.aifos.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class DashboardDTO {
    private Double totalIncome;
    private Double totalExpenses;
    private Double totalBalance;
    private Double totalSavings;
    private int totalTransactions;
}
