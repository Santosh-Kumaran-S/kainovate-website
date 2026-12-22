import type { ReactNode } from "react";
import { Container, ButtonLink, PageHero } from "@/components/ui/page";
import { Prose } from "@/components/ui/Prose";
import { Reveal } from "@/components/ui/Reveal";
import { getPage } from "@/lib/content";
import { BRAND_LINE } from "@/content/defaults";

export function CtaBand({ title = BRAND_LINE }: { title?: string }) {
  return (
    <section className="relative overflow-hidden bg-graphite py-20 text-mist md:py-28">
      <div className="paper-grain absolute inset-0 opacity-50" aria-hidden="true" />
      <Container className="relative flex flex-col items-start justify-between gap-10 md:flex-row md:items-end">
        <p className="max-w-3xl font-serif text-[clamp(1.9rem,3.8vw,3.4rem)] leading-[1.06]">{title}</p>
        <Link2 />
      </Container>
    </section>
  );
}

function Link2() {
  return (
    <a
      href="/contact"
      className="group inline-flex shrink-0 items-center gap-3 border border-mist px-8 py-4 text-[11px] font-medium uppercase tracking-[0.22em] transition-colors hover:bg-mist hover:text-graphite"
    >
      Start a conversation
      <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">
        →
      </span>
    </a>
  );
}

/** Standard CMS-driven page: hero + markdown body + optional extras. */
export async function ContentPage({ slug, eyebrow, children, cta = true }: { slug: string; eyebrow: string; children?: ReactNode; cta?: boolean }) {
  const page = await getPage(slug);
  return (
    <>
      <PageHero eyebrow={eyebrow} heading={page.heading || page.title} intro={page.intro} />
      <section className="bg-mist py-16 md:py-24">
        <Container>
          {page.body && (
            <Reveal>
              <Prose text={page.body} />
            </Reveal>
          )}
          {children}
        </Container>
      </section>
      {cta && <CtaBand />}
    </>
  );
}

export { ButtonLink };
