import { ContentPage } from "@/components/ui/ContentPage";
import { Reveal } from "@/components/ui/Reveal";
import { StatusBadge } from "@/components/ui/page";
import { getVentures } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

export const revalidate = 300;
export const generateMetadata = () => pageMetadata("ventures", "/ventures");

export default async function Page() {
  const ventures = await getVentures();
  return (
    <ContentPage slug="ventures" eyebrow="Our ventures">
      <ul className="space-y-8">
        {ventures.map((v) => (
          <li key={v.id}>
            <Reveal>
              <article id={v.slug} className="relative overflow-hidden border border-graphite/25 bg-grey/50 p-8 md:p-12">
                <div className="paper-grain absolute inset-0" aria-hidden="true" />
                <div className="relative grid gap-8 md:grid-cols-[1fr_1.4fr] md:gap-14">
                  <div>
                    <StatusBadge status={v.status} />
                    <h2 className="mt-8 font-serif text-6xl leading-none md:text-7xl">{v.name}</h2>
                    <p className="mt-4 text-[11px] font-medium uppercase tracking-[0.2em] text-graphite/80">{v.tagline}</p>
                  </div>
                  <div className="self-end">
                    <p className="text-lg leading-relaxed">{v.description}</p>
                    {v.status !== "launched" && (
                      <p className="mt-6 border-t border-graphite/20 pt-4 text-sm text-graphite/80">
                        {v.name} is currently {v.status === "in_development" ? "under development" : v.status === "paused" ? "paused" : "at concept stage"} and
                        has not been launched. Details may change as it is built.
                      </p>
                    )}
                  </div>
                </div>
              </article>
            </Reveal>
          </li>
        ))}
      </ul>
    </ContentPage>
  );
}
