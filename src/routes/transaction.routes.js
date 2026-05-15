import { Router } from "express";
import {authMiddleware } from "../middlewares/auth.middleware.js";


import { createTransaction ,createInitialFundsTransaction} from "../controller/transaction.controller.js";
import { authSystemUserMiddleware } from "../middlewares/auth.middleware.js";


const router = Router();


///api/transactions/system/initial-funds
router.post("/",authMiddleware,createTransaction)
router.post("/system/initial-funds",authSystemUserMiddleware,createInitialFundsTransaction)







export default router;