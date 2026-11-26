import { Router } from "express";
import { requireAuth } from "../middleware/auth";
import { getQuiz, listQuizzes, submitQuiz } from "../controllers/quizController";
import { getAchievements, getProgress, recordXp } from "../controllers/progressController";

export const quizRoutes = Router();
quizRoutes.use(requireAuth);
quizRoutes.get("/", listQuizzes);
quizRoutes.post("/submit", submitQuiz);
quizRoutes.get("/:sessionId", getQuiz);

export const progressRoutes = Router();
progressRoutes.use(requireAuth);
progressRoutes.get("/", getProgress);
progressRoutes.post("/xp", recordXp);
progressRoutes.get("/achievements", getAchievements);
