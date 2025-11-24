// routes/bookingRoutes.js
import express from "express";
import {
  lockSeats,
  unlockSeats,
  createBooking,
  getUserBookings,
} from "../controller/bookingController.js";

const router = express.Router();

router.post("/lock", lockSeats);
router.post("/unlock", unlockSeats);
router.post("/", createBooking);
router.get("/user/:userId", getUserBookings);

export default router;
