/**
 * Shared, mutable scroll state. Deliberately NOT React state: it is written by the
 * GSAP ticker every frame and read by the 3D loop and the DOM overlay without re-renders.
 *
 *  target  – raw scroll progress (0..1) from ScrollTrigger
 *  current – damped progress used by every animation (gives the cinematic inertia)
 */
export const story = {
  target: 0,
  current: 0,
  /** smoothed pointer (-1..1) for subtle camera parallax */
  px: 0,
  py: 0,
  ptrX: 0,
  ptrY: 0,
  lite: false,
  portrait: false,
};
