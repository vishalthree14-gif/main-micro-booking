import mongoose from "mongoose";

const mallRatingSchema = new mongoose.Schema({
  userEmail: { type: String, required: true },
  userName: { type: String, default: "" },
  mallId: { type: mongoose.Schema.Types.ObjectId, ref: "Mall", required: true },
  rating: { type: Number, min: 1, max: 5, required: true },
  comment: { type: String }
}, { timestamps: true });

// A user can rate a mall only once
mallRatingSchema.index({ userEmail: 1, mallId: 1 }, { unique: true });

export default mongoose.model("RateMall", mallRatingSchema);
