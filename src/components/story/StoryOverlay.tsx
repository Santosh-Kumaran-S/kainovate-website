"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { STAGES } from "@/content/stages";
import { story } from "@/three/store";
import { BRAND_LINE } from "@/content/defaults";

export interface VentureLite {
  name: string;
  description: string;
  statusLabel: string;
}

const IDEA_TEXT_START = 0.04;

function alphaFor(i: number, p: number): number {
  const s = STAGES[i];
  const start = i === 0 ? IDEA_TEXT_START : s.start;
  const fade = Math.min(0.022, (s.end - start) * 0.28);
  const fin = Math.min(1, Math.max(0, (p - start) / fade));
  const fout = i === STAGES.length - 1 ? 1 : Math.min(1, Math.max(0, (s.end - p) / fade));
  const e = Math.min(fin, fout);
  return e * e * (3 - 2 * e);
}

export function IntroBlock({ heading, text }: { heading: string; text: string }) {
  return (
    <div className="relative max-w-[40rem]">
      <p className="mb-6 text-[11px] font-medium uppercase tracking-[0.28em] text-graphite">KAINOVATE — Venture builder</p>
      <h1 className="font-serif text-[clamp(2.6rem,6.2vw,5.6rem)] leading-[0.98] text-graphite">{heading}</h1>
      <p className="mt-7 max-w-[34rem] text-base leading-relaxed text-graphite md:text-lg">{text}</p>
      <p className="mt-10 flex items-center gap-4 text-[11px] font-medium uppercase tracking-[0.24em] text-graphite">
        <span className="relative block h-10 w-px overflow-hidden bg-graphite/30">
          <span className="scroll-cue absolute inset-x-0 top-0 block h-1/2 bg-graphite" />
        </span>
        Scroll to begin
      </p>
    </div>
  );
}

export function StoryOverlay({ intro, venture, onJump }: { intro: { heading: string; text: string }; venture?: VentureLite; onJump: (p: number) => void }) {
  const introRef = useRef<HTMLDivElement>(null);
  const blocks = useRef<(HTMLDivElement | null)[]>([]);
  const dots = useRef<(HTMLButtonElement | null)[]>([]);
  const bar = useRef<HTMLDivElement>(null);
  const counter = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let lastActive = -1;
    const tick = () => {
      const p = story.current;
      const ia = 1 - Math.min(1, p / 0.032);
      const intro = introRef.current;
      if (intro) {
        intro.style.opacity = String(ia);
        intro.style.transform = `translate3d(0,${(1 - ia) * -24}px,0)`;
        intro.style.visibility = ia > 0.02 ? "visible" : "hidden";
      }
      let best = 0;
      let bestA = -1;
      STAGES.forEach((_, i) => {
        const el = blocks.current[i];
        const a = alphaFor(i, p);
        if (a > bestA) {
          bestA = a;
          best = i;
        }
        if (!el) return;
        el.style.opacity = String(a);
        el.style.transform = `translate3d(0,${(1 - a) * 30}px,0)`;
        el.style.visibility = a > 0.02 ? "visible" : "hidden";
        el.style.pointerEvents = a > 0.6 ? "auto" : "none";
      });
      if (bar.current) bar.current.style.transform = `scaleX(${p})`;
      if (best !== lastActive) {
        lastActive = best;
        dots.current.forEach((d, i) => d && d.setAttribute("data-active", String(i === best)));
        if (counter.current) counter.current.textContent = `${STAGES[best].n} / 08`;
      }
    };
    gsap.ticker.add(tick);
    tick();
    return () => gsap.ticker.remove(tick);
  }, []);

  return (
    <>
      <div className="pointer-events-none absolute inset-0 z-10" aria-hidden="true">
        {/* brand introduction */}
        <div ref={introRef} className="absolute inset-0 flex items-end px-5 pb-16 md:items-center md:px-[6vw] md:pb-0">
          <div className="scrim-left absolute inset-0" />
          <IntroBlock heading={intro.heading} text={intro.text} />
        </div>

        {STAGES.map((s, i) => (
          <div
            key={s.id}
            ref={(el) => {
              blocks.current[i] = el;
            }}
            className={`invisible absolute inset-0 flex items-end px-5 pb-14 md:items-center md:px-[6vw] md:pb-0 ${
              s.side === "left" ? "md:justify-start" : "md:justify-end md:pr-[9vw]"
            }`}
            style={{ opacity: 0 }}
          >
            <div className={s.side === "left" ? "scrim-left absolute inset-0" : "scrim-right absolute inset-0"} />
            <div className="relative max-w-[32rem] text-graphite">
              <p className="mb-4 flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.26em]">
                <span className="font-serif text-2xl normal-case tracking-normal">{s.n}</span>
                <span className="h-px w-10 bg-graphite/50" />
                {s.label}
              </p>
              <h2 className="font-serif text-[clamp(1.9rem,3.9vw,3.5rem)] leading-[1.05]">{s.headline}</h2>
              <p className="mt-5 text-[15px] leading-relaxed md:text-base">{s.body}</p>
              <ul className="mt-6 hidden flex-wrap gap-x-5 gap-y-2 text-[11px] font-medium uppercase tracking-[0.16em] sm:flex">
                {s.shows.map((x) => (
                  <li key={x} className="flex items-center gap-2">
                    <span className="h-1 w-1 rounded-full bg-graphite" />
                    {x}
                  </li>
                ))}
              </ul>

              {s.id === "ventures" && (
                <div className="mt-7 border border-graphite/30 bg-mist/55 p-5 backdrop-blur-sm">
                  <p className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.2em]">
                    <span className="h-2 w-2 animate-pulse rounded-full bg-blue" />
                    Featured venture · {venture?.statusLabel ?? "Under development"}
                  </p>
                  <p className="mt-2 font-serif text-3xl">{venture?.name ?? "ANBIZO"}</p>
                  <p className="mt-2 text-sm leading-relaxed">
                    {venture?.description ??
                      "ANBIZO is a unified digital platform connecting service providers with customers, simplifying service discovery, hiring, and work opportunities."}
                  </p>
                  <div className="mt-4 flex flex-wrap items-center gap-5 text-[11px] font-medium uppercase tracking-[0.18em]">
                    <Link href="/ventures" tabIndex={-1} className="border-b border-graphite pb-0.5 hover:text-blue">
                      Our ventures →
                    </Link>
                    <Link href="/contact" tabIndex={-1} className="border-b border-graphite pb-0.5 hover:text-blue">
                      Start a conversation →
                    </Link>
                  </div>
                  <p className="mt-5 font-serif text-lg italic text-graphite">{BRAND_LINE}</p>
                </div>
              )}
            </div>
          </div>
        ))}

        {/* progress */}
        <div className="absolute inset-x-0 bottom-0 h-[3px] bg-graphite/15">
          <div ref={bar} className="h-full origin-left bg-graphite" style={{ transform: "scaleX(0)" }} />
        </div>
        <span ref={counter} className="absolute bottom-5 right-5 text-[11px] font-medium tracking-[0.2em] text-graphite md:right-[6vw]">
          01 / 08
        </span>
      </div>

      {/* stage navigation (keyboard-accessible, outside the aria-hidden layer) */}
      <nav aria-label="Story stages" className="absolute right-3 top-1/2 z-20 hidden -translate-y-1/2 md:block">
        <ol className="flex flex-col items-end gap-2.5">
          {STAGES.map((s, i) => (
            <li key={s.id}>
              <button
                ref={(el) => {
                  dots.current[i] = el;
                }}
                type="button"
                onClick={() => onJump(i === 0 ? 0.06 : s.start + (s.end - s.start) * 0.5)}
                aria-label={`Go to stage ${s.n}: ${s.label}`}
                className="stage-dot group flex items-center gap-3 rounded-full py-1 pl-2 outline-offset-4 focus-visible:outline-2 focus-visible:outline-graphite"
              >
                <span className="stage-dot-label text-[10px] font-medium uppercase tracking-[0.2em] text-graphite opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                  {s.label}
                </span>
                <span className="stage-dot-mark block h-[7px] w-[7px] rounded-full border border-graphite bg-transparent transition-all" />
              </button>
            </li>
          ))}
        </ol>
      </nav>
    </>
  );
}
