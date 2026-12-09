package com.noypi.docguardxray.tenant;

import java.util.Objects;
import java.util.Optional;
import java.util.UUID;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

public class TenantContext {
    private static final Logger log = LoggerFactory.getLogger(TenantContext.class);
    private static final ThreadLocal<TenantInfo> HOLDER = new ThreadLocal<>();

    public record TenantInfo(UUID tenantId, String tenantSlug, int monthlyLimit) {}
    
    public static void setTenantInfo(UUID tenantId, String tenantSlug, int monthlyLimit) {
        HOLDER.set(new TenantInfo(tenantId, tenantSlug, monthlyLimit));
    }

    public static Optional<TenantInfo> current() {
        return Optional.ofNullable(HOLDER.get());
    }

    public static UUID getTenantId() {
        return require().tenantId();
    }

    public static int getMonthlyLimit() {
        return require().monthlyLimit();
    }

    public static TenantInfo require() {
        return current()
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Missing tenant context"));
    }

    public static void runtWithTenant(TenantInfo tenantInfo, Runnable runnable) {
        Objects.requireNonNull(runnable, "runtWithTenant runnable must not be null");

        boolean isSetHere = false;
        if (current().isEmpty() && tenantInfo != null) {
            isSetHere = true;
            setTenantInfo(tenantInfo.tenantId(), tenantInfo.tenantSlug(), tenantInfo.monthlyLimit());
        }

        try {
            runnable.run();
        } finally {
            if (isSetHere) {
                clear();
            }
        }
    }

    public static void clear() {
        HOLDER.remove();
    }
}
