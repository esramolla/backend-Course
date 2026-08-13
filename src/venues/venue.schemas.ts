import { z } from "zod";

const venueFields = {
    name: z.string().trim().min(1),
    address: z.string().trim().min(1),
    capacity: z.number().int().positive(),
    contactEmail: z.email(),
};

export const createVenueSchema = z.strictObject(venueFields);

export const updateVenueSchema = createVenueSchema.partial().refine(
    (input) => Object.keys(input).length > 0,
    { message: "At least one field is required" }
);

export const venueIdSchema = z.strictObject({
    id: z.uuid(),
});

export const listVenuesQuerySchema = z.strictObject({
    limit: z.coerce.number().int().positive().optional().default(20),
});

export type CreateVenueInput = z.infer<typeof createVenueSchema>;
export type UpdateVenueInput = z.infer<typeof updateVenueSchema>;
export type VenueIdParams = z.infer<typeof venueIdSchema>;
export type ListVenuesQuery = z.infer<typeof listVenuesQuerySchema>;
