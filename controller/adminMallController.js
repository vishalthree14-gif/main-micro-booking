import Mall from "../models/Mall.js";

export const createMall = async(req, res) => {

    const {name, location, city, description, imageUrl} = req.body;

    if(!name || !location || !city || !description || !imageUrl){

       return res.status(400).json({message: "name, location, city, description, imageUrl. fill all the fields.."});
    }

    const query = {
        "name": name,
        "location": location,
        "city": city,
        "description": description,
        "imageUrl": imageUrl,
    }
    try{

        const mall = await Mall.create(query);
        res.status(201).json({success: true, mall});

    }catch(err){
        res.status(500).json({success: false, message: err.message});
    }
}

export const getMalls = async(req, res) => {
    try{

        const malls = await Mall.find();
        res.status(200).json({success: true, malls });

    }catch(err){
        res.status(500).json({success: false, message:err.message});
    }
};


export const getMallById = async(req, res) => {
    try{

        const mall = await Mall.findById(req.params.id);
        if(!mall) return res.status(404).json({success: false, message: "Mall not found"});

        res.status(200).json({success: true, mall});

    }catch(err){
        res.status(500).json({ success:false, message: err.message });
    }
};

export const deleteMall = async (req, res) => {
    try{

        const mall = await Mall.findByIdAndDelete(req.params.id);
        if(!mall) return res.status(404).json({ success: false, message: "mall not found"});

        res.status(200).json({success: true, message: "Mall deleted successfully."});

    }catch(err){
        res.status(500).json({success: false, message: err.message });
    }
};
