import type {
    Request,
    Response,
    NextFunction,
    RequestHandler
} from "express";

import { z } from "zod";
import { ApiError } from "../shared/errors/ApiError.js";

type RequestSource = "body" | "params" | "query";

export const validate = (schema: z.ZodType, source: RequestSource = "body"): RequestHandler => {
    return (
        req: Request,
        res: Response,
        next: NextFunction
    ): void => {

        const result = schema.safeParse(req[source]);

        if (!result.success) {
            const errors = result.error.issues.map((issue) => ({
                field: issue.path.join("."),
                message: issue.message,
                code: issue.code
            }));

            return next(
                new ApiError(400, "Validation failed", errors)
            );
        }

        res.locals.validated ??= {};
        res.locals.validated[source] = result.data;

        next();
    };
};