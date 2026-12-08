// Collects every route group under /api. New groups (materials, learning,
// quiz, progress) get added here in later phases.
import { Router } from "express";
import { prisma } from "../config/prisma";
import { activeAi, aiEnabled, aiStatusNote } from "../config/env";
import { authRoutes } from "./authRoutes";
import { materialRoutes } from "./materialRoutes";
import { learningRoutes } from "./learningRoutes";
import { checkRoutes, progressRoutes, quizRoutes } from "./quizProgressRoutes";

export const apiRouter = Router();

apiRouter.get("/health", async (_req, res) => {
  await prisma.user.count(); // throws (-> 500) if the database is unreachable
  const { provider, model } = activeAi();
  res.json({ status: "ok", database: "connected", aiMode: aiEnabled() ? "live" : "demo", aiProvider: provider, aiModel: model, aiNote: aiStatusNote() });
});

apiRouter.use("/auth", authRoutes);
apiRouter.use("/materials", materialRoutes);
apiRouter.use("/learning", learningRoutes);
apiRouter.use("/quiz", quizRoutes);
apiRouter.use("/progress", progressRoutes);
apiRouter.use("/checks", checkRoutes);

// Unknown /api/... path -> JSON 404 instead of an HTML page
apiRouter.use((_req, res) => {
  res.status(404).json({ error: "That API endpoint does not exist." });
});
