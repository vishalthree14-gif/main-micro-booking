import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import connectDB from "./config/db.js";
import movieRoutes from "./routes/movieRoutes.js";
import ratingRoutes from "./routes/ratingRoutes.js";
import mallRoutes from "./routes/mallRoutes.js";
import showRoutes from "./routes/showRoutes.js";
import bookingRoutes from "./routes/bookingRoutes.js";
import adminMallController from "./routes/adminMallRoutes.js";
import adminHallRoutes from "./routes/adminHallRoutes.js";
import adminShowRoutes from "./routes/adminShowRoutes.js";
import adminBookingRoutes from "./routes/adminBookingRoutes.js";
import adminMovieRoutes from "./routes/adminMovieRoutes.js";


dotenv.config();
const app = express();

app.use(cors());
app.use(express.json());

// connect to the db
connectDB();

app.use("/api/movies", movieRoutes);


app.use("/api/ratings", ratingRoutes);


app.use("/api/malls", mallRoutes);


app.use("/api/shows", showRoutes);


app.use("/api/bookings", bookingRoutes);




// admin api's

app.use("/api/admin", adminMallController);

app.use("/api/admin", adminHallRoutes);

app.use("/api/admin/shows", adminShowRoutes);

app.use("/api/admin/bookings", adminBookingRoutes);


app.use("/api/admin/movies", adminMovieRoutes);


const PORT = process.env.PORT || 5000;
app.listen(PORT, ()=> console.log(`Server running on port ${PORT}`));
