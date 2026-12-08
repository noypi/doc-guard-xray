import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { QuotaInfo } from "@/lib/types/chat";

interface WorkspaceBarProps {
    tenant: string;
    onTenantChange: (tenant: string) => void;
    quota?: QuotaInfo | null;
    quotaUsed?: number;
    quotaLimit?: number;
    lastTraceId?: string;
}

export function WorkspaceBar({
    tenant,
    onTenantChange,
    quota,
    lastTraceId,
}: WorkspaceBarProps) {
    const quotaUsed = quota?.used ?? 0;
    const quotaLimit = quota?.limit ?? 100_000;

    const pct = quotaLimit > 0
        ? Math.min(100, Math.round((quotaUsed/quotaLimit) * 100)) 
        : 0;

    return (
        <div className="
            flex flex-col gap-3 rounded-lg border 
            bg-card p-3 sm:flex-row sm:items-center sm:justify-between"
        >
            <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-medium text-muted-foreground mr-1">Tenant:</span>
                <Button
                    type="button"
                    size="sm"
                    variant={tenant === "acme-fintech" ? "default" : "outline"}
                    onClick={() => onTenantChange("acme-fintech")}
                >
                    FinTech
                </Button>
                <Button
                    type="button"
                    size="sm"
                    variant={tenant === "hr" ? "default" : "outline"}
                    onClick={() => onTenantChange("global-hr")}
                >
                    HR
                </Button>
                <Badge variant="outline" className="ml-1 font-mono text-[11px]">
                    {tenant}
                </Badge>
            </div>

            <div className="flex flex-col gap-1 sm:w-72">
                <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">Token Quota</span>
                    <span className="font-mono tabular-nums">
                        {quotaUsed.toLocaleString()} / {quotaLimit.toLocaleString()} ({pct}%)
                    </span>
                </div>
                <Progress value={pct} className="h-2" />
                {lastTraceId && (
                    <p className="truncate font-mono text-[11px] text-muted-foreground">
                        traceId: {lastTraceId}
                    </p>
                )}
            </div>
        </div>
    );
}