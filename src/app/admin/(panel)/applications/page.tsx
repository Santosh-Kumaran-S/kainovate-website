import { desc } from "drizzle-orm";
import { db } from "@/db";
import { applications } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { ActionButton, StatusSelect } from "@/components/admin/AdminForm";
import { deleteApplication, setApplicationStatus } from "../../actions";

const STATUS = [
  { value: "new", label: "New" },
  { value: "reviewing", label: "Reviewing" },
  { value: "shortlisted", label: "Shortlisted" },
  { value: "declined", label: "Declined" },
];

export default async function ApplicationsPage() {
  await requireUser("applications");
  const rows = await db.select().from(applications).orderBy(desc(applications.createdAt)).limit(300);
  return (
    <div className="max-w-4xl">
      <h1 className="font-serif text-4xl">Job applications</h1>
      <p className="mt-2 text-sm">CVs are stored privately and are only downloadable by signed-in staff.</p>
      {rows.length === 0 && <p className="mt-8 text-lg">No applications yet.</p>}
      <ul className="mt-8 space-y-5">
        {rows.map((r) => (
          <li key={r.id} className={`border p-5 ${r.status === "new" ? "border-graphite bg-grey/30" : "border-graphite/25"}`}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-lg font-medium">{r.name}</p>
                <p className="text-[11px] font-medium uppercase tracking-[0.16em]">{r.jobTitle}</p>
                <p className="mt-1 text-sm">
                  <a className="underline underline-offset-4" href={`mailto:${r.email}`}>
                    {r.email}
                  </a>
                  {r.phone && <> · {r.phone}</>} · {new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short" }).format(r.createdAt)}
                </p>
              </div>
              <div className="flex items-center gap-4">
                <StatusSelect label={`Status for ${r.name}`} value={r.status} options={STATUS} action={setApplicationStatus.bind(null, r.id)} />
                <ActionButton action={deleteApplication.bind(null, r.id)} confirmMessage="Delete this application and its CV permanently?">
                  Delete
                </ActionButton>
              </div>
            </div>
            {r.message && <p className="mt-4 whitespace-pre-wrap text-[15px] leading-relaxed">{r.message}</p>}
            {r.cvMediaId && (
              <p className="mt-4">
                <a href={`/api/cv/${r.cvMediaId}`} className="inline-block border border-graphite px-4 py-2 text-xs font-medium uppercase tracking-[0.16em] hover:bg-graphite hover:text-mist">
                  Download CV
                </a>
              </p>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
