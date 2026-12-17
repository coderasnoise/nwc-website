import { describe, it, expect } from 'vitest';
import { resolveLegacyPath, redirectRules } from '../src/lib/redirects';

describe('resolveLegacyPath', () => {
  it('keeps /about and /team pointing to the doctor page', () => {
    expect(resolveLegacyPath('/about/')).toBe('/doctor/');
    expect(resolveLegacyPath('/Team')).toBe('/doctor/');
  });
  it('no longer redirects old WordPress URLs', () => {
    for (const p of ['/plasticsurgery/liposuction/', '/doctors/dr-tolga-aksan/', '/patient-guide/', '/prices/', '/sv/', '/about-us/', '/faq/', '/before-after/', '/other-treatments/hair-transplant/fue/'])
      expect(resolveLegacyPath(p), p).toBeNull();
  });
  it('returns null for unknown and for already-valid paths', () => {
    expect(resolveLegacyPath('/totally/unknown/')).toBeNull();
    expect(resolveLegacyPath('/procedures/')).toBeNull();
  });
  it('sends removed procedure detail URLs to the procedures page', () => {
    expect(resolveLegacyPath('/procedures/lip-lift/')).toBe('/procedures/');
    expect(redirectRules()).toContain('/procedures/lip-lift /procedures/ 301');
  });
  it('generates rules with both slash variants for /team and no old WordPress rules', () => {
    const rules = redirectRules();
    expect(rules).toContain('/team /doctor/ 301');
    expect(rules).toContain('/team/ /doctor/ 301');
    expect(rules).not.toContain('/plasticsurgery');
    expect(rules).not.toContain('/sv');
  });
});
