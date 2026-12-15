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
  for (const [lang, path] of [['en', '/procedures/'], ['tr', '/tr/islemler/']] as const) {
    it(`${lang}: one h1, every procedure inline, no forms or prices`, () => {
      const html = read(path);
      expect(h1s(html), path).toBe(1);
      expect(html).toContain(`<html lang="${lang}"`);
      for (const slug of PROCEDURE_ORDER) expect(html).toContain(`id="${slug}"`);
      expect(html).not.toMatch(/<form|€|\$\d|\bprice\b|\bfiyat\b/i);
    });
  }
  it('whatsapp text names the procedure', () => {
    expect(waText(read('/procedures/'))).toContain('Lip lift');
    expect(waText(read('/tr/islemler/'))).toContain('Dudak kaldırma');
  });
  it('detail pages no longer exist, and the sitemap does not list them', () => {
    for (const slug of PROCEDURE_ORDER) {
      expect(existsSync(`dist/procedures/${slug}/index.html`)).toBe(false);
      expect(existsSync(`dist/tr/islemler/${slug}/index.html`)).toBe(false);
    }
    const sm = readdirSync('dist').filter((f) => /^sitemap-\d+\.xml$/.test(f)).map((f) => readFileSync(`dist/${f}`, 'utf8')).join('');
    expect(sm).toContain('/procedures/');
    for (const slug of PROCEDURE_ORDER) expect(sm).not.toContain(`/${slug}/`);
  });
});

describe('doctor pages', () => {
  it('mention only the Turkish board', () => {
    const en = read('/doctor/'), tr = read('/tr/doktor/');
    expect(en).toMatch(/Turkish board/i);
    expect(tr).toMatch(/board sertifika/i);
    for (const h of [en, tr]) expect(h).not.toMatch(/ISAPS|ASPS|ABPS|American Board|FRCS|EBOPRAS/);
    expect(existsSync('dist/doctor/index.html')).toBe(true);
  });
});
