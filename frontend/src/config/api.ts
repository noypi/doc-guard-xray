export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";

// for demo only, should not expose API_KEY in production
const API_KEY = process.env.NEXT_PUBLIC_API_KEY ?? "";

export function getApiKeyHeader(apiKey?: string): HeadersInit {
    return { "X-API-KEY": apiKey ?? API_KEY };
}