import { Router } from "express";
import { requireAuth } from "../middleware/auth";
import { getQuiz, listQuizzes, submitQuiz } from "../controllers/quizController";
import { getAchievements, getProgress, recordXp } from "../controllers/progressController";
import { getCheck, submitCheck } from "../controllers/checkController";

export const quizRoutes = Router();
quizRoutes.use(requireAuth);
quizRoutes.get("/", listQuizzes);
quizRoutes.post("/submit", submitQuiz);
quizRoutes.get("/:sessionId", getQuiz);

export const checkRoutes = Router();
checkRoutes.use(requireAuth);
checkRoutes.get("/:sessionId", getCheck);
checkRoutes.post("/", submitCheck);

export const progressRoutes = Router();
progressRoutes.use(requireAuth);
progressRoutes.get("/", getProgress);
progressRoutes.post("/xp", recordXp);
progressRoutes.get("/achievements", getAchievements);
