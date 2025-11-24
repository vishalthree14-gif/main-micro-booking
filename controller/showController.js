// controllers/showController.js
import Show from "../models/Show.js";
import Hall from "../models/Hall.js";

/**
 * GET /api/shows?movieId=...&mallId=...&date=YYYY-MM-DD
 * Returns shows for a movie on a date filtered by mall (via hall.mallId)
 */
export const listShows = async (req, res) => {
  try {
    const { movieId, mallId, date } = req.query;
    if (!movieId || !mallId || !date) {
      return res.status(400).json({
        success: false,
        message: "movieId, mallId and date are required",
      });
    }

    // Find shows for the movie+date and populate hall
    const shows = await Show.find({ movieId, date }).populate("hallId");

    // filter shows whose hall belongs to the requested mall
    const filtered = shows.filter(
      (s) => s.hallId && String(s.hallId.mallId) === String(mallId)
    );

    // Map to lighter response
    const payload = filtered.map((s) => ({
      _id: s._id,
      time: s.time,
      hall: {
        _id: s.hallId._id,
        name: s.hallId.name,
      },
      seatsCount: s.seatsStatus.length,
    }));

    res.status(200).json({ success: true, shows: payload });
  } catch (err) {
    console.error("listShows:", err);
    res.status(500).json({ success: false, message: err.message });
  }
};

/**
 * GET /api/shows/by-mall-movie/:mallId/:movieId
 * Returns shows grouped by hall for a specific mall and movie
 */
export const getShowsByMallMovie = async (req, res) => {
  try {
    const { mallId, movieId } = req.params;

    if (!mallId || !movieId) {
      return res.status(400).json({
        success: false,
        message: "mallId and movieId are required",
      });
    }

    // Get today's date as default
    const today = new Date().toISOString().split('T')[0];

    // Find shows for the movie and populate hall
    const shows = await Show.find({ movieId }).populate("hallId");

    // Filter shows whose hall belongs to the requested mall
    const filtered = shows.filter(
      (s) => s.hallId && String(s.hallId.mallId) === String(mallId)
    );

    // Group shows by hall
    const hallMap = {};
    filtered.forEach((show) => {
      const hallId = String(show.hallId._id);
      if (!hallMap[hallId]) {
        hallMap[hallId] = {
          hallId: hallId,
          hallName: show.hallId.name,
          shows: [],
        };
      }
      hallMap[hallId].shows.push({
        _id: show._id,
        time: show.time,
        date: show.date,
      });
    });

    // Convert to array and sort shows by time
    const halls = Object.values(hallMap).map((hall) => ({
      ...hall,
      shows: hall.shows.sort((a, b) => a.time.localeCompare(b.time)),
    }));

    res.status(200).json({ success: true, halls });
  } catch (err) {
    console.error("getShowsByMallMovie:", err);
    res.status(500).json({ success: false, message: err.message });
  }
};

/**
 * GET /api/shows/:id/seats
 * Return show seatsStatus and hall seat metadata (to build seat grid)
 */
export const getShowSeats = async (req, res) => {
  try {
    const { id } = req.params;
    const show = await Show.findById(id).populate("hallId");

    if (!show) {
      return res.status(404).json({ success: false, message: "Show not found" });
    }

    // hall seats contain positional metadata; seatsStatus contains runtime state
    res.status(200).json({
      success: true,
      show: {
        _id: show._id,
        movieId: show.movieId,
        hallId: show.hallId?._id ?? null,
        date: show.date,
        time: show.time,
      },
      seatsStatus: show.seatsStatus,
      hallSeats: show.hallId ? show.hallId.seats : [],
    });
  } catch (err) {
    console.error("getShowSeats:", err);
    res.status(500).json({ success: false, message: err.message });
  }
};
