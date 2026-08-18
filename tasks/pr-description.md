## What I built

- Moved Events and Bookings from in-memory Maps to PostgreSQL through Prisma services.
- Preserved Event CRUD, pagination, and venue/date filtering with database-side queries.
- Added Serializable booking creation, confirmed-only capacity counting, soft cancellation, same-row rebooking, P2002 mapping, and bounded P2034 retries.
- Added an idempotent seed, capacity-5 fixture, and reconstructed twenty-request concurrency proof.
- Added query logging and a `(userId, createdAt DESC)` bookings-by-user index.

## How to run

```bash
npm install
cp .env.example .env
docker compose up -d
npx prisma generate
npx prisma migrate dev
npx prisma db seed
npm run typecheck
npm run lint
npm test
npm run dev
```

In a second terminal, run `npm run parallel-bookings` after reseeding. `eventify` is the Prisma application database; `sandbox` is only for raw-SQL exercises.

## Concurrency proof

Not captured yet — run the proof with Docker and paste the actual status tally here. Only write `201: 5`, `409: 15` if that is the observed result.

## PostgreSQL confirmation

Not captured yet — paste the actual confirmed-count query output here.

## Index proof

### Before

Not captured yet — paste the actual `EXPLAIN ANALYZE` plan here.

### After

Not captured yet — paste the actual `EXPLAIN ANALYZE` plan here.

### Your interpretation

Rewrite two sentences in your own words after inspecting both real plans. Consider whether PostgreSQL used a sequential, bitmap, or index scan; whether the compound index removed a separate sort; and whether the small seed influenced the planner.

## AI usage

AI helped reconstruct the unavailable starter, configure Prisma 7, move persistence into services, and build the transaction and verification scripts. One real issue caught during review was that copying the supplied SQL through PowerShell initially double-encoded punctuation; it was recopied through a base64-safe path and compared line-for-line with the attachment.

## Exit ticket

Rewrite this as one sentence in your own words: concurrent requests could read the same available-capacity state before either insert committed; Serializable isolation prevents both conflicting views from committing, and retrying the whole transaction rechecks committed capacity.
