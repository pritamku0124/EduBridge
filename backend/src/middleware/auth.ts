// Guards private routes. Reads "Authorization: Bearer <token>", verifies it,
// and stores the user's id on the request. No valid token = 401.
import type { NextFunction, Request, Response } from "express";
import { HttpError } from "../utils/httpError";
import { verifyToken } from "../utils/tokens";

export function requireAuth(req: Request, _res: Response, next: NextFunction) {
  const header = req.headers.authorization ?? "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  const userId = token ? verifyToken(token) : null;
  if (!userId) throw new HttpError(401, "Please log in to continue.");
  req.userId = userId;
  next();
}

/** Use inside handlers behind requireAuth. */
export function getUserId(req: Request): string {
  if (!req.userId) throw new HttpError(401, "Please log in to continue.");
  return req.userId;
}
