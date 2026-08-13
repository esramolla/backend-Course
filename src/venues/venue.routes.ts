import { Router } from "express";
import { validate, validateQuery } from "../middleware/validate.ts";
import * as venueController from "./venue.controller.ts";
import {
    createVenueSchema,
    listVenuesQuerySchema,
    updateVenueSchema,
    venueIdSchema,
} from "./venue.schemas.ts";

export const venueRouter = Router();

venueRouter.post("/", validate(createVenueSchema), venueController.createVenue);
venueRouter.get("/", validateQuery(listVenuesQuerySchema), venueController.listVenues);
venueRouter.get("/:id", validate(venueIdSchema, "params"), venueController.getVenue);
venueRouter.patch(
    "/:id",
    validate(venueIdSchema, "params"),
    validate(updateVenueSchema),
    venueController.updateVenue
);
venueRouter.delete("/:id", validate(venueIdSchema, "params"), venueController.deleteVenue);
