import { defineConfig } from 'vite';

export default defineConfig({
  // GitHub Pages serves this project from /my-day/; desktop builds use relative assets.
  base: process.env.GITHUB_PAGES === 'true' ? '/my-day/' : './'
});
