import type { Lang } from '../i18n';

export const PROCEDURE_ORDER = [
  'deep-plane-facelift',
  'necklift',
  'temporal-lift',
  'upper-eyelid',
  'lower-eyelid',
  'browlift',
  'lip-lift',
  'fat-transfer',
  'rhinoplasty',
  'earlobe-reduction',
  'forehead-reduction',
  'chin-implant',
  'buccal-fat-removal',
  'tummy-tuck',
  'lipo-360',
  'breast-augmentation',
  'breast-lift',
  'breast-lift-with-implants',
  'breast-reduction',
  'breast-implant-exchange-or-removal',
  'bbl',
  'arm-lift',
  'inner-thigh-lift',
  'body-surgery',
] as const;

export function diffSlugs(en: string[], tr: string[]): void {
  const missingTr = en.filter((s) => !tr.includes(s));
  const missingEn = tr.filter((s) => !en.includes(s));
  if (missingTr.length) throw new Error(`Missing TR: ${missingTr.join(', ')}`);
  if (missingEn.length) throw new Error(`Missing EN: ${missingEn.join(', ')}`);
}

export function sortBySlugOrder<T extends { slug: string }>(items: T[]): T[] {
  const rank = (s: string) => {
    const i = (PROCEDURE_ORDER as readonly string[]).indexOf(s);
    return i === -1 ? 999 : i;
  };
  return [...items].sort((a, b) => rank(a.slug) - rank(b.slug));
}

/** Procedures no longer have their own pages: this is the anchor on the procedures page. */
export function procedurePath(lang: Lang, slug: string): string {
  return `${proceduresIndexPath(lang)}#${slug}`;
}

/** Former detail-page paths (no trailing slash), now redirected to the procedures page. */
export function removedDetailPaths(): [string, string][] {
  return PROCEDURE_ORDER.map((slug) => [`/procedures/${slug}`, '/procedures/'] as [string, string]);
}

export function proceduresIndexPath(lang: Lang): string {
  return lang === 'en' ? '/procedures/' : '/tr/islemler/';
}
