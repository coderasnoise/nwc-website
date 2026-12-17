import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

const page = (p: string) => readFileSync(`dist/${p}index.html`, 'utf8');
const h1s = (h: string) => (h.match(/<h1[\s>]/g) ?? []).length;

describe.each([
  ['en', ''],
] as const)('home (%s)', (lang, dir) => {
  const html = page(dir);
  it('has one h1 and a whatsapp link', () => {
    expect(h1s(html)).toBe(1);
    expect(html).toContain('wa.me/905421548578');
  });
  it('lists procedures without linking to per-procedure pages or anchors', () => {
    expect(html).toContain('href="/procedures/"');
    expect(html).not.toMatch(/href="\/procedures\/[^"]+"/);
  });
  it('shows only 5 face and 5 body procedures', () => {
    const titles = html.slice(html.indexOf('What Dr. Aksan')).match(/font-display text-2xl">/g) ?? [];
    expect(titles).toHaveLength(10);
    expect(html).toContain('All procedures');
    expect(html).not.toContain('Inner thigh');
  });
  it('has no prices or forms', () => {
    expect(html).not.toMatch(/<form|<input|€|\$\d|£|\bprice\b|\bfiyat\b/i);
  });
  it('sets the language', () => {
    expect(html).toContain(`<html lang="${lang}"`);
  });
});
