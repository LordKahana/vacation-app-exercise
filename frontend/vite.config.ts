import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import vue from "@vitejs/plugin-vue";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [vue(), tailwindcss()],
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  server: {
    // The browser only talks to Vite, which passes /api calls on to the backend. This avoids CORS.
    proxy: {
      "/api": {
        target: "http://localhost:8888",
        rewrite: (path) => path.replace("/api", ""),
      },
    },
  },
});
