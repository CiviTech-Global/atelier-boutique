// The 3D stage. Loaded only when a viewer is on screen, so three.js never weighs on the rest of the shop.
import { Box3, Color, DirectionalLight, DoubleSide, FrontSide, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, NeutralToneMapping, PerspectiveCamera, PlaneGeometry, PMREMGenerator, Scene, Spherical, Vector3, WebGLRenderer, type Object3D } from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import type { Finish } from '@rouge/shared';

export type View = 'whole' | 'front' | 'side' | 'detail';
export interface Stage { paint(f: Finish): void; look(v: View): void; zoom(k: number): void; turn(dx: number, dy: number): void; dispose(): void }
interface Options { canvas: HTMLCanvasElement; model: string; finish: Finish; view: View; idle: boolean; still: boolean; lift: number; onReady(): void; onLost(): void }

/** A pale room with one tall window: the light of the stills. */
function studio() {
  const s = new Scene(); s.background = new Color(.42, .39, .35);
  const box = (w: number, h: number, at: [number, number, number], r: number, g = r, b = r) => { const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(r, g, b), side: DoubleSide })); m.position.set(...at); m.lookAt(0, 0, 0); s.add(m); };
  box(4, 7, [-6, 4, 5], 9, 8.4, 7.6); box(1, 8, [7, 2, 3], 5, 4.8, 4.5); box(7, 2.5, [0, 8, 0], 5); box(4, 6, [5, 3, -6], 5); box(12, 8, [0, -7, 0], .5, .42, .34);
  return s;
}

/** Pebbled grain, worked out in the shader from the position on the bag. `k` is how many pebbles fit in one unit. */
function grain(m: MeshStandardMaterial, k: number) {
  m.roughness = .52;
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vGrain;').replace('#include <begin_vertex>', `#include <begin_vertex>\nvGrain = (modelMatrix * vec4(position, 1.)).xyz * ${k.toFixed(3)};`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vGrain;
      vec3 cellAt(vec3 p) { p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.xxy + p.yxx) * p.zyx); }
      float pebble(vec3 p) { vec3 i = floor(p), f = fract(p); float a = 8., b = 8.; for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) for (int z = -1; z <= 1; z++) { vec3 g = vec3(x, y, z), d = g + cellAt(i + g) * .85 - f; float q = dot(d, d); if (q < a) { b = a; a = q; } else if (q < b) b = q; } return smoothstep(.0, .42, sqrt(b) - sqrt(a)); }`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { float w = length(fwidth(vGrain)), h = pebble(vGrain) * (1. - smoothstep(.3, .95, w)) * ${(.05 / k).toFixed(6)};
        vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), r1 = cross(sy, normal), r2 = cross(normal, sx); float det = dot(sx, r1);
        normal = normalize(abs(det) * normal - sign(det) * (dFdx(h) * r1 + dFdy(h) * r2)); }`);
  };
}

/** Glass is clear face on, and shows at its edges and where it catches the light. */
function edges(m: MeshStandardMaterial) {
  m.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `#include <opaque_fragment>
      gl_FragColor.a = clamp(.05 + .6 * pow(1. - abs(dot(normal, normalize(vViewPosition))), 2.2) + .55 * smoothstep(.55, 1.6, dot(outgoingLight, vec3(.333))), 0., .85);`);
  };
}

export async function createStage(o: Options): Promise<Stage> {
  const phone = matchMedia('(max-width: 48rem)').matches;
  const gl = new WebGLRenderer({ canvas: o.canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
  // Adaptive quality: fewer pixels on small or modest hardware, and again below if frames run long.
  let dpr = Math.min(devicePixelRatio, phone || (navigator.hardwareConcurrency ?? 8) <= 4 ? 1.5 : 2);
  gl.setPixelRatio(dpr); gl.toneMapping = NeutralToneMapping; gl.toneMappingExposure = 1.05;
  const scene = new Scene(), cam = new PerspectiveCamera(26, 1, .1, 200), pm = new PMREMGenerator(gl);
  const key = (x: number, z: number) => { const l = new DirectionalLight(0xffffff, 1.5); l.position.set(x, 9, z); scene.add(l); }; key(-7, 9); key(8, -9);
  scene.environment = pm.fromScene(studio(), .025).texture; pm.dispose();

  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const root: Object3D = (await loader.loadAsync(o.model)).scene;
  const box = new Box3().setFromObject(root), size = box.getSize(new Vector3()), mid = box.getCenter(new Vector3());
  root.position.sub(mid); scene.add(root);
  const half = size.y / 2, wide = Math.hypot(size.x, size.z) / 2;

  const mats = new Map<string, MeshStandardMaterial>();
  root.traverse((n) => { const m = (n as Mesh).material as MeshStandardMaterial | undefined; if (m?.name) mats.set(m.name, m); });
  for (const name of ['Leather', 'Gusset']) { const m = mats.get(name); if (m) grain(m, 150 / size.y); }
  // The canvas is see-through, so refraction would have nothing to show and turns white. Clear glass over tinted liquid instead.
  root.traverse((n) => {
    const mesh = n as Mesh, m = mesh.material as MeshPhysicalMaterial | undefined;
    if (m?.name === 'Glass') { Object.assign(m, { transmission: 0, transparent: true, depthWrite: false, side: FrontSide, roughness: .03, envMapIntensity: 1.5 }); m.color.set('#6f6254'); mesh.renderOrder = 2; edges(m); }
    if (m?.name === 'Juice') { Object.assign(m, { transmission: 0, transparent: true, opacity: .93, side: FrontSide, roughness: .08 }); m.color.multiply(m.color).multiplyScalar(.62); mesh.renderOrder = 1; }
  });
  let dirty = true;

  const controls = new OrbitControls(cam, o.canvas);
  Object.assign(controls, { enablePan: false, enableZoom: false, enableDamping: true, dampingFactor: .08, minPolarAngle: .35, maxPolarAngle: Math.PI - .35, rotateSpeed: .9, autoRotate: o.idle && !o.still, autoRotateSpeed: 1.1 });
  o.canvas.style.touchAction = 'pan-y';                 // a vertical swipe still scrolls the page
  controls.addEventListener('change', () => { dirty = true; });
  controls.addEventListener('start', () => { controls.autoRotate = false; flight = null; });

  // `lift` keeps the model clear of controls laid over the bottom of the canvas.
  const fit = () => { const v = (cam.fov * Math.PI) / 360, h = o.canvas.clientHeight || 1; return Math.max((half / Math.tan(v)) * (h / Math.max(h * .5, h - o.lift)), wide / (Math.tan(v) * cam.aspect)) * 1.2; };
  const shape = () => { const w = o.canvas.clientWidth || 1, h = o.canvas.clientHeight || 1; gl.setSize(w, h, false); cam.aspect = w / h; if (o.lift) cam.setViewOffset(w, h, 0, o.lift / 2, w, h); cam.updateProjectionMatrix(); };
  type Pose = { s: Spherical; t: Vector3 };
  const pose = (v: View): Pose => {
    const d = fit(), at = (theta: number, phi: number, k: number, y = 0): Pose => ({ s: new Spherical(d * k, phi, theta), t: new Vector3(0, y, 0) });
    switch (v) {
      case 'front': return at(0, 1.42, 1); case 'side': return at(Math.PI / 2, 1.45, 1); case 'detail': return at(-.35, 1.3, .5, half * (mats.has('Leather') ? -.2 : .28)); default: return at(.55, 1.28, 1.04);
    }
  };
  const place = ({ s, t }: Pose) => { controls.target.copy(t); cam.position.setFromSpherical(s).add(t); controls.update(); dirty = true; };
  let flight: { from: Pose; to: Pose; at: number } | null = null, view = o.view, k = 1;
  const now = (): Pose => ({ s: new Spherical().setFromVector3(cam.position.clone().sub(controls.target)), t: controls.target.clone() });

  const resize = () => { const w = o.canvas.clientWidth, h = o.canvas.clientHeight; if (!w || !h) return; const old = fit(); shape(); const p = now(); p.s.radius *= fit() / old; place(p); };
  shape(); place(pose(view));
  const ro = new ResizeObserver(resize); ro.observe(o.canvas);
  let seen = true; const io = new IntersectionObserver(([e]) => { seen = !!e?.isIntersecting; }); io.observe(o.canvas);
  const lost = (e: Event) => { e.preventDefault(); o.onLost(); }; o.canvas.addEventListener('webglcontextlost', lost);

  let slow = 0, last = 0;
  gl.setAnimationLoop((t) => {
    if (!seen || document.hidden) { last = 0; return; }
    if (flight) {
      const p = Math.min(1, (t - flight.at) / 900), e = 1 - (1 - p) ** 4, { from, to } = flight;
      let turn = (to.s.theta - from.s.theta) % (2 * Math.PI); if (turn > Math.PI) turn -= 2 * Math.PI; if (turn < -Math.PI) turn += 2 * Math.PI;
      place({ s: new Spherical(from.s.radius + (to.s.radius - from.s.radius) * e, from.s.phi + (to.s.phi - from.s.phi) * e, from.s.theta + turn * e), t: from.t.clone().lerp(to.t, e) });
      if (p === 1) flight = null;
    } else controls.update();
    if (!dirty) { last = 0; return; }
    dirty = false; gl.render(scene, cam);
    if (last && t - last > 40) { if (++slow > 12 && dpr > 1) { dpr = Math.max(1, dpr - .5); gl.setPixelRatio(dpr); resize(); slow = 0; } } last = t;
  });

  const stage: Stage = {
    paint(f) {
      for (const [name, hex] of Object.entries(f.model ?? {})) mats.get(name)?.color.set(hex);
      dirty = true;
    },
    look(v) { controls.autoRotate = false; view = v; k = 1; const to = pose(v); if (o.still) place(to); else flight = { from: now(), to, at: performance.now() }; },
    zoom(d) { k = Math.min(1.25, Math.max(.4, k * d)); controls.autoRotate = false; const to = now(); to.s.radius = Math.min(fit() * 1.3, Math.max(fit() * .38, to.s.radius * d)); if (o.still) place(to); else flight = { from: now(), to, at: performance.now() - 450 }; },
    turn(dx, dy) { controls.autoRotate = false; flight = null; const p = now(); p.s.theta += dx; p.s.phi = Math.min(Math.PI - .35, Math.max(.35, p.s.phi + dy)); place(p); },
    dispose() { gl.setAnimationLoop(null); ro.disconnect(); io.disconnect(); o.canvas.removeEventListener('webglcontextlost', lost); controls.dispose(); root.traverse((n) => { const m = n as Mesh; m.geometry?.dispose(); (m.material as MeshStandardMaterial | undefined)?.dispose(); }); scene.environment?.dispose(); gl.dispose(); },
  };
  stage.paint(o.finish); gl.render(scene, cam); o.onReady();
  return stage;
}
