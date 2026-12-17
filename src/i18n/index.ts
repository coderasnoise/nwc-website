import en from './en.json';

export type Lang = 'en';
export const LANGS: Lang[] = ['en'];
const dict: Record<Lang, Record<string, string>> = { en };

export function localePath(_lang: Lang, path: string): string {
  const p = path.startsWith('/') ? path : `/${path}`;
  return p.endsWith('/') ? p : `${p}/`;
}

export function t(lang: Lang, key: string, vars: Record<string, string> = {}): string {
  const value = dict[lang][key];
  if (value === undefined) throw new Error(`Missing i18n key "${key}" for "${lang}"`);
  return Object.entries(vars).reduce((s, [k, v]) => s.replaceAll(`{${k}}`, v), value);
}
