import mongoose, { mongo } from "mongoose";

const ratingSchema = new mongoose.Schema({
    userId: {type: mongoose.Schema.Types.ObjectId, ref: "User", required: true},
    movieId: {type: mongoose.Schema.Types.ObjectId, ref: "Movie", required: true},
    rating: {type: Number, required: true, min: 1, max: 5},
    comment: {type: String}
}, {timestamps: true });


ratingSchema.index({userId: 1, movieId: 1}, {unique: true});
// ensures one rating per user per movie

const Rating = mongoose.model("Rating", ratingSchema);
export default Rating;
