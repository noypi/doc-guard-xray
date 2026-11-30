"use client";

import { useCallback, useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import config from "@/config";
import { getActuatorHealth } from "@/lib/apis/sandbox";
import { isString } from "@/lib/utils/string";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui//alert";
import { useHealthBanner } from "./uesHealthBanner";

export function HealthBanner() {
    const { checkHealth, detail, status } = useHealthBanner();

    if (status === "up") {
        return (
            <div className="
                flex items-center 
                justify-between rounded-md border 
                bg-muted/40 px-3 py-2 text-xs"
            >
                <div className="flex items-center gap-2">
                    <Badge 
                        variant="secondary" 
                        className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                    >
                        API UP
                    </Badge>
                    <span className="text-muted-foreground">{detail}</span>
                </div>
                <Button 
                    type="button" 
                    variant="ghost" 
                    size="sm" 
                    onClick={() => void checkHealth()} 
                    className="h-7 px-2"
                >
                    <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
                    Ping
                </Button>
            </div>
        );

        // isUp is false
        return (
            <Alert variant={status === "degraded" ? "destructive" : "default"}>
                <AlertTitle className="flex items-center justify-between">
                    <span>{status === "checking" ? "Waking / Checking Backend" : "Backend Unavailable"}</span>
                    <Button 
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => void checkHealth()}
                    >
                        <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
                        Retry
                    </Button>
                </AlertTitle>
                <AlertDescription>{detail}</AlertDescription>
            </Alert>
        )
    }
}