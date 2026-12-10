import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

const ai = new GoogleGenAI({
    apiKey: process.env.GOOGLE_API_KEY,
})

const generateEmbedding = async (text: string): Promise<number[]> => {
    const response = await ai.models.embedContent({
        model: "gemini-embedding-001",
        contents: `explain the following text: ${text}`,
    });

    const values = response.embeddings?.[0]?.values;
    if (!values?.length) {
        throw new Error("Embedding service returned no vector");
    }

    return values;
};

export default generateEmbedding;


// Generate embedding for the text
// const generateEmbedding = async (text: string) => {
//     const response = await ai.models.generateContent({
//         model: "gemini-2.5-flash",
//         contents: text,
//     })
//     return response.text;
// }