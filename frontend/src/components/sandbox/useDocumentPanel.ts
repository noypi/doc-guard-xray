import config from "@/config";
import { MB } from "@/constants/size";
import { createDocument, deleteDocument, getDocument } from "@/lib/apis/document";
import { DocumentResponse, DocumentSummaryResponse } from "@/lib/types/document";
import { isApiError } from "@/lib/utils/error";
import { SubmitEvent, useEffect, useState } from "react";
import { fetchDocumentForTenant } from "./documentPanel.api";
import { getByteSize, validateBytes } from "./documentPanel.util";
import { NotifyErrorFunc } from "./sandbox.types";
import { useSandboxApiKey } from "./SandboxContext";

export function useDocumentPanel(notifyErrorHandler: NotifyErrorFunc) {
    const apiKey = useSandboxApiKey();
    const [docs, setDocs] = useState<DocumentSummaryResponse[]>([]);
    const [loading, setLoading] = useState(true);

    // CREATE form state
    const [slug, setSlug] = useState("");
    const [title, setTitle] = useState("");
    const [content, setContent] = useState("");
    const [isPublic, setIsPublic] = useState(false);
    const [sizeError, setSizeError] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);

    // UPDATE state
    const [editingDoc, setEditingDoc] = useState<DocumentResponse | null>(null);
    const [loadingEditDoc, setLoadingEditDoc] = useState(false);

    useEffect(() => {
        let active = true;
        const controller = new AbortController();

        fetchDocumentForTenant(controller.signal, apiKey).then(result => {
            if (!active) {
                return;
            }

            if (result.ok) {
                setDocs(result.docs);
            } else if (!controller.signal.aborted) {
                notifyErrorHandler(result.message, result.traceId);
            }
            setLoading(false);
        }).catch(err => {
            if (!active) {
                return;
            }
            const msg = isApiError(err)
                ? err.message
                : "Failed to load documents.";
            notifyErrorHandler(msg);
        });

        return () => {
            active = false;
            controller.abort();
        };
    }, [notifyErrorHandler, apiKey]);

    const refreshDocuments = async () => {
        setLoading(true);
        const result = await fetchDocumentForTenant(undefined, apiKey);
        if (result.ok) {
            setDocs(result.docs);
        } else {
            notifyErrorHandler(result.message, result.traceId);
        }
        setLoading(false);
    };

    const handleFilePick = async (file?: File) => {
        if (!file) {
            return;
        }

        if (file.size > config.document.MAX_DOC_BYTES) {
            setSizeError(`File exceeds 2 MB lmit (${(file.size / MB)}).`)
            return;
        }

        const text = await file.text();
        if (!validateBytes(text)) {
            setSizeError("content exceeds 2 MB limit.");
            return;
        }

        setSizeError(null);
        if (!title) {
            // remove extension
            setTitle(file.name.replace(/\.[^/.]+$/,""));
        }
        if (!slug) {
            setSlug(
                file.name
                    .replace(/\.[^/.]+$/, "")
                    .toLowerCase()
                    .replace(/[^a-z0-9-]+/g, "-")
            )
        }
        setContent(text);
    };

    const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!validateBytes(content)) {
            setSizeError("Document content exceeds the 2 MB limit.");
            return;
        }
        setSizeError(null);
        setSubmitting(true);
        try {
            await createDocument({
                slug, title, content, isPublic
            }, { apiKey });
            setSlug("");
            setTitle("");
            setContent("");
            setIsPublic(false);
            await refreshDocuments();
        } catch (err: unknown) {
            const msg = isApiError(err)
                ? err.message
                : "Network error while creating document";
            notifyErrorHandler(msg);
        } finally {
            setSubmitting(false);
        }
    }

    const openEditModal = async (doc: DocumentSummaryResponse) => {
        setLoadingEditDoc(true);
        try {
            const fullDoc = await getDocument(doc.id, { apiKey });
            setEditingDoc(fullDoc);
        } catch (err: unknown) {
            const msg = isApiError(err)
                ? err.message
                : "Network error while creating document";
            notifyErrorHandler(msg);
        } finally {
            setLoadingEditDoc(false);
        }
    }

    const handleDelete = async (id: string) => {
        try {
            await deleteDocument(id, { apiKey });
            setDocs(prev => prev.filter(d => d.id !== id));
        } catch (err: unknown) {
            const msg = isApiError(err)
                ? err.message
                : "Network error while deleting document";
            notifyErrorHandler(msg);
        }
    }

    const currentBytes = getByteSize(content);

    return {
        handleDelete,
        handleFilePick,
        handleSubmit,
        openEditModal,
        refreshDocuments,
        currentBytes,
        docs,
        setDocs,
        editingDoc,
        setEditingDoc,
        loading,
        setLoading,
        sizeError,
        setSizeError,
        loadingEditDoc,
        setLoadingEditDoc,
        submitting,
        setSubmitting,
        slug,
        setSlug,
        title, 
        setTitle,
        content,
        setContent,
        isPublic,
        setIsPublic,
    };
}

