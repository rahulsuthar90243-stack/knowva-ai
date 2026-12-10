import { Router } from "express";
import upload from "../middlewares/uploadMiddleware.ts";
import { uploadDocument , getAllFiles} from "../controllers/documentController.ts";
import multer from "multer";
import { askQuestion } from "../controllers/askQuestion.controller.ts";


const router = Router();

const fileUpload = multer({dest: "uploads/"})

router.post("/upload", 
    upload.single("document"), 
    uploadDocument
);

router.get("/files", 
    getAllFiles
)

router.post("/ask", askQuestion);

export default router;
