import { z } from "zod";

const eventFields = {
    title: z.string().trim().min(1),
    description: z.string().trim().min(1),
    venue: z.string().trim().min(1).nullable(),
    startsAt: z.iso.datetime(),
    capacity: z.number().int().min(0),
    priceCents: z.number().int().min(0),
};

export const createEventSchema = z.strictObject(eventFields);

export const updateEventSchema = createEventSchema.partial().refine(
    (input) => Object.keys(input).length > 0,
    { message: "At least one field is required" }
);

export const eventIdSchema = z.strictObject({ id: z.uuid() });

const positiveIntegerQuery = z.coerce.number().int().min(1);

export const listEventsQuerySchema = z.strictObject({
    page: positiveIntegerQuery.optional().default(1),
    limit: positiveIntegerQuery.max(100).optional().default(20),
    venue: z.string().optional(),
    from: z.iso.datetime().optional(),
    to: z.iso.datetime().optional(),
}).refine(
    ({ from, to }) => from === undefined || to === undefined || from <= to,
    { message: "from must be before or equal to to", path: ["from"] }
);

export type ListEventsQuery = z.infer<typeof listEventsQuerySchema>;
export type CreateEventInput = z.infer<typeof createEventSchema>;
export type UpdateEventInput = z.infer<typeof updateEventSchema>;
export type EventIdParams = z.infer<typeof eventIdSchema>;
