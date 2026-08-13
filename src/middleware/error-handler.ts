import type { ErrorRequestHandler } from "express";
import { HttpError } from "../errors/http-error.ts";

export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
    void _next;

    if (error instanceof HttpError) {
        res.status(error.statusCode).json({
            error: error.message,
            ...(error.details === undefined ? {} : { details: error.details }),
        });
        return;
    }

    console.error(error);
    res.status(500).json({ error: "Internal server error" });
};
