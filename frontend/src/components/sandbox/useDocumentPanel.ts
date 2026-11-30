import config from "@/config";
import { MB } from "@/constants/size";
import { createDocument, deleteDocument, getDocument, updateDocument } from "@/lib/apis/document";
import { DocumentResponse, DocumentSummaryResponse, UpdateDocumentRequest } from "@/lib/types/document";
import { isApiError } from "@/lib/utils/error";
import { SubmitEvent, useEffect, useState } from "react";
import { fetchDocumentForTenant } from "./documentPanel.api";
import { getByteSize, validateBytes } from "./documentPanel.util";

export type NotifyErrorFunc = (message: string, traceId?: string) => void;

export function useDocumentPanel(notifyErrorHandler: NotifyErrorFunc) {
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
    const [editTitle, setEditTitle] = useState("");
    const [editContent, setEditContent] = useState("");
    const [editIsPublic, setEditIsPublic] = useState(false);
    const [editSizeError, setEditSizeError] = useState<string | null>(null);
    const [savingEdit, setSavingEdit] = useState(false);

    useEffect(() => {
        let active = true;
        const controller = new AbortController();

        fetchDocumentForTenant(controller.signal).then(result => {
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
    }, [notifyErrorHandler]);

    const refreshDocuments = async () => {
        setLoading(true);
        const result = await fetchDocumentForTenant();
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
            const res = await createDocument({
                slug, title, content, isPublic
            });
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
        setEditSizeError(null);
        try {
            const fullDoc = await getDocument(doc.id);
            setEditingDoc(fullDoc);
            setEditTitle(fullDoc.title);
            setEditContent(fullDoc.content);
            setEditIsPublic(fullDoc.isPublic);
        } catch (err: unknown) {
            const msg = isApiError(err)
                ? err.message
                : "Network error while creating document";
            notifyErrorHandler(msg);
        } finally {
            setLoadingEditDoc(false);
        }
    }

    const handleSavePut = async (e: SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!editContent || !editingDoc?.id) {
            return;
        }

        if (!validateBytes(editContent)) {
            setEditSizeError("Update content exceeds 2 MB limit.");
            return;
        }
        setEditSizeError(null);
        setSavingEdit(true);
        try {
            await updateDocument(editingDoc.id, {
                title: editTitle,
                content: editContent,
                isPublic: editIsPublic,
            });
            setEditingDoc(null);
            await refreshDocuments();
        } catch (err: unknown) {
            const msg = isApiError(err)
                ? err.message
                : "Network error while updating document";
            notifyErrorHandler(msg);
        } finally {
            setSavingEdit(false);
        }
    };

    const handleDelete = async (id: string) => {
        try {
            await deleteDocument(id);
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
        docs,
        loading,
        handleDelete,
        handleFilePick,
        handleSavePut,
        handleSubmit,
        openEditModal,
        currentBytes,
        sizeError,
        loadingEditDoc,
        editSizeError,
        submitting,
        savingEdit,
    };
}

