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
  it('has one h1, shows names and short descriptions only, no forms or prices', () => {
    const html = read('/procedures/');
    expect(h1s(html)).toBe(1);
    expect(html).toContain('<html lang="en"');
    for (const t of ['Deep plane facelift', 'Lip lift', 'Tummy tuck']) expect(html).toContain(t);
    expect(html).not.toMatch(/Who it may suit|Recovery overview|<details|data-proc/);
    expect(html).not.toMatch(/<form|€|\$\d|\bprice\b|\bfiyat\b/i);
  });
  it('has a whatsapp link', () => {
    expect(waText(read('/procedures/')).length).toBeGreaterThan(10);
  });
  it('detail pages no longer exist, and the sitemap does not list them', () => {
    for (const slug of PROCEDURE_ORDER) expect(existsSync(`dist/procedures/${slug}/index.html`)).toBe(false);
    const sm = readdirSync('dist').filter((f) => /^sitemap-\d+\.xml$/.test(f)).map((f) => readFileSync(`dist/${f}`, 'utf8')).join('');
    expect(sm).toContain('/procedures/');
    for (const slug of PROCEDURE_ORDER) expect(sm).not.toContain(`/procedures/${slug}/`);
  });
});

describe('doctor pages', () => {
  it('shows the intro video, not a placeholder', () => {
    const html = read('/doctor/');
    expect(html).toContain('<video');
    expect(html).toContain('/video/dr-tolga-aksan-intro.mp4');
    expect(html).not.toContain('Intro video placeholder');
    expect(existsSync('dist/video/dr-tolga-aksan-intro.mp4')).toBe(true);
  });
  it('make no credential or board claims', () => {
    const en = read('/doctor/');
    for (const h of [en]) expect(h).not.toMatch(/board|ISAPS|ASPS|ABPS|FRCS|EBOPRAS|sertifika/i);
    expect(existsSync('dist/doctor/index.html')).toBe(true);
  });
});
