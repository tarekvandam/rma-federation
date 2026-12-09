import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { generateMetadata as pageMetadata, siteMetadata } from "@/lib/seo";
import { COACH_DETAIL_FIELDS, CoachDetail, detailValue } from "@/lib/coachDetails";

export const dynamic = "force-dynamic";

type Certificate = { title?: string; issuer?: string; year?: string; note?: string; image?: string };
type Detail = CoachDetail;

type Coach = {
  id: number;
  name: string;
  slug: string | null;
  image: string | null;
  country: string | null;
  degree: string | null;
  title: string | null;
  bio: string | null;
  bio_ar: string | null;
  certificates: Certificate[] | null;
  details: Detail[] | null;
};

async function getCoach(slugOrId: string): Promise<Coach | null> {
  const bySlug = await supabase.from("course_coaches").select("*").eq("slug", slugOrId).limit(1);
  if (bySlug.data && bySlug.data.length > 0) return bySlug.data[0] as Coach;

  // Older links (or a slug that has not been generated yet) still work by id.
  if (/^\d+$/.test(slugOrId)) {
    const byId = await supabase.from("course_coaches").select("*").eq("id", Number(slugOrId)).limit(1);
    if (byId.data && byId.data.length > 0) return byId.data[0] as Coach;
  }
  return null;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const coach = await getCoach(slug);
  if (!coach) {
    return pageMetadata("Coach not found — RMA Federation", "This coach profile is not available.");
  }

  const role = (coach.title || coach.degree || "Coach").trim();
  const description =
    (coach.bio || "").trim().slice(0, 300) ||
    `${coach.name} — ${role}${coach.country ? `, ${coach.country}` : ""} — Real Martial Art Federation (RMA). Profile, certificates and details.`;

  const metadata = pageMetadata(`${coach.name} — ${role}`, description);
  return {
    ...metadata,
    alternates: { canonical: `/players/coaches/${coach.slug || coach.id}` },
    openGraph: {
      ...(metadata.openGraph || {}),
      title: `${coach.name} — ${role}`,
      description,
      url: `${siteMetadata.url}/players/coaches/${coach.slug || coach.id}`,
      ...(coach.image ? { images: [{ url: coach.image, alt: coach.name }] } : {}),
    },
  };
}

export default async function CoachProfilePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const coach = await getCoach(slug);
  if (!coach) notFound();

  const certificates = (coach.certificates || []).filter((c) => c && (c.title || c.image));
  // Fixed detail fields, in a stable order; anything empty is skipped.
  const details = COACH_DETAIL_FIELDS.map((f) => ({
    label: f.labelEn,
    key: f.key,
    value: detailValue(coach.details, f.key),
  })).filter((d) => d.value !== "");
  const role = (coach.title || "").trim();
  const bio = (coach.bio || "").trim();
  const bioAr = (coach.bio_ar || "").trim();
  const hasProfile = Boolean(bio || bioAr || certificates.length > 0 || details.length > 0);

  const schema = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: coach.name,
    jobTitle: role || coach.degree || "Coach",
    image: coach.image || undefined,
    description: bio || undefined,
    nationality: coach.country || undefined,
    url: `${siteMetadata.url}/players/coaches/${coach.slug || coach.id}`,
    worksFor: { "@type": "SportsOrganization", name: siteMetadata.title, url: siteMetadata.url },
  };

  return (
    <main className="bg-black text-white min-h-screen pt-32 px-4 sm:px-6 pb-20">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />

      <div className="max-w-6xl mx-auto">
        <Link
          href="/players/coaches"
          className="inline-flex rounded-full border border-zinc-700 px-5 py-2 text-sm text-gray-300 hover:border-red-600 hover:text-white transition"
        >
          ← All coaches
        </Link>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-[320px_1fr] gap-8 lg:gap-12 items-start">
          <div className="bg-zinc-900 rounded-2xl border border-zinc-800 overflow-hidden" style={{ aspectRatio: "3/4" }}>
            {coach.image ? (
              <img src={coach.image} alt={coach.name} className="w-full h-full object-contain" />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <span className="text-6xl text-zinc-700">{coach.name.charAt(0).toUpperCase()}</span>
              </div>
            )}
          </div>

          <div>
            {coach.degree && (
              <span className="inline-flex rounded-full bg-red-600 text-white px-4 py-1 text-xs font-bold uppercase tracking-wider">
                {coach.degree}
              </span>
            )}
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold mt-4">{coach.name}</h1>
            {role && <p className="text-lg text-red-400 mt-2">{role}</p>}
            <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm text-gray-400">
              {coach.country && <span>🌍 {coach.country}</span>}
              <span>RMA Federation</span>
            </div>

            {bio && <p className="mt-6 text-gray-300 leading-relaxed whitespace-pre-line">{bio}</p>}
            {bioAr && (
              <p dir="rtl" className="mt-4 text-gray-300 leading-relaxed whitespace-pre-line text-right">
                {bioAr}
              </p>
            )}

            {!hasProfile && (
              <p className="mt-6 text-sm text-gray-500">
                This coach&apos;s full profile is being prepared. Certificates and details will appear here.
              </p>
            )}
          </div>
        </div>

        {details.length > 0 && (
          <section className="mt-16">
            <h2 className="text-2xl font-bold mb-6">
              Details <span className="text-red-600">/ التفاصيل</span>
            </h2>
            <dl className="bg-zinc-900 rounded-2xl border border-zinc-800 divide-y divide-zinc-800">
              {details.map((d) => (
                <div key={d.key} className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-6 px-5 py-4">
                  <dt className="text-sm uppercase tracking-wider text-gray-500 sm:w-56 shrink-0">{d.label}</dt>
                  <dd className="text-gray-200 whitespace-pre-line">
                    {d.key === "phone" ? (
                      <a href={`tel:${d.value.replace(/\s+/g, "")}`} className="hover:text-red-400 transition">
                        {d.value}
                      </a>
                    ) : (
                      d.value
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        )}

        {certificates.length > 0 && (
          <section className="mt-16">
            <h2 className="text-2xl font-bold mb-6">
              Certificates <span className="text-red-600">/ الشهادات</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {certificates.map((c, i) => (
                <div key={i} className="bg-zinc-900 rounded-2xl border border-zinc-800 overflow-hidden flex flex-col">
                  {c.image ? (
                    <a href={c.image} target="_blank" rel="noopener noreferrer" className="block bg-zinc-800">
                      <img
                        src={c.image}
                        alt={c.title || `Certificate ${i + 1}`}
                        className="w-full h-48 object-cover hover:opacity-90 transition"
                      />
                    </a>
                  ) : (
                    <div className="h-24 bg-gradient-to-br from-red-600/20 to-zinc-900 flex items-center justify-center text-3xl">
                      🎓
                    </div>
                  )}
                  <div className="p-5">
                    <p className="font-bold text-white">{c.title}</p>
                    {(c.issuer || c.year) && (
                      <p className="text-sm text-gray-400 mt-1">
                        {[c.issuer, c.year].filter(Boolean).join(" · ")}
                      </p>
                    )}
                    {c.note && <p className="text-sm text-gray-500 mt-2 whitespace-pre-line">{c.note}</p>}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
