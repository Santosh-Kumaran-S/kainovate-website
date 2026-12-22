import Link from "next/link";
import type { ReactNode } from "react";
import { VENTURE_STATUS_LABEL } from "@/lib/content";

export function Container({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-[1500px] px-5 md:px-[6vw] ${className}`}>{children}</div>;
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <p className="mb-5 flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.28em] text-graphite/80">
      <span className="h-px w-8 bg-blue" />
      {children}
    </p>
  );
}

export function PageHero({ eyebrow, heading, intro, children }: { eyebrow: string; heading: string; intro?: string; children?: ReactNode }) {
  return (
    <section className="relative overflow-hidden bg-grey pb-16 pt-36 md:pb-24 md:pt-48">
      <div className="paper-grain absolute inset-0" aria-hidden="true" />
      <div className="absolute inset-y-0 right-0 hidden w-1/3 border-l border-graphite/10 md:block" aria-hidden="true" />
      <Container className="relative">
        <Eyebrow>{eyebrow}</Eyebrow>
        <h1 className="max-w-4xl font-serif text-[clamp(2.4rem,5.6vw,5rem)] leading-[1.02] text-graphite">{heading}</h1>
        {intro && <p className="mt-8 max-w-2xl text-lg leading-relaxed text-graphite md:text-xl">{intro}</p>}
        {children}
      </Container>
    </section>
  );
}

export function ButtonLink({ href, children, variant = "solid" }: { href: string; children: ReactNode; variant?: "solid" | "line" }) {
  const base =
    "group inline-flex items-center gap-3 px-7 py-4 text-[11px] font-medium uppercase tracking-[0.22em] transition-colors duration-300";
  const styles =
    variant === "solid"
      ? "bg-graphite text-mist hover:bg-blue"
      : "border border-graphite/50 text-graphite hover:border-graphite hover:bg-graphite hover:text-mist";
  return (
    <Link href={href} className={`${base} ${styles}`}>
      {children}
      <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">
        →
      </span>
    </Link>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const live = status === "launched";
  return (
    <span className="inline-flex items-center gap-2 border border-graphite/40 px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.2em] text-graphite">
      <span className={`h-1.5 w-1.5 rounded-full ${live ? "bg-graphite" : "bg-blue"} ${status === "in_development" ? "animate-pulse" : ""}`} />
      {VENTURE_STATUS_LABEL[status] ?? status}
    </span>
  );
}
