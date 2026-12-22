"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { STAGES } from "@/content/stages";
import { story } from "@/three/store";
import { IntroBlock, StoryOverlay, type VentureLite } from "./StoryOverlay";
import { StaticStory } from "./StaticStory";

const StoryCanvas = dynamic(() => import("@/three/StoryCanvas"), { ssr: false });

type Mode = "pending" | "3d" | "static";

interface NavigatorExtras {
  deviceMemory?: number;
  connection?: { saveData?: boolean };
}

function webglAvailable(): boolean {
  try {
    const c = document.createElement("canvas");
    const gl = (c.getContext("webgl2") || c.getContext("webgl")) as WebGLRenderingContext | null;
    if (!gl) return false;
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return true;
  } catch {
    return false;
  }
}

function detect(): { mode: Mode; lite: boolean } {
  const pref = sessionStorage.getItem("kv-view");
  const nav = navigator as Navigator & NavigatorExtras;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const saveData = !!nav.connection?.saveData;
  const mem = nav.deviceMemory ?? 8;
  const lite =
    window.innerWidth < 900 || window.matchMedia("(pointer: coarse)").matches || mem <= 4 || (navigator.hardwareConcurrency ?? 8) <= 4;
  if (pref === "simple") return { mode: "static", lite };
  if (pref !== "3d" && (reduce || saveData || mem <= 1)) return { mode: "static", lite };
  if (!webglAvailable()) return { mode: "static", lite };
  return { mode: "3d", lite };
}

export function StoryExperience({ intro, venture }: { intro: { heading: string; text: string }; venture?: VentureLite }) {
  const [mode, setMode] = useState<Mode>("pending");
  const [active, setActive] = useState(true);
  const runway = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const d = detect();
    story.lite = d.lite;
    setMode(d.mode);
  }, []);

  useEffect(() => {
    if (mode !== "3d" || !runway.current) return;
    gsap.registerPlugin(ScrollTrigger);

    const st = ScrollTrigger.create({
      trigger: runway.current,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => {
        story.target = self.progress;
      },
      onToggle: (self) => setActive(self.isActive),
    });
    story.target = story.current = st.progress;
    setActive(st.isActive || st.progress === 0);

    const damp = (_t: number, dtMs: number) => {
      const dt = Math.min(dtMs, 64) / 1000;
      const k = 1 - Math.exp(-dt * 5.2);
      story.current += (story.target - story.current) * k;
      if (Math.abs(story.target - story.current) < 0.00004) story.current = story.target;
    };
    gsap.ticker.add(damp, false, true);

    const onMove = (e: PointerEvent) => {
      story.ptrX = (e.clientX / window.innerWidth - 0.5) * 2;
      story.ptrY = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    if (!story.lite) window.addEventListener("pointermove", onMove, { passive: true });

    return () => {
      st.kill();
      gsap.ticker.remove(damp);
      window.removeEventListener("pointermove", onMove);
    };
  }, [mode]);

  const jump = useCallback((p: number) => {
    const el = runway.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const range = el.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + range * p, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, []);

  const setView = (v: "3d" | "simple") => {
    sessionStorage.setItem("kv-view", v);
    window.scrollTo({ top: 0 });
    story.current = story.target = 0;
    setMode(v === "3d" ? (webglAvailable() ? "3d" : "static") : "static");
  };

  return (
    <section aria-label="How KAINOVATE turns ideas into digital products" className="relative bg-grey">
      {/* Screen-reader & no-JS summary of the entire story */}
      <div className="sr-only">
        <h2>From idea to launch — how KAINOVATE builds digital products</h2>
        <ol>
          {STAGES.map((s) => (
            <li key={s.id}>
              <h3>
                {s.n} {s.label}: {s.headline}
              </h3>
              <p>{s.body}</p>
            </li>
          ))}
        </ol>
      </div>

      {mode === "pending" && (
        <div className="relative flex h-[100svh] items-end bg-grey px-5 pb-16 md:items-center md:px-[6vw] md:pb-0">
          <div className="scrim-left absolute inset-0" />
          <IntroBlock heading={intro.heading} text={intro.text} />
        </div>
      )}

      {mode === "3d" && (
        <div ref={runway} style={{ height: story.lite ? "820svh" : "1100svh" }} className="relative">
          <div className="sticky top-0 h-[100svh] w-full overflow-hidden bg-grey">
            <StoryCanvas active={active} onLost={() => setMode("static")} />
            <div className="vignette pointer-events-none absolute inset-0 z-[5]" aria-hidden="true" />
            <div className="grain pointer-events-none absolute inset-0 z-[6]" aria-hidden="true" />
            <StoryOverlay intro={intro} venture={venture} onJump={jump} />
            <button
              type="button"
              onClick={() => setView("simple")}
              className="absolute bottom-5 left-5 z-20 text-[10px] font-medium uppercase tracking-[0.2em] text-graphite underline decoration-graphite/40 underline-offset-4 hover:decoration-graphite md:left-[6vw]"
            >
              Switch to simplified view
            </button>
          </div>
        </div>
      )}

      {mode === "static" && (
        <>
          <div className="relative flex min-h-[88svh] items-end bg-grey px-5 pb-16 pt-32 md:items-center md:px-[6vw] md:pb-0">
            <IntroBlock heading={intro.heading} text={intro.text} />
          </div>
          <StaticStory venture={venture} />
          <div className="bg-grey px-5 pb-10 text-center md:px-[6vw]">
            <button
              type="button"
              onClick={() => setView("3d")}
              className="text-[11px] font-medium uppercase tracking-[0.2em] text-graphite underline decoration-graphite/40 underline-offset-4 hover:decoration-graphite"
            >
              Try the 3D experience
            </button>
          </div>
        </>
      )}
    </section>
  );
}
