import { QdrantClient } from '@qdrant/js-client-rest';
import "dotenv/config";


export const qdrant = new QdrantClient({
    url: process.env.QDRANT_URL,
    apiKey: process.env.QDRANT_API_KEY,
});


export async function vectorDB() {
    try {
        if (!process.env.QDRANT_URL || !process.env.QDRANT_API_KEY) {
            throw new Error("QDRANT_URL or QDRANT_API_KEY is not defined in the environment");
        }

        const exists = await qdrant.collectionExists("knowva_db");
        if (!exists.exists) {
            await qdrant.createCollection("knowva_db", {
                vectors: { 
                    size: 3072, 
                    distance: "Cosine" 
                },
            });
            console.log("Collection created successfully!");
        } else {
            console.log("Collection already exists, skipping creation.");
        }

        const collection = await qdrant.getCollection("knowva_db");
        const userIdIndex = collection.payload_schema?.userId;
        if (!userIdIndex) {
            await qdrant.createPayloadIndex("knowva_db", {
                field_name: "userId",
                field_schema: "keyword",
                wait: true,
            });
            console.log("Created Qdrant userId payload index.");
        } else if (userIdIndex.data_type !== "keyword") {
            throw new Error(`Qdrant userId index must be keyword, received ${userIdIndex.data_type}`);
        }
    } catch (err) {
        console.error("Could not create collection:", err);
        throw err;
    }
}




// import {QdrantClient} from '@qdrant/js-client-rest';
// import "dotenv/config"


// async function vectorDB() {
// try {

//     if(!process.env.QDRANT_URL || !process.env.QDRANT_API_KEY){
//         throw Error("QDRANT_URL or QDRANT_API_KEY is not defined in the environment");
//     }

//     const qdrant = new QdrantClient({
//         url: process.env.QDRANT_URL,
//         apiKey: QDRANT_API_KEY,
//     });

//     await qdrant.createCollection("knowva_db", {
//         vectors: { 
//             size: 384, 
//             distance: "Cosine" 
//         },
//     });
//     console.log(`Collection created successfully!`);

//     } catch (err) {
//     console.error('Could not get collections:', err);
// }
// }

// export default vectorDB;