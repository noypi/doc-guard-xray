import { useCallback, useEffect, useState } from "react";
import { evaluateHealth } from "./healthBanner.api";
import { HealthState } from "./healthBanner.types";

export function useHealthBanner() {
    const [status, setStatus] = useState<HealthState>("checking");
    const [detail, setDetail] = useState<string>("Checking backend health...");

    useEffect(() => {
        let active = true
        evaluateHealth().then((result) => {
            if (!active) {
                return;
            }

            setStatus(result.status);
            setDetail(result.detail);
        });

        return () => {
            active = false;
        };
    }, []);

    const checkHealth = useCallback(async () => {
        setStatus("checking");
        setDetail("Checking backend health...");

        const result = await evaluateHealth();
        setStatus(result.status);
        setDetail(result.detail);
    }, []);

    return { checkHealth, status, detail };
}