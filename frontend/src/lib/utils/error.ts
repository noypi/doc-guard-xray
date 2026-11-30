import { ApiError } from "@/lib/apis/ApiError";

export function isApiError(e: unknown): e is ApiError {
    return e instanceof ApiError;
}