import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { media } from "@/db/schema";
import { readStored } from "@/lib/storage";

export const dynamic = "force-dynamic";

/** Public media (images). CVs are never served here. */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const n = Number.parseInt(id, 10);
  if (!Number.isInteger(n)) return new Response("Not found", { status: 404 });
  const [row] = await db.select().from(media).where(and(eq(media.id, n), eq(media.kind, "media"))).limit(1);
  if (!row) return new Response("Not found", { status: 404 });
  const file = await readStored(row);
  if (!file) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(file), {
    headers: {
      "Content-Type": row.mime,
      "Content-Length": String(file.length),
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; sandbox",
    },
  });
}
