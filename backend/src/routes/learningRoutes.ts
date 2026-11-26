import { Router } from "express";
import { requireAuth } from "../middleware/auth";
import { aiLimiter } from "../middleware/rateLimits";
import { completeSection, deleteSession, generate, getSession, listSessions, retrySection } from "../controllers/learningController";

export const learningRoutes = Router();

learningRoutes.use(requireAuth);

learningRoutes.post("/generate", aiLimiter, generate);
learningRoutes.get("/sessions", listSessions);
learningRoutes.get("/sessions/:id", getSession);
learningRoutes.patch("/sessions/:id/complete", completeSection);
learningRoutes.post("/sessions/:id/retry", aiLimiter, retrySection);
learningRoutes.delete("/sessions/:id", deleteSession);
