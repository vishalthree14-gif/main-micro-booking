import Show from "../models/Show.js";
import Hall from "../models/Hall.js";
import Movie from "../models/Movie.js";

export const createShow = async(req, res) => {
try{
    const { movieId, hallId, date, time } = req.body;

    
    if (!movieId || !hallId || !date || !time) {
      return res.status(400).json({
        success: false,
        message: "movieId, hallId, date, and time are required."
      });
    }

    const hall = await Hall.findById(hallId);

    if (!hall) {
      return res.status(404).json({
        success: false,
        message: "Hall not found"
      });
    }  

        // Generate seatStatus from hall seat layout
    const seatsStatus = hall.seats.map((s) => ({
      seatId: s.seatId,
      isBooked: false,
      isLocked: false,
      lockedUntil: null,
      lockedBy: null
    }));

    // Create show
    const show = await Show.create({
      movieId,
      hallId,
      date,
      time,
      seatsStatus
    });

    res.status(201).json({
      success: true,
      message: "Show created successfully",
      show
    });

  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};


//    GET ALL SHOWS OF A HALL
// --------------------------------------------------- */


export const getShowsByHall = async (req, res) => {
  try {
    const { hallId } = req.params;

    const shows = await Show.find({ hallId }).populate("movieId", "title posterUrl");

    res.status(200).json({
      success: true,
      total: shows.length,
      shows
    });

  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};




//    GET SHOWS OF A MOVIE
// --------------------------------------------------- */



export const getShowsByMovie = async (req, res) => {
  try {
    const { movieId } = req.params;

    const shows = await Show.find({ movieId }).populate("hallId", "name");

    res.status(200).json({
      success: true,
      total: shows.length,
      shows
    });

  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};



//    GET A SINGLE SHOW (with populated details)
// --------------------------------------------------- */


export const getShowById = async (req, res) => {
  try {
    const { showId } = req.params;

    const show = await Show.findById(showId)
      .populate("movieId", "title posterUrl duration")
      .populate("hallId", "name");

    if (!show) {
      return res.status(404).json({ success: false, message: "Show not found" });
    }

    res.status(200).json({ success: true, show });

  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};



//    DELETE SHOW
// --------------------------------------------------- */


export const deleteShow = async (req, res) => {
  try {
    const { showId } = req.params;

    const deleted = await Show.findByIdAndDelete(showId);

    if (!deleted) {
      return res.status(404).json({ success: false, message: "Show not found" });
    }

    res.status(200).json({ success: true, message: "Show deleted successfully" });

  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

