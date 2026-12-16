import { site } from '../config/site';

// Public English pages an in-browser agent may open. Read-only data only.
export const AGENT_PAGES = [
  { path: '/', title: 'Home' },
  { path: '/doctor/', title: 'About Dr. Tolga Aksan' },
  { path: '/procedures/', title: 'Procedures' },
  { path: '/results/', title: 'Results' },
  { path: '/journey/', title: 'Patient journey' },
  { path: '/reviews/', title: 'Patient reviews' },
  { path: '/clinic/', title: 'The clinic' },
  { path: '/team/', title: 'Our team' },
  { path: '/blog/', title: 'Blog' },
  { path: '/contact/', title: 'Contact form' },
  { path: '/privacy/', title: 'Privacy' },
  { path: '/terms/', title: 'Terms and medical disclaimer' },
];

export function webmcpData() {
  return {
    clinic: {
      name: site.name,
      doctor: site.doctor.name,
      doctorTitle: site.doctor.title.en,
      phone: site.phoneDisplay,
      whatsapp: `https://wa.me/${site.whatsappNumber}`,
      address: site.address,
      map: site.mapUrl,
      website: site.url,
      note: 'No prices are published. Contact is by WhatsApp or the contact form.',
    },
    pages: AGENT_PAGES,
  };
}

// Registers read-only / navigation-only WebMCP tools. Nothing here submits a form or sends data.
export function webmcpScript(): string {
  return `(function(d){
  var mc = navigator.modelContext;
  if (!mc || typeof mc.registerTool !== 'function') return;
  var text = function (v) { return { content: [{ type: 'text', text: typeof v === 'string' ? v : JSON.stringify(v) }] }; };
  var paths = d.pages.map(function (p) { return p.path; });
  var tools = [
    { name: 'get_clinic_info', description: 'Get North Western Clinic contact details: doctor, phone, WhatsApp link, address and map link. Read-only.',
      inputSchema: { type: 'object', properties: {} }, annotations: { readOnlyHint: true },
      execute: function () { return Promise.resolve(text(d.clinic)); } },
    { name: 'list_pages', description: 'List the public pages of this website with their paths. Read-only.',
      inputSchema: { type: 'object', properties: {} }, annotations: { readOnlyHint: true },
      execute: function () { return Promise.resolve(text(d.pages)); } },
    { name: 'open_page', description: 'Navigate the browser to one of the public pages of this website. Does not submit anything.',
      inputSchema: { type: 'object', properties: { path: { type: 'string', enum: paths, description: 'Page path from list_pages' } }, required: ['path'] },
      execute: function (a) {
        var p = a && a.path;
        if (paths.indexOf(p) === -1) return Promise.resolve(text('Unknown page. Use list_pages.'));
        location.assign(p);
        return Promise.resolve(text('Opening ' + p));
      } }
  ];
  tools.forEach(function (t) { try { mc.registerTool(t); } catch (e) {} });
})(`;
}
