import { Router } from "express";
import { validate, validateQuery } from "../middleware/validate.ts";
import * as eventController from "./event.controller.ts";
import {
    createEventSchema,
    eventIdSchema,
    listEventsQuerySchema,
    updateEventSchema,
} from "./event.schemas.ts";

export const eventRouter = Router();

eventRouter.post("/", validate(createEventSchema), eventController.createEvent);
eventRouter.get("/", validateQuery(listEventsQuerySchema), eventController.listEvents);
eventRouter.get("/:id", validate(eventIdSchema, "params"), eventController.getEvent);
eventRouter.patch(
    "/:id",
    validate(eventIdSchema, "params"),
    validate(updateEventSchema),
    eventController.updateEvent
);
eventRouter.delete("/:id", validate(eventIdSchema, "params"), eventController.deleteEvent);
