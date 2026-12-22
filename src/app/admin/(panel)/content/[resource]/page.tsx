import Link from "next/link";
import { notFound } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { requireUser } from "@/lib/auth";
import { ActionButton, AdminForm } from "@/components/admin/AdminForm";
import { FieldInput } from "@/components/admin/Fields";
import { RESOURCES } from "../../../resources";
import { deleteResource, saveResource } from "../../../actions";

type Row = Record<string, unknown> & { id: number };

const fmtDate = (v: unknown) => (v instanceof Date ? new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(v) : "—");

export default async function ResourcePage({ params, searchParams }: { params: Promise<{ resource: string }>; searchParams: Promise<{ id?: string; new?: string }> }) {
  const { resource } = await params;
  const cfg = RESOURCES[resource];
  if (!cfg) notFound();
  await requireUser(cfg.perm);
  const sp = await searchParams;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const table = cfg.table as any;
  const rows = (await db.select().from(table).orderBy(desc(table.id))) as Row[];
  const editing = sp.id ? ((await db.select().from(table).where(eq(table.id, Number(sp.id) || 0)).limit(1)) as Row[])[0] : undefined;
  const creating = sp.new === "1";

  return (
    <div className="grid gap-10 2xl:grid-cols-[1fr_1.1fr]">
      <div className="min-w-0">
        <div className="flex items-center justify-between gap-4">
          <h1 className="font-serif text-4xl">{cfg.label}</h1>
          <Link href={`/admin/content/${resource}?new=1`} className="bg-graphite px-4 py-2.5 text-xs font-medium uppercase tracking-[0.16em] text-mist hover:bg-blue">
            + New {cfg.singular}
          </Link>
        </div>
        {rows.length === 0 ? (
          <p className="mt-8">Nothing here yet.</p>
        ) : (
          <div className="mt-6 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-graphite/40 text-[11px] uppercase tracking-[0.16em]">
                  {cfg.columns.map((c) => (
                    <th key={c.key} className="py-2 pr-4 font-medium">
                      {c.label}
                    </th>
                  ))}
                  <th className="py-2" />
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id} className={`border-b border-graphite/15 ${editing?.id === r.id ? "bg-grey/40" : ""}`}>
                    {cfg.columns.map((c) => (
                      <td key={c.key} className="py-3 pr-4 align-top">
                        {c.kind === "bool" ? (r[c.key] ? "Yes" : "No") : c.kind === "date" ? fmtDate(r[c.key]) : String(r[c.key] ?? "")}
                      </td>
                    ))}
                    <td className="py-3 text-right">
                      <Link href={`/admin/content/${resource}?id=${r.id}`} className="text-xs font-medium uppercase tracking-[0.14em] underline underline-offset-4">
                        Edit
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="min-w-0 max-w-3xl">
        {(editing || creating) && (
          <AdminForm key={editing?.id ?? "new"} action={saveResource.bind(null, resource, editing?.id ?? null)} submitLabel={editing ? "Save changes" : `Create ${cfg.singular}`}>
            <h2 className="font-serif text-3xl">{editing ? `Edit ${cfg.singular}` : `New ${cfg.singular}`}</h2>
            {cfg.fields.map((f) => (
              <FieldInput key={f.name} f={f} value={editing ? editing[f.name] : f.type === "checkbox" ? f.name !== "published" || resource !== "articles" : undefined} />
            ))}
          </AdminForm>
        )}
        {editing && (
          <div className="mt-8 border-t border-graphite/20 pt-5">
            <ActionButton action={deleteResource.bind(null, resource, editing.id)} confirmMessage={`Delete this ${cfg.singular}? This cannot be undone.`}>
              Delete this {cfg.singular}
            </ActionButton>
          </div>
        )}
        {!editing && !creating && <p className="text-lg">Select an item to edit, or create a new one.</p>}
      </div>
    </div>
  );
}
