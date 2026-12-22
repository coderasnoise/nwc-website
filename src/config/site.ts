export const site = {
  // Feature flags. Flip to true to switch each back on (see PR notes).
  // Photo placeholder boxes on the journey page (/journey/): turn on when the real photos are ready.
  showJourneyPhotoPlaceholders: false,
  // Blog links in the navbar, mobile menu and llms.txt. Posts come from the CMS at /admin (drafts stay hidden).
  showBlog: true,
  // Cloudflare Turnstile site key (public). Empty = no challenge on the contact form. To switch it on, put the site key here and
  // set TURNSTILE_SECRET on the host; the server then refuses any submission without a valid token.
  turnstileSiteKey: '0x4AAAAAAG8LiwonyfyGXgFx',
  name: 'North Western Clinic',
  // Microsoft Clarity project ID. Loaded only after the visitor accepts analytics (see CookieConsent.astro).
  clarityId: 'zuxz4fy8a0',
  url: 'https://northwesternclinic.com',
  logo: '/brand/logo.png', // blue, for light backgrounds
  logoWhite: '/brand/logo-white.png', // for dark backgrounds (footer)
  favicon: '/brand/favicon.png',
  instagram: { handle: 'northwesternturkey', url: 'https://www.instagram.com/northwesternturkey/' },
  doctor: {
    name: 'Dr. Tolga Aksan',
    photos: {
      hero: { src: '/brand/dr-aksan-portrait.jpg', alt: { en: 'Portrait of Dr. Tolga Aksan in a dark suit and white shirt, arms crossed' } },
      about: { src: '/brand/dr-aksan-hero.jpg', alt: { en: 'Dr. Tolga Aksan in the operating room, wearing surgical loupes with a headlight, a patterned scrub cap and a mask' } },
      doctor: { src: '/brand/dr-aksan-doctor.jpg', alt: { en: 'Dr. Tolga Aksan operating alongside a colleague' } },
    },
    title: { en: 'Plastic Surgeon' },
  },
  // To be confirmed by the clinic.
  whatsappNumber: '905421548578',
  phoneDisplay: '+90 542 154 85 78',
  // Recipient of contact form messages (set again as CONTACT_TO on the host). Not shown on the site.
  email: 'clinic@northwesternclinic.com',
  address: 'Acıbadem, Akasya AVM A2 Kule, Kat:36 Daire: 246, 34660 Üsküdar/İstanbul',
  mapUrl: 'https://maps.app.goo.gl/8krXMKcgznFEqYLK6',
  // unverified: confirm with the clinic before launch.
  stats: { operations: '9000+', years: '16', unverified: true },
  // Trustpilot TrustBox (Mini). If businessUnitId is empty a plain link badge is shown instead.
  trustpilotWidget: { businessUnitId: '6985c68452b30924cefa06ad', templateId: '53aa8807dec7e10d38f59f32', locale: { en: 'en-US' } },
  reviewLinks: {
    trustpilot: 'https://www.trustpilot.com/review/northwesternclinic.com',
    google: 'https://maps.app.goo.gl/8krXMKcgznFEqYLK6',
    aggregate: undefined as undefined | { rating: number; count: number },
  },
};
