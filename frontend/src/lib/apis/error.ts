import { ApiProblemDetail } from "@/lib/types/error";
import { ApiError } from "./ApiError";

export async function parseApiError(response: Response): Promise<ApiError> {
    let problem: ApiProblemDetail | undefined;
    try {
        problem = (await response.json()) as ApiProblemDetail;
    } catch {
        // Non-JSON error body
    }

    const message = problem?.detail
        ?? problem?.title
        ?? `Request failed with status ${response.status}`;

    return new ApiError(message, response.status, problem);
}