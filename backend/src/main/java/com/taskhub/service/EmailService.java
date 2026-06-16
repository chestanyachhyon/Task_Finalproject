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

    public EmailSendResult sendTemporaryPassword(String toEmail, String userName, String tempPassword) {
        if (!isConfigured()) {
            log.warn("Temporary password email NOT sent (mail not configured) → {}", toEmail);
            return new EmailSendResult(false,
                    "SMTP is not configured. Add backend/application-local.yml (see application-local.yml.example).");
        }
        try {
            var message = mailSender.createMimeMessage();
            var helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom(new InternetAddress(fromAddress, "TaskHub Pro"));
            helper.setTo(toEmail);
            helper.setSubject("Your TaskHub Pro temporary password");
            helper.setText(buildTempPasswordHtml(userName, tempPassword), true);
            mailSender.send(message);
            log.info("Temporary password email sent to {}", toEmail);
            return new EmailSendResult(true, null);
        } catch (Exception e) {
            log.error("Failed to send temporary password email to {}: {}", toEmail, e.getMessage());
            String reason = e.getMessage() != null && e.getMessage().toLowerCase().contains("auth")
                    ? "Gmail rejected the App Password. Update application-local.yml and restart the backend."
                    : "Email send failed: " + e.getMessage();
            return new EmailSendResult(false, reason);
        }
    }

    private String buildTempPasswordHtml(String userName, String tempPassword) {
        String loginUrl = baseUrl() + "/login";
        return """
                <div style="font-family:sans-serif;max-width:520px;margin:0 auto;color:#1e293b;">
                  <h2 style="color:#2563eb;">TaskHub Pro — Password reset</h2>
                  <p>Hi %s,</p>
                  <p>You requested a temporary password. Use it to sign in, then change your password in <strong>Profile</strong>.</p>
                  <p style="background:#f1f5f9;padding:16px;border-radius:8px;font-size:18px;font-family:monospace;letter-spacing:1px;">
                    <strong>%s</strong>
                  </p>
                  <p style="margin:28px 0;">
                    <a href="%s" style="background:#2563eb;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:600;">Sign in</a>
                  </p>
                  <p style="font-size:12px;color:#94a3b8;">If you did not request this, contact support or sign in with Google if your account uses it.</p>
                </div>
                """.formatted(userName, tempPassword, loginUrl);
    }

    public EmailSendResult sendWelcomeCredentials(String toEmail, String userName,
                                                  String password, String organizationName) {
        if (!isConfigured()) {
            log.warn("Welcome credentials email NOT sent (mail not configured) → {}", toEmail);
            return new EmailSendResult(false,
                    "SMTP is not configured. Add backend/application-local.yml (see application-local.yml.example).");
        }
        try {
            var message = mailSender.createMimeMessage();
            var helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom(new InternetAddress(fromAddress, "TaskHub Pro"));
            helper.setTo(toEmail);
            helper.setSubject("Welcome to TaskHub Pro — your organization account");
            helper.setText(buildWelcomeHtml(userName, toEmail, password, organizationName), true);
            mailSender.send(message);
            log.info("Welcome credentials email sent to {}", toEmail);
            return new EmailSendResult(true, null);
        } catch (Exception e) {
            log.error("Failed to send welcome email to {}: {}", toEmail, e.getMessage());
            return new EmailSendResult(false, "Email send failed: " + e.getMessage());
        }
    }

    private String buildWelcomeHtml(String userName, String email, String password, String orgName) {
        String loginUrl = baseUrl() + "/login";
        String orgPanelUrl = baseUrl() + "/organization";
        return """
                <div style="font-family:sans-serif;max-width:520px;margin:0 auto;color:#1e293b;">
                  <h2 style="color:#2563eb;">Welcome to TaskHub Pro</h2>
                  <p>Hi %s,</p>
                  <p>Your organization <strong>%s</strong> is ready. Use these credentials to sign in:</p>
                  <p style="background:#f1f5f9;padding:16px;border-radius:8px;font-size:14px;">
                    Email: <strong>%s</strong><br/>
                    Password: <strong style="font-family:monospace;font-size:16px;">%s</strong>
                  </p>
                  <p style="color:#64748b;font-size:14px;">Change your password in Profile after signing in.</p>
                  <p style="margin:28px 0;">
                    <a href="%s" style="background:#2563eb;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:600;margin-right:8px;">Sign in</a>
                    <a href="%s" style="background:#fff;color:#2563eb;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:600;border:1px solid #bfdbfe;">Organization panel</a>
                  </p>
                </div>
                """.formatted(userName, orgName, email, password, loginUrl, orgPanelUrl);
    }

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
