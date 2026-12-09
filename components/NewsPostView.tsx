import Link from "next/link";
import type { NewsLang } from "@/lib/news";

const copy = {
  en: { back: "All news", kicker: "Press release" },
  ar: { back: "كل الأخبار", kicker: "بيان صحفي" },
};

export default function NewsPostView({
  lang,
  title,
  body,
  image,
  otherLangHref,
  otherLangLabel,
}: {
  lang: NewsLang;
  title: string;
  body: string;
  image: string;
  otherLangHref: string;
  otherLangLabel: string;
}) {
  const rtl = lang === "ar";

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
          {copy[lang].kicker}
        </p>

        <h1
          className={`text-3xl font-black leading-tight sm:text-4xl ${
            rtl ? "text-right" : ""
          }`}
        >
          {title}
        </h1>

        {image ? (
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
      </article>
    </main>
  );
}
