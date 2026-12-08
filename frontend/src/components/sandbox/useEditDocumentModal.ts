import { SubmitEvent, useEffect, useState } from "react";
import { NotifyErrorFunc } from "./sandbox.types";
import { validateBytes } from "./documentPanel.util";
import { updateDocument } from "@/lib/apis/document";
import { isApiError } from "@/lib/utils/error";
import { DocumentResponse } from "@/lib/types/document";
import { useSandboxApiKey } from "./SandboxContext";

interface UseEditDocumentModalParams {
    editingDoc: DocumentResponse | null;
    onNotifyError: NotifyErrorFunc;
    onClose: () => void;
    onSaved: () => Promise<void> | void;
}

export function useEditDocumentModal({
    editingDoc, 
    onNotifyError,
    onClose,
    onSaved,
}: UseEditDocumentModalParams) {
    const [editTitle, setEditTitle] = useState("");
    const [editContent, setEditContent] = useState("");
    const [editIsPublic, setEditIsPublic] = useState(false);
    const [editSizeError, setEditSizeError] = useState<string | null>(null);
    const [savingEdit, setSavingEdit] = useState(false);
    const apiKey = useSandboxApiKey();

    useEffect(() => {
        if(!editingDoc) {
            return;
        }

        const frame = requestAnimationFrame(() => {
            setEditTitle(editingDoc.title);
            setEditContent(editingDoc.content);
            setEditIsPublic(editingDoc.isPublic);
            setEditSizeError(validateBytes(editingDoc.content) 
                ? null 
                : "Exceeds 2 MB limit."
            );
        });
        return () => {
            cancelAnimationFrame(frame);
        };
    }, [editingDoc]);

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
                }, { apiKey });
                onClose();
                await onSaved();
            } catch (err: unknown) {
                const msg = isApiError(err)
                    ? err.message
                    : "Network error while updating document";
                onNotifyError(msg);
            } finally {
                setSavingEdit(false);
            }
        };

    return {
        handleSavePut,
        editTitle,
        setEditTitle,
        editSizeError,
        setEditSizeError,
        savingEdit,
        setSavingEdit,
        editContent,
        setEditContent,
        editIsPublic,
        setEditIsPublic,
    };
}