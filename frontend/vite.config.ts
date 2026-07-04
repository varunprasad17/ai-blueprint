import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// Standard Vite + React setup. Nothing custom here.
export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    port: 5173,
  },
});
