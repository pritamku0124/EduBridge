// JWT = a signed "ticket" proving who you are. The server signs it with JWT_SECRET;
// anyone can read it, but nobody can forge or edit it without the secret.
import jwt from "jsonwebtoken";
import { env } from "../config/env";

export function signToken(userId: string): string {
  return jwt.sign({}, env.jwtSecret, { subject: userId, expiresIn: "7d" });
}

export function verifyToken(token: string): string | null {
  try {
    const payload = jwt.verify(token, env.jwtSecret);
    return typeof payload === "object" && payload.sub ? payload.sub : null;
  } catch {
    return null; // expired, tampered or malformed
  }
}
