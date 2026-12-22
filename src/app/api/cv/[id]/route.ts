import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { media } from "@/db/schema";
import { authorize } from "@/lib/auth";
import { readStored } from "@/lib/storage";

export const dynamic = "force-dynamic";

/** Private CV download — signed-in staff with the "applications" permission only. */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await authorize("applications"))) return new Response("Forbidden", { status: 403 });
  const { id } = await params;
  const n = Number.parseInt(id, 10);
  if (!Number.isInteger(n)) return new Response("Not found", { status: 404 });
  const [row] = await db.select().from(media).where(and(eq(media.id, n), eq(media.kind, "cv"))).limit(1);
  if (!row) return new Response("Not found", { status: 404 });
  const file = await readStored(row);
  if (!file) return new Response("File missing", { status: 404 });
  const safe = row.originalName.replace(/[^\w.\- ]+/g, "_");
  return new Response(new Uint8Array(file), {
    headers: {
      "Content-Type": row.mime,
      "Content-Length": String(file.length),
      "Content-Disposition": `attachment; filename="${safe}"`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
