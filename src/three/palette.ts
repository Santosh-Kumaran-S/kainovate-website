/** The four — and only four — primary colours of the KAINOVATE visual language. */
export const PALETTE = {
  mist: "#E8E8E5", // Warm Mist
  grey: "#BFC2C1", // Muted Grey
  graphite: "#333B45", // Graphite
  blue: "#637D9B", // Dusty Blue
} as const;

export type PaletteKey = keyof typeof PALETTE;

/** rgba() string for a palette colour at a given opacity (opacity is how we make tints — never new hues). */
export function rgba(hex: string, alpha = 1): string {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${alpha})`;
}
