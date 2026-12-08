"use client";

import { Send, ShieldAlert, Square } from "lucide-react";
import rehypeSanitize from "rehype-sanitize";
import ReactMarkdown from "react-markdown";
import { useSandbox } from "./SandboxContext";
import { useChatXRayPanel } from "./useChatXRayPanel";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import XRayInspector from "./XRayInspector";
import { NotifyErrorFunc, XRayUpdateFunc } from "./sandbox.types";

interface ChatXRayPanelProps {
    includePublicKb?: boolean;
    onXRayUpdate: XRayUpdateFunc;
    onNotifyError: NotifyErrorFunc;
}

export function ChatXRayPanel({
    onXRayUpdate,
    onNotifyError,
}: ChatXRayPanelProps) {
    const { tenant } = useSandbox();
    const { 
        handleSend,
        prompt,
        setPrompt,
        streaming,
        stopStream,
        problem,
        answer,
        xray,
    } = useChatXRayPanel(onNotifyError, onXRayUpdate);

    return (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <Card className="lg:col-span-7">
                <CardHeader>
                    <CardTitle className="text-base">Chat Stream ({tenant})</CardTitle>
                    <CardDescription>
                        Test PII scrubbing, RAG citations, sanitized Markdown output, and mid-stream cancellation.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    {problem && (
                        <Alert>
                            <ShieldAlert className="h-4 w-4" />
                            <AlertTitle>{problem.title || "Problem Detail"}</AlertTitle>
                            <AlertDescription className="space-y-1">
                                <p>{problem.detail}</p>
                                {problem.traceId && (
                                    <p className="font-mono text-[11px]">traceId: {problem.traceId}</p>
                                )}
                            </AlertDescription>
                        </Alert>
                    )}

                    <div>
                        {answer 
                            ? <div className="prose prose-sm dark:prose-invert max-w-none">
                                <ReactMarkdown rehypePlugins={[rehypeSanitize]}>{answer}</ReactMarkdown>
                            </div>
                            : (
                                <p className="text-muted-foreground">
                                    Ask a question about {tenant.toUpperCase()} documents.
                                    Emails in prompt will be redacted before sending to AI provider.
                                </p>
                            )
                        }
                    </div>

                    <form onSubmit={handleSend} className="space-y-2.5">
                        <Textarea
                            rows={3}
                            placeholder="Ask a question..."
                            value={prompt}
                            onChange={e => setPrompt(e.target.value)}
                            disabled={streaming}
                        />
                        <div className="flex items-center justify-between gap-2">
                            {streaming
                                ? (<Button 
                                    type="button"
                                    variant="destructive"
                                    size="sm"
                                    onClick={stopStream}
                                    >
                                    <Square className="mr-1.5 h-3.5 w-3.5" />
                                    Stop
                                </Button>)
                                : (<Button
                                        type="submit"
                                        size="sm"
                                        disabled={!prompt.trim()}
                                    >
                                    <Send className="mr-1.5 h-3.5 w-3.5" />
                                    Send Prompt
                                </Button>)
                            }
                        </div>
                    </form>
                </CardContent>
            </Card>

            <XRayInspector xray={xray} />
        </div>
    );
}