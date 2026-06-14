package com.taskhub.config;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

/**
 * Hibernate ddl-auto=update adds Java enum values but does not widen PostgreSQL CHECK
 * constraints created on first boot. Refresh notification type constraint when needed.
 */
@Component
public class PostgresSchemaFixRunner implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(PostgresSchemaFixRunner.class);

    private final JdbcTemplate jdbc;

    public PostgresSchemaFixRunner(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    @Override
    public void run(ApplicationArguments args) {
        try {
            jdbc.execute("ALTER TABLE notifications DROP CONSTRAINT IF EXISTS notifications_type_check");
            jdbc.execute("""
                ALTER TABLE notifications ADD CONSTRAINT notifications_type_check CHECK (type IN (
                    'TASK_ASSIGNED',
                    'TASK_UPDATED',
                    'TASK_COMMENT',
                    'TASK_DUE_SOON',
                    'TASK_OVERDUE',
                    'SRS_TICKETS_CREATED',
                    'PROJECT_INVITE',
                    'PROJECT_CHAT',
                    'PERSONAL_REMINDER',
                    'SYSTEM'
                ))
                """);
            log.debug("Updated notifications_type_check constraint");
        } catch (Exception e) {
            log.debug("Skipped notifications constraint update: {}", e.getMessage());
        }
    }
}
