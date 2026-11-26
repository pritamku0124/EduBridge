import { Router } from "express";
import { requireAuth } from "../middleware/auth";
import { uploadSingleFile } from "../middleware/upload";
import { createTextMaterial, deleteMaterial, getMaterial, listMaterials, uploadMaterial } from "../controllers/materialController";

export const materialRoutes = Router();

materialRoutes.use(requireAuth); // every materials route needs a logged-in user

materialRoutes.post("/upload", uploadSingleFile, uploadMaterial);
materialRoutes.post("/text", createTextMaterial);
materialRoutes.get("/", listMaterials);
materialRoutes.get("/:id", getMaterial);
materialRoutes.delete("/:id", deleteMaterial);
