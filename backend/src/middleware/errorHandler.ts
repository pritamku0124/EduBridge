// Last stop for every error. Converts it into a friendly JSON message and
// never leaks stack traces or internal details to the browser.
import type { ErrorRequestHandler } from "express";
import { ZodError } from "zod";
import { MulterError } from "multer";
import { HttpError } from "../utils/httpError";

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof MulterError) {
    const message = err.code === "LIMIT_FILE_SIZE" ? "That file is larger than 10 MB. Please upload a smaller file." : "Please upload one file at a time.";
    res.status(400).json({ error: message });
    return;
  }
  if (err instanceof ZodError) {
    res.status(400).json({ error: err.issues[0]?.message ?? "Some details are missing or invalid." });
    return;
  }
  if (err instanceof HttpError) {
    res.status(err.status).json({ error: err.message });
    return;
  }
  // Errors from Express itself, e.g. malformed JSON or a body that is too large
  const status = typeof err?.status === "number" ? err.status : 500;
  if (status < 500) {
    res.status(status).json({ error: err.type === "entity.too.large" ? "That request is too large." : "The request could not be understood." });
    return;
  }
  console.error(err);
  res.status(500).json({ error: "Something went wrong on our side. Please try again." });
};
