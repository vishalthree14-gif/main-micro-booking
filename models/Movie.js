import mongoose, { mongo } from "mongoose";

const movieSchema = new mongoose.Schema({
    title:{type:String, required: true},
    description: String,
    genre:[String],
    language: String,
    duration: Number,
    releaseDate: Date,
    posterUrl: String,
    rating: Number,
    isFeatured: {type: Boolean, default: false},
    status: {type: String, enum:["Now Showing", "Upcoming"], required: true},
    
},{timestamps:true});

const Movie = mongoose.model("Movie", movieSchema);

export default Movie;
