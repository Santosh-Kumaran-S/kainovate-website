import type { Key, Track } from "./engine";
import { scr } from "./layout";

/**
 * ╔══════════════════════════════════════════════════════════════════════╗
 * ║  INDEPENDENT ANIMATION TRACKS                                          ║
 * ║  One entry per object. Each channel (x y z rx ry rz s o p q) owns its  ║
 * ║  own keyframes: [scrollProgress, value, easing]. Nothing is shared.    ║
 * ║                                                                        ║
 * ║  Stages (scroll progress):                                             ║
 * ║  IDEA 0–.12 · PLAN .12–.25 · DESIGN .25–.38 · DEVELOP .38–.52          ║
 * ║  INTEGRATE .52–.66 · TEST .66–.79 · LAUNCH .79–.90 · VENTURES .90–1    ║
 * ║                                                                        ║
 * ║  Rotation in degrees. Lying sheets use rx = -90 (face up), ry = yaw.   ║
 * ╚══════════════════════════════════════════════════════════════════════╝
 */

const FLAT: readonly Key[] = [[0, -90]];

/** Ecosystem recedes (all by the same distance, on slightly different schedules) as VENTURES arrives. */
const recede = (a: number, b: number, z0: number): Key[] => [
  [a, z0],
  [b, z0 - 3.8, "inOut"],
];
const dim = (a: number, b: number, to = 0.55): Key[] => [
  [a, 1],
  [b, to, "inOut"],
];

export const TRACKS: Record<string, Track> = {
  /* ───────────────────────── 01 IDEA ───────────────────────── */

  // A closed notebook that opens, turns a page, then lifts away.
  notebook: {
    enter: 0, exit: 0.2, fadeIn: 0, fadeOut: 0.03,
    ch: {
      x: [[0, -1.25], [0.08, 0, "inOut"], [0.135, 0], [0.19, -6.5, "inOut"]],
      y: [[0, 0], [0.14, 0], [0.2, 1.6, "in"]],
      z: [[0, 0.3], [0.135, 0.3], [0.2, -2.4, "inOut"]],
      ry: [[0, -16], [0.07, 3, "out"], [0.135, 3], [0.2, 38, "in"]],
      s: [[0, 0.9], [0.08, 0.94, "out"], [0.2, 0.7, "in"]],
      p: [[0.012, 0], [0.075, 1, "inOutCubic"]], // cover opens
      q: [[0.085, 0], [0.128, 1, "inOutCubic"]], // page turns
    },
  },

  // The pencil follows its own spline path, writing the trail as it goes.
  pencil: {
    enter: 0.02, exit: 0.152, fadeIn: 0.015, fadeOut: 0.02,
    ch: { p: [[0.03, 0], [0.078, 0.2, "inOut"], [0.126, 0.8, "inOut"], [0.148, 1, "in"]] },
  },

  // Research documents slide in laterally from different sides at different speeds.
  res1: {
    enter: 0.005, exit: 0.245,
    ch: {
      x: [[0.005, 7.5], [0.075, 0.4, "out"], [0.16, 0.4], [0.24, -9, "inOut"]],
      y: [[0, 0.03]], z: [[0, -2.9]], rx: FLAT,
      ry: [[0.005, 10], [0.075, 6, "out"], [0.24, 24]],
    },
  },
  res2: {
    enter: 0.015, exit: 0.26,
    ch: {
      x: [[0.015, 9.5], [0.09, 2.9, "out"], [0.16, 2.9], [0.255, 3.8]],
      y: [[0, 0.04]], z: [[0.015, -2.4], [0.14, -2.4], [0.26, -6, "inOut"]], rx: FLAT,
      ry: [[0.015, -30], [0.09, -12], [0.26, -4]],
    },
  },
  res3: {
    enter: 0, exit: 0.235, fadeIn: 0,
    ch: {
      x: [[0, -9], [0.085, -2.7, "outCubic"], [0.15, -2.7], [0.23, -6.5, "in"]],
      y: [[0, 0.05]], z: [[0, -2.5]], rx: FLAT,
      ry: [[0, 22], [0.085, 14]],
    },
  },

  // Product sketches drift in and out on their own schedules.
  sk1: {
    enter: 0.02, exit: 0.21, lite: false,
    ch: {
      x: [[0.02, -9], [0.1, -3.5, "out"], [0.17, -3.5], [0.2, -8, "in"]],
      y: [[0, 0.06]], z: [[0, 1.4]], rx: FLAT, ry: [[0.02, -30], [0.1, -8]],
    },
  },
  sk2: {
    enter: 0.03, exit: 0.2,
    ch: {
      x: [[0.03, 9], [0.11, 2.9, "outCubic"], [0.16, 2.9], [0.2, 7, "in"]],
      y: [[0, 0.07]], z: [[0, 2.0]], rx: FLAT, ry: [[0.03, 35], [0.11, 14]],
    },
  },

  // Customer observations converge to a single stack — then become the concept.
  obs1: {
    enter: 0.02, exit: 0.2,
    ch: {
      x: [[0.03, -7], [0.105, -0.1, "outCubic"], [0.15, -0.1], [0.2, -6, "in"]],
      y: [[0, 0.03]], z: [[0.03, -3], [0.105, 2.55, "outCubic"]], rx: FLAT, ry: [[0.03, 60], [0.105, 4]],
    },
  },
  obs2: {
    enter: 0.03, exit: 0.2,
    ch: {
      x: [[0.04, 6.5], [0.11, 0.35, "outCubic"], [0.155, 0.35], [0.2, -6, "in"]],
      y: [[0, 0.045]], z: [[0.04, 3.4], [0.11, 2.5]], rx: FLAT, ry: [[0.04, -50], [0.11, -6]],
    },
  },
  obs3: {
    enter: 0.04, exit: 0.2, lite: false,
    ch: {
      x: [[0.05, -1.5], [0.12, 0.15], [0.16, 0.15], [0.2, -6, "in"]],
      y: [[0.05, 2.2], [0.12, 0.06, "inCubic"]], z: [[0.05, 1.0], [0.12, 2.6]], rx: FLAT, ry: [[0.05, 40], [0.12, 9]],
    },
  },
  obs4: {
    enter: 0.05, exit: 0.2, lite: false,
    ch: {
      x: [[0.06, 7], [0.125, 0.1, "outCubic"], [0.165, 0.1], [0.2, -6, "in"]],
      y: [[0, 0.075]], z: [[0.06, -3.5], [0.125, 2.45]], rx: FLAT, ry: [[0.06, -70], [0.125, -2]],
    },
  },

  // The concept card lifts out of the stack and stands up: the idea has converged.
  concept: {
    enter: 0.1, exit: 0.24, fadeIn: 0.025, fadeOut: 0.035,
    ch: {
      x: [[0.1, 0.2], [0.16, -1.7, "inOut"], [0.24, -2.1]],
      y: [[0.1, 0.1], [0.16, 1.3, "out"], [0.24, 1.5]],
      z: [[0.1, 2.5], [0.16, 0.9, "inOut"], [0.24, 0.2]],
      rx: [[0.1, -90], [0.16, -8, "out"]],
      ry: [[0.1, 0], [0.16, 14], [0.24, 24]],
      s: [[0.1, 0.6], [0.16, 1.08, "out"]],
    },
  },

  /* ───────────────────────── 02 PLAN ───────────────────────── */

  // The blueprint unfolds on the desk, then tilts upright and recedes as an architectural backdrop.
  blueprint: {
    enter: 0.105, exit: 0.43, fadeIn: 0.02, fadeOut: 0.05,
    ch: {
      x: [[0.105, 1.0], [0.2, 1.0], [0.3, -1.6, "inOut"], [0.43, -2.4]],
      y: [[0.105, 0.03], [0.2, 0.03], [0.28, 1.3, "inOut"], [0.43, 1.5]],
      z: [[0.105, 3.0], [0.14, -0.5, "outCubic"], [0.2, -0.5], [0.3, -3.6, "inOut"], [0.43, -4.2]],
      rx: [[0.105, -90], [0.2, -90], [0.28, -68, "inOut"], [0.43, -72]],
      ry: [[0.105, 14], [0.2, -6], [0.3, 18], [0.43, 26]],
      s: [[0.105, 0.8], [0.14, 1.05, "out"], [0.43, 1]],
      p: [[0.125, 0], [0.2, 1, "inOutCubic"]],
    },
  },
  journey: {
    enter: 0.13, exit: 0.37,
    ch: {
      x: [[0.13, 9], [0.21, 1.2, "outCubic"], [0.3, 0.2, "linear"], [0.37, -2.5, "in"]],
      y: [[0, 0.035]], z: [[0, -4.6]], rx: FLAT, ry: [[0.13, -8], [0.21, 3], [0.37, 12]],
    },
  },
  priority: {
    enter: 0.15, exit: 0.31, lite: false,
    ch: {
      x: [[0.15, -8], [0.22, -0.2, "out"], [0.28, -0.4], [0.31, -4, "in"]],
      y: [[0, 0.04]], z: [[0, 1.9]], rx: FLAT, ry: [[0.15, 30], [0.22, 10], [0.31, 5]],
    },
  },
  roadmap: {
    enter: 0.16, exit: 0.385,
    ch: {
      x: [[0.16, 1.9]],
      y: [[0.16, -1.3], [0.23, 1.0, "outCubic"], [0.37, 1.0]],
      z: [[0.16, -3.0]],
      ry: [[0.16, -30], [0.24, -14], [0.385, 10]],
      s: [[0.16, 0.9], [0.24, 1]],
    },
  },
  arch: {
    enter: 0.18, exit: 0.39,
    ch: {
      x: [[0.18, -8], [0.25, -2.0, "outCubic"], [0.38, -3.6]],
      y: [[0.18, 0.95]], z: [[0.18, -1.6]],
      ry: [[0.18, 50], [0.25, 26], [0.39, 40]],
      s: [[0.18, 0.8], [0.26, 1]],
    },
  },

  /* ─────────── Archive: background documents at different depths ─────────── */
  bg1: { enter: 0.06, exit: 1, fadeOut: 0, ch: { x: [[0.06, -10], [0.5, -6.5], [1, -4.2, "linear"]], y: [[0, 1.4]], z: [[0, -6.5]], ry: [[0.06, 28], [1, 14]], o: [[0, 0.7]] } },
  bg2: { enter: 0.1, exit: 1, fadeOut: 0, ch: { x: [[0.1, 11], [0.55, 7.5], [1, 5.2]], y: [[0, 1.8]], z: [[0, -8]], ry: [[0.1, -26], [1, -12]], o: [[0, 0.65]] } },
  bg3: { enter: 0.16, exit: 1, fadeOut: 0, lite: false, ch: { x: [[0.16, -12], [1, -8.5]], y: [[0, 2.0]], z: [[0, -9.5]], ry: [[0.16, 20], [1, 8]], o: [[0, 0.5]] } },
  bg4: { enter: 0.2, exit: 1, fadeOut: 0, lite: false, ch: { x: [[0.2, 12], [1, 9.5]], y: [[0, 1.2]], z: [[0, -10]], ry: [[0.2, -20], [1, -6]], o: [[0, 0.5]] } },
  bg5: { enter: 0.3, exit: 1, fadeOut: 0, lite: false, ch: { x: [[0.3, -5], [1, 5]], y: [[0, 2.4]], z: [[0, -11]], ry: [[0.3, 8], [1, -8]], o: [[0, 0.32]] } },
  bg6: { enter: 0.35, exit: 1, fadeOut: 0, lite: false, ch: { x: [[0.35, 6], [1, -6]], y: [[0, 1.6]], z: [[0, -12]], ry: [[0.35, -10], [1, 10]], o: [[0, 0.3]] } },

  // Stationary anchors: they never move, keeping the composition balanced.
  ruler: { enter: 0, exit: 1, fadeIn: 0, fadeOut: 0, ch: { x: [[0, -5.2]], z: [[0, 2.4]], ry: [[0, 12]], o: dim(0.9, 0.98, 0.5) } },
  pstack: { enter: 0, exit: 1, fadeIn: 0, fadeOut: 0, lite: false, ch: { x: [[0, 5.6]], z: [[0, -0.8]], ry: [[0, 20]], o: dim(0.9, 0.98, 0.5) } },

  /* ───────────────────────── 03 DESIGN ───────────────────────── */

  // Wireframes arrive as an exploded stack, then collapse together on separate schedules.
  wf1: {
    enter: 0.255, exit: 0.385,
    ch: {
      x: [[0.255, -9], [0.295, -2.2, "outCubic"]], y: [[0, 1.3]],
      z: [[0.255, 0.4], [0.3, 1.5, "out"], [0.345, 0.5, "inOut"]], ry: [[0.255, 50], [0.3, 20]],
    },
  },
  wf2: {
    enter: 0.265, exit: 0.385,
    ch: {
      x: [[0.265, -9], [0.31, -2.2, "outCubic"]], y: [[0, 1.3]],
      z: [[0.265, 0.4], [0.31, 0.7, "out"], [0.35, 0.3, "inOut"]], ry: [[0.265, 50], [0.31, 20]],
    },
  },
  wf3: {
    enter: 0.275, exit: 0.385, lite: false,
    ch: {
      x: [[0.275, -9], [0.32, -2.2, "outCubic"]], y: [[0, 1.3]],
      z: [[0.275, 0.4], [0.32, -0.1, "out"], [0.355, 0.1, "inOut"]], ry: [[0.275, 50], [0.32, 20]],
    },
  },
  typo: {
    enter: 0.27, exit: 0.435,
    ch: {
      x: [[0.27, -9], [0.33, -2.8, "outCubic"], [0.43, -3.0]],
      y: [[0.27, 1.0]], z: [[0.27, -0.9]], rx: [[0.27, -8]], ry: [[0.27, 40], [0.33, 22], [0.435, 30]],
    },
  },
  swatch: {
    enter: 0.285, exit: 0.45, lite: false,
    ch: {
      x: [[0.285, -9], [0.34, -1.9, "outCubic"], [0.44, -1.8]],
      y: [[0.285, 0.9]], z: [[0.285, 2.0]], rx: [[0.285, -12]], ry: [[0.285, 30], [0.34, 14]],
    },
  },

  // The monitor rises from the desk; its screen advances wireframe → UI → app → refined product.
  monitor: {
    enter: 0.26, exit: 1, fadeIn: 0.03, fadeOut: 0,
    ch: {
      x: [[0, 0]],
      y: [[0.26, -2.0], [0.335, 0, "outCubic"]],
      z: [...recede(0.9, 0.965, -1.6)],
      ry: [[0.26, 26], [0.36, 0, "out"]],
      s: [[0.26, 0.92], [0.34, 1, "out"]],
      p: [[0.3, 0], [0.335, 0], [0.41, 1, "inOut"], [0.46, 1], [0.53, 2, "inOut"], [0.82, 2], [0.88, 3, "inOut"]],
      o: dim(0.9, 0.975),
    },
  },

  // UI components float in, then dock exactly where they appear on the designed screen.
  ui_button: uiPiece(scr(160, 385), [-3.4, 2.7, 1.8], 0.285),
  ui_card: uiPiece(scr(790, 270), [3.2, 3.0, 0.6], 0.29),
  ui_toggle: uiPiece(scr(778, 518), [-2.6, 0.9, 2.6], 0.3),
  ui_slider: uiPiece(scr(820, 573), [3.4, 1.0, 2.4], 0.305),
  ui_input: uiPiece(scr(835, 44), [0.6, 3.6, 1.6], 0.295),

  // The phone is the interactive prototype.
  phone: {
    enter: 0.3, exit: 1, fadeOut: 0,
    ch: {
      x: [[0.3, 8], [0.37, 2.3, "outCubic"]],
      z: [[0, 1.0], ...recede(0.91, 0.97, 1.0)],
      ry: [[0.3, -60], [0.37, -16, "out"], [0.7, -16], [0.84, -22]],
      p: [[0.33, 0], [0.37, 0], [0.43, 1, "inOut"], [0.49, 2, "inOut"], [0.84, 2], [0.88, 3, "inOut"]],
      o: dim(0.91, 0.975),
    },
  },

  /* ───────────────────────── 04 DEVELOP ───────────────────────── */

  laptop: {
    enter: 0.39, exit: 1, fadeOut: 0,
    ch: {
      x: [[0.39, -9], [0.45, -1.9, "outCubic"]],
      z: [[0, 1.2], ...recede(0.905, 0.97, 1.2)],
      ry: [[0.39, 60], [0.45, 22, "out"], [0.8, 22], [0.86, 30]],
      q: [[0.42, 0], [0.5, 1, "inOutCubic"]], // lid opens
      p: [[0.45, 2], [0.84, 2], [0.88, 3, "inOut"]],
      o: dim(0.905, 0.97),
    },
  },
  rack: {
    enter: 0.405, exit: 1, fadeOut: 0,
    ch: {
      x: [[0, -4.3]],
      z: [[0, -1.4], ...recede(0.9, 0.968, -1.4)],
      ry: [[0, 20]],
      p: [[0.41, 0], [0.5, 1, "inOut"]], // slabs slide in one after another
      o: dim(0.9, 0.97),
    },
  },
  components: {
    enter: 0.39, exit: 0.57, lite: false,
    ch: {
      x: [[0.39, -9], [0.45, -2.1, "outCubic"], [0.55, -2.2]],
      y: [[0.39, 1.9], [0.45, 1.9], [0.57, 2.4]], z: [[0, -0.5]],
      ry: [[0.39, 60], [0.45, 24], [0.57, 30]],
    },
  },
  logic: {
    enter: 0.42, exit: 0.63,
    ch: {
      x: [[0.42, -10], [0.5, -2.6, "outCubic"], [0.62, -3.0]],
      y: [[0.42, 2.9]], z: [[0.42, -3.4]],
      ry: [[0.42, 40], [0.5, 16], [0.63, 24]],
    },
  },

  /* ───────────────────────── 05 INTEGRATE ───────────────────────── */

  db: {
    enter: 0.525, exit: 1, fadeOut: 0,
    ch: {
      x: [[0, 3.7]],
      y: [[0.525, -1.8], [0.58, 0, "outCubic"]],
      z: [[0, -2.4], ...recede(0.91, 0.968, -2.4)],
      p: [[0.53, 0], [0.6, 1, "inOut"]],
      o: dim(0.91, 0.97),
    },
  },
  tablet: {
    enter: 0.54, exit: 1, fadeOut: 0,
    ch: {
      x: [[0.54, 9], [0.6, 2.8, "outCubic"]],
      z: [[0, -0.3], ...recede(0.915, 0.972, -0.3)],
      ry: [[0.54, -70], [0.6, -24, "out"]],
      p: [[0.56, 2], [0.84, 2], [0.88, 3, "inOut"]],
      o: dim(0.915, 0.975),
    },
  },
  auth: {
    enter: 0.535, exit: 0.72,
    ch: {
      x: [[0.535, -10], [0.6, -3.0, "outCubic"], [0.71, -3.4]],
      y: [[0.535, 1.6]], z: [[0.535, -3.3]], ry: [[0.535, 40], [0.6, 20], [0.72, 28]],
    },
  },
  api: {
    enter: 0.54, exit: 0.74, lite: false,
    ch: {
      x: [[0.54, 10], [0.61, 2.2, "outCubic"], [0.73, 2.6]],
      y: [[0.54, 2.7]], z: [[0.54, -3.8]], ry: [[0.54, -40], [0.61, -16], [0.74, -24]],
    },
  },
  // Data-flow connections draw themselves one after another, then pulse quietly.
  conn1: conn(0.56, 0.6), conn2: conn(0.575, 0.62), conn3: conn(0.59, 0.635),
  conn4: conn(0.605, 0.645), conn5: conn(0.62, 0.655), conn6: conn(0.625, 0.665),

  /* ───────────────────────── 06 TEST & REFINE ───────────────────────── */

  testdoc: {
    enter: 0.665, exit: 0.83,
    ch: {
      x: [[0.665, -9], [0.72, -2.4, "outCubic"], [0.82, -2.6]],
      y: [[0.665, 0.85]], z: [[0.665, 2.5]], rx: [[0.665, -58]], ry: [[0.665, 40], [0.72, 24]],
      p: [[0.7, 0], [0.78, 1, "inOut"]], // ticks appear
    },
  },
  bars: {
    enter: 0.68, exit: 0.835,
    ch: {
      x: [[0.68, 9], [0.74, 0.9, "outCubic"], [0.83, 1.0]],
      y: [[0.68, 0.9]], z: [[0.68, 3.0]], rx: [[0.68, -10]], ry: [[0.68, -50], [0.74, -18]],
      p: [[0.72, 0], [0.8, 1, "inOut"]], // validation bars grow
    },
  },
  phone2: {
    enter: 0.67, exit: 0.86, lite: false,
    ch: {
      x: [[0.67, 9], [0.73, 3.5, "outCubic"], [0.85, 3.5]],
      z: [[0, 1.6]], ry: [[0.67, -80], [0.73, -30]],
      p: [[0.68, 0], [0.7, 1], [0.78, 2], [0.86, 3]],
    },
  },
  bug1: marker(0.685, 0.745),
  bug2: marker(0.705, 0.765),
  bug3: marker(0.725, 0.785),
  guides: {
    enter: 0.69, exit: 0.8, fadeIn: 0.025, fadeOut: 0.03,
    ch: { s: [[0.69, 0.86], [0.75, 1, "out"]] },
  },

  /* ───────────────────────── 07 LAUNCH ───────────────────────── */

  deploy: {
    enter: 0.79, exit: 0.93,
    ch: {
      x: [[0.79, 8], [0.85, -0.9, "outCubic"]],
      y: [[0.79, 0.95]], z: [[0.79, 3.3], [0.9, 3.3], [0.93, 2.6]], rx: [[0.79, -50]], ry: [[0.79, -40], [0.85, 8]],
    },
  },
  plinth: {
    enter: 0.79, exit: 1, fadeOut: 0,
    ch: {
      y: [[0.79, -1.2], [0.87, 0.015, "outCubic"]],
      z: [[0, -0.6], ...recede(0.9, 0.966, -0.6)],
      s: [[0.79, 0.85], [0.88, 1, "out"]],
      o: dim(0.9, 0.97, 0.45),
    },
  },

  /* ───────────────────────── 08 VENTURES ───────────────────────── */

  anbizo: {
    enter: 0.875, exit: 1, fadeIn: 0.03, fadeOut: 0,
    ch: {
      x: [[0, 0.2]], z: [[0, 1.2]],
      ry: [[0.875, -30], [1, -8]],
      s: [[0.875, 0.9], [0.99, 1]],
      p: [[0.9, 0], [0.99, 1, "inOut"]], // assembling — deliberately not complete
    },
  },
};

/* helpers used above (hoisted function declarations) */

function uiPiece(target: [number, number, number], start: [number, number, number], at: number): Track {
  return {
    enter: at, exit: 0.435, fadeIn: 0.03, fadeOut: 0.045, lite: false,
    ch: {
      x: [[at, start[0]], [0.375, target[0], "inOut"]],
      y: [[at, start[1]], [0.375, target[1], "inOut"]],
      z: [[at, start[2]], [0.375, target[2], "inOut"]],
      rx: [[at, 50], [0.375, 0, "out"]],
      ry: [[at, -40], [0.375, 0, "out"]],
      s: [[at, 0.75], [0.375, 1, "out"]],
    },
  };
}

function conn(a: number, b: number): Track {
  return {
    enter: a - 0.01, exit: 1, fadeIn: 0.01, fadeOut: 0,
    ch: { p: [[a, 0], [b, 1, "inOut"]], z: [[0, 0], ...recede(0.9, 0.966, 0).map((k) => [k[0], k[1] === 0 ? 0 : k[1], k[2]] as Key)], o: dim(0.92, 0.975, 0.35) },
  };
}

function marker(a: number, fix: number): Track {
  return {
    enter: a - 0.015, exit: 0.8, fadeIn: 0.015, fadeOut: 0.03,
    ch: { p: [[a, 0], [fix - 0.01, 0], [fix + 0.02, 1, "inOut"]] },
  };
}

/* ═══════════════ CAMERA — a separate, independent path ═══════════════ */

/** [progress, px,py,pz, tx,ty,tz, fov, fx] — fx shifts the framing so objects sit opposite the text column. */
const CAM_ROWS: number[][] = [
  [0.0, 0.4, 12.6, 8.8, 0, 0, 0.3, 30, 0.2],
  [0.06, 0.2, 10.6, 6.6, 0, 0, 0.2, 30, 0.2],
  [0.12, -0.2, 10.0, 7.0, -0.2, 0, 0, 30, 0.14],
  [0.185, 2.6, 7.4, 7.8, 1.0, 0.4, -0.6, 31, -0.16],
  [0.25, 1.2, 5.8, 8.8, 0.2, 0.8, -0.4, 31, -0.06],
  [0.315, -1.2, 4.7, 10.2, -0.5, 1.2, -0.4, 32, 0.17],
  [0.38, -0.5, 4.0, 10.6, -0.7, 1.4, -0.5, 32, 0.08],
  [0.45, 0.4, 3.7, 11.8, 0.3, 1.4, -0.6, 33, -0.16],
  [0.52, 1.8, 4.2, 12.2, 0.0, 1.5, -1.0, 33, -0.06],
  [0.59, 3.4, 4.8, 12.6, -0.2, 1.4, -1.6, 33, 0.2],
  [0.66, 1.0, 4.9, 12.8, 0.2, 1.4, -1.6, 33, 0.06],
  [0.725, -0.2, 4.2, 12.6, 1.8, 1.4, -0.8, 33, -0.16],
  [0.79, -0.8, 4.4, 13.2, 0.4, 1.6, -1.0, 33, -0.06],
  [0.845, 0.4, 4.8, 14.4, -0.1, 1.6, -1.2, 34, 0.2],
  [0.9, 0.8, 6.4, 15.4, 0, 0.8, -1.6, 34, 0.14],
  [0.95, 0, 8.2, 13.6, 0.2, 0.4, -0.1, 33, 0.17],
  [1.0, 0, 8.8, 12.8, 0.2, 0.3, 0.1, 32, 0.17],
];

const col = (i: number): Key[] => CAM_ROWS.map((r) => [r[0], r[i]] as Key);

/** Each camera channel is its own keyframe list and can be re-timed independently of the others. */
export const CAMERA = {
  px: col(1), py: col(2), pz: col(3),
  tx: col(4), ty: col(5), tz: col(6),
  fov: col(7),
  fx: col(8),
};

/** Ambient environment track (independent of both camera and objects): the workspace dims toward the end. */
export const ENV = {
  dim: [[0.86, 0], [0.99, 1, "inOut"]] as Key[],
};
