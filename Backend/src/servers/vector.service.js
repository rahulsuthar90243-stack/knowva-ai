// Upsert one or more documents with their embeddings
import { qdrant } from "../dataBase/vector.db.js";
import { randomUUID } from "node:crypto";

export async function upsertDocuments(chunkEmbadding) {
    // docs: [{ id, vector, text, metadata }]
    const points = chunkEmbadding.map((item, index) => ({
        id: randomUUID(),
        vector: item.embedding,
        payload: {
            text: item.text,
        },
    }));

    await qdrant.upsert("knowva_db", {
        points
    });

    console.log(`Upserted ${points.length} document(s).`);
}


export async function searchDocuments(questionVector) {
    const searchResult = await qdrant.query("knowva_db", {
        query: questionVector,
        limit: 1,
        with_payload: true,
    });

    const bestMatch = searchResult.points?.[0];
    if (!bestMatch) {
        return null;
    }

    const text = bestMatch.payload?.text;
    return typeof text === "string" ? text : null;
}
