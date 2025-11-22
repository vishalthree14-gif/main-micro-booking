import mongoose from "mongoose";
import dotenv from "dotenv";
import { faker } from "@faker-js/faker";
import connectDB from "../config/db.js";
import Movie from "../models/Movie.js";
import Rating from "../models/Rating.js";

dotenv.config();

const seedData = async () => {
  try {
    await connectDB();

    console.log("🧹 Clearing old data...");
    await Movie.deleteMany();
    await Rating.deleteMany();

    // 🎬 Create movies
    const movies = [];
    const statuses = ["Now Showing", "Upcoming"];
    for (let i = 0; i < 10; i++) {
      movies.push({
        title: faker.commerce.productName() + " (Movie)",
        description: faker.lorem.sentences(2),
        genre: [faker.music.genre(), faker.music.genre()],
        language: faker.helpers.arrayElement(["English", "Hindi", "Tamil", "Telugu"]),
        duration: faker.number.int({ min: 90, max: 180 }),
        releaseDate: faker.date.past({ years: 1 }),
        posterUrl: faker.image.urlPicsumPhotos({ width: 400, height: 600 }),
        status: faker.helpers.arrayElement(statuses),
        isFeatured: faker.datatype.boolean(),
      });
    }
    const createdMovies = await Movie.insertMany(movies);
    console.log(`🎬 Inserted ${createdMovies.length} movies`);

    // ⭐ Create Ratings (simulate user IDs)
    const ratings = [];
    for (let i = 0; i < 30; i++) {
      const userId = faker.database.mongodbObjectId(); // simulate userId from user-service
      const movie = faker.helpers.arrayElement(createdMovies);
      const ratingValue = faker.number.int({ min: 1, max: 5 });

      ratings.push({
        userId,
        movieId: movie._id,
        rating: ratingValue,
      });
    }
    await Rating.insertMany(ratings);

    console.log("✅ Fake data seeded successfully!");
    process.exit(0);
  } catch (error) {
    console.error("❌ Error seeding fake data:", error);
    process.exit(1);
  }
};

seedData();



// import mongoose from "mongoose";
// import dotenv from "dotenv";
// import { faker } from "@faker-js/faker";
// import connectDB from "../config/db.js";
// import User from "../models/User.js";
// import Movie from "../models/Movie.js";
// import Rating from "../models/Rating.js";

// dotenv.config();

// const seedData = async () => {
//   try {
//     await connectDB();

//     console.log("🧹 Clearing old data...");
//     await User.deleteMany();
//     await Movie.deleteMany();
//     await Rating.deleteMany();

//     // 👤 1️⃣ Create Users
//     console.log("👤 Creating fake users...");
//     const users = [];
//     for (let i = 0; i < 10; i++) {
//       users.push({
//         name: faker.person.fullName(),
//         email: faker.internet.email(),
//         password: faker.internet.password(), // normally you'd hash it
//       });
//     }
//     const createdUsers = await User.insertMany(users);

//     // 🎬 2️⃣ Create Movies
//     console.log("🎬 Creating fake movies...");
//     const movies = [];
//     const statuses = ["Now Showing", "Upcoming"];
//     for (let i = 0; i < 10; i++) {
//       movies.push({
//         title: faker.commerce.productName() + " (Movie)",
//         description: faker.lorem.sentences(2),
//         genre: [faker.music.genre(), faker.music.genre()],
//         language: faker.helpers.arrayElement(["English", "Hindi", "Tamil", "Telugu"]),
//         duration: faker.number.int({ min: 90, max: 180 }),
//         releaseDate: faker.date.past({ years: 1 }),
//         posterUrl: faker.image.urlPicsumPhotos({ width: 400, height: 600 }),
//         status: faker.helpers.arrayElement(statuses),
//         isFeatured: faker.datatype.boolean(),
//       });
//     }
//     const createdMovies = await Movie.insertMany(movies);

//     // ⭐ 3️⃣ Create Ratings
//     console.log("⭐ Generating random ratings...");
//     const ratings = [];
//     for (let i = 0; i < 30; i++) {
//       const user = faker.helpers.arrayElement(createdUsers);
//       const movie = faker.helpers.arrayElement(createdMovies);
//       const ratingValue = faker.number.int({ min: 1, max: 5 });

//       ratings.push({
//         userId: user._id,
//         movieId: movie._id,
//         rating: ratingValue,
//       });
//     }
//     await Rating.insertMany(ratings);

//     console.log("✅ Fake data seeded successfully!");
//     console.log({
//       totalUsers: createdUsers.length,
//       totalMovies: createdMovies.length,
//       totalRatings: ratings.length,
//     });

//     process.exit(0);
//   } catch (error) {
//     console.error("❌ Error seeding fake data:", error);
//     process.exit(1);
//   }
// };

// seedData();
