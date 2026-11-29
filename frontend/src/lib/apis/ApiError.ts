import { ApiProblemDetail } from "@/lib/types/error";

export class ApiError extends Error {
    readonly status?: number;
    readonly traceId?: string;
    readonly problem?: ApiProblemDetail;

    constructor (
        message: string,
        status: number,
        problem?: ApiProblemDetail,
    ) {
        super(message);
        this.name = "ApiError";
        this.status = status;
        this.traceId = problem?.traceId;
        this.problem = problem;
    }
}