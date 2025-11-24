// routes/showRoutes.js
import express from "express";
import { listShows, getShowSeats, getShowsByMallMovie } from "../controller/showController.js";

const router = express.Router();

router.get("/", listShows);
router.get("/by-mall-movie/:mallId/:movieId", getShowsByMallMovie);
router.get("/:id/seats", getShowSeats);

export default router;
