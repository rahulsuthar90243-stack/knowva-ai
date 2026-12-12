
import mongoose, { Schema, Document as MongoDocument } from "mongoose";

export interface IDocument extends MongoDocument {
  userId: mongoose.Types.ObjectId;
  originalName: string;
  filePath: string;
  fileType: "pdf" | "docx" | "txt";
  fileSize: number;
  extractedText: string;
  chunkedText: string[];
  chunkedTextLength: number;
  createdAt: Date;
  updatedAt: Date;
}

const documentSchema = new Schema<IDocument>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "user",
      required: true,
      index: true,
    },
    originalName: {
      type: String,
      required: true,
      trim: true,
    },

    filePath: {
      type: String,
      required: true,
    },

    fileType: {
      type: String,
      required: true,
      enum: ["pdf", "docx", "txt"],
    },

    fileSize: {
      type: Number,
      required: true,
    },

    extractedText: {
      type: String,
      default: "",
    },
    chunkedText: {
      type: [String],
      required: true,
    },
    chunkedTextLength: {
      type: Number,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

const DocumentModel = mongoose.model<IDocument>("Document",documentSchema);
export default DocumentModel;
