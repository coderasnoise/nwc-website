import { site } from '../config/site';

export function GET() {
  // Content-Signal (contentsignals.org): search results yes, AI model training no. Change here if the clinic decides otherwise.
  const body = `User-agent: *\nContent-Signal: search=yes, ai-train=no\nAllow: /\nDisallow: /admin/\n\nSitemap: ${site.url}/sitemap.xml\nSitemap: ${site.url}/sitemap-index.xml\n`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
