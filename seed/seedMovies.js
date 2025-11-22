import mongoose from "mongoose";
import dotenv from "dotenv";
import Movie from "../models/Movie.js";
import connectDB from "../config/db.js";

dotenv.config();

const seedMovies = async () => {
  try {
    await connectDB();

    // Clear previous data (optional)
    await Movie.deleteMany();
    console.log("🗑️ Old movies cleared.");

    const movies = [
      // 🎬 NOW SHOWING
      {
        title: "Dune: Part Two",
        description: "Paul Atreides unites with the Fremen to avenge his family.",
        genre: ["Action", "Sci-Fi"],
        language: "English",
        duration: 165,
        releaseDate: new Date("2024-03-15"),
        posterUrl: "https://example.com/dune2.jpg",
        rating: 8.6,
        isFeatured: true,
        status: "Now Showing",
      },
      {
        title: "Jawan",
        description: "A man is driven by a personal vendetta to right societal wrongs.",
        genre: ["Action", "Drama"],
        language: "Hindi",
        duration: 169,
        releaseDate: new Date("2023-09-07"),
        posterUrl: "https://example.com/jawan.jpg",
        rating: 8.0,
        isFeatured: false,
        status: "Now Showing",
      },
      {
        title: "Leo",
        description: "A mild-mannered cafe owner hides a dark past.",
        genre: ["Action", "Thriller"],
        language: "Tamil",
        duration: 160,
        releaseDate: new Date("2023-10-19"),
        posterUrl: "https://example.com/leo.jpg",
        rating: 7.8,
        isFeatured: true,
        status: "Now Showing",
      },

      // 🎞️ UPCOMING
      {
        title: "Pushpa 2: The Rule",
        description: "Pushpa rises to power and faces new enemies.",
        genre: ["Action", "Drama"],
        language: "Telugu",
        duration: 180,
        releaseDate: new Date("2025-03-22"),
        posterUrl: "https://example.com/pushpa2.jpg",
        rating: null,
        isFeatured: false,
        status: "Upcoming",
      },
      {
        title: "Avatar 3",
        description: "Jake Sully and Neytiri face a new Na'vi tribe on Pandora.",
        genre: ["Adventure", "Sci-Fi"],
        language: "English",
        duration: 190,
        releaseDate: new Date("2025-12-18"),
        posterUrl: "https://example.com/avatar3.jpg",
        rating: null,
        isFeatured: true,
        status: "Upcoming",
      },
      {
        title: "Singham Again",
        description: "Bajirao Singham returns to uphold justice once again.",
        genre: ["Action", "Drama"],
        language: "Hindi",
        duration: 155,
        releaseDate: new Date("2025-04-15"),
        posterUrl: "https://example.com/singhamagain.jpg",
        rating: null,
        isFeatured: true,
        status: "Upcoming",
      },
    ];

    await Movie.insertMany(movies);
    console.log("🎉 Sample movie data inserted successfully!");

    process.exit(0);
  } catch (error) {
    console.error("❌ Error seeding data:", error);
    process.exit(1);
  }
};

seedMovies();
