import express from "express";
import cors from "cors";  
import router from "./src/routers/documentRouter.ts";
import UserRouter from "./src/routers/userRouter.ts";
import chatRouter from "./src/routers/chatRouter.ts";

const app = express();
const allowedOrigins = [
  "http://localhost:5173",
  "https://ai-knowv.vercel.app",
  process.env.FRONTEND_URL?.replace(/\/+$/, ""),
].filter((origin): origin is string => Boolean(origin));

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  })
);

app.use(express.json());

app.use("/api", UserRouter);
app.use("/api", router);
app.use("/api/chats", chatRouter);

export default app;
