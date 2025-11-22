import mongoose from "mongoose";

const seatSchema = new mongoose.Schema({
  seatId: String,
  row: String,
  column: Number,
  seatNumber: String,
  posX: Number,
  posY: Number,
  isBlocked: { type: Boolean, default: false }
});

const hallSchema = new mongoose.Schema({
  mallId: { type: mongoose.Schema.Types.ObjectId, ref: "Mall", required: true },
  name: { type: String, required: true }, // Audi 1, Audi 2, etc.

  seats: [seatSchema],  // 500+ seats auto-generated
}, { timestamps: true });

export default mongoose.model("Hall", hallSchema);
