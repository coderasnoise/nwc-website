import { writeFileSync } from 'node:fs';
import { redirectRules, vercelJson } from '../src/lib/redirects.ts';
writeFileSync('public/_redirects', redirectRules());
writeFileSync('vercel.json', vercelJson());
console.log('public/_redirects and vercel.json written');
