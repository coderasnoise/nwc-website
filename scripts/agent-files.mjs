// Astro integration: after the build it writes
//  - dist/sitemap.xml (same URLs as @astrojs/sitemap, at the path crawlers expect first)
//  - an index.md next to every index.html (Markdown version of <main>), served by server.mjs for `Accept: text/markdown`
import { readFileSync, writeFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import TurndownService from 'turndown';

const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : f === 'index.html' ? [join(d, f)] : []));
const decode = (s) => s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&#x27;/g, "'");

export function htmlToMarkdown(html) {
  const title = decode((html.match(/<title>([\s\S]*?)<\/title>/) ?? [])[1] ?? '').trim();
  const canonical = (html.match(/<link rel="canonical" href="([^"]+)"/) ?? [])[1];
  const main = (html.match(/<main[^>]*>([\s\S]*)<\/main>/) ?? [])[1] ?? '';
  const td = new TurndownService({ headingStyle: 'atx', bulletListMarker: '-', codeBlockStyle: 'fenced' });
  td.remove(['script', 'style', 'svg', 'noscript', 'iframe', 'video', 'button', 'input', 'textarea', 'select']);
  const body = td.turndown(main).replace(/\n{3,}/g, '\n\n').trim();
  return `${title ? `<!-- ${title} -->\n` : ''}${canonical ? `<!-- canonical: ${canonical} -->\n\n` : '\n'}${body}\n`;
}

export function agentFiles() {
  return {
    name: 'agent-files',
    hooks: {
      'astro:build:done': ({ dir, logger }) => {
        const dist = fileURLToPath(dir);
        const chunk = join(dist, 'sitemap-0.xml');
        if (existsSync(chunk)) writeFileSync(join(dist, 'sitemap.xml'), readFileSync(chunk, 'utf8'));
        else logger.warn('sitemap-0.xml not found, sitemap.xml not written');
        let n = 0;
        for (const f of walk(dist)) {
          writeFileSync(f.replace(/index\.html$/, 'index.md'), htmlToMarkdown(readFileSync(f, 'utf8')));
          n++;
        }
        logger.info(`sitemap.xml and ${n} index.md files written`);
      },
    },
  };
}
