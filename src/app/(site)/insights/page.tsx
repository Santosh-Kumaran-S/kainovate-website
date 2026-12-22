import Link from "next/link";
import { Container, PageHero } from "@/components/ui/page";
import { Reveal } from "@/components/ui/Reveal";
import { getArticles, getPage } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

export const revalidate = 300;
export const generateMetadata = () => pageMetadata("insights", "/insights");

const fmt = (d: Date | null) => (d ? new Intl.DateTimeFormat("en", { dateStyle: "long" }).format(d) : "");

export default async function Page() {
  const [page, articles] = await Promise.all([getPage("insights"), getArticles()]);
  return (
    <>
      <PageHero eyebrow="Insights" heading={page.heading} intro={page.intro} />
      <section className="bg-mist py-16 md:py-24">
        <Container>
          {articles.length === 0 ? (
            <p className="text-lg">New articles are on their way.</p>
          ) : (
            <ul className="divide-y divide-graphite/15 border-y border-graphite/15">
              {articles.map((a, i) => (
                <li key={a.id}>
                  <Reveal delay={Math.min(i * 0.05, 0.25)} y={14}>
                    <Link href={`/insights/${a.slug}`} className="group grid gap-4 py-9 md:grid-cols-[12rem_1fr_auto] md:items-baseline md:gap-10">
                      <time dateTime={a.publishedAt?.toISOString()} className="text-[11px] font-medium uppercase tracking-[0.2em] text-graphite/80">
                        {fmt(a.publishedAt)}
                      </time>
                      <div>
                        <h2 className="font-serif text-3xl leading-tight transition-colors group-hover:text-blue md:text-4xl">{a.title}</h2>
                        {a.excerpt && <p className="mt-3 max-w-2xl leading-relaxed text-graphite/85">{a.excerpt}</p>}
                      </div>
                      <span aria-hidden="true" className="hidden text-xl transition-transform group-hover:translate-x-1 md:block">
                        →
                      </span>
                    </Link>
                  </Reveal>
                </li>
              ))}
            </ul>
          )}
        </Container>
      </section>
    </>
  );
}
