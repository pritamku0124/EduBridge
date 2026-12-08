// Entry point of the backend. Wires security -> API routes -> built website -> error handler.
import fs from "fs";
import path from "path";
import express from "express";
import helmet from "helmet";
import { aiModeSummary, env } from "./config/env";
import { apiRouter } from "./routes";
import { errorHandler } from "./middleware/errorHandler";

const app = express();
if (env.trustProxy) app.set("trust proxy", env.trustProxy); // see TRUST_PROXY in config/env.ts

// Security headers. The Content-Security-Policy says which sources the page may load from.
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        "default-src": ["'self'"],
        "script-src": ["'self'"],
        "style-src": ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"], // React/Recharts use inline styles
        "font-src": ["'self'", "https://fonts.gstatic.com"],
        "img-src": ["'self'", "data:", "blob:"], // blob: = image previews on the upload page
        "connect-src": ["'self'"],
        // OFF on purpose: it would force https, which breaks phones opening http://192.168.x.x
        "upgrade-insecure-requests": null,
      },
    },
  }),
);

app.use(express.json({ limit: "2mb" })); // parse JSON request bodies (max 2 MB)

app.use("/api", apiRouter);

// Production: serve the built React app (npm run build). Any non-API GET returns index.html,
// so refreshing /library or /studio/123 works (React Router then shows the right page).
const FRONTEND_DIST = path.resolve(__dirname, "../../frontend/dist");
const INDEX_HTML = path.join(FRONTEND_DIST, "index.html");
if (fs.existsSync(INDEX_HTML)) {
  app.use(express.static(FRONTEND_DIST, { index: false, maxAge: "7d", immutable: true }));
  app.use((req, res, next) => {
    if (req.method !== "GET" || req.path.startsWith("/api")) return next();
    res.setHeader("Cache-Control", "no-cache"); // always fetch the latest index.html
    res.sendFile(INDEX_HTML);
  });
}

app.use(errorHandler); // must be registered LAST

app.listen(env.port, env.host, () => {
  console.log(`EduBridge API running on http://localhost:${env.port}`);
  if (fs.existsSync(INDEX_HTML)) console.log(`Website (production build) on http://localhost:${env.port}`);
  console.log(aiModeSummary());
});
