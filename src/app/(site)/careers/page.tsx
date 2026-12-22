import { Container, PageHero } from "@/components/ui/page";
import { Prose } from "@/components/ui/Prose";
import { ApplyButton, ApplyForm } from "@/components/forms/ApplyForm";
import { getOpenJobs, getPage } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

export const revalidate = 120;
export const generateMetadata = () => pageMetadata("careers", "/careers");

export default async function Page() {
  const [page, jobs] = await Promise.all([getPage("careers"), getOpenJobs()]);
  return (
    <>
      <PageHero eyebrow="Careers" heading={page.heading} intro={page.intro} />
      <section className="bg-mist py-16 md:py-24">
        <Container className="grid gap-16 md:grid-cols-[1fr_1.2fr]">
          <div>
            {page.body && <Prose text={page.body} />}
            <h2 className="mb-6 mt-14 font-serif text-3xl">Open positions</h2>
            {jobs.length === 0 ? (
              <p className="border border-graphite/25 p-6 leading-relaxed text-graphite/90">
                There are no open positions at the moment. You are very welcome to send a general application — we keep applications only for as long as needed.
              </p>
            ) : (
              <ul className="divide-y divide-graphite/15 border-y border-graphite/15">
                {jobs.map((j) => (
                  <li key={j.id} className="py-6">
                    <h3 className="text-xl font-medium">{j.title}</h3>
                    <p className="mt-1 text-[11px] font-medium uppercase tracking-[0.18em] text-graphite/80">
                      {[j.department, j.location, j.employmentType].filter(Boolean).join(" · ")}
                    </p>
                    {j.summary && <p className="mt-3 leading-relaxed">{j.summary}</p>}
                    {j.description && (
                      <details className="mt-3 group">
                        <summary className="cursor-pointer text-sm underline underline-offset-4">Role details</summary>
                        <div className="mt-4">
                          <Prose text={j.description} />
                        </div>
                      </details>
                    )}
                    <div className="mt-4">
                      <ApplyButton jobId={j.id}>Apply for this role →</ApplyButton>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div id="apply" className="scroll-mt-28">
            <h2 className="mb-8 font-serif text-3xl">Apply &amp; upload your CV</h2>
            <ApplyForm jobs={jobs.map((j) => ({ id: j.id, title: j.title }))} />
          </div>
        </Container>
      </section>
    </>
  );
}
