import { Router } from "express";
import { registerUser, loginUser } from "../controller/auth.controller.js";
const router = Router();
//api/auth/register
router.post("/register", registerUser);
router.post("/login", loginUser);


export default router;