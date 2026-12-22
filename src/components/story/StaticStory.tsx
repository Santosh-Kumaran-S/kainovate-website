import Link from "next/link";
import type { ReactNode } from "react";
import { STAGES } from "@/content/stages";
import { BRAND_LINE } from "@/content/defaults";
import type { VentureLite } from "./StoryOverlay";

/** Palette-only CSS/SVG illustrations — the graceful, no-WebGL / reduced-motion rendition of the story. */
const C = { mist: "#E8E8E5", grey: "#BFC2C1", graphite: "#333B45", blue: "#637D9B" };

function Art({ id }: { id: string }) {
  const lines = (x: number, y: number, w: number, n: number, o = 0.35) =>
    Array.from({ length: n }).map((_, i) => <rect key={i} x={x} y={y + i * 12} width={w * (i % 3 === 2 ? 0.6 : 1)} height="4" rx="2" fill={C.graphite} opacity={o} />);
  const frame = (children: ReactNode) => (
    <svg viewBox="0 0 400 300" className="h-full w-full" role="img" aria-hidden="true">
      <ellipse cx="200" cy="262" rx="150" ry="14" fill={C.graphite} opacity="0.12" />
      {children}
    </svg>
  );
  switch (id) {
    case "idea":
      return frame(
        <>
          <rect x="60" y="70" width="140" height="170" rx="4" fill={C.graphite} />
          <rect x="196" y="70" width="140" height="170" rx="4" fill={C.mist} stroke={C.graphite} strokeOpacity=".3" />
          <rect x="68" y="78" width="124" height="154" fill={C.mist} />
          {lines(78, 100, 100, 8)}
          <circle cx="260" cy="150" r="26" fill={C.blue} />
          {lines(212, 200, 110, 3)}
          <rect x="280" y="40" width="90" height="60" rx="3" fill={C.mist} stroke={C.graphite} strokeOpacity=".3" transform="rotate(8 325 70)" />
        </>,
      );
    case "plan":
      return frame(
        <>
          <rect x="50" y="50" width="300" height="190" rx="3" fill={C.blue} />
          {Array.from({ length: 9 }).map((_, i) => <line key={i} x1={50 + i * 37.5} y1="50" x2={50 + i * 37.5} y2="240" stroke={C.mist} strokeOpacity=".18" />)}
          {Array.from({ length: 6 }).map((_, i) => <line key={i} x1="50" y1={50 + i * 38} x2="350" y2={50 + i * 38} stroke={C.mist} strokeOpacity=".18" />)}
          <rect x="80" y="80" width="110" height="80" fill="none" stroke={C.mist} strokeWidth="2" />
          <path d="M190 120h60v60h70" fill="none" stroke={C.mist} strokeWidth="2" />
        </>,
      );
    case "design":
      return frame(
        <>
          <rect x="70" y="50" width="260" height="170" rx="8" fill={C.graphite} />
          <rect x="80" y="60" width="240" height="150" rx="3" fill={C.mist} />
          <rect x="94" y="76" width="90" height="12" rx="6" fill={C.graphite} />
          <rect x="94" y="104" width="100" height="8" rx="4" fill={C.graphite} opacity=".4" />
          <rect x="94" y="170" width="60" height="20" rx="10" fill={C.graphite} />
          <rect x="214" y="96" width="94" height="94" rx="10" fill={C.blue} />
          <rect x="170" y="220" width="60" height="30" fill={C.graphite} opacity=".8" />
        </>,
      );
    case "develop":
      return frame(
        <>
          {[0, 1, 2, 3].map((i) => (
            <g key={i}>
              <rect x="110" y={80 + i * 36} width="180" height="28" rx="3" fill={C.graphite} opacity={0.95 - i * 0.12} />
              <rect x="124" y={90 + i * 36} width="20" height="5" fill={C.blue} />
            </g>
          ))}
          <rect x="300" y="60" width="64" height="110" rx="10" fill={C.graphite} />
          <rect x="305" y="68" width="54" height="92" rx="4" fill={C.mist} />
        </>,
      );
    case "integrate":
      return frame(
        <>
          <path d="M90 150Q200 60 310 150M90 150Q200 240 310 150M200 80V220" fill="none" stroke={C.blue} strokeWidth="2" />
          {[[90, 150], [310, 150], [200, 80], [200, 220]].map(([x, y], i) => <rect key={i} x={x - 28} y={y - 18} width="56" height="36" rx="5" fill={i % 2 ? C.mist : C.graphite} stroke={C.graphite} />)}
          <circle cx="200" cy="150" r="10" fill={C.blue} />
        </>,
      );
    case "test":
      return frame(
        <>
          <rect x="110" y="40" width="180" height="210" rx="3" fill={C.mist} stroke={C.graphite} strokeOpacity=".3" />
          {[0, 1, 2, 3, 4].map((i) => (
            <g key={i}>
              <rect x="128" y={64 + i * 36} width="16" height="16" rx="3" fill="none" stroke={C.graphite} />
              <path d={`M131 ${72 + i * 36}l4 4 7-10`} stroke={C.blue} strokeWidth="2.4" fill="none" />
              {lines(158, 68 + i * 36, 110, 1)}
            </g>
          ))}
        </>,
      );
    case "launch":
      return frame(
        <>
          <rect x="40" y="200" width="320" height="14" rx="2" fill={C.graphite} opacity=".25" />
          <rect x="120" y="70" width="160" height="104" rx="5" fill={C.graphite} />
          <rect x="127" y="77" width="146" height="90" rx="2" fill={C.mist} />
          <rect x="140" y="92" width="60" height="8" rx="4" fill={C.graphite} />
          <rect x="140" y="112" width="40" height="14" rx="7" fill={C.blue} />
          <rect x="50" y="120" width="52" height="80" rx="5" fill={C.graphite} />
          <rect x="298" y="110" width="64" height="90" rx="5" fill={C.graphite} />
        </>,
      );
    default:
      return frame(
        <>
          <rect x="70" y="190" width="260" height="22" rx="3" fill={C.graphite} />
          <rect x="82" y="150" width="236" height="30" rx="3" fill={C.mist} stroke={C.graphite} strokeOpacity=".4" />
          <rect x="82" y="110" width="236" height="30" rx="3" fill={C.mist} stroke={C.graphite} strokeOpacity=".4" />
          <rect x="82" y="60" width="236" height="40" rx="3" fill="none" stroke={C.blue} strokeWidth="2" strokeDasharray="8 6" />
          <text x="200" y="87" textAnchor="middle" fontFamily="Georgia, serif" fontSize="24" fill={C.graphite}>ANBIZO</text>
        </>,
      );
  }
}

export function StaticStory({ venture }: { venture?: VentureLite }) {
  return (
    <div className="bg-grey text-graphite">
      <ol>
        {STAGES.map((s, i) => (
          <li key={s.id} className="border-t border-graphite/20 px-5 py-16 md:px-[6vw] md:py-24">
            <div className={`mx-auto grid max-w-6xl items-center gap-10 md:grid-cols-2 ${i % 2 ? "md:[&>*:first-child]:order-2" : ""}`}>
              <div className="aspect-[4/3] w-full bg-mist/50 p-4 md:p-8">
                <Art id={s.id} />
              </div>
              <div>
                <p className="mb-4 flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.26em]">
                  <span className="font-serif text-2xl normal-case tracking-normal">{s.n}</span>
                  <span className="h-px w-10 bg-graphite/50" />
                  {s.label}
                </p>
                <h2 className="font-serif text-[clamp(1.9rem,3.6vw,3.2rem)] leading-[1.06]">{s.headline}</h2>
                <p className="mt-5 max-w-[34rem] leading-relaxed">{s.body}</p>
                {s.id === "ventures" && (
                  <div className="mt-7 max-w-[34rem] border border-graphite/30 bg-mist/60 p-5">
                    <p className="text-[11px] font-medium uppercase tracking-[0.2em]">Featured venture · {venture?.statusLabel ?? "Under development"}</p>
                    <p className="mt-2 font-serif text-3xl">{venture?.name ?? "ANBIZO"}</p>
                    <p className="mt-2 text-sm leading-relaxed">
                      {venture?.description ??
                        "ANBIZO is a unified digital platform connecting service providers with customers, simplifying service discovery, hiring, and work opportunities."}
                    </p>
                    <Link href="/ventures" className="mt-4 inline-block border-b border-graphite pb-0.5 text-[11px] font-medium uppercase tracking-[0.18em] hover:text-blue">
                      Our ventures →
                    </Link>
                    <p className="mt-5 font-serif text-lg italic">{BRAND_LINE}</p>
                  </div>
                )}
              </div>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
