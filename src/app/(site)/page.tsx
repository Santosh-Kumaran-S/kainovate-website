import Link from "next/link";
import { StoryExperience } from "@/components/story/StoryExperience";
import { Container, ButtonLink, Eyebrow } from "@/components/ui/page";
import { Reveal } from "@/components/ui/Reveal";
import { getPage, getServices, getVentures, siteUrl, VENTURE_STATUS_LABEL } from "@/lib/content";
import { jsonLd, pageMetadata } from "@/lib/seo";
import { BRAND_LINE } from "@/content/defaults";

export const revalidate = 300;

export async function generateMetadata() {
  return pageMetadata("home", "/");
}

export default async function HomePage() {
  const [home, services, ventures, innovation, about] = await Promise.all([
    getPage("home"),
    getServices(),
    getVentures(),
    getPage("innovation"),
    getPage("about"),
  ]);
  const featured = ventures[0];

  const org = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "KAINOVATE",
    url: siteUrl(),
    description: home.intro,
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(org) }} />

      {/* Brand introduction + the signature scroll-driven 3D workspace */}
      <StoryExperience
        intro={{ heading: home.heading, text: home.intro }}
        venture={featured ? { name: featured.name, description: featured.description, statusLabel: VENTURE_STATUS_LABEL[featured.status] ?? featured.status } : undefined}
      />

      {/* Capabilities */}
      <section id="capabilities" className="relative bg-mist py-24 md:py-36">
        <Container>
          <div className="grid gap-14 md:grid-cols-[1fr_2fr] md:gap-20">
            <Reveal>
              <Eyebrow>Capabilities</Eyebrow>
              <h2 className="font-serif text-[clamp(2.1rem,4vw,3.6rem)] leading-[1.04]">One process, from first question to finished product.</h2>
              <div className="mt-8">
                <ButtonLink href="/what-we-do" variant="line">
                  What we do
                </ButtonLink>
              </div>
            </Reveal>
            <ul className="divide-y divide-graphite/15 border-y border-graphite/15">
              {services.map((s, i) => (
                <li key={s.id}>
                  <Reveal delay={Math.min(i * 0.05, 0.3)} y={16}>
                    <div className="grid gap-3 py-7 sm:grid-cols-[4rem_1fr_1.4fr] sm:items-baseline">
                      <span className="font-serif text-xl text-blue">{String(i + 1).padStart(2, "0")}</span>
                      <h3 className="text-lg font-medium leading-snug">{s.title}</h3>
                      <p className="text-[15px] leading-relaxed text-graphite/85">{s.description}</p>
                    </div>
                  </Reveal>
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </section>

      {/* Venture showcase */}
      <section id="ventures" className="relative overflow-hidden bg-graphite py-24 text-mist md:py-36">
        <div className="paper-grain absolute inset-0 opacity-50" aria-hidden="true" />
        <Container className="relative">
          <Reveal>
            <p className="mb-5 flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.28em] text-mist/80">
              <span className="h-px w-8 bg-blue" />
              Ventures
            </p>
            <h2 className="max-w-3xl font-serif text-[clamp(2.1rem,4.4vw,4rem)] leading-[1.04]">We don&apos;t stop at building products. We build what comes next.</h2>
          </Reveal>
          <div className="mt-14 grid gap-6 md:grid-cols-2">
            {ventures.map((v) => (
              <Reveal key={v.id}>
                <article className="group relative h-full border border-mist/25 p-8 transition-colors duration-500 hover:border-mist/60 md:p-10">
                  <div className="mb-10 flex items-center justify-between gap-4">
                    <span className="text-[11px] uppercase tracking-[0.24em] text-mist/70">A KAINOVATE venture</span>
                    <span className="inline-flex items-center gap-2 border border-mist/40 px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.2em]">
                      <span className={`h-1.5 w-1.5 rounded-full bg-blue ${v.status === "in_development" ? "animate-pulse" : ""}`} />
                      {VENTURE_STATUS_LABEL[v.status] ?? v.status}
                    </span>
                  </div>
                  <h3 className="font-serif text-5xl md:text-6xl">{v.name}</h3>
                  <p className="mt-3 text-sm uppercase tracking-[0.16em] text-mist/70">{v.tagline}</p>
                  <p className="mt-6 max-w-xl leading-relaxed text-mist/90">{v.description}</p>
                  <Link
                    href="/ventures"
                    className="mt-9 inline-block border-b border-mist/60 pb-1 text-[11px] font-medium uppercase tracking-[0.22em] hover:border-mist"
                  >
                    About our ventures →
                  </Link>
                </article>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      {/* Innovation */}
      <section className="relative bg-grey py-24 md:py-36">
        <div className="paper-grain absolute inset-0" aria-hidden="true" />
        <Container className="relative grid gap-12 md:grid-cols-2 md:gap-20">
          <Reveal>
            <Eyebrow>Innovation</Eyebrow>
            <h2 className="font-serif text-[clamp(2.1rem,4vw,3.6rem)] leading-[1.04]">{innovation.heading}</h2>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="max-w-xl text-lg leading-relaxed">{innovation.intro}</p>
            <ul className="mt-8 grid gap-3 text-sm sm:grid-cols-2">
              {["Observation before invention", "Systems thinking", "Craft in the details", "Refinement as a discipline"].map((x) => (
                <li key={x} className="flex items-center gap-3 border-t border-graphite/25 pt-3">
                  <span className="h-1.5 w-1.5 rounded-full bg-blue" />
                  {x}
                </li>
              ))}
            </ul>
            <div className="mt-10">
              <ButtonLink href="/innovation" variant="line">
                Our approach
              </ButtonLink>
            </div>
          </Reveal>
        </Container>
      </section>

      {/* About */}
      <section className="bg-mist py-24 md:py-36">
        <Container className="grid gap-12 md:grid-cols-[2fr_1fr] md:gap-20">
          <Reveal>
            <Eyebrow>About KAINOVATE</Eyebrow>
            <h2 className="max-w-3xl font-serif text-[clamp(2.1rem,4vw,3.6rem)] leading-[1.04]">{about.heading}</h2>
            <p className="mt-8 max-w-2xl text-lg leading-relaxed text-graphite/90">{about.intro}</p>
          </Reveal>
          <Reveal delay={0.1} className="self-end">
            <ButtonLink href="/about">Read more</ButtonLink>
          </Reveal>
        </Container>
      </section>

      {/* Contact CTA */}
      <section className="relative overflow-hidden bg-blue py-24 text-mist md:py-36">
        <div className="absolute inset-0 bg-graphite/40" aria-hidden="true" />
        <div className="paper-grain absolute inset-0" aria-hidden="true" />
        <Container className="relative text-center">
          <Reveal>
            <p className="mx-auto max-w-4xl font-serif text-[clamp(2.2rem,5vw,4.6rem)] leading-[1.04]">{BRAND_LINE}</p>
            <div className="mt-12 flex justify-center">
              <Link
                href="/contact"
                className="group inline-flex items-center gap-3 border border-mist px-9 py-5 text-[11px] font-medium uppercase tracking-[0.24em] transition-colors duration-300 hover:bg-mist hover:text-graphite"
              >
                Start a conversation
                <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">
                  →
                </span>
              </Link>
            </div>
          </Reveal>
        </Container>
      </section>
    </>
  );
}

