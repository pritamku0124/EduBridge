// Handles sign up, login and the user's own profile.
import type { Request, Response } from "express";
import bcrypt from "bcryptjs";
import { z } from "zod";
import type { User, UserProgress } from "@prisma/client";
import { prisma } from "../config/prisma";
import { getUserId } from "../middleware/auth";
import { HttpError } from "../utils/httpError";
import { parseJsonArray } from "../utils/json";
import { signToken } from "../utils/tokens";
import { DEMO_ACCOUNT_EMAILS, LANGUAGES, OUTPUT_TYPES } from "../utils/constants";
import { publicProgress } from "../services/gamification/gamificationService";

// ---- Validation rules (zod checks the shape of incoming data) ----
const email = z.string().trim().toLowerCase().email("Please enter a valid email address.");

const registerSchema = z.object({
  name: z.string().trim().min(2, "Your name needs at least 2 characters.").max(60, "Please use a shorter name."),
  email,
  password: z.string().min(8, "Your password needs at least 8 characters.").max(100),
});

const loginSchema = z.object({
  email,
  password: z.string().min(1, "Please enter your password."),
});

const updateSchema = z.object({
  name: z.string().trim().min(2, "Your name needs at least 2 characters.").max(60).optional(),
  preferredLanguage: z.enum(LANGUAGES).optional(),
  preferredOutputs: z.array(z.enum(OUTPUT_TYPES)).max(OUTPUT_TYPES.length).optional(),
});

// ---- What we send back: never the password hash ----
function toPublicUser(user: User & { progress: UserProgress | null }) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    preferredLanguage: user.preferredLanguage,
    preferredOutputs: parseJsonArray(user.preferredOutputs),
    createdAt: user.createdAt,
    progress: publicProgress(user.progress), // streak shows 0 if it has lapsed
  };
}

async function findUser(id: string) {
  const user = await prisma.user.findUnique({ where: { id }, include: { progress: true } });
  if (!user) throw new HttpError(401, "This account no longer exists. Please sign up again.");
  return user;
}

// POST /api/auth/register
export async function register(req: Request, res: Response) {
  const data = registerSchema.parse(req.body);
  const existing = await prisma.user.findUnique({ where: { email: data.email } });
  if (existing) throw new HttpError(409, "An account with this email already exists. Try logging in.");

  const passwordHash = await bcrypt.hash(data.password, 10); // 10 = hashing cost ("salt rounds")
  const user = await prisma.user.create({
    data: { name: data.name, email: data.email, passwordHash, progress: { create: {} } },
    include: { progress: true },
  });
  res.status(201).json({ token: signToken(user.id), user: toPublicUser(user) });
}

// POST /api/auth/login
export async function login(req: Request, res: Response) {
  const data = loginSchema.parse(req.body);
  const user = await prisma.user.findUnique({ where: { email: data.email }, include: { progress: true } });
  const valid = user ? await bcrypt.compare(data.password, user.passwordHash) : false;
  // Same message for "no such email" and "wrong password", so attackers can't discover accounts
  if (!user || !valid) throw new HttpError(401, "Email or password is incorrect.");
  res.json({ token: signToken(user.id), user: toPublicUser(user) });
}

// GET /api/auth/me
export async function me(req: Request, res: Response) {
  res.json({ user: toPublicUser(await findUser(getUserId(req))) });
}

// PATCH /api/auth/me
export async function updateMe(req: Request, res: Response) {
  const userId = getUserId(req);
  const data = updateSchema.parse(req.body);
  await findUser(userId);
  const user = await prisma.user.update({
    where: { id: userId },
    data: {
      name: data.name,
      preferredLanguage: data.preferredLanguage,
      preferredOutputs: data.preferredOutputs ? JSON.stringify(data.preferredOutputs) : undefined,
    },
    include: { progress: true },
  });
  res.json({ user: toPublicUser(user) });
}

// DELETE /api/auth/me  — removes the account and (via cascade) ALL their data
export async function deleteMe(req: Request, res: Response) {
  const userId = getUserId(req);
  const user = await findUser(userId);
  // The demo login is printed in the docs and shared by judges: if one visitor deleted it,
  // everyone after them would be locked out.
  if (DEMO_ACCOUNT_EMAILS.includes(user.email)) {
    throw new HttpError(403, "The shared demo account can't be deleted. Create your own account to try deleting one.");
  }
  await prisma.user.delete({ where: { id: userId } });
  res.status(204).end();
}
