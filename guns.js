// Firearms and forged-tech blades: the shapes, and the numbers that make each one handle differently.
// Every model is built with its muzzle (or blade) along +Y and its grip at the origin; +Z is "down" for a gun, so the
// same mount that points a sword forward in a hand points a gun forward too.
import * as E from './engine.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
const THREE = E.THREE;

// ammo: which box it eats. mag: rounds in a magazine. reload: seconds. pellets and spread (radians), recoil (radians of kick).
// auto: keeps firing while the trigger is held. pierce: goes through that many bodies. hitscan speed is metres a second.
export const AMMO = {
  light: { name: 'Light rounds', per: 30, value: 0.45, col: 0xffd890, desc: 'Pistols and submachine guns.' },
  shell: { name: 'Shells', per: 12, value: 1.3, col: 0xff9050, desc: 'Shotguns.' },
  rifle: { name: 'Rifle rounds', per: 30, value: 0.7, col: 0xffe0a0, desc: 'Assault rifles and carbines.' },
  heavy: { name: 'Heavy rounds', per: 10, value: 2.4, col: 0xfff0d0, desc: 'Marksman rifles, and railguns with a slug in them.' },
  cell: { name: 'Power cells', per: 20, value: 1.6, col: 0x60d8ff, desc: 'Laser and plasma arms.' },
};
export const AMMO_KEYS = Object.keys(AMMO);
// Special loads: a hand-pressed box you thumb into the gun. Each lasts a set number of shots, whatever the calibre.
export const LOADS = {
  silver: { name: 'Silver-jacket rounds', col: 0xe8f0ff, shots: 40, text: '+45% to the undead and spirits', need: { silver: 1, coal: 1 }, value: 26 },
  incendiary: { name: 'Incendiary rounds', col: 0xff7a20, shots: 40, text: 'adds 25% as fire and sets targets alight', need: { ember: 1, iron: 1 }, value: 28 },
  cryo: { name: 'Cryo rounds', col: 0x90e8ff, shots: 40, text: 'adds 20% as frost and slows', need: { ore_skyglass: 1, iron: 1 }, alt: { ecto: 1, silver: 1 }, value: 30 },
  shock: { name: 'Arc rounds', col: 0xa0c8ff, shots: 40, text: 'adds 20% as lightning that jumps to a second target', need: { gemdust: 4, iron: 1 }, value: 30 },
  ap: { name: 'Mono-core rounds', col: 0xc0ffe0, shots: 30, text: 'ignores 60% of a target\u2019s resistance to piercing', need: { steel: 1, adamant: 1 }, value: 48 },
};
export const THROWN = {
  frag: { name: 'Frag grenade', dmg: 70, r: 6, dtype: 'pierce', col: 0xff9040, need: { iron: 1, coal: 1 }, value: 24, text: '70 piercing damage in 6 m, more with Demolitions' },
  flash: { name: 'Flashbang', dmg: 0, r: 8, stun: 3.5, col: 0xffffff, need: { iron: 1, gemdust: 2 }, value: 20, text: 'stuns everything within 8 m for 3.5 s' },
  plasma: { name: 'Plasma grenade', dmg: 120, r: 5, dtype: 'plasma', col: 0x60d0ff, need: { ember: 2, silver: 1 }, value: 46, text: '120 plasma damage in 5 m' },
  cryo: { name: 'Cryo grenade', dmg: 60, r: 6, dtype: 'frost', slow: 5, col: 0x90e0ff, need: { iron: 1, silver: 1, gemdust: 1 }, value: 34, text: '60 frost damage in 6 m, and everything caught is slowed for 5 s' },
  gravity: { name: 'Gravity charge', dmg: 75, r: 8, dtype: 'gravity', pull: 1, col: 0x9060ff, need: { iron: 1, soul: 2 }, value: 58, text: 'drags everything within 8 m to the middle, then crushes it for 75' },
  mine: { name: 'Proximity mine', dmg: 130, r: 5.5, dtype: 'pierce', place: 'mine', col: 0xff5030, need: { steel: 1, coal: 1 }, value: 40, text: 'laid at your feet; 130 damage in 5.5 m when a foe comes close' },
  breach: { name: 'Breaching charge', dmg: 180, r: 4.5, dtype: 'blunt', place: 'breach', col: 0xffb040, need: { steel: 1, ember: 1 }, value: 52, text: 'laid at your feet, 2.5 s fuse; 180 damage in 4.5 m, and blows open any lock or bricked-up wall it touches' },
};

const S = {}, km = (k, f) => (S[k] ??= f());
const met = (c = 0x2a2d31, r = 0.38, m = 0.8) => km(`m${c}${r}${m}`, () => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m }));
const poly = (c = 0x1b1d20) => km('p' + c, () => new THREE.MeshStandardMaterial({ color: c, roughness: 0.75, metalness: 0.1 }));
const wood = () => km('wood', () => E.mat('bark', 0x6a4028, { rep: 1, r: 0.5 }));
export const glowMat = (c, k = 4) => km('g' + c + k, () => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: k }));
// Silver-white parts take the colour of the weapon's tier (see weaponModel in game.js); everything else keeps its own.
const tierM = () => km('tier', () => new THREE.MeshStandardMaterial({ color: 0xcfd3d8, roughness: 0.3, metalness: 0.9 }));
const add = (g, geo, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.castShadow = true; g.add(o); return o; };
// b(width, length along the barrel, height, material, x, along, down)
const maker = g => ({ b: (w, l, h, m, x, y, z, rx = 0) => add(g, new THREE.BoxGeometry(w, l, h), m, x, y, z, rx), c: (r, l, m, x, y, z, r2 = r, n = 14) => add(g, new THREE.CylinderGeometry(r2, r, l, n), m, x, y, z) });
function round(w, l, h, r = 0.006) { const s = new THREE.Shape(), a = w / 2 - r, b = h / 2 - r; s.absarc(a, b, r, 0, Math.PI / 2); s.absarc(-a, b, r, Math.PI / 2, Math.PI); s.absarc(-a, -b, r, Math.PI, Math.PI * 1.5); s.absarc(a, -b, r, Math.PI * 1.5, Math.PI * 2); const g = new THREE.ExtrudeGeometry(s, { depth: l, bevelEnabled: true, bevelSize: 0.0025, bevelThickness: 0.0025, bevelSegments: 1, curveSegments: 3 }); g.translate(0, 0, -l / 2); g.rotateX(-Math.PI / 2); return g; }
const R = (g, w, l, h, m, x, y, z, rx = 0) => add(g, round(w, l, h), m, x, y, z, rx);
const grip = (g, y = 0, m = poly(), L = 0.13) => { R(g, 0.03, 0.045, L, m, 0, y - 0.012, L * 0.42, -0.28); add(g, new THREE.TorusGeometry(0.022, 0.0035, 6, 14), met(), 0, y + 0.045, 0.012, 0, Math.PI / 2, 0); R(g, 0.007, 0.007, 0.024, met(0x8a8e94), 0, y + 0.04, 0.012); };
const sights = (g, y0, y1, z) => { add(g, new THREE.BoxGeometry(0.006, 0.008, 0.014), met(), 0, y1, z); for (const s of [-1, 1]) add(g, new THREE.BoxGeometry(0.006, 0.01, 0.012), met(), s * 0.009, y0, z); add(g, new THREE.SphereGeometry(0.0025, 6, 5), glowMat(0x60ff80, 3), 0, y1 - 0.004, z - 0.006); };
const scope = (g, y, z, L = 0.2, c = 0x40a0ff) => { const k = maker(g); k.c(0.017, L, met(0x15171a), 0, y, z); k.c(0.022, 0.05, met(0x15171a), 0, y + L / 2, z, 0.024); k.c(0.02, 0.035, met(0x15171a), 0, y - L / 2, z); k.c(0.019, 0.003, glowMat(c, 0.8), 0, y + L / 2 + 0.025, z); for (const s of [-1, 1]) k.b(0.014, 0.016, 0.03, met(), 0, y + s * L * 0.28, z + 0.025); };
const G = {
  pistol(g) { R(g, 0.027, 0.19, 0.03, tierM(), 0, 0.075, -0.034); R(g, 0.024, 0.15, 0.022, poly(), 0, 0.065, -0.01); const k = maker(g); k.c(0.0065, 0.02, met(0x0c0d0f), 0, 0.176, -0.036); for (let i = 0; i < 5; i++) k.b(0.0285, 0.003, 0.024, met(0x15171a), 0, -0.012 + i * 0.007, -0.036); grip(g, 0.0); sights(g, -0.012, 0.16, -0.054); g.userData.muzzle = 0.19; },
  revolver(g) { const k = maker(g); k.c(0.012, 0.18, tierM(), 0, 0.13, -0.035); k.b(0.008, 0.18, 0.012, tierM(), 0, 0.13, -0.05); k.c(0.024, 0.05, tierM(), 0, 0.02, -0.022, 0.024, 6); R(g, 0.022, 0.1, 0.045, tierM(), 0, 0.01, -0.022); grip(g, -0.015, wood(), 0.12); sights(g, -0.02, 0.21, -0.058); g.userData.muzzle = 0.23; },
  handcannon(g) { const k = maker(g); R(g, 0.034, 0.25, 0.04, tierM(), 0, 0.1, -0.04); R(g, 0.03, 0.2, 0.026, met(), 0, 0.09, -0.012); k.b(0.036, 0.03, 0.042, met(0x15171a), 0, 0.215, -0.04); grip(g, 0, poly(0x2a1a14), 0.14); sights(g, -0.015, 0.2, -0.066); g.userData.muzzle = 0.24; },
  smg(g) { const k = maker(g); R(g, 0.034, 0.26, 0.05, tierM(), 0, 0.09, -0.035); k.c(0.011, 0.1, met(), 0, 0.26, -0.035); k.c(0.016, 0.05, met(0x15171a), 0, 0.3, -0.035); grip(g, 0); R(g, 0.022, 0.03, 0.17, met(0x15171a), 0, 0.115, 0.075, 0.08); k.b(0.02, 0.16, 0.012, met(), 0, -0.13, -0.045); k.b(0.02, 0.012, 0.09, met(), 0, -0.205, -0.015); sights(g, -0.02, 0.2, -0.068); g.userData.muzzle = 0.33; g.userData.fore = 0.13; },
  shotgun(g) { const k = maker(g); k.c(0.014, 0.52, tierM(), 0, 0.36, -0.045); k.c(0.012, 0.44, met(), 0, 0.33, -0.018); R(g, 0.034, 0.22, 0.056, met(), 0, 0.04, -0.03); R(g, 0.036, 0.15, 0.036, wood(), 0, 0.3, -0.014); grip(g, -0.03, wood(), 0.11); R(g, 0.032, 0.26, 0.07, wood(), 0, -0.2, 0.0, 0.14); sights(g, 0, 0.6, -0.063); g.userData.muzzle = 0.63; g.userData.fore = 0.3; },
  rifle(g) { const k = maker(g); R(g, 0.036, 0.26, 0.062, tierM(), 0, 0.05, -0.035); R(g, 0.034, 0.24, 0.048, poly(), 0, 0.3, -0.036); k.c(0.009, 0.2, met(), 0, 0.5, -0.036); k.c(0.014, 0.055, met(0x15171a), 0, 0.6, -0.036); grip(g, -0.02); R(g, 0.024, 0.052, 0.17, poly(0x23262a), 0, 0.12, 0.075, 0.16); k.c(0.014, 0.12, met(), 0, -0.13, -0.04); R(g, 0.03, 0.12, 0.1, poly(), 0, -0.23, -0.015); k.b(0.018, 0.36, 0.008, met(), 0, 0.16, -0.072); for (let i = 0; i < 9; i++) k.b(0.02, 0.008, 0.005, met(0x15171a), 0, 0.02 + i * 0.035, -0.078); R(g, 0.03, 0.05, 0.032, met(0x15171a), 0, 0.07, -0.098); add(g, new THREE.CircleGeometry(0.011, 14), glowMat(0xff4030, 1.2), 0, 0.044, -0.1, Math.PI / 2, 0, 0); g.userData.muzzle = 0.63; g.userData.fore = 0.3; },
  sniper(g) { const k = maker(g); k.c(0.012, 0.6, tierM(), 0, 0.52, -0.036); k.b(0.034, 0.07, 0.03, met(0x15171a), 0, 0.84, -0.036); R(g, 0.038, 0.4, 0.056, poly(0x2c3028), 0, 0.16, -0.022); grip(g, -0.05, poly(0x2c3028)); R(g, 0.034, 0.26, 0.075, poly(0x2c3028), 0, -0.22, 0.0, 0.08); k.b(0.036, 0.1, 0.02, poly(), 0, -0.2, -0.045); R(g, 0.024, 0.07, 0.09, met(), 0, 0.12, 0.035); scope(g, 0.09, -0.092, 0.24); for (const s of [-1, 1]) add(g, new THREE.CylinderGeometry(0.005, 0.005, 0.2, 6), met(), s * 0.05, 0.36, 0.06, Math.PI / 2, 0, s * -0.45); g.userData.muzzle = 0.88; g.userData.fore = 0.28; },
  laser(g) { const k = maker(g), c = glowMat(0xff3040, 4); R(g, 0.04, 0.34, 0.06, met(0xd8dce2, 0.35, 0.3), 0, 0.08, -0.036); R(g, 0.03, 0.22, 0.04, met(0x22262c), 0, 0.34, -0.036); k.c(0.012, 0.1, tierM(), 0, 0.5, -0.036); k.c(0.007, 0.012, c, 0, 0.552, -0.036); for (const s of [-1, 1]) k.b(0.003, 0.3, 0.008, c, s * 0.022, 0.14, -0.036); grip(g, -0.02); R(g, 0.03, 0.06, 0.07, met(0x22262c), 0, 0.1, 0.024); k.b(0.032, 0.04, 0.02, glowMat(0x60d8ff, 3), 0, 0.1, 0.03); R(g, 0.03, 0.16, 0.07, met(0xd8dce2, 0.35, 0.3), 0, -0.18, -0.015); g.userData.muzzle = 0.56; g.userData.fore = 0.3; },
  plasma(g) { const k = maker(g), c = glowMat(0x50c8ff, 4); R(g, 0.05, 0.28, 0.07, met(0x2a3038), 0, 0.06, -0.034); for (let i = 0; i < 4; i++) add(g, new THREE.TorusGeometry(0.03, 0.007, 8, 18), i % 2 ? tierM() : c, 0, 0.24 + i * 0.05, -0.034, Math.PI / 2, 0, 0); k.c(0.016, 0.24, c, 0, 0.31, -0.034); k.c(0.03, 0.05, tierM(), 0, 0.45, -0.034, 0.036); grip(g, -0.02); k.c(0.022, 0.12, c, 0, -0.02, -0.085); R(g, 0.034, 0.16, 0.08, met(0x2a3038), 0, -0.17, -0.01); g.userData.muzzle = 0.48; g.userData.fore = 0.2; },
  rail(g) { const k = maker(g), c = glowMat(0xa080ff, 4); for (const s of [-1, 1]) { R(g, 0.012, 0.66, 0.05, tierM(), s * 0.02, 0.48, -0.036); for (let i = 0; i < 6; i++) k.b(0.006, 0.02, 0.054, c, s * 0.029, 0.24 + i * 0.1, -0.036); } R(g, 0.05, 0.34, 0.075, met(0x23262c), 0, 0.04, -0.03); grip(g, -0.05); R(g, 0.04, 0.2, 0.09, met(0x23262c), 0, -0.22, -0.01); scope(g, 0.06, -0.1, 0.18, 0xa080ff); g.userData.muzzle = 0.82; g.userData.fore = 0.24; },
};
export const GUN_SHAPES = Object.keys(G);
export function gunModel(shape = 'pistol') { const g = new THREE.Group(); (G[shape] ?? G.pistol)(g); g.userData.gun = shape; g.userData.len = 0.31 + (g.userData.muzzle || 0.2) * 0.4; return g; }

// ---------- forged-tech blades ----------
function blade(len, w, d, m, curve = 0) { const s = new THREE.Shape(), n = 16; for (let i = 0; i <= n; i++) { const t = i / n, x = curve * t * t + w / 2 * (1 - Math.pow(t, 9) * 0.6), y = t * len; i ? s.lineTo(x, y) : s.moveTo(x, y); } s.lineTo(curve + w * 0.05, len * 1.05); for (let i = n; i >= 0; i--) { const t = i / n; s.lineTo(curve * t * t - w / 2, t * len); } const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: 0.004, bevelThickness: d * 0.6, bevelSegments: 1 }); g.translate(0, 0.12, -d / 2); return g; }
function hiltT(g, c, w = 0.09, L = 0.2) { const k = maker(g); k.c(0.017, L, poly(0x17191c), 0, 0, 0); for (let i = 0; i < 5; i++) k.c(0.0185, 0.006, met(0x3a3f46), 0, -L * 0.35 + i * L * 0.17, 0); R(g, w, 0.03, 0.03, tierM(), 0, L / 2 + 0.012, 0); k.c(0.02, 0.02, tierM(), 0, -L / 2 - 0.008, 0); if (c) k.b(0.012, 0.05, 0.004, glowMat(c, 3), 0, 0.02, 0.019); }
// Laser blades: a hard white core inside a soft coloured sheath that glows without lighting its own edge.
const sheath = c => km('sh' + c, () => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.42, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
function beamBlade(g, c, L = 0.95, y0 = 0.14, x = 0, rz = 0, r = 0.012) { const p = new THREE.Group(); p.position.set(x, y0, 0); p.rotation.z = rz; g.add(p); const core = new THREE.Mesh(new THREE.CapsuleGeometry(r * 0.75, L, 6, 12), km('core' + c, () => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).lerp(new THREE.Color(0xffffff), 0.75), toneMapped: false }))); core.position.y = L / 2; p.add(core);
  for (const [k, l] of [[1.9, 1], [3.4, 1.01]]) { const o = new THREE.Mesh(new THREE.CapsuleGeometry(r * k, L * l, 6, 14), sheath(c)); o.position.y = L / 2; o.renderOrder = 3; p.add(o); } return p; }
const T = {
  monoblade(g) { hiltT(g, 0x80ffd0); add(g, blade(0.92, 0.036, 0.003, tierM(), 0.03), tierM()); const e = add(g, blade(0.93, 0.004, 0.001, tierM(), 0.03), glowMat(0x90ffe0, 2.2)); e.position.x = 0.02; },
  monokatana(g) { hiltT(g, 0x80ffd0, 0.06, 0.26); const b = add(g, blade(1.02, 0.03, 0.004, tierM(), -0.1), tierM()); b.position.y = 0.03; const e = add(g, blade(1.02, 0.003, 0.001, tierM(), -0.1), glowMat(0x90ffe0, 2.4)); e.position.set(0.017, 0.03, 0); },
  monowire(g) { const k = maker(g); k.c(0.022, 0.16, met(0x22262c), 0, 0, 0); k.c(0.026, 0.02, tierM(), 0, 0.09, 0); const pts = []; for (let i = 0; i <= 30; i++) { const t = i / 30; pts.push(new THREE.Vector3(Math.sin(t * 5) * 0.09 * t, 0.1 + t * 0.95, Math.cos(t * 4) * 0.07 * t)); } add(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.0022, 5), glowMat(0x90ffe0, 3.5)); k.c(0.008, 0.03, tierM(), pts[30].x, pts[30].y, pts[30].z); },
  vibroblade(g) { hiltT(g, 0x60a0ff, 0.1); add(g, blade(0.82, 0.052, 0.009, tierM()), tierM()); for (let i = 0; i < 8; i++) add(g, new THREE.BoxGeometry(0.022, 0.045, 0.024), glowMat(0x4a8aff, 2.4), 0, 0.2 + i * 0.09, 0); },
  vibroknife(g) { hiltT(g, 0x60a0ff, 0.06, 0.13); const b = add(g, blade(0.28, 0.036, 0.006, tierM()), tierM()); b.position.y = -0.03; add(g, new THREE.BoxGeometry(0.01, 0.2, 0.018), glowMat(0x4a8aff, 2.6), 0, 0.22, 0); },
  vibroaxe(g) { const k = maker(g); k.c(0.017, 0.95, poly(0x1b1d20), 0, 0.32, 0); const s = new THREE.Shape(); s.moveTo(0, -0.1); s.quadraticCurveTo(0.16, -0.18, 0.24, -0.2); s.quadraticCurveTo(0.31, 0, 0.24, 0.2); s.quadraticCurveTo(0.16, 0.18, 0, 0.1); const e = new THREE.ExtrudeGeometry(s, { depth: 0.014, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 1 }); e.translate(0.01, 0.68, -0.007); add(g, e, tierM()); add(g, new THREE.TorusGeometry(0.2, 0.004, 5, 20, 1.7), glowMat(0x4a8aff, 3), 0.03, 0.68, 0, 0, 0, -0.85); k.b(0.07, 0.16, 0.06, met(), -0.02, 0.68, 0); },
  lasersword(g) { const k = maker(g); k.c(0.02, 0.26, met(0xb8bec6, 0.25, 0.95), 0, 0, 0); for (let i = 0; i < 5; i++) k.c(0.0225, 0.012, poly(), 0, -0.1 + i * 0.026, 0); k.c(0.025, 0.035, tierM(), 0, 0.12, 0, 0.02); k.b(0.01, 0.03, 0.012, glowMat(0xff3030, 3), 0, 0.06, 0.02); beamBlade(g, 0x40a0ff); },
  lasertwin(g) { const k = maker(g); k.c(0.02, 0.46, met(0x3a3f46, 0.3, 0.9), 0, 0, 0); k.c(0.025, 0.03, tierM(), 0, 0.23, 0, 0.02); k.c(0.02, 0.03, tierM(), 0, -0.23, 0, 0.025); beamBlade(g, 0xff3040, 0.8, 0.25); beamBlade(g, 0xff3040, 0.8, -0.25, 0, Math.PI); },
  laserknife(g) { const k = maker(g); k.c(0.017, 0.14, met(0xb8bec6, 0.25, 0.95), 0, 0, 0); k.c(0.021, 0.02, tierM(), 0, 0.075, 0, 0.017); beamBlade(g, 0x60ff90, 0.28, 0.09, 0, 0, 0.009); },
  thermal(g) { hiltT(g, 0xff7020, 0.11); add(g, blade(0.86, 0.06, 0.008, tierM()), tierM()); const e = add(g, blade(0.84, 0.026, 0.02, tierM()), glowMat(0xff5a14, 3)); e.scale.z = 0.55; },
  plasmaglaive(g) { const k = maker(g); k.c(0.018, 1.7, met(0x2a2e34), 0, 0.45, 0); k.c(0.03, 0.12, tierM(), 0, 1.28, 0); const p = beamBlade(g, 0xc060ff, 0.5, 1.33, 0, 0.12, 0.016); p.scale.x = 1.8; },
  gravhammer(g) { const k = maker(g); k.c(0.022, 1.1, met(0x2a2e34), 0, 0.35, 0); R(g, 0.34, 0.18, 0.18, tierM(), 0, 0.95, 0); for (const s of [-1, 1]) { k.b(0.03, 0.2, 0.2, met(0x22262c), s * 0.14, 0.95, 0); add(g, new THREE.CylinderGeometry(0.06, 0.06, 0.012, 20), glowMat(0x9050ff, 4), s * 0.178, 0.95, 0, 0, 0, Math.PI / 2); } add(g, new THREE.TorusGeometry(0.12, 0.012, 8, 28), glowMat(0x9050ff, 3), 0, 0.95, 0, Math.PI / 2, 0, 0); },
  chainsword(g) { hiltT(g, 0xffc020, 0.1); R(g, 0.07, 0.16, 0.06, km('yel', () => new THREE.MeshStandardMaterial({ color: 0xc88a10, roughness: 0.5 })), 0, 0.2, 0); R(g, 0.045, 0.62, 0.02, tierM(), 0, 0.56, 0); for (let i = 0; i < 26; i++) { const s = i % 2 ? 1 : -1; add(g, new THREE.ConeGeometry(0.012, 0.028, 4), met(0x9aa0a6), s * 0.034, 0.27 + Math.floor(i / 2) * 0.047, 0, 0, 0, -s * 1.4); } },
  stunbaton(g) { const k = maker(g); k.c(0.018, 0.2, poly(), 0, 0, 0); k.c(0.014, 0.42, met(0x15171a), 0, 0.3, 0); for (let i = 0; i < 4; i++) add(g, new THREE.TorusGeometry(0.016, 0.004, 6, 16), glowMat(0x70c0ff, 4), 0, 0.33 + i * 0.05, 0, Math.PI / 2, 0, 0); k.c(0.028, 0.012, tierM(), 0, 0.105, 0); },
};
export const TECH_SHAPES = Object.keys(T);
export function techBlade(shape) { const g = new THREE.Group(); T[shape]?.(g); g.userData.tech = shape; return g; }
export const newModel = m => m?.startsWith('gun:') ? gunModel(m.slice(4)) : T[m] ? techBlade(m) : null;
