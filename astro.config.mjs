import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { readdirSync } from 'node:fs';
import { agentFiles } from './scripts/agent-files.mjs';
import { diffSlugs } from './src/lib/procedure-meta.ts';

const parityCheck = {
  name: 'procedure-parity',
  hooks: {
    'astro:build:start': () => {
      const ls = (l) => readdirSync(`src/content/procedures/${l}`).filter((f) => f.endsWith('.md')).map((f) => f.replace('.md', ''));
      diffSlugs(ls('en'), ls('tr'));
    },
  },
};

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
    parityCheck,
    // lastmod = build date: the site is rebuilt and redeployed whenever content changes.
    sitemap({ lastmod: new Date() }),
    agentFiles(),
  ],
});
