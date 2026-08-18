import fixture from "./fixtures/parallel-users.json" with { type: "json" };

interface BookingAttempt {
    userId: string;
    status: number;
}

async function createBooking(userId: string, token: string): Promise<BookingAttempt> {
    const headers: Record<string, string> = {
        "content-type": "application/json",
        "x-user-id": userId,
    };
    if (token !== "") headers.authorization = `Bearer ${token}`;

    const response = await fetch(`${fixture.baseUrl}/v1/bookings`, {
        method: "POST",
        headers,
        body: JSON.stringify({ eventId: fixture.eventId }),
    });
    return { userId, status: response.status };
}

const results = await Promise.all(
    fixture.users.map((user) => createBooking(user.userId, user.token))
);
const tally = new Map<number, number>();
for (const result of results) {
    tally.set(result.status, (tally.get(result.status) ?? 0) + 1);
}

console.log(`Event: ${fixture.eventId} (capacity ${fixture.capacity})`);
for (const [status, count] of [...tally.entries()].sort(([a], [b]) => a - b)) {
    console.log(`${status}: ${count}`);
}

const successes = tally.get(201) ?? 0;
if (successes > fixture.capacity) {
    console.error(`OVERSELL: ${successes} successful bookings for ${fixture.capacity} seats`);
    process.exitCode = 1;
}
