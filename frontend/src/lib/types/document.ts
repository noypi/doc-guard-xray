// --- Documents & Public KB
// --> /api/v1/documents
// --> /api/v1/public/kb/{tenantSlug}/{docSlug}

export interface CreateDocumentRequest {
    slug: string;
    title: string;
    content: string;
    isPublic: boolean;
} 

export interface UpdateDocumentRequest {
    title: string;
    content: string;
    isPublic: boolean;
}

export interface DocumentResponse {
    id: string;
    tenantId: string;
    version: number;
    slug: string;
    title: string;
    content: string;
    contentHash: string;
    isPublic: boolean;
    createdAt: string;
    updatedAt: string;
}

export interface DocumentSummaryResponse {
    id: string;
    version: number;
    slug: string;
    title: string;
    isPublic: boolean;
    updatedAt: string;
}

export interface PublicKbArticleResponse {
    tenantSlug: string;
    slug: string;
    title: string;
    summary: string;
    content: string;
    version: number;
    updatedAt: string;
}
