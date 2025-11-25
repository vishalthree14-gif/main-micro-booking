import express from "express";
import {
  addMovie,
  getAllMovies,
  deleteMovie,
} from "../controller/adminMovieController.js";

import { authMiddleware } from "../middleware/auth.js";

const router = express.Router();

// GET all movies (public)
router.get("/", getAllMovies);

// Add movie (admin)
router.post("/", authMiddleware(["admin"]), addMovie);

// Delete movie (admin)
router.delete("/:id", authMiddleware(["admin"]), deleteMovie);

export default router;
