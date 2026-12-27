// The city of Aurenth. Three thousand years on, the nine lands have grown together into one metropolis.
// This file lays a 64 m street grid over the old terrain, decides which blocks are built and which stayed green,
// and draws the buildings, street furniture and traffic around the player.
import * as E from './engine.js';
import * as AS from './assets.js';
import * as RG from './regions.js';
import { surface } from './textures.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
const THREE = E.THREE, { clamp, smooth, fbm, hash, rng } = E;

export const BLOCK = 64;                       // street to street, metres
export const ROAD = 5.5, WALK = 9;             // half the roadway, and where the sidewalk ends, from a street's centre line
const N = 128, HALF_N = N / 2;                 // the block table covers the whole 8 km world
export const uni = { uNight: { value: 0 }, uTime: { value: 0 }, uWet: { value: 0 }, uBlocks: { value: null } };

// How built-up each district is (0 to 1), and which facades it favours:
// 0 brick, 1 concrete, 2 glass, 3 painted plaster, 4 corrugated steel, 5 sandstone.
const BORO = {
  vale: { built: 0.9, tall: 1, style: [0, 0, 1, 2, 2, 3] }, hrimmark: { built: 0.72, tall: 0.6, style: [0, 1, 4, 4, 2] },
  jotunfell: { built: 0.55, tall: 0.75, style: [1, 1, 1, 2] }, greyfen: { built: 0.5, tall: 0.35, style: [4, 4, 0, 1] },
  kumohara: { built: 0.8, tall: 0.9, style: [2, 1, 3, 3, 2] }, sahrun: { built: 0.72, tall: 0.6, style: [5, 5, 3, 2] },
  tirsidhe: { built: 0.42, tall: 0.45, style: [0, 3, 2] }, quetzal: { built: 0.55, tall: 0.6, style: [3, 1, 5, 2] },
  nagaloka: { built: 0.62, tall: 0.8, style: [3, 3, 2, 1] },
};
const TINT = {
  0: [0x9a5040, 0x7e4436, 0xa8694c, 0x6b4a40, 0xb08a70], 1: [0x9a9a98, 0x86888c, 0xaaa59c, 0x74787c], 2: [0x5f7c92, 0x4a6478, 0x7a909c, 0x5a6a70, 0x3c5262],
  3: [0xd8c8a8, 0xc8a890, 0xa8c0b8, 0xd8a890, 0xc0c8d0, 0xe0d8c8], 4: [0x7a8488, 0x8a5a44, 0x4e6470, 0x6a7a60], 5: [0xc8a878, 0xb89468, 0xd8c094],
};

let H = null, WATER = -5, towns = [], keep = [], shrines = [];
const cells = new Int8Array(N * N).fill(-1);
// Block kinds: 0 open ground (cliffs, shores, small greens), 1 built, 2 a ward's plaza (paved, no buildings), 3 the park round a god's shrine.
// The city covers the whole continent; only slopes too steep to build on, the water's edge and the parks are left.
export function blockAt(i, j) {
  if (i < -HALF_N || j < -HALF_N || i >= HALF_N || j >= HALF_N || !H) return 0;
  const k = (j + HALF_N) * N + i + HALF_N; if (cells[k] >= 0) return cells[k];
  const x0 = i * BLOCK, z0 = j * BLOCK, cx = x0 + 32, cz = z0 + 32; let v = 0, lo = 1e9, hi = -1e9;
  for (const [x, z] of [[cx, cz], [x0, z0], [x0 + BLOCK, z0], [x0, z0 + BLOCK], [x0 + BLOCK, z0 + BLOCK]]) { const y = H(x, z); lo = Math.min(lo, y); hi = Math.max(hi, y); }
  if (lo > WATER + 1.2 && hi - lo < 36 && RG.onLandNow(cx, cz)) {
    const b = BORO[RG.regionKeyAt(cx, cz)], td = townNear(cx, cz), near = 1 - smooth(120, 520, td);
    if (fbm(cx * 0.0042 + 9, cz * 0.0042 - 31, 3) < 0.58 + b.built * 0.2 + near * 0.3) v = 1; // the rest are small greens
  }
  if (v !== 1 && lo < WATER - 2) return (cells[k] = 0);
  if (parkOf(cx, cz)) v = 3;
  if (towns.some(t => Math.abs(t.x - cx) < 32 + 26 && Math.abs(t.z - cz) < 32 + 26)) v = 2;
  return (cells[k] = v);
}
// The shrine whose park a block belongs to: the developers built up to the trees and stopped.
const parkOf = (cx, cz) => { let b = null, bd = 1e9; for (const s of shrines) { const dx = Math.abs(s.x - cx), dz = Math.abs(s.z - cz); if (dx < 80 && dz < 80 && dx + dz < bd) { bd = dx + dz; b = s; } } return b; };
export const parkAt = (x, z) => blockOf(x, z) === 3 ? parkOf(Math.floor(x / BLOCK) * BLOCK + 32, Math.floor(z / BLOCK) * BLOCK + 32) : null;
// On a park's paving or gravel (widened by pad)?
export function onPath(x, z, pad = 0) { const s = parkAt(x, z); if (!s) return false; const dx = x - s.x, dz = z - s.z, d = Math.hypot(dx, dz); return d < 11 + pad || Math.abs(d - 27) < 1.3 + pad || Math.abs(d - 56) < 1.3 + pad || Math.min(Math.abs(dx), Math.abs(dz)) < 1.5 + pad; }
const townNear = (x, z) => { let d = 1e9; for (const t of towns) d = Math.min(d, Math.hypot(t.x - x, t.z - z)); return d; };
export const blockOf = (x, z) => blockAt(Math.floor(x / BLOCK), Math.floor(z / BLOCK));
export const inCity = (x, z) => { const b = blockOf(x, z); return b === 1 || b === 2; };
// Is there a street along the grid line at x (or z), beside this block?
const streetX = (i, j) => blockAt(i - 1, j) === 1 || blockAt(i, j) === 1, streetZ = (i, j) => blockAt(i, j - 1) === 1 || blockAt(i, j) === 1;
// Is there a street along grid line `line` at `a` metres along it? (ax 1: the street runs east-west)
export const streetAlong = (ax, line, a) => { const k = Math.floor(a / BLOCK); return ax ? streetZ(k, line) : streetX(line, k); };
// On a roadway (not the sidewalk)?
export function onStreet(x, z) {
  const i = Math.floor(x / BLOCK), j = Math.floor(z / BLOCK), fx = x - i * BLOCK, fz = z - j * BLOCK;
  return (fx < ROAD && streetX(i, j)) || (BLOCK - fx < ROAD && streetX(i + 1, j)) || (fz < ROAD && streetZ(i, j)) || (BLOCK - fz < ROAD && streetZ(i, j + 1));
}

// Called once every town, road and site is placed.
export function initCity(o) {
  H = o.H; WATER = o.WATER; towns = o.towns; keep = o.keep; shrines = o.shrines || [];
  const d = new Float32Array(N * N * 4); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const k = (j * N + i) * 4, v = blockAt(i - HALF_N, j - HALF_N), s = v === 3 ? parkOf((i - HALF_N) * BLOCK + 32, (j - HALF_N) * BLOCK + 32) : null; d[k] = v; d[k + 1] = s?.x ?? 0; d[k + 2] = s?.z ?? 0; }
  const t = new THREE.DataTexture(d, N, N, THREE.RGBAFormat, THREE.FloatType); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; uni.uBlocks.value = t;
}

// ---------- lots ----------
const clearOf = (x, z, r) => { if (RG.roadD(x, z) < 6.5 + r) return false; for (const s of RG.sitesAt(x, z)) if (Math.hypot(s.x - x, s.z - z) < s.r0 + 3 + r) return false;
  for (const k of keep) if (Math.abs(k.x - x) < k.r + r && Math.abs(k.z - z) < k.r + r && Math.hypot(k.x - x, k.z - z) < k.r + r) return false; return true; };
// The buildings of one block: [{ x, z, w, d, h, y, style, tint, seed }]
const lotCache = new Map();
export function lotsOf(i, j) {
  const key = i * 4096 + j; let L = lotCache.get(key); if (L) return L; L = []; if (lotCache.size > 4000) lotCache.clear(); lotCache.set(key, L);
  if (blockAt(i, j) !== 1) return L;
  const r = rng(i * 92821 + j * 68917 + 7), x0 = i * BLOCK, z0 = j * BLOCK, cx = x0 + 32, cz = z0 + 32, rk = RG.regionKeyAt(cx, cz), B = BORO[rk];
  const nr = 1 - smooth(60, 620, townNear(cx, cz)), cl = fbm(cx * 0.0023 - 77, cz * 0.0023 + 15, 3), down = Math.max(nr * (0.35 + 0.65 * B.tall), smooth(0.54, 0.64, cl) * 0.75), a = WALK + 0.6, S = BLOCK - 2 * a, plan = r();
  // Skyscrapers: every district has a cluster round its centre, with more rising wherever business gathered.
  const sky = r() < 0.015 + down * 0.34;
  const lots = sky ? [[0.5, 0.5, 0.8, 0.8]] : down > 0.45 && plan < 0.42 ? [[0.5, 0.5, 0.86, 0.86]] : plan < 0.7 ? (r() < 0.5 ? [[0.25, 0.5, 0.48, 1], [0.75, 0.5, 0.48, 1]] : [[0.5, 0.25, 1, 0.48], [0.5, 0.75, 1, 0.48]]) : [[0.25, 0.25, 0.48, 0.48], [0.75, 0.25, 0.48, 0.48], [0.25, 0.75, 0.48, 0.48], [0.75, 0.75, 0.48, 0.48]];
  for (const [u, v, fw, fd] of lots) {
    const w = S * fw - r() * 2, d = S * fd - r() * 2, x = x0 + a + S * u, z = z0 + a + S * v, rr = r(), rh = r(), st0 = B.style[Math.floor(r() * B.style.length)], st = sky ? (st0 === 4 || st0 === 0 || st0 === 3 ? (rr < 0.6 ? 2 : 1) : st0) : st0, sd = Math.floor(r() * 1000), tc = r();
    if (rr < 0.07 && !sky) continue; // an empty lot
    let ok = true; for (const [ex, ez] of [[0, 0], [-1, -1], [1, -1], [-1, 1], [1, 1], [0, 1], [0, -1], [1, 0], [-1, 0]]) if (!clearOf(x + ex * w / 2, z + ez * d / 2, 0.5)) { ok = false; break; }
    if (!ok) continue;
    let lo = 1e9; for (const [ex, ez] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) lo = Math.min(lo, H(x + ex * w / 2, z + ez * d / 2)); const mid = H(x, z);
    if (lo < WATER + 0.8) continue;
    const big = Math.min(w, d) > 30, fl = 3.4, h = Math.round((sky ? 110 + (rh * 0.6 + rh * rh * rh * 0.4) * 230 * (0.55 + 0.45 * Math.max(B.tall, down)) : 8 + rh * 14 + down * (20 + rh * rh * (big ? 150 : 70))) / fl) * fl, T = TINT[st];
    const o = { x, z, w, d, h: h + (mid - lo), y: lo - 1.5, g: mid, style: st, tint: T[Math.floor(tc * T.length)], seed: sd, down, sky }; o.tiers = tiersOf(o); L.push(o);
  }
  return L;
}
// The setbacks of a tower, widest first: [{ w, d, top }]. Drawing, walls and rooftops all read these.
function tiersOf(b) {
  const top = b.y + b.h + 1.5, r = rng(b.seed * 77 + 5), at = f => b.y + b.h * f; if (b.h < 45 || Math.min(b.w, b.d) < 18) return [{ w: b.w, d: b.d, top }];
  const k = 0.72 + r() * 0.1, f1 = 0.35 + r() * 0.2, f2 = 0.8 + r() * 0.1, T = (q, t) => ({ w: b.w * q, d: b.d * q, top: t });
  if (!b.sky) return [T(1, at(f1)), T(k, at(f2)), T(k * 0.72, top)];
  const plan = Math.floor(r() * 4), g1 = 0.1 + r() * 0.08; // a slab on a podium, a wedding cake, a needle, or a sheer tower
  if (plan === 0) return [T(1, at(g1)), T(0.7, top)];
  if (plan === 1) return [T(1, at(0.28)), T(0.84, at(0.52)), T(0.68, at(0.76)), T(0.5, at(0.92)), T(0.3, top)];
  if (plan === 2) return [T(1, at(g1)), T(0.66, at(0.6)), T(0.54, at(0.85)), T(0.36, top)];
  return [T(0.86, at(0.94)), T(0.6, top)];
}
// The building standing at a point, if any (r widens it).
export function buildingAt(x, z, r = 0) { const i = Math.floor(x / BLOCK), j = Math.floor(z / BLOCK); if (blockAt(i, j) !== 1) return null; for (const b of lotsOf(i, j)) if (Math.abs(x - b.x) < b.w / 2 + r && Math.abs(z - b.z) < b.d / 2 + r) return b; return null; }
export function solidAt(x, y, z) { const b = buildingAt(x, z); if (!b) return false; const lx = Math.abs(x - b.x), lz = Math.abs(z - b.z); for (const t of b.tiers) if (y < t.top && lx < t.w / 2 && lz < t.d / 2) return true; return false; }
// The roof (or setback) under a point, or -1e9 where there is none.
export function roofAt(x, z) { const b = buildingAt(x, z); if (!b) return -1e9; let y = -1e9; const lx = Math.abs(x - b.x), lz = Math.abs(z - b.z); for (const t of b.tiers) if (lx < t.w / 2 && lz < t.d / 2) y = Math.max(y, t.top); return y; }
// How high the wall in front of a point goes on: the first tier top above y.
export function ledgeAbove(x, y, z) { const b = buildingAt(x, z, 1.2); if (!b) return null; for (const t of b.tiers) if (t.top > y) return t.top; return null; }
// Can a straight line pass between two points without a building in the way?
export function clearLine(a, b) { const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, n = Math.ceil(Math.hypot(dx, dz) / 3); for (let k = 1; k < n; k++) { const t = k / n; if (solidAt(a.x + dx * t, a.y + dy * t, a.z + dz * t)) return false; } return true; }
// Keep walkers out of the walls.
export function pushOut(p, r) { const b = buildingAt(p.x, p.z, r); if (!b) return; const t = p.y == null ? b.tiers[0] : b.tiers.find(t => t.top > p.y + 0.6); if (!t) return; const lx = p.x - b.x, lz = p.z - b.z, hx = t.w / 2 + r, hz = t.d / 2 + r; if (Math.abs(lx) >= hx || Math.abs(lz) >= hz) return; if (hx - Math.abs(lx) < hz - Math.abs(lz)) p.x = b.x + (Math.sign(lx) || 1) * hx; else p.z = b.z + (Math.sign(lz) || 1) * hz; }

// ---------- facades ----------
// One material draws every building: windows, shopfronts, brick and concrete are worked out in the shader from the real
// size of each box, so a 6 m shop and a 150 m tower both get floors of the right height.
function boxGeo() { const g = new THREE.BoxGeometry(1, 1, 1); g.translate(0, 0.5, 0); const b = new THREE.BufferGeometry(); for (const k of ['position', 'normal', 'uv']) b.setAttribute(k, g.attributes[k]); b.setIndex(g.index); return b; }
let facM = null;
export function facadeMaterial() {
  if (facM) return facM;
  const m = facM = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85, metalness: 0, envMapIntensity: 0.9 });
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, uni, { tBrick: { value: surface('brick').map }, tConc: { value: surface('stone').map }, tPlas: { value: surface('plaster').map }, tCorr: { value: surface('thatch').map }, tSand: { value: surface('mudbrick').map } });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
attribute vec3 iDim; attribute vec4 iSty; varying vec3 vLP; varying vec3 vLN; varying vec3 vDim; flat varying vec4 vSty; varying float vGr;`)
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvLP = position * iDim; vLN = normal; vDim = iDim; vSty = iSty;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
uniform float uNight; uniform sampler2D tBrick, tConc, tPlas, tCorr, tSand;
varying vec3 vLP; varying vec3 vLN; varying vec3 vDim; flat varying vec4 vSty;
float gWin; float gLit; vec3 gGlow; float gRgh;
float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float band(float x, float a, float b, float w) { return smoothstep(a - w, a + w, x) * (1.0 - smoothstep(b - w, b + w, x)); }`)
      .replace('#include <map_fragment>', `
{ gWin = 0.0; gLit = 0.0; gGlow = vec3(0.0); gRgh = 0.85;
  int st = int(vSty.x + 0.5); float seed = vSty.y, flag = vSty.z, base = vSty.w;
  bool side = abs(vLN.y) < 0.5; float width = abs(vLN.x) > 0.5 ? vDim.z : vDim.x;
  float u = (abs(vLN.x) > 0.5 ? vLP.z : vLP.x) + width * 0.5, v = vLP.y - base;
  vec2 t = side ? vec2(u, vLP.y) : vLP.xz;
  vec3 wall = st == 0 ? texture2D(tBrick, t * 0.45).rgb : st == 3 ? texture2D(tPlas, t * 0.25).rgb : st == 4 ? texture2D(tCorr, t.yx * 0.4).rgb : st == 5 ? texture2D(tSand, t * 0.35).rgb : texture2D(tConc, t * 0.2).rgb;
  wall *= diffuseColor.rgb * 1.6;
  if (!side) wall = texture2D(tConc, t * 0.2).rgb * (flag > 0.5 && flag < 1.5 ? diffuseColor.rgb : vec3(0.42, 0.42, 0.44));
  else if (flag < 0.5 || flag > 1.5) {
    float side4 = floor(vLN.x * 3.0 + vLN.z * 7.0 + 0.5), bw = st == 2 ? 1.6 : st == 0 ? 2.7 : st == 4 ? 5.0 : 2.3, fh = 3.4, n = max(1.0, floor((width - 0.8) / bw)), gh = 4.2;
    float uu = (u - 0.4) / (width - 0.8) * n; vec2 fw = vec2(fwidth(uu), fwidth(v / fh)) + 1e-4;
    float ground = step(v, gh);
    if (v > gh && u > 0.4 && u < width - 0.4 && v < vDim.y - base - 1.0) {
      float vv = (v - gh) / fh; vec2 id = vec2(floor(uu), floor(vv)), f = vec2(fract(uu), fract(vv));
      vec4 q = st == 2 ? vec4(0.05, 0.95, 0.16, 0.97) : st == 0 ? vec4(0.28, 0.72, 0.24, 0.78) : st == 4 ? vec4(0.2, 0.8, 0.5, 0.82) : st == 5 ? vec4(0.32, 0.68, 0.24, 0.74) : vec4(0.12, 0.88, 0.28, 0.82);
      float far = clamp(max(fw.x, fw.y) * 1.6 - 0.35, 0.0, 1.0), cover = (q.y - q.x) * (q.w - q.z);
      float win = band(f.x, q.x, q.y, fw.x * 0.7) * band(f.y, q.z, q.w, fw.y * 0.7); win = mix(win, cover, far);
      float mull = st == 2 ? 0.0 : band(f.x, 0.485, 0.515, fw.x * 0.5) * (1.0 - far) * step(fw.x, 0.06);
      float hz = h21(id + seed * 0.37 + side4), office = st == 1 || st == 2 ? h21(vec2(id.y, seed)) * 0.35 : 0.0;
      float lit = step(1.0 - (0.34 + office), hz) * mix(1.0, 0.45, far); float cool = h21(vec2(seed, id.y + 3.0));
      vec3 lc = cool > 0.7 ? vec3(0.7, 0.86, 1.0) : cool > 0.64 ? vec3(1.0, 0.45, 0.8) : cool > 0.6 ? vec3(0.35, 1.0, 0.85) : vec3(1.0, 0.72, 0.4);
      float room = 0.55 + 0.45 * h21(id * 1.7 + seed); float shade = 0.65 + 0.35 * smoothstep(q.z, q.w, f.y);
      gWin = win * (1.0 - mull); gLit = lit * uNight * gWin * room * shade; gGlow = lc;
      if (st == 0 || st == 5) wall = mix(wall, wall * 1.35 + 0.03, band(f.x, q.x - 0.05, q.y + 0.05, 0.01) * band(f.y, q.z - 0.07, q.z, 0.01) * (1.0 - far)); // stone sills
      if (st == 1) wall *= 1.0 - 0.25 * band(f.y, 0.0, 0.05, 0.01) * (1.0 - far);
    } else if (v > 0.0 && v <= gh && flag > -0.5) {
      // the ground floor: shopfronts, doors, a lit sign band
      float bays = max(1.0, floor(width / 7.0)), b = u / width * bays, bi = floor(b), bf = fract(b), hs = h21(vec2(bi, seed + side4)); float wm = width / bays;
      float open = step(0.3, hs); if (flag > 1.5) open = 1.0;
      float door = band(bf * wm, wm * 0.5 - 0.6, wm * 0.5 + 0.6, 0.02) * step(v, 2.5), glass = band(bf * wm, 0.35, wm - 0.35, 0.02) * band(v, 0.55, 2.9, 0.02);
      float frame = band(abs(bf * wm - wm * 0.5), 0.6, 0.72, 0.01) * step(v, 2.7);
      wall *= 0.75; float g = max(glass, door) * (1.0 - frame) * open;
      float hue = fract(hs * 7.13); vec3 sign = 0.5 + 0.5 * cos(6.2832 * (hue + vec3(0.0, 0.33, 0.67)));
      gWin = g; gLit = g * (0.25 + 0.45 * uNight) * (0.4 + 0.6 * smoothstep(0.0, 2.6, v)); gGlow = mix(vec3(1.0, 0.8, 0.55), sign, 0.18);
      float sb = band(bf * wm, 0.3, wm - 0.3, 0.02) * band(v, 3.15, 3.85, 0.02) * open; wall = mix(wall, sign * 0.16 + 0.02, sb);
      float tx = band(v, 3.35, 3.65, 0.03) * band(bf * wm, wm * 0.2, wm * 0.8, 0.05) * step(0.35, h21(vec2(floor(bf * wm * 4.0), hs * 91.0))); // lettering, from a distance
      if (sb * tx > 0.1) { gLit = (0.35 + 1.5 * uNight) * tx; gGlow = sign * 1.6; }
      if (open < 0.5) { float sh = band(bf * wm, 0.35, wm - 0.35, 0.02) * band(v, 0.0, 2.9, 0.02); wall = mix(wall, vec3(0.16) * (0.7 + 0.3 * sin(v * 40.0)), sh * step(0.12, hs)); } // rolled-down shutters
    }
    wall *= 0.72 + 0.28 * smoothstep(0.0, 9.0, v); // grime and shade toward the street
    gGlow *= 1.0; if (v < 7.0) gLit += 0.0;
    wall += vec3(1.0, 0.62, 0.3) * wall * uNight * 0.55 * exp(-max(v, 0.0) * 0.28); // street light washing up the walls
  }
  vec3 pane = st == 2 ? diffuseColor.rgb * 0.28 : vec3(0.05, 0.065, 0.08);
  diffuseColor.rgb = mix(wall, pane, gWin); gRgh = mix(st == 2 ? 0.45 : 0.88, 0.1, gWin); }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = gRgh;')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += gGlow * gLit * (1.15 + 0.35 * uNight);');
  };
  m.customProgramCacheKey = () => 'city-facade-1';
  return m;
}
const dummy = new THREE.Object3D(), tcol = new THREE.Color();
function facadeMesh(cap, shadow) {
  const g = boxGeo(); g.setAttribute('iDim', new THREE.InstancedBufferAttribute(new Float32Array(cap * 3), 3)); g.setAttribute('iSty', new THREE.InstancedBufferAttribute(new Float32Array(cap * 4), 4));
  const im = new THREE.InstancedMesh(g, facadeMaterial(), cap); im.count = 0; im.castShadow = shadow; im.receiveShadow = true; im.frustumCulled = false; im.setColorAt(0, tcol.set(0xffffff)); return im;
}
// flag: 0 a building, 1 plain (parapets, rooftop boxes), 2 a town building whose every bay is an open shopfront, -1 windows only
function putBox(im, x, y, z, w, h, d, rot, style, tint, seed, flag, base = 0) {
  if (im.count >= im.instanceMatrix.count) return; const n = im.count++;
  dummy.position.set(x, y, z); dummy.rotation.set(0, rot, 0); dummy.scale.set(w, h, d); dummy.updateMatrix(); im.setMatrixAt(n, dummy.matrix); im.setColorAt(n, tcol.set(tint));
  im.geometry.attributes.iDim.setXYZ(n, w, h, d); im.geometry.attributes.iSty.setXYZW(n, style, seed, flag, base);
}
function flushBox(im) { im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; im.geometry.attributes.iDim.needsUpdate = im.geometry.attributes.iSty.needsUpdate = true; }

// A town building with its shop at street level: used wherever the wards used to have cottages.
const TOWN_STYLE = { vale: 0, norse: 1, frost: 1, desert: 5, eastern: 3, coast: 3, celtic: 0, jungle: 3, fen: 4 };
export const townTop = seed => 5.15 + 3.4 * (1 + Math.floor(rng(seed * 131 + 17)() * 3)); // the roof of the town house grown from this seed
export function townHouse(w, d, style = 'vale', seed = 1) {
  const st = TOWN_STYLE[style] ?? 0, r = rng(seed * 131 + 17), h = 4.6 + 3.4 * (1 + Math.floor(r() * 3)), T = TINT[st], tint = T[Math.floor(r() * T.length)], im = facadeMesh(5, true);
  putBox(im, 0, -1.5, 0, w, h + 1.5, d, 0, st, tint, seed % 1000, 2, 1.5); putBox(im, 0, h, 0, w + 0.3, 0.55, d + 0.3, 0, 1, 0x8a8a88, 1, 1);
  putBox(im, w * 0.2, h + 0.5, -d * 0.15, 1.6, 1.1, 1.2, 0, 1, 0x9aa0a4, 1, 1); putBox(im, -w * 0.25, h + 0.5, d * 0.1, 2, 2.2, 2, 0, st, tint, 1, 1);
  putBox(im, 0, 3.0, d / 2 + 0.55, w * 0.8, 0.12, 1.1, 0, 1, [0x8a2a2a, 0x2a5a4a, 0x2a3a6a, 0x9a6a20][Math.floor(r() * 4)], 1, 1); // awning
  flushBox(im); im.computeBoundingSphere(); im.frustumCulled = true; const g = new THREE.Group(); g.add(im); g.userData.h = h; return g;
}

// ---------- street furniture ----------
const paint = (g, hex) => { const c = new THREE.Color(hex), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.deleteAttribute('uv'); return g.index ? g.toNonIndexed() : g; };
const box = (w, h, d, x, y, z, c) => paint(new THREE.BoxGeometry(w, h, d).translate(x, y, z), c);
function extrude(pts, w, c, bev = 0.06) { const s = new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1]))), g = new THREE.ExtrudeGeometry(s, { depth: w - bev * 2, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 2, curveSegments: 4 }); g.translate(0, 0, -(w / 2 - bev)); g.rotateY(-Math.PI / 2); return paint(g, c); }
// Cars face +z. White parts take the paint colour of each car; the rest keep their own.
export function carGeo(kind = 0) {
  const gl = 0x0c1014, blk = 0x121214, W = kind === 2 ? 2.2 : 1.86, L = kind === 2 ? 3.4 : 2.25, parts = [];
  if (kind === 2) { parts.push(extrude([[-L, 0.35], [L, 0.35], [L, 1.4], [L - 0.35, 2.5], [-L, 2.7]], W, 0xffffff)); parts.push(box(W + 0.02, 0.75, 1.5, 0, 1.85, L - 1.05, gl), box(W - 0.3, 0.8, 0.1, 0, 1.75, L + 0.02, gl)); }
  else if (kind === 1) { parts.push(extrude([[-L, 0.4], [L, 0.4], [L, 0.95], [L - 0.9, 1.12], [-L, 1.12]], W, 0xffffff)); parts.push(extrude([[-L + 0.15, 1.1], [0.95, 1.1], [0.35, 1.78], [-L + 0.35, 1.78]], W - 0.2, gl), box(W - 0.24, 0.08, 2.0, 0, 1.8, -0.85, 0xffffff)); }
  else { parts.push(extrude([[-L, 0.35], [L, 0.35], [L, 0.72], [L - 0.95, 0.9], [-L + 0.15, 0.95]], W, 0xffffff)); parts.push(extrude([[-1.55, 0.9], [1.15, 0.88], [0.45, 1.4], [-0.95, 1.42]], W - 0.24, gl), box(W - 0.34, 0.06, 1.3, 0, 1.43, -0.25, 0xffffff)); }
  const wr = kind === 2 ? 0.42 : 0.34; for (const s of [-1, 1]) for (const z of [L * 0.64, -L * 0.62]) { parts.push(paint(new THREE.CylinderGeometry(wr, wr, 0.24, 14).rotateZ(Math.PI / 2).translate(s * (W / 2 - 0.08), wr, z), blk)); parts.push(paint(new THREE.CylinderGeometry(wr * 0.55, wr * 0.55, 0.26, 8).rotateZ(Math.PI / 2).translate(s * (W / 2 - 0.07), wr, z), 0x9a9a9e)); }
  parts.push(box(W * 0.9, 0.16, 0.1, 0, 0.45, L + 0.05, blk), box(W * 0.9, 0.16, 0.1, 0, 0.45, -L - 0.05, blk));
  return mergeGeometries(parts);
}
export function carLights(kind = 0) { const W = kind === 2 ? 2.2 : 1.86, L = kind === 2 ? 3.45 : 2.3, y = kind === 2 ? 0.95 : 0.72, p = []; for (const s of [-1, 1]) p.push(box(0.36, 0.12, 0.06, s * W * 0.36, y, L, 0xfff2d8), box(0.34, 0.12, 0.06, s * W * 0.37, y + 0.05, -L, 0xff1808)); return mergeGeometries(p); }
const CAR_COL = [0x1a1c20, 0xd8dadc, 0x7a8088, 0x8a1a1a, 0x1a3a6a, 0xd8a818, 0x2a4a38, 0xb8b0a0, 0x3a2a4a];
const CROWN = [0xffd9a0, 0x60d0ff, 0xff70a8, 0xffffff, 0x80ffc0, 0xffb040, 0xa890ff];
let carM = null, lightM = null;
const carMat = () => (carM ??= new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.28, metalness: 0.45, envMapIntensity: 1.1 })), glowMat = () => (lightM ??= new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }));
export function parkedCar(kind = 0, color = 0x7a8088) { const g = new THREE.Group(), m = carMat().clone(); m.color.set(color); m.emissive.set(color).multiplyScalar(0.12); m.envMapIntensity = 1.6; g.add(new THREE.Mesh(carGeo(kind), m)); return g; }
function lampGeo() { const c = 0x2c3034; return mergeGeometries([paint(new THREE.CylinderGeometry(0.07, 0.11, 6.4, 8).translate(0, 3.2, 0), c), paint(new THREE.CylinderGeometry(0.2, 0.24, 0.5, 8).translate(0, 0.25, 0), c), box(1.7, 0.09, 0.09, 0.8, 6.35, 0, c), box(0.7, 0.12, 0.26, 1.5, 6.33, 0, c)]); }
const lampHead = () => box(0.58, 0.05, 0.2, 1.5, 6.25, 0, 0xffd8a0);
function signalGeo() { const c = 0x22262a; return mergeGeometries([paint(new THREE.CylinderGeometry(0.08, 0.1, 5.4, 8).translate(0, 2.7, 0), c), box(4.2, 0.1, 0.1, 2.1, 5.3, 0, c), box(0.36, 1.0, 0.3, 4.1, 4.95, 0, 0x101214), box(0.36, 1.0, 0.3, 0.05, 3.0, 0.2, 0x101214)]); }
const signalLights = () => { const p = []; [[0xff2010, 0.3], [0xffa010, 0], [0x20ff70, -0.3]].forEach(([c, dy], i) => { if (i === 1) return; p.push(box(0.2, 0.2, 0.04, 4.1, 4.95 + dy, i ? -0.17 : 0.17, c)); }); return mergeGeometries(p); };
function hydrantGeo() { const a = AS.asset('fire_hydrant'); return a ? null : paint(new THREE.CylinderGeometry(0.14, 0.17, 0.75, 10).translate(0, 0.37, 0), 0xb02a1a); }
function railGeo() { const c = 0x1c2422, p = [box(4, 0.05, 0.05, 0, 0.62, 0, c), box(4, 0.04, 0.04, 0, 0.2, 0, c)]; for (let k = 0; k < 11; k++) p.push(box(0.03, 0.75, 0.03, -2 + k * 0.4, 0.3, 0, c)); return mergeGeometries(p); }
const gateGeo = () => mergeGeometries([box(0.8, 2.9, 0.8, 0, 1.25, 0, 0x9c968a), box(1.0, 0.2, 1.0, 0, 2.75, 0, 0xb0aa9c), box(1.0, 0.7, 1.0, 0, 0.1, 0, 0x857f74)]), gateGlow = () => paint(new THREE.SphereGeometry(0.24, 12, 8).translate(0, 3.06, 0), 0xffe0b0);
const lantGeo = () => mergeGeometries([paint(new THREE.CylinderGeometry(0.05, 0.08, 3.3, 8).translate(0, 1.65, 0), 0x1c2422), paint(new THREE.CylinderGeometry(0.05, 0.26, 0.22, 8).translate(0, 3.78, 0), 0x1c2422), paint(new THREE.CylinderGeometry(0.16, 0.2, 0.35, 8).translate(0, 0.17, 0), 0x1c2422)]), lantGlow = () => paint(new THREE.SphereGeometry(0.19, 10, 8).translate(0, 3.5, 0), 0xffd8a0);
const benchG = () => mergeGeometries([box(1.7, 0.07, 0.45, 0, 0.46, 0, 0x7a5638), box(1.7, 0.4, 0.06, 0, 0.78, -0.22, 0x7a5638), box(0.08, 0.46, 0.42, -0.7, 0.23, 0, 0x26282c), box(0.08, 0.46, 0.42, 0.7, 0.23, 0, 0x26282c)]);
const shelterG = () => mergeGeometries([box(3.6, 0.1, 1.5, 0, 2.5, 0, 0x2a2e34), box(0.08, 2.5, 0.08, -1.7, 1.25, 0.6, 0x2a2e34), box(0.08, 2.5, 0.08, 1.7, 1.25, 0.6, 0x2a2e34), box(3.5, 1.7, 0.05, 0, 1.4, -0.7, 0x5a7078), box(3, 0.08, 0.4, 0, 0.5, -0.45, 0x8a8e92)]);

// Neon: signs hung on the fronts and billboards on the roofs, all from one painted atlas of made-up brands.
const SIGNS = [['HOTEL', '#ff4a7a'], ['NOODLES', '#ffb030'], ['PAWN', '#ffe050'], ['ARMS', '#ff5a30'], ['24 HRS', '#40e0ff'], ['OPEN', '#60ff90'], ['RUNES', '#b080ff'], ['BAR', '#ff70d0'], ['ALCHEMY', '#50ffb0'], ['DINER', '#ff8040'], ['CASINO', '#ffd040'], ['TATTOO', '#ff4040'], ['CURSES LIFTED', '#c0a0ff'], ['GOLDEN FLEECE', '#ffd060'], ['UNDERLINE', '#50c0ff'], ['MIDAS BANK', '#ffe8a0']];
let signT = null;
function signTex() {
  if (signT) return signT; const c = document.createElement('canvas'); c.width = 1024; c.height = 1024; const x = c.getContext('2d'); x.fillStyle = '#05060a'; x.fillRect(0, 0, 1024, 1024); x.textAlign = 'center'; x.textBaseline = 'middle';
  SIGNS.forEach(([s, col], i) => { const y = i * 64; x.fillStyle = '#0a0c14'; x.fillRect(2, y + 2, 1020, 60); x.strokeStyle = col; x.lineWidth = 4; x.strokeRect(8, y + 8, 1008, 48); x.shadowColor = col; x.shadowBlur = 14; x.fillStyle = col; x.font = '700 42px "Barlow Condensed","Arial Narrow",sans-serif'; const wd = x.measureText(s).width; x.save(); x.translate(512, y + 34); x.scale(Math.min(2.2, 940 / wd), 1); x.fillText(s, 0, 0); x.fillStyle = '#fff'; x.globalAlpha = 0.55; x.fillText(s, 0, 0); x.restore(); x.shadowBlur = 0; });
  signT = new THREE.CanvasTexture(c); signT.colorSpace = THREE.SRGBColorSpace; signT.anisotropy = 4; return signT;
}
function signMesh(cap) {
  const g = new THREE.BoxGeometry(1, 1, 1), b = new THREE.BufferGeometry(); for (const k of ['position', 'normal', 'uv']) b.setAttribute(k, g.attributes[k]); b.setIndex(g.index); b.setAttribute('iRow', new THREE.InstancedBufferAttribute(new Float32Array(cap), 1));
  const m = new THREE.MeshBasicMaterial({ map: signTex() }); m.onBeforeCompile = sh => { sh.uniforms.uNight = uni.uNight; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float iRow; varying float vFace;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvMapUv = vec2(uv.x, (15.0 - iRow + uv.y) / 16.0); vFace = abs(normal.z);'); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vFace; uniform float uNight;').replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb *= vFace > 0.5 ? 0.75 + 1.0 * uNight : 0.05;'); };
  m.customProgramCacheKey = () => 'city-sign'; const im = new THREE.InstancedMesh(b, m, cap); im.count = 0; im.frustumCulled = false; return im;
}
function putSign(im, x, y, z, w, h, rot, row, vertical) { if (im.count >= im.instanceMatrix.count) return; const n = im.count++; dummy.position.set(x, y, z); dummy.rotation.set(0, rot, vertical ? Math.PI / 2 : 0, 'YXZ'); dummy.scale.set(w, h, 0.18); dummy.updateMatrix(); im.setMatrixAt(n, dummy.matrix); im.geometry.attributes.iRow.setX(n, row); }
// A single lit sign with its own words, for shops, stations and dungeon doors.
export function neonSign(text, color = '#50c0ff', w = 3) { const c = document.createElement('canvas'); c.width = 512; c.height = 96; const x = c.getContext('2d'); x.fillStyle = '#080a10'; x.fillRect(0, 0, 512, 96); x.strokeStyle = color; x.lineWidth = 5; x.strokeRect(6, 6, 500, 84); x.font = '700 58px "Barlow Condensed","Arial Narrow",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.shadowColor = color; x.shadowBlur = 12; x.fillStyle = color; const s = Math.min(1.5, 470 / x.measureText(text).width); x.translate(256, 51); x.scale(s, 1); x.fillText(text, 0, 0); x.fillStyle = 'rgba(255,255,255,.6)'; x.fillText(text, 0, 0);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const g = new THREE.BufferGeometry().copy(new THREE.PlaneGeometry(w, w * 96 / 512)), m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide })); m.material.color.setScalar(1.25); return m; }

// ---------- the pool drawn around the player ----------
export function makeCity(scene, { touch = false } = {}) {
  const near = facadeMesh(touch ? 1600 : 3600, true), far = facadeMesh(touch ? 6000 : 13000, false), signs = signMesh(700), group = new THREE.Group(); group.add(near, far, signs);
  const inst = (g, m, cap, sh = true) => { const im = new THREE.InstancedMesh(g, m, cap); im.count = 0; im.frustumCulled = false; im.castShadow = sh; im.receiveShadow = true; group.add(im); return im; };
  const furn = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, metalness: 0.3 });
  const lamp = inst(lampGeo(), furn, 900), lampH = inst(lampHead(), glowMat(), 900, false), sig = inst(signalGeo(), furn, 160), sigL = inst(signalLights(), glowMat(), 160, false), bench = inst(benchG(), furn, 260), shel = inst(shelterG(), furn, 60), beacon = inst(new THREE.BoxGeometry(0.7, 0.7, 0.7), new THREE.MeshBasicMaterial({ color: 0xff2414, toneMapped: false }), 900, false), crown = inst(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: 0xffffff }), 2400, false), rail = inst(railGeo(), furn, 420), gate = inst(gateGeo(), furn, 48), globe = inst(gateGlow(), glowMat(), 48, false), lant = inst(lantGeo(), furn, 160), lantH = inst(lantGlow(), glowMat(), 160, false); crown.setColorAt(0, tcol.set(0xffffff));
  const cars = [0, 1, 2].map(k => { const b = inst(carGeo(k), carMat(), 220), l = inst(carLights(k), glowMat(), 220, false); b.setColorAt(0, tcol.set(0xffffff)); return { b, l, fixed: 0 }; });
  const prop = (n, size, cap) => { const a = AS.asset(n); if (!a) return null; const im = inst(a.geo, a.mat, cap); im.userData.s = size / Math.max(a.size.x, a.size.y, a.size.z); return im; };
  const hyd = prop('fire_hydrant', 0.95, 160), can = prop('metal_trash_can', 1.0, 200), bag = prop('trashbag', 0.8, 200), cov = prop('covered_car', 4.4, 60);
  scene.add(group);
  const put = (im, x, y, z, rot, s = 1, color = null) => { if (!im || im.count >= im.instanceMatrix.count) return; const n = im.count++; dummy.position.set(x, y, z); dummy.rotation.set(0, rot, 0); dummy.scale.setScalar(s * (im.userData.s ?? 1)); dummy.updateMatrix(); im.setMatrixAt(n, dummy.matrix); if (color != null) im.setColorAt(n, tcol.set(color)); };
  const all = [beacon, crown, rail, gate, globe, lant, lantH, lamp, lampH, sig, sigL, bench, shel, hyd, can, bag, cov, ...cars.flatMap(c => [c.b, c.l])].filter(Boolean);
  const upd = im => { im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; };
  const free = (x, z) => RG.roadD(x, z) > 6 && !RG.sitesAt(x, z).some(s => Math.hypot(s.x - x, s.z - z) < s.r0 + 2);
  let solids = [], parked = []; const taken = new Set(); // parked cars and lamp posts near the player
  // A shrine's park: lanterns and benches along the walks, a low rail to the street, gateposts where the walks meet it.
  function furnishPark(i, j) {
    const x0 = i * BLOCK, z0 = j * BLOCK, s = parkAt(x0 + 32, z0 + 32); if (!s) return; const mine = (x, z) => x >= x0 && x < x0 + BLOCK && z >= z0 && z < z0 + BLOCK && H(x, z) > WATER + 0.4 && RG.roadD(x, z) > 6;
    for (const [R, n] of [[24.6, 8], [58.6, 16]]) for (let k = 0; k < n; k++) { const a = (k + 0.5) / n * Math.PI * 2, x = s.x + Math.sin(a) * R, z = s.z + Math.cos(a) * R; if (mine(x, z)) { put(lant, x, H(x, z), z, a); put(lantH, x, H(x, z), z, a); solids.push([x, z, 0.14]); }
      const b = a + 0.22, X = s.x + Math.sin(b) * (R + (R < 30 ? 5 : -5)), Z = s.z + Math.cos(b) * (R + (R < 30 ? 5 : -5)); if (mine(X, Z)) put(bench, X, H(X, Z), Z, b + Math.PI); }
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { if (blockAt(i + dx, j + dz) === 3) continue; const street = blockAt(i + dx, j + dz) === 1, off = street ? 32 - WALK - 0.6 : 31.4;
      for (let k = 0; k < 16; k++) { const al = -30 + k * 4, x = x0 + 32 + (dx ? dx * off : al), z = z0 + 32 + (dz ? dz * off : al), c = dx ? z - s.z : x - s.x; if (Math.abs(c) < 5 || !mine(x, z)) continue; if ((dx ? streetZ(i, j) && al < -21 || streetZ(i, j + 1) && al > 21 : streetX(i, j) && al < -21 || streetX(i + 1, j) && al > 21) && !street) continue; put(rail, x, H(x, z), z, dx ? Math.PI / 2 : 0); }
      for (const q of [-3.2, 3.2]) { const x = dx ? x0 + 32 + dx * off : s.x + q, z = dz ? z0 + 32 + dz * off : s.z + q; if (mine(x, z)) { put(gate, x, H(x, z), z, 0); put(globe, x, H(x, z), z, 0); solids.push([x, z, 0.45]); } } }
  }
  function furnish(i, j) { // the streets along the west and north side of a block, and its two frontages
    const r = rng(i * 7349 + j * 9151 + 3), x0 = i * BLOCK, z0 = j * BLOCK, sx = streetX(i, j), sz = streetZ(i, j); if (blockAt(i, j) === 3) furnishPark(i, j);
    if (sx && sz && streetX(i, j - 1) && streetZ(i - 1, j)) for (const [a, b, ro] of [[1, 1, Math.PI], [-1, -1, 0]]) { const x = x0 + a * 6.6, z = z0 + b * 6.6; if (free(x, z)) { const y = H(x, z); put(sig, x, y, z, ro); put(sigL, x, y, z, ro); } }
    for (const ax of [0, 1]) { if (!(ax ? sz : sx)) continue; const at = (along, off) => ax ? [x0 + along, z0 + off] : [x0 + off, z0 + along];
      for (let k = 0; k < 2; k++) for (const s of [-1, 1]) { const [x, z] = at(16 + k * 32 + (s > 0 ? 0 : 8), s * 6.4); if (!free(x, z)) continue; const y = H(x, z), ro = ax ? (s > 0 ? Math.PI / 2 : -Math.PI / 2) : (s > 0 ? Math.PI : 0); put(lamp, x, y, z, ro); put(lampH, x, y, z, ro); solids.push([x, z, 0.16]); }
      for (let k = 0; k < 7; k++) for (const s of [-1, 1]) { const q = r(), c = r(), t = r(); if (q > 0.3) continue; const [x, z] = at(12 + k * 6.4, s * 4.45); if (!free(x, z) || taken.has(Math.round(x) + ',' + Math.round(z))) continue; const y = H(x, z), ro = (ax ? Math.PI / 2 : 0) + (s > 0 ? Math.PI : 0), kd = t < 0.62 ? 0 : t < 0.93 ? 1 : 2;
        if (q < 0.02 && cov) { put(cov, x, y, z, ro + Math.PI / 2 * 0); } else { const col = CAR_COL[Math.floor(c * CAR_COL.length)]; put(cars[kd].b, x, y, z, ro, 1, col); parked.push({ x, z, ro, kd, col, q: c }); }
        for (const o of [-1.2, 1.2]) { const [cx, cz] = ax ? [x + o, z] : [x, z + o]; solids.push([cx, cz, 1.05]); } }
      for (const s of [-1, 1]) { const q = r(), al = 14 + r() * 36, [x, z] = at(al, s * 7.4); if (!free(x, z)) continue; const y = H(x, z), ro = ax ? (s > 0 ? Math.PI : 0) : (s > 0 ? -Math.PI / 2 : Math.PI / 2); if (q < 0.25) put(bench, x, y, z, ro); else if (q < 0.45) put(can, x, y, z, ro); else if (q < 0.6) put(hyd, x, y, z, ro); else if (q < 0.75) { put(bag, x, y, z, ro); put(bag, x + 0.6, y, z + 0.3, ro + 1); } else if (q < 0.82) { put(shel, x, y, z, ro); } }
    }
  }
  function tower(im, b, rich) {
    const r = rng(b.seed * 77 + 9), base = b.g - b.y, n = b.tiers.length; let y = b.y;
    b.tiers.forEach((t, k) => { putBox(im, b.x, y, b.z, t.w, t.top - y, t.d, 0, b.style, b.tint, b.seed + k, k ? -1 : 0, k ? 0 : base); y = t.top; if (rich) putBox(im, b.x, t.top - 0.05, b.z, t.w + 0.4, 0.75, t.d + 0.4, 0, 1, b.tint, 1, 1); });
    if (b.sky || (n > 1 && r() < 0.5)) { const s = b.sky ? 14 + r() * 34 : 10 + r() * 12, q = b.sky ? 1.3 : 0.5; putBox(im, b.x, y, b.z, q, s * 0.55, q, 0, 1, 0x60646a, 1, 1); putBox(im, b.x, y + s * 0.55, b.z, q * 0.4, s * 0.45, q * 0.4, 0, 1, 0x60646a, 1, 1); put(beacon, b.x, y + s, b.z, 0, b.sky ? 1.6 : 1); }
    if (b.sky) { const c = b.tiers[n - 1], col = CROWN[Math.floor(r() * CROWN.length)]; for (const [dx, dz, w, d] of [[0, 1, 1, 0], [0, -1, 1, 0], [1, 0, 0, 1], [-1, 0, 0, 1]]) { dummy.position.set(b.x + dx * (c.w / 2 + 0.2), c.top - 2.2, b.z + dz * (c.d / 2 + 0.2)); dummy.rotation.set(0, 0, 0); dummy.scale.set(w ? c.w + 0.4 : 0.35, 0.9, d ? c.d + 0.4 : 0.35); dummy.updateMatrix(); if (crown.count < crown.instanceMatrix.count) { crown.setMatrixAt(crown.count, dummy.matrix); crown.setColorAt(crown.count++, tcol.set(col)); } } }
    if (!rich) return; const top = b.y + b.h + 1.5;
    if (b.h < 45) for (let k = 0; k < 3; k++) putBox(im, b.x + (r() - 0.5) * b.w * 0.6, top, b.z + (r() - 0.5) * b.d * 0.6, 1.5 + r() * 2.5, 1 + r() * 2.2, 1.5 + r() * 2, 0, 1, 0x8a8e92, 1, 1);
    const f = Math.floor(r() * 4), fx = [1, -1, 0, 0][f], fz = [0, 0, 1, -1][f], ro = Math.atan2(fx, fz);
    if (r() < 0.3 + b.down * 0.6) { const L = 5 + r() * 5, tw = fx ? b.d : b.w, off = (r() - 0.5) * tw * 0.7; putSign(signs, b.x + fx * (b.w / 2 + 0.8) + (fz ? off : 0), b.g + 6.5 + L / 2, b.z + fz * (b.d / 2 + 0.8) + (fx ? off : 0), L, 1.15, ro + Math.PI / 2, Math.floor(r() * 16), true); }
    if (b.h < 40 && r() < b.down * 0.4) putSign(signs, b.x + fx * b.w * 0.35, top + 3.2, b.z + fz * b.d * 0.35, Math.min(14, (fx ? b.d : b.w) * 0.8), 4, ro, Math.floor(r() * 16), false);
  }
  let bi = 1e9, bj = 1e9, traffic = [], vis = true;
  const VIEW = touch ? 9 : 15, RICH = touch ? 3 : 5, FUR = touch ? 2 : 4;
  const api = {
    group, get solids() { return solids; },
    setVisible(v) { if (v !== vis) { vis = v; group.visible = v; } },
    update(px, pz) {
      const i0 = Math.floor(px / BLOCK), j0 = Math.floor(pz / BLOCK); if (i0 === bi && j0 === bj) return; bi = i0; bj = j0;
      near.count = far.count = signs.count = 0; for (const im of all) im.count = 0; solids = []; parked = [];
      for (let j = -VIEW; j <= VIEW; j++) for (let i = -VIEW; i <= VIEW; i++) { const d = Math.max(Math.abs(i), Math.abs(j)); if (i * i + j * j > VIEW * VIEW + 2) continue; for (const b of lotsOf(i0 + i, j0 + j)) tower(d <= RICH ? near : far, b, d <= RICH); if (d <= FUR) furnish(i0 + i, j0 + j); }
      for (const c of cars) c.fixed = c.b.count;
      flushBox(near); flushBox(far); signs.instanceMatrix.needsUpdate = true; signs.geometry.attributes.iRow.needsUpdate = true; for (const im of all) upd(im);
    },
    // Moving traffic on the grid streets. `blocked(x, z)` says whether someone is standing in the way.
    drive(dt, px, pz, blocked) {
      const MAX = touch ? 14 : 34, R = 190;
      if (traffic.length < MAX) { const ax = Math.random() < 0.5 ? 0 : 1, s = Math.random() < 0.5 ? -1 : 1, line = Math.round((ax ? pz : px) / BLOCK + (Math.random() * 5 - 2.5)) * BLOCK, along = (ax ? px : pz) + (Math.random() * 2 - 1) * R; if (Math.hypot((ax ? px : pz) - along, (ax ? pz : px) - line) > 60 || !traffic.warm) traffic.push({ ax, s, line, a: along, v: 0, top: 8 + Math.random() * 5, kind: Math.random() < 0.7 ? 0 : Math.random() < 0.7 ? 1 : 2, col: CAR_COL[Math.floor(Math.random() * CAR_COL.length)] }); if (traffic.length >= MAX) traffic.warm = 1; }
      for (const c of cars) { c.b.count = c.fixed; c.l.count = 0; }
      for (let n = traffic.length - 1; n >= 0; n--) { const c = traffic[n], off = c.ax ? c.s * 1.75 : -c.s * 1.75, at = a => c.ax ? [a, c.line + off] : [c.line + off, a]; // keep to the right
        const ok = a => { const [x, z] = at(a), i = Math.floor(x / BLOCK), j = Math.floor(z / BLOCK), li = Math.round(c.line / BLOCK); return (c.ax ? streetZ(i, li) : streetX(li, j)) && free(x, z); };
        if (!ok(c.a) || Math.hypot((c.ax ? px : pz) - c.a, (c.ax ? pz : px) - c.line) > R + 30) { traffic.splice(n, 1); continue; }
        let go = ok(c.a + c.s * 9); for (const d of [4, 6.5, 9]) { const [x, z] = at(c.a + c.s * d); if (blocked(x, z, 1.7)) go = false; }
        for (const o of traffic) if (o !== c && o.ax === c.ax && o.line === c.line && o.s === c.s) { const g = (o.a - c.a) * c.s; if (g > 0 && g < 9) go = false; }
        c.v += ((go ? c.top : 0) - c.v) * Math.min(1, dt * (go ? 0.8 : 5)); c.a += c.s * c.v * dt; if (!go && !ok(c.a + c.s * 9)) { c.stuck = (c.stuck || 0) + dt; if (c.stuck > 3) { traffic.splice(n, 1); continue; } }
        const [x, z] = at(c.a), C = cars[c.kind], y = H(x, z), [x2, z2] = at(c.a + c.s * 2), y2 = H(x2, z2); if (C.b.count >= C.b.instanceMatrix.count) continue;
        c.x = x; c.z = z; const k = C.b.count++; dummy.position.set(x, y, z); dummy.rotation.set(-Math.atan2(y2 - y, 2), c.ax ? (c.s > 0 ? Math.PI / 2 : -Math.PI / 2) : (c.s > 0 ? 0 : Math.PI), 0, 'YXZ'); dummy.scale.setScalar(1); dummy.updateMatrix(); C.b.setMatrixAt(k, dummy.matrix); C.b.setColorAt(k, tcol.set(c.col)); C.l.setMatrixAt(C.l.count++, dummy.matrix); }
      for (const c of cars) { upd(c.b); upd(c.l); }
    },
    get traffic() { return traffic; },
    // The parked car within reach, and taking it off the kerb for good.
    parkedNear(x, z, r) { let b = null, bd = r; for (const p of parked) { const d = Math.hypot(p.x - x, p.z - z); if (d < bd) { bd = d; b = p; } } return b; },
    take(p) { taken.add(Math.round(p.x) + ',' + Math.round(p.z)); if (taken.size > 300) taken.delete(taken.values().next().value); bi = 1e9; },
    // Push a walker off parked and moving cars and lamp posts.
    push(p, r) { for (const [x, z, sr] of solids) { const dx = p.x - x, dz = p.z - z; if (Math.abs(dx) > sr + r || Math.abs(dz) > sr + r) continue; const d = Math.hypot(dx, dz); if (d < sr + r && d > 1e-4) { p.x = x + dx / d * (sr + r); p.z = z + dz / d * (sr + r); } }
      for (const c of traffic) { if (c.x == null) continue; for (const o of [-1.3, 1.3]) { const x = c.x + (c.ax ? o : 0), z = c.z + (c.ax ? 0 : o), dx = p.x - x, dz = p.z - z, d = Math.hypot(dx, dz), m = 1.05 + r; if (d < m && d > 1e-4) { p.x = x + dx / d * m; p.z = z + dz / d * m; } } } },
  };
  return api;
}

// GLSL for the terrain: streets, sidewalks, crossings and paved lots drawn on the ground of built blocks.
export const GROUND_GLSL = `
uniform sampler2D uBlocks; uniform float uNight, uWet, uTime; varying float vRd;
float blk(vec2 b) { return texture2D(uBlocks, (b + 64.5) / 128.0).r; }
float bnd(float x, float a, float b, float w) { return smoothstep(a - w, a + w, x) * (1.0 - smoothstep(b - w, b + w, x)); }
float rh(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float rn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(rh(i), rh(i + vec2(1, 0)), f.x), mix(rh(i + vec2(0, 1)), rh(i + 1.0), f.x), f.y); }
// Rain on the streets: what a wet road would mirror is worked out from the street plan (lit windows, shop signs and lamps
// along both sides), not from a second drawing of the scene. lat is metres from the middle of the street, al along it.
vec3 mirrored(float lat, float al, vec2 blkL, bool alongZ, vec3 V, float wob) {
  float rl = alongZ ? V.x : V.z, ra = alongZ ? V.z : V.x, up = max(-V.y, 0.004); vec3 c = vec3(0.0);
  float sd = rl < 0.0 ? -1.0 : 1.0, t = (sd * 11.0 - lat) / (sd * max(abs(rl), 0.002)), h = t * up, a = al + ra * t + wob * 0.8;
  if (h < 46.0 && t < 260.0) { float cell = floor(a / 64.0), e = a - cell * 64.0; e = min(e, 64.0 - e); vec2 nb = alongZ ? vec2(blkL.x + (sd < 0.0 ? -1.0 : 0.0), cell) : vec2(cell, blkL.y + (sd < 0.0 ? -1.0 : 0.0)); float m = blk(nb);
    if (m > 0.6 && m < 2.5 && e > 10.0) { vec2 id = vec2(floor(a / 2.6), floor(h / 3.4)), f = vec2(fract(a / 2.6), fract(h / 3.4)); float z = rh(id + nb * 7.3), w = smoothstep(0.02, 0.3, f.x) * (1.0 - smoothstep(0.7, 0.98, f.x)) * smoothstep(0.0, 0.3, f.y) * (1.0 - smoothstep(0.7, 1.0, f.y));
      vec3 warm = z > 0.93 ? vec3(0.4, 0.75, 1.0) : vec3(1.0, 0.68, 0.36); c += warm * step(0.66, z) * w * 0.8 * step(4.0, h);
      float shop = floor(a / 7.0), hu = rh(vec2(shop, nb.x + nb.y * 3.0)), sf = fract(a / 7.0); vec3 neon = vec3(0.45, 0.32, 0.2) + 0.26 * cos(6.2832 * (hu * 5.13 + vec3(0.0, 0.33, 0.67)));
      c += (neon * 2.6 * exp(-(h - 3.6) * (h - 3.6) * 0.5) + vec3(1.0, 0.75, 0.45) * 0.5 * step(h, 3.0)) * step(0.3, hu) * smoothstep(0.03, 0.2, sf) * (1.0 - smoothstep(0.8, 0.97, sf)); }
    c *= exp(-t * 0.009); }
  float tl = 6.25 / up; if (tl < 260.0) { vec2 p = vec2(lat + rl * tl + wob * 0.6, al + ra * tl), g = vec2(p.x < 0.0 ? -4.3 : 4.3, floor(p.y / 32.0) * 32.0 + 16.0), d = p - g, dir = normalize(vec2(rl, ra) + 1e-5); float pr = d.x * dir.y - d.y * dir.x, pa = dot(d, dir); c += vec3(1.0, 0.74, 0.42) * 3.0 * exp(-pr * pr * 2.2 - pa * pa * 0.02) * exp(-tl * 0.008); }
  return c * uNight; }`;
export const GROUND_APPLY = `
{ vec2 wp = vWP.xz, b = floor(wp / 64.0), f = wp - b * 64.0, s = step(32.0, f), e = min(f, 64.0 - f); vec2 nb = s * 2.0 - 1.0;
  float me = blk(b), nx = blk(b + vec2(nb.x, 0.0)), nz = blk(b + vec2(0.0, nb.y)), nd = blk(b + nb);
  bool sx = abs(me - 1.0) < 0.3 || abs(nx - 1.0) < 0.3, sz = abs(me - 1.0) < 0.3 || abs(nz - 1.0) < 0.3; float px = max(fwidth(wp.x), fwidth(wp.y)) + 0.01;
  float ex = sx ? e.x : 99.0, ez = sz ? e.y : 99.0, em = min(ex, ez); bool built = me > 0.6 && me < 2.5; gCity = 0.0;
  if (me > 2.5) { // a shrine's park: mown grass, gravel walks, a paved ring round the shrine
    vec2 q = wp - texture2D(uBlocks, (b + 64.5) / 128.0).gb; float d = length(q), w = px * 0.6;
    float pv = 1.0 - smoothstep(11.0 - w, 11.0 + w, d), gr = max(max(1.0 - smoothstep(1.3 - w, 1.3 + w, abs(d - 27.0)), 1.0 - smoothstep(1.3 - w, 1.3 + w, abs(d - 56.0))), 1.0 - smoothstep(1.5 - w, 1.5 + w, min(abs(q.x), abs(q.y))));
    float n = texture2D(cDi, wp * 0.05).g; vec3 lawn = mix(diffuseColor.rgb, vec3(0.075, 0.15, 0.035) * (0.6 + n), 0.55) * (0.93 + 0.07 * sign(sin(q.x * 0.9)) * (1.0 - smoothstep(0.3, 1.2, px)));
    vec3 grav = texture2D(cPv, wp * 0.5).rgb * vec3(0.5, 0.44, 0.35), slab = texture2D(cPv, wp * 0.25).rgb * vec3(0.55, 0.54, 0.5) * (0.8 + 0.2 * smoothstep(0.02, 0.06, abs(fract(d / 1.8) - 0.5)));
    float lamp = exp(-min(abs(d - 27.0), abs(d - 56.0)) * 0.35) * 0.3; diffuseColor.rgb = mix(mix(lawn, grav, gr), slab, pv); gCity = max(gr, pv) * 0.7; gLamp = lamp * uNight; }
  if (em < 9.0 || built) {
    vec3 asp = two(cDi, wp).rgb * 0.17, con = texture2D(cPv, wp * 0.33).rgb * vec3(0.44, 0.43, 0.42), lot = texture2D(cPv, wp * 0.2).rgb * vec3(0.3, 0.3, 0.31);
    float road = 1.0 - smoothstep(5.5 - px, 5.5 + px, em), walk = (1.0 - smoothstep(9.0 - px, 9.0 + px, em)) * (1.0 - road), curb = bnd(em, 5.5, 5.8, px * 0.5);
    vec3 c = built ? (me > 1.5 ? con * 0.9 : lot) : diffuseColor.rgb; c = mix(c, con, walk); c = mix(c, con * 1.35, curb * (1.0 - smoothstep(0.1, 0.5, px)));
    vec3 a = asp; float inter = step(ex, 5.5) * step(ez, 5.5), cross = ex < ez ? ez : ex, along = ex < ez ? wp.y : wp.x; float line = 0.0, yl = 0.0;
    if (inter < 0.5) { yl = bnd(em, 0.08, 0.2, px * 0.5) * step(11.5, cross); line = bnd(em, 3.35, 3.47, px * 0.5) * step(0.45, fract(along / 6.4)) * step(11.5, cross);
      if (cross > 6.4 && cross < 9.4) line = max(line, step(0.5, fract(em / 1.1 + 0.1)) * step(em, 5.0)); if (cross > 10.2 && cross < 10.6) line = max(line, step(em, 5.0)); }
    float wear = 0.55 + 0.45 * texture2D(cDi, wp * 0.09).g; float fade = 1.0 - smoothstep(0.25, 0.9, px);
    a = mix(a, vec3(0.62) * wear, line * fade * 0.85); a = mix(a, vec3(0.62, 0.42, 0.06) * wear, yl * fade * 0.85); c = mix(c, a, road);
    float steep = smoothstep(0.35, 0.6, 1.0 - vWN.y); diffuseColor.rgb = mix(c, diffuseColor.rgb, steep); gCity = (1.0 - steep) * (em < 9.0 ? 1.0 : 0.8);
    // pools of light under the street lamps
    float off = 5.0; vec2 q = vec2(ex < ez ? ex : ez, mod((ex < ez ? wp.y : wp.x) - 16.0 + 16.0, 32.0) - 16.0); float lp = em < 13.0 ? exp(-((q.x - off) * (q.x - off) + q.y * q.y) * 0.022) : 0.0; gLamp = lp * uNight;
    gWet = road * 0.35;
    if (uWet > 0.01) { float pn = rn(wp * 0.17) * 0.65 + rn(wp * 0.61) * 0.35, pud = smoothstep(0.86 - 0.4 * uWet, 1.02 - 0.4 * uWet, pn) * uWet, flat_ = 1.0 - steep, wt = max(road, walk * 0.55) * flat_;
      diffuseColor.rgb *= 1.0 - 0.38 * uWet * wt; gMir = wt * uWet * (0.55 + 0.45 * pud); vec3 V = normalize(vWP - cameraPosition); float fr = 0.1 + 0.9 * pow(1.0 - clamp(-V.y, 0.0, 1.0), 3.0);
      bool az = ex < ez; vec2 lf = f - s * 64.0; float wob = (rn(wp * 3.0 + uTime * 0.6) - 0.5) * (1.6 - pud);
      if (V.y < -0.004) gRef = mirrored(az ? lf.x : lf.y, az ? wp.y : wp.x, b + s, az, V, wob) * fr * gMir * gMir * 1.1; } }
  float hw = 1.0 - smoothstep(4.4 - px, 4.4 + px, vRd); if (hw > 0.01) { vec3 a = two(cDi, wp).rgb * 0.16; float el = bnd(vRd, 3.75, 3.9, px * 0.5) * (1.0 - smoothstep(0.3, 1.0, px)); a = mix(a, vec3(0.6), el * 0.8); diffuseColor.rgb = mix(diffuseColor.rgb, a, hw); gCity = max(gCity, hw); gWet = max(gWet, hw * 0.3); diffuseColor.rgb *= 1.0 - 0.45 * uWet * hw; gMir = max(gMir, hw * uWet * 0.75); }
}`;
