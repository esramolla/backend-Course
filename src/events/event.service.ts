import { prisma } from "../database/prisma.ts";
import { HttpError } from "../errors/http-error.ts";
import { Prisma } from "../generated/prisma/client.ts";
import type { CreateEventInput, EventIdParams, UpdateEventInput } from "./event.schemas.ts";
import type { ListEventsQuery } from "./event.schemas.ts";

export interface EventPage {
    data: Awaited<ReturnType<typeof prisma.event.findMany>>;
    page: number;
    limit: number;
    total: number;
}

export async function listEvents(query: ListEventsQuery): Promise<EventPage> {
    const where: Prisma.EventWhereInput = {
        venue: query.venue,
        startsAt: {
            gte: query.from === undefined ? undefined : new Date(query.from),
            lte: query.to === undefined ? undefined : new Date(query.to),
        },
    };
    const skip = (query.page - 1) * query.limit;
    const [data, total] = await prisma.$transaction([
        prisma.event.findMany({ where, skip, take: query.limit, orderBy: { startsAt: "asc" } }),
        prisma.event.count({ where }),
    ]);

    return {
        data,
        page: query.page,
        limit: query.limit,
        total,
    };
}

export async function createEvent(input: CreateEventInput, organizerId: string) {
    return prisma.event.create({
        data: {
            ...input,
            startsAt: new Date(input.startsAt),
            organizerId,
        },
    });
}

export async function getEvent(id: EventIdParams["id"]) {
    const event = await prisma.event.findUnique({ where: { id } });
    if (!event) throw new HttpError(404, "Event not found");
    return event;
}

export async function updateEvent(id: string, input: UpdateEventInput) {
    await getEvent(id);
    return prisma.event.update({
        where: { id },
        data: {
            ...input,
            startsAt: input.startsAt === undefined ? undefined : new Date(input.startsAt),
        },
    });
}

export async function deleteEvent(id: string): Promise<void> {
    await getEvent(id);
    try {
        await prisma.event.delete({ where: { id } });
    } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2003") {
            throw new HttpError(409, "Event has bookings and cannot be deleted");
        }
        throw error;
    }
}
