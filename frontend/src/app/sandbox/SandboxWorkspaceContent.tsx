"use client";

import { ChatXRayPanel } from "@/components/sandbox/ChatXRayPanel";
import { DocumentPanel } from "@/components/sandbox/DocumentPanel";
import { HealthBanner } from "@/components/sandbox/HealthBanner";
import { useSandbox } from "@/components/sandbox/SandboxContext";
import { WorkspaceBar } from "@/components/sandbox/WorkspaceBar";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { QuotaInfo } from "@/lib/types/chat";
import { X } from "lucide-react";
import { useCallback, useState } from "react";

interface ErrorBannerState {
    message: string;
    traceId?: string;
}

export default function SandboxWorkspaceContent() {
    const [errorBanner, setErrorBanner] = useState<ErrorBannerState | null>(null);
    const [quota, setQuota] = useState<QuotaInfo | null>({
        used: 0,
        limit: 10_000,
        resetLabel: "Monthly quota",
    });
    const { tenant, setTenant } = useSandbox();

    const handleError = useCallback((message: string, traceId?: string) => {
        setErrorBanner({ message, traceId });
    }, []);

    return (
        <main className="mx-auto max-w-6xl space-y-4 px-4 py-6 sm:px-6">
            <HealthBanner />

            <WorkspaceBar 
                quota={quota} 
                tenant={tenant} 
                onTenantChange={setTenant} 
            />

            {errorBanner && (
                <Alert variant="destructive">
                    <AlertTitle className="flex items-center justify-between">
                        <span>Request Error</span>
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6"
                            onClick={() => setErrorBanner(null)}
                            aria-label="Dismiss error"
                        >
                            <X className="h-4 w-4" />
                        </Button>
                    </AlertTitle>
                    <AlertDescription className="space-y-1">
                        <p>{errorBanner.message}</p>
                        {errorBanner.traceId && (
                            <p className="font-mono text-xs opacity-90">traceId: {errorBanner.traceId}</p>
                        )}
                    </AlertDescription>
                </Alert>
            )}

            <div className="grid gap-4 lg:grid-cols-12">
                <div className="lg:col-span-5">
                    <DocumentPanel onNotifyError={handleError} />
                </div>
                <div className="lg:col-span-7">
                    <ChatXRayPanel 
                        onNotifyError={handleError} 
                        onXRayUpdate={xray => {
                            setQuota({
                                used: xray.tokensUsed,
                                limit: xray.remainingMonthlyQuota,
                                resetLabel: "Monthly quota",
                            });
                        }}
                    />
                </div>
            </div>
        </main>
    );
}