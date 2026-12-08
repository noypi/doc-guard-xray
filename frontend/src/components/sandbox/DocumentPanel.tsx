"use client";

import { Pencil, Trash2, Upload } from "lucide-react";
import { useDocumentPanel } from "./useDocumentPanel";
import { validateBytes } from "./documentPanel.util";
import { EditDocumentModal } from "./EditDocumentModal";
import { NotifyErrorFunc } from "./sandbox.types";
import { useSandbox } from "./SandboxContext";
import { KB } from "@/constants/size";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";


interface DocumentPanelProps {
    onNotifyError: NotifyErrorFunc
}

export function DocumentPanel({ onNotifyError }: DocumentPanelProps) {
    const { 
        handleDelete,
        handleFilePick,
        handleSubmit,
        openEditModal,
        refreshDocuments,
        currentBytes,
        docs,
        editingDoc,
        setEditingDoc,
        loading,
        loadingEditDoc,
        slug, 
        setSlug,
        title,
        setTitle,
        sizeError,
        setSizeError,
        setContent,
        isPublic,
        setIsPublic,
        submitting,
    } = useDocumentPanel(onNotifyError);

    const { tenant } = useSandbox();

    return (
    <>
        <Card className="flex flex-col">
            <CardHeader>
                <CardTitle className="text-base">Documents ({tenant})</CardTitle>
            </CardHeader>
            <CardDescription className="px-4">
                Upload or author docs up to 2 MB; edit via PUT to re-index chunks.
            </CardDescription>
            <CardContent className="space-y-2">
                <form 
                    onSubmit={handleSubmit}
                    className="flex flex-col gap-2.5"
                >
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        <Input
                            placeholder="slug (e.q. refund-policy)"
                            value={slug}
                            onChange={(e) => setSlug(e.target.value)}
                        />
                        <Input
                            placeholder="Document title"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                        />
                    </div>

                    <div className="flex items-center justify-between gap-2">
                        <label className="
                            inline-flex cursor-pointer items-center gap-1.5
                            rounded-md border px-2.5 py-1.5 text-xs hover:bg-accent
                        ">
                            <Upload className="h-3.5 w-3.5" />
                            <span>Load file (&le; 2 MB)</span>
                            <input
                                type="file"
                                accept=".md,.txt,.json,.csv"
                                className="hidden"
                                onChange={e => void handleFilePick(e.target.files?.[0])}
                            />
                        </label>
                        <span className="font-mono text-[11px] text-muted-foreground">
                            {(currentBytes / KB).toFixed(1)} KB / 2048 KB
                        </span>
                    </div>

                    <Textarea
                        rows={4}
                        placeholder="Paste or type markdown/text content..."
                        onChange={e => {
                            const next = e.target.value;
                            setContent(next);
                            setSizeError(validateBytes(next) ? null : "Exceeds 2 MB limit.")
                        }}
                        required
                    />
                    
                    {sizeError &&
                        <p className="text-xs font-medium text-destructive">
                            {sizeError}
                        </p>
                    }

                    <div className="mt-auto flex items-center justify-between pt-1">
                        <label className="flex items-center gap-2 text-xs">
                            <input
                                type="checkbox"
                                checked={isPublic}
                                onChange={(e) => setIsPublic(e.target.checked)}
                            />
                            Publish to public knowledge base
                        </label>
                        <Button
                            type="submit"
                            size="sm"
                            disabled={submitting || Boolean(sizeError)}
                        >
                            {submitting ? "Saving..." : "Create Document"}
                        </Button>
                    </div>
                </form>

                <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <span>
                            {loading 
                                ? "Loading documents..." 
                                : `${docs.length} document(s)`
                            }
                        </span>
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => void refreshDocuments()}
                            className="h-7 px-2"
                        >
                            Refresh
                        </Button>
                    </div>

                    <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
                        {docs.map(doc => (
                            <div
                                key={doc.id}
                                className="flex items-start justify-between gap-2 rounded-md border p-2.5 text-xs"
                            >
                                <div className="min-w-0 space-y-1">
                                    <div className="flex items-center gap-1.5">
                                        <span className="truncate font-medium">{doc.title}</span>
                                        {doc.isPublic && (
                                            <Badge variant="secondary">Public</Badge>
                                        )}
                                        <Badge variant="outline" className="font-mono text-[10px]">
                                            v{doc.version}
                                        </Badge>
                                    </div>
                                        <Link
                                            href={`/kb/${tenant}/${doc.slug}`}
                                            className="inline-flex rounded-md"
                                        >
                                            <p className="truncate font-mono text-[11px] text-muted-foreground">
                                                /{doc.slug}
                                            </p>
                                        </Link>
                                </div>
                                <div className="flex shrink-0 items-center gap-1">
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        className="h-7 w-7"
                                        disabled={loadingEditDoc}
                                        onClick={() => void openEditModal(doc)}
                                        title="Edit document (PUT)"
                                    >
                                        <Pencil className="h-3.5 w-3.5" />
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        className="h-7 w-7 text-destructive"
                                        onClick={() => void handleDelete(doc.id)}
                                        title="Delete document"
                                    >
                                        <Trash2 className="h-3.5 w-3.5" />
                                    </Button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </CardContent>
        </Card>

        <EditDocumentModal
            doc={editingDoc}
            onClose={() => setEditingDoc(null)}
            onSaved={refreshDocuments}
            onNotifyError={onNotifyError}
        />
    </>);
}