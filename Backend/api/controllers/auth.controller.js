const jwt=require("jsonwebtoken");
const pool=require("../config/db.js");
const errorData=require("../static-data/errorMessage.json");

//POST /api/auth/login
const login= async (req,res) =>{
    try{
        const {username, password}=req.body;

        //console.log("LOGIN REQUEST BODY:", req.body);

        if(!username || !password){
            return res.status(500).json({
                success: false,
                message: "Username and Password are required"
            })
        }
        const[rows]=await pool.query(
            "select * from users where username = ?",
            [username]
        );

        if(rows.length==0){
            return res.status(401).json({
                success: false,
                message:"Invalid username or password"
            });
        }
        const user=rows[0];

        if(user.status !== 1){
            return res.status(403).json({
                success: false,
                message: "User in Inactive"
            })
        };

        if(password !== user.password){
            return res.status(401).json({
                success: false,
                message: "Invalid Username or Password"
            });
        }
        
        const accessToken=jwt.sign(
            {user_id: user.user_id, username: user.username},
            process.env.JWT_SECRET,
            {expiresIn: "8h"}
        );

        return res.status(200).json({
            success: true,
            message: "Login SuccessFul",
            accessToken,
            user: {
                user_id: user.user_id,
                username: user.username,
                status: user.status
            }
        });
    }catch(error){
        console.error("Login error:", error);
        return res.status(500).json(error.message);
    }
}

//POST /api/auth/logout
const logout = (req, res) => {
    try{
        return res.status(200).json({
            success: true,
            message: "User Logged out successfully"
        });
    }catch(error){
        return res.status(500).json(errorData);
    }
};

module.exports = {login, logout}