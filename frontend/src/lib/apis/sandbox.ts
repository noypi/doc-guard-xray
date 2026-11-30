import config from "@/config";

export async function getActuatorHealth(signal?: AbortSignal) {
    const abortController = new AbortController();
    if (signal) {
        if (signal.aborted) {
            abortController.abort(signal.reason);
        } else {
            signal.addEventListener("abort", () => abortController.abort(signal.reason), {
                once: true
            });
        }
    }

    return fetch(config.sandbox.getActuatorHealthUrl(), {
        signal,
        cache: "no-store",
    });
}