import { Router } from "express";
import { validate } from "../middleware/validate.ts";
import * as bookingController from "./booking.controller.ts";
import { bookingIdSchema, createBookingSchema } from "./booking.schemas.ts";
import { resolveCurrentUser } from "./current-user.middleware.ts";

export const bookingRouter = Router();

bookingRouter.post(
    "/",
    resolveCurrentUser,
    validate(createBookingSchema),
    bookingController.createBooking
);
bookingRouter.get("/:id", validate(bookingIdSchema, "params"), bookingController.getBooking);
bookingRouter.delete("/:id", validate(bookingIdSchema, "params"), bookingController.cancelBooking);
