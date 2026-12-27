// The wider world of Aurenth: nine regions around the Vale of Harrow, the ground they stand on,
// the roads between them, and where towns flatten the land.
import { clamp, lerp, smooth, fbm, ridge, hash } from './engine.js';
import { WILD } from './roster.js';

export const WORLD = 6144, HALF = WORLD / 2, CELL = WORLD / 3, WATER = -5;
// the lands keep their 6 km layout; the sea runs on to 8 km across so the continent has open water and islands all round
export const HALF_W = 4096;
// Dungeon interiors live far outside the map, on a flat floor at height 0.
export const DUNGEON_X = 9000;

// Regions in a 3 x 3 grid. Row 0 is the north (negative z).
export const REGIONS = [
  { key: 'jotunfell', name: 'Kaldheim District', old: 'Jotunfell', myth: 'Norse: the frost-giant mountains', pal: 'frost', B: 30, A: 34, R: 230, lakes: 2, danger: 8, trees: { pine: 1 }, treeD: 0.45, rocks: 1.6,
    blurb: "Glaciers, research domes and the fallen halls of the frost giants. The cold here is old enough to have a name.",
    enemies: ['troll', 'lindworm', 'golem', 'wildhunt', 'cyclops', 'fenwolf', 'wight', 'revenant'], namesA: ['Ymir', 'Hrim', 'Kald', 'Isen', 'Jotun', 'Frost', 'Skadi', 'Thrym'], namesB: ['fell', 'gard', 'jokul', 'heim', 'skarth', 'brekka'] },
  { key: 'greyfen', name: 'Brannoc District', old: 'the Greyfen', myth: 'Celtic and Slavic: marsh of drowned spirits', pal: 'fen', B: -1, A: 7, R: 8, lakes: 22, danger: 3, trees: { dead: 0.6, oak: 0.4 }, treeD: 0.35, rocks: 0.4,
    blurb: "Reed and black water, pump houses and flooded stations. The dead walk here more than the living.",
    enemies: ['wight', 'wightarcher', 'revenant', 'strigoi', 'banshee', 'wisp', 'barghest', 'kelpie', 'necromancer', 'bandit'], namesA: ['Morr', 'Dubh', 'Vod', 'Crann', 'Bog', 'Mara', 'Leth', 'Gall'], namesB: ['mire', 'moss', 'fen', 'holm', 'carr', 'pool'] },
  { key: 'kumohara', name: 'Kitsugawa District', old: 'Kumohara', myth: 'Japanese: the cloud-plain of the yokai', pal: 'kumo', B: 14, A: 30, R: 150, lakes: 5, danger: 6, trees: { maple: 0.6, pine: 0.4 }, treeD: 0.6, rocks: 1,
    blurb: "Red maples, mountain shrines, neon and fox-spirits. The oni come down from the passes when the bells fall silent.",
    enemies: ['oni', 'tengu', 'jorogumo', 'nue', 'gashadokuro', 'kappa', 'bandit', 'banditarcher'], namesA: ['Kumo', 'Kitsu', 'Tsuki', 'Yama', 'Kaze', 'Hoshi', 'Kage', 'Ame'], namesB: ['dera', 'mura', 'zaka', 'gawa', 'mine', 'tani'] },
  { key: 'hrimmark', name: 'Jarnvik District', old: 'Hrimmark', myth: 'Norse: the highland holds of the Hrimborn', pal: 'norse', B: 10, A: 28, R: 85, lakes: 6, danger: 3, trees: { pine: 0.8, oak: 0.2 }, treeD: 0.7, rocks: 1.2,
    blurb: "Pine highlands, fjord harbours, foundries and rune stones. Every hill has a vault, and most of them are not quiet.",
    enemies: ['fenwolf', 'troll', 'wildhunt', 'wight', 'wightarcher', 'barghest', 'bandit', 'banditarcher', 'marauder'], namesA: ['Ulf', 'Hrafn', 'Svart', 'Jarn', 'Myrk', 'Bjorn', 'Sigr', 'Grim'], namesB: ['haug', 'berg', 'dal', 'holt', 'vik', 'stad'] },
  { key: 'vale', name: 'Harrowmere District', old: 'the Vale of Harrow', myth: 'The middle district, where every people met first', pal: 'vale', B: 3, A: 16, R: 24, lakes: 8, danger: 0, trees: { oak: 0.55, pine: 0.45 }, treeD: 0.55, rocks: 0.8,
    blurb: "Towers, parkland and Pantheon Plaza, where the gods of every land sit side by side.",
    enemies: ['fenwolf', 'boar', 'satyr', 'wisp', 'cusith', 'harpy', 'griffin', 'goldenlion', 'bandit', 'banditarcher'], namesA: ['Harrow', 'Thorn', 'Ash', 'Elder', 'Mill', 'Brook', 'Wold', 'Oak'], namesB: ['ley', 'field', 'wick', 'ford', 'stead', 'hollow'] },
  { key: 'sahrun', name: 'Sahrun District', old: 'Sahrun Reach', myth: "Egyptian and Mesopotamian: the solar desert", pal: 'desert', B: 4, A: 8, R: 18, lakes: 3, dunes: 7, danger: 4, trees: { palm: 1 }, treeD: 0.08, rocks: 0.8,
    blurb: "Dunes, solar farms and sunken tombs along the line where the sun comes in each dawn.",
    enemies: ['lamia', 'ifrit', 'gorgon', 'basilisk', 'bull', 'golem', 'harpy', 'hellhound', 'revenant', 'chimera', 'bandit', 'marauder'], namesA: ['Sah', 'Nekh', 'Ur', 'Ankh', 'Ish', 'Kemet', 'Ra', 'Nin'], namesB: ['ur', 'abad', 'kar', 'shen', 'mut', 'iri'] },
  { key: 'tirsidhe', name: 'Liathmore District', old: 'Tir Sidhe', myth: 'Celtic: the hollow hills of the fair folk', pal: 'fey', B: 6, A: 22, R: 14, lakes: 10, danger: 4, trees: { fey: 0.75, oak: 0.25 }, treeD: 0.85, rocks: 0.6,
    blurb: "Misty green parkland with doors in the hills. Time runs strangely under the mounds.",
    enemies: ['cusith', 'leshen', 'kelpie', 'banshee', 'wisp', 'satyr', 'wildhunt', 'fenwolf'], namesA: ['Sidh', 'Bri', 'Lia', 'Aill', 'Glen', 'Dun', 'Fiann', 'Emain'], namesB: ['more', 'beg', 'rath', 'cairn', 'lough', 'glas'] },
  { key: 'quetzal', name: 'Tollan District', old: 'Quetzal Heights', myth: 'Mesoamerican: the plateaus of the feathered serpent', pal: 'jungle', B: 12, A: 26, R: 90, lakes: 4, danger: 5, trees: { jungle: 0.7, palm: 0.3 }, treeD: 0.95, rocks: 0.8,
    blurb: "Cloud forest on stepped terraces, with wind pyramids half eaten by vines.",
    enemies: ['harpy', 'basilisk', 'chimera', 'griffin', 'goldenlion', 'hellhound', 'jorogumo', 'golem', 'marauder'], namesA: ['Quetz', 'Tlal', 'Itz', 'Xoch', 'Tol', 'Ehe', 'Coa', 'Mic'], namesB: ['tlan', 'pan', 'co', 'apa', 'tepec', 'calli'] },
  { key: 'nagaloka', name: 'Bhogavati District', old: 'the Nagaloka Coast', myth: 'Indian and Southeast Asian: the serpent kingdoms of the water', pal: 'coast', B: -2, A: 9, R: 10, lakes: 18, danger: 5, trees: { palm: 0.6, jungle: 0.4 }, treeD: 0.6, rocks: 0.5,
    blurb: "Lagoons, stilt towers and drowned temples, where the serpent-folk keep the jewels of the deep.",
    enemies: ['lamia', 'rusalka', 'kappa', 'kelpie', 'gorgon', 'basilisk', 'nue', 'bandit', 'banditarcher'], namesA: ['Naga', 'Bhoga', 'Vasu', 'Manas', 'Ananta', 'Sesha', 'Tak', 'Kali'], namesB: ['puri', 'vati', 'ghat', 'kund', 'tirtha', 'loka'] },
];
// The wider bestiary (roster.js): each region's own creatures, met in its haunts, ruins and dungeons.
for (const r of REGIONS) r.wild = WILD[r.key] || [];
export const regionIndex = Object.fromEntries(REGIONS.map((r, i) => [r.key, i]));

// Soft region weights: each region owns a 2 km square, with about 330 m of blending at the borders.
const BAND = 0.21;
function axisW(u, out) { const a = smooth(0.5 - BAND, 0.5 + BAND, u), b = smooth(1.5 - BAND, 1.5 + BAND, u); out[0] = 1 - a; out[1] = a - b; out[2] = b; }
const WX = [0, 0, 0], WZ = [0, 0, 0], RW = new Float32Array(9);
// Borders wander: the grid is bent by slow noise so regions meet along ragged, organic lines and blend over a wide band.
const warpX = (x, z) => x + (fbm(x * 0.0008 + 71, z * 0.0008 - 13, 3) - 0.5) * 900, warpZ = (x, z) => z + (fbm(x * 0.0008 - 29, z * 0.0008 + 47, 3) - 0.5) * 900;
export function regionWeights(x, z, out = RW) {
  const wx = warpX(x, z), wz = warpZ(x, z); x = wx; z = wz;
  axisW((x + HALF) / CELL - 0.5, WX); axisW((z + HALF) / CELL - 0.5, WZ);
  for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) out[j * 3 + i] = WX[i] * WZ[j];
  return out;
}
export function regionAt(x, z) {
  { const wx = warpX(x, z), wz = warpZ(x, z); x = wx; z = wz; }
  const i = clamp(Math.floor((x + HALF) / CELL), 0, 2), j = clamp(Math.floor((z + HALF) / CELL), 0, 2);
  return REGIONS[j * 3 + i];
}
export function regionKeyAt(x, z) { return Math.max(Math.abs(x), Math.abs(z)) < 420 ? 'vale' : regionAt(x, z).key; }

// ---------- the ground ----------
function bigH(x, z) {
  const w = regionWeights(x, z);
  let B = 0, A = 0, R = 0, L = 0, D = 0;
  for (let i = 0; i < 9; i++) { const k = w[i]; if (k < 1e-4) continue; const g = REGIONS[i]; B += g.B * k; A += g.A * k; R += g.R * k; L += g.lakes * k; D += (g.dunes || 0) * k; }
  const n = fbm(x * 0.0011 + 11.3, z * 0.0011 - 7.1, 5), n2 = fbm(x * 0.0045 - 3, z * 0.0045 + 5, 3);
  let h = B + (n - 0.5) * 2 * A + (n2 - 0.5) * A * 0.45;
  if (R > 12) { const r = ridge(x * 0.0017 + 3.3, z * 0.0017 - 5.7); h += r * r * R * smooth(0.35, 0.6, fbm(x * 0.0007 + 21, z * 0.0007 - 3, 3)); }
  if (D > 0.1) h += D * (0.5 + 0.5 * Math.sin(x * 0.035 + z * 0.012 + n2 * 9)) * smooth(0.3, 0.6, n2);
  h -= L * smooth(0.6, 0.72, fbm(x * 0.0026 + 50, z * 0.0026 - 20, 3));
  const e = Math.max(Math.abs(x), Math.abs(z)), dx = x - LAND_X, dz = z - LAND_Z, d = Math.hypot(dx, dz), cr = coastNow(Math.atan2(dz, dx));
  h = lerp(h, Math.min(h, -2), smooth(cr - 300, cr - 120, d)); h = lerp(h, -40, smooth(cr - 120, cr + 160, d));
  if (ISLES.length) h = Math.max(h, isleH(x, z));
  return lerp(h, -40, smooth(HALF_W - 330, HALF_W - 40, e));
}
// One round continent with a ragged, natural coastline, centred on the Pantheon Ring.
export const LAND_X = 0, LAND_Z = 118;
export function coastR(a) {
  const c = Math.cos(a), s = Math.sin(a);
  let r = 2880 + 130 * Math.sin(3 * a + 0.7) + 80 * Math.sin(5 * a + 2.1) + 45 * Math.sin(9 * a + 4.0);
  r += (fbm(c * 1.6 + 40, s * 1.6 - 12, 4) - 0.5) * 380 + (fbm(c * 5 + 7, s * 5 + 3, 3) - 0.5) * 130;
  return r > 2800 ? 2800 + (r - 2800) * 0.3 : r;
}
// Pull a point laid out on the old square map into the round continent (the elliptical grid mapping).
export function toDisc(x, z, L = 2720, k = 0.93) { const u = clamp(x / L, -1, 1), v = clamp(z / L, -1, 1), f = 1 - (1 - k) * smooth(500, 1400, Math.hypot(x, z)); return [x * Math.sqrt(1 - v * v / 2) * f, z * Math.sqrt(1 - u * u / 2) * f]; }
// The continent's real outline: capes, bays, gulfs and long peninsulas, never closer than ~300 m to anything built
// (it is shaped once every town, road and site is placed, so nothing generated moves), and offshore islands.
let COAST2 = null; const CN = 720; export const ISLES = [];
function coastNow(a) { if (!COAST2) return coastR(a); const f = ((a + Math.PI) / (2 * Math.PI)) * CN, i = Math.floor(f), t = f - i; return COAST2[(i % CN + CN) % CN] * (1 - t) + COAST2[((i + 1) % CN + CN) % CN] * t; }
export function shapeCoast(points) {
  const minR = new Float32Array(CN).fill(1500), step = 2 * Math.PI / CN;
  for (const [x, z, pad] of points) { if (!(Math.abs(x) < HALF && Math.abs(z) < HALF)) continue; const dx = x - LAND_X, dz = z - LAND_Z, d = Math.hypot(dx, dz), a = Math.atan2(dz, dx), i = Math.round((a + Math.PI) / step), sp = Math.ceil(pad / Math.max(d, 50) / step) + 1;
    for (let k = -sp; k <= sp; k++) { const j = ((i + k) % CN + CN) % CN; minR[j] = Math.max(minR[j], d + pad); } }
  const T = new Float32Array(CN);
  for (let i = 0; i < CN; i++) { const a = -Math.PI + i * step, c = Math.cos(a), s = Math.sin(a);
    // long low waves make peninsulas and gulfs; finer noise gives capes and coves
    let r = 2950 + 520 * Math.sin(2 * a + 1.1) + 380 * Math.sin(3 * a - 0.6) + 220 * Math.sin(5 * a + 2.4) + 130 * Math.sin(8 * a + 0.3) + 60 * Math.sin(14 * a + 1.9) + (fbm(c * 3 + 17, s * 3 - 9, 4) - 0.5) * 520;
    // as far as the square world allows along this bearing, less a margin of sea
    const ex = Math.abs(c) > 1e-6 ? ((c > 0 ? HALF_W : -HALF_W) - LAND_X) / c : 1e9, ez = Math.abs(s) > 1e-6 ? ((s > 0 ? HALF_W : -HALF_W) - LAND_Z) / s : 1e9, maxR = Math.min(ex, ez) - 650;
    minR[i] = Math.min(minR[i], maxR); T[i] = Math.min(maxR, Math.max(minR[i], r)); }
  // a light blur so the coast has no kinks, without cutting inside anything built
  const B = new Float32Array(CN); for (let i = 0; i < CN; i++) { let a = 0; for (let k = -3; k <= 3; k++) a += T[((i + k) % CN + CN) % CN]; B[i] = Math.max(minR[i], a / 7); }
  COAST2 = B;
  // islands in the open sea toward the corners and along the coasts (none touch the mainland)
  ISLES.length = 0; const r = (n => () => (n = (n * 16807) % 2147483647) / 2147483647)(1234567);
  for (let k = 0; k < 200 && ISLES.length < 22; k++) { const a = r() * Math.PI * 2, cr = coastNow(a), d = cr + 240 + r() * 700, x = LAND_X + Math.cos(a) * d, z = LAND_Z + Math.sin(a) * d, R = 90 + r() * 240;
    if (Math.max(Math.abs(x), Math.abs(z)) + R > HALF_W - 380) continue; if (d - R < cr + 180) continue; if (ISLES.some(I => Math.hypot(I.x - x, I.z - z) < I.R + R + 120)) continue;
    ISLES.push({ x, z, R, h: 8 + r() * 26, seed: r() * 100 }); }
}
function isleH(x, z) { let h = -40; for (const I of ISLES) { const d = Math.hypot(x - I.x, z - I.z); if (d > I.R * 1.4) continue; const n = fbm(x * 0.006 + I.seed, z * 0.006 - I.seed, 4), k = 1 - d / (I.R * (0.75 + 0.5 * n));
    if (k > -0.4) h = Math.max(h, k > 0 ? -1 + I.h * Math.pow(k, 0.8) * (0.6 + 0.6 * n) : -1 + k * 60); } return h; }
export const onLandNow = (x, z) => Math.hypot(x - LAND_X, z - LAND_Z) < coastNow(Math.atan2(z - LAND_Z, x - LAND_X)) - 120;
export const onLand = (x, z) => Math.hypot(x - LAND_X, z - LAND_Z) < coastR(Math.atan2(z - LAND_Z, x - LAND_X)) - 260;
// The original Vale keeps its exact shape inside 250 m of the centre and blends into the wide world by 450 m.
function coreH(x, z) {
  const n = fbm(x * 0.005 + 3.1, z * 0.005 + 7.7);
  const north = smooth(-30, -230, z);
  let h = (n - 0.47) * 36 + north * (18 + ridge(x * 0.01 + 5, z * 0.01) * 80);
  h -= 20 * Math.exp(-((x - 110) ** 2 + (z - 120) ** 2) / 3000);
  return h;
}
export function rawH(x, z) {
  const e = Math.max(Math.abs(x), Math.abs(z));
  if (e < 250) return coreH(x, z);
  const b = bigH(x, z); if (e > 450) return b;
  return lerp(coreH(x, z), b, smooth(250, 450, e));
}

// ---------- flattened sites (towns, camps, shrines) ----------
const SITE_CELL = 256, siteGrid = new Map();
const sk = (i, j) => (i + 64) * 256 + (j + 64);
export const SITES = [];
export function addSite(x, z, r0, r1, h = null) {
  const s = { x, z, r0, r1, h: h ?? Math.max(rawH(x, z), WATER + 2.5) }; SITES.push(s);
  const i0 = Math.floor((x - r1) / SITE_CELL), i1 = Math.floor((x + r1) / SITE_CELL), j0 = Math.floor((z - r1) / SITE_CELL), j1 = Math.floor((z + r1) / SITE_CELL);
  for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const k = sk(i, j); if (!siteGrid.has(k)) siteGrid.set(k, []); siteGrid.get(k).push(s); }
  return s;
}
export const sitesAt = (x, z) => siteGrid.get(sk(Math.floor(x / SITE_CELL), Math.floor(z / SITE_CELL))) || [];
export function flatten(x, z, h) {
  const arr = siteGrid.get(sk(Math.floor(x / SITE_CELL), Math.floor(z / SITE_CELL))); if (!arr) return h;
  for (const s of arr) { const d = Math.hypot(x - s.x, z - s.z); if (d < s.r1) h = lerp(s.h, h, smooth(s.r0, s.r1, d)); }
  return h;
}

// ---------- roads ----------
const ROAD_CELL = 64, roadGrid = new Map();
export const ROADS = [];
function segDist(px, pz, ax, az, bx, bz) { const dx = bx - ax, dz = bz - az, t = clamp(((px - ax) * dx + (pz - az) * dz) / (dx * dx + dz * dz || 1), 0, 1); return Math.hypot(px - ax - dx * t, pz - az - dz * t); }
// A road between points wanders a little: each leg is cut into ~60 m pieces nudged sideways by noise.
export function addRoad(pts, wander = 1) {
  const out = [pts[0]];
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, az] = pts[i], [bx, bz] = pts[i + 1], L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(L / 60)), nx = -(bz - az) / L, nz = (bx - ax) / L;
    for (let k = 1; k <= n; k++) { const t = k / n, off = k === n ? 0 : (fbm(ax * 0.01 + k * 0.37, bz * 0.01 - k * 0.21, 2) - 0.5) * Math.min(90, L * 0.12) * wander;
      out.push([lerp(ax, bx, t) + nx * off, lerp(az, bz, t) + nz * off]); }
  }
  ROADS.push(out);
  for (let i = 0; i < out.length - 1; i++) {
    const [ax, az] = out[i], [bx, bz] = out[i + 1], seg = [ax, az, bx, bz];
    const i0 = Math.floor((Math.min(ax, bx) - 8) / ROAD_CELL), i1 = Math.floor((Math.max(ax, bx) + 8) / ROAD_CELL), j0 = Math.floor((Math.min(az, bz) - 8) / ROAD_CELL), j1 = Math.floor((Math.max(az, bz) + 8) / ROAD_CELL);
    for (let a = i0; a <= i1; a++) for (let b = j0; b <= j1; b++) { const k = (a + 200) * 512 + (b + 200); if (!roadGrid.has(k)) roadGrid.set(k, []); roadGrid.get(k).push(seg); }
  }
  return out;
}
export function roadD(x, z) {
  const arr = roadGrid.get((Math.floor(x / ROAD_CELL) + 200) * 512 + Math.floor(z / ROAD_CELL) + 200); if (!arr) return 1e9;
  let d = 1e9; for (const s of arr) { const v = segDist(x, z, s[0], s[1], s[2], s[3]); if (v < d) d = v; } return d;
}

// ---------- colours ----------
export const PALETTES = {
  vale: { grass: 0x55752e, grass2: 0x7c8f3a, dirt: 0x6e5a3a, rock: 0x77746e, snow: 0xc8d0da, sand: 0xbfae80, snowLine: 48 },
  norse: { grass: 0x4e6a34, grass2: 0x6a7a3e, dirt: 0x5e4e38, rock: 0x6e7076, snow: 0xd4dce6, sand: 0xa89c80, snowLine: 62 },
  frost: { grass: 0x7a8a6a, grass2: 0x9aa48a, dirt: 0x6a6258, rock: 0x7c8088, snow: 0xe4ecf4, sand: 0xb4b0a4, snowLine: 34 },
  fen: { grass: 0x4a5a32, grass2: 0x5e6a38, dirt: 0x3e3828, rock: 0x5e5e58, snow: 0x4a5a32, sand: 0x6a6448, snowLine: 999 },
  kumo: { grass: 0x6a7a34, grass2: 0x8a7a3a, dirt: 0x6a4e34, rock: 0x6e6a66, snow: 0xdce2ea, sand: 0xb4a07a, snowLine: 90 },
  desert: { grass: 0xc9a16a, grass2: 0xd8b57a, dirt: 0xa77a4a, rock: 0x9b6a48, snow: 0xd8b57a, sand: 0xd9bd86, snowLine: 999 },
  fey: { grass: 0x3e7a3a, grass2: 0x5a9a48, dirt: 0x4e4a34, rock: 0x6a7274, snow: 0x3e7a3a, sand: 0x9aa47a, snowLine: 999 },
  jungle: { grass: 0x3f6e2a, grass2: 0x5a8a2e, dirt: 0x5a4a2a, rock: 0x6a6a5a, snow: 0x3f6e2a, sand: 0x8a7a50, snowLine: 999 },
  coast: { grass: 0x5a8a3a, grass2: 0x7a9a42, dirt: 0x7a6440, rock: 0x7a7468, snow: 0x5a8a3a, sand: 0xd8c898, snowLine: 999 },
};
const hex = h => [((h >> 16) & 255) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255].map(c => c ** 2.2);
const PAL = REGIONS.map(r => { const p = PALETTES[r.pal]; return { grass: hex(p.grass), grass2: hex(p.grass2), dirt: hex(p.dirt), rock: hex(p.rock), snow: hex(p.snow), sand: hex(p.sand), snowLine: Math.min(p.snowLine, 400) }; });
const VALE = PAL[4], KEYS = ['grass', 'grass2', 'dirt', 'rock', 'snow', 'sand'];
const BL = Object.fromEntries(KEYS.map(k => [k, [0, 0, 0]]));
// The blended palette at a point (the old Vale stays pure Vale).
export function paletteAt(x, z) {
  const e = Math.max(Math.abs(x), Math.abs(z)), core = 1 - smooth(250, 450, e), w = regionWeights(x, z);
  let snow = 0;
  for (const k of KEYS) BL[k][0] = BL[k][1] = BL[k][2] = 0;
  for (let i = 0; i < 9; i++) { const f = w[i] * (1 - core) + (i === 4 ? core : 0); if (f < 1e-4) continue; const p = PAL[i];
    for (const k of KEYS) { const c = p[k], o = BL[k]; o[0] += c[0] * f; o[1] += c[1] * f; o[2] += c[2] * f; } snow += p.snowLine * f; }
  BL.snowLine = snow; return BL;
}
const mix = (o, c, t) => { o[0] += (c[0] - o[0]) * t; o[1] += (c[1] - o[1]) * t; o[2] += (c[2] - o[2]) * t; };
// Ground colour from height, slope and the dirt of roads and towns.
export function groundColor(x, y, z, ny, dirt, out) {
  const P = paletteAt(x, z), slope = 1 - ny, n = fbm(x * 0.03, z * 0.03, 3);
  out[0] = P.grass[0]; out[1] = P.grass[1]; out[2] = P.grass[2];
  mix(out, P.grass2, smooth(0.3, 0.7, n));
  mix(out, P.dirt, smooth(0.62, 0.75, fbm(x * 0.06 + 4, z * 0.06, 2)) * 0.45);
  mix(out, P.sand, smooth(WATER + 1.6, WATER + 0.2, y));
  if (dirt > 0) mix(out, P.dirt, dirt);
  mix(out, P.rock, smooth(0.16, 0.32, slope));
  mix(out, P.snow, smooth(P.snowLine - 6, P.snowLine + 6, y + n * 10) * (1 - smooth(0.45, 0.65, slope)));
  return out;
}
export const inWorld = (x, z) => Math.abs(x) < HALF && Math.abs(z) < HALF;
export { hash };
