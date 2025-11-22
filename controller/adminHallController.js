import Hall from "../models/Hall.js";


//   AUTO GENERATE SEATS (Optional)
// --------------------------------------------------- */


const generateSeats = () => {
  const seats = [];
  const rows = 10;         // A – J
  const columns = 20;      // 1 – 20

  for (let r = 0; r < rows; r++) {
    const rowLetter = String.fromCharCode(65 + r); // ASCII A/B/C...

    for (let c = 1; c <= columns; c++) {
      seats.push({
        seatId: `${rowLetter}${c}`,
        row: rowLetter,
        column: c,
        seatNumber: `${rowLetter}${c}`,
        posX: c * 10,
        posY: r * 10,
        isBlocked: false
      });
    }
  }

  return seats;
};


export const createHall = async (req, res) => {
    try{
        const {mallId} = req.params;
        const {name, autoGenerateSeats, seats} = req.body;

        if(!name){
            return res.status(400).json({
                success: false,
                message: "hall name is requried"
            });
        }

        const hall = await Hall.create({
            mallId,
            name,
            seats: autoGenerateSeats ? generateSeats() : seats || []
        });

        res.status(201).json({success: true, hall});

    }catch(err){
        res.status(500).json({ success: false, message: err.message});
    }
}

export const getHallsByMall = async(req, res) => {
  try {
    const { mallId } = req.params;

    const halls = await Hall.find({ mallId });

    res.status(200).json({
      success: true,
      total: halls.length,
      halls
    });

  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};


export const getHallById = async(req, res) => {
    try{

        const hall = await Hall.findById(req.params.hallId);

        if (!hall) {
        return res.status(404).json({
            success: false,
            message: "Hall not found"
        });
        }

        res.status(200).json({ success: true, hall });
        
    }catch(err){
        res.status(500).json({success: false, message: err.message});
    }
};


export const deleteHall = async (req, res) => {
  try {
    const { hallId } = req.params;

    const hall = await Hall.findByIdAndDelete(hallId);

    if (!hall) {
      return res.status(404).json({
        success: false,
        message: "Hall not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Hall deleted successfully"
    });

  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

