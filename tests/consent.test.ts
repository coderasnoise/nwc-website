import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

const read = (f: string) => readFileSync(`dist/${f}`, 'utf8');

describe('analytics consent', () => {
  for (const f of ['index.html', 'contact/index.html']) {
    it(`${f}: banner present, Clarity not loaded before consent`, () => {
      const h = read(f);
      expect(h).toContain('id="cookie-banner"');
      expect(h).toContain('data-clarity-id="zuxz4fy8a0"');
      expect(h).not.toMatch(/<script[^>]+src="[^"]*clarity/);
      expect(h).toContain('data-cookie-settings');
    });
  }
  it('contact form is masked in Clarity recordings', () => {
    expect(read('contact/index.html')).toMatch(/<form[^>]*data-clarity-mask="True"/);
  });
});
