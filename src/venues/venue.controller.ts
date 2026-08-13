import type { RequestHandler } from "express";
import type {
    CreateVenueInput,
    ListVenuesQuery,
    UpdateVenueInput,
    VenueIdParams,
} from "./venue.schemas.ts";
import * as venueService from "./venue.service.ts";

export const createVenue: RequestHandler = (_req, res) => {
    const venue = venueService.createVenue(res.locals.body as CreateVenueInput);
    res.status(201).json(venue);
};

export const listVenues: RequestHandler = (_req, res) => {
    const { limit } = res.locals.query as ListVenuesQuery;
    res.json(venueService.listVenues(limit));
};

export const getVenue: RequestHandler = (_req, res) => {
    const { id } = res.locals.params as VenueIdParams;
    res.json(venueService.getVenue(id));
};

export const updateVenue: RequestHandler = (_req, res) => {
    const { id } = res.locals.params as VenueIdParams;
    const venue = venueService.updateVenue(id, res.locals.body as UpdateVenueInput);
    res.json(venue);
};

export const deleteVenue: RequestHandler = (_req, res) => {
    const { id } = res.locals.params as VenueIdParams;
    venueService.deleteVenue(id);
    res.status(204).end();
};
