// Things the first age never had: body implants, vehicles, charges and the machines you can break into.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import * as CY from './city.js';

// ---------- Cybernetics: one implant in each slot, five grades ----------
// at(g) is what grade g gives before your Cybernetics skill adds to it. attr, skill and fx feed the same sums as worn gear.
export const SLOTS = { eyes: 'Eyes', nerves: 'Nerves', arms: 'Arms', legs: 'Legs', heart: 'Heart', skin: 'Skin' };
export const GRADE = ['', 'I', 'II', 'III', 'IV', 'V'], GRADE_SKILL = [0, 0, 20, 40, 60, 80];
export const IMPLANTS = {
  optics: { slot: 'eyes', name: 'Targeting Optics', desc: 'A gun-sight behind the iris.', at: g => ({ fx: { crit: 0.012 * g }, skill: { firearm: 2 * g } }) },
  assay: { slot: 'eyes', name: 'Assay Lens', desc: 'Prices, alloys and hallmarks, read at a glance.', at: g => ({ attr: { lck: 3 * g, per: 2 * g } }) },
  reflex: { slot: 'nerves', name: 'Reflex Booster', desc: 'Fibre where the old nerves were.', at: g => ({ fx: { speed: 0.012 * g }, attr: { agi: 3 * g } }) },
  lace: { slot: 'nerves', name: 'Neural Lace', desc: 'A second mind, mostly storage. Casters swear by it.', at: g => ({ fx: { magicka: 12 * g }, skill: { techno: 2 * g, hack: 2 * g } }) },
  servos: { slot: 'arms', name: 'Servo Arms', desc: 'Rated for engine blocks.', at: g => ({ attr: { str: 4 * g }, skill: { blade: g } }) },
  steady: { slot: 'arms', name: 'Gyro Wrists', desc: 'They do not shake, whatever the rest of you is doing.', at: g => ({ skill: { firearm: 2 * g, archery: 2 * g, block: 2 * g } }) },
  tendons: { slot: 'legs', name: 'Spring Tendons', desc: 'Kerb to balcony, if you trust them.', at: g => ({ attr: { spd: 3 * g }, skill: { athletics: 3 * g } }) },
  anchors: { slot: 'legs', name: 'Harness Anchors', desc: 'The hook belt bolts straight to the hip bone.', at: g => ({ skill: { grapple: 4 * g }, fx: { stamina: 5 * g } }) },
  heart2: { slot: 'heart', name: 'Second Heart', desc: 'The first one is now the spare.', at: g => ({ fx: { health: 13 * g } }) },
  adrenal: { slot: 'heart', name: 'Synthetic Adrenals', desc: 'Panic on tap.', at: g => ({ fx: { stamina: 11 * g, regen: 0.12 * g } }) },
  plating: { slot: 'skin', name: 'Subdermal Plating', desc: 'Sheets of grown ceramic under the skin.', at: g => ({ armor: 5 * g }) },
  mesh: { slot: 'skin', name: 'Faraday Skin', desc: 'Lightning walks round you. So does the cold.', at: g => ({ fx: { shockRes: 0.06 * g, frostRes: 0.05 * g, fireRes: 0.04 * g } }) },
};
const TIER_METAL = ['', 'iron', 'steel', 'silver', 'orichalcum', 'adamant'];
export const cyberCost = g => ({ gold: Math.round(120 * Math.pow(g, 1.9)), need: { [TIER_METAL[g]]: 1 + g, gemdust: 3 * g, soul: g } });

// ---------- Driving ----------
export const VEHICLES = {
  bike: { name: 'Motorbike', top: 34, acc: 17, turn: 2.5, hp: 90, ram: 0.6, len: 1.1, price: 650, lock: 1, note: 'Quick off the line, and nothing between you and a bullet.', col: [0xb82018, 0x2060b0, 0xd8dadc, 0x1a1c20] },
  sedan: { name: 'Sedan', top: 29, acc: 9.5, turn: 1.9, hp: 220, ram: 1, len: 2.2, price: 1300, lock: 1, kind: 0, note: 'Four doors, no questions.', col: [0x7a8088, 0x1a1c20, 0xd8dadc, 0x8a1a1a] },
  pickup: { name: 'Pickup', top: 26, acc: 8.5, turn: 1.7, hp: 330, ram: 1.35, len: 2.2, price: 2300, lock: 2, kind: 1, note: 'Goes over things.', col: [0x3a4a3a, 0x8a5a30, 0x2a2c30] },
  sports: { name: 'Meridian GT', top: 43, acc: 15, turn: 2.1, hp: 190, ram: 0.9, len: 2.2, price: 4200, lock: 4, kind: 0, low: 1, note: 'The fastest thing on four wheels in Aurenth.', col: [0xc82018, 0xe0b010, 0x102a5a] },
  van: { name: 'Armored Van', top: 22, acc: 6.5, turn: 1.4, hp: 800, ram: 1.8, len: 3.2, price: 6800, lock: 3, kind: 2, note: 'Ex-Midas Bank. Bullets are its problem, not yours.', col: [0x5a626a, 0x6a6a58, 0x30363c] },
};
const lit = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false });
const paint = (g, hex) => { const c = new THREE.Color(hex), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.deleteAttribute('uv'); return g.index ? g.toNonIndexed() : g; };
const bx = (w, h, d, x, y, z, c, rx = 0) => paint(new THREE.BoxGeometry(w, h, d).rotateX(rx).translate(x, y, z), c), wh = (r, w, x, y, z, c) => paint(new THREE.CylinderGeometry(r, r, w, 18).rotateZ(Math.PI / 2).translate(x, y, z), c);
function bikeGeo() { return mergeGeometries([wh(0.34, 0.16, 0, 0.34, 0.78, 0x101010), wh(0.36, 0.2, 0, 0.36, -0.74, 0x101010), wh(0.18, 0.18, 0, 0.34, 0.78, 0x9a9a9e), wh(0.18, 0.22, 0, 0.36, -0.74, 0x9a9a9e), bx(0.3, 0.34, 0.7, 0, 0.52, 0, 0x24262a), bx(0.34, 0.26, 0.62, 0, 0.86, 0.2, 0xffffff, -0.12), bx(0.3, 0.1, 0.72, 0, 0.84, -0.42, 0x15161a, 0.1), bx(0.22, 0.2, 0.3, 0, 0.92, -0.82, 0xffffff, 0.4), bx(0.07, 0.72, 0.09, 0.11, 0.68, 0.7, 0x8a8e94, -0.42), bx(0.07, 0.72, 0.09, -0.11, 0.68, 0.7, 0x8a8e94, -0.42), bx(0.72, 0.05, 0.05, 0, 1.06, 0.5, 0x15161a), bx(0.34, 0.28, 0.2, 0, 0.92, 0.66, 0xffffff, -0.5), wh(0.06, 0.5, 0.22, 0.36, -0.5, 0x8a8e94)]); }
const bikeLights = () => mergeGeometries([bx(0.18, 0.1, 0.05, 0, 0.93, 0.79, 0xfff2d8), bx(0.16, 0.06, 0.04, 0, 0.95, -0.99, 0xff1808)]);
let bikeM = null;
export function vehicleModel(k, color) {
  const V = VEHICLES[k], c = color ?? V.col[0], g = new THREE.Group();
  if (k === 'bike') { bikeM ??= new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.3, metalness: 0.5 }); const m = bikeM.clone(); m.color.set(c); m.emissive.set(0x20242a); m.envMapIntensity = 1.8; g.add(new THREE.Mesh(bikeGeo(), m), new THREE.Mesh(bikeLights(), lit)); }
  else { const b = CY.parkedCar(V.kind, c), l = new THREE.Mesh(CY.carLights(V.kind), lit); b.add(l); if (V.low) b.scale.set(1.04, 0.84, 1.06); g.add(b); }
  g.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); return g;
}

// ---------- props ----------
const std = (c, m = 0.6, r = 0.5) => new THREE.MeshStandardMaterial({ color: c, metalness: m, roughness: r }), em = c => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 3 });
const mesh = (g, geo, m, x, y, z, rx = 0, ry = 0, rz = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.castShadow = true; g.add(o); return o; };
export function cameraPole() { const g = new THREE.Group(), d = std(0x30363c); mesh(g, new THREE.CylinderGeometry(0.06, 0.09, 4, 8), d, 0, 2, 0); const h = new THREE.Group(); h.position.set(0, 3.9, 0); mesh(h, new THREE.BoxGeometry(0.22, 0.2, 0.5), std(0xd8dce0, 0.2), 0, 0, 0.2); mesh(h, new THREE.CylinderGeometry(0.07, 0.07, 0.08, 12), em(0xff2020), 0, 0, 0.47, Math.PI / 2); g.add(h); g.userData.head = h; mesh(g, new THREE.BoxGeometry(0.3, 0.42, 0.16), std(0x5a6068), 0, 1.3, 0.12); mesh(g, new THREE.BoxGeometry(0.2, 0.1, 0.02), em(0x40ff90), 0, 1.38, 0.21); return g; }
export function chargeModel(k) { const g = new THREE.Group(), c = { mine: 0xff3020, breach: 0xffa020 }[k] ?? 0xff3020; if (k === 'mine') { mesh(g, new THREE.CylinderGeometry(0.2, 0.24, 0.1, 18), std(0x2c3028), 0, 0.05, 0); mesh(g, new THREE.SphereGeometry(0.04, 8, 6), em(c), 0, 0.12, 0); } else { mesh(g, new THREE.BoxGeometry(0.34, 0.12, 0.24), std(0xb8a070, 0.1, 0.8), 0, 0.06, 0); mesh(g, new THREE.BoxGeometry(0.14, 0.05, 0.1), std(0x15181c), 0, 0.14, 0); mesh(g, new THREE.BoxGeometry(0.06, 0.02, 0.02), em(c), 0, 0.17, 0.03); } return g; }
export function brickSlab() { const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: 0x8a4a38, roughness: 0.95 }), n = new THREE.MeshStandardMaterial({ color: 0x6a3a2e, roughness: 0.95 }); for (let r = 0; r < 7; r++) for (const [sx, sz, ry] of [[0, 0.75, 0], [0, -0.75, 0], [0.95, 0, 1], [-0.95, 0, 1]]) for (let i = 0; i < (ry ? 3 : 4); i++) { const o = (i - (ry ? 1 : 1.5)) * 0.48 + (r % 2 ? 0.1 : -0.1); mesh(g, new THREE.BoxGeometry(0.46, 0.21, 0.16), (r + i) % 3 ? m : n, ry ? sx : o, 0.11 + r * 0.22, ry ? o : sz, 0, ry ? Math.PI / 2 : 0); } return g; }
