import express from "express";
import { HttpError } from "./errors/http-error.ts";
import { errorHandler } from "./middleware/error-handler.ts";
import { venueRouter } from "./venues/venue.routes.ts";

const app = express();

app.use(express.json());

app.get("/health", (_req, res) => {
    res.json({ status: "ok", uptime: process.uptime() });
});

app.use("/v1/venues", venueRouter);

app.use((_req, _res, next) => {
    next(new HttpError(404, "Not found"));
});

app.use(errorHandler);

app.listen(3000, () => console.log("Eventify on :3000"));
