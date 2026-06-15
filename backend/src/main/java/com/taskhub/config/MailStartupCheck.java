package com.taskhub.config;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnBean;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.JavaMailSenderImpl;
import org.springframework.stereotype.Component;

import jakarta.annotation.PostConstruct;

@Component
@ConditionalOnBean(JavaMailSender.class)
public class MailStartupCheck {

    private static final Logger log = LoggerFactory.getLogger(MailStartupCheck.class);

    private final JavaMailSender mailSender;

    @Value("${spring.mail.username:}")
    private String username;

    public MailStartupCheck(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    @PostConstruct
    void verifyGmailConnection() {
        if (!(mailSender instanceof JavaMailSenderImpl impl)) return;
        if (username == null || username.isBlank()) return;
        try {
            impl.testConnection();
            log.info("Gmail SMTP ready — invite emails will send from {}", username);
        } catch (Exception e) {
            log.error("""
                    ═══ GMAIL SMTP LOGIN FAILED ═══
                    Account: {}
                    Error: {}
                    Fix: open https://myaccount.google.com/apppasswords
                    Create a new App Password, update backend/application-local.yml, restart backend.
                    """, username, e.getMessage());
        }
    }
}
