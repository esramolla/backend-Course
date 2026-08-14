# Session 2 Homework Plan

- [ ] Confirm the existing domain types, seed-event shape, and shared middleware behavior
- [ ] Add the in-memory Events service, controller, schemas, and `/v1/events` routes
- [ ] Validate event list queries with strict Zod parsing via `validateQuery`
- [ ] Implement event filtering before pagination and return the required envelope
- [ ] Add the in-memory Bookings service with duplicate and confirmed-capacity rules
- [ ] Add strict booking body/parameter schemas, controllers, and `/v1/bookings` routes
- [ ] Keep cancelled bookings and return the cancelled record from `DELETE`
- [ ] Sweep `/health`, `/v1/events`, `/v1/bookings`, and existing routes for consistent validation and `HttpError` handling
- [ ] Add automated contract tests for success, validation, not-found, duplicate, capacity, filtering, and pagination cases
- [ ] Run typecheck, lint, tests, and manual HTTP smoke checks
- [ ] Document how to run the API, AI usage/correction, and the Session 3 controller/service boundary in the PR notes
