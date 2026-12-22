import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';

describe('blog CMS (Decap)', () => {
  const cfg = readFileSync('dist/admin/config.yml', 'utf8');
  it('admin page is noindex and not allowed in robots.txt', () => {
    expect(readFileSync('dist/admin/index.html', 'utf8')).toContain('noindex');
    expect(readFileSync('src/pages/robots.txt.ts', 'utf8')).toContain('Disallow: /admin/');
  });
  it('edits only the EN blog folder with the editorial workflow', () => {
    expect(cfg).toContain('folder: src/content/blog/en');
    expect(cfg).toContain('publish_mode: editorial_workflow');
    expect(cfg).not.toContain('blog/tr');
  });
  it('every blog frontmatter field the schema reads is editable in the panel', () => {
    for (const f of ['title', 'description', 'date', 'updated', 'author', 'image', 'imageAlt', 'draft', 'body']) {
      expect(cfg, f).toMatch(new RegExp(`name: ${f}\\b`));
    }
  });
  it('no secrets in the repo and an upload folder exists', () => {
    expect(readdirSync('public')).toContain('uploads');
    expect(readFileSync('api/callback.ts', 'utf8')).not.toMatch(/gho_|client_secret: ['"]/);
  });
});
