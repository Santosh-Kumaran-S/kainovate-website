import { Container, PageHero } from "@/components/ui/page";
import { ContactForm } from "@/components/forms/ContactForm";
import { getPage } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

export const revalidate = 300;
export const generateMetadata = () => pageMetadata("contact", "/contact");

export default async function Page() {
  const page = await getPage("contact");
  return (
    <>
      <PageHero eyebrow="Contact" heading={page.heading} intro={page.intro} />
      <section className="bg-mist py-16 md:py-24">
        <Container className="grid gap-16 md:grid-cols-[1fr_1.5fr]">
          <aside className="text-graphite/90">
            <h2 className="font-serif text-3xl">Before you write</h2>
            <ul className="mt-6 space-y-4 text-[15px] leading-relaxed">
              <li>Tell us what you are trying to build, and for whom.</li>
              <li>Share any timeline or constraints you already know.</li>
              <li>We reply personally by email — usually within a few working days.</li>
            </ul>
            <p className="mt-8 text-sm leading-relaxed text-graphite/80">
              Looking for work with us? Visit <a className="underline underline-offset-4 hover:text-blue" href="/careers">Careers</a> to upload a CV.
            </p>
          </aside>
          <ContactForm />
        </Container>
      </section>
    </>
  );
}
