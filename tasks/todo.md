# Session 3 Plan

- [x] Add the supplied PostgreSQL, Redis, and sandbox infrastructure
- [x] Configure Prisma 7, the PostgreSQL adapter, environment validation, and query logging
- [x] Reconstruct the missing instructor transaction skeleton and concurrency proof files
- [x] Define the Eventify User, Event, and Booking application schema and migrations
- [x] Replace Event in-memory persistence with Prisma
- [x] Preserve Event CRUD, pagination, and database-side filtering
- [x] Replace Booking in-memory persistence with Prisma
- [x] Implement Serializable transactional capacity enforcement using only `tx`
- [x] Implement soft cancellation and CANCELLED-row rebooking
- [x] Map Prisma P2002 duplicate conflicts to HTTP 409
- [x] Add bounded whole-transaction retries for Prisma P2034 conflicts
- [ ] Verify the idempotent seed with required roles, events, bookings, and concurrency fixtures
- [ ] Run the populated 20-user capacity-5 parallel booking proof
- [ ] Verify confirmed booking counts in the Eventify PostgreSQL database
- [ ] Prove the application bookings-by-user index with real EXPLAIN ANALYZE plans
- [ ] Run typecheck, lint, contract tests, API tests, and restart-persistence checks
- [ ] Verify setup from a clean checkout or equivalent tracked-file audit
- [x] Update README and prepare honest Session 3 PR notes
