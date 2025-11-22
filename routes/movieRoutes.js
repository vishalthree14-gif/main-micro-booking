import express from "express";
import {getFeaturedMovies, getNowShowingMovies, getUpcomingMovies, getMovieById, getAllMovies } from "../controller/movieController.js";

const router = express.Router();

router.get("/", getAllMovies); // <-- ADD THIS
router.get("/featured", getFeaturedMovies);
router.get("/nowshowing", getNowShowingMovies);
router.get("/upcoming", getUpcomingMovies);
router.get("/:id", getMovieById);


export default router;
