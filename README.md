# Eventify

Eventify is the course event-booking API. Session 3 persists Events, Users, and
Bookings in PostgreSQL through Prisma 7 and protects booking capacity with a
Serializable transaction.

## Prerequisites

- Node.js 24 and npm 11
- Docker Desktop with Docker Compose

## Fresh-clone setup

```bash
npm install
cp .env.example .env
docker compose up -d
npx prisma generate
npx prisma migrate dev
npx prisma db seed
npm run dev
```

On Windows PowerShell, use `Copy-Item .env.example .env` and `npm.cmd` /
`npx.cmd` if script execution policy blocks the PowerShell shims.

The API listens on `http://localhost:3000`. The seed prints the capacity-5
event id and twenty attendee ids used by the concurrency fixture.

## Two databases, two purposes

- `eventify` is the application database. Prisma migrations manage its quoted
  `"User"`, `"Event"`, and `"Booking"` tables.
- `sandbox` is the raw-SQL teaching database created by
  `session-3-sandbox-seed.sql`. Its snake_case tables are not used by the API.

```bash
docker compose exec postgres psql -U eventify -d eventify
docker compose exec postgres psql -U eventify -d sandbox
```

Redis is included for later sessions but is not used by Session 3 code.

## Verification

```bash
npm run typecheck
npm run lint
npm test
```

The database-backed tests assume migrations and the seed have already run.
Run the seed immediately before the concurrency proof so its dedicated event
starts empty:

```bash
npx prisma db seed
npm run dev
# In a second terminal:
npm run parallel-bookings
```

Session 3 temporarily uses the validated `x-user-id` request header so the
proof can send twenty distinct users without putting `userId` in the strict
request body. Session 4 authentication replaces this development identity
bridge.

Confirm the result in the application database:

```sql
SELECT status, COUNT(*)
FROM "Booking"
WHERE "eventId" = '00000000-0000-7000-8000-000000000205'
GROUP BY status;
```

The `CONFIRMED` count must never exceed five.

## Bookings-by-user index proof

The application query implemented by `listBookingsByUser` is equivalent to:

```sql
SELECT *
FROM "Booking"
WHERE "userId" = '<seeded-user-id>'
ORDER BY "createdAt" DESC;
```

Migration `20260818091000_add_booking_user_created_at_index` adds an index on
`("userId", "createdAt" DESC)`. Capture `EXPLAIN ANALYZE` for the identical
query before and after that migration. Report the planner's real choice even
if the small development dataset makes a sequential scan cheaper.
