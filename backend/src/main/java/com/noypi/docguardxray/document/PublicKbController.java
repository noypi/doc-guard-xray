package com.noypi.docguardxray.document;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.noypi.docguardxray.document.DocumentDtos.DocumentResponse;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;


@RestController
@RequestMapping("/api/v1/public/kb")
public class PublicKbController {
    
    private static final Logger log = LoggerFactory.getLogger(PublicKbController.class);
    private final DocumentService documentService;

    public PublicKbController(DocumentService documentService) {
        this.documentService = documentService;
    }

    @GetMapping("/{tenantSlug}/{docSlug}")
    @Transactional(readOnly = true)
    public ResponseEntity<DocumentResponse> getPublicDocument(
            @PathVariable String tenantSlug,
            @PathVariable String docSlug
    ) {
        log.info("Received request to fetch public document for tenant: {}, slug: {}", tenantSlug, docSlug);
        return ResponseEntity.ok(this.documentService.getPublicDocument(tenantSlug, docSlug));
    }
}
