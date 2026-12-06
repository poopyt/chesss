import { defineConfig } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";

// `npm run build` writes dist/index.html: one self-contained file with every
// script, style and data table inlined. It can be opened straight from disk,
// shared as a single download, or hosted anywhere. The repository itself also
// runs unbuilt (native ES modules), which is how GitHub Pages serves it.
export default defineConfig({
  base: "./",
  plugins: [viteSingleFile({ removeViteModuleLoader: true })],
  build: {
    target: "es2020",
    outDir: "dist",
    emptyOutDir: true,
    reportCompressedSize: false,
  },
  test: {
    include: ["tests/unit/**/*.test.js"],
    environment: "node",
  },
});
