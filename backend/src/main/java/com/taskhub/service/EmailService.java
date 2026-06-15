package com.taskhub.service;

import jakarta.annotation.PostConstruct;
import jakarta.mail.internet.InternetAddress;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    private static final Logger log = LoggerFactory.getLogger(EmailService.class);

    private final JavaMailSender mailSender;

    @Value("${spring.mail.username:}")
    private String fromAddress;

    @Value("${spring.mail.host:}")
    private String mailHost;

    @Value("${app.frontend-url:http://localhost:5173}")
    private String frontendUrl;

    public EmailService(@org.springframework.beans.factory.annotation.Autowired(required = false)
                        JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    @PostConstruct
    void logMailStatus() {
        if (mailSender == null || mailHost == null || mailHost.isBlank()) {
            log.warn("""
                    ═══ EMAIL NOT CONFIGURED — invite emails will NOT be sent ═══
                    Create backend/application-local.yml with Gmail SMTP settings, or set:
                      MAIL_HOST=smtp.gmail.com
                      MAIL_USER=your@gmail.com
                      MAIL_PASSWORD=your-gmail-app-password
                    See backend/application-local.yml.example
                    """);
        } else {
            log.info("SMTP configured ({}) — invite emails will send from {}", mailHost, fromAddress);
        }
    }

    public boolean isConfigured() {
        return mailSender != null && mailHost != null && !mailHost.isBlank()
                && fromAddress != null && !fromAddress.isBlank();
    }

    public record EmailSendResult(boolean sent, String failureReason) {}

    public EmailSendResult sendProjectInvite(String toEmail, String projectName, String inviterName,
                                             String acceptUrl, String declineUrl) {
        if (!isConfigured()) {
            log.info("""
                    Invite email NOT sent (mail not configured) → {}
                    ACCEPT:  {}
                    DECLINE: {}
                    """, toEmail, acceptUrl, declineUrl);
            return new EmailSendResult(false,
                    "SMTP is not configured. Add backend/application-local.yml (see application-local.yml.example).");
        }
        try {
            var message = mailSender.createMimeMessage();
            var helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom(new InternetAddress(fromAddress, "TaskHub Pro"));
            helper.setTo(toEmail);
            helper.setSubject("Invitation to join \"" + projectName + "\" on TaskHub Pro");
            helper.setText(buildInviteHtml(projectName, inviterName, acceptUrl, declineUrl), true);
            mailSender.send(message);
            log.info("Invite email sent to {} for project {}", toEmail, projectName);
            return new EmailSendResult(true, null);
        } catch (Exception e) {
            log.error("Failed to send invite email to {}: {} — ACCEPT: {} DECLINE: {}",
                    toEmail, e.getMessage(), acceptUrl, declineUrl);
            String reason = e.getMessage() != null && e.getMessage().toLowerCase().contains("auth")
                    ? "Gmail rejected the App Password in application-local.yml. Create a new one at "
                      + "https://myaccount.google.com/apppasswords, update the password, restart backend."
                    : "Email send failed: " + e.getMessage();
            return new EmailSendResult(false, reason);
        }
    }

    private String buildInviteHtml(String projectName, String inviterName,
                                   String acceptUrl, String declineUrl) {
        return """
                <div style="font-family:sans-serif;max-width:520px;margin:0 auto;color:#1e293b;">
                  <h2 style="color:#2563eb;">TaskHub Pro — Project invite</h2>
                  <p><strong>%s</strong> invited you to join <strong>%s</strong>.</p>
                  <p style="color:#64748b;font-size:14px;">Accept within 7 days to view project tasks. If you decline, the invite will be cancelled.</p>
                  <p style="margin:28px 0;">
                    <a href="%s" style="background:#2563eb;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:600;margin-right:12px;">Accept invite</a>
                    <a href="%s" style="background:#fff;color:#dc2626;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:600;border:1px solid #fecaca;">Decline</a>
                  </p>
                  <p style="font-size:12px;color:#94a3b8;">No account yet? Sign up with this email first, then click Accept again.</p>
                </div>
                """.formatted(inviterName, projectName, acceptUrl, declineUrl);
    }

    public String buildInviteAcceptUrl(String token) {
        return baseUrl() + "/invites/accept/" + token;
    }

    public String buildInviteDeclineUrl(String token) {
        return baseUrl() + "/invites/decline/" + token;
    }

    private String baseUrl() {
        return frontendUrl.replaceAll("/$", "");
    }
}
