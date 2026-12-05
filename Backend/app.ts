import express from "express"
import router from "./src/routers/documentRouter.ts"
import UserRouter from "./src/routers/userRouter.ts";
const app = express();

app.use(express.json());

app.use("/api", router);
app.use("/api", UserRouter);

export default app;