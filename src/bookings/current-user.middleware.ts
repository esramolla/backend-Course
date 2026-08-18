import type { RequestHandler } from "express";
import { z } from "zod";
import { HttpError } from "../errors/http-error.ts";

const DEFAULT_USER_ID = "00000000-0000-7000-8000-000000000100";
const userIdSchema = z.uuid();

export const resolveCurrentUser: RequestHandler = (req, res, next) => {
    const result = userIdSchema.safeParse(req.header("x-user-id") ?? DEFAULT_USER_ID);
    if (!result.success) {
        next(new HttpError(400, "Invalid x-user-id", result.error.issues));
        return;
    }
    res.locals.currentUserId = result.data;
    next();
};
