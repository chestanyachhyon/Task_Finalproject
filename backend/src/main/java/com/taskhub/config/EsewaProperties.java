package com.taskhub.config;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

@Component
@ConfigurationProperties(prefix = "app.esewa")
public class EsewaProperties {

    private String formUrl = "https://rc.esewa.com.np/api/epay/main/v2/form";
    private String statusUrl = "https://rc.esewa.com.np/api/epay/transaction/status/";
    private String productCode = "EPAYTEST";
    private String secretKey = "8gBm/:&EnhH.1/q";
    private String successUrl = "http://localhost:5173/payment/success";
    private String failureUrl = "http://localhost:5173/payment/failure";
    /** Allow demo completion when eSewa UAT sandbox login is unavailable. */
    private boolean demoMode = true;

    public String getFormUrl() { return formUrl; }
    public void setFormUrl(String formUrl) { this.formUrl = formUrl; }

    public String getStatusUrl() { return statusUrl; }
    public void setStatusUrl(String statusUrl) { this.statusUrl = statusUrl; }

    public String getProductCode() { return productCode; }
    public void setProductCode(String productCode) { this.productCode = productCode; }

    public String getSecretKey() { return secretKey; }
    public void setSecretKey(String secretKey) { this.secretKey = secretKey; }

    public String getSuccessUrl() { return successUrl; }
    public void setSuccessUrl(String successUrl) { this.successUrl = successUrl; }

    public String getFailureUrl() { return failureUrl; }
    public void setFailureUrl(String failureUrl) { this.failureUrl = failureUrl; }

    public boolean isDemoMode() { return demoMode; }
    public void setDemoMode(boolean demoMode) { this.demoMode = demoMode; }
}
