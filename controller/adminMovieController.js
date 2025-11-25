// controller/movieController.js
import Movie from "../models/Movie.js";

// ➤ ADD MOVIE (Admin only)
export const addMovie = async (req, res) => {
  try {
    const {
      title,
      description,
      genre,
      language,
      duration,
      rating,
      releaseDate,
      posterUrl,
      status,
      isFeatured
    } = req.body;

    const movie = await Movie.create({
      title,
      description,
      genre,
      language,
      duration,
      rating,
      releaseDate,
      posterUrl,
      status: status || "Now Showing",
      isFeatured: isFeatured || false,
    });

    res.status(201).json({
      success: true,
      message: "Movie added successfully",
      movie,
    });
  } catch (error) {
    console.error("Error adding movie:", error);
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

// ➤ GET ALL MOVIES
export const getAllMovies = async (req, res) => {
  try {
    const movies = await Movie.find().sort({ createdAt: -1 });
    res.json({
      success: true,
      movies,
    });
  } catch (error) {
    console.error("Error fetching movies:", error);
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

// ➤ DELETE MOVIE (Admin only)
export const deleteMovie = async (req, res) => {
  try {
    const movieId = req.params.id;

    const movie = await Movie.findByIdAndDelete(movieId);

    if (!movie) {
      return res.status(404).json({
        success: false,
        message: "Movie not found",
      });
    }

    res.json({
      success: true,
      message: "Movie deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting movie:", error);
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};
