# Session 2 Homework Plan

- [x] Confirm the existing domain types, seed-event shape, and shared middleware behavior
- [x] Add the in-memory Events service, controller, schemas, and `/v1/events` routes
- [x] Validate event list queries with strict Zod parsing via `validateQuery`
- [x] Implement event filtering before pagination and return the required envelope
- [x] Add the in-memory Bookings service with duplicate and confirmed-capacity rules
- [x] Add strict booking body/parameter schemas, controllers, and `/v1/bookings` routes
- [x] Keep cancelled bookings and return the cancelled record from `DELETE`
- [x] Sweep `/health`, `/v1/events`, `/v1/bookings`, and existing routes for consistent validation and `HttpError` handling
- [x] Add automated contract tests for success, validation, not-found, duplicate, capacity, filtering, and pagination cases
- [x] Run typecheck, lint, tests, and manual HTTP smoke checks
- [x] Document how to run the API, AI usage/correction, and the Session 3 controller/service boundary in the PR notes
