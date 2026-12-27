// Modern pieces for the wards and the places around the city: ward walls and checkpoints, underline entrances,
// gang hideouts, radio towers, workshop machines and market carts.
import * as E from './engine.js';
import * as AS from './assets.js';
import * as CY from './city.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
const THREE = E.THREE;
const mats = {}, km = (k, f) => (mats[k] ??= f());
export const concrete = (c = 0x9a9a96) => km('con' + c, () => E.mat('stone', c, { rep: 1, bump: 1.5, r: 0.9 }));
export const steel = (c = 0x4a5056) => km('st' + c, () => new THREE.MeshStandardMaterial({ color: c, roughness: 0.45, metalness: 0.75 }));
const corr = c => km('cor' + c, () => E.mat('thatch', c, { rep: 1, bump: 2, m: 0.4, r: 0.6 }));
const glowM = (c, k = 3) => km('gl' + c + k, () => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: k }));
const add = (g, geo, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
const box = (g, w, h, d, m, x, y, z, ry = 0) => add(g, new THREE.BoxGeometry(w, h, d), m, x, y, z, 0, ry), cyl = (g, a, b, h, m, x, y, z, n = 12) => add(g, new THREE.CylinderGeometry(a, b, h, n), m, x, y, z);

// Ward walls: precast concrete with a steel rail and a warding light, checkpoint booths at the gates, watch posts above.
export function wardWall(T, F, group, H, WATER, circles, addCircle) {
  const { R, gates, half, cap, cx, cz } = F, h = cap ? 4.6 : 3, tint = { mud: 0xc8b088, plaster: 0xc8c8cc, timber: 0x868a8e, stone: 0x9a9a96 }[F.kind] ?? 0x9a9a96, m = concrete(tint), rail = steel(), glow = glowM(cap ? 0x40c8ff : 0xffb040, 2.2);
  const inGate = a => gates.some(g => Math.abs(Math.atan2(Math.sin(a - g), Math.cos(a - g))) < half), step = (cap ? 3.6 : 3) / R, W = step * R + 0.18;
  const segG = [], railG = [], glowG = [], d = new THREE.Object3D(), push = (list, geo) => { d.updateMatrix(); list.push(geo.applyMatrix4(d.matrix)); };
  for (let a = 0; a < Math.PI * 2 - step * 0.5; a += step) { const am = a + step / 2; if (inGate(am)) continue; const x = cx + Math.cos(am) * R, z = cz + Math.sin(am) * R, y = Math.min(H(x, z), H(cx + Math.cos(a) * R, cz + Math.sin(a) * R), H(cx + Math.cos(a + step) * R, cz + Math.sin(a + step) * R)); if (y < WATER + 0.2) continue;
    d.position.set(x, y, z); d.rotation.set(0, -am + Math.PI / 2, 0); d.scale.setScalar(1);
    push(segG, new THREE.BoxGeometry(W, h + 1, 0.38).translate(0, h / 2 - 0.5, 0)); push(segG, new THREE.BoxGeometry(W, 0.9, 0.8).translate(0, 0.1, 0)); push(segG, new THREE.BoxGeometry(0.3, h + 1.1, 0.55).translate(W / 2, h / 2 - 0.45, 0));
    push(railG, new THREE.BoxGeometry(W, 0.07, 0.07).translate(0, h + 0.55, 0)); push(railG, new THREE.BoxGeometry(0.07, 0.6, 0.07).translate(W / 2, h + 0.3, 0)); push(glowG, new THREE.BoxGeometry(W, 0.05, 0.05).translate(0, h + 0.06, 0.2)); }
  for (const [L, mt] of [[segG, m], [railG, rail], [glowG, glow]]) if (L.length) { const g = mergeGeometries(L), uv = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + p.getZ(i)) * 0.3, p.getY(i) * 0.3); const o = new THREE.Mesh(g, mt); o.castShadow = o.receiveShadow = true; o.userData.tiled = 1; group.add(o); }
  for (let a = 0; a < Math.PI * 2; a += 1.5 / R) { if (inGate(a)) continue; const x = cx + Math.cos(a) * R, z = cz + Math.sin(a) * R; if (H(x, z) < WATER + 0.2) continue; addCircle(x, z, 0.6, circles); }
  for (const t of F.towers) { const s = cap ? 1.15 : 0.9, g = new THREE.Group(); g.position.set(t.x, t.y, t.z); g.rotation.y = Math.atan2(cx - t.x, cz - t.z); group.add(g);
    for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) cyl(g, 0.11, 0.13, t.top + 1, rail, x * s, t.top / 2 - 0.5, z * s, 8);
    for (let y = 1.6; y < t.top; y += 2.2) for (const q of [-1, 1]) { box(g, s * 2, 0.08, 0.08, rail, 0, y, q * s); box(g, 0.08, 0.08, s * 2, rail, q * s, y, 0); }
    box(g, s * 2.6, 0.2, s * 2.6, m, 0, t.top - 0.05, 0); for (const q of [-1, 1]) { box(g, s * 2.6, 0.8, 0.1, corr(0x5a6268), 0, t.top + 0.45, q * s * 1.25); box(g, 0.1, 0.8, s * 2.6, corr(0x5a6268), q * s * 1.25, t.top + 0.45, 0); }
    for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(g, 0.08, 2.4, 0.08, rail, x * s * 1.2, t.top + 1.2, z * s * 1.2); box(g, s * 2.9, 0.12, s * 2.9, corr(0x4a5258), 0, t.top + 2.45, 0); box(g, 0.5, 0.22, 0.2, glowM(0xfff0d0, 3), 0, t.top + 2.25, -s * 1.35);
    addCircle(t.x, t.z, 1.4, circles); }
  // checkpoints: lit arch over the road with the ward's name
  for (const gt of gates) { const a1 = gt - half - 0.6 / R, a2 = gt + half + 0.6 / R, x1 = cx + Math.cos(a1) * R, z1 = cz + Math.sin(a1) * R, x2 = cx + Math.cos(a2) * R, z2 = cz + Math.sin(a2) * R, y = Math.max(H(x1, z1), H(x2, z2)), L = Math.hypot(x2 - x1, z2 - z1), rot = -Math.atan2(z2 - z1, x2 - x1), top = cap ? 6.4 : 4.6;
    for (const [x, z] of [[x1, z1], [x2, z2]]) { const p = box(group, 0.7, top + 1, 0.7, m, x, H(x, z) + top / 2 - 0.5, z, rot); p.userData.tiled = 0; box(group, 0.12, top * 0.7, 0.12, glow, x + Math.cos(gt) * 0.4, H(x, z) + top * 0.45, z + Math.sin(gt) * 0.4, rot); }
    box(group, L + 0.7, 0.5, 0.7, rail, (x1 + x2) / 2, y + top, (z1 + z2) / 2, rot); const s = CY.neonSign((T.name || 'WARD').toUpperCase(), cap ? '#50d0ff' : '#ffb850', Math.min(6, L)); s.position.set((x1 + x2) / 2, y + top + 0.75, (z1 + z2) / 2); s.rotation.y = rot; group.add(s); }
}

// The way down: an Underline station head for barrows and tombs, a loading dock, a vault or a park tunnel for the rest.
export function underEntrance(theme, name = '') {
  const g = new THREE.Group(), con = concrete(theme === 'tomb' ? 0xc0a880 : theme === 'ice' ? 0xa8b8c4 : 0x8a8c8e), st = steel(), dark = km('dark', () => new THREE.MeshBasicMaterial({ color: 0x030405 })), tile = km('tile', () => E.mat('plaster', 0xd8dcd8, { rep: 2, r: 0.3 }));
  const col = { barrow: '#50c0ff', hill: '#80ff90', cave: '#ffb040', tomb: '#ffd070', temple: '#ff70c0', ice: '#a0e8ff' }[theme] ?? '#50c0ff', word = { barrow: 'UNDERLINE', hill: 'PARK TUNNEL', cave: 'GARAGE P9', tomb: 'VAULTS', temple: 'SUBLEVEL', ice: 'COLD STORE' }[theme] ?? 'UNDERLINE';
  box(g, 7, 4.6, 6.5, con, 0, 2.3, -3.6); box(g, 7.6, 0.4, 7.4, st, 0, 4.75, -3.4); // the station house
  for (const s of [-1, 1]) { box(g, 1.7, 3.6, 0.3, tile, s * 2.3, 1.8, -0.2); box(g, 0.18, 1.05, 3, st, s * 1.6, 0.52, 1.4); cyl(g, 0.09, 0.09, 3.2, st, s * 1.7, 1.6, 2.9, 8); const l = add(g, new THREE.SphereGeometry(0.26, 14, 10), glowM(new THREE.Color(col).getHex(), 3.5), s * 1.7, 3.35, 2.9); l.castShadow = false; }
  for (let i = 0; i < 4; i++) box(g, 3, 0.05, 0.3, concrete(0x55585c), 0, 0.03 + i * 0.001, 0.4 + i * 0.62); // worn treads
  add(g, new THREE.PlaneGeometry(2.9, 3.2), dark, 0, 1.6, 0.02); box(g, 3.2, 0.14, 0.12, glowM(0xfff0d8, 2.5), 0, 3.3, 0.05); box(g, 7, 0.9, 0.2, km('sgn', () => new THREE.MeshStandardMaterial({ color: 0x0a0c10, roughness: 0.4 })), 0, 4.05, -0.15);
  const s = CY.neonSign(word, col, 4.4); s.position.set(0, 4.05, 0.02); g.add(s);
  for (const q of [-1, 1]) { const b = AS.prop('concrete_road_barrier', 2.2); if (b) { b.position.set(q * 3.6, 0, 2.2); b.rotation.y = q * 0.5; g.add(b); } }
  return g;
}
export function radioTower() {
  const g = new THREE.Group(), st = steel(0x8a2a20), wh = steel(0xb8b8b8), H = 26; box(g, 6.4, 0.6, 6.4, concrete(), 0, 0.2, 0);
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const o = add(g, new THREE.CylinderGeometry(0.1, 0.16, H, 6), st, x * 1.45, H / 2, z * 1.45); o.rotation.set(-z * 0.055 * 1.2, 0, x * 0.055 * 1.2); }
  for (let y = 1.5; y < H; y += 2.6) { const w = 3.9 * (1 - y / H * 0.62) * 0.75; for (const q of [-1, 1]) { box(g, w, 0.09, 0.09, wh, 0, y, q * w / 2); box(g, 0.09, 0.09, w, wh, q * w / 2, y, 0); } }
  for (const [y, a] of [[H * 0.7, 0.4], [H * 0.82, 2.6]]) { const d = add(g, new THREE.SphereGeometry(1, 16, 8, 0, 6.283, 0, 0.9), wh, Math.sin(a) * 1.2, y, Math.cos(a) * 1.2); d.rotation.set(Math.PI / 2, 0, -a); d.scale.set(1, 0.5, 1); }
  add(g, new THREE.SphereGeometry(0.3, 10, 8), glowM(0xff2010, 5), 0, H + 0.3, 0); box(g, 2.6, 2.4, 2, corr(0x6a7278), 2.4, 1.2, 2.2); return g;
}
// A gang's corner: shipping containers, a burning drum, crates and a car on blocks.
export function container(c) { const g = new THREE.Group(); box(g, 2.44, 2.6, 6, corr(c), 0, 1.3, 0); for (const x of [-1.2, 1.2]) for (const z of [-3, 3]) box(g, 0.16, 2.66, 0.16, steel(0x3a4046), x, 1.33, z); box(g, 2.3, 2.4, 0.06, steel(0x5a4034), 0, 1.3, 3.02); for (const x of [-0.5, 0.5]) box(g, 0.05, 2.3, 0.05, steel(0xa0a4a8), x, 1.3, 3.08); return g; }
export function drumFire() { const g = new THREE.Group(); const b = AS.prop('barrel_03', 1); if (b) { g.add(b); } else cyl(g, 0.32, 0.32, 0.95, steel(0x6a4030), 0, 0.47, 0);
  const f = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.9, 8), km('flame', () => new THREE.MeshStandardMaterial({ color: 0xffa040, emissive: 0xff7a20, emissiveIntensity: 5, transparent: true, opacity: 0.85 }))); f.position.y = 1.25; g.add(f); g.userData.flame = f; return g; }
export function junk(r, n = 4) { const g = new THREE.Group(), L = [['cardboard_box_01', 0.7], ['trashbag', 0.8], ['old_military_crate', 1], ['barrel_03', 0.95], ['metal_trash_can', 1]]; for (let i = 0; i < n; i++) { const [k, s] = L[Math.floor(r() * L.length)], o = AS.prop(k, s); if (!o) continue; o.position.set((i - n / 2) * 0.9 + r() * 0.3, 0, r() * 0.6); o.rotation.y = r() * 6.28; g.add(o); } return g; }
export function wreck(r) { const g = CY.parkedCar(Math.floor(r() * 2), [0x5a3a2a, 0x6a6a64, 0x4a4440][Math.floor(r() * 3)]); g.children[0].material.roughness = 0.9; g.children[0].material.metalness = 0.1; g.position.y = -0.12; g.rotation.z = (r() - 0.5) * 0.08; const w = new THREE.Group(); w.add(g); return w; }
export function rubble(r) { const g = new THREE.Group(); for (let i = 0; i < 5; i++) { const o = box(g, 0.6 + r() * 1.4, 0.3 + r() * 0.7, 0.5 + r(), concrete(), (r() - 0.5) * 2.4, 0.2 + r() * 0.3, (r() - 0.5) * 2.4); o.rotation.set(r(), r() * 6, r()); } for (let i = 0; i < 5; i++) { const o = cyl(g, 0.02, 0.02, 1.4, steel(0x6a4434), (r() - 0.5) * 2, 0.6, (r() - 0.5) * 2, 5); o.rotation.set(r() - 0.5, 0, r() - 0.5); } return g; }
export function brokenWall(h, w = 3) { const g = new THREE.Group(); box(g, w, h, 0.35, km('bkw', () => E.mat('brick', 0x8a5040, { rep: 1 })), 0, h / 2, 0); box(g, w * 0.5, h * 0.35, 0.34, km('bkw'), -w * 0.2, h * 1.12, 0); box(g, 0.4, h * 1.35, 0.5, concrete(), w / 2, h * 0.67, 0); return g; }

// ---------- workshop machines (crafting stations) ----------
// The forge press takes the anvil's place: a power hammer with a holographic die.
export function forgePress() { const g = new THREE.Group(), m = steel(0x3a4148), y = km('hazard', () => new THREE.MeshStandardMaterial({ color: 0xd8a010, roughness: 0.6, metalness: 0.2 })), gl = glowM(0xff7a20, 3); box(g, 1.3, 0.75, 0.9, m, 0, 0.37, 0); box(g, 1.34, 0.08, 0.94, y, 0, 0.78, 0); box(g, 0.34, 1.3, 0.5, m, -0.48, 1.4, 0); box(g, 1.2, 0.4, 0.55, m, 0, 2.1, 0); cyl(g, 0.13, 0.13, 0.5, steel(0xb0b6bc), 0.25, 1.7, 0); box(g, 0.44, 0.16, 0.4, m, 0.25, 1.42, 0); box(g, 0.6, 0.035, 0.09, gl, 0.25, 0.85, 0); box(g, 0.3, 0.22, 0.03, glowM(0x40d0ff, 2), -0.48, 1.65, 0.27); return g; }
export function workBench() { const g = new THREE.Group(), m = steel(0x50585e); box(g, 2, 0.08, 0.9, km('ply', () => E.mat('plank', 0xa88a60, { rep: 1 })), 0, 0.92, 0); for (const [x, z] of [[-0.92, -0.38], [0.92, -0.38], [-0.92, 0.38], [0.92, 0.38]]) box(g, 0.07, 0.9, 0.07, m, x, 0.45, z); box(g, 2, 0.9, 0.05, steel(0x2a3036), 0, 1.45, -0.43); for (let i = 0; i < 6; i++) box(g, 0.05, 0.3 + (i % 3) * 0.08, 0.04, steel(i % 2 ? 0xb04030 : 0xb8bcc0), -0.8 + i * 0.26, 1.45, -0.38); box(g, 1.8, 0.05, 0.08, glowM(0xe8f4ff, 2.5), 0, 1.95, -0.3); box(g, 0.5, 0.3, 0.3, steel(0x2a6a8a), 0.55, 1.1, 0); const a = AS.prop('ammo_box', 0.36); if (a) { a.position.set(-0.55, 0.96, 0.05); a.rotation.y = 0.4; g.add(a); } return g; }
export function chemBench() { const g = new THREE.Group(), m = steel(0xb8bec4); box(g, 1.5, 0.06, 0.8, m, 0, 0.92, 0); box(g, 1.4, 0.85, 0.7, steel(0xd8dce0), 0, 0.45, 0); const fl = c => km('fl' + c, () => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.9, transparent: true, opacity: 0.8, roughness: 0.1 })); [[0x40ff90, -0.5], [0xff50a0, -0.2], [0x50b0ff, 0.12]].forEach(([c, x], i) => { add(g, new THREE.SphereGeometry(0.11 + i * 0.02, 14, 10), fl(c), x, 1.07, 0.05); cyl(g, 0.03, 0.04, 0.14, km('glass', () => new THREE.MeshStandardMaterial({ color: 0xd0e8f0, transparent: true, opacity: 0.4, roughness: 0.05 })), x, 1.22, 0.05); }); box(g, 0.34, 0.5, 0.34, steel(0x2a3238), 0.5, 1.2, -0.05); box(g, 0.24, 0.12, 0.02, glowM(0x40ff90, 2), 0.5, 1.28, 0.13); return g; }
export function smelter() { const g = new THREE.Group(), m = steel(0x3a3e44); cyl(g, 0.8, 0.95, 1.7, m, 0, 0.85, 0, 16); cyl(g, 0.6, 0.8, 0.35, steel(0x5a6066), 0, 1.87, 0, 16); cyl(g, 0.18, 0.2, 1.8, steel(0x8a9096), -0.3, 2.8, 0, 10); box(g, 0.7, 0.45, 0.2, glowM(0xff6a18, 4), 0, 0.75, 0.86); for (let i = 0; i < 3; i++) add(g, new THREE.TorusGeometry(0.9 - i * 0.03, 0.035, 6, 24), glowM(0xff9040, 1.5), 0, 0.5 + i * 0.45, 0, Math.PI / 2); box(g, 0.4, 0.5, 0.2, steel(0x2a6a8a), 0.95, 1.1, 0.3); return g; }
export function foodCart(c) { const g = new THREE.Group(), m = km('cart' + c, () => new THREE.MeshStandardMaterial({ color: c, roughness: 0.5, metalness: 0.2 })), s = steel(0xb0b6ba); box(g, 2.4, 0.9, 1, m, 0, 0.75, 0); box(g, 2.5, 0.06, 1.15, s, 0, 1.22, 0); for (const x of [-1.15, 1.15]) box(g, 0.05, 1.3, 0.05, s, x, 1.85, -0.45); add(g, new THREE.BoxGeometry(2.8, 0.08, 1.7), m, 0, 2.5, 0.1, 0.12); box(g, 2.2, 0.05, 0.05, glowM(0xfff0c8, 3), 0, 2.36, 0.5); for (const x of [-0.8, 0.8]) { const w = cyl(g, 0.3, 0.3, 0.08, steel(0x18181a), x, 0.3, 0.52); w.rotation.x = Math.PI / 2; } [0xd04030, 0xe0a030, 0x50a040, 0xe8e0d0].forEach((k, i) => box(g, 0.3, 0.16, 0.3, km('gd' + k, () => new THREE.MeshStandardMaterial({ color: k, roughness: 0.8 })), -0.8 + i * 0.5, 1.33, 0.1)); return g; }
// The kiosk in the middle of a ward: map screen, notices and the ward's own light.
export function kiosk() { const g = new THREE.Group(); cyl(g, 1.1, 1.25, 0.4, concrete(), 0, 0.2, 0, 20); box(g, 1.1, 2.3, 0.3, steel(0x22282e), 0, 1.5, 0); for (const s of [-1, 1]) box(g, 0.92, 1.5, 0.02, glowM(s > 0 ? 0x2a7ab0 : 0xa05a2a, 1.1), 0, 1.75, s * 0.16); box(g, 1.3, 0.1, 0.5, steel(0x4a5258), 0, 2.72, 0); add(g, new THREE.TorusGeometry(0.28, 0.04, 8, 28), glowM(0x60e0ff, 3), 0, 3.15, 0); return g; }
