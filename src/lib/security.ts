import { createHash, createHmac, randomBytes, scrypt as scryptCb, timingSafeEqual } from "node:crypto";
import { headers } from "next/headers";
import { sql } from "drizzle-orm";
import { db } from "@/db";

function scrypt(password: string, salt: Buffer, len: number): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scryptCb(password, salt, len, (err, key) => (err ? reject(err) : resolve(key)));
  });
}

/** Application secret. Set APP_SECRET in production; the fallback is derived from DATABASE_URL. */
function appSecret(): string {
  return (
    process.env.APP_SECRET ||
    createHash("sha256")
      .update("kainovate-fallback-secret:" + (process.env.DATABASE_URL ?? ""))
      .digest("hex")
  );
}

export function sha256(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const key = await scrypt(password, salt, 64);
  return `scrypt$${salt.toString("base64")}$${key.toString("base64")}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [scheme, saltB64, hashB64] = stored.split("$");
  if (scheme !== "scrypt" || !saltB64 || !hashB64) return false;
  const expected = Buffer.from(hashB64, "base64");
  const actual = await scrypt(password, Buffer.from(saltB64, "base64"), expected.length);
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

/** Burn comparable CPU time when the account does not exist (avoids user enumeration by timing). */
export async function fakePasswordWork(password: string) {
  await scrypt(password, Buffer.alloc(16, 1), 64);
}

export async function clientIp(): Promise<string> {
  const h = await headers();
  const forwarded = h.get("x-forwarded-for");
  const ip = forwarded?.split(",")[0] ?? h.get("x-real-ip") ?? "unknown";
  return ip.trim().slice(0, 64);
}

export function hashIp(ip: string): string {
  return createHmac("sha256", appSecret()).update(ip).digest("hex").slice(0, 32);
}

/** Fixed-window rate limit backed by Postgres so it holds across instances/restarts. */
export async function rateLimit(key: string, limit: number, windowSec: number) {
  const result = await db.execute(sql`
    insert into rate_limits (key, count, reset_at)
    values (${key}, 1, now() + (${windowSec}::int * interval '1 second'))
    on conflict (key) do update set
      count = case when rate_limits.reset_at < now() then 1 else rate_limits.count + 1 end,
      reset_at = case when rate_limits.reset_at < now()
        then now() + (${windowSec}::int * interval '1 second') else rate_limits.reset_at end
    returning count`);
  const count = Number((result.rows[0] as { count: number | string }).count);
  if (Math.random() < 0.02) {
    await db.execute(sql`delete from rate_limits where reset_at < now() - interval '1 day'`);
  }
  return { ok: count <= limit, count };
}

/* ---- Spam protection: signed time-trap token + honeypot ---- */

export function makeFormToken(): string {
  const ts = Date.now().toString();
  const sig = createHmac("sha256", appSecret()).update("form:" + ts).digest("hex").slice(0, 24);
  return `${ts}.${sig}`;
}

export function checkFormToken(token: unknown, minMs = 2500, maxMs = 1000 * 60 * 60 * 3): boolean {
  if (typeof token !== "string") return false;
  const [ts, sig] = token.split(".");
  if (!ts || !sig || !/^\d{10,16}$/.test(ts)) return false;
  const expected = createHmac("sha256", appSecret()).update("form:" + ts).digest("hex").slice(0, 24);
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return false;
  const age = Date.now() - Number(ts);
  return age >= minMs && age <= maxMs;
}

export function looksLikeSpam(text: string): boolean {
  const links = (text.match(/https?:\/\//gi) ?? []).length;
  return links > 2;
}

export function randomToken(bytes = 32): string {
  return randomBytes(bytes).toString("base64url");
}
