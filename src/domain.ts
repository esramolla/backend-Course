// Session 1: Domain model with strict TypeScript, no `any`.

// Role literal union - ATTENDEE, ORGANIZER, or ADMIN
export type Role = "ATTENDEE" | "ORGANIZER" | "ADMIN";

// BookingStatus literal union - CONFIRMED, CANCELLED, or WAITLISTED
export type BookingStatus = "CONFIRMED" | "CANCELLED" | "WAITLISTED";

// User: core identity and role
export interface User {
    id: string;
    email: string;
    name: string;
    role: Role;
    createdAt: string;
}

// Event: the core domain entity
export interface Event {
    id: string;
    title: string;
    description: string;
    venue: string | null;
    startsAt: string;
    capacity: number;
    priceCents: number;
    organizerId: string;
    createdAt: string;
}

// Booking: the join between User and Event with status
export interface Booking {
    id: string;
    userId: string;
    eventId: string;
    status: BookingStatus;
    createdAt: string;
}

// Generic findById: search any array of objects with an `id` property
export function findById<T extends { id: string }>(
    items: T[],
    id: string
): T | undefined {
    return items.find((item) => item.id === id);
}
