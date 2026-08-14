import type { ErrorRequestHandler } from "express";
import { HttpError } from "../errors/http-error.ts";

interface ClientError {
    status: number;
}

function isClientError(error: unknown): error is ClientError {
    if (typeof error !== "object" || error === null || !("status" in error)) {
        return false;
    }

    const { status } = error as { status?: unknown };
    return typeof status === "number" && status >= 400 && status < 500;
}

export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
    void _next;

    if (error instanceof HttpError) {
        res.status(error.statusCode).json({
            error: error.message,
            ...(error.details === undefined ? {} : { details: error.details }),
        });
        return;
    }

    if (isClientError(error)) {
        res.status(error.status).json({
            error: error.status === 400 ? "Invalid request body" : "Request rejected",
        });
        return;
    }

    console.error(error);
    res.status(500).json({ error: "Internal server error" });
};
