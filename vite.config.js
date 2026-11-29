import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const quizSecurity = fileURLToPath(new URL("./server/security.js", import.meta.url));

// Build is configurable via env vars so the same source can be deployed to:
//  - Netlify (sub-path /quiz/ alongside SNB landing): VITE_BASE=/quiz/ VITE_OUT_DIR=docs/quiz
//  - Fly.io / Docker (root path, served by Express):  VITE_BASE=/ VITE_OUT_DIR=dist
//  - Local dev: defaults to /quiz/ + docs/quiz to mirror Netlify behavior
export default defineConfig({
  plugins: [react()],
  // Bundle the shared CommonJS helper for the dev server and production.
  resolve: { alias: { "quiz-security": quizSecurity } },
  optimizeDeps: { include: ["quiz-security"] },
  base: process.env.VITE_BASE || "/quiz/",
  build: {
    commonjsOptions: { include: [/node_modules/, quizSecurity] },
    outDir: process.env.VITE_OUT_DIR || "docs/quiz",
    emptyOutDir: true,
  },
  server: {
    port: 3000,
    proxy: {
      "/api": {
        target: "http://localhost:3001",
        changeOrigin: true,
      },
    },
  },
});
