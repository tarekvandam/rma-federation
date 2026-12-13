import { supabase } from "@/lib/supabase";

// Bilingual news posts that live in the site code.
//
// The `news` table stores one language per row, so a post that has to be
// published in Arabic and English (with its own shareable page and its own
// poster) is defined here instead. The lists on /news and on the homepage
// merge these posts with the database rows.

export type NewsLang = "ar" | "en";

export type NewsPostContent = {
  title: string;
  summary: string;
  body: string;
  // Short label above the title on the post page (defaults to "Press release").
  kicker?: string;
  // One sentence given its own highlighted block, in the founder's own words.
  highlight?: string;
};

export type NewsGalleryImage = {
  src: string;
  caption: Record<NewsLang, string>;
};

export type StaticNewsPost = {
  id: string;
  date: string;
  image: string;
  slug: Record<NewsLang, string>;
  content: Record<NewsLang, NewsPostContent>;
  // Documents shown under the post, each with its own caption.
  gallery?: NewsGalleryImage[];
  galleryTitle?: Record<NewsLang, string>;
};

// KMAIA announcement images. One place for the three file names.
const KMAIA_CARD =
  "https://bqedictvigmpxscbjboq.supabase.co/storage/v1/object/public/news-images/1797147624593.jpg";
const KMAIA_CERT =
  "https://bqedictvigmpxscbjboq.supabase.co/storage/v1/object/public/news-images/1797147605719.jpg";
const KMAIA_LETTER =
  "https://bqedictvigmpxscbjboq.supabase.co/storage/v1/object/public/news-images/1797147616332.jpg";

export const POSTER_IMAGE =
  "https://bqedictvigmpxscbjboq.supabase.co/storage/v1/object/public/news-images/1796849404629.jpg";

export const staticNewsPosts: StaticNewsPost[] = [
  {
    id: "kmaia-life-membership-2026",
    date: "2026-12-13T07:00:00.000Z",
    image: KMAIA_CARD,
    galleryTitle: {
      ar: "المستندات الرسمية",
      en: "Official documents",
    },
    gallery: [
      {
        src: KMAIA_CERT,
        caption: {
          ar: "شهادة العضوية مدى الحياة من الاتحاد الكوري لمدربي الفنون القتالية (KMAIA) — رقم العضوية 120926، بتاريخ 9 ديسمبر 2026.",
          en: "KMAIA Life Membership Certificate — Life Membership Number 120926, dated December 9, 2026.",
        },
      },
      {
        src: KMAIA_LETTER,
        caption: {
          ar: "خطاب التعيين الرسمي من الاتحاد، الموقّع من المدير الدولي Master Richard H. Hackworth، بتاريخ 9 ديسمبر 2026.",
          en: "The official Letter of Appointment, signed by International Director Master Richard H. Hackworth, December 9, 2026.",
        },
      },
    ],
    slug: {
      en: "kmaia-life-membership-national-representative-egypt",
      ar: "udwiyat-hayah-kmaia-mumathil-watani-misr",
    },
    content: {
      ar: {
        title: `إنجاز دولي جديد لـ REAL MARTIAL ART (RMA)`,
        kicker: `إعلان رسمي`,
        summary: `حصول RMA على عضوية مدى الحياة في الاتحاد الكوري لمدربي الفنون القتالية (KMAIA)، وتعيين طارق سيد إبراهيم ممثلاً وطنياً للاتحاد في مصر، واعتماد فن القتال الواقعى لجنةً مستقلة داخل الاتحاد.`,
        highlight: `قرار رسمى بأن فن القتال الواقعى أصبح لجنه مستقله داخل الاتحاد الدولى`,
        body: `بكل فخر واعتزاز، أعلن عن حصولي على عضوية مدى الحياة (Life Membership) في الاتحاد الكوري لمدربي الفنون القتالية (KMAIA)، وتعييني رسمياً ممثلاً وطنياً للاتحاد في جمهورية مصر العربية (National Representative – Egypt)، من خلال التعيين الرسمي الصادر مباشرة عن الاتحاد في كوريا.

REAL MARTIAL ART (RMA)

تمثل هذه الخطوة إضافة مهمة لمسيرتنا الدولية، وفرصة جديدة لتوسيع شبكة علاقاتنا وتعاوننا مع المؤسسات القتالية العالمية، وتبادل الخبرات والمعرفة، وفتح آفاق جديدة للتعاون والانتشار الدولي.

ونؤكد أن RMA تحتفظ باستقلالها الفني الكامل وهويتها ومنهجها الخاص، وأننا نؤمن بأن التعاون الدولي هو طريق لتطوير الفنون القتالية وتعزيز حضورها عالمياً.

رسالة شكر وتقدير

خالص الشكر والتقدير إلى Master Richard H. Hackworth على ثقته ودعمه وتقديره، وعلى مساهمته في هذه الخطوة المهمة. أعتز بهذه الثقة وأتطلع إلى مستقبل مليء بالعمل المشترك والإنجازات.

من مصر إلى العالم... RMA مستمرة في بناء مستقبلها الدولي!`,
      },
      en: {
        title: `New International Milestone for REAL MARTIAL ART (RMA)`,
        kicker: `Official announcement`,
        summary: `RMA receives Life Membership in the Korean Martial Arts Instructors Association (KMAIA), its founder is appointed National Representative for Egypt, and Real Martial Art is recognized as an Official Committee within KMAIA.`,
        highlight: `An official decision that Real Martial Art has become an independent committee within the international federation.`,
        body: `With pride and appreciation, I announce my Life Membership in the Korean Martial Arts Instructors Association (KMAIA) and my official appointment as the Association's National Representative for Egypt (National Representative – Egypt), through the official appointment issued directly by the Association in Korea.

REAL MARTIAL ART (RMA)

This step is an important addition to our international journey, and a new opportunity to expand our network of relationships and cooperation with martial arts institutions worldwide, to exchange expertise and knowledge, and to open new horizons for cooperation and international reach.

We affirm that RMA retains its full technical independence, its identity and its own methodology, and that we believe international cooperation is the path to developing martial arts and strengthening their presence globally.

A Message of Thanks and Appreciation

My sincere thanks and appreciation to Master Richard H. Hackworth for his trust, support and appreciation, and for his contribution to this important step. I value this trust and look forward to a future full of joint work and achievements.

From Egypt to the world... RMA continues to build its international future!`,
      },
    },
  },
  {
    id: "worldwide-alliance-2026",
    date: "2026-12-09T18:00:00.000Z",
    image: POSTER_IMAGE,
    slug: {
      en: "worldwide-alliance-kmaia-haemukwan-rma",
      ar: "tahaluf-alami-kmaia-hemukwan-rma",
    },
    content: {
      ar: {
        title: `رابطة مدربي الفنون القتالية الكورية، واتحاد الهابكيدو الكوري هيموكوان، واتحاد فن القتال الواقعى يشكلون تحالفًا عالميًا`,
        summary: `شراكة عالمية جديدة توحد القيادات الدولية في الفنون القتالية لتعزيز التدريب والاعتماد والتعاون بين المنظمات.`,
        body: `للنشر الفوري
9 ديسمبر 2026

شراكة عالمية جديدة توحد القيادات الدولية في الفنون القتالية لتعزيز التدريب والاعتماد والتعاون بين المنظمات.

أعلنت رابطة مدربي الفنون القتالية الكورية (KMAIA)، واتحاد الهابكيدو الكوري هيموكوان، واتحاد فن القتال الواقعى اليوم عن تشكيل تحالف عالمي جديد. وقد أُسس هذا التحالف لتعزيز التعاون الدولي بين مجتمعات الفنون القتالية التقليدية والحديثة، ويجمع ثلاث منظمات مرموقة تحت التزام مشترك بالتميز في التدريب وتطوير المدربين والتواصل العالمي.

المؤسسون الأعضاء في التحالف العالمي هم: الجراند ماستر ريتشارد هاكورث، المدير الدولي لرابطة KMAIA؛ والماستر جون والش، مدير رابطة KMAIA لأوروبا وأفريقيا والشرق الأوسط؛ والماستر طارق سيد ابراهيم، مؤسس اتحاد فن القتال الواقعى.

ومن خلال هذا التحالف، ستتعاون المنظمات الشريكة في الندوات الدولية ومعايير اعتماد المدربين والاعتراف بالرتب وبرامج التبادل الثقافي. ومن خلال تجميع عقود من الخبرة التدريبية والبنية التنظيمية، يهدف التحالف إلى دعم أصحاب المدارس والمدربين والطلاب في جميع أنحاء العالم مع الحفاظ على المبادئ الأساسية والسلامة الفنية لكل اتحاد عضو.

وقال الجراند ماستر ريتشارد هاكورث، المدير الدولي لرابطة KMAIA: "يشكل تشكيل هذا التحالف العالمي خطوة مهمة إلى الأمام لمدربي الفنون القتالية حول العالم. فمن خلال توحيد منظماتنا، يمكننا تقديم دعم أقوى لأعضائنا، والحفاظ على معايير فنية عالية، وخلق فرص جديدة للتدريب وتطوير القيادة عبر الحدود."

وأكد الماستر جون والش، مدير رابطة KMAIA لأوروبا وأفريقيا والشرق الأوسط، على الانتشار الدولي للتحالف قائلًا: "يبحث المدربون والطلاب في جميع أنحاء أوروبا وأفريقيا والشرق الأوسط وخارجها عن قيادة حقيقية وتواصل هادف. هذه الشراكة تبني جسرًا مباشرًا بين الاتحادات حتى تستفيد المدارس في كل مكان من المعرفة المشتركة والدعم المتبادل."

وقال الماستر طارق سيد ابراهيم، مؤسس اتحاد فن القتال الواقعى: "تأسس اتحاد فن القتال الواقعى على المهارة العملية والانضباط والنمو المستمر. ويتيح لنا الانضمام إلى رابطة KMAIA واتحاد الهابكيدو الكوري هيموكوان توسيع هذه المهمة على نطاق عالمي ومنح الممارسين إمكانية الوصول إلى شبكة دولية حقيقية من الخبرات."

عن المنظمات المؤسسة

رابطة مدربي الفنون القتالية الكورية (KMAIA): رابطة دولية مكرسة لدعم مدربي الفنون القتالية الكورية، والحفاظ على المعايير التقليدية، وتعزيز القيادة عبر الفروع العالمية.

اتحاد الهابكيدو الكوري هيموكوان: اتحاد ملتزم بتدريس الهابكيدو والحفاظ عليه وتطويره دوليًا.

اتحاد فن القتال الواقعى: منظمة أسسها الماستر طارق سيد ابراهيم وتركز على التدريب العملي في الفنون القتالية والدفاع عن النفس وتطوير المدربين وبناء المجتمع.`,
      },
      en: {
        title: `Korean Martial Arts Instructors Association, Korea Hapkido Federation Haemukwan, and Real Martial Arts Federation Form Worldwide Alliance`,
        summary: `New global partnership unites international martial arts leadership to advance instruction, certification, and cross-organizational collaboration.`,
        body: `FOR IMMEDIATE RELEASE
December 9, 2026

New global partnership unites international martial arts leadership to advance instruction, certification, and cross-organizational collaboration.

The Korean Martial Arts Instructors Association (KMAIA), the Korea Hapkido Federation Haemukwan, and the Real Martial Arts Federation today announced the formation of a new Worldwide Alliance. Established to strengthen international cooperation across traditional and modern martial arts communities, the alliance brings together three respected organizations under a shared commitment to instructional excellence, instructor development, and global outreach.

The founding members of the Worldwide Alliance are Grandmaster Richard Hackworth, KMAIA International Director; Master John Walsh, KMAIA Director of Europe, Africa and the Middle East; and Master Tarek Vandam, founder of Real Martial Arts.

Through this alliance, the partner organizations will collaborate on international seminars, instructor certification standards, rank recognition, and cultural exchange programs. By pooling decades of teaching experience and organizational infrastructure, the alliance aims to support school owners, instructors, and students worldwide while preserving the core principles and technical integrity of each member federation.

Forming this Worldwide Alliance marks an important step forward for martial arts instructors around the globe, said Grandmaster Richard Hackworth, KMAIA International Director. "By uniting our organizations, we can offer stronger support to our members, uphold high technical standards, and create new opportunities for training and leadership development across borders."

Master John Walsh, KMAIA Director of Europe, Africa and the Middle East, emphasized the alliance's international reach: "Instructors and students across Europe, Africa, the Middle East, and beyond are looking for authentic leadership and meaningful connection. This partnership builds a direct bridge between federations so schools everywhere can benefit from shared knowledge and mutual support."

"Real Martial Arts was built on practical skill, discipline, and continuous growth," said Master Tarek Vandam, founder of Real Martial Arts. "Joining forces with KMAIA and the Korea Hapkido Federation Haemukwan allows us to expand that mission on a global scale and give practitioners access to a truly international network of expertise."

About the Founding Organizations

Korean Martial Arts Instructors Association (KMAIA): An international association dedicated to supporting Korean martial arts instructors, preserving traditional standards, and fostering leadership across global chapters.

Korea Hapkido Federation Haemukwan: A federation committed to the instruction, preservation, and international development of Hapkido.

Real Martial Arts Federation: An organization founded by Master Tarek Vandam focused on practical martial arts training, instructor development, and community building.`,
      },
    },
  },
];

export function postPath(lang: NewsLang, slug: string): string {
  return lang === "ar" ? `/ar/news/${slug}` : `/news/${slug}`;
}

export function findStaticPostBySlug(
  slug: string
): { post: StaticNewsPost; lang: NewsLang } | undefined {
  for (const post of staticNewsPosts) {
    if (post.slug.en === slug) return { post, lang: "en" };
    if (post.slug.ar === slug) return { post, lang: "ar" };
  }
  return undefined;
}

export function dbNewsSlug(id: string | number): string {
  return `news-${id}`;
}

export type ResolvedNewsPost = {
  title: string;
  summary: string;
  body: string;
  image: string;
  slug: string;
  lang: NewsLang;
  date: string;
  isStatic: boolean;
  canonicalPath: string;
  alternatePath: string;
  redirectTo?: string;
  kicker?: string;
  highlight?: string;
  gallery?: { src: string; caption: string }[];
  galleryTitle?: string;
};

export async function resolveNewsPost(
  slug: string,
  lang: NewsLang
): Promise<ResolvedNewsPost | null> {
  const stat = findStaticPostBySlug(slug);
  if (stat) {
    const otherLang: NewsLang = lang === "ar" ? "en" : "ar";
    const content = stat.post.content[lang];
    return {
      title: content.title,
      summary: content.summary,
      body: content.body,
      kicker: content.kicker,
      highlight: content.highlight,
      gallery: stat.post.gallery?.map((item) => ({
        src: item.src,
        caption: item.caption[lang],
      })),
      galleryTitle: stat.post.galleryTitle?.[lang],
      image: stat.post.image,
      slug: stat.post.slug[lang],
      lang,
      date: stat.post.date,
      isStatic: true,
      canonicalPath: postPath(lang, stat.post.slug[lang]),
      alternatePath: postPath(otherLang, stat.post.slug[otherLang]),
      redirectTo:
        stat.lang === lang
          ? undefined
          : postPath(stat.lang, stat.post.slug[stat.lang]),
    };
  }

  const match = /^news-(\d+)$/.exec(slug);
  if (!match) return null;

  const { data } = await supabase
    .from("news")
    .select("id, title, description, image, created_at")
    .eq("id", Number(match[1]))
    .limit(1);
  const row = data?.[0];
  if (!row) return null;

  const description: string = row.description || "";
  return {
    title: row.title || "",
    summary:
      description.length > 180 ? `${description.slice(0, 177)}...` : description,
    body: description,
    image: row.image || "",
    slug,
    lang,
    date: row.created_at || new Date().toISOString(),
    isStatic: false,
    canonicalPath: postPath(lang, slug),
    alternatePath: postPath(lang === "ar" ? "en" : "ar", slug),
  };
}
