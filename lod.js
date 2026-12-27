// Cheaper drawing: scenery merged into a few meshes, and one simple moving stand-in for each distant person or creature.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const sig = g => Object.keys(g.attributes).sort().join() + (Object.keys(g.morphAttributes).length ? 'M' : '');
// Merge every still mesh under `root` that shares a material. Anything the game holds on to (kept in some userData, such as
// a flame, an orb, a chest or a camera head) stays as it is, and so do moving limbs, see-through parts and instanced meshes.
export function flatten(root, extra = []) {
  root.updateMatrixWorld(true);
  const keep = new Set(extra); root.traverse(o => { for (const v of Object.values(o.userData)) if (v?.isObject3D) keep.add(v); });
  const inv = root.matrixWorld.clone().invert(), by = new Map();
  const visit = o => { for (const c of o.children) { if (keep.has(c) || !c.visible || c.userData.parts) continue;
    if (c.isMesh && !c.isSkinnedMesh && !c.isInstancedMesh && !Array.isArray(c.material) && !c.material.transparent && !Object.hasOwn(c.material, 'onBeforeCompile') && !c.geometry.groups.some(g => g.materialIndex) && c.matrixWorld.determinant() > 0) {
      const k = c.material.uuid + sig(c.geometry) + c.castShadow + c.receiveShadow + c.renderOrder; if (!by.has(k)) by.set(k, []); by.get(k).push(c); }
    visit(c); } };
  visit(root); let cut = 0;
  for (const list of by.values()) { if (list.length < 2) continue;
    const geos = list.map(m => { const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone(); g.clearGroups(); return g.applyMatrix4(inv.clone().multiply(m.matrixWorld)); });
    const mg = mergeGeometries(geos); geos.forEach(g => g.dispose()); if (!mg) continue;
    const nm = new THREE.Mesh(mg, list[0].material); nm.castShadow = list[0].castShadow; nm.receiveShadow = list[0].receiveShadow; nm.renderOrder = list[0].renderOrder;
    for (const m of list) { if (m.children.length) { const h = new THREE.Group(); h.position.copy(m.position); h.quaternion.copy(m.quaternion); h.scale.copy(m.scale); h.add(...m.children); m.parent.add(h); } m.parent.remove(m); }
    root.add(nm); cut += list.length - 1; }
  return cut;
}

// ---------- distant people and creatures ----------
let lowM = null;
function lowMaterial() {
  if (lowM) return lowM; lowM = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, metalness: 0.05, side: THREE.DoubleSide, envMapIntensity: 0.45 });
  lowM.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aGl; varying vec3 vGl;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvGl = aGl;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vGl;').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += vGl;'); };
  lowM.customProgramCacheKey = () => 'low-figure'; return lowM;
}
const lin = v => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4), N = 24, pics = new WeakMap(); let cv = null;
// A tiny copy of a texture, in linear light, to colour the stand-in from.
function tiny(t) {
  const im = t?.image; if (!im) return null; if (pics.has(im)) return pics.get(im); let out = null;
  if (im.data && im.width) { const D = im.data, c = D.length / (im.width * im.height), k0 = D instanceof Float32Array ? 1 : 1 / 255, srgb = t.colorSpace === THREE.SRGBColorSpace; out = new Float32Array(N * N * 3); const S = 5; // average a few samples in each square
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) for (let k = 0; k < 3; k++) { let q = 0; for (let j = 0; j < S * S; j++) { const px = Math.floor((x + (j % S + 0.5) / S) / N * im.width), py = Math.floor((y + (Math.floor(j / S) + 0.5) / S) / N * im.height), v = D[(py * im.width + px) * c + Math.min(k, c - 1)] * k0; q += srgb ? lin(v) : v; } out[(y * N + x) * 3 + k] = q / (S * S); }
    pics.set(im, out); return out; }
  try { cv ??= Object.assign(document.createElement('canvas'), { width: N, height: N }).getContext('2d', { willReadFrequently: true });
    cv.clearRect(0, 0, N, N); cv.drawImage(im, 0, 0, N, N); const d = cv.getImageData(0, 0, N, N).data; out = new Float32Array(N * N * 3); const s = t.colorSpace === THREE.SRGBColorSpace;
    for (let i = 0; i < N * N; i++) for (let k = 0; k < 3; k++) { const v = d[i * 4 + k] / 255; out[i * 3 + k] = s ? lin(v) : v; } } catch (e) { out = null; }
  pics.set(im, out); return out;
}
const v3 = new THREE.Vector3(), pv = new THREE.Vector3(), nv = new THREE.Vector3(), m4 = new THREE.Matrix4(), nm3 = new THREE.Matrix3(), tc = [0, 0, 0], idx4 = new THREE.Vector4(), wgt4 = new THREE.Vector4();
// The parts that make up a figure, and the nodes that move them, always in the same order for the same build.
function parts(root) { const meshes = [], bones = [], at = new Map(), bone = b => { if (!at.has(b)) { at.set(b, bones.length); bones.push(b); } return at.get(b); };
  const visit = (o, on) => { on = on && o.visible; if (o.isMesh && on && !o.isInstancedMesh && !o.userData.low && o.geometry.attributes.position) { const m = [o.material].flat()[0]; meshes.push(o); if (o.isSkinnedMesh) o.skeleton.bones.forEach(bone); else bone(o); o.userData.clear = !!m.transparent && m.opacity < 0.6; } for (const c of o.children) if (!c.isLight && !c.isSprite) visit(c, on); };
  visit(root, true); return { meshes, bones, at }; }
function lowGeo(root, P) {
  root.updateMatrixWorld(true); const inv = root.matrixWorld.clone().invert(), box = new THREE.Box3(), rec = [];
  for (const m of P.meshes) { if (m.userData.clear || m.userData.fur) continue; const n = m.geometry.attributes.position.count, a = new Float32Array(n * 3); m4.multiplyMatrices(inv, m.matrixWorld); const e = m4.elements, A = m.geometry.attributes.position;
    if (!m.isSkinnedMesh && !m.morphTargetInfluences?.length) for (let i = 0; i < n; i++) { const x = A.getX(i), y = A.getY(i), z = A.getZ(i); a[i * 3] = e[0] * x + e[4] * y + e[8] * z + e[12]; a[i * 3 + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; a[i * 3 + 2] = e[2] * x + e[6] * y + e[10] * z + e[14]; }
    else if (!m.isSkinnedMesh) for (let i = 0; i < n; i++) m.getVertexPosition(i, v3).applyMatrix4(m4).toArray(a, i * 3);
    else { // weights are stored in bytes and may not add up to exactly one, so they are evened out here
      const B = m.skeleton.bones.map((b, j) => new THREE.Matrix4().multiplyMatrices(inv, b.matrixWorld).multiply(m.skeleton.boneInverses[j]).multiply(m.bindMatrix)), J = m.geometry.attributes.skinIndex, Q = m.geometry.attributes.skinWeight;
      for (let i = 0; i < n; i++) { let t = 0; pv.set(0, 0, 0); for (let k = 0; k < 4; k++) { const w = Q.getComponent(i, k); if (!w) continue; t += w; pv.addScaledVector(v3.fromBufferAttribute(A, i).applyMatrix4(B[J.getComponent(i, k)]), w); } if (t) pv.divideScalar(t); pv.toArray(a, i * 3); } }
    for (let i = 0; i < a.length; i += 3) if (Number.isFinite(a[i])) box.expandByPoint(v3.fromArray(a, i)); rec.push([m, a]); }
  if (!rec.length || box.isEmpty()) return null; const size = box.getSize(new THREE.Vector3()), cell = Math.max(size.x, size.y, size.z) / 30;
  const binv = P.bones.map(b => b.matrixWorld.clone().invert().multiply(root.matrixWorld)), cells = new Map(), C = [], tri = [], seen = new Set();
  for (const [m, a] of rec) { const G = m.geometry, uv = G.attributes.uv, n = a.length / 3, nor = G.attributes.normal, ix = G.index, all = ix ? ix.count : n, id = new Int32Array(n), mats = [m.material].flat();
    nm3.getNormalMatrix(m4.multiplyMatrices(inv, m.matrixWorld));
    for (const gr of Array.isArray(m.material) ? G.groups : [{ start: 0, count: all, materialIndex: 0 }]) { // a body is one mesh with a material for each region, some of them hidden under clothes
      const M = mats[gr.materialIndex]; if (!M || !M.visible || (M.transparent && M.opacity < 0.6) || M.colorWrite === false) continue;
      const col = M.vertexColors && G.attributes.color, map = M.map, px = map && tiny(map), E = M.emissive, ei = E && !M.emissiveMap ? M.emissiveIntensity : 0, basic = M.isMeshBasicMaterial; id.fill(-1);
      const point = i => { if (id[i] >= 0) return id[i]; const x = a[i * 3], y = a[i * 3 + 1], z = a[i * 3 + 2]; let b;
        if (m.isSkinnedMesh) { idx4.fromBufferAttribute(G.attributes.skinIndex, i); wgt4.fromBufferAttribute(G.attributes.skinWeight, i); let j = 0; for (let k = 1; k < 4; k++) if (wgt4.getComponent(k) > wgt4.getComponent(j)) j = k; b = P.at.get(m.skeleton.bones[idx4.getComponent(j)]); } else b = P.at.get(m);
        const key = ((Math.round(x / cell) + 128) * 256 + Math.round(y / cell) + 128) * 256 + Math.round(z / cell) + 128; let c = cells.get(key); if (c === undefined) { c = C.length; cells.set(key, c); C.push({ b, n: 0, p: [0, 0, 0], q: [0, 0, 0], c: [0, 0, 0], e: [0, 0, 0] }); }
        const o = C[c]; id[i] = c; o.n++; o.p[0] += x; o.p[1] += y; o.p[2] += z; if (nor) { nv.fromBufferAttribute(nor, i).applyMatrix3(nm3).normalize(); o.q[0] += nv.x; o.q[1] += nv.y; o.q[2] += nv.z; }
        tc[0] = M.color?.r ?? 0.5; tc[1] = M.color?.g ?? 0.5; tc[2] = M.color?.b ?? 0.5; if (col) { tc[0] *= col.getX(i); tc[1] *= col.getY(i); tc[2] *= col.getZ(i); }
        if (px && uv) { let u = uv.getX(i) * map.repeat.x + map.offset.x, w = uv.getY(i) * map.repeat.y + map.offset.y; u -= Math.floor(u); w -= Math.floor(w); if (map.flipY) w = 1 - w; const k = (Math.min(N - 1, Math.floor(w * N)) * N + Math.min(N - 1, Math.floor(u * N))) * 3; tc[0] *= px[k]; tc[1] *= px[k + 1]; tc[2] *= px[k + 2]; }
        for (let k = 0; k < 3; k++) { o.c[k] += tc[k]; o.e[k] += basic ? tc[k] : ei ? [E.r, E.g, E.b][k] * ei : 0; } return c; };
      const end = Math.min(all, gr.start + gr.count); for (let i = gr.start; i + 2 < end; i += 3) { const p = point(ix ? ix.getX(i) : i), q = point(ix ? ix.getX(i + 1) : i + 1), r = point(ix ? ix.getX(i + 2) : i + 2); if (p === q || q === r || p === r) continue; const s = [p, q, r].sort((x, y) => x - y), k = (s[0] * 1e5 + s[1]) * 1e5 + s[2]; if (seen.has(k)) continue; seen.add(k); tri.push(p, q, r); } } }
  if (!tri.length) return null; const pos = [], nr = [], co = [], gl = [], si = [], sw = [];
  // each point is stored in the space of the part that moves it, so the stand-in follows the same walk and attack motions
  for (const o of C) { v3.fromArray(o.p).divideScalar(o.n).applyMatrix4(binv[o.b]); pos.push(v3.x, v3.y, v3.z); nv.fromArray(o.q); if (nv.lengthSq() < 1e-6) nv.set(0, 1, 0); nv.transformDirection(binv[o.b]); nr.push(nv.x, nv.y, nv.z); for (let k = 0; k < 3; k++) { co.push(o.c[k] / o.n); gl.push(o.e[k] / o.n * 0.35); } si.push(o.b, 0, 0, 0); sw.push(1, 0, 0, 0); }
  const g = new THREE.BufferGeometry(), F = (k, a, n) => g.setAttribute(k, new THREE.Float32BufferAttribute(a, n)); F('position', pos, 3); F('normal', nr, 3); F('color', co, 3); F('aGl', gl, 3); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); F('skinWeight', sw, 4); g.setIndex(tri);
  const s = box.getBoundingSphere(new THREE.Sphere()); s.radius *= 1.5; g.userData = { size: Math.max(size.y, size.x / 2, size.z / 2), sphere: s, bones: P.bones.length }; return g;
}
const shared = new Map(), I = new THREE.Matrix4();
// Build the stand-in for a figure, or reuse the shape of another of the same kind.
export function makeLow(root, key = null) {
  const P = parts(root), clear = P.meshes.filter(m => m.userData.clear).length; if (P.meshes.length < 2 || clear > P.meshes.length / 2) return null;
  const k = key && key + ':' + P.bones.length + ':' + P.meshes.length; let g = k && shared.get(k); if (!g) { g = lowGeo(root, P); if (!g) return null; if (k) shared.set(k, g); }
  const sk = new THREE.SkinnedMesh(g, lowMaterial()); sk.castShadow = sk.receiveShadow = true; sk.userData.low = 1; sk.userData.fur = 1; sk.boundingSphere = g.userData.sphere.clone();
  sk.bind(new THREE.Skeleton(P.bones, P.bones.map(() => I.clone())), I); root.add(sk); sk.visible = false;
  return { root, mesh: sk, meshes: P.meshes, own: !k, on: false };
}
export function setLow(L, on) { if (L.on === on) return; L.on = on; L.mesh.visible = on; for (const m of L.meshes) m.layers.mask = on ? 0 : 1; }
const lows = new WeakMap(), cp = new THREE.Vector3(), wp = new THREE.Vector3();
// `prep` puts a figure through its first motion, which is when knees and elbows are made, so the stand-in has them too.
// Swap figures in and out of their stand-ins by distance. At most `build` new ones are made per call, so nothing stutters.
export function figures(scene, cam, dist, keyOf, skip, build = 1, prep = null) {
  const z = Math.tan(cam.fov * Math.PI / 360) / 0.7; cam.getWorldPosition(cp);
  for (const ch of scene.children) { if (!ch.isGroup || !ch.visible || skip.has(ch)) continue;
    const root = ch.userData.parts ? ch : ch.children.find(c => c.userData.parts); if (!root) continue;
    let L = lows.get(root); if (L === null) continue; const d = wp.setFromMatrixPosition(root.matrixWorld).distanceTo(cp) * z / (L?.tall ?? 1); // big creatures keep their detail further out
    if (d < dist * (L?.on ? 0.92 : 1)) { if (L?.on) setLow(L, false); continue; }
    if (L === undefined) { if (build-- <= 0) continue; try { prep?.(root); L = makeLow(root, keyOf(ch)); } catch (e) { console.warn('stand-in', e); L = null; } lows.set(root, L); if (!L || (L.tall = Math.max(1, L.mesh.geometry.userData.size / 2)) > 1) continue; }
    setLow(L, true); }
}
export function dropLow(root) { root.traverse(o => { const L = lows.get(o); if (L) { if (L.own) L.mesh.geometry.dispose(); lows.delete(o); } }); }
