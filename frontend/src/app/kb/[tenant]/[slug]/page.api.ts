import config from "@/config";
import { ApiError } from "@/lib/apis/ApiError";
import { fetchPublicKbArticle } from "@/lib/apis/document";
import { notFound } from "next/navigation";

export async function fetchArticle(tenant: string, slug: string) {
    try {
        return await fetchPublicKbArticle(
            tenant, 
            slug,
            AbortSignal.timeout(config.client.REQUEST_TIMEOUT_MS),
        );
    } catch (err) {
        if (err instanceof ApiError && err.status == 404) {
            notFound();
        }

        throw err;
    }
}