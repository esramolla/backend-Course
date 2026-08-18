import assert from "node:assert/strict";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { after, before, test } from "node:test";
import { app } from "./app.ts";
import * as bookingService from "./bookings/booking.service.ts";

const NORMAL_EVENT_ID = "00000000-0000-7000-8000-000000000202";
const CAPACITY_EVENT_ID = "00000000-0000-7000-8000-000000000205";
const MISSING_EVENT_ID = "00000000-0000-7000-8000-000000000999";
const userId = (number: number) =>
    `00000000-0000-7000-8000-${String(number).padStart(12, "0")}`;

let server: Server;
let baseUrl: string;

before(async () => {
    server = app.listen(0);
    await new Promise<void>((resolve) => server.once("listening", resolve));
    const address = server.address();
    if (address === null || typeof address === "string") {
        throw new Error("Test server did not bind to a TCP port");
    }
    baseUrl = `http://localhost:${(address as AddressInfo).port}`;
});

after(async () => {
    await new Promise<void>((resolve, reject) => {
        server.close((error) => error ? reject(error) : resolve());
    });
});

test("events paginate and filter in PostgreSQL", async () => {
    const response = await fetch(`${baseUrl}/v1/events?page=1&limit=2&venue=Main%20Hall`);
    const page = await response.json() as {
        data: unknown[];
        page: number;
        limit: number;
        total: number;
    };
    assert.equal(response.status, 200);
    assert.equal(page.page, 1);
    assert.equal(page.limit, 2);
    assert.equal(page.data.length, 2);
    assert.equal(page.total, 4);

    const emptyResponse = await fetch(`${baseUrl}/v1/events?page=999`);
    const emptyPage = await emptyResponse.json() as { data: unknown[] };
    assert.equal(emptyResponse.status, 200);
    assert.deepEqual(emptyPage.data, []);

    for (const invalidQuery of ["page=nope", "page=0", "limit=101"]) {
        assert.equal((await fetch(`${baseUrl}/v1/events?${invalidQuery}`)).status, 400);
    }
});

test("booking endpoints create, reject duplicate, cancel, and reactivate the same row", async () => {
    const headers = {
        "content-type": "application/json",
        "x-user-id": userId(110),
    };
    const options = {
        method: "POST",
        headers,
        body: JSON.stringify({ eventId: NORMAL_EVENT_ID }),
    };
    const createResponse = await fetch(`${baseUrl}/v1/bookings`, options);
    const created = await createResponse.json() as { id: string; status: string };
    assert.equal(createResponse.status, 201);
    assert.equal(created.status, "CONFIRMED");

    assert.equal((await fetch(`${baseUrl}/v1/bookings`, options)).status, 409);
    assert.equal((await fetch(`${baseUrl}/v1/bookings/${created.id}`)).status, 200);

    const cancelResponse = await fetch(`${baseUrl}/v1/bookings/${created.id}`, {
        method: "DELETE",
    });
    const cancelled = await cancelResponse.json() as { status: string };
    assert.equal(cancelResponse.status, 200);
    assert.equal(cancelled.status, "CANCELLED");

    const rebookResponse = await fetch(`${baseUrl}/v1/bookings`, options);
    const rebooked = await rebookResponse.json() as { id: string; status: string };
    assert.equal(rebookResponse.status, 201);
    assert.equal(rebooked.id, created.id);
    assert.equal(rebooked.status, "CONFIRMED");
});

test("booking validation and missing resources use client errors", async () => {
    const strictResponse = await fetch(`${baseUrl}/v1/bookings`, {
        method: "POST",
        headers: { "content-type": "application/json", "x-user-id": userId(111) },
        body: JSON.stringify({ eventId: NORMAL_EVENT_ID, userId: userId(111) }),
    });
    assert.equal(strictResponse.status, 400);

    const missingEventResponse = await fetch(`${baseUrl}/v1/bookings`, {
        method: "POST",
        headers: { "content-type": "application/json", "x-user-id": userId(111) },
        body: JSON.stringify({ eventId: MISSING_EVENT_ID }),
    });
    assert.equal(missingEventResponse.status, 404);
    assert.equal((await fetch(`${baseUrl}/v1/bookings/${MISSING_EVENT_ID}`)).status, 404);
});

test("Serializable booking creation enforces capacity and reuses cancelled rows", async () => {
    const bookings = [];
    for (let index = 100; index < 105; index += 1) {
        bookings.push(await bookingService.createBooking(userId(index), CAPACITY_EVENT_ID));
    }

    await assert.rejects(
        bookingService.createBooking(userId(105), CAPACITY_EVENT_ID),
        { statusCode: 409, message: "Event is at capacity" }
    );

    const original = bookings[0]!;
    await bookingService.cancelBooking(original.id);
    const rebooked = await bookingService.createBooking(original.userId, CAPACITY_EVENT_ID);
    assert.equal(rebooked.id, original.id);
    assert.equal(rebooked.status, "CONFIRMED");
});
