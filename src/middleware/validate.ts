import type { RequestHandler } from "express";
import type { ZodType } from "zod";
import { HttpError } from "../errors/http-error.ts";

type InputSource = "body" | "params";

export function validate(schema: ZodType, source: InputSource = "body"): RequestHandler {
    return (req, res, next) => {
        const result = schema.safeParse(req[source]);

        if (!result.success) {
            next(new HttpError(400, "Validation failed", result.error.issues));
            return;
        }

        res.locals[source] = result.data;
        next();
    };
}

export function validateQuery(schema: ZodType): RequestHandler {
    return (req, res, next) => {
        const result = schema.safeParse(req.query);

        if (!result.success) {
            next(new HttpError(400, "Validation failed", result.error.issues));
            return;
        }

        res.locals.query = result.data;
        next();
    };
}
