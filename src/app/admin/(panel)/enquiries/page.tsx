import { desc } from "drizzle-orm";
import { db } from "@/db";
import { enquiries } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { ActionButton, StatusSelect } from "@/components/admin/AdminForm";
import { deleteEnquiry, setEnquiryStatus } from "../../actions";

const STATUS = [
  { value: "new", label: "New" },
  { value: "read", label: "Read" },
  { value: "archived", label: "Archived" },
];

export default async function EnquiriesPage() {
  await requireUser("enquiries");
  const rows = await db.select().from(enquiries).orderBy(desc(enquiries.createdAt)).limit(300);
  return (
    <div className="max-w-4xl">
      <h1 className="font-serif text-4xl">Contact enquiries</h1>
      <p className="mt-2 text-sm">Messages sent through the website contact form. Reply by email.</p>
      {rows.length === 0 && <p className="mt-8 text-lg">No enquiries yet.</p>}
      <ul className="mt-8 space-y-5">
        {rows.map((r) => (
          <li key={r.id} className={`border p-5 ${r.status === "new" ? "border-graphite bg-grey/30" : "border-graphite/25"}`}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-lg font-medium">{r.name}{r.company && <span className="font-normal"> · {r.company}</span>}</p>
                <p className="text-sm">
                  <a className="underline underline-offset-4" href={`mailto:${r.email}`}>
                    {r.email}
                  </a>{" "}
                  · {r.topic} · {new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short" }).format(r.createdAt)}
                </p>
              </div>
              <div className="flex items-center gap-4">
                <StatusSelect label={`Status for ${r.name}`} value={r.status} options={STATUS} action={setEnquiryStatus.bind(null, r.id)} />
                <ActionButton action={deleteEnquiry.bind(null, r.id)} confirmMessage="Delete this enquiry permanently?">
                  Delete
                </ActionButton>
              </div>
            </div>
            <p className="mt-4 whitespace-pre-wrap text-[15px] leading-relaxed">{r.message}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
