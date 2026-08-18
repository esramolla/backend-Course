# Session 3 Plan

- [ ] Add the supplied PostgreSQL, Redis, and sandbox infrastructure
- [ ] Configure Prisma 7, the PostgreSQL adapter, environment validation, and query logging
- [ ] Reconstruct the missing instructor transaction skeleton and concurrency proof files
- [ ] Define and migrate the Eventify User, Event, and Booking application schema
- [ ] Replace Event in-memory persistence with Prisma while preserving controllers
- [ ] Preserve Event CRUD, pagination, and database-side filtering
- [ ] Replace Booking in-memory persistence with Prisma while preserving controllers
- [ ] Implement Serializable transactional capacity enforcement using only `tx`
- [ ] Implement soft cancellation and CANCELLED-row rebooking
- [ ] Map Prisma P2002 duplicate conflicts to HTTP 409
- [ ] Add bounded whole-transaction retries for Prisma P2034 conflicts
- [ ] Add an idempotent seed with required roles, events, bookings, and concurrency fixtures
- [ ] Populate and run the 20-user capacity-5 parallel booking proof
- [ ] Verify confirmed booking counts in the Eventify PostgreSQL database
- [ ] Prove the application bookings-by-user index with real EXPLAIN ANALYZE plans
- [ ] Run typecheck, lint, contract tests, API tests, and restart-persistence checks
- [ ] Verify setup from a clean checkout or equivalent tracked-file audit
- [ ] Update README and prepare honest Session 3 PR notes
