
import connectDB from "./src/dataBase/db.js";
import { vectorDB } from "./src/dataBase/vector.db.js";
import "dotenv/config";
import app from "./app.ts";
import userModel from "./src/models/user.model.ts";
import DocumentModel from "./src/models/document.model.ts";
import ChatModel from "./src/models/chat.model.ts";
import { qdrant } from "./src/dataBase/vector.db.js";

const PORT = process.env.PORT || 5000;

const migrateLegacyOwnership = async () => {
  const firstUser = await userModel.findOne().sort({ _id: 1 }).select("_id").lean();
  if (!firstUser) return;

  const userId = firstUser._id.toString();
  const [documents, chats] = await Promise.all([
    DocumentModel.updateMany({ userId: { $exists: false } }, { $set: { userId } }),
    ChatModel.updateMany({ userId: { $exists: false } }, { $set: { userId } }),
  ]);

  let offset;
  let migratedVectors = 0;
  do {
    const page = await qdrant.scroll("knowva_db", {
      limit: 256,
      offset,
      with_payload: true,
      with_vector: false,
    });
    const unownedPoints = page.points.filter((point) => !point.payload?.userId);
    if (unownedPoints.length) {
      await qdrant.setPayload("knowva_db", {
        payload: { userId },
        points: unownedPoints.map((point) => point.id),
      });
      migratedVectors += unownedPoints.length;
    }
    offset = page.next_page_offset;
  } while (offset !== null && offset !== undefined);

  if (documents.modifiedCount || chats.modifiedCount || migratedVectors) {
    console.log(`Assigned legacy data to the first account: ${documents.modifiedCount} documents, ${chats.modifiedCount} chats, ${migratedVectors} vector chunks.`);
  }
};

const startServer = async () => {
  try {
    if (!process.env.MONGODB_URL) {
      throw new Error("MONGODB_URL is not defined");
    }

    await connectDB();
    await vectorDB();
    await migrateLegacyOwnership();

    app.get("/", (req, res) => {
      res.send("AI Knowledge Assistant API is running");
    });

    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Server running on port ${PORT}`);
    });

  } catch (error) {
    console.error("Server startup failed:", error);
    process.exit(1);
  }
};

startServer();




















// import express from "express";
// import connectDB from "./src/dataBase/db.js";
// import { vectorDB } from "./src/dataBase/vector.db.js";
// import "dotenv/config";
// import app from "./app.ts"

// const PORT = process.env.PORT || 5000;

// const startServer = async () => {
//   try {
    
//     if (!process.env.MONGODB_URL) {
//       throw new Error("MONGO_URI is not defined");
//     }
//     await connectDB();
//     await vectorDB();

//     app.get("/", (req, res) => {
//       res.send("AI Knowledge Assistant API is running")
//     })

//     app.listen(PORT, () => {
//       console.log(`Server running on http://localhost:${PORT}`);
//     });
//   } catch (error) {
//     console.error("Server startup failed:", error);
//     process.exit(1);
//   }
// };

// startServer();


// app.get("/", (req, res) => {
//   res.send({
//     success: true,
//     message: "",
//   })
// });

// const PORT = process.env.PORT || 5000;
// const startServer = async () => {
//   try {
    
//     if (!process.env.MONGODB_URL) {
//       throw new Error("MONGO_URI is not defined");
//     }

//     if (!process.env.JWT_SECRET) {
//       throw new Error("JWT_SECRET is not defined");
//     }
//     await connectDB();

//     app.get("/", (req, res) => {
//       res.send("Business Management System")
//     })

//     app.listen(PORT, () => {
//     nsole.log(`Server running on http://localhost:${PORT}`);
//     }
//   } catch (error) {
//     console.error("Server startup failed:", error);
//     process.exit(1);
//   }
// };

// startServer();
