import type { Lang } from '../i18n';

/**
 * Patient journey content, supplied by the clinic owner (EN). The TR text is a translation for review.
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

const tr: Journey = {
  hero: {
    title: 'Hasta Yolculuğunuz',
    sub: 'İlk mesajınızdan evinizdeki iyileşmenize kadar.',
    intro: [
      'Ameliyat için yurt dışına gitmek çok kişisel bir karardır. Size kimin bakacağını, nerede kalacağınızı ve ameliyattan sonra neler olacağını bilmenin, cerrahınızı seçmek kadar önemli olduğunu biliyoruz.',
      'North Western Clinic’te yolculuğunuzun her aşaması özenle koordine edilir; kişiye özel bakım, açık iletişim ve iyileşme süreciniz boyunca devam eden destek sunulur.',
      'Bizimle yaşayacağınız deneyimin adım adım nasıl olacağını keşfedin.',
    ],
  },
  chapters: [
    {
      n: '01', title: 'Yola Çıkmadan Önce', summary: 'İlk iletişim, cerrahi değerlendirme, kişisel teklifiniz ve seyahat hazırlıkları.',
      steps: [
        { n: '01', title: 'İlk görüşmeniz', tag: 'Her yolculuk anlamakla başlar.', image: 'Bir hasta danışmanının, gerçek çalışma ortamında, hastasıyla WhatsApp üzerinden yazıştığı samimi bir kare.', blocks: [
          { p: 'Yolculuğunuz, İngilizce konuşan hasta ekibimize göndereceğiniz basit bir WhatsApp mesajıyla başlar.' },
          { p: 'Neyi iyileştirmek istediğinizi, beklentilerinizi ve kişisel endişelerinizi anlamak için zaman ayırırız. Size özel hasta danışmanınız, tıbbi geçmişiniz, daha önce geçirdiğiniz işlemler ve genel sağlığınız hakkında sizi bir dizi soruda yönlendirir.' },
          { p: 'Ayrıca ele almak istediğiniz bölgelerin fotoğraflarını isteriz; böylece cerrahi ekibimiz ilk değerlendirmeyi yapabilir.' },
        ] },
        { n: '02', title: 'Kişiye özel cerrahi planınız', tag: 'Her kişinin ihtiyacına dürüst bir yaklaşım.', image: 'Dr. Tolga Aksan’ın odasında hasta fotoğraflarını inceleyerek cerrahi değerlendirme yaptığı profesyonel bir görüntü.', blocks: [
          { p: 'Dr. Tolga Aksan, hangi işlemlerin sizin için uygun olabileceğini belirlemek üzere fotoğraflarınızı, tıbbi geçmişinizi ve beklentilerinizi bizzat inceler.' },
          { p: 'Cerrahi anlayışı; inceliğe, doğal oranlara ve bireyselliğinizi korumaya dayanır.' },
          { p: 'Bazen en uygun öneri, ilk istediğinizden daha az işlem yapmak, ameliyatı ertelemek ya da hiç önermemek olabilir.' },
          { p: 'Size özel bir cerrahi öneri, ayrıntılı bir teklif ve paketinize nelerin dahil olduğuna dair açık bir açıklama sunulur.' },
        ] },
        { n: '03', title: 'İstanbul seyahatinizi planlamak', tag: 'Evden çıkmadan önce her şey hazır.', image: 'İngiltere’deki evinde valizini hazırlayan 50–55 yaşlarında bir kadın. Telefonunda North Western Clinic tarafından gönderilmiş seyahat programı, yanında pasaportu.', blocks: [
          { p: 'Devam etmeye hazır hissettiğinizde, hasta danışmanınız uygun bir ameliyat tarihi seçmenize yardımcı olur ve seyahat düzenlemelerinizde size rehberlik eder.' },
          { p: 'Yola çıkmadan önce şu konularda ayrıntılı bilgi alırsınız:' },
          { ul: ['Önerilen geliş ve dönüş tarihleri', 'Ameliyat öncesi hazırlıklar', 'Havalimanında karşılama talimatları', 'Hastane ve medikal otel konaklaması', 'Ameliyat programınız', 'İyileşme için valizinize neler koymalısınız', 'Size özel bakım düzenlemeleriniz'] },
          { p: 'Tek başınıza ya da bir refakatçiyle seyahat ediyor olun, uçağa binmeden önce sizi nelerin beklediğini tam olarak bilirsiniz.' },
        ] },
      ],
    },
    {
      n: '02', title: 'Varış ve Ameliyat', summary: 'Havalimanı, hastaneye yatış, testler, Dr. Aksan ile görüşme ve ameliyat.',
      steps: [
        { n: '04', title: 'İstanbul’a hoş geldiniz', tag: 'Bakımınız, vardığınız anda başlar.', image: 'Havalimanında görevli tarafından karşılanan hasta, valizinin alınması, siyah Mercedes transfer aracına binmesi ve doğrudan hastaneye ulaşması.', blocks: [
          { p: 'Uçuşunuzdan önce size belirlenmiş bir havalimanı buluşma noktası ve bir karşılama kodu iletilir.' },
          { p: 'İstanbul Havalimanı’na ya da Sabiha Gökçen Havalimanı’na vardığınızda belirlenen buluşma noktasına gidip adınızı havalimanı temsilcimize söylemeniz yeterlidir.' },
          { p: 'Ardından şoförünüz sizi karşılar ve özel bir araçla doğrudan hastaneye götürür.' },
          { p: 'Kendi ulaşımınızı ayarlamanıza ya da yabancı bir şehirde yolunuzu bulmaya çalışmanıza gerek yoktur. Ekibimiz varışınızı koordine eder ve transfer boyunca sizinle iletişimde kalır.' },
        ] },
        { n: '05', title: 'Hastaneye kabul ve tıbbi değerlendirmeler', tag: 'İlk geceniz, profesyonel bakım altında.', image: 'Koordinatörün hastayı hastane girişinde karşılaması, odasına götürmesi, hemşirenin kan alması ve sonrasında hastanın odasında dinlenmesi.', blocks: [
          { p: 'Hastaneye vardığınızda, İngilizce konuşan hasta danışmanlarımızdan biri sizi bizzat karşılar, kabul işlemlerinizde yardımcı olur ve ameliyat öncesi değerlendirmeleriniz boyunca size eşlik eder.' },
          { p: 'Gerekli kan tetkikleriniz, tıbbi muayeneleriniz ve anestezi değerlendirmeleriniz varışınızın ardından yapılır.' },
          { p: 'Ameliyata tıbbi uygunluğunuzu belirlemek için tıbbi geçmişiniz ve muayene sonuçlarınız incelenir.' },
          { p: 'Değerlendirmeleriniz tamamlandığında hastane odanıza yerleşebilir ve ertesi sabahki işleminiz öncesinde rahatça dinlenebilirsiniz.' },
          { strong: 'İstanbul’daki ilk geceniz hastanede geçer; tıbbi bakım hemen yanı başınızdadır.' },
          { p: 'Herhangi bir tıbbi endişe ortaya çıkarsa ek tetkikler gerekebilir ve güvenliğiniz için ameliyatınız ertelenebilir.' },
        ] },
        { n: '06', title: 'Dr. Tolga Aksan ile tanışma', tag: 'Tamamen size ayrılmış bir görüşme.', image: 'Dr. Tolga hastanın hastane odasına giriyor, karşılıklı oturup konuşuyorlar. Ardından ayna karşısında yüz ve boyun bölgesini değerlendirip ameliyat çizimlerini yapıyor.', blocks: [
          { p: 'Ameliyat sabahı, ameliyat öncesi tıbbi onayınızın ardından Dr. Tolga Aksan hastane odanızı ziyaret eder ve sizinle yüz yüze, ayrıntılı bir görüşme yapar.' },
          { p: 'Bu, beklentilerinizi konuşmanız, endişelerinizi dile getirmeniz ve sorularınızı doğrudan cerrahınıza sormanız için bir fırsattır.' },
          { p: 'Dr. Aksan fizik muayene yapar ve şunları açıklar:' },
          { ul: ['Size özgü anatomi ve cerrahi seçenekleriniz', 'Önerilen cerrahi teknikler', 'Gerçekçi iyileşmeler ve sınırlar', 'Kesi yerleri ve olası iz', 'Olası riskler ve komplikasyonlar', 'Beklenen iyileşme süreciniz'] },
          { p: 'Birlikte, cerrahi çizimlere ve bilgilendirilmiş onama geçmeden önce nihai cerrahi planınızı gözden geçirir ve onaylarsınız.' },
        ] },
        { n: '07', title: 'Ameliyatınız', tag: 'Bizzat Dr. Tolga Aksan tarafından yapılır.', image: 'Dr. Tolga’nın ameliyata hazırlanması, ellerini yıkaması, cerrahi önlüğünü giymesi ve ameliyathane ekibiyle birlikte çalışması.', blocks: [
          { p: 'Ameliyatınız, deneyimli bir anestezi ve cerrahi ekibin desteğiyle, baştan sona Dr. Tolga Aksan tarafından bizzat yapılır.' },
          { p: 'İşleminiz, uluslararası hastalara sağlık hizmeti vermek üzere Türkiye Cumhuriyeti Sağlık Bakanlığı tarafından yetkilendirilmiş, tam donanımlı bir hastanede gerçekleştirilir.' },
          { p: 'Hastanenin olanakları:' },
          { ul: ['Tam donanımlı ameliyathaneler', 'Hastane içinde yoğun bakım ünitesi', '24 saat acil servis', 'Gece gündüz tıbbi ve hemşirelik bakımı'] },
          { p: 'İşleminizin ardından, hastane odanıza dönmeden önce anestezi ve uyanma ekipleri sizi dikkatle izler.' },
        ] },
      ],
    },
    {
      n: '03', title: 'İstanbul’da İyileşmeniz', summary: 'Özel hemşire, taburculuk, medikal otel ve son kontrol.',
      steps: [
        { n: '08', title: 'Yanınızda biriyle uyanmak', tag: 'En çok ihtiyaç duyduğunuz anda kişisel bakım.', feature: true, image: 'Özel hemşirenin ameliyattan yeni çıkmış hastanın yanında oturduğu, elini tuttuğu ve ihtiyaçlarıyla ilgilendiği sıcak bir kare.', blocks: [
          { p: 'Ameliyattan sonra uyanmanın, özellikle evinizden uzakta ya da tek başınıza seyahat ediyorsanız, bunaltıcı olabileceğini biliyoruz.' },
          { p: 'Hastane odanıza döndüğünüzde, size özel bir hemşire yanınızda olur; bireysel ilgi, güven ve pratik yardım sağlar.' },
          { p: 'Özel hemşireniz, kendinizi iyi, rahat ve yerleşmiş hissedene kadar yanınızda kalır.' },
          { p: 'Hastanede kaldığınız süre boyunca ayrıca kesintisiz hastane hemşirelik bakımından, tıbbi gözetimden ve uygun ağrı yönetiminden yararlanırsınız.' },
          { p: 'İyileşmenin o ilk önemli saatlerinde size bakan birinin yanınızda olduğunu bilerek dinlenebilirsiniz.' },
        ] },
        { n: '09', title: 'Ameliyat sonrası ilk sabahınız', tag: 'Bir sonraki adımı kendi temponuzda atmak.', image: 'Dr. Tolga’nın sabah viziti, hastanın ameliyat bölgelerinin kontrol edilmesi, ilaçlarının ve korsesinin teslim edilmesi, ardından hastaneden ayrılışı.', blocks: [
          { p: 'Ameliyatı izleyen sabah Dr. Tolga Aksan ilerlemenizi değerlendirir ve tıbbi olarak hastaneden ayrılmaya hazır olup olmadığınıza karar verir.' },
          { p: 'Ameliyat bölgeleriniz, genel durumunuz ve erken dönem iyileşmeniz dikkatle değerlendirilir.' },
          { p: 'Taburculuktan önce reçeteli ilaçlarınız, uygun kompresyon giysileriniz ve size özel ameliyat sonrası talimatlarınız teslim edilir.' },
          { p: 'Dr. Aksan taburculuğunuzu onayladığında, özel transfer ekibimiz sizi iyileşmenizin bir sonraki aşaması için medikal otelinize götürür.' },
          { p: 'Ek hastane bakımı gerekirse taburculuğunuz buna göre ayarlanır.' },
        ] },
        { n: '10', title: 'Medikal otelinizde iyileşme', tag: 'İyileşmeye ayrılmış rahat bir ortam.', image: 'Gerçek medikal otelin dış cephesi, oda görüntüleri, kahvaltı, hastanın yüz korsesiyle dinlenmesi ve koordinatörle iletişim kurması.', blocks: [
          { p: 'Hastaneden taburcu olduktan sonra, İstanbul’daki kalan günlerinizi geçireceğiniz, seçtiğimiz medikal otele nakledilirsiniz.' },
          { p: 'Konaklamanız, iyileşen hastaların ihtiyaçları düşünülerek seçilmiştir; dinlenip iyileşmeye odaklanabileceğiniz rahat bir ortam sunar.' },
          { p: 'Bu süre boyunca hasta danışmanınız, ilerlemenizi takip etmek ve sorularınıza ya da endişelerinize yardımcı olmak için düzenli olarak sizinle iletişimde kalır.' },
          { p: 'Ek tıbbi ilgiye ihtiyaç duyarsanız ekibimiz gerekli desteği koordine eder ve uygun olduğunda ek muayeneler ayarlar.' },
          { strong: 'İstanbul’da kaldığınız süre boyunca ekibimize ulaşmaya devam edersiniz.' },
        ] },
        { n: '11', title: 'Son kontrol randevunuz', tag: 'Eve dönüş yolculuğuna hazır olduğunuzdan emin olmak.', image: 'Dr. Tolga’nın hastayı kontrol ettiği, aynada erken dönem değişimleri birlikte değerlendirdikleri ve koordinatörün evde bakım talimatlarını anlattığı sahne.', blocks: [
          { p: 'Genellikle planlanan dönüş gününüzden bir gün önce, İstanbul’daki son kontrol randevunuz için hastaneye dönersiniz.' },
          { p: 'Bu randevuda cerrahi ekibiniz iyileşme durumunuzu değerlendirir, kesilerinizi inceler ve gerekli pansuman değişikliklerini ya da ameliyat sonrası bakımı yapar.' },
          { p: 'Ayrıca şu konularda ayrıntılı bilgi alırsınız:' },
          { ul: ['Yara bakımı ve iz yönetimi', 'İlaçlar ve kompresyon giysileri', 'Duş alma ve kişisel bakım', 'Şişlik ve morarma', 'İşe ve fiziksel aktiviteye dönüş', 'Evde devam eden iyileşmeniz'] },
          { p: 'Ayrılmadan önce hava yolculuğuna uygunluğunuz da değerlendirilir.' },
          { p: 'Bu randevu, eve dönmeden önce aklınızda kalan soruları sormanız için bir fırsattır.' },
        ] },
      ],
    },
    {
      n: '04', title: 'Ameliyat Sonrası Yaşam', summary: 'Eve dönüş, düzenli fotoğraf takibi ve uzun dönem iletişim.',
      steps: [
        { n: '12', title: 'Eve dönüş yolculuğunuz', tag: 'İstanbul’dan ihtiyacınız olan her şeyle ayrılmak.', image: 'Otelden ayrılan hasta, şoförün valizini alması, havalimanına transfer ve uçak penceresinden İstanbul görüntüsü.', blocks: [
          { p: 'Seyahat için tıbbi onay aldığınızda, özel havalimanı transferiniz sizi otelinizden alır ve uçuş programınıza uygun şekilde havalimanına götürür.' },
          { p: 'Ayrılmadan önce size özel bakım talimatlarınız ve hasta ekibimizin doğrudan iletişim bilgileri elinizde olur.' },
          { p: 'İstanbul’daki süreniz sona ermiş olabilir, ancak bizimle iyileşme yolculuğunuz devam eder.' },
        ] },
        { n: '13', title: 'Evde devam eden bakım', tag: 'Bakımımız sınırların ötesinde de sürer.', image: 'İngiltere’deki evine dönmüş hasta, telefonuyla iyileşme fotoğraflarını çekiyor. Paralel görüntüde bir koordinatör ve Dr. Tolga gelen fotoğrafları birlikte değerlendiriyorlar.', blocks: [
          { p: 'Eve dönmek iyileşmenizin önemli bir aşamasıdır ve ekibimiz ilerlemenizi takip etmeye devam eder.' },
          { p: 'Hasta danışmanınız iyileşmenizin farklı aşamalarında sizinle kendiliğinden iletişime geçer ve ameliyat bölgelerinizin güncel fotoğraflarını düzenli olarak ister.' },
          { p: 'Bu fotoğraflar, cerrahi ekibimizin gözle görülen iyileşme ilerlemenizi değerlendirmesine, size özel rehberlik sunmasına ve ek tıbbi değerlendirme gerektirebilecek durumları fark etmesine olanak tanır.' },
          { p: 'Şişlikteki değişikliklerden iz bakımına ve sonuçlarınızın zaman içinde belirginleşmesine kadar iyileşmenizle ilgili sorularınız olduğunda bize ulaşmaya devam edebilirsiniz.' },
          { p: 'Yüz yüze tıbbi muayene gerekirse uygun sonraki adımlar konusunda sizi yönlendiririz.' },
          { strong: 'İletişimde kalır, ilerlemenizi takip eder ve eve döndükten uzun süre sonra da iyileşmenizle ilgilenmeye devam ederiz.' },
        ] },
      ],
    },
  ],
  glance: {
    title: 'Konaklamanıza genel bakış', sub: 'İstanbul’da tipik 7 gecelik bir hasta yolculuğu',
    head: ['Gün', 'Yolculuğunuz', 'Konaklama'],
    rows: [
      { day: '1. Gün', text: 'Havalimanında karşılama, doğrudan hastaneye transfer, kabul ve ameliyat öncesi tıbbi değerlendirmeler', stay: 'Hastane', kind: 'hospital' },
      { day: '2. Gün', text: 'Dr. Tolga ile yüz yüze görüşme, ameliyat ve özel hemşire desteği', stay: 'Hastane', kind: 'hospital' },
      { day: '3. Gün', text: 'Ameliyat sonrası muayene, taburculuk onayı ve medikal otele transfer', stay: 'Medikal Otel', kind: 'hotel' },
      { day: '4. Gün', text: 'Devam eden hasta desteğiyle dinlenme ve iyileşme', stay: 'Medikal Otel', kind: 'hotel' },
      { day: '5. Gün', text: 'İyileşme ve ekibimizle süren iletişim', stay: 'Medikal Otel', kind: 'hotel' },
      { day: '6. Gün', text: 'İyileşme ve gerekirse ek tıbbi destek', stay: 'Medikal Otel', kind: 'hotel' },
      { day: '7. Gün', text: 'Son kontrol randevusu ve seyahat uygunluğu değerlendirmesi', stay: 'Medikal Otel', kind: 'hotel' },
      { day: '8. Gün', text: 'Tıbbi onayın ardından özel havalimanı transferi ve eve dönüş', stay: 'Ayrılış', kind: 'depart' },
      { day: 'Eve döndükten sonra', text: 'Düzenli fotoğraf değerlendirmeleri ve devam eden bakım', stay: 'Ev', kind: 'home' },
    ],
    note: 'Bireysel programınız; işleminize, tıbbi gereksinimlerinize ve iyileşme ilerlemenize göre değişebilir.',
  },
  alone: {
    title: 'Tek başınıza mı seyahat ediyorsunuz?', sub: 'Başvurabileceğiniz biri her zaman olacak.',
    intro: [
      'Uluslararası hastalarımızın çoğu İstanbul’a tek başına seyahat etmeyi tercih ediyor.',
      'Ameliyat için tek başınıza seyahat etmenin, özellikle işlemden sonraki ilk saatlerde nasıl idare edeceğinize dair sorular doğurabileceğini biliyoruz.',
      'Bu nedenle hasta yolculuğumuzu, kaldığınız süre boyunca size özel destek sağlayacak şekilde yapılandırdık.',
    ],
    list: ['Varışta kişisel havalimanı yardımı', 'Doğrudan hastaneye transfer', 'İngilizce konuşan hasta danışmanı', 'İlk geceden itibaren hastane konaklaması', 'Ameliyat sonrası size özel hemşire desteği', 'Kaldığınız süre boyunca özel transferler', 'Medikal otel konaklaması', 'İyileşme sürecinde kesintisiz iletişim', 'Eve döndükten sonra takip desteği'],
    outro: 'Bireysel işleminiz ek yardım ya da bir refakatçi gerektiriyorsa ekibimiz bunu sizinle önceden görüşür.',
  },
  included: {
    title: 'Yolculuğunuza neler dahil?',
    cols: [
      { title: 'Tıbbi Bakım', icon: 'medical', items: ['Kişiye özel cerrahi değerlendirme', 'Ameliyat öncesi tıbbi tetkikler', 'Cerrah ücreti', 'Anestezi ücreti', 'Ameliyathane ücreti', 'Reçeteli ilaçlar', 'Gerekli kompresyon giysileri'] },
      { title: 'Seyahat ve Konaklama', icon: 'travel', items: ['Havalimanında karşılama', 'Özel havalimanı transferleri', '2 gece hastane konaklaması', 'Medikal otelde 5 gece', 'Otel kahvaltısı', 'Hastane ve otel transferleri', 'Randevu transferleri'] },
      { title: 'Kişisel Destek', icon: 'support', items: ['İngilizce konuşan koordinatör', 'Ameliyat sonrası size özel hemşire', 'Bireysel iyileşme rehberliği', 'Süren WhatsApp iletişimi', 'Ameliyat sonrası takip', 'Düzenli fotoğraf değerlendirmeleri', 'Evde devam eden bakım'] },
    ],
    note: 'Bireysel paket kapsamınız yazılı teklifinizde onaylanır.',
  },
  cta: {
    title: 'İlk adımı atmaya hazır mısınız?', sub: 'Sizi konuşalım.',
    body: ['Her hastanın farklı bir hikâyesi, farklı beklentileri ve ameliyatı düşünmek için farklı nedenleri vardır.', 'Sizinkini dinlemek isteriz.', 'Hasta ekibimizle konuşun ve North Western Clinic ile kişiye özel bir cerrahi yolculuğun sizin için nasıl olabileceğini keşfedin.'],
    whatsapp: 'Yolculuğunuza WhatsApp’ta başlayın', doctor: 'Dr. Tolga Aksan ile tanışın',
  },
  slogan: ['Vardığınız andan itibaren.', 'İyileşmenin her aşamasında.', 'Eve döndükten sonra bile.'],
  signoff: 'North Western Clinic — Sınırların ötesinde süren bakım.',
  ui: { placeholder: 'Fotoğraf yer tutucu', chapters: 'Dört bölümde yolculuk', draftImages: 'Gerçek fotoğraf klinik tarafından eklenecek' },
};

export const JOURNEY: Record<Lang, Journey> = { en, tr };
