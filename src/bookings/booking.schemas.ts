import { z } from "zod";

export const createBookingSchema = z.strictObject({
    eventId: z.uuid(),
});

export const bookingIdSchema = z.strictObject({
    id: z.uuid(),
});

export type CreateBookingInput = z.infer<typeof createBookingSchema>;
export type BookingIdParams = z.infer<typeof bookingIdSchema>;
