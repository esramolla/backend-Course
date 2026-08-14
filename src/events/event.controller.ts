import type { RequestHandler } from "express";
import type { ListEventsQuery } from "./event.schemas.ts";
import * as eventService from "./event.service.ts";

export const listEvents: RequestHandler = (_req, res) => {
    const query = res.locals.query as ListEventsQuery;
    res.json(eventService.listEvents(query));
};
