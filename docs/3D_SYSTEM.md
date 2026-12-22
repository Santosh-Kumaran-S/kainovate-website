# 3D workspace system

All 3D source lives in `src/three`. There are **no external 3D/image assets**: geometry is primitives and every texture is drawn procedurally at runtime with the four brand colours, so there is nothing to license and nothing to optimise on disk.

## Architecture

```
ScrollTrigger (runway 0–1) ──► story.target ──► damped in the GSAP ticker ──► story.current
                                                              │
                  ┌───────────────────────────────────────────┼───────────────────────┐
                  ▼                                           ▼                       ▼
        CameraRig (CAMERA spline)               Tracked objects (TRACKS)        DOM overlay (STAGES)
```

* `store.ts` – mutable scroll state (not React state → no re-renders).
* `engine.ts` – keyframe sampling (per-channel easing) and the camera spline.
* `tracks.ts` – **one independent track per object** + the independent camera path + the environment "dim" track.
* `parts.tsx` – `Tracked` (applies a track to a group, drives opacity/shadows), `Lazy` (mounts an object only near its scroll window), `Sheet`, `ScreenFace`, `Connection`.
* `objects.tsx` – Notebook (cover opens, page turns), Blueprint (accordion unfolds), Pencil (spline path + drawn trail), Monitor/Laptop/Phone/Tablet (screens advance wireframe → UI → app → final), Rack, Database, Markers (bug → fixed), Bars, UI pieces, ANBIZO slab, etc.
* `textures.ts` – canvas-drawn paper, handwriting, blueprint, diagrams and screens (cached, disposed on unmount).
* `StoryCanvas.tsx` – lights, procedural environment, atmosphere, camera rig and the object registry.

## Editing a track

```ts
blueprint: {
  enter: 0.105, exit: 0.43, fadeIn: 0.02, fadeOut: 0.05,
  ch: {
    x:  [[0.105, 1.0], [0.2, 1.0], [0.3, -1.6, "inOut"], [0.43, -2.4]],  // [scroll, value, easing]
    rx: [[0.105, -90], [0.2, -90], [0.28, -68, "inOut"]],                 // degrees
    p:  [[0.125, 0], [0.2, 1, "inOutCubic"]],                             // free parameter → unfold amount
  },
},
```

* Channels: `x y z rx ry rz s o p q`. `o` multiplies the automatic fade; `p`/`q` are object-specific parameters (cover open, page turn, screen content, lid angle, draw progress…).
* Each channel has its own keys, timing and easing, so position, rotation, scale and opacity never share a schedule.
* Easings: `linear in out inOut inCubic outCubic inOutCubic outExpo inOutSine outBack hold`.
* Set `lite: false` to omit an object on mobile.
* Camera channels (`px py pz tx ty tz fov fx`) live in `CAM_ROWS`; `fx` shifts the framing sideways so the scene sits opposite the text column.

Stage timing: IDEA 0–.12 · PLAN .12–.25 · DESIGN .25–.38 · DEVELOP .38–.52 · INTEGRATE .52–.66 · TEST & REFINE .66–.79 · LAUNCH .79–.90 · VENTURES .90–1. (Adjusted from the suggested split so VENTURES gets a full viewport of reading time.) Overlay copy lives in `src/content/stages.ts`.

## Performance model

* Lazy mount/unmount per object near its scroll window; textures are warmed during idle time and disposed on unmount.
* Desktop: DPR ≤ 2, 2048 shadow map, full object set. Lite (≤900 px wide, coarse pointer, ≤4 GB RAM or ≤4 cores): DPR ≤ 1.5, 1024 shadow map, 0.6× texture scale, ~15 fewer objects, fewer geometry segments, shorter scroll runway, no pointer parallax.
* `PerformanceMonitor` drops DPR when frames are slow. Rendering pauses when the story is off-screen.
* Fallbacks: no WebGL / reduced-motion / Save-Data / context loss → static rendition of the same story.
