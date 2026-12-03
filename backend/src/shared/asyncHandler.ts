import type {
    Request,
    Response,
    NextFunction,
    RequestHandler,
} from "express";

type AsyncController = (
    req: Request,
    res: Response,
    next: NextFunction,
) => Promise<unknown>;

export const asyncHandler = (requestHandler: AsyncController): RequestHandler => {
    return (req, res, next) => {
        Promise.resolve(requestHandler(req, res, next)).catch(next);
    };
};
