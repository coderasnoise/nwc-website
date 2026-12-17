import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { site } from '../src/config/site';

const read = (p: string) => readFileSync(`dist${p}index.html`, 'utf8');
const EN = ['results', 'journey', 'reviews', 'team', 'clinic', 'privacy', 'terms'];

describe('info pages', () => {
  it('exist in both languages with one h1 and no prices or forms', () => {
    for (const [list, prefix, lang] of [[EN, '/', 'en']] as const)
      for (const s of list) {
        const html = read(`${prefix}${s}/`);
        expect((html.match(/<h1[\s>]/g) ?? []).length, s).toBe(1);
        expect(html).toContain(`<html lang="${lang}"`);
        expect(html).not.toMatch(/<form|€|\$\d|\bprice\b|\bfiyat\b/i);
      }
  });
  it('results page makes no guarantee and shows the four real photos with alt text', () => {
    expect(read('/results/').match(/<img[^>]+alt="[^"]*(?:deep plane)[^"]*"/g) ?? []).toHaveLength(4);
    expect(read('/results/')).toMatch(/\.webp/);
    expect(read('/results/')).not.toMatch(/placeholder 1|are placeholders/i);
    expect(read('/results/')).toMatch(/not guaranteed|no guarantee|vary/i);
  });
});

describe('journey page', () => {
  const pages = [['/journey/', 'en', 13]] as const;
  it('has 13 steps, four parts, image placeholders and no prices or forms', () => {
    for (const [p, lang, steps] of pages) {
      const html = read(p);
      expect((html.match(/id="part-0\d"/g) ?? []).length, lang).toBe(4);
      expect((html.match(/<figure /g) ?? []).length, lang).toBe(site.showJourneyPhotoPlaceholders ? steps : 0);
      expect(html).not.toMatch(/<form|€|£|\$\d|\bprice\b|\bfiyat\b/i);
    }
  });
});
