export const REVIEW_NOTICE = 'Draft: pending professional review';
export const REVIEW_NOTICE_TR = 'Taslak: profesyonel inceleme bekliyor';

export const site = {
  // Set to false only at launch (see docs/launch-checklist.md): removes noindex and the draft notice.
  draftMode: true,
  name: 'North Western Clinic',
  url: 'https://northwesternclinic.com',
  // Swap for the real logo: drop the file in public/brand/ and change this path (SVG or PNG).
  logo: '/placeholders/logo.svg',
  doctor: {
    name: 'Dr. Tolga Aksan',
    // Replace with the real portrait (public/brand/dr-aksan.jpg) and set photoIsPlaceholder to false.
    photo: '/placeholders/doctor-portrait.svg',
    photoIsPlaceholder: true,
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
  // Trustpilot TrustBox: paste the Business Unit ID from Trustpilot (Business > Integrations > TrustBox). Until then a link badge is shown.
  trustpilotWidget: { businessUnitId: '' as string, templateId: '5419b6a8b0d04a076446a9ad', locale: { en: 'en-US', tr: 'tr-TR' } },
  reviewLinks: {
    trustpilot: 'https://www.trustpilot.com/review/northwesternclinic.com',
    google: 'https://maps.app.goo.gl/8krXMKcgznFEqYLK6',
    aggregate: undefined as undefined | { rating: number; count: number },
  },
};
