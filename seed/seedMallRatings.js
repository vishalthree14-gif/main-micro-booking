import mongoose from "mongoose";
import dotenv from "dotenv";
import RateMall from "../models/RateMall.js";

dotenv.config();

const MONGO_URI = process.env.MONGO_URI;

const seedMallReviews = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("MongoDB connected...");

    const reviews = [
      {
        userEmail: "john@example.com",
        userName: "John Doe",
        mallId: "690eda866301411300945500",
        rating: 5,
        comment: "Amazing mall, great food court!"
      },
      {
        userEmail: "sarah@example.com",
        userName: "Sarah Lee",
        mallId: "690eda866301411300945500",
        rating: 4,
        comment: "Clean and spacious!"
      }
    ];


    await RateMall.insertMany(reviews);
    console.log("Mall reviews seeded successfully!");
    process.exit(0);

  } catch (err) {
    console.error("Error seeding reviews:", err);
    process.exit(1);
  }
};

seedMallReviews();

