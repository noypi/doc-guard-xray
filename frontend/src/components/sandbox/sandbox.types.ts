import { XRayTrace } from "@/lib/types/chat";

export type HealthState = "checking" | "up" | "degraded";

export type NotifyErrorFunc = (message: string, traceId?: string) => void;
export type XRayUpdateFunc = (xray: XRayTrace) => void;