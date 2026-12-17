import type { Lang } from '../i18n';

/**
 * Patient journey content, supplied by the clinic owner (EN).
 * DRAFT: every claim here (Ministry of Health authorisation, package inclusions, personal surgery by
 * Dr. Aksan, first night in hospital, day-by-day timeline) must be verified by the clinic before launch.
 * Images are labelled placeholders only: no real photos exist yet. Surgery scenes must not show blood or open surgery.
 */
export type Block = { p: string } | { ul: string[] } | { strong: string };
export type Step = { n: string; title: string; tag: string; blocks: Block[]; image: string; feature?: boolean };
export type Chapter = { n: string; title: string; summary: string; steps: Step[] };
export type Journey = {
  hero: { title: string; sub: string; intro: string[] };
  chapters: Chapter[];
  glance: { title: string; sub: string; head: [string, string, string]; rows: { day: string; text: string; stay: string; kind: 'hospital' | 'hotel' | 'depart' | 'home' }[]; note: string };
  alone: { title: string; sub: string; intro: string[]; list: string[]; outro: string };
  included: { title: string; cols: { title: string; icon: 'medical' | 'travel' | 'support'; items: string[] }[]; note: string };
  cta: { title: string; sub: string; body: string[]; whatsapp: string; doctor: string };
  slogan: string[];
  signoff: string;
  ui: { placeholder: string; chapters: string; draftImages: string };
};

const en: Journey = {
  hero: {
    title: 'Your Patient Journey',
    sub: 'From your first message to your recovery at home.',
    intro: [
      'Travelling abroad for surgery is a deeply personal decision. We understand that knowing who will look after you, where you will stay and what happens after your surgery is just as important as choosing your surgeon.',
      'At North Western Clinic, every stage of your journey is carefully coordinated, with personalised care, clear communication and continued support throughout your recovery.',
      'Discover what your experience with us will look like, step by step.',
    ],
  },
  chapters: [
    {
      n: '01', title: 'Before You Travel', summary: 'First contact, surgical assessment, your personal quote and travel preparations.',
      steps: [
        { n: '01', title: 'Your first conversation', tag: 'Every journey begins with understanding.', image: 'A patient care coordinator chatting with a patient on WhatsApp, in their real working environment.', blocks: [
          { p: 'Your journey begins with a simple WhatsApp message to our English-speaking patient care team.' },
          { p: 'We take the time to understand what you would like to improve, your expectations and your personal concerns. Your dedicated patient care coordinator will guide you through a series of questions regarding your medical history, previous procedures and general health.' },
          { p: 'We will also request photographs of the areas you would like to address, allowing our surgical team to carry out an initial assessment.' },
        ] },
        { n: '02', title: 'Your personalised surgical plan', tag: 'An honest approach to your individual needs.', image: 'Dr. Tolga Aksan in his office, reviewing patient photographs for a surgical assessment.', blocks: [
          { p: 'Dr. Tolga Aksan personally reviews your photographs, medical history and expectations to determine which procedures may be appropriate for you.' },
          { p: 'His surgical philosophy is centred on refinement, natural proportions and preserving your individuality.' },
          { p: 'Sometimes, the most appropriate recommendation may involve fewer procedures than originally requested, postponing surgery or advising against it altogether.' },
          { p: 'You will receive a personalised surgical recommendation, a detailed quotation and a clear explanation of everything included in your package.' },
        ] },
        { n: '03', title: 'Planning your trip to Istanbul', tag: 'Everything organised before you leave home.', image: 'A woman in her 50s at home in the UK packing a suitcase, with the travel schedule from North Western Clinic on her phone and her passport beside her.', blocks: [
          { p: 'Once you feel ready to proceed, your patient care coordinator will help you select a suitable surgery date and guide you through your travel arrangements.' },
          { p: 'Before your departure, you will receive detailed information about:' },
          { ul: ['Recommended arrival and departure dates', 'Pre-operative preparations', 'Airport collection instructions', 'Hospital and medical hotel accommodation', 'Your surgical schedule', 'What to pack for your recovery', 'Your personalised aftercare arrangements'] },
          { p: 'Whether you are travelling independently or with a companion, you will know exactly what to expect before boarding your flight.' },
        ] },
      ],
    },
    {
      n: '02', title: 'Arrival & Surgery', summary: 'The airport, hospital admission, tests, meeting Dr. Aksan and your surgery.',
      steps: [
        { n: '04', title: 'Welcome to Istanbul', tag: 'Your care begins the moment you arrive.', image: 'A patient greeted at the airport by a representative, her suitcase taken, stepping into a black Mercedes transfer vehicle and travelling straight to the hospital.', blocks: [
          { p: 'Before your flight, you will receive a designated airport meeting point and a collection code.' },
          { p: 'Upon arrival at Istanbul Airport or Sabiha Gökçen Airport, simply make your way to the designated meeting point and provide your name to our airport representative.' },
          { p: 'Your driver will then collect you and take you directly to the hospital in a private vehicle.' },
          { p: 'There is no need to arrange your own transport or navigate an unfamiliar city. Our team will coordinate your arrival and remain in contact with you throughout your transfer.' },
        ] },
        { n: '05', title: 'Hospital admission and medical assessments', tag: 'Your first night, under professional care.', image: 'A coordinator welcomes the patient at the hospital entrance and takes her to her room, a nurse takes a blood sample, and the patient rests in her room afterwards.', blocks: [
          { p: 'Upon arriving at the hospital, you will be personally welcomed by one of our English-speaking patient care coordinators, who will assist you with your admission and accompany you throughout your pre-operative assessments.' },
          { p: 'Your necessary blood tests, medical examinations and anaesthetic assessments will be carried out following your arrival.' },
          { p: 'Your medical history and examination results will be reviewed to establish your medical suitability for surgery.' },
          { p: 'Once your assessments are complete, you can settle into your hospital room and rest comfortably ahead of your procedure the following morning.' },
          { strong: 'Your first night in Istanbul is spent in the hospital, with medical care readily available.' },
          { p: 'Should any medical concerns arise, further investigations may be necessary, and your surgery may be postponed in the interest of your safety.' },
        ] },
        { n: '06', title: 'Meeting Dr. Tolga Aksan', tag: 'A conversation dedicated entirely to you.', image: 'Dr. Tolga Aksan enters the patient’s hospital room and they sit and talk face to face; then, in front of a mirror, he assesses her face and neck and makes the surgical markings.', blocks: [
          { p: 'On the morning of your surgery, following your pre-operative medical clearance, Dr. Tolga Aksan will visit you in your hospital room for a detailed face-to-face consultation.' },
          { p: 'This is your opportunity to discuss your expectations, express any concerns and ask questions directly to your surgeon.' },
          { p: 'Dr. Aksan will perform a physical examination and explain:' },
          { ul: ['Your individual anatomy and surgical options', 'The recommended surgical techniques', 'Realistic improvements and limitations', 'Incision placement and potential scarring', 'Possible risks and complications', 'Your expected recovery process'] },
          { p: 'Together, you will review and confirm your final surgical plan before proceeding with surgical markings and informed consent.' },
        ] },
        { n: '07', title: 'Your surgery', tag: 'Personally performed by Dr. Tolga Aksan.', image: 'Dr. Tolga Aksan preparing for surgery: washing his hands, putting on his surgical gown and working with the theatre team.', blocks: [
          { p: 'Your surgery will be personally performed by Dr. Tolga Aksan from beginning to end, supported by an experienced anaesthesia and surgical team.' },
          { p: 'Your procedure will take place at a fully equipped hospital authorised by the Turkish Ministry of Health to provide healthcare services to international patients.' },
          { p: 'The hospital is equipped with:' },
          { ul: ['Fully equipped operating theatres', 'An on-site intensive care unit', 'A 24-hour emergency department', 'Round-the-clock medical and nursing care'] },
          { p: 'Following your procedure, you will be carefully monitored by the anaesthesia and recovery teams before returning to your hospital room.' },
        ] },
      ],
    },
    {
      n: '03', title: 'Your Recovery in Istanbul', summary: 'Private nursing, discharge, your medical hotel and the final check-up.',
      steps: [
        { n: '08', title: 'Waking up with someone by your side', tag: 'Personal care when you need it most.', feature: true, image: 'A private nurse sitting beside a patient who has just come out of surgery, holding her hand and attending to her needs. A warm, close moment.', blocks: [
          { p: 'We understand that waking up after surgery can feel overwhelming, particularly when you are away from home or travelling alone.' },
          { p: 'Once you return to your hospital room, a dedicated private nurse will be by your side to provide individual attention, reassurance and practical assistance.' },
          { p: 'Your private nurse will remain with you until you are feeling well, comfortable and settled.' },
          { p: 'Throughout your hospital stay, you will also benefit from continuous hospital nursing care, medical supervision and appropriate pain management.' },
          { p: 'You can rest knowing that someone is there to look after you during those first important hours of recovery.' },
        ] },
        { n: '09', title: 'Your first morning after surgery', tag: 'Taking the next step at your own pace.', image: 'Dr. Tolga Aksan’s morning round: checking the surgical areas, handing over medication and the compression garment, then the patient leaving the hospital.', blocks: [
          { p: 'The morning following your surgery, Dr. Tolga Aksan will assess your progress and determine whether you are medically ready to leave the hospital.' },
          { p: 'Your surgical areas, general condition and early recovery will be carefully evaluated.' },
          { p: 'Before your discharge, you will receive your prescribed medications, appropriate compression garments and personalised post-operative instructions.' },
          { p: 'Once Dr. Aksan approves your discharge, our private transfer team will take you to your medical hotel for the next stage of your recovery.' },
          { p: 'If additional hospital care is required, your discharge will be adjusted accordingly.' },
        ] },
        { n: '10', title: 'Recovering at your medical hotel', tag: 'A comfortable environment dedicated to recovery.', image: 'The real medical hotel: exterior, rooms, breakfast, a patient resting in her face garment and keeping in touch with the coordinator.', blocks: [
          { p: 'Following your hospital discharge, you will be transferred to our selected medical hotel, where you will spend the remaining days of your stay in Istanbul.' },
          { p: 'Your accommodation has been chosen with the needs of recovering patients in mind, providing a comfortable environment where you can rest and focus on healing.' },
          { p: 'During this period, your patient care coordinator will remain in regular contact with you to monitor your progress and assist with any questions or concerns.' },
          { p: 'Should you require additional medical attention, our team will coordinate the necessary support and arrange further examinations when appropriate.' },
          { strong: 'You will continue to have access to our team throughout your stay in Istanbul.' },
        ] },
        { n: '11', title: 'Your final follow-up appointment', tag: 'Making sure you are ready for your journey home.', image: 'Dr. Tolga Aksan checking the patient, they review early changes together in the mirror, and the coordinator explains the home-care instructions.', blocks: [
          { p: 'Typically, on the day before your scheduled departure, you will return to the hospital for your final follow-up appointment in Istanbul.' },
          { p: 'During this appointment, your surgical team will assess your healing progress, examine your incisions and perform any necessary dressing changes or post-operative care.' },
          { p: 'You will also receive detailed guidance regarding:' },
          { ul: ['Wound care and scar management', 'Medication and compression garments', 'Showering and personal care', 'Swelling and bruising', 'Returning to work and physical activity', 'Your continued recovery at home'] },
          { p: 'Your suitability for air travel will also be assessed before your departure.' },
          { p: 'This appointment provides an opportunity to address any remaining questions before returning home.' },
        ] },
      ],
    },
    {
      n: '04', title: 'Life After Surgery', summary: 'Your journey home, regular photo follow-up and long-term contact.',
      steps: [
        { n: '12', title: 'Your journey home', tag: 'Leaving Istanbul with everything you need.', image: 'The patient leaving the hotel, the driver taking her suitcase, the transfer to the airport and the view of Istanbul from the plane window.', blocks: [
          { p: 'Once you have been medically cleared to travel, your private airport transfer will collect you from your hotel and take you to the airport in accordance with your flight schedule.' },
          { p: 'Before leaving, you will have your personalised aftercare instructions and direct contact details for our patient care team.' },
          { p: 'Your time in Istanbul may be coming to an end, but your recovery journey with us continues.' },
        ] },
        { n: '13', title: 'Continued aftercare at home', tag: 'Our care continues beyond borders.', image: 'A patient back home in the UK photographing her recovery on her phone; alongside, a coordinator and Dr. Tolga Aksan reviewing the incoming photos together.', blocks: [
          { p: 'Returning home is an important stage of your recovery, and our team will continue to follow your progress.' },
          { p: 'Your patient care coordinator will proactively reach out to you at different stages of your healing process and regularly request updated photographs of your surgical areas.' },
          { p: 'These photographs allow our surgical team to assess your visible healing progress, provide personalised guidance and identify concerns that may require further medical assessment.' },
          { p: 'You can continue to contact us whenever you have questions about your recovery, from changes in swelling to scar care and the gradual development of your results.' },
          { p: 'If an in-person medical examination is necessary, we will advise you on the appropriate next steps.' },
          { strong: 'We stay in touch, follow your progress and remain involved in your recovery long after you return home.' },
        ] },
      ],
    },
  ],
  glance: {
    title: 'Your stay at a glance', sub: 'A typical 7-night patient journey in Istanbul',
    head: ['Day', 'Your journey', 'Accommodation'],
    rows: [
      { day: 'Day 1', text: 'Airport collection, direct hospital transfer, admission and pre-operative medical assessments', stay: 'Hospital', kind: 'hospital' },
      { day: 'Day 2', text: 'Face-to-face consultation with Dr. Tolga, surgery and private nursing support', stay: 'Hospital', kind: 'hospital' },
      { day: 'Day 3', text: 'Post-operative examination, discharge approval and transfer to your medical hotel', stay: 'Medical Hotel', kind: 'hotel' },
      { day: 'Day 4', text: 'Rest and recovery with ongoing patient support', stay: 'Medical Hotel', kind: 'hotel' },
      { day: 'Day 5', text: 'Recovery and continued communication with our team', stay: 'Medical Hotel', kind: 'hotel' },
      { day: 'Day 6', text: 'Recovery and additional medical support if required', stay: 'Medical Hotel', kind: 'hotel' },
      { day: 'Day 7', text: 'Final follow-up appointment and assessment for travel', stay: 'Medical Hotel', kind: 'hotel' },
      { day: 'Day 8', text: 'Private airport transfer and return home following medical clearance', stay: 'Departure', kind: 'depart' },
      { day: 'Back Home', text: 'Regular photo assessments and continued aftercare', stay: 'Home', kind: 'home' },
    ],
    note: 'Your individual itinerary may vary depending on your procedure, medical requirements and recovery progress.',
  },
  alone: {
    title: 'Travelling alone?', sub: 'You will always have someone to turn to.',
    intro: [
      'Many of our international patients choose to travel to Istanbul independently.',
      'We understand that travelling alone for surgery can raise questions about how you will manage, particularly during the first hours following your procedure.',
      'That is why we have structured our patient journey to provide dedicated support throughout your stay.',
    ],
    list: ['Personal airport assistance upon arrival', 'Direct transfer to the hospital', 'English-speaking patient care coordinator', 'Hospital accommodation from your first night', 'Dedicated private nursing support after surgery', 'Private transfers throughout your stay', 'Medical hotel accommodation', 'Continued communication during recovery', 'Follow-up support after returning home'],
    outro: 'If your individual procedure requires additional assistance or a travelling companion, our team will discuss this with you in advance.',
  },
  included: {
    title: 'What’s included in your journey?',
    cols: [
      { title: 'Medical Care', icon: 'medical', items: ['Personalised surgical assessment', 'Pre-operative medical tests', 'Surgeon fees', 'Anaesthesia fees', 'Operating theatre fees', 'Prescribed medications', 'Required compression garments'] },
      { title: 'Travel & Accommodation', icon: 'travel', items: ['Airport meet and greet', 'Private airport transfers', '2 nights of hospital accommodation', '5 nights at a medical hotel', 'Hotel breakfast', 'Hospital and hotel transfers', 'Appointment transfers'] },
      { title: 'Personal Support', icon: 'support', items: ['English-speaking coordinator', 'Dedicated private nurse after surgery', 'Individual recovery guidance', 'Ongoing WhatsApp communication', 'Post-operative follow-up', 'Regular photo assessments', 'Continued aftercare at home'] },
    ],
    note: 'Your individual package inclusions will be confirmed in your written quotation.',
  },
  cta: {
    title: 'Ready to take the first step?', sub: 'Let’s talk about you.',
    body: ['Every patient has a different story, different expectations and different reasons for considering surgery.', 'We would love to hear yours.', 'Speak with our patient care team and discover what a personalised surgical journey with North Western Clinic could look like for you.'],
    whatsapp: 'Start Your Journey on WhatsApp', doctor: 'Meet Dr. Tolga Aksan',
  },
  slogan: ['From the moment you arrive.', 'Through every stage of recovery.', 'Even after you return home.'],
  signoff: 'North Western Clinic — Care that continues beyond borders.',
  ui: { placeholder: 'Photo placeholder', chapters: 'The journey in four parts', draftImages: 'Real photo to be added by the clinic' },
};


export const JOURNEY: Record<Lang, Journey> = { en };
