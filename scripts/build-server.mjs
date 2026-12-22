// Compiles the contact handler (TypeScript) to plain JS so server.mjs runs on any Node version Hostinger offers.
// contact.ts imports ./countries, so both files are compiled and the import gets an explicit .mjs extension
// (Node ESM does not resolve extensionless relative imports).
import { readFileSync, writeFileSync, mkdirSync, existsSync, rmSync } from 'node:fs';
import ts from 'typescript';

const compilerOptions = { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 };
mkdirSync('server', { recursive: true });

for (const name of ['countries', 'contact', 'instagram', 'oauth']) {
  const src = readFileSync(`src/lib/${name}.ts`, 'utf8');
  const { outputText } = ts.transpileModule(src, { compilerOptions });
  const out = outputText.replace(/(from\s+['"])(\.\/[\w-]+)(['"])/g, '$1$2.mjs$3');
  writeFileSync(`server/${name}.mjs`, out);
  console.log(`server/${name}.mjs written`);
}

// The legacy redirect list is only for server.mjs: move it out of the public dist/ folder so it is not downloadable.
if (existsSync('dist/_redirects')) {
  writeFileSync('server/redirects.txt', readFileSync('dist/_redirects'));
  rmSync('dist/_redirects');
  console.log('dist/_redirects moved to server/redirects.txt');
}
