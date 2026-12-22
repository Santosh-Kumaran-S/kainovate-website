import type { Metadata } from "next";
import { getPage, siteUrl } from "@/lib/content";

/** Page-specific metadata: CMS-managed title/description, canonical URL and Open Graph. */
export async function pageMetadata(slug: string, path: string): Promise<Metadata> {
  const page = await getPage(slug);
  const title = page.seoTitle || `${page.title} — KAINOVATE`;
  const description = page.seoDescription || page.intro;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: `${siteUrl()}${path}`, siteName: "KAINOVATE", type: "website" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export function jsonLd(data: Record<string, unknown>) {
  // "<" is escaped so CMS text can never close the script tag.
  return JSON.stringify(data).replace(/</g, "\\u003c");
}


