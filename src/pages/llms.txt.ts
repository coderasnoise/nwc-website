import { getCollection } from 'astro:content';
import { site } from '../config/site';

export async function GET() {
  const procs = (await getCollection('procedures')).filter((e) => e.id.startsWith('en/'));
  const lines = [
    `# ${site.name}`,
    '',
    `> Plastic surgery in Istanbul led by ${site.doctor.name}, a plastic surgeon. Facial rejuvenation and body contouring. Contact is through WhatsApp or the website contact form: a free online consultation, then a personal surgery plan and quote. No prices are published.`,
    '',
    '## Key pages',
    `- [Dr. Tolga Aksan](${site.url}/doctor/): surgeon profile`,
    `- [Procedures](${site.url}/procedures/): all procedures`,
    `- [Patient journey](${site.url}/journey/): how it works`,
    `- [Reviews](${site.url}/reviews/): independent reviews on Trustpilot and Google`,
    ...(site.showBlog ? [`- [Blog](${site.url}/blog/)`] : []),
    '',
    '## Procedures',
    ...procs.map((e) => `- ${e.data.title}: ${e.data.summary}`),
    '',
    '## For agents',
    `- Sitemap: ${site.url}/sitemap.xml`,
    '- Markdown version of any page: add index.md to its URL path (e.g. /doctor/index.md), or send Accept: text/markdown',
    '',
    '## Contact',
    `- WhatsApp: https://wa.me/${site.whatsappNumber}`,
    `- Contact form: ${site.url}/contact/`,
    `- Address: ${site.address}`,
    '',
  ];
  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
