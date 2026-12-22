import { CanvasTexture, NoColorSpace, SRGBColorSpace, type Texture } from "three";
import { PALETTE as P, rgba } from "./palette";

/**
 * Procedural, palette-only textures. Everything the workspace shows — handwriting,
 * blueprints, wireframes, UI screens, diagrams — is drawn here at runtime, so the
 * experience ships with zero external image weight and is fully original.
 */

type Ctx = CanvasRenderingContext2D;
interface Spec {
  w: number;
  h: number;
  draw: (c: Ctx, w: number, h: number) => void;
}

const SERIF = '"Instrument Serif", Georgia, "Times New Roman", serif';
const SANS = '"Inter Variable", Inter, "Helvetica Neue", Arial, sans-serif';

/* ───────────────────────── primitives ───────────────────────── */

function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const G: string = P.graphite;
const B: string = P.blue;
const M: string = P.mist;
const GR: string = P.grey;

function rr(c: Ctx, x: number, y: number, w: number, h: number, r = 6) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
}
function stroke(c: Ctx, color = G, a = 0.6, lw = 1.5, dash: number[] = []) {
  c.setLineDash(dash);
  c.strokeStyle = rgba(color, a);
  c.lineWidth = lw;
  c.stroke();
  c.setLineDash([]);
}
function fill(c: Ctx, color = G, a = 1) {
  c.fillStyle = rgba(color, a);
  c.fill();
}
function line(c: Ctx, x1: number, y1: number, x2: number, y2: number, color = G, a = 0.6, lw = 1.5, dash: number[] = []) {
  c.beginPath();
  c.moveTo(x1, y1);
  c.lineTo(x2, y2);
  stroke(c, color, a, lw, dash);
}
function text(c: Ctx, s: string, x: number, y: number, size: number, color = G, a = 1, font = SERIF, align: CanvasTextAlign = "left", weight = "400") {
  c.font = `${weight} ${size}px ${font}`;
  c.textAlign = align;
  c.textBaseline = "alphabetic";
  c.fillStyle = rgba(color, a);
  c.fillText(s, x, y);
}
function bars(c: Ctx, x: number, y: number, w: number, n: number, r: () => number, color = G, a = 0.26, h = 5, gap = 13) {
  for (let i = 0; i < n; i++) {
    const bw = i === n - 1 ? w * (0.3 + r() * 0.3) : w * (0.72 + r() * 0.28);
    rr(c, x, y + i * gap, bw, h, h / 2);
    fill(c, color, a);
  }
}
function hand(c: Ctx, x: number, y: number, w: number, r: () => number, a = 0.78, color = G, size = 1) {
  let cx = x;
  while (cx < x + w - 26) {
    const wl = 22 + r() * 58;
    c.beginPath();
    c.moveTo(cx, y);
    for (let i = 0; i <= wl; i += 2.5) {
      const amp = (2.5 + r() * 5) * size;
      const loop = Math.sin(i * 0.85 + r() * 0.6) * amp;
      c.lineTo(cx + i, y - Math.abs(loop) * (r() > 0.86 ? 2.1 : 1) + (r() - 0.5) * 1.1);
    }
    stroke(c, color, a, 1.5 * size);
    cx += wl + 9 + r() * 8;
  }
}
function paper(c: Ctx, w: number, h: number, seed: number, base = M) {
  c.fillStyle = base;
  c.fillRect(0, 0, w, h);
  const r = rng(seed);
  for (let i = 0; i < (w * h) / 220; i++) {
    c.fillStyle = rgba(G, r() * 0.05);
    c.fillRect(r() * w, r() * h, 1 + r() * 1.5, 1);
  }
  const g = c.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.3, w / 2, h / 2, Math.max(w, h) * 0.78);
  g.addColorStop(0, "rgba(51,59,69,0)");
  g.addColorStop(1, "rgba(51,59,69,0.1)");
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
}
function grid(c: Ctx, w: number, h: number, step: number, color = G, a = 0.07, lw = 1) {
  for (let x = 0; x <= w; x += step) line(c, x, 0, x, h, color, a, lw);
  for (let y = 0; y <= h; y += step) line(c, 0, y, w, y, color, a, lw);
}
function cross(c: Ctx, x: number, y: number, w: number, h: number, a = 0.3) {
  rr(c, x, y, w, h, 4);
  stroke(c, G, a + 0.1, 1.4, [6, 5]);
  line(c, x, y, x + w, y + h, G, a, 1);
  line(c, x + w, y, x, y + h, G, a, 1);
}
function node(c: Ctx, x: number, y: number, w: number, h: number, label: string, solid = false, size = 17) {
  rr(c, x, y, w, h, 8);
  if (solid) fill(c, B, 0.85);
  else fill(c, M, 0.5);
  rr(c, x, y, w, h, 8);
  stroke(c, solid ? B : G, 0.75, 1.6);
  text(c, label, x + w / 2, y + h / 2 + size * 0.34, size, solid ? M : G, 0.9, SANS, "center", "500");
}
function arrow(c: Ctx, x1: number, y1: number, x2: number, y2: number, color = G, a = 0.65, lw = 1.6) {
  line(c, x1, y1, x2, y2, color, a, lw);
  const ang = Math.atan2(y2 - y1, x2 - x1);
  c.beginPath();
  c.moveTo(x2, y2);
  c.lineTo(x2 - 9 * Math.cos(ang - 0.4), y2 - 9 * Math.sin(ang - 0.4));
  c.lineTo(x2 - 9 * Math.cos(ang + 0.4), y2 - 9 * Math.sin(ang + 0.4));
  c.closePath();
  fill(c, color, a);
}
function circle(c: Ctx, x: number, y: number, r: number, color = G, a = 0.7, filled = false, lw = 1.6) {
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  if (filled) fill(c, color, a);
  else stroke(c, color, a, lw);
}
function glassBg(c: Ctx, w: number, h: number) {
  // frosted-glass sheets are drawn transparent; the material provides the body
  c.clearRect(0, 0, w, h);
  rr(c, 6, 6, w - 12, h - 12, 18);
  stroke(c, G, 0.5, 2);
}
function phoneOutline(c: Ctx, x: number, y: number, w: number, h: number, a = 0.7, lw = 1.8, dash: number[] = []) {
  rr(c, x, y, w, h, w * 0.14);
  stroke(c, G, a, lw, dash);
  rr(c, x + w * 0.1, y + h * 0.08, w * 0.8, h * 0.78, 4);
  stroke(c, G, a * 0.6, lw * 0.7, dash);
  circle(c, x + w / 2, y + h * 0.93, w * 0.05, G, a * 0.6);
}
function scribbleCircle(c: Ctx, x: number, y: number, rx: number, ry: number, r: () => number, color = B, a = 0.8) {
  c.beginPath();
  for (let t = 0; t <= Math.PI * 2.35; t += 0.12) {
    const k = 1 + (r() - 0.5) * 0.06 + t * 0.012;
    const px = x + Math.cos(t - 0.3) * rx * k;
    const py = y + Math.sin(t - 0.3) * ry * k;
    if (t === 0) c.moveTo(px, py);
    else c.lineTo(px, py);
  }
  stroke(c, color, a, 2);
}

/* ───────────────────────── paper documents ───────────────────────── */

function drawCover(c: Ctx, w: number, h: number) {
  c.fillStyle = G;
  c.fillRect(0, 0, w, h);
  const r = rng(11);
  for (let i = 0; i < (w * h) / 90; i++) {
    c.fillStyle = rgba(r() > 0.5 ? M : "#000000", r() * 0.045);
    c.fillRect(r() * w, r() * h, 1 + r() * 2, 1);
  }
  rr(c, w * 0.14, h * 0.12, w * 0.72, h * 0.16, 3);
  stroke(c, M, 0.55, 2);
  text(c, "KAINOVATE", w / 2, h * 0.215, w * 0.085, M, 0.85, SANS, "center", "500");
  line(c, w * 0.14, h * 0.86, w * 0.86, h * 0.86, M, 0.3, 1.5);
  text(c, "Notes — Ideas — Products", w / 2, h * 0.91, w * 0.04, M, 0.5, SANS, "center");
}

function drawNotesL(c: Ctx, w: number, h: number) {
  paper(c, w, h, 21);
  const r = rng(5);
  line(c, 60, 0, 60, h, B, 0.35, 1.4);
  for (let y = 88; y < h - 30; y += 34) line(c, 0, y, w, y, B, 0.14, 1);
  text(c, "the problem", 84, 66, 38, G, 0.82, SERIF);
  line(c, 84, 76, 300, 76, B, 0.6, 2);
  for (let i = 0; i < 9; i++) {
    const y = 122 + i * 34;
    if (i % 3 === 0) circle(c, 80, y - 5, 4, B, 0.8, true);
    hand(c, 94, y, w - 150 - r() * 70, r, 0.74);
  }
  scribbleCircle(c, 250, 292, 80, 22, r);
  arrow(c, 360, 330, 420, 400, B, 0.75);
  hand(c, 90, 520, 300, r, 0.8, B);
  hand(c, 90, 554, 240, r, 0.7, B);
  rr(c, 420, 450, 130, 90, 4);
  stroke(c, G, 0.5, 1.4, [5, 4]);
  text(c, "?", 485, 520, 56, B, 0.75, SERIF, "center");
  for (let i = 0; i < 5; i++) hand(c, 90, 620 + i * 34, w - 150 - r() * 120, r, 0.7);
}

function drawSketchR(c: Ctx, w: number, h: number) {
  paper(c, w, h, 33);
  const r = rng(8);
  for (let y = 88; y < h - 30; y += 34) line(c, 0, y, w, y, B, 0.1, 1);
  phoneOutline(c, 70, 60, 150, 290, 0.75, 2.2);
  rr(c, 90, 96, 110, 60, 4);
  stroke(c, B, 0.7, 1.6);
  bars(c, 94, 178, 100, 4, r, G, 0.4, 4, 15);
  rr(c, 96, 262, 98, 24, 12);
  fill(c, B, 0.7);
  phoneOutline(c, 270, 90, 150, 290, 0.5, 1.8, [7, 5]);
  cross(c, 290, 126, 110, 70, 0.28);
  arrow(c, 225, 210, 262, 210, B, 0.8, 2);
  text(c, "v1", 330, 70, 30, B, 0.8, SERIF);
  hand(c, 70, 440, 400, r, 0.8);
  hand(c, 70, 474, 330, r, 0.75);
  circle(c, 470, 640, 56, G, 0.55);
  circle(c, 470, 640, 28, B, 0.7);
  arrow(c, 410, 640, 330, 700, G, 0.5);
  hand(c, 70, 560, 280, r, 0.7, B);
  hand(c, 70, 594, 220, r, 0.7, B);
  rr(c, 70, 680, 240, 120, 8);
  stroke(c, G, 0.55, 1.6, [8, 6]);
  hand(c, 86, 730, 200, r, 0.65);
}

function drawSketchR2(c: Ctx, w: number, h: number) {
  paper(c, w, h, 45);
  const r = rng(2);
  for (let y = 88; y < h - 30; y += 34) line(c, 0, y, w, y, B, 0.1, 1);
  text(c, "concept", 70, 80, 40, G, 0.85);
  line(c, 70, 92, 250, 92, B, 0.65, 2);
  // converging arrows into a single target
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    arrow(c, 300 + Math.cos(a) * 190, 330 + Math.sin(a) * 150, 300 + Math.cos(a) * 62, 330 + Math.sin(a) * 50, G, 0.5, 1.6);
  }
  circle(c, 300, 330, 46, B, 0.8, true);
  circle(c, 300, 330, 46, G, 0.5);
  text(c, "★", 300, 346, 34, M, 0.9, SANS, "center");
  hand(c, 70, 590, 420, r, 0.8);
  hand(c, 70, 624, 360, r, 0.75);
  hand(c, 70, 658, 400, r, 0.75);
  scribbleCircle(c, 250, 586, 200, 30, r);
}

function drawResearch(seed: number) {
  return (c: Ctx, w: number, h: number) => {
    paper(c, w, h, seed);
    const r = rng(seed);
    rr(c, 54, 56, 220, 26, 3);
    fill(c, G, 0.75);
    bars(c, 54, 104, 300, 2, r, G, 0.45, 7, 18);
    line(c, 54, 150, w - 54, 150, G, 0.25, 1);
    bars(c, 54, 176, w - 108, 7, r, G, 0.26, 5, 14);
    // chart
    rr(c, 54, 300, 240, 150, 4);
    stroke(c, G, 0.4, 1.2);
    for (let i = 0; i < 6; i++) {
      const bh = 24 + r() * 100;
      rr(c, 70 + i * 36, 436 - bh, 22, bh, 2);
      fill(c, i % 2 ? B : G, i % 2 ? 0.7 : 0.45);
    }
    bars(c, 316, 308, w - 370, 8, r, G, 0.22, 5, 17);
    // highlighted passage + margin note
    rr(c, 50, 486, w - 140, 17, 3);
    fill(c, B, 0.22);
    bars(c, 54, 490, w - 130, 1, r, G, 0.4, 7, 0);
    bars(c, 54, 520, w - 108, 9, r, G, 0.26, 5, 14);
    hand(c, w - 170, 560, 120, r, 0.8, B, 0.9);
    arrow(c, w - 100, 570, w - 80, 612, B, 0.7);
    bars(c, 54, 700, w - 108, 5, r, G, 0.24, 5, 14);
    text(c, String(seed % 7 + 2), w / 2, h - 28, 16, G, 0.4, SANS, "center");
  };
}

function drawObservation(seed: number) {
  return (c: Ctx, w: number, h: number) => {
    paper(c, w, h, seed, M);
    const r = rng(seed);
    c.fillStyle = rgba(B, 0.1);
    c.fillRect(0, 0, w, 36);
    line(c, 0, 36, w, 36, B, 0.35, 1);
    text(c, "“", 22, 96, 70, B, 0.7, SERIF);
    hand(c, 70, 74, w - 110, r, 0.8);
    for (let i = 0; i < 4; i++) hand(c, 28, 130 + i * 32, w - 60 - r() * 90, r, 0.74);
    hand(c, 28, h - 34, 140, r, 0.8, B);
    circle(c, w - 40, h - 40, 14, B, 0.6);
  };
}

function drawSketchSheet(seed: number) {
  return (c: Ctx, w: number, h: number) => {
    paper(c, w, h, seed);
    const r = rng(seed);
    grid(c, w, h, 32, B, 0.07);
    phoneOutline(c, 50, 50, 120, 236, 0.7, 2);
    phoneOutline(c, 200, 70, 120, 236, 0.5, 1.6, [6, 5]);
    rr(c, 360, 56, 300, 190, 8);
    stroke(c, G, 0.65, 2);
    cross(c, 380, 80, 130, 90, 0.25);
    bars(c, 530, 84, 110, 4, r, G, 0.35, 5, 16);
    rr(c, 380, 190, 90, 28, 14);
    fill(c, B, 0.6);
    arrow(c, 330, 170, 354, 150, B, 0.8, 2);
    hand(c, 50, 350, 400, r, 0.78);
    hand(c, 50, 384, 340, r, 0.72);
    scribbleCircle(c, 560, 380, 70, 34, r);
    hand(c, 500, 440, 150, r, 0.7, B);
  };
}

function drawConcept(c: Ctx, w: number, h: number) {
  paper(c, w, h, 61);
  const r = rng(4);
  rr(c, 28, 28, w - 56, h - 56, 10);
  stroke(c, G, 0.45, 1.6);
  text(c, "Product concept", 52, 92, 44, G, 0.9);
  line(c, 52, 108, w - 52, 108, B, 0.6, 2);
  circle(c, w / 2, 250, 84, B, 0.8, true);
  circle(c, w / 2, 250, 84, G, 0.4);
  circle(c, w / 2, 250, 48, M, 0.9, false, 2);
  circle(c, w / 2, 250, 14, M, 0.95, true);
  bars(c, 52, 380, w - 104, 4, r, G, 0.4, 6, 20);
  rr(c, 52, 490, 150, 28, 14);
  fill(c, G, 0.78);
  rr(c, 214, 490, 110, 28, 14);
  stroke(c, G, 0.6, 1.6);
  bars(c, 52, 560, w - 104, 3, r, G, 0.25, 5, 15);
}

function drawPriority(c: Ctx, w: number, h: number) {
  paper(c, w, h, 71);
  const r = rng(6);
  text(c, "Feature priority", 52, 80, 40, G, 0.9);
  const x0 = 70, y0 = 130, s = w - 140;
  rr(c, x0, y0, s, s, 4);
  stroke(c, G, 0.5, 1.6);
  line(c, x0 + s / 2, y0, x0 + s / 2, y0 + s, G, 0.35, 1.2, [6, 5]);
  line(c, x0, y0 + s / 2, x0 + s, y0 + s / 2, G, 0.35, 1.2, [6, 5]);
  rr(c, x0 + s / 2 + 4, y0 + 4, s / 2 - 8, s / 2 - 8, 4);
  fill(c, B, 0.12);
  const pts = [[0.72, 0.2], [0.8, 0.34], [0.62, 0.3], [0.3, 0.2], [0.24, 0.68], [0.7, 0.7], [0.46, 0.5]];
  pts.forEach(([px, py], i) => {
    circle(c, x0 + px * s, y0 + py * s, 11, i < 3 ? B : G, i < 3 ? 0.9 : 0.5, true);
  });
  text(c, "impact", x0 + 4, y0 + s + 28, 20, G, 0.6, SANS);
  text(c, "effort", x0 + s - 52, y0 + s + 28, 20, G, 0.6, SANS);
  for (let i = 0; i < 6; i++) {
    const y = y0 + s + 66 + i * 34;
    rr(c, 70, y - 14, 18, 18, 4);
    stroke(c, G, 0.6, 1.4);
    if (i < 3) line(c, 74, y - 4, 79, y + 1, B, 0.95, 2.4), line(c, 79, y + 1, 87, y - 12, B, 0.95, 2.4);
    bars(c, 104, y - 8, w - 190, 1, r, G, 0.35, 6, 0);
  }
}

function drawTypo(c: Ctx, w: number, h: number) {
  paper(c, w, h, 81);
  text(c, "Aa", 60, 280, 260, G, 0.9, SERIF);
  line(c, 60, 312, w - 60, 312, G, 0.3, 1.2);
  text(c, "Instrument Serif", 60, 352, 26, G, 0.8, SERIF);
  text(c, "Inter — Interface text", 60, 384, 18, G, 0.65, SANS);
  text(c, "ABCDEFGHIJKLMNOPQRSTUVWXYZ", 60, 440, 20, G, 0.55, SANS, "left", "500");
  text(c, "abcdefghijklmnopqrstuvwxyz", 60, 472, 20, G, 0.55, SANS);
  text(c, "0123456789 &?!", 60, 504, 20, G, 0.55, SANS);
  [56, 40, 28, 20, 14].forEach((sz, i) => {
    const y = 580 + i * 48;
    text(c, "Design how people experience", 60, y, sz, G, 0.8, i < 3 ? SERIF : SANS);
    text(c, `${sz}`, w - 60, y, 14, B, 0.8, SANS, "right");
  });
}

function drawSwatch(c: Ctx, w: number, h: number) {
  paper(c, w, h, 91);
  text(c, "Design system", 40, 66, 38, G, 0.9);
  [[M, "Warm Mist"], [GR, "Muted Grey"], [G, "Graphite"], [B, "Dusty Blue"]].forEach(([col, name], i) => {
    const x = 40 + i * 162;
    rr(c, x, 100, 146, 150, 10);
    fill(c, col, 1);
    rr(c, x, 100, 146, 150, 10);
    stroke(c, G, 0.35, 1.4);
    text(c, name, x, 280, 17, G, 0.85, SANS, "left", "500");
    text(c, col.toUpperCase(), x, 303, 14, G, 0.55, SANS);
  });
  // components row
  rr(c, 40, 340, 150, 44, 22);
  fill(c, G, 0.9);
  rr(c, 206, 340, 150, 44, 22);
  stroke(c, G, 0.7, 1.8);
  rr(c, 372, 352, 72, 30, 15);
  fill(c, B, 0.9);
  circle(c, 428, 367, 11, M, 1, true);
  rr(c, 460, 340, 190, 44, 8);
  stroke(c, G, 0.5, 1.5);
  line(c, 40, 430, w - 40, 430, G, 0.2, 1);
  text(c, "Spacing  8 · 16 · 24 · 40 · 64", 40, 462, 18, G, 0.6, SANS);
}

function drawTestdoc(c: Ctx, w: number, h: number) {
  paper(c, w, h, 101);
  const r = rng(12);
  text(c, "Test plan", 54, 84, 46, G, 0.9);
  line(c, 54, 102, w - 54, 102, B, 0.6, 2);
  for (let i = 0; i < 11; i++) {
    const y = 156 + i * 58;
    rr(c, 54, y - 24, 30, 30, 6);
    stroke(c, G, 0.65, 1.8);
    bars(c, 108, y - 14, w - 190, 2, r, G, 0.34, 6, 15);
  }
}

function drawTicks(c: Ctx, w: number, h: number) {
  c.clearRect(0, 0, w, h);
  for (let i = 0; i < 11; i++) {
    const y = 156 + i * 58;
    if (i === 3 || i === 7) {
      line(c, 58, y - 20, 80, y + 2, G, 0.75, 3);
      line(c, 80, y - 20, 58, y + 2, G, 0.75, 3);
    } else {
      line(c, 58, y - 8, 66, y + 0, B, 0.95, 3.4);
      line(c, 66, y + 0, 84, y - 26, B, 0.95, 3.4);
    }
  }
  void w;
}

function drawDeploy(c: Ctx, w: number, h: number) {
  paper(c, w, h, 111);
  const r = rng(14);
  text(c, "Release checklist", 54, 84, 42, G, 0.9);
  line(c, 54, 102, w - 54, 102, B, 0.6, 2);
  ["Build verified", "Environment configured", "Database migrated", "Secrets secured", "HTTPS enabled", "Backups scheduled", "Monitoring ready", "Released"].forEach((s, i) => {
    const y = 160 + i * 62;
    rr(c, 54, y - 24, 30, 30, 6);
    fill(c, B, 0.15);
    rr(c, 54, y - 24, 30, 30, 6);
    stroke(c, B, 0.8, 1.8);
    line(c, 59, y - 8, 66, y, B, 1, 3.4);
    line(c, 66, y, 82, y - 24, B, 1, 3.4);
    text(c, s, 108, y, 22, G, 0.8, SANS);
    bars(c, 108, y + 14, 200 + r() * 120, 1, r, G, 0.16, 4, 0);
  });
  rr(c, 54, h - 120, 200, 44, 8);
  fill(c, G, 0.9);
  text(c, "v1.0 — ready", 154, h - 90, 18, M, 0.95, SANS, "center", "500");
}

/* ───────────────────────── blueprint & planning ───────────────────────── */

function drawBlueprint(c: Ctx, w: number, h: number) {
  c.fillStyle = B;
  c.fillRect(0, 0, w, h);
  const r = rng(3);
  for (let i = 0; i < (w * h) / 300; i++) {
    c.fillStyle = rgba(M, r() * 0.05);
    c.fillRect(r() * w, r() * h, 1.5, 1);
  }
  grid(c, w, h, 26, M, 0.1, 1);
  grid(c, w, h, 130, M, 0.2, 1.2);
  // panel folds
  [w / 3, (2 * w) / 3].forEach((x) => line(c, x, 0, x, h, M, 0.35, 1.5, [10, 8]));
  const m = M;
  // floor-plan / architecture
  rr(c, 60, 70, 400, 300, 2);
  stroke(c, m, 0.85, 2.4);
  line(c, 60, 200, 260, 200, m, 0.8, 2);
  line(c, 260, 70, 260, 260, m, 0.8, 2);
  line(c, 260, 260, 460, 260, m, 0.8, 2);
  c.beginPath();
  c.arc(260, 200, 40, 0, Math.PI / 2);
  stroke(c, m, 0.6, 1.4);
  text(c, "01 — SYSTEM PLAN", 60, 54, 18, m, 0.85, SANS, "left", "500");
  // dimension lines
  line(c, 60, 410, 460, 410, m, 0.7, 1.4);
  line(c, 60, 400, 60, 420, m, 0.7, 1.4);
  line(c, 460, 400, 460, 420, m, 0.7, 1.4);
  text(c, "client", 260, 438, 16, m, 0.7, SANS, "center");
  // architecture blocks (panel 2)
  node(c, 590, 80, 170, 54, "Interface", false, 17);
  node(c, 590, 190, 170, 54, "Application", false, 17);
  node(c, 590, 300, 170, 54, "Services", false, 17);
  node(c, 590, 410, 170, 54, "Data", false, 17);
  [134, 244, 354].forEach((y) => arrow(c, 675, y, 675, y + 56, m, 0.8, 1.8));
  node(c, 830, 190, 170, 54, "Auth", false, 17);
  arrow(c, 760, 217, 830, 217, m, 0.8, 1.8);
  node(c, 830, 300, 170, 54, "API", false, 17);
  arrow(c, 760, 327, 830, 327, m, 0.8, 1.8);
  // roadmap / schedule (panel 3)
  text(c, "02 — ROADMAP", 1070, 54, 18, m, 0.85, SANS, "left", "500");
  ["Discover", "Design", "Build", "Connect", "Refine", "Launch"].forEach((s, i) => {
    const y = 100 + i * 70;
    text(c, s, 1070, y + 16, 17, m, 0.85, SANS);
    rr(c, 1170 + i * 40, y, 90 + (i % 3) * 30, 22, 11);
    fill(c, m, 0.28 + i * 0.1);
  });
  circle(c, 1200, 600, 70, m, 0.7);
  circle(c, 1200, 600, 40, m, 0.5);
  line(c, 1110, 600, 1290, 600, m, 0.5, 1.2);
  line(c, 1200, 510, 1200, 690, m, 0.5, 1.2);
  text(c, "NOT TO SCALE", w - 60, h - 30, 14, m, 0.6, SANS, "right");
}

function drawJourney(c: Ctx, w: number, h: number) {
  paper(c, w, h, 121);
  text(c, "User journey", 50, 70, 40, G, 0.9);
  const steps = ["Discover", "Compare", "Decide", "Use", "Return"];
  const ys = [0.62, 0.45, 0.72, 0.4, 0.3];
  c.beginPath();
  steps.forEach((_, i) => {
    const x = 120 + i * ((w - 240) / (steps.length - 1));
    const y = h * ys[i] + 40;
    if (i === 0) c.moveTo(x, y);
    else c.bezierCurveTo(x - 90, h * ys[i - 1] + 40, x - 90, y, x, y);
  });
  stroke(c, B, 0.85, 3.2);
  steps.forEach((s, i) => {
    const x = 120 + i * ((w - 240) / (steps.length - 1));
    const y = h * ys[i] + 40;
    circle(c, x, y, 16, M, 1, true);
    circle(c, x, y, 16, B, 0.9, false, 3);
    text(c, s, x, h - 36, 22, G, 0.8, SANS, "center", "500");
    line(c, x, y + 18, x, h - 62, G, 0.2, 1.2, [4, 5]);
  });
  line(c, 50, h - 62, w - 50, h - 62, G, 0.3, 1.2);
}

function drawRoadmap(c: Ctx, w: number, h: number) {
  glassBg(c, w, h);
  text(c, "Roadmap", 50, 76, 44, G, 0.92);
  line(c, 50, 96, w - 50, 96, B, 0.7, 2);
  const rows = ["Discover", "Design", "Build", "Connect", "Refine", "Launch"];
  rows.forEach((s, i) => {
    const y = 150 + i * 62;
    text(c, s, 50, y + 8, 20, G, 0.85, SANS);
    rr(c, 220 + i * 78, y - 12, 160 + (i % 2) * 70, 24, 12);
    fill(c, i < 3 ? B : G, i < 3 ? 0.78 : 0.45);
    circle(c, 220 + i * 78, y, 7, M, 1, true);
  });
  for (let i = 0; i < 8; i++) line(c, 220 + i * 90, 120, 220 + i * 90, h - 50, G, 0.16, 1, [3, 5]);
}

function drawArch(c: Ctx, w: number, h: number) {
  glassBg(c, w, h);
  text(c, "Architecture", 46, 70, 38, G, 0.92);
  node(c, 60, 130, 170, 56, "Client", true);
  node(c, 330, 130, 170, 56, "API gateway");
  node(c, 600, 130, 170, 56, "Services");
  node(c, 330, 280, 170, 56, "Auth");
  node(c, 600, 280, 170, 56, "Database", true);
  node(c, 60, 420, 170, 56, "Integrations");
  node(c, 330, 420, 170, 56, "Storage");
  arrow(c, 230, 158, 330, 158);
  arrow(c, 500, 158, 600, 158);
  arrow(c, 415, 186, 415, 280);
  arrow(c, 685, 186, 685, 280);
  arrow(c, 500, 308, 600, 308);
  arrow(c, 145, 420, 145, 186, B, 0.55, 1.4);
  arrow(c, 415, 420, 415, 336, B, 0.55, 1.4);
}

function drawWireGlass(c: Ctx, w: number, h: number) {
  glassBg(c, w, h);
  rr(c, 36, 36, w - 72, 56, 6);
  stroke(c, G, 0.6, 1.6, [8, 6]);
  cross(c, 36, 120, w - 72, 240, 0.3);
  bars(c, 36, 392, w * 0.62, 4, rng(3), G, 0.4, 7, 22);
  [0, 1, 2].forEach((i) => cross(c, 36 + i * ((w - 72 - 40) / 3 + 20), 520, (w - 72 - 40) / 3, 150, 0.25));
  rr(c, 36, h - 120, 170, 46, 23);
  stroke(c, B, 0.9, 2.2);
}

function drawLogic(c: Ctx, w: number, h: number) {
  glassBg(c, w, h);
  text(c, "Application logic", 46, 68, 36, G, 0.92);
  node(c, 60, 250, 140, 54, "Request", true);
  node(c, 280, 150, 150, 54, "Validate");
  node(c, 280, 350, 150, 54, "Authorise");
  node(c, 520, 250, 150, 54, "Process");
  node(c, 730, 150, 120, 54, "Store");
  node(c, 730, 350, 120, 54, "Respond", true);
  arrow(c, 200, 277, 280, 177);
  arrow(c, 200, 277, 280, 377);
  arrow(c, 430, 177, 520, 267);
  arrow(c, 430, 377, 520, 287);
  arrow(c, 670, 267, 730, 177);
  arrow(c, 670, 287, 730, 377);
  arrow(c, 790, 204, 790, 350, B, 0.5, 1.4);
}

function drawComponents(c: Ctx, w: number, h: number) {
  glassBg(c, w, h);
  text(c, "Components", 46, 68, 36, G, 0.92);
  const levels: [string, number][] = [["App", 1], ["Layout", 2], ["Header", 1], ["Hero", 1], ["Card", 3], ["Button", 2]];
  let y = 120;
  levels.forEach(([label, n], li) => {
    const bw = 130;
    const total = n * bw + (n - 1) * 24;
    for (let i = 0; i < n; i++) {
      node(c, w / 2 - total / 2 + i * (bw + 24), y, bw, 48, label, li === 0 || (li === 4 && i === 1));
      if (li > 0) arrow(c, w / 2, y - 22, w / 2 - total / 2 + i * (bw + 24) + bw / 2, y, G, 0.35, 1.2);
    }
    y += 90;
  });
}

function drawAuth(c: Ctx, w: number, h: number) {
  glassBg(c, w, h);
  text(c, "Authentication flow", 46, 68, 36, G, 0.92);
  node(c, 50, 160, 140, 56, "Sign in", true);
  node(c, 290, 160, 140, 56, "Verify");
  node(c, 530, 160, 140, 56, "Token");
  node(c, 290, 320, 140, 56, "Session");
  node(c, 530, 320, 140, 56, "Access", true);
  arrow(c, 190, 188, 290, 188);
  arrow(c, 430, 188, 530, 188);
  arrow(c, 600, 216, 600, 320);
  arrow(c, 530, 348, 430, 348);
  rr(c, 700, 150, 70, 80, 10);
  stroke(c, G, 0.7, 2);
  c.beginPath();
  c.arc(735, 150, 22, Math.PI, 0);
  stroke(c, G, 0.7, 2);
  circle(c, 735, 190, 8, B, 0.9, true);
}

function drawApi(c: Ctx, w: number, h: number) {
  glassBg(c, w, h);
  text(c, "API", 46, 68, 40, G, 0.92);
  ["GET /products", "POST /orders", "PUT /profile", "GET /status", "DELETE /session"].forEach((s, i) => {
    const y = 120 + i * 78;
    const [method, path] = s.split(" ");
    rr(c, 46, y, 110, 40, 8);
    fill(c, method === "GET" ? B : G, method === "GET" ? 0.85 : 0.7);
    text(c, method, 101, y + 27, 16, M, 1, SANS, "center", "600");
    text(c, path, 176, y + 27, 22, G, 0.85, SANS);
    arrow(c, 440, y + 20, 560, y + 20, G, 0.5, 1.4);
    rr(c, 570, y + 2, 150, 36, 8);
    stroke(c, G, 0.6, 1.5);
    bars(c, 586, y + 14, 110, 1, rng(i + 3), G, 0.3, 6, 0);
  });
}

function drawBarsBase(c: Ctx, w: number, h: number) {
  glassBg(c, w, h);
  line(c, 60, h - 70, w - 50, h - 70, G, 0.6, 2);
  line(c, 60, 50, 60, h - 70, G, 0.6, 2);
  for (let i = 1; i < 5; i++) line(c, 60, h - 70 - i * 70, w - 50, h - 70 - i * 70, G, 0.18, 1, [4, 6]);
}

function drawGuides(c: Ctx, w: number, h: number) {
  c.clearRect(0, 0, w, h);
  [120, 512, 904].forEach((x) => line(c, x, 0, x, h, B, 0.7, 1.4, [10, 7]));
  [60, 200, 330, 560].forEach((y) => line(c, 0, y, w, y, B, 0.55, 1.2, [10, 7]));
  // measure callouts
  line(c, 60, 560, 60, 420, B, 0.9, 1.6);
  line(c, 52, 560, 68, 560, B, 0.9, 1.6);
  line(c, 52, 420, 68, 420, B, 0.9, 1.6);
  rr(c, 70, 478, 60, 26, 5);
  fill(c, B, 0.92);
  text(c, "24", 100, 497, 16, M, 1, SANS, "center", "600");
  line(c, 640, 90, 940, 90, B, 0.9, 1.6);
  line(c, 640, 82, 640, 98, B, 0.9, 1.6);
  line(c, 940, 82, 940, 98, B, 0.9, 1.6);
  rr(c, 760, 68, 60, 26, 5);
  fill(c, B, 0.92);
  text(c, "300", 790, 87, 16, M, 1, SANS, "center", "600");
}

function drawMarker(kind: "bug" | "ok") {
  return (c: Ctx, w: number) => {
    c.clearRect(0, 0, w, w);
    const m = w / 2;
    circle(c, m, m, w * 0.4, kind === "bug" ? G : B, 0.95, false, 8);
    circle(c, m, m, w * 0.46, kind === "bug" ? G : B, 0.3, false, 3);
    if (kind === "bug") {
      line(c, m - w * 0.15, m - w * 0.15, m + w * 0.15, m + w * 0.15, G, 1, 12);
      line(c, m + w * 0.15, m - w * 0.15, m - w * 0.15, m + w * 0.15, G, 1, 12);
    } else {
      line(c, m - w * 0.17, m + w * 0.01, m - w * 0.04, m + w * 0.14, B, 1, 12);
      line(c, m - w * 0.04, m + w * 0.14, m + w * 0.19, m - w * 0.15, B, 1, 12);
    }
  };
}

/* ───────────────────────── screens ───────────────────────── */

function drawWireL(c: Ctx, w: number, h: number) {
  c.fillStyle = M;
  c.fillRect(0, 0, w, h);
  grid(c, w, h, 32, B, 0.07);
  const r = rng(2);
  rr(c, 24, 20, w - 48, 48, 4);
  stroke(c, G, 0.5, 1.5, [7, 5]);
  rr(c, 36, 30, 90, 28, 3);
  stroke(c, G, 0.5, 1.4);
  bars(c, 560, 41, 380, 1, r, G, 0.35, 6, 0);
  rr(c, 48, 110, 540, 260, 4);
  stroke(c, G, 0.45, 1.5, [7, 5]);
  bars(c, 70, 140, 480, 3, r, G, 0.4, 14, 34);
  rr(c, 70, 270, 190, 44, 22);
  stroke(c, G, 0.55, 1.6);
  cross(c, 620, 110, 340, 280, 0.3);
  [48, 372, 696].forEach((x) => {
    cross(c, x, 430, 280, 80, 0.25);
    bars(c, x, 530, 250, 3, r, G, 0.3, 5, 15);
  });
}
function drawUiL(c: Ctx, w: number, h: number) {
  c.fillStyle = M;
  c.fillRect(0, 0, w, h);
  const r = rng(9);
  rr(c, 24, 20, w - 48, 48, 24);
  fill(c, GR, 0.35);
  rr(c, 36, 28, 110, 32, 16);
  fill(c, G, 0.9);
  [200, 290, 380].forEach((x) => {
    rr(c, x, 41, 60, 7, 3);
    fill(c, G, 0.4);
  });
  rr(c, 700, 28, 270, 32, 16);
  fill(c, M, 0.9);
  rr(c, 700, 28, 270, 32, 16);
  stroke(c, G, 0.35, 1.4);
  rr(c, 62, 130, 420, 26, 4);
  fill(c, G, 0.82);
  rr(c, 62, 172, 330, 26, 4);
  fill(c, G, 0.82);
  bars(c, 62, 238, 400, 3, r, G, 0.34, 6, 20);
  rr(c, 65, 360, 190, 50, 25);
  fill(c, G, 0.95);
  rr(c, 100, 381, 120, 8, 4);
  fill(c, M, 0.85);
  rr(c, 620, 120, 340, 300, 22);
  fill(c, B, 0.9);
  rr(c, 650, 150, 140, 18, 9);
  fill(c, M, 0.8);
  circle(c, 880, 330, 54, M, 0.5, true);
  circle(c, 880, 330, 30, M, 0.7, true);
  [60, 370].forEach((x) => {
    rr(c, x, 470, 270, 130, 16);
    fill(c, GR, 0.28);
    rr(c, x + 18, 488, 70, 70, 10);
    fill(c, G, 0.3);
    bars(c, x + 104, 496, 140, 3, r, G, 0.4, 6, 20);
  });
  rr(c, 680, 470, 280, 130, 16);
  fill(c, GR, 0.28);
  rr(c, 724, 500, 72, 36, 18);
  fill(c, B, 0.95);
  circle(c, 778, 518, 13, M, 1, true);
  rr(c, 704, 570, 230, 6, 3);
  fill(c, G, 0.3);
  rr(c, 704, 570, 140, 6, 3);
  fill(c, B, 0.9);
  circle(c, 844, 573, 9, G, 0.95, true);
}
function drawAppL(c: Ctx, w: number, h: number) {
  c.fillStyle = M;
  c.fillRect(0, 0, w, h);
  const r = rng(15);
  c.fillStyle = G;
  c.fillRect(0, 0, 190, h);
  rr(c, 28, 30, 100, 26, 6);
  fill(c, M, 0.9);
  for (let i = 0; i < 6; i++) {
    rr(c, 28, 100 + i * 52, 130, 30, 8);
    fill(c, M, i === 1 ? 0.28 : 0.08);
    rr(c, 40, 111 + i * 52, 72 + (i % 3) * 14, 7, 3);
    fill(c, M, 0.6);
  }
  rr(c, 220, 26, 560, 38, 19);
  fill(c, GR, 0.3);
  circle(c, 960, 45, 19, B, 0.9, true);
  [0, 1, 2].forEach((i) => {
    const x = 220 + i * 266;
    rr(c, x, 94, 248, 120, 14);
    fill(c, GR, 0.28);
    rr(c, x + 18, 112, 90, 8, 4);
    fill(c, G, 0.45);
    rr(c, x + 18, 136, 120, 30, 6);
    fill(c, G, 0.85);
    c.beginPath();
    for (let k = 0; k <= 8; k++) {
      const px = x + 140 + k * 12;
      const py = 190 - r() * 40;
      if (k === 0) c.moveTo(px, py);
      else c.lineTo(px, py);
    }
    stroke(c, B, 0.95, 2.6);
  });
  rr(c, 220, 240, 520, 200, 14);
  fill(c, GR, 0.22);
  c.beginPath();
  for (let k = 0; k <= 20; k++) {
    const px = 244 + k * 24;
    const py = 400 - Math.sin(k * 0.45) * 40 - k * 5 - r() * 20;
    if (k === 0) c.moveTo(px, py);
    else c.lineTo(px, py);
  }
  stroke(c, B, 0.95, 3.2);
  rr(c, 760, 240, 214, 200, 14);
  fill(c, B, 0.88);
  circle(c, 867, 340, 54, M, 0.7, false, 14);
  for (let i = 0; i < 4; i++) {
    const y = 470 + i * 38;
    rr(c, 220, y, 754, 30, 6);
    fill(c, GR, i % 2 ? 0.14 : 0.24);
    bars(c, 236, y + 12, 400, 1, r, G, 0.4, 6, 0);
    rr(c, 860, y + 8, 90, 14, 7);
    fill(c, i === 0 ? B : G, 0.6);
  }
}
function drawFinalL(c: Ctx, w: number, h: number) {
  c.fillStyle = M;
  c.fillRect(0, 0, w, h);
  const r = rng(19);
  const g = c.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, rgba(GR, 0.1));
  g.addColorStop(1, rgba(B, 0.18));
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
  text(c, "Overview", 56, 92, 58, G, 0.95, SERIF);
  rr(c, 56, 114, 82, 26, 13);
  fill(c, B, 0.9);
  text(c, "Live", 97, 132, 15, M, 1, SANS, "center", "600");
  [0, 1, 2, 3].forEach((i) => {
    const x = 56 + i * 232;
    rr(c, x + 3, 183, 216, 112, 16);
    fill(c, G, 0.07);
    rr(c, x, 180, 216, 112, 16);
    fill(c, M, 0.97);
    rr(c, x, 180, 216, 112, 16);
    stroke(c, G, 0.12, 1.2);
    rr(c, x + 20, 200, 70, 8, 4);
    fill(c, G, 0.4);
    rr(c, x + 20, 224, 96, 34, 8);
    fill(c, G, 0.88);
    circle(c, x + 180, 232, 16, i === 1 ? B : GR, i === 1 ? 0.9 : 0.6, true);
  });
  rr(c, 56, 330, 600, 240, 18);
  fill(c, M, 0.97);
  rr(c, 56, 330, 600, 240, 18);
  stroke(c, G, 0.12, 1.2);
  c.beginPath();
  c.moveTo(80, 540);
  for (let k = 0; k <= 22; k++) c.lineTo(80 + k * 25, 520 - Math.sin(k * 0.4) * 36 - k * 6 - r() * 10);
  c.lineTo(80 + 22 * 25, 548);
  c.lineTo(80, 548);
  c.closePath();
  fill(c, B, 0.16);
  c.beginPath();
  for (let k = 0; k <= 22; k++) {
    const px = 80 + k * 25;
    const py = 520 - Math.sin(k * 0.4) * 36 - k * 6 - r() * 10;
    if (k === 0) c.moveTo(px, py);
    else c.lineTo(px, py);
  }
  stroke(c, B, 1, 3.4);
  rr(c, 686, 330, 282, 240, 18);
  fill(c, G, 0.92);
  [0, 1, 2, 3].forEach((i) => {
    circle(c, 726, 380 + i * 48, 14, i === 0 ? B : M, i === 0 ? 1 : 0.35, true);
    rr(c, 756, 372 + i * 48, 150 - i * 14, 8, 4);
    fill(c, M, 0.55);
  });
  rr(c, 56, 596, 912, 8, 4);
  fill(c, G, 0.08);
}

function drawPortrait(stage: "wire" | "ui" | "app" | "final") {
  return (c: Ctx, w: number, h: number) => {
    c.fillStyle = M;
    c.fillRect(0, 0, w, h);
    const r = rng(stage.length * 7);
    if (stage === "wire") {
      grid(c, w, h, 28, B, 0.07);
      rr(c, 20, 30, w - 40, 40, 4);
      stroke(c, G, 0.5, 1.5, [7, 5]);
      cross(c, 20, 100, w - 40, 220, 0.3);
      bars(c, 20, 352, w - 60, 3, r, G, 0.38, 6, 22);
      [0, 1, 2].forEach((i) => cross(c, 20, 440 + i * 110, w - 40, 90, 0.22));
      rr(c, 20, h - 90, w - 40, 46, 23);
      stroke(c, G, 0.55, 1.6);
      return;
    }
    if (stage === "ui" || stage === "final") {
      if (stage === "final") {
        const g = c.createLinearGradient(0, 0, w, h);
        g.addColorStop(0, rgba(GR, 0.12));
        g.addColorStop(1, rgba(B, 0.2));
        c.fillStyle = g;
        c.fillRect(0, 0, w, h);
      }
      text(c, stage === "final" ? "Overview" : "Welcome", 28, 100, 52, G, 0.95, SERIF);
      rr(c, 22, 124, w - 44, 200, 24);
      fill(c, B, stage === "final" ? 0.92 : 0.88);
      circle(c, w - 96, 224, 46, M, 0.5, true);
      rr(c, 44, 146, 100, 16, 8);
      fill(c, M, 0.75);
      bars(c, 22, 360, w - 100, 3, r, G, 0.34, 6, 20);
      rr(c, 22, 440, w - 44, 54, 27);
      fill(c, G, 0.95);
      [0, 1, 2].forEach((i) => {
        rr(c, 22, 526 + i * 86, w - 44, 70, 16);
        fill(c, stage === "final" ? M : GR, stage === "final" ? 0.98 : 0.28);
        if (stage === "final") {
          rr(c, 22, 526 + i * 86, w - 44, 70, 16);
          stroke(c, G, 0.12, 1.2);
        }
        circle(c, 60, 561 + i * 86, 18, i === 0 ? B : G, i === 0 ? 0.9 : 0.35, true);
        bars(c, 96, 548 + i * 86, w - 170, 2, r, G, 0.4, 6, 18);
      });
    } else {
      rr(c, 0, 0, w, 120, 0);
      fill(c, G, 1);
      rr(c, 22, 50, 96, 22, 6);
      fill(c, M, 0.9);
      circle(c, w - 40, 62, 18, B, 0.95, true);
      [0, 1].forEach((i) => {
        rr(c, 20 + i * ((w - 50) / 2 + 10), 144, (w - 50) / 2, 100, 14);
        fill(c, GR, 0.28);
        rr(c, 34 + i * ((w - 50) / 2 + 10), 196, 70, 24, 6);
        fill(c, G, 0.85);
      });
      rr(c, 20, 270, w - 40, 170, 14);
      fill(c, GR, 0.22);
      c.beginPath();
      for (let k = 0; k <= 12; k++) {
        const px = 38 + k * ((w - 76) / 12);
        const py = 410 - Math.sin(k * 0.6) * 30 - k * 5 - r() * 20;
        if (k === 0) c.moveTo(px, py);
        else c.lineTo(px, py);
      }
      stroke(c, B, 0.95, 3);
      for (let i = 0; i < 5; i++) {
        rr(c, 20, 466 + i * 52, w - 40, 40, 8);
        fill(c, GR, i % 2 ? 0.14 : 0.24);
        bars(c, 34, 482 + i * 52, w - 150, 1, r, G, 0.4, 6, 0);
      }
    }
    rr(c, w / 2 - 50, h - 24, 100, 5, 3);
    fill(c, G, 0.4);
  };
}

function drawAnbizo(c: Ctx, w: number, h: number) {
  paper(c, w, h, 131, M);
  grid(c, w, h, 40, B, 0.06);
  rr(c, 36, 36, w - 72, h - 72, 8);
  stroke(c, G, 0.4, 1.6);
  [[36, 36], [w - 36, 36], [36, h - 36], [w - 36, h - 36]].forEach(([x, y]) => circle(c, x, y, 7, B, 0.7, true));
  text(c, "ANBIZO", w / 2, h / 2 + 24, 150, G, 0.95, SERIF, "center");
  line(c, w / 2 - 170, h / 2 + 62, w / 2 + 170, h / 2 + 62, B, 0.7, 2);
  text(c, "UNDER DEVELOPMENT", w / 2, h / 2 + 104, 24, B, 0.95, SANS, "center", "500");
  text(c, "A KAINOVATE VENTURE", w / 2, 96, 20, G, 0.55, SANS, "center", "500");
  rr(c, w / 2 - 230, h - 120, 460, 10, 5);
  fill(c, G, 0.12);
  rr(c, w / 2 - 230, h - 120, 210, 10, 5);
  fill(c, B, 0.9);
}

/* ───────────────────────── environment ───────────────────────── */

function drawMat(c: Ctx, w: number, h: number) {
  c.fillStyle = M;
  c.fillRect(0, 0, w, h);
  const r = rng(77);
  for (let i = 0; i < (w * h) / 60; i++) {
    c.fillStyle = rgba(G, r() * 0.04);
    c.fillRect(r() * w, r() * h, 1 + r() * 2, 1);
  }
  const u = w / 20;
  grid(c, w, h, u / 4, G, 0.045, 1);
  grid(c, w, h, u, G, 0.11, 1.4);
  for (let x = 0; x <= w; x += u * 5) line(c, x, 0, x, h, G, 0.2, 2);
  for (let y = 0; y <= h; y += u * 5) line(c, 0, y, w, y, G, 0.2, 2);
  rr(c, 10, 10, w - 20, h - 20, 18);
  stroke(c, G, 0.35, 3);
  [[40, 40], [w - 40, 40], [40, h - 40], [w - 40, h - 40]].forEach(([x, y]) => {
    circle(c, x, y, 16, G, 0.35, false, 2.5);
    line(c, x - 26, y, x + 26, y, G, 0.35, 2);
    line(c, x, y - 26, x, y + 26, G, 0.35, 2);
  });
  text(c, "KAINOVATE — WORKSPACE 01", w / 2, h - 30, 20, G, 0.35, SANS, "center", "500");
}

function drawBrushed(c: Ctx, w: number, h: number) {
  c.fillStyle = "#808080";
  c.fillRect(0, 0, w, h);
  const r = rng(5);
  for (let i = 0; i < 2600; i++) {
    const y = r() * h;
    const v = 100 + r() * 90;
    c.strokeStyle = `rgba(${v},${v},${v},${0.1 + r() * 0.22})`;
    c.lineWidth = 0.5 + r();
    c.beginPath();
    c.moveTo(r() * w * 0.3, y);
    c.lineTo(w * (0.5 + r() * 0.5), y + (r() - 0.5) * 1.5);
    c.stroke();
  }
}

function drawKeys(c: Ctx, w: number, h: number) {
  c.fillStyle = rgba(G, 1);
  c.fillRect(0, 0, w, h);
  const rows = 5;
  const cols = 14;
  const kw = (w - 30) / cols;
  const kh = (h - 70) / rows;
  for (let y = 0; y < rows; y++)
    for (let x = 0; x < cols; x++) {
      rr(c, 15 + x * kw + 2, 12 + y * kh + 2, kw - 4, kh - 4, 4);
      fill(c, M, 0.12);
    }
  rr(c, w / 2 - 70, h - 50, 140, 36, 6);
  stroke(c, M, 0.4, 1.5);
}

function drawRuler(c: Ctx, w: number, h: number) {
  c.fillStyle = "#9a9a9a";
  c.fillRect(0, 0, w, h);
  c.fillStyle = rgba(M, 0.9);
  c.fillRect(0, 0, w, h);
  for (let x = 0; x < w; x += 8) {
    const long = x % 64 === 0;
    line(c, x, 0, x, long ? h * 0.62 : x % 32 === 0 ? h * 0.45 : h * 0.28, G, 0.8, 1.4);
    if (long && x > 0) text(c, String(x / 64), x + 4, h * 0.9, 16, G, 0.7, SANS);
  }
}

/* ───────────────────────── registry ───────────────────────── */

const SPECS = {
  cover: { w: 500, h: 660, draw: drawCover },
  notesL: { w: 620, h: 860, draw: drawNotesL },
  sketchR: { w: 620, h: 860, draw: drawSketchR },
  sketchR2: { w: 620, h: 860, draw: drawSketchR2 },
  researchA: { w: 620, h: 860, draw: drawResearch(31) },
  researchB: { w: 620, h: 860, draw: drawResearch(47) },
  researchC: { w: 620, h: 860, draw: drawResearch(59) },
  obsA: { w: 480, h: 360, draw: drawObservation(201) },
  obsB: { w: 480, h: 360, draw: drawObservation(202) },
  obsC: { w: 480, h: 360, draw: drawObservation(203) },
  obsD: { w: 480, h: 360, draw: drawObservation(204) },
  sketchSheetA: { w: 760, h: 520, draw: drawSketchSheet(301) },
  sketchSheetB: { w: 760, h: 520, draw: drawSketchSheet(302) },
  concept: { w: 480, h: 640, draw: drawConcept },
  priority: { w: 620, h: 860, draw: drawPriority },
  typo: { w: 620, h: 860, draw: drawTypo },
  swatch: { w: 700, h: 500, draw: drawSwatch },
  testdoc: { w: 620, h: 860, draw: drawTestdoc },
  ticks: { w: 620, h: 860, draw: drawTicks },
  deploy: { w: 620, h: 860, draw: drawDeploy },
  blueprint: { w: 1580, h: 800, draw: drawBlueprint },
  journey: { w: 1600, h: 440, draw: drawJourney },
  roadmap: { w: 960, h: 560, draw: drawRoadmap },
  arch: { w: 820, h: 560, draw: drawArch },
  wireGlass: { w: 560, h: 800, draw: drawWireGlass },
  logic: { w: 900, h: 560, draw: drawLogic },
  components: { w: 700, h: 700, draw: drawComponents },
  auth: { w: 800, h: 480, draw: drawAuth },
  api: { w: 800, h: 560, draw: drawApi },
  barsBase: { w: 700, h: 420, draw: drawBarsBase },
  guides: { w: 1024, h: 640, draw: drawGuides },
  bug: { w: 256, h: 256, draw: drawMarker("bug") },
  ok: { w: 256, h: 256, draw: drawMarker("ok") },
  wire_l: { w: 1024, h: 640, draw: drawWireL },
  ui_l: { w: 1024, h: 640, draw: drawUiL },
  app_l: { w: 1024, h: 640, draw: drawAppL },
  final_l: { w: 1024, h: 640, draw: drawFinalL },
  wire_p: { w: 400, h: 860, draw: drawPortrait("wire") },
  ui_p: { w: 400, h: 860, draw: drawPortrait("ui") },
  app_p: { w: 400, h: 860, draw: drawPortrait("app") },
  final_p: { w: 400, h: 860, draw: drawPortrait("final") },
  anbizo: { w: 1024, h: 640, draw: drawAnbizo },
  mat: { w: 2000, h: 1250, draw: drawMat },
  brushed: { w: 512, h: 512, draw: drawBrushed },
  keys: { w: 560, h: 340, draw: drawKeys },
  ruler: { w: 1024, h: 80, draw: drawRuler },
} satisfies Record<string, Spec>;

export type TexKey = keyof typeof SPECS;
export const TEXTURE_KEYS = Object.keys(SPECS) as TexKey[];

const cache = new Map<string, Texture>();
let scale = 1;

/** Lower on mobile to cut memory + upload cost. Must be called before textures are requested. */
export function setTextureScale(s: number) {
  if (s !== scale) {
    disposeTextures();
    scale = s;
  }
}

export function texAspect(key: TexKey): number {
  return SPECS[key].w / SPECS[key].h;
}

export function getTexture(key: TexKey): Texture {
  const hit = cache.get(key);
  if (hit) return hit;
  const spec: Spec = SPECS[key];
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(spec.w * scale);
  canvas.height = Math.round(spec.h * scale);
  const ctx = canvas.getContext("2d")!;
  ctx.scale(scale, scale);
  spec.draw(ctx, spec.w, spec.h);
  const tex = new CanvasTexture(canvas);
  tex.colorSpace = key === "brushed" ? NoColorSpace : SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  cache.set(key, tex);
  return tex;
}

export function disposeTextures() {
  cache.forEach((t) => t.dispose());
  cache.clear();
}
