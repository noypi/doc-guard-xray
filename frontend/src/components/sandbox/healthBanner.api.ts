import config from "@/config";
import { getActuatorHealth } from "@/lib/apis/sandbox";
import { isString } from "@/lib/utils/string";

type HealthState = "checking" | "up" | "degraded";

export async function evaluateHealth(apiKey?: string): Promise<{ status: HealthState, detail: string }> {
    try {
        const resp = await getActuatorHealth(
            AbortSignal.timeout(config.client.REQUEST_TIMEOUT_MS),
            apiKey
        );

        if (!resp.ok) {
            return {
                status: "degraded",
                detail: `Backend returned HTTP ${resp.status}. Try restarting`,
            }
        }

        const data = await resp.json().catch(() => ({}));
        const isUp = isString(data?.status) && data.status.toUpperCase() === "UP";
        if (isUp) {
            return {
                status: "up",
                detail: "Backend healthy"
            };
        } else {
            return {
                status: "degraded",
                detail: `Status: ${data.status}`
            };
        }
    } catch {
        return {
            status: "degraded",
            detail: "Backend unreachable. Retry."
        };
    }
}