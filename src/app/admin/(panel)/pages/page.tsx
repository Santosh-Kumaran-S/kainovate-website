import Link from "next/link";
import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { sitePages } from "@/db/schema";
import { can, requireUser } from "@/lib/auth";
import { AdminForm } from "@/components/admin/AdminForm";
import { PAGE_SLUGS } from "@/content/defaults";
import { getPage } from "@/lib/content";
import { LEGAL_SLUGS } from "../../resources";
import { savePage } from "../../actions";

const input = "mt-1.5 block w-full border border-graphite/40 bg-white/40 px-3 py-2.5 text-[15px] focus:border-graphite focus:outline-none";
const label = "block text-[11px] font-medium uppercase tracking-[0.18em]";

export default async function PagesAdmin({ searchParams }: { searchParams: Promise<{ slug?: string }> }) {
  const user = await requireUser("pages");
  const sp = await searchParams;
  await getPage("home"); // ensures defaults are seeded
  const rows = await db.select().from(sitePages).orderBy(asc(sitePages.title));
  const ordered = [...rows].sort((a, b) => PAGE_SLUGS.indexOf(a.slug as never) - PAGE_SLUGS.indexOf(b.slug as never));
  const current = sp.slug ? (await db.select().from(sitePages).where(eq(sitePages.slug, sp.slug)).limit(1))[0] : undefined;
  const locked = current && LEGAL_SLUGS.includes(current.slug) && !can(user.role, "legal");

  return (
    <div className="grid gap-10 xl:grid-cols-[16rem_1fr]">
      <div>
        <h1 className="font-serif text-4xl">Pages &amp; SEO</h1>
        <ul className="mt-6 divide-y divide-graphite/15 border-y border-graphite/15 text-sm">
          {ordered.map((p) => (
            <li key={p.slug}>
              <Link href={`/admin/pages?slug=${p.slug}`} className={`block py-2.5 ${current?.slug === p.slug ? "font-semibold underline" : "hover:underline"}`}>
                {p.title}
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <div className="max-w-3xl">
        {!current ? (
          <p className="mt-2 text-lg">Choose a page to edit its copy and search-engine metadata.</p>
        ) : locked ? (
          <p role="alert">Only administrators can edit legal pages.</p>
        ) : (
          <AdminForm key={current.slug} action={savePage.bind(null, current.slug)} submitLabel="Save page" className="space-y-5">
            <h2 className="font-serif text-3xl">{current.title}</h2>
            <p className="text-xs">
              Public URL:{" "}
              <Link className="underline" target="_blank" href={current.slug === "home" ? "/" : `/${current.slug}`}>
                {current.slug === "home" ? "/" : `/${current.slug}`}
              </Link>
            </p>
            <label className={label}>
              Page title (navigation / breadcrumbs)
              <input name="title" required maxLength={120} defaultValue={current.title} className={input} />
            </label>
            <label className={label}>
              Main heading
              <input name="heading" maxLength={300} defaultValue={current.heading} className={input} />
            </label>
            <label className={label}>
              Introduction
              <textarea name="intro" rows={3} maxLength={1200} defaultValue={current.intro} className={input} />
            </label>
            <label className={label}>
              Body (markdown-lite)
              <textarea name="body" rows={16} maxLength={60000} defaultValue={current.body} className={`${input} font-mono text-[13px] leading-relaxed`} />
              <span className="mt-1 block text-xs normal-case tracking-normal text-graphite/75">## Heading · ### Subheading · - list item · **bold** · *italic* · [text](https://link)</span>
            </label>
            <fieldset className="space-y-5 border border-graphite/25 p-5">
              <legend className="px-2 text-[11px] font-medium uppercase tracking-[0.18em]">SEO metadata</legend>
              <label className={label}>
                SEO title
                <input name="seoTitle" maxLength={120} defaultValue={current.seoTitle} className={input} />
              </label>
              <label className={label}>
                Meta description
                <textarea name="seoDescription" rows={3} maxLength={300} defaultValue={current.seoDescription} className={input} />
              </label>
            </fieldset>
          </AdminForm>
        )}
      </div>
    </div>
  );
}
