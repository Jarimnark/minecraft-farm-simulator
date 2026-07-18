import { defineConfig } from 'vite';

export default defineConfig({
  // Relative base so the built site works on GitHub Pages project URLs.
  base: './',
  build: {
    outDir: '../dist',
    emptyOutDir: true,
  },
});
