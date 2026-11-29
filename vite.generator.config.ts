// The generator page (src/generator): a page of its own beside the game. Build: npx vite build -c vite.generator.config.ts;
// single file: node tools/build-generator-artifact.mjs <out.html> (the recorded instruments are published beside it).
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";

export default defineConfig({
  plugins: [react()],
  json: { stringify: true },
  base: "./",
  publicDir: false,
  build: { outDir: "dist/generator", emptyOutDir: true, rollupOptions: { input: fileURLToPath(new URL("./generator/index.html", import.meta.url)), output: { inlineDynamicImports: true } } },
});
