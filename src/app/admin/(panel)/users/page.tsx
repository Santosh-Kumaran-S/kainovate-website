import { asc } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { ActionButton, AdminForm, StatusSelect } from "@/components/admin/AdminForm";
import { createUser, deleteUser, resetPassword, setUserRole, updateUser } from "../../actions";

const ROLE_OPTIONS = [
  { value: "admin", label: "Administrator — everything" },
  { value: "editor", label: "Editor — content, media, enquiries" },
  { value: "recruiter", label: "Recruiter — careers & applications" },
];
const input = "mt-1.5 block w-full border border-graphite/40 bg-white/40 px-3 py-2.5 text-[15px] normal-case tracking-normal";
const label = "block text-[11px] font-medium uppercase tracking-[0.18em]";

export default async function UsersPage() {
  const me = await requireUser("users");
  const rows = await db.select().from(users).orderBy(asc(users.id));
  return (
    <div className="max-w-5xl">
      <h1 className="font-serif text-4xl">Users &amp; roles</h1>
      <p className="mt-2 text-sm">Role-based access: administrators manage everything; editors manage content; recruiters manage careers and applications.</p>

      <ul className="mt-8 space-y-4">
        {rows.map((u) => (
          <li key={u.id} className="border border-graphite/25 p-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-lg font-medium">
                  {u.name} {u.id === me.id && <span className="text-xs font-normal">(you)</span>}
                </p>
                <p className="text-sm">{u.email}</p>
              </div>
              <div className="flex flex-wrap items-center gap-4">
                <StatusSelect label={`Role for ${u.name}`} value={u.role} options={ROLE_OPTIONS.map((o) => ({ value: o.value, label: o.value }))} action={setUserRole.bind(null, u.id)} />
                <ActionButton action={updateUser.bind(null, u.id, { active: !u.active })}>{u.active ? "Deactivate" : "Activate"}</ActionButton>
                {u.id !== me.id && (
                  <ActionButton action={deleteUser.bind(null, u.id)} confirmMessage={`Delete ${u.name}?`}>
                    Delete
                  </ActionButton>
                )}
              </div>
            </div>
            <details className="mt-4">
              <summary className="cursor-pointer text-xs font-medium uppercase tracking-[0.14em] underline underline-offset-4">Reset password</summary>
              <AdminForm action={resetPassword.bind(null, u.id)} submitLabel="Set new password" resetOnSuccess className="mt-4 max-w-sm space-y-3">
                <label className={label}>
                  New password
                  <input type="password" name="password" required minLength={12} autoComplete="new-password" className={input} />
                </label>
              </AdminForm>
            </details>
            {!u.active && <p className="mt-3 text-xs font-medium">Account deactivated — cannot sign in.</p>}
          </li>
        ))}
      </ul>

      <div className="mt-12 max-w-xl border border-graphite/25 p-6">
        <h2 className="font-serif text-3xl">Add a user</h2>
        <AdminForm action={createUser} submitLabel="Create user" resetOnSuccess className="mt-5 space-y-4">
          <label className={label}>
            Name
            <input name="name" required className={input} />
          </label>
          <label className={label}>
            Email
            <input name="email" type="email" required className={input} />
          </label>
          <label className={label}>
            Role
            <select name="role" className={input} defaultValue="editor">
              {ROLE_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </label>
          <label className={label}>
            Temporary password
            <input name="password" type="password" required minLength={12} autoComplete="new-password" className={input} />
          </label>
        </AdminForm>
      </div>
    </div>
  );
}
