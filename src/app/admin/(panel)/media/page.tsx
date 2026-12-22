import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { media } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { uploadPolicy } from "@/lib/storage";
import { ActionButton, AdminForm } from "@/components/admin/AdminForm";
import { deleteMedia, uploadMedia } from "../../actions";

export default async function MediaPage() {
  await requireUser("media");
  const rows = await db.select().from(media).where(eq(media.kind, "media")).orderBy(desc(media.createdAt));
  const policy = uploadPolicy("media");
  return (
    <div className="max-w-5xl">
      <h1 className="font-serif text-4xl">Media library</h1>
      <p className="mt-2 text-sm">
        Files are validated by type, size and content before being stored privately, then served from <code>/api/media/ID</code>. Allowed: {policy.label}.
      </p>
      <div className="mt-8 max-w-xl border border-graphite/25 p-6">
        <AdminForm action={uploadMedia} submitLabel="Upload" resetOnSuccess>
          <label className="block text-[11px] font-medium uppercase tracking-[0.18em]">
            File
            <input type="file" name="file" required accept=".png,.jpg,.jpeg,.webp" className="mt-1.5 block w-full text-sm" />
          </label>
          <label className="block text-[11px] font-medium uppercase tracking-[0.18em]">
            Alt text (describe the image)
            <input name="alt" maxLength={200} className="mt-1.5 block w-full border border-graphite/40 bg-white/40 px-3 py-2.5 text-[15px] normal-case tracking-normal" />
          </label>
        </AdminForm>
      </div>
      {rows.length === 0 ? (
        <p className="mt-10 text-lg">No media uploaded yet.</p>
      ) : (
        <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {rows.map((m) => (
            <li key={m.id} className="border border-graphite/25 p-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/api/media/${m.id}`} alt={m.alt} className="aspect-video w-full bg-grey/50 object-cover" loading="lazy" />
              <p className="mt-3 truncate text-sm font-medium">{m.originalName}</p>
              <p className="text-xs">
                <code>/api/media/{m.id}</code> · {(m.size / 1024).toFixed(0)} KB
              </p>
              <div className="mt-3">
                <ActionButton action={deleteMedia.bind(null, m.id)} confirmMessage="Delete this file permanently?">
                  Delete
                </ActionButton>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
