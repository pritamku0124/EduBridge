// Rate limits: how many requests are allowed in a time window.
//  • Login: stops someone from guessing a password thousands of times.
//  • AI generation: stops one account from burning the whole AI quota.
import { ipKeyGenerator, rateLimit } from "express-rate-limit";

const tooMany = (message: string) => ({ error: message });

/**
 * 10 FAILED login attempts per 15 minutes, per email address AND network address.
 * Only failures count, so many judges can share the demo login. Keying by both means someone
 * spamming wrong passwords for an account locks out only themselves, not its real owner.
 */
export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  keyGenerator: (req) => `login:${String(req.body?.email ?? "").trim().toLowerCase()}:${ipKeyGenerator(req.ip ?? "")}`,
  message: tooMany("Too many login attempts. Please wait 15 minutes and try again."),
});

/** 20 new accounts per hour from one network address. */
export const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 20,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: tooMany("Too many accounts created from this network. Please try again later."),
});

/** 30 AI generations / retries per 10 minutes for each logged-in student. */
export const aiLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: 30,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  keyGenerator: (req) => `ai:${req.userId ?? ipKeyGenerator(req.ip ?? "")}`,
  message: tooMany("You've generated a lot in a short time. Please take a short break and try again in a few minutes."),
});
