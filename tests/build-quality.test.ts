import { describe, it, expect } from 'vitest';
import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import { join } from 'node:path';

function walk(d: string): string[] {
  return readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : f.endsWith('.html') ? [join(d, f)] : []));
}
const files = walk('dist').filter((f) => !f.startsWith('dist/admin/'));
const htmls = files.map((f) => [f, readFileSync(f, 'utf8')] as const);

describe('build quality', () => {
  it('builds the expected number of pages', () => expect(files.length).toBeGreaterThanOrEqual(11));
  it('every page has lang, one h1, a title and a description', () => {
    for (const [f, h] of htmls) {
      expect(h, f).toMatch(/<html lang="en"/);
      expect((h.match(/<h1[\s>]/g) ?? []).length, f).toBe(1);
      expect(h, f).toMatch(/<title>[^<]{5,}<\/title>/);
      expect(h, f).toMatch(/<meta name="description" content="[^"]{20,}/);
    }
  });
  it('titles are unique', () => {
    const titles = htmls.map(([, h]) => h.match(/<title>([^<]*)<\/title>/)![1]);
    expect(new Set(titles).size).toBe(titles.length);
  });
  it('every img has alt, width and height', () => {
    for (const [f, h] of htmls)
      for (const [tag] of h.matchAll(/<img\b[^>]*>/g)) {
        expect(tag, f).toMatch(/\balt=/);
        expect(tag, f).toMatch(/\bwidth=/);
        expect(tag, f).toMatch(/\bheight=/);
      }
  });
  it('loads no third-party scripts (except Trustpilot and Cloudflare Turnstile) or forbidden content anywhere', () => {
    for (const [f, h] of htmls) {
      for (const [tag] of h.matchAll(/<script[^>]+src="([^"]+)"/g)) expect(tag, f).toMatch(/widget\.trustpilot\.com|challenges\.cloudflare\.com/); // Trustpilot widget and the Turnstile challenge
      expect(h, f).not.toMatch(/swedish|svenska|\/sv\//i);
      if (!/dist\/(index|contact\/index)\.html$/.test(f)) expect(h.replace(/<input[^>]*type="checkbox"[^>]*disabled[^>]*>|<input[^>]*disabled[^>]*type="checkbox"[^>]*>/g, ''), f).not.toMatch(/<form|<input/i); // markdown task lists render disabled checkboxes
      expect(h, f).not.toMatch(/dental|hair transplant|saç ekimi|obesity|gastric/i);
      expect(h, f).not.toContain('nortwestern');
    }
  });
  it('ships robots, llms.txt, redirects and sitemap', () => {
    for (const f of ['robots.txt', 'llms.txt', 'sitemap-index.xml']) expect(existsSync(`dist/${f}`), f).toBe(true);
    expect(existsSync('server/redirects.txt'), 'server/redirects.txt (moved out of dist by the build)').toBe(true);
  });
});
