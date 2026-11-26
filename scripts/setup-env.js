// Creates backend/.env from backend/.env.example on a fresh computer, with a random JWT_SECRET.
// Does nothing if backend/.env already exists (your keys are never overwritten).
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const backend = path.join(__dirname, "..", "backend");
const envFile = path.join(backend, ".env");
const example = path.join(backend, ".env.example");

if (fs.existsSync(envFile)) {
  console.log("backend/.env already exists - left unchanged.");
} else {
  const secret = crypto.randomBytes(48).toString("hex");
  const text = fs.readFileSync(example, "utf8").replace(/^JWT_SECRET=.*$/m, `JWT_SECRET="${secret}"`);
  fs.writeFileSync(envFile, text); // UTF-8 without BOM
  console.log("Created backend/.env with a new random JWT_SECRET. Add GEMINI_API_KEY to enable AI.");
}
