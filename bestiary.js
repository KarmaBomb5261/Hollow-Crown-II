// Enemy roster: 38 creatures drawn from world mythology, with stats, abilities and models.
import * as THREE from 'three';
import { mat } from './engine.js';
import { gunModel } from './guns.js';
import * as M from './models.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { vehicleModel } from './mods.js';
const rbox = (w, h, d) => new RoundedBoxGeometry(w, h, d, 4, Math.min(w, h, d) * 0.28);
const { add, sph, cap, cone, cyl, lathe, curve, glow, eyes, quadruped, humanoid, humanHead, muzzleHead, wightBody, taperTube } = M;
const DS = THREE.DoubleSide;

// ---------- part builders ----------
function featherWings(parent, x, y, z, span, colors, parts) {
  const wings = [];
  for (const s of [-1, 1]) {
    const w = new THREE.Group(); w.position.set(s * x, y, z); parent.add(w);
    // a feathered wing: the arm along the leading edge, coverts over it, and long flight feathers fanned back from it
    const tip = new THREE.Vector3(s * span * 0.95, span * 0.28, -0.04 * span), fm = colors.map(c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.75, side: DS }));
    add(w, taperTube(curve([[0, 0, 0], [s * span * 0.4, span * 0.2, 0.02 * span], [tip.x, tip.y, tip.z]]), 12, 0.06 * span, 0.02 * span, 8), fm[0]);
    const Z = new THREE.Vector3(0, 0, 1);
    for (let i = 0; i < 12; i++) { const t = 0.12 + 0.88 * i / 11, base = tip.clone().multiplyScalar(t), dir = new THREE.Vector3(s * (0.15 + 0.55 * t * t), -0.05, -1).normalize(), L = span * (0.32 + 0.42 * t);
      const f = add(w, sph(1, 10, 6), fm[i % 2 ? 1 : 0], base.clone().addScaledVector(dir, L * 0.5).toArray()); f.quaternion.setFromUnitVectors(Z, dir); f.scale.set(0.065 * span, 0.008 * span, L * 0.5); }
    for (let i = 0; i < 7; i++) { const t = 0.1 + 0.8 * i / 6, base = tip.clone().multiplyScalar(t), dir = new THREE.Vector3(s * 0.2 * t, 0, -1).normalize(), L = span * 0.22;
      const f = add(w, sph(1, 8, 6), fm[2 % fm.length], base.clone().addScaledVector(dir, L * 0.45).setY(base.y + 0.012 * span).toArray()); f.quaternion.setFromUnitVectors(Z, dir); f.scale.set(0.08 * span, 0.012 * span, L * 0.5); }
    wings.push(w);
  }
  if (parts) parts.wings = wings;
  return wings;
}
function batWings(parent, x, y, z, span, color, parts) {
  const m = mat('skin', color, { side: DS, r: 0.6 }), bone = mat('skin', color, { r: 0.6 }), wings = [];
  for (const s of [-1, 1]) {
    const w = new THREE.Group(); w.position.set(s * x, y, z); parent.add(w);
    const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(span, span * 0.35); sh.lineTo(span * 0.9, -span * 0.15); sh.lineTo(span * 0.6, -span * 0.05); sh.lineTo(span * 0.55, -span * 0.4); sh.lineTo(span * 0.3, -span * 0.15); sh.lineTo(0, -span * 0.3); sh.lineTo(0, 0);
    const mem = add(w, new THREE.ShapeGeometry(sh), m, [0, 0, 0], [Math.PI / 2, 0, 0], [s, 1, 1]);
    add(w, taperTube(curve([[0, 0, 0], [s * span * 0.5, 0.05, -span * 0.18], [s * span, 0, -span * 0.35]]), 10, 0.05 * span, 0.01, 6), bone);
    wings.push(w);
  }
  if (parts) parts.wings = wings;
  return wings;
}
function snakeTail(parent, from, len, r, m, headColor) {
  const p = from, pts = [[p[0], p[1], p[2]], [p[0], p[1] + 0.1, p[2] - len * 0.4], [p[0] + 0.1, p[1] + len * 0.35, p[2] - len * 0.75], [p[0], p[1] + len * 0.55, p[2] - len * 0.6]];
  add(parent, taperTube(curve(pts), 30, r, r * 0.5, 10), m);
  const h = add(parent, sph(r * 1.4, 12, 10), m, pts[3], [0, 0, 0], [0.8, 0.7, 1.3]);
  eyes(parent, pts[3][1] + r * 0.4, pts[3][2] + r * 1.1, r * 0.6, glow(headColor ?? 0xffd020, 2), r * 0.25);
}
function horns(parent, kind, m, y = 0.13, scale = 1) {
  for (const s of [-1, 1]) {
    let pts;
    if (kind === 'goat') pts = [[s * 0.05, y, 0], [s * 0.08, y + 0.12, -0.08], [s * 0.12, y + 0.08, -0.2], [s * 0.15, y - 0.05, -0.15]];
    else if (kind === 'bull') pts = [[s * 0.09, y, 0], [s * 0.22, y + 0.04, 0.02], [s * 0.3, y + 0.15, 0.08], [s * 0.28, y + 0.26, 0.15]];
    else if (kind === 'antler') pts = [[s * 0.06, y, 0], [s * 0.18, y + 0.18, -0.04], [s * 0.3, y + 0.38, 0], [s * 0.34, y + 0.55, 0.06]];
    else pts = [[s * 0.06, y, 0.02], [s * 0.09, y + 0.1, 0.04], [s * 0.08, y + 0.2, 0]];
    add(parent, taperTube(curve(pts.map(p => p.map(v => v * scale))), 14, 0.035 * scale, 0.004, 8), m);
    if (kind === 'antler') for (let k = 0; k < 2; k++) add(parent, taperTube(curve([[s * (0.18 + k * 0.08), y + 0.2 + k * 0.15, -0.03], [s * (0.24 + k * 0.08), y + 0.32 + k * 0.15, 0.05], [s * (0.26 + k * 0.08), y + 0.42 + k * 0.15, 0.12]].map(p => p.map(v => v * scale))), 8, 0.02 * scale, 0.003, 6), m);
  }
}
function horse(o) {
  const g = new THREE.Group(), c = o.coat, parts = { legs: [] };
  const tg = M.beastTrunk(o.noNeck ? 'horsebody' : 'horse');
  if (tg) add(g, tg, c);
  else { add(g, cap(0.33, 1.0), c, [0, 1.35, 0], [Math.PI / 2, 0, 0]); add(g, sph(0.38, 18, 14), c, [0, 1.42, 0.55]); add(g, sph(0.36, 18, 14), c, [0, 1.4, -0.55]); add(g, cap(0.17, 0.62), c, [0, 1.85, 0.88], [-0.6, 0, 0]); }
  const head = new THREE.Group(); head.position.set(0, 2.18, 1.16); g.add(head); parts.head = head;
  const hg = M.beastTrunk('horsehead');
  if (hg) { add(head, hg, c); for (const s of [-1, 1]) add(head, sph(0.012, 8, 6), mat('stone', 0x0a0806, { r: 0.4 }), [s * 0.035, -0.34, 0.365]); }
  else { add(head, sph(0.15, 16, 12), c, [0, 0, 0], [0, 0, 0], [0.9, 1, 1.1]); add(head, cap(0.1, 0.35), c, [0, -0.15, 0.2], [0.75, 0, 0]); }
  for (const s of [-1, 1]) add(head, taperTube(curve([[s * 0.05, 0.1, -0.05], [s * 0.065, 0.17, -0.04], [s * 0.06, 0.23, -0.02]]), 8, 0.032, 0.004, 8), c); // ears
  eyes(head, 0.02, 0.1, 0.1, o.eye ?? new THREE.MeshStandardMaterial({ color: 0x111111 }), 0.025);
  if (!o.noNeck) { const crest = []; for (let i = 0; i <= 10; i++) { const t = i / 10; crest.push([0, 2.16 - t * 0.42 - t * t * 0.02, 1.02 - t * 0.44]); }
    for (const sd of [-1, 1]) { const mn = M.maneStrip(crest, 0.3, o.mane, sd); mn.userData.mane = 1; g.add(mn); }
    const fl = M.maneStrip([[0, 2.2, 1.08], [0, 2.17, 1.14], [0, 2.12, 1.2]], 0.16, o.mane, 0); fl.userData.mane = 1; g.add(fl); }
  for (const [x, z] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) {
    const leg = new THREE.Group(); leg.position.set(x * 0.18, 1.2, z * 0.62); g.add(leg); parts.legs.push(leg);
    add(leg, cap(0.1, 0.42), c, [0, -0.28, 0]); add(leg, cap(0.055, 0.5), c, [0, -0.78, 0.02]);
    add(leg, cyl(0.07, 0.08, 0.1, 10), o.hoof ?? mat('stone', 0x1a1612), [0, -1.12, 0.02]);
  }
  add(g, taperTube(curve([[0, 1.5, -0.88], [0, 1.25, -1.05], [0, 0.85, -1.08]]), 12, 0.1, 0.05, 8), o.mane);
  g.userData.parts = parts; return g;
}
function spider(o) {
  const g = new THREE.Group(), m = o.body, parts = { legs: [] };
  add(g, sph(0.6, 20, 16), o.abdomen ?? m, [0, 1.0, -0.75], [0, 0, 0], [1, 0.85, 1.25]);
  add(g, sph(0.38, 18, 14), m, [0, 0.92, 0.15]);
  for (let i = 0; i < 8; i++) add(g, sph(0.035, 8, 6), glow(o.eye ?? 0xff2030, 3), [(i % 4 - 1.5) * 0.08, 1.02 + Math.floor(i / 4) * 0.08, 0.48]);
  for (const s of [-1, 1]) add(g, cone(0.04, 0.2, 6), mat('stone', 0x101010), [s * 0.08, 0.75, 0.48], [Math.PI - 0.3, 0, 0]);
  for (let i = 0; i < 4; i++) for (const s of [-1, 1]) {
    const leg = new THREE.Group(); leg.position.set(s * 0.25, 0.95, 0.3 - i * 0.2); g.add(leg); parts.legs.push(leg);
    add(leg, taperTube(curve([[0, 0, 0], [s * 0.7, 0.7, 0.35 - i * 0.25], [s * 1.25, 0.2, 0.55 - i * 0.4], [s * 1.5, -0.95, 0.65 - i * 0.5]]), 20, 0.06, 0.015, 6), m);
  }
  g.userData.parts = parts; return g;
}
function skeleton(o) {
  const bone = mat('stone', o.color ?? 0xe0d8c0, { r: 0.55, bump: 2 }), g = new THREE.Group(), parts = {};
  const b = new THREE.Group(); g.add(b);
  for (const s of [-1, 1]) { const leg = new THREE.Group(); leg.position.set(s * 0.12, 0.92, 0); b.add(leg); add(leg, cap(0.03, 0.4), bone, [0, -0.22, 0]); add(leg, cap(0.025, 0.4), bone, [0, -0.66, 0]); add(leg, new THREE.BoxGeometry(0.08, 0.04, 0.2), bone, [0, -0.9, 0.05]); parts[s < 0 ? 'legL' : 'legR'] = leg; }
  add(b, sph(0.13, 12, 8), bone, [0, 0.95, 0], [0, 0, 0], [1.3, 0.6, 0.8]);
  add(b, cyl(0.03, 0.03, 0.6, 6), bone, [0, 1.25, -0.05]);
  for (let i = 0; i < 5; i++) add(b, new THREE.TorusGeometry(0.15 - i * 0.008, 0.016, 5, 14, Math.PI * 1.3), bone, [0, 1.2 + i * 0.07, 0], [Math.PI / 2, 0, -Math.PI * 0.15]);
  for (const s of [-1, 1]) { const arm = new THREE.Group(); arm.position.set(s * 0.2, 1.48, 0); b.add(arm); add(arm, cap(0.025, 0.28), bone, [0, -0.17, 0]); add(arm, cap(0.02, 0.26), bone, [0, -0.47, 0.02]); add(arm, sph(0.04, 8, 6), bone, [0, -0.64, 0.03]); parts[s < 0 ? 'armL' : 'armR'] = arm; }
  const head = new THREE.Group(); head.position.set(0, 1.62, 0); b.add(head); parts.head = head;
  add(head, sph(0.11, 16, 12), bone, [0, 0.1, 0], [0, 0, 0], [0.95, 1.1, 1.05]);
  add(head, new THREE.BoxGeometry(0.12, 0.05, 0.1), bone, [0, 0.0, 0.05]);
  for (const s of [-1, 1]) add(head, sph(0.03, 8, 6), new THREE.MeshBasicMaterial({ color: 0x000000 }), [s * 0.04, 0.11, 0.09]);
  eyes(head, 0.11, 0.1, 0.04, glow(o.eye ?? 0xff4020, 4), 0.012);
  g.userData.parts = parts; return g;
}
function spirit(o) {
  const g = new THREE.Group(), parts = {}, c = new THREE.Color(o.color);
  const robe = new THREE.MeshStandardMaterial({ color: o.color, emissive: o.color, emissiveIntensity: (o.glow ?? 0.6) * 0.7, transparent: true, opacity: 0.85, side: DS, depthWrite: false, roughness: 0.75, vertexColors: true });
  const body = add(g, M.robeGeo({ seed: (o.color % 97) / 9, rag: 0.24, flare: 1.15 }), robe); M.drift(g, body, 1.5); const cloth = robe.clone(); cloth.vertexColors = false;
  const head = new THREE.Group(); head.position.set(0, 1.6, 0); g.add(head); parts.head = head;
  const hc = typeof o.hair === 'number' ? o.hair : c.clone().lerp(new THREE.Color(0xffffff), 0.35).getHex();
  if (o.hair) { add(head, sph(0.105, 18, 14), cloth, [0, 0.06, 0], [0, 0, 0], [0.88, 1.15, 1]);
    for (let i = 0; i < 11; i++) { const a = -1.3 + i * 0.26; add(head, taperTube(curve([[Math.sin(a) * 0.1, 0.15, -0.04], [Math.sin(a) * 0.19, 0.02, -0.2], [Math.sin(a) * 0.24, -0.45, -0.33 + Math.cos(i) * 0.04], [Math.sin(a) * 0.3, -0.95, -0.26]]), 16, 0.028, 0.003, 6), new THREE.MeshStandardMaterial({ color: hc, emissive: hc, emissiveIntensity: 0.3, transparent: true, opacity: 0.75, depthWrite: false })); } }
  else { // a deep cowl with darkness where the face should be
    add(head, sph(0.09, 16, 12), new THREE.MeshStandardMaterial({ color: 0x050508, roughness: 1 }), [0, 0.04, -0.03], [0, 0, 0], [0.85, 1.05, 0.85]);
    add(head, M.cowlGeo(0.85, 1.25, 2), cloth, [0, 0.05, -0.02], [0.18, 0, 0], [0.16, 0.17, 0.18]); }
  eyes(head, 0.1, 0.09, o.hair ? 0.04 : 0.035, glow(o.eye ?? 0xffffff, 4), 0.016);
  if (o.hair) { const dk = new THREE.MeshBasicMaterial({ color: 0x0a0a12, transparent: true, opacity: 0.55, depthWrite: false }); for (const s of [-1, 1]) add(head, sph(0.024, 10, 8), dk, [s * 0.035, 0.088, 0.075], [0, 0, 0], [1.1, 0.8, 0.5]); add(head, sph(0.018, 10, 8), dk, [0, 0.0, 0.088], [0, 0, 0], [1.3, 0.7, 0.4]); } // hollow sockets and an open mouth
  for (const s of [-1, 1]) { const arm = new THREE.Group(); arm.position.set(s * 0.19, 1.4, 0); g.add(arm);
    add(arm, taperTube(curve([[0, 0.02, 0], [s * 0.05, -0.2, 0.02], [s * 0.04, -0.42, 0.05]]), 12, 0.055, 0.1, 10, t => 0.05 + t * t * 0.06), cloth); // a sleeve that widens to the cuff
    const hand = new THREE.Group(); hand.position.set(s * 0.04, -0.47, 0.05); arm.add(hand); const hm = new THREE.MeshStandardMaterial({ color: c.clone().lerp(new THREE.Color(0xffffff), 0.4), emissive: o.color, emissiveIntensity: 0.5, transparent: true, opacity: 0.7, depthWrite: false });
    add(hand, sph(0.03, 10, 8), hm, [0, 0, 0], [0, 0, 0], [0.8, 1.1, 0.5]);
    for (let f = 0; f < 4; f++) { const fx = (f - 1.5) * 0.013; add(hand, taperTube(curve([[fx, -0.02, 0], [fx * 1.3, -0.07, 0.012], [fx * 1.5, -0.11, 0.03]]), 6, 0.007, 0.002, 5), hm); }
    parts[s < 0 ? 'armL' : 'armR'] = arm; }
  g.userData.parts = parts; return g;
}
function snakeBody(o) {
  const g = new THREE.Group(), m = o.skin, L = o.len ?? 1;
  const pts = [[0, 0.86 * L, 0.71 * L], [0, 0.74 * L, 0.56 * L], [0, 0.5 * L, 0.1 * L], [0.35 * L, 0.25 * L, -0.4 * L], [-0.2 * L, 0.2 * L, -0.9 * L], [-0.6 * L, 0.2 * L, -0.3 * L], [-0.5 * L, 0.18 * L, 0.4 * L], [0.1 * L, 0.15 * L, 0.6 * L], [0.6 * L, 0.15 * L, 0.2 * L], [0.7 * L, 0.12 * L, -0.6 * L]];
  const body = add(g, taperTube(curve(pts), 110, 0.22 * L, 0.03 * L, 14, t => (0.04 + 0.2 * Math.pow(1 - t, 0.5)) * L * (0.5 + 0.5 * Math.min(1, t / 0.14) ** 0.7)), m); M.slither(g, body, L);
  const head = new THREE.Group(); head.position.set(0, 0.85 * L, 0.72 * L); g.add(head);
  add(head, sph(0.18 * L, 16, 12), m, [0, 0, 0.05 * L], [0, 0, 0], [0.9, 0.7, 1.4]);
  eyes(head, 0.06 * L, 0.2 * L, 0.09 * L, glow(o.eye ?? 0xffe040, 3), 0.025 * L);
  g.userData.parts = { head }; g.userData.head = head; return g;
}

// ---------- roster ----------
// dtype resist: multipliers by damage type (slash, blunt, pierce, hand, fire, frost, shock). behav flags drive the AI.
const R = {};
const def = (key, o) => (R[key] = { key, ...o });
const fur = (c, b = 4) => mat('fur', c, { bump: b });
const skin = (c, o = {}) => mat('skin', c, { r: 0.6, ...o });
const scales = c => mat('scales', c, { r: 0.4, bump: 2.5 });
const W = (w, armR = -0.4) => (m, p) => { const x = w(); x.position.set(0, -0.62, 0.04); x.rotation.x = Math.PI / 2; p.armR.add(x); };

// Beasts
def('fenwolf', { name: 'Fenwolf', myth: 'Norse: the brood of Fenrir', beast: true, hp: 45, dmg: 8, speed: 6.5, reach: 1.9, aggro: 24, xp: 20, behav: { pack: 1, fleeLow: 1 }, build: () => M.CREATURES.fenwolf.build() });
def('barghest', { name: 'Barghest', myth: 'English folklore: the black dog of the moors', beast: true, hp: 80, dmg: 13, speed: 6, reach: 2.1, aggro: 26, xp: 40, behav: { nocturnal: 1, charge: 1 }, build() {
  const g = quadruped({ fur: fur(0x141212, 5), ruff: fur(0x0a0a0a, 6), muzzle: fur(0x1a1818), eye: 0xff2010, fangs: true }); g.scale.setScalar(1.35);
  add(g, new THREE.TorusGeometry(0.2, 0.035, 6, 14), mat('metal', 0x5a5a5a, { m: 0.9 }), [0, 0.9, 0.48], [-0.6, 0, 0]); return g; } });
def('boar', { name: 'Kalydon Boar', myth: 'Greek: the boar Artemis sent to Kalydon', beast: true, hp: 70, dmg: 12, speed: 5.2, reach: 1.9, aggro: 18, xp: 30, behav: { charge: 1 }, build() {
  const f = fur(0x3a2a20, 6), g = quadruped({ fur: f, ruff: f, muzzle: skin(0x5a4038) }); g.scale.set(1.25, 0.95, 1.1);
  const h = g.userData.parts.head; h.position.y = 0.82; for (const s of [-1, 1]) add(h, taperTube(curve([[s * 0.05, -0.08, 0.22], [s * 0.1, -0.05, 0.3], [s * 0.11, 0.06, 0.3]]), 8, 0.025, 0.004, 6), mat('stone', 0xf0e8d8, { r: 0.4 }));
  for (let i = 0; i < 7; i++) add(g, cone(0.04, 0.18, 4), fur(0x2a1a14), [0, 1.0 - Math.abs(i - 2) * 0.02, 0.3 - i * 0.13]); return g; } });
def('goldenlion', { name: 'Golden Lion', myth: 'Greek: the Nemean lion whose hide turned blades', beast: true, hp: 150, dmg: 18, speed: 6, reach: 2.4, aggro: 24, xp: 90, resist: { slash: 0.3, pierce: 0.3 }, behav: { charge: 1 }, build() {
  const g = quadruped({ fur: fur(0xd8a040, 3), ruff: fur(0x9a5a1a, 7), muzzle: fur(0xe8c080), eye: 0xffd040 }); g.scale.setScalar(1.45);
  add(g.userData.parts.head, sph(0.22, 22, 16), fur(0x9a5a1a, 8), [0, -0.03, -0.07], [0, 0, 0], [1.05, 1.15, 0.85]); return g; } });
def('cusith', { name: 'C\u00fa Sith', myth: 'Scottish: the green faerie hound', beast: true, hp: 75, dmg: 12, speed: 7, reach: 2, aggro: 28, xp: 40, behav: { nocturnal: 1 }, build() {
  const g = quadruped({ fur: fur(0x2a5a3a, 7), ruff: fur(0x1f4a2e, 8), muzzle: fur(0x3a6a4a), eye: 0xb0ff80 }); g.scale.setScalar(1.5); return g; } });
def('griffin', { name: 'Griffin', myth: 'Greek and Persian: lion-eagle guardian of gold', beast: true, hp: 110, dmg: 15, speed: 6, reach: 2.4, aggro: 30, xp: 70, behav: { fly: 1, dive: 1 }, build() {
  const g = quadruped({ fur: fur(0xb89058, 3), ruff: fur(0xf0ece0, 5), muzzle: fur(0xf0ece0), eye: 0xffa020 }); g.scale.setScalar(1.4);
  const h = g.userData.parts.head; add(h, cone(0.07, 0.2, 8), mat('stone', 0xf0c040, { r: 0.4 }), [0, -0.02, 0.24], [Math.PI / 2 + 0.4, 0, 0]);
  featherWings(g, 0.2, 1.0, 0.25, 1.1, [0xb89058, 0x8a6a3a, 0xf0ece0], g.userData.parts); return g; } });
def('chimera', { name: 'Chimera', myth: 'Greek: lion, goat and serpent in one beast', beast: true, hp: 160, dmg: 17, speed: 5.5, reach: 2.4, aggro: 24, xp: 110, behav: { ranged: { color: 0xff6a20, speed: 18, dmg: 14, dtype: 'fire', cd: 3.5, range: 14 } }, build() {
  const g = quadruped({ fur: fur(0xc08a40, 3), ruff: fur(0x7a4a1a, 7), muzzle: fur(0xd8a860), eye: 0xff8020, fangs: true }); g.scale.setScalar(1.4);
  const goat = new THREE.Group(); goat.position.set(0, 1.12, -0.15); g.add(goat); add(goat, cap(0.07, 0.2), fur(0x8a8478), [0, 0, 0], [-0.4, 0, 0]); add(goat, sph(0.1, 12, 10), fur(0x8a8478), [0, 0.14, 0.08], [0, 0, 0], [0.8, 1, 1.3]); horns(goat, 'goat', mat('stone', 0x3a3430), 0.2, 1.2);
  g.children.filter(c => c.isMesh && c.geometry.type === 'BufferGeometry' && !c.geometry.parameters).forEach(c => (c.visible = false));
  snakeTail(g, [0, 0.82, -0.58], 0.9, 0.06, scales(0x3a6a3a)); return g; } });
def('hellhound', { name: 'Hellhound', myth: 'Greek: the brood of three-headed Kerberos', beast: true, hp: 130, dmg: 15, speed: 6.5, reach: 2.2, aggro: 26, xp: 90, resist: { fire: 0 }, behav: { ranged: { color: 0xff4a10, speed: 16, dmg: 12, dtype: 'fire', cd: 3, range: 12 } }, build() {
  const g = quadruped({ fur: fur(0x1a1210, 5), ruff: fur(0x3a1008, 7), muzzle: fur(0x2a1a14), eye: 0xff5010, fangs: true }); g.scale.setScalar(1.4);
  const h = g.userData.parts.head; for (const s of [-1, 1]) { const h2 = h.clone(); h2.position.x += s * 0.22; h2.position.y -= 0.05; h2.rotation.y = s * 0.35; g.add(h2); }
  for (let i = 0; i < 9; i++) add(g, cone(0.06, 0.3, 6), new THREE.MeshStandardMaterial({ color: 0xff6a20, emissive: 0xff4a10, emissiveIntensity: 2.5, transparent: true, opacity: 0.8 }), [0, 1.0 - i * 0.02, 0.4 - i * 0.12], [-0.3, 0, 0]); return g; } });
def('nue', { name: 'Nue', myth: 'Japanese: monkey face, tiger body, serpent tail', beast: true, hp: 100, dmg: 14, speed: 6, reach: 2.1, aggro: 24, xp: 70, behav: { nocturnal: 1, ranged: { color: 0x9fd0ff, speed: 30, dmg: 10, dtype: 'shock', cd: 4, range: 16 } }, build() {
  const g = quadruped({ fur: mat('tiger', 0xe09040), ruff: mat('tiger', 0xe09040), muzzle: skin(0xe0b090), eye: 0xffd020 }); g.scale.setScalar(1.3);
  const h = g.userData.parts.head; h.children.forEach(c => (c.visible = false)); add(h, sph(0.15, 16, 12), fur(0x6a4a2a), [0, 0, 0]); add(h, sph(0.1, 14, 10), skin(0xe0a088), [0, -0.02, 0.08], [0, 0, 0], [1, 1, 0.6]); eyes(h, 0.02, 0.15, 0.05, glow(0xffd020, 2), 0.02);
  snakeTail(g, [0, 0.8, -0.55], 0.9, 0.06, scales(0x2a3a2a)); return g; } });
def('kelpie', { name: 'Kelpie', myth: 'Scottish: the water-horse that drowns riders', beast: true, hp: 110, dmg: 15, speed: 7, reach: 2.4, aggro: 22, xp: 70, behav: { charge: 1, water: 1 }, build: () => horse({ coat: mat('scales', 0x1f4a50, { r: 0.3 }), mane: mat('fur', 0x2a7a3a, { bump: 4 }), eye: glow(0x60ffd0, 2) }) });

// Undead and spirits
def('wight', { name: "Vault-wight", myth: 'Norse: the draugr that guard their graves', undead: true, hp: 70, dmg: 12, speed: 3.6, reach: 2.1, aggro: 18, xp: 40, resist: { frost: 0.5, blunt: 1.3 }, build: () => M.CREATURES.wight.build() });
def('wightarcher', { name: "Vault Archer", myth: 'Norse: draugr who never put down the bow', undead: true, hp: 55, dmg: 10, speed: 3.4, reach: 2, aggro: 26, xp: 45, resist: { frost: 0.5, blunt: 1.3 }, behav: { ranged: { color: 0xd8d0b0, speed: 30, dmg: 11, dtype: 'pierce', cd: 2.4, range: 22, arrow: 1 }, keepAway: 10 }, build() {
  const g = wightBody({ weapon: () => { const b = M.bow(); b.rotation.z = Math.PI / 2; return b; } }); return g; } });
def('warden', { name: 'The Stationmaster', myth: "The first king’s guardian. Someone gave it a uniform and it has kept the trains on time ever since", undead: true, boss: true, hp: 320, dmg: 22, speed: 3.2, reach: 3.2, aggro: 26, xp: 250, resist: { frost: 0.3 }, behav: { summon: 1 }, build: () => M.CREATURES.warden.build() });
def('banshee', { name: 'Banshee', myth: 'Irish: the bean s\u00ed whose keening foretells death', undead: true, spirit: true, hp: 60, dmg: 14, speed: 4, reach: 2.2, aggro: 22, xp: 60, resist: { slash: 0.5, blunt: 0.5, pierce: 0.5, hand: 0.5 }, behav: { nocturnal: 1, float: 1.2, wail: 1 }, build: () => spirit({ color: 0xb8d8e8, hair: 0xe8f0f8, eye: 0x9ff0ff }) });
def('wildhunt', { name: 'Wild Hunt Rider', myth: 'Germanic: the ghostly hunt that rides the storm', undead: true, spirit: true, hp: 140, dmg: 18, speed: 7.5, reach: 2.8, aggro: 30, xp: 110, resist: { slash: 0.6, pierce: 0.6 }, behav: { nocturnal: 1, charge: 1 }, build() {
  const ghost = new THREE.MeshStandardMaterial({ color: 0x2a3a4a, emissive: 0x4a8aff, emissiveIntensity: 0.5, transparent: true, opacity: 0.8 });
  const g = horse({ coat: ghost, mane: glow(0x7ab8ff, 2), eye: glow(0x9fe0ff, 4) });
  const r = wightBody({ eye: 0x9fe0ff, weapon: M.spear }); r.position.set(0, 1.0, -0.05); const p = r.userData.parts; p.legL.rotation.x = -1.3; p.legR.rotation.x = -1.3; p.legL.rotation.z = -0.4; p.legR.rotation.z = 0.4;
  horns(p.head, 'antler', mat('stone', 0xd8d0b8), 0.18, 1.2); g.add(r); return g; } });
def('jiangshi', { name: 'Jiangshi', myth: 'Chinese: the hopping corpse', undead: true, hp: 80, dmg: 13, speed: 3.8, reach: 2, aggro: 18, xp: 50, behav: { nocturnal: 1, hop: 1 }, build() {
  const g = humanoid({ skin: skin(0x9aaa9a), cloth: mat('cloth', 0x1a2a5a), robe: true, robeMat: mat('cloth', 0x1a2a5a), leather: mat('cloth', 0xc0a040), hair: 0x111111, eyeMat: glow(0xd0ffd0, 2),
    extra: (b, p) => { p.armL.rotation.x = p.armR.rotation.x = -1.5; p.fixedArms = true; } });
  const h = g.userData.parts.head; add(h, cyl(0.12, 0.13, 0.1, 16), mat('cloth', 0x1a1a1a), [0, 0.24, 0]); add(h, cyl(0.17, 0.17, 0.015, 20), mat('cloth', 0x1a1a1a), [0, 0.2, 0]);
  add(h, new THREE.PlaneGeometry(0.07, 0.2), new THREE.MeshStandardMaterial({ color: 0xf0d040, side: DS }), [0, 0.06, 0.125]); return g; } });
def('strigoi', { name: 'Strigoi', myth: 'Romanian: the restless blood-drinking dead', undead: true, hp: 95, dmg: 14, speed: 5, reach: 2, aggro: 22, xp: 65, behav: { nocturnal: 1, drain: 0.5 }, build() {
  return humanoid({ skin: skin(0xd8d4d0, { r: 0.4 }), cloth: mat('cloth', 0x2a0a12), cloth2: mat('cloth', 0x1a1a1a), hairMat: mat('fur', 0x0a0a0a), longHair: true, eyeMat: glow(0xff1020, 3), claws: mat('stone', 0x2a2a2a), cloak: mat('cloth', 0x1a0a0e, { side: DS }), bulk: 0.9 }); } });
def('revenant', { name: 'Sahrun Revenant', myth: 'Egyptian: the embalmed dead denied the scales', undead: true, hp: 110, dmg: 15, speed: 3, reach: 2.1, aggro: 18, xp: 60, resist: { fire: 1.6 }, behav: { poison: 4 }, build() {
  const wrap = mat('stripes', 0xc8b890, { r: 0.9, bump: 3 });
  const g = humanoid({ skin: wrap, cloth: wrap, cloth2: wrap, leather: mat('metal', 0xd0a040, { m: 1, r: 0.3 }), hair: null, bare: true, eyeMat: glow(0x80ff60, 3), bulk: 0.85 });
  add(g.userData.parts.head, new THREE.TorusGeometry(0.13, 0.03, 6, 20), mat('metal', 0xd0a040, { m: 1, r: 0.3 }), [0, 0.05, 0], [Math.PI / 2, 0, 0]); return g; } });
def('gashadokuro', { name: 'Gashadokuro', myth: 'Japanese: a giant made of the bones of the starved', undead: true, hp: 260, dmg: 24, speed: 3, reach: 3.6, aggro: 26, xp: 180, resist: { blunt: 1.6, pierce: 0.5, slash: 0.8 }, behav: { nocturnal: 1 }, build() { const g = skeleton({ eye: 0xff3010 }); g.scale.setScalar(2.6); return g; } });
def('wisp', { name: 'Will-o\u2019-the-wisp', myth: 'European folklore: false lights that lead travellers astray', spirit: true, hp: 30, dmg: 6, speed: 5, reach: 1.6, aggro: 20, xp: 25, resist: { slash: 0.2, blunt: 0.2, pierce: 0.2, hand: 0.2 }, behav: { nocturnal: 1, float: 1.5, blink: 1, ranged: { color: 0x9fffd0, speed: 14, dmg: 6, dtype: 'shock', cd: 2.5, range: 12 } }, build() {
  const g = new THREE.Group(); add(g, sph(0.22, 14, 10), glow(0xa0ffe0, 5), [0, 1, 0]); add(g, sph(0.4, 14, 10), new THREE.MeshBasicMaterial({ color: 0x60ffc0, transparent: true, opacity: 0.25, blending: THREE.AdditiveBlending, depthWrite: false }), [0, 1, 0]); g.userData.parts = {}; return g; } });
def('rusalka', { name: 'Rusalka', myth: 'Slavic: the drowned maiden of the river', spirit: true, hp: 70, dmg: 12, speed: 4.5, reach: 2, aggro: 20, xp: 55, resist: { frost: 0.3, fire: 1.4 }, behav: { nocturnal: 1, water: 1, float: 0.3, ranged: { color: 0x80d0ff, speed: 18, dmg: 10, dtype: 'frost', cd: 3, range: 14, slow: 2 } }, build: () => spirit({ color: 0x9ad0c8, hair: 0x2a7a5a, eye: 0xc0fff0, glow: 0.3 }) });

// Giants and monstrous folk
def('oni', { name: 'Oni', myth: 'Japanese: horned ogres of the mountain passes', hp: 200, dmg: 22, speed: 4, reach: 3, aggro: 22, xp: 130, behav: { enrage: 1 }, build: () => M.CREATURES.oni.build() });
def('bull', { name: 'Labyrinth Bull', myth: 'Greek: the Minotaur of the labyrinth', hp: 220, dmg: 24, speed: 4.2, reach: 3, aggro: 24, xp: 150, behav: { charge: 1 }, build: () => M.CREATURES.bull.build() });
def('troll', { name: 'Troll', myth: 'Norse: hill-trolls that knit their wounds', hp: 170, dmg: 19, speed: 4, reach: 2.8, aggro: 20, xp: 110, resist: { fire: 1.8 }, behav: { regen: 4 }, build() {
  const s = skin(0x6a7a62, { bump: 3 }), moss = fur(0x4a6a2a, 5);
  const g = humanoid({ skin: s, cloth: s, cloth2: s, trousers: s, sleeve: s, bare: true, skirt: true, robeMat: mat('fur', 0x4a3a2a, { bump: 5 }), leather: mat('cloth', 0x3a2a1a), hairMat: moss, height: 1.6, bulk: 1.6, claws: mat('stone', 0x2a2a20),
    extra: (b, p) => { b.rotation.x = 0.25; add(p.head, cone(0.04, 0.16, 8), s, [0, 0.07, 0.17], [Math.PI / 2 - 0.3, 0, 0]); for (let i = 0; i < 6; i++) add(b, sph(0.07, 8, 6), moss, [Math.sin(i * 2) * 0.2, 1.3 + (i % 3) * 0.06, -0.15], [0, 0, 0], [1.3, 0.6, 1]); } });
  const c = M.club(); c.position.set(0, -0.62, 0.04); c.rotation.x = Math.PI / 2; g.userData.parts.armR.add(c); return g; } });
def('cyclops', { name: 'Cyclops', myth: 'Greek: the one-eyed giants who forged thunderbolts', hp: 230, dmg: 24, speed: 3.6, reach: 3.4, aggro: 28, xp: 150, behav: { ranged: { color: 0x7a7468, speed: 20, dmg: 20, dtype: 'blunt', cd: 4, range: 24, rock: 1 } }, build() {
  const s = skin(0xc89a78);
  return humanoid({ skin: s, height: 2.3, bulk: 1.6, cloth: mat('fur', 0x6a5a40, { bump: 4 }), cloth2: s, trousers: s, sleeve: s, bare: true, skirt: true, robeMat: mat('fur', 0x6a5a40), leather: mat('cloth', 0x3a2a1a),
    head: h => { add(h, sph(0.12, 18, 14), s, [0, 0.1, 0], [0, 0, 0], [1, 1.1, 1.05]); add(h, sph(0.068, 16, 12), new THREE.MeshStandardMaterial({ color: 0xf8f4e8, roughness: 0.2 }), [0, 0.12, 0.085]); add(h, sph(0.034, 12, 10), new THREE.MeshStandardMaterial({ color: 0x2a6a9a }), [0, 0.12, 0.142]); add(h, sph(0.016, 8, 6), new THREE.MeshStandardMaterial({ color: 0x050505 }), [0, 0.12, 0.17]); add(h, sph(0.1, 14, 8), s, [0, 0.2, 0.1], [0, 0, 0], [1, 0.35, 0.45]); add(h, sph(0.09, 14, 10), s, [0, 0.0, 0.04], [0, 0, 0], [1, 0.7, 1]); add(h, sph(0.12, 14, 10, ), mat('fur', 0x3a2a1a), [0, 0.15, -0.02], [0, 0, 0], [1.02, 0.8, 1.02]); },
    extra: (b, p) => { const c = M.club(); c.position.set(0, -0.62, 0.04); c.rotation.x = Math.PI / 2; p.armR.add(c); } }); } });
def('kappa', { name: 'Kappa', myth: 'Japanese: the river imp with a water-filled dish', hp: 55, dmg: 9, speed: 5, reach: 1.7, aggro: 18, xp: 35, behav: { water: 1, ranged: { color: 0x60a0ff, speed: 16, dmg: 7, dtype: 'frost', cd: 3, range: 12 } }, build() {
  const s = scales(0x5a8a3a);
  const g = humanoid({ skin: s, cloth: s, cloth2: s, trousers: s, sleeve: s, bare: true, height: 0.75, bulk: 1.1, hair: null, claws: mat('stone', 0x2a2a20),
    head: h => { add(h, sph(0.12, 16, 12), s, [0, 0.1, 0]); add(h, cone(0.05, 0.12, 8), mat('stone', 0xd8c040), [0, 0.07, 0.13], [Math.PI / 2, 0, 0]); add(h, cyl(0.07, 0.07, 0.02, 16), new THREE.MeshStandardMaterial({ color: 0x80c0ff, roughness: 0.05 }), [0, 0.22, 0]); for (let i = 0; i < 10; i++) { const a = i * 0.63; add(h, cone(0.015, 0.1, 4), mat('fur', 0x2a3a1a), [Math.cos(a) * 0.1, 0.2, Math.sin(a) * 0.1], [Math.sin(a) * 0.8, 0, -Math.cos(a) * 0.8]); } eyes(h, 0.13, 0.1, 0.05, glow(0xffe060, 1), 0.018); },
    extra: b => { const sh = add(b, new THREE.SphereGeometry(0.28, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat('stone', 0x4a5a2a, { bump: 4 }), [0, 1.2, -0.12], [-Math.PI / 2, 0, 0], [1, 0.9, 0.5]); } });
  return g; } });
def('satyr', { name: 'Satyr Raider', myth: 'Greek: goat-legged followers of the wild god', hp: 65, dmg: 11, speed: 5, reach: 2.6, aggro: 22, xp: 40, behav: { pack: 1 }, build() {
  const s = skin(0xc89070), f = fur(0x5a3a22, 6);
  const g = humanoid({ skin: s, legs: 'hoof', cloth: s, cloth2: f, trousers: f, sleeve: s, bare: true, hairMat: fur(0x2a1a10), beard: 0.08, leather: mat('cloth', 0x6a4a2a), extra: W(M.spear) });
  horns(g.userData.parts.head, 'goat', mat('stone', 0x4a4038), 0.18); return g; } });
def('harpy', { name: 'Harpy', myth: 'Greek: the snatchers, storm-winged spirits', hp: 55, dmg: 10, speed: 6, reach: 2, aggro: 26, xp: 45, behav: { fly: 1, dive: 1, pack: 1 }, build() {
  const g = bird({ hd: 'human', c: 0xb8a090, c2: 0x5a4a3a, hair: 0x1a1410, fly: 1 }, fur(0x5a4a3a, 4), glow(0xffd040, 2)); g.scale.setScalar(1.25); return g; } });
def('gorgon', { name: 'Gorgon', myth: 'Greek: Medusa\u2019s sisters, whose gaze turns flesh to stone', hp: 120, dmg: 14, speed: 4, reach: 2.2, aggro: 24, xp: 95, behav: { ranged: { color: 0x80ff60, speed: 40, dmg: 8, dtype: 'shock', cd: 4.5, range: 18, petrify: 3 } }, build() {
  const s = scales(0x6a8a5a);
  const g = humanoid({ skin: s, cloth: mat('cloth', 0x2a4a3a), robe: true, robeMat: mat('cloth', 0x2a4a3a), hair: null, eyeMat: glow(0xa0ff40, 3), leather: mat('metal', 0xd0a040, { m: 1, r: 0.3 }), extra: W(M.bow) });
  const h = g.userData.parts.head; for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 1.6 - 0.8 + Math.PI; add(h, taperTube(curve([[Math.sin(a) * 0.1, 0.2, Math.cos(a) * 0.1], [Math.sin(a) * 0.2, 0.25, Math.cos(a) * 0.2], [Math.sin(a) * 0.25, 0.12, Math.cos(a) * 0.25], [Math.sin(a) * 0.3, 0.18, Math.cos(a) * 0.32]]), 10, 0.022, 0.008, 6), scales(0x3a6a2a)); }
  return g; } });
def('lamia', { name: 'Lamia', myth: 'Greek: the serpent-bodied queen of Libya', hp: 110, dmg: 15, speed: 4.5, reach: 2.4, aggro: 22, xp: 85, behav: { poison: 5 }, build() {
  const s = scales(0x7a4a6a), sk = skin(0xe0c8b8);
  const g = humanoid({ skin: sk, legs: 'serpent', cloth: mat('cloth', 0x5a1a3a), leather: mat('metal', 0xd0a040, { m: 1, r: 0.3 }), bare: true, hairMat: fur(0x1a1012), longHair: true, eyeMat: glow(0xffd020, 2), claws: mat('stone', 0x2a1a20),
    extra: b => b.add(Object.assign(new THREE.Mesh(taperTube(curve([[0, 0.95, 0], [0, 0.6, 0.03], [0.02, 0.28, -0.05], [0.2, 0.12, -0.4], [0.5, 0.1, -0.2], [0.55, 0.09, 0.2], [0.2, 0.08, 0.5], [-0.3, 0.07, 0.4], [-0.5, 0.06, -0.1], [-0.3, 0.05, -0.6], [0.2, 0.05, -0.9]]), 100, 0.2, 0.015, 14), s), { castShadow: true })) });
  return g; } });
def('tengu', { name: 'Tengu', myth: 'Japanese: crow-winged swordsmen of the mountains', hp: 90, dmg: 15, speed: 6, reach: 2.4, aggro: 26, xp: 70, behav: { fly: 1, dive: 1 }, build() {
  const black = fur(0x111114, 3);
  const g = humanoid({ skin: black, cloth: mat('cloth', 0xe8e0d0), robe: true, robeMat: mat('cloth', 0x2a2a3a), leather: mat('cloth', 0xa02020), sleeve: mat('cloth', 0xe8e0d0), hair: null, eyeMat: glow(0xffd040, 2),
    head: h => { add(h, sph(0.11, 16, 12), black, [0, 0.1, 0]); add(h, cone(0.05, 0.2, 8), mat('stone', 0x2a2a2a, { r: 0.3 }), [0, 0.07, 0.18], [Math.PI / 2 + 0.2, 0, 0]); eyes(h, 0.12, 0.09, 0.05, glow(0xffd040, 2), 0.016); add(h, new THREE.BoxGeometry(0.08, 0.06, 0.08), mat('cloth', 0x111111), [0, 0.22, 0.03]); },
    extra: W(() => M.sword(1.0)) });
  featherWings(g, 0.18, 1.4, -0.1, 1.0, [0x111114, 0x22222a], g.userData.parts); return g; } });
def('golem', { name: 'Clay Golem', myth: 'Central European folklore: a guardian shaped from clay', hp: 240, dmg: 22, speed: 3, reach: 2.8, aggro: 18, xp: 140, resist: { slash: 0.4, pierce: 0.3, hand: 0.5, blunt: 1.4, shock: 0.6 }, build() {
  const clay = mat('stone', 0x8a6a4a, { bump: 4 }), g = new THREE.Group(), parts = {};
  add(g, rbox(1.1, 1.0, 0.7), clay, [0, 2.0, 0]); add(g, rbox(0.8, 0.5, 0.55), clay, [0, 1.3, 0]);
  add(g, new THREE.BoxGeometry(0.2, 0.25, 0.02), glow(0xffc040, 3), [0, 2.1, 0.36]);
  const head = new THREE.Group(); head.position.set(0, 2.6, 0.05); g.add(head); parts.head = head; add(head, rbox(0.42, 0.42, 0.4), clay, [0, 0.15, 0]); eyes(head, 0.18, 0.2, 0.1, glow(0xffc040, 3), 0.04);
  for (const s of [-1, 1]) { const leg = new THREE.Group(); leg.position.set(s * 0.28, 1.1, 0); g.add(leg); add(leg, rbox(0.38, 1.1, 0.42), clay, [0, -0.55, 0]); parts[s < 0 ? 'legL' : 'legR'] = leg;
    const arm = new THREE.Group(); arm.position.set(s * 0.75, 2.35, 0); g.add(arm); add(arm, rbox(0.34, 0.75, 0.36), clay, [0, -0.35, 0]); add(arm, rbox(0.4, 0.7, 0.42), clay, [0, -1.05, 0.05]); parts[s < 0 ? 'armL' : 'armR'] = arm; }
  g.userData.parts = parts; return g; } });

// Nature spirits, elementals, serpents
def('leshen', { name: 'Leshen', myth: 'Slavic: the leshy, lord of the deep forest', hp: 200, dmg: 18, speed: 3.6, reach: 3, aggro: 24, xp: 130, resist: { fire: 2, pierce: 0.6 }, behav: { root: 1, ranged: { color: 0x7ad040, speed: 14, dmg: 8, dtype: 'blunt', cd: 5, range: 16, slow: 3 } }, build: () => M.CREATURES.leshen.build() });
def('jorogumo', { name: 'Jor\u014dgumo', myth: 'Japanese: the binding bride, a spider in disguise', beast: true, hp: 110, dmg: 14, speed: 5.5, reach: 2.4, aggro: 22, xp: 80, behav: { poison: 5, ranged: { color: 0xf0f0f0, speed: 18, dmg: 4, dtype: 'hand', cd: 4, range: 14, slow: 3 } }, build: () => spider({ body: fur(0x1a1a1a, 5), abdomen: mat('tiger', 0xe0b020), eye: 0xff3020 }) });
def('ifrit', { name: 'Brass Ifrit', myth: 'Arabian: the jinn of smokeless fire', hp: 180, dmg: 18, speed: 4, reach: 2.6, aggro: 26, xp: 140, resist: { fire: 0, frost: 1.8 }, behav: { float: 0.4, blink: 1, ranged: { color: 0xff7a20, speed: 22, dmg: 16, dtype: 'fire', cd: 2.5, range: 18 } }, build: () => M.CREATURES.ifrit.build() });
def('basilisk', { name: 'Basilisk', myth: 'European bestiaries: the crowned king of serpents', beast: true, hp: 140, dmg: 16, speed: 4.5, reach: 2.4, aggro: 22, xp: 100, behav: { poison: 5, ranged: { color: 0xb0ff40, speed: 40, dmg: 6, dtype: 'shock', cd: 5, range: 16, petrify: 3 } }, build() {
  const g = snakeBody({ skin: scales(0x5a6a2a), len: 2.2, eye: 0xf0ff40 }); const h = g.userData.head;
  for (let i = 0; i < 7; i++) add(h, cone(0.05, 0.3, 5), mat('stone', 0xd02a2a), [(i - 3) * 0.06, 0.35, -0.05], [-0.2, 0, (i - 3) * 0.2]); return g; } });
def('lindworm', { name: 'Lindworm', myth: 'Norse and Germanic: the venomous wingless dragon', beast: true, hp: 280, dmg: 24, speed: 4, reach: 3.4, aggro: 28, xp: 200, resist: { fire: 0.6 }, behav: { poison: 6, ranged: { color: 0x9aff30, speed: 16, dmg: 14, dtype: 'hand', cd: 4, range: 18, poison: 4 } }, build() {
  const g = snakeBody({ skin: scales(0x3a2a4a), len: 3.6, eye: 0xff6020 }); const h = g.userData.head;
  horns(h, 'bull', mat('stone', 0xd8d0c0), 0.1, 1.8);
  for (const s of [-1, 1]) add(g, taperTube(curve([[s * 0.3, 1.9, 1.4], [s * 0.8, 1.2, 1.7], [s * 0.7, 0.0, 1.9]]), 12, 0.16, 0.06, 8), scales(0x3a2a4a)); return g; } });
def('coatl', { name: 'Coatl', myth: 'Mesoamerican: the feathered serpent of wind', beast: true, peaceful: true, hp: 300, dmg: 20, speed: 4, reach: 3, aggro: 0, xp: 0, behav: { float: 0.2 }, build: () => M.CREATURES.coatl.build() });


// Mortal foes of the wider world, and the serpent at the bottom of the Underriver.
const hood = (h, c) => { const f = h.userData.fit?.skull, m = mat('cloth', c, { side: DS });
  if (!f) return add(h, new THREE.SphereGeometry(0.14, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.6), m, [0, 0.03, -0.01], [0, 0, 0], [1.05, 1.1, 1.15]);
  // a hood fitted to the head: drawn over the crown and back, its rim framing the face
  const R = Math.max(f.hw, f.hd) * 1.1, y = f.brow + (f.top - f.brow) * 0.22;
  return add(h, M.cowlGeo(0.95, 1, 3), m, [f.c.x, y - 0.012, f.c.z - 0.004], [0.05, 0, 0], [R * 1.04, R * 1.1, R * 1.12]); };
// Someone off the street: a dressed city body with something in their hands. Guns hang along the forearm, so a raised arm aims them.
const street = (look, w, gun) => { const g = M.buildRace(look.race || 'midfolk', { gender: 'm', hairStyle: 'short', hairColor: 0x1a1410, ...look }), p = g.userData.parts; if (w) { const x = w(); x.position.set(0, -0.62, gun ? 0.02 : 0.04); x.rotation.x = gun ? Math.PI : Math.PI / 2; x.userData.gunMount = !!gun; p.armR.add(x); } return g; };
const mask = (g, c) => { const h = g.userData.parts.head, f = h.userData.fit?.skull; if (f) add(h, new THREE.SphereGeometry(1, 18, 10, -0.2, Math.PI + 0.4, Math.PI * 0.5, Math.PI * 0.34), mat('cloth', c, { side: DS }), [f.c.x, f.brow - 0.02, f.c.z + 0.006], [0.1, 0, 0], [f.hw * 1.08, f.hw * 1.35, f.hd * 1.12]); return g; };
const plates = (g, c = 0x20242a) => { M.dress(g, [{ slot: 'chest', heavy: true, color: c }, { slot: 'helmet', heavy: true, color: c }, { slot: 'greaves', heavy: true, color: c }, { slot: 'boots', heavy: true, color: c }]); return g; };
const bullets = (o = {}) => ({ color: 0xffd070, speed: 38, dmg: 7, dtype: 'pierce', cd: 2.2, range: 28, bullet: 1, ...o });
def('bandit', { name: 'Ganger', myth: 'Every block in Aurenth has its toll-takers', human: true, hp: 60, dmg: 10, speed: 4.4, reach: 2.2, aggro: 24, xp: 35, behav: { pack: 1 }, build: () => mask(street({ skin: 0xc8946a, cloth: 0x7a2a22, cloth2: 0x1c1e24, wear: 'hoodie' }, M.mace), 0x14161a) });
def('banditarcher', { name: 'Ganger with a Pistol', myth: 'Every block in Aurenth has its toll-takers', human: true, gunner: 1, hp: 48, dmg: 8, speed: 4.2, reach: 2, aggro: 30, xp: 40, behav: { ranged: bullets({ dmg: 10, cd: 1.9, range: 26 }), keepAway: 12 }, build: () => mask(street({ skin: 0xd8a888, cloth: 0x2a4a3a, cloth2: 0x2a3a56, wear: 'jacket', hairColor: 0x6a3a1a }, () => gunModel('pistol'), 1), 0x7a2a22) });
def('marauder', { name: 'Crew Boss', myth: 'Wardens and soldiers who sold their oaths', human: true, hp: 150, dmg: 18, speed: 4, reach: 2.6, aggro: 24, xp: 90, resist: { slash: 0.85 }, build: () => street({ skin: 0xb07a58, cloth: 0x1c1c20, cloth2: 0x2c3038, wear: 'coat', hairColor: 0x8a3a1a, beard: 0.12 }, () => M.regionalWeapon('chainsword')) });
def('gunner', { name: 'Gang Gunner', myth: 'The syndicates arm anyone who can lift a trigger', human: true, gunner: 1, hp: 70, dmg: 9, speed: 4.4, reach: 2, aggro: 30, xp: 60, behav: { ranged: bullets({ dmg: 5.5, burst: 4, cd: 2.8, range: 24, spread: 0.07 }), keepAway: 10 }, build: () => mask(street({ skin: 0xa87850, cloth: 0xc08a20, cloth2: 0x1c1e24, wear: 'bomber' }, () => gunModel('smg'), 1), 0x20242a) });
def('enforcer', { name: 'Syndicate Enforcer', myth: 'Corporate muscle in borrowed riot plate', human: true, gunner: 1, hp: 190, dmg: 20, speed: 3.8, reach: 2.4, aggro: 26, xp: 120, resist: { pierce: 0.7, slash: 0.75 }, behav: { ranged: bullets({ dmg: 9, burst: 2, cd: 3, range: 14, spread: 0.12, color: 0xff9050 }) }, build: () => plates(street({ skin: 0x8a5a3c, cloth: 0x20242a, cloth2: 0x16181c, wear: 'police' }, () => gunModel('shotgun'), 1)) });
def('sharpshooter', { name: 'Rooftop Sniper', myth: 'Paid by the contract, patient by nature', human: true, gunner: 1, hp: 60, dmg: 8, speed: 4.2, reach: 2, aggro: 44, xp: 110, behav: { ranged: bullets({ dmg: 30, cd: 4.6, range: 44, speed: 39.5, color: 0xff5040 }), keepAway: 22 }, build: () => street({ gender: 'f', skin: 0xd8b090, cloth: 0x3a4030, cloth2: 0x2a2e26, wear: 'coat', hairStyle: 'long', hairColor: 0x2a1a10 }, () => gunModel('sniper'), 1) });
def('roguemage', { name: 'Rogue Technomancer', myth: 'Expelled from the Grid Colleges, and proud of it', human: true, hp: 90, dmg: 9, speed: 4, reach: 2, aggro: 28, xp: 120, resist: { data: 0.5, chrono: 0.7 }, behav: { ranged: { color: 0x40ff90, speed: 24, dmg: 16, dtype: 'data', cd: 2.3, range: 24, slow: 0.6 }, keepAway: 12, blink: 1 }, build: () => street({ gender: 'f', skin: 0x6a4630, cloth: 0x1c4a3a, cloth2: 0x14161a, wear: 'hoodie', hairStyle: 'long', hairColor: 0x30e0a0 }, () => M.staff(0x40ff90)) });
// ---------- machines ----------
const mech = (c = 0x3a4048) => mat('metal', c, { m: 0.7, r: 0.45 });
def('hunterdrone', { name: 'Hunter Drone', myth: 'Built to patrol, and left running for too long', kit: 'orb', machine: true, gunner: 1, hp: 55, dmg: 7, speed: 5.6, reach: 1.6, aggro: 32, xp: 55, resist: { slash: 0.7, pierce: 0.9, shock: 1.6, fire: 0.8 }, behav: { fly: 1, ranged: { color: 0xff4050, speed: 34, dmg: 5, dtype: 'laser', cd: 2.3, range: 22, bullet: 1, burst: 3, spread: 0.06 }, keepAway: 9 }, build() {
  const g = new THREE.Group(), b = new THREE.Group(); g.add(b); const dk = mech(), gl = glow(0xff3040, 3); add(b, sph(0.3, 20, 14), dk, [0, 1.2, 0], [0, 0, 0], [1, 0.6, 1.3]); add(b, sph(0.09, 12, 10), gl, [0, 1.17, 0.36]); add(b, cyl(0.03, 0.03, 0.5, 8), mech(0x15181c), [0, 1.02, 0.25], [Math.PI / 2, 0, 0]);
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { add(b, new THREE.TorusGeometry(0.24, 0.02, 6, 22), dk, [x * 0.5, 1.32, z * 0.5], [Math.PI / 2, 0, 0]); add(b, cyl(0.22, 0.22, 0.012, 18), new THREE.MeshBasicMaterial({ color: 0x9ab0c0, transparent: true, opacity: 0.28, depthWrite: false }), [x * 0.5, 1.33, z * 0.5]); add(b, new THREE.BoxGeometry(0.45, 0.04, 0.05), dk, [x * 0.26, 1.27, z * 0.26], [0, -x * z * 0.78, 0]); }
  g.userData.parts = { body: b }; return g; } });
def('runner', { name: 'Getaway Car', myth: 'Not a creature. It runs like one', machine: true, kit: 'orb', hp: 170, dmg: 0, speed: 0, reach: 0, aggro: 0, xp: 60, peaceful: false, resist: { slash: 0.6, pierce: 0.8, hand: 0.2, shock: 1.5 }, build() { return vehicleModel('sedan', 0x3a1016); } });
def('turret', { name: 'Sentry Turret', myth: 'It was sold as crowd management', machine: true, kit: 'orb', gunner: 1, hp: 120, dmg: 9, speed: 0, reach: 0.5, aggro: 26, xp: 60, resist: { slash: 0.6, pierce: 0.7, hand: 0.3, blunt: 1.1, shock: 1.8, fire: 0.8 }, behav: { ranged: { color: 0xff8040, speed: 40, dmg: 5, dtype: 'pierce', cd: 2.6, range: 26, bullet: 1, burst: 4, spread: 0.05 } }, build() {
  const g = new THREE.Group(), b = new THREE.Group(), d = mech(0x1c2024), a = mech(0x4a5460); g.add(b); for (let i = 0; i < 3; i++) { const q = i * 2.094; add(b, cyl(0.04, 0.05, 1.1, 8), d, [Math.sin(q) * 0.28, 0.42, Math.cos(q) * 0.28], [Math.cos(q) * 0.5, 0, -Math.sin(q) * 0.5]); }
  add(b, cyl(0.14, 0.17, 0.3, 14), d, [0, 0.95, 0]); add(b, new THREE.BoxGeometry(0.42, 0.34, 0.6), a, [0, 1.24, 0]); add(b, new THREE.BoxGeometry(0.2, 0.26, 0.3), d, [0.32, 1.2, -0.02]); for (const x of [-0.09, 0.09]) add(b, cyl(0.035, 0.035, 0.6, 8), d, [x, 1.24, 0.55], [Math.PI / 2, 0, 0]); add(b, sph(0.06, 10, 8), glow(0xff3020, 3), [0, 1.36, 0.31]); g.userData.parts = { body: b }; return g; } });
def('riotwalker', { name: 'Riot Walker', myth: 'A two-ton peacekeeper that no longer takes orders', machine: true, kit: 'elem', hp: 330, dmg: 28, speed: 3.2, reach: 3, aggro: 28, xp: 220, resist: { slash: 0.5, pierce: 0.6, hand: 0.3, blunt: 1.2, shock: 1.7, frost: 0.7 }, behav: { ranged: { color: 0xffd070, speed: 38, dmg: 7, dtype: 'pierce', cd: 3.6, range: 24, bullet: 1, burst: 6, spread: 0.09 } }, build() {
  const g = new THREE.Group(), b = new THREE.Group(), p = { body: b }; g.add(b); const a = mech(0x4a5460), d = mech(0x1c2024), y = mat('metal', 0xc89020, { m: 0.4, r: 0.6 }), gl = glow(0xff5030, 3);
  add(b, new THREE.BoxGeometry(1.1, 0.9, 0.85), a, [0, 2.15, 0]); add(b, new THREE.BoxGeometry(1.14, 0.12, 0.9), y, [0, 1.82, 0]); add(b, new THREE.BoxGeometry(0.6, 0.35, 0.3), d, [0, 1.6, 0]); for (const s_ of [-1, 1]) add(b, new THREE.BoxGeometry(0.35, 0.5, 0.6), a, [s_ * 0.75, 2.35, 0], [0, 0, s_ * -0.12]);
  const h = new THREE.Group(); h.position.set(0, 2.6, 0.15); add(h, new THREE.BoxGeometry(0.5, 0.3, 0.45), d, [0, 0.12, 0]); add(h, new THREE.BoxGeometry(0.38, 0.07, 0.02), gl, [0, 0.14, 0.235]); b.add(h); p.head = h;
  for (const s_ of [-1, 1]) { const L = new THREE.Group(); L.position.set(s_ * 0.38, 1.5, 0); add(L, new THREE.BoxGeometry(0.28, 0.8, 0.34), a, [0, -0.35, 0.03]); add(L, cyl(0.17, 0.17, 0.32, 14), d, [0, -0.75, 0], [0, 0, Math.PI / 2]); add(L, new THREE.BoxGeometry(0.24, 0.65, 0.28), d, [0, -1.05, -0.02]); add(L, new THREE.BoxGeometry(0.36, 0.16, 0.62), a, [0, -1.42, 0.08]); g.add(L); p[s_ < 0 ? 'legL' : 'legR'] = L;
    const A = new THREE.Group(); A.position.set(s_ * 0.85, 2.35, 0.05); add(A, new THREE.BoxGeometry(0.26, 0.75, 0.28), d, [0, -0.3, 0]); add(A, new THREE.BoxGeometry(0.32, 0.65, 0.36), a, [0, -0.9, 0.04]); if (s_ > 0) for (let i = 0; i < 4; i++) add(A, cyl(0.035, 0.035, 0.5, 8), d, [Math.cos(i * 1.57) * 0.07, -1.4, 0.04 + Math.sin(i * 1.57) * 0.07]); else add(A, new THREE.BoxGeometry(0.4, 0.35, 0.42), y, [0, -1.35, 0.04]); b.add(A); p[s_ < 0 ? 'armL' : 'armR'] = A; }
  g.userData.parts = p; return g; } });
def('wireddead', { name: 'Wired Dead', myth: 'Somebody put old implants into older bones, and the bones got up', undead: true, kit: 'skel', hp: 95, dmg: 13, speed: 4.6, reach: 2.2, aggro: 24, xp: 75, resist: { pierce: 0.7, slash: 0.8, blunt: 1.3, shock: 1.5 }, behav: { pack: 1 }, build() {
  const g = R.wight.build(), p = g.userData.parts, gl = glow(0x40ff90, 3), dk = mech(0x23282e); if (p.head) { add(p.head, new THREE.BoxGeometry(0.05, 0.05, 0.06), dk, [0.06, 0.13, 0.08]); add(p.head, sph(0.018, 10, 8), gl, [0.06, 0.13, 0.115]); }
  if (p.armL) add(p.armL, cyl(0.055, 0.05, 0.3, 12), dk, [0, -0.42, 0]); if (p.body) { add(p.body, new THREE.BoxGeometry(0.16, 0.2, 0.06), dk, [0, 1.3, 0.13]); for (let i = 0; i < 3; i++) add(p.body, new THREE.BoxGeometry(0.1, 0.012, 0.01), gl, [0, 1.25 + i * 0.05, 0.165]); } return g; } });
def('glitchwraith', { name: 'Glitch Wraith', myth: 'A ghost that learned to live in the cables', spirit: true, kit: 'spirit', hp: 85, dmg: 14, speed: 4.8, reach: 2.2, aggro: 28, xp: 110, resist: { slash: 0.5, pierce: 0.45, blunt: 0.5, hand: 0.4, data: 0.5, shock: 1.4 }, behav: { float: 0.3, blink: 1, ranged: { color: 0xff40c0, speed: 20, dmg: 13, dtype: 'data', cd: 2.6, range: 20 } }, build() {
  const g = R.banshee.build(); g.traverse(o => { if (o.isMesh && o.material) { const f = m => { m = m.clone(); if (m.color) m.color.lerp(new THREE.Color(0x30e0ff), 0.55); if (m.emissive) { m.emissive = new THREE.Color(0xff30a0); m.emissiveIntensity = 0.35; } return m; }; o.material = Array.isArray(o.material) ? o.material.map(f) : f(o.material); } }); return g; } });
def('necromancer', { name: 'Necromancer', myth: 'Scholars who would not let the dead rest', human: true, hp: 80, dmg: 9, speed: 3.6, reach: 2, aggro: 28, xp: 80, behav: { ranged: { color: 0x7aff9a, speed: 18, dmg: 17, dtype: 'frost', cd: 2.6, range: 24 }, keepAway: 12 }, build() {
  const g = humanoid({ mh: true, skin: skin(0xc8b8a8), cloth: mat('cloth', 0x1a1a22), robe: true, robeMat: mat('cloth', 0x1a1a22), leather: mat('cloth', 0x5a1a2a), hair: 0x222222, eyeMat: glow(0x7aff9a, 2), extra: W(M.staff) });
  hood(g.userData.parts.head, 0x14141a); return g; } });
def('apeth', { name: 'The Coil', myth: 'Egyptian: a splinter of Apep, the serpent of chaos, that has learned to live on current', beast: true, boss: true, hp: 1800, dmg: 34, speed: 4.4, reach: 4.4, aggro: 40, xp: 1500, resist: { fire: 0.7, frost: 0.7 }, behav: { poison: 8, ranged: { color: 0xa040ff, speed: 18, dmg: 26, dtype: 'shock', cd: 3, range: 26 } }, build() {
  const g = snakeBody({ skin: scales(0x1a0a2a), len: 3.4, eye: 0xff2060 }); g.scale.setScalar(1.5); return g; } });

// ---------- Crownlight: the company that keeps the lights on ----------
def('collector', { name: 'Crownlight Collector', myth: 'Meter readers, of a sort. The gold stripe means your account is overdue', human: true, gunner: 1, hp: 85, dmg: 12, speed: 4.3, reach: 2.2, aggro: 28, xp: 80, resist: { shock: 0.4, energy: 0.6 }, behav: { ranged: { color: 0xffd860, speed: 30, dmg: 11, dtype: 'shock', cd: 2.4, range: 22, slow: 0.8 }, keepAway: 7 }, build: () => plates(street({ skin: 0xb08060, cloth: 0xe8e4da, cloth2: 0xc89a30, wear: 'jacket' }, () => gunModel('smg'), 1), 0xe0dccf) });
def('burnout', { name: 'Burnout', myth: 'What is left of a person after nine hundred years as a light bulb', undead: true, kit: 'skel', hp: 80, dmg: 14, speed: 5, reach: 2.2, aggro: 26, xp: 85, resist: { fire: 0.4, light: 0.3, shock: 0.5, frost: 1.5, dark: 1.4 }, behav: { pack: 1 }, build() {
  const g = R.wight.build(), hot = glow(0xffd890, 1.6), ash = mat('stone', 0x2a2624, { r: 0.9 }); let i = 0; g.traverse(o => { if (o.isMesh && !Array.isArray(o.material)) o.material = o.material.emissiveIntensity > 1 ? hot : (i++ % 4 === 0 ? hot : ash); }); return g; } });
def('adjuster', { name: 'The Adjuster', myth: 'On the books for longer than the building. Thirty-one claims settled', human: true, gunner: 1, boss: true, hp: 900, dmg: 32, speed: 4.6, reach: 2.6, aggro: 40, xp: 500, resist: { pierce: 0.8, dark: 0.6, data: 0.6 }, behav: { ranged: bullets({ dmg: 25, burst: 2, cd: 2.2, range: 34, color: 0xffe0a0 }), blink: 1, keepAway: 8 }, build: () => street({ skin: 0xd8ccc0, cloth: 0x2c3036, cloth2: 0x1a1c20, wear: 'coat', hairStyle: 'short', hairColor: 0xc8c4bc, height: 1.06, bulk: 0.9 }, () => gunModel('pistol'), 1) });
// The hero of the first story, three thousand years later: a person burning like the wire in a lamp, wearing the crown.
def('firstlight', { name: 'The First Light', myth: 'The Hero of the Hollow Crown, who went into the lamp first and never got out', undead: true, boss: true, hp: 1900, dmg: 44, speed: 4.4, reach: 4.2, aggro: 40, xp: 1500, resist: { light: 0.3, fire: 0.5, shock: 0.6, dark: 1.35, frost: 1.2 }, behav: { summon: 'burnout', ranged: { color: 0xffe0a0, speed: 19, dmg: 32, dtype: 'light', cd: 3, range: 26 } }, build() {
  const g = R.warden.build(), hot = glow(0xffd48a, 2.2), core = glow(0xfff4d8, 4), black = mat('metal', 0x2a2018, { m: 0.8, r: 0.35 }), gold = mat('metal', 0xd8a840, { m: 1, r: 0.25 }); let i = 0;
  g.traverse(o => { if (o.isLight) { o.color.set(0xffc060); o.intensity = 14; o.distance = 18; } if (!o.isMesh || Array.isArray(o.material)) return; const em = o.material.emissiveIntensity > 1 && o.material.emissive?.getHex(); o.material = em ? core : o.material.side === DS ? black : [black, hot, gold, black][i++ % 4]; });
  for (let k = 0; k < 3; k++) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.62 + k * 0.22, 0.014, 6, 48), k % 2 ? hot : core); t.position.set(0, 1.55, -0.12); t.rotation.set(0.3 * (k - 1), 0.5 * (k - 1), 0); g.add(t); }
  g.scale.multiplyScalar(1.25); return g; } });

// ---------- the wider bestiary: one builder for every kit in roster.js ----------
const hex = v => v;
function bodyMat(o, c) { // the creature's skin, by material token
  if (o.mat === 'stone') return mat('stone', c, { bump: 4 });
  if (o.mat === 'metal') return mat('metal', c, { m: 1, r: 0.35 });
  if (o.mat === 'wood') return mat('bark', c, { rep: 1, bump: 3 });
  if (o.wrap) return mat('stripes', c, { r: 0.9, bump: 3 });
  if (o.tiger) return mat('tiger', c);
  if (o.scaly) return scales(c);
  if (o.skinless) return skin(c, { r: 0.3, bump: 2 });
  if (o.fur) return fur(c, 4);
  return skin(c);
}
const goldM = () => mat('metal', 0xd0a040, { m: 1, r: 0.3 }), boneM = () => mat('stone', 0xe0d8c0, { r: 0.5 }), hornM = () => mat('stone', 0x3a3430, { r: 0.5 });
function crownOn(h, y = 0.22, r = 0.11) { add(h, new THREE.TorusGeometry(r, 0.018, 6, 22), goldM(), [0, y, 0], [Math.PI / 2, 0, 0]); for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; add(h, cone(0.018, 0.07, 4), goldM(), [Math.sin(a) * r, y + 0.04, Math.cos(a) * r]); } }
function tusks(h, y = 0.03, z = 0.12, l = 0.08) { for (const s of [-1, 1]) add(h, taperTube(curve([[s * 0.04, y, z], [s * 0.06, y - 0.01, z + l * 0.6], [s * 0.065, y + l * 0.6, z + l]]), 8, 0.016, 0.003, 6), boneM()); }
function trident() { const g = M.spear(); const m = mat('metal', 0xc8ccd2, { m: 0.9, r: 0.3 }); for (const s of [-1, 1]) { add(g, cone(0.03, 0.22, 4), m, [s * 0.09, 1.78, 0]); add(g, cyl(0.012, 0.012, 0.2, 6), m, [s * 0.045, 1.66, 0], [0, 0, Math.PI / 2]); } return g; }
function macu() { const g = new THREE.Group(), w = mat('bark', 0x5a3a22, { rep: 1 }), ob = new THREE.MeshPhysicalMaterial({ color: 0x14121a, roughness: 0.1, clearcoat: 1 });
  add(g, new THREE.BoxGeometry(0.03, 0.9, 0.1), w, [0, 0.45, 0]); for (let i = 0; i < 7; i++) for (const s of [-1, 1]) add(g, new THREE.OctahedronGeometry(0.03), ob, [0, 0.3 + i * 0.09, s * 0.055], [0, 0, 0], [0.4, 1, 1]); return g; }
// Each mythology's soldiers carry their own arms (models from models.js regionalWeapon).
const TRAD_W = { gr: { sword: 'leaf', spear: 'dory', axe: 'labrys' }, ro: { sword: 'gladius', spear: 'pilum', mace: 'morningstar' }, no: { sword: 'seax', axe: 'bearded', spear: 'atgeir' }, ce: { sword: 'latene', spear: 'leafspear', dagger: 'sgian' },
  sl: { sword: 'shashka', axe: 'bardiche', mace: 'flanged' }, eg: { sword: 'khopesh', axe: 'epsilon', staff: 'was', bow: 'recurve' }, me: { sword: 'sapara', mace: 'pearmace', spear: 'spearhead', bow: 'angular' }, ar: { sword: 'shamshir', axe: 'tabarzin', mace: 'gurz', dagger: 'khanjar' },
  jp: { sword: 'katana', spear: 'naginata', bow: 'yumi', club: 'kanabo', dagger: 'tanto' }, cn: { sword: 'dao', spear: 'guandao', dagger: 'jian' }, in: { sword: 'talwar', mace: 'gada', dagger: 'katar' }, ma: { sword: 'macuahuitl', spear: 'tepoz', dagger: 'tecpatl' } };
const WEAPON = { sword: () => M.sword(), spear: M.spear, mace: M.mace, bow: M.bow, axe: () => M.axe(), club: M.club, staff: () => M.staff(0xa0e0ff), dagger: M.dagger, trident, macu };
// heads for humanoid bodies
function headOf(kind, o, S, eyeM) {
  if (!kind || kind === 'human') return undefined;
  const fm = S, m2 = o.c2 != null ? fur(o.c2) : S;
  return (h, oo) => {
    const mz = (snout, earH, earR, jaw = true) => muzzleHead(h, { skin: fm, muzzle: m2, eyeMat: eyeM }, { snout, earH, earR, jaw });
    if (kind === 'wolf') mz(0.17, 0.12, 0.045);
    else if (kind === 'jackal') mz(0.21, 0.22, 0.05);
    else if (kind === 'cat' && o.sleek) mz(0.08, 0.13, 0.06); // a house cat's face with tall ears, no lion's mane
    else if (kind === 'cat') { mz(0.08, 0.07, 0.05); add(h, sph(0.15, 18, 14), m2, [0, 0.08, -0.06], [0, 0, 0], [1.1, 1.15, 0.8]); }
    else if (kind === 'bull') mz(0.12, 0.05, 0.04);
    else if (kind === 'horse') { mz(0.27, 0.09, 0.035); for (let i = 0; i < 6; i++) add(h, cone(0.04, 0.2, 5), fur(o.hair ?? 0x1a1410), [0, 0.2 - i * 0.07, -0.08 - i * 0.02], [-0.6, 0, 0]); }
    else if (kind === 'goat') { mz(0.13, 0.06, 0.05); add(h, cone(0.04, 0.12, 8), m2, [0, -0.02, 0.12], [Math.PI, 0, 0]); }
    else if (kind === 'boar') { mz(0.12, 0.08, 0.05); add(h, cyl(0.045, 0.045, 0.03, 12), skin(0x8a5a5a), [0, 0.085, 0.21], [Math.PI / 2, 0, 0]); tusks(h, 0.05, 0.15, 0.07); }
    else if (kind === 'bat') mz(0.07, 0.2, 0.09, false);
    else if (kind === 'croc') { add(h, sph(0.11, 18, 14), S, [0, 0.11, -0.02], [0, 0, 0], [1, 0.85, 1.1]); add(h, rbox(0.12, 0.05, 0.34), S, [0, 0.09, 0.2]); add(h, rbox(0.11, 0.04, 0.3), S, [0, 0.04, 0.18], [0.12, 0, 0]);
      for (let i = 0; i < 6; i++) for (const s of [-1, 1]) add(h, cone(0.008, 0.03, 4), boneM(), [s * 0.05, 0.06, 0.08 + i * 0.05], [Math.PI, 0, 0]); eyes(h, 0.17, 0.07, 0.05, eyeM, 0.018); }
    else if (kind === 'frog') { add(h, sph(0.14, 20, 14), S, [0, 0.08, 0.02], [0, 0, 0], [1.3, 0.75, 1.1]); for (const s of [-1, 1]) { add(h, sph(0.04, 12, 10), S, [s * 0.08, 0.15, 0.06]); add(h, sph(0.022, 10, 8), eyeM, [s * 0.085, 0.16, 0.09]); } }
    else if (kind === 'bird') { add(h, sph(0.11, 16, 12), m2, [0, 0.1, 0]); add(h, cone(0.045, 0.19, 8), mat('stone', 0x3a3020, { r: 0.35 }), [0, 0.07, 0.17], [Math.PI / 2 + 0.35, 0, 0]); eyes(h, 0.12, 0.08, 0.05, eyeM, 0.018); }
    else if (kind === 'snake') { add(h, sph(0.12, 16, 12), S, [0, 0.08, 0.04], [0, 0, 0], [0.9, 0.7, 1.5]); eyes(h, 0.12, 0.12, 0.06, eyeM, 0.02); }
    else if (kind === 'skull') { const bm = boneM(); add(h, sph(0.11, 16, 12), bm, [0, 0.1, 0], [0, 0, 0], [0.95, 1.1, 1.05]); add(h, new THREE.BoxGeometry(0.12, 0.05, 0.1), bm, [0, 0.0, 0.05]);
      for (const s of [-1, 1]) add(h, sph(0.03, 8, 6), new THREE.MeshBasicMaterial({ color: 0x000000 }), [s * 0.04, 0.11, 0.09]); eyes(h, 0.11, 0.1, 0.04, eyeM, 0.012); }
    else if (kind === 'faceless') { add(h, sph(0.115, 18, 14), S, [0, 0.1, 0], [0, 0, 0], [0.95, 1.15, 1.05]); }
    else if (kind === 'eye1') { add(h, sph(0.12, 18, 14), S, [0, 0.1, 0], [0, 0, 0], [1, 1.1, 1.05]); add(h, sph(0.05, 14, 10), new THREE.MeshStandardMaterial({ color: 0xf8f4e8, roughness: 0.2 }), [0, 0.12, 0.1]); add(h, sph(0.025, 10, 8), eyeM, [0, 0.12, 0.145]); }
    else if (kind === 'demon') { humanHead(h, { ...oo, eyeMat: eyeM }); tusks(h, 0.04, 0.07, 0.06); for (const s of [-1, 1]) add(h, cap(0.012, 0.05), S, [s * 0.04, 0.15, 0.1], [0, 0, Math.PI / 2 - s * 0.4]); }
  };
}
function unicorn(h, y = 0.2, z = 0.08, len = 0.28, m = hornM()) { add(h, taperTube(curve([[0, y, z], [0, y + len * 0.6, z + len * 0.25], [0, y + len, z + len * 0.15]]), 12, 0.04, 0.004, 8), m); }
function scythe() { const g = new THREE.Group(), w = mat('bark', 0x4a3a2a, { rep: 1 }), m = mat('metal', 0xb0b4b8, { m: 0.9, r: 0.35 }); add(g, cyl(0.02, 0.022, 1.8, 8), w, [0, 0.9, 0]);
  const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.quadraticCurveTo(0.35, 0.12, 0.7, -0.1); sh.quadraticCurveTo(0.35, 0.02, 0, -0.08); add(g, new THREE.ShapeGeometry(sh), m, [0, 1.75, 0], [0, 0, 0]).material.side = DS; return g; }
function snakeHair(h, m) { for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 1.6 - 0.8 + Math.PI; add(h, taperTube(curve([[Math.sin(a) * 0.09, 0.2, Math.cos(a) * 0.09], [Math.sin(a) * 0.17, 0.24, Math.cos(a) * 0.17], [Math.sin(a) * 0.22, 0.12, Math.cos(a) * 0.22], [Math.sin(a) * 0.26, 0.02, Math.cos(a) * 0.24]]), 10, 0.018, 0.008, 6), m); } }
function trunk(h, m, y = 0.0, z = 0.22) { add(h, taperTube(curve([[0, y, z], [0, y - 0.12, z + 0.1], [0, y - 0.3, z + 0.08], [0, y - 0.38, z + 0.14]]), 14, 0.045, 0.022, 8), m); }
function extraLegs(g, n, m) { const p = g.userData.parts; for (let i = 0; i < n; i++) { const src = p.legs[i % 4], l = src.clone(); l.position.z = (i < 2 ? 0.05 : -0.2) + (i % 2 ? 0 : 0); l.position.x = src.position.x * 1.25; g.add(l); p.legs.push(l); } }
function wingsOn(g, o, y, z, span, parts, x = 0.18) {
  if (o.wg === 'bat') batWings(g, x, y, z, span, o.c2 ?? o.c, parts).forEach((w, i) => { const sd = i ? 1 : -1; w.rotation.z = sd * 0.75; w.rotation.y = -sd * 0.35; });
  else if (o.wg === 'feather') featherWings(g, x, y, z, span, [o.c2 ?? o.c, o.c, 0xe8e0d0], parts);
}
function stingTail(g, from, len, m) {
  const [x, y, z] = from, pts = [[x, y, z], [x, y + len * 0.3, z - len * 0.4], [x, y + len * 0.8, z - len * 0.45], [x, y + len, z - len * 0.1]];
  add(g, taperTube(curve(pts), 24, 0.06 * len, 0.03 * len, 8), m); add(g, cone(0.04 * len, 0.18 * len, 6), mat('stone', 0x2a1a10, { r: 0.3 }), [x, y + len * 0.97, z + len * 0.02], [Math.PI / 2 + 0.6, 0, 0]);
}
function plainTail(g, from, len, m) { const [x, y, z] = from; add(g, taperTube(curve([[x, y, z], [x, y - 0.25 * len, z - 0.3 * len], [x, y - 0.55 * len, z - 0.45 * len], [x, y - 0.7 * len, z - 0.35 * len]]), 16, 0.035, 0.012, 8), m); add(g, sph(0.05, 8, 6), m, [x, y - 0.7 * len, z - 0.35 * len]); }
function humanFigure(c, o, S, eyeM) {
  const C2 = mat('cloth', o.c2 ?? 0x4a3a2a), C3 = mat(o.c3 === 0xd0a040 ? 'metal' : 'cloth', o.c3 ?? 0x3a2a1a, o.c3 === 0xd0a040 ? { m: 1, r: 0.3 } : {}), armor = o.armor ? mat('metal', 0x8a8a8a, { m: 0.85, r: 0.4 }) : null;
  const bare = !!o.bare, legs = ['hoof', 'horse', 'talon', 'empusa', 'paw'].includes(o.legs) ? o.legs : o.legs === 'serpent' || o.legs === 'none' || o.smoke ? (o.legs === 'serpent' ? 'serpent' : 'none') : undefined;
  const cfg = { skin: S, bulk: o.b ?? 1, height: o.h ?? 1, cloth: bare ? S : C2, cloth2: o.skirt || bare ? (o.fur ? S : C2) : C2, trousers: bare ? S : undefined, sleeve: bare ? S : undefined, bare: bare || o.fur, leather: C3,
    hair: o.hair ?? null, longHair: !!o.long, beard: o.beard ? 0.08 + (o.b ?? 1) * 0.04 : 0, robe: !!o.robe, skirt: !!o.skirt, robeMat: o.wrap ? S : C2, legs, eyeMat: eyeM,
    claws: o.claws ? mat('stone', 0x2a2a20) : null, pauldron: armor ?? (o.c3 === 0xd0a040 ? C3 : null), bracer: armor, cloak: o.cloak ? mat('cloth', o.c3 ?? 0x1a1214, { side: DS }) : null,
    hood: o.hood ? mat('cloth', o.c2 ?? 0x2a2a2a, { side: DS }) : null, upper: !!o.upper, crown: o.crown ? h => crownOn(h) : null, head: headOf(o.hd, o, S, eyeM) };
  if (o.hd && o.hd !== 'demon') cfg.hair = null;
  cfg.extra = (b, p) => {
    if (o.w && WEAPON[o.w]) { const x = (TRAD_W[c?.trad]?.[o.w] && M.regionalWeapon(TRAD_W[c.trad][o.w])) || WEAPON[o.w](); x.position.set(0, -0.62, 0.04); x.rotation.x = Math.PI / 2; if (o.w === 'club' && (o.h ?? 1) < 1.4) x.scale.setScalar(0.7); p.armR.add(x); }
    const h = p.head;
    if (o.hn) horns(h, o.hn, hornM(), o.hd === 'demon' || !o.hd ? 0.17 : 0.16, o.hs ?? 1);
    if (o.hat) add(h, cone(0.12, 0.3, 14), mat('cloth', o.hat), [0, 0.32, -0.02], [-0.2, 0, 0]);
    if (o.crown && o.hd) crownOn(h, o.hd === 'bull' || o.hd === 'horse' ? 0.25 : 0.22);
    if (o.headless) h.visible = false;
    if (o.carryhead) { const hh = new THREE.Group(); humanHead(hh, { skin: skin(0xc8c0a8), hair: 0x1a1a1a, longHair: true, eyeMat: eyeM }); hh.position.set(0, -0.36, 0.12); p.armL.userData.elbow.add(hh); p.armL.rotation.x = -0.5; }
    if (o.snakehair) snakeHair(h, scales(0x3a5a2a));
    if (o.onearm) { p.armL.visible = false; p.armL = null; }
    if (o.oneleg) { p.legL.visible = false; p.legR.position.x = 0; p.legL = null; }
    if (o.onearm && o.oneleg) { // the nasnas: half a man split down the middle, with half a head and one eye
      for (const m of b.children) if (m.isMesh) { m.scale.x *= 0.55; m.position.x += 0.07; }
      h.traverse(m => { if (m.isMesh && m.position.x < -0.02) m.visible = false; }); h.scale.x *= 0.6; h.position.x += 0.04; p.armR.position.x -= 0.03; }
    if (o.mortar) { add(b, cyl(0.42, 0.3, 0.7, 18, 1, true), mat('bark', 0x5a4a3a, { rep: 1, side: DS }), [0, 0.55, 0]); add(b, cyl(0.3, 0.3, 0.05, 18), mat('bark', 0x5a4a3a, { rep: 1 }), [0, 0.22, 0]); }
    if (o.bellymouth) { add(b, new THREE.TorusGeometry(0.09, 0.025, 8, 18), skin(0x6a1a1a), [0, 1.08, 0.17], [0, 0, 0], [1.2, 0.7, 1]); for (let i = 0; i < 6; i++) add(b, cone(0.012, 0.04, 4), boneM(), [(i - 2.5) * 0.03, 1.12, 0.18], [Math.PI, 0, 0]); eyes(b, 1.3, 0.2, 0.08, eyeM, 0.025); }
    if (o.helm) add(h, new THREE.SphereGeometry(0.135, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), mat('metal', o.c3 ?? 0xb08040, { m: 1, r: 0.35 }), [0, 0.12, 0], [-0.1, 0, 0]);
    if (o.helm) add(h, new THREE.BoxGeometry(0.03, 0.16, 0.28), mat('cloth', 0xa02020), [0, 0.3, -0.02]);
    if (o.shield) { const sh = add(p.armL.userData.elbow, cyl(0.34, 0.34, 0.04, 22), mat('metal', o.c3 ?? 0xb08040, { m: 1, r: 0.35 }), [0.05, -0.2, 0.12], [0, 0, Math.PI / 2]); sh.userData.rig = 1; }
    if (o.sting) stingTail(b, [0, 0.95, -0.15], 0.9, S);
    if (o.longneck) { h.position.y += 0.35; add(b, cyl(0.04, 0.045, 0.4, 10), S, [0, 1.78, 0.01]); }
    if (o.cobra) { const m = scales(o.c ?? 0x3a5a3a); add(h, new THREE.SphereGeometry(0.2, 18, 10, 0, Math.PI, 0, Math.PI), m, [0, 0.05, -0.07], [0, Math.PI / 2 + Math.PI / 2, 0], [1, 1.2, 0.25]).material.side = DS; }
    if (o.legs === 'serpent') { const m = scales(o.c2 ?? 0x3a5a3a); b.add(Object.assign(new THREE.Mesh(taperTube(curve([[0, 0.95, 0], [0, 0.6, 0.03], [0.02, 0.28, -0.05], [0.2, 0.12, -0.4], [0.5, 0.1, -0.2], [0.55, 0.09, 0.2], [0.2, 0.08, 0.5], [-0.3, 0.07, 0.4], [-0.5, 0.06, -0.1], [-0.3, 0.05, -0.6], [0.2, 0.05, -0.9]]), 100, 0.2, 0.015, 14), m), { castShadow: true })); }
    if (o.smoke) add(b, lathe([[0.2, 0.95], [0.14, 0.6], [0.08, 0.3], [0.01, 0.0]], 18), new THREE.MeshStandardMaterial({ color: o.c, emissive: o.c, emissiveIntensity: 0.6, transparent: true, opacity: 0.6, depthWrite: false }));
    if (o.tail && !o.sting) plainTail(b, [0, 0.95, -0.12], 1, S);
    if (o.snakes) for (const s of [-1, 1]) { add(b, taperTube(curve([[s * 0.2, 1.48, -0.02], [s * 0.3, 1.65, 0.05], [s * 0.28, 1.78, 0.18]]), 14, 0.035, 0.025, 8), scales(0x2a3a2a)); eyes(b, 1.78, 0.2, 0.0, eyeM, 0.008); }
    if (o.fins) for (let i = 0; i < 5; i++) add(b, cone(0.03, 0.14, 4), mat('cloth', o.c2 ?? 0x4a7a8a, { side: DS }), [0, 1.35 - i * 0.08, -0.17], [-0.6, 0, 0], [0.3, 1, 1]);
    if (o.mat === 'stone') for (let i = 0; i < 5; i++) add(b, sph(0.06, 6, 5), S, [Math.sin(i * 2.3) * 0.16, 1.1 + i * 0.08, Math.cos(i * 1.7) * 0.1 - 0.05]);
  };
  const g = humanoid(cfg);
  if (o.wg) wingsOn(g, o, 1.4, -0.1, (o.ws ?? 1) * 0.95, g.userData.parts);
  return g;
}
function bird(o, S, eyeM) {
  const g = new THREE.Group(), parts = {}, F = fur(o.c2 ?? o.c, 3), leg = mat('stone', 0xc0a040, { r: 0.5 });
  const bg = M.beastTrunk('bird');
  if (bg) add(g, bg, S); else { add(g, sph(0.32, 20, 16), S, [0, 1.05, 0], [0.3, 0, 0], [1, 0.95, 1.45]); add(g, taperTube(curve([[0, 1.2, 0.3], [0, 1.42, 0.42], [0, 1.58, 0.46]]), 14, 0.13, 0.08, 12), S); }
  const head = new THREE.Group(); head.position.set(0, 1.62, 0.5); g.add(head); parts.head = head;
  if (o.hd === 'human') { humanHead(head, { skin: skin(o.c), hair: o.hair ?? 0x2a1a10, longHair: true, eyeMat: eyeM }); head.scale.setScalar(1.45); head.position.y += 0.05; } // a woman's face on the bird, as on Greek vases and Russian lubok prints
  else if (o.hd === 'skull' || o.hd === 'cat' || o.hd === 'bat' || o.hd === 'croc' || o.hd === 'wolf') headOf(o.hd, o, o.hd === 'skull' ? S : fur(o.c), eyeM)(head, { skin: S });
  else { add(head, sph(0.12, 16, 12), F, [0, 0.06, 0]); add(head, cone(0.05, 0.22, 8), mat('stone', o.hn ? 0x3a3020 : 0xd0a030, { r: 0.35 }), [0, 0.02, 0.18], [Math.PI / 2 + 0.3, 0, 0]); eyes(head, 0.09, 0.08, 0.06, eyeM, 0.02); }
  if (o.hn) horns(head, o.hn, hornM(), 0.12, o.hs ?? 1);
  if (o.crown) crownOn(head, 0.2);
  for (const s of [-1, 1]) { const l = new THREE.Group(); l.position.set(s * 0.13, 0.82, 0.02); g.add(l); parts[s < 0 ? 'legL' : 'legR'] = l;
    add(l, cap(0.045, 0.3), F, [0, -0.12, 0]); add(l, cap(0.022, 0.42), leg, [0, -0.5, 0.02]); for (let k = 0; k < 3; k++) add(l, cone(0.012, 0.1, 5), leg, [(k - 1) * 0.03, -0.78, 0.06], [Math.PI / 2, 0, (k - 1) * 0.4]); }
  if (o.oneleg) { parts.legL.visible = false; parts.legR.position.x = 0; delete parts.legL; }
  if (o.comb) for (let k = 0; k < 4; k++) add(head, sph(0.04, 8, 6), skin(0xd02020), [0, 0.16 + Math.sin(k) * 0.02, 0.06 - k * 0.04], [0, 0, 0], [0.5, 1.2, 1]);
  for (let i = 0; i < 7; i++) { const a = (i - 3) * 0.16, f = add(g, sph(1, 12, 8), F, [Math.sin(a) * 0.12, 0.99 + Math.abs(i - 3) * -0.01, -0.5 - Math.cos(a) * 0.18], [0.25, a, 0], [0.06, 0.012, 0.28]); } // tail feathers
  if (o.tail) snakeTail(g, [0, 0.95, -0.45], 0.9, 0.06, scales(o.c2 ?? 0x3a5a2a));
  if (o.tails > 1) for (let i = 0; i < o.tails; i++) { const a = (i - (o.tails - 1) / 2) * 0.5; add(g, taperTube(curve([[0, 0.95, -0.15], [Math.sin(a) * 0.2, 0.85, -0.45], [Math.sin(a) * 0.4, 1.2, -0.65], [Math.sin(a) * 0.45, 1.55, -0.6]]), 14, 0.045, 0.02, 8), S); }
  const span = o.wg === 'bat' ? 1.0 : 1.2; if (o.wg === 'bat') batWings(g, 0.25, 1.2, 0.05, span, o.c2 ?? o.c, parts).forEach((w, i) => { const sd = i ? 1 : -1; w.rotation.z = sd * 0.75; w.rotation.y = -sd * 0.35; }); else featherWings(g, 0.25, 1.2, 0.05, span, [o.c2 ?? o.c, o.c, 0xe0d8c8], parts);
  const n = o.heads ?? 1; if (n > 1) for (let i = 0; i < n; i++) { if (i === 0) { head.position.x = -((n - 1) / 2) * 0.2; continue; } const h2 = head.clone(); h2.position.x = (i - (n - 1) / 2) * 0.2; h2.position.y -= Math.abs(i - (n - 1) / 2) * 0.06; g.add(h2); }
  g.userData.parts = parts; return g;
}
function elemental(o, S, eyeM) {
  const g = new THREE.Group(), parts = {}, R = (w, h, d) => rbox(w, h, d);
  add(g, R(1.0, 0.9, 0.66), S, [0, 2.0, 0]); add(g, R(0.74, 0.5, 0.52), S, [0, 1.32, 0]);
  add(g, new THREE.BoxGeometry(0.2, 0.25, 0.02), glow(o.e ?? 0xffc040, 3), [0, 2.1, 0.34]);
  const head = new THREE.Group(); head.position.set(0, 2.55, 0.05); g.add(head); parts.head = head; add(head, R(0.4, 0.4, 0.38), S, [0, 0.15, 0]); eyes(head, 0.18, 0.2, 0.1, eyeM, 0.04);
  if (o.mat === 'wood') for (let i = 0; i < 6; i++) add(head, taperTube(curve([[0, 0.3, 0], [Math.sin(i) * 0.2, 0.5, Math.cos(i) * 0.2], [Math.sin(i) * 0.35, 0.7, Math.cos(i) * 0.3]]), 8, 0.03, 0.005, 5), S);
  if (o.spikes) for (let i = 0; i < 8; i++) add(g, cone(0.08, 0.35, 5), S, [Math.sin(i * 0.8) * 0.4, 2.3 + (i % 3) * 0.1, -0.3], [-0.6, 0, Math.sin(i) * 0.5]);
  for (const s of [-1, 1]) { const leg = new THREE.Group(); leg.position.set(s * 0.27, 1.1, 0); g.add(leg); add(leg, R(0.36, 1.1, 0.4), S, [0, -0.55, 0]); parts[s < 0 ? 'legL' : 'legR'] = leg;
    const arm = new THREE.Group(); arm.position.set(s * 0.7, 2.3, 0); g.add(arm); add(arm, R(0.32, 0.72, 0.34), S, [0, -0.34, 0]); add(arm, R(0.38, 0.68, 0.4), S, [0, -1.02, 0.05]); parts[s < 0 ? 'armL' : 'armR'] = arm; }
  g.scale.setScalar((o.h ?? 1) * 0.85); g.userData.parts = parts; return g;
}
function orb(o, eyeM) {
  const g = new THREE.Group(), parts = {}, core = glow(o.c, 4), halo = new THREE.MeshBasicMaterial({ color: o.c, transparent: true, opacity: 0.25, blending: THREE.AdditiveBlending, depthWrite: false });
  const head = new THREE.Group(); head.position.set(0, 1.3, 0); g.add(head); parts.head = head;
  if (o.hd === 'human' || o.hd === 'skull') { if (o.hd === 'human') humanHead(head, { skin: skin(0xc8a088), hair: o.hair ?? 0x0a0a0a, longHair: true, eyeMat: eyeM }); else headOf('skull', o, null, eyeM)(head, {});
    head.scale.setScalar(1.8); for (let i = 0; i < 5; i++) add(g, taperTube(curve([[0, 1.25, 0], [Math.sin(i * 1.3) * 0.1, 0.95, Math.cos(i) * 0.08], [Math.sin(i * 2) * 0.12, 0.6, Math.cos(i * 2) * 0.1]]), 10, 0.03, 0.01, 6), glow(o.c, 1.5)); }
  else if (o.ring) { add(head, new THREE.TorusGeometry(0.6, 0.08, 8, 26), mat('bark', 0x3a2a1a, { rep: 1 })); for (let i = 0; i < 8; i++) add(head, cyl(0.03, 0.03, 1.1, 6), mat('bark', 0x3a2a1a, { rep: 1 }), [0, 0, 0], [0, 0, i * Math.PI / 8]);
    add(head, sph(0.22, 16, 12), skin(0xc89070), [0, 0, 0.05]); eyes(head, 0.04, 0.2, 0.07, eyeM, 0.03); for (let i = 0; i < 10; i++) add(head, cone(0.08, 0.4, 6), core, [Math.sin(i * 0.63) * 0.65, Math.cos(i * 0.63) * 0.65, 0], [0, 0, -i * 0.63]); }
  else { add(head, sph(0.22, 14, 10), core); add(head, sph(0.45, 14, 10), halo); eyes(head, 0.04, 0.2, 0.06, eyeM, 0.03); }
  g.userData.parts = parts; return g;
}
function multiHead(g, head, n, spread, drop, neck) {
  if (!(n > 1)) return; const base = head.position.clone();
  for (let i = 0; i < n; i++) { const off = i - (n - 1) / 2, h = i === 0 ? head : head.clone(); h.position.set(base.x + off * spread, base.y - Math.abs(off) * drop + (i % 2) * drop * 0.5, base.z - Math.abs(off) * spread * 0.25); h.rotation.y = -off * 0.25; if (i) g.add(h);
    if (neck) { h.position.y += spread * 0.9; h.scale.setScalar(0.7); add(g, taperTube(curve([[off * spread * 0.2, base.y * 0.45, base.z * 0.5], [h.position.x * 0.7, base.y * 0.85, h.position.z - spread * 0.3], [h.position.x, h.position.y - spread * 0.05, h.position.z - spread * 0.12]]), 16, spread * 0.22, spread * 0.16, 10), neck); } }
}
function beastBuild(o, S, eyeM) {
  const F2 = o.scaly ? scales(o.c2 ?? o.c) : fur(o.c2 ?? o.c, 5), g = quadruped({ fur: S, ruff: F2, muzzle: o.scaly ? S : fur(o.c2 ?? o.c), eye: o.e ?? 0xffc030, fangs: true });
  const p = g.userData.parts, h = p.head, sc = o.h ?? 1.3;
  if (o.hd && o.hd !== 'cat') { h.children.forEach(ch => (ch.visible = false));
    if (o.hd === 'human') { humanHead(h, { skin: skin(o.c), hair: o.hair ?? 0x2a1a10, beard: o.beard ? 0.1 : 0, longHair: true, eyeMat: eyeM, crown: o.crown ? hh => crownOn(hh) : null }); h.scale.setScalar(1.6); h.position.y += 0.05; }
    else headOf(o.hd, o, S, eyeM)(h, { skin: S, hair: null }); }
  if (o.hd === 'cat') h.scale.set(1.05, 1, 0.75);
  if (o.longneck) { h.position.y += 0.35; h.position.z += 0.1; add(g, taperTube(curve([[0, 0.9, 0.5], [0, 1.15, 0.65], [0, 1.37, 0.74]]), 14, 0.09, 0.07, 10), S); }
  if (o.mane) add(h, sph(o.hd === 'human' ? 0.15 : 0.22, 22, 16), F2, [0, o.hd === 'human' ? 0.06 : -0.03, o.hd === 'human' ? -0.1 : -0.07], [0, 0, 0], [1.05, 1.15, 0.85]);
  if (o.hn && o.hd !== 'human') horns(h, o.hn, hornM(), 0.12, o.hs ?? 1); else if (o.hn) horns(h, o.hn, hornM(), 0.2, (o.hs ?? 1) * 0.8);
  if (o.crown && o.hd !== 'human') crownOn(h, 0.2, 0.08);
  if (o.unicorn) unicorn(h, 0.14, 0.12, 0.3 * (o.hs ?? 1));
  if (o.trunk) trunk(h, o.scaly ? S : fur(o.c2 ?? o.c));
  if (o.legs8) extraLegs(g, 4, S);
  if (o.legs3) { const L = p.legs; { const hind = L.filter(l => l.position.z < 0).sort((a, b) => b.position.x - a.position.x); hind[0].visible = false; hind[1].position.x = 0; L.splice(L.indexOf(hind[0]), 1); } }
  if (o.oneleg) { p.legs.forEach((l, i) => { if (i) l.visible = false; }); p.legs[0].position.set(0, p.legs[0].position.y, 0); p.legs.length = 1; }
  if (o.tailhand) { const th = new THREE.Group(); th.position.set(0, 0.5, -1.2); g.add(th); for (let k = 0; k < 4; k++) add(th, cap(0.012, 0.07), skin(0x3a3a3a), [(k - 1.5) * 0.025, -0.04, 0.02], [0.3, 0, 0]); add(th, sph(0.04, 10, 8), skin(0x3a3a3a)); }
  if (o.tusk) o.hd === 'human' ? tusks(h, 0.04, 0.08, 0.05) : tusks(h, -0.06, 0.2, 0.12);
  if (o.spikes) for (let i = 0; i < 8; i++) add(g, cone(0.045, 0.2, 5), hornM(), [0, 1.02 - Math.abs(i - 2) * 0.015, 0.35 - i * 0.12], [-0.3, 0, 0]);
  if (o.shell) add(g, new THREE.SphereGeometry(0.42, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat('stone', o.c2 ?? 0x4a5a2a, { bump: 4 }), [0, 0.85, -0.12], [0, 0, 0], [0.9, 0.7, 1.4]);
  if (o.sting) stingTail(g, [0, 0.85, -0.6], 0.8, S);
  else if (o.tail) { p.tail.visible = false; snakeTail(g, [0, 0.82, -0.58], 0.9, 0.06, o.scaly ? S : scales(o.c2 ?? o.c)); }
  if (o.tails > 1) { p.tail.visible = false; for (let i = 0; i < o.tails; i++) { const a = (i - (o.tails - 1) / 2) * 0.28; add(g, taperTube(curve([[0, 0.84, -0.58], [Math.sin(a) * 0.3, 1.0, -0.85], [Math.sin(a) * 0.6, 1.25, -0.95]]), 14, 0.06, 0.03, 8), S); add(g, sph(0.05, 8, 6), fur(0xf0f0f0), [Math.sin(a) * 0.6, 1.25, -0.95]); } }
  if (o.wg) wingsOn(g, o, 1.0, 0.25, (o.ws ?? 1) * 1.1, p, 0.2);
  multiHead(g, h, o.heads, 0.24, 0.05, null);
  if (o.torso) torsoOn(g, o, [0, 0.42, 0.42], 0.75);
  g.scale.set(sc * (o.b ?? 1), sc, sc * (o.b ?? 1) ** 0.5); return g;
}
function torsoOn(g, o, at, k) { // a humanoid upper body on a four-legged frame (centaurs, scorpion-men)
  const S = skin(o.tc ?? o.c), up = humanFigure(null, { ...o, legs: 'none', upper: true, wg: null, tail: false, sting: false, h: 1, bare: true }, S, glow(o.e ?? 0xffc040, 2));
  up.position.set(...at); up.scale.setScalar(k);
  const mh = up.userData.parts.body?.userData.mh;
  if (mh) { // seat the body's waist on the beast's back, just behind the withers, instead of floating at a fixed height
    g.updateMatrixWorld(true); const rc = new THREE.Raycaster(new THREE.Vector3(0, 6, at[2]), new THREE.Vector3(0, -1, 0)), hit = rc.intersectObject(g, true).find(h => h.object.isMesh && h.object.visible && !h.object.material?.transparent);
    const G = mh.sm.geometry, gr = G.groups.find(x => x.materialIndex === 4), P = G.attributes.position, ix = G.index.array; let cut = 1e9;
    for (let i = gr.start; i < gr.start + gr.count; i++) cut = Math.min(cut, P.getY(ix[i]));
    let wx = 0, z0 = 1e9, z1 = -1e9; for (let i = gr.start; i < gr.start + gr.count; i++) { const v = ix[i]; if (P.getY(v) < cut + 0.04) { wx = Math.max(wx, Math.abs(P.getX(v))); z0 = Math.min(z0, P.getZ(v)); z1 = Math.max(z1, P.getZ(v)); } }
    const K = k * 1.08; up.scale.setScalar(K);
    if (hit) { const back = hit.point.y; up.position.y = back + 0.07 - cut * K;
      // the waist runs down into the beast's back: skin above, the coat closing round it where they meet
      const zc = (z0 + z1) / 2, rz = (z1 - z0) / 2 / wx, top = cut + 0.05, bot = cut - (0.07 + 0.16) / K;
      const waist = add(up, lathe([[0.001, bot], [wx * 1.12, bot], [wx * 1.04, (bot + cut) / 2], [wx * 0.97, cut], [wx * 0.95, top], [0.001, top + 0.01]], 24), S, [0, 0, zc], [0, 0, 0], [1, 1, rz]);
      waist.userData.rig = 1; const coat = hit.object.material;
      add(up, lathe([[wx * 2.1, cut - 0.24 / K], [wx * 1.7, cut - 0.15 / K], [wx * 1.25, cut - 0.06 / K], [wx * 0.96, cut - 0.02 / K]], 24), coat, [0, 0, zc], [0, 0, 0], [1, 1, rz * 1.2]);
      up.traverse(c => { if (c.isMesh && c.geometry?.type === 'TorusGeometry' && c.position.y < cut + 0.06) c.visible = false; }); } }
  g.add(up);
  const p = g.userData.parts, q = up.userData.parts; p.armL = q.armL; p.armR = q.armR; p.body = q.body; p.torsoHead = q.head; return up;
}
function genericBuild(c) {
  const o = c.o, kit = c.kit, eyeM = glow(o.e ?? 0xffc040, 2.5), S = bodyMat(o, o.c ?? 0x6a5a4a);
  let g;
  if (kit === 'man') g = humanFigure(c, o, S, eyeM);
  else if (kit === 'beast') g = beastBuild(o, S, eyeM);
  else if (kit === 'horse' || kit === 'rider') { const coat = o.undead ? skin(o.c, { r: 0.8 }) : o.skinless ? skin(o.c, { r: 0.3 }) : fur(o.c, 2);
    g = horse({ coat, mane: o.water ? mat('fur', o.c2, { bump: 4 }) : fur(o.c2 ?? 0x1a1a1a, 5), eye: eyeM }); g.scale.setScalar(o.h ?? 1);
    if (o.legs3) { const L = g.userData.parts.legs; { const hind = L.filter(l => l.position.z < 0).sort((a, b) => b.position.x - a.position.x); hind[0].visible = false; hind[1].position.x = 0; L.splice(L.indexOf(hind[0]), 1); } }
    if (o.unicorn) unicorn(g.userData.parts.head, 0.12, 0.1, 0.4);
    if (kit === 'rider') { const r = humanFigure(c, { ...o, h: 1, w: o.w ?? 'sword', bare: o.skinless, robe: false, cloak: !o.skinless, c3: 0x1a1a1a }, o.skinless ? S : skin(0x8a8a80), eyeM);
      r.position.set(0, 1.0, -0.05); const q = r.userData.parts; q.legL.rotation.set(-1.3, 0, -0.4); q.legR.rotation.set(-1.3, 0, 0.4); g.add(r); } }
  else if (kit === 'centaur') { if (o.lion) { g = quadruped({ fur: fur(o.c, 3), ruff: fur(o.c2 ?? o.c, 6), muzzle: fur(o.c), eye: o.e ?? 0xffc030 }); g.userData.parts.head.visible = false; torsoOn(g, { ...o, tc: 0xb08a60, c3: 0x3a2a1a }, [0, 0.38, 0.46], 0.62); g.scale.setScalar(1.7); }
    else { g = horse({ coat: fur(o.c2 ?? 0x6a4a2a, 2), mane: fur(o.c3 ?? 0x2a1a10, 5), noNeck: true }); const hp = g.userData.parts; hp.head.visible = false;
      torsoOn(g, { ...o, c3: 0x3a2a1a }, [0, 0.95, 0.5], 1); } }
  else if (kit === 'spider') { g = spider({ body: o.shell ? mat('stone', o.c, { r: 0.25 }) : skin(o.c, { r: 0.45, bump: 2 }), abdomen: o.shell ? mat('stone', o.c2 ?? o.c, { r: 0.2 }) : skin(o.c2 ?? o.c, { r: 0.4 }), eye: o.e });
    const p = g.userData.parts; if (o.legs6) { const keep = p.legs.filter((l, i) => i % 4 !== 3); p.legs.forEach((l, i) => { if (i % 4 === 3) l.visible = false; }); p.legs = keep; }
    if (o.mandibles) for (const sd of [-1, 1]) add(g, taperTube(curve([[sd * 0.1, 0.85, 0.5], [sd * 0.16, 0.8, 0.68], [sd * 0.04, 0.78, 0.8]]), 8, 0.03, 0.008, 6), mat('stone', 0x1a1008, { r: 0.3 }));
    if (o.sting) stingTail(g, [0, 1.1, -1.0], 1.2, skin(o.c, { r: 0.45 }));
    if (o.claws) for (const s of [-1, 1]) { add(g, taperTube(curve([[s * 0.2, 0.9, 0.35], [s * 0.45, 0.85, 0.7], [s * 0.35, 0.8, 1.05]]), 10, 0.06, 0.04, 6), skin(o.c, { r: 0.45 })); add(g, cone(0.09, 0.3, 6), skin(o.c, { r: 0.45 }), [s * 0.33, 0.8, 1.2], [Math.PI / 2, 0, 0], [1, 1, 0.5]); }
    if (o.hd) { const h = new THREE.Group(); h.position.set(0, 1.0, 0.5); g.add(h); headOf(o.hd, o, fur(o.c), eyeM)(h, { skin: fur(o.c) }); h.scale.setScalar(2.2); if (o.hn) horns(h, o.hn, hornM(), 0.12, o.hs ?? 1.2); }
    if (o.torso) torsoOn(g, { ...o, tc: 0xb08a60 }, [0, 0.12, 0.42], 1.3);
    g.scale.setScalar(o.h ?? 1); }
  else if (kit === 'snake') { g = snakeBody({ skin: S === undefined ? scales(o.c) : scales(o.c), len: (o.h ?? 1) * 1.6, eye: o.e }); const h = g.userData.head, L = (o.h ?? 1) * 1.6;
    if (o.hd) { h.children.forEach(ch => (ch.visible = false)); const hh = new THREE.Group(); h.add(hh); headOf(o.hd, o, fur(o.c), eyeM)(hh, { skin: fur(o.c) }); hh.scale.setScalar(1.6 * L / 1.6); }
    if (o.forelegs) for (const sd of [-1, 1]) { const l = new THREE.Group(); l.position.set(sd * 0.16 * L, h.position.y - 0.3 * L, h.position.z - 0.25 * L); g.add(l); add(l, taperTube(curve([[0, 0, 0], [sd * 0.12 * L, -0.15 * L, 0.06 * L], [sd * 0.14 * L, -(h.position.y - 0.3 * L), 0.1 * L]]), 10, 0.06 * L, 0.035 * L, 8), S ?? scales(o.c)); for (let k = 0; k < 3; k++) add(l, cone(0.015 * L, 0.07 * L, 5), boneM(), [sd * 0.14 * L + (k - 1) * 0.03 * L, -(h.position.y - 0.3 * L) + 0.02, 0.15 * L], [Math.PI / 2, 0, 0]); }
    if (o.hn) horns(h, o.hn, hornM(), 0.1, (o.hs ?? 1) * L * 0.7);
    if (o.crown) crownOn(h, 0.18 * L, 0.12 * L);
    if (o.cobra) { const sh = new THREE.Shape(); sh.moveTo(0, 0.12); sh.bezierCurveTo(0.2, 0.08, 0.26, -0.2, 0.06, -0.45); sh.lineTo(-0.06, -0.45); sh.bezierCurveTo(-0.26, -0.2, -0.2, 0.08, 0, 0.12);
      const hg = new THREE.ExtrudeGeometry(sh, { depth: 0.03, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 2 }); hg.scale(L * 0.9, L * 0.9, L); add(h, hg, scales(o.c), [0, 0, -0.06 * L], [0.25, 0, 0]);
      add(h, new THREE.CircleGeometry(0.04 * L, 12), skin(o.c2 ?? 0xe0d0a0), [0.07 * L, -0.08 * L, -0.07 * L], [0, Math.PI, 0]); add(h, new THREE.CircleGeometry(0.04 * L, 12), skin(o.c2 ?? 0xe0d0a0), [-0.07 * L, -0.08 * L, -0.07 * L], [0, Math.PI, 0]); }
    if (o.spikes || o.fins) for (let i = 0; i < 9; i++) add(g, cone(0.05 * L, 0.18 * L, 4), o.fins ? mat('cloth', o.c, { side: DS }) : hornM(), [0, 0.72 * L - i * 0.06 * L, 0.52 * L - i * 0.07 * L], [-0.4, 0, 0], [o.fins ? 0.3 : 1, 1, 1]);
    if (o.wg) wingsOn(g, o, 0.6 * L, 0.35 * L, 0.7 * L, g.userData.parts, 0.15 * L);
    if (o.heads > 1) { h.children.forEach(ch => (ch.visible = false)); const hm = scales(o.c), hk = new THREE.Group(); h.add(hk); hk.scale.setScalar(L * 1.15);
      if (o.hd === 'wolf') { headOf('wolf', o, fur(o.c), eyeM)(hk, { skin: fur(o.c) }); hk.scale.multiplyScalar(1.0); }
      else { add(hk, sph(0.16, 16, 12), hm, [0, 0.02, 0.08], [0, 0, 0], [0.85, 0.5, 1.5]); add(hk, sph(0.12, 12, 8), hm, [0, -0.07, 0.12], [0.35, 0, 0], [0.75, 0.25, 1.5]);
        for (const sd of [-1, 1]) { add(hk, cone(0.012, 0.07, 5), boneM(), [sd * 0.06, -0.04, 0.3], [Math.PI, 0, 0]); add(hk, sph(0.03, 10, 8), glow(o.e ?? 0xffd040, 3), [sd * 0.09, 0.07, 0.16]); add(hk, sph(0.05, 10, 8), hm, [sd * 0.08, 0.06, 0.05], [0, 0, 0], [1, 0.6, 1.4]); }
        add(hk, new THREE.BoxGeometry(0.15, 0.02, 0.25), skin(0x6a1a1a), [0, -0.03, 0.16], [0.18, 0, 0]); } }
    multiHead(g, h, o.heads, 0.32 * L, 0.08 * L, scales(o.c)); }
  else if (kit === 'spirit') { g = spirit({ color: o.c, eye: o.e, hair: !!o.hair, glow: 0.6 }); if (o.w === 'scythe') { const sc = scythe(); sc.position.set(0.3, 0.1, 0.35); g.add(sc); } if (o.faceless) g.userData.parts.head.children.forEach(ch => { if (ch.material?.isMeshBasicMaterial) ch.visible = false; });
    if (o.wg) wingsOn(g, o, 1.35, -0.1, 0.9, g.userData.parts); g.scale.setScalar(o.h ?? 1); }
  else if (kit === 'skel') { g = skeleton({ eye: o.e, color: o.c }); const head = g.userData.parts.head;
    if (o.crown) crownOn(head, 0.2); if (o.robe || o.cloak) add(g, lathe([[0.2, 1.5], [0.26, 1.1], [0.3, 0.5], [0.34, 0.1]], 20).toNonIndexed(), mat('cloth', 0x1a1a22, { side: DS }));
    if (o.hood) add(head, new THREE.SphereGeometry(0.15, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.62), mat('cloth', 0x1a1a22, { side: DS }), [0, 0.1, -0.03], [-0.45, 0, 0], [1, 1.2, 1.15]);
    if (o.w === 'scythe') { const sc = scythe(); sc.position.set(0.28, 0.2, 0.25); sc.rotation.z = -0.15; g.add(sc); }
    if (o.wg) wingsOn(g, o, 1.4, -0.1, 0.9, g.userData.parts); g.scale.setScalar(o.h ?? 1); }
  else if (kit === 'bird') { g = bird(o, S === undefined ? fur(o.c) : fur(o.c, 3), eyeM); g.scale.setScalar(o.h ?? 1); }
  else if (kit === 'elem') g = elemental(o, S, eyeM);
  else if (kit === 'orb') g = orb(o, eyeM);
  else if (kit === 'centipede') { g = new THREE.Group(); const parts = { legs: [] }, segM = skin(o.c, { r: 0.35, bump: 1.5 }), legM = skin(o.c2 ?? 0xd0a040, { r: 0.4 }), N = 16, L = o.h ?? 1;
    for (let i = 0; i < N; i++) { const z = 1.4 - i * 0.2, y = 0.35 + 0.06 * Math.sin(i * 0.7), x = 0.12 * Math.sin(i * 0.5); add(g, sph(0.2, 14, 10), segM, [x, y, z], [0, 0, 0], [1.25, 0.6, 0.9]);
      for (const sd of [-1, 1]) { const l = new THREE.Group(); l.position.set(x + sd * 0.2, y, z); g.add(l); add(l, taperTube(curve([[0, 0, 0], [sd * 0.22, 0.08, 0.02], [sd * 0.36, -0.3, 0.06]]), 8, 0.03, 0.012, 5), legM); if (i % 2 === 0) parts.legs.push(l); } }
    const head = new THREE.Group(); head.position.set(0, 0.45, 1.6); g.add(head); parts.head = head; add(head, sph(0.22, 14, 10), segM, [0, 0, 0], [1.2, 0.7, 1]); eyes(head, 0.06, 0.12, 0.13, eyeM, 0.03);
    for (const sd of [-1, 1]) { add(head, taperTube(curve([[sd * 0.1, -0.04, 0.15], [sd * 0.2, -0.06, 0.3], [sd * 0.06, -0.06, 0.4]]), 8, 0.035, 0.01, 6), legM); add(head, taperTube(curve([[sd * 0.08, 0.06, 0.15], [sd * 0.3, 0.3, 0.4], [sd * 0.45, 0.4, 0.7]]), 10, 0.012, 0.004, 5), legM); }
    g.userData.parts = parts; g.scale.setScalar(L); }
  else if (kit === 'sack') { g = new THREE.Group(); const parts = { legs: [] }, m = skin(o.c, { r: 0.7 }); add(g, sph(0.55, 22, 16), m, [0, 1.0, 0], [0, 0, 0], [1, 0.85, 1.2]);
    for (let i = 0; i < 6; i++) { const sd = i % 2 ? 1 : -1, l = new THREE.Group(); l.position.set(sd * 0.3, 0.7, 0.35 - Math.floor(i / 2) * 0.35); g.add(l); add(l, cap(0.06, 0.5), m, [0, -0.3, 0]); parts.legs.push(l); }
    featherWings(g, 0.35, 1.2, 0.2, 0.8, [o.c2 ?? 0xd04020, o.c], parts); featherWings(g, 0.35, 1.0, -0.25, 0.7, [o.c2 ?? 0xd04020, o.c]); g.userData.parts = parts; g.scale.setScalar(o.h ?? 1); }
  else if (kit === 'ribbon') { g = new THREE.Group(); const head = new THREE.Group(); head.position.set(0, 1.6, 0); g.add(head); const pts = []; for (let i = 0; i <= 20; i++) pts.push(new THREE.Vector3(Math.sin(i * 0.5) * 0.25, 1.7 - i * 0.07, -i * 0.12));
    const cv = new THREE.CatmullRomCurve3(pts), geo = new THREE.PlaneGeometry(0.35, 1, 1, 60), pa = geo.attributes.position; for (let i = 0; i < pa.count; i++) { const t = 1 - (pa.getY(i) + 0.5), q = cv.getPoint(t); pa.setXYZ(i, q.x + pa.getX(i), q.y + 0.04 * Math.sin(t * 20), q.z); } geo.computeVertexNormals(); add(g, geo, new THREE.MeshStandardMaterial({ color: o.c, roughness: 0.9, side: DS })); eyes(head, 0.1, 0.08, 0.0, eyeM, 0.02); g.userData.parts = { head }; }
  return g;
}
import { ROSTER, statsFor } from './roster.js';
for (const c of ROSTER) def(c.key, { ...statsFor(c), tradition: c.trad, build: () => genericBuild(c) });
// The town watch: sent after you when you resist arrest. Steel helms and long spears; they do not loot well.
def('watchman', { name: 'City Warden', myth: 'The sworn police of Aurenth\u2019s wards', human: true, gunner: 1, hp: 130, dmg: 15, speed: 5, reach: 2.6, aggro: 30, xp: 20, behav: { pack: 1, ranged: bullets({ dmg: 9, burst: 3, cd: 2.6, range: 24, spread: 0.06 }) }, build: () => street({ skin: 0xb88058, cloth: 0x1e2c44, cloth2: 0x141a26, wear: 'police', hat: 'cap' }, () => gunModel('rifle'), 1) });
// ---------- wild animals: ordinary game of the land, hunted for meat, hide and horn ----------
// wild: roams out of the camps; prey: bolts when it notices you; fights: turns on you once hurt.
function animal(o) {
  const F = fur(o.c, o.b ?? 4), g = quadruped({ fur: F, ruff: o.ruff != null ? fur(o.ruff, 4) : F, muzzle: o.muz != null ? fur(o.muz, 3) : F, eye: 0x1a1008 });
  const hd = g.userData.parts.head; g.scale.set(o.sx ?? 1, o.sy ?? 1, o.sz ?? 1);
  if (o.horn) horns(hd, o.horn, o.horn === 'antler' ? mat('stone', 0xb8a080, { r: 0.6 }) : hornM(), 0.12, o.hs ?? 1);
  if (o.ears) for (const s2 of [-1, 1]) add(hd, cap(0.025, 0.16, 4, 8), F, [s2 * 0.06, 0.2, -0.04], [-0.35, 0, s2 * -0.2]);
  if (o.tusk) tusks(hd, -0.06, 0.2, 0.08);
  if (o.white) add(g, sph(0.09, 12, 10), fur(0xf0ece0), [0, 0.82, -0.66]); // white rump patch
  return g;
}
const wild = (key, o, look) => def(key, { beast: true, wild: true, fov: 150, behav: {}, build: () => animal(look), ...o });
wild('deer', { name: 'Red Deer', myth: 'The stag and hind of the greenwood', hp: 34, dmg: 5, speed: 8.5, reach: 1.8, aggro: 30, xp: 6, prey: 1 }, { c: 0x8a5a34, muz: 0xc8a888, sx: 0.85, sy: 1.35, sz: 1.2, horn: 'antler', hs: 1.1, white: 1 });
wild('elk', { name: 'Elk', myth: 'The great antlered deer of the northern woods', hp: 90, dmg: 12, speed: 7.5, reach: 2.1, aggro: 28, xp: 14, prey: 1, fights: 1 }, { c: 0x4a3424, ruff: 0x2a1e16, sx: 1.1, sy: 1.7, sz: 1.45, horn: 'antler', hs: 1.6 });
wild('ibex', { name: 'Ibex', myth: 'The mountain goat of the high crags', hp: 40, dmg: 7, speed: 8, reach: 1.8, aggro: 32, xp: 8, prey: 1 }, { c: 0x7a6a58, muz: 0x9a8a78, sx: 0.85, sy: 1.1, sz: 1.0, horn: 'goat', hs: 1.7 });
wild('aurochs', { name: 'Aurochs', myth: 'The wild ox of the old plains', hp: 140, dmg: 16, speed: 6.5, reach: 2.3, aggro: 22, xp: 18, prey: 1, fights: 1, behav: { charge: 1 } }, { c: 0x1e1814, muz: 0x4a3a30, sx: 1.6, sy: 1.45, sz: 1.6, horn: 'bull', hs: 1.3, b: 6 });
wild('gazelle', { name: 'Gazelle', myth: 'The swift antelope of the dry lands', hp: 26, dmg: 4, speed: 9.5, reach: 1.7, aggro: 34, xp: 5, prey: 1 }, { c: 0xc89a5a, muz: 0xf0e0c8, sx: 0.7, sy: 1.15, sz: 1.0, horn: 'goat', hs: 1.2, white: 1 });
wild('hare', { name: 'Hare', myth: 'The long-eared runner of field and snow', hp: 8, dmg: 1, speed: 9, reach: 1.2, aggro: 18, xp: 2, prey: 1 }, { c: 0x8a7458, muz: 0xc8b8a0, sx: 0.42, sy: 0.4, sz: 0.38, ears: 1 });
wild('wildboar', { name: 'Wild Boar', myth: 'The tusked boar of oak and thicket', hp: 60, dmg: 10, speed: 6.5, reach: 1.8, aggro: 20, xp: 10, prey: 1, fights: 1, behav: { charge: 1 } }, { c: 0x2e241c, ruff: 0x1a140e, muz: 0x5a4438, sx: 1.25, sy: 0.85, sz: 1.1, tusk: 1, b: 7 });
// Curiosities (Dec 26): never placed by the world's spawners, only by the game's hidden places.
wild('whiterabbit', { name: 'Small White Rabbit', myth: 'It is only a rabbit. Look at the bones, though.', hp: 1600, dmg: 42, speed: 12, reach: 1.7, aggro: 7, xp: 900, fights: 1, behav: { charge: 1 }, resist: { slash: 0.8, pierce: 0.8 } }, { c: 0xf4f0ea, muz: 0xffffff, sx: 0.42, sy: 0.4, sz: 0.38, ears: 1 });
def('hen', { name: 'Hen', myth: "A neighbourhood hen. She is watching you.", beast: true, wild: true, prey: 1, fov: 150, hp: 6, dmg: 2, speed: 6, reach: 1.0, aggro: 6, xp: 1, behav: {},
  build: () => { const g = bird({ c: 0xece4d4, c2: 0xd8c4a0, comb: 1 }, fur(0xece4d4, 3), glow(0x201008, 1)); g.scale.setScalar(0.36); return g; } });
export const WILD_KEYS = ['deer', 'elk', 'ibex', 'aurochs', 'gazelle', 'hare', 'wildboar'];
// Field of view from where the eyes sit. fov = half-angle of clear sight in degrees; side-eyed prey see almost all round,
// forward-eyed hunters see a narrower cone, one eye narrower still, many heads or no eyes at all sense every way.
const SIDE_EYED = /^(horse|bull|goat|deer|bird|boar|sheep)$/, ALL_ROUND = new Set(['hydra', 'orthrus', 'cerberus', 'orochi', 'xiangliu', 'azhidahaka', 'gandabherunda', 'scylla']);
for (const c of ROSTER) { const d = R[c.key], o = c.o || {}; d.kit = c.kit; d.fov = (o.heads ?? 1) > 1 || ALL_ROUND.has(c.key) ? 180 : c.kit === 'orb' || o.smoke || o.legs === 'none' && c.kit !== 'serpent' ? 180 : c.kit === 'spider' || o.legs6 ? 150 : SIDE_EYED.test(o.hd || '') || c.kit === 'bird' ? 150 : 65; }
for (const [k, d] of Object.entries(R)) if (d.fov == null) d.fov = ALL_ROUND.has(k) ? 180 : k === 'cyclops' ? 45 : /wisp|ghost|wraith|spirit|shade|elemental/.test(k) ? 180 : 65;
// Every creature has at least one weakness, read from what it is: ghosts fear the storm, the dead burn, water-things conduct,
// cold-blooded serpents slow in frost, fliers fall to arrows, giants and things of wood and fur burn, metal and stone shatter.
{
  const RC = Object.fromEntries(ROSTER.map(c => [c.key, c]));
  const FIRE_KEYS = /ifrit|hellhound|xiuh|onibi|fire|ember|cacus|surt|bhuta|kasha|wanyudo|salamander|ghaddar|bifang|raiju/i, ICE_KEYS = /ice|frost|rime|yuki|hrim|jotun|wendigo|snow/i;
  for (const [k, d] of Object.entries(R)) {
    const c = RC[k], o = c?.o ?? {}, kit = c?.kit ?? '', r = d.resist = { ...(d.resist || {}) }, b = d.behav || {};
    const add = (t, m) => { if ((r[t] ?? 1) >= 1 && (r[t] ?? 1) < m) r[t] = m; };
    const weak = () => Object.values(r).filter(v => v > 1).length;
    if (r.fire === 0 || FIRE_KEYS.test(k)) { if (r.fire === undefined) r.fire = 0.3; add('frost', 1.6); }
    if (r.frost === 0 || ICE_KEYS.test(k)) { if (r.frost === undefined) r.frost = 0.3; add('fire', 1.6); }
    if (d.spirit) add('shock', 1.5);
    else if (d.undead) add('fire', 1.5);
    if (b.water || o.water || o.fins) add('shock', 1.6);
    if (b.fly || o.fly) add('pierce', 1.4);
    if (kit === 'snake' || o.scaly) add('frost', 1.4);
    if (kit === 'spider' || kit === 'centipede' || o.legs6 || o.mandibles) add('fire', 1.5);
    if (o.mat === 'wood' || o.bark) add('fire', 1.7);
    if (o.mat === 'stone' || o.mat === 'metal') add('blunt', 1.4);
    if (kit === 'beast' || kit === 'horse' || o.fur) add('fire', 1.3);
    if (d.human) { add(o.armor ? 'shock' : 'slash', 1.25); }
    if (kit === 'man' && (o.h ?? 1) >= 1.5) add('pierce', 1.3);
    if (kit === 'elem' || kit === 'orb') add(r.fire < 1 ? 'frost' : r.frost < 1 ? 'fire' : 'shock', 1.5);
    // Light, Dark and Earth: the light burns the dead and the things of the night, the dark smothers the bright ones,
    // the earth brings fliers down and shatters what is brittle (bone, ice, stone that thunder made).
    const res = (t, m) => { if (r[t] === undefined) r[t] = m; };
    const LIGHT_KEYS = /bennu|valkyr|peri$|simargl|sirin|apkallu|shedu|sphinx|kodama|alux|vila|poludnitsa|bifang|jiufeng|uraeus|scarab|anzu|gandabherunda|yali|wisp|cusith/i,
      DARK_KEYS = /shadow|brollachan|sluagh|camazotz|zotz|tzitzimitl|apep|akhekh|chort|bies|shaytan|whitediv|^div$|^gui$|gaki|yecha|bakhtak|barghest|mare$|likho|edimmu|utukku|gallu|onryo|hangingghost|nureonna|kisin|tlacatecolotl/i,
      BRITTLE_KEYS = /skel|bone|spartoi|gashadokuro|wight|haugbui|ushabti/i;
    if (d.undead || d.spirit) { add('holy', 2); res('dark', 0.5); }
    if (b.nocturnal) { add('holy', 1.4); res('dark', 0.7); }
    if (DARK_KEYS.test(k)) { add('holy', 1.6); r.dark = 0.3; }
    if (LIGHT_KEYS.test(k)) { add('dark', 1.5); r.holy = 0.4; }
    if (d.human) add('dark', 1.2);
    if (b.fly || o.fly) add('earth', 1.5);
    if (ICE_KEYS.test(k) || BRITTLE_KEYS.test(k)) add('earth', 1.45);
    if (k === 'raiju' || k === 'iele' || r.shock === 0) add('earth', 1.5);
    if (o.mat === 'stone' || o.mat === 'metal') res('earth', 0.5);
    // Earth's two branches: wood roots split stone and drink the water-things; metal fells what is wood and cuts open hide.
    if (b.water || o.water || o.fins || o.mat === 'stone') add('wood', 1.45);
    if (o.mat === 'wood' || o.bark || k === 'kodama') { r.wood = 0.3; add('metal', 1.6); }
    if (kit === 'beast' || kit === 'horse' || o.fur || d.beast) add('metal', 1.2);
    if (o.mat === 'metal') { res('metal', 0.4); add('wood', 1.2); }
    if (o.mat === 'stone') res('metal', 0.6);
    // Subcategories of the other elements. Magma: fire-born things shrug off flame but not molten rock; ice and wood melt and burn.
    if (r.fire !== undefined && r.fire < 1) res('magma', Math.max(0.5, r.fire)); if (ICE_KEYS.test(k) || o.mat === 'wood' || o.bark) add('magma', 1.6);
    // Water douses fire-things; the sea's own creatures barely feel it. Wind tears fliers and smoke; stone and metal stand in it.
    if (r.fire === 0 || FIRE_KEYS.test(k)) add('water', 1.6); if (b.water || o.water || o.fins) res('water', 0.3);
    if (b.fly || o.fly) add('wind', 1.3); if (o.smoke || (b.float && kit !== 'orb')) add('wind', 1.6); if (o.mat === 'stone' || o.mat === 'metal') res('wind', 0.6);
    // Moon: shapeshifters cannot bear it; spirits and the dead feel it more than the living.
    if (/were|ulfhed|nahual|hulijing|kitsune|pooka|selkie|vukodlak|pricolici|lycaon|wulver|aswang|tikbalang|wayob|teyollocuani|cadejo|nekomata|mare$/i.test(k)) add('moon', 1.7);
    if (d.spirit || d.undead) add('moon', 1.3);
    // Void: nothing resists it (the game ignores any resistance), and spirits and elementals unravel in it.
    if (d.spirit || kit === 'elem' || kit === 'orb') add('void', 1.5);
    // Flame, Ice, Thunder, Sun and Shadow start from their base element, then lean their own way.
    for (const [sub, base] of [['flame', 'fire'], ['ice', 'frost'], ['thunder', 'shock'], ['sun', 'holy'], ['shadow', 'dark']]) if (r[base] !== undefined && r[sub] === undefined) r[sub] = r[base];
    if (o.mat === 'wood' || o.bark || o.fur || kit === 'beast') add('flame', 1.5);
    if (r.fire === 0 || FIRE_KEYS.test(k)) add('ice', 1.8);
    if (o.mat === 'metal') add('thunder', 1.6); if (b.water || o.water || o.fins) add('thunder', 1.7);
    if (b.nocturnal || DARK_KEYS.test(k)) add('sun', 1.6);
    if (LIGHT_KEYS.test(k)) add('shadow', 1.6); if (d.human) add('shadow', 1.3);
    if (!weak()) { const opts = ['fire', 'frost', 'shock', 'pierce', 'blunt'].filter(t => (r[t] ?? 1) >= 1); let h = 0; for (const ch of k) h = (h * 31 + ch.charCodeAt(0)) >>> 0; add(opts[h % opts.length], 1.35); }
  }
}
const RO = Object.fromEntries(ROSTER.map(c => [c.key, c.o || {}]));
// The new elements, three thousand years younger than the rest: how each kind of body takes them.
for (const [k, d] of Object.entries(R)) { const b = d.behav || {}, r = (d.resist ??= {}), set = (t, v) => { if (r[t] === undefined && v !== 1) r[t] = +v.toFixed(2); }, big = d.hp > 200;
  const o = RO[k] || {}, stone = o.mat === 'stone' || k === 'golem', metal = d.machine || o.mat === 'metal' || k === 'talos', spirit = d.spirit, dead = d.undead, mean = (a, b_) => ((r[a] ?? 1) + (r[b_] ?? 1)) / 2;
  set('gravity', b.fly || o.fly ? 1.4 : spirit ? 0.6 : big ? 1.15 : 1); set('magnetic', metal || o.armor || k === 'enforcer' ? 1.6 : spirit ? 0.7 : d.beast ? 0.85 : 1); set('sonic', stone ? 1.5 : d.beast ? 1.25 : dead ? 0.85 : 1);
  set('plasma', Math.max(0.35, Math.min(1.5, mean('fire', 'shock')))); set('laser', spirit ? 0.75 : metal ? 0.85 : dead ? 1.2 : (r.holy ?? 1) > 1.3 ? 1.2 : 1); set('radiation', dead ? 0.4 : metal || stone ? 0.5 : d.human ? 1.25 : d.beast ? 1.2 : 1);
  set('data', d.machine ? 1.9 : k === 'wireddead' ? 1.6 : d.human ? 1.25 : d.beast ? 0.75 : dead ? 0.85 : 1); set('nano', metal || stone ? 1.4 : dead ? 1.2 : spirit ? 0.6 : 1); set('chrono', spirit ? 1.25 : dead ? 1.2 : big ? 0.85 : 1); }
export const ENEMIES = R;
export const ENEMY_KEYS = Object.keys(R);

// Merge static meshes inside each group to cut draw calls; animated groups (limbs, heads, wings) stay separate.
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
export function bake(root) {
  root.updateMatrixWorld(true);
  const visit = grp => {
    const byMat = new Map();
    for (const c of [...grp.children]) {
      if (c.isMesh && !c.isSkinnedMesh && c.children.length === 0 && c.visible && !Array.isArray(c.material) && !c.material.transparent) { if (!byMat.has(c.material)) byMat.set(c.material, []); byMat.get(c.material).push(c); }
      else if (!c.isLight) visit(c);
    }
    for (const [m, list] of byMat) {
      if (list.length < 2) continue;
      const geos = list.map(mesh => { mesh.updateMatrix(); let g = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone(); for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k); if (!g.attributes.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); return g.applyMatrix4(mesh.matrix); });
      const merged = mergeGeometries(geos); if (!merged) continue;
      list.forEach(mesh => grp.remove(mesh));
      const nm = new THREE.Mesh(merged, m); nm.castShadow = true; nm.receiveShadow = true; grp.add(nm);
    }
  };
  visit(root);
  return root;
}
