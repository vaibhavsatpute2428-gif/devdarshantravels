import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// The site's public address. Change this only if the domain changes.
export default defineConfig({
  site: 'https://devdarshan.vip',
  trailingSlash: 'always',
  build: { format: 'directory' },
  integrations: [sitemap()],
});
