import { redirect } from "next/navigation";
import { count } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { AuthForm } from "@/components/admin/AdminForm";
import { setupAdmin } from "../actions";

export default async function SetupPage() {
  const [{ n }] = await db.select({ n: count() }).from(users);
  if (n > 0) redirect("/admin/login");
  return (
    <main className="grid min-h-screen place-items-center bg-grey px-5 py-10">
      <div className="w-full max-w-md border border-graphite/25 bg-mist p-8 md:p-10">
        <p className="text-[11px] font-semibold uppercase tracking-[0.34em]">Kainovate</p>
        <h1 className="mt-3 font-serif text-4xl">First-time setup</h1>
        <p className="mb-8 mt-3 text-sm leading-relaxed">
          Create the first administrator. This page disables itself as soon as an account exists.
          {process.env.ADMIN_SETUP_TOKEN ? " A setup token is required." : ""}
        </p>
        <AuthForm action={setupAdmin} mode="setup" tokenRequired={!!process.env.ADMIN_SETUP_TOKEN} />
      </div>
    </main>
  );
}
