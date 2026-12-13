import Link from "next/link";
import type { NewsLang } from "@/lib/news";

const copy = {
  en: {
    back: "All news",
    kicker: "Press release",
    decision: "The official decision",
    open: "Open full size",
  },
  ar: {
    back: "كل الأخبار",
    kicker: "بيان صحفي",
    decision: "القرار الرسمي",
    open: "افتح الصورة بالحجم الكامل",
  },
};

export default function NewsPostView({
  lang,
  title,
  body,
  image,
  kicker,
  highlight,
  gallery,
  galleryTitle,
  otherLangHref,
  otherLangLabel,
}: {
  lang: NewsLang;
  title: string;
  body: string;
  image: string;
  kicker?: string;
  highlight?: string;
  gallery?: { src: string; caption: string }[];
  galleryTitle?: string;
  otherLangHref: string;
  otherLangLabel: string;
}) {
  const rtl = lang === "ar";
  const hasGallery = Boolean(gallery && gallery.length > 0);

  return (
    <main
      dir={rtl ? "rtl" : "ltr"}
      className="min-h-screen bg-black px-4 pb-20 pt-32 text-white sm:px-6"
    >
      <article className="mx-auto max-w-3xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-3 text-sm">
          <Link
            href="/news"
            className="rounded-full border border-zinc-700 px-4 py-2 text-gray-300 transition hover:border-red-600/60 hover:text-white"
          >
            {copy[lang].back}
          </Link>
          <Link
            href={otherLangHref}
            className="rounded-full border border-red-500/30 bg-red-500/10 px-4 py-2 font-semibold text-red-300 transition hover:bg-red-500/20 hover:text-white"
          >
            {otherLangLabel}
          </Link>
        </div>

        <p className="mb-4 text-xs uppercase tracking-[0.4em] text-red-400/80">
          {kicker || copy[lang].kicker}
        </p>

        <h1
          className={`text-3xl font-black leading-tight sm:text-4xl ${
            rtl ? "text-right" : ""
          }`}
        >
          {title}
        </h1>

        {highlight ? (
          <div
            className={`mt-8 rounded-2xl border border-red-500/30 bg-red-500/10 px-5 py-5 sm:px-6 sm:py-6 ${
              rtl ? "text-right" : ""
            }`}
          >
            <p className="mb-2 text-xs uppercase tracking-[0.35em] text-red-300/80">
              {copy[lang].decision}
            </p>
            <p className="text-lg font-semibold leading-8 text-white sm:text-xl sm:leading-9">
              {highlight}
            </p>
          </div>
        ) : null}

        {image && !hasGallery ? (
          <img
            src={image}
            alt={title}
            className="mt-8 w-full rounded-2xl border border-zinc-800"
          />
        ) : null}

        <div
          className={`mt-8 whitespace-pre-line text-base leading-8 text-gray-300 sm:text-lg sm:leading-9 ${
            rtl ? "text-right" : ""
          }`}
        >
          {body}
        </div>

        {hasGallery ? (
          <section className={rtl ? "mt-14 text-right" : "mt-14"}>
            <h2 className="mb-6 text-xs uppercase tracking-[0.4em] text-red-400/80">
              {galleryTitle || copy[lang].kicker}
            </h2>
            <div className="space-y-10">
              {gallery!.map((item) => (
                <figure key={item.src} className="m-0">
                  <a
                    href={item.src}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block rounded-2xl border border-zinc-800 bg-zinc-950 p-2 transition hover:border-red-600/50"
                  >
                    <img
                      src={item.src}
                      alt={item.caption}
                      className="w-full rounded-xl"
                    />
                  </a>
                  <figcaption className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm leading-7 text-gray-400">
                    <span>{item.caption}</span>
                    <a
                      href={item.src}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-red-400 transition hover:text-white"
                    >
                      {copy[lang].open}
                    </a>
                  </figcaption>
                </figure>
              ))}
            </div>
          </section>
        ) : null}
      </article>
    </main>
  );
}
