import { Router } from "express";
import upload from "../middlewares/uploadMiddleware.ts";
import { uploadDocument } from "../controllers/documentController.ts";
import multer from "multer";

const router = Router();

const fileUpload = multer({dest: "uploads/"})

router.post("/upload", upload.single("document"), uploadDocument);

export default router;
