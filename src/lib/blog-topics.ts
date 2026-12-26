// Blog topics. The slug is stored in each post's `topic` field (CMS dropdown) and is the URL: /blog/topic/<slug>/.
// `intro` and `metaDescription` are DRAFT texts for the clinic team and Dr. Aksan to review.
// A topic page and its tab only exist once the topic has at least one published post (no thin pages).
export const BLOG_TOPICS = [
  {
    slug: 'facelift-and-neck',
    label: 'Facelift and neck',
    title: 'Facelift and Neck Articles',
    intro:
      'Articles from Dr. Tolga Aksan on facelift and neck surgery: deep plane facelift, neck lift, brow and temporal lift, how to prepare, and what to expect.',
    metaDescription:
      'Facelift and neck lift articles by Dr. Tolga Aksan in Istanbul: deep plane technique, preparation, recovery and honest answers to common questions.',
  },
  {
    slug: 'face-aesthetics',
    label: 'Face aesthetics',
    title: 'Face Aesthetics Articles',
    intro:
      'Articles on eyelid surgery, rhinoplasty, lip lift, chin implants and buccal fat removal: who they suit, how they work and what recovery involves.',
    metaDescription:
      'Eyelid, nose, lip, chin and cheek surgery articles by Dr. Tolga Aksan in Istanbul: who each operation suits and what recovery involves.',
  },
  {
    slug: 'breast-surgery',
    label: 'Breast surgery',
    title: 'Breast Surgery Articles',
    intro:
      'Articles on breast augmentation, breast lift, breast reduction and implant exchange or removal, including questions to ask before you decide.',
    metaDescription:
      'Breast augmentation, lift, reduction and implant exchange articles by Dr. Tolga Aksan in Istanbul, with questions to ask before surgery.',
  },
  {
    slug: 'body-contouring',
    label: 'Body contouring',
    title: 'Body Contouring Articles',
    intro:
      'Articles on tummy tuck, Lipo 360, BBL, fat transfer, arm lift and inner thigh lift: what each operation does and what to plan for.',
    metaDescription:
      'Tummy tuck, Lipo 360, BBL, arm and thigh lift articles by Dr. Tolga Aksan in Istanbul: what each operation does and how to plan.',
  },
  {
    slug: 'preparation-and-recovery',
    label: 'Preparation and recovery',
    title: 'Preparation and Recovery Articles',
    intro:
      'Practical guides for before and after surgery: what to prepare, what to bring, medicines and supplements, and how healing usually goes.',
    metaDescription:
      'How to prepare for plastic surgery and what recovery looks like: practical guides from Dr. Tolga Aksan and the team at North Western Clinic.',
  },
  {
    slug: 'surgery-in-turkey',
    label: 'Surgery in Turkey',
    title: 'Surgery in Turkey Guides',
    intro:
      'Guides for people travelling to Istanbul for surgery: choosing a surgeon and hospital, safety questions, flights, and aftercare once you are home.',
    metaDescription:
      'Guides to plastic surgery in Turkey: how to choose a surgeon and hospital, safety questions, travel and aftercare. From North Western Clinic, Istanbul.',
  },
  {
    slug: 'clinic-and-dr-aksan',
    label: 'Clinic and Dr. Aksan',
    title: 'News from the Clinic',
    intro: 'News and background from North Western Clinic and Dr. Tolga Aksan.',
    metaDescription: 'News and background from North Western Clinic in Istanbul and Dr. Tolga Aksan.',
  },
] as const;

export type TopicSlug = (typeof BLOG_TOPICS)[number]['slug'];
export const TOPIC_SLUGS = BLOG_TOPICS.map((t) => t.slug) as [TopicSlug, ...TopicSlug[]];
export const topicBySlug = (slug: string) => BLOG_TOPICS.find((t) => t.slug === slug);
export const topicPath = (slug: string) => `/blog/topic/${slug}/`;
