import assert from "node:assert/strict";
import type { AddressInfo } from "node:net";
import { after, before, test } from "node:test";
import type { Server } from "node:http";
import { app } from "./app.ts";
import * as bookingService from "./bookings/booking.service.ts";
import type { Booking } from "./domain.ts";

let server: Server;
let baseUrl: string;

before(async () => {
    server = app.listen(0);
    await new Promise<void>((resolve) => server.once("listening", resolve));
    const { port } = server.address() as AddressInfo;
    baseUrl = `http://localhost:${port}`;
});

after(async () => {
    await new Promise<void>((resolve, reject) => {
        server.close((error) => error ? reject(error) : resolve());
    });
});

test("events filter before paginating and validate the query", async () => {
    const defaultResponse = await fetch(`${baseUrl}/v1/events`);
    const defaultPage = await defaultResponse.json() as {
        data: unknown[];
        page: number;
        limit: number;
        total: number;
    };
    assert.equal(defaultResponse.status, 200);
    assert.equal(defaultPage.page, 1);
    assert.equal(defaultPage.limit, 20);
    assert.equal(defaultPage.total, 4);

    const query = new URLSearchParams({ venue: "Main Hall", page: "2", limit: "1" });
    const response = await fetch(`${baseUrl}/v1/events?${query}`);
    const page = await response.json() as { data: unknown[]; total: number };

    assert.equal(response.status, 200);
    assert.equal(page.total, 2);
    assert.equal(page.data.length, 1);

    const emptyResponse = await fetch(`${baseUrl}/v1/events?page=99`);
    const emptyPage = await emptyResponse.json() as { data: unknown[] };
    assert.equal(emptyResponse.status, 200);
    assert.deepEqual(emptyPage.data, []);

    for (const invalidQuery of [
        "page=nope",
        "page=0",
        "page=-1",
        "limit=nope",
        "limit=0",
        "limit=101",
    ]) {
        assert.equal((await fetch(`${baseUrl}/v1/events?${invalidQuery}`)).status, 400);
    }
});

test("event filters are exact, inclusive, and combinable", async () => {
    const exactVenue = await fetch(`${baseUrl}/v1/events?venue=main%20hall`);
    const exactVenuePage = await exactVenue.json() as { total: number };
    assert.equal(exactVenuePage.total, 0);

    const from = encodeURIComponent("2026-10-02T18:00:00Z");
    const fromResponse = await fetch(`${baseUrl}/v1/events?from=${from}`);
    const fromPage = await fromResponse.json() as { total: number };
    assert.equal(fromPage.total, 2);

    const to = encodeURIComponent("2026-09-21T18:00:00Z");
    const toResponse = await fetch(`${baseUrl}/v1/events?to=${to}`);
    const toPage = await toResponse.json() as { total: number };
    assert.equal(toPage.total, 2);

    const combined = new URLSearchParams({
        venue: "Main Hall",
        from: "2026-10-02T18:00:00Z",
        to: "2026-10-02T18:00:00Z",
        page: "1",
        limit: "1",
    });
    const combinedResponse = await fetch(`${baseUrl}/v1/events?${combined}`);
    const combinedPage = await combinedResponse.json() as {
        data: unknown[];
        total: number;
    };
    assert.equal(combinedResponse.status, 200);
    assert.equal(combinedPage.total, 1);
    assert.equal(combinedPage.data.length, 1);
});

test("booking endpoints create, reject duplicates, retrieve, and cancel", async () => {
    const createResponse = await fetch(`${baseUrl}/v1/bookings`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ eventId: "evt-1" }),
    });
    const booking = await createResponse.json() as Booking;

    assert.equal(createResponse.status, 201);
    assert.equal(booking.status, "CONFIRMED");

    const duplicateResponse = await fetch(`${baseUrl}/v1/bookings`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ eventId: "evt-1" }),
    });
    assert.equal(duplicateResponse.status, 409);

    assert.equal((await fetch(`${baseUrl}/v1/bookings/${booking.id}`)).status, 200);

    const cancelResponse = await fetch(`${baseUrl}/v1/bookings/${booking.id}`, {
        method: "DELETE",
    });
    const cancelled = await cancelResponse.json() as Booking;
    assert.equal(cancelResponse.status, 200);
    assert.equal(cancelled.status, "CANCELLED");

    const retainedResponse = await fetch(`${baseUrl}/v1/bookings/${booking.id}`);
    const retained = await retainedResponse.json() as Booking;
    assert.equal(retainedResponse.status, 200);
    assert.equal(retained.status, "CANCELLED");

    assert.equal((await fetch(`${baseUrl}/v1/bookings/missing`)).status, 404);
    assert.equal((await fetch(`${baseUrl}/v1/bookings/missing`, {
        method: "DELETE",
    })).status, 404);
});

test("booking input is strict and malformed JSON is a 400", async () => {
    const strictResponse = await fetch(`${baseUrl}/v1/bookings`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ eventId: "evt-2", userId: "client-user" }),
    });
    assert.equal(strictResponse.status, 400);

    const malformedResponse = await fetch(`${baseUrl}/v1/bookings`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: "{",
    });
    assert.equal(malformedResponse.status, 400);

    const missingEventResponse = await fetch(`${baseUrl}/v1/bookings`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ eventId: "missing" }),
    });
    assert.equal(missingEventResponse.status, 404);
});

test("capacity counts confirmed bookings and cancelled duplicates still conflict", () => {
    const bookings = Array.from({ length: 25 }, (_, index) =>
        bookingService.createBooking(`capacity-user-${index}`, "evt-3")
    );

    assert.throws(
        () => bookingService.createBooking("overflow-user", "evt-3"),
        { statusCode: 409, message: "Event is at capacity" }
    );

    bookingService.cancelBooking(bookings[0]!.id);
    assert.equal(
        bookingService.createBooking("replacement-user", "evt-3").status,
        "CONFIRMED"
    );
    assert.throws(
        () => bookingService.createBooking("capacity-user-0", "evt-3"),
        { statusCode: 409, message: "User already has a booking for this event" }
    );
});
