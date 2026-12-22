"use client";

import { useFrame } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from "react";
import {
  CatmullRomCurve3,
  Color,
  DoubleSide,
  EdgesGeometry,
  Group,
  PlaneGeometry,
  TubeGeometry,
  Vector3,
  type Material,
  type Mesh,
  type MeshBasicMaterial,
  type Object3D,
} from "three";
import { PALETTE } from "./palette";
import { rad, sampleTrackInto, type Sampled } from "./engine";
import { story } from "./store";
import { TRACKS } from "./tracks";
import { getTexture, texAspect, type TexKey } from "./textures";
import { clamp01 } from "./layout";

/* ───────────── track sampling (memoised per scroll value) ───────────── */

const memo = new Map<string, { p: number; v: Sampled }>();

export function sampleTrack(id: string): Sampled {
  let m = memo.get(id);
  if (!m) {
    m = { p: -1, v: { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, s: 1, o: 1, p: 0, q: 0, visible: false } };
    memo.set(id, m);
  }
  if (m.p !== story.current) {
    sampleTrackInto(TRACKS[id], story.current, m.v);
    m.p = story.current;
  }
  return m.v;
}

/* ───────────── opacity plumbing ───────────── */

interface Fade {
  m: Material;
  base: number;
  glass: boolean;
}

function collect(root: Object3D, includeManual: boolean) {
  const fades: Fade[] = [];
  const casters: Mesh[] = [];
  root.traverse((o) => {
    const mesh = o as Mesh;
    if (!mesh.isMesh && !(o as unknown as { isLine?: boolean }).isLine) return;
    if (mesh.castShadow) casters.push(mesh);
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    for (const m of mats) {
      if (!m) continue;
      if (m.userData.manual && !includeManual) continue;
      fades.push({ m, base: m.opacity, glass: !!m.userData.glass });
    }
  });
  return { fades, casters };
}

function applyOpacity(fades: Fade[], o: number) {
  for (const f of fades) {
    f.m.opacity = f.base * o;
    if (!f.glass) f.m.depthWrite = o > 0.985;
  }
}

/**
 * Wraps one workspace object. Reads ITS OWN track and drives position, rotation,
 * scale and opacity — nothing here is shared with any other object.
 */
export function Tracked({ id, children }: { id: string; children: ReactNode }) {
  const ref = useRef<Group>(null);
  const store = useRef<{ fades: Fade[]; casters: Mesh[]; lastO: number }>({ fades: [], casters: [], lastO: -1 });

  useLayoutEffect(() => {
    if (!ref.current) return;
    const { fades, casters } = collect(ref.current, false);
    store.current.fades = fades;
    store.current.casters = casters;
    store.current.lastO = -1;
  }, []);

  useFrame(() => {
    const g = ref.current;
    if (!g) return;
    const v = sampleTrack(id);
    if (g.visible !== v.visible) g.visible = v.visible;
    if (!v.visible) return;
    g.position.set(v.x, v.y, v.z);
    g.rotation.set(rad(v.rx), rad(v.ry), rad(v.rz), "YXZ");
    g.scale.setScalar(v.s);
    const st = store.current;
    if (Math.abs(v.o - st.lastO) > 0.0008) {
      applyOpacity(st.fades, v.o);
      const cast = v.o > 0.6;
      for (const c of st.casters) c.castShadow = cast;
      st.lastO = v.o;
    }
  });

  return (
    <group ref={ref} visible={false}>
      {children}
    </group>
  );
}

/** Lets an object's sub-parts fade independently of the object's own opacity (e.g. assembling layers). */
export function useSubFade(ref: RefObject<Group | null>, id: string) {
  const fades = useRef<Fade[]>([]);
  useLayoutEffect(() => {
    if (!ref.current) return;
    const list = collect(ref.current, true).fades;
    list.forEach((f) => (f.m.userData.manual = true));
    fades.current = list;
  }, [ref]);
  return (k: number) => {
    const o = sampleTrack(id).o * k;
    for (const f of fades.current) {
      f.m.opacity = f.base * o;
      if (!f.glass) f.m.depthWrite = o > 0.985;
    }
  };
}

/** Mounts children only while the object's scroll window (± margin) is near — lazy textures, fewer draw calls. */
const MARGIN = 0.075;
export function Lazy({ id, children }: { id: string; children: ReactNode }) {
  const t = TRACKS[id];
  const inWindow = (p: number) => p >= t.enter - MARGIN && p <= t.exit + MARGIN;
  const [on, setOn] = useState(() => inWindow(story.current));
  useFrame(() => {
    const w = inWindow(story.current);
    if (w !== on) setOn(w);
  });
  return on ? <>{children}</> : null;
}

/* ───────────── materials ───────────── */

export function Metal({ color = PALETTE.graphite, metalness = 0.62, rough = 0.5 }: { color?: string; metalness?: number; rough?: number }) {
  const map = getTexture("brushed");
  return <meshStandardMaterial color={color} metalness={metalness} roughness={rough} roughnessMap={map} envMapIntensity={0.7} transparent />;
}

export function Matte({ color = PALETTE.mist, rough = 0.95 }: { color?: string; rough?: number }) {
  return <meshStandardMaterial color={color} roughness={rough} metalness={0} transparent />;
}

export function GlassMat({ opacity = 0.3, color = PALETTE.mist }: { opacity?: number; color?: string }) {
  return (
    <meshStandardMaterial
      color={color}
      transparent
      opacity={opacity}
      roughness={0.32}
      metalness={0.04}
      envMapIntensity={0.6}
      depthWrite={false}
      side={DoubleSide}
      userData={{ glass: true }}
    />
  );
}

/* ───────────── sheets (paper & frosted glass) ───────────── */

export function GlassEdges({ w, h, opacity = 0.55 }: { w: number; h: number; opacity?: number }) {
  const geo = useMemo(() => new EdgesGeometry(new PlaneGeometry(w, h)), [w, h]);
  return (
    <lineSegments geometry={geo}>
      <lineBasicMaterial color={PALETTE.graphite} transparent opacity={opacity} userData={{ glass: true }} />
    </lineSegments>
  );
}

export function Sheet({ tex, w, glass = false, shadow = true }: { tex: TexKey; w: number; glass?: boolean; shadow?: boolean }) {
  const map = getTexture(tex);
  const h = w / texAspect(tex);
  return (
    <group>
      {glass && (
        <mesh>
          <planeGeometry args={[w, h]} />
          <GlassMat opacity={0.3} />
        </mesh>
      )}
      <mesh castShadow={!glass && shadow} receiveShadow={!glass} position-z={glass ? 0.004 : 0}>
        <planeGeometry args={[w, h]} />
        <meshStandardMaterial
          map={map}
          transparent
          roughness={glass ? 0.5 : 0.94}
          metalness={0}
          side={DoubleSide}
          depthWrite={!glass}
          userData={{ glass }}
        />
      </mesh>
      {glass && <GlassEdges w={w} h={h} />}
    </group>
  );
}

/* ───────────── screens ───────────── */

const LAYERS = ["wire", "ui", "app", "final"] as const;
const dimColor = new Color().setScalar(0.9);

/**
 * A display whose content is driven by the object's `p` channel:
 * 0 wireframe → 1 designed UI → 2 working application → 3 refined product.
 */
export function ScreenFace({
  id,
  w,
  h,
  orient,
  position,
  rotation,
}: {
  id: string;
  w: number;
  h: number;
  orient: "l" | "p";
  position?: [number, number, number];
  rotation?: [number, number, number];
}) {
  const textures = useMemo(() => LAYERS.map((l) => getTexture(`${l}_${orient}` as TexKey)), [orient]);
  const refs = useRef<(MeshBasicMaterial | null)[]>([]);
  useFrame(() => {
    const v = sampleTrack(id);
    for (let i = 0; i < 4; i++) {
      const m = refs.current[i];
      if (!m) continue;
      m.opacity = (i === 0 ? 1 : clamp01(v.p - (i - 1))) * v.o;
    }
  });
  return (
    <group position={position} rotation={rotation}>
      {textures.map((t, i) => (
        <mesh key={i} position-z={i * 0.0012}>
          <planeGeometry args={[w, h]} />
          <meshBasicMaterial
            ref={(el) => {
              refs.current[i] = el;
            }}
            map={t}
            color={dimColor}
            transparent
            opacity={i === 0 ? 1 : 0}
            depthWrite={false}
            userData={{ manual: true }}
          />
        </mesh>
      ))}
    </group>
  );
}

/* ───────────── connections (API / data flow) ───────────── */

export function Connection({
  id,
  points,
  color = PALETTE.blue,
  pulses = 2,
  speed = 0.16,
}: {
  id: string;
  points: [number, number, number][];
  color?: string;
  pulses?: number;
  speed?: number;
}) {
  const SEG = story.lite ? 28 : 56;
  const RAD = 4;
  const curve = useMemo(() => new CatmullRomCurve3(points.map((p) => new Vector3(...p))), [points]);
  const geo = useMemo(() => new TubeGeometry(curve, SEG, 0.016, RAD, false), [curve, SEG]);
  const dots = useRef<(Mesh | null)[]>([]);
  const tmp = useMemo(() => new Vector3(), []);

  useFrame(({ clock }) => {
    const v = sampleTrack(id);
    if (!v.visible) return;
    geo.setDrawRange(0, Math.floor(clamp01(v.p) * SEG) * RAD * 6);
    const live = v.p > 0.985;
    for (let i = 0; i < pulses; i++) {
      const d = dots.current[i];
      if (!d) continue;
      d.visible = live;
      if (!live) continue;
      const t = (clock.elapsedTime * speed + i / pulses) % 1;
      curve.getPointAt(t, tmp);
      d.position.copy(tmp);
      const edge = Math.sin(Math.PI * t);
      d.scale.setScalar(0.6 + 0.6 * edge);
    }
  });

  return (
    <group>
      <mesh geometry={geo}>
        <meshBasicMaterial color={color} transparent opacity={0.9} />
      </mesh>
      {Array.from({ length: pulses }).map((_, i) => (
        <mesh
          key={i}
          ref={(el) => {
            dots.current[i] = el;
          }}
          visible={false}
        >
          <sphereGeometry args={[0.055, 10, 10]} />
          <meshBasicMaterial color={PALETTE.graphite} transparent opacity={0.95} />
        </mesh>
      ))}
    </group>
  );
}
