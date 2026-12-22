"use server";

import { eq } from "drizzle-orm";
import { db } from "@/db";
import { applications, enquiries, jobs } from "@/db/schema";
import { checkFormToken, clientIp, hashIp, looksLikeSpam, rateLimit } from "@/lib/security";
import { storeUpload } from "@/lib/storage";
import { applicationSchema, enquirySchema, fieldErrors, type FormState } from "@/lib/validation";

const GENERIC_ERROR: FormState = { ok: false, message: "Something went wrong on our side. Please try again in a moment." };

function textValues(fd: FormData): Record<string, string> {
  const out: Record<string, string> = {};
  fd.forEach((v, k) => {
    if (typeof v === "string" && !["ft", "website", "consent"].includes(k)) out[k] = v.slice(0, 4000);
  });
  return out;
}

/**
 * Spam & abuse guard shared by every public form:
 *  1. honeypot field (bots fill it) — silently "succeeds"
 *  2. signed time-trap token (must be 2.5s–3h old)
 *  3. per-IP and global rate limits stored in Postgres
 */
async function guard(fd: FormData, scope: string): Promise<{ state?: FormState; ipHash: string }> {
  const ip = await clientIp();
  const ipHash = hashIp(ip);
  if (String(fd.get("website") ?? "") !== "") return { state: { ok: true, message: "Thank you." }, ipHash };
  if (!checkFormToken(fd.get("ft"))) {
    return { state: { ok: false, message: "Please wait a moment and try again — the form session needs a refresh." }, ipHash };
  }
  const perIp = await rateLimit(`${scope}:ip:${ipHash}`, 5, 3600);
  const global = await rateLimit(`${scope}:global`, 300, 3600);
  if (!perIp.ok || !global.ok) {
    return { state: { ok: false, message: "Too many submissions. Please try again later." }, ipHash };
  }
  return { ipHash };
}

export async function submitEnquiry(_prev: FormState, fd: FormData): Promise<FormState> {
  try {
    const g = await guard(fd, "enquiry");
    if (g.state) return g.state;

    const parsed = enquirySchema.safeParse(Object.fromEntries(fd));
    if (!parsed.success) {
      return { ok: false, message: "Please check the highlighted fields.", errors: fieldErrors(parsed.error), values: textValues(fd) };
    }
    const { consent: _consent, ...data } = parsed.data;
    void _consent;
    if (looksLikeSpam(data.message)) {
      return { ok: false, message: "Your message contains too many links. Please remove some and try again.", values: textValues(fd) };
    }
    await db.insert(enquiries).values({ ...data, ipHash: g.ipHash });
    return { ok: true, message: "Thank you — your message has been received. We read every enquiry personally and will reply by email." };
  } catch (err) {
    console.error("submitEnquiry failed", err);
    return GENERIC_ERROR;
  }
}

export async function submitApplication(_prev: FormState, fd: FormData): Promise<FormState> {
  try {
    const g = await guard(fd, "application");
    if (g.state) return g.state;

    const parsed = applicationSchema.safeParse(Object.fromEntries(fd));
    if (!parsed.success) {
      return { ok: false, message: "Please check the highlighted fields.", errors: fieldErrors(parsed.error), values: textValues(fd) };
    }
    const { consent: _consent, jobId, ...data } = parsed.data;
    void _consent;
    if (looksLikeSpam(data.message)) {
      return { ok: false, message: "Your note contains too many links. Please remove some and try again.", values: textValues(fd) };
    }

    let job: { id: number; title: string } | null = null;
    if (jobId) {
      const id = Number.parseInt(jobId, 10);
      if (Number.isInteger(id)) {
        const [row] = await db.select({ id: jobs.id, title: jobs.title }).from(jobs).where(eq(jobs.id, id)).limit(1);
        job = row ?? null;
      }
    }

    const file = fd.get("cv");
    const stored = await storeUpload(file instanceof File ? file : null, "cv");
    if (!stored.ok) return { ok: false, message: stored.error, errors: { cv: stored.error }, values: textValues(fd) };

    await db.insert(applications).values({
      ...data,
      jobId: job?.id ?? null,
      jobTitle: job?.title ?? "General application",
      cvMediaId: stored.media.id,
      ipHash: g.ipHash,
    });
    return { ok: true, message: "Thank you — your application and CV have been received." };
  } catch (err) {
    console.error("submitApplication failed", err);
    return GENERIC_ERROR;
  }
}
