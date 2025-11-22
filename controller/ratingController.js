import Rating from "../models/Rating.js";
import Movie from "../models/Movie.js";
import Mall from "../models/Mall.js";
import RateMall from "../models/RateMall.js";

export const rateMovie = async (req, res) => {

    try{
        const {movieId} = req.params;
        const { userId, rating, comment } = req.body;

        if(!userId || !rating){
            return res.status(400).json({success: false, message: "userId and rating are required..."})
        }

        if(rating < 1 || rating > 5){
            return res.status(400).json({success: false, message: "Rating must be between 1 and 5"});
        }

        const movieExists = await Movie.findById(movieId);

        if(!movieExists){
            return res.status(404).json({success: false, message: "Movie not found"});
        }

        const rated = await Rating.findOneAndUpdate(
            {userId, movieId},
            {rating},
            {comment},
            {new: true, upsert: true}
        );

        res.status(200).json({
            success: true,
            message: "Rating saved successfully.",
            data: rated,
        });

    }catch(err){
        res.status(500).json({success: false, message: err.message});
    }
};

export const getTopRatedMovies = async(req, res)=>{
    try{
        const limit = parseInt(req.query.limit) || 5;

        const topMovies = await Rating.aggregate([

            {
                $group: {
                _id: "$movieId",
                averageRating: { $avg: "$rating" },
                totalRatings: { $sum: 1 },
                },
            },
            { $sort: { averageRating: -1, totalRatings: -1 } },
            { $limit: limit },
            {
                $lookup: {
                from: "movies",
                localField: "_id",
                foreignField: "_id",
                as: "movieDetails",
                },
            },
            { $unwind: "$movieDetails" },
            {
                $project: {
                _id: 0,
                movieId: "$_id",
                title: "$movieDetails.title",
                posterUrl: "$movieDetails.posterUrl",
                averageRating: { $round: ["$averageRating", 1] },
                totalRatings: 1,
                },
            },
            ]);

        res.status(200).json({
            success: true,
            total: topMovies.length,
            movies: topMovies,
        });

    }
    catch(err){
        res.status(500).json({success: false, message: err.message});
    }
};

export const rateMall = async (req, res) => {
  try {
    const { mallId } = req.params;  // mallId from URL
    const { userId, rating, comment } = req.body;

    if (!userId || !rating) {
      return res.status(400).json({
        success: false,
        message: "userId and rating are required"
      });
    }

    if (rating < 1 || rating > 5) {
      return res.status(400).json({
        success: false,
        message: "Rating must be between 1 and 5"
      });
    }

    const mall = await Mall.findById(mallId);
    if (!mall) {
      return res.status(404).json({
        success: false,
        message: "Mall not found"
      });
    }

    // ⭐ Upsert USER rating (create or update)
    const savedRating = await RateMall.findOneAndUpdate(
      { userId, mallId },
      { rating, comment },
      { new: true, upsert: true }
    );

    // ⭐ Recalculate mall average rating
    const stats = await RateMall.aggregate([
      { $match: { mallId: mall._id } },
      { $group: { _id: "$mallId", avgRating: { $avg: "$rating" }, total: { $sum: 1 } } }
    ]);

    if (stats.length > 0) {
      mall.rating = stats[0].avgRating;
      mall.ratingCount = stats[0].total;
      await mall.save();
    }

    return res.status(200).json({
      success: true,
      message: "Mall rating submitted successfully",
      data: savedRating
    });

  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message
    });
  }
};
