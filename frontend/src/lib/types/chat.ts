// -- Chat & Guardrail X-Ray
// --> /api/v1/chat
// --> /api/v1/chat/stream

export interface ChatRequest {
    prompt: string;
    source: string;
}

export interface Citation {
    documentId: string;
    title: string;
    slug: string;
    snippet: string;
    score: number;
}

export interface XRayTrace {
    traceId: string;
    originalPrompt: string;
    maskedPrompt: string;
    piiRedactedCount: number;
    citations: Citation[];
    tokensUsed: number;
    remainingMonthlyQuota: number;
    latencyMs: number;
}

export interface ChatResponse {
    answer: string;
    xray: XRayTrace;
}

export enum ChatStreamEventType {
    Token = "token",
    XRay = "xray",
    Error = "error",
}

export interface ChatStreamEvent {
    type: ChatStreamEventType;
    content?: string | null
    xray?: XRayTrace | null;

}

export interface QuotaInfo {
    used: number;
    limit: number;
    resetLabel?: string;
}