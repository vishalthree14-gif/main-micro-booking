import express from "express";
import {getMalls, getMallById, getTopRatedMalls, getMallReviews, rateMall, getMallsByMovie } from "../controller/mallController.js";

const router = express.Router();

router.get("/", getMalls);
router.get("/top-rated", getTopRatedMalls);
router.get("/:id", getMallById);
router.get("/by-movie/:movieId", getMallsByMovie);


export default router;
