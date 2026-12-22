"use client";

import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import { useMemo, useRef, type ReactNode } from "react";
import { BoxGeometry, CatmullRomCurve3, DoubleSide, EdgesGeometry, Group, TubeGeometry, Vector3, type Mesh, type MeshBasicMaterial } from "three";
import { PALETTE } from "./palette";
import { sampleKeys } from "./engine";
import { story } from "./store";
import { ENV } from "./tracks";
import { clamp01, smooth01 } from "./layout";
import { GlassEdges, GlassMat, Matte, Metal, ScreenFace, Sheet, sampleTrack, useSubFade } from "./parts";
import { getTexture, texAspect, type TexKey } from "./textures";
import type { MeshStandardMaterial } from "three";
import { Color } from "three";

const PI = Math.PI;
const { graphite: GRAPHITE, blue: BLUE, mist: MIST, grey: GREY } = PALETTE;

/* ═════════════════ ENVIRONMENT ═════════════════ */

const deskA = new Color(GREY).multiplyScalar(0.9);
const deskB = new Color(GREY).lerp(new Color(GRAPHITE), 0.42).multiplyScalar(0.9);

export function Desk() {
  const mat = useRef<MeshStandardMaterial>(null);
  useFrame(() => {
    const dim = sampleKeys(ENV.dim, story.current, 0);
    mat.current?.color.lerpColors(deskA, deskB, dim);
  });
  return (
    <mesh rotation-x={-PI / 2} position-y={-0.002} receiveShadow>
      <planeGeometry args={[120, 120]} />
      <meshStandardMaterial ref={mat} color={GREY} roughness={1} metalness={0} />
    </mesh>
  );
}

export function Mat() {
  const map = getTexture("mat");
  return (
    <mesh rotation-x={-PI / 2} position={[0, 0.003, -1]} receiveShadow>
      <planeGeometry args={[20, 12.5]} />
      <meshStandardMaterial map={map} color="#cfcfcf" roughness={0.96} metalness={0} />
    </mesh>
  );
}

export function Ruler() {
  const map = getTexture("ruler");
  return (
    <group>
      <mesh castShadow receiveShadow position-y={0.02}>
        <boxGeometry args={[3.8, 0.04, 0.36]} />
        <Metal color={GREY} metalness={0.5} rough={0.5} />
      </mesh>
      <mesh rotation-x={-PI / 2} position-y={0.0415}>
        <planeGeometry args={[3.8, 0.36]} />
        <meshStandardMaterial map={map} roughness={0.6} metalness={0.2} transparent />
      </mesh>
    </group>
  );
}

export function PaperStack() {
  const rot = [0, 0.05, -0.04, 0.08, -0.02, 0.03];
  return (
    <group>
      {rot.map((r, i) => (
        <mesh key={i} castShadow receiveShadow position={[Math.sin(i * 2) * 0.03, 0.007 + i * 0.014, Math.cos(i * 3) * 0.03]} rotation-y={r}>
          <boxGeometry args={[1.75, 0.012, 2.45]} />
          <Matte color={i % 2 ? MIST : GREY} />
        </mesh>
      ))}
      <mesh rotation-x={-PI / 2} position-y={0.0905} rotation-z={0.03}>
        <planeGeometry args={[1.7, 2.35]} />
        <meshStandardMaterial map={getTexture("researchB")} roughness={0.95} transparent />
      </mesh>
    </group>
  );
}

/* ═════════════════ NOTEBOOK ═════════════════ */

const NB = { W: 2.5, D: 3.3, T: 0.05, PH: 0.18, TOP: 0.23 };

export function Notebook({ id }: { id: string }) {
  const left = useRef<Group>(null);
  const leaf = useRef<Group>(null);
  const { W, D, T, PH, TOP } = NB;

  useFrame(() => {
    const v = sampleTrack(id);
    if (left.current) left.current.rotation.z = -PI * (1 - clamp01(v.p));
    if (leaf.current) {
      const q = clamp01(v.q);
      leaf.current.rotation.z = PI * q;
      leaf.current.position.y = TOP + 0.006 + Math.sin(PI * q) * 0.04;
    }
  });

  return (
    <group>
      {/* right half: back cover + page block + visible page */}
      <mesh castShadow receiveShadow position={[W / 2, T / 2, 0]}>
        <boxGeometry args={[W, T, D]} />
        <Matte color={GRAPHITE} rough={0.85} />
      </mesh>
      <mesh castShadow receiveShadow position={[W / 2 - 0.03, T + PH / 2, 0]}>
        <boxGeometry args={[W - 0.06, PH, D - 0.06]} />
        <Matte color={MIST} />
      </mesh>
      <mesh receiveShadow rotation-x={-PI / 2} position={[W / 2 - 0.03, TOP + 0.002, 0]}>
        <planeGeometry args={[W - 0.12, D - 0.12]} />
        <meshStandardMaterial map={getTexture("sketchR2")} roughness={0.95} transparent />
      </mesh>

      {/* left half hinged at the spine */}
      <group ref={left} position={[0, TOP, 0]} rotation-z={-PI}>
        <mesh castShadow receiveShadow position={[-W / 2, -TOP + T / 2, 0]}>
          <boxGeometry args={[W, T, D]} />
          <Matte color={GRAPHITE} rough={0.85} />
        </mesh>
        <mesh castShadow receiveShadow position={[-W / 2 + 0.03, -TOP + T + PH / 2, 0]}>
          <boxGeometry args={[W - 0.06, PH, D - 0.06]} />
          <Matte color={MIST} />
        </mesh>
        <mesh rotation-x={-PI / 2} position={[-W / 2 + 0.03, 0.002, 0]}>
          <planeGeometry args={[W - 0.12, D - 0.12]} />
          <meshStandardMaterial map={getTexture("notesL")} roughness={0.95} transparent />
        </mesh>
        <mesh receiveShadow rotation={[PI / 2, 0, PI]} position={[-W / 2, -TOP - 0.002, 0]}>
          <planeGeometry args={[W, D]} />
          <meshStandardMaterial map={getTexture("cover")} roughness={0.88} metalness={0} transparent />
        </mesh>
      </group>

      {/* the page that turns */}
      <group ref={leaf} position={[0, TOP + 0.006, 0]}>
        <mesh castShadow rotation-x={-PI / 2} position={[W / 2 - 0.03, 0, 0]}>
          <planeGeometry args={[W - 0.12, D - 0.12]} />
          <meshStandardMaterial map={getTexture("sketchR")} roughness={0.95} transparent />
        </mesh>
        <mesh rotation={[PI / 2, 0, PI]} position={[W / 2 - 0.03, -0.001, 0]}>
          <planeGeometry args={[W - 0.12, D - 0.12]} />
          <meshStandardMaterial map={getTexture("researchC")} roughness={0.95} transparent />
        </mesh>
      </group>
    </group>
  );
}

/* ═════════════════ PENCIL (travels its own path) ═════════════════ */

const PENCIL_PATH: [number, number, number][] = [
  [4.6, 1.8, 2.4],
  [3.0, 0.9, 1.4],
  [1.5, 0.3, 0.9],
  [0.9, 0.27, 0.2],
  [1.6, 0.27, -0.35],
  [2.0, 0.27, -0.95],
  [1.35, 0.27, -1.2],
  [0.8, 0.27, -0.75],
  [1.25, 0.27, -0.4],
  [2.6, 1.1, 0.2],
  [5.2, 3.2, -1.2],
];

export function Pencil({ id }: { id: string }) {
  const hand = useRef<Group>(null);
  const trailGeo = useMemo(() => {
    const curve = new CatmullRomCurve3(PENCIL_PATH.map((p) => new Vector3(...p)));
    const pts: Vector3[] = [];
    for (let i = 0; i <= 60; i++) pts.push(curve.getPoint(0.2 + (0.6 * i) / 60));
    return { curve, geo: new TubeGeometry(new CatmullRomCurve3(pts), 90, 0.011, 4, false) };
  }, []);
  const tmp = useMemo(() => new Vector3(), []);

  useFrame(() => {
    const v = sampleTrack(id);
    if (!v.visible) return;
    trailGeo.curve.getPoint(clamp01(v.p), tmp);
    hand.current?.position.copy(tmp);
    const frac = clamp01((v.p - 0.2) / 0.6);
    trailGeo.geo.setDrawRange(0, Math.floor(frac * 90) * 4 * 6);
  });

  return (
    <group>
      <mesh geometry={trailGeo.geo}>
        <meshBasicMaterial color={GRAPHITE} transparent opacity={0.8} />
      </mesh>
      <group ref={hand}>
        <group rotation={[0.38, 0, -0.55]}>
          <mesh castShadow position-y={0.09} rotation-x={PI}>
            <coneGeometry args={[0.048, 0.18, 6]} />
            <Matte color={GRAPHITE} rough={0.7} />
          </mesh>
          <mesh castShadow position-y={0.95}>
            <cylinderGeometry args={[0.048, 0.048, 1.55, 6]} />
            <Matte color={BLUE} rough={0.7} />
          </mesh>
          <mesh castShadow position-y={1.75}>
            <cylinderGeometry args={[0.05, 0.05, 0.07, 10]} />
            <Metal color={GREY} metalness={0.7} rough={0.4} />
          </mesh>
          <mesh castShadow position-y={1.82}>
            <cylinderGeometry args={[0.045, 0.045, 0.08, 10]} />
            <Matte color={MIST} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

/* ═════════════════ BLUEPRINT (unfolds independently) ═════════════════ */

const BP = { PW: 1.45, PH: 2.2 };

export function Blueprint({ id }: { id: string }) {
  const { PW, PH } = BP;
  const hingeL = useRef<Group>(null);
  const hingeR = useRef<Group>(null);
  const base = getTexture("blueprint");
  const panels = useMemo(
    () =>
      [0, 1, 2].map((i) => {
        const t = base.clone();
        t.repeat.set(1 / 3, 1);
        t.offset.set(i / 3, 0);
        t.needsUpdate = true;
        return t;
      }),
    [base],
  );

  useFrame(() => {
    const v = sampleTrack(id);
    const a = (1 - smooth01(v.p)) * PI * 0.965;
    if (hingeL.current) hingeL.current.rotation.y = a;
    if (hingeR.current) hingeR.current.rotation.y = a;
  });

  const Panel = ({ tex, x }: { tex: number; x: number }) => (
    <group position-x={x}>
      <mesh castShadow receiveShadow>
        <planeGeometry args={[PW, PH]} />
        <meshStandardMaterial map={panels[tex]} roughness={0.92} transparent />
      </mesh>
      <mesh rotation-y={PI} position-z={-0.002}>
        <planeGeometry args={[PW, PH]} />
        <Matte color={BLUE} />
      </mesh>
    </group>
  );

  return (
    <group>
      <Panel tex={1} x={0} />
      <group ref={hingeL} position-x={-PW / 2}>
        <Panel tex={0} x={-PW / 2} />
      </group>
      <group ref={hingeR} position-x={PW / 2}>
        <Panel tex={2} x={PW / 2} />
      </group>
    </group>
  );
}

/* ═════════════════ DEVICES ═════════════════ */

const seg = () => (story.lite ? 2 : 4);

export function Monitor({ id }: { id: string }) {
  return (
    <group>
      <mesh castShadow receiveShadow position={[0, 0.035, 0.05]}>
        <boxGeometry args={[1.5, 0.07, 0.92]} />
        <Metal />
      </mesh>
      <mesh castShadow position={[0, 0.62, -0.1]}>
        <boxGeometry args={[0.2, 1.15, 0.1]} />
        <Metal />
      </mesh>
      <RoundedBox args={[3.5, 2.25, 0.12]} radius={0.05} smoothness={seg()} position={[0, 1.58, 0]} castShadow receiveShadow>
        <Metal />
      </RoundedBox>
      <ScreenFace id={id} w={3.3} h={2.0625} orient="l" position={[0, 1.58, 0.062]} />
    </group>
  );
}

export function Laptop({ id }: { id: string }) {
  const lid = useRef<Group>(null);
  useFrame(() => {
    const v = sampleTrack(id);
    if (lid.current) lid.current.rotation.x = -(104 * PI) / 180 * smooth01(v.q);
  });
  return (
    <group>
      <RoundedBox args={[2.7, 0.08, 1.8]} radius={0.03} smoothness={seg()} position-y={0.04} castShadow receiveShadow>
        <Metal />
      </RoundedBox>
      <mesh rotation-x={-PI / 2} position={[0, 0.0815, -0.08]}>
        <planeGeometry args={[2.4, 1.45]} />
        <meshStandardMaterial map={getTexture("keys")} roughness={0.7} metalness={0.1} transparent />
      </mesh>
      <group ref={lid} position={[0, 0.085, -0.9]}>
        <RoundedBox args={[2.7, 0.06, 1.8]} radius={0.025} smoothness={seg()} position={[0, 0.03, 0.9]} castShadow>
          <Metal />
        </RoundedBox>
        <ScreenFace id={id} w={2.52} h={1.575} orient="l" position={[0, -0.0015, 0.9]} rotation={[PI / 2, 0, 0]} />
      </group>
    </group>
  );
}

export function Phone({ id, w = 0.82 }: { id: string; w?: number }) {
  const h = w * 2.05;
  const sw = w * 0.9;
  return (
    <group>
      <RoundedBox args={[w + 0.2, 0.08, 0.6]} radius={0.03} smoothness={seg()} position-y={0.04} castShadow receiveShadow>
        <Metal />
      </RoundedBox>
      <group position={[0, 0.1, 0.12]} rotation-x={-0.2}>
        <RoundedBox args={[w, h, 0.08]} radius={0.09} smoothness={seg()} position-y={h / 2} castShadow>
          <Metal />
        </RoundedBox>
        <ScreenFace id={id} w={sw} h={sw * (860 / 400)} orient="p" position={[0, h / 2, 0.042]} />
      </group>
    </group>
  );
}

export function Tablet({ id }: { id: string }) {
  return (
    <group>
      <mesh castShadow receiveShadow position={[0, 0.04, 0.2]}>
        <boxGeometry args={[1.3, 0.08, 0.9]} />
        <Metal />
      </mesh>
      <group position={[0, 0.08, 0.15]} rotation-x={-0.24}>
        <RoundedBox args={[2.3, 1.62, 0.09]} radius={0.08} smoothness={seg()} position-y={0.81} castShadow>
          <Metal />
        </RoundedBox>
        <ScreenFace id={id} w={2.1} h={1.3125} orient="l" position={[0, 0.81, 0.047]} />
      </group>
    </group>
  );
}

function Slab({ i }: { i: number }) {
  return (
    <group>
      <RoundedBox args={[1.6, 0.27, 1.15]} radius={0.025} smoothness={seg()} castShadow receiveShadow>
        <Metal rough={0.55} />
      </RoundedBox>
      <mesh position={[0, 0, 0.578]}>
        <planeGeometry args={[1.42, 0.17]} />
        <meshStandardMaterial color={GREY} transparent opacity={0.2} roughness={0.5} />
      </mesh>
      {[0, 1, 2].map((k) => (
        <mesh key={k} position={[-0.55 + k * 0.1, 0, 0.581]}>
          <planeGeometry args={[0.05, 0.016]} />
          <meshBasicMaterial color={BLUE} transparent opacity={i % 2 === k % 2 ? 0.95 : 0.4} />
        </mesh>
      ))}
    </group>
  );
}

export function Rack({ id }: { id: string }) {
  const slabs = useRef<(Group | null)[]>([]);
  useFrame(() => {
    const v = sampleTrack(id);
    slabs.current.forEach((g, i) => {
      if (!g) return;
      const t = smooth01((v.p - i * 0.14) / 0.55);
      g.position.x = (1 - t) * -7;
      g.rotation.y = (1 - t) * 0.5;
    });
  });
  return (
    <group>
      {[0, 1, 2, 3].map((i) => (
        <group
          key={i}
          ref={(el) => {
            slabs.current[i] = el;
          }}
          position-y={0.14 + i * 0.33}
        >
          <Slab i={i} />
        </group>
      ))}
    </group>
  );
}

export function Database({ id }: { id: string }) {
  const discs = useRef<(Group | null)[]>([]);
  const cyl = story.lite ? 24 : 48;
  useFrame(() => {
    const v = sampleTrack(id);
    discs.current.forEach((g, i) => {
      if (!g) return;
      const t = smooth01((v.p - i * 0.18) / 0.55);
      g.position.y = 0.17 + i * 0.4 - (1 - t) * 1.3;
      g.rotation.y = (1 - t) * 1.2;
    });
  });
  return (
    <group>
      {[0, 1, 2].map((i) => (
        <group
          key={i}
          ref={(el) => {
            discs.current[i] = el;
          }}
        >
          <mesh castShadow receiveShadow>
            <cylinderGeometry args={[0.64, 0.64, 0.3, cyl]} />
            <Metal rough={0.5} />
          </mesh>
          <mesh position-y={0.152}>
            <cylinderGeometry args={[0.652, 0.652, 0.018, cyl]} />
            <Matte color={BLUE} rough={0.6} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/* ═════════════════ UI PIECES (assemble into the screen) ═════════════════ */

export function UiPiece({ kind }: { kind: "button" | "card" | "toggle" | "slider" | "input" }) {
  const s = seg();
  switch (kind) {
    case "button":
      return (
        <RoundedBox args={[0.6, 0.165, 0.05]} radius={0.08} smoothness={s} castShadow>
          <Matte color={GRAPHITE} rough={0.6} />
        </RoundedBox>
      );
    case "card":
      return (
        <RoundedBox args={[1.1, 0.97, 0.05]} radius={0.07} smoothness={s} castShadow>
          <Matte color={BLUE} rough={0.7} />
        </RoundedBox>
      );
    case "toggle":
      return (
        <group>
          <RoundedBox args={[0.24, 0.12, 0.04]} radius={0.06} smoothness={s} castShadow>
            <Matte color={BLUE} rough={0.6} />
          </RoundedBox>
          <mesh position={[0.06, 0, 0.03]} rotation-x={PI / 2}>
            <cylinderGeometry args={[0.042, 0.042, 0.03, 20]} />
            <Matte color={MIST} />
          </mesh>
        </group>
      );
    case "slider":
      return (
        <group>
          <mesh>
            <boxGeometry args={[0.75, 0.025, 0.03]} />
            <Matte color={GREY} />
          </mesh>
          <mesh position-x={-0.14}>
            <boxGeometry args={[0.47, 0.03, 0.035]} />
            <Matte color={BLUE} />
          </mesh>
          <mesh position={[0.095, 0, 0.03]} rotation-x={PI / 2} castShadow>
            <cylinderGeometry args={[0.05, 0.05, 0.04, 20]} />
            <Matte color={GRAPHITE} rough={0.6} />
          </mesh>
        </group>
      );
    default:
      return (
        <RoundedBox args={[0.88, 0.1, 0.03]} radius={0.05} smoothness={s}>
          <GlassMat opacity={0.55} />
        </RoundedBox>
      );
  }
}

/* ═════════════════ TESTING ═════════════════ */

export function TestDoc({ id }: { id: string }) {
  const tick = useRef<MeshBasicMaterial>(null);
  const map = getTexture("ticks");
  useFrame(() => {
    const v = sampleTrack(id);
    if (tick.current) tick.current.opacity = clamp01(v.p) * v.o;
  });
  return (
    <group>
      <Sheet tex="testdoc" w={1.9} />
      <mesh position-z={0.004}>
        <planeGeometry args={[1.9, 1.9 / texAspect("testdoc")]} />
        <meshBasicMaterial ref={tick} map={map} transparent opacity={0} depthWrite={false} userData={{ manual: true }} />
      </mesh>
    </group>
  );
}

/** A bug marker that resolves into a check mark as `p` goes 0 → 1. */
export function Marker({ id, size = 0.5 }: { id: string; size?: number }) {
  const bug = useRef<MeshBasicMaterial>(null);
  const ok = useRef<MeshBasicMaterial>(null);
  const grp = useRef<Group>(null);
  useFrame(({ clock }) => {
    const v = sampleTrack(id);
    const k = smooth01(v.p);
    if (bug.current) bug.current.opacity = (1 - k) * v.o;
    if (ok.current) ok.current.opacity = k * v.o;
    if (grp.current) grp.current.scale.setScalar(1 + (1 - k) * Math.sin(clock.elapsedTime * 3.2) * 0.07);
  });
  return (
    <group ref={grp}>
      <mesh>
        <planeGeometry args={[size, size]} />
        <meshBasicMaterial ref={bug} map={getTexture("bug")} transparent opacity={0} depthWrite={false} userData={{ manual: true }} />
      </mesh>
      <mesh position-z={0.001}>
        <planeGeometry args={[size, size]} />
        <meshBasicMaterial ref={ok} map={getTexture("ok")} transparent opacity={0} depthWrite={false} userData={{ manual: true }} />
      </mesh>
    </group>
  );
}

const BAR_H = [0.45, 0.7, 0.6, 0.85, 0.95, 1.1];

export function Bars({ id }: { id: string }) {
  const bars = useRef<(Mesh | null)[]>([]);
  const w = 2.6;
  const h = w / texAspect("barsBase");
  const base = -h / 2 + (70 / 420) * h;
  useFrame(() => {
    const v = sampleTrack(id);
    bars.current.forEach((m, i) => {
      if (!m) return;
      const t = smooth01((v.p - i * 0.1) / 0.5);
      const bh = Math.max(0.001, BAR_H[i] * t);
      m.scale.y = bh;
      m.position.y = base + bh / 2;
    });
  });
  return (
    <group>
      <Sheet tex="barsBase" w={w} glass />
      {BAR_H.map((_, i) => (
        <mesh
          key={i}
          ref={(el) => {
            bars.current[i] = el;
          }}
          position={[-0.85 + i * 0.36, base, 0.07]}
          castShadow
        >
          <boxGeometry args={[0.2, 1, 0.1]} />
          <Matte color={i % 2 ? BLUE : GRAPHITE} rough={0.6} />
        </mesh>
      ))}
    </group>
  );
}

/* ═════════════════ BUILDING BLOCKS ═════════════════ */

export function Plinth() {
  const geo = useMemo(() => new EdgesGeometry(new BoxGeometry(10.6, 0.04, 6.3)), []);
  return (
    <group>
      <mesh receiveShadow position-y={0.0}>
        <boxGeometry args={[10.6, 0.03, 6.3]} />
        <GlassMat opacity={0.32} />
      </mesh>
      <lineSegments geometry={geo}>
        <lineBasicMaterial color={GRAPHITE} transparent opacity={0.5} userData={{ glass: true }} />
      </lineSegments>
    </group>
  );
}

export function Guides({ w, h }: { w: number; h: number }) {
  const map = getTexture("guides");
  return (
    <mesh>
      <planeGeometry args={[w, h]} />
      <meshBasicMaterial map={map} transparent depthWrite={false} />
    </mesh>
  );
}

function Layer({ id, i, y, children }: { id: string; i: number; y: number; children: ReactNode }) {
  const ref = useRef<Group>(null);
  const fade = useSubFade(ref, id);
  useFrame(() => {
    const g = ref.current;
    if (!g) return;
    const v = sampleTrack(id);
    const t = smooth01(v.p * 1.65 - i * 0.2);
    g.visible = t > 0.01;
    g.position.y = y + (1 - t) * 1.2;
    fade(t);
  });
  return <group ref={ref}>{children}</group>;
}

/** The ANBIZO venture — a slab that is visibly still being assembled (not launched). */
export function Anbizo({ id }: { id: string }) {
  const ghost = useMemo(() => new EdgesGeometry(new BoxGeometry(3.5, 0.1, 2.1)), []);
  const frame = useMemo(() => new EdgesGeometry(new BoxGeometry(3.5, 0.1, 2.1)), []);
  return (
    <group>
      <Layer id={id} i={0} y={0.05}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[3.7, 0.1, 2.3]} />
          <Metal />
        </mesh>
      </Layer>
      {[1, 2].map((n) => (
        <Layer key={n} id={id} i={n} y={0.05 + n * 0.17}>
          <mesh receiveShadow>
            <boxGeometry args={[3.5, 0.1, 2.1]} />
            <GlassMat opacity={0.42} />
          </mesh>
          <lineSegments geometry={frame}>
            <lineBasicMaterial color={GRAPHITE} transparent opacity={0.5} userData={{ glass: true }} />
          </lineSegments>
        </Layer>
      ))}
      <Layer id={id} i={3} y={0.56}>
        <lineSegments
          geometry={ghost}
          onUpdate={(l) => {
            l.computeLineDistances();
          }}
        >
          <lineDashedMaterial color={BLUE} dashSize={0.14} gapSize={0.09} transparent opacity={0.9} userData={{ glass: true }} />
        </lineSegments>
        {[[-1.7, -1.0], [1.7, -1.0], [-1.7, 1.0], [1.7, 1.0]].map(([x, z], k) => (
          <mesh key={k} position={[x, 0.3, z]}>
            <boxGeometry args={[0.03, 0.5, 0.03]} />
            <Matte color={GRAPHITE} />
          </mesh>
        ))}
      </Layer>
      <Layer id={id} i={4} y={0.9}>
        <mesh castShadow>
          <boxGeometry args={[3.3, 0.035, 2.06]} />
          <Matte color={MIST} />
        </mesh>
        <mesh rotation-x={-PI / 2} position-y={0.019}>
          <planeGeometry args={[3.26, 2.04]} />
          <meshStandardMaterial map={getTexture("anbizo")} roughness={0.9} transparent side={DoubleSide} />
        </mesh>
      </Layer>
    </group>
  );
}

export { GlassEdges };
export type { TexKey };
