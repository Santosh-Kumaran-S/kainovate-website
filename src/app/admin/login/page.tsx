import Link from "next/link";
import { redirect } from "next/navigation";
import { count } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { AuthForm } from "@/components/admin/AdminForm";
import { login } from "../actions";

export default async function LoginPage() {
  if (await getCurrentUser()) redirect("/admin");
  const [{ n }] = await db.select({ n: count() }).from(users).catch(() => [{ n: 1 }]);
  return (
    <main className="grid min-h-screen place-items-center bg-grey px-5">
      <div className="w-full max-w-md border border-graphite/25 bg-mist p-8 md:p-10">
        <p className="text-[11px] font-semibold uppercase tracking-[0.34em]">Kainovate</p>
        <h1 className="mb-8 mt-3 font-serif text-4xl">Staff sign in</h1>
        <AuthForm action={login} mode="login" />
        {n === 0 && (
          <p className="mt-6 text-sm">
            No administrator exists yet.{" "}
            <Link href="/admin/setup" className="underline underline-offset-4">
              Run first-time setup
            </Link>
            .
          </p>
        )}
        <Link href="/" className="mt-8 block text-xs uppercase tracking-[0.18em] underline underline-offset-4">
          ← Back to website
        </Link>
      </div>
    </main>
  );
}
