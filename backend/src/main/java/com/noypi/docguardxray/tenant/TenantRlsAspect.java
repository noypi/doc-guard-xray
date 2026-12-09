package com.noypi.docguardxray.tenant;

import java.sql.SQLException;

import javax.sql.DataSource;

import org.aspectj.lang.annotation.Aspect;
import org.aspectj.lang.annotation.Before;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.jdbc.datasource.DataSourceUtils;
import org.springframework.stereotype.Component;
import org.springframework.transaction.support.TransactionSynchronizationManager;

@Aspect 
@Component
@Order(Ordered.LOWEST_PRECEDENCE)
public class TenantRlsAspect {
    
    private static final Logger log = LoggerFactory.getLogger(TenantRlsAspect.class);
    private final DataSource dataSource;

    public TenantRlsAspect(DataSource dataSource) {
        this.dataSource = dataSource;
    }

    @Before("@annotation(org.springframework.transaction.annotation.Transactional) || @within(org.springframework.transaction.annotation.Transactional)")
    public void applyTenantSession() {
        if (!TransactionSynchronizationManager.isActualTransactionActive()) {
            return;
        }
    
        log.debug("applyTenantSession tenant:{}", TenantContext.current());

        TenantContext.current().ifPresent(tenantInfo -> {
            var conn = DataSourceUtils.getConnection(this.dataSource);
            try (var stmt = conn.prepareStatement("SELECT set_config('app.current_tenant_id', ?, true)")) {
                stmt.setString(1, tenantInfo.tenantId().toString());
                stmt.execute();
            } catch (SQLException e) {
                throw new RuntimeException("Failed to set tenant ID in session", e);
            } finally {
                DataSourceUtils.releaseConnection(conn, this.dataSource);
            }
        });
    }
}
