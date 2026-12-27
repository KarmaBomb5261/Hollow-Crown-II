// Character and creature models for The Hollow Crown, built from primitives and procedural textures.
import { newModel } from './guns.js';
import * as THREE from 'three';
import { mat, lerp } from './engine.js';
import { mergeVertices, mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { MarchingCubes } from 'three/addons/objects/MarchingCubes.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
// ---------- one smooth skinned body (MakeHuman base mesh, CC0), driven by the same rig as before ----------
let BODY = null;
async function loadBody() { try { const [j, b] = await Promise.all([fetch(new URL('./models/body.json', import.meta.url)).then(r => r.json()), fetch(new URL('./models/body.bin', import.meta.url)).then(r => r.arrayBuffer())]); BODY = { j, b, geos: new Map() }; } catch (e) { BODY = null; } }
if (typeof fetch !== 'undefined') await loadBody();
export const hasBody = () => !!BODY;
// Per-variant data shared by every body of that variant: uv, skinning, index, seam groups and the lip mask.
function bodyShared(vn) {
  const sh = BODY.sh ??= {}; if (sh[vn]) return sh[vn];
  const { j, b } = BODY, v = j.variants[vn], nv = j.nv, minY = v.joints.minY;
  const base = new Float32Array(b, v.pos, nv * 3).slice(); for (let i = 1; i < base.length; i += 3) base[i] -= minY;
  const seams = new Map(); for (let i = 0; i < nv; i++) { const k = `${Math.round(base[i * 3] * 1e4)},${Math.round(base[i * 3 + 1] * 1e4)},${Math.round(base[i * 3 + 2] * 1e4)}`; let a = seams.get(k); if (!a) seams.set(k, a = []); a.push(i); }
  const col = new Float32Array(nv * 3).fill(1);
  if (j.lip != null) { const lm = new Uint8Array(b, j.lip, nv); for (let i = 0; i < nv; i++) { const t = Math.min(1, lm[i] / 255) * 0.75; col[i * 3 + 1] = 1 - 0.36 * t; col[i * 3 + 2] = 1 - 0.34 * t; col[i * 3] = 1 - 0.08 * t; } }
  const J = {}; for (const [k, p] of Object.entries(v.joints)) if (Array.isArray(p)) J[k] = new THREE.Vector3(p[0], p[1] - minY, p[2]);
  return (sh[vn] = { base, J, seams: [...seams.values()].filter(a => a.length > 1),
    uv: new THREE.BufferAttribute(new Float32Array(b, j.uv, nv * 2), 2), col: new THREE.BufferAttribute(col, 3),
    si: new THREE.BufferAttribute(new Uint8Array(b, j.skinIndex, nv * 4), 4), sw: new THREE.BufferAttribute(new Uint8Array(b, j.skinWeight, nv * 4), 4, true),
    idx: new THREE.BufferAttribute(j.indexType === 'u16' ? new Uint16Array(b, j.index, j.ni) : new Uint32Array(b, j.index, j.ni), 1) });
}
// A body of one variant, its face shaped by the person's face sliders (MakeHuman face targets: jaw, nose, brow, width, cheekbones,
// chin, length, eyes, lips, pointed ears, and the head shapes of the three base peoples).
function bodyGeo(vn, f = null) {
  const key = vn + (f ? '|' + Object.entries(f).map(([k, x]) => k + (Math.round(x * 20) / 20)).join(',') : ''); const geos = BODY.geos;
  if (geos.has(key)) return geos.get(key);
  const { j, b } = BODY, sh = bodyShared(vn), nv = j.nv, pos = sh.base.slice(), g = new THREE.BufferGeometry(), kid = vn.startsWith('k_');
  if (f && j.sliders) for (const [k, a] of Object.entries(f)) { const e = j.sliders[k]; if (!e || !a) continue; const t = a > 0 ? e.up : e.dn; if (!t) continue;
    const ix = new Uint16Array(b, t[0], t[1]), d = new Float32Array(b, t[2], t[1] * 3), w = Math.min(1.2, Math.abs(a)) * (kid ? 0.8 : 1);
    for (let i = 0; i < t[1]; i++) { const o = ix[i] * 3; pos[o] += d[i * 3] * w; pos[o + 1] += d[i * 3 + 1] * w; pos[o + 2] += d[i * 3 + 2] * w; } }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', sh.uv); g.setAttribute('color', sh.col); g.setAttribute('skinIndex', sh.si); g.setAttribute('skinWeight', sh.sw); g.setIndex(sh.idx);
  for (const [r, st, n] of j.groups) g.addGroup(st, n, r);
  g.computeVertexNormals(); // then smooth across uv seams so no lines show
  const nr = g.attributes.normal; for (const a of sh.seams) { let x = 0, y = 0, z = 0; for (const i of a) { x += nr.getX(i); y += nr.getY(i); z += nr.getZ(i); } const l = Math.hypot(x, y, z) || 1; for (const i of a) nr.setXYZ(i, x / l, y / l, z / l); }
  g.computeBoundingSphere(); g.boundingSphere.radius += 0.6;
  if (geos.size > 300) geos.delete(geos.keys().next().value);
  const r = { g, J: sh.J }; geos.set(key, r); return r;
}
const hiddenM = new THREE.MeshBasicMaterial({ visible: false });
// Shoulder plates: three overlapping curved lames that step down and out over the shoulder, with a rolled top edge.
function pauldron(arm, s, m, b, put) {
  if (m && !m.userData.ds) { m.side = THREE.DoubleSide; m.userData.ds = 1; }
  for (let k = 0; k < 3; k++) { const r = (0.084 - 0.007 * k) * b, geo = new THREE.SphereGeometry(r, 22, 8, Math.PI * 0.05, Math.PI * 1.9, 0, Math.PI * (0.4 - 0.03 * k));
    put(arm, geo, m, [s * (0.006 + 0.01 * k), 0.022 - 0.034 * k, 0], [0, 0, s * (0.28 + 0.2 * k)], [1.08, 0.62, 1.02]); }
}
const headSkins = new WeakMap();
// Fine skin: a pore-and-crease normal map tiled small over the head (made here; no free skin scan fits every people)
let poreTex = null;
function pores() {
  if (poreTex || typeof document === 'undefined') return poreTex; const N = 256, h = new Float32Array(N * N); let st = 11; const r = () => (st = (Math.imul(st, 1664525) + 1013904223) >>> 0) / 4294967296;
  for (let k = 0; k < 2600; k++) { const cx = r() * N, cy = r() * N, rad = 0.8 + r() * 1.6, dep = 0.5 + r() * 0.5; for (let y = -3; y <= 3; y++) for (let x = -3; x <= 3; x++) { const d = Math.hypot(x, y) / rad; if (d < 1.6) { const i = ((Math.floor(cy) + y + N) % N) * N + ((Math.floor(cx) + x + N) % N); h[i] -= dep * Math.exp(-d * d * 1.8); } } }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) h[y * N + x] += 0.25 * Math.sin(x * 0.21 + Math.sin(y * 0.05) * 3) * Math.sin(y * 0.33);
  const c = document.createElement('canvas'); c.width = c.height = N; const cx = c.getContext('2d'), img = cx.createImageData(N, N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x, dx = h[y * N + (x + 1) % N] - h[y * N + (x + N - 1) % N], dy = h[((y + 1) % N) * N + x] - h[((y + N - 1) % N) * N + x], l = Math.hypot(dx, dy, 2);
    img.data[i * 4] = 128 - dx / l * 127; img.data[i * 4 + 1] = 128 - dy / l * 127; img.data[i * 4 + 2] = 128 + 2 / l * 127; img.data[i * 4 + 3] = 255; }
  cx.putImageData(img, 0, 0); poreTex = new THREE.CanvasTexture(c); poreTex.wrapS = poreTex.wrapT = THREE.RepeatWrapping; poreTex.repeat.set(26, 26); return poreTex;
}
const headSkin = m => { let h = headSkins.get(m); if (!h) { h = m.clone(); h.vertexColors = true; h.map = h.bumpMap = h.roughnessMap = null; h.normalMap = pores(); h.normalScale = new THREE.Vector2(0.32, 0.32); h.roughness = 0.5; headSkins.set(m, h); } return h; }; // the body's head is sculpted; the tiled skin mottling would blotch it
// Paint the face in the head's vertex colours: warm cheeks, nose and ears, shadowed eye sockets, brows in the hair colour, a man's stubble shadow
function paintFace(o, g, J) {
  const P = g.attributes.position, base = g.attributes.color.array, col = base.slice(), E = J.eyeL.clone().add(J.eyeR).multiplyScalar(0.5), sk = o.skin?.color ?? new THREE.Color(0xd8a888);
  const hc = o.hair === null ? null : (o.hairMat?.color ?? new THREE.Color(o.hair ?? 0x3a2a1a)), gs = (x, c, w) => Math.exp(-(((x - c) / w) ** 2)), v = new THREE.Vector3();
  const lum = 0.3 * sk.r + 0.55 * sk.g + 0.15 * sk.b, warm = 0.5 + 0.5 * Math.min(1, lum * 1.6), stub = !o.fem && !o.child && (o.beard ?? 0) <= 0.06;
  const brow = hc ? [Math.min(1.6, (hc.r * 0.8 + 0.02) / Math.max(0.05, sk.r)), Math.min(1.6, (hc.g * 0.8 + 0.02) / Math.max(0.05, sk.g)), Math.min(1.6, (hc.b * 0.8 + 0.02) / Math.max(0.05, sk.b))] : null;
  for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).sub(E); if (v.y < -0.16 || v.y > 0.08 || v.z < -0.12) continue; const ax = Math.abs(v.x), f = v.z > -0.035 ? 1 : 0;
    let r = 1, gg = 1, b = 1;
    const ch = f * gs(v.y, -0.035, 0.018) * gs(ax, 0.042, 0.016) * 0.22 * warm; r *= 1 - ch * 0.15; gg *= 1 - ch; b *= 1 - ch * 0.9; // cheeks
    const no = f * gs(ax, 0, 0.012) * gs(v.y, -0.03, 0.014) * 0.14 * warm; gg *= 1 - no; b *= 1 - no;
    const ey = f * gs(ax, 0.032, 0.014) * gs(v.y, -0.006, 0.01) * 0.16; r *= 1 - ey; gg *= 1 - ey * 1.15; b *= 1 - ey * 0.9; // eye sockets
    const ea = gs(ax, 0.072, 0.012) * gs(v.y, -0.01, 0.025) * gs(v.z, -0.065, 0.02) * 0.12 * warm; gg *= 1 - ea; b *= 1 - ea; // ears
    if (brow) { const by = 0.017 + 0.004 * Math.cos((ax - 0.032) * 60) - 0.004 * Math.max(0, ax - 0.045) / 0.01; const bw = f * gs(v.y, by, 0.0045) * (ax > 0.009 && ax < 0.058 ? 1 : 0) * Math.min(1, (0.058 - ax) / 0.008) * (o.fem ? 0.75 : 0.9);
      r = r * (1 - bw) + brow[0] * bw; gg = gg * (1 - bw) + brow[1] * bw; b = b * (1 - bw) + brow[2] * bw; }
    if (stub) { const inB = v.y < -0.034 + (ax > 0.03 ? 0.01 : 0) && v.y > -0.12 + ax * 0.2 && v.z > -0.07 + Math.max(0, -0.028 - v.y) * 0.3 && !(ax < 0.022 && v.y > -0.052 && v.z > 0.0);
      if (inB) { const t = 0.16 * Math.min(1, (-0.034 - v.y) / 0.012); r *= 1 - t; gg *= 1 - t; b *= 1 - t * 0.85; } }
    col[i * 3] *= r; col[i * 3 + 1] *= gg; col[i * 3 + 2] *= b; }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
}
// Swap the old modelled face for the body's head: hide the old skull, eyes, lips and ears, set eyeballs in the sockets,
// and carry hair, brows, beard, paint, earrings and headwear over to the new head's size and place.
function fitHead(o, head, keep, J, g) {
  const old = new THREE.Vector3(0, 0.112, 0.07), eL = J.eyeL.clone().sub(head.position), eR = J.eyeR.clone().sub(head.position), mid = eL.clone().add(eR).multiplyScalar(0.5);
  const s = eL.distanceTo(eR) / 0.06 * 1.02, kids = [...head.children];
  // the skull above the eyes, for helmets: centre, half-width, half-depth and crown height in the head's own space
  const P = g.attributes.position, ix = g.index.array, g0 = g.groups.find(q => q.materialIndex === 0), bb = new THREE.Box3(), v = new THREE.Vector3(), Ey = mid.y + head.position.y;
  if (g0) for (let f = g0.start; f < g0.start + g0.count; f++) { v.fromBufferAttribute(P, ix[f]); if (v.y > Ey - 0.005 && Math.abs(v.x) < 0.075) bb.expandByPoint(v); }
  const sc = bb.isEmpty() ? null : { c: bb.getCenter(new THREE.Vector3()).sub(head.position), hw: (bb.max.x - bb.min.x) / 2, hd: (bb.max.z - bb.min.z) / 2, top: bb.max.y - head.position.y, brow: mid.y };
  head.userData.fit = { old, mid, s, skull: sc };
  const cap = kids.find(c => c.userData.hk === 'cap'), beard = kids.find(c => c.userData.hk === 'beard');
  for (const c of kids) { if (c.userData.hk === 'face' || c.userData.hk === 'brow' || c === cap || c === beard) { c.visible = false; continue; }
    c.position.sub(old).multiplyScalar(s).add(mid); c.scale.multiplyScalar(s);
    if (c.userData.hk === 'brow') { c.position.z += 0.003; c.position.y -= 0.007; c.scale.y *= 1.1; } }
  if (keep.neck) keep.neck.visible = false;
  if (cap) { const hg = scalpGeo(g, J, head.position); if (hg) add(head, edgeFade(hg), hairMat(cap.material)); }
  if (beard) { const bg = scalpGeo(g, J, head.position, o.beard); if (bg) add(head, edgeFade(bg), hairMat(beard.material)); }
  const iris = o.eyeMat ?? (eyeMats[o.eyeColor ?? 0x4a3420] ??= new THREE.MeshPhysicalMaterial({ color: o.eyeColor ?? 0x4a3420, roughness: 0.15, clearcoat: 1 }));
  const r = 0.0112 * Math.min(1.1, Math.max(0.92, o.eyeK ?? 1));
  for (const e0 of [eL, eR]) { const e = e0.clone(); e.z -= 0.0045; add(head, sph(r, 16, 12), eyeWhiteMH, [e.x, e.y, e.z]); add(head, sph(r * 0.64, 14, 10), iris, [e.x, e.y, e.z + r * 0.8], [0, 0, 0], [1, 1, 0.4]); add(head, sph(r * 0.3, 10, 8), pupilM, [e.x, e.y, e.z + r * 0.96], [0, 0, 0], [1, 1, 0.3]); }
}
// Hair that grows from the head's own scalp: the head's faces above the hairline, lifted off the skin with a little clumping.
function scalpGeo(g, J, at, beard = 0) {
  const P = g.attributes.position, N = g.attributes.normal, ix = g.index.array, grp = g.groups.find(q => q.materialIndex === 0); if (!grp) return null;
  const E = J.eyeL.clone().add(J.eyeR).multiplyScalar(0.5), keep = new Map(), out = [], v = new THREE.Vector3();
  const inHair = i => { v.fromBufferAttribute(P, i).sub(E); const ax = Math.abs(v.x), back = Math.max(0, Math.min(1, -v.z / 0.09));
    if (ax > 0.064 && v.z < -0.025 && v.z > -0.105 && v.y < 0.03 && v.y > -0.05) return false; // the ears stay bare
    if (beard) return v.y < -0.032 + (ax > 0.03 ? 0.01 : 0) && v.y > -0.115 + ax * 0.2 && v.z > -0.07 + Math.max(0, -0.028 - v.y) * 0.3 && !(ax < 0.024 && v.y > -0.05 && v.z > 0.0);
    return v.y > 0.03 - back * 0.11 && !(v.z > 0.02 && v.y < 0.045) && v.y > -0.09; };
  for (let f = grp.start; f < grp.start + grp.count; f += 3) { const a = ix[f], b = ix[f + 1], c = ix[f + 2]; if (!inHair(a) || !inHair(b) || !inHair(c)) continue; for (const i of [a, b, c]) { if (!keep.has(i)) keep.set(i, keep.size); out.push(keep.get(i)); } }
  if (!out.length) return null;
  const pos = new Float32Array(keep.size * 3); for (const [i, k] of keep) { v.fromBufferAttribute(P, i); const n = new THREE.Vector3().fromBufferAttribute(N, i), up = v.y - E.y;
    const lift = beard ? 0.0025 + beard * 0.085 * Math.max(0.2, Math.min(1, (-0.03 - up) / 0.05)) + 0.0015 * Math.sin(v.x * 300) * Math.sin(v.y * 260) : 0.0065 + 0.004 * Math.max(0, Math.min(1, up / 0.08)) + 0.0025 * Math.sin(v.x * 260 + v.z * 90) * Math.sin(v.y * 210);
    if (beard) v.y -= beard * 0.25 * Math.max(0, Math.min(1, (-0.04 - up) / 0.06)); v.addScaledVector(n, lift).sub(at); pos.set([v.x, v.y, v.z], k * 3); }
  // strands run down the head: u around it, v down it
  const ctr = E.clone().sub(at), uv = new Float32Array(keep.size * 2); for (let k = 0; k < keep.size; k++) { const x = pos[k * 3] - ctr.x, y = pos[k * 3 + 1] - ctr.y, z = pos[k * 3 + 2] - ctr.z + 0.04; uv[k * 2] = Math.atan2(x, z) * 1.6; uv[k * 2 + 1] = y * 9 + Math.hypot(x, z) * (y > 0 ? 6 : 0); }
  const hg = new THREE.BufferGeometry(); hg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); hg.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); hg.setIndex(out); hg.computeVertexNormals(); return hg;
}
// Hair strands: a streaked colour and normal map (made here) for the hair and beard, and see-through strand cards along their edges
let strandT = null;
function strands() {
  if (strandT || typeof document === 'undefined') return strandT; const W = 256, H = 256, hgt = new Float32Array(W * H), a = new Float32Array(W * H); let st = 5; const r = () => (st = (Math.imul(st, 1664525) + 1013904223) >>> 0) / 4294967296;
  for (let k = 0; k < 900; k++) { const x0 = r() * W, w = 0.6 + r() * 1.3, b = 0.35 + r() * 0.65, len = H * (0.5 + r() * 0.5), y0 = r() * H, wav = r() * 2;
    for (let t = 0; t < len; t++) { const y = Math.floor(y0 + t) % H, x = x0 + Math.sin((y0 + t) * 0.03 + wav) * 2.5; for (let dx = -2; dx <= 2; dx++) { const xi = (Math.floor(x) + dx + W) % W, f = Math.exp(-(((dx - (x % 1)) / w) ** 2)); hgt[y * W + xi] = Math.max(hgt[y * W + xi], b * f); } } }
  const mk = (fn) => { const c = document.createElement('canvas'); c.width = W; c.height = H; const cx = c.getContext('2d'), img = cx.createImageData(W, H); for (let i = 0; i < W * H; i++) { const v = fn(i); img.data.set(v, i * 4); } cx.putImageData(img, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
  const col = mk(i => { const v = 120 + hgt[i] * 135; return [v, v, v, 255]; });
  const nor = mk(i => { const x = i % W, y = (i / W) | 0, dx = hgt[y * W + (x + 1) % W] - hgt[y * W + (x + W - 1) % W], l = Math.hypot(dx * 3, 1); return [128 - dx * 3 / l * 127, 128, 128 + 127 / l, 255]; });
  const alp = mk(i => { const y = (i / W) | 0, fade = 1 - y / H; const v = Math.min(255, hgt[i] * 255 * 1.6 * Math.pow(fade, 0.6)); return [v, v, v, 255]; });
  col.colorSpace = THREE.SRGBColorSpace; return (strandT = { col, nor, alp });
}
const hairMats = new Map();
function hairMat(base) { const k = 'h' + base.uuid; if (hairMats.has(k)) return hairMats.get(k); const T = strands(); if (!T) return base;
  const m = new THREE.MeshPhysicalMaterial({ color: base.color.clone().multiplyScalar(1.15), map: T.col, normalMap: T.nor, normalScale: new THREE.Vector2(0.7, 0.7), roughness: 0.5, sheen: 0.6, sheenRoughness: 0.4, sheenColor: base.color.clone().lerp(new THREE.Color(0xffffff), 0.35), vertexColors: true, alphaTest: 0.5 });
  // toward the open edge only the strands are drawn, so the hairline and beard line break up into strands
  m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <alphatest_fragment>', 'float sv = texture2D( map, vMapUv ).g;\n  \n  #ifdef USE_COLOR_ALPHA\n  diffuseColor.a = mix( smoothstep( 0.62, 0.92, sv ), 1.0, vColor.a );\n  #endif\n  #include <alphatest_fragment>'); };
  m.customProgramCacheKey = () => 'hairfade'; hairMats.set(k, m); return m; }
// vertex alpha 0 on the open edge of a hair surface, rising to 1 two rings in
function edgeFade(hg) {
  const ix = hg.index.array, n = hg.attributes.position.count, cnt = new Map(), nb = Array.from({ length: n }, () => []);
  for (let f = 0; f < ix.length; f += 3) for (let k = 0; k < 3; k++) { const a = ix[f + k], b = ix[f + (k + 1) % 3], key = a < b ? a * 65536 + b : b * 65536 + a; cnt.set(key, (cnt.get(key) ?? 0) + 1); nb[a].push(b); }
  const ring = new Int8Array(n).fill(9), q = []; for (const [key, c] of cnt) if (c === 1) for (const v of [Math.floor(key / 65536), key % 65536]) if (ring[v]) { ring[v] = 0; q.push(v); }
  for (let h = 0; h < q.length; h++) { const v = q[h]; if (ring[v] >= 3) continue; for (const w of nb[v]) if (ring[w] > ring[v] + 1) { ring[w] = ring[v] + 1; q.push(w); } }
  const col = new Float32Array(n * 4); for (let i = 0; i < n; i++) { col[i * 4] = col[i * 4 + 1] = col[i * 4 + 2] = 1; col[i * 4 + 3] = Math.min(1, ring[i] / 3); }
  hg.setAttribute('color', new THREE.BufferAttribute(col, 4)); return hg;
}
function fringeMat(base) { const k = 'f' + base.uuid; if (hairMats.has(k)) return hairMats.get(k); const T = strands(); if (!T) return base;
  const m = new THREE.MeshStandardMaterial({ color: base.color.clone().multiplyScalar(1.1), map: T.col, alphaMap: T.alp, alphaTest: 0.35, side: THREE.DoubleSide, roughness: 0.55 });
  hairMats.set(k, m); return m; }
// A serpent's body that ripples: a travelling side-to-side wave in the vertex shader, faster when it moves or strikes.
export function slither(model, mesh, len = 1) {
  const m = mesh.material.clone(), U = { sT: { value: 0 }, sA: { value: 0.02 * len } }; mesh.material = m;
  m.onBeforeCompile = sh => { Object.assign(sh.uniforms, U); sh.vertexShader = 'uniform float sT; uniform float sA;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
  float w = sin(position.z * ${(5 / len).toFixed(3)} + position.x * ${(3 / len).toFixed(3)} - sT) * sA * (1.0 - smoothstep(${(0.45 * len).toFixed(3)}, ${(0.8 * len).toFixed(3)}, position.y));
  transformed.x += w; transformed.z += w * 0.5;`); };
  m.customProgramCacheKey = () => 'slither' + len.toFixed(2); (model.userData.slither ??= []).push(U);
}
// Cloth that drifts: the lower part of a robe or cloak sways and ripples, more towards the hem (uses the slither timer)
export function drift(model, mesh, h = 1.5) {
  const m = mesh.material.clone(), U = { sT: { value: 0 }, sA: { value: 0.035 } }; mesh.material = m;
  m.onBeforeCompile = sh => { Object.assign(sh.uniforms, U); sh.vertexShader = 'uniform float sT; uniform float sA;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
  float hk = 1.0 - smoothstep(0.0, ${(h * 0.75).toFixed(3)}, position.y); hk *= hk; float an = atan(position.z, position.x);
  transformed.x += (sin(sT * 0.9 + an * 3.0 + position.y * 5.0) * 0.6 + sin(sT * 1.7 + an * 7.0) * 0.4) * sA * hk;
  transformed.z += (cos(sT * 0.8 + an * 2.0 + position.y * 4.0) * 0.6 - 0.5) * sA * hk;`); };
  m.customProgramCacheKey = () => 'drift' + h.toFixed(2); (model.userData.slither ??= []).push(U);
}
// A long robe as one sheet of cloth: shoulders, a fitted chest, then folds that deepen and a ragged hem that thins away
export function robeGeo(o = {}) {
  const top = o.top ?? 1.46, bot = o.bot ?? 0.04, NU = 48, NV = 30, rag = o.rag ?? 0.18, seed = o.seed ?? 1, pos = [], col = [], uv = [], idx = [];
  const R = y => { const t = (y - bot) / (top - bot); if (t > 0.86) { const k = (t - 0.86) / 0.14; return 0.065 + 0.145 * Math.cos(k * Math.PI / 2) ** 0.8; } /* sloping shoulders up to the neck */ return t > 0.75 ? 0.21 - (0.86 - t) * 0.05 : t > 0.55 ? 0.205 - (0.75 - t) * 0.2 : 0.165 + (0.55 - t) ** 1.4 * 0.42 * (o.flare ?? 1); };
  for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) { const u = i / NU, a = u * Math.PI * 2, v = j / NV;
    const hem = rag * (0.5 + 0.5 * Math.sin(a * 5 + seed) * Math.sin(a * 3 - seed * 2)) * (0.6 + 0.4 * Math.sin(a * 11 + seed)), y = top - v * (top - bot - hem);
    const fold = 1 + (0.06 * Math.sin(a * 9 + seed) + 0.035 * Math.sin(a * 17 + seed * 3)) * Math.min(1, (1 - (y - bot) / (top - bot)) * 1.6);
    const r = R(y) * fold, zk = y > top - 0.35 ? 0.72 : 0.72 + (top - 0.35 - y) * 0.2; // flatter front-to-back at the chest, rounder at the hem
    pos.push(Math.cos(a) * r, y, Math.sin(a) * r * zk); const fade = Math.min(1, (y - bot - hem * 0.2) / 0.3); col.push(1, 1, 1, Math.max(0, Math.min(1, j === NV ? 0 : fade)));
    uv.push(u * 4, y * 2); }
  for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const a = j * (NU + 1) + i, b = a + 1, c = a + NU + 1, d = c + 1; idx.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 4)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const N = g.attributes.normal; for (let j = 0; j <= NV; j++) { const a = j * (NU + 1), b = a + NU, x = N.getX(a) + N.getX(b), y = N.getY(a) + N.getY(b), z = N.getZ(a) + N.getZ(b), l = Math.hypot(x, y, z) || 1; N.setXYZ(a, x / l, y / l, z / l); N.setXYZ(b, x / l, y / l, z / l); } // no seam down the back
  return g;
}
// A cloth hood (unit size, centred on the head, face towards +z): a cowl open at the front, peaked at the crown,
// falling in soft folds onto the shoulders, with a rolled rim round the face opening
const cowlGeos = {};
export function cowlGeo(open = 0.95, drop = 1, seed = 1) {
  const key = open + '|' + drop + '|' + seed; if (cowlGeos[key]) return cowlGeos[key];
  const NU = 40, NV = 22, pos = [], uv = [], idx = [];
  const at = (u, v) => { // u 0..1 round the back from one face edge to the other, v 0 crown .. 1 shoulders
    const ov = open * Math.min(1, Math.max(0, (v - 0.16) / 0.3)) ** 0.7, ph = Math.PI / 2 + ov / 2 + u * (Math.PI * 2 - ov), th = v * Math.PI * 0.78, back = -Math.sin(ph); // closed over the crown, the face opening widening below the brow
    let r = 1 + 0.07 * Math.max(0, v - 0.45) * Math.sin(u * 23 + seed) + 0.05 * Math.max(0, v - 0.55) * Math.sin(u * 41 + seed * 2);
    let x = -Math.cos(ph) * Math.sin(th), y = Math.cos(th), z = Math.sin(ph) * Math.sin(th);
    if (y < 0.2) { const k = (0.2 - y); y -= k * (0.7 + 0.15 * Math.sin(u * 17 + seed)) * drop; r += k * (0.55 + 0.45 * back) * drop; } // drapes out over the shoulders
    y += 0.22 * Math.max(0, back) * Math.max(0, 1 - v * 3) ** 2; z += 0.1 * Math.max(0, -back) * Math.max(0, 1 - Math.abs(v - 0.3) * 3); // a soft peak behind the crown, the brim reaching forward over the brow
    const edge = Math.min(u, 1 - u); if (edge < 0.06) r *= 1 - (0.06 - edge) * 0.6; // the face edges turn in a little
    return [x * r, y, z * r]; };
  for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) { pos.push(...at(i / NU, j / NV)); uv.push(i / NU * 3, j / NV * 1.5); }
  for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const a = j * (NU + 1) + i, b = a + 1, c = a + NU + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
  let g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  // rolled rim along the face opening: from one shoulder up over the crown and down the other side
  const rim = []; for (let j = NV; j >= 0; j--) rim.push(new THREE.Vector3(...at(0, j / NV))); for (let j = 1; j <= NV; j++) rim.push(new THREE.Vector3(...at(1, j / NV)));
  const tube = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rim), 60, 0.035, 6, false); tube.deleteAttribute('uv'); tube.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(tube.attributes.position.count * 2), 2));
  g = mergeGeometries([g.toNonIndexed(), tube.toNonIndexed()]); g.computeVertexNormals();
  return cowlGeos[key] = g;
}
// A mane or crest: a double-sided ribbon of see-through strands hanging from a line of points
export function maneStrip(pts, len, base, side = 1) {
  const pos = [], uv = [], ind = []; const n = pts.length;
  for (let i = 0; i < n; i++) { const [x, y, z] = pts[i], l = len * (0.75 + 0.25 * Math.sin(i * 2.1)); pos.push(x, y, z, x + side * l * 0.35, y - l, z - l * 0.15); uv.push(i / (n - 1) * 3, 0, i / (n - 1) * 3, 1); if (i) { const a = (i - 1) * 2; ind.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ind); g.computeVertexNormals();
  return new THREE.Mesh(g, fringeMat(base));
}
// Strand cards hanging from the open edges of a hair or beard surface, so the hairline breaks up instead of ending in a hard edge.
function fringeGeo(hg, len) {
  const ix = hg.index.array, P = hg.attributes.position.array, cnt = new Map(); for (let f = 0; f < ix.length; f += 3) for (let k = 0; k < 3; k++) { const a = ix[f + k], b = ix[f + (k + 1) % 3], key = a < b ? a + ',' + b : b + ',' + a; cnt.set(key, (cnt.get(key) ?? 0) + 1); }
  const pos = [], uv = [], ind = []; let n = 0, s = 3;
  for (const [key, c] of cnt) { if (c !== 1) continue; const [a, b] = key.split(',').map(Number); const A = [P[a * 3], P[a * 3 + 1], P[a * 3 + 2]], B = [P[b * 3], P[b * 3 + 1], P[b * 3 + 2]];
    const l = len * (0.7 + 0.6 * ((s = (s * 1103515245 + 12345) >>> 0) % 1000) / 1000), out = 0.25;
    const mx = (A[0] + B[0]) / 2, mz = (A[2] + B[2]) / 2, ol = Math.hypot(mx, mz + 0.03) || 1, ox = mx / ol * l * out, oz = (mz + 0.03) / ol * l * out;
    pos.push(...A, ...B, B[0] + ox, B[1] - l, B[2] + oz, A[0] + ox, A[1] - l, A[2] + oz); const u0 = n * 0.37 % 1; uv.push(u0, 0, u0 + 0.12, 0, u0 + 0.12, 1, u0, 1);
    ind.push(n * 4, n * 4 + 1, n * 4 + 2, n * 4, n * 4 + 2, n * 4 + 3); n++; }
  if (!n) return null; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ind); g.computeVertexNormals(); return g;
}
const eyeWhiteMH = new THREE.MeshPhysicalMaterial({ color: 0xcfc6bc, roughness: 0.2, clearcoat: 1 });
const pupilM = new THREE.MeshPhysicalMaterial({ color: 0x050505, roughness: 0.05, clearcoat: 1 });
// The body's cross-section at a height (rest pose), arms left out: centre, half-width, half-depth.
function bodySlice(g, J, y) {
  const c = g.userData.sl ??= {}, k = Math.round(y * 100); if (c[k]) return c[k];
  const P = g.attributes.position.array, ax = Math.abs(J.upperL.x) * 0.8; let x1 = 0, z0 = 9, z1 = -9, n = 0;
  for (let i = 0; i < P.length; i += 3) { if (Math.abs(P[i + 1] - y) > 0.018 || Math.abs(P[i]) > ax) continue; x1 = Math.max(x1, Math.abs(P[i])); z0 = Math.min(z0, P[i + 2]); z1 = Math.max(z1, P[i + 2]); n++; }
  return (c[k] = n ? { cz: (z0 + z1) / 2, hw: x1, hd: (z1 - z0) / 2 } : null);
}
// Thin rolled bands along every edge between two material groups of the body, skinned like the body (cached per body shape).
function hemGeos(g) {
  if (g.userData.hems) return g.userData.hems; const ix = g.index.array, P = g.attributes.position, N = g.attributes.normal, SI = g.attributes.skinIndex, SW = g.attributes.skinWeight;
  const triG = new Uint8Array(ix.length / 3); for (const gr of g.groups) for (let t = gr.start / 3; t < (gr.start + gr.count) / 3; t++) triG[t] = gr.materialIndex;
  const edges = new Map(); for (let t = 0; t < triG.length; t++) for (let k = 0; k < 3; k++) { const a = ix[t * 3 + k], b = ix[t * 3 + (k + 1) % 3], key = a < b ? a * 65536 + b : b * 65536 + a, e = edges.get(key); if (e) e.push(triG[t]); else edges.set(key, [triG[t]]); }
  const by = new Map(), A = new THREE.Vector3(), B = new THREE.Vector3(), D = new THREE.Vector3(), U = new THREE.Vector3(), V = new THREE.Vector3(), Na = new THREE.Vector3(), r = 0.0075, S = 6;
  for (const [key, gs] of edges) { if (gs.length !== 2 || gs[0] === gs[1]) continue; const ga = Math.min(gs[0], gs[1]), gb = Math.max(gs[0], gs[1]), pk = ga + ',' + gb; let o = by.get(pk); if (!o) by.set(pk, o = { pos: [], nor: [], si: [], sw: [], ind: [] });
    const a = Math.floor(key / 65536), b = key % 65536; Na.fromBufferAttribute(N, a).add(V.fromBufferAttribute(N, b)).normalize();
    A.fromBufferAttribute(P, a).addScaledVector(Na, 0.004); B.fromBufferAttribute(P, b).addScaledVector(Na, 0.004); D.subVectors(B, A); const len = D.length(); if (len < 1e-5) continue; D.divideScalar(len);
    A.addScaledVector(D, -r * 0.6); B.addScaledVector(D, r * 0.6); U.copy(Na).cross(D).normalize(); V.crossVectors(D, U); const base = o.pos.length / 3;
    for (const [pt, vi] of [[A, a], [B, b]]) for (let k = 0; k < S; k++) { const an = k / S * Math.PI * 2, c = Math.cos(an), sn = Math.sin(an); o.pos.push(pt.x + (U.x * c + V.x * sn) * r, pt.y + (U.y * c + V.y * sn) * r, pt.z + (U.z * c + V.z * sn) * r); o.nor.push(U.x * c + V.x * sn, U.y * c + V.y * sn, U.z * c + V.z * sn);
      for (let q = 0; q < 4; q++) { o.si.push(SI.getComponent(vi, q)); o.sw.push(SW.getComponent(vi, q)); } }
    for (let k = 0; k < S; k++) { const k2 = (k + 1) % S; o.ind.push(base + k, base + S + k, base + k2, base + k2, base + S + k, base + S + k2); } }
  const out = new Map(); for (const [pk, o] of by) { if (!o.ind.length) continue; const hg = new THREE.BufferGeometry(); hg.setAttribute('position', new THREE.Float32BufferAttribute(o.pos, 3)); hg.setAttribute('normal', new THREE.Float32BufferAttribute(o.nor, 3));
    hg.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(o.si, 4)); hg.setAttribute('skinWeight', new THREE.Float32BufferAttribute(o.sw, 4)); hg.setIndex(o.ind); out.set(pk, hg); }
  return (g.userData.hems = out);
}
// Belts, collars and bracers were sized for the old built-up body: move them to the new body's heights and fit them to it.
function fitKit(body, parts, keep, g, J) {
  const hipY = J.hips.y + 0.02, upY = J.upperL.y, nkY = J.neck.y;
  const mapY = y => y <= 1.42 ? hipY + (y - 0.95) * (upY - hipY) / 0.47 : upY + Math.min(1, (y - 1.42) / 0.07) * (nkY - upY);
  const hid = new Set(keep.hide);
  for (const c of body.children) { if (!c.isMesh || hid.has(c) || c === keep.neck || c.userData.rig || c.geometry?.type !== 'TorusGeometry') continue;
    const { radius: R, tube: t } = c.geometry.parameters, y = mapY(c.position.y), sl = bodySlice(g, J, y); if (!sl) continue;
    const collar = c.position.y > 1.3, w = collar ? Math.max(sl.hw, 0.05) : sl.hw, d = collar ? Math.max(sl.hd, 0.045) : sl.hd;
    c.position.set(0, y, sl.cz + (collar ? 0.01 : 0)); c.scale.x = (w + t * 0.85) / R; c.scale.y = (d + t * 0.85) / R; }
  for (const s of ['L', 'R']) { const el = parts['arm' + s]?.userData.elbow; if (!el) continue; const fl = J['fore' + s].distanceTo(J['hand' + s]);
    for (const c of el.children) if (c.userData.acc === 'bracer') { c.position.y = -fl * 0.62; c.scale.set(0.6, 1, 0.6); } }
}
// Fits the rig's joints to the body, hides the old pieces it replaces, and adds the skinned mesh to the body group.
function attachBody(o, parts, keep) {
  const fem = !!o.fem, b = o.bulk ?? 1, kid = !!o.child; let vn = kid ? (fem ? 'k_f' : 'k_m') : (fem ? 'f' : 'm') + (b >= 1.2 ? '_strong' : b >= 1.1 ? (o.stout ? '_heavy' : '_strong') : b <= 0.93 ? '_lean' : '');
  if (!BODY.j.variants[vn]) vn = fem ? 'f' : 'm';
  // a human face uses the body's own sculpted head, shaped by the face sliders; other races keep their own heads
  const mhHead = !!(BODY.j.sliders && !o.head && parts.head), F = o.face ?? {}, sl = (v, k) => v == null ? 0 : Math.max(-1.2, Math.min(1.2, (v - 1) / k));
  let fk = null;
  if (mhHead) { const sk = o.skin?.color, lum = sk ? 0.3 * sk.r + 0.55 * sk.g + 0.15 * sk.b : 0.5, RW = { longwei: [0, 0.55], itzari: [0.05, 0.35], hrimborn: [-0.2, -0.2], volkari: [-0.15, -0.1], sidhe: [-0.2, -0.05], lamassi: [0.15, -0.1], djinnari: [0.1, 0], theronai: [0, -0.1] }[RACE] ?? [0, 0];
    const af = Math.max(-0.3, Math.min(0.8, RW[0] + (0.45 - lum) * 1.1)), as = RW[1], gs = fem ? '_f' : '_m';
    fk = { jaw: sl(F.jaw, 0.3), nose: sl(F.nose, 0.4), brow: sl(F.brow, 0.5), wide: sl(F.wide, 0.07), cheek: sl(F.cheek, 0.6), chin: sl(F.chin, 0.5), long: sl(F.long, 0.06),
      eye: sl(o.eyeK, 0.25), lip: sl(o.lipK, 0.4), elf: o.ears === 'long' ? Math.min(1.2, 0.8 * (o.earK ?? 1)) : 0, ['af' + gs]: af, ['as' + gs]: as }; }
  const { g, J } = bodyGeo(vn, fk), j = BODY.j, body = parts.body;
  // rig joints onto the body's joints
  const set = (grp, at) => { if (grp) grp.position.copy(at); };
  const L = { legL: 'thighL', legR: 'thighR', armL: 'upperL', armR: 'upperR' };
  for (const [k, jn] of Object.entries(L)) { const grp = parts[k]; if (!grp) continue; set(grp, J[jn]); }
  for (const s of ['L', 'R']) { const leg = parts['leg' + s], arm = parts['arm' + s];
    if (leg?.userData.knee) leg.userData.knee.position.set(0, -J['shin' + s].distanceTo(J['thigh' + s]), 0);
    if (arm?.userData.elbow) { arm.userData.elbow.position.set(0, -J['fore' + s].distanceTo(J['upper' + s]), 0.01); if (arm.userData.hand) arm.userData.hand.position.y = -J['hand' + s].distanceTo(J['fore' + s]) + 0.02; } }
  if (parts.head) parts.head.position.set(0, J.head.y + 0.02, J.head.z - 0.02);
  // hide what the body replaces (legs, torso, shoulders, arms); keep hands, head, neck, belt, robe, cloak and armour
  for (const m of keep.hide) m.visible = false;
  // skeleton
  const bones = {}; for (const n of j.bones) { bones[n] = new THREE.Bone(); bones[n].name = n; }
  for (const n of j.bones) { const pn = j.parents[n]; if (pn) { bones[pn].add(bones[n]); bones[n].position.subVectors(J[n], J[pn]); } else bones[n].position.copy(J[n]); }
  const skel = new THREE.Skeleton(j.bones.map(n => bones[n]));
  const skinM = o.skin, cloth = o.cloth, sleeve = o.sleeve ?? cloth, trousers = o.trousers ?? o.cloth2 ?? cloth, boots = o.leather ?? mat('leather', 0x3a2818);
  const headM = mhHead ? headSkin(skinM) : hiddenM;
  const mats = [headM, hiddenM, o.bare ? skinM : sleeve, o.bare && o.bareUpper ? skinM : sleeve, cloth, trousers, trousers, hiddenM];
  if (!parts.legL) mats[5] = mats[6] = hiddenM; // an upper body only (centaurs): the legs belong to the beast below
  const sm = new THREE.SkinnedMesh(g, mats); sm.castShadow = sm.receiveShadow = true; sm.frustumCulled = false; sm.add(bones.hips); sm.bind(skel); sm.userData.rig = 1; body.add(sm);
  // hems: a rolled edge wherever skin meets cloth (neckline, cuffs, trouser hems), so no ragged gap shows between them
  for (const [key, hg] of hemGeos(g)) { const [ga, gb] = key.split(',').map(Number), ma = mats[ga], mb = mats[gb]; if (ma === mb) continue; const m = ma === hiddenM ? mb : mb === hiddenM ? ma : (ma === headM || ma === skinM) ? mb : (mb === headM || mb === skinM) ? ma : gb > ga ? mb : ma;
    if (m === hiddenM || m === headM || m === skinM) continue; const hm = new THREE.SkinnedMesh(hg, m); hm.castShadow = true; hm.frustumCulled = false; hm.userData.rig = 1; body.add(hm); hm.bind(skel, sm.bindMatrix); }
  // rest corrections: turn each limb bone from the body's own pose to the rig's resting direction
  const down = new THREE.Vector3(0, -1, 0), C = {}, q = new THREE.Quaternion();
  const rest = grp => { const r = new THREE.Quaternion(); for (let x = grp; x && x !== body; x = x.parent) r.premultiply(x.quaternion); return r; };
  const MAP = {}; for (const s of ['L', 'R']) { const arm = parts['arm' + s], leg = parts['leg' + s];
    if (arm) { MAP['upper' + s] = arm; MAP['fore' + s] = arm.userData.elbow; MAP['hand' + s] = arm.userData.hand; }
    if (leg) { MAP['thigh' + s] = leg; MAP['shin' + s] = leg.userData.knee; } }
  if (parts.head) MAP.head = parts.head;
  const dirs = { upperL: ['upperL', 'foreL'], foreL: ['foreL', 'handL'], handL: ['foreL', 'handL'], upperR: ['upperR', 'foreR'], foreR: ['foreR', 'handR'], handR: ['foreR', 'handR'], thighL: ['thighL', 'shinL'], shinL: ['shinL', 'ankleL'], thighR: ['thighR', 'shinR'], shinR: ['shinR', 'ankleR'] };
  const R0 = {}; for (const [n, grp] of Object.entries(MAP)) { if (!grp) continue; R0[n] = rest(grp);
    if (dirs[n] && J[dirs[n][1]]) { const d = J[dirs[n][1]].clone().sub(J[dirs[n][0]]).normalize(), want = down.clone().applyQuaternion(R0[n]); C[n] = new THREE.Quaternion().setFromUnitVectors(d, want); } }
  body.userData.mh = { bones, MAP, R0, C, order: j.bones, parents: j.parents, sm, vn, J };
  if (keep.neck) keep.neck.position.y = J.head.y + 0.02 - 1.59;
  fitKit(body, parts, keep, g, J);
  if (mhHead) { paintFace(o, g, J); fitHead(o, parts.head, keep, J, g); }
  for (const c of [...body.children]) if (c.userData.acc === 'chest' && c.geometry?.type === 'LatheGeometry' && c.visible) { // a race's cuirass, fitted to this body
    c.visible = false; const cm = c.material.clone(); cm.normalScale?.setScalar(0.22); mhShell(body, { 4: cm }, 0.018, 4); add(body, new THREE.TorusGeometry(0.16, 0.012, 6, 24), c.material, [0, J.hips.y + 0.05, 0.012], [Math.PI / 2, 0, 0], [fem ? 0.9 : 1, 0.72, 1]); }
  mhSync(body.userData.mh, body);
}
const shellGeos = {};
// Metal worn over the body: clean, lightly hammered plate (the tiled metal texture streaks across the body's uv islands)
const plateMats = new WeakMap(); let hammerT = null;
function plateMat(m) {
  if (!(m.metalness > 0.5)) return m; let p = plateMats.get(m); if (p) return p;
  p = m.clone(); p.map = null; p.roughnessMap = null; const t = pores(); if (t) { hammerT ??= Object.assign(t.clone(), { needsUpdate: true }); hammerT.repeat.set(5, 5); p.normalMap = hammerT; p.normalScale = new THREE.Vector2(0.18, 0.18); } else p.normalMap = null;
  p.roughness = Math.min(p.roughness, 0.34); plateMats.set(m, p); return p;
}
export function mhShell(body, groups, inflate = 0.015, smoothN = 0) {
  const M = body.userData.mh; if (!M) return null; const key = M.vn + '|' + inflate + '|' + smoothN;
  let g = shellGeos[key]; if (!g) { const src = M.sm.geometry; g = src.clone(); const p = g.attributes.position = src.attributes.position.clone(), n = src.attributes.normal;
    for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) + n.getX(i) * inflate, p.getY(i) + n.getY(i) * inflate, p.getZ(i) + n.getZ(i) * inflate);
    if (smoothN) { // plate is smoother than the body under it: relax the shell so muscles and ribs don't show through the metal
      const ix = g.index.array, nb = Array.from({ length: p.count }, () => new Set()), A = p.array, wk = new Map();
      for (let f = 0; f < ix.length; f += 3) for (let k = 0; k < 3; k++) { nb[ix[f + k]].add(ix[f + (k + 1) % 3]); nb[ix[f + k]].add(ix[f + (k + 2) % 3]); }
      for (let i = 0; i < p.count; i++) { const kk = `${Math.round(A[i * 3] * 1e4)},${Math.round(A[i * 3 + 1] * 1e4)},${Math.round(A[i * 3 + 2] * 1e4)}`; let w = wk.get(kk); if (!w) wk.set(kk, w = []); w.push(i); }
      for (const w of wk.values()) if (w.length > 1) { const u = new Set(); for (const i of w) for (const q of nb[i]) u.add(q); for (const i of w) nb[i] = u; } // seams move together
      for (let it = 0; it < smoothN; it++) { const B = A.slice(); for (let i = 0; i < p.count; i++) { const q = nb[i]; if (!q.size) continue; let x = 0, y = 0, z = 0; for (const j of q) { x += B[j * 3]; y += B[j * 3 + 1]; z += B[j * 3 + 2]; } const c = q.size; A[i * 3] = B[i * 3] * 0.5 + x / c * 0.5; A[i * 3 + 1] = B[i * 3 + 1] * 0.5 + y / c * 0.5; A[i * 3 + 2] = B[i * 3 + 2] * 0.5 + z / c * 0.5; } }
      g.computeVertexNormals(); }
    shellGeos[key] = g; }
  const mats = []; for (let r = 0; r < 8; r++) mats.push(groups[r] ? plateMat(groups[r]) : hiddenM);
  const sh = new THREE.SkinnedMesh(g, mats); sh.bind(M.sm.skeleton, M.sm.bindMatrix); sh.castShadow = true; sh.frustumCulled = false; body.add(sh); return sh;
}
const _qa = new THREE.Quaternion(), _qb = new THREE.Quaternion(), _wq = {};
function mhSync(M, body) {
  const W = _wq;
  for (const n of M.order) { const pn = M.parents[n], grp = M.MAP[n], w = W[n] ??= new THREE.Quaternion();
    if (grp && M.R0[n]) { _qa.identity(); for (let x = grp; x && x !== body; x = x.parent) _qa.premultiply(x.quaternion); w.copy(_qa).multiply(_qb.copy(M.R0[n]).invert()); if (M.C[n]) w.multiply(M.C[n]); }
    else if (pn) w.copy(W[pn]); else w.identity();
    if (n === 'hips' || n === 'spine' || n === 'chest' || n === 'neck') w.identity();
    const bq = M.bones[n].quaternion; if (pn) bq.copy(W[pn]).invert().multiply(w); else bq.copy(w); }
}
function add(parent, geo, m, p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1]) {
  const mesh = new THREE.Mesh(geo, m);
  mesh.position.set(...p); mesh.rotation.set(...r);
  if (typeof s === 'number') mesh.scale.setScalar(s); else mesh.scale.set(...s);
  mesh.castShadow = true; mesh.receiveShadow = true; parent.add(mesh); return mesh;
}
const sph = (r, w = 20, h = 14) => new THREE.SphereGeometry(r, w, h);
const cap = (r, l) => new THREE.CapsuleGeometry(r, l, 6, 14);
const cone = (r, h, s = 14) => new THREE.ConeGeometry(r, h, s);
const cyl = (a, b, h, s = 14) => new THREE.CylinderGeometry(a, b, h, s);
const lathe = (pts, s = 28) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), s);
// A limb segment hanging down from its joint: radii sampled along the length, smoothly interpolated (muscle profile).
function limb(len, radii, seg = 18) {
  const pts = [], n = 14; for (let i = 0; i <= n; i++) { const t = i / n, f = t * (radii.length - 1), k = Math.min(radii.length - 2, Math.floor(f)), u = f - k, w = u * u * (3 - 2 * u); pts.push([Math.max(0.001, radii[k] + (radii[k + 1] - radii[k]) * w), -t * len]); }
  pts.unshift([0.0005, 0]); pts.push([0.0005, -len]); return lathe(pts.reverse(), seg);
}
const gauss = (x, s) => Math.exp(-(x * x) / (2 * s * s));
// A sculpted head: an ellipsoid pushed into brow, sockets, nose, cheekbones, jaw and chin. Units are metres.
// Smooth normals across a sphere's seam while keeping its uvs (textures need them).
function seamlessNormals(g) {
  const m = g.clone(); m.deleteAttribute('normal'); m.deleteAttribute('uv'); const mm = mergeVertices(m); mm.computeVertexNormals();
  const key = (a, i) => `${a.getX(i).toFixed(5)},${a.getY(i).toFixed(5)},${a.getZ(i).toFixed(5)}`, map = new Map(), MP = mm.attributes.position, MN = mm.attributes.normal;
  for (let i = 0; i < MP.count; i++) map.set(key(MP, i), i);
  const P = g.attributes.position, N = g.attributes.normal; for (let i = 0; i < P.count; i++) { const j = map.get(key(P, i)); if (j != null) N.setXYZ(i, MN.getX(j), MN.getY(j), MN.getZ(j)); }
  N.needsUpdate = true; return g;
}
const headCache = new Map();
function headGeo(o = {}) {
  const key = JSON.stringify([o.jaw ?? 1, o.nose ?? 1, o.brow ?? 1, o.wide ?? 1, o.cheek ?? 1, o.chin ?? 1, o.long ?? 1]); if (headCache.has(key)) return headCache.get(key);
  const g = new THREE.SphereGeometry(1, 56, 42); const P = g.attributes.position, v = new THREE.Vector3();
  const jaw = o.jaw ?? 1, nose = o.nose ?? 1, brow = o.brow ?? 1, wide = o.wide ?? 1;
  for (let i = 0; i < P.count; i++) {
    v.fromBufferAttribute(P, i); const { x, y, z } = v, front = Math.max(0, z), ax = Math.abs(x);
    let rx = 0.08 * wide, ry = 0.108 * (o.long ?? 1), rz = 0.096;
    rx *= 1 - 0.17 * jaw * smooth(-0.25, -0.95, y) * (0.5 + 0.5 * front) + 0.05 * jaw * gauss(y + 0.55, 0.18) * gauss(z + 0.1, 0.45); // a squarer jaw that narrows late to the chin
    rz *= 1 + 0.12 * smooth(0, -0.6, z) * smooth(-0.3, 0.6, y); // fuller back of the skull
    let px = x * rx, py = y * ry, pz = z * rz * (1 - 0.13 * smooth(0.35, 0.95, z) * smooth(-0.85, -0.2, y) * smooth(0.75, 0.2, y)); // the face is a flatter plane, not a muzzle
    const d = 0.008 * brow * gauss(y - 0.28, 0.09) * gauss(ax - 0.32, 0.3) * front; // brow ridge
    const sock = -0.011 * gauss(y - 0.13, 0.1) * gauss(ax - 0.36, 0.13) * front; // eye sockets
    const cheek = 0.007 * (o.cheek ?? 1) * gauss(y + 0.08, 0.12) * gauss(ax - 0.55, 0.15) * front; // cheekbones
    const chin = 0.01 * jaw * (o.chin ?? 1) * gauss(y + 0.82, 0.12) * gauss(x, 0.22) * front;
    const mouth = -0.0035 * gauss(y + 0.5, 0.03) * gauss(x, 0.22) * front + 0.002 * gauss(y + 0.45, 0.04) * gauss(x, 0.17) * front + 0.002 * gauss(y + 0.56, 0.04) * gauss(x, 0.15) * front - 0.003 * gauss(y + 0.66, 0.05) * gauss(x, 0.2) * front;
    const temple = -0.004 * gauss(y - 0.2, 0.15) * gauss(ax - 0.85, 0.12);
    const k = d + sock + cheek + chin + mouth + temple; const len = Math.hypot(px, py, pz) || 1; px += px / len * k; py += py / len * k; pz += pz / len * k;
    // nose: a ridge from the brow to a rounded tip, with nostril wings
    const nz = nose * (0.009 * smooth(0.16, 0.04, y) * smooth(-0.4, -0.2, y) + 0.012 * gauss(y + 0.24, 0.06)) * gauss(x, 0.07 + 0.05 * smooth(-0.1, -0.3, y)) * smooth(0.6, 0.9, z);
    pz += nz + 0.004 * nose * gauss(y + 0.28, 0.06) * gauss(ax - 0.12, 0.06) * front;
    P.setXYZ(i, px, py, pz);
  }
  seamlessNormals(g); headCache.set(key, g); return g;
}
function smooth(a, b, x) { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }
// A hand: palm, four fingers and a thumb.
function hand(parent, skin, b, y) {
  const h = new THREE.Group(); h.position.set(0, y, 0.01); parent.add(h);
  add(h, sph(0.04 * b, 14, 10), skin, [0, -0.035, 0], [0, 0, 0], [0.95, 1.25, 0.5]);
  for (let k = 0; k < 4; k++) add(h, cap(0.0095 * b, 0.05 - Math.abs(k - 1.5) * 0.006), skin, [(k - 1.5) * 0.019 * b, -0.1, 0.006], [0.25, 0, 0]);
  add(h, cap(0.011 * b, 0.04), skin, [0.035 * b, -0.055, 0.015], [0.3, 0, 0.6]);
  return h;
}

// Tube whose radius tapers from r0 to r1 along a curve (tails, serpents, horns, branches).
export function taperTube(curve, segs, r0, r1, radial = 12, profile = null) {
  // parallel-transport frames (Frenet frames twist or collapse on flat curves)
  const pos = [], uv = [], idx = [], T = new THREE.Vector3(), N = new THREE.Vector3(), B = new THREE.Vector3();
  curve.getTangentAt(0, T); N.set(1, 0, 0); if (Math.abs(T.x) > 0.9) N.set(0, 1, 0); N.addScaledVector(T, -N.dot(T)).normalize();
  for (let i = 0; i <= segs; i++) {
    const t = i / segs, p = curve.getPointAt(t); curve.getTangentAt(t, T); N.addScaledVector(T, -N.dot(T)).normalize(); B.crossVectors(T, N).normalize();
    const r = profile ? profile(t) : lerp(r0, r1, t);
    for (let j = 0; j <= radial; j++) {
      const a = (j / radial) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
      pos.push(p.x + r * (c * N.x + s * B.x), p.y + r * (c * N.y + s * B.y), p.z + r * (c * N.z + s * B.z));
      uv.push(j / radial * 2, t * segs / 6);
    }
  }
  for (let i = 0; i < segs; i++) for (let j = 0; j < radial; j++) {
    const a = i * (radial + 1) + j, b = a + radial + 1; idx.push(a, a + 1, b, b, a + 1, b + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals(); return g;
}
const curve = pts => new THREE.CatmullRomCurve3(pts.map(p => V(...p)));
const glow = (c, i = 3) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: i, roughness: 0.4 });

// ---------- weapons and props ----------
export function sword(len = 0.85, m = mat('metal', 0xcfd3d8, { m: 0.9, r: 0.3 })) {
  const g = new THREE.Group(), gold = mat('metal', 0xb89048, { m: 0.9, r: 0.35 });
  const bl = add(g, bladeGeo(len, t => { const w = 0.026 * (1 - 0.35 * t) * (t > 0.86 ? Math.sqrt(Math.max(0, (1 - t) / 0.14)) : 1); return [0, w]; }, 32, 0.014, 0.1), m); bl.material.side = THREE.DoubleSide;
  guardAndGrip(g, gold, 0.2);
  return g;
}
// cross-guard (tapered, tips bent toward the blade), leather-wrapped grip with ridges, wheel pommel
function guardAndGrip(g, metal, gw = 0.2, grip = 0.17) {
  add(g, taperTube(curve([[-gw / 2, 0.112, 0], [-gw / 4, 0.1, 0], [0, 0.098, 0], [gw / 4, 0.1, 0], [gw / 2, 0.112, 0]]), 16, 0, 0, 8, t => 0.012 - 0.005 * Math.abs(t - 0.5) * 2), metal);
  add(g, sph(0.016, 10, 8), metal, [0, 0.1, 0], [0, 0, 0], [1.4, 1, 1.6]);
  const pts = []; for (let i = 0; i <= 24; i++) { const t = i / 24; pts.push([0.0165 + 0.0025 * Math.sin(t * Math.PI) + 0.0012 * Math.abs(Math.sin(t * Math.PI * 9)), 0.085 - t * grip]); }
  add(g, new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), 12), mat('leather', 0x3a2618, { r: 0.7, bump: 3 }));
  add(g, cyl(0.028, 0.028, 0.016, 18), metal, [0, 0.085 - grip - 0.012, 0], [Math.PI / 2, 0, 0]);
  add(g, cyl(0.012, 0.016, 0.02, 10), metal, [0, 0.085 - grip + 0.004, 0]);
}
function axe(len = 1.3, big = false) {
  const g = new THREE.Group(), wood = mat('bark', 0x5a3f28, { rep: 1 }), iron = mat('metal', 0x8a8d90, { m: 0.85, r: 0.4 });
  add(g, cyl(0.03, 0.035, len, 8), wood, [0, len / 2, 0]);
  const blade = new THREE.Shape(); const w = big ? 0.3 : 0.22;
  blade.moveTo(0, -0.05); blade.lineTo(w * 0.55, -0.07); blade.quadraticCurveTo(w * 0.8, -w * 0.5, w, -w * 0.75); blade.quadraticCurveTo(w * 1.3, 0, w, w * 0.75); blade.quadraticCurveTo(w * 0.8, w * 0.5, w * 0.55, 0.07); blade.lineTo(0, 0.05); blade.lineTo(0, -0.05);
  const bg = new THREE.ExtrudeGeometry(blade, { depth: 0.02, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.006, bevelSegments: 1 });
  add(g, bg, iron, [0.02, len - 0.12, -0.01]);
  if (big) add(g, bg, iron, [-0.02, len - 0.12, 0.01], [0, Math.PI, 0]);
  return g;
}
function club() {
  const g = new THREE.Group(), iron = mat('metal', 0x3a3b3e, { m: 0.8, r: 0.5 });
  add(g, cyl(0.12, 0.05, 1.6, 10), iron, [0, 0.8, 0]);
  for (let i = 0; i < 30; i++) { const y = 0.5 + (i % 10) * 0.11, a = i * 2.1; add(g, cone(0.025, 0.07, 5), iron, [Math.cos(a) * 0.1, y, Math.sin(a) * 0.1], [Math.sin(a) * 1.57, 0, -Math.cos(a) * 1.57]); }
  return g;
}
function staff(top = 0x66ccff) {
  const g = new THREE.Group();
  add(g, cyl(0.025, 0.03, 1.8, 8), mat('bark', 0x4a3524, { rep: 1 }), [0, 0.9, 0]);
  add(g, new THREE.TorusGeometry(0.08, 0.015, 8, 20), mat('metal', 0xc8a050, { m: 0.9, r: 0.3 }), [0, 1.85, 0]);
  add(g, new THREE.OctahedronGeometry(0.06), glow(top, 4), [0, 1.85, 0]);
  return g;
}
function lantern() {
  const g = new THREE.Group(), iron = mat('metal', 0x2a2a2a, { m: 0.8 });
  add(g, cyl(0.07, 0.08, 0.16, 6), new THREE.MeshStandardMaterial({ color: 0xffe0a0, emissive: 0xffb050, emissiveIntensity: 4, transparent: true, opacity: 0.9 }), [0, 0, 0]);
  add(g, cone(0.1, 0.08, 6), iron, [0, 0.12, 0]);
  const l = new THREE.PointLight(0xffb060, 3, 8, 1.6); g.add(l);
  return g;
}

// ---------- humanoid ----------
// o: {skin, cloth, cloth2, leather, height, bulk, robe, head(fn), tail, legs:'human'|'hoof'|'serpent'|'none'}
// Player appearance chosen at character creation, applied while a race model is built.
let LOOK = null;
let RACE = null;
export function buildRace(race, look) { LOOK = look || null; RACE = race; try { return RACES[race].build(); } finally { LOOK = null; RACE = null; } }
export const LOOKS = {
  skin: { midfolk: [0xf1c9a5, 0xd8a888, 0xc08a64, 0x9a6644, 0x6e4630, 0x4a2e20], hrimborn: [0x8ea2b4, 0xa8b8c8, 0x7a8ea4, 0xb8c4cc, 0x6a7e94, 0x9aa8a0], sidhe: [0xeee2da, 0xf4ece4, 0xd8d0e0, 0xc8d8d0, 0xe0c8b8, 0xb8c0d8],
    kitsunari: [0xd0702a, 0xb8501a, 0xe8b070, 0xf0ece0, 0x5a4a3a, 0x8a8a90], anubari: [0x1c1a1a, 0x3a2a1a, 0x6a4a2a, 0x9a7a4a, 0x2a2a32, 0xc8b090], nagari: [0x3f8a5a, 0x2a6a8a, 0x8a7a2a, 0x6a2a5a, 0x2a4a2a, 0xa04a2a],
    theronai: [0xc89868, 0xe0b890, 0xa87a50, 0x8a5a38, 0xf0d0b0, 0x6a4430], itzari: [0xa86a44, 0x8a5434, 0xc08458, 0x6a4028, 0xd09a6a, 0x5a3420], volkari: [0xdcbc9c, 0xf0d4bc, 0xc8a080, 0xe8c8a8, 0xb08a68, 0xf6e2d0],
    longwei: [0xe2c49c, 0xf0d8b8, 0xd0a880, 0xb8906a, 0xc8d8b0, 0xe8c8c0], lamassi: [0xb88058, 0x9a6440, 0xd09a70, 0x7a5034, 0xc08a60, 0x5e3c26], djinnari: [0x4a6ac8, 0x2a3a8a, 0x8a3ac8, 0xc84a2a, 0x3a9aa0, 0x6a6a7a] },
  hair: [0x1a1410, 0x3a2a1a, 0x6a3a1a, 0xa0602a, 0xc8a060, 0xe8e0d0, 0x8a1a10, 0x50585e],
  eyes: [0x4a3420, 0x3a6a9a, 0x4a7a4a, 0x7a6a4a, 0x8a8a9a, 0xb08020],
  hairStyles: ['short', 'long', 'braids', 'topknot', 'shaved', 'bun', 'ponytail', 'mohawk', 'curly'],
  paints: ['band', 'stripes', 'spiral', 'chin'],
  beards: [['none', 0], ['stubble', 0.05], ['short', 0.1], ['full', 0.2]],
  humanFace: ['midfolk', 'hrimborn', 'sidhe', 'theronai', 'itzari', 'volkari', 'longwei', 'lamassi', 'djinnari'],
};
function applyLook(o, L) {
  const r = { ...o };
  if (L.skin != null && o.skin) { r.skin = o.skin.clone(); r.skin.color.setHex(L.skin); if (r.skin.sheenColor) r.skin.sheenColor = new THREE.Color(L.skin).lerp(new THREE.Color(0xff6040), 0.5); }
  r.bulk = (o.bulk ?? 1) * (L.bulk ?? 1); r.height = (o.height ?? 1) * (L.height ?? 1);
  if (L.face) r.face = L.face;
  if (L.eye != null && !o.eyeMat) r.eyeColor = L.eye;
  if (L.hairColor != null) r.hairMat = mat('fur', L.hairColor, { r: 0.65 });
  if (L.hairStyle) { r.hairStyle = L.hairStyle; r.longHair = L.hairStyle === 'long' || L.hairStyle === 'braids'; if (L.hairStyle === 'shaved') r.hair = null; else if (r.hair === null) delete r.hair; }
  if (L.beard != null) r.beard = L.beard || undefined;
  // gender: a woman is a little lighter and shorter on average, with a narrower waist and fuller hips, no beard unless chosen,
  // and longer hair unless a style was picked
  if (L.cloth != null && o.cloth) { r.cloth = o.cloth.clone(); r.cloth.color.setHex(L.cloth); if (o.sleeve === o.cloth) r.sleeve = r.cloth; }
  if (L.cloth2 != null && (o.cloth2 || o.cloth)) { r.cloth2 = (o.cloth2 ?? o.cloth).clone(); r.cloth2.color.setHex(L.cloth2); if (o.trousers) r.trousers = r.cloth2; }
  // parts made of the body itself (bare legs, furred arms, a muzzle of the same coat) take the chosen skin, not a clothing colour
  for (const k of ['cloth2', 'sleeve', 'trousers', 'cloth']) if (o[k] && o[k] === o.skin) r[k] = r.skin;
  if (L.skin != null && o.muzzle && o.muzzle !== o.skin) { r.muzzle = o.muzzle.clone(); r.muzzle.color = new THREE.Color(L.skin).lerp(new THREE.Color(0xf4eee2), 0.72); } // a pale muzzle stays a paler shade of the chosen coat
  if (L.lip != null) r.lip = L.lip;
  for (const k of ['eyeK', 'lipK', 'earK', 'shK', 'hipK', 'browK']) if (L[k] != null) r[k] = L[k];
  if (L.paint) r.paint = L.paint; if (L.paintColor != null) r.paintColor = L.paintColor; if (L.scar) r.scar = L.scar; if (L.earring) r.earring = L.earring;
  if (L.child) r.child = true;
  if (L.gender !== 'f' && !L.child) { r.jaw = (r.jaw ?? 1) * 1.12; r.brow = (r.brow ?? 1) * 1.1; r.shK = (r.shK ?? 1) * 1.05; }
  if (L.gender === 'f' && !L.child) { r.jaw = (r.jaw ?? 1) * 0.7; r.brow = (r.brow ?? 1) * 0.72; r.lipK = (r.lipK ?? 1) * 1.15; r.eyeK = (r.eyeK ?? 1) * 1.06; }
  if (L.gender === 'f') { r.fem = !L.child; if (L.beard == null) r.beard = undefined; if (!L.hairStyle && r.hair !== null && !r.hairStyle) r.longHair = true; r.bulk = (r.bulk ?? 1) * 0.93; r.height = (r.height ?? 1) * 0.955; }
  return r;
}
// ---------- modern clothes ----------
// Three thousand years on, everyone dresses for the city: jeans and jackets, hoodies, coats, suits and uniforms, picked from
// the colours in the person's look, while each people keeps its own head, skin, tail or coils.
const WEAR = ['hoodie', 'jacket', 'coat', 'suit', 'bomber', 'tee', 'denim'], JEANS = [0x2a3a56, 0x1c1e24, 0x3a4658, 0x4a4438, 0x2c3038, 0x586878];
function modernize(o, L) {
  if (L.wear === 'old') return o; // people of the first age, for the opening
  const hue = o.cloth?.color?.getHex?.() ?? 0x5a6e8a, h = (hue * 2654435761 >>> 0) / 4294967296, wear = L.wear ?? WEAR[Math.floor(h * WEAR.length)], serp = o.legs === 'serpent' || o.legs === 'none';
  const r = { ...o, modern: true, wear, bare: wear === 'tee', bareUpper: false, robe: false, skirt: false, cloak: null, chest: null, pauldron: null, bracer: null, sleeve: null };
  const top = wear === 'police' || wear === 'suit' ? hue : hue, low = L.cloth2 != null ? L.cloth2 : JEANS[Math.floor(h * 97) % JEANS.length], dk = new THREE.Color(low), l = 0.3 * dk.r + 0.6 * dk.g + 0.1 * dk.b; if (l > 0.12) dk.multiplyScalar(0.12 / l);
  r.jacketC = top; r.trousers = r.cloth2 = mat('cloth', wear === 'suit' ? new THREE.Color(top).multiplyScalar(0.55).getHex() : dk.getHex(), { r: 0.85, rep: 2 });
  r.cloth = mat('cloth', ['jacket', 'coat', 'suit', 'bomber', 'denim'].includes(wear) ? [0xd8d8d4, 0x2a2c30, 0x8a8e94, 0xb8b0a0][Math.floor(h * 31) % 4] : top, { r: 0.85 });
  r.leather = mat('leather', [0x18181a, 0xd8d8d6, 0x3a2418, 0x6a1c1c][Math.floor(h * 53) % 4], { r: 0.6 });
  if (['midfolk', 'theronai', 'volkari', 'itzari', 'djinnari', 'lamassi', 'hrimborn'].includes(RACE)) r.crown = RACE === 'hrimborn' ? o.crown : L.hat === 'cap' || (L.gender !== 'f' && h > 0.62 && h < 0.8) ? capHat(low) : null;
  if (serp) r.trousers = o.cloth2;
  return r;
}
const capHat = c => h => { const m = mat('cloth', c, { r: 0.8 }); add(h, new THREE.SphereGeometry(0.112, 20, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), m, [0, 0.135, -0.01], [-0.12, 0, 0], [0.95, 0.85, 1.12]); add(h, cyl(0.075, 0.075, 0.008, 18), m, [0, 0.135, 0.11], [0.12, 0, 0], [1, 1, 1.05]); };
// Jackets and coats are a second layer over the body, with a collar, a zip or lapels, and whatever the job needs.
function wearModern(parts, o) {
  const B = parts.body, J = B.userData.mh.J, w = o.wear, c = o.jacketC, b = o.bulk ?? 1, fem = !!o.fem; if (w === 'tee') return;
  const m = w === 'jacket' ? mat('leather', new THREE.Color(c).multiplyScalar(0.6).getHex(), { r: 0.5 }) : mat('cloth', w === 'denim' ? 0x3a5478 : c, { r: w === 'suit' ? 0.7 : 0.85, rep: w === 'suit' ? 3 : 1 });
  mhShell(B, { 2: m, 3: m, 4: m }, w === 'coat' ? 0.026 : w === 'suit' ? 0.012 : 0.018, w === 'suit' ? 1 : 3);
  const nk = J.neck.y, hp = J.hips.y, trim = mat('metal', 0x9a9ea4, { m: 0.8, r: 0.4 }), dark = mat('cloth', 0x16181c), hw = (fem ? 0.092 : 0.1) * b;
  if (w === 'hoodie') { add(B, new THREE.TorusGeometry(0.075, 0.032, 10, 24), m, [0, nk - 0.005, -0.022], [Math.PI / 2 + 0.35, 0, 0], [1.05, 1.15, 1]); add(B, sph(0.085, 16, 10), m, [0, nk - 0.055, -0.1], [0.4, 0, 0], [1, 0.8, 0.45]); }
  else add(B, new THREE.TorusGeometry(0.066, w === 'suit' ? 0.012 : 0.019, 8, 24), w === 'police' ? dark : m, [0, nk + 0.006, -0.012], [Math.PI / 2 + 0.28, 0, 0], [1, 1.1, 1]);
  add(B, new THREE.TorusGeometry(0.155, 0.016, 8, 28), w === 'police' ? dark : m, [0, hp + 0.03, 0.008], [Math.PI / 2, 0, 0], [(fem ? 0.98 : 1) * b, 0.76 * b, 1]);
  const front = y => { const sl = bodySlice(B.userData.mh.sm.geometry, J, y); return sl ? sl.cz + sl.hd : 0.11; };
  if (w === 'suit') { for (let i = 0; i < 6; i++) { const y = nk - 0.05 - i * 0.045; add(B, new THREE.BoxGeometry(0.075 - i * 0.012, 0.048, 0.006), mat('cloth', 0xe8e8e4), [0, y, front(y) + 0.012]); add(B, new THREE.BoxGeometry(0.024, 0.05, 0.006), mat('cloth', o.trousers.color.getHex() ^ 0x5a2030), [0, y, front(y) + 0.017]); } }
  else if (w !== 'hoodie') for (let i = 0; i < 9; i++) { const y = nk - 0.05 - i * (nk - hp - 0.08) / 9; add(B, new THREE.BoxGeometry(0.008, 0.045, 0.005), w === 'police' ? dark : trim, [0, y, front(y) + 0.022]); }
  if (w === 'coat') { const k = add(B, new THREE.CylinderGeometry(0.175 * b, 0.27 * b, 0.62, 26, 3, true, 0.22, Math.PI * 2 - 0.44), m, [0, hp - 0.27, 0.005], [0, 0, 0], [1, 1, 0.86]); k.material = m.clone(); k.material.side = THREE.DoubleSide; }
  if (w === 'police') { const vest = mat('cloth', 0x101318, { rep: 2 }); mhShell(B, { 4: vest }, 0.034, 5); add(B, new THREE.BoxGeometry(0.1, 0.03, 0.008), glow(0x9adcff, 0.9), [0, (nk + hp) / 2 + 0.1, front((nk + hp) / 2 + 0.1) + 0.04]); for (const x of [-0.07, 0.07]) add(B, new THREE.BoxGeometry(0.05, 0.07, 0.03), vest, [x, hp + 0.12, front(hp + 0.12) + 0.045]); }
}
export function humanoid(o) {
  if (LOOK) o = applyLook(o, LOOK);
  if (RACE && !LOOK?.ancient) o = modernize(o, LOOK || {});
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const b = o.bulk ?? 1, skin = o.skin, cloth = o.cloth, cloth2 = o.cloth2 ?? o.cloth, leather = o.leather ?? mat('cloth', 0x4a3320);
  const parts = {}, hide = [];
  // legs
  if (o.legs !== 'serpent' && o.legs !== 'none') {
    for (const s of [-1, 1]) {
      // leg kinds: human; paw (cat); hoof (goat: cloven); horse (one solid hoof); talon (bird's foot); empusa (one donkey leg, one bronze leg)
      const lt = o.legs === 'empusa' ? (s < 0 ? 'horse' : 'bronze') : o.legs, digi = lt === 'hoof' || lt === 'horse' || lt === 'talon' || lt === 'paw';
      const fm = lt === 'bronze' ? mat('metal', 0xb07a3a, { m: 1, r: 0.35 }) : o.trousers ?? cloth2;
      const leg = new THREE.Group(); leg.position.set(s * 0.1 * b, 0.92, 0); body.add(leg);
      hide.push(add(leg, limb(0.42, [0.088, 0.094, 0.082, 0.066, 0.056].map(r => r * b)), fm, [0, 0.02, 0], [0, 0, 0], [1, 1, 1.08]));
      const knee = new THREE.Group(); knee.position.y = -0.39; leg.add(knee); leg.userData.knee = knee; knee.userData.rig = 1;
      hide.push(add(knee, sph(0.05 * b, 14, 10), fm, [0, -0.01, 0.028], [0, 0, 0], [1, 0.9, 0.7])); // kneecap
      if (!digi) add(knee, limb(0.4, [0.054, 0.064, 0.058, 0.044, 0.036].map(r => r * b)), fm, [0, 0, 0], [0, 0, 0], [1, 1, 1.12]);
      if (digi) { // an animal's hind leg: shin sweeping back to a high hock, a long cannon bone forward, then the foot
        const hoofM = mat('stone', 0x1e1a16, { r: 0.5 }), scaleM = mat('stone', 0xb89a50, { r: 0.55, bump: 2 }), lowM = lt === 'talon' ? scaleM : fm;
        add(knee, limb(0.3, [0.062, 0.066, 0.054, 0.042, 0.036].map(r => r * b)), fm, [0, 0, 0.01], [0.55, 0, 0]);
        const hock = new THREE.Group(); hock.position.set(0, -0.255, -0.157); knee.add(hock);
        add(hock, sph(0.04 * b, 10, 8), lowM);
        add(hock, limb(0.27, (lt === 'talon' ? [0.03, 0.027, 0.024, 0.022, 0.024] : [0.036, 0.034, 0.03, 0.028, 0.03]).map(r => r * b)), lowM, [0, 0, 0], [-0.62, 0, 0]);
        if (lt === 'hoof') for (const sd of [-1, 1]) add(hock, cone(0.026 * b, 0.07, 6), hoofM, [sd * 0.017 * b, -0.235, 0.165], [Math.PI + 0.25, 0, 0], [1, 1, 1.4]);
        else if (lt === 'paw') { add(hock, sph(0.05 * b, 12, 10), fm, [0, -0.25, 0.19], [0, 0, 0], [1, 0.55, 1.5]); }
        else if (lt === 'horse') { add(hock, sph(0.042 * b, 10, 8), fm, [0, -0.2, 0.15]); add(hock, cyl(0.04 * b, 0.055 * b, 0.07, 12), hoofM, [0, -0.25, 0.172], [0.15, 0, 0]); }
        else { const clawM = mat('stone', 0x1a1612, { r: 0.4 }); // three toes forward, one back, each with a hooked claw, as on the Burney relief
          for (const a of [-0.45, 0, 0.45]) { const t = new THREE.Group(); t.position.set(0, -0.235, 0.165); t.rotation.y = a; hock.add(t); add(t, cap(0.016 * b, 0.13), scaleM, [0, 0, 0.07], [Math.PI / 2, 0, 0]); add(t, cone(0.014 * b, 0.06, 5), clawM, [0, -0.02, 0.15], [Math.PI / 2 + 0.6, 0, 0]); }
          add(hock, cap(0.014 * b, 0.08), scaleM, [0, -0.235, 0.12], [-Math.PI / 2, 0, 0]); add(hock, cone(0.012 * b, 0.05, 5), clawM, [0, -0.25, 0.07], [-Math.PI / 2 - 0.6, 0, 0]); } }
      else { const fl = lt === 'bronze' ? fm : leather; add(knee, limb(0.22, [0.058, 0.062, 0.056, 0.052].map(r => r * b)), fl, [0, -0.25, 0]); add(knee, sph(0.06 * b, 16, 10), fl, [0, -0.475, 0.055], [0, 0, 0], [0.95, 0.62, 2.05]); add(knee, new THREE.CylinderGeometry(0.058 * b, 0.06 * b, 0.022, 16), lt === 'bronze' ? fm : mat('bark', 0x2a2018, { r: 0.9 }), [0, -0.51, 0.055], [0, 0, 0], [1, 1, 2.1]); }
      if (!digi) { const shin = knee.children.filter(c => c.isMesh)[1]; if (shin) hide.push(shin); } // boots stay
      parts[s < 0 ? 'legL' : 'legR'] = leg;
    }
  }
  // torso
  const shK = o.shK ?? 1, hipK = o.hipK ?? 1, shape = pts => pts.map(([rr, y]) => [rr * (y < 1.06 ? hipK : y > 1.24 ? shK : 1), y]);
  const torso = add(body, lathe(shape(o.fem ? [[0, 0.84], [0.185, 0.85], [0.218, 0.93], [0.19, 1.02], [0.138, 1.1], [0.15, 1.2], [0.178, 1.29], [0.188, 1.37], [0.18, 1.44], [0.135, 1.5], [0.066, 1.54], [0, 1.545]] : [[0, 0.84], [0.165, 0.85], [0.19, 0.93], [0.175, 1.02], [0.158, 1.1], [0.172, 1.2], [0.196, 1.3], [0.214, 1.38], [0.205, 1.44], [0.15, 1.5], [0.075, 1.54], [0, 1.545]]), 36), cloth, [0, 0, 0], [0, 0, 0], [b, 1, 0.72 * b]);
  hide.push(torso); const nC = body.children.length; if (o.chest) { o.chest(body, b); for (const c of body.children.slice(nC)) c.userData.acc = 'chest'; }
  if (o.fem) { const plate = body.children.slice(nC).find(c => c.geometry?.type === 'LatheGeometry'); // a clothed bust, shaped into the breastplate when the outfit has one
    for (const s of [-1, 1]) hide.push(add(body, sph(plate ? 0.082 : 0.074, 16, 12), plate ? plate.material : cloth, [s * 0.07 * b * (o.shK ?? 1), 1.3, (plate ? 0.11 : 0.098) * b], [0.25, 0, 0], [b, 0.92, 0.78 * b])); }
  if (o.robe || o.skirt) {
    const low = o.robe ? 0.06 : 0.55;
    add(body, lathe([[0.19, 0.98], [0.23, 0.8], [0.29, low + 0.15], [0.31, low]], 28).toNonIndexed(), o.robeMat ?? cloth, [0, 0, 0], [0, 0, 0], [b, 1, 0.8 * b]).material.side = THREE.DoubleSide;
  }
  add(body, new THREE.TorusGeometry(0.185, 0.025, 8, 24), leather, [0, 0.95, 0], [Math.PI / 2, 0, 0], [b, 0.72 * b, 1]);
  // arms
  for (const s of [-1, 1]) {
    const arm = new THREE.Group(); arm.position.set(s * (o.fem ? 0.218 : 0.235) * b * (o.shK ?? 1), 1.42, 0); arm.rotation.z = s * 0.12; body.add(arm);
    hide.push(add(arm, sph(0.068 * b, 16, 12), o.sleeve ?? cloth, [0, -0.01, 0], [0, 0, 0], [1.05, 0.9, 1])); // shoulder
    hide.push(add(arm, limb(0.3, [0.06, 0.062, 0.058, 0.047, 0.042].map(r => r * b)), o.sleeve ?? cloth, [0, -0.02, 0], [0, 0, 0], [1, 1, 1.05]));
    const elbow = new THREE.Group(); elbow.position.set(0, -0.3, 0.01); arm.add(elbow); arm.userData.elbow = elbow; elbow.userData.rig = 1;
    hide.push(add(elbow, sph(0.047 * b, 12, 10), o.bare ? skin : (o.sleeve ?? cloth), [0, 0, 0.004])); // elbow
    hide.push(add(elbow, limb(0.28, [0.044, 0.048, 0.042, 0.033, 0.028].map(r => r * b)), o.bare ? skin : (o.sleeve ?? cloth), [0, -0.01, 0.005], [0.08, 0, 0], [1.08, 1, 0.92]));
    if (o.bracer) add(elbow, cyl(0.06 * b, 0.058 * b, 0.12, 12), o.bracer, [0, -0.15, 0.01]).userData.acc = 'bracer';
    const hand_ = hand(elbow, skin, b, -0.285); hand_.userData.rig = 1; hand_.userData.skin = skin; hand_.userData.b = b;
    if (o.claws) for (let k = 0; k < 3; k++) add(elbow, cone(0.012, 0.06, 5), o.claws, [(k - 1) * 0.022, -0.36, 0.03], [0.4, 0, 0]);
    if (o.pauldron) pauldron(arm, s, o.pauldron, b, add);
    parts[s < 0 ? 'armL' : 'armR'] = arm; arm.userData.hand = hand_;
  }
  // neck and head
  const neckM = add(body, lathe([[0.001, 1.49], [0.1 * b, 1.49], [0.062 * b, 1.52], [0.046 * b, 1.56], [0.044 * b, 1.62], [0.001, 1.63]], 20), skin, [0, 0, 0.008]);
  const head = new THREE.Group(); head.position.set(0, 1.59, 0.01); body.add(head); parts.head = head;
  (o.head ?? humanHead)(head, o);
  if (o.cloak) {
    const cl = add(body, new THREE.CylinderGeometry(0.24 * b, 0.42 * b, 1.3, 20, 4, true, Math.PI * 0.55, Math.PI * 0.9), o.cloak, [0, 0.86, -0.03]);
    cl.material.side = THREE.DoubleSide;
  }
  for (const k of ['armL', 'armR', 'legL', 'legR']) if (parts[k]) for (const c of parts[k].children) { c.userData.rig = 1; if (c === parts[k].userData.elbow || c === parts[k].userData.knee) for (const d of c.children) d.userData.rig = 1; }
  parts.body = body;
  if (o.extra) o.extra(body, parts, b, o);
  g.scale.setScalar(o.height ?? 1);
  if (o.modern) { for (const arm of [parts.armL, parts.armR]) for (const c of [...(arm?.children || [])]) if (!c.userData.rig && c.position.y < -0.3) arm.remove(c); parts.sword = null; } // no swords and shields on the way to work
  parts.fem = !!o.fem; g.userData.parts = parts;
  if (BODY && (LOOK || o.mh !== false) && !o.noBody && ((!o.legs || o.legs === 'human') && parts.legL || o.upper && o.legs === 'none') && parts.armL) { try { attachBody(o, parts, { hide, neck: neckM }); } catch (e) { console.warn('body', e); } }
  if (o.modern && parts.body?.userData.mh) wearModern(parts, o);
  return g;
}
const paintMats = {};
const eyeWhite = new THREE.MeshPhysicalMaterial({ color: 0xe8e2da, roughness: 0.2, clearcoat: 1 }), eyeMats = {}, lipMats = {};
const lipMat = o => lipMats[o.lip ?? 0xa86a5a] ??= new THREE.MeshPhysicalMaterial({ color: o.lip ?? 0xa86a5a, roughness: 0.45, sheen: 0.3 });
// Hair: a cap that follows the skull, cut at the hairline, with clumped strands pushed out of it.
let hairG = null;
function hairGeo() {
  if (hairG) return hairG; const g = new THREE.SphereGeometry(1, 48, 28, 0, Math.PI * 2, 0, Math.PI * 0.56); const P = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); const a = Math.atan2(v.x, v.z), clump = 0.004 * Math.sin(a * 14 + v.y * 6) + 0.003 * Math.sin(a * 31 - v.y * 11);
    const fr = Math.max(0, v.z); let x = v.x * 0.087, y = v.y * 0.118, z = v.z * 0.105 * (1 + 0.1 * Math.max(0, -v.z));
    const lift = 0.006 + clump + 0.012 * Math.max(0, -v.z) * (1 - v.y); x += v.x * lift; y += 0.004 + v.y * lift * 0.5; z += v.z * lift; y -= fr * 0.0; P.setXYZ(i, x, y, z); }
  g.rotateX(-0.55); g.translate(0, 0.006, -0.008); seamlessNormals(g); return (hairG = g);
}
function eyes(h, y, z, sep, m, r = 0.014) { for (const s of [-1, 1]) add(h, sph(r, 10, 8), m, [s * sep, y, z]); }
export function humanHead(h, o) {
  const skin = o.skin, hm = o.hairMat ?? mat('fur', o.hair ?? 0x3a2a1a, { r: 0.7 }), n0 = h.children.length, tag = (k, from) => { for (let i = from; i < h.children.length; i++) h.children[i].userData.hk = k; };
  add(h, headGeo(o.face), skin, [0, 0.1, 0.005]);
  // eyes: white, iris and a glossy pupil, set into the sockets
  const iris = o.eyeMat ?? (eyeMats[o.eyeColor ?? 0x4a3420] ??= new THREE.MeshPhysicalMaterial({ color: o.eyeColor ?? 0x4a3420, roughness: 0.15, clearcoat: 1 }));
  const ek = o.eyeK ?? 1;
  for (const s of [-1, 1]) { add(h, sph(0.0135 * ek, 14, 10), eyeWhite, [s * 0.03, 0.112, 0.068]); add(h, sph(0.0075 * ek, 12, 8), iris, [s * 0.03, 0.112, 0.068 + 0.0125 * ek], [0, 0, 0], [1, 1, 0.45]); add(h, new THREE.SphereGeometry(0.0142 * ek, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.42), o.skin, [s * 0.03, 0.1125, 0.0675], [0.35, 0, 0]); }
  tag('face', n0); const nb = h.children.length;
  for (const s of [-1, 1]) add(h, cap(0.0042 * (o.browK ?? 1), 0.03), hm, [s * 0.031, 0.13, 0.083], [0, 0, Math.PI / 2 + s * 0.12]); // brows
  tag('brow', nb); const nl = h.children.length;
  add(h, cap(0.005 * (o.lipK ?? 1), 0.022 * (0.8 + 0.2 * (o.lipK ?? 1))), lipMat(o), [0, 0.05, 0.086], [0, 0, Math.PI / 2], [1, 1, 0.7]); // lips
  if (o.ears === 'long') for (const s of [-1, 1]) add(h, cone(0.025, 0.16 * (o.earK ?? 1), 8), skin, [s * 0.12, 0.13, -0.02], [0.3, 0, s * -1.1]);
  else for (const s of [-1, 1]) { add(h, new THREE.TorusGeometry(0.017, 0.006, 8, 16, Math.PI * 1.4), skin, [s * 0.078, 0.105, -0.01], [0, s * 1.35, -0.6], [1, 1.35, 1]); add(h, sph(0.014, 10, 8), skin, [s * 0.076, 0.1, -0.012], [0, 0, 0], [0.45, 1.1, 0.8]); }
  tag('face', nl);
  if (o.hair !== null) {
    add(h, hairGeo(), hm, [0, 0.1, 0.005]).userData.hk = 'cap';
    if (o.hairStyle === 'topknot') { add(h, sph(0.035, 14, 10), hm, [0, 0.235, -0.04]); add(h, new THREE.TorusGeometry(0.02, 0.006, 6, 14), mat('cloth', 0x8a1a1a), [0, 0.21, -0.035], [Math.PI / 2, 0, 0]); }
    if (o.hairStyle === 'braids') for (const sd of [-1, 1]) add(h, new THREE.Mesh(taperTube(curve([[sd * 0.075, 0.08, -0.03], [sd * 0.085, -0.02, -0.01], [sd * 0.08, -0.14, 0.02], [sd * 0.075, -0.24, 0.03]]), 16, 0.018, 0.01, 8)).geometry, hm);
    if (o.longHair && o.hairStyle !== 'braids') add(h, lathe([[0.1, 0.12], [0.11, 0], [0.1, -0.2], [0.06, -0.32]], 20), hm, [0, 0.06, -0.05], [0.12, 0, 0], [1, 1, 0.6]);
  }
  if (o.hair !== null && o.hairStyle === 'bun') add(h, sph(0.045, 14, 10), hm, [0, 0.17, -0.1]);
  if (o.hair !== null && o.hairStyle === 'ponytail') add(h, new THREE.Mesh(taperTube(curve([[0, 0.16, -0.1], [0, 0.1, -0.15], [0, -0.02, -0.16], [0, -0.16, -0.14]]), 16, 0.026, 0.012, 8)).geometry, hm);
  if (o.hair !== null && o.hairStyle === 'mohawk') add(h, new THREE.BoxGeometry(0.022, 0.05, 0.2), hm, [0, 0.215, -0.01], [0.25, 0, 0]);
  if (o.hair !== null && o.hairStyle === 'curly') for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; add(h, sph(0.03, 8, 6), hm, [Math.sin(a) * 0.085, 0.17 + 0.03 * Math.cos(a * 2), Math.cos(a) * 0.08 - 0.02]); }
  // face paint, tattoos and scars, and earrings
  if (o.paint) { const pm = paintMats[o.paintColor ?? 0x2a3a8a] ??= new THREE.MeshStandardMaterial({ color: o.paintColor ?? 0x2a3a8a, roughness: 0.8 });
    if (o.paint === 'band') add(h, new THREE.BoxGeometry(0.15, 0.02, 0.012), pm, [0, 0.112, 0.078]);
    if (o.paint === 'stripes') for (const s2 of [-1, 1]) for (let k = 0; k < 3; k++) add(h, new THREE.BoxGeometry(0.022, 0.004, 0.006), pm, [s2 * 0.045, 0.085 - k * 0.011, 0.079], [0, s2 * 0.5, 0]);
    if (o.paint === 'chin') add(h, new THREE.BoxGeometry(0.006, 0.03, 0.006), pm, [0, 0.025, 0.084]);
    if (o.paint === 'spiral') for (const s2 of [-1, 1]) add(h, new THREE.TorusGeometry(0.012, 0.0022, 6, 18, Math.PI * 1.6), pm, [s2 * 0.05, 0.085, 0.075], [0, s2 * 0.6, 0]); }
  if (o.scar) { const sm = paintMats.scar ??= new THREE.MeshStandardMaterial({ color: 0xc89a8a, roughness: 0.6 }); const sd = o.scar === 'right' ? 1 : -1;
    add(h, new THREE.BoxGeometry(0.004, 0.06, 0.006), sm, [sd * 0.034, 0.105, 0.08], [0, 0, sd * 0.25]); }
  if (o.earring) { const em = paintMats['ear' + o.earring] ??= new THREE.MeshStandardMaterial({ color: o.earring === 'silver' ? 0xd0d4d8 : 0xe0b040, metalness: 1, roughness: 0.3 });
    for (const s2 of [-1, 1]) add(h, new THREE.TorusGeometry(0.008, 0.0018, 6, 12), em, [s2 * (o.ears === 'long' ? 0.1 : 0.079), 0.075, -0.008], [0, s2 * 1.4, 0]); }
  if (o.beard) add(h, cone(0.08, o.beard, 14), hm, [0, -0.03 - o.beard / 2 + 0.04, 0.06], [Math.PI + 0.15, 0, 0], [1, 1, 0.7]).userData.hk = 'beard';
  if (o.hood) add(h, new THREE.SphereGeometry(0.15, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.62), o.hood, [0, 0.1, -0.03], [-0.45, 0, 0], [1, 1.2, 1.15]).material.side = THREE.DoubleSide;
  if (o.crown) o.crown(h);
}
function muzzleHead(h, o, { snout = 0.16, earH = 0.12, earR = 0.045, jaw = true } = {}) {
  const fur = o.skin, dark = o.nose ?? new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.3 });
  add(h, sph(0.11, 24, 18), fur, [0, 0.11, -0.01], [0, 0, 0], [1, 1, 1.1]);
  add(h, cone(0.065, snout, 16), o.muzzle ?? fur, [0, 0.08, 0.08 + snout / 2], [Math.PI / 2, 0, 0], [1, 1, 0.75]);
  add(h, sph(0.018, 10, 8), dark, [0, 0.09, 0.08 + snout]);
  if (jaw) add(h, cone(0.045, snout * 0.85, 12), o.muzzle ?? fur, [0, 0.045, 0.07 + snout * 0.42], [Math.PI / 2 + 0.12, 0, 0], [1, 1, 0.5]);
  for (const s of [-1, 1]) add(h, cone(earR, earH, 4), fur, [s * 0.06, 0.2 + earH / 2 - 0.02, -0.03], [-0.15, 0, s * -0.2], [1, 1, 0.45]);
  eyes(h, 0.13, 0.085, 0.045, o.eyeMat ?? glow(0xffb030, 1.2), 0.016);
}

// ---------- races ----------
const shade = (m, k) => { const c = m.clone(); c.color = m.color.clone().multiplyScalar(k); return c; };
export const RACES = {
  midfolk: { name: 'Midfolk', build() {
    const skin = mat('skin', 0xd8a888, { r: 0.6, bump: 0.5 });
    return humanoid({ skin, cloth: mat('cloth', 0x5a6e8a), cloth2: mat('cloth', 0x5a4632), leather: mat('cloth', 0x4a3320), hair: 0x4a2e1a,
      pauldron: mat('metal', 0x9a9ea4, { m: 0.85, r: 0.35 }), bracer: mat('metal', 0x9a9ea4, { m: 0.85, r: 0.35 }),
      chest: (p, b) => add(p, lathe([[0.19, 1.05], [0.205, 1.2], [0.225, 1.36], [0.17, 1.46]]), mat('metal', 0xa8acb2, { m: 0.85, r: 0.3 }), [0, 0, 0.01], [0, 0, 0], [b, 1, 0.76 * b]),
      cloak: mat('cloth', 0x7a2420, { side: THREE.DoubleSide }),
      extra: (p, parts) => { const s = sword(); s.position.set(0, -0.62, 0.04); s.rotation.x = Math.PI / 2; parts.armR.add(s); parts.sword = s;
        const sh = add(parts.armL, cyl(0.24, 0.24, 0.04, 24), mat('bark', 0x6a4a2a, { rep: 1 }), [-0.06, -0.45, 0.06], [0, 0, Math.PI / 2]);
        add(parts.armL, cyl(0.07, 0.07, 0.05, 16), mat('metal', 0xb0b4ba, { m: 0.9, r: 0.3 }), [-0.09, -0.45, 0.06], [0, 0, Math.PI / 2]); } });
  } },
  hrimborn: { name: 'Hrimborn', build() {
    const skin = mat('skin', 0x8ea2b4, { r: 0.55, bump: 0.6 }), fur = mat('fur', 0xd8d2c4, { bump: 3 });
    return humanoid({ skin, height: 1.24, bulk: 1.3, cloth: mat('cloth', 0x3e4a5a), cloth2: mat('fur', 0x5a4a3a), leather: mat('cloth', 0x2a2420), hairMat: mat('fur', 0xeef2f6, { r: 0.6 }), beard: 0.2, longHair: true, bare: true,
      bracer: mat('metal', 0x6a7a8a, { m: 0.9, r: 0.4 }),
      crown: h => { for (let i = 0; i < 7; i++) { const a = -0.9 + i * 0.3; add(h, cone(0.016, 0.09 + (i === 3 ? 0.05 : 0), 6), glow(0xaee8ff, 0.8), [Math.sin(a) * 0.115, 0.25, Math.cos(a) * 0.1 - 0.01], [Math.cos(a) * -0.3, 0, Math.sin(a) * 0.3]); } },
      extra: (p, parts, b) => { add(p, new THREE.TorusGeometry(0.22, 0.09, 10, 24), fur, [0, 1.45, 0], [Math.PI / 2, 0, 0], [b, 0.8 * b, 0.7]);
        const a = axe(1.4, true); a.position.set(0, -0.62, 0.04); a.rotation.x = Math.PI / 2; parts.armR.add(a); } });
  } },
  nagari: { name: 'Nagari', build() {
    const scale = mat('scales', 0x3f8a5a, { r: 0.45, bump: 2.5 }), belly = mat('scales', 0xd8c890, { r: 0.5 });
    const g = humanoid({ skin: scale, legs: 'serpent', cloth: mat('cloth', 0x6a2a6a), leather: mat('metal', 0xd0a040, { m: 0.9, r: 0.3 }), bare: true, bracer: mat('metal', 0xd0a040, { m: 0.9, r: 0.3 }),
      head: (h, o) => {
        add(h, sph(0.1, 24, 16), o.skin, [0, 0.1, 0.02], [0, 0, 0], [0.9, 0.85, 1.4]);
        add(h, sph(0.08, 20, 14), belly, [0, 0.05, 0.06], [0, 0, 0], [0.8, 0.5, 1.3]);
        add(h, sph(0.2, 24, 16), o.skin, [0, 0.1, -0.07], [0, 0, 0], [1.3, 1.25, 0.25]);
        add(h, sph(0.16, 24, 16), shade(o.skin, 0.62), [0, 0.1, -0.035], [0, 0, 0], [1.25, 1.2, 0.12]);
        eyes(h, 0.13, 0.11, 0.05, glow(0xffd020, 1.5), 0.016);
        add(h, new THREE.TorusGeometry(0.11, 0.012, 8, 20, Math.PI), mat('metal', 0xd0a040, { m: 0.9, r: 0.3 }), [0, 0.2, 0.0], [0, 0, 0]);
      },
      extra: (p, parts, b, o) => {
        p.add(Object.assign(new THREE.Mesh(taperTube(curve([[0, 0.95, 0], [0, 0.6, 0.03], [0.02, 0.28, -0.05], [0.18, 0.12, -0.32], [0.45, 0.1, -0.2], [0.5, 0.09, 0.15], [0.22, 0.08, 0.42], [-0.22, 0.07, 0.36], [-0.42, 0.06, 0], [-0.38, 0.05, -0.42], [-0.05, 0.05, -0.62]]), 90, 0.18, 0.015, 16), o.skin), { castShadow: true }));
        const s = staff(0x80ffb0); s.position.set(0, -0.62, 0.03); parts.armL.add(s); s.rotation.x = 0.2;
      } });
    return g;
  } },
  sidhe: { name: 'Sidhe', build() {
    const skin = mat('skin', 0xeee2da, { r: 0.45, bump: 0.3 });
    return humanoid({ skin, height: 1.06, bulk: 0.85, ears: 'long', longHair: true, hairMat: mat('fur', 0xd8dde8, { r: 0.4 }), robe: true,
      cloth: mat('cloth', 0x2a5a4a), robeMat: mat('cloth', 0x1f4a3e), leather: mat('metal', 0xc0c8d0, { m: 0.9, r: 0.25 }), eyeMat: glow(0x9affe0, 1.5),
      crown: h => { add(h, new THREE.TorusGeometry(0.115, 0.007, 8, 32), mat('metal', 0xe0e6f0, { m: 1, r: 0.2 }), [0, 0.16, 0.0], [Math.PI / 2 - 0.25, 0, 0]); add(h, new THREE.OctahedronGeometry(0.018), glow(0x90ffe0, 4), [0, 0.18, 0.11]); },
      cloak: mat('cloth', 0x6a7a8a, { side: THREE.DoubleSide }),
      extra: (p, parts) => { const s = staff(0x9affe0); s.position.set(0, -0.62, 0.03); parts.armR.add(s); } });
  } },
  kitsunari: { name: 'Kitsunari', build() {
    const fur = mat('fur', 0xd0702a, { bump: 3 }), white = mat('fur', 0xf2ead8, { bump: 2 });
    const tails = [];
    const g = humanoid({ skin: fur, muzzle: white, height: 0.95, bulk: 0.9, cloth: mat('cloth', 0xb02a2a), cloth2: mat('cloth', 0x2a2a3a), leather: mat('cloth', 0x1a1a1a), skirt: true, robeMat: mat('stripes', 0xb02a2a),
      head: (h, o) => muzzleHead(h, o, { snout: 0.15, earH: 0.14, earR: 0.05 }),
      extra: (p, parts, b, o) => { const fur = o.skin;
        for (let i = 0; i < 3; i++) { const a = (i - 1) * 0.5; const t = new THREE.Mesh(taperTube(curve([[0, 0.88, -0.12], [Math.sin(a) * 0.25, 0.75, -0.45], [Math.sin(a) * 0.5, 1.05, -0.7], [Math.sin(a) * 0.55, 1.35, -0.62]]), 30, 0.05, 0.02, 12, t => 0.04 + Math.sin(t * Math.PI) * 0.1), i === 1 ? fur : fur); t.castShadow = true; p.add(t);
          const tip = add(p, sph(0.07, 12, 10), o.muzzle ?? white, [Math.sin(a) * 0.55, 1.36, -0.62]); tails.push(t, tip); }
        const k = sword(0.75); k.position.set(0, -0.62, 0.04); k.rotation.x = Math.PI / 2; parts.armR.add(k);
        add(parts.armL, sph(0.05, 12, 10), glow(0x60b0ff, 5), [0, -0.66, 0.08]);
      } });
    return g;
  } },
  anubari: { name: 'Anubari', build() {
    const fur = mat('fur', 0x1c1a1a, { bump: 2, r: 0.6 }), gold = mat('metal', 0xd4a640, { m: 1, r: 0.28 }), linen = mat('cloth', 0xeee6d0);
    return humanoid({ skin: fur, height: 1.08, cloth: linen, cloth2: fur, leather: gold, bare: true, bracer: gold, skirt: true, robeMat: linen, sleeve: fur,
      head: (h, o) => { muzzleHead(h, { ...o, eyeMat: glow(0xffc040, 2) }, { snout: 0.2, earH: 0.2, earR: 0.05 });
        add(h, lathe([[0.13, 0.12], [0.16, 0.0], [0.2, -0.18], [0.21, -0.22]], 24), mat('stripes', 0x2a50a0, { r: 0.5 }), [0, 0.08, -0.06], [0, 0, 0], [1, 1, 0.65]).material.side = THREE.DoubleSide; },
      chest: (p, b) => add(p, new THREE.TorusGeometry(0.16, 0.05, 6, 28), gold, [0, 1.47, 0.02], [Math.PI / 2 + 0.25, 0, 0], [1, 0.8, 0.5]),
      extra: (p, parts) => { const s = staff(0xffd060); s.position.set(0, -0.62, 0.03); parts.armL.add(s); } });
  } },
  theronai: { name: 'Theronai', build() {
    const skin = mat('skin', 0xc89868, { r: 0.55, bump: 0.5 }), bronze = mat('metal', 0xc88a3a, { m: 1, r: 0.3 }), linen = mat('cloth', 0xf0ebe0);
    return humanoid({ skin, height: 1.02, bulk: 1.05, cloth: linen, cloth2: skin, leather: mat('cloth', 0x6a3a1a), hair: 0x2a1a10, beard: 0.08, bare: true, skirt: true, robeMat: linen,
      cloak: mat('cloth', 0x8a2a1a, { side: THREE.DoubleSide }),
      chest: (p, b) => add(p, lathe([[0.19, 1.05], [0.205, 1.2], [0.225, 1.36], [0.17, 1.46]]), bronze, [0, 0, 0.01], [0, 0, 0], [b, 1, 0.76 * b]),
      crown: h => { for (let i = 0; i < 14; i++) { const a = -1.2 + i * (2.4 / 13); for (const sd of [-1, 1]) add(h, sph(0.016, 8, 6), mat('fur', 0x4a7a2a), [sd * Math.sin(a) * 0.09, 0.17 + Math.cos(a) * 0.01, -Math.cos(a) * 0.06], [0, 0, sd * 0.6], [0.6, 1, 0.35]); } },
      extra: (p, parts) => { const s = spear(); s.position.set(0, -0.62, 0.04); parts.armR.add(s);
        add(parts.armL, cyl(0.32, 0.32, 0.05, 28), bronze, [-0.06, -0.42, 0.06], [0, 0, Math.PI / 2]); add(parts.armL, new THREE.TorusGeometry(0.31, 0.02, 8, 32), bronze, [-0.09, -0.42, 0.06], [0, Math.PI / 2, 0]); } });
  } },
  itzari: { name: 'Itzari', build() {
    const skin = mat('skin', 0xa86a44, { r: 0.55, bump: 0.5 }), jade = mat('metal', 0x3aa07a, { m: 0.3, r: 0.25 }), gold = mat('metal', 0xd8a840, { m: 1, r: 0.3 });
    return humanoid({ skin, height: 0.98, cloth: mat('cloth', 0x2a6a6a), cloth2: skin, leather: gold, hair: 0x14100c, bare: true, skirt: true, robeMat: mat('tiger', 0xd8a040), bracer: jade,
      crown: h => { add(h, new THREE.TorusGeometry(0.1, 0.014, 8, 26), gold, [0, 0.16, -0.005], [Math.PI / 2 - 0.25, 0, 0]); const cols = [0x2aa060, 0x1a7ad0, 0xd03020, 0xf0c030];
        for (let i = 0; i < 11; i++) { const a = -1.3 + i * 0.26; add(h, cone(0.022, 0.26 + (5 - Math.abs(i - 5)) * 0.025, 6), mat('fur', cols[i % 4]), [Math.sin(a) * 0.06, 0.29, -0.07 - Math.cos(a) * 0.01], [-0.35, 0, -a * 0.55], [1, 1, 0.3]); }
        for (const sd of [-1, 1]) add(h, cyl(0.022, 0.022, 0.012, 14), jade, [sd * 0.083, 0.1, -0.005], [0, 0, Math.PI / 2]); },
      chest: (p, b) => add(p, new THREE.TorusGeometry(0.15, 0.04, 6, 26), jade, [0, 1.47, 0.03], [Math.PI / 2 + 0.3, 0, 0], [1, 0.8, 0.45]),
      extra: (p, parts) => { const c = new THREE.Group(); add(c, cyl(0.018, 0.02, 0.3, 10), mat('bark', 0x5a3a20), [0, 0.15, 0]); add(c, new THREE.BoxGeometry(0.08, 0.6, 0.025), mat('bark', 0x7a5030), [0, 0.6, 0]);
        for (let i = 0; i < 6; i++) for (const sd of [-1, 1]) add(c, new THREE.OctahedronGeometry(0.022), mat('metal', 0x101014, { m: 0.2, r: 0.08 }), [sd * 0.045, 0.36 + i * 0.09, 0], [0, 0, 0], [0.7, 1.3, 0.5]);
        c.position.set(0, -0.62, 0.04); c.rotation.x = Math.PI / 2; parts.armR.add(c); } });
  } },
  volkari: { name: 'Volkari', build() {
    const skin = mat('skin', 0xdcbc9c, { r: 0.6, bump: 0.5 }), pelt = mat('fur', 0x6a6460, { bump: 4 }), embroid = mat('cloth', 0xe8e0d0);
    return humanoid({ skin, height: 1.03, bulk: 1.08, cloth: embroid, cloth2: mat('cloth', 0x4a3a2a), leather: mat('cloth', 0x8a1a14), hair: 0x6a4a2a, beard: 0.14, eyeColor: 0xb08020,
      cloak: pelt,
      crown: h => { add(h, new THREE.SphereGeometry(0.135, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.55), pelt, [0, 0.12, -0.03], [-0.45, 0, 0], [1, 1.05, 1.15]).material.side = THREE.DoubleSide;
        for (const sd of [-1, 1]) add(h, cone(0.035, 0.09, 6), pelt, [sd * 0.07, 0.26, -0.04], [-0.2, 0, sd * -0.3], [1, 1, 0.5]);
        add(h, sph(0.05, 14, 10), pelt, [0, 0.17, 0.1], [0.5, 0, 0], [0.9, 0.45, 1.1]); },
      extra: (p, parts) => { const a = axe(1.1); a.position.set(0, -0.62, 0.04); a.rotation.x = Math.PI / 2; parts.armR.add(a); } });
  } },
  longwei: { name: 'Longwei', build() {
    const skin = mat('skin', 0xe2c49c, { r: 0.5, bump: 0.4 }), silk = mat('cloth', 0x9a1a1a, { r: 0.45 }), gold = mat('metal', 0xe0b040, { m: 1, r: 0.25 }), horn = mat('stone', 0xe8dcc0, { r: 0.4 });
    return humanoid({ skin, height: 1.0, bulk: 0.95, cloth: silk, robe: true, robeMat: silk, cloth2: mat('cloth', 0x1a1a1a), leather: gold, hair: 0x0c0a08, hairStyle: 'topknot', eyeColor: 0x3a2a14,
      crown: h => { for (const sd of [-1, 1]) { add(h, taperTube(curve([[sd * 0.05, 0.19, -0.02], [sd * 0.08, 0.27, -0.06], [sd * 0.09, 0.33, -0.12]]), 10, 0.016, 0.004, 8), horn);
          add(h, taperTube(curve([[sd * 0.075, 0.25, -0.05], [sd * 0.12, 0.28, -0.04]]), 6, 0.008, 0.003, 6), horn);
          add(h, taperTube(curve([[sd * 0.012, 0.06, 0.09], [sd * 0.06, 0.03, 0.1], [sd * 0.1, -0.06, 0.08]]), 10, 0.003, 0.0012, 5), LOOK?.hairColor != null ? mat('fur', LOOK.hairColor) : mat('fur', 0x0c0a08)); } },
      chest: (p, b) => add(p, new THREE.TorusGeometry(0.19, 0.025, 6, 28), gold, [0, 0.98, 0], [Math.PI / 2, 0, 0], [b, 0.72 * b, 1]),
      extra: (p, parts) => { const s = sword(0.9, mat('metal', 0xd8e0e8, { m: 0.95, r: 0.2 })); s.position.set(0, -0.62, 0.04); s.rotation.x = Math.PI / 2; parts.armR.add(s); } });
  } },
  lamassi: { name: 'Lamassi', build() {
    const skin = mat('skin', 0xb88058, { r: 0.55, bump: 0.5 }), wool = mat('cloth', 0x2a3a7a), gold = mat('metal', 0xd8a840, { m: 1, r: 0.28 }), hairM = mat('fur', 0x14100c, { r: 0.6 });
    return humanoid({ skin, height: 1.05, bulk: 1.12, cloth: wool, cloth2: skin, robe: true, robeMat: mat('stripes', 0x2a3a7a), leather: gold, hairMat: hairM, beard: 0.24, longHair: true, bracer: gold,
      crown: h => { add(h, cyl(0.1, 0.105, 0.11, 24), mat('cloth', 0xe8e0d0), [0, 0.22, -0.01]); for (const sd of [-1, 1]) add(h, new THREE.TorusGeometry(0.08, 0.012, 6, 16, Math.PI), gold, [sd * 0.005, 0.2, -0.01], [0, sd * 0.4, 0]);
        for (let i = 0; i < 5; i++) add(h, new THREE.TorusGeometry(0.055 - i * 0.004, 0.009, 6, 18), hairM, [0, -0.02 - i * 0.04, 0.085 - i * 0.004], [Math.PI / 2 - 0.25, 0, 0]); },
      extra: (p, parts) => { const m = mace(); m.position.set(0, -0.62, 0.04); m.rotation.x = Math.PI / 2; parts.armR.add(m); } });
  } },
  djinnari: { name: 'Djinnari', build() {
    const skin = mat('skin', 0x4a6ac8, { r: 0.45, bump: 0.3 }), gold = mat('metal', 0xe0b040, { m: 1, r: 0.25 }), silk = mat('cloth', 0xe8d8b0);
    const smoke = new THREE.MeshStandardMaterial({ color: 0x7a8ad8, emissive: 0x2a3a90, emissiveIntensity: 0.8, transparent: true, opacity: 0.55, depthWrite: false, side: THREE.DoubleSide });
    const g = humanoid({ skin, height: 1.02, legs: 'none', cloth: silk, leather: gold, bare: true, bracer: gold, hair: 0x14100c, eyeColor: 0xff8a20,
      crown: h => { add(h, new THREE.TorusGeometry(0.1, 0.045, 10, 24), silk, [0, 0.17, -0.01], [Math.PI / 2 - 0.15, 0, 0], [1, 1, 1.6]); add(h, sph(0.1, 16, 12), silk, [0, 0.2, -0.015], [0, 0, 0], [1, 0.7, 1.05]); add(h, new THREE.OctahedronGeometry(0.018), glow(0xff5030, 3), [0, 0.2, 0.1]); },
      extra: (p, parts, b, o) => { const sk = o.skin.color; smoke.color.copy(sk).lerp(new THREE.Color(0xffffff), 0.25); smoke.emissive.copy(sk).multiplyScalar(0.55); add(p, new THREE.Mesh(taperTube(curve([[0, 0.95, 0], [0.05, 0.65, 0.03], [-0.06, 0.4, -0.05], [0.08, 0.2, 0.02], [0, 0.05, 0.05]]), 40, 0, 0, 16, t => 0.2 - 0.17 * t)).geometry, smoke); } });
    g.position.y = 0.12; const w = new THREE.Group(); w.add(g); w.userData.parts = g.userData.parts; return w;
  } },
};

for (const [k, R_] of Object.entries(RACES)) { const b0 = R_.build; R_.build = function () { const was = RACE; RACE ??= k; try { return b0.call(R_); } finally { RACE = was; } }; }

// ---------- creatures ----------
const noseMat = new THREE.MeshPhysicalMaterial({ color: 0x0a0806, roughness: 0.25, clearcoat: 0.8 });
// A canine or feline head: rounded skull drawn forward into a tapering snout.
const snoutCache = {};
function snoutHead(k = 1) {
  if (snoutCache[k]) return snoutCache[k]; const g = new THREE.SphereGeometry(1, 40, 28), P = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); const f = smooth(-0.1, 1, v.z), taper = 1 - 0.62 * f;
    let x = v.x * 0.12 * taper, y = v.y * 0.115 * (1 - 0.55 * f) - 0.03 * f * f, z = v.z * 0.13 + 0.17 * Math.pow(Math.max(0, v.z), 1.6);
    y += 0.02 * gauss(v.y - 0.6, 0.25) * gauss(v.z - 0.45, 0.25) * 0; // brow
    P.setXYZ(i, x * k, y * k, z * (k === 1 ? 1 : 0.98)); }
  seamlessNormals(g); return (snoutCache[k] = g);
}
// One sculpted beast trunk shared by every four-legged creature: deep chest and shoulder blades, a tucked belly and waist,
// rounded haunches and a neck rising into the head, blended smoothly (an implicit surface meshed by marching cubes).
const trunkGeos = {};
const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
const seg = (x, y, z, a, b, r1, r2) => { const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], px = x - a[0], py = y - a[1], pz = z - a[2], t = Math.max(0, Math.min(1, (px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz)));
  return Math.hypot(px - bx * t, py - by * t, pz - bz * t) - (r1 + (r2 - r1) * t); };
const ell = (x, y, z, c, r) => { const qx = (x - c[0]) / r[0], qy = (y - c[1]) / r[1], qz = (z - c[2]) / r[2], k = Math.hypot(qx, qy, qz); return (k - 1) * Math.min(r[0], r[1], r[2]); };
function horseSdf(x, y, z, neck) { const xs = x / 0.86; let d = seg(xs, y, z, [0, 1.38, -0.62], [0, 1.36, 0.5], 0.34, 0.36);
    d = smin(d, ell(x, y, z, [0, 1.3, 0.45], [0.3, 0.38, 0.32]), 0.14); // girth and chest
    if (neck) { d = smin(d, seg(xs, y, z, [0, 1.55, 0.62], [0, 2.02, 1.02], 0.24, 0.13), 0.16); // neck
      d = smin(d, ell(x, y, z, [0, 1.78, 0.62], [0.09, 0.1, 0.22]), 0.1); } // withers
    for (const s of [-1, 1]) { d = smin(d, ell(x, y, z, [s * 0.16, 1.38, -0.6], [0.17, 0.3, 0.27]), 0.1); // quarters
      d = smin(d, ell(x, y, z, [s * 0.17, 1.12, -0.58], [0.1, 0.24, 0.15]), 0.08); // gaskins
      d = smin(d, ell(x, y, z, [s * 0.17, 1.12, 0.6], [0.1, 0.22, 0.13]), 0.08); } // forearms
    return d; }
const TRUNKS = {
  // a horse: long barrel, deep girth, withers, a crest of neck rising steeply to the poll, round quarters
  horse: { C: [0, 1.5, 0.2], H: 1.2, uy: 1.38, sdf: (x, y, z) => horseSdf(x, y, z, true) },
  horsebody: { C: [0, 1.4, 0], H: 1.0, uy: 1.38, sdf: (x, y, z) => horseSdf(x, y, z, false) },
  // a horse's head: broad flat forehead, deep cheeks, the face narrowing down to a soft muzzle
  horsehead: { C: [0, -0.12, 0.14], H: 0.34, uy: -0.1, sdf(x, y, z) { let d = seg(x / 0.8, y, z, [0, 0.03, -0.03], [0, -0.29, 0.29], 0.12, 0.07);
    d = smin(d, ell(x, y, z, [0, 0.05, 0.01], [0.105, 0.1, 0.13]), 0.06); // forehead
    for (const s of [-1, 1]) d = smin(d, ell(x, y, z, [s * 0.06, -0.07, -0.02], [0.055, 0.1, 0.1]), 0.05); // cheeks
    d = smin(d, ell(x, y, z, [0, -0.33, 0.3], [0.072, 0.065, 0.075]), 0.05); // muzzle
    d = smin(d, ell(x, y, z, [0, -0.36, 0.25], [0.05, 0.035, 0.07]), 0.04); // lower lip
    return d; } },
  // a bird: full breast, body tapering to the tail, a neck curving up to the head, thighs tucked under
  bird: { C: [0, 1.15, 0.05], H: 0.75, uy: 1.05, sdf(x, y, z) { let d = seg(x / 0.85, y, z, [0, 1.12, 0.2], [0, 0.98, -0.38], 0.29, 0.13);
    d = smin(d, ell(x, y, z, [0, 1.06, 0.17], [0.27, 0.29, 0.29]), 0.1); // breast
    d = smin(d, seg(x, y, z, [0, 1.22, 0.3], [0, 1.4, 0.42], 0.14, 0.095), 0.08); d = smin(d, seg(x, y, z, [0, 1.4, 0.42], [0, 1.58, 0.48], 0.095, 0.08), 0.05); // neck
    for (const s of [-1, 1]) d = smin(d, ell(x, y, z, [s * 0.12, 0.9, 0.02], [0.075, 0.12, 0.09]), 0.06); // thighs
    return d; } },
  wolf: { C: [0, 0.84, 0], H: 0.86, uy: 0.82, sdf(x, y, z) { const xs = x / 0.84; let d = seg(xs, y, z, [0, 0.81, -0.58], [0, 0.83, -0.22], 0.165, 0.135);
      d = smin(d, seg(xs, y, z, [0, 0.83, -0.22], [0, 0.82, 0.36], 0.135, 0.19), 0.12);
      d = smin(d, ell(x, y, z, [0, 0.76, 0.3], [0.15, 0.2, 0.2]), 0.1); // deep brisket
      d = smin(d, seg(xs, y, z, [0, 0.86, 0.38], [0, 1.0, 0.64], 0.15, 0.095), 0.1); // neck
      for (const s of [-1, 1]) { d = smin(d, ell(x, y, z, [s * 0.085, 0.92, 0.3], [0.08, 0.1, 0.15]), 0.07); // shoulder blades
        d = smin(d, ell(x, y, z, [s * 0.09, 0.8, -0.47], [0.1, 0.15, 0.17]), 0.08); // haunches
        d = smin(d, ell(x, y, z, [s * 0.1, 0.72, 0.34], [0.08, 0.13, 0.1]), 0.07); // upper forelegs
        d = smin(d, ell(x, y, z, [s * 0.11, 0.7, -0.47], [0.085, 0.16, 0.13]), 0.07); } // thighs
      d = smin(d, ell(x, y, z, [0, 0.84, -0.66], [0.1, 0.1, 0.08]), 0.08); // rump
      return d; } },
};
export function beastTrunk(kind = 'wolf') {
  if (trunkGeos[kind] !== undefined) return trunkGeos[kind]; trunkGeos[kind] = null; const T = TRUNKS[kind];
  try {
    const R = 64, C = new THREE.Vector3(...T.C), H = T.H, sdf = T.sdf, mc = new MarchingCubes(R, new THREE.MeshBasicMaterial(), false, false, 60000);
    const f = mc.field; for (let k = 0; k < R; k++) for (let j = 0; j < R; j++) for (let i = 0; i < R; i++) { const x = C.x + (i - R / 2) / (R / 2) * H, y = C.y + (j - R / 2) / (R / 2) * H, z = C.z + (k - R / 2) / (R / 2) * H; f[k * R * R + j * R + i] = 80 - sdf(x, y, z) * 900 / H * 0.86; }
    mc.update(); const n = mc.count; if (!n) return null; const P = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { P[i * 3] = C.x + mc.positionArray[i * 3] * H; P[i * 3 + 1] = C.y + mc.positionArray[i * 3 + 1] * H; P[i * 3 + 2] = C.z + mc.positionArray[i * 3 + 2] * H; }
    let g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g = mergeVertices(g, 1e-4);
    // relax the voxel steps a little
    const pos = g.attributes.position, ix = g.index.array, nb = Array.from({ length: pos.count }, () => new Set()); for (let t = 0; t < ix.length; t += 3) for (let a = 0; a < 3; a++) { nb[ix[t + a]].add(ix[t + (a + 1) % 3]); nb[ix[t + a]].add(ix[t + (a + 2) % 3]); }
    for (let it = 0; it < 3; it++) { const q = pos.array.slice(); for (let v = 0; v < pos.count; v++) { let sx = 0, sy = 0, sz = 0; for (const w of nb[v]) { sx += q[w * 3]; sy += q[w * 3 + 1]; sz += q[w * 3 + 2]; } const c = nb[v].size || 1; pos.array[v * 3] = q[v * 3] * 0.5 + sx / c * 0.5; pos.array[v * 3 + 1] = q[v * 3 + 1] * 0.5 + sy / c * 0.5; pos.array[v * 3 + 2] = q[v * 3 + 2] * 0.5 + sz / c * 0.5; } }
    const uv = new Float32Array(pos.count * 2); for (let v = 0; v < pos.count; v++) { uv[v * 2] = Math.atan2(pos.array[v * 3], pos.array[v * 3 + 1] - T.uy) / Math.PI * 1.5; uv[v * 2 + 1] = pos.array[v * 3 + 2] * 2.2 * 0.86 / H; }
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.computeVertexNormals(); g.computeBoundingSphere(); mc.geometry.dispose(); trunkGeos[kind] = g;
  } catch (e) { console.warn('trunk', e); }
  return trunkGeos[kind];
}
function quadruped(o) {
  const g = new THREE.Group(), fur = o.fur, parts = { legs: [] };
  // one smooth trunk along the spine: deep chest, tucked belly, rounded haunch
  const sculpt = beastTrunk();
  if (sculpt) add(g, sculpt, fur);
  else { add(g, taperTube(curve([[0, 0.8, -0.62], [0, 0.82, -0.4], [0, 0.8, -0.05], [0, 0.82, 0.3], [0, 0.86, 0.5]]), 40, 0.2, 0.2, 18, t => (0.17 + 0.03 * Math.sin(t * Math.PI) + 0.06 * gauss(t - 0.78, 0.14) + 0.03 * gauss(t - 0.12, 0.1) - 0.02 * gauss(t - 0.45, 0.1)) * Math.pow(Math.max(0.0001, Math.sin(Math.PI * (0.03 + 0.94 * t))), 0.3)), fur, [0, 0, 0], [0, 0, 0], [0.82, 1.08, 1]);
    add(g, taperTube(curve([[0, 0.86, 0.42], [0, 0.95, 0.55], [0, 1.0, 0.64]]), 16, 0.12, 0.1, 14, t => 0.12 - 0.035 * t), fur); }
  if (o.ruff) add(g, sph(0.15, 22, 16), o.ruff, [0, 0.83, 0.43], [-0.5, 0, 0], [0.9, 1.05, 0.8]); // chest ruff
  const head = new THREE.Group(); head.position.set(0, 1.02, 0.66); g.add(head); parts.head = head;
  add(head, snoutHead(), fur);
  add(head, snoutHead(0.82), o.muzzle ?? fur, [0, -0.012, 0.035]);
  add(head, sph(0.026, 12, 10), noseMat, [0, -0.005, 0.3], [0, 0, 0], [1.2, 0.85, 0.9]);
  add(head, sph(0.05, 14, 10), o.muzzle ?? fur, [0, -0.075, 0.14], [0.2, 0, 0], [0.9, 0.5, 1.9]); // lower jaw
  for (const s of [-1, 1]) add(head, cone(0.05, 0.12, 4), fur, [s * 0.075, 0.13, -0.03], [-0.2, 0, s * -0.25], [1, 1, 0.5]);
  eyes(head, 0.04, 0.11, 0.06, glow(o.eye ?? 0xffc030, 2.5), 0.018);
  if (o.fangs) for (const s of [-1, 1]) add(head, cone(0.01, 0.05, 5), new THREE.MeshStandardMaterial({ color: 0xf0e8d0 }), [s * 0.03, -0.09, 0.26], [Math.PI, 0, 0]);
  for (const [x, z] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) {
    const leg = new THREE.Group(); leg.position.set(x * 0.12, 0.72, z > 0 ? 0.36 : -0.46); g.add(leg); parts.legs.push(leg);
    const front = z > 0;
    const path = front ? [[0, 0.06, 0], [0, -0.18, 0.02], [0, -0.4, 0.01], [0, -0.58, 0.03], [0, -0.64, 0.05]] : [[0, 0.06, -0.02], [0, -0.16, 0.07], [0, -0.36, -0.06], [0, -0.56, -0.02], [0, -0.64, 0.02]];
    add(leg, taperTube(curve(path), 24, 0, 0, 14, t => front ? 0.038 + 0.074 * Math.pow(1 - t, 1.5) + 0.008 * gauss(t - 0.5, 0.06) : 0.038 + 0.1 * Math.pow(1 - t, 1.8) + 0.01 * gauss(t - 0.55, 0.05)), fur, [0, 0, 0], [0, 0, 0], [1, 1, 1.15]);
    add(leg, sph(0.042, 12, 10), fur, [0, -0.66, front ? 0.07 : 0.04], [0, 0, 0], [1, 0.55, 1.5]);
  }
  const tail = new THREE.Mesh(taperTube(curve([[0, 0.84, -0.58], [0, 0.74, -0.85], [0, 0.56, -1.07], [0, 0.46, -1.2]]), 24, 0.08, 0.025, 12, t => (0.03 + Math.sin(t * 2.6) * 0.07) * (1 - 0.85 * Math.pow(t, 3))), fur);
  tail.castShadow = true; g.add(tail); parts.tail = tail;
  addFur(g, [fur, o.ruff, o.muzzle], 0.032);
  g.userData.parts = parts; return g;
}
// Shell fur, the way mid-2000s games drew pelts: a few see-through copies of each furred surface pushed out along its normals,
// each showing fewer strands than the one under it, so the coat has depth and a soft, broken outline.
const FUR_TOUCH = typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches;
let furTex = null; const furMats = new Map();
function furStrands() {
  if (furTex || typeof document === 'undefined') return furTex; const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  x.fillStyle = '#000'; x.fillRect(0, 0, 256, 256); let st = 7;
  const r = () => (st = (Math.imul(st, 1664525) + 1013904223) >>> 0) / 4294967296;
  for (let i = 0; i < 7000; i++) { const v = Math.floor(90 + r() * 165); x.fillStyle = `rgb(${v},${v},${v})`; const px = r() * 256, py = r() * 256; x.fillRect(px, py, 1.6, 2.6); }
  furTex = new THREE.CanvasTexture(c); furTex.wrapS = furTex.wrapT = THREE.RepeatWrapping; furTex.repeat.set(6, 6); return furTex;
}
function furMat(base, k, n, len) {
  const key = base.uuid + '|' + k + '|' + n + '|' + len; let m = furMats.get(key); if (m) return m; const t = furStrands(); if (!t) return null;
  m = new THREE.MeshStandardMaterial({ color: base.color.clone().multiplyScalar(0.92 + 0.22 * k / n), map: base.map ?? null, alphaMap: t, alphaTest: 0.3 + 0.55 * k / n, roughness: 0.95, side: THREE.DoubleSide });
  const off = len * k / n; m.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n  transformed += objectNormal * ${off.toFixed(4)};`); };
  m.customProgramCacheKey = () => 'fur' + off.toFixed(4); furMats.set(key, m); return m;
}
export function addFur(g, mats, len = 0.03, n = FUR_TOUCH ? 2 : 4) {
  const set = new Set(mats.filter(Boolean)); if (!set.size) return; const list = [];
  g.traverse(o => { if (o.isMesh && !o.isSkinnedMesh && set.has(o.material) && !o.userData.fur) list.push(o); });
  for (const o of list) for (let k = 1; k <= n; k++) { const fm = furMat(o.material, k, n, len); if (!fm) return; const sh = new THREE.Mesh(o.geometry, fm); sh.userData.fur = 1; sh.position.copy(o.position); sh.quaternion.copy(o.quaternion); sh.scale.copy(o.scale); sh.castShadow = false; o.parent.add(sh); }
}
function wightBody(o = {}) {
  const skin = mat('skin', 0x5a5446, { r: 0.75, bump: 3 }), rag = mat('cloth', 0x2a2a26, { side: THREE.DoubleSide }), rust = mat('metal', 0x6a5040, { m: 0.7, r: 0.6 });
  return humanoid({ skin, bulk: o.bulk ?? 0.82, height: o.height ?? 1.05, cloth: rag, cloth2: rag, leather: rust, robe: true, robeMat: rag, bare: true, hair: null, sleeve: rag,
    pauldron: rust, cloak: o.cloak ? mat('cloth', 0x1e1c22, { side: THREE.DoubleSide }) : null,
    eyeMat: glow(o.eye ?? 0x60d8ff, 4),
    head: (h, oo) => {
      humanHead(h, { ...oo, hair: null });
      add(h, new THREE.SphereGeometry(0.13, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), rust, [0, 0.13, 0], [-0.1, 0, 0], [1, 1, 1.08]);
      for (const s of [-1, 1]) add(h, taperTube(curve([[s * 0.1, 0.18, 0], [s * 0.2, 0.24, -0.02], [s * 0.24, 0.36, 0.02]]), 12, 0.03, 0.004, 8), mat('stone', 0xd8d0b8, { r: 0.5 }));
      if (o.crown) o.crown(h);
    },
    extra: (p, parts) => { const s = o.weapon ? o.weapon() : sword(0.9, mat('metal', 0x7a7a78, { m: 0.7, r: 0.55 })); s.position.set(0, -0.62, 0.04); s.rotation.x = Math.PI / 2; parts.armR.add(s); parts.sword = s; },
  });
}
export const CREATURES = {
  fenwolf: { name: 'Fenwolf', build: () => quadruped({ fur: mat('fur', 0x6e675c, { bump: 4 }), ruff: mat('fur', 0x8a8274, { bump: 5 }), muzzle: mat('fur', 0xb0a898, { bump: 3 }), fangs: true }) },
  wight: { name: "Vault-wight", build: () => wightBody() },
  warden: { name: 'Hollow Warden', build() {
    const bone = mat('stone', 0xe8e0c8, { r: 0.45 });
    const g = wightBody({ bulk: 1.05, height: 1.6, cloak: true, eye: 0x7ff0ff,
      crown: h => { add(h, new THREE.TorusGeometry(0.13, 0.02, 8, 24), bone, [0, 0.21, 0], [Math.PI / 2, 0, 0]); for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2; add(h, cone(0.02, i % 2 ? 0.09 : 0.15, 6), bone, [Math.sin(a) * 0.13, 0.27 + (i % 2 ? 0 : 0.03), Math.cos(a) * 0.13]); } add(h, new THREE.OctahedronGeometry(0.03), glow(0x80f8ff, 5), [0, 0.24, 0.13]); },
      weapon: () => { const s = sword(1.4, new THREE.MeshStandardMaterial({ color: 0xb8e8ff, emissive: 0x3ab0ff, emissiveIntensity: 1.2, metalness: 0.6, roughness: 0.3 })); s.scale.setScalar(1.1); return s; } });
    const l = new THREE.PointLight(0x60d0ff, 6, 10, 1.5); l.position.set(0, 2.6, 0.4); g.add(l);
    return g;
  } },
  leshen: { name: 'Leshen', build() {
    const g = new THREE.Group(), bark = mat('bark', 0x4a3a2a, { rep: 1, bump: 5 }), moss = mat('fur', 0x4a6a2a, { bump: 4 }), parts = {};
    add(g, lathe([[0.32, 0], [0.22, 0.25], [0.2, 0.9], [0.24, 1.5], [0.32, 2.0], [0.26, 2.35], [0.12, 2.5], [0, 2.52]], 18), bark, [0, 0, 0], [0, 0, 0], [1, 1, 0.8]);
    for (let i = 0; i < 6; i++) { const a = i * 1.05; add(g, taperTube(curve([[0, 0.35, 0], [Math.cos(a) * 0.35, 0.12, Math.sin(a) * 0.35], [Math.cos(a) * 0.6, 0.02, Math.sin(a) * 0.6]]), 12, 0.11, 0.02, 8), bark); }
    for (let i = 0; i < 14; i++) add(g, sph(0.09 + (i % 3) * 0.04, 10, 8), moss, [Math.sin(i * 2.4) * 0.26, 0.6 + (i * 0.13) % 1.7, Math.cos(i * 2.4) * 0.2], [0, 0, 0], [1.2, 0.6, 1]);
    for (const s of [-1, 1]) {
      const arm = new THREE.Group(); arm.position.set(s * 0.26, 2.05, 0); g.add(arm); parts[s < 0 ? 'armL' : 'armR'] = arm;
      add(arm, taperTube(curve([[0, 0, 0], [s * 0.35, -0.35, 0.1], [s * 0.42, -0.9, 0.2], [s * 0.38, -1.35, 0.35]]), 24, 0.1, 0.04, 10), bark);
      for (let k = 0; k < 4; k++) add(arm, taperTube(curve([[s * 0.38, -1.35, 0.35], [s * (0.38 + (k - 1.5) * 0.06), -1.5, 0.42], [s * (0.36 + (k - 1.5) * 0.1), -1.65, 0.5]]), 8, 0.03, 0.005, 6), bark);
    }
    const head = new THREE.Group(); head.position.set(0, 2.45, 0.05); g.add(head);
    add(head, sph(0.22, 18, 14), bark, [0, 0.05, 0], [0, 0, 0], [0.9, 1.15, 0.9]);
    for (const s of [-1, 1]) { add(head, sph(0.045, 10, 8), glow(0x9aff50, 4), [s * 0.08, 0.08, 0.18]);
      const ant = (pts, r) => add(head, taperTube(curve(pts), 16, r, 0.008, 7), bark);
      ant([[s * 0.1, 0.2, 0], [s * 0.3, 0.45, -0.05], [s * 0.45, 0.85, 0], [s * 0.55, 1.15, 0.1]], 0.05);
      ant([[s * 0.36, 0.55, -0.04], [s * 0.6, 0.7, 0.05], [s * 0.78, 0.92, 0.12]], 0.025);
      ant([[s * 0.45, 0.85, 0], [s * 0.28, 1.08, 0.08], [s * 0.25, 1.3, 0.05]], 0.02); }
    add(head, sph(0.06, 10, 8), new THREE.MeshStandardMaterial({ color: 0x0a0806 }), [0, -0.06, 0.18], [0, 0, 0], [1.4, 0.6, 0.5]);
    g.userData.parts = parts; return g;
  } },
  oni: { name: 'Oni', build() {
    const skin = mat('skin', 0xb83a2a, { r: 0.6, bump: 1.5 }), tiger = mat('tiger', 0xe0a040);
    return humanoid({ skin, height: 1.45, bulk: 1.55, cloth: skin, cloth2: skin, leather: mat('cloth', 0x2a1a10), trousers: skin, bare: true, sleeve: skin, skirt: true, robeMat: tiger, hair: 0x101010, claws: mat('stone', 0xe8e0c8),
      bracer: mat('metal', 0x2a2a2a, { m: 0.8 }), eyeMat: glow(0xffe040, 2),
      head: (h, o) => { humanHead(h, { ...o, longHair: true, hairMat: mat('fur', 0x111111) });
        for (const s of [-1, 1]) { add(h, taperTube(curve([[s * 0.06, 0.2, 0.02], [s * 0.1, 0.3, 0.04], [s * 0.1, 0.4, 0.0]]), 12, 0.03, 0.004, 8), mat('stone', 0xe8dcc0, { r: 0.4 }));
          add(h, cone(0.012, 0.05, 6), mat('stone', 0xf0e8d8), [s * 0.04, 0.0, 0.1]); }
        add(h, sph(0.03, 10, 8), skin, [0, 0.09, 0.13]); },
      extra: (p, parts) => { const c = club(); c.position.set(0, -0.62, 0.04); c.rotation.x = Math.PI / 2; parts.armR.add(c); } });
  } },
  bull: { name: 'Labyrinth Bull', build() {
    const fur = mat('fur', 0x3a2a1e, { bump: 4 }), horn = mat('stone', 0xe0d4b8, { r: 0.4 }), bronze = mat('metal', 0xb87a3a, { m: 0.9, r: 0.35 });
    return humanoid({ skin: fur, height: 1.5, bulk: 1.5, cloth: fur, cloth2: fur, trousers: fur, sleeve: fur, bare: true, skirt: true, robeMat: mat('cloth', 0x6a2a1a), leather: bronze, bracer: bronze,
      head: h => {
        add(h, sph(0.13, 22, 16), fur, [0, 0.1, 0], [0, 0, 0], [1.1, 1, 1.1]);
        add(h, sph(0.09, 20, 14), mat('skin', 0x5a4030), [0, 0.04, 0.12], [0, 0, 0], [1.15, 0.9, 1.1]);
        add(h, new THREE.TorusGeometry(0.035, 0.008, 8, 18), bronze, [0, 0.0, 0.2], [0, 0, 0]);
        eyes(h, 0.13, 0.1, 0.07, glow(0xff4020, 2), 0.016);
        for (const s of [-1, 1]) { add(h, taperTube(curve([[s * 0.1, 0.17, 0], [s * 0.26, 0.2, 0.02], [s * 0.36, 0.3, 0.1], [s * 0.34, 0.42, 0.2]]), 18, 0.045, 0.006, 10), horn); add(h, cone(0.04, 0.08, 4), fur, [s * 0.15, 0.12, -0.02], [0, 0, s * 1.3], [1, 1, 0.4]); }
      },
      extra: (p, parts) => { const a = axe(1.5, true); a.position.set(0, -0.62, 0.04); a.rotation.x = Math.PI / 2; parts.armR.add(a); } });
  } },
  coatl: { name: 'Coatl', build() {
    const g = new THREE.Group(), sc = mat('scales', 0x1f9a8a, { r: 0.35, bump: 2.5 });
    const path = curve([[0, 2.6, 1.6], [0.2, 2.3, 0.6], [0.9, 1.6, -0.2], [0.3, 0.8, -1.0], [-1.0, 0.5, -1.2], [-1.6, 0.4, -0.2], [-1.0, 0.35, 0.8], [0.4, 0.3, 1.0], [1.6, 0.3, 0.4], [2.0, 0.6, -0.8], [1.4, 1.0, -1.8], [0.4, 1.3, -2.4]]);
    add(g, taperTube(path, 200, 0.3, 0.03, 16, t => 0.03 + 0.3 * Math.pow(1 - t, 0.6) * (t < 0.04 ? 0.6 + t * 10 : 1)), sc);
    const head = new THREE.Group(); head.position.set(0, 2.65, 1.75); g.add(head);
    add(head, sph(0.26, 22, 16), sc, [0, 0, 0.1], [0, 0, 0], [0.85, 0.7, 1.4]);
    add(head, cone(0.14, 0.32, 14), mat('scales', 0xe0c050, { r: 0.4 }), [0, -0.06, 0.5], [Math.PI / 2, 0, 0], [1, 1, 0.5]);
    eyes(head, 0.08, 0.32, 0.13, glow(0xffe060, 3), 0.035);
    const feathers = [0xd02a2a, 0x2ab050, 0xf0c030, 0x2a80d0];
    for (let i = 0; i < 13; i++) { const a = -1.2 + i * 0.2, f = new THREE.MeshStandardMaterial({ color: feathers[i % 4], roughness: 0.6, side: THREE.DoubleSide });
      add(head, cone(0.06, 0.9 - Math.abs(i - 6) * 0.05, 4), f, [Math.sin(a) * 0.25, 0.1 + Math.cos(a) * 0.25, -0.12], [-0.6 - Math.cos(a) * 0.5, 0, -a * 0.9], [1, 1, 0.2]); }
    for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const f = new THREE.MeshStandardMaterial({ color: feathers[(i + (s > 0 ? 1 : 0)) % 4], roughness: 0.6, side: THREE.DoubleSide });
      const w = add(g, cone(0.12, 1.6 - i * 0.1, 4), f, [s * (0.3 + i * 0.05), 2.1 + i * 0.12, 0.5 - i * 0.12], [0.3 + i * 0.05, 0, s * (-1.3 + i * 0.13)], [1, 1, 0.12]); w.translateY(0.7); }
    g.scale.setScalar(1.3); return g;
  } },
  ifrit: { name: 'Brass Ifrit', build() {
    const skin = mat('skin', 0x7a2210, { r: 0.4, e: 0xff4a10, ei: 0.55, bump: 3 }), brass = mat('metal', 0xd8a040, { m: 1, r: 0.25 });
    const flame = c => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 3, transparent: true, opacity: 0.75, depthWrite: false, side: THREE.DoubleSide });
    const g = humanoid({ skin, height: 1.45, bulk: 1.25, legs: 'none', cloth: skin, leather: brass, bare: true, sleeve: skin, bracer: brass, hair: null, eyeMat: glow(0xfff0a0, 6),
      chest: (p, b) => add(p, new THREE.TorusGeometry(0.17, 0.04, 6, 24), brass, [0, 1.48, 0.02], [Math.PI / 2 + 0.2, 0, 0], [1.2, 0.85, 0.6]),
      head: (h, o) => { humanHead(h, { ...o, hair: null });
        for (const s of [-1, 1]) add(h, taperTube(curve([[s * 0.07, 0.2, -0.02], [s * 0.15, 0.3, -0.08], [s * 0.14, 0.42, -0.2]]), 12, 0.03, 0.003, 8), brass);
        for (let i = 0; i < 7; i++) add(h, cone(0.05, 0.25, 8), flame(i % 2 ? 0xff7a10 : 0xffc040), [(i - 3) * 0.03, 0.3, -0.08 - Math.abs(i - 3) * 0.01], [-0.5, 0, (i - 3) * 0.15]); },
      extra: p => { for (let i = 0; i < 6; i++) { const t = i / 6; add(p, cone(0.3 - t * 0.26, 0.6, 12, ), flame(i % 2 ? 0xff5a10 : 0xffa030), [Math.sin(i * 1.3) * 0.05 * i, 0.82 - i * 0.14, -0.04 * i], [Math.PI + Math.sin(i) * 0.2, i, 0]); }
        add(p, new THREE.TorusGeometry(0.2, 0.035, 6, 24), brass, [0, 0.95, 0], [Math.PI / 2, 0, 0], [1.25, 0.9, 1]);
        const l = new THREE.PointLight(0xff7020, 8, 9, 1.5); l.position.set(0, 1.2, 0.5); p.add(l); } });
    g.position.y = 0.35; const w = new THREE.Group(); w.add(g); w.userData.parts = g.userData.parts; return w;
  } },
};

// ---------- story characters and props ----------
export function ferryman() {
  const g = humanoid({ skin: mat('skin', 0x8a8070, { r: 0.7, bump: 2 }), cloth: mat('cloth', 0x24262a), robe: true, robeMat: mat('cloth', 0x1c1e22), hood: mat('cloth', 0x1c1e22), hair: null, bulk: 0.85, height: 1.15, eyeMat: glow(0xa0e0ff, 3),
    extra: (p, parts) => { const pole = add(parts.armR, cyl(0.025, 0.025, 4, 8), mat('bark', 0x3a2a1a, { rep: 1 }), [0, -0.62, 0.05], [0.2, 0, 0]); const l = lantern(); l.position.set(0, -0.78, 0.04); parts.armL.add(l); } });
  return g;
}
export function elder() {
  return humanoid({ skin: mat('skin', 0xd0a080, { r: 0.65 }), cloth: mat('cloth', 0x6a5a3a), robe: true, robeMat: mat('cloth', 0x5a4a30), hairMat: mat('fur', 0xd8d8d0), beard: 0.12, longHair: true, bulk: 0.9, height: 0.97,
    extra: (p, parts) => { const s = add(parts.armR, cyl(0.025, 0.03, 1.6, 8), mat('bark', 0x5a4030, { rep: 1 }), [0, -0.4, 0.05]); } });
}
export function boat(len = 4, m = mat('bark', 0x4a3a2a, { rep: 2 }), prow = 0.8) {
  const g = new THREE.Group();
  const hull = add(g, new THREE.SphereGeometry(1, 28, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), m, [0, 0.45, 0], [0, 0, 0], [0.7, 0.5, len / 2]);
  hull.material = hull.material.clone(); hull.material.side = THREE.DoubleSide;
  for (const s of [-1, 1]) add(g, taperTube(curve([[0, 0.45, s * len * 0.48], [0, 0.6 + prow * 0.5, s * (len * 0.53)], [0, 0.45 + prow, s * len * 0.5], [0, 0.35 + prow * 1.05, s * len * 0.44]]), 16, 0.12, 0.05, 10), m);
  return g;
}
export function sunBarque() {
  const gold = mat('metal', 0xd8a840, { m: 1, r: 0.3 }), g = boat(9, gold, 2.2);
  g.scale.set(1.6, 1.2, 1);
  for (const z of [-2, 2]) for (const x of [-0.6, 0.6]) add(g, cyl(0.06, 0.06, 2.2, 10), gold, [x, 1.5, z]);
  add(g, new THREE.BoxGeometry(1.5, 0.08, 4.4), mat('cloth', 0xeee6d0), [0, 2.6, 0]);
  return g;
}
export function sunDisk(lit = true) {
  const g = new THREE.Group();
  add(g, sph(1, 32, 24), lit ? glow(0xffc040, 2.2) : mat('metal', 0x5a4a30, { m: 0.8, r: 0.5 }));
  add(g, new THREE.TorusGeometry(1.25, 0.07, 10, 48), mat('metal', 0xd8a840, { m: 1, r: 0.3 }), [0, 0, 0]);
  if (lit) { const l = new THREE.PointLight(0xffb040, 25, 60, 1.2); g.add(l); }
  return g;
}
export function hollowCrown(glowing = true) {
  const g = new THREE.Group(), bone = mat('stone', 0xeee6d0, { r: 0.4 });
  add(g, new THREE.TorusGeometry(0.13, 0.025, 10, 32), bone, [0, 0, 0], [Math.PI / 2, 0, 0]);
  for (let i = 0; i < 11; i++) { const a = (i / 11) * Math.PI * 2; add(g, cone(0.022, i % 2 ? 0.1 : 0.18, 6), bone, [Math.sin(a) * 0.13, 0.06 + (i % 2 ? 0 : 0.04), Math.cos(a) * 0.13]); }
  if (glowing) { add(g, new THREE.OctahedronGeometry(0.035), glow(0x80f8ff, 6), [0, 0.04, 0.14]); const l = new THREE.PointLight(0x60e0ff, 2, 3, 1.5); l.position.y = 0.15; g.add(l); }
  return g;
}
export function serpent(len = 1, color = 0x2a1a3a) {
  const sc = mat('scales', color, { r: 0.4, bump: 3 }), g = new THREE.Group();
  const pts = []; for (let i = 0; i < 16; i++) { const t = i / 15; pts.push([Math.sin(t * 9) * 10 * len, 2 + Math.sin(t * 5) * 4 * len + (1 - t) * 6, -t * 70 * len + Math.cos(t * 7) * 6]); }
  add(g, taperTube(curve(pts), 300, 2.2, 0.2, 18, t => 0.2 + 2.0 * Math.pow(1 - t, 0.5)), sc);
  const head = new THREE.Group(); const p0 = pts[0]; head.position.set(p0[0], p0[1] + 0.5, p0[2] + 1.5); g.add(head);
  add(head, sph(2.4, 24, 16), sc, [0, 0, 1], [0, 0, 0], [0.9, 0.6, 1.5]);
  eyes(head, 0.9, 3.0, 1.0, glow(0xff3060, 5), 0.3);
  for (const s of [-1, 1]) add(head, cone(0.15, 1.4, 6), mat('stone', 0xf0e8d8), [s * 0.8, -1.0, 3.4], [Math.PI + 0.3, 0, 0]);
  return g;
}
export function house(w = 6, d = 5) {
  // half-timbered cottage: stone plinth, oak frame proud of the plaster (posts, rails, studs, braces), framed gables,
  // a thick thatch roof with eaves overhang and a ridge roll, plank door in a frame, leaded windows, stone chimney
  const g = new THREE.Group(), plaster = mat('plaster', 0xe8dcc0, { rep: 3, bump: 1.2 }), wood = mat('plank', 0x4a3424, { rep: 1, bump: 2 }), stone = mat('stone', 0x7a7670, { rep: 3, bump: 3 });
  const H0 = 0.6, WH = 2.9, top = H0 + WH, T = 0.16, pr = 0.04; // plinth, wall height, timber size, how far timbers stand proud
  add(g, new THREE.BoxGeometry(w + 0.3, H0, d + 0.3), stone, [0, H0 / 2 - 0.05, 0]);
  add(g, new THREE.BoxGeometry(w, WH, d), plaster, [0, H0 + WH / 2, 0]);
  const beam = (x0, y0, x1, y1, face, depth = T) => { // a timber on one wall between two points in that wall's plane (u along wall, y up)
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), m = new THREE.Mesh(new THREE.BoxGeometry(L + T * 0.5, T, depth), wood); m.castShadow = m.receiveShadow = true;
    const u = (x0 + x1) / 2, y = (y0 + y1) / 2, a = Math.atan2(dy, dx);
    if (face === 'f' || face === 'b') { const z = (face === 'f' ? 1 : -1) * (d / 2 + pr - depth / 2 + 0.02); m.position.set(u, y, z); m.rotation.z = a; }
    else { const x = (face === 'r' ? 1 : -1) * (w / 2 + pr - depth / 2 + 0.02); m.position.set(x, y, u); m.rotation.set(0, Math.PI / 2, a); }
    g.add(m); return m; };
  for (const [f, len] of [['f', w], ['b', w], ['l', d], ['r', d]]) { const h = len / 2;
    beam(-h, H0 + 0.08, h, H0 + 0.08, f); beam(-h, top - 0.08, h, top - 0.08, f); beam(-h, H0 + 1.45, h, H0 + 1.45, f);
    const n = Math.max(2, Math.round(len / 1.25)); for (let k = 0; k <= n; k++) { const u = -h + k * len / n; if (f === 'f' && Math.abs(u) < 0.75) continue; beam(u, H0 + 0.08, u, top - 0.08, f); }
    // braces in the two end panels, leaning toward the corners
    const pw = len / n; beam(-h, H0 + 1.45, -h + pw, top - 0.1, f); beam(h, H0 + 1.45, h - pw, top - 0.1, f); beam(-h + pw, H0 + 0.1, -h, H0 + 1.4, f); beam(h - pw, H0 + 0.1, h, H0 + 1.4, f); }
  // gables (plaster triangle with a king post and collar) under a thick thatch roof
  const rise = Math.min(2.6, w * 0.45), ov = 0.55, slope = Math.hypot(w / 2 + ov, rise + ov * rise / (w / 2)), ang = Math.atan2(rise, w / 2);
  for (const sgn of [1, -1]) { const tri = new THREE.Shape(); tri.moveTo(-w / 2, 0); tri.lineTo(w / 2, 0); tri.lineTo(0, rise); tri.lineTo(-w / 2, 0);
    const tg = new THREE.ShapeGeometry(tri); const uv = tg.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k) / 2, uv.getY(k) / 2);
    const tm = add(g, tg, plaster, [0, top, sgn * d / 2], [0, sgn > 0 ? 0 : Math.PI, 0]);
    const f = sgn > 0 ? 'f' : 'b'; const kp = beam(0, top, 0, top + rise - 0.15, f); beam(-w / 4, top + rise / 2, w / 4, top + rise / 2, f); beam(-w / 2, top, 0, top + rise, f); beam(w / 2, top, 0, top + rise, f); }
  const thatch = mat('thatch', 0x9a7a48, { rep: 2, bump: 3 });
  for (const s2 of [-1, 1]) { const slab = new THREE.BoxGeometry(slope, 0.38, d + 0.9); const m = add(g, slab, thatch, [s2 * (w / 4 - ov / 2 + 0.02), top + rise / 2 - ov * Math.tan(ang) / 2 + 0.17, 0], [0, 0, -s2 * ang]); }
  add(g, new THREE.CylinderGeometry(0.26, 0.26, d + 0.95, 12), thatch, [0, top + rise + 0.2, 0], [Math.PI / 2, 0, 0]);
  // door: frame, planks with iron straps, a stone step
  const z = d / 2 + pr;
  add(g, new THREE.BoxGeometry(1.1, 2.0, 0.08), wood, [0, H0 + 1.0, z - 0.02]);
  for (const sx of [-1, 1]) add(g, new THREE.BoxGeometry(0.18, 2.2, 0.2), wood, [sx * 0.64, H0 + 1.1, z]);
  add(g, new THREE.BoxGeometry(1.46, 0.2, 0.22), wood, [0, H0 + 2.2, z]);
  const iron = mat('metal', 0x2a2a2a, { m: 0.7, r: 0.6 }); for (const y of [0.45, 1.55]) add(g, new THREE.BoxGeometry(0.9, 0.06, 0.02), iron, [-0.05, H0 + y, z + 0.03]);
  add(g, new THREE.BoxGeometry(1.5, 0.22, 0.6), stone, [0, 0.11, d / 2 + 0.45]);
  // leaded windows: dark panes catching the sky, a faint lamp glow behind, timber frame, sill and open shutters
  const glass = new THREE.MeshStandardMaterial({ color: 0x2a2a24, roughness: 0.08, metalness: 0.3, emissive: 0xff9a40, emissiveIntensity: 0.12 });
  for (const s3 of [-1, 1]) { const x = s3 * w * 0.3, zz = d / 2 + 0.02;
    add(g, new THREE.BoxGeometry(0.78, 0.68, 0.06), glass, [x, H0 + 1.55 + 0.35, zz]);
    for (const [bw, bh, ox, oy] of [[0.94, 0.08, 0, 0.38], [0.94, 0.1, 0, -0.38], [0.08, 0.76, 0.43, 0], [0.08, 0.76, -0.43, 0], [0.03, 0.68, 0, 0], [0.78, 0.03, 0, 0]]) add(g, new THREE.BoxGeometry(bw, bh, 0.1), wood, [x + ox, H0 + 1.9 + oy, zz + 0.04]);
    add(g, new THREE.BoxGeometry(1.05, 0.06, 0.22), wood, [x, H0 + 1.5, zz + 0.1]);
    for (const t of [-1, 1]) add(g, new THREE.BoxGeometry(0.42, 0.74, 0.04), wood, [x + t * 0.68, H0 + 1.9, zz + 0.12], [0, t * 0.5, 0]); }
  // chimney through the back slope, with a cap
  add(g, new THREE.BoxGeometry(0.75, rise + 2.2, 0.75), stone, [w * 0.26, top + (rise + 2.2) / 2 - 0.4, -d * 0.22]);
  add(g, new THREE.BoxGeometry(0.95, 0.14, 0.95), stone, [w * 0.26, top + rise + 1.5, -d * 0.22]);
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return g;
}
export function pillar(h = 4, broken = false) {
  const g = new THREE.Group(), stone = mat('stone', 0x8a8a84, { rep: 1, bump: 4 });
  add(g, new THREE.BoxGeometry(1.1, 0.4, 1.1), stone, [0, 0.2, 0]);
  add(g, cyl(0.38, 0.42, h, 12), stone, [0, h / 2 + 0.4, 0], broken ? [0.06, 0, 0.05] : [0, 0, 0]);
  if (!broken) add(g, new THREE.BoxGeometry(1.0, 0.35, 1.0), stone, [0, h + 0.55, 0]);
  return g;
}
export function pyramid(size = 30) {
  const g = new THREE.Group(), stone = mat('stone', 0x9a9078, { rep: 3, bump: 3 });
  for (let i = 0; i < 7; i++) { const s = size * (1 - i / 7.5); add(g, new THREE.BoxGeometry(s, size / 12, s), stone, [0, size / 24 + i * size / 12, 0]); }
  add(g, new THREE.BoxGeometry(size * 0.15, size * 0.12, size * 0.6), stone, [0, size * 0.3, size * 0.32], [0.62, 0, 0]);
  add(g, new THREE.BoxGeometry(size * 0.22, size * 0.14, size * 0.2), stone, [0, size * 0.65, 0]);
  return g;
}
// ---------- animation ----------
// One smooth pose solver for every rigged model. Speeds and poses ease toward their targets, so nothing snaps.
const ease = t => t * t * (3 - 2 * t), clamp01 = t => Math.max(0, Math.min(1, t)), mixv = (a, b, t) => a + (b - a) * t;
const _q = new THREE.Quaternion(), _v = new THREE.Vector3(), _bx = new THREE.Box3(), _sz = new THREE.Vector3();
// A closed fist around a handle that runs along `axis` (in the forearm's space) through `at`.
function fistAround(el, hand, at, axis) {
  hand.visible = false; const f = new THREE.Group(), skin = hand.userData.skin ?? mat('skin', 0xc8986a), b = hand.userData.b ?? 1, inner = -Math.sign(el.parent.position.x || 1);
  f.position.copy(at); _q.setFromUnitVectors(new THREE.Vector3(0, 0, 1), axis.clone().normalize()); f.quaternion.copy(_q);
  for (let k = 0; k < 4; k++) add(f, new THREE.TorusGeometry(0.03 * b, 0.0105 * b, 6, 14, Math.PI * 1.35), skin, [0, 0, (k - 1.5) * 0.021 * b], [0, 0, inner > 0 ? -0.6 : Math.PI - 0.75]); // curled fingers
  add(f, sph(0.034 * b, 12, 10), skin, [-inner * 0.03 * b, 0.012, 0], [0, 0, 0], [0.55, 0.95, 1.35]); // palm and the back of the hand
  add(f, cap(0.011 * b, 0.035), skin, [inner * 0.012, 0.03, 0.035 * b], [Math.PI / 2 + 0.3, 0, 0]); // thumb over the grip
  f.userData.rig = 1; f.userData.fist = 1; el.add(f); return f;
}
// Move what a builder hung on the arm (weapons, shields, orbs) onto the forearm, and close the hand on any handle.
function rigArms(p) {
  for (const k of ['armL', 'armR']) {
    const arm = p[k], el = arm?.userData.elbow; if (!el) continue;
    for (const c of [...arm.children]) if (!c.userData.rig && c.position.y < -0.33) { arm.remove(c); c.position.y += 0.3; c.position.z -= 0.01; el.add(c); }
    for (const c of [...el.children]) if (!c.userData.rig && c.isGroup) gripWeapon(arm, c);
  }
}
function gripWeapon(arm, w) {
  const el = arm.userData.elbow, hand = el.children.find(c => c.userData.rig && c.isGroup && !c.userData.fist && c.children.length >= 5); if (!hand) return;
  _bx.setFromObject(w); _bx.getSize(_sz); const H = w.userData.len ?? Math.max(_sz.x, _sz.y, _sz.z); if (H < 0.3) return;
  const axis = new THREE.Vector3(0, 1, 0).applyEuler(w.rotation);
  // long poles held upright are gripped a third of the way up, not at the butt
  if (Math.abs(axis.y) > 0.8 && H > 1.3) w.position.addScaledVector(axis, -H * 0.38);
  const at = new THREE.Vector3(0, hand.position.y - 0.045, w.position.z); at.x = w.position.x;
  // the handle passes through the fist: put the weapon's own origin (its grip) at the fist
  const off = new THREE.Vector3().subVectors(w.position, at).projectOnVector(axis); w.position.copy(at).add(off);
  if (el.userData.wrist) { el.remove(el.userData.wrist); }
  // a wrist at the grip: the weapon and the closed hand turn about it together
  const wr = new THREE.Group(); wr.position.copy(at); wr.userData.rig = 1; wr.userData.fist = 1; el.add(wr);
  el.remove(w); w.position.sub(at); wr.add(w);
  const f = fistAround(el, hand, new THREE.Vector3(), axis); el.remove(f); wr.add(f);
  el.userData.wrist = wr; el.userData.fist = wr; arm.userData.armed = true; arm.userData.upright = Math.abs(axis.y) > 0.8; arm.userData.long = !arm.userData.upright && H > 1.05; el.userData.held = w;
}
// Swap what the model holds in its weapon hand (the player's body shows the equipped weapon).
export function holdWeapon(model, w, opts = {}) {
  const p = model.userData.parts, arm = p?.armR, el = arm?.userData.elbow; if (!el) return;
  if (!model.userData.anim) animate(model, 0, {});
  for (const c of [...el.children]) if (!c.userData.rig || c.userData.fist) el.remove(c);
  el.userData.fist = null; el.userData.wrist = null; arm.userData.armed = false; arm.userData.upright = false; el.userData.held = null;
  const hand = el.children.find(c => c.userData.rig && c.isGroup && c.children.length >= 5); if (hand) hand.visible = true;
  if (!w) return;
  w.position.set(0, -0.32, 0.03); w.rotation.set(opts.upright ? 0 : Math.PI / 2, 0, 0); if (opts.scale) w.scale.setScalar(opts.scale); el.add(w); gripWeapon(arm, w);
}
function towards(o, axis, v, k) { o.rotation[axis] += (v - o.rotation[axis]) * k; }
// st: speed (0 idle, 1 walk, about 1.8 run), atk (0..1 through a swing, or <0), block, cast (0..1), crouch
export function animate(model, dt, st = {}) { animate0(model, dt, st); if (st.aim) { const q = model.userData.parts; for (const [k, x, y] of [['armR', -1.42, 0.05], ['armL', -1.35, 0.55]]) if (q?.[k]) { q[k].rotation.x = x; q[k].rotation.y = k === 'armL' ? -y : y; q[k].rotation.z = 0; const el = q[k].userData.elbow; if (el) el.rotation.x = 0; } } const b = model.userData.parts?.body; if (b?.userData.mh) mhSync(b.userData.mh, b); }
// Give a one-piece limb a working joint (knee, hock, elbow): pieces past the joint move onto it, and a piece that runs
// through it becomes a two-bone skinned mesh that bends smoothly there. Used for every creature built without one.
const _jv = new THREE.Vector3();
function jointLimb(limb, key, frac = 0.5, dir = 1) {
  if (!limb || limb.userData[key]) return limb?.userData[key];
  const meshes = limb.children.filter(c => c.isMesh && !c.isSkinnedMesh && c.geometry?.attributes.position); if (!meshes.length) return null;
  let tip = null, best = -1;
  for (const m of meshes) { m.updateMatrix(); const P = m.geometry.attributes.position, st = Math.max(1, Math.floor(P.count / 400)); for (let i = 0; i < P.count; i += st) { _jv.fromBufferAttribute(P, i).applyMatrix4(m.matrix); const d = _jv.lengthSq(); if (d > best) { best = d; tip = _jv.clone(); } } }
  if (!tip || best < 0.0025) return null;
  const L = Math.sqrt(best), D = tip.clone().divideScalar(L), tOf = v => v.dot(D) / L;
  const jp = new THREE.Vector3(); let nj = 0;
  for (const m of meshes) { const P = m.geometry.attributes.position; for (let i = 0; i < P.count; i++) { _jv.fromBufferAttribute(P, i).applyMatrix4(m.matrix); if (Math.abs(tOf(_jv) - frac) < 0.05) { jp.add(_jv); nj++; } } }
  if (nj) jp.divideScalar(nj); else jp.copy(D).multiplyScalar(L * frac);
  const side = Math.abs(D.x) > 0.55, joint = new THREE.Group(); joint.position.copy(jp);
  Object.assign(joint.userData, { rig: 1, kaxis: side ? 'z' : 'x', kdir: side ? Math.sign(D.x) : dir, kbase: side ? 0 : 0.1 });
  limb.add(joint); limb.userData[key] = joint;
  for (const c of [...limb.children]) if (!c.isMesh && c !== joint && !c.isBone && !c.isLight && tOf(c.position) > frac) { limb.remove(c); c.position.sub(jp); joint.add(c); }
  const b0 = new THREE.Bone(), b1 = new THREE.Bone(); limb.add(b0); joint.add(b1); const made = new Map(), bind = [];
  for (const m of meshes) {
    const P = m.geometry.attributes.position; let lo = 1e9, hi = -1e9; for (let i = 0; i < P.count; i++) { const t = tOf(_jv.fromBufferAttribute(P, i).applyMatrix4(m.matrix)); lo = Math.min(lo, t); hi = Math.max(hi, t); }
    if (lo >= frac - 0.03) { limb.remove(m); m.position.sub(jp); joint.add(m); continue; }
    if (hi <= frac + 0.03) continue;
    const ck = m.geometry.uuid + m.matrix.elements.map(v => v.toFixed(4)).join(); let g = made.get(ck);
    if (!g) { g = m.geometry.clone().applyMatrix4(m.matrix); const n = g.attributes.position.count, si = new Uint16Array(n * 4), sw = new Float32Array(n * 4);
      for (let i = 0; i < n; i++) { const t = tOf(_jv.fromBufferAttribute(g.attributes.position, i)), w = Math.min(1, Math.max(0, (t - frac + 0.07) / 0.14)), ws = w * w * (3 - 2 * w); si[i * 4 + 1] = 1; sw[i * 4] = 1 - ws; sw[i * 4 + 1] = ws; }
      g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4)); made.set(ck, g); }
    const sm = new THREE.SkinnedMesh(g, m.material); sm.castShadow = m.castShadow; sm.receiveShadow = m.receiveShadow; Object.assign(sm.userData, m.userData); sm.renderOrder = m.renderOrder; sm.frustumCulled = false;
    limb.remove(m); limb.add(sm); bind.push(sm);
  }
  let root = limb; while (root.parent) root = root.parent; root.updateMatrixWorld(true);
  if (bind.length) { const sk = new THREE.Skeleton([b0, b1]); for (const sm of bind) sm.bind(sk, sm.matrixWorld); }
  return joint;
}
function jointAll(p) {
  if (p.legs?.length) { const mz = p.legs.reduce((a, l) => a + l.position.z, 0) / p.legs.length; for (const l of p.legs) jointLimb(l, 'knee', 0.5, l.position.z >= mz ? 1 : -1); }
  for (const k of ['legL', 'legR']) if (p[k] && !p[k].userData.knee) jointLimb(p[k], 'knee', 0.5, 1);
  for (const k of ['armL', 'armR']) if (p[k] && !p[k].userData.elbow) jointLimb(p[k], 'elbow', 0.5, 1);
}
function animate0(model, dt, st = {}) {
  const p = model.userData.parts; if (!p) return;
  let A = model.userData.anim;
  if (!A) { A = model.userData.anim = { sp: 0, ph: Math.random() * 6.3, t: Math.random() * 20, bl: 0, cs: 0, base: {} };
    rigArms(p); try { jointAll(p); } catch (e) { console.warn('joints', e); } for (const k of ['armL', 'armR', 'legL', 'legR', 'head', 'tail', 'body']) if (p[k]) A.base[k] = p[k].rotation.clone(); if (p.head) A.headPos = p.head.position.clone(); if (p.body) A.bodyY = p.body.position.y; }
  const k = Math.min(1, dt * 14), spT = st.speed || 0;
  A.sp += (spT - A.sp) * Math.min(1, dt * 6); A.t += dt;
  const sp = A.sp, a = Math.min(1, sp), run = clamp01(sp - 1);
  A.ph += dt * (5.4 + 3.2 * run) * Math.min(1.3, sp + 0.0001);
  const s = Math.sin(A.ph), c = Math.cos(A.ph), t = A.t, idle = 1 - a;
  A.bl += ((st.block ? 1 : 0) - A.bl) * Math.min(1, dt * 12);
  A.cs += ((st.cast > 0 ? 1 : 0) - A.cs) * Math.min(1, dt * 12);
  // ----- two-legged -----
  if (p.legL || p.armL) {
    const amp = (0.42 + 0.25 * run) * a;
    if (p.legL) { const kn = 0.55 + 0.55 * run;
      towards(p.legL, 'x', -s * amp - (st.crouch ? 0.5 : 0), k); towards(p.legR, 'x', s * amp - (st.crouch ? 0.5 : 0), k);
      const kL = p.legL.userData.knee, kR = p.legR.userData.knee;
      if (kL) { towards(kL, 'x', 0.06 + a * (0.08 + kn * Math.max(0, c)) + (st.crouch ? 0.9 : 0), k); towards(kR, 'x', 0.06 + a * (0.08 + kn * Math.max(0, -c)) + (st.crouch ? 0.9 : 0), k); } }
    if (p.body) { p.body.position.y = (A.bodyY ?? 0) + a * (0.018 + 0.02 * run) * Math.cos(2 * A.ph) + idle * 0.004 * Math.sin(t * 1.9) - (st.crouch ? 0.12 : 0);
      towards(p.body, 'y', s * 0.07 * a + (st.atk >= 0 ? mixv(0.3, -0.35, ease(clamp01((st.atk - 0.3) / 0.35))) * Math.sin(Math.PI * clamp01(st.atk)) * 1.4 : 0), k);
      towards(p.body, 'x', 0.07 * run + (st.crouch ? 0.25 : 0), k); }
    if (p.head && A.base.head) { towards(p.head, 'y', A.base.head.y + idle * 0.28 * Math.sin(t * 0.31) * Math.sin(t * 0.17 + 1), k * 0.5); towards(p.head, 'x', A.base.head.x + idle * 0.05 * Math.sin(t * 0.23) - 0.05 * run, k * 0.5); }
    for (const side of ['armL', 'armR']) {
      const arm = p[side]; if (!arm || p.fixedArms) continue; const el = arm.userData.elbow, B = A.base[side], sg = side === 'armL' ? 1 : -1, armed = arm.userData.armed;
      let ax = sg * s * (0.32 + 0.35 * run) * a * (armed ? 0.45 : 1) + (armed ? -0.1 : 0.04), ez = -(0.12 + 0.2 * a + 0.75 * run) - (armed ? 0.32 : 0), az = B.z - sg * 0.02 * Math.sin(t * 1.7) * idle;
      ax += idle * 0.025 * Math.sin(t * 1.9 + (sg > 0 ? 0 : 1));
      if (side === 'armR' && st.atk >= 0 && (!st.move || st.move === 'slash' || st.move === 'bite')) { const q = st.atk; // wind up, strike, recover
        let tx, te, tz; if (q < 0.4) { const e = ease(q / 0.4); tx = mixv(ax, -2.6, e); te = mixv(ez, -1.25, e); tz = mixv(az, az - 0.25, e); }
        else if (q < 0.62) { const e = ease((q - 0.4) / 0.22); tx = mixv(-2.6, -0.35, e); te = mixv(-1.25, -0.15, e); tz = mixv(az - 0.25, az + 0.35, e); }
        else { const e = ease((q - 0.62) / 0.38); tx = mixv(-0.35, ax, e); te = mixv(-0.15, ez, e); tz = mixv(az + 0.35, az, e); }
        arm.rotation.x = tx; arm.rotation.z = tz; if (el) el.rotation.x = te;
        const wr = el?.userData.wrist; if (wr) wr.rotation.x = arm.userData.upright ? -(tx + te) * 0.6 : q < 0.4 ? 0 : q < 0.62 ? 1.1 * ease((q - 0.4) / 0.22) : 1.1 * (1 - ease((q - 0.62) / 0.38));
        continue; }
      if (side === 'armL' && A.bl > 0.01) { ax = mixv(ax, -1.25, A.bl); ez = mixv(ez, -1.35, A.bl); az = mixv(az, B.z - 0.35, A.bl); }
      if (side === 'armL' && A.cs > 0.01) { ax = mixv(ax, -1.45, A.cs); ez = mixv(ez, -0.2, A.cs); }
      towards(arm, 'x', ax, k); towards(arm, 'z', az, k); if (el) towards(el, 'x', ez, k);
      const wr = el?.userData.wrist; if (wr) towards(wr, 'x', arm.userData.upright ? -(arm.rotation.x + el.rotation.x) : arm.userData.long ? -1.2 - 0.3 * run : 0.15, k);
    }
  }
  // ----- four (or more) legs: diagonal pairs walk, front and back pairs gallop -----
  if (p.legs?.length) { const gal = run > 0.2, amp = (0.45 + 0.35 * run) * a;
    p.legs.forEach((l, i) => { const front = i < 2, ph = gal ? A.ph + (front ? 0 : 1.3) + (i % 2) * 0.35 : A.ph + ((i === 0 || i === 3) ? 0 : Math.PI);
      let x = Math.sin(ph) * amp; if (st.atk >= 0 && front) x -= Math.sin(Math.PI * clamp01(st.atk)) * 0.5; towards(l, 'x', x, k);
      const kn = l.userData.knee; if (kn) { const U = kn.userData, lift = Math.max(0, -Math.cos(ph)); towards(kn, U.kaxis, (U.kdir ?? 1) * ((U.kbase ?? 0.1) + a * (0.55 + 0.45 * run) * lift + (st.atk >= 0 && front ? Math.sin(Math.PI * clamp01(st.atk)) * 0.7 : 0)), k); } }); }
  if (p.head && !p.legL && A.headPos) { const lunge = st.atk >= 0 ? Math.sin(Math.PI * clamp01(st.atk)) : 0;
    p.head.position.z = A.headPos.z + lunge * 0.18; towards(p.head, 'x', (A.base.head?.x ?? 0) + Math.sin(2 * A.ph) * 0.05 * a + idle * 0.06 * Math.sin(t * 0.5) - lunge * 0.35, k); towards(p.head, 'y', (A.base.head?.y ?? 0) + idle * 0.25 * Math.sin(t * 0.27), k * 0.5); }
  if (p.tail && A.base.tail) towards(p.tail, 'y', A.base.tail.y + Math.sin(t * (2 + 4 * a)) * (0.12 + 0.1 * a), k);
  attackPose(model, p, A, st, k);
  if (model.userData.slither) for (const U of model.userData.slither) { U.sT.value += dt * (2 + 7 * a + (st.atk >= 0 ? 6 : 0)); U.sA.value = (U.sA.base ??= U.sA.value) * (0.5 + a * 1.2 + (st.atk >= 0 ? 0.8 : 0)); }
}
// Each attack has its own movement: wind-up (atk 0 to 0.4), the blow (0.4), recovery (to 1).
function attackPose(model, p, A, st, k) {
  const q = st.atk, mv = st.move, on = q >= 0 && mv;
  const wu = !on ? 0 : q < 0.4 ? ease(q / 0.4) : 1 - ease(clamp01((q - 0.4) / 0.6)), hit = !on || q < 0.4 ? 0 : q < 0.6 ? ease((q - 0.4) / 0.2) : 1 - ease((q - 0.6) / 0.4);
  let pitch = 0, lift = 0; const sc = model.scale.y || 1;
  const arm = (a, tx, te, tz) => { if (!a) return; a.rotation.x = tx; if (tz !== undefined) a.rotation.z = tz; const el = a.userData.elbow; if (el && te !== undefined) el.rotation.x = te; };
  if (on && (p.armR || p.armL)) {
    const bR = A.base.armR ?? { z: 0 }, bL = A.base.armL ?? { z: 0 };
    if (mv === 'overhead' || mv === 'slam') { const up = q < 0.4 ? ease(q / 0.4) : 0, dn = q >= 0.4 ? (q < 0.6 ? ease((q - 0.4) / 0.2) : 1 - ease((q - 0.6) / 0.4) * 0.8) : 0;
      const tx = q < 0.4 ? mixv(-0.1, -3.0, up) : mixv(-3.0, -0.35, Math.min(1, (q - 0.4) / 0.2)) * (q < 0.6 ? 1 : 1) + (q >= 0.6 ? mixv(0, 0.25, (q - 0.6) / 0.4) : 0);
      arm(p.armR, tx, q < 0.4 ? -0.7 * up : -0.1, bR.z); if (mv === 'slam') arm(p.armL, tx, q < 0.4 ? -0.7 * up : -0.1, bL.z);
      if (p.body) p.body.rotation.x = -0.15 * up + 0.35 * dn * (mv === 'slam' ? 1.2 : 0.7);
      if (mv === 'slam') for (const l of [p.legL, p.legR]) { const kn = l?.userData.knee; if (kn) kn.rotation.x = 0.1 + 0.7 * dn; if (l) l.rotation.x = -0.35 * dn; } }
    else if (mv === 'thrust') { const back = q < 0.4 ? ease(q / 0.4) : 0, out = q >= 0.4 ? hit : 0;
      arm(p.armR, q < 0.4 ? mixv(-0.1, 0.55, back) : mixv(0.55, -1.55, Math.min(1, (q - 0.4) / 0.18)) * (q < 0.6 ? 1 : 1 - 0.7 * ease((q - 0.6) / 0.4)), q < 0.4 ? -1.7 * back : mixv(-1.7, 0, Math.min(1, (q - 0.4) / 0.18)), bR.z);
      if (p.body) { p.body.rotation.y = 0.35 * back - 0.3 * out; p.body.rotation.x = 0.15 * out; } }
    else if (mv === 'bash') { arm(p.armL, -0.4 * wu - 1.25 * hit, -0.9 * wu - 0.3 * hit, bL.z); if (p.body) { p.body.rotation.x = 0.25 * hit - 0.1 * wu; p.body.rotation.y = 0.3 * wu - 0.2 * hit; } }
    else if (mv === 'reach') { const r = Math.max(wu * 0.6, hit); arm(p.armR, -1.55 * r, -0.15, bR.z + 0.15 * r); arm(p.armL, -1.55 * r, -0.15, bL.z - 0.15 * r); if (p.body) p.body.rotation.x = 0.3 * hit; }
    else if (mv === 'claw') { arm(p.armR, mixv(-0.2, -2.4, wu) + 1.6 * hit, -1.2 * wu, bR.z - 0.6 * wu + 0.5 * hit); if (p.body) p.body.rotation.y = 0.4 * wu - 0.4 * hit; }
    else if (mv === 'kick' && p.legR && !p.legs?.length) { p.legR.rotation.x = 0.4 * wu - 1.4 * hit; const kn = p.legR.userData.knee; if (kn) kn.rotation.x = 1.2 * wu * (1 - hit); if (p.body) p.body.rotation.x = -0.2 * hit; }
    else if (mv === 'talon' && (p.legL || p.legR)) { for (const l of [p.legL, p.legR].filter(Boolean)) { l.rotation.x = 0.5 * wu - 1.3 * hit; const kn = l.userData.knee; if (kn) kn.rotation.x = 1.0 * wu; } pitch = -0.35 * hit; lift = 0.4 * hit; }
  }
  if (on && p.legs?.length) {
    const mz = p.legs.reduce((s2, l) => s2 + l.position.z, 0) / p.legs.length, F = p.legs.filter(l => l.position.z >= mz), Hd = p.legs.filter(l => l.position.z < mz);
    const hindD = Math.abs(Math.min(...p.legs.map(l => l.position.z))), frontD = Math.max(...p.legs.map(l => l.position.z));
    const setL = (l, x, kx) => { l.rotation.x = x; const kn = l.userData.knee; if (kn && kx !== undefined) kn.rotation[kn.userData.kaxis] = (kn.userData.kdir ?? 1) * kx; };
    if (mv === 'rear' || mv === 'maul') { const up = mv === 'maul' ? (q < 0.4 ? ease(q / 0.4) : 1 - ease(clamp01((q - 0.4) / 0.25))) : Math.max(wu, hit); pitch = -0.75 * up; lift = Math.sin(0.75 * up) * hindD;
      F.forEach((l, i) => setL(l, -1.1 * up + (mv === 'maul' ? 0.5 * hit : 0.35 * Math.sin(q * 30) * up), 1.1 * up)); Hd.forEach(l => setL(l, 0.75 * up, 0.2)); }
    else if (mv === 'pounce') { const crouch = q < 0.4 ? ease(q / 0.4) : 0; pitch = 0.12 * crouch - 0.3 * hit; lift = 0.55 * hit * (frontD + hindD);
      F.forEach(l => setL(l, -1.25 * hit + 0.3 * crouch, 0.9 * crouch)); Hd.forEach(l => setL(l, 0.9 * hit - 0.35 * crouch, 0.6 * crouch)); }
    else if (mv === 'claw') { const l = F[0]; if (l) setL(l, -1.7 * wu + 0.6 * hit, 1.3 * wu * (1 - hit)); pitch = -0.12 * wu; lift = Math.sin(0.12 * wu) * hindD; }
    else if (mv === 'kick') { pitch = 0.4 * hit + 0.08 * wu; lift = Math.sin(pitch) * frontD; Hd.forEach(l => setL(l, -0.4 * wu + 1.5 * hit, 0.6 * wu * (1 - hit))); }
    else if (mv === 'legstab') { F.slice(0, 2).forEach((l, i) => setL(l, -1.4 * wu + 0.5 * hit, 0.6 * wu)); pitch = -0.2 * wu + 0.1 * hit; lift = 0.2 * wu * frontD; }
    else if (mv === 'coil' || mv === 'ram') { pitch = 0.18 * hit - 0.1 * wu; }
  }
  if (on && p.head && !p.legL && A.headPos && (mv === 'coil' || mv === 'strike')) { p.head.position.y = A.headPos.y + (mv === 'coil' ? 0.25 : 0.12) * wu * sc / sc; p.head.position.z = A.headPos.z + 0.35 * hit; p.head.rotation.x = -0.4 * wu + 0.5 * hit; }
  A.pitch = (A.pitch ?? 0) + (pitch - (A.pitch ?? 0)) * Math.min(1, k * 1.5); A.lift = (A.lift ?? 0) + (lift - (A.lift ?? 0)) * Math.min(1, k * 1.5);
  if (Math.abs(A.pitch) > 1e-4 || on) { if (model.rotation.order !== 'YXZ') model.rotation.order = 'YXZ'; model.rotation.x = A.pitch; } if (A.lift > 1e-4) model.position.y += A.lift * sc;
}
// Older callers: a plain walk cycle.
export function animateWalk(model, t, speed = 1) { animate(model, 1 / 60, { speed }); }

// ---------- shared helpers for other modules ----------
export { add, sph, cap, cone, cyl, lathe, curve, glow, eyes, quadruped, muzzleHead, wightBody, axe, club, staff, lantern };
export function mace() {
  const g = new THREE.Group(), iron = mat('metal', 0x7a7d82, { m: 0.85, r: 0.4 });
  add(g, cyl(0.025, 0.03, 0.8, 8), mat('bark', 0x4a3524, { rep: 1 }), [0, 0.35, 0]);
  add(g, sph(0.09, 12, 10), iron, [0, 0.8, 0]);
  for (let i = 0; i < 8; i++) { const a = i * 0.785; add(g, cone(0.03, 0.09, 4), iron, [Math.cos(a) * 0.09, 0.8 + (i % 2 ? 0.04 : -0.04), Math.sin(a) * 0.09], [Math.sin(a) * 1.57, 0, -Math.cos(a) * 1.57]); }
  return g;
}
export function spear() {
  const g = new THREE.Group();
  add(g, cyl(0.022, 0.025, 2.0, 8), mat('bark', 0x6a4a2a, { rep: 1 }), [0, 0.7, 0]);
  add(g, cone(0.045, 0.28, 4), mat('metal', 0xc8ccd2, { m: 0.9, r: 0.3 }), [0, 1.84, 0], [0, 0, 0], [1, 1, 0.35]);
  return g;
}
export function bow() {
  const g = new THREE.Group(), wood = mat('bark', 0x6a4426, { rep: 1 });
  add(g, new THREE.TorusGeometry(0.6, 0.022, 6, 24, Math.PI * 0.75), wood, [0, 0, 0], [0, 0, Math.PI * 0.625]);
  const s = add(g, cyl(0.004, 0.004, 1.11, 4), new THREE.MeshStandardMaterial({ color: 0xe8e0d0 }), [-0.23, 0, 0]);
  return g;
}
export function fpArm(skin = 0xd8a888, sleeve = 0x4a3a2a, side = 1) {
  const g = new THREE.Group(), sk = mat('skin', skin), sl = mat('cloth', sleeve, { bump: 2 });
  const fore = add(g, limb(0.42, [0.042, 0.047, 0.044, 0.036, 0.03]), sk, [0, 0.4, 0]); fore.rotation.set(0, 0, 0);
  add(g, limb(0.3, [0.06, 0.062, 0.058, 0.055]), sl, [0, 0.56, 0]);
  add(g, sph(0.035, 14, 10), sk, [0, -0.005, 0], [0, 0, 0], [1.05, 1.1, 0.72]);
  for (let k = 0; k < 4; k++) add(g, new THREE.TorusGeometry(0.018, 0.0085, 6, 10, Math.PI * 1.3), sk, [side * (k - 1.5) * 0.0155, -0.018 - k * 0.0005, 0.012], [0, Math.PI / 2, -0.4]);
  add(g, cap(0.01, 0.035), sk, [side * -0.03, -0.0, 0.02], [0.2, 0, side * -0.9]);
  return g;
}
// A shield: heavy = a clear riot shield in a metal frame; light = an arm shield, a small plate that throws an energy rim. Faces +z.
export function shieldModel(heavy, face, rimM) {
  const g = new THREE.Group(), blk = mat('metal', 0x16191d, { m: 0.5, r: 0.6 });
  const plate = (w, h, d, m, k, z = 0, y = 0) => { const geo = new THREE.BoxGeometry(w, h, d, 12, 1, 1), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setZ(i, p.getZ(i) - x * x * k); } geo.computeVertexNormals(); return add(g, geo, m, [0, y, z]); };
  if (heavy) { const clear = new THREE.MeshPhysicalMaterial({ color: 0xbcd4e0, transparent: true, opacity: 0.26, roughness: 0.08, metalness: 0, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false });
    plate(0.54, 0.86, 0.012, clear, 0.7); for (const y of [-0.43, 0.43]) plate(0.56, 0.04, 0.03, rimM, 0.7, 0, y); for (const s of [-1, 1]) add(g, new THREE.BoxGeometry(0.03, 0.88, 0.03), rimM, [s * 0.275, 0, -0.053]);
    plate(0.5, 0.2, 0.02, face, 0.7, 0.008, -0.24); plate(0.4, 0.09, 0.016, blk, 0.7, 0.012, 0.02); add(g, new THREE.BoxGeometry(0.1, 0.28, 0.04), blk, [0, 0, -0.03]);
  } else { const hex = (r, d, m, z) => add(g, new THREE.CylinderGeometry(r, r * 1.06, d, 6).rotateX(Math.PI / 2), m, [0, 0, z]); hex(0.2, 0.035, face, 0); hex(0.12, 0.03, blk, 0.024); hex(0.05, 0.02, rimM, 0.045);
    const en = new THREE.MeshStandardMaterial({ color: 0x60c8ff, emissive: 0x40a8ff, emissiveIntensity: 1.6, transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false }), rm = new THREE.MeshStandardMaterial({ color: 0x80d8ff, emissive: 0x60c0ff, emissiveIntensity: 3 });
    add(g, new THREE.RingGeometry(0.19, 0.33, 6, 1, Math.PI / 6), en, [0, 0, 0.004]); add(g, new THREE.TorusGeometry(0.33, 0.006, 6, 6).rotateZ(Math.PI / 6), rm, [0, 0, 0.004]); }
  g.traverse(o => { if (o.isMesh) o.castShadow = !o.material.transparent; }); return g;
}
export function dagger() { const g = sword(0.32); g.scale.setScalar(0.9); return g; }
export function fist() { const g = new THREE.Group(); add(g, sph(0.07, 12, 10), mat('skin', 0xd8a888), [0, 0, 0], [0, 0, 0], [1, 0.8, 1.2]); add(g, cyl(0.05, 0.06, 0.3, 10), mat('cloth', 0x5a6e8a), [0, -0.18, 0]); return g; }
export function shrine(color = 0xffd060) {
  const g = new THREE.Group(), stone = mat('stone', 0xb8b0a0, { rep: 1, bump: 3 });
  add(g, cyl(1.6, 1.8, 0.4, 16), stone, [0, 0.2, 0]);
  add(g, cyl(1.2, 1.4, 0.3, 16), stone, [0, 0.55, 0]);
  add(g, new THREE.BoxGeometry(0.7, 2.2, 0.7), stone, [0, 1.8, 0]);
  add(g, new THREE.BoxGeometry(1.0, 0.25, 1.0), stone, [0, 3.0, 0]);
  const orb = add(g, new THREE.IcosahedronGeometry(0.32, 1), glow(color, 3), [0, 3.6, 0]);
  g.userData.orb = orb;
  return g;
}
export function anvil() {
  const g = new THREE.Group(), iron = mat('metal', 0x3a3a3e, { m: 0.9, r: 0.45 });
  add(g, cyl(0.35, 0.4, 0.6, 10), mat('bark', 0x4a3424, { rep: 1 }), [0, 0.3, 0]);
  add(g, new THREE.BoxGeometry(0.4, 0.25, 0.9), iron, [0, 0.72, 0]);
  add(g, cone(0.14, 0.4, 8), iron, [0, 0.76, 0.6], [Math.PI / 2, 0, 0]);
  return g;
}
export function cauldron() {
  const g = new THREE.Group(), iron = mat('metal', 0x2a2a2c, { m: 0.8, r: 0.5 });
  const c = add(g, new THREE.SphereGeometry(0.6, 20, 12, 0, Math.PI * 2, Math.PI * 0.35, Math.PI * 0.65), iron, [0, 0.7, 0]); c.material.side = THREE.DoubleSide;
  add(g, cyl(0.5, 0.5, 0.05, 20), glow(0x60ff90, 1.5), [0, 1.05, 0]);
  for (let i = 0; i < 3; i++) { const a = i * 2.09; add(g, cyl(0.04, 0.04, 0.5, 6), iron, [Math.cos(a) * 0.4, 0.2, Math.sin(a) * 0.4]); }
  return g;
}
export function chest() { // a gear locker lying on its back: steel body, hazard strip, clasps and a lit keypad
  const g = new THREE.Group(), body = mat('metal', 0x39424c, { m: 0.6, r: 0.5 }), dk = mat('metal', 0x15181c, { m: 0.6, r: 0.5 }), hz = mat('metal', 0xd09a20, { m: 0.3, r: 0.6 });
  add(g, new THREE.BoxGeometry(1.1, 0.42, 0.62), body, [0, 0.27, 0]); add(g, new THREE.BoxGeometry(1.14, 0.16, 0.66), body, [0, 0.57, 0]); add(g, new THREE.BoxGeometry(1.12, 0.035, 0.64), dk, [0, 0.48, 0]);
  for (const x of [-0.42, 0.42]) { add(g, new THREE.BoxGeometry(0.09, 0.66, 0.69), dk, [x, 0.33, 0]); add(g, new THREE.BoxGeometry(0.07, 0.14, 0.03), hz, [x, 0.48, 0.355]); }
  for (let i = -2; i <= 2; i++) add(g, new THREE.BoxGeometry(0.06, 0.012, 0.5), hz, [i * 0.13, 0.655, 0], [0, 0.5, 0]);
  add(g, new THREE.BoxGeometry(0.18, 0.13, 0.03), dk, [0, 0.4, 0.33]); add(g, new THREE.BoxGeometry(0.12, 0.045, 0.012), glow(0x40ffa0, 2.2), [0, 0.42, 0.348]);
  for (const s of [-1, 1]) add(g, new THREE.TorusGeometry(0.09, 0.014, 6, 14, Math.PI), dk, [s * 0.56, 0.32, 0], [0, s * Math.PI / 2, Math.PI]);
  return g;
}
export function herb() {
  const g = new THREE.Group();
  for (let i = 0; i < 5; i++) add(g, cone(0.05, 0.4, 5), new THREE.MeshStandardMaterial({ color: 0x3a7a2a }), [Math.cos(i * 1.3) * 0.08, 0.2, Math.sin(i * 1.3) * 0.08], [Math.cos(i) * 0.3, 0, Math.sin(i) * 0.3]);
  add(g, sph(0.07, 10, 8), glow(0xc070ff, 2.5), [0, 0.45, 0]);
  return g;
}

// ---------- harvestable plants (small; merged and instanced by the world) ----------
const plantMat = {}; const pm = (c, o = {}) => (plantMat[c + JSON.stringify(o)] ??= new THREE.MeshStandardMaterial({ color: c, roughness: 0.8, ...o }));
export function plant(look) {
  const g = new THREE.Group(), k = look.kind;
  const stem = (h, x = 0, z = 0, c = look.stem ?? 0x4a7a2a, lean = 0) => add(g, cyl(0.015, 0.025, h, 5), pm(c), [x, h / 2, z], [lean, 0, lean * 0.6]);
  if (k === 'flower') {
    for (let i = 0; i < (look.n || 4); i++) { const a = i * 2.4, r = 0.06 + (i % 2) * 0.06, h = 0.35 + (i % 3) * 0.08; stem(h, Math.cos(a) * r, Math.sin(a) * r);
      add(g, new THREE.CircleGeometry(0.07, 7), pm(look.bloom, { side: THREE.DoubleSide, emissive: look.bloom, emissiveIntensity: 0.15 }), [Math.cos(a) * r, h + 0.01, Math.sin(a) * r], [-Math.PI / 2 + 0.3, 0, a]);
      add(g, sph(0.025, 6, 5), pm(0xe8c020), [Math.cos(a) * r, h + 0.03, Math.sin(a) * r]); }
    for (let i = 0; i < 5; i++) add(g, new THREE.PlaneGeometry(0.06, 0.22), pm(look.stem ?? 0x4a7a2a, { side: THREE.DoubleSide }), [Math.cos(i) * 0.05, 0.1, Math.sin(i) * 0.05], [0.4, i * 1.3, 0]);
  } else if (k === 'umbel') {
    stem(0.9, 0, 0); stem(0.7, 0.12, 0.05, undefined, 0.15);
    add(g, cyl(0.16, 0.02, 0.06, 10), pm(look.bloom, { emissive: look.bloom, emissiveIntensity: 0.15 }), [0, 0.92, 0]); add(g, cyl(0.12, 0.02, 0.05, 10), pm(look.bloom), [0.22, 0.72, 0.08]);
    for (let i = 0; i < 4; i++) add(g, new THREE.PlaneGeometry(0.1, 0.4), pm(look.stem, { side: THREE.DoubleSide }), [Math.cos(i * 1.6) * 0.08, 0.2, Math.sin(i * 1.6) * 0.08], [0.5, i * 1.6, 0]);
  } else if (k === 'bush') {
    for (let i = 0; i < 6; i++) { const a = i * 1.05; add(g, new THREE.IcosahedronGeometry(0.16, 0), pm(look.leaf, { flatShading: true }), [Math.cos(a) * 0.14, 0.18 + (i % 2) * 0.12, Math.sin(a) * 0.14], [i, i * 2, 0], [1, 0.8, 1]); }
    add(g, new THREE.IcosahedronGeometry(0.18, 0), pm(look.leaf, { flatShading: true }), [0, 0.38, 0]);
    if (look.berry != null) for (let i = 0; i < 9; i++) { const a = i * 0.7; add(g, sph(0.035, 6, 5), pm(look.berry, { roughness: 0.3, emissive: look.berry, emissiveIntensity: 0.1 }), [Math.cos(a) * 0.24, 0.2 + (i % 3) * 0.1, Math.sin(a) * 0.24]); }
  } else if (k === 'shroom') {
    for (let i = 0; i < 3; i++) { const s = 1 - i * 0.25, x = [0, 0.14, -0.1][i], z = [0, 0.05, 0.12][i];
      add(g, cyl(0.03 * s, 0.04 * s, 0.2 * s, 7), pm(0xeae0c8), [x, 0.1 * s, z]);
      const cap = add(g, new THREE.SphereGeometry(0.12 * s, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), pm(look.cap, { roughness: look.flat ? 0.3 : 0.6 }), [x, 0.19 * s, z], [0, 0, 0], [1, look.flat ? 0.35 : 0.8, 1]);
      if (look.spots) for (let j = 0; j < 5; j++) add(g, sph(0.015, 5, 4), pm(0xffffff), [x + Math.cos(j * 1.3) * 0.07 * s, 0.25 * s, z + Math.sin(j * 1.3) * 0.07 * s]); }
  } else if (k === 'spike') {
    for (let i = 0; i < 3; i++) { const x = (i - 1) * 0.09, h = 0.5 + i % 2 * 0.15; stem(h, x, (i % 2) * 0.05, look.stem);
      for (let j = 0; j < 6; j++) add(g, sph(0.035 - j * 0.003, 6, 5), pm(look.bloom, { emissive: look.bloom, emissiveIntensity: 0.15 }), [x, h * 0.55 + j * h * 0.08, (i % 2) * 0.05]); }
    for (let i = 0; i < 5; i++) add(g, new THREE.PlaneGeometry(0.08, 0.25), pm(look.stem, { side: THREE.DoubleSide }), [Math.cos(i) * 0.06, 0.1, Math.sin(i) * 0.06], [0.5, i * 1.3, 0]);
  } else if (k === 'fern') {
    for (let i = 0; i < 7; i++) add(g, new THREE.PlaneGeometry(0.1, 0.55), pm(look.leaf, { side: THREE.DoubleSide }), [Math.cos(i * 0.9) * 0.12, 0.22, Math.sin(i * 0.9) * 0.12], [0.8, i * 0.9 + Math.PI / 2, 0]);
    stem(0.45, 0, 0, 0x3a6a2a); add(g, sph(0.06, 10, 8), glow(look.glow, 4), [0, 0.48, 0]);
    for (let i = 0; i < 5; i++) add(g, new THREE.CircleGeometry(0.05, 5), glow(look.glow, 3), [Math.cos(i * 1.25) * 0.06, 0.48, Math.sin(i * 1.25) * 0.06], [-0.6, i * 1.25, 0]);
  } else if (k === 'lotus') {
    add(g, new THREE.CircleGeometry(0.32, 14, 0.4, 5.6), pm(0x3a7a3a, { side: THREE.DoubleSide }), [0, 0.02, 0], [-Math.PI / 2, 0, 0]);
    add(g, new THREE.CircleGeometry(0.22, 12, 1, 5.6), pm(0x4a8a3a, { side: THREE.DoubleSide }), [0.35, 0.015, 0.2], [-Math.PI / 2, 0, 1]);
    for (let i = 0; i < 8; i++) add(g, new THREE.SphereGeometry(0.09, 6, 4, 0, Math.PI), pm(look.bloom, { side: THREE.DoubleSide, emissive: look.bloom, emissiveIntensity: 0.2 }), [Math.cos(i * 0.785) * 0.05, 0.1, Math.sin(i * 0.785) * 0.05], [0.5, i * 0.785, 0], [0.5, 1.2, 1]);
    add(g, sph(0.04, 6, 5), pm(0xf0d040, { emissive: 0xf0c020, emissiveIntensity: 0.5 }), [0, 0.12, 0]);
  } else if (k === 'vine') {
    const pts = []; for (let i = 0; i <= 16; i++) pts.push(V(Math.cos(i * 0.8) * 0.12, i * 0.045, Math.sin(i * 0.8) * 0.12));
    add(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.018, 5), pm(0x5a7a2a)); add(g, cyl(0.02, 0.02, 0.8, 4), pm(0x6a5030), [0, 0.4, 0]);
    for (let i = 0; i < 8; i++) { const p = pts[i * 2]; add(g, new THREE.PlaneGeometry(0.1, 0.07), pm(look.leaf, { side: THREE.DoubleSide }), [p.x * 1.3, p.y, p.z * 1.3], [0, i, 0.5]); if (i % 2) add(g, sph(0.03, 6, 5), pm(look.bloom, { emissive: look.bloom, emissiveIntensity: 0.3 }), [p.x * 1.5, p.y + 0.02, p.z * 1.5]); }
  } else if (k === 'fruit') {
    add(g, cyl(0.08, 0.13, 1.6, 7), mat('bark', 0x5a3a28, { rep: 1 }), [0, 0.8, 0]);
    for (let i = 0; i < 5; i++) add(g, new THREE.IcosahedronGeometry(0.55, 0), pm(look.leaf, { flatShading: true }), [Math.cos(i * 1.26) * 0.45, 1.8 + (i % 2) * 0.3, Math.sin(i * 1.26) * 0.45]);
    for (let i = 0; i < 12; i++) add(g, sph(0.07, 8, 6), pm(look.fruit, { roughness: 0.5 }), [Math.cos(i * 0.52) * 0.75, 1.55 + (i % 3) * 0.25, Math.sin(i * 0.52) * 0.75]);
  }
  return g;
}

// ---------- town buildings ----------
export function longhouse(w = 14, d = 7) {
  const g = new THREE.Group(), logs = mat('bark', 0x5a4030, { rep: 2, bump: 4 }), dark = mat('bark', 0x3a2a1e, { rep: 1 }), turf = mat('grass', 0x5a6a30, { rep: 3, bump: 4 }), stone = mat('stone', 0x6a6660, { rep: 2, bump: 3 });
  add(g, new THREE.BoxGeometry(w + 0.6, 0.6, d + 0.6), stone, [0, 0.2, 0]);
  for (let y = 0; y < 6; y++) for (const s of [-1, 1]) { add(g, cyl(0.22, 0.22, w, 8), logs, [0, 0.7 + y * 0.42, s * d / 2], [0, 0, Math.PI / 2]); }
  for (const s of [-1, 1]) add(g, new THREE.BoxGeometry(0.35, 2.6, d), logs, [s * w / 2, 1.8, 0]);
  const shape = new THREE.Shape(); shape.moveTo(-d / 2 - 0.9, 0); shape.lineTo(0, 3.6); shape.lineTo(d / 2 + 0.9, 0); shape.lineTo(-d / 2 - 0.9, 0);
  const roof = new THREE.ExtrudeGeometry(shape, { depth: w + 1.2, bevelEnabled: false }); roof.translate(0, 0, -(w + 1.2) / 2); roof.rotateY(Math.PI / 2);
  add(g, roof, turf, [0, 3.0, 0]);
  for (const s of [-1, 1]) { const beam = add(g, new THREE.BoxGeometry(0.18, 0.18, 2.4), dark, [s * (w / 2 + 0.6), 5.6, 0], [0, 0, 0]); for (const t of [-1, 1]) add(g, new THREE.BoxGeometry(0.16, 2.2, 0.16), dark, [s * (w / 2 + 0.55), 6.2, t * 0.5], [t * 0.5, 0, 0]); }
  add(g, new THREE.BoxGeometry(0.12, 2.1, 1.4), dark, [w / 2 + 0.2, 1.45, 0]);
  add(g, new THREE.BoxGeometry(0.1, 0.5, 0.6), new THREE.MeshStandardMaterial({ color: 0xffb060, emissive: 0xff8a30, emissiveIntensity: 0.8 }), [w / 2 + 0.2, 2.0, 1.8]);
  return g;
}
export function mudhouse(w = 6, d = 6, h = 3.4) {
  const g = new THREE.Group(), brick = mat('stone', 0xd8b880, { rep: 2, bump: 2 }), trim = mat('stone', 0xb89060, { rep: 1, bump: 2 }), wood = mat('bark', 0x5a3a24, { rep: 1 });
  add(g, new THREE.BoxGeometry(w, h, d), brick, [0, h / 2, 0]);
  for (const [x, z, ww, dd] of [[0, d / 2, w + 0.2, 0.3], [0, -d / 2, w + 0.2, 0.3], [w / 2, 0, 0.3, d], [-w / 2, 0, 0.3, d]]) add(g, new THREE.BoxGeometry(ww, 0.5, dd), trim, [x, h + 0.2, z]);
  for (let i = -2; i <= 2; i++) add(g, cyl(0.06, 0.06, 0.6, 5), wood, [i * w * 0.18, h - 0.3, d / 2 + 0.25], [Math.PI / 2, 0, 0]);
  add(g, new THREE.BoxGeometry(1.1, 2.1, 0.1), new THREE.MeshStandardMaterial({ color: 0x2a1a10 }), [0, 1.05, d / 2 + 0.02]);
  add(g, new THREE.BoxGeometry(0.6, 0.6, 0.08), new THREE.MeshStandardMaterial({ color: 0xffc070, emissive: 0xff9a40, emissiveIntensity: 0.6 }), [w * 0.3, 2.2, d / 2 + 0.01]);
  return g;
}
export function stall(cloth = 0xb03a2a) {
  const g = new THREE.Group(), wood = mat('bark', 0x6a4a2a, { rep: 1 }), c = new THREE.MeshStandardMaterial({ color: cloth, roughness: 0.9, side: THREE.DoubleSide });
  for (const [x, z] of [[-1.3, -0.8], [1.3, -0.8], [-1.3, 0.8], [1.3, 0.8]]) add(g, cyl(0.06, 0.06, 2.4, 6), wood, [x, 1.2, z]);
  add(g, new THREE.PlaneGeometry(3, 2.2), c, [0, 2.45, 0.1], [-Math.PI / 2 + 0.25, 0, 0]);
  add(g, new THREE.BoxGeometry(2.6, 0.1, 1.2), wood, [0, 0.9, 0.1]); add(g, new THREE.BoxGeometry(2.6, 0.8, 0.08), wood, [0, 0.45, 0.68]);
  const goods = [0xd09040, 0x8a3a8a, 0x3a8a3a, 0xe0d0a0, 0x2a5aa0];
  for (let i = 0; i < 7; i++) add(g, i % 2 ? sph(0.13, 8, 6) : new THREE.BoxGeometry(0.22, 0.2, 0.22), new THREE.MeshStandardMaterial({ color: goods[i % 5], roughness: 0.7 }), [-1 + i * 0.33, 1.05, 0.1 + (i % 2) * 0.2]);
  return g;
}
export function palisadeLog(h = 4) { const g = new THREE.Group(), w = mat('bark', 0x5a4232, { rep: 1, bump: 3 }); add(g, cyl(0.28, 0.3, h, 7), w, [0, h / 2, 0]); add(g, cone(0.28, 0.6, 7), w, [0, h + 0.3, 0]); return g; }

// ---------- regional weapons (arms.js model keys) ----------
// Every model is held like the base family: grip at the origin, blade or head along +y.
function bladeGeo(len, fn, n = 28, depth = 0.012, y0 = 0.1) {
  // each ring: right edge, front ridge, left edge, back ridge; faces kept apart so the edges stay sharp
  const ring = []; for (let i = 0; i <= n; i++) { const t = i / n, [c, hw, hw2 = hw] = fn(t), y = y0 + t * len, mid = c + (hw - hw2) / 2, th = depth * 0.5 * Math.min(1, (hw + hw2) * 14) * (1 - 0.6 * t * t);
    ring.push([[c + hw, y, 0], [mid, y, th], [c - hw2, y, 0], [mid, y, -th]]); }
  const pos = [], uv = [], idx = []; let v = 0;
  for (let f = 0; f < 4; f++) { const a = f, b = (f + 1) % 4; for (let i = 0; i < n; i++) { const p0 = ring[i][a], p1 = ring[i][b], p2 = ring[i + 1][a], p3 = ring[i + 1][b];
    pos.push(...p0, ...p1, ...p2, ...p3); uv.push(0, i / n, 1, i / n, 0, (i + 1) / n, 1, (i + 1) / n); idx.push(v, v + 2, v + 1, v + 1, v + 2, v + 3); v += 4; } }
  { const r = ring[0]; pos.push(...r[0], ...r[1], ...r[2], ...r[3]); uv.push(0, 0, 0, 0, 0, 0, 0, 0); idx.push(v, v + 1, v + 2, v, v + 2, v + 3); v += 4; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  // make sure faces point outward (winding depends on edge order)
  g.computeBoundingBox(); return g;
}
const steelM = () => new THREE.MeshStandardMaterial({ color: 0xcfd3d8, metalness: 0.9, roughness: 0.28 }), bronzeM = () => new THREE.MeshStandardMaterial({ color: 0xc8a050, metalness: 0.9, roughness: 0.35 }), woodM = (c = 0x5a3a22) => mat('bark', c, { rep: 1 });
const obsidian = () => new THREE.MeshStandardMaterial({ color: 0x101014, metalness: 0.3, roughness: 0.08 });
function hilt(g, o = {}) {
  const grip = o.grip ?? 0.16, gm = mat('cloth', o.gc ?? 0x3a2a1a), gold = bronzeM();
  { const pts = []; for (let i = 0; i <= 20; i++) { const t = i / 20; pts.push(new THREE.Vector2(0.017 + 0.002 * Math.sin(t * Math.PI) + 0.001 * Math.abs(Math.sin(t * Math.PI * 8)), 0.09 - t * grip)); } add(g, new THREE.LatheGeometry(pts, 12), o.gc ? gm : mat('leather', 0x3a2618, { r: 0.7, bump: 3 })); }
  if (o.guard === 'cross') { add(g, taperTube(curve([[-(o.gw ?? 0.2) / 2, 0.11, 0], [0, 0.1, 0], [(o.gw ?? 0.2) / 2, 0.11, 0]]), 12, 0, 0, 8, t => 0.012 - 0.005 * Math.abs(t - 0.5) * 2), gold); }
  else if (o.guard === 'disc') add(g, cyl(0.055, 0.055, 0.012, 16), gold, [0, 0.1, 0]);
  else if (o.guard === 'bar') add(g, new THREE.BoxGeometry(0.1, 0.025, 0.04), gold, [0, 0.1, 0]);
  if (o.pommel === 'disc') add(g, cyl(0.04, 0.04, 0.012, 16), gold, [0, 0.09 - grip, 0]); else if (o.pommel !== 'none') add(g, sph(0.028, 10, 8), gold, [0, 0.08 - grip, 0]);
  if (o.tassel) { const t = add(g, cone(0.025, 0.14, 8), mat('cloth', 0xc02020), [0, 0.02 - grip, 0], [Math.PI, 0, 0]); }
}
function sw(len, fn, o = {}) { const g = new THREE.Group(); add(g, bladeGeo(len, fn), o.bm ?? steelM()); hilt(g, o); return g; }
function pole(len, c = 0x5a3a22) { const g = new THREE.Group(); add(g, cyl(0.022, 0.025, len, 8), woodM(c), [0, len / 2 - 0.3, 0]); return g; }
function head(g, geo, m, y, r = [0, 0, 0], s = [1, 1, 1]) { return add(g, geo, m, [0, y, 0], r, s); }
const lin = t => 1 - t, tip = (t, k = 0.85) => (t < k ? 1 : 1 - (t - k) / (1 - k));
const RW = {
  leaf: () => sw(0.6, t => [0, (0.026 + 0.016 * Math.sin(Math.PI * Math.min(1, t * 1.3))) * tip(t, 0.8)], { guard: 'bar' }),
  kopis: () => sw(0.62, t => { const c = -0.05 * Math.sin(Math.PI * t * 0.9); return [c, 0.012 * tip(t), (0.02 + 0.04 * t) * tip(t, 0.88)]; }, { guard: 'none', grip: 0.14 }),
  gladius: () => sw(0.52, t => [0, 0.03 * tip(t, 0.82)], { guard: 'bar' }),
  longsword: () => sw(0.95, t => [0, 0.026 * (1 - 0.5 * t) * tip(t, 0.9)], { guard: 'cross', gw: 0.26, grip: 0.24 }),
  claymore: () => { const g = sw(1.2, t => [0, 0.03 * (1 - 0.4 * t) * tip(t, 0.92)], { guard: 'none', grip: 0.32 }); const gd = bronzeM(); for (const s of [-1, 1]) add(g, cyl(0.014, 0.014, 0.2, 6), steelM(), [s * 0.12, 0.14, 0], [0, 0, s * -0.9]); for (const s of [-1, 1]) add(g, new THREE.TorusGeometry(0.025, 0.007, 6, 10), steelM(), [s * 0.2, 0.2, 0]); return g; },
  latene: () => sw(0.85, t => [0, 0.024 * (t > 0.9 ? Math.cos((t - 0.9) * 15) : 1)], { guard: 'bar', pommel: 'disc' }),
  shashka: () => sw(0.85, t => [0.06 * t * t, 0.012, 0.012 + 0.006 * (1 - t)], { guard: 'none', pommel: 'none', grip: 0.16 }),
  khopesh: () => sw(0.7, t => t < 0.42 ? [0, 0.016] : (() => { const u = (t - 0.42) / 0.58, a = u * Math.PI * 0.9; return [0.13 * Math.sin(a), 0.035 * (1 - 0.5 * u), 0.012]; })(), { guard: 'none', bm: bronzeM() }),
  sapara: () => sw(0.75, t => t < 0.55 ? [0, 0.015] : (() => { const u = (t - 0.55) / 0.45, a = u * Math.PI * 0.8; return [0.1 * Math.sin(a), 0.03 * (1 - 0.6 * u), 0.012]; })(), { guard: 'none', bm: bronzeM() }),
  shamshir: () => sw(0.85, t => [0.17 * t * t, 0.022 * tip(t, 0.85), 0.006], { guard: 'cross', gw: 0.16 }),
  katana: () => sw(0.8, t => [0.05 * t * t, 0.008, 0.016 * tip(t, 0.92)], { guard: 'disc', grip: 0.26, gc: 0x1a1a2a, pommel: 'none' }),
  jian: () => sw(0.8, t => [0, 0.018 * tip(t, 0.9)], { guard: 'bar', tassel: 1 }),
  dao: () => sw(0.72, t => [0.05 * t * t, 0.008, (0.018 + 0.02 * t) * tip(t, 0.9)], { guard: 'disc' }),
  talwar: () => sw(0.8, t => [0.08 * t * t, 0.008, 0.02 * tip(t, 0.88)], { guard: 'cross', gw: 0.14, pommel: 'disc' }),
  khanda: () => sw(0.8, t => [0, 0.028 + 0.016 * t], { guard: 'cross', gw: 0.16, pommel: 'disc' }),
  macuahuitl: () => { const g = new THREE.Group(), w = woodM(0x6a4a2a); add(g, bladeGeo(0.8, t => [0, 0.045 * (t > 0.9 ? 0.7 : 1)], 12, 0.02), w); hilt(g, { guard: 'none' });
    const ob = obsidian(); for (let i = 0; i < 9; i++) for (const s of [-1, 1]) add(g, new THREE.BoxGeometry(0.035, 0.05, 0.008), ob, [s * 0.055, 0.16 + i * 0.08, 0], [0, 0, s * 0.4]); return g; },
  seax: () => sw(0.34, t => [0, t < 0.7 ? 0.022 : 0.022 * (1 - (t - 0.7) / 0.3), 0.022 * (1 - t * 0.3)], { guard: 'none', gc: 0x5a4030 }),
  sgian: () => sw(0.2, t => [0, 0.015 * tip(t, 0.6)], { guard: 'none', gc: 0x101010 }),
  khanjar: () => sw(0.3, t => [0.06 * t * t, 0.02 * (1 - t)], { guard: 'bar' }),
  tanto: () => sw(0.28, t => [0.01 * t * t, 0.006, 0.016 * tip(t, 0.88)], { guard: 'disc', gc: 0x1a1a2a }),
  katar: () => { const g = new THREE.Group(); add(g, bladeGeo(0.3, t => [0, 0.035 * (1 - t)]), steelM()); for (const s of [-1, 1]) add(g, new THREE.BoxGeometry(0.012, 0.22, 0.02), bronzeM(), [s * 0.04, -0.02, 0]); add(g, cyl(0.012, 0.012, 0.08, 6), bronzeM(), [0, -0.05, 0], [0, 0, Math.PI / 2]); return g; },
  chakram: () => { const g = new THREE.Group(); add(g, new THREE.TorusGeometry(0.14, 0.012, 4, 28), steelM(), [0, 0.18, 0], [0, 0, 0], [1, 1, 0.35]); add(g, cyl(0.016, 0.016, 0.08, 6), mat('cloth', 0x3a2a1a), [0, 0.02, 0]); return g; },
  tecpatl: () => { const g = new THREE.Group(); add(g, bladeGeo(0.24, t => [0, 0.03 * Math.sin(Math.PI * (0.15 + 0.85 * t))], 16, 0.014), obsidian()); hilt(g, { guard: 'none', gc: 0x8a6a3a }); return g; },
  // axes: haft along y, head near the top
  bearded: () => { const g = pole(0.85); const h = add(g, bladeGeo(0.22, t => [0.06 + 0.07 * t * t, 0.03 + 0.04 * t], 12, 0.012, 0.01), steelM(), [0, 0.38, 0], [0, 0, -Math.PI / 2]); return g; },
  daneaxe: () => { const g = pole(1.5); add(g, bladeGeo(0.26, t => [0.03 * Math.sin(Math.PI * t), 0.05 + 0.08 * Math.sin(Math.PI * t * 0.8)], 14, 0.01, 0.01), steelM(), [0, 1.1, 0], [0, 0, -Math.PI / 2]); return g; },
  labrys: () => { const g = pole(0.9); for (const s of [-1, 1]) add(g, bladeGeo(0.2, t => [0, 0.03 + 0.09 * t * t], 12, 0.012, 0.01), bronzeM(), [0, 0.5, 0], [0, 0, -s * Math.PI / 2]); return g; },
  epsilon: () => { const g = pole(0.8, 0x7a5a32); add(g, bladeGeo(0.16, t => [0, 0.05 + 0.08 * t], 10, 0.012, 0.01), bronzeM(), [0, 0.38, 0], [0, 0, -Math.PI / 2]); return g; },
  tabarzin: () => { const g = pole(0.8); add(g, bladeGeo(0.14, t => [0, 0.03 + 0.07 * t * t], 10, 0.012, 0.01), steelM(), [0, 0.4, 0], [0, 0, -Math.PI / 2]); add(g, cone(0.02, 0.12, 6), steelM(), [-0.08, 0.4, 0], [0, 0, Math.PI / 2]); return g; },
  bardiche: () => { const g = pole(1.5); add(g, bladeGeo(0.55, t => [0.06 + 0.02 * Math.sin(Math.PI * t), 0.06 * Math.sin(Math.PI * (0.1 + 0.9 * t))], 16, 0.01), steelM(), [0, 0.6, 0]); return g; },
  // maces
  morningstar: () => { const g = new THREE.Group(), iron = steelM(); add(g, cyl(0.025, 0.03, 0.8, 8), woodM(), [0, 0.35, 0]); add(g, sph(0.09, 12, 10), iron, [0, 0.8, 0]); for (let i = 0; i < 14; i++) { const v = new THREE.Vector3().setFromSphericalCoords(1, Math.acos(1 - 2 * (i + 0.5) / 14), i * 2.4); const c = add(g, cone(0.022, 0.12, 5), iron, [v.x * 0.1, 0.8 + v.y * 0.1, v.z * 0.1]); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v); } return g; },
  flanged: () => { const g = new THREE.Group(), iron = steelM(); add(g, cyl(0.022, 0.025, 0.75, 8), iron, [0, 0.33, 0]); for (let i = 0; i < 6; i++) add(g, new THREE.BoxGeometry(0.008, 0.18, 0.07), iron, [Math.cos(i * 1.047) * 0.04, 0.72, Math.sin(i * 1.047) * 0.04], [0, -i * 1.047, 0]); return g; },
  flail: () => { const g = new THREE.Group(); add(g, cyl(0.025, 0.028, 0.4, 8), woodM(), [0, 0.15, 0]); for (let i = 0; i < 5; i++) add(g, new THREE.TorusGeometry(0.02, 0.006, 4, 8), steelM(), [0, 0.38 + i * 0.05, 0], [0, i % 2 ? Math.PI / 2 : 0, 0]); add(g, sph(0.07, 12, 10), steelM(), [0, 0.68, 0]); return g; },
  was: () => { const g = pole(1.4, 0x3a2a1a); add(g, cap(0.045, 0.16), bronzeM(), [0.05, 1.12, 0], [0, 0, -1.1]); for (const s of [-1, 1]) add(g, cone(0.015, 0.07, 5), bronzeM(), [0.08, 1.2, s * 0.02]); for (const s of [-1, 1]) add(g, cyl(0.01, 0.006, 0.1, 5), bronzeM(), [s * 0.02, -0.33, 0], [0, 0, s * 0.3]); return g; },
  pearmace: () => { const g = new THREE.Group(); add(g, cyl(0.025, 0.03, 0.7, 8), woodM(), [0, 0.3, 0]); add(g, sph(0.1, 14, 12), mat('stone', 0x8a8070, { r: 0.6 }), [0, 0.72, 0], [0, 0, 0], [1, 1.3, 1]); return g; },
  gurz: () => { const g = new THREE.Group(), m = steelM(); add(g, cyl(0.022, 0.025, 0.75, 8), m, [0, 0.33, 0]); add(g, sph(0.08, 12, 10), m, [0, 0.76, 0.02], [0, 0, 0], [1, 1, 1.3]); for (const s of [-1, 1]) add(g, cone(0.02, 0.12, 6), m, [s * 0.08, 0.84, 0], [0, 0, -s * 0.9]); return g; },
  kanabo: () => { const g = new THREE.Group(); add(g, cyl(0.07, 0.03, 1.1, 8), mat('metal', 0x3a3a3e, { m: 0.7, r: 0.5 }), [0, 0.5, 0]); for (let i = 0; i < 24; i++) add(g, sph(0.015, 6, 4), steelM(), [Math.cos(i * 1.7) * (0.04 + i * 0.0013), 0.3 + i * 0.03, Math.sin(i * 1.7) * (0.04 + i * 0.0013)]); return g; },
  gada: () => { const g = new THREE.Group(), gold = bronzeM(); add(g, cyl(0.025, 0.03, 0.8, 8), gold, [0, 0.35, 0]); add(g, sph(0.16, 18, 14), gold, [0, 0.86, 0]); add(g, cone(0.03, 0.12, 8), gold, [0, 1.06, 0]); add(g, new THREE.TorusGeometry(0.16, 0.012, 6, 24), gold, [0, 0.86, 0], [Math.PI / 2, 0, 0]); return g; },
  // spears (shaft centred like spear(): head near y 1.84)
  dory: () => { const g = pole(2.2); add(g, bladeGeo(0.22, t => [0, 0.04 * Math.sin(Math.PI * Math.min(1, 0.2 + t))], 12), bronzeM(), [0, 1.6, 0]); add(g, cone(0.02, 0.2, 4), bronzeM(), [0, -0.45, 0], [Math.PI, 0, 0]); return g; },
  pilum: () => { const g = pole(1.4); add(g, cyl(0.008, 0.008, 0.7, 6), steelM(), [0, 1.35, 0]); add(g, cone(0.02, 0.08, 4), steelM(), [0, 1.74, 0]); return g; },
  atgeir: () => { const g = pole(2.0); add(g, bladeGeo(0.4, t => [0, 0.045 * Math.sin(Math.PI * Math.min(1, 0.15 + t * 0.95))], 14), steelM(), [0, 1.6, 0]); add(g, new THREE.BoxGeometry(0.12, 0.02, 0.02), steelM(), [0, 1.7, 0]); return g; },
  leafspear: () => { const g = pole(2.0); add(g, bladeGeo(0.34, t => [0, 0.06 * Math.sin(Math.PI * Math.min(1, 0.1 + t))], 14), steelM(), [0, 1.65, 0]); return g; },
  spearhead: () => { const g = pole(2.0); add(g, bladeGeo(0.25, t => [0, 0.035 * (1 - t)], 8), bronzeM(), [0, 1.68, 0]); return g; },
  naginata: () => { const g = pole(1.9, 0x2a1a12); add(g, bladeGeo(0.5, t => [0.08 * t * t, 0.008, 0.024 * tip(t, 0.85)], 16), steelM(), [0, 1.58, 0]); add(g, cyl(0.045, 0.045, 0.012, 14), bronzeM(), [0, 1.66, 0]); return g; },
  guandao: () => { const g = pole(1.9, 0x6a2020); add(g, bladeGeo(0.55, t => [0.04 * Math.sin(Math.PI * t), 0.02, 0.04 + 0.05 * Math.sin(Math.PI * t * 0.9)], 16), steelM(), [0, 1.55, 0]); add(g, sph(0.05, 10, 8), bronzeM(), [0, 1.6, 0], [0, 0, 0], [1, 0.6, 1]); return g; },
  qiang: () => { const g = pole(2.1); add(g, bladeGeo(0.24, t => [0, 0.03 * Math.sin(Math.PI * Math.min(1, 0.2 + t))], 12), steelM(), [0, 1.7, 0]); add(g, cone(0.07, 0.16, 10, 1, true), mat('cloth', 0xc02020), [0, 1.73, 0], [Math.PI, 0, 0]); return g; },
  tepoz: () => { const g = pole(2.0, 0x6a4a2a); add(g, bladeGeo(0.4, t => [0, 0.05 * Math.sin(Math.PI * Math.min(1, 0.05 + t))], 12, 0.02), woodM(0x7a5a32), [0, 1.55, 0]); const ob = obsidian(); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) add(g, new THREE.BoxGeometry(0.03, 0.04, 0.008), ob, [s * 0.05 * Math.sin(Math.PI * (0.15 + i * 0.13)), 1.7 + i * 0.06, 0], [0, 0, s * 0.4]); return g; },
  // bows: an arc in the XY plane like bow()
  recurve: () => { const g = new THREE.Group(), w = mat('bark', 0x4a2a1a, { rep: 1 }); const pts = []; for (let i = 0; i <= 20; i++) { const t = i / 10 - 1, y = t * 0.55; pts.push(new THREE.Vector3(0.22 * (1 - t * t) - (Math.abs(t) > 0.8 ? (Math.abs(t) - 0.8) * 0.5 : 0), y, 0)); } add(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 30, 0.02, 6), w); add(g, cyl(0.004, 0.004, 1.06, 4), new THREE.MeshStandardMaterial({ color: 0xe8e0d0 }), [-0.04, 0, 0]); return g; },
  angular: () => { const g = new THREE.Group(), w = mat('bark', 0x5a3a20, { rep: 1 }); add(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0.0, -0.55, 0], [0.18, -0.1, 0], [0.22, 0, 0], [0.18, 0.1, 0], [0.0, 0.55, 0]].map(p => new THREE.Vector3(...p)), false, 'catmullrom', 0.1), 24, 0.02, 6), w); add(g, cyl(0.004, 0.004, 1.1, 4), new THREE.MeshStandardMaterial({ color: 0xe8e0d0 }), [0, 0, 0]); return g; },
  yumi: () => { const g = new THREE.Group(), w = mat('bark', 0x2a1a10, { rep: 1 }); const pts = []; for (let i = 0; i <= 20; i++) { const t = i / 20, y = -0.6 + t * 1.6; pts.push(new THREE.Vector3(0.16 * Math.sin(Math.PI * t), y, 0)); } add(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 30, 0.016, 6), w); add(g, cyl(0.004, 0.004, 1.6, 4), new THREE.MeshStandardMaterial({ color: 0xe8e0d0 }), [0, 0.2, 0]); return g; },
  atlatl: () => { const g = new THREE.Group(); add(g, new THREE.BoxGeometry(0.04, 0.6, 0.015), woodM(0x7a5a32), [0, 0, 0]); add(g, cone(0.015, 0.05, 5), woodM(0x7a5a32), [0, 0.32, 0.015]); add(g, cyl(0.008, 0.008, 1.2, 6), woodM(0xa08050), [0.03, 0.25, 0.02]); for (let i = 0; i < 3; i++) add(g, new THREE.PlaneGeometry(0.03, 0.1), mat('cloth', 0x2a8a6a, { side: THREE.DoubleSide }), [0.03, -0.3, 0.02], [0, i * 2.1, 0]); return g; },
  // staves: a long shaft held near the foot of the grip, a head near y 1.4 with a small glowing focus
  staff: () => { const g = pole(1.75, 0x4a3524); add(g, new THREE.TorusGeometry(0.06, 0.013, 8, 18), bronzeM(), [0, 1.42, 0]); add(g, new THREE.OctahedronGeometry(0.045), glow(0x9ad8ff, 3), [0, 1.42, 0]); add(g, cyl(0.03, 0.03, 0.05, 10), bronzeM(), [0, 1.3, 0]); return g; },
  kerykeion: () => { const g = pole(1.6, 0x6a4a28), au = bronzeM(); for (const s of [-1, 1]) { const pts = []; for (let i = 0; i <= 24; i++) { const t = i / 24; pts.push([Math.sin(t * Math.PI * 3 + (s > 0 ? 0 : Math.PI)) * 0.04, 0.85 + t * 0.4, Math.cos(t * Math.PI * 3 + (s > 0 ? 0 : Math.PI)) * 0.04]); } add(g, taperTube(curve(pts), 24, 0, 0, 6, () => 0.009), au); }
    for (const s of [-1, 1]) add(g, new THREE.BoxGeometry(0.16, 0.05, 0.005), au, [s * 0.09, 1.3, 0], [0, 0, s * 0.35]); add(g, sph(0.035, 10, 8), au, [0, 1.3, 0]); add(g, new THREE.OctahedronGeometry(0.03), glow(0xd0a0ff, 3), [0, 1.36, 0]); return g; },
  lituus: () => { const g = pole(1.3, 0x5a3a22), au = bronzeM(); const pts = []; for (let i = 0; i <= 24; i++) { const a = i / 24 * Math.PI * 1.6, r = 0.12 - i * 0.003; pts.push([Math.sin(a) * r, 1.0 + (1 - Math.cos(a)) * r, 0]); } add(g, taperTube(curve(pts), 24, 0, 0, 8, t => 0.02 - 0.01 * t), au); add(g, new THREE.OctahedronGeometry(0.03), glow(0xa0ffd8, 3), [0, 1.08, 0]); return g; },
  seidstafr: () => { const g = new THREE.Group(), iron = mat('metal', 0x3a3a3e, { m: 0.8, r: 0.5 }); add(g, cyl(0.016, 0.018, 1.6, 8), iron, [0, 0.5, 0]); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; add(g, cyl(0.006, 0.006, 0.22, 5), iron, [Math.cos(a) * 0.05, 1.32, Math.sin(a) * 0.05], [Math.sin(a) * 0.25, 0, -Math.cos(a) * 0.25]); }
    add(g, sph(0.04, 10, 8), iron, [0, 1.46, 0]); add(g, new THREE.OctahedronGeometry(0.035), glow(0xb0c8ff, 3), [0, 1.33, 0]); return g; },
  druidrod: () => { const g = new THREE.Group(), w = mat('bark', 0x5a4028, { rep: 1 }); const pts = []; for (let i = 0; i <= 12; i++) { const t = i / 12; pts.push([Math.sin(t * 9) * 0.02, -0.3 + t * 1.75, Math.cos(t * 7) * 0.015]); } add(g, taperTube(curve(pts), 24, 0, 0, 8, t => 0.028 - 0.01 * t), w);
    for (let i = 0; i < 7; i++) { const a = i * 2.4; add(g, sph(0.018, 6, 5), mat('cloth', 0xe8ecd0), [Math.cos(a) * 0.06, 1.32 + (i % 3) * 0.04, Math.sin(a) * 0.06]); add(g, new THREE.BoxGeometry(0.05, 0.004, 0.02), mat('cloth', 0x4a7a3a), [Math.cos(a) * 0.05, 1.34 + (i % 3) * 0.04, Math.sin(a) * 0.05], [0, a, 0.4]); }
    add(g, new THREE.OctahedronGeometry(0.035), glow(0x9aff9a, 3), [0, 1.4, 0]); return g; },
  posokh: () => { const g = pole(1.7, 0x6a4a2a); add(g, cyl(0.045, 0.03, 0.2, 10), woodM(0x5a3a1e), [0, 1.32, 0]); for (let i = 0; i < 3; i++) add(g, new THREE.TorusGeometry(0.035 + i * 0.004, 0.006, 6, 14), mat('metal', 0x8a8070, { m: 0.8 }), [0, 1.1 + i * 0.07, 0], [Math.PI / 2, 0, 0]);
    add(g, sph(0.05, 10, 8), woodM(0x4a2a14), [0, 1.46, 0]); add(g, new THREE.OctahedronGeometry(0.04), glow(0x9ad0ff, 3), [0, 1.53, 0]); return g; },
  heka: () => { const g = pole(1.55, 0x2a1a10), au = bronzeM(); const pts = []; for (let i = 0; i <= 16; i++) { const t = i / 16; pts.push([Math.sin(t * Math.PI * 1.2) * 0.07, 1.15 + t * 0.25, 0]); } add(g, taperTube(curve(pts), 16, 0, 0, 8, t => 0.022 - 0.008 * t), au);
    add(g, cap(0.025, 0.06), au, [0.07, 1.42, 0], [0, 0, -1.4]); add(g, new THREE.OctahedronGeometry(0.03), glow(0xffd070, 3), [0.02, 1.2, 0]); return g; },
  gidru: () => { const g = new THREE.Group(), reed = mat('bark', 0xb8a060, { rep: 1 }); add(g, cyl(0.02, 0.022, 1.75, 8), reed, [0, 0.57, 0]); for (let i = 0; i < 7; i++) add(g, cyl(0.024, 0.024, 0.015, 8), reed, [0, -0.2 + i * 0.25, 0]);
    add(g, new THREE.BoxGeometry(0.06, 0.08, 0.02), mat('stone', 0xb08a60), [0, 1.42, 0]); add(g, new THREE.OctahedronGeometry(0.028), glow(0xffe0a0, 3), [0, 1.5, 0]); return g; },
  asa: () => { const g = pole(1.65, 0x5a3a20), br = bronzeM(); add(g, sph(0.05, 12, 10), br, [0, 1.36, 0], [0, 0, 0], [1, 1.3, 1]); add(g, cone(0.025, 0.12, 10), br, [0, 1.48, 0]); add(g, new THREE.TorusGeometry(0.06, 0.006, 6, 18), br, [0, 1.36, 0], [Math.PI / 2, 0, 0]);
    add(g, new THREE.OctahedronGeometry(0.03), glow(0xff8a40, 3), [0, 1.58, 0]); return g; },
  shakujo: () => { const g = pole(1.7, 0x3a2414), br = bronzeM(); const pts = []; for (let i = 0; i <= 20; i++) { const a = i / 20 * Math.PI * 2; pts.push([Math.sin(a) * 0.09, 1.5 + Math.cos(a) * 0.12 - 0.12 + 0.12, 0]); } add(g, taperTube(curve(pts), 20, 0, 0, 6, () => 0.008), br);
    for (let i = 0; i < 6; i++) { const a = (i + 0.5) / 6 * Math.PI * 2; add(g, new THREE.TorusGeometry(0.025, 0.005, 6, 12), br, [Math.sin(a) * 0.09, 1.5 + Math.cos(a) * 0.12, 0]); } add(g, new THREE.OctahedronGeometry(0.03), glow(0xfff0b0, 3), [0, 1.5, 0]); return g; },
  ruyi: () => { const g = new THREE.Group(), jade = new THREE.MeshStandardMaterial({ color: 0x5aa878, roughness: 0.25, metalness: 0.1 }); const pts = []; for (let i = 0; i <= 12; i++) { const t = i / 12; pts.push([0.04 * Math.sin(t * Math.PI), -0.25 + t * 1.25, 0]); } add(g, taperTube(curve(pts), 16, 0, 0, 8, () => 0.018), jade);
    add(g, sph(0.07, 12, 10), jade, [0.05, 1.04, 0], [0, 0, 0.5], [1.3, 0.7, 0.5]); add(g, new THREE.OctahedronGeometry(0.03), glow(0xa0ffe0, 3), [0.05, 1.04, 0.04]); return g; },
  danda: () => { const g = new THREE.Group(), bam = mat('bark', 0xc8b070, { rep: 1 }); add(g, cyl(0.02, 0.022, 1.8, 8), bam, [0, 0.6, 0]); for (let i = 0; i < 6; i++) add(g, cyl(0.025, 0.025, 0.02, 8), bam, [0, -0.2 + i * 0.3, 0]);
    add(g, cone(0.04, 0.1, 6), mat('cloth', 0xe08a20), [0, 1.42, 0], [Math.PI, 0, 0]); add(g, new THREE.OctahedronGeometry(0.03), glow(0xffd090, 3), [0, 1.55, 0]); return g; },
  xiuhcoatl: () => { const g = pole(1.6, 0x3a2414); const ob = obsidian(), tq = new THREE.MeshStandardMaterial({ color: 0x30b0a8, roughness: 0.35 }); const pts = []; for (let i = 0; i <= 20; i++) { const t = i / 20; pts.push([Math.sin(t * Math.PI * 4) * 0.035, 0.9 + t * 0.45, Math.cos(t * Math.PI * 4) * 0.035]); } add(g, taperTube(curve(pts), 20, 0, 0, 6, () => 0.012), tq);
    add(g, cap(0.03, 0.07), tq, [0, 1.38, 0.02], [0.4, 0, 0]); for (let i = 0; i < 5; i++) add(g, cone(0.012, 0.09, 4), mat('cloth', [0xd02020, 0x20a040, 0xe0c020][i % 3]), [Math.cos(i) * 0.03, 1.43, Math.sin(i) * 0.03], [Math.sin(i) * 0.5, 0, Math.cos(i) * 0.5]); add(g, new THREE.OctahedronGeometry(0.03), glow(0xff5030, 3), [0, 1.2, 0]); void ob; return g; },
};
export function regionalWeapon(model) { return RW[model] ? RW[model]() : newModel(model); }
export const REGIONAL_MODELS = Object.keys(RW);

// ---------- one look per person ----------
// Every townsperson, companion and trader gets a look drawn from their name: skin and hair from their race's range with a
// small shift so no two match exactly, hair style, beard, eyes, lips, face shape, build, clothes, and now and then paint,
// earrings or a scar.
const jit = (hex, seed, amt = 0.05) => { const c = new THREE.Color(hex), h = {}; c.getHSL(h); const r = n => ((Math.sin(seed * 12.9898 + n * 78.233) * 43758.5453) % 1 + 1) % 1; c.setHSL((h.h + (r(1) - 0.5) * amt + 1) % 1, Math.min(1, Math.max(0, h.s + (r(2) - 0.5) * amt * 2)), Math.min(0.95, Math.max(0.04, h.l + (r(3) - 0.5) * amt * 2))); return c.getHex(); };
const CLOTHS = [0x5a6e8a, 0x7a2a2a, 0x3a5a3a, 0x5a4632, 0x2a2a2a, 0xa08a5a, 0x6a3a6a, 0x2a4a6a, 0x8a6a2a, 0x4a5a5a, 0x7a5a4a, 0x3a3a5a, 0x9a4a2a, 0x5a6a3a];
export function personLook(id, race, gender = 'm') {
  let h = 2166136261; for (const ch of String(id)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } let st = h >>> 0;
  const r = () => { st = (Math.imul(st, 1664525) + 1013904223) >>> 0; return st / 4294967296; }, pk = a => a[Math.floor(r() * a.length)], rr = (a, b) => +(a + r() * (b - a)).toFixed(3), seed = (h >>> 0) % 997;
  const human = LOOKS.humanFace.includes(race), f = gender === 'f';
  const L = { gender, skin: jit(pk(LOOKS.skin[race] || [0xd8a888]), seed, 0.04), bulk: rr(f ? 0.88 : 0.92, f ? 1.06 : 1.16), height: rr(0.94, 1.06), shK: rr(0.92, 1.08), hipK: rr(0.92, 1.08),
    cloth: jit(pk(CLOTHS), seed + 1, 0.08), cloth2: jit(pk(CLOTHS), seed + 2, 0.08) };
  if (human) Object.assign(L, { hairColor: jit(pk(LOOKS.hair), seed + 3, 0.06), hairStyle: pk(f ? ['long', 'braids', 'bun', 'ponytail', 'long', 'curly', 'short'] : ['short', 'short', 'long', 'braids', 'topknot', 'shaved', 'ponytail', 'curly', 'mohawk']),
    beard: f ? 0 : pk([0, 0.05, 0.1, 0.2, 0.1, 0.05]), eye: pk(LOOKS.eyes), lip: jit(0xa86a5a, seed + 4, 0.1), eyeK: rr(0.88, 1.14), lipK: rr(0.8, 1.3), browK: rr(0.7, 1.4),
    face: { jaw: rr(0.75, 1.3), nose: rr(0.7, 1.4), brow: rr(0.6, 1.5), wide: rr(0.93, 1.07), cheek: rr(0.5, 1.6), chin: rr(0.6, 1.5), long: rr(0.95, 1.06) },
    paint: r() < 0.12 ? pk(LOOKS.paints) : null, paintColor: pk([0x2a3a8a, 0x8a1a1a, 0x1a1a1a, 0xe8e0d0, 0xc89020]), earring: r() < 0.25 ? pk(['gold', 'silver']) : null, scar: r() < 0.08 ? pk(['left', 'right']) : null });
  return L;
}

// ---------- worn armor on the body ----------
// items: [{ slot: 'helmet' | 'chest' | 'greaves' | 'boots' | 'shield' | 'cape', heavy, color }]. Pieces hang on the rig's parts so
// they move with the body, and sit over the clothes for any build, height or gender.
const armM = {}; let visM = null; const visorM = () => (visM ??= new THREE.MeshPhysicalMaterial({ color: 0x0c1a24, emissive: 0x1a6a9a, emissiveIntensity: 0.6, roughness: 0.08, metalness: 0.2, side: THREE.DoubleSide }));
const armMat = (heavy, color) => armM[(heavy ? 'h' : 'l') + color] ??= heavy ? mat('metal', new THREE.Color(color).lerp(new THREE.Color(0x24282e), 0.62).getHex(), { m: 0.35, r: 0.55, bump: 0.45 }) : mat('cloth', new THREE.Color(color).lerp(new THREE.Color(0x24262a), 0.4).getHex(), { r: 0.75 });
export function dress(model, items) {
  const P = model.userData.parts; if (!P) return model;
  for (const o of [...(model.userData.dressed || [])]) o.parent?.remove(o); const worn = model.userData.dressed = [];
  const b = P.armL?.userData.hand?.userData.b ?? 1, put = (par, geo, m, p, r = [0, 0, 0], s = [1, 1, 1]) => { if (!par) return; const o = add(par, geo, m, p, r, s); o.castShadow = true; worn.push(o); return o; };
  const MHB = P.body?.userData.mh;
  for (const it of items) { const m = armMat(it.heavy, it.color), trim = armMat(true, it.heavy ? 0x6a5a3a : 0x3a2a1a);
    if (MHB && (it.slot === 'chest' || it.slot === 'greaves')) { // armour fitted to the body as a layer over it
      const gr = it.slot === 'chest' ? (it.heavy ? { 3: m, 4: m } : { 4: m }) : it.slot === 'greaves' ? (it.heavy ? { 5: m, 6: m } : { 6: m }) : { 7: m };
      const sh = mhShell(P.body, gr, it.slot === 'chest' ? (it.heavy ? 0.024 : 0.014) : it.slot === 'greaves' ? 0.014 : 0.01, it.heavy ? 5 : 1); if (sh) worn.push(sh);
      if (it.slot === 'chest') { put(P.body, new THREE.TorusGeometry(0.16, it.heavy ? 0.016 : 0.011, 6, 24), trim, [0, MHB.J.hips.y + 0.04, 0.01], [Math.PI / 2, 0, 0], [P.fem ? 0.92 : 1, 0.72, 1]);
        if (it.heavy) for (const a of [P.armL, P.armR]) if (a) pauldron(a, a === P.armL ? -1 : 1, m, b, put); }
      continue; }
    const hput = (geo, mm, p, r = [0, 0, 0], sc = [1, 1, 1]) => { const f = P.head?.userData.fit; if (f) { p = new THREE.Vector3(...p).sub(f.old).multiplyScalar(f.s * 1.04).add(f.mid).toArray(); sc = sc.map(x => x * f.s * 1.1); } return put(P.head, geo, mm, p, r, sc); };
    const sk = P.head?.userData.fit?.skull;
    if (it.slot === 'helmet' && P.head && sk) { // a helmet shaped to this head: a dome from the brow up, with a nasal and a rolled brim on a heavy helm
      const rx = sk.hw + (it.heavy ? 0.016 : 0.01), rz = sk.hd / 1 + (it.heavy ? 0.016 : 0.01), ry = sk.top - sk.brow + (it.heavy ? 0.022 : 0.014), y0 = sk.brow + (it.heavy ? 0.019 : 0.014);
      const dome = new THREE.SphereGeometry(1, 28, 14, 0, Math.PI * 2, 0, Math.PI * 0.5); put(P.head, dome, m, [sk.c.x, y0, sk.c.z], [0, 0, 0], [rx, ry, rz]);
      put(P.head, new THREE.TorusGeometry(1, it.heavy ? 0.012 : 0.008, 6, 32), it.heavy ? trim : m, [sk.c.x, y0 - (it.heavy ? 0.006 : 0.002), sk.c.z], [Math.PI / 2, 0, 0], [rx + 0.003, rz + 0.003, 1]);
      if (it.heavy) { put(P.head, new THREE.CylinderGeometry(1, 1, 0.045, 24, 1, true, -0.95, 1.9), visorM(), [sk.c.x, y0 - 0.012, sk.c.z], [0, 0, 0], [rx + 0.006, 1, rz + 0.008]); // the visor
        for (const s of [-1, 1]) put(P.head, new THREE.CylinderGeometry(0.028, 0.028, 0.016, 14), trim, [sk.c.x + s * (rx + 0.004), y0 - 0.03, sk.c.z], [0, 0, Math.PI / 2]); } // ear cups
    } else if (it.slot === 'helmet' && P.head) { if (it.heavy) { hput(new THREE.SphereGeometry(0.128, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), m, [0, 0.12, 0]); hput(new THREE.BoxGeometry(0.014, 0.07, 0.012), m, [0, 0.11, 0.105]); hput(new THREE.TorusGeometry(0.122, 0.008, 6, 24), trim, [0, 0.105, 0], [Math.PI / 2, 0, 0]); }
      else { put(P.head, new THREE.SphereGeometry(0.122, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), m, [0, 0.12, -0.005]); } }
    if (it.slot === 'chest' && P.body) { if (P.fem) for (const s of [-1, 1]) put(P.body, sph(0.082, 14, 10), m, [s * 0.072 * b, 1.3, 0.104 * b], [0.25, 0, 0], [b, 0.92, 0.8 * b]);
      const sh = put(P.body, lathe(P.fem ? [[0.18, 0.9], [0.205, 0.97], [0.17, 1.05], [0.15, 1.15], [0.185, 1.27], [0.205, 1.38], [0.195, 1.45], [0.15, 1.51]] : [[0.17, 0.9], [0.195, 0.97], [0.185, 1.05], [0.18, 1.15], [0.2, 1.27], [0.225, 1.38], [0.215, 1.45], [0.16, 1.51]], 24), m, [0, 0, 0], [0, 0, 0], [b * 1.04, 1, 0.78 * b]); sh.material = m;
      put(P.body, new THREE.TorusGeometry(0.19, it.heavy ? 0.018 : 0.012, 6, 24), trim, [0, 0.97, 0], [Math.PI / 2, 0, 0], [b, 0.75 * b, 1]);
      if (it.heavy) for (const a of [P.armL, P.armR]) if (a) pauldron(a, a === P.armL ? -1 : 1, m, b, put); }
    if (it.slot === 'greaves') for (const lg of [P.legL, P.legR]) { const kn = lg?.userData.knee; if (!kn) continue; put(kn, new THREE.CylinderGeometry(0.068 * b, 0.058 * b, 0.26, 12), m, [0, -0.17, 0.006]); if (it.heavy) put(lg, new THREE.CylinderGeometry(0.1 * b, 0.092 * b, 0.22, 12), m, [0, -0.1, 0]); }
    if (it.slot === 'boots') for (const lg of [P.legL, P.legR]) { const kn = lg?.userData.knee; if (!kn) continue; put(kn, new THREE.CylinderGeometry(0.066 * b, 0.07 * b, 0.12, 12), m, [0, -0.38, 0.01]); }
    if (it.slot === 'cape' && P.body) { const c = put(P.body, new THREE.CylinderGeometry(0.22 * b, 0.36 * b, 1.1, 18, 3, true, Math.PI * 0.6, Math.PI * 0.8), armMat(false, it.color), [0, 0.92, -0.04]); c.material = c.material.clone(); c.material.side = THREE.DoubleSide; }
    if (it.slot === 'shield' && P.armL?.userData.elbow) { const sm = shieldModel(it.heavy, m, trim); sm.position.set(-0.075, -0.17, 0.03); sm.rotation.set(0, -Math.PI / 2 + 0.5, 0); sm.scale.setScalar(0.85); sm.traverse(c => { if (c.isMesh) c.castShadow = true; }); P.armL.userData.elbow.add(sm); worn.push(sm); } }
  return model;
}
