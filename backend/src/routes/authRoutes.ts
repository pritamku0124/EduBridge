import { Router } from "express";
import { deleteMe, login, me, register, updateMe } from "../controllers/authController";
import { requireAuth } from "../middleware/auth";
import { loginLimiter, registerLimiter } from "../middleware/rateLimits";

export const authRoutes = Router();

authRoutes.post("/register", registerLimiter, register);
authRoutes.post("/login", loginLimiter, login);
authRoutes.get("/me", requireAuth, me);
authRoutes.patch("/me", requireAuth, updateMe);
authRoutes.delete("/me", requireAuth, deleteMe);
