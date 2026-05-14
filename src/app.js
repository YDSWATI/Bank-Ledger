import express from "express";
import cookieParser from "cookie-parser";

const app = express();

app.use(cookieParser());

app.use(express.json());




import authRoutes from "./routes/auth.routes.js";
import accountRouter from "./routes/account.routes.js"
app.use("/api/auth", authRoutes);
app.use("/api/accounts",accountRouter)

export default app;