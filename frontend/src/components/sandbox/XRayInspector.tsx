import { XRayTrace } from "@/lib/types/chat";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface XRayInspectorProps {
    xray: XRayTrace | null;
}

export default function XRayInspector({ xray }: XRayInspectorProps) {
    return (
        <Card className="lg:col-span-5">
            <CardHeader>
                <CardTitle className="flex items-center justify-between text-base">
                    <span>Live X-Ray Inspector</span>
                    {xray?.latencyMs !== undefined && (
                        <Badge variant="outline" className="font-mono text-xs">
                            {xray.latencyMs} ms
                        </Badge>
                    )}
                </CardTitle>
                <CardDescription>
                    PII redaction, retrieved chunks, tokens, and trace context.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 text-xs">
                {!xray
                    ? (<p className="text-muted-foreground">
                        Send a prompt to see the X-Ray trace of the chat stream.
                    </p>)
                    : (
                        <>
                            <div className="flex flex-wrap gap-2">
                                <Badge variant="secondary">
                                    PII Redacted: {xray.piiRedactedCount ?? 0}
                                </Badge>
                                {typeof xray.tokensUsed === "number" && (
                                    <Badge variant="outline" className="font-mono">
                                        Tokens: {xray.tokensUsed}
                                    </Badge>
                                )}
                                {typeof xray.remainingMonthlyQuota === "number" && (
                                    <Badge variant="outline" className="font-mono">
                                        Remaining Monthly Quota: {xray.remainingMonthlyQuota}
                                    </Badge>
                                )}
                            </div>

                            {xray.traceId && (
                                <div className="space-y-1">
                                    <span className="font-medium text-muted-foreground">Trace ID</span>
                                    <p className="break-all rounded border bg-muted/40 p-2 font-mono text-[11px]">
                                        {xray.traceId}
                                    </p>
                                </div>
                            )}

                            {xray.maskedPrompt && (
                                <div className="space-y-1">
                                    <span className="font-medium text-muted-foreground">Masked Prompt</span>
                                    <p className="whitespace-pre-wrap rounded border bg-muted/40 p-2 font-mono text-[11px]">
                                        {xray.maskedPrompt}
                                    </p>
                                </div>
                            )}

                            <div className="space-y-1.5">
                                <span className="font-medium text-muted-foreground">
                                    Retrieved Chunks ({xray.citations?.length ?? 0})
                                </span>
                                <div className="max-h-48 space-y-2 overflow-y-auto">
                                    {xray.citations?.map((chunk, index) => (
                                        <div key={`${chunk.documentId}-${index}`} className="space-y-1 rounded border p-2">
                                            <div className="flex items-center justify-between gap-2">
                                                <span className="truncate font-medium">
                                                    {chunk.title || chunk.slug || `Chunk #${index + 1}`}
                                                </span>
                                                {typeof chunk.score === "number" && (
                                                    <span className="font-mono text-[11px] text-muted-foreground">
                                                        {chunk.score.toFixed(3)}
                                                    </span>
                                                )}
                                            </div>
                                            {chunk.snippet && (
                                                <p className="line-clamp-3 text-[11px] text-muted-foreground">{chunk.snippet}</p>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </>
                    )}
            </CardContent>
        </Card>
    );
}