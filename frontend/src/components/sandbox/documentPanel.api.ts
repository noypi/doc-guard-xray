import { listDocuments } from "@/lib/apis/document";
import { DocumentSummaryResponse } from "@/lib/types/document";

export async function fetchDocumentForTenant(
    signal?: AbortSignal,
    apiKey?: string
): Promise<
    | { ok: true; docs: DocumentSummaryResponse[] }
    | { ok: false; message: string, traceId?: string }
> {
    try {
        const docs = await listDocuments({ signal, apiKey });
        return {
            ok: true,
            docs,
        };
    } catch (err) {
        if ((err as Error)?.name === "AbortError") {
            return { ok: true, docs: [] };
        }

        return {
            ok: false,
            message: "Network error while loading documents."
        };
    }
}