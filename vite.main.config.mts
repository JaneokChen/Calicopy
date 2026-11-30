import { defineConfig } from "vite";
import path from "node:path";

// https://vitejs.dev/config
export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "src"),
    },
  },
  build: {
    rolldownOptions: {
      // node:sqlite is not in Vite's builtin list yet, so it must stay external
      // or the main process bundle gets a browser stub that throws on access.
      external: ["node:sqlite", "@crosscopy/clipboard", "robotjs"],
    },
  },
});
