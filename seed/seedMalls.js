import dotenv from "dotenv";
import { faker } from "@faker-js/faker";
import connectDB from "../config/db.js";
import Mall from "../models/Mall.js";

dotenv.config();

const seedMalls = async () => {
  try {
    await connectDB();
    await Mall.deleteMany();

    const malls = [];
    for (let i = 0; i < 8; i++) {
      const row = 20;
      const column = 30;
      const totalSeats = row * column;

      malls.push({
        name: faker.company.name() + " Mall",
        city: faker.location.city(),
        location: faker.location.streetAddress(),
        description: faker.lorem.sentences(2),
        imageUrl: faker.image.urlPicsumPhotos({ width: 600, height: 400 }),
        rating: faker.number.float({ min: 3.5, max: 5, precision: 0.1 }),
        totalRatings: faker.number.int({ min: 100, max: 1000 }),
        ratingCount: faker.number.int({ min: 50, max: 500 }),
        isFeatured: faker.datatype.boolean(),
        row,
        column,
        totalSeats, // 👈 add this for convenience
      });
    }

    await Mall.insertMany(malls);
    console.log("✅ Malls seeded successfully with 20x30 seat layout!");
    process.exit(0);
  } catch (err) {
    console.error("❌ Error seeding malls:", err);
    process.exit(1);
  }
};

seedMalls();
