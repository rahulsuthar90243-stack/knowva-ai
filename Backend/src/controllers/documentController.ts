
import path from "path";
import DocumentModel from "../models/document.model.ts";
import { extractDocumentText } from "../servers/documentExtractor.ts";
import type { Request, Response } from "express";
import generateEmbedding from "../servers/embeddingGenerator.ts";
import { upsertDocuments } from "../servers/vector.service.js";


type SupportedFileType = "pdf" | "docx" | "txt";

type UploadedFile = {
  originalname: string;
  path: string;
  size: number;
};

type UploadRequest = Request & {
  file?: UploadedFile;
};

const MAX_CHUNK_LENGTH = 1000;
const ALLOWED_TYPES: SupportedFileType[] = ["pdf", "docx", "txt"];

const chunkText = (text: string): string[] => {
  const chunks: string[] = [];
  let remaining = text.trim();

  while (remaining.length > MAX_CHUNK_LENGTH) {
    const window = remaining.slice(0, MAX_CHUNK_LENGTH + 1);
    let splitAt = window.search(/\s\S*$/); // last whitespace in window

    if (splitAt <= 0) {
      splitAt = MAX_CHUNK_LENGTH; // no whitespace found: hard split
    }

    chunks.push(remaining.slice(0, splitAt).trim());
    remaining = remaining.slice(splitAt).trim();
  }

  if (remaining) {
    chunks.push(remaining);
  }

  return chunks;
};

export const uploadDocument = async (req: UploadRequest, res: Response ): Promise<void> => {
  const file = req.file;
  const userId = req.userId;

  try {
    if (!userId) {
      res.status(401).json({ success: false, message: "Not authenticated" });
      return;
    }

      if (!file) {
      res.status(400).json({
        success: false,
        message: "The uploaded file is empty. Please choose a PDF that contains data.",
      });
      return;
    }

    const fileType = path.extname(file.originalname).slice(1).toLowerCase();

    if (!ALLOWED_TYPES.includes(fileType as SupportedFileType)) {
      res.status(400).json({
        success: false,
        message: "Only PDF, DOCX and TXT files are allowed",
      });
      return;
    }

    const extractedText = await extractDocumentText(
      file.path,
      fileType as SupportedFileType
    );

    if (!extractedText?.trim()) {
      res.status(422).json({
        success: false,
        message: "Could not extract any text from the document",
      });
      return;
    }

    //convert the text into chunks
    const chunkedText = chunkText(extractedText);

    const chunkEmbeddings = await Promise.all(
      chunkedText.map(async (text) => ({
        text,
        embedding: await generateEmbedding(text),
      }))
    );

    // store embadding in vectorDB (Qdrant)
    await upsertDocuments(chunkEmbeddings, userId);

    // Save document (including embeddings so you can reuse them later)
    const document = await DocumentModel.create({
      userId,
      originalName: file.originalname,
      filePath: file.path,
      fileType: fileType as SupportedFileType,
      fileSize: file.size,
      chunkedText,
      chunkedTextLength: chunkedText.length,
      // chunkEmbeddings, // add this field to your schema if you want to cache them
    });

    res.status(200).json({
      success: true,
      message: "Document processed successfully",
      documentId: document._id,
    });
  } catch (error) {
    console.error("Document upload error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to upload and process document",
    });
  } finally {
    // Clean up the temp file. Remove this if you serve files from filePath later.
    // if (file) await fs.unlink(file.path).catch(() => {});
  }
};


export const getAllFiles = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.userId;
    if (!userId) {
      res.status(401).json({ success: false, message: "Not authenticated" });
      return;
    }

    const page = Math.max(parseInt(req.query.page as string) || 1, 1);
    const limit = Math.min(parseInt(req.query.limit as string) || 20, 100);

    const [files, total] = await Promise.all([
      DocumentModel.find({ userId })
        .select("_id originalName fileType fileSize chunkedTextLength createdAt")
        .sort({ createdAt: -1 })
        .lean(),
      DocumentModel.countDocuments({ userId }),
    ]);

    res.status(200).json({
      success: true,
      total,
      files
    });
  } catch (error) {
    console.error("Get all files error:", error);
    res.status(500).json({ success: false, message: "Failed to fetch files" });
  }
};

export const deleteDocument = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.userId;
    if (!userId) {
      res.status(401).json({ success: false, message: "Not authenticated" });
      return;
    }

    const documentId = req.params.id;
    const document = await DocumentModel.findOneAndDelete({ _id: documentId, userId });

    if (!document) {
      res.status(404).json({ success: false, message: "Document not found" });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Document deleted successfully",
    });
  } catch (error) {
    console.error("Delete document error:", error);
    res.status(500).json({ success: false, message: "Failed to delete document" });
  }

}


// import path from "path";
// import DocumentModel from "../models/document.model.ts";
// import { extractDocumentText } from "../servers/documentExtractor.ts";
// import type { Request, Response } from "express";
// import generateEmbedding from "../servers/embeddingGenerator.ts";
// import { upsertDocuments } from "../servers/vector.service.js";


// type SupportedFileType = "pdf" | "docx" | "txt";

// type UploadedFile = {
//   originalname: string;
//   path: string;
//   size: number;
// };

// type UploadRequest = Request & {
//   file?: UploadedFile;
// };

// const MAX_CHUNK_LENGTH = 1000;
// const ALLOWED_TYPES: SupportedFileType[] = ["pdf", "docx", "txt"];

// const chunkText = (text: string): string[] => {
//   const chunks: string[] = [];
//   let remaining = text.trim();

//   while (remaining.length > MAX_CHUNK_LENGTH) {
//     const window = remaining.slice(0, MAX_CHUNK_LENGTH + 1);
//     let splitAt = window.search(/\s\S*$/); // last whitespace in window

//     if (splitAt <= 0) {
//       splitAt = MAX_CHUNK_LENGTH; // no whitespace found: hard split
//     }

//     chunks.push(remaining.slice(0, splitAt).trim());
//     remaining = remaining.slice(splitAt).trim();
//   }

//   if (remaining) {
//     chunks.push(remaining);
//   }

//   return chunks;
// };

// export const uploadDocument = async (req: UploadRequest, res: Response ): Promise<void> => {

//   const file = req.file;

//   try {
//     if (!file) {
//       res.status(400).json({ success: false, message: "Please upload a document" });
//       return;
//     }

//     const fileType = path.extname(file.originalname).slice(1).toLowerCase();

//     if (!ALLOWED_TYPES.includes(fileType as SupportedFileType)) {
//       res.status(400).json({
//         success: false,
//         message: "Only PDF, DOCX and TXT files are allowed",
//       });
//       return;
//     }

//     const extractedText = await extractDocumentText(
//       file.path,
//       fileType as SupportedFileType
//     );

//     if (!extractedText?.trim()) {
//       res.status(422).json({
//         success: false,
//         message: "Could not extract any text from the document",
//       });
//       return;
//     }

//     const chunkedText = chunkText(extractedText);

//     const chunkEmbeddings = await Promise.all(
//       chunkedText.map(async (text) => ({
//         text,
//         embedding: await generateEmbedding(text),
//       }))
//     );

//     // store embadding in vectorDB (Qdrant)
//     await upsertDocuments(chunkEmbeddings);

//     // Save document (including embeddings so you can reuse them later)
//     const document = await DocumentModel.create({
//       originalName: file.originalname,
//       filePath: file.path,
//       fileType: fileType as SupportedFileType,
//       fileSize: file.size,
//       chunkedText,
//       chunkedTextLength: chunkedText.length,
//       // chunkEmbeddings, // add this field to your schema if you want to cache them
//     });

//     res.status(200).json({
//       success: true,
//       message: "Document processed successfully",
//       documentId: document._id,
//     });
//   } catch (error) {
//     console.error("Document upload error:", error);
//     res.status(500).json({
//       success: false,
//       message: "Failed to upload and process document",
//     });
//   } finally {
//     // Clean up the temp file. Remove this if you serve files from filePath later.
//     // if (file) await fs.unlink(file.path).catch(() => {});
//   }
// };


// export const getAllFiles = async (req: Request, res: Response): Promise<void> => {
//   try {
//     const page = Math.max(parseInt(req.query.page as string) || 1, 1);
//     const limit = Math.min(parseInt(req.query.limit as string) || 20, 100);

//     const [files, total] = await Promise.all([
//       DocumentModel.find()
//         .select("_id originalName")
//         .sort({ createdAt: -1 })
//         .lean(),
//       DocumentModel.countDocuments(),
//     ]);

//     res.status(200).json({
//       success: true,
//       total,
//       files
//     });
//   } catch (error) {
//     console.error("Get all files error:", error);
//     res.status(500).json({ success: false, message: "Failed to fetch files" });
//   }
// };





// import path from "path";
// import DocumentModel from "../models/document.model.ts";
// import { extractDocumentText } from "../servers/documentExtractor.ts";
// import type { Request, Response } from "express";
// import generateEmbedding from "../servers/embeddingGenerator.ts";
// import cosineSimilarity from "./cosineSimilarity.ts";
// import generateContent from "../servers/generateContent.ts";
// type SupportedFileType = "pdf" | "docx" | "txt";


// type UploadedFile = {
//   originalname: string;
//   path: string;
//   size: number;
// };

// type UploadRequest = Request & {
//   file?: UploadedFile;
// };

// const MAX_CHUNK_LENGTH = 1000;

// const chunkText = (text: string): string[] => {
//   const chunks: string[] = [];
//   let remaining = text.trim();

//   while (remaining.length > MAX_CHUNK_LENGTH) {
//     let splitAt = MAX_CHUNK_LENGTH;

//     while (splitAt > 0 && !/\s/.test(remaining[splitAt])) {
//       splitAt -= 1;
//     }

//     if (splitAt === 0) {
//       splitAt = MAX_CHUNK_LENGTH;
//     }

//     chunks.push(remaining.slice(0, splitAt).trim());
//     remaining = remaining.slice(splitAt).trim();
//   }

//   if (remaining) {
//     chunks.push(remaining);
//   }

//   return chunks;
// };

// export const uploadDocument = async (req: UploadRequest, res: Response): Promise<void> => {
//   try {
//     const {question} = req.body;

//     if(!question){
//       res.status(400).json({
//         success: false,
//         message: "Please ask a question",
//       });
//       return;
//     }

//     const file = req.file;

//     // Check whether file exists
//     if (!file) {
//       res.status(400).json({
//         success: false,
//         message: "Please upload a document",
//       });
//       return;
//     }


//     // Get file extension
//     const fileType = path
//       .extname(file.originalname)
//       .slice(1)
//       .toLowerCase();

//     // Validate file type
//     if (!["pdf", "docx", "txt"].includes(fileType)) {
//       res.status(400).json({
//         success: false,
//         message: "Only PDF, DOCX and TXT files are allowed",
//       });
//       return;
//     }

//     // Extract text from uploaded document
//     const extractedText = await extractDocumentText(
//       file.path,
//       fileType as SupportedFileType
//     );

//     const chunkedText = chunkText(extractedText);
//     const chunkedQuestion = chunkText(question);
//     // console.log("Document Chunk: ", chunkedText);
//     // console.log("Question Chunk: ", chunkedQuestion);

//     // Save document information in MongoDB
//     const document = await DocumentModel.create({
//       originalName: file.originalname,
//       filePath: file.path,
//       fileType: fileType as SupportedFileType,
//       fileSize: file.size,
//       chunkedText,
//       chunkedTextLength: chunkedText.length,
//     });

//     // Generate embedding for the document and question
//     const chunkEmbadding = [];
//     for(const chunk of chunkedText){
//       const embadding = await generateEmbedding(chunk);

//       chunkEmbadding.push({
//         text: chunk,
//         embadding
//       })
//     }
//     // console.log("document embadding: ", chunkEmbadding);

//     const questionEmbedding = await generateEmbedding(question);
//     // console.log("Question embedding: ", questionEmbedding);

   
//     let bestChunk = null;
//     let bestScore = -Infinity;
//     for(const items of chunkEmbadding){
//       const score = cosineSimilarity(questionEmbedding, items.embadding);
//       if(score > bestScore){
//         bestChunk = items.text;
//         bestScore = score;
//       }
//     }
//     console.log(bestScore);

//     const response = generateContent(bestChunk, question)

//     console.log(response);
    
//     res.status(201).json({
//       success: true,
//       message: "Document uploaded and text extracted successfully",
//       response
//     //   chunkedText: chunkedText,
//     //   chunkEmbadding
//     });
//   } catch (error) {
//     console.error("Document upload error:", error);

//     res.status(500).json({
//       success: false,
//       message: "Failed to upload and process document",
//     });
//   }
// };
