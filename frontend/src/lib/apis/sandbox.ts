import config from "@/config";

// for demo use only
// overrides NEXT_PUBLIC_API_KEY in sandbox page
let sandboxApiKey: string | null = null;

export function setSandboxApiKey(apiKey: string | null) {
    sandboxApiKey = apiKey;
}

export function getSandboxApiKey() {
    return sandboxApiKey;
}

export async function getActuatorHealth(signal?: AbortSignal, apiKey?: string): Promise<Response> {
    const abortController = new AbortController();
    if (signal) {
        if (signal.aborted) {
            abortController.abort(signal.reason);
        } else {
            signal.addEventListener("abort", () => abortController.abort(signal.reason), {
                once: true
            });
        }
    }
    console.log({
        signal,
        cache: "no-store",
        ...config.api.getApiKeyHeader(apiKey),
    })

    return fetch(config.sandbox.getActuatorHealthUrl(), {
        signal,
        cache: "no-store",
        headers: config.api.getApiKeyHeader(apiKey),
    });
}