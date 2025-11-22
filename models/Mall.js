import mongoose from "mongoose";

const mallSchema = new mongoose.Schema({
  name: { type: String, required: true },
  location: String,
  city: String,
  description: String,
  imageUrl: String,

  rating: { type: Number, default: 0 },
  totalRatings: { type: Number, default: 0 },
  ratingCount: { type: Number, default: 0 },
  isFeatured: { type: Boolean, default: false },

}, { timestamps: true });

const Mall = mongoose.model("Mall", mallSchema);
export default Mall;

