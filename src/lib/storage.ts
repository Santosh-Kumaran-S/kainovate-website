import { randomUUID } from "node:crypto";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { db } from "@/db";
import { media, type Media } from "@/db/schema";

/** Uploads are stored OUTSIDE /public and served only through validated route handlers. */
export const STORAGE_DIR = path.resolve(process.env.STORAGE_DIR || "./storage");

type Kind = "cv" | "media";

const TYPES: Record<string, { mime: string; magic: (b: Buffer) => boolean }> = {
  pdf: { mime: "application/pdf", magic: (b) => b.subarray(0, 4).toString("latin1") === "%PDF" },
  doc: {
    mime: "application/msword",
    magic: (b) => b.length > 4 && b[0] === 0xd0 && b[1] === 0xcf && b[2] === 0x11 && b[3] === 0xe0,
  },
  docx: {
    mime: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    magic: (b) => b.length > 4 && b[0] === 0x50 && b[1] === 0x4b && b[2] === 0x03 && b[3] === 0x04,
  },
  png: { mime: "image/png", magic: (b) => b.length > 8 && b[0] === 0x89 && b.subarray(1, 4).toString("latin1") === "PNG" },
  jpg: { mime: "image/jpeg", magic: (b) => b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  jpeg: { mime: "image/jpeg", magic: (b) => b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  webp: {
    mime: "image/webp",
    magic: (b) => b.length > 12 && b.subarray(0, 4).toString("latin1") === "RIFF" && b.subarray(8, 12).toString("latin1") === "WEBP",
  },
};

const POLICY: Record<Kind, { max: number; exts: string[]; label: string }> = {
  cv: { max: 5 * 1024 * 1024, exts: ["pdf", "doc", "docx"], label: "PDF, DOC or DOCX up to 5 MB" },
  media: { max: 6 * 1024 * 1024, exts: ["png", "jpg", "jpeg", "webp"], label: "PNG, JPG or WebP up to 6 MB" },
};

export function uploadPolicy(kind: Kind) {
  return POLICY[kind];
}

export type StoreResult = { ok: true; media: Media } | { ok: false; error: string };

export async function storeUpload(file: File | null, kind: Kind, alt = ""): Promise<StoreResult> {
  const policy = POLICY[kind];
  if (!file || typeof file === "string" || file.size === 0) return { ok: false, error: "Please choose a file to upload." };
  if (file.size > policy.max) return { ok: false, error: `File is too large. Allowed: ${policy.label}.` };

  const ext = (file.name.split(".").pop() ?? "").toLowerCase();
  const type = TYPES[ext];
  if (!type || !policy.exts.includes(ext)) return { ok: false, error: `Unsupported file type. Allowed: ${policy.label}.` };

  const buffer = Buffer.from(await file.arrayBuffer());
  if (!type.magic(buffer)) return { ok: false, error: "The file contents do not match its extension." };

  const storageKey = `${kind}/${randomUUID()}.${ext}`;
  const full = path.join(STORAGE_DIR, storageKey);
  await mkdir(path.dirname(full), { recursive: true });
  await writeFile(full, buffer, { mode: 0o640 });

  const safeName = file.name.replace(/[^\w.\- ]+/g, "_").slice(0, 120);
  const [row] = await db
    .insert(media)
    .values({ storageKey, originalName: safeName, mime: type.mime, size: buffer.length, alt: alt.slice(0, 200), kind })
    .returning();
  return { ok: true, media: row };
}

export async function readStored(row: Pick<Media, "storageKey">): Promise<Buffer | null> {
  const full = path.join(STORAGE_DIR, row.storageKey);
  if (!full.startsWith(STORAGE_DIR + path.sep)) return null; // path traversal guard
  try {
    return await readFile(full);
  } catch {
    return null;
  }
}

export async function removeStored(row: Pick<Media, "storageKey">) {
  const full = path.join(STORAGE_DIR, row.storageKey);
  if (!full.startsWith(STORAGE_DIR + path.sep)) return;
  await unlink(full).catch(() => undefined);
}
