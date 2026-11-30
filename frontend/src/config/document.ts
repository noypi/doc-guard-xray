import { MB } from "@/constants/size";
import { API_BASE_URL } from "./api";

export const MAX_DOC_BYTES = 2 * MB; // 2 MB

export function getPublicKbUrl(tenantSlug: string, docSlug: string): string {
    return `${API_BASE_URL}/api/v1/public/kb/${encodeURIComponent(tenantSlug)}/${encodeURIComponent(docSlug)}`;
}

export function getDocumentsUrl() {
    return `${API_BASE_URL}/api/v1/documents`;
}

export function getDocumentsIdUrl(id: string) {
    return `${API_BASE_URL}/api/v1/documents/${encodeURIComponent(id)}`;
}