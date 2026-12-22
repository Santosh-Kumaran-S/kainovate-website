import type { MetadataRoute } from "next";
import { getArticles, siteUrl } from "@/lib/content";

export const revalidate = 3600;

const PATHS = ["", "/about", "/what-we-do", "/ventures", "/innovation", "/leadership", "/careers", "/insights", "/contact", "/privacy-policy", "/terms-and-conditions"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const articles = await getArticles(200);
  return [
    ...PATHS.map((p) => ({ url: `${base}${p}`, changeFrequency: "monthly" as const, priority: p === "" ? 1 : 0.7 })),
    ...articles.map((a) => ({ url: `${base}/insights/${a.slug}`, lastModified: a.updatedAt, changeFrequency: "yearly" as const, priority: 0.6 })),
  ];
}
