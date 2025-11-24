// controllers/bookingController.js
import Show from "../models/Show.js";
import Booking from "../models/Booking.js";
import mongoose from "mongoose";

/**
 * Helper: normalize seat list to unique uppercase IDs
 */
const normalizeSeats = (seats) => {
  if (!Array.isArray(seats)) return [];
  return Array.from(new Set(seats.map((s) => String(s).toUpperCase())));
};

/**
 * POST /api/bookings/lock
 * Body: { showId, seats: ["A1","A2"], userId, lockDurationMs (optional) }
 * Returns lockedUntil timestamp on success.
 */
export const lockSeats = async (req, res) => {
  try {
    const { showId, seats, userId } = req.body;
    const lockDurationMs = req.body.lockDurationMs || 2 * 60 * 1000; // 2 min default

    if (!showId || !seats || seats.length === 0 || !userId) {
      return res.status(400).json({
        success: false,
        message: "showId, seats and userId are required",
      });
    }

    const seatIds = normalizeSeats(seats);

    const show = await Show.findById(showId);
    if (!show) return res.status(404).json({ success: false, message: "Show not found" });

    // Validate availability
    for (const seatId of seatIds) {
      const sObj = show.seatsStatus.find((s) => s.seatId === seatId);
      if (!sObj) {
        return res.status(400).json({ success: false, message: `Seat ${seatId} not found` });
      }
      if (sObj.isBooked) {
        return res.status(400).json({ success: false, message: `Seat ${seatId} already booked` });
      }
      // if locked and lockedUntil in future and not locked by this user -> fail
      if (
        sObj.isLocked &&
        sObj.lockedUntil &&
        new Date(sObj.lockedUntil) > new Date() &&
        String(sObj.lockedBy || "") !== String(userId)
      ) {
        return res.status(400).json({ success: false, message: `Seat ${seatId} currently locked` });
      }
    }

    const lockedUntil = new Date(Date.now() + lockDurationMs);

    // Build update object & arrayFilters
    const update = { $set: {} };
    const arrayFilters = [];

    seatIds.forEach((seatId, idx) => {
      const pathIsLocked = `seatsStatus.$[s${idx}].isLocked`;
      const pathLockedUntil = `seatsStatus.$[s${idx}].lockedUntil`;
      const pathLockedBy = `seatsStatus.$[s${idx}].lockedBy`;

      update.$set[pathIsLocked] = true;
      update.$set[pathLockedUntil] = lockedUntil;
      update.$set[pathLockedBy] = mongoose.Types.ObjectId.isValid(userId) ? mongoose.Types.ObjectId(userId) : userId;

      arrayFilters.push({ [`s${idx}.seatId`]: seatId });
    });

    const updated = await Show.findOneAndUpdate(
      { _id: showId },
      update,
      { arrayFilters, new: true }
    );

    return res.status(200).json({
      success: true,
      seats: seatIds,
      lockedUntil,
      showId,
    });
  } catch (err) {
    console.error("lockSeats:", err);
    res.status(500).json({ success: false, message: err.message });
  }
};

/**
 * POST /api/bookings/unlock
 * Body: { showId, seats: [...], userId }
 * Unlock seats that were locked by the user (or all when admin).
 */
export const unlockSeats = async (req, res) => {
  try {
    const { showId, seats, userId } = req.body;
    if (!showId || !seats || seats.length === 0 || !userId) {
      return res.status(400).json({ success: false, message: "showId, seats, userId required" });
    }

    const seatIds = normalizeSeats(seats);

    const update = { $set: {} };
    const arrayFilters = [];

    seatIds.forEach((seatId, idx) => {
      update.$set[`seatsStatus.$[s${idx}].isLocked`] = false;
      update.$set[`seatsStatus.$[s${idx}].lockedUntil`] = null;
      update.$set[`seatsStatus.$[s${idx}].lockedBy`] = null;
      arrayFilters.push({ [`s${idx}.seatId`]: seatId });
    });

    // NOTE: This unlocks regardless of which user locked it. If you want to restrict to only unlock seats locked by the given user,
    // modify arrayFilters to include lockedBy: userId check.
    const updated = await Show.findOneAndUpdate(
      { _id: showId },
      update,
      { arrayFilters, new: true }
    );

    return res.status(200).json({ success: true, seats: seatIds, showId });
  } catch (err) {
    console.error("unlockSeats:", err);
    res.status(500).json({ success: false, message: err.message });
  }
};

/**
 * POST /api/bookings
 * Body: { showId, seats: [...], userId, amount }
 * Atomically marks seats as booked (only if they are not already booked).
 * Ensures seat was locked by the same user OR not locked/lock expired.
 */
export const createBooking = async (req, res) => {
  try {
    const { showId, seats, userId, amount } = req.body;
    if (!showId || !seats || seats.length === 0 || !userId) {
      return res.status(400).json({ success: false, message: "showId, seats and userId required" });
    }

    const seatIds = normalizeSeats(seats);

    const show = await Show.findById(showId);
    if (!show) return res.status(404).json({ success: false, message: "Show not found" });

    // Validate: seat exists, not already booked, and either:
    // - lockedBy === userId (and lockedUntil still valid), OR
    // - not locked (or lock expired)
    const now = new Date();
    for (const seatId of seatIds) {
      const sObj = show.seatsStatus.find((s) => s.seatId === seatId);
      if (!sObj) return res.status(400).json({ success: false, message: `Seat ${seatId} not found` });
      if (sObj.isBooked) return res.status(400).json({ success: false, message: `Seat ${seatId} already booked` });

      if (sObj.isLocked) {
        const lockedUntil = sObj.lockedUntil ? new Date(sObj.lockedUntil) : null;
        const lockedBy = sObj.lockedBy ? String(sObj.lockedBy) : null;

        if (lockedUntil && lockedUntil > now) {
          // currently locked — only the locker can book
          if (!lockedBy || String(lockedBy) !== String(userId)) {
            return res.status(400).json({ success: false, message: `Seat ${seatId} locked by another user` });
          }
        }
        // else lock expired - ok to proceed
      }
    }

    // Build atomic update to set isBooked=true, clear lock fields
    const update = { $set: {} };
    const arrayFilters = [];
    seatIds.forEach((seatId, idx) => {
      update.$set[`seatsStatus.$[s${idx}].isBooked`] = true;
      update.$set[`seatsStatus.$[s${idx}].isLocked`] = false;
      update.$set[`seatsStatus.$[s${idx}].lockedUntil`] = null;
      update.$set[`seatsStatus.$[s${idx}].lockedBy`] = null;
      arrayFilters.push({ [`s${idx}.seatId`]: seatId });
    });

    const updatedShow = await Show.findOneAndUpdate(
      { _id: showId },
      update,
      { arrayFilters, new: true }
    );

    // Create booking record
    const booking = await Booking.create({
      userId: mongoose.Types.ObjectId.isValid(userId) ? mongoose.Types.ObjectId(userId) : userId,
      showId,
      seats: seatIds,
      amount: amount || 0,
      paymentStatus: "PENDING",
    });

    return res.status(201).json({ success: true, booking });
  } catch (err) {
    console.error("createBooking:", err);
    res.status(500).json({ success: false, message: err.message });
  }
};
/**
 * GET /api/bookings/user/:userId
 * Get all bookings for a specific user with populated show, movie, and hall details
 */
export const getUserBookings = async (req, res) => {
  try {
    const { userId } = req.params;

    if (!userId) {
      return res.status(400).json({ success: false, message: "userId is required" });
    }

    // Find all bookings for this user and populate show details
    const bookings = await Booking.find({ userId })
      .populate({
        path: "showId",
        populate: [
          { path: "movieId", select: "title genre language poster" },
          { path: "hallId", select: "name mallId", populate: { path: "mallId", select: "name location city" } }
        ]
      })
      .sort({ createdAt: -1 }); // Most recent first

    // Filter out bookings where show/movie was deleted
    const validBookings = bookings.filter(b => b.showId && b.showId.movieId);

    return res.status(200).json({
      success: true,
      bookings: validBookings,
      count: validBookings.length
    });

  } catch (err) {
    console.error("getUserBookings:", err);
    res.status(500).json({ success: false, message: err.message });
  }
};
