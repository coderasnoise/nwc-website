import { describe, it, expect } from 'vitest';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { redirectRules } from '../src/lib/redirects';

function walk(d: string): string[] {
  return readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : f === 'index.html' ? [join(d, f)] : []));
}
const pages = walk('dist').filter((f) => !f.startsWith('dist/admin/')).map((f) => [f, readFileSync(f, 'utf8')] as const);

describe('redirect rules file', () => {
  const rules = redirectRules().split('\n').filter((l) => l && !l.startsWith('#')).map((l) => l.split(' '));
  it('has no rule that redirects to itself', () => {
    for (const [from, to] of rules) expect(from, `${from} -> ${to}`).not.toBe(to);
  });
  it('emitted public/_redirects matches the generator', () => {
    expect(readFileSync('public/_redirects', 'utf8')).toBe(redirectRules());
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
    expect(robots).not.toMatch(/Disallow: \/\s*$/m);
    expect(robots).toContain('Sitemap: https://northwesternclinic.com/sitemap.xml');
    expect(robots).toContain('Content-Signal: search=yes, ai-train=no');
  });
});

describe('blog', () => {
  it('index is built, linked in the nav, and placeholder drafts are not published', () => {
    expect(existsSync('dist/blog/index.html')).toBe(true);
    expect(readFileSync('dist/index.html', 'utf8')).toContain('href="/blog/"');
    expect(existsSync('dist/blog/welcome-sample/index.html')).toBe(false);
    expect(existsSync('dist/blog/what-to-bring-sample/index.html')).toBe(false);
    expect(readFileSync('dist/sitemap-0.xml', 'utf8')).toContain('/blog/');
  });
  it('topic tabs stay real links and the page ships the in-place filter', () => {
    const html = readFileSync('dist/blog/index.html', 'utf8');
    expect(html).toContain('data-blog-list');
    expect(html).toMatch(/<a href="\/blog\/topic\/facelift-and-neck\/"[^>]*data-topic="facelift-and-neck"/);
  });
  it('topic pages exist only for topics with a published post, and are in the sitemap', () => {
    expect(existsSync('dist/blog/topic/surgery-in-turkey/index.html')).toBe(true);
    expect(existsSync('dist/blog/topic/facelift-and-neck/index.html')).toBe(true);
    expect(existsSync('dist/blog/topic/preparation-and-recovery/index.html')).toBe(false);
    expect(readFileSync('dist/sitemap-0.xml', 'utf8')).toContain('/blog/topic/surgery-in-turkey/');
    expect(readFileSync('dist/blog/index.html', 'utf8')).toContain('href="/blog/topic/facelift-and-neck/"');
  });
});
