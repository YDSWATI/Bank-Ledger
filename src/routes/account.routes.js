import {Router} from 'express';
const router = Router();
import {authMiddleware} from '../middlewares/auth.middleware.js';
import { createAccount,getUserAccounts,getAccountBalance } from '../controller/account.controller.js';

router.post("/create",authMiddleware,createAccount)
router.get("/list",authMiddleware,getUserAccounts);
router.get("/balance",authMiddleware,getAccountBalance);
export default router;