import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { PROCEDURE_ORDER } from '../src/lib/procedure-meta';

const read = (p: string) => readFileSync(`dist${p}index.html`, 'utf8');
const h1s = (h: string) => (h.match(/<h1[\s>]/g) ?? []).length;
const waTexts = (h: string) =>
  [...h.matchAll(/href="(https:\/\/wa\.me\/[^"]+)"/g)].map(
    (m) => new URL(m[1].replaceAll('&amp;', '&')).searchParams.get('text') ?? '',
  );
const waText = (h: string) => waTexts(h).join(' | ');

describe('procedures page', () => {
  it('has one h1, shows every procedure inline, no forms or prices', () => {
    const html = read('/procedures/');
    expect(h1s(html)).toBe(1);
    expect(html).toContain('<html lang="en"');
    for (const slug of PROCEDURE_ORDER) expect(html).toContain(`id="${slug}"`);
    expect(html).not.toMatch(/<form|€|\$\d|\bprice\b|\bfiyat\b/i);
  });
  it('whatsapp text names the procedure', () => {
    expect(waText(read('/procedures/'))).toContain('Lip lift');
  });
  it('detail pages no longer exist, and the sitemap does not list them', () => {
    for (const slug of PROCEDURE_ORDER) expect(existsSync(`dist/procedures/${slug}/index.html`)).toBe(false);
    const sm = readdirSync('dist').filter((f) => /^sitemap-\d+\.xml$/.test(f)).map((f) => readFileSync(`dist/${f}`, 'utf8')).join('');
    expect(sm).toContain('/procedures/');
    for (const slug of PROCEDURE_ORDER) expect(sm).not.toContain(`/procedures/${slug}/`);
  });
});

describe('doctor pages', () => {
  it('make no credential or board claims', () => {
    const en = read('/doctor/');
    for (const h of [en]) expect(h).not.toMatch(/board|ISAPS|ASPS|ABPS|FRCS|EBOPRAS|sertifika/i);
    expect(existsSync('dist/doctor/index.html')).toBe(true);
  });
});
