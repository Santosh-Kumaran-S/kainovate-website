import Link from "next/link";
import type { ReactNode } from "react";
import { can, requireUser } from "@/lib/auth";
import { logout } from "../actions";

const NAV = [
  { href: "/admin", label: "Dashboard", perm: "" },
  { href: "/admin/pages", label: "Pages & SEO", perm: "pages" },
  { href: "/admin/content/services", label: "Services", perm: "services" },
  { href: "/admin/content/ventures", label: "Ventures", perm: "ventures" },
  { href: "/admin/content/articles", label: "Insights", perm: "articles" },
  { href: "/admin/content/jobs", label: "Careers", perm: "jobs" },
  { href: "/admin/enquiries", label: "Enquiries", perm: "enquiries" },
  { href: "/admin/applications", label: "Applications", perm: "applications" },
  { href: "/admin/media", label: "Media", perm: "media" },
  { href: "/admin/users", label: "Users", perm: "users" },
  { href: "/admin/backup", label: "Backup", perm: "backup" },
];

export default async function PanelLayout({ children }: { children: ReactNode }) {
  const user = await requireUser();
  return (
    <div className="md:grid md:min-h-screen md:grid-cols-[15rem_1fr]">
      <aside className="bg-graphite px-5 py-6 text-mist md:py-8">
        <p className="text-[11px] font-semibold uppercase tracking-[0.34em]">Kainovate</p>
        <p className="mt-1 text-xs text-mist/70">Content management</p>
        <nav aria-label="Admin" className="mt-6 md:mt-10">
          <ul className="flex flex-wrap gap-x-4 gap-y-1 md:block md:space-y-1">
            {NAV.filter((n) => !n.perm || can(user.role, n.perm)).map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="block py-1.5 text-sm text-mist/90 hover:text-white hover:underline md:py-2">
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="mt-8 border-t border-mist/20 pt-5 text-xs md:mt-12">
          <p className="font-medium">{user.name}</p>
          <p className="text-mist/70">
            {user.email} · {user.role}
          </p>
          <div className="mt-3 flex gap-4">
            <Link href="/" target="_blank" className="underline underline-offset-4">
              View site
            </Link>
            <form action={logout}>
              <button type="submit" className="underline underline-offset-4">
                Sign out
              </button>
            </form>
          </div>
        </div>
      </aside>
      <div className="min-w-0 px-5 py-8 md:px-10 md:py-10">{children}</div>
    </div>
  );
}
