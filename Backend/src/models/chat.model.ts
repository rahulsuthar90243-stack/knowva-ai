import mongoose, { Schema, Document } from "mongoose";

export type ChatMessageRole = "user" | "assistant";

export interface IChatMessage {
  role: ChatMessageRole;
  content: string;
  createdAt: Date;
}

export interface IChat extends Document {
  userId: mongoose.Types.ObjectId;
  title: string;
  messages: IChatMessage[];
  createdAt: Date;
  updatedAt: Date;
}

const messageSchema = new Schema<IChatMessage>(
  {
    role: { 
      type: String, enum: ["user", "assistant"], 
      required: true 
    },
    content: { 
      type: String, 
      required: true, 
      trim: true 
    },
    createdAt: { 
      type: Date, 
      default: Date.now 
    },
  },
  { _id: false },
);

const chatSchema = new Schema<IChat>(
  {
    userId: { 
      type: Schema.Types.ObjectId, 
      ref: "user", required: true, 
      index: true 
    },
    title: { 
      type: String, 
      required: true, 
      default: "New chat", 
      trim: true 
    },
    messages: {
       type: [messageSchema], 
       default: [] 
      },
  },
  { timestamps: true },
);

export default mongoose.model<IChat>("Chat", chatSchema);
