package com.taskhub.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    private static final Logger log = LoggerFactory.getLogger(EmailService.class);

    private final JavaMailSender mailSender;

    @Value("${spring.mail.username:}")
    private String fromAddress;

    @Value("${app.frontend-url:http://localhost:5173}")
    private String frontendUrl;

    public EmailService(@org.springframework.beans.factory.annotation.Autowired(required = false)
                        JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    public void sendProjectInvite(String toEmail, String projectName, String inviterName) {
        if (mailSender == null || fromAddress == null || fromAddress.isBlank()) {
            log.info("Mail not configured — skipped invite email to {} for project {}", toEmail, projectName);
            return;
        }
        try {
            SimpleMailMessage msg = new SimpleMailMessage();
            msg.setFrom(fromAddress);
            msg.setTo(toEmail);
            msg.setSubject("You were invited to " + projectName + " on TaskHub Pro");
            msg.setText("""
                    Hi,

                    %s invited you to join the project "%s" on TaskHub Pro.

                    Sign up or sign in to accept the invite:
                    %s/login

                    — TaskHub Pro
                    """.formatted(inviterName, projectName, frontendUrl));
            mailSender.send(msg);
        } catch (Exception e) {
            log.warn("Failed to send invite email to {}: {}", toEmail, e.getMessage());
        }
    }
}
