// Receives ONE uploaded file (multipart/form-data, field name "file").
// Kept in memory only: we extract its text and never write the file to disk.
import multer from "multer";
import { HttpError } from "../utils/httpError";

export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB

const ALLOWED_TYPES = ["application/pdf", "image/png", "image/jpeg", "image/webp", "text/plain"];

export const uploadSingleFile = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_UPLOAD_BYTES, files: 1 },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_TYPES.includes(file.mimetype)) cb(null, true);
    else cb(new HttpError(400, "That file type isn't supported. Please use a PDF, an image (PNG, JPG, WEBP) or a .txt file."));
  },
}).single("file");
