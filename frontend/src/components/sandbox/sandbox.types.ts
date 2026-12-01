export type HealthState = "checking" | "up" | "degraded";

export type NotifyErrorFunc = (message: string, traceId?: string) => void;
