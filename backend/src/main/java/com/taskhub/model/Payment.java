package com.taskhub.model;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "payments", indexes = {
        @Index(name = "idx_payment_uuid", columnList = "transaction_uuid", unique = true)
})
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Payment {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private User user;

    /** Email for guest checkout before account exists. */
    @Column(name = "payer_email", length = 320)
    private String payerEmail;

    @Column(name = "organization_name")
    private String organizationName;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "organization_id")
    private Organization organization;

    @Column(name = "guest_checkout", nullable = false)
    @Builder.Default
    private boolean guestCheckout = false;

    @Column(name = "transaction_uuid", nullable = false, unique = true, length = 64)
    private String transactionUuid;

    @Column(nullable = false, length = 16)
    private String plan;

    @Column(name = "team_size", nullable = false)
    private int teamSize;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal amount;

    @Column(name = "tax_amount", nullable = false, precision = 12, scale = 2)
    private BigDecimal taxAmount;

    @Column(name = "product_service_charge", nullable = false, precision = 12, scale = 2)
    private BigDecimal productServiceCharge;

    @Column(name = "product_delivery_charge", nullable = false, precision = 12, scale = 2)
    private BigDecimal productDeliveryCharge;

    @Column(name = "total_amount", nullable = false, precision = 12, scale = 2)
    private BigDecimal totalAmount;

    @Column(name = "product_code", nullable = false, length = 32)
    private String productCode;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 16)
    @Builder.Default
    private Status status = Status.PENDING;

    @Column(name = "esewa_transaction_code", length = 32)
    private String esewaTransactionCode;

    @Column(name = "esewa_ref_id", length = 32)
    private String esewaRefId;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "completed_at")
    private Instant completedAt;

    @PrePersist void onCreate() {
        if (createdAt == null) createdAt = Instant.now();
        if (status == null) status = Status.PENDING;
    }

    public enum Status {
        PENDING, COMPLETE, FAILED, CANCELED, NOT_FOUND, AMBIGUOUS
    }
}
