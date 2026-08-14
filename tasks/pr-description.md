## What I built

- Added the layered in-memory `/v1/bookings` API with create, get, and cancellation operations.
- Enforced unknown-event, duplicate-booking, and confirmed-capacity rules in the booking service.
- Added strict request validation so clients cannot supply `userId`.
- Added pagination and combinable venue/date filtering to `GET /v1/events`.
- Kept all failures in the shared `{ "error": "...", "details": ... }` error path.
- Added contract tests covering validation, 404s, both 409 rules, cancellation, pagination, and filtering.

## How to run it

```bash
npm install
npm run typecheck
npm run lint
npm test
npm run dev
```

The API listens on `http://localhost:3000`.

## AI use and review

I used AI to brainstorm the implementation plan, scaffold the Events and Bookings layers, and propose contract tests. One concrete issue in the AI's first pass was that it only recognized our own `HttpError` in the error middleware, so malformed JSON from Express's body parser returned a `500`. I caught that with an HTTP smoke test and added a guarded client-error path plus a regression test that requires malformed JSON to return `400` without exposing a stack trace.

## Exit ticket

When Session 3 swaps the in-memory Map for Postgres, the controllers do not change because they only translate validated HTTP input/output and delegate storage and business rules through the service boundary.
