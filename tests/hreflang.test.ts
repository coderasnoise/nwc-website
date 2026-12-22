import { describe, it, expect } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

function walk(d: string): string[] {
  return readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : f === 'index.html' ? [join(d, f)] : []));
}
const toPath = (url: string) => new URL(url).pathname;
const pages = walk('dist').filter((f) => !f.startsWith('dist/admin/')).map((f) => {
  const html = readFileSync(f, 'utf8');
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  return { f, path: '/' + f.replace(/^dist\//, '').replace(/index\.html$/, ''), canonical, html };
});

describe('canonical and no alternates', () => {
  it('every page has a self-referencing canonical', () => {
    for (const p of pages) {
      expect(p.canonical, p.f).toBeDefined();
      expect(toPath(p.canonical!), p.f).toBe(p.path);
    }
  });
  it('has no hreflang alternates and no /tr/ URLs (English-only site)', () => {
    for (const p of pages) {
      expect(p.html, p.f).not.toContain('hreflang');
      expect(p.path, p.f).not.toMatch(/^\/tr\//);
    }
  });
});
