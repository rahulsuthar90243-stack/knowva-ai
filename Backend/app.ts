import express from "express";
import cors from "cors";  
import router from "./src/routers/documentRouter.ts";
import UserRouter from "./src/routers/userRouter.ts";
import chatRouter from "./src/routers/chatRouter.ts";

const app = express();

app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);

app.use(express.json());

app.use("/api", UserRouter);
app.use("/api", router);
app.use("/api/chats", chatRouter);

export default app;
