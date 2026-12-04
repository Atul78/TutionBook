import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    host: true, // phone se laptop ke IP pe khul sake
    port: 5173,
    proxy: {
      // /api/... wali requests laptop ke backend ko forward ho jati hain
      "/api": {
        target: "http://localhost:5000",
        changeOrigin: true,
      },
    },
  },
});
