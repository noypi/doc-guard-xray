package com.noypi.docguardxray.mcp;

import java.util.List;
import java.util.Map;

import org.springframework.ai.document.Document;
import org.springframework.ai.mcp.annotation.McpTool;
import org.springframework.ai.mcp.annotation.McpToolParam;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import com.noypi.docguardxray.ai.ChatDtos;
import com.noypi.docguardxray.ai.RagChatService;
import com.noypi.docguardxray.common.ActiveDocumentLookup;
import com.noypi.docguardxray.constant.UsageSource;
import com.noypi.docguardxray.tenant.TenantContext;

@Component 
public class DocGuardMcpTools {
    
    private final RagChatService ragChatService;
    private final ActiveDocumentLookup documentLookup;

    public DocGuardMcpTools(
            RagChatService ragChatService,
            ActiveDocumentLookup documentLookup
    ) {
        this.ragChatService = ragChatService;
        this.documentLookup = documentLookup;
    }

    @McpTool (
        name = "search_knowledge_base",
        description = "Search the authenticated tenant's knowledge base documents for relevant passages."
    )
    @Transactional
    public List<SearchResult> searchKnowledgeBase(
        @McpToolParam(description = "Search query string", required = true) String query,
        @McpToolParam(description = "Maximum number of results to return (1-20)", required = false) Integer topK
    ) {
        TenantContext.require();

        return this.documentLookup.queryDocs(query, topK, null).stream()
                .map(DocGuardMcpTools::toSearchResult)
                .toList();
    }

    @McpTool(
        name = "ask_with_pii_guard",
        description = "Ask a grounded question against the tenant's knowledge base with pre-LLM PII redaction and quota enforcement"
    )
    @Transactional
    public AskGuardResult askWithPiiGuard(
        @McpToolParam(description = "User question or prompt to evaluate", required = true) String question
    ) {
        ChatDtos.ChatResponse response = this.ragChatService.chat(
            new ChatDtos.ChatRequest(question, UsageSource.MCP)
        );

        return new AskGuardResult(
            response.answer(),
            response.xray().piiRedactedCount(),
            response.xray().citations(),
            response.xray().traceId());
    }

    private static SearchResult toSearchResult(Document doc) {
        Map<String, Object> meta = doc.getMetadata();
        String title = meta.getOrDefault("title", "").toString();
        String slug = meta.getOrDefault("slug", "").toString();
        String snippet = doc.getText() == null
                ? ""
                : doc.getText();
        double score = meta.get("distance") instanceof Number n
                ? 1.0 - n.doubleValue()
                : 0.0;

        return new SearchResult(title, slug, snippet, score);
    }

    public record SearchResult(
        String documentTitle,
        String slug,
        String snippet,
        double score) {}

    public record AskGuardResult(
        String answer,
        int piiRedacted,
        List<ChatDtos.Citation> citations,
        String traceId) {}
}
