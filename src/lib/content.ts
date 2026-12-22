import { cache } from "react";
import { and, asc, count, desc, eq, lte } from "drizzle-orm";
import { db } from "@/db";
import { articles, jobs, services, sitePages, ventures } from "@/db/schema";
import {
  DEFAULT_ARTICLES,
  DEFAULT_PAGES,
  DEFAULT_SERVICES,
  DEFAULT_VENTURES,
  type PageDefaults,
} from "@/content/defaults";

let seeding: Promise<void> | null = null;

/** Seeds default content once per process (idempotent; never overwrites edits). */
async function ensureSeed() {
  if (!seeding) {
    seeding = (async () => {
      await db.insert(sitePages).values(DEFAULT_PAGES).onConflictDoNothing();
      const [s] = await db.select({ n: count() }).from(services);
      if (s.n === 0) {
        await db.insert(services).values(DEFAULT_SERVICES.map((v, i) => ({ ...v, sortOrder: i + 1 })));
      }
      const [v] = await db.select({ n: count() }).from(ventures);
      if (v.n === 0) await db.insert(ventures).values(DEFAULT_VENTURES.map((x, i) => ({ ...x, sortOrder: i + 1 })));
      const [a] = await db.select({ n: count() }).from(articles);
      if (a.n === 0) {
        const base = Date.now();
        await db.insert(articles).values(
          DEFAULT_ARTICLES.map((x, i) => ({ ...x, published: true, publishedAt: new Date(base - i * 86_400_000 * 9) })),
        );
      }
    })().catch((err) => {
      seeding = null;
      throw err;
    });
  }
  return seeding;
}

export type PageContent = PageDefaults;

export const getPage = cache(async (slug: string): Promise<PageContent> => {
  const fallback = DEFAULT_PAGES.find((p) => p.slug === slug) ?? DEFAULT_PAGES[0];
  try {
    await ensureSeed();
    const [row] = await db.select().from(sitePages).where(eq(sitePages.slug, slug)).limit(1);
    return row ? { ...row } : fallback;
  } catch {
    return fallback;
  }
});

export const getServices = cache(async () => {
  try {
    await ensureSeed();
    return await db.select().from(services).where(eq(services.published, true)).orderBy(asc(services.sortOrder), asc(services.id));
  } catch {
    return DEFAULT_SERVICES.map((s, i) => ({ id: i + 1, sortOrder: i + 1, published: true, ...s }));
  }
});

export const getVentures = cache(async () => {
  try {
    await ensureSeed();
    return await db.select().from(ventures).where(eq(ventures.published, true)).orderBy(asc(ventures.sortOrder), asc(ventures.id));
  } catch {
    return DEFAULT_VENTURES.map((v, i) => ({ id: i + 1, sortOrder: i + 1, published: true, ...v }));
  }
});

export const getArticles = cache(async (limit = 50) => {
  try {
    await ensureSeed();
    return await db
      .select()
      .from(articles)
      .where(and(eq(articles.published, true), lte(articles.publishedAt, new Date())))
      .orderBy(desc(articles.publishedAt))
      .limit(limit);
  } catch {
    return [];
  }
});

export const getArticle = cache(async (slug: string) => {
  try {
    await ensureSeed();
    const [row] = await db
      .select()
      .from(articles)
      .where(and(eq(articles.slug, slug), eq(articles.published, true), lte(articles.publishedAt, new Date())))
      .limit(1);
    return row ?? null;
  } catch {
    return null;
  }
});

export const getOpenJobs = cache(async () => {
  try {
    return await db.select().from(jobs).where(eq(jobs.open, true)).orderBy(desc(jobs.createdAt));
  } catch {
    return [];
  }
});

export const VENTURE_STATUS_LABEL: Record<string, string> = {
  concept: "Concept",
  in_development: "Under development",
  launched: "Launched",
  paused: "Paused",
};

export function siteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
}
