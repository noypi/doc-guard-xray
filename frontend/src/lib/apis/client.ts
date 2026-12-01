import config from "@/config";

export function authHeaders(extra?: HeadersInit, apiKey?: string): HeadersInit {
    return {
        "Content-Type": "application/json",
        ...config.api.getApiKeyHeader(),
        ...extra,
    };
}