import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { agentFiles } from './scripts/agent-files.mjs';

export default defineConfig({
  site: 'https://northwesternclinic.com',
  trailingSlash: 'always',
  build: { format: 'directory' },
  i18n: {
    defaultLocale: 'en',
    locales: ['en'],
    routing: { prefixDefaultLocale: false },
  },
  integrations: [
    // lastmod = build date: the site is rebuilt and redeployed whenever content changes.
    sitemap({ lastmod: new Date() }),
    agentFiles(),
  ],
});
