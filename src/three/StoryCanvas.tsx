"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, PerformanceMonitor } from "@react-three/drei";
import { useEffect, useLayoutEffect, useMemo, useRef, type ReactNode } from "react";
import { BackSide, Color, DirectionalLight, HemisphereLight, MathUtils, PerspectiveCamera, type Fog, type Scene as ThreeScene } from "three";
import { PALETTE } from "./palette";
import { sampleKeys, sampleSpline } from "./engine";
import { story } from "./store";
import { CAMERA, ENV, TRACKS } from "./tracks";
import { MONITOR, scr } from "./layout";
import { Lazy, Sheet, Tracked, Connection } from "./parts";
import {
  Anbizo, Bars, Blueprint, Database, Desk, Guides, Laptop, Marker, Mat, Monitor, Notebook, PaperStack, Pencil, Phone,
  Plinth, Rack, Ruler, Tablet, TestDoc, UiPiece,
} from "./objects";
import { TEXTURE_KEYS, disposeTextures, getTexture, setTextureScale } from "./textures";

/* ───────────── the registry: id → what it looks like ───────────── */

const mon = (dx = 0, dy = 0, dz = 0.12): [number, number, number] => [MONITOR.x + dx, MONITOR.cy + dy, MONITOR.z + 0.062 + dz];

const OBJECTS: { id: string; node: () => ReactNode }[] = [
  { id: "notebook", node: () => <Notebook id="notebook" /> },
  { id: "pencil", node: () => <Pencil id="pencil" /> },
  { id: "res1", node: () => <Sheet tex="researchA" w={1.9} /> },
  { id: "res2", node: () => <Sheet tex="researchB" w={1.9} /> },
  { id: "res3", node: () => <Sheet tex="researchC" w={1.9} /> },
  { id: "sk1", node: () => <Sheet tex="sketchSheetA" w={2.3} /> },
  { id: "sk2", node: () => <Sheet tex="sketchSheetB" w={2.1} /> },
  { id: "obs1", node: () => <Sheet tex="obsA" w={1.25} /> },
  { id: "obs2", node: () => <Sheet tex="obsB" w={1.25} /> },
  { id: "obs3", node: () => <Sheet tex="obsC" w={1.25} /> },
  { id: "obs4", node: () => <Sheet tex="obsD" w={1.25} /> },
  { id: "concept", node: () => <Sheet tex="concept" w={1.5} /> },
  { id: "blueprint", node: () => <Blueprint id="blueprint" /> },
  { id: "journey", node: () => <Sheet tex="journey" w={4.4} /> },
  { id: "priority", node: () => <Sheet tex="priority" w={1.9} /> },
  { id: "roadmap", node: () => <Sheet tex="roadmap" w={3.0} glass /> },
  { id: "arch", node: () => <Sheet tex="arch" w={2.5} glass /> },
  { id: "bg1", node: () => <Sheet tex="researchA" w={2.4} shadow={false} /> },
  { id: "bg2", node: () => <Sheet tex="researchB" w={2.6} shadow={false} /> },
  { id: "bg3", node: () => <Sheet tex="researchC" w={2.6} shadow={false} /> },
  { id: "bg4", node: () => <Sheet tex="researchA" w={2.8} shadow={false} /> },
  { id: "bg5", node: () => <Sheet tex="researchB" w={3} shadow={false} /> },
  { id: "bg6", node: () => <Sheet tex="researchC" w={3} shadow={false} /> },
  { id: "ruler", node: () => <Ruler /> },
  { id: "pstack", node: () => <PaperStack /> },
  { id: "wf1", node: () => <Sheet tex="wireGlass" w={1.6} glass /> },
  { id: "wf2", node: () => <Sheet tex="wireGlass" w={1.6} glass /> },
  { id: "wf3", node: () => <Sheet tex="wireGlass" w={1.6} glass /> },
  { id: "typo", node: () => <Sheet tex="typo" w={1.7} /> },
  { id: "swatch", node: () => <Sheet tex="swatch" w={2.4} /> },
  { id: "monitor", node: () => <Monitor id="monitor" /> },
  { id: "ui_button", node: () => <UiPiece kind="button" /> },
  { id: "ui_card", node: () => <UiPiece kind="card" /> },
  { id: "ui_toggle", node: () => <UiPiece kind="toggle" /> },
  { id: "ui_slider", node: () => <UiPiece kind="slider" /> },
  { id: "ui_input", node: () => <UiPiece kind="input" /> },
  { id: "phone", node: () => <Phone id="phone" /> },
  { id: "laptop", node: () => <Laptop id="laptop" /> },
  { id: "rack", node: () => <Rack id="rack" /> },
  { id: "components", node: () => <Sheet tex="components" w={2.0} glass /> },
  { id: "logic", node: () => <Sheet tex="logic" w={2.6} glass /> },
  { id: "db", node: () => <Database id="db" /> },
  { id: "tablet", node: () => <Tablet id="tablet" /> },
  { id: "auth", node: () => <Sheet tex="auth" w={2.4} glass /> },
  { id: "api", node: () => <Sheet tex="api" w={2.2} glass /> },
  { id: "conn1", node: () => <Connection id="conn1" points={[[-0.9, 0.06, -1.1], [-2.2, 0.5, -1.5], [-3.5, 0.06, -1.3]]} /> },
  { id: "conn2", node: () => <Connection id="conn2" points={[[0.9, 0.06, -1.1], [2.0, 0.5, -1.7], [3.1, 0.06, -2.2]]} /> },
  { id: "conn3", node: () => <Connection id="conn3" points={[[-2.4, 0.06, 0.4], [-3.4, 0.5, -0.2], [-4.0, 0.06, -0.7]]} /> },
  { id: "conn4", node: () => <Connection id="conn4" points={[[3.0, 0.06, -0.5], [3.7, 0.5, -1.2], [3.6, 0.06, -1.9]]} /> },
  { id: "conn5", node: () => <Connection id="conn5" points={[[2.1, 0.06, 0.8], [1.7, 0.5, -0.2], [0.8, 0.06, -1.1]]} /> },
  { id: "conn6", node: () => <Connection id="conn6" points={[[-4.3, 1.4, -1.8], [0, 2.9, -3.9], [3.7, 1.4, -2.7]]} pulses={3} speed={0.12} /> },
  { id: "testdoc", node: () => <TestDoc id="testdoc" /> },
  { id: "bars", node: () => <Bars id="bars" /> },
  { id: "phone2", node: () => <Phone id="phone2" w={0.7} /> },
  { id: "bug1", node: () => <group position={scr(160, 385, 0.14)}><Marker id="bug1" size={0.62} /></group> },
  { id: "bug2", node: () => <group position={scr(790, 270, 0.14)}><Marker id="bug2" size={0.7} /></group> },
  { id: "bug3", node: () => <group position={scr(778, 518, 0.14)}><Marker id="bug3" size={0.5} /></group> },
  { id: "guides", node: () => <group position={mon(0, 0, 0.1)}><Guides w={MONITOR.sw} h={MONITOR.sh} /></group> },
  { id: "deploy", node: () => <Sheet tex="deploy" w={1.9} /> },
  { id: "plinth", node: () => <Plinth /> },
  { id: "anbizo", node: () => <Anbizo id="anbizo" /> },
];

/* ───────────── atmosphere, lighting, camera ───────────── */

const BG_A = new Color(PALETTE.grey).multiplyScalar(0.86);
const BG_B = new Color(PALETTE.grey).lerp(new Color(PALETTE.graphite), 0.45).multiplyScalar(0.86);

function Atmosphere() {
  const scene = useThree((s) => s.scene) as ThreeScene;
  useLayoutEffect(() => {
    scene.background = BG_A.clone();
  }, [scene]);
  useFrame(() => {
    const d = sampleKeys(ENV.dim, story.current, 0);
    (scene.background as Color).lerpColors(BG_A, BG_B, d);
    const fog = scene.fog as Fog | null;
    fog?.color.copy(scene.background as Color);
  });
  return <fog attach="fog" args={[BG_A.getHex(), 17, 46]} />;
}

function Lights() {
  const key = useRef<DirectionalLight>(null);
  const hemi = useRef<HemisphereLight>(null);
  const size = story.lite ? 1024 : 2048;
  useLayoutEffect(() => {
    const cam = key.current?.shadow.camera;
    if (cam) {
      cam.left = -13;
      cam.right = 13;
      cam.top = 11;
      cam.bottom = -11;
      cam.near = 1;
      cam.far = 45;
      cam.updateProjectionMatrix();
    }
  }, []);
  useFrame(() => {
    const d = sampleKeys(ENV.dim, story.current, 0);
    if (key.current) key.current.intensity = 1.85 * (1 - 0.38 * d);
    if (hemi.current) hemi.current.intensity = 0.34 * (1 - 0.3 * d);
  });
  return (
    <>
      <hemisphereLight ref={hemi} args={[PALETTE.mist, PALETTE.grey, 0.34]} />
      <directionalLight
        ref={key}
        color={PALETTE.mist}
        position={[-7, 12, 7]}
        intensity={1.85}
        castShadow
        shadow-mapSize={[size, size]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.025}
        shadow-radius={story.lite ? 2 : 5}
      />
      <directionalLight color={PALETTE.blue} position={[9, 5, -6]} intensity={0.3} />
    </>
  );
}

function CameraRig() {
  const camera = useThree((s) => s.camera) as PerspectiveCamera;
  const size = useThree((s) => s.size);
  useFrame(({ clock }, dt) => {
    const p = story.current;
    const aspect = size.width / size.height;
    story.portrait = aspect < 0.9;
    const k = 1 - Math.exp(-Math.min(dt, 0.1) * 2.5);
    story.px += (story.ptrX - story.px) * k;
    story.py += (story.ptrY - story.py) * k;
    const t = clock.elapsedTime;

    camera.position.set(
      sampleSpline(CAMERA.px, p) + story.px * 0.35 + Math.sin(t * 0.21) * 0.04,
      sampleSpline(CAMERA.py, p) - story.py * 0.18 + Math.sin(t * 0.17) * 0.03,
      sampleSpline(CAMERA.pz, p),
    );
    camera.lookAt(sampleSpline(CAMERA.tx, p), sampleSpline(CAMERA.ty, p), sampleSpline(CAMERA.tz, p));

    // Keep the horizontal framing sensible on narrow screens.
    let fov = sampleSpline(CAMERA.fov, p);
    if (aspect < 1.5) {
      const widen = Math.min(2.6, Math.pow(1.6 / aspect, 0.85));
      fov = MathUtils.radToDeg(2 * Math.atan(Math.tan(MathUtils.degToRad(fov / 2)) * widen));
    }
    camera.fov = fov;
    camera.aspect = aspect;
    const fx = story.portrait ? 0 : sampleSpline(CAMERA.fx, p);
    const fy = story.portrait ? 0.17 : 0;
    camera.setViewOffset(size.width, size.height, -fx * size.width, fy * size.height, size.width, size.height);
    camera.updateProjectionMatrix();
  });
  return null;
}

function Scene() {
  const gl = useThree((s) => s.gl);
  const setDpr = useThree((s) => s.setDpr);
  const lite = story.lite;

  useMemo(() => setTextureScale(lite ? 0.6 : 1), [lite]);

  // Warm every texture during idle time so scrolling never stalls on a first upload.
  useEffect(() => {
    let cancelled = false;
    const keys = TEXTURE_KEYS.slice();
    const idle: (cb: () => void) => void =
      typeof window.requestIdleCallback === "function" ? (cb) => window.requestIdleCallback(cb, { timeout: 400 }) : (cb) => setTimeout(cb, 80);
    const step = () => {
      if (cancelled) return;
      const k = keys.shift();
      if (!k) return;
      gl.initTexture(getTexture(k));
      idle(step);
    };
    idle(step);
    return () => {
      cancelled = true;
    };
  }, [gl]);

  // Release GPU memory when the experience unmounts.
  useEffect(() => () => disposeTextures(), []);

  const list = useMemo(() => OBJECTS.filter((o) => !(lite && TRACKS[o.id].lite === false)), [lite]);

  return (
    <>
      <PerformanceMonitor onDecline={() => setDpr(1)} flipflops={3} />
      <Atmosphere />
      <Lights />
      <Environment resolution={64} frames={1} environmentIntensity={lite ? 0.3 : 0.38}>
        <mesh scale={60}>
          <sphereGeometry args={[1, 16, 16]} />
          <meshBasicMaterial color={PALETTE.grey} side={BackSide} />
        </mesh>
        <Lightformer form="rect" intensity={2.4} color={PALETTE.mist} position={[0, 7, -3]} scale={[16, 7, 1]} rotation-x={Math.PI / 2} />
        <Lightformer form="rect" intensity={1.3} color={PALETTE.mist} position={[-9, 3, 2]} scale={[7, 6, 1]} rotation-y={Math.PI / 2} />
        <Lightformer form="rect" intensity={0.9} color={PALETTE.blue} position={[9, 2, 3]} scale={[7, 5, 1]} rotation-y={-Math.PI / 2} />
      </Environment>
      <CameraRig />
      <Desk />
      <Mat />
      {list.map((o) => (
        <Lazy key={o.id} id={o.id}>
          <Tracked id={o.id}>{o.node()}</Tracked>
        </Lazy>
      ))}
    </>
  );
}

export default function StoryCanvas({ active, onLost }: { active: boolean; onLost: () => void }) {
  return (
    <Canvas
      shadows="percentage"
      dpr={story.lite ? [1, 1.5] : [1, 2]}
      frameloop={active ? "always" : "never"}
      gl={{ antialias: !story.lite, powerPreference: "high-performance" }}
      camera={{ fov: 30, near: 0.1, far: 90, position: [0.4, 11.5, 7.8] }}
      onCreated={({ gl }) => {
        gl.toneMappingExposure = 0.92;
        gl.domElement.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
          onLost();
        });
      }}
      style={{ position: "absolute", inset: 0 }}
      aria-hidden="true"
    >
      <Scene />
    </Canvas>
  );
}
