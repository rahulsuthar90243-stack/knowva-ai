import type { Request, Response } from "express";
import generateEmbedding from "../servers/embeddingGenerator.ts";
import { searchDocuments } from "../servers/vector.service.js";
import generateContent from "../servers/generateContent.ts";
// import { AskQuestion } from "../models/askQuestion.model.ts";


export const askQuestion = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.userId;
    if (!userId) {
      res.status(401).json({ success: false, message: "Not authenticated" });
      return;
    }

    // express.json() parses JSON request bodies as objects, for example
    // { question: "...", documentId: "..." }, not iterable arrays.
    const question = typeof req.body?.question === "string"
      ? req.body.question.trim()
      : "";

    if (!question) {
      res.status(400).json({ success: false, message: "Please ask a question" });
      return;
    }

    const normalizedQuestion = question.toLowerCase().replace(/[.,!?]+/g, " ").trim();
    if (/^(hi+|hello|hey|yo|namaste|नमस्ते)( there)?$/.test(normalizedQuestion)) {
      res.status(200).json({
        success: true,
        answer: "Hi! I'm Knowva AI. Ask me a question about your uploaded documents, and I'll find the answer in them.",
      });
      return;
    }

    const questionEmbedding = await generateEmbedding(question);

    // documentId ya topic se filter karo
    const context = await searchDocuments(questionEmbedding, userId);

    const answer = await generateContent(context, question);

    res.status(200).json({ success: true, answer });
  } catch (error) {
    console.error("Ask error:", error);
    res.status(500).json({ success: false, message: "Failed to generate answer" });
  }
};


