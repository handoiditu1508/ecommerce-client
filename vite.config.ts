import react from "@vitejs/plugin-react";
import path from "path";
import { defineConfig } from "vite";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react({
      babel: {
        // React Compiler must run first in the Babel pipeline.
        plugins: ["babel-plugin-react-compiler"],
      },
    }),
  ],
  envDir: "environments",
  resolve: {
    alias: [
      {
        find: "@",
        replacement: path.resolve(__dirname, "./src/"),

      },
    ],
  },
  build: {
    chunkSizeWarningLimit: 1600,
  },
});
