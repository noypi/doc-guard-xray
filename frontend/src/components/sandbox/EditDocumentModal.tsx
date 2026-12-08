"use client";

import { DialogDescription, DialogTitle } from "radix-ui/dialog";
import { useEditDocumentModal } from "./useEditDocumentModal";
import { getByteSize, validateBytes } from "./documentPanel.util";
import { KB } from "@/constants/size"
import { DocumentResponse } from "@/lib/types/document";
import { Dialog, DialogContent, DialogFooter, DialogHeader } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components//ui/textarea";
import { Button } from "@/components/ui/button";

interface EditDocumentModalProps {
    doc: DocumentResponse | null;
    onClose: () => void;
    onSaved: () => Promise<void> | void;
    onNotifyError: (message: string, traceId?: string) => void;
}

export function EditDocumentModal({
    doc,
    onClose,
    onSaved,
    onNotifyError,
}: EditDocumentModalProps) {
    const { 
        handleSavePut,
        editTitle,
        setEditTitle,
        editContent,
        setEditContent,
        editSizeError,
        setEditSizeError,
        editIsPublic,
        setEditIsPublic,
        savingEdit,
    } = useEditDocumentModal({ editingDoc: doc, onClose, onSaved, onNotifyError });

    return (
        <Dialog
            open={Boolean(doc)}
            onOpenChange={open => !open && onClose()}
        >
            {doc && (
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Edit Document (PUT)</DialogTitle>
                    </DialogHeader>
                    <DialogDescription>
                        Updating
                        <span className="font-mono">
                            {doc?.slug}
                        </span>
                        replace chunks and re-embeds.
                    </DialogDescription>
                    <form onSubmit={handleSavePut} className="space-y-3">
                        <Input
                            value={editTitle}
                            onChange={e => setEditTitle(e.target.value)}
                            placeholder="Title"
                            required
                        />
                        <Textarea
                            rows={8}
                            value={editContent}
                            onChange={e => {
                                const next = e.target.value;
                                setEditContent(next);
                                setEditSizeError(validateBytes(next)
                                    ? null
                                    : "Exceeds 2 MB limit."
                                );
                            }}
                            placeholder="Content"
                            required
                        />
                        <div className="flex items-center justify-between text-xs text-muted-foreground">
                            <label className="flex items-center gap-2 text-foreground">
                                <input
                                    type="checkbox"
                                    checked={editIsPublic}
                                    onChange={e => setEditIsPublic(e.target.checked)}
                                />
                                Publish to public knowledge base
                            </label>
                            <span className="font-mono">
                                {(getByteSize(editContent) / KB).toFixed(1)} KB / 2048 KB
                            </span>
                        </div>
                        {editSizeError && (
                            <p className="text-sm text-destructive">
                                {editSizeError}
                            </p>
                        )}
                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={onClose}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                disabled={Boolean(editSizeError) || savingEdit}
                            >
                                {savingEdit ? "Saving..." : "Save Changes (PUT)"}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            )}
        </Dialog>
    )
}