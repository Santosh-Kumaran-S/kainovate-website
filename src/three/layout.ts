/** Shared world-space constants so tracks, devices and overlays stay aligned. */

export const MONITOR = { x: 0, z: -1.6, cy: 1.58, sw: 3.3, sh: 2.0625 };

/** Map a pixel in the 1024×640 monitor screen texture to a world-space point just in front of the glass. */
export function scr(px: number, py: number, lift = 0.09): [number, number, number] {
  return [
    MONITOR.x + (px / 1024 - 0.5) * MONITOR.sw,
    MONITOR.cy + (0.5 - py / 640) * MONITOR.sh,
    MONITOR.z + 0.062 + lift,
  ];
}

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const smooth01 = (v: number) => {
  const t = clamp01(v);
  return t * t * (3 - 2 * t);
};
