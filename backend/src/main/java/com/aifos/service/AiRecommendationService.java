package com.aifos.service;

import com.aifos.dto.DashboardDTO;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;

@Service
public class AiRecommendationService {

    private static final String API_KEY ="YOUR_GROQ_API_KEY";

    @Autowired
    private DashboardService dashboardService;

    public String getRecommendations(Long userId) {

        try {

            // FETCH REAL USER DASHBOARD DATA
            DashboardDTO dashboard =
                    dashboardService.getDashboardSummary(userId);

            double income =
                    dashboard.getTotalIncome();

            double expenses =
                    dashboard.getTotalExpenses();

            double savings =
                    dashboard.getTotalSavings();

            double balance =
                    dashboard.getTotalBalance();

            // DYNAMIC AI PROMPT
            String prompt = """
                    You are an expert AI Financial Advisor.

                    Analyze the user's REAL financial data and provide ONLY finance-related recommendations.

                    User Financial Data:
                    - Total Income: ₹%s
                    - Total Expenses: ₹%s
                    - Total Savings: ₹%s
                    - Available Balance: ₹%s

                    Provide:
                    - spending analysis
                    - savings advice
                    - investment suggestions
                    - fraud prevention tips
                    - budget optimization tips

                    Keep the response:
                    - personalized
                    - concise
                    - professional
                    - easy to understand

                    Do not generate fake data.
                    """.formatted(
                    income,
                    expenses,
                    savings,
                    balance
            );

            String cleanPrompt = prompt
                    .replace("\n", " ")
                    .replace("\"", "\\\"");

            String requestBody = """
                    {
                      "model": "llama-3.3-70b-versatile",
                      "messages": [
                        {
                          "role": "user",
                          "content": "%s"
                        }
                      ]
                    }
                    """.formatted(cleanPrompt);

            HttpClient client = HttpClient.newHttpClient();

            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create("https://api.groq.com/openai/v1/chat/completions"))
                    .header("Authorization", "Bearer " + API_KEY)
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(requestBody))
                    .build();

            HttpResponse<String> response = client.send(
                    request,
                    HttpResponse.BodyHandlers.ofString()
            );

            return response.body();

        } catch (IOException | InterruptedException e) {

            return "AI Recommendation Error: " + e.getMessage();

        } catch (Exception e) {

            return "Failed to generate AI recommendations.";
        }
    }
}