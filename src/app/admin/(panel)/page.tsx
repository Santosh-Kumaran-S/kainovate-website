import Link from "next/link";
import { count, eq } from "drizzle-orm";
import { db } from "@/db";
import { applications, articles, enquiries, jobs, media } from "@/db/schema";
import { can, requireUser } from "@/lib/auth";

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ denied?: string }> }) {
  const user = await requireUser();
  const sp = await searchParams;
  const n = async (q: Promise<{ n: number }[]>) => (await q)[0].n;
  const [newEnq, newApps, posts, openJobs, files] = await Promise.all([
    n(db.select({ n: count() }).from(enquiries).where(eq(enquiries.status, "new"))),
    n(db.select({ n: count() }).from(applications).where(eq(applications.status, "new"))),
    n(db.select({ n: count() }).from(articles).where(eq(articles.published, true))),
    n(db.select({ n: count() }).from(jobs).where(eq(jobs.open, true))),
    n(db.select({ n: count() }).from(media).where(eq(media.kind, "media"))),
  ]);
  const cards = [
    { label: "New enquiries", value: newEnq, href: "/admin/enquiries", perm: "enquiries" },
    { label: "New applications", value: newApps, href: "/admin/applications", perm: "applications" },
    { label: "Published articles", value: posts, href: "/admin/content/articles", perm: "articles" },
    { label: "Open positions", value: openJobs, href: "/admin/content/jobs", perm: "jobs" },
    { label: "Media files", value: files, href: "/admin/media", perm: "media" },
  ].filter((c) => can(user.role, c.perm));

  return (
    <div>
      <h1 className="font-serif text-4xl">Welcome, {user.name.split(" ")[0]}.</h1>
      {sp.denied && <p role="alert" className="mt-4 border-l-2 border-graphite bg-grey/50 px-3 py-2 text-sm font-medium">Your role does not have access to that area.</p>}
      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((c) => (
          <Link key={c.label} href={c.href} className="border border-graphite/25 p-6 transition-colors hover:border-graphite hover:bg-grey/30">
            <p className="font-serif text-5xl">{c.value}</p>
            <p className="mt-2 text-[11px] font-medium uppercase tracking-[0.18em]">{c.label}</p>
          </Link>
        ))}
      </div>
      <section className="mt-12 max-w-2xl text-sm leading-relaxed">
        <h2 className="font-serif text-2xl">Reminders</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5">
          <li>Public pages refresh within a few minutes of saving.</li>
          <li>Back up the database and the uploads folder regularly (Backup page).</li>
          <li>Venture statuses must stay truthful — only mark a venture &ldquo;Launched&rdquo; once it is live.</li>
        </ul>
      </section>
    </div>
  );
}
