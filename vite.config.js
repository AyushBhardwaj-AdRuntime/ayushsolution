import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { studioMetadata } from "./scripts/studio-metadata.mjs";

export default defineConfig({
  plugins: [react(), studioMetadata()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: { "vendor-react": ["react", "react-dom", "react-router-dom"] },
      },
    },
  },
});
