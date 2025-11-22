import express from "express";
import {
  createHall,
  getHallsByMall,
  getHallById,
  deleteHall,
} from "../controller/adminHallController.js";

import { authMiddleware } from "../middleware/auth.js";

const router = express.Router();

// Create hall under a specific mall
router.post("/:mallId/halls", authMiddleware(["admin"]), createHall);

// Get all halls of a mall
router.get("/:mallId/halls", authMiddleware(["admin"]), getHallsByMall);

// Get a single hall
router.get("/hall/:hallId", authMiddleware(["admin"]), getHallById);

// Delete hall
router.delete("/hall/:hallId", authMiddleware(["admin"]), deleteHall);

export default router;
