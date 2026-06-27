package com.aifos.controller;

import com.aifos.service.AiRecommendationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/ai")
@CrossOrigin(origins = "*")
public class AiController {

    @Autowired
    private AiRecommendationService service;

    private Long getUserId(Authentication auth) {

        if (auth == null || auth.getCredentials() == null) {
            throw new RuntimeException("User not authenticated");
        }

        return (Long) auth.getCredentials();
    }

    @GetMapping("/recommendations")
    public String getRecommendations(
            Authentication auth
    ) {

        return service.getRecommendations(
                getUserId(auth)
        );
    }
}