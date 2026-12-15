// Compiles the contact handler (TypeScript) to plain JS so server.mjs runs on any Node version Hostinger offers.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import ts from 'typescript';

const src = readFileSync('src/lib/contact.ts', 'utf8');
const { outputText } = ts.transpileModule(src, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
});
mkdirSync('server', { recursive: true });
writeFileSync('server/contact.mjs', outputText);
console.log('server/contact.mjs written');
