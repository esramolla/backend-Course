import express from "express";
import { bookingRouter } from "./bookings/booking.routes.ts";
import { HttpError } from "./errors/http-error.ts";
import { eventRouter } from "./events/event.routes.ts";
import { errorHandler } from "./middleware/error-handler.ts";
import { venueRouter } from "./venues/venue.routes.ts";

export const app = express();

app.use(express.json());

app.get("/health", (_req, res) => {
    res.json({ status: "ok", uptime: process.uptime() });
});

app.use("/v1/venues", venueRouter);
app.use("/v1/events", eventRouter);
app.use("/v1/bookings", bookingRouter);

app.use((_req, _res, next) => {
    next(new HttpError(404, "Not found"));
});

app.use(errorHandler);
