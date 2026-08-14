import type { RequestHandler } from "express";
import type { BookingIdParams, CreateBookingInput } from "./booking.schemas.ts";
import * as bookingService from "./booking.service.ts";

const CURRENT_USER_ID = "usr-current";

export const createBooking: RequestHandler = (_req, res) => {
    const { eventId } = res.locals.body as CreateBookingInput;
    const booking = bookingService.createBooking(CURRENT_USER_ID, eventId);
    res.status(201).json(booking);
};

export const getBooking: RequestHandler = (_req, res) => {
    const { id } = res.locals.params as BookingIdParams;
    res.json(bookingService.getBooking(id));
};

export const cancelBooking: RequestHandler = (_req, res) => {
    const { id } = res.locals.params as BookingIdParams;
    res.json(bookingService.cancelBooking(id));
};
