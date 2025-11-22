import express from "express";
import { rateMovie, getTopRatedMovies } from "../controller/ratingController.js";
import { getMallReviews, rateMall } from "../controller/mallController.js";

const router = express.Router();

router.post("/:movieId/rate", rateMovie);
router.get("/top-rated", getTopRatedMovies);



// mall ratings api's

router.post("/mall/:mallId/rate", rateMall);
router.get("/mall/:mallId/reviews", getMallReviews);


export default router;
