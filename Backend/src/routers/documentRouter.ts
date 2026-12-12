import { Router } from "express";
import upload from "../middlewares/uploadMiddleware.ts";
import { uploadDocument , getAllFiles, deleteDocument} from "../controllers/documentController.ts";
import multer from "multer";
import { askQuestion } from "../controllers/askQuestion.controller.ts";
import { authenticated } from "../middlewares/auth.moddleware.ts";


const router = Router();

const fileUpload = multer({dest: "uploads/"})

router.use(authenticated);

router.post("/upload", 
    upload.single("document"), 
    uploadDocument
);

router.get("/files", 
    getAllFiles
)

router.delete("/files/:id",
    deleteDocument
)

router.post("/ask", askQuestion);

export default router;
