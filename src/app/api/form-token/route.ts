import { makeFormToken } from "@/lib/security";

export const dynamic = "force-dynamic";

/** Issues a signed time-trap token. Fetched by the form on mount (so static pages never embed stale tokens). */
export async function GET() {
  return Response.json({ token: makeFormToken() }, { headers: { "Cache-Control": "no-store" } });
}
