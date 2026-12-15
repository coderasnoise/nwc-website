import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync } from 'node:fs';

const read = (p: string) => readFileSync(`dist/${p}`, 'utf8');

describe('agent readiness', () => {
  it('publishes sitemap.xml with the public pages', () => {
    const xml = read('sitemap.xml');
    for (const p of ['/', '/doctor/', '/procedures/', '/contact/', '/privacy/', '/terms/'])
      expect(xml).toContain(`<loc>https://northwesternclinic.com${p}</loc>`);
  });
  it('sitemap.xml has a lastmod for every url', () => {
    const xml = read('sitemap.xml');
    expect((xml.match(/<loc>/g) ?? []).length).toBe((xml.match(/<lastmod>\d{4}-\d\d-\d\d/g) ?? []).length);
  });
  it('robots.txt declares Sitemap and Content-Signal', () => {
    const r = read('robots.txt');
    expect(r).toMatch(/^Sitemap: https:\/\/northwesternclinic\.com\/sitemap\.xml$/m);
    expect(r).toMatch(/^Content-Signal: search=yes, ai-train=no$/m);
  });
  it('registers read-only WebMCP tools and annotates the contact form without auto-submit', () => {
    const home = read('index.html');
    expect(home).toContain('modelContext');
    expect(home).toContain('registerTool');
    expect(home).not.toMatch(/\.submit\(|requestSubmit/);
    const contact = read('contact/index.html');
    expect(contact).toMatch(/<form[^>]*toolname="contact_clinic"[^>]*tooldescription=/);
    expect(contact).not.toContain('toolautosubmit');
  });
  it('server card is valid JSON and claims no endpoint', () => {
    const card = JSON.parse(read('.well-known/mcp/server-card.json'));
    expect(card.serverInfo.name).toBeTruthy();
    expect(card.serverInfo.version).toBeTruthy();
    expect(JSON.stringify(card)).not.toMatch(/"(endpoint|url)"/);
  });
  it('home JSON-LD has organization type and sameAs', () => {
    const html = read('index.html');
    expect(html).toContain('"Organization"');
    expect(html).toContain('"sameAs":["https://www.instagram.com/');
  });
  it('every page has a Markdown alternate and file', () => {
    expect(read('index.html')).toContain('<link rel="alternate" type="text/markdown" href="/index.md"');
    expect(existsSync('dist/doctor/index.md')).toBe(true);
    expect(read('index.md')).toMatch(/^# /m);
  });
  it('home links about, contact and legal pages', () => {
    const html = read('index.html');
    expect(html).toContain('href="/about/"');
    for (const h of ['/doctor/', '/contact/', '/privacy/', '/terms/']) expect(html).toContain(`href="${h}"`);
    expect(html).toMatch(/>About</);
  });
});
