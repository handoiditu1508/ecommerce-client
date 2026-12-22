import react from "@vitejs/plugin-react";
import path from "path";
import { defineConfig } from "vite";
import mkcert from "vite-plugin-mkcert";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react({
      babel: {
        // React Compiler must run first in the Babel pipeline.
        plugins: ["babel-plugin-react-compiler"],
      },
    }),
    // for https in development; skipped under Vitest, where no dev server or certificate is needed
    ...(process.env.VITEST ? [] : [mkcert()]),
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
