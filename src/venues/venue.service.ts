import { randomUUID } from "node:crypto";
import { HttpError } from "../errors/http-error.ts";
import type { CreateVenueInput, UpdateVenueInput } from "./venue.schemas.ts";

export interface Venue {
    id: string;
    name: string;
    address: string;
    capacity: number;
    contactEmail: string;
    createdAt: string;
}

const venues = new Map<string, Venue>();

function assertUniqueName(name: string, excludedId?: string): void {
    const normalizedName = name.toLocaleLowerCase();
    const duplicate = [...venues.values()].some(
        (venue) => venue.id !== excludedId && venue.name.toLocaleLowerCase() === normalizedName
    );

    if (duplicate) {
        throw new HttpError(409, "A venue with this name already exists");
    }
}

export function createVenue(input: CreateVenueInput): Venue {
    assertUniqueName(input.name);

    const venue: Venue = {
        id: randomUUID(),
        ...input,
        createdAt: new Date().toISOString(),
    };

    venues.set(venue.id, venue);
    return venue;
}

export function listVenues(limit: number): Venue[] {
    return [...venues.values()].slice(0, limit);
}

export function getVenue(id: string): Venue {
    const venue = venues.get(id);

    if (!venue) {
        throw new HttpError(404, "Venue not found");
    }

    return venue;
}

export function updateVenue(id: string, input: UpdateVenueInput): Venue {
    const venue = getVenue(id);

    if (input.name !== undefined) {
        assertUniqueName(input.name, id);
    }

    const updatedVenue = { ...venue, ...input };
    venues.set(id, updatedVenue);
    return updatedVenue;
}

export function deleteVenue(id: string): void {
    getVenue(id);
    venues.delete(id);
}
