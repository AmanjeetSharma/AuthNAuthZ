
import type { Request, Response, NextFunction } from "express";
import { ApiError } from "../shared/errors/ApiError.js";
import { logger } from "../app/config/logger.js";

export const errorHandler = (
    error: unknown,
    req: Request,
    res: Response,
    _next: NextFunction,
): void => {
    const apiError = error instanceof ApiError
        ? error
        : new ApiError(500, "Internal Server Error");

    logger.error(
        {
            err: error,
            method: req.method,
            path: req.originalUrl,
        },
        apiError.message,
    );

    res.status(apiError.statusCode).json({
        success: false,
        statusCode: apiError.statusCode,
        message: apiError.message,
        errors: apiError.errors,
    });
};
