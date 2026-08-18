import { z } from "zod";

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
