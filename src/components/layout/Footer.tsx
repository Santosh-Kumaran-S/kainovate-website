import Link from "next/link";
import { BRAND_LINE } from "@/content/defaults";

const COLS = [
  {
    title: "Company",
    links: [
      { href: "/about", label: "About" },
      { href: "/leadership", label: "Leadership" },
      { href: "/careers", label: "Careers" },
      { href: "/contact", label: "Contact" },
    ],
  },
  {
    title: "Work",
    links: [
      { href: "/what-we-do", label: "What We Do" },
      { href: "/ventures", label: "Our Ventures" },
      { href: "/innovation", label: "Innovation" },
      { href: "/insights", label: "Insights" },
    ],
  },
  {
    title: "Legal",
    links: [
      { href: "/privacy-policy", label: "Privacy Policy" },
      { href: "/terms-and-conditions", label: "Terms & Conditions" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="relative overflow-hidden bg-graphite text-mist">
      <div className="paper-grain absolute inset-0 opacity-60" aria-hidden="true" />
      <div className="relative mx-auto max-w-[1500px] px-5 pb-10 pt-20 md:px-[6vw] md:pt-28">
        <div className="grid gap-16 md:grid-cols-[1.4fr_2fr]">
          <div>
            <p className="font-serif text-[clamp(2rem,3.6vw,3.2rem)] leading-[1.05]">{BRAND_LINE}</p>
            <p className="mt-6 max-w-sm text-sm leading-relaxed text-mist/75">
              KAINOVATE is a technology-focused venture-building organisation, operating as a sole proprietorship.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-10 sm:grid-cols-3">
            {COLS.map((c) => (
              <nav key={c.title} aria-label={c.title}>
                <h2 className="mb-5 text-[11px] font-medium uppercase tracking-[0.26em] text-mist/60">{c.title}</h2>
                <ul className="space-y-3">
                  {c.links.map((l) => (
                    <li key={l.href}>
                      <Link href={l.href} className="text-sm text-mist/90 transition-colors hover:text-white focus-visible:outline-mist">
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>
        <div className="mt-20 flex flex-col gap-3 border-t border-mist/20 pt-6 text-xs text-mist/65 md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} KAINOVATE. All rights reserved.</p>
          <p className="flex items-center gap-5">
            <span>Sole proprietorship</span>
            <Link href="/admin/login" rel="nofollow" className="underline underline-offset-4 hover:text-mist">
              Staff sign in
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
