"use server";

import { and, count, eq, ne } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { applications, enquiries, media, sitePages, users } from "@/db/schema";
import { authorize, can, createSession, destroySession, getCurrentUser, ROLES } from "@/lib/auth";
import { clientIp, fakePasswordWork, hashIp, hashPassword, rateLimit, sha256, verifyPassword } from "@/lib/security";
import { removeStored, storeUpload } from "@/lib/storage";
import { loginSchema, passwordSchema, slugify } from "@/lib/validation";
import { LEGAL_SLUGS, RESOURCES, type Field } from "./resources";

export type Result = { ok: boolean; message?: string; redirect?: string };
const DENIED: Result = { ok: false, message: "You do not have permission to do that." };
const refresh = () => revalidatePath("/", "layout");

function isUnique(err: unknown): boolean {
  const e = err as { code?: string; cause?: { code?: string } };
  return e?.code === "23505" || e?.cause?.code === "23505";
}

/* ───────────── authentication ───────────── */

export async function login(_prev: { error?: string }, fd: FormData): Promise<{ error?: string }> {
  const email = String(fd.get("email") ?? "").trim().toLowerCase();
  const password = String(fd.get("password") ?? "");
  const parsed = loginSchema.safeParse({ email, password });
  if (!parsed.success) return { error: "Enter your email address and password." };

  const ipHash = hashIp(await clientIp());
  const a = await rateLimit(`login:ip:${ipHash}`, 15, 900);
  const b = await rateLimit(`login:email:${sha256(email)}`, 6, 900);
  if (!a.ok || !b.ok) return { error: "Too many attempts. Please wait 15 minutes and try again." };

  const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
  let ok = false;
  if (user && user.active) ok = await verifyPassword(password, user.passwordHash);
  else await fakePasswordWork(password);
  if (!ok || !user) return { error: "Incorrect email or password." };

  await createSession(user.id);
  redirect("/admin");
}

export async function setupAdmin(_prev: { error?: string }, fd: FormData): Promise<{ error?: string }> {
  const [{ n }] = await db.select({ n: count() }).from(users);
  if (n > 0) return { error: "Setup has already been completed." };
  const required = process.env.ADMIN_SETUP_TOKEN;
  if (required && String(fd.get("token") ?? "") !== required) return { error: "Invalid setup token." };

  const ipHash = hashIp(await clientIp());
  if (!(await rateLimit(`setup:${ipHash}`, 10, 900)).ok) return { error: "Too many attempts." };

  const email = String(fd.get("email") ?? "").trim().toLowerCase();
  const name = String(fd.get("name") ?? "").trim();
  const password = String(fd.get("password") ?? "");
  if (!loginSchema.safeParse({ email, password: "x" }).success) return { error: "Enter a valid email address." };
  if (name.length < 2) return { error: "Enter your name." };
  const pw = passwordSchema.safeParse(password);
  if (!pw.success) return { error: pw.error.issues[0].message };
  if (password !== String(fd.get("confirm") ?? "")) return { error: "Passwords do not match." };

  const [user] = await db.insert(users).values({ email, name, passwordHash: await hashPassword(password), role: "admin" }).returning();
  await createSession(user.id);
  redirect("/admin");
}

export async function logout() {
  await destroySession();
  redirect("/admin/login");
}

/* ───────────── generic content resources ───────────── */

function parseFields(fields: Field[], fd: FormData) {
  const values: Record<string, unknown> = {};
  for (const f of fields) {
    const raw = fd.get(f.name);
    if (f.type === "checkbox") {
      values[f.name] = raw === "on";
      continue;
    }
    const str = typeof raw === "string" ? raw.trim() : "";
    if (f.type === "number") {
      const n = Number.parseInt(str || "0", 10);
      values[f.name] = Number.isFinite(n) ? n : 0;
    } else if (f.type === "datetime") {
      const d = str ? new Date(str) : null;
      values[f.name] = d && !Number.isNaN(d.getTime()) ? d : null;
    } else {
      if (f.max && str.length > f.max) return { error: `${f.label} is too long (max ${f.max} characters).` };
      if (f.type === "select" && f.options && !f.options.some((o) => o.value === str)) return { error: `Choose a valid ${f.label.toLowerCase()}.` };
      values[f.name] = str;
    }
    if (f.required && (values[f.name] === "" || values[f.name] == null)) return { error: `${f.label} is required.` };
  }
  for (const f of fields) {
    if (f.slugFrom) {
      const slug = slugify(String(values[f.name] || values[f.slugFrom] || ""));
      if (!slug || !/^[a-z0-9-]+$/.test(slug)) return { error: "A valid slug is required." };
      values[f.name] = slug;
    }
  }
  return { values };
}

export async function saveResource(resource: string, id: number | null, fd: FormData): Promise<Result> {
  const cfg = RESOURCES[resource];
  if (!cfg) return { ok: false, message: "Unknown resource." };
  if (!(await authorize(cfg.perm))) return DENIED;

  const parsed = parseFields(cfg.fields, fd);
  if ("error" in parsed) return { ok: false, message: parsed.error };
  const values = parsed.values!;
  if (resource === "articles") {
    if (values.published && !values.publishedAt) values.publishedAt = new Date();
    values.updatedAt = new Date();
  }

  try {
    if (id) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const table = cfg.table as any;
      await db.update(table).set(values).where(eq(table.id, id));
      refresh();
      return { ok: true, message: "Saved." };
    }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [row] = (await db.insert(cfg.table as any).values(values as never).returning()) as { id: number }[];
    refresh();
    return { ok: true, message: "Created.", redirect: `/admin/content/${resource}?id=${row.id}` };
  } catch (err) {
    if (isUnique(err)) return { ok: false, message: "That slug is already in use. Choose a different one." };
    console.error(err);
    return { ok: false, message: "Could not save. Please try again." };
  }
}

export async function deleteResource(resource: string, id: number): Promise<Result> {
  const cfg = RESOURCES[resource];
  if (!cfg) return { ok: false, message: "Unknown resource." };
  if (!(await authorize(cfg.perm))) return DENIED;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const table = cfg.table as any;
  await db.delete(table).where(eq(table.id, id));
  refresh();
  return { ok: true, message: "Deleted.", redirect: `/admin/content/${resource}` };
}

export async function savePage(slug: string, fd: FormData): Promise<Result> {
  const user = await authorize("pages");
  if (!user) return DENIED;
  if (LEGAL_SLUGS.includes(slug) && !can(user.role, "legal")) return { ok: false, message: "Only administrators can edit legal pages." };
  const get = (k: string, max: number) => String(fd.get(k) ?? "").trim().slice(0, max);
  const title = get("title", 120);
  if (!title) return { ok: false, message: "Title is required." };
  await db
    .update(sitePages)
    .set({
      title,
      heading: get("heading", 300),
      intro: get("intro", 1200),
      body: get("body", 60000),
      seoTitle: get("seoTitle", 120),
      seoDescription: get("seoDescription", 300),
      updatedAt: new Date(),
    })
    .where(eq(sitePages.slug, slug));
  refresh();
  return { ok: true, message: "Page saved. It will appear on the site within a few minutes (or immediately after revalidation)." };
}

/* ───────────── enquiries & applications ───────────── */

export async function setEnquiryStatus(id: number, status: string): Promise<Result> {
  if (!(await authorize("enquiries"))) return DENIED;
  if (!["new", "read", "archived"].includes(status)) return { ok: false };
  await db.update(enquiries).set({ status }).where(eq(enquiries.id, id));
  return { ok: true };
}
export async function deleteEnquiry(id: number): Promise<Result> {
  if (!(await authorize("enquiries"))) return DENIED;
  await db.delete(enquiries).where(eq(enquiries.id, id));
  return { ok: true };
}
export async function setApplicationStatus(id: number, status: string): Promise<Result> {
  if (!(await authorize("applications"))) return DENIED;
  if (!["new", "reviewing", "shortlisted", "declined"].includes(status)) return { ok: false };
  await db.update(applications).set({ status }).where(eq(applications.id, id));
  return { ok: true };
}
export async function deleteApplication(id: number): Promise<Result> {
  if (!(await authorize("applications"))) return DENIED;
  const [app] = await db.select().from(applications).where(eq(applications.id, id)).limit(1);
  if (app?.cvMediaId) {
    const [m] = await db.select().from(media).where(eq(media.id, app.cvMediaId)).limit(1);
    if (m) {
      await removeStored(m);
      await db.delete(media).where(eq(media.id, m.id));
    }
  }
  await db.delete(applications).where(eq(applications.id, id));
  return { ok: true };
}

/* ───────────── media ───────────── */

export async function uploadMedia(fd: FormData): Promise<Result> {
  if (!(await authorize("media"))) return DENIED;
  const file = fd.get("file");
  const stored = await storeUpload(file instanceof File ? file : null, "media", String(fd.get("alt") ?? ""));
  if (!stored.ok) return { ok: false, message: stored.error };
  return { ok: true, message: `Uploaded. Public URL: /api/media/${stored.media.id}` };
}
export async function deleteMedia(id: number): Promise<Result> {
  if (!(await authorize("media"))) return DENIED;
  const [m] = await db.select().from(media).where(and(eq(media.id, id), eq(media.kind, "media"))).limit(1);
  if (m) {
    await removeStored(m);
    await db.delete(media).where(eq(media.id, id));
  }
  return { ok: true };
}

/* ───────────── users (admin only) ───────────── */

async function adminOnly() {
  return authorize("users");
}

export async function createUser(fd: FormData): Promise<Result> {
  if (!(await adminOnly())) return DENIED;
  const email = String(fd.get("email") ?? "").trim().toLowerCase();
  const name = String(fd.get("name") ?? "").trim();
  const role = String(fd.get("role") ?? "");
  const password = String(fd.get("password") ?? "");
  if (!loginSchema.safeParse({ email, password: "x" }).success) return { ok: false, message: "Enter a valid email address." };
  if (name.length < 2) return { ok: false, message: "Enter a name." };
  if (!ROLES.includes(role as never)) return { ok: false, message: "Choose a role." };
  const pw = passwordSchema.safeParse(password);
  if (!pw.success) return { ok: false, message: pw.error.issues[0].message };
  try {
    await db.insert(users).values({ email, name, role, passwordHash: await hashPassword(password) });
  } catch (err) {
    return { ok: false, message: isUnique(err) ? "A user with that email already exists." : "Could not create user." };
  }
  return { ok: true, message: "User created." };
}

async function activeAdminsExcluding(id: number) {
  const [{ n }] = await db.select({ n: count() }).from(users).where(and(eq(users.role, "admin"), eq(users.active, true), ne(users.id, id)));
  return n;
}

export async function updateUser(id: number, patch: { role?: string; active?: boolean }): Promise<Result> {
  const me = await adminOnly();
  if (!me) return DENIED;
  if (patch.role && !ROLES.includes(patch.role as never)) return { ok: false };
  if (id === me.id && (patch.active === false || (patch.role && patch.role !== "admin"))) {
    if ((await activeAdminsExcluding(id)) === 0) return { ok: false, message: "You are the only active administrator." };
  }
  await db.update(users).set(patch).where(eq(users.id, id));
  return { ok: true };
}

export async function setUserRole(id: number, role: string): Promise<Result> {
  return updateUser(id, { role });
}

export async function resetPassword(id: number, fd: FormData): Promise<Result> {
  if (!(await adminOnly())) return DENIED;
  const pw = passwordSchema.safeParse(String(fd.get("password") ?? ""));
  if (!pw.success) return { ok: false, message: pw.error.issues[0].message };
  await db.update(users).set({ passwordHash: await hashPassword(pw.data) }).where(eq(users.id, id));
  return { ok: true, message: "Password updated." };
}

export async function deleteUser(id: number): Promise<Result> {
  const me = await adminOnly();
  if (!me) return DENIED;
  if (id === me.id) return { ok: false, message: "You cannot delete your own account." };
  await db.delete(users).where(eq(users.id, id));
  return { ok: true };
}

export async function whoAmI() {
  return getCurrentUser();
}
