import {Router} from 'express';
const router = Router();
import authMiddleware from '../middlewares/auth.middleware.js';
import { createAccount } from '../controller/account.controller.js';

router.post("/create",authMiddleware,createAccount)

export default router;