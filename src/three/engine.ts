/**
 * Animation-track engine.
 *
 * Every object in the workspace owns a `Track`. A track controls, per CHANNEL
 * (x, y, z, rx, ry, rz, scale, opacity + two free parameters p/q), a list of
 * keyframes — each with its own scroll position, value and easing. Channels are
 * evaluated independently, so an object can move laterally slowly while it
 * rotates quickly, fades late, and unfolds on a different schedule.
 *
 * Camera channels use a smooth spline (continuous velocity) instead of
 * per-segment easing, so cinematic moves never "stop and go".
 */

export type Ease =
  | "linear"
  | "in"
  | "out"
  | "inOut"
  | "inCubic"
  | "outCubic"
  | "inOutCubic"
  | "outExpo"
  | "inOutSine"
  | "outBack"
  | "hold";

const EASE: Record<Ease, (t: number) => number> = {
  linear: (t) => t,
  in: (t) => t * t,
  out: (t) => 1 - (1 - t) * (1 - t),
  inOut: (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2),
  inCubic: (t) => t * t * t,
  outCubic: (t) => 1 - Math.pow(1 - t, 3),
  inOutCubic: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  outExpo: (t) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t)),
  inOutSine: (t) => -(Math.cos(Math.PI * t) - 1) / 2,
  outBack: (t) => {
    const c1 = 1.2;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  },
  hold: (t) => (t >= 1 ? 1 : 0),
};

/** [scrollProgress, value, easingOfTheSegmentThatArrivesHere] */
export type Key = readonly [at: number, value: number, ease?: Ease];

/** x/y/z position · rx/ry/rz rotation (degrees) · s scale · o opacity · p/q free parameters for internal animation */
export type Channel = "x" | "y" | "z" | "rx" | "ry" | "rz" | "s" | "o" | "p" | "q";

export interface Track {
  /** Scroll progress at which the object enters the scene. */
  enter: number;
  /** Scroll progress at which the object has fully left the scene. */
  exit: number;
  /** Duration (scroll units) of the automatic fade-in after `enter`. 0 = visible immediately. */
  fadeIn?: number;
  /** Duration of the automatic fade-out before `exit`. */
  fadeOut?: number;
  /** false = omitted on mobile / low-power devices. */
  lite?: boolean;
  ch: Partial<Record<Channel, readonly Key[]>>;
}

export interface Sampled {
  x: number;
  y: number;
  z: number;
  rx: number;
  ry: number;
  rz: number;
  s: number;
  o: number;
  p: number;
  q: number;
  visible: boolean;
}

export const DEFAULTS: Record<Channel, number> = { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, s: 1, o: 1, p: 0, q: 0 };
const CHANNELS = Object.keys(DEFAULTS) as Channel[];

export function sampleKeys(keys: readonly Key[] | undefined, p: number, fallback: number): number {
  if (!keys || keys.length === 0) return fallback;
  if (p <= keys[0][0]) return keys[0][1];
  const last = keys[keys.length - 1];
  if (p >= last[0]) return last[1];
  for (let i = 1; i < keys.length; i++) {
    const b = keys[i];
    if (p <= b[0]) {
      const a = keys[i - 1];
      const span = b[0] - a[0];
      const t = span <= 0 ? 1 : (p - a[0]) / span;
      return a[1] + (b[1] - a[1]) * EASE[b[2] ?? "inOut"](t);
    }
  }
  return last[1];
}

/** Smooth cardinal-spline sampling for camera channels (non-uniform key spacing). */
export function sampleSpline(keys: readonly Key[], p: number): number {
  const n = keys.length;
  if (p <= keys[0][0]) return keys[0][1];
  if (p >= keys[n - 1][0]) return keys[n - 1][1];
  let i = 1;
  while (i < n - 1 && p > keys[i][0]) i++;
  const k0 = keys[i - 1];
  const k1 = keys[i];
  const h = k1[0] - k0[0];
  const t = (p - k0[0]) / h;
  const tangent = (j: number) => {
    const a = keys[Math.max(0, j - 1)];
    const b = keys[Math.min(n - 1, j + 1)];
    const dt = b[0] - a[0];
    return dt === 0 ? 0 : (b[1] - a[1]) / dt;
  };
  const m0 = tangent(i - 1) * h;
  const m1 = tangent(i) * h;
  const t2 = t * t;
  const t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * k0[1] + (t3 - 2 * t2 + t) * m0 + (-2 * t3 + 3 * t2) * k1[1] + (t3 - t2) * m1;
}

export function smoothstep(a: number, b: number, x: number): number {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

export function sampleTrackInto(track: Track, progress: number, out: Sampled): Sampled {
  for (const c of CHANNELS) {
    (out as unknown as Record<string, number>)[c] = sampleKeys(track.ch[c], progress, DEFAULTS[c]);
  }
  const fadeIn = track.fadeIn ?? 0.02;
  const fadeOut = track.fadeOut ?? 0.03;
  const fin = fadeIn > 0 ? smoothstep(track.enter, track.enter + fadeIn, progress) : 1;
  const fout = fadeOut > 0 ? 1 - smoothstep(track.exit - fadeOut, track.exit, progress) : 1;
  out.o = Math.max(0, Math.min(1, out.o * fin * fout));
  out.visible = progress >= track.enter && progress <= track.exit && out.o > 0.004;
  return out;
}

export const rad = (deg: number) => (deg * Math.PI) / 180;
