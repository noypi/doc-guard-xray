"use client";

import { createContext, useContext, useEffect, useState } from "react";

const WORKSPACE_API_KEYS: Record<string, string> = {
    ["acme-fintech"]: process.env.NEXT_PUBLIC_SANDBOX_FINTECH_API_KEY ?? "",
    ["global-hr"]: process.env.NEXT_PUBLIC_SANDBOX_HR_API_KEY ?? "",
}

interface SandboxContextValue {
    tenant: string,
    setTenant: (tenant: string) => void;
    apiKey: string | null;
}

const SandboxContext = createContext<SandboxContextValue | null>(null);

export function SandboxProvider({ children }: { children: React.ReactNode }) {
    const [tenant, setTenant] = useState<string>("acme-fintech");
    const [apiKey, setApiKey] = useState<string | null>(
        () => WORKSPACE_API_KEYS[tenant] || null
    );

    useEffect(() => {
        const nextKey = WORKSPACE_API_KEYS[tenant] || null;
        queueMicrotask(() => setApiKey(nextKey));
    }, [tenant]);

    // on unmount
    useEffect(() => {
        return () => {
            setApiKey(null);
        };
    }, []);

    return (
        <SandboxContext.Provider value={{tenant, setTenant, apiKey}}>
            {apiKey && children}
        </SandboxContext.Provider>
    );
}

export function useSandbox(): SandboxContextValue {
    const ctx = useContext(SandboxContext);
    if (!ctx) {
        throw new Error("useSandBox must be used within a SandboxProvider");
    }

    return ctx;
}

export function useSandboxApiKey(): string {
    const { apiKey } = useSandbox();
    if (!apiKey) {
        throw new Error("Sandbox API key is not available or has been cleared");
    }

    return apiKey;
}