import * as THREE from 'three';
import { noise } from './glsl';
import { palettes, rgb } from './palettes';
import { buildWorld, type Ctx } from './worlds3d';
import { dwell, journey, pointer, worlds } from '../journey/store';

// Where each world sits in space, and how the camera frames it while you are parked there.
// az/el: angle around the world (radians) · dist: camera distance · x/y: where the world sits on
// screen (-1 left/bottom .. 1 right/top), leaving the other side free for the text.
type Frame = { az: number; el: number; dist: number; x: number; y: number };
type Spot = { pos: [number, number, number]; desk: Frame; phone: Frame };

const LAYOUT: Record<string, Spot> = {
  home: { pos: [0, 0, 0], desk: { az: 0.5, el: 0.16, dist: 215, x: 0, y: 0.55 }, phone: { az: 0.5, el: 0.16, dist: 260, x: 0, y: 0.55 } },
  about: { pos: [280, 70, -460], desk: { az: -0.45, el: 0.12, dist: 130, x: 0.95, y: 0 }, phone: { az: -0.45, el: 0.12, dist: 210, x: 0, y: 0.5 } },
  projects: { pos: [-240, -50, -980], desk: { az: 0.35, el: 0.06, dist: 165, x: -1, y: 0 }, phone: { az: 0.35, el: 0.06, dist: 230, x: 0, y: 0.5 } },
  hobbies: { pos: [320, 90, -1500], desk: { az: -0.65, el: 0.3, dist: 250, x: 0.85, y: 0 }, phone: { az: -0.65, el: 0.3, dist: 360, x: 0, y: 0.45 } },
  dreams: { pos: [-200, 150, -2040], desk: { az: 0.25, el: 0.12, dist: 175, x: -0.9, y: 0 }, phone: { az: 0.25, el: 0.12, dist: 240, x: 0, y: 0.45 } },
  missions: { pos: [260, -90, -2580], desk: { az: -0.35, el: 0.5, dist: 250, x: 0.85, y: 0 }, phone: { az: -0.35, el: 0.5, dist: 340, x: 0, y: 0.45 } },
  contact: { pos: [0, 30, -3100], desk: { az: 0.15, el: 0.1, dist: 145, x: -0.9, y: 0 }, phone: { az: 0.15, el: 0.1, dist: 200, x: 0, y: 0.5 } },
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smoothstep = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

export function startUniverse(canvas: HTMLCanvasElement, opts: { hobbyColors: string[]; onReady: () => void }) {
  const mobile = matchMedia('(max-width: 760px), (pointer: coarse)').matches;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pr = Math.min(window.devicePixelRatio || 1, mobile ? 1.3 : 1.75);
  const ctx: Ctx = { mobile, pr };

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !mobile, alpha: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(pr);
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  renderer.setClearColor(0x04040a, 1);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, 1, 0.5, 12000);

  // ---- sky: a faint nebula on a huge sphere that follows the camera, tinted by the world ahead ----
  const skyMat = new THREE.ShaderMaterial({
    uniforms: { cA: { value: new THREE.Vector3() }, cB: { value: new THREE.Vector3() }, uTime: { value: 0 } },
    vertexShader: /* glsl */ `varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader:
      `#define OCTAVES ${mobile ? 3 : 4}\n` +
      noise +
      /* glsl */ `
      uniform vec3 cA, cB; uniform float uTime; varying vec3 vD;
      void main(){
        float n = fbm(vD * 1.8 + vec3(uTime * 0.004));
        float n2 = fbm(vD * 3.5 - 4.0);
        vec3 col = cA * smoothstep(-0.1, 0.6, n) * 0.22 + cB * pow(max(n2, 0.0), 2.0) * 0.28;
        gl_FragColor = vec4(col, 1.0);
      }`,
    side: THREE.BackSide,
    depthWrite: false,
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(8000, 48, 32), skyMat);
  sky.renderOrder = -2;
  scene.add(sky);

  // ---- stars along the whole route: points at rest, streaks while the camera moves ----
  const N = mobile ? 2600 : 6000;
  const starPos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    starPos[i * 3] = (Math.random() * 2 - 1) * 1100;
    starPos[i * 3 + 1] = (Math.random() * 2 - 1) * 700;
    starPos[i * 3 + 2] = 600 - Math.random() * 4400;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const starSeed = new Float32Array(N).map(() => Math.random());
  starGeo.setAttribute('aSeed', new THREE.BufferAttribute(starSeed, 1));
  const starMat = new THREE.ShaderMaterial({
    uniforms: { uPR: { value: pr }, uTime: { value: 0 } },
    vertexShader: /* glsl */ `
      attribute float aSeed; uniform float uPR, uTime; varying float vA;
      void main(){
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = (0.8 + aSeed * 2.2) * uPR * clamp(500.0 / -mv.z, 0.6, 2.5);
        vA = (0.45 + 0.55 * sin(uTime * (0.6 + aSeed * 2.0) + aSeed * 40.0)) * (0.4 + aSeed * 0.6);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      varying float vA;
      void main(){ float d = length(gl_PointCoord - 0.5); float a = smoothstep(0.5, 0.05, d); gl_FragColor = vec4(vec3(0.92, 0.94, 1.0) * a * vA, 1.0); }`,
    blending: THREE.AdditiveBlending,
    transparent: true,
    depthWrite: false,
  });
  scene.add(new THREE.Points(starGeo, starMat));

  const streakPos = new Float32Array(N * 2 * 3);
  const streakEnd = new Float32Array(N * 2);
  for (let i = 0; i < N; i++) {
    streakPos.set(starPos.subarray(i * 3, i * 3 + 3), i * 6);
    streakPos.set(starPos.subarray(i * 3, i * 3 + 3), i * 6 + 3);
    streakEnd[i * 2 + 1] = 1;
  }
  const streakGeo = new THREE.BufferGeometry();
  streakGeo.setAttribute('position', new THREE.BufferAttribute(streakPos, 3));
  streakGeo.setAttribute('aEnd', new THREE.BufferAttribute(streakEnd, 1));
  const streakMat = new THREE.ShaderMaterial({
    uniforms: { uVel: { value: new THREE.Vector3() }, uAmt: { value: 0 } },
    vertexShader: /* glsl */ `
      attribute float aEnd; uniform vec3 uVel; varying float vA;
      void main(){ vA = 1.0 - aEnd; gl_Position = projectionMatrix * modelViewMatrix * vec4(position + uVel * aEnd, 1.0); }`,
    fragmentShader: /* glsl */ `uniform float uAmt; varying float vA; void main(){ gl_FragColor = vec4(vec3(0.85, 0.9, 1.0) * vA * uAmt, 1.0); }`,
    blending: THREE.AdditiveBlending,
    transparent: true,
    depthWrite: false,
  });
  const streaks = new THREE.LineSegments(streakGeo, streakMat);
  streaks.frustumCulled = false;
  scene.add(streaks);

  // ---- the worlds ----
  const built = worlds.map((w) => {
    const b = buildWorld(w.id, ctx, { hobbyColors: opts.hobbyColors });
    b.group.position.set(...LAYOUT[w.id].pos);
    scene.add(b.group);
    return b;
  });
  const palette = worlds.map((w) => palettes[w.aura]);

  // ---- camera rig ----
  const shot = (k: number, d: number) => {
    const spot = LAYOUT[worlds[k].id];
    const f = mobile ? spot.phone : spot.desk;
    const az = f.az + (d - 0.5) * 0.5;
    const W = new THREE.Vector3(...spot.pos);
    const pos = W.clone().add(new THREE.Vector3(Math.sin(az) * Math.cos(f.el), Math.sin(f.el), Math.cos(az) * Math.cos(f.el)).multiplyScalar(f.dist * (1 - d * 0.08)));
    return { pos, look: W, x: f.x, y: f.y };
  };

  const target = { pos: new THREE.Vector3(), look: new THREE.Vector3(), x: 0, y: 0, fov: 45 };
  const cur = { pos: new THREE.Vector3(), look: new THREE.Vector3(), x: 0, y: 0, fov: 45 };
  const prev = new THREE.Vector3();
  const vel = new THREE.Vector3();
  const tmpA = new THREE.Vector3();
  const tmpB = new THREE.Vector3();

  const aim = () => {
    const j = journey.get();
    const k = Math.min(worlds.length - 1, Math.floor(j));
    const t = j - k;
    if (t < 0.0005 || k === worlds.length - 1) {
      const s = shot(k, dwell.get());
      target.pos.copy(s.pos);
      target.look.copy(s.look);
      target.x = s.x;
      target.y = s.y;
      target.fov = 45;
    } else {
      const a = shot(k, 1);
      const b = shot(k + 1, 0);
      target.pos.lerpVectors(a.pos, b.pos, t);
      target.pos.y += Math.sin(Math.PI * t) * 70;
      target.look.lerpVectors(a.look, b.look, smoothstep(0.05, 0.6, t));
      target.x = lerp(a.x, b.x, smoothstep(0.2, 0.9, t));
      target.y = lerp(a.y, b.y, smoothstep(0.2, 0.9, t));
      target.fov = 45 + Math.sin(Math.PI * t) * 22;
    }
    // sky tint: blend the two nearest worlds' palettes
    const pa = palette[k];
    const pb = palette[Math.min(worlds.length - 1, k + 1)];
    skyMat.uniforms.cA.value.set(...rgb(pa.mid)).lerp(tmpA.set(...rgb(pb.mid)), t);
    skyMat.uniforms.cB.value.set(...rgb(pa.light)).lerp(tmpB.set(...rgb(pb.light)), t);
  };

  aim();
  cur.look.copy(target.look);
  cur.x = target.x;
  cur.y = target.y;
  // Arrive from deep space on first load.
  cur.pos.copy(target.pos).add(reduce ? new THREE.Vector3() : new THREE.Vector3(60, 80, 1400));
  cur.fov = reduce ? 45 : 75;
  prev.copy(cur.pos);

  let w = 0;
  let h = 0;
  const resize = () => {
    w = window.innerWidth;
    h = window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
  };
  resize();
  window.addEventListener('resize', resize);

  let raf = 0;
  let last = performance.now();
  const start = last;
  let first = true;
  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    if (document.hidden) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const t = (now - start) / 1000;

    aim();
    const ease = reduce ? 1 : 1 - Math.exp(-dt * 2.6);
    cur.pos.lerp(target.pos, ease);
    cur.look.lerp(target.look, ease);
    cur.x = lerp(cur.x, target.x, ease);
    cur.y = lerp(cur.y, target.y, ease);
    cur.fov = lerp(cur.fov, target.fov, ease);

    // Pointer parallax: a gentle sway around the current view.
    camera.position.copy(cur.pos);
    camera.position.x += pointer.x.get() * 6;
    camera.position.y -= pointer.y.get() * 4;
    camera.lookAt(cur.look);
    camera.fov = cur.fov;
    camera.setViewOffset(w, h, -cur.x * w * 0.24, cur.y * h * 0.42, w, h);
    camera.updateProjectionMatrix();

    vel.copy(cur.pos).sub(prev).divideScalar(Math.max(dt, 0.001));
    prev.copy(cur.pos);
    const speed = vel.length();
    streakMat.uniforms.uVel.value.copy(vel).multiplyScalar(0.05).clampLength(0, 160);
    streakMat.uniforms.uAmt.value = reduce ? 0 : smoothstep(40, 400, speed) * 0.8;

    sky.position.copy(camera.position);
    skyMat.uniforms.uTime.value = t;
    starMat.uniforms.uTime.value = t;
    for (const b of built) b.tick(t);

    renderer.render(scene, camera);
    if (first) {
      first = false;
      opts.onReady();
    }
  };
  raf = requestAnimationFrame(frame);

  return () => {
    cancelAnimationFrame(raf);
    window.removeEventListener('resize', resize);
    renderer.dispose();
  };
}
