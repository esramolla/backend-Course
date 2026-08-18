import { z } from "zod";

export const createBookingSchema = z.strictObject({
    eventId: z.string().trim().min(1),
});

export const bookingIdSchema = z.strictObject({
    id: z.string().trim().min(1),
});

export type CreateBookingInput = z.infer<typeof createBookingSchema>;
export type BookingIdParams = z.infer<typeof bookingIdSchema>;
