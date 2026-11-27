import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://mymentor.dev',
  // Every page is a folder with an index.html, and its address ends in a
  // slash, as the manuscris emails write it (https://mymentor.dev/blog/<post>/).
  trailingSlash: 'always',
  build: { format: 'directory' },
});
