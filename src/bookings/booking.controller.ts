import type { RequestHandler } from "express";
import type { BookingIdParams, CreateBookingInput } from "./booking.schemas.ts";
import * as bookingService from "./booking.service.ts";

export const createBooking: RequestHandler = async (_req, res) => {
    const { eventId } = res.locals.body as CreateBookingInput;
    const booking = await bookingService.createBooking(res.locals.currentUserId as string, eventId);
    res.status(201).json(booking);
};

export const getBooking: RequestHandler = async (_req, res) => {
    const { id } = res.locals.params as BookingIdParams;
    res.json(await bookingService.getBooking(id));
};

export const cancelBooking: RequestHandler = async (_req, res) => {
    const { id } = res.locals.params as BookingIdParams;
    res.json(await bookingService.cancelBooking(id));
};
