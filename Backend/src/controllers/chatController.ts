import mongoose from "mongoose";
import type { Request, Response } from "express";
import ChatModel, { type ChatMessageRole } from "../models/chat.model.ts";

const isValidId = (id: string) => mongoose.Types.ObjectId.isValid(id);

export const getChatHistory = async (_req: Request, res: Response): Promise<void> => {
  try {
    const chats = await ChatModel.find()
      .select("title updatedAt createdAt")
      .sort({ updatedAt: -1 })
      .lean();
    res.status(200).json({ success: true, chats });
  } catch (error) {
    console.error("Get chat history error:", error);
    res.status(500).json({ success: false, message: "Failed to load chat history" });
  }
};

export const createChat = async (_req: Request, res: Response): Promise<void> => {
  try {
    const chat = await ChatModel.create({ title: "New chat", messages: [] });
    res.status(201).json({ success: true, chat });
  } catch (error) {
    console.error("Create chat error:", error);
    res.status(500).json({ success: false, message: "Failed to create chat" });
  }
};

export const getChat = async (req: Request, res: Response): Promise<void> => {
  try {
    if (!isValidId(req.params.id)) {
      res.status(400).json({ success: false, message: "Invalid chat ID" });
      return;
    }
    const chat = await ChatModel.findById(req.params.id).lean();
    if (!chat) {
      res.status(404).json({ success: false, message: "Chat not found" });
      return;
    }
    res.status(200).json({ success: true, chat });
  } catch (error) {
    console.error("Get chat error:", error);
    res.status(500).json({ success: false, message: "Failed to load chat" });
  }
};

export const saveChatMessages = async (req: Request, res: Response): Promise<void> => {
  try {
    if (!isValidId(req.params.id)) {
      res.status(400).json({ success: false, message: "Invalid chat ID" });
      return;
    }

    const messages = req.body?.messages;
    if (!Array.isArray(messages) || messages.length === 0 || messages.length > 20) {
      res.status(400).json({ success: false, message: "Provide between 1 and 20 messages" });
      return;
    }

    const safeMessages: { role: ChatMessageRole; content: string; createdAt: Date }[] = [];
    for (const message of messages) {
      const role = message?.role;
      const content = typeof message?.content === "string" ? message.content.trim() : "";
      if ((role !== "user" && role !== "assistant") || !content || content.length > 20000) {
        res.status(400).json({ success: false, message: "Each message needs a valid role and content under 20,000 characters" });
        return;
      }
      safeMessages.push({ role, content, createdAt: new Date() });
    }

    const chat = await ChatModel.findById(req.params.id);
    if (!chat) {
      res.status(404).json({ success: false, message: "Chat not found" });
      return;
    }

    chat.messages.push(...safeMessages);
    if (chat.title === "New chat") {
      const firstQuestion = safeMessages.find((message) => message.role === "user")?.content;
      if (firstQuestion) chat.title = firstQuestion.slice(0, 60);
    }
    await chat.save();
    res.status(200).json({ success: true, chat });
  } catch (error) {
    console.error("Save chat messages error:", error);
    res.status(500).json({ success: false, message: "Failed to save chat messages" });
  }
};
