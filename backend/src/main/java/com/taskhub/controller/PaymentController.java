package com.taskhub.controller;

import com.taskhub.dto.PaymentDtos.*;
import com.taskhub.security.CurrentUser;
import com.taskhub.service.EsewaPaymentService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/payments")
public class PaymentController {

    private final EsewaPaymentService payments;
    private final CurrentUser current;

    public PaymentController(EsewaPaymentService payments, CurrentUser current) {
        this.payments = payments;
        this.current = current;
    }

    @GetMapping("/quote")
    public QuoteDto quote(@RequestParam int teamSize) {
        return payments.quote(teamSize);
    }

    @GetMapping("/guest/quote")
    public QuoteDto guestQuote(@RequestParam int teamSize) {
        return payments.quote(teamSize);
    }

    @GetMapping("/config")
    public PaymentConfigDto config() {
        return payments.getConfig();
    }

    @PostMapping("/guest/initiate")
    public EsewaFormDto guestInitiate(@Valid @RequestBody GuestInitiatePaymentRequest req) {
        return payments.initiateGuest(req);
    }

    @PostMapping("/guest/verify")
    public GuestPaymentResultDto guestVerify(@Valid @RequestBody VerifyPaymentRequest req) {
        return payments.verifyGuestCallback(req.data());
    }

    @PostMapping("/guest/{transactionUuid}/demo-complete")
    public GuestPaymentResultDto guestDemoComplete(@PathVariable String transactionUuid) {
        return payments.demoCompleteGuest(transactionUuid);
    }

    @PostMapping("/initiate")
    public EsewaFormDto initiate(@Valid @RequestBody InitiatePaymentRequest req) {
        return payments.initiate(current.get(), req.teamSize());
    }

    @PostMapping("/verify")
    public PaymentResultDto verify(@Valid @RequestBody VerifyPaymentRequest req) {
        return payments.verifyCallback(current.get(), req.data());
    }

    @GetMapping("/status/{transactionUuid}")
    public PaymentResultDto status(@PathVariable String transactionUuid) {
        return payments.checkPaymentStatus(current.get(), transactionUuid);
    }

    @PostMapping("/{transactionUuid}/demo-complete")
    public PaymentResultDto demoComplete(@PathVariable String transactionUuid) {
        return payments.demoComplete(current.get(), transactionUuid);
    }

    @GetMapping("/history")
    public List<PaymentHistoryDto> history() {
        return payments.history(current.get());
    }
}
