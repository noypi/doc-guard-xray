import config from "@/config";

export interface FetchOpts {
    signal?: AbortSignal
    apiKey?: string
}

export function authHeaders(extra?: HeadersInit, apiKey?: string): HeadersInit {
    return {
        "Content-Type": "application/json",
        ...config.api.getApiKeyHeader(apiKey),
        ...extra,
    };
}