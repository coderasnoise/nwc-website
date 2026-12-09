export const REVIEW_NOTICE = 'Draft: pending professional review';
export const REVIEW_NOTICE_TR = 'Taslak: profesyonel inceleme bekliyor';

export const site = {
  // Set to false only at launch (see docs/launch-checklist.md): removes noindex and the draft notice.
  draftMode: true,
  name: 'North Western Clinic',
  url: 'https://northwesternclinic.com',
  logo: '/brand/logo.png', // blue, for light backgrounds
  logoWhite: '/brand/logo-white.png', // for dark backgrounds (footer)
  favicon: '/brand/favicon.png',
  instagram: { handle: 'northwesternturkey', url: 'https://www.instagram.com/northwesternturkey/' },
  doctor: {
    name: 'Dr. Tolga Aksan',
    photos: {
      hero: { src: '/brand/dr-aksan-desk.jpg', alt: { en: 'Dr. Tolga Aksan smiling, seated at his desk in a dark jacket and white shirt, with an award in the foreground', tr: 'Dr. Tolga Aksan koyu ceket ve beyaz gömlekle masasında gülümseyerek oturuyor; ön planda bir ödül var' } },
      about: { src: '/brand/dr-aksan-hero.jpg', alt: { en: 'Dr. Tolga Aksan in the operating room, wearing surgical loupes with a headlight, a patterned scrub cap and a mask', tr: 'Dr. Tolga Aksan ameliyathanede; cerrahi loup gözlük, başlık lambası, desenli cerrahi bone ve maske takıyor' } },
      doctor: { src: '/brand/dr-aksan-doctor.jpg', alt: { en: 'Dr. Tolga Aksan operating alongside a colleague', tr: 'Dr. Tolga Aksan bir meslektaşıyla birlikte ameliyatta' } },
    },
    title: { en: 'Plastic Surgeon', tr: 'Plastik Cerrah' },
  },
  // To be confirmed by the clinic.
  whatsappNumber: '905421548578',
  phoneDisplay: '+90 542 154 85 78',
  email: 'TODO_CONFIRM_EMAIL',
  address: 'Acıbadem, Akasya AVM A2 Kule, Kat:36 Daire: 246, 34660 Üsküdar/İstanbul',
  mapUrl: 'https://maps.app.goo.gl/8krXMKcgznFEqYLK6',
  // unverified: confirm with the clinic before launch.
  stats: { operations: '9000+', years: '16', unverified: true },
  // Trustpilot TrustBox (Mini). If businessUnitId is empty a plain link badge is shown instead.
  trustpilotWidget: { businessUnitId: '6985c68452b30924cefa06ad', templateId: '53aa8807dec7e10d38f59f32', locale: { en: 'en-US', tr: 'tr-TR' } },
  reviewLinks: {
    trustpilot: 'https://www.trustpilot.com/review/northwesternclinic.com',
    google: 'https://maps.app.goo.gl/8krXMKcgznFEqYLK6',
    aggregate: undefined as undefined | { rating: number; count: number },
  },
};
