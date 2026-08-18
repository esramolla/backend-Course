import { Router } from "express";
import { validateQuery } from "../middleware/validate.ts";
import { listEvents } from "./event.controller.ts";
import { listEventsQuerySchema } from "./event.schemas.ts";

export const eventRouter = Router();

eventRouter.get("/", validateQuery(listEventsQuerySchema), listEvents);
