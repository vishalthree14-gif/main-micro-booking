import Booking from "../models/Booking.js";
import Show from "../models/Show.js";

/* ---------------------------------------------------
   LOCK SEATS (Step 1)
   User selects seats → lock for 5 minutes
--------------------------------------------------- */
export const lockSeats = async (req, res) => {
  try {
    const { userId, showId, seats } = req.body;

    if (!userId || !showId || !seats || seats.length === 0) {
      return res.status(400).json({
        success: false,
        message: "userId, showId and seats[] are required."
      });
    }

    const show = await Show.findById(showId);
    if (!show) return res.status(404).json({ success: false, message: "Show not found" });

    // Remove expired locks before new booking
    const now = new Date();
    show.seatsStatus.forEach((seat) => {
      if (seat.isLocked && seat.lockedUntil < now) {
        seat.isLocked = false;
        seat.lockedUntil = null;
        seat.lockedBy = null;
      }
    });

    // Try locking requested seats
    const lockDuration = 5 * 60 * 1000; // 5 minutes
    for (let seatId of seats) {
      const seat = show.seatsStatus.find((s) => s.seatId === seatId);

      if (!seat) {
        return res.status(400).json({ success: false, message: `Seat ${seatId} does not exist.` });
      }

      if (seat.isBooked) {
        return res.status(409).json({ success: false, message: `Seat ${seatId} is already booked.` });
      }

      if (seat.isLocked && seat.lockedBy.toString() !== userId) {
        return res.status(409).json({ success: false, message: `Seat ${seatId} is locked by another user.` });
      }

      // Lock the seat
      seat.isLocked = true;
      seat.lockedBy = userId;
      seat.lockedUntil = new Date(Date.now() + lockDuration);
    }

    await show.save();

    res.status(200).json({
      success: true,
      message: "Seats locked for 5 minutes.",
      lockedSeats: seats
    });
    
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};


/* ---------------------------------------------------
   CONFIRM BOOKING (Step 2)
   Payment successful → convert locked seats → booked
--------------------------------------------------- */
export const confirmBooking = async (req, res) => {
  try {
    const { userId, showId, seats, amount } = req.body;

    const show = await Show.findById(showId);
    if (!show) return res.status(404).json({ success: false, message: "Show not found" });

    // Validate seat locks
    for (let seatId of seats) {
      const seat = show.seatsStatus.find((s) => s.seatId === seatId);

      if (!seat || !seat.isLocked || seat.lockedBy.toString() !== userId) {
        return res.status(400).json({ success: false, message: `Seat ${seatId} is not locked by this user.` });
      }
    }

    // Mark seats as booked
    show.seatsStatus.forEach((seat) => {
      if (seats.includes(seat.seatId)) {
        seat.isBooked = true;
        seat.isLocked = false;
        seat.lockedUntil = null;
        seat.lockedBy = null;
      }
    });

    await show.save();

    // Create booking record
    const booking = await Booking.create({
      userId,
      showId,
      seats,
      amount,
      paymentStatus: "SUCCESS"
    });

    res.status(200).json({
      success: true,
      message: "Booking confirmed!",
      booking
    });

  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};


/* ---------------------------------------------------
   CANCEL / FAILED PAYMENT (release locked seats)
--------------------------------------------------- */
export const releaseSeats = async (req, res) => {
  try {
    const { userId, showId, seats } = req.body;

    const show = await Show.findById(showId);
    if (!show) return res.status(404).json({ success: false, message: "Show not found" });

    show.seatsStatus.forEach((seat) => {
      if (seats.includes(seat.seatId) && seat.lockedBy?.toString() === userId) {
        seat.isLocked = false;
        seat.lockedUntil = null;
        seat.lockedBy = null;
      }
    });

    await show.save();

    res.status(200).json({
      success: true,
      message: "Seats unlocked."
    });

  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};


/* ---------------------------------------------------
   VIEW USER BOOKINGS
--------------------------------------------------- */
export const getUserBookings = async (req, res) => {
  try {
    const { userId } = req.params;

    const bookings = await Booking.find({ userId })
      .populate("showId")
      .populate("showId.movieId", "title posterUrl")
      .populate("showId.hallId", "name");

    res.status(200).json({
      success: true,
      bookings
    });

  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
