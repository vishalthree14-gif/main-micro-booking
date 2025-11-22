import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema({
  userId: String,
  showId: { type: mongoose.Schema.Types.ObjectId, ref: "Show" },
  seats: [String], // ["A1", "A2", "A3"]
  amount: Number,
  paymentStatus: {
    type: String,
    default: "PENDING",
    enum: ["PENDING", "SUCCESS", "FAILED"]
  }
}, { timestamps: true });

export default mongoose.model("Booking", bookingSchema);
