import { db } from "@/db";
import { applications, articles, enquiries, jobs, media, services, sitePages, users, ventures } from "@/db/schema";
import { authorize } from "@/lib/auth";

export const dynamic = "force-dynamic";

/** Administrator-only JSON export. Password hashes and sessions are excluded. */
export async function GET() {
  if (!(await authorize("backup"))) return new Response("Forbidden", { status: 403 });
  const [pages, svc, vent, arts, jobRows, enq, apps, med, usr] = await Promise.all([
    db.select().from(sitePages),
    db.select().from(services),
    db.select().from(ventures),
    db.select().from(articles),
    db.select().from(jobs),
    db.select().from(enquiries),
    db.select().from(applications),
    db.select().from(media),
    db.select({ id: users.id, email: users.email, name: users.name, role: users.role, active: users.active, createdAt: users.createdAt }).from(users),
  ]);
  const body = JSON.stringify({ exportedAt: new Date().toISOString(), version: 1, pages, services: svc, ventures: vent, articles: arts, jobs: jobRows, enquiries: enq, applications: apps, media: med, users: usr }, null, 2);
  return new Response(body, {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="kainovate-export-${new Date().toISOString().slice(0, 10)}.json"`,
      "Cache-Control": "no-store",
    },
  });
}
