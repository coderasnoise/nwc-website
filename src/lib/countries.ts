// Country calling codes for the contact form phone selector. [ISO 3166 region, dial code]
export const COUNTRIES: Array<[string, string]> = [
  ['GB', '+44'], ['TR', '+90'], ['AL', '+355'], ['DZ', '+213'], ['AU', '+61'], ['AT', '+43'], ['AZ', '+994'], ['BH', '+973'],
  ['BE', '+32'], ['BA', '+387'], ['BG', '+359'], ['CA', '+1'], ['HR', '+385'], ['CY', '+357'], ['CZ', '+420'],
  ['DK', '+45'], ['EG', '+20'], ['FI', '+358'], ['FR', '+33'], ['GE', '+995'], ['DE', '+49'], ['GR', '+30'],
  ['HU', '+36'], ['IQ', '+964'], ['IE', '+353'], ['IL', '+972'], ['IT', '+39'], ['JO', '+962'], ['KZ', '+7'],
  ['XK', '+383'], ['KW', '+965'], ['LB', '+961'], ['LY', '+218'], ['MK', '+389'], ['ME', '+382'], ['MA', '+212'],
  ['NL', '+31'], ['NO', '+47'], ['PL', '+48'], ['PT', '+351'], ['QA', '+974'], ['RO', '+40'], ['RU', '+7'],
  ['SA', '+966'], ['RS', '+381'], ['ES', '+34'], ['SE', '+46'], ['CH', '+41'], ['SY', '+963'], ['TN', '+216'],
  ['UA', '+380'], ['AE', '+971'], ['US', '+1'],
];

export const DEFAULT_DIAL = '+44';
const DIALS = new Set(COUNTRIES.map(([, d]) => d));
export const isKnownDial = (d: string) => DIALS.has(d);

/**
 * Combine the selected country code with what was typed.
 * A number typed with its own "+" or "00" prefix wins over the selector; a national leading 0 is dropped.
 */
export function combinePhone(code: string, typed: string): string {
  const t = typed.trim();
  if (/^\+/.test(t)) return t;
  if (/^00/.test(t)) return '+' + t.slice(2).trim();
  const dial = isKnownDial(code) ? code : DEFAULT_DIAL;
  return `${dial} ${t.replace(/^0+\s*/, '')}`.trim();
}
