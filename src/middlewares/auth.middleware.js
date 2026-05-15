import User from "../models/user.model.js";
import jwt from "jsonwebtoken";

const authMiddleware = async(req, res, next) => {
    const token = req.cookies.token || req.header("Authorization")?.replace("Bearer ", "");
    if(!token){
        return res.status(401).json({message:"Unauthorized: No token provided"});
    }

    try{
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.userId);
        if(!user){
            return res.status(401).json({message:"Unauthorized: User not found"});
        }
        req.user = user;
        next();
    }catch(err){
        return res.status(401).json({message:"Unauthorized: Invalid token"});
    }
}

const authSystemUserMiddleware = async(req, res, next) => {
    const token = req.cookies.token || req.header("Authorization")?.replace("Bearer ", "");
    if(!token){
        return res.status(401).json({message:"Unauthorized: No token provided"});
    }

    try{
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.userId).select("+systemUser");
        if(!user || !user.systemUser){
            return res.status(401).json({message:"Unauthorized: System user required"});
        }
        req.user = user;
        next();
    }catch(err){
        return res.status(401).json({message:"Unauthorized: Invalid token"});
    }
}

export { authMiddleware, authSystemUserMiddleware };