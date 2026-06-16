package com.taskhub.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.taskhub.config.EsewaProperties;
import com.taskhub.dto.PaymentDtos.*;
import com.taskhub.exception.ApiException;
import com.taskhub.model.Payment;
import com.taskhub.model.User;
import com.taskhub.repository.PaymentRepository;
import com.taskhub.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.util.UriComponentsBuilder;

import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Base64;
import java.util.List;
import java.util.UUID;

@Service
public class EsewaPaymentService {

    private static final Logger log = LoggerFactory.getLogger(EsewaPaymentService.class);

    private final EsewaProperties esewa;
    private final PaymentRepository payments;
    private final UserRepository users;
    private final PlanPricingService pricing;
    private final EsewaSignatureService signatures;
    private final OrganizationService organizations;
    private final EmailService emailService;
    private final ObjectMapper mapper;
    private final RestTemplate restTemplate;

    public EsewaPaymentService(EsewaProperties esewa, PaymentRepository payments,
                                 UserRepository users, PlanPricingService pricing,
                                 EsewaSignatureService signatures, OrganizationService organizations,
                                 EmailService emailService, ObjectMapper mapper) {
        this.esewa = esewa;
        this.payments = payments;
        this.users = users;
        this.pricing = pricing;
        this.signatures = signatures;
        this.organizations = organizations;
        this.emailService = emailService;
        this.mapper = mapper;
        this.restTemplate = new RestTemplate();
    }

    public QuoteDto quote(int teamSize) {
        var q = pricing.quote(teamSize);
        return new QuoteDto(q.plan(), q.teamSize(), q.amount(), q.detail(),
                q.amount().compareTo(BigDecimal.ZERO) > 0);
    }

    @Transactional
    public EsewaFormDto initiate(User user, int teamSize) {
        var quote = pricing.quote(teamSize);
        if (quote.amount().compareTo(BigDecimal.ZERO) <= 0) {
            throw new ApiException(HttpStatus.BAD_REQUEST,
                    "Free plan (≤3 users) does not require payment. Sign up and start using TaskHub Pro.");
        }

        BigDecimal tax = BigDecimal.ZERO;
        BigDecimal service = BigDecimal.ZERO;
        BigDecimal delivery = BigDecimal.ZERO;
        BigDecimal total = quote.amount().add(tax).add(service).add(delivery);

        String uuid = generateTransactionUuid();
        String totalStr = EsewaSignatureService.formatAmount(total);
        String amountStr = EsewaSignatureService.formatAmount(quote.amount());
        String signature = signatures.signPaymentRequest(totalStr, uuid, esewa.getProductCode());

        Payment payment = payments.save(Payment.builder()
                .user(user)
                .transactionUuid(uuid)
                .plan(quote.plan())
                .teamSize(teamSize)
                .amount(quote.amount())
                .taxAmount(tax)
                .productServiceCharge(service)
                .productDeliveryCharge(delivery)
                .totalAmount(total)
                .productCode(esewa.getProductCode())
                .status(Payment.Status.PENDING)
                .build());

        log.info("Payment initiated: uuid={} user={} plan={} total={}",
                payment.getTransactionUuid(), user.getEmail(), quote.plan(), total);

        return new EsewaFormDto(
                esewa.getFormUrl(),
                amountStr,
                EsewaSignatureService.formatAmount(tax),
                totalStr,
                uuid,
                esewa.getProductCode(),
                EsewaSignatureService.formatAmount(service),
                EsewaSignatureService.formatAmount(delivery),
                esewa.getSuccessUrl(),
                esewa.getFailureUrl(),
                "total_amount,transaction_uuid,product_code",
                signature,
                quote.plan(),
                teamSize);
    }

    @Transactional
    public EsewaFormDto initiateGuest(GuestInitiatePaymentRequest req) {
        String email = req.email().trim().toLowerCase();
        if (users.existsByEmail(email)) {
            throw new ApiException(HttpStatus.CONFLICT,
                    "An account with this email already exists. Sign in and go to Checkout to upgrade.");
        }

        var quote = pricing.quote(req.teamSize());
        if (quote.amount().compareTo(BigDecimal.ZERO) <= 0) {
            throw new ApiException(HttpStatus.BAD_REQUEST,
                    "Free plan does not require payment. Use Sign up instead.");
        }

        BigDecimal tax = BigDecimal.ZERO;
        BigDecimal service = BigDecimal.ZERO;
        BigDecimal delivery = BigDecimal.ZERO;
        BigDecimal total = quote.amount().add(tax).add(service).add(delivery);

        String uuid = generateTransactionUuid();
        String totalStr = EsewaSignatureService.formatAmount(total);
        String amountStr = EsewaSignatureService.formatAmount(quote.amount());
        String signature = signatures.signPaymentRequest(totalStr, uuid, esewa.getProductCode());

        payments.save(Payment.builder()
                .guestCheckout(true)
                .payerEmail(email)
                .organizationName(req.organizationName().trim())
                .transactionUuid(uuid)
                .plan(quote.plan())
                .teamSize(req.teamSize())
                .amount(quote.amount())
                .taxAmount(tax)
                .productServiceCharge(service)
                .productDeliveryCharge(delivery)
                .totalAmount(total)
                .productCode(esewa.getProductCode())
                .status(Payment.Status.PENDING)
                .build());

        log.info("Guest payment initiated: uuid={} email={} plan={}", uuid, email, quote.plan());

        return new EsewaFormDto(
                esewa.getFormUrl(),
                amountStr,
                EsewaSignatureService.formatAmount(tax),
                totalStr,
                uuid,
                esewa.getProductCode(),
                EsewaSignatureService.formatAmount(service),
                EsewaSignatureService.formatAmount(delivery),
                esewa.getSuccessUrl(),
                esewa.getFailureUrl(),
                "total_amount,transaction_uuid,product_code",
                signature,
                quote.plan(),
                req.teamSize());
    }

    @Transactional
    public GuestPaymentResultDto verifyGuestCallback(String base64Data) {
        CallbackPayload payload = decodeCallback(base64Data);

        if (!signatures.verifyCallback(payload.asMap())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Invalid eSewa signature — payment not verified");
        }

        Payment payment = payments.findByTransactionUuid(payload.transaction_uuid())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Payment record not found"));

        if (!payment.isGuestCheckout()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "This payment requires sign-in to verify");
        }

        if (!payment.getProductCode().equals(payload.product_code())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Product code mismatch");
        }

        BigDecimal callbackTotal = new BigDecimal(payload.total_amount());
        if (payment.getTotalAmount().compareTo(callbackTotal) != 0) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Payment amount mismatch");
        }

        EsewaStatusResponse statusResponse = checkStatus(
                payload.product_code(),
                payload.transaction_uuid(),
                callbackTotal);

        String esewaStatus = statusResponse.status() != null ? statusResponse.status() : payload.status();
        Payment.Status paymentStatus = mapStatus(esewaStatus);

        payment.setEsewaTransactionCode(payload.transaction_code());
        payment.setEsewaRefId(statusResponse.ref_id());
        payment.setStatus(paymentStatus);

        if (paymentStatus == Payment.Status.COMPLETE) {
            payment.setCompletedAt(Instant.now());
            return completeGuestPayment(payment);
        }

        payments.save(payment);
        return organizations.buildGuestResult(payment, null, false);
    }

    @Transactional
    public GuestPaymentResultDto demoCompleteGuest(String transactionUuid) {
        if (!esewa.isDemoMode()) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Demo payment is disabled in production");
        }
        Payment payment = payments.findByTransactionUuid(transactionUuid)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Payment not found"));
        if (!payment.isGuestCheckout()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Not a guest checkout payment");
        }
        if (payment.getStatus() == Payment.Status.COMPLETE) {
            User user = payment.getUser();
            return organizations.buildGuestResult(payment, user, false);
        }
        payment.setStatus(Payment.Status.COMPLETE);
        payment.setCompletedAt(Instant.now());
        payment.setEsewaRefId("DEMO-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        return completeGuestPayment(payment);
    }

    private GuestPaymentResultDto completeGuestPayment(Payment payment) {
        String plainPassword = organizations.generateTemporaryPassword();
        User user = organizations.provisionGuestAccount(payment, plainPassword);
        payments.save(payment);

        var sendResult = emailService.sendWelcomeCredentials(
                user.getEmail(),
                user.getName(),
                plainPassword,
                payment.getOrganizationName());

        boolean emailed = sendResult.sent();
        if (!emailed) {
            log.warn("Welcome credentials email failed for {}: {}", user.getEmail(), sendResult.failureReason());
        }

        log.info("Guest payment completed: uuid={} user={}", payment.getTransactionUuid(), user.getEmail());
        return organizations.buildGuestResult(payment, user, emailed);
    }

    @Transactional
    public PaymentResultDto verifyCallback(User user, String base64Data) {
        CallbackPayload payload = decodeCallback(base64Data);

        if (!signatures.verifyCallback(payload.asMap())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Invalid eSewa signature — payment not verified");
        }

        Payment payment = payments.findByTransactionUuid(payload.transaction_uuid())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Payment record not found"));

        if (payment.isGuestCheckout()) {
            throw new ApiException(HttpStatus.BAD_REQUEST,
                    "This is a guest payment. Sign in is not required — refresh the success page.");
        }
        if (payment.getUser() == null || !payment.getUser().getId().equals(user.getId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Payment does not belong to this account");
        }

        if (!payment.getProductCode().equals(payload.product_code())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Product code mismatch");
        }

        BigDecimal callbackTotal = new BigDecimal(payload.total_amount());
        if (payment.getTotalAmount().compareTo(callbackTotal) != 0) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Payment amount mismatch");
        }

        // Status check API (transaction verification per eSewa docs)
        EsewaStatusResponse statusResponse = checkStatus(
                payload.product_code(),
                payload.transaction_uuid(),
                callbackTotal);

        String esewaStatus = statusResponse.status() != null ? statusResponse.status() : payload.status();
        Payment.Status paymentStatus = mapStatus(esewaStatus);

        payment.setEsewaTransactionCode(payload.transaction_code());
        payment.setEsewaRefId(statusResponse.ref_id());
        payment.setStatus(paymentStatus);
        if (paymentStatus == Payment.Status.COMPLETE) {
            payment.setCompletedAt(Instant.now());
            activateSubscription(user, payment);
        }
        payments.save(payment);

        String message = paymentStatus == Payment.Status.COMPLETE
                ? "Payment successful. Your " + payment.getPlan() + " plan is now active."
                : "Payment status: " + esewaStatus;

        return new PaymentResultDto(
                payment.getTransactionUuid(),
                payment.getPlan(),
                payment.getTeamSize(),
                payment.getTotalAmount(),
                paymentStatus.name(),
                payment.getEsewaRefId(),
                message);
    }

    @Transactional
    public PaymentResultDto checkPaymentStatus(User user, String transactionUuid) {
        Payment payment = payments.findByTransactionUuid(transactionUuid)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Payment not found"));
        if (payment.isGuestCheckout()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Use guest payment status endpoint");
        }
        if (payment.getUser() == null || !payment.getUser().getId().equals(user.getId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Payment does not belong to this account");
        }

        if (payment.getStatus() == Payment.Status.PENDING) {
            EsewaStatusResponse status = checkStatus(
                    payment.getProductCode(),
                    payment.getTransactionUuid(),
                    payment.getTotalAmount());
            Payment.Status mapped = mapStatus(status.status());
            if (mapped == Payment.Status.COMPLETE) {
                return verifyAndCompleteFromStatus(user, payment, status);
            }
        }

        return new PaymentResultDto(
                payment.getTransactionUuid(),
                payment.getPlan(),
                payment.getTeamSize(),
                payment.getTotalAmount(),
                payment.getStatus().name(),
                payment.getEsewaRefId(),
                "Current status: " + payment.getStatus().name());
    }

    @Transactional(readOnly = true)
    public List<PaymentHistoryDto> history(User user) {
        return payments.findByUserIdOrderByCreatedAtDesc(user.getId()).stream()
                .map(p -> new PaymentHistoryDto(
                        p.getId(),
                        p.getTransactionUuid(),
                        p.getPlan(),
                        p.getTeamSize(),
                        p.getTotalAmount(),
                        p.getStatus().name(),
                        p.getCreatedAt(),
                        p.getCompletedAt()))
                .toList();
    }

    public PaymentConfigDto getConfig() {
        return new PaymentConfigDto(esewa.isDemoMode(), esewa.getProductCode());
    }

    /** Marks payment complete without eSewa — for local demos when UAT sandbox login fails. */
    @Transactional
    public PaymentResultDto demoComplete(User user, String transactionUuid) {
        if (!esewa.isDemoMode()) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Demo payment is disabled in production");
        }
        Payment payment = payments.findByTransactionUuid(transactionUuid)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Payment not found"));
        if (payment.isGuestCheckout()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Use guest demo-complete endpoint");
        }
        if (payment.getUser() == null || !payment.getUser().getId().equals(user.getId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Payment does not belong to this account");
        }
        if (payment.getStatus() == Payment.Status.COMPLETE) {
            return new PaymentResultDto(
                    payment.getTransactionUuid(), payment.getPlan(), payment.getTeamSize(),
                    payment.getTotalAmount(), payment.getStatus().name(), payment.getEsewaRefId(),
                    "Payment already completed.");
        }
        payment.setStatus(Payment.Status.COMPLETE);
        payment.setCompletedAt(Instant.now());
        payment.setEsewaRefId("DEMO-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        payments.save(payment);
        activateSubscription(user, payment);
        log.info("Demo payment completed: uuid={} user={}", transactionUuid, user.getEmail());
        return new PaymentResultDto(
                payment.getTransactionUuid(),
                payment.getPlan(),
                payment.getTeamSize(),
                payment.getTotalAmount(),
                Payment.Status.COMPLETE.name(),
                payment.getEsewaRefId(),
                "Demo payment completed. Your " + payment.getPlan() + " plan is now active.");
    }

    private PaymentResultDto verifyAndCompleteFromStatus(User user, Payment payment, EsewaStatusResponse status) {
        payment.setEsewaRefId(status.ref_id());
        payment.setStatus(Payment.Status.COMPLETE);
        payment.setCompletedAt(Instant.now());
        payments.save(payment);
        activateSubscription(user, payment);
        return new PaymentResultDto(
                payment.getTransactionUuid(),
                payment.getPlan(),
                payment.getTeamSize(),
                payment.getTotalAmount(),
                Payment.Status.COMPLETE.name(),
                payment.getEsewaRefId(),
                "Payment confirmed via eSewa status check.");
    }

    private void activateSubscription(User user, Payment payment) {
        User managed = users.findById(user.getId()).orElseThrow();
        organizations.activateFromPayment(managed, payment, null);
        log.info("Subscription activated for {} — plan {} until {}",
                managed.getEmail(), payment.getPlan(), managed.getSubscriptionExpiresAt());
    }

    private EsewaStatusResponse checkStatus(String productCode, String transactionUuid, BigDecimal totalAmount) {
        String url = UriComponentsBuilder.fromHttpUrl(esewa.getStatusUrl())
                .queryParam("product_code", productCode)
                .queryParam("total_amount", EsewaSignatureService.formatAmount(totalAmount))
                .queryParam("transaction_uuid", transactionUuid)
                .toUriString();
        try {
            EsewaStatusResponse response = restTemplate.getForObject(url, EsewaStatusResponse.class);
            if (response == null) {
                throw new ApiException(HttpStatus.BAD_GATEWAY, "Empty response from eSewa status API");
            }
            log.debug("eSewa status check: uuid={} status={}", transactionUuid, response.status());
            return response;
        } catch (ApiException e) {
            throw e;
        } catch (Exception e) {
            log.warn("eSewa status check failed for {}: {}", transactionUuid, e.getMessage());
            throw new ApiException(HttpStatus.BAD_GATEWAY, "Could not verify payment with eSewa: " + e.getMessage());
        }
    }

    private CallbackPayload decodeCallback(String base64Data) {
        try {
            String json = new String(Base64.getDecoder().decode(base64Data), StandardCharsets.UTF_8);
            return mapper.readValue(json, CallbackPayload.class);
        } catch (Exception e) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Invalid payment callback data");
        }
    }

    private Payment.Status mapStatus(String esewaStatus) {
        if (esewaStatus == null) return Payment.Status.FAILED;
        return switch (esewaStatus.toUpperCase()) {
            case "COMPLETE" -> Payment.Status.COMPLETE;
            case "PENDING" -> Payment.Status.PENDING;
            case "CANCELED" -> Payment.Status.CANCELED;
            case "NOT_FOUND" -> Payment.Status.NOT_FOUND;
            case "AMBIGUOUS" -> Payment.Status.AMBIGUOUS;
            default -> Payment.Status.FAILED;
        };
    }

    private String generateTransactionUuid() {
        String raw = "TH-" + System.currentTimeMillis() + "-" + UUID.randomUUID().toString().substring(0, 8);
        return raw.replaceAll("[^a-zA-Z0-9-]", "");
    }
}
