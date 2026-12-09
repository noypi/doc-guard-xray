-- ============================================================================
-- DocGuard X-Ray: Create Non-Bypass Runtime Role for RLS Enforcement
-- Location: backend/src/main/resources/db/migration/V2__add_role.sql
-- ============================================================================

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_roles WHERE rolname = 'docguard_app'
    ) THEN
        CREATE ROLE docguard_app
            LOGIN
            NOSUPERUSER
            NOBYPASSRLS
            NOCREATEDB
            NOCREATEROLE
            NOREPLICATION;
    END IF;
END
$$;

-- Set or rotate the password outside version control when needed:
-- ALTER ROLE docguard_app WITH PASSWORD 'your-strong-password';

GRANT USAGE ON SCHEMA public TO docguard_app;

GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE
    tenants,
    api_keys,
    documents,
    usage_logs,
    vector_store
TO docguard_app;

ALTER DEFAULT PRIVILEGES IN SCHEMA public
    GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO docguard_app;

GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO docguard_app;

ALTER DEFAULT PRIVILEGES IN SCHEMA public
    GRANT USAGE, SELECT ON SEQUENCES TO docguard_app;