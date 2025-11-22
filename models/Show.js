import mongoose from "mongoose";
const showSeatSchema = new mongoose.Schema({
  seatId: String,
  isBooked: { type: Boolean, default: false },
  isLocked: { type: Boolean, default: false },
  lockedUntil: { type: Date, default: null },
  // lockedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  lockedBy: { type: String, default: null }


});


const showSchema = new mongoose.Schema({
  movieId: { type: mongoose.Schema.Types.ObjectId, ref: "Movie" },
  hallId: { type: mongoose.Schema.Types.ObjectId, ref: "Hall" },

  date: { type: String, required: true },           // "2025-11-13"
  time: { type: String, required: true },           // "18:00"

  seatsStatus: [showSeatSchema],  // dynamic availability
}, { timestamps: true });

export default mongoose.model("Show", showSchema);
