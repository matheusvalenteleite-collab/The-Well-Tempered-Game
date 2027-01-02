import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";

// The Atlas's LISTEN tab (docs/catalogue/atlas/listen/): the game's listen mode as one page with one script, every piece inside
// (no pieces-split; chunks kept under the artifact's 16 MB a file), its samples and recordings from the packs beside it (src/workshop/atlas-listen/assets.ts).
export default defineConfig({
  base: "./",
  plugins: [react()],
  json: { stringify: true },
  publicDir: false,
  build: {
    outDir: "docs/catalogue/atlas/listen",
    emptyOutDir: true,
    assetsInlineLimit: 0,
    rollupOptions: {
      input: fileURLToPath(new URL("./atlas-listen.html", import.meta.url)),
      output: { entryFileNames: "listen.js", chunkFileNames: "chunks/[name]-[hash].js", assetFileNames: "[name][extname]" },
    },
  },
});
