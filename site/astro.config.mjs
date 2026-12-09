import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://blackfault.com',
  output: 'static',
  build: { inlineStylesheets: 'never' },
});
