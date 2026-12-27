// Procedural surface textures in the style of mid-2000s games: a detailed colour map, a normal map
// for surface relief and a roughness map for each kind of surface. All tile seamlessly.
import * as THREE from 'three';

const TOUCH = typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches;
export const TEX_SIZE = TOUCH ? 256 : 512;

// ---- tileable noise ----
function lattice(seed) { const p = new Uint8Array(512), r = mulberry(seed); for (let i = 0; i < 256; i++) p[i] = i; for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; } for (let i = 0; i < 256; i++) p[i + 256] = p[i]; return p; }
function mulberry(a) { return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const P = lattice(7);
const hv = (x, y) => P[(P[x & 255] + y) & 255] / 255;
// value noise at integer period px, py (u, v in 0..1)
function vn(u, v, px, py = px) {
  const x = u * px, y = v * py, xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const a = ((xi % px) + px) % px, b = ((yi % py) + py) % py, a1 = (a + 1) % px, b1 = (b + 1) % py;
  const sx = xf * xf * (3 - 2 * xf), sy = yf * yf * (3 - 2 * yf);
  const n0 = hv(a, b) + (hv(a1, b) - hv(a, b)) * sx, n1 = hv(a, b1) + (hv(a1, b1) - hv(a, b1)) * sx;
  return n0 + (n1 - n0) * sy;
}
function fbm(u, v, f, o = 4, fy = f) { let s = 0, a = 0.5, n = 0; for (let k = 0; k < o; k++) { s += a * vn(u, v, f, fy); n += a; a *= 0.5; f *= 2; fy *= 2; } return s / n; }
const ridged = (u, v, f, o = 4, fy = f) => 1 - Math.abs(fbm(u, v, f, o, fy) * 2 - 1);
// tileable cellular noise: [distance to nearest, distance to second, cell id]
function cells(u, v, n, jit = 0.85) {
  const x = u * n, y = v * n, xi = Math.floor(x), yi = Math.floor(y); let d1 = 9, d2 = 9, id = 0;
  for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const cx = xi + i, cy = yi + j, wx = ((cx % n) + n) % n, wy = ((cy % n) + n) % n;
    const px = cx + 0.5 + (hv(wx, wy + 17) - 0.5) * jit, py = cy + 0.5 + (hv(wx + 31, wy) - 0.5) * jit, d = Math.hypot(x - px, y - py);
    if (d < d1) { d2 = d1; d1 = d; id = hv(wx + 7, wy + 3); } else if (d < d2) d2 = d; }
  return [d1, d2, id];
}
const cl = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x), sm = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); };

// Each kind returns [height 0..1, r, g, b multipliers (about 1), roughness 0..1] for a texel.
const K = {
  skin: (u, v) => { const pore = vn(u, v, 180) * 0.5 + vn(u, v, 90) * 0.5, mott = fbm(u, v, 6, 3), h = 0.6 + 0.25 * mott - 0.2 * sm(0.62, 0.8, pore);
    return [h, 0.98 + 0.1 * (mott - 0.5) + 0.04, 0.97 + 0.05 * (mott - 0.5), 0.96, 0.5 + 0.2 * pore]; },
  cloth: (u, v) => { const n = 96, x = u * n, y = v * n, cx = Math.floor(x), cy = Math.floor(y), over = (cx + cy) % 2 === 0;
    const wx = Math.sin((x % 1) * Math.PI), wy = Math.sin((y % 1) * Math.PI), th = over ? wy * (0.6 + 0.4 * wx) : wx * (0.6 + 0.4 * wy);
    const fib = vn(u, v, 256, 32) * (over ? 1 : 0) + vn(u, v, 32, 256) * (over ? 0 : 1), wear = fbm(u, v, 4, 3), h = 0.35 + 0.5 * th + 0.15 * fib;
    const l = 0.82 + 0.22 * th + 0.08 * (wear - 0.5); return [h, l, l, l * 0.99, 0.85 + 0.1 * fib]; },
  fur: (u, v) => { const str = fbm(u, v, 96, 3, 8), clump = fbm(u, v, 10, 3, 4), h = 0.3 + 0.55 * str * (0.6 + 0.4 * clump);
    const l = 0.55 + 0.6 * h; return [h, l, l * 0.98, l * 0.95, 0.9]; },
  bark: (u, v) => { const w = fbm(u, v, 4, 3) * 0.08, rid = ridged(u + w, v, 14, 5, 2), fib = fbm(u + w, v, 64, 3, 6), crack = sm(0.82, 0.98, ridged(u + w, v, 28, 2, 3)), h = 0.2 + 0.55 * rid + 0.2 * fib - 0.3 * crack;
    const l = 0.45 + 0.7 * h, moss = sm(0.7, 0.85, fbm(u, v, 5, 3)) * 0.08; return [h, l * (1 - moss * 0.6), l * (1 + moss * 0.25), l * (0.95 - moss * 0.5), 0.92]; },
  metal: (u, v) => { const br = vn(u, v, 2, 220) * 0.6 + vn(u, v, 4, 512) * 0.4, pit = sm(0.8, 0.95, vn(u, v, 140)), scr = sm(0.985, 1, ridged(u + v * 0.3, v, 3, 2, 40)) + sm(0.985, 1, ridged(u - v * 0.4, v, 5, 2, 30)), grime = fbm(u, v, 5, 4);
    const h = 0.5 + 0.12 * br - 0.25 * pit - 0.2 * scr, l = 0.88 + 0.12 * br + 0.15 * scr - 0.18 * sm(0.55, 0.8, grime); return [h, l, l, l * 1.01, cl(0.35 + 0.3 * sm(0.45, 0.8, grime) + 0.1 * br - 0.15 * scr)]; },
  stone: (u, v) => { const wu = u + (fbm(u, v, 4, 3) - 0.5) * 0.12, wv = v + (fbm(u + 0.5, v, 4, 3) - 0.5) * 0.12, [d1, d2, id] = cells(((wu % 1) + 1) % 1, ((wv % 1) + 1) % 1, 9), crack = sm(0.03, 0.0, d2 - d1) * sm(0.3, 0.6, fbm(u, v, 8, 2)), base = fbm(u, v, 8, 5), sp = vn(u, v, 200), h = 0.35 + 0.45 * base + 0.15 * sp - 0.35 * crack;
    const l = 0.72 + 0.35 * (base - 0.5) + 0.1 * (id - 0.5) - 0.3 * crack + 0.08 * sm(0.85, 1, sp); const warm = (fbm(u, v, 3, 2) - 0.5) * 0.12;
    return [h, l * (1 + warm), l, l * (1 - warm), 0.85 + 0.1 * sp]; },
  scales: (u, v) => { const n = 24, x = u * n, row = Math.floor(v * n * 1.6), y = v * n * 1.6, off = row % 2 ? 0.5 : 0, cx = ((x + off) % 1) - 0.5, cy = (y % 1) - 0.15;
    const r = Math.hypot(cx * 1.1, cy * 0.9), rim = sm(0.42, 0.52, r), h = cl(0.9 - r * 1.3) * (1 - rim * 0.6) + 0.08 * vn(u, v, 120);
    const mot = fbm(u, v, 5, 3), l = 0.62 + 0.25 * h - 0.25 * rim + 0.2 * (mot - 0.5); return [h, l, l * 1.02, l * 0.96, 0.75 + 0.2 * rim]; },
  grass: (u, v) => { const bl = fbm(u, v, 64, 3, 16) * 0.5 + fbm(u, v, 16, 3, 64) * 0.5, cl2 = fbm(u, v, 6, 3), h = 0.3 + 0.5 * bl + 0.2 * cl2, dry = sm(0.7, 0.85, fbm(u + 0.3, v, 4, 3)) * 0.4;
    const l = 0.7 + 0.45 * (bl - 0.4); return [h, l * (1 + dry * 0.25), l, l * (1 - dry * 0.2), 0.95]; },
  sand: (u, v) => { const rip = 0.5 + 0.5 * Math.sin((v * 22 + fbm(u, v, 3, 3) * 3) * Math.PI * 2), gr = vn(u, v, 256), h = 0.4 + 0.3 * rip + 0.25 * gr;
    const l = 0.88 + 0.1 * rip + 0.08 * (gr - 0.5); return [h, l * 1.01, l, l * 0.97, 0.95]; },
  stripes: (u, v) => { const f = K.fur(u, v), s = (Math.floor(v * 12 + fbm(u, v, 4, 2) * 0.8) % 2) ? 1 : 0.5; return [f[0], f[1] * s, f[2] * s, f[3] * s, 0.9]; },
  tiger: (u, v) => { const f = K.fur(u, v), s = Math.sin(u * 30 * Math.PI / 3 + fbm(u, v, 4, 3) * 10) > 0.4 ? 0.25 : 1; return [f[0], f[1] * s, f[2] * s, f[3] * s, 0.9]; },
  // building and craft surfaces
  plaster: (u, v) => { const b = fbm(u, v, 6, 5), crack = sm(0.985, 1, ridged(u, v, 3, 3)), stain = sm(0.55, 0.85, fbm(u, v * 0.5, 3, 3)) * sm(0.6, 1, v), h = 0.5 + 0.2 * b - 0.3 * crack;
    const l = 0.92 + 0.1 * (b - 0.5) - 0.25 * crack - 0.18 * stain; return [h, l, l * 0.98, l * 0.94, 0.92]; },
  plank: (u, v) => { const n = 5, x = u * n, bi = Math.floor(x), fx = x - bi, gap = sm(0.04, 0.0, Math.min(fx, 1 - fx)), seed = hv(bi, 9), grain = 0.5 + 0.5 * Math.sin((fx * 3 + fbm(u, v, n, 3, 2) * 4 + seed * 9) * Math.PI * 2 + v * 40 * (0.6 + seed));
    const knot = sm(0.08, 0, Math.hypot((fx - 0.5) * 2, ((v + seed) % 1 - 0.5) * 6) - 0.05) * 0.6, h = 0.55 + 0.15 * grain - 0.5 * gap - knot * 0.2;
    const l = 0.72 + 0.2 * grain + 0.12 * (seed - 0.5) - 0.45 * gap - knot * 0.3; return [h, l, l * 0.96, l * 0.9, 0.85]; },
  thatch: (u, v) => { const st = fbm(u + v * 0.15, v, 140, 3, 6), lay = 0.5 + 0.5 * Math.sin(v * 12 * Math.PI * 2 + fbm(u, v, 6, 2) * 2), h = 0.25 + 0.5 * st + 0.25 * lay;
    const l = 0.6 + 0.6 * st * (0.7 + 0.3 * lay); return [h, l * 1.04, l, l * 0.85, 0.95]; },
  shingle: (u, v) => { const rows = 10, y = v * rows, r = Math.floor(y), fy = y - r, x = u * 8 + (r % 2) * 0.5, fx = x - Math.floor(x), id = hv(Math.floor(x) & 255, r), edge = sm(0.06, 0, Math.min(fx, 1 - fx)) + sm(0.12, 0, 1 - fy);
    const h = 0.3 + 0.6 * fy - 0.4 * edge + 0.1 * vn(u, v, 128); const l = 0.72 + 0.25 * (id - 0.5) + 0.15 * fy - 0.3 * edge; return [h, l, l * 0.97, l * 0.95, 0.85]; },
  brick: (u, v) => { const rows = 8, y = v * rows, r = Math.floor(y), fy = y - r, x = u * 4 + (r % 2) * 0.5, fx = x - Math.floor(x), id = hv(Math.floor(x) & 255, r + 40), mort = Math.max(sm(0.05, 0, Math.min(fx, 1 - fx) * 0.5), sm(0.08, 0, Math.min(fy, 1 - fy)));
    const b = fbm(u, v, 16, 4), h = 0.7 - 0.55 * mort + 0.15 * b; const l = mort > 0.5 ? 0.85 : 0.68 + 0.25 * (id - 0.5) + 0.15 * (b - 0.5); return [h, l, l * 0.96, l * 0.93, 0.9]; },
  leather: (u, v) => { const [d1, d2] = cells(u, v, 40, 1), g = sm(0.08, 0, d2 - d1), w = fbm(u, v, 5, 3), h = 0.6 - 0.35 * g + 0.15 * w; const l = 0.8 + 0.2 * (w - 0.5) - 0.15 * g; return [h, l, l * 0.96, l * 0.92, 0.6 + 0.2 * g]; },
  // terrain layers (the shader blends them)
  tdirt: (u, v) => { const [d1, , id] = cells(u, v, 18), peb = sm(0.35, 0.15, d1) * (id > 0.55 ? 1 : 0), b = fbm(u, v, 8, 5), h = 0.35 + 0.35 * b + 0.3 * peb;
    const l = 0.75 + 0.3 * (b - 0.5) + 0.2 * peb * (id - 0.5); return [h, l, l * 0.97, l * 0.93, 0.95]; },
  trock: (u, v) => { const s = fbm(u, v, 4, 3, 16), str = 0.5 + 0.5 * Math.sin((v * 9 + s * 2.5) * Math.PI * 2), [d1, d2] = cells(u, v, 5), crack = sm(0.05, 0, d2 - d1), b = fbm(u, v, 12, 5);
    const h = 0.3 + 0.3 * str + 0.3 * b - 0.4 * crack; const l = 0.7 + 0.2 * (str - 0.5) + 0.3 * (b - 0.5) - 0.3 * crack; return [h, l, l * 0.99, l * 0.97, 0.85]; },
  tsnow: (u, v) => { const b = fbm(u, v, 8, 5), sp = sm(0.93, 1, vn(u, v, 220)), h = 0.5 + 0.3 * b; const l = 0.92 + 0.08 * (b - 0.5) + 0.1 * sp; return [h, l * 0.98, l, l * 1.03, 0.5 + 0.3 * b]; },
};
export const TEX_KINDS = Object.keys(K);
const STRENGTH = { skin: 1.2, cloth: 2.2, fur: 3, bark: 4, metal: 1.2, stone: 3.5, scales: 1.6, grass: 2.5, sand: 1.8, stripes: 3, tiger: 3, plaster: 1.5, plank: 3, thatch: 4, shingle: 3.5, brick: 4, leather: 2, tdirt: 3, trock: 4.5, tsnow: 1.2 };

const cache = {};
// Scanned surfaces (CC0 photo scans from Poly Haven, toned to neutral so each land and outfit keeps its own colour).
// Loaded before the world is built; any that fail fall back to the procedural surface.
const SCAN_SIZE = TOUCH ? 512 : 1024;
async function loadScans() {
  let man = null; try { man = await (await fetch(new URL('./tex/scan.json', import.meta.url))).json(); } catch (e) { return; }
  const bmp = async (f, size) => { const r = await fetch(new URL('./tex/' + f, import.meta.url)); if (!r.ok) throw new Error(f); const b = await r.blob();
    return createImageBitmap(b, size ? { resizeWidth: size, resizeHeight: size, resizeQuality: 'high' } : undefined); };
  const tex = (im, srgb) => { const t = new THREE.Texture(im); t.flipY = false; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t; };
  await Promise.all(Object.entries(man).map(async ([k, info]) => { try {
    const [c, n, r] = await Promise.all([bmp(k + '_c.jpg', TOUCH ? SCAN_SIZE : 0), bmp(k + '_n.jpg', TOUCH ? SCAN_SIZE : 0), bmp(k + '_r.jpg', TOUCH ? SCAN_SIZE / 2 : 0)]);
    cache[k] = { map: tex(c, true), normalMap: tex(n, false), roughnessMap: tex(r, false), avgR: Math.max(0.05, info.avgR), scan: true };
  } catch (e) { /* procedural fallback */ } }));
}
if (typeof fetch !== 'undefined' && typeof createImageBitmap !== 'undefined') await loadScans();
K.mudbrick ??= K.plaster; // made from a scan; if it can't load, plain plaster
export const SCANNED = () => Object.keys(cache).filter(k => cache[k].scan);
// Returns { map, normalMap, roughnessMap } for a kind; built once.
export function surface(kind) {
  if (cache[kind]) return cache[kind];
  const f0 = K[kind] ?? K.skin, f = (u, v) => { const o = f0(u, v), gr = (vn(u, v, 256) - 0.5) * 0.08; o[1] += gr; o[2] += gr; o[3] += gr; o[0] += gr * 0.5; return o; }, S = TEX_SIZE, N = S * S, hgt = new Float32Array(N), col = new Uint8ClampedArray(N * 4), rough = new Uint8ClampedArray(N * 4);
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const k = j * S + i, [h, r, g, b, ro] = f(i / S, j / S); hgt[k] = h;
    col[k * 4] = cl(r * 0.8) * 255; col[k * 4 + 1] = cl(g * 0.8) * 255; col[k * 4 + 2] = cl(b * 0.8) * 255; col[k * 4 + 3] = 255;
    const rv = cl(ro) * 255; rough[k * 4] = rough[k * 4 + 1] = rough[k * 4 + 2] = rv; rough[k * 4 + 3] = 255; }
  const nrm = new Uint8ClampedArray(N * 4), st = (STRENGTH[kind] ?? 2) * S / 256;
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const k = j * S + i, l = hgt[j * S + ((i - 1 + S) % S)], r = hgt[j * S + ((i + 1) % S)], u = hgt[((j - 1 + S) % S) * S + i], d = hgt[((j + 1) % S) * S + i];
    let nx = (l - r) * st, ny = (d - u) * st, nz = 1; const L = Math.hypot(nx, ny, nz); nx /= L; ny /= L; nz /= L;
    nrm[k * 4] = (nx * 0.5 + 0.5) * 255; nrm[k * 4 + 1] = (ny * 0.5 + 0.5) * 255; nrm[k * 4 + 2] = (nz * 0.5 + 0.5) * 255; nrm[k * 4 + 3] = 255; }
  const mk = (data, srgb) => { const t = new THREE.DataTexture(data, S, S, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t; };
  let rs = 0; for (let k = 0; k < N; k += 7) rs += rough[k * 4]; const avgR = Math.max(0.05, rs / Math.ceil(N / 7) / 255);
  return (cache[kind] = { map: mk(col, true), normalMap: mk(nrm, false), roughnessMap: mk(rough, false), avgR });
}
