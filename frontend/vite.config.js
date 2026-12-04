// frontend/vite.config.js
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const target = process.env.VITE_PROXY_TARGET || "http://localhost:8000";

export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    port: 5173,
    proxy: {
      // Forward all /api calls to Django dev server
      '/api': {
        target,
        changeOrigin: true,
        secure: false,
      },
      // if you serve static files from Django in dev:
      '/static': {
        target,
        changeOrigin: true,
        secure: false,
      },
    },
  },
});
