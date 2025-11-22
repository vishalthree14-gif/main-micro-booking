import Movie from "../models/Movie.js";

export const getFeaturedMovies = async (req, res) => {
    try{
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page-1) * limit;

        const [movies, total] = await Promise.all([
            Movie.find({isFeatured: true}).skip(skip).limit(limit),
            Movie.countDocuments({isFeatured: true}),
        ]);

        res.status(200).json({
            success: true,
            category: "Featured",
            total,
            totalPages: Math.ceil(total/limit),
            currentPage: page,
            movies,
        });

    }catch(err){
        res.status(500).json({success: false, message: err.message});
    }
};


export const getNowShowingMovies = async(req, res) =>{
    try{

        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        const [movies, total] = await Promise.all([
            Movie.find({status: "Now Showing"}).skip(skip).limit(limit),
            Movie.countDocuments({status: "Now Showing"}),
        ]);

        res.status(200).json({
            success: true,
            category: "Now Showing",
            total,
            totalPages: Math.ceil(total/limit),
            currentPage: page,
            movies,
        });

    }catch(err){
        res.status(500).json({success: false, message: err.message});
    }
};


export const getUpcomingMovies = async (req, res) => {
    try{

        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page-1)*limit;

        const [movies, total] = await Promise.all([
            Movie.find({status: "Upcoming"}).skip(skip).limit(limit),
            Movie.countDocuments({status: "Upcoming"}),
        ]);

        res.status(200).json({
            success: true,
            category: "Upcoming",
            total,
            totalPages: Math.ceil(total/limit),
            currentPage: page,
            movies,
        });

    }catch(err){
        res.status(500).json({success: false, message: err.message});
    }
};


export const getMovieById = async (req, res) => {
    try{
        const {id} = req.params;

        const movie = await Movie.findById(id);

        if(!movie){
            return res.status(404).json({success: false, message: "Movie not found"});
        }

        res.status(200).json({
            success: true,
            movie,
        });

    }catch(err){
        res.status(500).json({success:false, message: err.message});
    }
};


export const getAllMovies = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;
    const skip = (page - 1) * limit;

    const [movies, total] = await Promise.all([
      Movie.find().skip(skip).limit(limit),
      Movie.countDocuments(),
    ]);

    res.status(200).json({
      success: true,
      category: "All Movies",
      total,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      movies,
    });

  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};



