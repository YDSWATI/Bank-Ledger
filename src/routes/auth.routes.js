import { Router } from "express";
import { registerUser, loginUser,logoutUser } from "../controller/auth.controller.js";
const router = Router();
//api/auth/register
router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/logout", logoutUser);


export default router;