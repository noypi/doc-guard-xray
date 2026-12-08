import { useCallback, useEffect, useState } from "react";
import { evaluateHealth } from "./healthBanner.api";
import { HealthState } from "./sandbox.types";
import { useSandboxApiKey } from "./SandboxContext";

export function useHealthBanner() {
    const [status, setStatus] = useState<HealthState>("checking");
    const [detail, setDetail] = useState<string>("Checking backend health...");
    const apiKey = useSandboxApiKey();

    useEffect(() => {
        let active = true
        evaluateHealth(apiKey).then((result) => {
            if (!active) {
                return;
            }

            setStatus(result.status);
            setDetail(result.detail);
        });

        return () => {
            active = false;
        };
    }, [apiKey]);

    const checkHealth = useCallback(async () => {
        setStatus("checking");
        setDetail("Checking backend health...");

        const result = await evaluateHealth(apiKey);
        setStatus(result.status);
        setDetail(result.detail);
    }, [apiKey]);

    return { checkHealth, status, detail };
}