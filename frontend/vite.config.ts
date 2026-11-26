import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // host: true = listen on all network interfaces, so a phone on the same
    // Wi-Fi can open http://<laptop-ip>:5173
    host: true,
    port: 5173,
    // Any request starting with /api is forwarded to the backend.
    // The phone never needs to know where the backend is.
    proxy: {
      "/api": "http://localhost:4000",
    },
  },
});
