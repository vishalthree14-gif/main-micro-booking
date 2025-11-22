import express from "express";
import {
  createShow,
  getShowsByHall,
  getShowsByMovie,
  getShowById,
  deleteShow
} from "../controller/adminShowController.js";

import { authMiddleware } from "../middleware/auth.js";

const router = express.Router();


// Create a show
router.post("/add", authMiddleware(["admin"]), createShow);

// Get shows by hall
router.get("/hall/:hallId", authMiddleware(["admin"]), getShowsByHall);

// Get shows by movie
router.get("/movie/:movieId", authMiddleware(["admin"]), getShowsByMovie);

// Get a specific show
router.get("/:showId", authMiddleware(["admin"]), getShowById);

// Delete show
router.delete("/:showId", authMiddleware(["admin"]), deleteShow);

export default router;
