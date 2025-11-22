import express from "express";
import {
  lockSeats,
  confirmBooking,
  releaseSeats,
  getUserBookings
} from "../controller/adminbookingController.js";

const router = express.Router();

// Step 1: Lock seats
router.post("/lock", lockSeats);

// Step 2: Confirm booking
router.post("/confirm", confirmBooking);

// Step 3: Release seats (failed payment)
router.post("/release", releaseSeats);

// Get user bookings
router.get("/user/:userId", getUserBookings);

export default router;
