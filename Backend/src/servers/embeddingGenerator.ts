import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

const ai = new GoogleGenAI({
    apiKey: process.env.GOOGLE_API_KEY,
})

// Generate embedding for the text
// const generateEmbedding = async (text: string) => {
//     const response = await ai.models.generateContent({
//         model: "gemini-2.5-flash",
//         contents: text,
//     })
//     return response.text;
// }

const generateEmbedding = async (text: string) => {
    const response = await ai.models.embedContent({
        model: "gemini-embedding-001",
        contents: text,
    });

    return response.embeddings?.[0]?.values;
};

export default generateEmbedding;
