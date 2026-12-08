import config from "@/config";
import { ChatRequest, ChatResponse, ChatStreamEvent, ChatStreamEventType, XRayTrace } from "@/lib/types/chat";
import { authHeaders, FetchOpts } from "./client";
import { ApiError } from "./ApiError";
import { parseApiError } from "./error";
import { createParser } from "eventsource-parser";
import { isString } from "@/lib/utils/string";

export async function sendChat(payload: ChatRequest, { signal, apiKey }: FetchOpts = {}): Promise<ChatResponse> {
    try {
        payload.source = config.client.USAGE_SOURCE;
        const response = await fetch(config.chat.getChatUrl(), {
            method: "POST",
            headers: authHeaders({}, apiKey),
            body: JSON.stringify({ ...payload, source: config.client.USAGE_SOURCE }),
            signal,
        });

        if (!response.ok) {
            throw await parseApiError(response);
        }
        
        return (await response.json()) as ChatResponse;
    } catch (err) {
        if (err instanceof ApiError) {
            throw err;
        }

        // Network error, CORS issue, or aborted
        throw new ApiError(
            err instanceof Error ? err.message: "Network error while sending chat",
            0
        );
    }
}

// SSE Stream chat

export interface StreamChatCallbacks {
    onXRay?: (xray: NonNullable<ChatStreamEvent["xray"]>) => void;
    onToken?: (token: string) => void;
    onError?: (error: Error) => void;
}

export async function streamChat(
    payload: ChatRequest,
    callbacks: StreamChatCallbacks,
    { signal, apiKey }: FetchOpts = {}
): Promise<void> {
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

    const safeErrorHandler = (err: ApiError) => {
        if (!callbacks.onError) {
            throw err;
        }

        try {
            callbacks.onError(err);
        } catch (error) {
            console.warn("onError handler failed to handle error:", error);
        }
    };

    try {
        const response = await fetch(config.chat.getChatStreamUrl(), {
            method: "POST",
            headers: authHeaders({ Accept: "text/event-stream" }, apiKey),
            body: JSON.stringify({ ...payload, source: config.client.USAGE_SOURCE }),
            signal,
            cache: "no-store",
        });

        if (!response.ok) {
            const apiError = await parseApiError(response);
            safeErrorHandler(apiError);
            return;
        }

        if (!response.body) {
            const err = new Error("Response body stream is empty");
            safeErrorHandler(err);
            return;
        }

        const parser = createParser({
            onEvent(event) {
                if (!event.data) {
                    return;
                }

                if (event.event === ChatStreamEventType.Token) {
                    const parsed = safeJsonParse<{ text?: string }>(event.data);
                    if (isString(parsed?.text)) {
                        callbacks.onToken?.(parsed.text);
                    } else {
                        const err = new ApiError("SSE: invalid token data", 0);
                        safeErrorHandler(err);
                        abortController.abort(err);
                    }
                } else if (event.event === ChatStreamEventType.XRay) {
                    const parsed = safeJsonParse<XRayTrace>(event.data);
                    if (parsed) {
                        callbacks.onXRay?.(parsed);
                    } else {
                        const err = new ApiError("SSE: invalid XRay data", 0);
                        safeErrorHandler(err);
                        abortController.abort(err);
                    }
                }
            }
        });

        const reader = response.body.getReader();
        const decoder = new TextDecoder("utf-8");

        try {
            while(true) {
                if (abortController.signal.aborted) {
                    break;
                }
                const { value, done } = await reader.read();
                if (done) {
                    const trailing = decoder.decode();
                    if (trailing) {
                        parser.feed(trailing);
                    }
                    break;
                }

                const chunk = decoder.decode(value, { stream: true });
                parser.feed(chunk);
            }
        } finally {
            reader.releaseLock();
        }

    } catch (err) {
        if (abortController.signal.reason instanceof ApiError) {
            safeErrorHandler(abortController.signal.reason);
        } else {
            const error = (err instanceof ApiError)
            ? err
             // Network error, CORS issue, or aborted
            : new ApiError(
                err instanceof Error ? err.message: "Network error while sending stream chat",
                0
            );

            safeErrorHandler(error);
        }
    }
}

function safeJsonParse<T>(data: string): T | null {
    try {
        return JSON.parse(data) as T;
    } catch (err) {
        console.warn("Failed to parse SSE JSON payload:", err, data);
        return null;
    }
}