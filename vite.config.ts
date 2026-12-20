import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwind from "@tailwindcss/vite";
export default defineConfig({
  server: { host: "127.0.0.1", port: 3000 },
  plugins: [react(), tailwind()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          charts: ["recharts"],
          validation: ["zod"],
          framework: ["react", "react-dom", "react-router-dom"],
        },
      },
    },
  },
});
