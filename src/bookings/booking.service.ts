import { HttpError } from "../errors/http-error.ts";
import { Prisma } from "../generated/prisma/client.ts";
import { prisma } from "../database/prisma.ts";

const MAX_TRANSACTION_ATTEMPTS = 5;

function isPrismaError(error: unknown, code: string): boolean {
    return error instanceof Prisma.PrismaClientKnownRequestError && error.code === code;
}

async function createBookingTransaction(userId: string, eventId: string) {
    return prisma.$transaction(async (tx) => {
        const user = await tx.user.findUnique({ where: { id: userId } });
        if (!user) throw new HttpError(404, "User not found");

        const event = await tx.event.findUnique({ where: { id: eventId } });
        if (!event) throw new HttpError(404, "Event not found");

        const confirmedCount = await tx.booking.count({
            where: { eventId, status: "CONFIRMED" },
        });
        if (confirmedCount >= event.capacity) {
            throw new HttpError(409, "Event is at capacity");
        }

        const existing = await tx.booking.findUnique({
            where: { userId_eventId: { userId, eventId } },
        });

        if (existing?.status === "CANCELLED") {
            return tx.booking.update({
                where: { id: existing.id },
                data: { status: "CONFIRMED" },
            });
        }

        if (existing?.status === "WAITLISTED") return existing;

        return tx.booking.create({
            data: { userId, eventId, status: "CONFIRMED" },
        });
    }, {
        isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
    });
}

export async function createBooking(userId: string, eventId: string) {
    for (let attempt = 1; attempt <= MAX_TRANSACTION_ATTEMPTS; attempt += 1) {
        try {
            return await createBookingTransaction(userId, eventId);
        } catch (error) {
            if (isPrismaError(error, "P2002")) {
                throw new HttpError(409, "User already has a booking for this event");
            }
            if (isPrismaError(error, "P2034") && attempt < MAX_TRANSACTION_ATTEMPTS) {
                continue;
            }
            if (isPrismaError(error, "P2034")) {
                throw new HttpError(409, "Booking conflicted with another request; try again");
            }
            throw error;
        }
    }

    throw new HttpError(409, "Booking conflicted with another request; try again");
}

export async function getBooking(id: string) {
    const booking = await prisma.booking.findUnique({ where: { id } });
    if (!booking) throw new HttpError(404, "Booking not found");
    return booking;
}

export async function cancelBooking(id: string) {
    await getBooking(id);
    return prisma.booking.update({
        where: { id },
        data: { status: "CANCELLED" },
    });
}

export async function listBookingsByUser(userId: string) {
    return prisma.booking.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
    });
}
