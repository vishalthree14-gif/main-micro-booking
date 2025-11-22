import Mall from "../models/Mall.js";
import RateMall from "../models/RateMall.js";
import Show from "../models/Show.js";
import Hall from "../models/Hall.js";



export  const getMalls = async (req, res) =>{
    try{
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        const [malls, total] = await Promise.all([
            Mall.find().skip(skip).limit(limit),
            Mall.countDocuments(),
        ]);

        res.status(200).json({
            success: true,
            category: "Malls",
            total,
            totalPages: Math.ceil(total / limit),
            currentPage: page,
            malls,
        });

    }catch(err){
        res.status(500).json({success: false, message: err.message});
    }
}

export const getMallById = async (req, res) =>{
    try{

        const {id} = req.params;
        const mall = await Mall.findById(id);
        if(!mall){
            return res.status(404).json({success: false, message: "Mall not found"});
        }
        res.status(200).json({success: true, mall});

    }catch(err){
        res.status(500).json({success:false, message: err.message});
    }
};

export const getTopRatedMalls = async (req, res) => {
    try{
        const limit = parseInt(req.query.limit) || 5;
        const malls = await Mall.find().sort({rating: -1}).limit(limit).select("name imageUrl rating city");

        res.status(200).json({success: true, malls});

    }catch(err){
        res.status(500).json({success: false, message: err.message});
    }
};

export const getMallReviews = async (req, res) => {
  try{

    const { mallId } = req.params;

    const reviews = await RateMall.find({ mallId })
    .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      reviews
    });

  }catch(err){
    res.status(500).json({success: false, message: err.message });
  }
};

export const rateMall = async(req, res) =>{

    try{
        const {mallId} = req.params;
        const { userEmail, userName, rating, comment } = req.body;

        if(!userEmail || !rating ){
            return res.status(400).json({
                success: false,
                message: "userEmail, ratings are required"
            });
        }

        const mall = await Mall.findById(mallId);
        if(!mall){
            return res.status(404).json({
                success: false,
                message: "mall not found"
            });
        }

        const savedRating = await RateMall.findOneAndUpdate(
            {userEmail, mallId},
            {userEmail, userName, rating, comment},
            {new: true, upsert: true}
        );

        const stats = await RateMall.aggregate([
            
            { $match: { mallId: mall._id } },
            {
                $group: {
                _id: "$mallId",
                avgRating: { $avg: "$rating" },
                total: { $sum: 1 }
                }
            }
            ]);


        if (stats.length > 0) {
        mall.rating = stats[0].avgRating;
        mall.ratingCount = stats[0].total;
        await mall.save();
        }

        return res.status(200).json({
        success: true,
        message: "Rating added successfully",
        data: savedRating
        });

    }catch(err){

        return res.status(500).json({success: false, message: err.message });
    }
};



export const getMallsByMovie = async (req, res) => {
  try {
    const { movieId } = req.params;

    // Step 1: Find all shows for the movie
    const shows = await Show.find({ movieId }).lean();

    if (shows.length === 0) {
      return res.json({ success: true, malls: [] });
    }

    // Step 2: Extract all hallIds from shows
    const hallIds = [...new Set(shows.map(show => show.hallId.toString()))];

    // Step 3: Get halls
    const halls = await Hall.find({ _id: { $in: hallIds } }).lean();

    // Step 4: Extract mallIds from halls
    const mallIds = [...new Set(halls.map(h => h.mallId.toString()))];

    // Step 5: Get malls
    const malls = await Mall.find({ _id: { $in: mallIds } }).lean();

    return res.json({ success: true, malls });

  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

