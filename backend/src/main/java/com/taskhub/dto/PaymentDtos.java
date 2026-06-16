package com.taskhub.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.Map;

public class PaymentDtos {

    public record InitiatePaymentRequest(
            @Min(1) @Max(500) int teamSize) {}

    public record GuestInitiatePaymentRequest(
            @jakarta.validation.constraints.Email @NotBlank String email,
            @NotBlank String organizationName,
            @Min(4) @Max(500) int teamSize) {}

    public record GuestPaymentResultDto(
            String transactionUuid,
            String plan,
            int teamSize,
            java.math.BigDecimal totalAmount,
            String status,
            String esewaRefId,
            String message,
            boolean credentialsEmailed,
            String token,
            AuthDtos.UserDto user) {}

    public record EsewaFormDto(
            String formUrl,
            String amount,
            String taxAmount,
            String totalAmount,
            String transactionUuid,
            String productCode,
            String productServiceCharge,
            String productDeliveryCharge,
            String successUrl,
            String failureUrl,
            String signedFieldNames,
            String signature,
            String plan,
            int teamSize) {}

    public record VerifyPaymentRequest(@NotBlank String data) {}

    public record PaymentResultDto(
            String transactionUuid,
            String plan,
            int teamSize,
            BigDecimal totalAmount,
            String status,
            String esewaRefId,
            String message) {}

    public record PaymentHistoryDto(
            Long id,
            String transactionUuid,
            String plan,
            int teamSize,
            BigDecimal totalAmount,
            String status,
            Instant createdAt,
            Instant completedAt) {}

    public record PaymentConfigDto(boolean demoMode, String productCode) {}

    public record QuoteDto(
            String plan,
            int teamSize,
            BigDecimal amount,
            String detail,
            boolean requiresPayment) {}

    public record EsewaStatusResponse(
            String product_code,
            String transaction_uuid,
            Double total_amount,
            String status,
            String ref_id) {}

    public record CallbackPayload(
            String transaction_code,
            String status,
            String total_amount,
            String transaction_uuid,
            String product_code,
            String signed_field_names,
            String signature) {

        public Map<String, String> asMap() {
            return Map.of(
                    "transaction_code", nullToEmpty(transaction_code),
                    "status", nullToEmpty(status),
                    "total_amount", nullToEmpty(total_amount),
                    "transaction_uuid", nullToEmpty(transaction_uuid),
                    "product_code", nullToEmpty(product_code),
                    "signed_field_names", nullToEmpty(signed_field_names),
                    "signature", nullToEmpty(signature));
        }

        private static String nullToEmpty(String v) {
            return v == null ? "" : v;
        }
    }
}
