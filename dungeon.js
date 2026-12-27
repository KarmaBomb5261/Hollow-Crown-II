// Dungeon interiors: rooms and corridors on a 12 m grid, built when you walk in and thrown away when you leave.
import * as K from './kit.js';
import * as CY from './city.js';
import * as E from './engine.js';
import * as M from './models.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { addBox, clearDungeonBoxes, DUNGEON_X } from './world.js';
import { REGIONS } from './regions.js';
import { ROSTER } from './roster.js';
// Wider-bestiary creatures small enough for halls; tombs and barrows only take the dead and the ghostly.
const FITS = new Set(ROSTER.filter(c => (c.o.h ?? 1) < 2 && !c.o.water).map(c => c.key)), GHOSTLY = new Set(ROSTER.filter(c => c.o.undead || c.kit === 'skel' || c.kit === 'spirit' || c.kit === 'ribbon').map(c => c.key));
const THREE = E.THREE, { rng } = E;

const CELL = 12, WALL_H = 6.5;
const LOOK = {
  barrow: { floor: 0x5a5c60, wall: 0x8a9088, torch: 0x60d0ff, fog: 0x06080a, kind: 'stone' },
  cave: { floor: 0x4a4a4c, wall: 0x6a6a68, torch: 0xff9a40, fog: 0x080604, kind: 'stone' },
  tomb: { floor: 0xa88a60, wall: 0xc8a878, torch: 0xffb050, fog: 0x0c0804, kind: 'stone' },
  temple: { floor: 0x6a7060, wall: 0x8a9478, torch: 0x80ff90, fog: 0x060a06, kind: 'stone' },
  ice: { floor: 0x9aa8b8, wall: 0xb8c8d8, torch: 0x9ad8ff, fog: 0x0a0e14, kind: 'stone' },
  hill: { floor: 0x4e5a4a, wall: 0x6a7060, torch: 0xd0ff80, fog: 0x060a04, kind: 'stone' },
};
const UNDEAD = ['wight', 'wightarcher', 'revenant', 'strigoi', 'banshee', 'jiangshi', 'wisp', 'necromancer'];
const THEME_FOES = { barrow: UNDEAD, tomb: ['revenant', 'jiangshi', 'wight', 'necromancer', 'lamia'], cave: null, temple: null, ice: ['troll', 'wight', 'revenant', 'fenwolf'], hill: ['cusith', 'leshen', 'wisp', 'banshee'] };

// Lay out rooms with a random walk; the last room is the boss's.
export function layout(seed, rooms) {
  const r = rng(seed), open = new Map(), list = [], key = (i, j) => i + ',' + j;
  let ci = 0, cj = 0, dir = 0;
  const room = (i, j, w, h) => { const cells = []; for (let a = 0; a < w; a++) for (let b = 0; b < h; b++) { open.set(key(i + a, j + b), 'room'); cells.push([i + a, j + b]); } return { i, j, w, h, cells, cx: i + (w - 1) / 2, cz: j + (h - 1) / 2 }; };
  list.push(room(0, 0, 2, 2));
  for (let n = 1; n < rooms; n++) {
    const from = list[n === 1 ? 0 : Math.floor(r() * list.length * 0.4 + list.length * 0.6)] ?? list[list.length - 1];
    const dirs = [[1, 0], [0, 1], [-1, 0], [0, -1]]; let placed = false;
    for (let t = 0; t < 12 && !placed; t++) {
      dir = Math.floor(r() * 4); const [dx, dz] = dirs[dir], len = 2 + Math.floor(r() * 3), w = 1 + Math.floor(r() * 2) + (n === rooms - 1 ? 1 : 0), h = 1 + Math.floor(r() * 2) + (n === rooms - 1 ? 1 : 0);
      let i = Math.round(from.cx + dx * (from.w / 2 + 0.5)), j = Math.round(from.cz + dz * (from.h / 2 + 0.5)); const path = [];
      for (let s = 0; s < len; s++) { path.push([i, j]); i += dx; j += dz; }
      const ri = dx < 0 ? i - w + 1 : dx > 0 ? i : i - Math.floor(w / 2), rj = dz < 0 ? j - h + 1 : dz > 0 ? j : j - Math.floor(h / 2);
      let clash = false; for (let a = -1; a <= w; a++) for (let b = -1; b <= h; b++) if (open.get(key(ri + a, rj + b)) === 'room') clash = true;
      if (clash) continue;
      for (const [a, b] of path) if (!open.has(key(a, b))) open.set(key(a, b), 'hall');
      list.push(room(ri, rj, w, h)); placed = true;
    }
    if (!placed) break;
  }
  return { open, rooms: list };
}

// Underline columns: tiled or raw concrete, with a lit band and the platform's stripe.
function column(theme) { const g = new THREE.Group(), con = K.concrete(theme === 'tomb' ? 0xb8a078 : theme === 'ice' ? 0xa0b0bc : 0x8e9090), c = LOOK[theme]?.torch ?? 0x60d0ff; const add = (w, h, y, m) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), m); o.position.y = y; g.add(o); }; add(0.9, WALL_H, WALL_H / 2, con); add(1.1, 0.3, 0.15, K.steel(0x3a4046)); add(0.94, 0.22, 2.5, K.steel(0x202428)); add(0.96, 0.05, 2.66, new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 1.6 })); return g; }
// A dead train standing at a platform, a row of lockers, a vending machine: whatever suits the place.
function trainCar() { const g = new THREE.Group(), st = K.steel(0x8a949c), dk = K.steel(0x15181c), add = (w, h, d, x, y, z, m) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); g.add(o); }; add(2.7, 2.7, 9, 0, 1.9, 0, st); add(2.74, 0.5, 9.02, 0, 0.95, 0, K.steel(0x2a5a8a)); add(2.4, 0.5, 8.4, 0, 0.35, 0, dk); for (const z of [-3.3, -1.1, 1.1, 3.3]) add(2.76, 0.85, 1.5, 0, 2.2, z, new THREE.MeshStandardMaterial({ color: 0x10161c, emissive: z === 1.1 ? 0x40607a : 0, emissiveIntensity: 0.7, roughness: 0.1 })); for (const s of [-1, 1]) add(0.3, 0.2, 0.05, s * 0.9, 1.1, 4.52, new THREE.MeshStandardMaterial({ color: 0xfff0c0, emissive: 0xffe0a0, emissiveIntensity: 1.5 })); return g; }
function vending() { const g = new THREE.Group(), add = (w, h, d, x, y, z, m) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); g.add(o); }; add(1, 1.9, 0.75, 0, 0.95, 0, K.steel(0x8a2030)); add(0.62, 1.2, 0.03, -0.13, 1.2, 0.38, new THREE.MeshStandardMaterial({ color: 0x90d8ff, emissive: 0x60b0e0, emissiveIntensity: 1.2 })); add(0.5, 0.18, 0.03, -0.13, 0.35, 0.38, K.steel(0x101214)); return g; }

// Build the interior at a slot outside the world. Returns what the game needs to run it.
export function buildDungeon(scene, d, slot = 0) {
  const look = LOOK[d.theme] ?? LOOK.barrow, L = layout(d.seed ?? (d.name.length * 7919 + 13), d.rooms);
  const ox = DUNGEON_X + slot * 900, oz = 0, cellPos = (i, j) => [ox + i * CELL, oz + j * CELL];
  const g = new THREE.Group(), floorM = E.mat(look.kind, look.floor, { rep: 2, bump: 2 }), wallM = E.mat('stone', look.wall, { rep: 2, bump: 4 });
  const fl = [], ce = [], wa = [];
  clearDungeonBoxes();
  const isOpen = (i, j) => L.open.has(i + ',' + j);
  for (const k of L.open.keys()) {
    const [i, j] = k.split(',').map(Number), [x, z] = cellPos(i, j);
    fl.push(new THREE.PlaneGeometry(CELL, CELL).rotateX(-Math.PI / 2).translate(x, 0, z));
    ce.push(new THREE.PlaneGeometry(CELL, CELL).rotateX(Math.PI / 2).translate(x, WALL_H, z));
    for (const [di, dj, rot] of [[1, 0, Math.PI / 2], [-1, 0, Math.PI / 2], [0, 1, 0], [0, -1, 0]]) {
      if (isOpen(i + di, j + dj)) continue;
      const wx = x + di * CELL / 2, wz = z + dj * CELL / 2;
      wa.push(new THREE.BoxGeometry(CELL + 0.8, WALL_H, 0.8).rotateY(rot).translate(wx, WALL_H / 2, wz));
      addBox({ x: wx, z: wz, rot, hw: CELL / 2 + 0.4, hd: 0.4 }, true);
    }
  }
  const worldUV = geo => { const P = geo.attributes.position, N = geo.attributes.normal, uv = geo.attributes.uv; for (let i = 0; i < P.count; i++) { const nx = Math.abs(N.getX(i)), ny = Math.abs(N.getY(i)), x = P.getX(i), y = P.getY(i), z = P.getZ(i); if (ny > 0.5) uv.setXY(i, x / 7, z / 7); else if (nx > 0.5) uv.setXY(i, z / 7, y / 7); else uv.setXY(i, x / 7, y / 7); } uv.needsUpdate = true; return geo; };
  const mk = (gs, m) => { const mesh = new THREE.Mesh(worldUV(mergeGeometries(gs)), m); mesh.receiveShadow = true; g.add(mesh); return mesh; };
  mk(fl, floorM); mk(ce, wallM); mk(wa, wallM);
  // pillars and rubble in rooms, torches on the walls
  const r = rng((d.seed ?? 1) + 99), torches = [], torchM = new THREE.MeshStandardMaterial({ color: look.torch, emissive: look.torch, emissiveIntensity: 5 });
  for (const rm of L.rooms) {
    { const q = r(), wx = ox + (rm.i + rm.w - 0.5) * CELL - 1, wz = oz + (rm.j - 0.5) * CELL + 1; // furniture against the walls
      if (rm !== L.rooms[0] && rm.w >= 2 && ['barrow', 'cave', 'tomb'].includes(d.theme) && q < 0.6) { const t = trainCar(), tx = ox + (rm.i + rm.w - 0.5) * CELL - 2.4, tz = oz + (rm.j + 0.0) * CELL + 0.2; t.position.set(tx, 0, tz); g.add(t); addBox({ x: tx, z: tz, rot: 0, hw: 1.45, hd: 4.6 }, true); }
      else if (q > 0.55 && rm !== L.rooms[0]) { const v = vending(); v.position.set(wx, 0, wz - 0.1); g.add(v); addBox({ x: wx, z: wz - 0.1, rot: 0, hw: 0.5, hd: 0.4 }, true); } }
    if (rm.w * rm.h >= 4) for (const [a, b] of [[0.25, 0.25], [0.75, 0.25], [0.25, 0.75], [0.75, 0.75]]) { const x = ox + (rm.i - 0.5 + rm.w * a) * CELL, z = oz + (rm.j - 0.5 + rm.h * b) * CELL; const p = column(d.theme); p.position.set(x, 0, z); g.add(p); addBox({ x, z, rot: 0, hw: 0.6, hd: 0.6 }, true); }
    const [cx, cz] = [ox + rm.cx * CELL, oz + rm.cz * CELL];
    const t = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.14, 2.4), torchM); t.position.set(cx + (rm.w * CELL / 2 - 0.5) * (r() < 0.5 ? 1 : -1), 3.4, cz); g.add(t); torches.push(t.position);
  }
  scene.add(g);
  // enemies: a few per room, the boss in the last
  const R = REGIONS.find(x => x.key === d.region) ?? REGIONS[4], wild = (R.wild || []).filter(k => FITS.has(k)), pool = THEME_FOES[d.theme] ? [...THEME_FOES[d.theme], ...wild.filter(k => GHOSTLY.has(k))] : [...R.enemies, ...wild], spawns = [];
  L.rooms.forEach((rm, n) => {
    if (n === 0) return;
    const last = n === L.rooms.length - 1, count = last ? (d.extra ?? 2) : 1 + Math.floor(r() * 3);
    for (let q = 0; q < count; q++) { const [ci, cj] = rm.cells[Math.floor(r() * rm.cells.length)], [x, z] = cellPos(ci, cj); spawns.push({ key: pool[Math.floor(r() * pool.length)], x: x + (r() - 0.5) * 6, z: z + (r() - 0.5) * 6 }); }
    if (last) { const [x, z] = [ox + rm.cx * CELL, oz + rm.cz * CELL]; spawns.push({ key: d.boss[0], name: d.boss[1], x, z, boss: true }); }
  });
  // chests: one in a side room, the reward chest by the boss
  const chests = [], lastR = L.rooms[L.rooms.length - 1];
  // every chest has a lock from none to Master, set by the dungeon's seed; the great chest by the boss is always locked
  const lockRoll = big => { const x = r(); return big ? 1 + Math.floor(x * 5) : x < 0.3 ? 0 : 1 + Math.floor(Math.pow(r(), 1.4) * 5); };
  const chestAt = (rm, big, dx = 2) => { const ch = M.chest(); const x = ox + rm.cx * CELL + (big ? 0 : dx), z = oz + (rm.j - 0.5) * CELL + 1.4; ch.position.set(x, 0, z); if (big) ch.scale.setScalar(1.3); g.add(ch); chests.push({ mesh: ch, pos: ch.position, big, i: chests.length, lock: lockRoll(big) }); };
  L.rooms.forEach((rm, n) => { if (n > 0 && n < L.rooms.length - 1 && (n === Math.floor(L.rooms.length / 2) || r() < 0.45)) chestAt(rm, false, r() < 0.5 ? 2 : -2); });
  chestAt(lastR, true);
  const [ex, ez] = cellPos(0, 0); const exit = new THREE.Vector3(ex - CELL / 2 + 1.5, 0, ez);
  const door = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 3.4), new THREE.MeshStandardMaterial({ color: 0xd8e8ff, emissive: 0x8090a0, emissiveIntensity: 1.5 })); door.position.set(ex - CELL / 2 + 0.45, 1.7, ez); door.rotation.y = Math.PI / 2; g.add(door);
  g.traverse(o => { if (o.isMesh) { o.receiveShadow = true; if (o.geometry.type !== 'PlaneGeometry') o.castShadow = true; } });
  return { group: g, spawns, chests, exit, start: new THREE.Vector3(ex + 1, 0, ez), torches, look, dispose() { scene.remove(g); clearDungeonBoxes(); g.traverse(o => { if (o.isMesh && o.geometry) o.geometry.dispose(); }); } };
}

// ---------- building interiors ----------
// Every town building opens into a room built on demand far from the world, like a dungeon: homes have beds, a hearth and the owner's chest;
// shops have a counter, shelves of goods and a locked stock chest.
export const INTERIOR_X = DUNGEON_X + 5000;
const IN_LOOK = {
  vale: { wall: 'plaster', wc: 0xd8d4cc, floor: 0x8a6a48 }, norse: { wall: 'brick', wc: 0x8a5a48, floor: 0x5a4434 }, frost: { wall: 'stone', wc: 0xa8b0b8, floor: 0x5a5450 }, fen: { wall: 'thatch', wc: 0x7a8488, floor: 0x4a4440 },
  desert: { wall: 'plaster', wc: 0xd8b88a, floor: 0xb89a6a }, eastern: { wall: 'plaster', wc: 0xf0e8d8, floor: 0x8a6a40 }, coast: { wall: 'plaster', wc: 0xa8c8c8, floor: 0x6a5030 },
  celtic: { wall: 'plaster', wc: 0xb8a080, floor: 0x5a4a30 }, jungle: { wall: 'plaster', wc: 0xc89a6a, floor: 0x7a5a3a },
};
export function buildInterior(scene, b) {
  const lk = IN_LOOK[b.style] ?? IN_LOOK.vale, r = rng((b.seed ?? 7) * 7 + 3), g = new THREE.Group();
  const W = b.shop ? 12 : 10, D = b.shop ? 9 : 8, Hh = 3.4, ox = INTERIOR_X, oz = 0;
  clearDungeonBoxes();
  const wallM = E.mat(lk.wall, lk.wc, { rep: 1, bump: 1 }), floorM = E.mat('plank', lk.floor, { rep: 2 }), wood = E.mat('plank', 0x5a3a22, { rep: 1 }), dark = E.mat('plank', 0x3a2414, { rep: 1 }), cloth = c => E.mat('cloth', c, { rep: 1 });
  const add = (geo, m, x, y, z, ry = 0, solid = null) => { const o = new THREE.Mesh(geo, m); o.position.set(ox + x, y, oz + z); o.rotation.y = ry; o.castShadow = o.receiveShadow = true; g.add(o); if (solid) addBox({ x: ox + x, z: oz + z, rot: ry, hw: solid[0], hd: solid[1] }, true); return o; };
  add(new THREE.BoxGeometry(W, 0.2, D), floorM, 0, -0.1, 0); add(new THREE.BoxGeometry(W, 0.2, D), dark, 0, Hh + 0.1, 0);
  for (const [x, z, w, d] of [[0, -D / 2, W, 0.3], [0, D / 2, W, 0.3], [-W / 2, 0, 0.3, D], [W / 2, 0, 0.3, D]]) add(new THREE.BoxGeometry(w, Hh, d), wallM, x, Hh / 2, z, 0, [w / 2, d / 2]);
  // the door you came in by, on the west wall
  const door = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 2.4), new THREE.MeshStandardMaterial({ color: 0xffe0a0, emissive: 0xc09050, emissiveIntensity: 1.2 })); door.position.set(ox - W / 2 + 0.17, 1.2, oz); door.rotation.y = Math.PI / 2; g.add(door);
  const torches = [], chests = [];
  // a wall screen and a window onto the neon street, where the hearth used to be
  const lit = (c, k) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: k });
  add(new THREE.BoxGeometry(2, 0.5, 0.45), K.steel(0x2a2e34), 0, 0.25, -D / 2 + 0.42, 0, [1, 0.25]); add(new THREE.BoxGeometry(1.7, 0.95, 0.06), K.steel(0x101214), 0, 1.35, -D / 2 + 0.2); add(new THREE.PlaneGeometry(1.6, 0.86), lit([0x2a6a9a, 0x8a3a6a, 0x3a8a5a][Math.floor(r() * 3)], 1.1), 0, 1.35, -D / 2 + 0.235); torches.push(new THREE.Vector3(ox, 2.6, oz - D / 2 + 1.4));
  add(new THREE.BoxGeometry(1.8, 1.2, 0.06), K.steel(0x3a3f46), -W / 2 + 2.6, 1.7, D / 2 - 0.17); add(new THREE.PlaneGeometry(1.65, 1.05), lit([0xff5a90, 0x40b0ff, 0xffa040][Math.floor(r() * 3)], 0.8), -W / 2 + 2.6, 1.7, D / 2 - 0.205, Math.PI);
  for (const x of [-W / 4, W / 4]) add(new THREE.BoxGeometry(1.8, 0.05, 0.16), lit(0xfff0d8, 2.4), x, Hh - 0.05, 0); torches.push(new THREE.Vector3(ox, 2.9, oz + 1));
  add(new THREE.BoxGeometry(2.2, 0.03, 1.6), cloth(0x7a2a1a), 0.5, 0.02, 0.5); // rug
  const table = (x, z) => { add(new THREE.BoxGeometry(1.6, 0.08, 0.9), wood, x, 0.78, z, 0, [0.8, 0.45]); for (const [a, c] of [[-0.7, -0.35], [0.7, -0.35], [-0.7, 0.35], [0.7, 0.35]]) add(new THREE.BoxGeometry(0.08, 0.76, 0.08), dark, x + a, 0.38, z + c); for (const s of [-1, 1]) add(new THREE.BoxGeometry(0.4, 0.45, 0.4), wood, x + s * 1.1, 0.23, z); };
  const shelf = (x, z, ry, goods) => { add(new THREE.BoxGeometry(2, 2, 0.45), dark, x, 1, z, ry, ry ? [0.23, 1] : [1, 0.23]); for (let i = 0; i < (goods ? 9 : 5); i++) { const c = [0xa04030, 0x3a6a9a, 0xc8a040, 0x4a8a4a, 0xe0d8c0][i % 5]; const o = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.26, 0.22), cloth(c)); const off = -0.75 + (i % 4) * 0.5; o.position.set(ox + x + (ry ? 0 : off), 0.5 + Math.floor(i / 4) * 0.6, oz + z + (ry ? off : 0)); g.add(o); } };
  const lockFor = (base) => { const x = r(); return Math.min(5, Math.max(1, base + Math.floor(x * 3))); };
  if (b.shop) {
    add(new THREE.BoxGeometry(0.6, 1.05, 4), wood, 1.5, 0.52, 0, 0, [0.3, 2]); // counter
    shelf(W / 2 - 0.4, -1.5, Math.PI / 2, true); shelf(W / 2 - 0.4, 1.8, Math.PI / 2, true); shelf(-1.5, D / 2 - 0.4, 0, true);
    { const v = vending(); v.position.set(ox - W / 2 + 1.2, 0, oz - D / 2 + 0.6); g.add(v); addBox({ x: ox - W / 2 + 1.2, z: oz - D / 2 + 0.6, rot: 0, hw: 0.5, hd: 0.4 }, true); add(new THREE.BoxGeometry(0.45, 0.3, 0.4), K.steel(0x2a2e34), 1.5, 1.2, -1.2); add(new THREE.PlaneGeometry(0.38, 0.24), lit(0x60e0a0, 1.2), 1.27, 1.25, -1.2, -Math.PI / 2); }
    const ch = M.chest(); ch.position.set(ox + W / 2 - 1.1, 0, oz + D / 2 - 1.2); ch.rotation.y = Math.PI; g.add(ch); chests.push({ mesh: ch, pos: ch.position, i: 0, lock: lockFor(2), kind: 'stock' });
  } else {
    const beds = b.beds ?? 1; for (let i = 0; i < beds; i++) { const x = W / 2 - 1.3, z = -D / 2 + 1.4 + i * 2.2; add(new THREE.BoxGeometry(2, 0.45, 1.1), wood, x, 0.22, z, 0, [1, 0.55]); add(new THREE.BoxGeometry(1.9, 0.18, 1.0), cloth([0xb0a080, 0x8a4a3a, 0x4a5a7a][i % 3]), x, 0.52, z); add(new THREE.BoxGeometry(0.4, 0.14, 0.7), cloth(0xe8e0d0), x + 0.7, 0.66, z); }
    table(-1, 1.2); shelf(-W / 2 + 2.2, -D / 2 + 0.4, 0, false);
    const ch = M.chest(); ch.position.set(ox + W / 2 - 1.1, 0, oz + D / 2 - 1); ch.rotation.y = Math.PI; g.add(ch); chests.push({ mesh: ch, pos: ch.position, i: 0, lock: lockFor(b.owner ? 1 : 0), kind: 'home' });
  }
  addBox({ x: ch0(chests).x, z: ch0(chests).z, rot: 0, hw: 0.5, hd: 0.35 }, true);
  scene.add(g);
  const exit = new THREE.Vector3(ox - W / 2 + 0.6, 0, oz), start = new THREE.Vector3(ox - W / 2 + 1.6, 0, oz);
  return { group: g, spawns: [], chests, exit, start, torches, look: { torch: 0xffa050 }, interior: true, sleepAt: new THREE.Vector3(ox + W / 2 - 1.3, 0.6, oz - D / 2 + 1.4), standAt: new THREE.Vector3(ox + (b.shop ? 2.4 : 0.6), 0, oz + (b.shop ? 0 : -1.4)),
    dispose() { scene.remove(g); clearDungeonBoxes(); g.traverse(o => { if (o.isMesh && o.geometry) o.geometry.dispose(); }); } };
}
const ch0 = list => list[0].pos;

// ---------- the Bloodsand Arena: a ring of sand walled in stone, under a canopy of banners ----------
export const ARENA_X = DUNGEON_X + 6000;
export function buildArena(scene) {
  const g = new THREE.Group(), ox = ARENA_X, R0 = 22; clearDungeonBoxes();
  const sand = E.mat('sand', 0xc8a670, { rep: 6 }), stone = E.mat('stone', 0x9a8a70, { rep: 2, bump: 1.5 }), dark = E.mat('stone', 0x6a5a48, { rep: 2 }), cloth = c => E.mat('cloth', c, { rep: 1, side: THREE.DoubleSide });
  const add = (o, x, y, z) => { o.position.set(ox + x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  add(new THREE.Mesh(new THREE.CircleGeometry(R0 + 2, 48), sand), 0, 0.01, 0).rotation.x = -Math.PI / 2;
  // the wall: segments, each solid, with a gate gap on the west
  const segs = 28; for (let i = 0; i < segs; i++) { const a = i / segs * Math.PI * 2; if (Math.abs(Math.atan2(Math.sin(a - Math.PI), Math.cos(a - Math.PI))) < 0.12) continue;
    const x = Math.cos(a) * R0, z = Math.sin(a) * R0, w = 2 * Math.PI * R0 / segs + 0.1, m = add(new THREE.Mesh(new THREE.BoxGeometry(0.8, 3.2, w), stone), x, 1.6, z); m.rotation.y = -a;
    addBox({ x: ox + x, z, rot: -a, hw: 0.4, hd: w / 2 }, true);
    // stepped seats behind the wall
    for (let k = 1; k <= 3; k++) { const s2 = add(new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.6, w * (1 + k * 0.07)), dark), Math.cos(a) * (R0 + k * 1.4), 3.2 + k * 0.6, Math.sin(a) * (R0 + k * 1.4)); s2.rotation.y = -a; } }
  const torches = [];
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + 0.2, x = Math.cos(a) * (R0 - 0.8), z = Math.sin(a) * (R0 - 0.8);
    add(new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 3, 6), dark), x, 1.5, z);
    const f = add(new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffb050 })), x, 3.1, z); torches.push(f.position.clone());
    const b = add(new THREE.Mesh(new THREE.PlaneGeometry(1.2, 3), cloth([0x8a1a10, 0x1a3a8a, 0xc89a20, 0x2a6a2a][i % 4])), Math.cos(a) * (R0 + 0.45), 4.8, Math.sin(a) * (R0 + 0.45)); b.rotation.y = -a + Math.PI / 2; }
  const gate = add(new THREE.Mesh(new THREE.PlaneGeometry(2.6, 3), new THREE.MeshStandardMaterial({ color: 0xffe0a0, emissive: 0xc09050, emissiveIntensity: 1.1, side: THREE.DoubleSide })), -R0 - 0.3, 1.5, 0); gate.rotation.y = Math.PI / 2;
  const start = new THREE.Vector3(ox - R0 + 4, 0, 0), exit = new THREE.Vector3(ox - R0 + 0.6, 0, 0);
  scene.add(g);
  return { group: g, spawns: [], chests: [], exit, start, torches, look: { torch: 0xffb050, fog: 0x2a1e14 }, interior: true, arena: true,
    dispose() { scene.remove(g); clearDungeonBoxes(); g.traverse(o => { if (o.isMesh && o.geometry) o.geometry.dispose(); }); } };
}
