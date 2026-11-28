import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  root: "website",

  plugins: [react()],

  // Caminho-base para publicação no GitHub Pages.
  base: process.env.GITHUB_ACTIONS ? "/sisagua-datavis/" : "/",

  build: {
    outDir: "dist",
    emptyOutDir: true,
  },
});
