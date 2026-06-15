package com.taskhub.service;

import com.taskhub.exception.ApiException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;

@Service
public class PlanPricingService {

    public record PlanQuote(String plan, int teamSize, BigDecimal amount, String detail) {}

    public PlanQuote quote(int teamSize) {
        if (teamSize < 1 || teamSize > 500) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Team size must be between 1 and 500");
        }
        if (teamSize <= 3) {
            return new PlanQuote("FREE", teamSize, BigDecimal.ZERO,
                    "Up to 3 users — no payment required");
        }
        if (teamSize <= 10) {
            return new PlanQuote("STANDARD", teamSize, new BigDecimal("4000"),
                    "4–10 users flat rate");
        }
        BigDecimal amount = new BigDecimal(400).multiply(BigDecimal.valueOf(teamSize));
        return new PlanQuote("ENTERPRISE", teamSize, amount,
                "Rs. 400 × " + teamSize + " users");
    }
}
