import { randomUUID } from "node:crypto";
import type { Booking } from "../domain.ts";
import { HttpError } from "../errors/http-error.ts";
import { findEvent } from "../events/event.service.ts";

const bookings = new Map<string, Booking>();

export function createBooking(userId: string, eventId: string): Booking {
    const event = findEvent(eventId);

    if (!event) {
        throw new HttpError(404, "Event not found");
    }

    const existing = [...bookings.values()].some(
        (booking) => booking.userId === userId && booking.eventId === eventId
    );

    if (existing) {
        throw new HttpError(409, "User already has a booking for this event");
    }

    const confirmedCount = [...bookings.values()].filter(
        (booking) => booking.eventId === eventId && booking.status === "CONFIRMED"
    ).length;

    if (confirmedCount >= event.capacity) {
        throw new HttpError(409, "Event is at capacity");
    }

    const booking: Booking = {
        id: randomUUID(),
        userId,
        eventId,
        status: "CONFIRMED",
        createdAt: new Date().toISOString(),
    };

    bookings.set(booking.id, booking);
    return booking;
}

export function getBooking(id: string): Booking {
    const booking = bookings.get(id);

    if (!booking) {
        throw new HttpError(404, "Booking not found");
    }

    return booking;
}

export function cancelBooking(id: string): Booking {
    const booking = getBooking(id);
    const cancelled: Booking = { ...booking, status: "CANCELLED" };
    bookings.set(id, cancelled);
    return cancelled;
}
