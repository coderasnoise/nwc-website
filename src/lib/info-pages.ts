import type { Lang } from '../i18n';

export type Block = { h?: string; p?: string };
export type InfoPage = {
  id: string;
  draft: boolean;
  slug: Record<Lang, string>;
  title: Record<Lang, string>;
  description: Record<Lang, string>;
  body: Record<Lang, Block[]>;
  gallery?: boolean;
  reviewLinks?: boolean;
};

export const RESULT_PHOTOS = [
  { file: 'face-neck-lift-3-weeks', alt: 'Before and 3 weeks after a deep plane face and neck lift with lower blepharoplasty, 53-year-old patient' },
  { file: 'face-neck-lift-1-month-profile', alt: 'Profile view before and 1 month after a deep plane face and neck lift with upper and lower blepharoplasty and temporal lift, 58-year-old patient' },
  { file: 'face-neck-lift-1-month-front', alt: 'Before and 1 month after a deep plane face and neck lift with lower blepharoplasty and temporal lift, 58-year-old patient' },
  { file: 'face-neck-lift-47-days', alt: 'Before and 47 days after a deep plane face and neck lift with temporal lift and upper and lower eyelid surgery, 56-year-old patient' },
];

export const INFO_PAGES: InfoPage[] = [
  {
    id: 'results', draft: true, gallery: true,
    slug: { en: 'results' },
    title: { en: 'Results' },
    description: { en: 'Before and after results from Dr. Tolga Aksan.' },
    body: {
      en: [{ p: 'Results vary from person to person and are not guaranteed. Photos are published only with the patient’s written consent.' }],
    },
  },
  {
    id: 'journey', draft: true,
    slug: { en: 'journey' },
    title: { en: 'Your Patient Journey' },
    description: { en: 'Your patient journey with North Western Clinic: from your first WhatsApp message to your recovery at home.' },
    body: {
      en: [
        { h: '1. Message us on WhatsApp' }, { p: 'Tell us what you have in mind and send a few photos if you like. The online consultation is free.' },
        { h: '2. Your personal plan' }, { p: 'Dr. Aksan reviews your case and prepares a personal surgery plan and quote, sent to you on WhatsApp.' },
        { h: '3. Travel and surgery' }, { p: 'Once you decide to go ahead, we help you plan your trip to Istanbul.' },
        { h: '4. Recovery and follow-up' }, { p: 'Aftercare and check-ups are planned with you before you leave.' },
      ],
    },
  },
  {
    id: 'reviews', draft: false, reviewLinks: true,
    slug: { en: 'reviews' },
    title: { en: 'Patient reviews' },
    description: { en: 'Independent reviews of North Western Clinic on Trustpilot and Google.' },
    body: {
      en: [{ p: 'Read what patients write about their experience on independent review platforms.' }],
    },
  },
  {
    id: 'clinic', draft: false,
    slug: { en: 'clinic' },
    title: { en: 'The clinic' },
    description: { en: 'North Western Clinic in Üsküdar, Istanbul: address and contact.' },
    body: {
      en: [{ p: 'North Western Clinic is in Acıbadem, Üsküdar, on the Asian side of Istanbul.' }, { p: 'Address: Acıbadem, Akasya AVM A2 Kule, Kat:36 Daire: 246, 34660 Üsküdar/İstanbul.' }, { p: 'The fastest way to reach us is WhatsApp. You can also use the contact form.' }],
    },
  },
  {
    id: 'privacy', draft: true,
    slug: { en: 'privacy' },
    title: { en: 'Privacy' },
    description: { en: 'How this website handles your data.' },
    body: {
      en: [{ h: 'What this site collects' }, { p: 'This website does not store personal data itself. If you use the contact form, the name, phone number, email address and message you enter are sent by email to the clinic (clinic@northwesternclinic.com) through an email delivery service, and are used only to answer you. By ticking the consent box you also agree that any health information you choose to write is processed for that purpose. If you message us on WhatsApp, that conversation is handled in WhatsApp under its own terms.' }, { h: 'Analytics and cookies' }, { p: 'With your permission only, we use Microsoft Clarity to see how visitors use the site, for example which buttons are clicked and how far pages are scrolled. Clarity sets cookies and records anonymised usage. The contact form fields and other personal details are masked and never recorded. Nothing is loaded until you press Accept, and you can change your choice at any time with Cookie settings in the footer.' }, { h: 'Medical information' }, { p: 'Please share medical details only in the private consultation, not in the contact form where possible.' }],
    },
  },
  {
    id: 'terms', draft: true,
    slug: { en: 'terms' },
    title: { en: 'Terms and medical disclaimer' },
    description: { en: 'Terms of use and medical disclaimer.' },
    body: {
      en: [{ p: 'The content on this website is general information and is not medical advice. Every surgery has risks, and results vary. A decision about treatment is made only after a personal consultation with the surgeon.' }],
    },
  },
];

export const infoPagePath = (page: InfoPage, lang: Lang) =>
  `/${page.slug.en}/`;
