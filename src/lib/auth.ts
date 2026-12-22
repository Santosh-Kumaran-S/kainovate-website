import { cache } from "react";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { and, eq, gt } from "drizzle-orm";
import { db } from "@/db";
import { sessions, users, type User } from "@/db/schema";
import { randomToken, sha256 } from "@/lib/security";

const COOKIE = "kv_session";
const SESSION_DAYS = 7;

export type Role = "admin" | "editor" | "recruiter";
export const ROLES: Role[] = ["admin", "editor", "recruiter"];

/** Role-based permissions. Every admin action and page checks one of these. */
const ROLE_PERMS: Record<Role, string[]> = {
  admin: ["*"],
  editor: ["pages", "services", "ventures", "articles", "media", "enquiries"],
  recruiter: ["jobs", "applications"],
};

export function can(role: string, permission: string): boolean {
  const perms = ROLE_PERMS[role as Role];
  if (!perms) return false;
  return perms.includes("*") || perms.includes(permission);
}

async function useSecureCookie(): Promise<boolean> {
  if (process.env.COOKIE_SECURE) return process.env.COOKIE_SECURE === "true";
  const h = await headers();
  return h.get("x-forwarded-proto") === "https";
}

export async function createSession(userId: number) {
  const token = randomToken(32);
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 86_400_000);
  await db.insert(sessions).values({ id: sha256(token), userId, expiresAt });
  const jar = await cookies();
  jar.set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: await useSecureCookie(),
    path: "/",
    expires: expiresAt,
  });
}

export async function destroySession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await db.delete(sessions).where(eq(sessions.id, sha256(token)));
  jar.delete(COOKIE);
}

export const getCurrentUser = cache(async (): Promise<User | null> => {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  try {
    const rows = await db
      .select({ user: users })
      .from(sessions)
      .innerJoin(users, eq(users.id, sessions.userId))
      .where(and(eq(sessions.id, sha256(token)), gt(sessions.expiresAt, new Date()), eq(users.active, true)))
      .limit(1);
    return rows[0]?.user ?? null;
  } catch {
    return null;
  }
});

/** Require a signed-in user (optionally holding a permission). Redirects otherwise. */
export async function requireUser(permission?: string): Promise<User> {
  const user = await getCurrentUser();
  if (!user) redirect("/admin/login");
  if (permission && !can(user.role, permission)) redirect("/admin?denied=1");
  return user;
}

/** For server actions / route handlers: returns the user or null (no redirect). */
export async function authorize(permission: string): Promise<User | null> {
  const user = await getCurrentUser();
  if (!user || !can(user.role, permission)) return null;
  return user;
}
