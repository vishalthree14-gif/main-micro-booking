// routes/showRoutes.js
import express from "express";
import { listShows, getShowSeats } from "../controller/showController.js";

const router = express.Router();

router.get("/", listShows);
router.get("/:id/seats", getShowSeats);

export default router;
