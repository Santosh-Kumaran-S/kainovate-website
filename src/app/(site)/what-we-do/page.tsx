import { ContentPage } from "@/components/ui/ContentPage";
import { Reveal } from "@/components/ui/Reveal";
import { getServices } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

export const revalidate = 300;
export const generateMetadata = () => pageMetadata("what-we-do", "/what-we-do");

export default async function Page() {
  const services = await getServices();
  return (
    <ContentPage slug="what-we-do" eyebrow="What we do">
      <ol className="mb-20 grid gap-px border border-graphite/15 bg-graphite/15 md:grid-cols-2">
        {services.map((s, i) => (
          <li key={s.id} className="bg-mist">
            <Reveal delay={Math.min(i * 0.04, 0.2)} y={14}>
              <article className="h-full p-8 md:p-10">
                <p className="font-serif text-3xl text-blue">{String(i + 1).padStart(2, "0")}</p>
                <h2 className="mt-5 text-xl font-medium leading-snug">{s.title}</h2>
                <p className="mt-3 leading-relaxed text-graphite/85">{s.description}</p>
              </article>
            </Reveal>
          </li>
        ))}
      </ol>
    </ContentPage>
  );
}
