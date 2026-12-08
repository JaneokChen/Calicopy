import { defineConfig, loadEnv } from "vite";
import path from "node:path";

// https://vitejs.dev/config
export default defineConfig(({ mode }) => {
  // Vite does not copy .env files into process.env, so read them explicitly.
  // Only OPENCODE_GO_* variables are loaded here; shell variables still win.
  const env = { ...loadEnv(mode, process.cwd(), "OPENCODE_GO_"), ...process.env };

  return {
    resolve: {
      alias: {
        "@": path.resolve(import.meta.dirname, "src"),
      },
    },
    define: {
      // Build-time injection for the AI feature. Keeps the key out of source control.
      __OPENCODE_GO_API_KEY__: JSON.stringify(env.OPENCODE_GO_API_KEY ?? ""),
      __OPENCODE_GO_BASE_URL__: JSON.stringify(env.OPENCODE_GO_BASE_URL ?? ""),
    },
    build: {
      rolldownOptions: {
        // node:sqlite is not in Vite's builtin list yet, so it must stay external
        // or the main process bundle gets a browser stub that throws on access.
        external: ["node:sqlite", "@crosscopy/clipboard", "robotjs"],
      },
    },
  };
});
