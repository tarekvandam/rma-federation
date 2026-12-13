import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import NewsPostView from "@/components/NewsPostView";
import { resolveNewsPost } from "@/lib/news";
import { siteMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

const arSiteName = "الاتحاد الدولى لفن القتال الواقعى";

type PageProps = { params: Promise<{ slug: string }> };

function absolute(path: string) {
  return path.startsWith("http") ? path : `${siteMetadata.url}${path}`;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await resolveNewsPost(slug, "ar");
  if (!post || post.redirectTo) return { title: `الأخبار | ${arSiteName}` };

  const url = `${siteMetadata.url}${post.canonicalPath}`;
  const alternate = `${siteMetadata.url}${post.alternatePath}`;
  const image = absolute(post.image);

  return {
    title: `${post.title} | ${arSiteName}`,
    description: post.summary,
    metadataBase: new URL(siteMetadata.url),
    alternates: {
      canonical: url,
      languages: { ar: url, en: alternate, "x-default": alternate },
    },
    openGraph: {
      title: post.title,
      description: post.summary,
      url,
      siteName: arSiteName,
      type: "article",
      locale: "ar_EG",
      publishedTime: post.date,
      images: [{ url: image, alt: post.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.summary,
      images: [image],
    },
    robots: { index: true, follow: true },
  };
}

export default async function ArabicNewsPostPage({ params }: PageProps) {
  const { slug } = await params;
  const post = await resolveNewsPost(slug, "ar");
  if (!post) notFound();
  if (post.redirectTo) redirect(post.redirectTo);

  const url = `${siteMetadata.url}${post.canonicalPath}`;
  const schema = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: post.title,
    description: post.summary,
    image: [absolute(post.image)],
    datePublished: post.date,
    dateModified: post.date,
    inLanguage: "ar",
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    publisher: {
      "@type": "Organization",
      name: arSiteName,
      url: siteMetadata.url,
      logo: { "@type": "ImageObject", url: siteMetadata.logo },
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(schema).replace(/</g, "\\u003c"),
        }}
      />
      <NewsPostView
        lang="ar"
        title={post.title}
        body={post.body}
        image={post.image}
        kicker={post.kicker}
        highlight={post.highlight}
        gallery={post.gallery}
        galleryTitle={post.galleryTitle}
        otherLangHref={post.alternatePath}
        otherLangLabel="Read in English"
      />
    </>
  );
}
