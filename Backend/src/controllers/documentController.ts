
import path from "path";
import DocumentModel from "../models/document.model.ts";
import { extractDocumentText } from "../servers/documentExtractor.ts";
import type { Request, Response } from "express";

type SupportedFileType = "pdf" | "docx" | "txt";

type UploadedFile = {
  originalname: string;
  path: string;
  size: number;
};

type UploadRequest = Request & {
  file?: UploadedFile;
};

export const uploadDocument = async (req: UploadRequest, res: Response): Promise<void> => {
  try {
    // Check whether file exists
    if (!req.file) {
      res.status(400).json({
        success: false,
        message: "Please upload a document",
      });
      return;
    }

    const file = req.file;

    // Get file extension
    const fileType = path
      .extname(file.originalname)
      .slice(1)
      .toLowerCase();

    // Validate file type
    if (!["pdf", "docx", "txt"].includes(fileType)) {
      res.status(400).json({
        success: false,
        message: "Only PDF, DOCX and TXT files are allowed",
      });
      return;
    }

    // Extract text from uploaded document
    const extractedText = await extractDocumentText(
      file.path,
      fileType as SupportedFileType
    );

    const chunkedText: string[] = extractedText.split('\n\n');

    // Save document information in MongoDB
    const document = await DocumentModel.create({
      originalName: file.originalname,
      filePath: file.path,
      fileType: fileType as SupportedFileType,
      fileSize: file.size,
      chunkedText: chunkedText,
      chunkedTextLength: chunkedText.length,
    });

    res.status(201).json({
      success: true,
      message: "Document uploaded and text extracted successfully",
      data: document,
    });
  } catch (error) {
    console.error("Document upload error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to upload and process document",
    });
  }
};
