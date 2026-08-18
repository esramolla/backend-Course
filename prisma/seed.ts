import { prisma } from "../src/database/prisma.ts";

const ADMIN_ID = "00000000-0000-7000-8000-000000000001";
const ORGANIZER_ID = "00000000-0000-7000-8000-000000000002";
const CONCURRENCY_EVENT_ID = "00000000-0000-7000-8000-000000000205";
const attendeeIds = Array.from(
    { length: 20 },
    (_, index) => `00000000-0000-7000-8000-${String(index + 100).padStart(12, "0")}`
);

async function seedUsers(): Promise<void> {
    await prisma.user.upsert({
        where: { email: "admin@eventify.local" },
        update: {},
        create: {
            id: ADMIN_ID,
            email: "admin@eventify.local",
            passwordHash: "session-3-not-a-real-password-hash",
            name: "Eventify Admin",
            role: "ADMIN",
        },
    });
    await prisma.user.upsert({
        where: { email: "organizer@eventify.local" },
        update: {},
        create: {
            id: ORGANIZER_ID,
            email: "organizer@eventify.local",
            passwordHash: "session-3-not-a-real-password-hash",
            name: "Eventify Organizer",
            role: "ORGANIZER",
        },
    });

    for (const [index, id] of attendeeIds.entries()) {
        const number = index + 1;
        await prisma.user.upsert({
            where: { email: `parallel-${number}@eventify.local` },
            update: {},
            create: {
                id,
                email: `parallel-${number}@eventify.local`,
                passwordHash: "session-3-not-a-real-password-hash",
                name: `Parallel User ${number}`,
                role: "ATTENDEE",
            },
        });
    }
}

async function seedEvents(): Promise<void> {
    const events = [
        ["00000000-0000-7000-8000-000000000201", "TypeScript at Work", 80],
        ["00000000-0000-7000-8000-000000000202", "Postgres Fundamentals", 40],
        ["00000000-0000-7000-8000-000000000203", "API Design Live", 125],
        ["00000000-0000-7000-8000-000000000204", "Transactions in Practice", 30],
        [CONCURRENCY_EVENT_ID, "Serializable Capacity Proof", 5],
    ] as const;

    for (const [id, title, capacity] of events) {
        await prisma.event.upsert({
            where: { id },
            update: { title, capacity },
            create: {
                id,
                title,
                description: `Session 3 seed event: ${title}`,
                venue: title === "Serializable Capacity Proof" ? "Capacity Lab" : "Main Hall",
                startsAt: new Date(`2026-09-${String(10 + events.findIndex((event) => event[0] === id)).padStart(2, "0")}T18:00:00Z`),
                capacity,
                priceCents: 0,
                organizerId: ORGANIZER_ID,
            },
        });
    }
}

async function seedBookings(): Promise<void> {
    const normalEventId = "00000000-0000-7000-8000-000000000201";
    await prisma.booking.upsert({
        where: { userId_eventId: { userId: attendeeIds[0]!, eventId: normalEventId } },
        update: {},
        create: { userId: attendeeIds[0]!, eventId: normalEventId, status: "CONFIRMED" },
    });
    await prisma.booking.upsert({
        where: { userId_eventId: { userId: attendeeIds[1]!, eventId: normalEventId } },
        update: {},
        create: { userId: attendeeIds[1]!, eventId: normalEventId, status: "CANCELLED" },
    });

    // Reset only the dedicated proof event so every seed produces the same test setup.
    await prisma.booking.deleteMany({ where: { eventId: CONCURRENCY_EVENT_ID } });
}

async function main(): Promise<void> {
    await seedUsers();
    await seedEvents();
    await seedBookings();

    console.log(`Capacity-5 event id: ${CONCURRENCY_EVENT_ID}`);
    console.log("Parallel user ids:");
    for (const id of attendeeIds) console.log(id);
}

main()
    .catch((error: unknown) => {
        console.error(error);
        process.exitCode = 1;
    })
    .finally(async () => prisma.$disconnect());
