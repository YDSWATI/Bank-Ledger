
import User from "../models/user.model.js";
import Blacklist from "../models/blacklist.model.js";
import jwt from "jsonwebtoken";
// import transporter from "../services/mail.js";
const registerUser = async(req, res) => {
    const {email,name,password} = req.body;
    const isExists = await User.findOne({email});
    if(isExists){
        return res.status(400).json({message:"Email already exists"});
    }

    const user = await User.create({
        email,
        name,
        password
    })


    const token = jwt.sign({userId : user._id}, process.env.JWT_SECRET, {expiresIn:"3d"});

    res.cookie("token",token)
    // await transporter.sendMail({

    //         from: process.env.EMAIL_USER,

    //         to: email,

    //         subject: "Registration Successful",

    //         html: `
    //             <h2>Welcome ${name}</h2>
    //             <p>Your account has been registered successfully.</p>
    //         `
    //     });
    res.status(201)
    .json({
        message:"User registered successfully",
        user:{
            id:user._id,    
            email:user.email,
            name:user.name
        },
        token
    })
}
const loginUser = async(req, res) => {
    const {email,password} = req.body;

    const user = await User.findOne({email}).select("+password");
    if(!user){
        return res.status(401).json({message:"Invalid email or password"});
    }
    const isValidPassword = await user.comparePassword(password);
    if(!isValidPassword){
        return res.status(401).json({message:"Invalid email or password"});
    }

    const token = jwt.sign({userId : user._id}, process.env.JWT_SECRET, {expiresIn:"3d"});

    res.cookie("token",token)
    res.status(200)
    .json({
        message:"User logged in successfully",
        user:{
            id:user._id,    
            email:user.email,
            name:user.name
        },
        token
    })
}
const logoutUser = async(req, res) => {
    const token = req.cookies.token || req.header("Authorization")?.replace("Bearer ", "");
    if(!token){
        return res.status(400).json({message:"No token provided"});
    }

    res.clearCookie("token");

    await Blacklist.create({token});

    res.status(200).json({message:"User logged out successfully"});
}
export { registerUser, loginUser, logoutUser };