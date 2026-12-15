import { describe, it, expect } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { redirectRules, vercelConfig, vercelJson } from '../src/lib/redirects';

function walk(d: string): string[] {
  return readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : f === 'index.html' ? [join(d, f)] : []));
}
const pages = walk('dist').map((f) => [f, readFileSync(f, 'utf8')] as const);

describe('redirect rules file', () => {
  const rules = redirectRules().split('\n').filter((l) => l && !l.startsWith('#')).map((l) => l.split(' '));
  it('has no rule that redirects to itself', () => {
    for (const [from, to] of rules) expect(from, `${from} -> ${to}`).not.toBe(to);
  });
  it('emitted public/_redirects matches the generator', () => {
    expect(readFileSync('public/_redirects', 'utf8')).toBe(redirectRules());
  });
  it('vercel.json matches the generator, all 301s, with the removed procedure pages covered', () => {
    expect(readFileSync('vercel.json', 'utf8')).toBe(vercelJson());
    const r = vercelConfig().redirects;
    expect(r.every((x) => x.permanent && x.source !== x.destination)).toBe(true);
    expect(r).toContainEqual({ source: '/procedures/lip-lift/', destination: '/procedures/', permanent: true });
    expect(r).toContainEqual({ source: '/plasticsurgery/:path*', destination: '/procedures/', permanent: true });
  });
});

describe('launch guard', () => {
  it('no page is noindex or shows a draft/review notice', () => {
    for (const [f, h] of pages) {
      expect(h, f).not.toMatch(/<meta name="robots"[^>]*noindex/);
      expect(h, f).not.toMatch(/pending professional review|profesyonel inceleme bekliyor/i);
    }
  });
  it('robots.txt allows crawling and points at the sitemap', () => {
    const robots = readFileSync('dist/robots.txt', 'utf8');
    expect(robots).not.toMatch(/Disallow: \//);
    expect(robots).toContain('Sitemap: https://northwesternclinic.com/sitemap.xml');
    expect(robots).toContain('Content-Signal: search=yes, ai-train=no');
  });
});

describe('one-language blog post', () => {
  it('EN-only post has a self canonical and no hreflang to a missing page', () => {
    const html = readFileSync('dist/blog/what-to-bring-sample/index.html', 'utf8');
    expect(html).toContain('rel="canonical" href="https://northwesternclinic.com/blog/what-to-bring-sample/"');
    expect(html).not.toContain('<link rel="alternate" hreflang="tr"');
  });
});
