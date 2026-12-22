import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container, Eyebrow } from "@/components/ui/page";
import { Prose } from "@/components/ui/Prose";
import { CtaBand } from "@/components/ui/ContentPage";
import { getArticle, siteUrl } from "@/lib/content";
import { jsonLd } from "@/lib/seo";

export const revalidate = 300;

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const a = await getArticle(slug);
  if (!a) return { title: "Article not found", robots: { index: false } };
  const title = a.seoTitle || `${a.title} — KAINOVATE Insights`;
  const description = a.seoDescription || a.excerpt;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: `/insights/${a.slug}` },
    openGraph: { type: "article", title, description, url: `${siteUrl()}/insights/${a.slug}`, publishedTime: a.publishedAt?.toISOString(), authors: [a.author] },
  };
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const a = await getArticle(slug);
  if (!a) notFound();

  const ld = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: a.title,
    description: a.excerpt,
    datePublished: a.publishedAt?.toISOString(),
    dateModified: a.updatedAt.toISOString(),
    author: { "@type": "Organization", name: a.author },
    publisher: { "@type": "Organization", name: "KAINOVATE" },
    mainEntityOfPage: `${siteUrl()}/insights/${a.slug}`,
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(ld) }} />
      <article>
        <header className="relative bg-grey pb-14 pt-36 md:pb-20 md:pt-48">
          <div className="paper-grain absolute inset-0" aria-hidden="true" />
          <Container className="relative">
            <Eyebrow>Insights</Eyebrow>
            <h1 className="max-w-4xl font-serif text-[clamp(2.3rem,5vw,4.4rem)] leading-[1.04]">{a.title}</h1>
            <p className="mt-8 text-[11px] font-medium uppercase tracking-[0.2em]">
              <time dateTime={a.publishedAt?.toISOString()}>{a.publishedAt ? new Intl.DateTimeFormat("en", { dateStyle: "long" }).format(a.publishedAt) : ""}</time>
              {" · "}
              {a.author}
            </p>
          </Container>
        </header>
        <section className="bg-mist py-16 md:py-24">
          <Container>
            {a.excerpt && <p className="mb-10 max-w-2xl font-serif text-2xl italic leading-snug md:text-3xl">{a.excerpt}</p>}
            <Prose text={a.body} />
            <p className="mt-16">
              <Link href="/insights" className="border-b border-graphite pb-0.5 text-[11px] font-medium uppercase tracking-[0.2em] hover:text-blue">
                ← All insights
              </Link>
            </p>
          </Container>
        </section>
      </article>
      <CtaBand />
    </>
  );
}
