// seed.js
import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config();

import Movie from "../models/Movie.js";
import Mall from "../models/Mall.js";
import Hall from "../models/Hall.js";
import Show from "../models/Show.js";
import Booking from "../models/Booking.js";

const MONGO = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/moviedb";

function generateSeats(rows = ["A","B","C","D","E"], cols = 10) {
  const seats = [];
  rows.forEach((r) => {
    for (let c = 1; c <= cols; c++) {
      const seatId = `${r}${c}`;
      seats.push({
        seatId,
        row: r,
        column: c,
        seatNumber: seatId,
        posX: c,
        posY: rows.indexOf(r) + 1,
        isBlocked: false
      });
    }
  });
  return seats;
}

function showSeatsFromHall(hallSeats) {
  return hallSeats.map(s => ({
    seatId: s.seatId,
    isBooked: false,
    isLocked: false,
    lockedUntil: null
  }));
}

async function main() {
  await mongoose.connect(MONGO, { useNewUrlParser: true, useUnifiedTopology: true });
  console.log("Connected to DB", MONGO);

  // CLEAR (be careful in prod)
  await Movie.deleteMany({});
  await Mall.deleteMany({});
  await Hall.deleteMany({});
  await Show.deleteMany({});
  await Booking.deleteMany({});

  // Movies
  const movies = await Movie.insertMany([
    {
      title: "Skyline Chase",
      description: "An edge-of-seat sci-fi adventure.",
      genre: ["Action", "Sci-Fi"],
      language: "English",
      duration: 125,
      releaseDate: new Date("2025-11-01"),
      posterUrl: "https://example.com/posters/skyline.jpg",
      rating: 4.2,
      status: "Now Showing"
    },
    {
      title: "Small Town Melody",
      description: "A warm family drama about music and hope.",
      genre: ["Drama"],
      language: "Hindi",
      duration: 110,
      releaseDate: new Date("2025-12-05"),
      posterUrl: "https://example.com/posters/melody.jpg",
      rating: 4.6,
      status: "Upcoming"
    }
  ]);
  console.log("Movies seeded:", movies.map(m => m.title));

  // Malls
  const malls = await Mall.insertMany([
    {
      name: "Galaxy Mall",
      location: "MG Road",
      city: "Pune",
      description: "Premium multiplex with food court",
      imageUrl: "https://example.com/malls/galaxy.jpg",
      rating: 4.4,
      ratingCount: 120
    },
    {
      name: "Central Plaza",
      location: "Sector 14",
      city: "Gurgaon",
      description: "Family friendly multiplex",
      imageUrl: "https://example.com/malls/central.jpg",
      rating: 4.0,
      ratingCount: 90
    }
  ]);
  console.log("Malls seeded:", malls.map(m => m.name));

  // Halls (two halls per mall)
  const hallDocs = [];
  for (const mall of malls) {
    const h1 = await Hall.create({
      mallId: mall._id,
      name: "Audi 1",
      seats: generateSeats(["A","B","C","D","E","F"], 12)
    });
    const h2 = await Hall.create({
      mallId: mall._id,
      name: "Audi 2",
      seats: generateSeats(["A","B","C","D"], 10)
    });
    hallDocs.push(h1, h2);
  }
  console.log("Halls seeded:", hallDocs.map(h => `${h.name}@${h.mallId}`));

  // Create shows - for the first movie only as example
  const movie1 = movies[0];
  const today = new Date();
  const formatDate = (d) => d.toISOString().slice(0,10); // YYYY-MM-DD

  const showDocs = [];

  // For each hall, create 2 shows today and tomorrow
  for (const hall of hallDocs) {
    const seatsStatus = showSeatsFromHall(hall.seats);
    const s1 = await Show.create({
      movieId: movie1._id,
      hallId: hall._id,
      date: formatDate(today),
      time: "13:30",
      seatsStatus
    });
    const s2 = await Show.create({
      movieId: movie1._id,
      hallId: hall._id,
      date: formatDate(new Date(today.getTime() + 24*60*60*1000)),
      time: "18:00",
      seatsStatus: showSeatsFromHall(hall.seats)
    });
    showDocs.push(s1,s2);
  }
  console.log("Shows seeded:", showDocs.length);

  // Sample booking (no payment)
  const booking = await Booking.create({
    userId: null, // create a test user separately if needed
    showId: showDocs[0]._id,
    seats: ["A1","A2"],
    amount: 300,
    paymentStatus: "PENDING"
  });
  console.log("Sample booking created:", booking._id.toString());

  mongoose.disconnect();
  console.log("Seeding complete.");
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
