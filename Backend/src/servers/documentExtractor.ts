
import pdf from "pdf-parse";
import mammoth from "mammoth";
import { readFile } from "node:fs/promises";

type SupportedFileType = "pdf" | "docx" | "txt";


export const extractDocumentText = async ( filePath: string, fileType: SupportedFileType ): Promise<string> => {
  try {
    let extractedText = "";

    switch (fileType) {
      case "pdf": {
        const dataBuffer = await readFile(filePath);
        const data = await pdf(dataBuffer);
        extractedText = data.text;
        break;
      }

      case "docx": {
        const result = await mammoth.extractRawText({
          path: filePath,
        });
        extractedText = result.value;
        break;
      }

      case "txt": {
        extractedText = await readFile(filePath, "utf-8");
        break;
      }

      default:
        throw new Error("Unsupported document format");
    }

    if (!extractedText.trim()) {
      throw new Error("No readable text found in document");
    }

    return extractedText.trim();
  } catch (error) {
    console.error("Text extraction error:", error);
    throw error;
  }
};
