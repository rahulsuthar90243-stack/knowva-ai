
import connectDB from "./src/dataBase/db.js";
import { vectorDB } from "./src/dataBase/vector.db.js";
import "dotenv/config";
import app from "./app.ts";

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    if (!process.env.MONGODB_URL) {
      throw new Error("MONGODB_URL is not defined");
    }

    await connectDB();
    await vectorDB();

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
