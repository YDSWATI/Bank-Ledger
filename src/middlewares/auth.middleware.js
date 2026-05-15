import User from "../models/user.model.js";
import jwt from "jsonwebtoken";
import Blacklist from "../models/blacklist.model.js";

const authMiddleware = async(req, res, next) => {
    const token = req.cookies.token || req.header("Authorization")?.replace("Bearer ", "");
    if(!token){
        return res.status(401).json({message:"Unauthorized: No token provided"});
    }

    const isblacklisted = await Blacklist.findOne({token});
    if(isblacklisted){
        return res.status(401).json({message:"Unauthorized: Token is blacklisted"});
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

    const isblacklisted = await Blacklist.findOne({token});
    if(isblacklisted){
        return res.status(401).json({message:"Unauthorized: Token is blacklisted"});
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