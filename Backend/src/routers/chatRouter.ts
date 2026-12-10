import { Router } from "express";
import { createChat, getChat, getChatHistory, saveChatMessages } from "../controllers/chatController.ts";

const chatRouter = Router();

chatRouter.get("/", getChatHistory);
chatRouter.post("/", createChat);
chatRouter.get("/:id", getChat);
chatRouter.post("/:id/messages", saveChatMessages);

export default chatRouter;
