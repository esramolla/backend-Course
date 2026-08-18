import type { RequestHandler } from "express";
import type {
    CreateEventInput,
    EventIdParams,
    ListEventsQuery,
    UpdateEventInput,
} from "./event.schemas.ts";
import * as eventService from "./event.service.ts";

const CURRENT_ORGANIZER_ID = "00000000-0000-7000-8000-000000000002";

export const createEvent: RequestHandler = async (_req, res) => {
    const event = await eventService.createEvent(
        res.locals.body as CreateEventInput,
        CURRENT_ORGANIZER_ID
    );
    res.status(201).json(event);
};

export const listEvents: RequestHandler = async (_req, res) => {
    const query = res.locals.query as ListEventsQuery;
    res.json(await eventService.listEvents(query));
};

export const getEvent: RequestHandler = async (_req, res) => {
    const { id } = res.locals.params as EventIdParams;
    res.json(await eventService.getEvent(id));
};

export const updateEvent: RequestHandler = async (_req, res) => {
    const { id } = res.locals.params as EventIdParams;
    res.json(await eventService.updateEvent(id, res.locals.body as UpdateEventInput));
};

export const deleteEvent: RequestHandler = async (_req, res) => {
    const { id } = res.locals.params as EventIdParams;
    await eventService.deleteEvent(id);
    res.status(204).end();
};
