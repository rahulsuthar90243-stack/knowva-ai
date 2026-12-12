import { Router } from "express";
import { createChat, deleteChat, getChat, getChatHistory, saveChatMessages } from "../controllers/chatController.ts";
import { authenticated } from "../middlewares/auth.moddleware.ts";

const chatRouter = Router();

chatRouter.use(authenticated);

chatRouter.get("/", getChatHistory);
chatRouter.post("/", createChat);
chatRouter.get("/:id", getChat);
chatRouter.post("/:id/messages", saveChatMessages);
chatRouter.delete("/:id", deleteChat);

export default chatRouter;
