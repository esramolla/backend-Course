import eventsSeed from "../../data/events.json" with { type: "json" };
import type { Event } from "../domain.ts";
import type { ListEventsQuery } from "./event.schemas.ts";

const events = new Map<string, Event>(
    (eventsSeed as Event[]).map((event) => [event.id, event])
);

export interface EventPage {
    data: Event[];
    page: number;
    limit: number;
    total: number;
}

export function listEvents(query: ListEventsQuery): EventPage {
    const filtered = [...events.values()].filter((event) => {
        if (query.venue !== undefined && event.venue !== query.venue) return false;
        if (query.from !== undefined && event.startsAt < query.from) return false;
        if (query.to !== undefined && event.startsAt > query.to) return false;
        return true;
    });

    const start = (query.page - 1) * query.limit;

    return {
        data: filtered.slice(start, start + query.limit),
        page: query.page,
        limit: query.limit,
        total: filtered.length,
    };
}

export function findEvent(id: string): Event | undefined {
    return events.get(id);
}
