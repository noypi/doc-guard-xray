// --- ISR / SSR Public KB Fetch

import { CreateDocumentRequest, DocumentResponse, DocumentSummaryResponse, PublicKbArticleResponse, UpdateDocumentRequest } from "@/lib/types/document";
import config from "@/config";
import { parseApiError } from "./error";
import { ApiError } from "./ApiError";
import { authHeaders } from "./client";

export async function fetchPublicKbArticle(
    tenantSlug: string,
    docSlug: string,
    signal?: AbortSignal
): Promise<PublicKbArticleResponse | null> {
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

    const url = config.document.getPublicKbUrl(tenantSlug, docSlug);

    try {
        const response = await fetch(url, {
            next: { revalidate: config.client.NEXT_FETCH_REVALIDATE_SEC },
            signal,
        });

        if (response.status == 404) {
            return null;
        }

        if (!response.ok) {
            throw await parseApiError(response);
        }

        return (await response.json()) as PublicKbArticleResponse;
    } catch (error) {
        if (error instanceof ApiError && error.status === 404) {
            return null;
        }
        throw error;
    }
}

// --- CRUD

interface FetchDocumentOpts {
    signal?: AbortSignal
    apiKey?: string
}

export async function listDocuments({ signal, apiKey }: FetchDocumentOpts = {}): Promise<DocumentSummaryResponse[]> {
    try {
        const response = await fetch(config.document.getDocumentsUrl(), {
            headers: config.api.getApiKeyHeader(apiKey),
            cache: "no-store",
            signal,
        });

        if (!response.ok) {
            throw await parseApiError(response);
        }

        return (await response.json()) as DocumentSummaryResponse[];
    } catch (err) {
        if (err instanceof ApiError) {
            throw err;
        }

        // Network error, CORS issue, or aborted
        throw new ApiError(
            err instanceof Error ? err.message: "Network error while listing documents",
            0
        );
    }
    
}

export async function getDocument(id: string, { signal, apiKey }: FetchDocumentOpts = {}): Promise<DocumentResponse> {
    try {
        const response = await fetch(config.document.getDocumentsIdUrl(id), {
            headers: config.api.getApiKeyHeader(apiKey),
            cache: "no-store",
            signal,
        });

        if (!response.ok) {
            throw await parseApiError(response);
        }

        return (await response.json()) as DocumentResponse;
    } catch (err) {
        if (err instanceof ApiError) {
            throw err;
        }

        // Network error, CORS issue, or aborted
        throw new ApiError(
            err instanceof Error ? err.message: "Network error while listing documents",
            0
        );
    }
    
}

export async function createDocument(
    payload: CreateDocumentRequest,
    { signal, apiKey }: FetchDocumentOpts = {}
) {
    try {
        const response = await fetch(config.document.getDocumentsUrl(), {
            method: "POST",
            headers: authHeaders({}, apiKey),
            body: JSON.stringify(payload),
            signal,
        });

        if (!response.ok) {
            throw await parseApiError(response);
        }

        return (await response.json()) as DocumentResponse;
    } catch (err) {
        if (err instanceof ApiError) {
            throw err;
        }

        // Network error, CORS issue, or aborted
        throw new ApiError(
            err instanceof Error ? err.message: "Network error while creating document",
            0
        );
    }
}

export async function updateDocument(
    id: string,
    payload: UpdateDocumentRequest,
    { signal, apiKey }: FetchDocumentOpts = {}
): Promise<DocumentResponse> {
    try {
        const response = await fetch(config.document.getDocumentsIdUrl(id), {
            method: "PUT",
            headers: authHeaders({}, apiKey),
            body: JSON.stringify(payload),
            signal,
        });

        if (!response.ok) {
            throw await parseApiError(response);
        }

        return (await response.json()) as DocumentResponse;
    } catch (err) {
        if (err instanceof ApiError) {
            throw err;
        }

        // Network error, CORS issue, or aborted
        throw new ApiError(
            err instanceof Error ? err.message: "Network error while updating document",
            0
        );
    }
}

export async function deleteDocument(id: string, { signal, apiKey }: FetchDocumentOpts = {}): Promise<void> {
    try {
        const response = await fetch(config.document.getDocumentsIdUrl(id), {
            method: "DELETE",
            headers: config.api.getApiKeyHeader(apiKey),
            signal,
        });

        if (!response.ok) {
            throw await parseApiError(response);
        }

    } catch (err) {
        if (err instanceof ApiError) {
            throw err;
        }

        // Network error, CORS issue, or aborted
        throw new ApiError(
            err instanceof Error ? err.message: "Network error while deleting document",
            0
        );
    }
}