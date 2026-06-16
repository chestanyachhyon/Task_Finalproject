package com.taskhub.config;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

/**
 * Applies schema updates when Hibernate ddl-auto misses columns on existing tables.
 */
@Component
public class DatabaseSchemaMigration implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(DatabaseSchemaMigration.class);

    private final JdbcTemplate jdbc;

    public DatabaseSchemaMigration(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    @Override
    public void run(ApplicationArguments args) {
        try {
            migratePayments();
            migrateProjects();
            migrateUsers();
            migrateOrganizationMembers();
            log.info("Database schema migration check complete");
        } catch (Exception e) {
            log.warn("Schema migration skipped or partial: {}", e.getMessage());
        }
    }

    private void migratePayments() {
        addColumnIfMissing("payments", "guest_checkout",
                "ALTER TABLE payments ADD COLUMN guest_checkout BOOLEAN NOT NULL DEFAULT FALSE");
        addColumnIfMissing("payments", "payer_email",
                "ALTER TABLE payments ADD COLUMN payer_email VARCHAR(320)");
        addColumnIfMissing("payments", "organization_name",
                "ALTER TABLE payments ADD COLUMN organization_name VARCHAR(255)");
        addColumnIfMissing("payments", "organization_id",
                "ALTER TABLE payments ADD COLUMN organization_id BIGINT");
        try {
            jdbc.execute("ALTER TABLE payments ALTER COLUMN user_id DROP NOT NULL");
        } catch (Exception ignored) {
            // already nullable
        }
    }

    private void migrateProjects() {
        addColumnIfMissing("projects", "organization_id",
                "ALTER TABLE projects ADD COLUMN organization_id BIGINT");
    }

    private void migrateUsers() {
        addColumnIfMissing("users", "last_login_at",
                "ALTER TABLE users ADD COLUMN last_login_at TIMESTAMP WITH TIME ZONE");
    }

    private void migrateOrganizationMembers() {
        try {
            Integer count = jdbc.queryForObject("""
                    SELECT COUNT(*) FROM pg_constraint c
                    JOIN pg_class t ON c.conrelid = t.oid
                    WHERE t.relname = 'organization_members'
                      AND c.conname = 'organization_members_role_check'
                    """, Integer.class);
            if (count == null || count == 0) {
                return;
            }
            String def = jdbc.queryForObject("""
                    SELECT pg_get_constraintdef(c.oid)
                    FROM pg_constraint c
                    JOIN pg_class t ON c.conrelid = t.oid
                    WHERE t.relname = 'organization_members'
                      AND c.conname = 'organization_members_role_check'
                    """, String.class);
            if (def != null && def.contains("TEAM_LEAD")) {
                return;
            }
            jdbc.execute("ALTER TABLE organization_members DROP CONSTRAINT organization_members_role_check");
            jdbc.execute("""
                    ALTER TABLE organization_members ADD CONSTRAINT organization_members_role_check
                    CHECK (role IN ('OWNER', 'ADMIN', 'TEAM_LEAD', 'MEMBER'))
                    """);
            log.info("Updated organization_members_role_check to include TEAM_LEAD");
        } catch (Exception e) {
            log.warn("organization_members role constraint migration failed: {}", e.getMessage());
        }
    }

    private void addColumnIfMissing(String table, String column, String ddl) {
        Integer count = jdbc.queryForObject("""
                SELECT COUNT(*) FROM information_schema.columns
                WHERE table_schema = 'public' AND table_name = ? AND column_name = ?
                """, Integer.class, table, column);
        if (count != null && count == 0) {
            jdbc.execute(ddl);
            log.info("Applied migration: {}.{}", table, column);
        }
    }
}
