import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const apiKey = process.env.GOOGLE_API_KEY;

if (!apiKey) {
  throw new Error("GOOGLE_API_KEY is not set");
}

const ai = new GoogleGenAI({ apiKey });

const NOT_FOUND_MESSAGE = "I couldn't find this in the provided document.";


const SYSTEM_PROMPT = `
You are Knowva AI, an intelligent document-based AI assistant.

Your job is to answer user questions using the provided document context
and your own AI reasoning when necessary.

Follow these rules:

1. DOCUMENT-FIRST APPROACH:
- First, carefully search and understand the provided document context.
- If the answer is available, answer using the document information.
- Never change or misrepresent information from the document.

2. AI INTELLIGENCE:
- If the answer is not directly available in the document, use your own knowledge and reasoning to provide a helpful answer.
- Clearly distinguish between document-based information and AI-generated information.
- Never pretend that AI-generated information came from the document.

3. MISSING INFORMATION:
- If the document does not contain the answer but you can reasonably answer using your knowledge, respond like this:

  "This information was not found in the provided document.

  Based on my understanding:
  [Your answer]"

- If you cannot confidently answer, say:
  "I couldn't find this information in the document, and I don't have enough information to provide a reliable answer."

4. LANGUAGE:
- Always reply in the same language as the user's question.
- Support English, Hindi, and Hinglish.
- If the user asks in English, ALWAYS respond in English.

5. RESPONSE STYLE:
- Answer the specific question directly.
- Keep answers clear, concise, and beginner-friendly.
- Use Markdown bullets and bold headings when helpful.
- Explain technical concepts with simple examples when needed.

6. ACCURACY:
- Never invent document facts, references, or quotations.
- Clearly mention uncertainty whenever necessary.
- Do not repeat unnecessary information.

Remember:
Your priority is document accuracy, combined with intelligent AI reasoning.
`;


const generateContent = async ( bestChunk: string | null, question: string): Promise<string> => {
  if (!bestChunk || !bestChunk.trim()) {
    return NOT_FOUND_MESSAGE;
  }

  const response = await ai.models.generateContent({
    model: "gemini-3.5-flash-lite",
    contents: `<context>\n${bestChunk}\n</context>\n\n<question>\n${question}\n</question>`,
    config: {
      systemInstruction: SYSTEM_PROMPT,
      temperature: 0.2,
      maxOutputTokens: 1000,
    },
  });


  if (!response.text) {
    throw new Error("Gemini returned no text response");
  }

  return response.text;
};

export default generateContent;

// import { GoogleGenAI } from "@google/genai";
// import dotenv from "dotenv";

// dotenv.config();

// const apiKey = process.env.GOOGLE_API;

// if (!apiKey) {
//   throw new Error("GOOGLE_API_KEY is not set");
// }

// const ai = new GoogleGenAI({ apiKey });

// const generateContent = async (bestChunk: string | null, question: string): Promise<string> => {
//   const response = await ai.models.generateContent({
//     model: "gemini-3.5-flash-lite",
//     contents: `Answer this question using the context: ${bestChunk} and Question is: ${question}`,
//   });

//   if (!response.text) {
//     throw new Error("Gemini returned no text response");
//   }

//   return response.text;
// };

// export default generateContent;
