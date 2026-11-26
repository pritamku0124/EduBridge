// Thin wrappers around the /api/auth endpoints.
import { api } from "./api";
import type { OutputType, User } from "../types";

interface AuthResponse {
  token: string;
  user: User;
}

export const authService = {
  register: (name: string, email: string, password: string) =>
    api<AuthResponse>("/auth/register", { method: "POST", body: { name, email, password } }),

  login: (email: string, password: string) =>
    api<AuthResponse>("/auth/login", { method: "POST", body: { email, password } }),

  me: () => api<{ user: User }>("/auth/me"),

  update: (patch: { name?: string; preferredLanguage?: string; preferredOutputs?: OutputType[] }) =>
    api<{ user: User }>("/auth/me", { method: "PATCH", body: patch }),

  deleteAccount: () => api<void>("/auth/me", { method: "DELETE" }),
};
