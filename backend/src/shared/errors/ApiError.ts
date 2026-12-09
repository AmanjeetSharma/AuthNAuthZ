
export class ApiError extends Error {
    public readonly statusCode: number;
    public readonly success: boolean;
    public readonly errors: unknown[];

    constructor(
        statusCode: number,
        message: string,
        errors: unknown[] = [],
        stack?: string,
    ) {
        super(message);

        this.statusCode = statusCode;
        this.success = false;
        this.errors = errors;

        this.name = "ApiError";

        if (stack) {
            this.stack = stack;
        } else {
            Error.captureStackTrace(this, this.constructor);
        }
    }
}
