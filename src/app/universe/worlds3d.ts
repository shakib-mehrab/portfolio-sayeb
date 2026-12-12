import * as THREE from 'three';
import { noise } from './glsl';
import { palettes, rgb, type Palette } from './palettes';

export type Ctx = { mobile: boolean; pr: number };
export type Built = { group: THREE.Group; tick: (t: number) => void };

const v3 = (hex: string) => new THREE.Vector3(...rgb(hex));
const octaves = (ctx: Ctx) => `#define OCTAVES ${ctx.mobile ? 3 : 5}\n`;
const rand = (a: number, b: number) => a + Math.random() * (b - a);
const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
const SUN = new THREE.Vector3(-0.6, 0.35, 0.75).normalize();

// ---------- building blocks ----------

// A lit planet surface: domain-warped noise mapped onto the palette, with an optional band pattern
// (gas giants), a soft terminator and a rim of atmosphere light.
function planetMaterial(p: Palette, ctx: Ctx, o: { scale: number; bands: number; warp: number; speed?: number }) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      c0: { value: v3(p.deep) },
      c1: { value: v3(p.mid) },
      c2: { value: v3(p.light) },
      c3: { value: v3(p.glow) },
      uSun: { value: SUN },
      uScale: { value: o.scale },
      uBands: { value: o.bands },
      uWarp: { value: o.warp },
      uSpeed: { value: o.speed ?? 1 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vN; varying vec3 vWN; varying vec3 vWP;
      void main(){
        vN = normal;
        vWN = normalize(mat3(modelMatrix) * normal);
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWP = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }`,
    fragmentShader:
      octaves(ctx) +
      noise +
      /* glsl */ `
      uniform float uTime, uScale, uBands, uWarp, uSpeed;
      uniform vec3 c0, c1, c2, c3, uSun;
      varying vec3 vN; varying vec3 vWN; varying vec3 vWP;
      void main(){
        vec3 q = vN * uScale + vec3(0.0, 0.0, uTime * 0.02 * uSpeed);
        float w = fbm(q + uWarp * vec3(fbm(q * 0.6 + 3.1), fbm(q * 0.6 - 1.7), 0.0));
        float band = uBands > 0.0 ? sin(vN.y * uBands + w * 4.0) : 0.0;
        float m = clamp(0.5 + w * 0.85 + band * 0.3, 0.0, 1.0);
        vec3 col = mix(c0, c1, smoothstep(0.2, 0.62, m));
        col = mix(col, c2, smoothstep(0.66, 0.96, m));
        float lit = smoothstep(-0.25, 0.75, dot(vWN, uSun));
        vec3 V = normalize(cameraPosition - vWP);
        float fres = pow(1.0 - max(dot(V, vWN), 0.0), 2.6);
        col = col * (0.02 + lit * 0.8) + c3 * fres * (0.05 + lit * 0.6);
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
}

// Glow shell around a planet (the classic back-face fresnel halo).
function atmosphere(radius: number, hex: string, strength = 1) {
  return new THREE.Mesh(
    new THREE.SphereGeometry(radius * 1.1, 48, 48),
    new THREE.ShaderMaterial({
      uniforms: { c: { value: v3(hex) }, s: { value: strength } },
      vertexShader: /* glsl */ `
        varying vec3 vN;
        void main(){ vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: /* glsl */ `
        uniform vec3 c; uniform float s; varying vec3 vN;
        void main(){ float i = pow(clamp(0.62 - dot(vN, vec3(0.0, 0.0, 1.0)), 0.0, 1.0), 3.6) * s * 0.75; gl_FragColor = vec4(c * i, 1.0); }`,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthWrite: false,
    }),
  );
}

let glowTex: THREE.Texture | null = null;
function glowTexture() {
  if (glowTex) return glowTex;
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grd.addColorStop(0, 'rgba(255,255,255,1)');
  grd.addColorStop(0.2, 'rgba(255,255,255,0.45)');
  grd.addColorStop(0.5, 'rgba(255,255,255,0.1)');
  grd.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, 128, 128);
  glowTex = new THREE.CanvasTexture(c);
  return glowTex;
}

function glow(hex: string, size: number, opacity: number) {
  const s = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: glowTexture(), color: new THREE.Color(...rgb(hex)), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity }),
  );
  s.scale.set(size, size, 1);
  return s;
}

// Soft round particles (rings, nebulae, galaxies), sized by distance.
export function particleMaterial(ctx: Ctx, maxSize = 300) {
  return new THREE.ShaderMaterial({
    uniforms: { uPR: { value: ctx.pr }, uMax: { value: maxSize } },
    vertexShader: /* glsl */ `
      attribute float aSize; attribute float aAlpha; attribute vec3 aColor;
      uniform float uPR, uMax; varying vec3 vC; varying float vA;
      void main(){
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = min(aSize * uPR * (300.0 / -mv.z), uMax * uPR);
        gl_Position = projectionMatrix * mv;
        vC = aColor; vA = aAlpha;
      }`,
    fragmentShader: /* glsl */ `
      varying vec3 vC; varying float vA;
      void main(){ float d = length(gl_PointCoord - 0.5); float a = smoothstep(0.5, 0.0, d); gl_FragColor = vec4(vC * a * a * vA, 1.0); }`,
    blending: THREE.AdditiveBlending,
    transparent: true,
    depthWrite: false,
  });
}

function particles(ctx: Ctx, n: number, fill: (i: number, p: number[], c: number[]) => { size: number; alpha: number }, maxSize?: number) {
  const pos = new Float32Array(n * 3);
  const col = new Float32Array(n * 3);
  const size = new Float32Array(n);
  const alpha = new Float32Array(n);
  const p = [0, 0, 0];
  const c = [1, 1, 1];
  for (let i = 0; i < n; i++) {
    const r = fill(i, p, c);
    pos.set(p, i * 3);
    col.set(c, i * 3);
    size[i] = r.size;
    alpha[i] = r.alpha;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('aColor', new THREE.BufferAttribute(col, 3));
  g.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
  g.setAttribute('aAlpha', new THREE.BufferAttribute(alpha, 1));
  return new THREE.Points(g, particleMaterial(ctx, maxSize));
}

const mixInto = (out: number[], a: [number, number, number], b: [number, number, number], t: number) => {
  out[0] = a[0] + (b[0] - a[0]) * t;
  out[1] = a[1] + (b[1] - a[1]) * t;
  out[2] = a[2] + (b[2] - a[2]) * t;
};

function particleRing(ctx: Ctx, inner: number, outer: number, count: number, colors: string[], thickness: number) {
  const cs = colors.map(rgb);
  return particles(ctx, ctx.mobile ? Math.round(count * 0.45) : count, (_, p, c) => {
    let r = inner + (outer - inner) * Math.random();
    if (r > inner + (outer - inner) * 0.55 && r < inner + (outer - inner) * 0.62) r += (outer - inner) * 0.08; // a gap, like Saturn's
    const a = Math.random() * Math.PI * 2;
    p[0] = Math.cos(a) * r;
    p[1] = gauss() * thickness;
    p[2] = Math.sin(a) * r;
    const k = (r - inner) / (outer - inner);
    mixInto(c, cs[Math.floor(k * (cs.length - 1))], cs[Math.min(cs.length - 1, Math.floor(k * (cs.length - 1)) + 1)], (k * (cs.length - 1)) % 1);
    return { size: rand(1, 2.8), alpha: rand(0.45, 1) };
  });
}

function sphere(radius: number, mat: THREE.Material, seg = 96) {
  return new THREE.Mesh(new THREE.SphereGeometry(radius, seg, seg), mat);
}

function lighten(hex: string, k: number): string {
  const [r, g, b] = rgb(hex);
  const f = (v: number) => Math.round(Math.min(1, v + (1 - v) * k) * 255).toString(16).padStart(2, '0');
  return `#${f(r)}${f(g)}${f(b)}`;
}
function darken(hex: string, k: number): string {
  const [r, g, b] = rgb(hex);
  const f = (v: number) => Math.round(v * (1 - k) * 255).toString(16).padStart(2, '0');
  return `#${f(r)}${f(g)}${f(b)}`;
}

function moon(radius: number, ctx: Ctx, hex = '#9ca3af') {
  return sphere(radius, planetMaterial({ deep: darken(hex, 0.75), mid: hex, light: lighten(hex, 0.6), glow: lighten(hex, 0.3) }, ctx, { scale: 3, bands: 0, warp: 0.6, speed: 0 }), 48);
}

// ---------- the worlds ----------

// Home base: an indigo planet with a dust ring and one moon.
function home(ctx: Ctx): Built {
  const p = palettes.starlitAbyss;
  const R = 34;
  const group = new THREE.Group();
  const mat = planetMaterial(p, ctx, { scale: 1.5, bands: 0, warp: 1.3 });
  const body = sphere(R, mat);
  const ring = particleRing(ctx, R * 1.5, R * 2.3, 7000, [p.light, p.mid, p.glow], 0.5);
  ring.rotation.set(0.42, 0, 0.18);
  const m = moon(5, ctx);
  group.add(body, atmosphere(R, p.glow, 1.1), ring, m);
  return {
    group,
    tick: (t) => {
      mat.uniforms.uTime.value = t;
      body.rotation.y = t * 0.03;
      ring.rotation.y = t * 0.02;
      m.position.set(Math.cos(t * 0.12) * R * 3, Math.sin(t * 0.12) * R * 0.6, Math.sin(t * 0.12) * R * 3);
    },
  };
}

// Planet Curiosity: banded ice world.
function curiosity(ctx: Ctx): Built {
  const p = palettes.orionDrift;
  const R = 30;
  const group = new THREE.Group();
  const mat = planetMaterial(p, ctx, { scale: 1.8, bands: 11, warp: 0.9 });
  const body = sphere(R, mat);
  body.rotation.z = 0.35;
  const m = moon(3.5, ctx, '#cbd5e1');
  group.add(body, atmosphere(R, p.light, 1.3), m);
  return {
    group,
    tick: (t) => {
      mat.uniforms.uTime.value = t;
      body.rotation.y = t * 0.05;
      m.position.set(Math.cos(t * 0.2 + 2) * R * 2.2, Math.sin(t * 0.2 + 2) * R * 0.9, Math.sin(t * 0.2 + 2) * R * 2.2);
    },
  };
}

// The Ad-Deen star: a boiling surface and a wide corona.
function star(ctx: Ctx): Built {
  const p = palettes.goldenDawn;
  const R = 38;
  const group = new THREE.Group();
  const mat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, c0: { value: v3(p.deep) }, c1: { value: v3(p.mid) }, c2: { value: v3(p.light) }, c3: { value: v3(p.glow) } },
    vertexShader: /* glsl */ `
      varying vec3 vN; varying vec3 vWN; varying vec3 vWP;
      void main(){ vN = normal; vWN = normalize(mat3(modelMatrix) * normal); vec4 wp = modelMatrix * vec4(position, 1.0); vWP = wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp; }`,
    fragmentShader:
      octaves(ctx) +
      noise +
      /* glsl */ `
      uniform float uTime; uniform vec3 c0, c1, c2, c3;
      varying vec3 vN; varying vec3 vWN; varying vec3 vWP;
      void main(){
        float n = fbm(vN * 2.6 + vec3(uTime * 0.06));
        float n2 = fbm(vN * 8.0 - vec3(uTime * 0.1));
        float m = clamp(0.55 + n * 0.7 + n2 * 0.3, 0.0, 1.0);
        vec3 col = mix(c0, c1, smoothstep(0.05, 0.5, m));
        col = mix(col, c2, smoothstep(0.45, 0.82, m));
        col = mix(col, c3, smoothstep(0.82, 1.0, m));
        float mu = max(dot(normalize(cameraPosition - vWP), vWN), 0.0);
        col *= 0.5 + 0.75 * pow(mu, 0.45);
        gl_FragColor = vec4(col * 1.2, 1.0);
      }`,
  });
  const body = sphere(R, mat);
  const corona1 = glow(p.light, R * 5, 0.55);
  const corona2 = glow(p.deep, R * 13, 0.45);
  const flecks = particles(ctx, ctx.mobile ? 600 : 1500, (_, q, c) => {
    const d = new THREE.Vector3(gauss(), gauss(), gauss()).normalize().multiplyScalar(R * (1.05 + Math.pow(Math.random(), 3) * 1.6));
    q[0] = d.x;
    q[1] = d.y;
    q[2] = d.z;
    mixInto(c, rgb(p.light), rgb(p.glow), Math.random());
    return { size: rand(0.6, 2.2), alpha: rand(0.3, 0.9) };
  });
  group.add(corona2, body, corona1, flecks);
  return {
    group,
    tick: (t) => {
      mat.uniforms.uTime.value = t;
      body.rotation.y = t * 0.02;
      flecks.rotation.y = -t * 0.015;
      const pulse = 1 + Math.sin(t * 0.8) * 0.03;
      corona1.scale.set(R * 5 * pulse, R * 5 * pulse, 1);
    },
  };
}

// The Hobby Belt: a gas giant with a wide ring and one small moon per hobby.
function belt(ctx: Ctx, hobbyColors: string[]): Built {
  const p = palettes.galacticBloom;
  const R = 44;
  const group = new THREE.Group();
  const mat = planetMaterial(p, ctx, { scale: 1.1, bands: 16, warp: 1.6 });
  const body = sphere(R, mat);
  const ring = particleRing(ctx, R * 1.45, R * 2.5, 12000, [p.mid, p.light, p.glow, p.mid], 0.8);
  const tilt = new THREE.Group();
  tilt.rotation.set(0.38, 0, -0.22);
  tilt.add(body, atmosphere(R, p.light, 1), ring);
  const moons = hobbyColors.map((c, i) => {
    const m = moon(3 + (i % 3) * 0.8, ctx, c);
    m.userData = { r: R * (3 + i * 0.28), speed: 0.11 - i * 0.008, phase: (i / hobbyColors.length) * Math.PI * 2, tilt: (i % 2 ? 1 : -1) * 0.18 };
    return m;
  });
  group.add(tilt, ...moons);
  return {
    group,
    tick: (t) => {
      mat.uniforms.uTime.value = t;
      body.rotation.y = t * 0.06;
      ring.rotation.y = t * 0.025;
      for (const m of moons) {
        const { r, speed, phase, tilt: k } = m.userData;
        const a = t * speed + phase;
        m.position.set(Math.cos(a) * r, Math.sin(a) * r * k, Math.sin(a) * r);
        m.rotation.y = t * 0.2;
      }
    },
  };
}

// Future Orbit: a dream nebula of soft violet and tangerine clouds with young stars inside.
function nebula(ctx: Ctx): Built {
  const p = palettes.sunsetOrchid;
  const group = new THREE.Group();
  const blobs = Array.from({ length: 7 }, () => ({ c: new THREE.Vector3(gauss() * 45, gauss() * 22, gauss() * 30), s: rand(18, 34) }));
  const cols = [p.deep, p.mid, p.light, p.mid].map(rgb);
  const clouds = particles(
    ctx,
    ctx.mobile ? 2600 : 6500,
    (_, q, c) => {
      const b = blobs[Math.floor(Math.random() * blobs.length)];
      q[0] = b.c.x + gauss() * b.s;
      q[1] = b.c.y + gauss() * b.s * 0.7;
      q[2] = b.c.z + gauss() * b.s;
      const k = Math.min(0.999, Math.max(0, 0.5 + (q[0] - q[1] * 0.6) / 140));
      const f = k * (cols.length - 1);
      mixInto(c, cols[Math.floor(f)], cols[Math.floor(f) + 1], f % 1);
      return { size: rand(14, 46), alpha: rand(0.05, 0.14) };
    },
    260,
  );
  const sparks = particles(ctx, ctx.mobile ? 120 : 260, (_, q, c) => {
    const b = blobs[Math.floor(Math.random() * blobs.length)];
    q[0] = b.c.x + gauss() * b.s * 0.8;
    q[1] = b.c.y + gauss() * b.s * 0.5;
    q[2] = b.c.z + gauss() * b.s * 0.8;
    mixInto(c, rgb(p.glow), [1, 1, 1], Math.random());
    return { size: rand(1.2, 3.6), alpha: 1 };
  });
  const core = glow(p.glow, 60, 0.6);
  core.position.copy(blobs[0].c);
  group.add(clouds, sparks, core);
  return {
    group,
    tick: (t) => {
      group.rotation.y = t * 0.012;
    },
  };
}

// Mission Base: a spiral galaxy in aurora greens.
function galaxy(ctx: Ctx): Built {
  const p = palettes.aurora;
  const group = new THREE.Group();
  const inner = rgb(p.glow);
  const mids = [rgb(p.light), rgb(p.mid)];
  const R = 120;
  const arms = 4;
  const disc = particles(ctx, ctx.mobile ? 6000 : 15000, (i, q, c) => {
    const r = Math.pow(Math.random(), 1.6) * R;
    const branch = ((i % arms) / arms) * Math.PI * 2;
    const spin = r * 0.035;
    const spread = Math.pow(Math.random(), 3) * (Math.random() < 0.5 ? 1 : -1) * 10 * (0.4 + r / R);
    q[0] = Math.cos(branch + spin) * r + spread;
    q[1] = gauss() * 2.5 * (1 - r / R) + spread * 0.2;
    q[2] = Math.sin(branch + spin) * r + spread * 0.8;
    mixInto(c, inner, mids[i % 2], Math.min(1, r / (R * 0.6)));
    return { size: rand(0.8, 2.6), alpha: rand(0.4, 1) };
  });
  const dust = particles(
    ctx,
    ctx.mobile ? 500 : 1200,
    (i, q, c) => {
      const r = Math.pow(Math.random(), 1.2) * R * 0.9;
      const a = Math.random() * Math.PI * 2;
      q[0] = Math.cos(a) * r;
      q[1] = gauss() * 4;
      q[2] = Math.sin(a) * r;
      mixInto(c, rgb(p.mid), rgb(p.light), Math.random());
      return { size: rand(16, 34), alpha: 0.04 };
    },
    200,
  );
  const core = glow(p.glow, 70, 0.9);
  group.add(dust, disc, core);
  group.rotation.set(0.9, 0, 0.25);
  return {
    group,
    tick: (t) => {
      disc.rotation.y = t * 0.02;
      dust.rotation.y = t * 0.02;
    },
  };
}

// Ground Control: a calm teal planet sending out signal rings.
function signal(ctx: Ctx): Built {
  const p = palettes.quietGlow;
  const R = 28;
  const group = new THREE.Group();
  const mat = planetMaterial(p, ctx, { scale: 1.6, bands: 0, warp: 1.1 });
  const body = sphere(R, mat);
  const waves = Array.from({ length: 3 }, () => {
    const m = new THREE.Mesh(
      new THREE.RingGeometry(0.985, 1, 128),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(...rgb(p.light)), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }),
    );
    m.rotation.x = Math.PI / 2 - 0.35;
    return m;
  });
  const sat = glow(p.glow, 6, 1);
  group.add(body, atmosphere(R, p.light, 1.2), ...waves, sat);
  return {
    group,
    tick: (t) => {
      mat.uniforms.uTime.value = t;
      body.rotation.y = t * 0.04;
      waves.forEach((w, i) => {
        const k = (t * 0.12 + i / 3) % 1;
        const s = R * (1.3 + k * 2.8);
        w.scale.set(s, s, s);
        (w.material as THREE.MeshBasicMaterial).opacity = (1 - k) * 0.5;
      });
      const a = t * 0.3;
      sat.position.set(Math.cos(a) * R * 1.8, Math.sin(a * 0.5) * R * 0.4, Math.sin(a) * R * 1.8);
      (sat.material as THREE.SpriteMaterial).opacity = 0.6 + 0.4 * Math.sin(t * 4);
    },
  };
}

export function buildWorld(id: string, ctx: Ctx, extra: { hobbyColors: string[] }): Built {
  switch (id) {
    case 'home':
      return home(ctx);
    case 'about':
      return curiosity(ctx);
    case 'projects':
      return star(ctx);
    case 'hobbies':
      return belt(ctx, extra.hobbyColors);
    case 'dreams':
      return nebula(ctx);
    case 'missions':
      return galaxy(ctx);
    default:
      return signal(ctx);
  }
}
