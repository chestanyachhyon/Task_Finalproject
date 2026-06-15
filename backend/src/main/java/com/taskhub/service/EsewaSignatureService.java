package com.taskhub.service;

import com.taskhub.config.EsewaProperties;
import com.taskhub.exception.ApiException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.util.Base64;
import java.util.LinkedHashMap;
import java.util.Map;

@Service
public class EsewaSignatureService {

    private final EsewaProperties esewa;

    public EsewaSignatureService(EsewaProperties esewa) {
        this.esewa = esewa;
    }

    /** Request signature: total_amount,transaction_uuid,product_code */
    public String signPaymentRequest(String totalAmount, String transactionUuid, String productCode) {
        Map<String, String> fields = new LinkedHashMap<>();
        fields.put("total_amount", totalAmount);
        fields.put("transaction_uuid", transactionUuid);
        fields.put("product_code", productCode);
        return sign(fields, "total_amount,transaction_uuid,product_code");
    }

    /** Response signature from eSewa callback */
    public boolean verifyCallback(Map<String, String> payload) {
        String signedFieldNames = payload.get("signed_field_names");
        if (signedFieldNames == null || signedFieldNames.isBlank()) {
            return false;
        }
        String received = payload.get("signature");
        if (received == null || received.isBlank()) {
            return false;
        }
        Map<String, String> ordered = new LinkedHashMap<>();
        for (String name : signedFieldNames.split(",")) {
            String key = name.trim();
            String value = payload.get(key);
            if (value == null) {
                return false;
            }
            ordered.put(key, value);
        }
        String expected = sign(ordered, signedFieldNames);
        return expected.equals(received);
    }

    private String sign(Map<String, String> fields, String signedFieldNames) {
        StringBuilder message = new StringBuilder();
        String[] names = signedFieldNames.split(",");
        for (int i = 0; i < names.length; i++) {
            if (i > 0) message.append(',');
            String key = names[i].trim();
            message.append(key).append('=').append(fields.get(key));
        }
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(esewa.getSecretKey().getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
            byte[] hash = mac.doFinal(message.toString().getBytes(StandardCharsets.UTF_8));
            return Base64.getEncoder().encodeToString(hash);
        } catch (Exception e) {
            throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "Failed to generate eSewa signature");
        }
    }

    public static String formatAmount(java.math.BigDecimal amount) {
        return amount.stripTrailingZeros().toPlainString();
    }
}
