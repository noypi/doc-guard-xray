import config from "@/config";

export function authHeaders(extra?: HeadersInit): HeadersInit {
    return {
        "Content-Type": "application/json",
        ...config.api.getApiKeyHeader(),
        ...extra,
    };
}