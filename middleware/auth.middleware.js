const jwt=require("jsonwebtoken")

const verifyToken=(req,res,next) => {
    const authHeader= req.headers["authorization"];

    //to check if header exists and starts with "Bearer"
    if(!authHeader || !authHeader.startsWith("Bearer ")){
        return res.status(401).json({
            success: false,
            message: "No Token provided"
        });
    }

    //extract just the raw token string
    const token=authHeader.split(" ")[1];
    try{
        const decoded=jwt.verify(token, process.env.JWT_SECRET);

        req.user=decoded; //attach decoded user info (user_id, username) to the request object

        next(); //token is valid , so forward to request to controller
    }catch(error){
        if (error.name === "TokenExpiredError") {       //response if token is expired
            return res.status(401).json({
            success: false,
            message: "Access token expired"
            });
        }
        
        return res.status(403).json({
            success: false,
            message: "Invalid access token"
        })
    };
}

module.exports={verifyToken};