// Gear tiers, materials, loot tables, smithing and crafting recipes.
import { ROSTER, lootFor, levelFor, tradOf } from './roster.js';
import { ARMS, STYLES, armsOf, TRAD_SHORT } from './arms.js';
import { AMMO, LOADS, THROWN } from './guns.js';
export { AMMO, LOADS, THROWN };
export { ARMS, STYLES, armsOf, TRAD_SHORT };
const LIGHT_ADJ = ['Plain', 'Fine', 'Silver-stitched', 'Orichalcum-laced', 'Adamant-laced', 'Meteoric-laced', 'Starmetal-laced', 'Skyglass-laced', 'Godwoven', 'Primordial'];
export const TIERS = [
  { key: 'iron', name: 'Iron', lvl: 1, mult: 1.0, smith: 0, color: 0x8a8d90 },
  { key: 'steel', name: 'Steel', lvl: 5, mult: 1.3, smith: 15, color: 0xcfd3d8 },
  { key: 'silver', name: 'Silver', lvl: 9, mult: 1.6, smith: 30, color: 0xeef2f8, undead: 0.25 },
  { key: 'orichalcum', name: 'Orichalcum', lvl: 13, mult: 1.95, smith: 45, color: 0xd89a50 },
  { key: 'adamant', name: 'Adamant', lvl: 18, mult: 2.35, smith: 60, color: 0x6ad0c0 },
  // tiers past 20 carry gear to level 100
  { key: 'meteoric', name: 'Meteoric', lvl: 26, mult: 2.8, smith: 68, color: 0x9a7a6a },
  { key: 'starmetal', name: 'Starmetal', lvl: 36, mult: 3.3, smith: 76, color: 0xb8c8ff },
  { key: 'skyglass', name: 'Skyglass', lvl: 48, mult: 3.9, smith: 84, color: 0x80e0ff },
  { key: 'godforged', name: 'Godforged', lvl: 62, mult: 4.6, smith: 92, color: 0xffd870 },
  { key: 'primordial', name: 'Primordial', lvl: 78, mult: 5.4, smith: 100, color: 0xd0a0ff },
];
export const TOP_TIER = TIERS.length - 1;
export const MAX_LEVEL = 100;
export const tierForLevel = L => { let t = 0; TIERS.forEach((x, i) => { if (L >= x.lvl) t = i; }); return t; };

export const MATS = {
  iron: { name: 'Iron ingot', value: 6 }, steel: { name: 'Steel ingot', value: 12 }, silver: { name: 'Silver ingot', value: 22 },
  orichalcum: { name: 'Orichalcum ingot', value: 38 }, adamant: { name: 'Adamant ingot', value: 65 },
  meteoric: { name: 'Meteoric ingot', value: 95 }, starmetal: { name: 'Starmetal ingot', value: 135 }, skyglass: { name: 'Skyglass ingot', value: 185 }, godforged: { name: 'Godforged ingot', value: 250 }, primordial: { name: 'Primordial ingot', value: 340 },
  data: { name: 'Stolen data', value: 34 },
  pelt: { name: 'Pelt', value: 6 }, meat: { name: 'Game meat', value: 4 }, prime: { name: 'Prime pelt', value: 45 }, fang: { name: 'Fang', value: 4 }, bone: { name: 'Bone', value: 3 }, horn: { name: 'Horn', value: 9 },
  scale: { name: 'Serpent scale', value: 9 }, silk: { name: 'Spider silk', value: 8 }, feather: { name: 'Feather', value: 6 },
  ecto: { name: 'Ectoplasm', value: 10 }, linen: { name: 'Grave linen', value: 5 }, ember: { name: 'Ember', value: 10 }, clay: { name: 'Living clay', value: 8 },
  wood: { name: 'Heartwood', value: 7 }, geode: { name: 'Geode', value: 30 }, gemdust: { name: 'Gem dust', value: 2 }, venom: { name: 'Venom sac', value: 11 }, soul: { name: 'Soul shard', value: 15 },
  // exclusive drops from high-tier enemies
  nemean: { name: 'Nemean Hide', value: 220, rare: 1, desc: 'A golden pelt no blade can cut.' },
  gorgoneye: { name: 'Gorgon\u2019s Eye', value: 240, rare: 1, desc: 'Still glares. Do not look into it.' },
  cyclopsember: { name: 'Cyclops Forge-Ember', value: 260, rare: 1, desc: 'A coal from the forge of thunderbolts.' },
  lindwormfang: { name: 'Lindworm Fang', value: 300, rare: 1, desc: 'Drips venom that never dries.' },
  onihorn: { name: 'Oni Horn', value: 200, rare: 1, desc: 'Heavy as iron, warm to the touch.' },
  crownshard: { name: 'Crown Shard', value: 180, rare: 1, desc: "A splinter of the Hollow Crown, still humming." },
  griffinplume: { name: 'Griffin Plume', value: 160, rare: 1, desc: 'A flight feather longer than your arm.' },
  brassheart: { name: 'Brass Heart', value: 280, rare: 1, desc: 'The ifrit\u2019s heart, still burning.' },
  giantbone: { name: 'Giant\u2019s Thighbone', value: 260, rare: 1, desc: 'From the gashadokuro, hard as stone.' },
  hellember: { name: 'Hellfire Ember', value: 180, rare: 1, desc: 'Fire from the gates of the dead.' },
  huntantler: { name: 'Antler of the Wild Hunt', value: 240, rare: 1, desc: 'Crackles with storm light.' },
  trollheart: { name: 'Troll Heart', value: 200, rare: 1, desc: 'It still beats, slowly.' },
  labyrinthhorn: { name: 'Labyrinth Horn', value: 260, rare: 1, desc: 'The bull\u2019s horn, ringed in bronze.' },
  heartroot: { name: 'Leshen Heartroot', value: 220, rare: 1, desc: 'Green wood that grows in your pack.' },
  basiliskcrest: { name: 'Basilisk Crest', value: 230, rare: 1, desc: 'The crown of the serpent king.' },
  kelpiebridle: { name: 'Kelpie Bridle', value: 150, rare: 1, desc: 'Woven from waterweed, never dry.' },
  keeningveil: { name: 'Keening Veil', value: 170, rare: 1, desc: 'A banshee\u2019s veil that whispers.' },
  chimeraflame: { name: 'Chimera Flame-Gland', value: 240, rare: 1, desc: 'Breathes on its own.' },
  goldenfleece: { name: 'Golden Fleece Thread', value: 200, rare: 1, desc: 'Spun by satyrs from a stolen fleece.' },
};

// Base gear. dmg/armor scale with tier multiplier and temper level.
export const WEAPONS = {
  sword: { name: 'Sword', skill: 'blade', dmg: 16, reach: 2.8, time: 0.5, stam: 8, dtype: 'slash', cost: { ingot: 2, pelt: 1 } },
  mace: { name: 'Mace', skill: 'blade', dmg: 19, reach: 2.6, time: 0.65, stam: 10, dtype: 'blunt', cost: { ingot: 3 } },
  axe: { name: 'War Axe', skill: 'blade', dmg: 18, reach: 2.7, time: 0.6, stam: 10, dtype: 'slash', cost: { ingot: 2, wood: 1 } },
  spear: { name: 'Spear', skill: 'blade', dmg: 15, reach: 3.9, time: 0.55, stam: 9, dtype: 'pierce', cost: { ingot: 1, wood: 2 }, twoHand: 1 },
  bow: { name: 'Bow', skill: 'archery', dmg: 17, ranged: true, time: 0.8, stam: 4, dtype: 'pierce', cost: { ingot: 1, wood: 2, pelt: 1 }, bench: 1, twoHand: 1 },
  dagger: { name: 'Dagger', skill: 'blade', dmg: 10, reach: 2.2, time: 0.3, stam: 4, dtype: 'slash', cost: { ingot: 1, pelt: 1 } },
  // A staff does not strike: its attack casts your readied spell through it with no cooldown (Orichalcum to Meteoric
  // staves cast two of your quick-slot spells at once, Starmetal and finer three), and it strengthens every spell.
  staff: { name: 'Staff', skill: 'blade', dmg: 9, reach: 3.0, time: 0.62, stam: 7, dtype: 'blunt', cost: { wood: 3, ingot: 1 }, twoHand: 1, spell: 0.12 },
  // Firearms: dmg is per bullet (shotguns fire several), time is between shots. GUNS below holds the rest.
  pistol: { name: 'Pistol', skill: 'firearm', dmg: 10, ranged: true, gun: 1, time: 0.3, stam: 0, dtype: 'pierce', cost: { ingot: 2 } },
  smg: { name: 'Submachine Gun', skill: 'firearm', dmg: 4.8, ranged: true, gun: 1, time: 0.1, stam: 0, dtype: 'pierce', cost: { ingot: 3 }, twoHand: 1 },
  shotgun: { name: 'Shotgun', skill: 'firearm', dmg: 4.4, ranged: true, gun: 1, time: 0.9, stam: 0, dtype: 'pierce', cost: { ingot: 3, wood: 1 }, twoHand: 1 },
  rifle: { name: 'Assault Rifle', skill: 'firearm', dmg: 7, ranged: true, gun: 1, time: 0.14, stam: 0, dtype: 'pierce', cost: { ingot: 4 }, twoHand: 1 },
  sniper: { name: 'Sniper Rifle', skill: 'firearm', dmg: 44, ranged: true, gun: 1, time: 1.4, stam: 0, dtype: 'pierce', cost: { ingot: 4, wood: 1 }, twoHand: 1 },
  fists: { name: 'Fists', skill: 'brawl', dmg: 7, reach: 2.0, time: 0.35, stam: 3, dtype: 'hand' },
};
// How each family of gun handles. mag rounds, reload seconds, pellets a shot, spread and recoil in radians, auto = hold to
// keep firing, fall = metres before a bullet starts to lose force (half at three times that), zoom = field of view when aiming.
export const GUNS = {
  pistol: { ammo: 'light', mag: 12, reload: 1.3, pellets: 1, spread: 0.014, recoil: 0.018, auto: 0, fall: 28, zoom: 58 },
  smg: { ammo: 'light', mag: 30, reload: 1.7, pellets: 1, spread: 0.034, recoil: 0.009, auto: 1, fall: 18, zoom: 60 },
  shotgun: { ammo: 'shell', mag: 6, reload: 2.4, pellets: 8, spread: 0.06, recoil: 0.06, auto: 0, fall: 9, zoom: 62 },
  rifle: { ammo: 'rifle', mag: 24, reload: 2.0, pellets: 1, spread: 0.016, recoil: 0.011, auto: 1, fall: 45, zoom: 50 },
  sniper: { ammo: 'heavy', mag: 5, reload: 2.8, pellets: 1, spread: 0.03, recoil: 0.08, auto: 0, fall: 200, zoom: 20, pierce: 2 },
};
export const isGun = g => !!WEAPONS[g?.base]?.gun;
export const gunOf = g => isGun(g) ? { ...GUNS[g.base], ...(ARMS[g.kind]?.gun || {}) } : null;
// Refits: work done on any melee weapon at a fabrication press. One at a time.
export const REFITS = {
  mono: { name: 'Mono-edge', smith: 25, need: { gemdust: 10, steel: 2 }, fx: { pen: 0.4 }, text: 'ignores 40% of physical resistance' },
  vibro: { name: 'Vibro-cell', smith: 35, need: { soul: 2, silver: 2 }, fx: { bleed: 0.2 }, text: 'wounds bleed for 20% more over 3 s' },
  thermal: { name: 'Thermal core', smith: 45, need: { ember: 3, orichalcum: 2 }, fx: { fire: 5, ignite: 0.08 }, text: '+5 fire damage and burns' },
  phase: { name: 'Laser sheath', smith: 60, need: { gemdust: 24, adamant: 2, soul: 3 }, fx: { dt: 'laser' }, text: 'strikes as laser instead of steel' },
};
for (const [k, a] of Object.entries(AMMO)) MATS['ammo_' + k] = { name: a.name, value: a.value, ammo: k, desc: a.desc };
for (const [k, a] of Object.entries(LOADS)) MATS['load_' + k] = { name: a.name, value: a.value, load: k, desc: `${a.shots} shots: ${a.text}.` };
for (const [k, a] of Object.entries(THROWN)) MATS['nade_' + k] = { name: a.name, value: a.value, nade: k, desc: a.text + '.' };
// Armor weight classes. A full suit (all five pieces) gives `armor` in total.
export const ARMORS = {
  heavy: { name: 'Plate', skill: 'heavy', armor: 30, speed: -0.08, noise: 1.25, cost: { ingot: 4, pelt: 1 } },
  light: { name: 'Leather', skill: 'light', armor: 18, speed: 0, noise: 0.9, cost: { ingot: 1, pelt: 3 }, bench: 1 },
};
// Equipment slots and the piece types that fit them.
export const EQUIP = ['weapon', 'helmet', 'chest', 'greaves', 'boots', 'shield', 'ring1', 'ring2', 'amulet', 'cape'];
export const SLOT_NAME = { weapon: 'Weapon', helmet: 'Helmet', chest: 'Chest', greaves: 'Greaves', boots: 'Boots', shield: 'Shield', ring1: 'Ring', ring2: 'Ring', amulet: 'Amulet', cape: 'Cape' };
export const PIECES = {
  helmet: { share: 0.15, cost: 0.5, name: { heavy: 'Riot Helm', light: 'Armored Hood' } },
  chest: { share: 0.4, cost: 1, name: { heavy: 'Riot Plate', light: 'Ballistic Vest' } },
  greaves: { share: 0.2, cost: 0.6, name: { heavy: 'Leg Plates', light: 'Armored Trousers' } },
  boots: { share: 0.1, cost: 0.4, name: { heavy: 'Assault Boots', light: 'Street Boots' } },
  shield: { share: 0.15, cost: 0.6, name: { heavy: 'Riot Shield', light: 'Arm Shield' } },
};
export const ARMOR_PIECES = Object.keys(PIECES);
export const ACCESSORIES = {
  ring: { name: 'Ring', cost: { ingot: 1, soul: 1 } },
  amulet: { name: 'Amulet', cost: { ingot: 1, fang: 1, soul: 1 } },
  cape: { name: 'Cape', cost: { pelt: 1, silk: 2 } },
};
const LIGHT_NAMES = ['Leather', 'Brigandine', 'Silverscale', 'Orichalcum Scale', 'Adamant Mail', 'Meteoric Scale', 'Starmetal Mail', 'Skyglass Scale', 'Godwoven Mail', 'Primordial Scale'], CAPE_NAMES = ['Wool Cloak', 'Fur Cloak', 'Silk Cape', 'Sunthread Cape', 'Starweave Mantle', 'Comet Mantle', 'Starlit Mantle', 'Skyveil', 'Godweave Mantle', 'Primordial Shroud'];
const BOW_NAMES = ['Compound Bow', 'Steel Compound Bow', 'Silver Compound Bow', 'Orichalcum Compound Bow', 'Adamant Compound Bow', 'Meteoric Compound Bow', 'Starmetal Compound Bow', 'Skyglass Compound Bow', 'Godforged Compound Bow', 'Primordial Compound Bow'];
// Every armor piece carries a base bonus that grows with its metal.
// b: [type, key, amount at iron, extra per tier]. type attr = attribute, skill = skill, fx = special effect.
export const PIECE_BONUS = {
  heavy: { helmet: ['attr', 'end', 2, 2], chest: ['fx', 'health', 10, 8], greaves: ['attr', 'str', 2, 2], boots: ['fx', 'stamina', 8, 6], shield: ['fx', 'block', 0.12, 0.03] },
  light: { helmet: ['attr', 'per', 2, 2], chest: ['attr', 'agi', 2, 2], greaves: ['attr', 'spd', 2, 2], boots: ['skill', 'sneak', 3, 3], shield: ['fx', 'block', 0.08, 0.02] },
};
// Named bonuses that loot, shop stock and crafted accessories can roll. Heroes of myth lend their names.
export const AFFIXES = [
  ['attr', 'str', 'of Herakles'], ['attr', 'end', 'of Beowulf'], ['attr', 'agi', 'of Sun Wukong'], ['attr', 'spd', 'of Atalanta'], ['attr', 'int', 'of Merlin'],
  ['attr', 'wil', 'of Gilgamesh'], ['attr', 'spi', 'of Orpheus'], ['attr', 'per', 'of Odysseus'], ['attr', 'prs', 'of Scheherazade'], ['attr', 'lck', 'of Fortuna'],
  ['skill', 'blade', 'of Sigurd'], ['skill', 'firearm', 'of Medb'], ['skill', 'techno', 'of Daedalus'], ['skill', 'kinet', 'of Archimedes'], ['skill', 'archery', 'of Arjuna'], ['skill', 'block', 'of Hector'], ['skill', 'sneak', 'of the Kitsune'], ['skill', 'elem', 'of Agni'],
  ['skill', 'resto', 'of Asclepius'], ['skill', 'speech', 'of Anansi'], ['skill', 'smithing', 'of Wayland'], ['skill', 'alchemy', 'of Medea'], ['skill', 'lock', 'of Autolycus'],
  ['fx', 'health', 'of the Bear'], ['fx', 'magicka', 'of the Owl'], ['fx', 'stamina', 'of the Stag'], ['fx', 'fireRes', 'of the Salamander'], ['fx', 'frostRes', 'of the Mammoth'], ['fx', 'shockRes', 'of the Thunderbird'],
];
const AFFIX_AMT = { attr: [3, 2], skill: [5, 3], fx: { health: [12, 8], magicka: [12, 8], stamina: [12, 8], fireRes: [0.15, 0.05], frostRes: [0.15, 0.05], shockRes: [0.15, 0.05], block: [0.1, 0.03] } };
const amtFor = (t, k, tier) => { const a = t === 'fx' ? AFFIX_AMT.fx[k] : AFFIX_AMT[t]; return Math.round((a[0] + a[1] * tier) * 100) / 100; };
export function rollAffix(tier, rnd = Math.random, pool = AFFIXES) { const [t, k, suf] = pool[Math.floor(rnd() * pool.length)]; return { t, k, v: amtFor(t, k, tier), suf }; }

let uid = 1;
const newId = () => 'g' + (uid++) + Math.random().toString(36).slice(2, 6);
// slot is the piece type: weapon, helmet, chest, greaves, boots, shield, ring, amulet, cape.
export function makeGear(slot, base, tier, plus = 0, rare = null, affix = null, opt = {}) {
  const T = TIERS[tier]; let name, bon = [];
  const AK = slot === 'weapon' && opt.kind ? ARMS[opt.kind] : null, ST = PIECES[slot] && opt.style && base ? STYLES[opt.style] : null;
  if (AK) base = AK.fam;
  if (rare) name = rare.name;
  else if (AK) name = `${T.name} ${AK.name}`;
  else if (ST) name = `${base === 'light' ? LIGHT_ADJ[tier] : T.name} ${ST[base].pieces[slot]}`;
  else if (slot === 'weapon' && WEAPONS[base].gun) name = `${T.name} ${WEAPONS[base].name}`;
  else if (slot === 'weapon') name = base === 'bow' ? BOW_NAMES[tier] : `${T.name} ${WEAPONS[base].name}`;
  else if (PIECES[slot]) name = `${base === 'light' ? LIGHT_NAMES[tier] : T.name} ${PIECES[slot].name[base]}`;
  else name = slot === 'cape' ? CAPE_NAMES[tier] : `${T.name} ${ACCESSORIES[slot].name}`;
  if (PIECES[slot] && base) { const [t, k, a, b] = PIECE_BONUS[base][slot]; bon.push({ t, k, v: Math.round((a + b * tier) * 100) / 100 }); }
  if (AK) bon.push(...AK.bon);
  if (ST) bon.push({ t: ST.piece.t, k: ST.piece.k, v: Math.round(ST.piece.v * (1 + tier * 0.5) * 100) / 100 });
  if (rare?.bon) bon.push(...rare.bon);
  if (affix) { bon.push({ t: affix.t, k: affix.k, v: affix.v }); name += ' ' + affix.suf; }
  return { id: newId(), slot, base, tier, plus, lvl: rare ? (tier > (rare.tier ?? 2) ? Math.max(rare.lvl, T.lvl) : rare.lvl) : T.lvl, name, rare: rare?.key ?? null, set: rare?.set ?? null, bon, ...(AK ? { kind: AK.key } : {}), ...(ST ? { style: opt.style } : {}) };
}
// Accessories always roll one named bonus.
export const makeAccessory = (kind, tier, rnd = Math.random) => makeGear(kind, null, tier, 0, null, rollAffix(tier, rnd, kind === 'ring' ? AFFIXES.filter(a => a[0] !== 'fx') : kind === 'amulet' ? AFFIXES.filter(a => a[0] !== 'attr') : AFFIXES.filter(a => a[0] === 'fx' || ['sneak', 'archery', 'lock', 'firearm'].includes(a[1]) || ['agi', 'spd'].includes(a[1]))));
export function gearName(g) { return g.name + (g.plus ? ` +${g.plus}` : ''); }
export const rareOf = g => (g?.rare ? RARE.find(r => r.key === g.rare) : null);
export const isArmor = g => !!(g && PIECES[g.slot]);
export function wstat(g) { const B = WEAPONS[g.base], A = ARMS[g.kind]; if (!A) return g.refit === 'phase' ? { ...B, dtype: 'laser' } : B; return { ...B, ...(A.two ? { twoHand: 1 } : {}), name: A.name, ...(g.refit === 'phase' ? { refitDt: 'laser' } : {}), time: B.time * A.time, reach: B.reach != null ? B.reach + A.reach : B.reach, dtype: A.fx?.dt ?? A.gun?.dt ?? B.dtype, stam: Math.round(B.stam * (0.7 + 0.3 * A.dmg)) }; }
export function weaponDmg(g) { const B = WEAPONS[g.base]; return B.dmg * (ARMS[g.kind]?.dmg ?? 1) * (g.base === 'fists' ? 1 : TIERS[g.tier].mult) * (1 + 0.08 * g.plus) * (1 + 0.4 * (g.fine || 0)) * (1 + (rareOf(g)?.fx.dmg ?? 0)); }
export function armorRating(g) { return isArmor(g) && g.base ? ARMORS[g.base].armor * PIECES[g.slot].share * TIERS[g.tier].mult * (1 + 0.08 * g.plus) * (1 + 0.4 * (g.fine || 0)) : 0; }
const LABEL = { health: 'Health', magicka: 'Magicka', stamina: 'Stamina', block: 'Block', fireRes: 'Fire resistance', frostRes: 'Frost resistance', shockRes: 'Shock resistance' };
export function bonusText(b, attrName, skillName) {
  if (b.t === 'attr') return `${attrName(b.k)} +${b.v}`; if (b.t === 'skill') return `${skillName(b.k)} +${b.v}`;
  return b.v < 1 ? `${LABEL[b.k] || b.k} +${Math.round(b.v * 100)}%` : `${LABEL[b.k] || b.k} +${b.v}`;
}
export function gearValue(g) {
  if (g.rare) return 260 + g.lvl * 12;
  let v = 0;
  if (g.slot === 'weapon') { if (g.base === 'fists') return 0; for (const [k, n] of Object.entries(costFor('weapon', g.base, g.tier, g.kind))) v += (MATS[k]?.value || 5) * n; }
  else for (const [k, n] of Object.entries(costFor(g.slot, g.base, g.tier, null, g.style))) v += (MATS[k]?.value || 5) * n;
  return Math.round((v * 2 + 10) * (1 + 0.2 * g.plus) * (1 + 0.35 * (g.bon?.length > (PIECES[g.slot] ? 1 : 0) ? 1 : 0)) * (ACCESSORIES[g.slot] ? 1.6 : 1));
}
export function costFor(slot, base, tier, kind = null, style = null) {
  const c = {}, ingot = TIERS[tier].key, scale = 1 + Math.floor(tier / 2);
  if (slot === 'weapon') { if (kind && ARMS[kind]) base = ARMS[kind].fam; for (const [k, n] of Object.entries(WEAPONS[base].cost)) c[k === 'ingot' ? ingot : k] = n * (k === 'ingot' ? scale : 1);
    if (kind && ARMS[kind]) for (const [k, n] of Object.entries(ARMS[kind].cost)) c[k] = (c[k] || 0) + n; return c; }
  if (PIECES[slot]) { for (const [k, n] of Object.entries(ARMORS[base].cost)) { const m = Math.max(1, Math.round(n * PIECES[slot].cost * (k === 'ingot' ? scale : 1))); c[k === 'ingot' ? ingot : k] = m; }
    if (style && STYLES[style]) { const k = STYLES[style].mat; c[k] = (c[k] || 0) + Math.max(1, Math.round(PIECES[slot].cost * 2)); } return c; }
  for (const [k, n] of Object.entries(ACCESSORIES[slot].cost)) c[k === 'ingot' ? ingot : k] = n + (k === 'silk' || k === 'pelt' ? Math.floor(tier / 2) : 0);
  return c;
}
export const temperCost = g => ({ [TIERS[g.tier].key]: 1 + Math.floor(g.plus / 2) });

// Complete sets. A full suit of one metal and weight (helmet, chest, greaves, boots, shield) earns a suit bonus.
export const SUIT_BONUS = {
  heavy: tier => ({ name: `${TIERS[tier].name} plate suit`, fx: { armorMult: 0.1 + tier * 0.03, health: 15 + tier * 10 }, text: `+${Math.round((0.1 + tier * 0.03) * 100)}% armor, +${15 + tier * 10} health` }),
  light: tier => ({ name: `${LIGHT_NAMES[tier]} suit`, fx: { speed: 0.05 + tier * 0.01, stamina: 15 + tier * 8, sneak: 8 + tier * 3 }, text: `+${5 + tier}% speed, +${15 + tier * 8} stamina, +${8 + tier * 3} Sneak` }),
};
// Legendary sets made from exclusive drops. Bonuses add up at 2, 3 and 4 pieces worn.
export const SETS = {
  nemean: { name: 'Hide of Nemea', myth: 'Greek: Herakles wore the lion he could not cut.', tiers: { 2: { bon: [{ t: 'attr', k: 'agi', v: 10 }], text: '+10 Agility' }, 4: { fx: { dmgAll: 0.2, crit: 0.05 }, text: '+20% weapon damage, +5% critical chance' } } },
  gorgon: { name: 'Gorgon\u2019s Guard', myth: 'Greek: Athena set the Gorgon\u2019s head upon her shield.', tiers: { 2: { fx: { block: 0.15 }, text: 'Block 15% stronger' }, 3: { fx: { health: 40, petrifyHit: 0.12 }, text: '+40 health; attackers that strike you may be turned to stone' } } },
  troll: { name: 'Troll-Hide Warplate', myth: 'Norse: trolls heal any wound but fire.', tiers: { 2: { fx: { regen: 1 }, text: 'Regenerate 1 more health a second' }, 4: { fx: { health: 50, frostRes: 0.3 }, text: '+50 health, frost hurts 30% less' } } },
  djinn: { name: 'Regalia of the Djinn', myth: 'Arabian: the jinn are made of smokeless fire.', tiers: { 2: { fx: { spellCost: 0.15 }, text: 'Spells cost 15% less' }, 4: { fx: { magicka: 50, mregenMult: 0.5 }, text: '+50 magicka, magicka returns 50% faster' } } },
  hunt: { name: 'Raiment of the Wild Hunt', myth: 'Germanic: the storm-riders who sweep the winter sky.', tiers: { 2: { bon: [{ t: 'attr', k: 'spd', v: 10 }], text: '+10 Speed' }, 4: { fx: { dmgAll: 0.15, shockRes: 0.3 }, text: '+15% weapon damage, shock hurts 30% less' } } },
};

// Rare gear made from exclusive drops. fx keys are read by the combat code.
export const RARE = [
  { key: 'nemeanhood', name: 'Lion-Head Hood', slot: 'helmet', base: 'light', tier: 3, lvl: 8, set: 'nemean', need: { nemean: 1, pelt: 1 }, fx: { resist: { slash: 0.85 } }, desc: 'Hood of the Nemean lion.' },
  { key: 'nemeancloak', name: 'Nemean Lionskin', slot: 'chest', base: 'light', tier: 3, lvl: 8, set: 'nemean', need: { nemean: 1, pelt: 2 }, fx: { resist: { slash: 0.6, pierce: 0.6 } }, desc: 'Slashing and piercing damage reduced by 40%.' },
  { key: 'nemeangreaves', name: 'Lionpaw Leggings', slot: 'greaves', base: 'light', tier: 3, lvl: 8, set: 'nemean', need: { nemean: 1, fang: 2 }, fx: {}, desc: 'Claws still hang at the knee.' },
  { key: 'nemeanboots', name: 'Lionpaw Boots', slot: 'boots', base: 'light', tier: 3, lvl: 8, set: 'nemean', need: { nemean: 1, pelt: 1 }, fx: { speed: 0.04 }, desc: 'You move 4% faster.' },
  { key: 'aegis', name: 'Aegis of the Gorgon', slot: 'shield', base: 'heavy', tier: 3, lvl: 10, set: 'gorgon', need: { gorgoneye: 1, silver: 2 }, fx: { block: 0.2, stoneBlock: 2 }, desc: 'Blocking is 20% stronger and turns attackers to stone for 2 s.' },
  { key: 'gorgonhelm', name: 'Serpent-Crowned Helm', slot: 'helmet', base: 'heavy', tier: 3, lvl: 10, set: 'gorgon', need: { gorgoneye: 1, silver: 2 }, fx: { stoneRes: 1 }, desc: 'You cannot be turned to stone.' },
  { key: 'gorgonmail', name: 'Gorgon-Scale Cuirass', slot: 'chest', base: 'heavy', tier: 3, lvl: 10, set: 'gorgon', need: { gorgoneye: 1, silver: 3, scale: 2 }, fx: { poisonRes: 1 }, desc: 'Immune to poison.' },
  { key: 'trollhelm', name: 'Troll-Skull Helm', slot: 'helmet', base: 'heavy', tier: 3, lvl: 10, set: 'troll', need: { trollheart: 1, steel: 2 }, fx: {}, desc: 'Heavy and ugly. Very heavy.' },
  { key: 'trollplate', name: 'Troll-Hide Plate', slot: 'chest', base: 'heavy', tier: 3, lvl: 10, set: 'troll', need: { trollheart: 1, steel: 4 }, fx: { regen: 1.5 }, desc: 'Regenerates 1.5 health a second.' },
  { key: 'trollgreaves', name: 'Troll-Hide Greaves', slot: 'greaves', base: 'heavy', tier: 3, lvl: 10, set: 'troll', need: { trollheart: 1, steel: 2, pelt: 1 }, fx: {}, desc: 'The hide knits over every dent.' },
  { key: 'trollboots', name: 'Troll-Hide Sabatons', slot: 'boots', base: 'heavy', tier: 3, lvl: 10, set: 'troll', need: { trollheart: 1, steel: 1, pelt: 1 }, fx: {}, desc: 'Stomp.' },
  { key: 'brassamulet', name: 'Heart of Brass', slot: 'amulet', lvl: 12, set: 'djinn', need: { brassheart: 1, silver: 1 }, fx: { fireRes: 0.4, magicka: 30 }, desc: 'Fire hurts 40% less. Magicka +30.' },
  { key: 'brassring', name: 'Seal of Brass', slot: 'ring', lvl: 12, set: 'djinn', need: { brassheart: 1, silver: 1 }, fx: { magicka: 20 }, bon: [{ t: 'attr', k: 'int', v: 8 }], desc: 'Magicka +20, Intelligence +8. A djinn\u2019s binding ring.' },
  { key: 'smokecape', name: 'Mantle of Smokeless Fire', slot: 'cape', lvl: 12, set: 'djinn', need: { brassheart: 1, silk: 2, ember: 2 }, fx: { fireRes: 0.3 }, desc: 'Fire hurts 30% less.' },
  { key: 'djinnturban', name: 'Turban of the Djinn', slot: 'helmet', base: 'light', tier: 3, lvl: 12, set: 'djinn', need: { brassheart: 1, silk: 2 }, fx: {}, bon: [{ t: 'attr', k: 'spi', v: 8 }], desc: 'Spirit +8.' },
  { key: 'huntcrown', name: 'Antlered Crown', slot: 'helmet', base: 'light', tier: 4, lvl: 13, set: 'hunt', need: { huntantler: 1, silver: 1 }, fx: { shockRes: 0.3 }, desc: 'Shock hurts 30% less.' },
  { key: 'huntcape', name: 'Storm-Rider\u2019s Cloak', slot: 'cape', lvl: 13, set: 'hunt', need: { huntantler: 1, pelt: 2 }, fx: { speed: 0.08 }, desc: 'You move 8% faster.' },
  { key: 'huntboots', name: 'Boots of the Wild Hunt', slot: 'boots', base: 'light', tier: 4, lvl: 13, set: 'hunt', need: { huntantler: 1, pelt: 1 }, fx: { speed: 0.07 }, desc: 'You move 7% faster.' },
  { key: 'huntspear', name: 'Spear of the Wild Hunt', slot: 'weapon', base: 'spear', tier: 4, lvl: 12, set: 'hunt', need: { huntantler: 1, silver: 2 }, fx: { shock: 10, speed: 0.05 }, desc: 'Adds 10 shock damage; you move 5% faster.' },
  { key: 'basiliskhelm', name: 'Basilisk Crest Helm', slot: 'helmet', base: 'heavy', tier: 3, lvl: 10, need: { basiliskcrest: 1, silver: 1 }, fx: { poisonRes: 1, stoneRes: 1 }, desc: 'Immune to poison and petrification.' },
  { key: 'heartrootcharm', name: 'Heartroot Amulet', slot: 'amulet', lvl: 9, need: { heartroot: 1, wood: 2 }, fx: { magicka: 30, regen: 1 }, desc: 'Magicka +30 and slow healing.' },
  { key: 'bridle', name: 'Kelpie Bridle Ring', slot: 'ring', lvl: 6, need: { kelpiebridle: 1, pelt: 1 }, fx: { speed: 0.1 }, desc: 'You move 10% faster.' },
  { key: 'veil', name: 'Keening Veil', slot: 'cape', lvl: 7, need: { keeningveil: 1, ecto: 2 }, fx: { fearHit: 0.15 }, desc: '15% chance on hit to terrify the target.' },
  { key: 'fleececloak', name: 'Golden Fleece Cloak', slot: 'cape', lvl: 5, need: { goldenfleece: 1, pelt: 2 }, fx: { frostRes: 0.5, regen: 0.8 }, desc: 'Frost hurts half as much; slow healing.' },
  { key: 'thundermaul', name: 'Cyclops Thundermaul', slot: 'weapon', base: 'mace', tier: 4, lvl: 12, need: { cyclopsember: 1, orichalcum: 2 }, fx: { shock: 15 }, desc: 'Each hit adds 15 shock damage.' },
  { key: 'fangdagger', name: 'Lindworm Fang', slot: 'weapon', base: 'dagger', tier: 4, lvl: 14, need: { lindwormfang: 1, steel: 1 }, fx: { poison: 8 }, desc: 'Poisons for 8 damage a second for 4 s.' },
  { key: 'kanabo', name: 'Oni Kanabo', slot: 'weapon', base: 'mace', tier: 3, lvl: 9, need: { onihorn: 1, steel: 3 }, fx: { dmg: 0.25, stagger: 1 }, desc: '+25% damage and staggers enemies.' },
  { key: 'crownblade', name: 'Hollow Crownblade', slot: 'weapon', base: 'sword', tier: 2, lvl: 6, need: { crownshard: 1, steel: 2 }, fx: { frost: 10, undead: 0.5 }, desc: 'Adds 10 frost damage; +50% against the undead.' },
  { key: 'griffinbow', name: 'Griffin-Feather Bow', slot: 'weapon', base: 'bow', tier: 3, lvl: 8, need: { griffinplume: 1, wood: 2 }, fx: { arrowSpeed: 0.6, crit: 0.1 }, desc: 'Arrows fly 60% faster; +10% critical chance.' },
  { key: 'bonecleaver', name: 'Gashadokuro Bonecleaver', slot: 'weapon', base: 'axe', tier: 4, lvl: 16, need: { giantbone: 1, adamant: 2 }, fx: { drain: 0.15 }, desc: 'Heals you for 15% of damage dealt.' },
  { key: 'hellbrand', name: 'Hellhound Brand', slot: 'weapon', base: 'sword', tier: 3, lvl: 9, need: { hellember: 1, steel: 2 }, fx: { fire: 12 }, desc: 'Adds 12 fire damage.' },
  { key: 'labrys', name: 'Labrys of the Labyrinth', slot: 'weapon', base: 'axe', tier: 4, lvl: 13, need: { labyrinthhorn: 1, orichalcum: 2 }, fx: { dmg: 0.2, crit: 0.1 }, desc: '+20% damage and +10% critical chance.' },
  { key: 'chimerabow', name: 'Chimera\u2019s Breath', slot: 'weapon', base: 'bow', tier: 3, lvl: 12, need: { chimeraflame: 1, wood: 2 }, fx: { fire: 14 }, desc: 'Arrows add 14 fire damage.' },
];
// Which crafting station makes it: the workbench takes bows, light armor and accessories; the anvil the rest.
export const atBench = r => r.base === 'bow' || r.base === 'light' || !!ACCESSORIES[r.slot];

// Potions brewed at the cauldron (Alchemy)
export const BREWS = [
  { key: 'hp', name: 'Healing tincture', need: { herb: 2 }, value: 20 },
  { key: 'mp', name: 'Magicka draught', need: { herb: 1, ecto: 1 }, value: 25 },
  { key: 'sp', name: 'Stamina tonic', need: { herb: 1, fang: 1 }, value: 18 },
];

// Loot tables: common [material, min, max, chance], rare exclusive [material, chance], gold multiplier.
const L = (common, rare = null, ingot = 0.3, gold = 1) => ({ common, rare, ingot, gold });
export const LOOT = {
  fenwolf: L([['pelt', 1, 1, 0.8], ['fang', 1, 2, 0.6]], null, 0, 0),
  barghest: L([['pelt', 1, 2, 0.8], ['fang', 1, 2, 0.7], ['ember', 1, 1, 0.2]], null, 0, 0.3),
  boar: L([['pelt', 1, 2, 0.9], ['horn', 1, 1, 0.5]], null, 0, 0),
  deer: L([['pelt', 1, 2, 1], ['meat', 2, 3, 1], ['horn', 1, 2, 0.6]], null, 0, 0), elk: L([['pelt', 2, 3, 1], ['meat', 3, 5, 1], ['horn', 2, 3, 0.8]], null, 0, 0),
  ibex: L([['pelt', 1, 2, 1], ['meat', 1, 3, 1], ['horn', 1, 2, 0.9]], null, 0, 0), aurochs: L([['pelt', 2, 4, 1], ['meat', 4, 6, 1], ['horn', 2, 2, 1]], null, 0, 0),
  gazelle: L([['pelt', 1, 1, 1], ['meat', 1, 2, 1], ['horn', 1, 1, 0.5]], null, 0, 0), hare: L([['pelt', 1, 1, 0.9], ['meat', 1, 1, 1]], null, 0, 0),
  wildboar: L([['pelt', 1, 2, 1], ['meat', 2, 4, 1], ['fang', 1, 2, 0.8]], null, 0, 0),
  goldenlion: L([['pelt', 2, 3, 1], ['fang', 2, 3, 0.8]], ['nemean', 0.5], 0, 0),
  cusith: L([['pelt', 1, 2, 0.9], ['ecto', 1, 1, 0.3]], null, 0, 0),
  griffin: L([['feather', 2, 4, 1], ['pelt', 1, 1, 0.5]], ['griffinplume', 0.3], 0, 0),
  chimera: L([['pelt', 1, 2, 0.8], ['scale', 1, 2, 0.6], ['ember', 1, 2, 0.7], ['horn', 1, 1, 0.5]], ['chimeraflame', 0.3], 0, 0),
  hellhound: L([['pelt', 1, 2, 0.7], ['ember', 1, 3, 0.9], ['fang', 1, 2, 0.6]], ['hellember', 0.3], 0, 0),
  nue: L([['pelt', 1, 2, 0.9], ['scale', 1, 1, 0.5], ['ecto', 1, 1, 0.3]], null, 0, 0),
  kelpie: L([['pelt', 1, 1, 0.5], ['scale', 1, 2, 0.8]], ['kelpiebridle', 0.3], 0, 0),
  wight: L([['bone', 1, 2, 0.8], ['linen', 1, 1, 0.5]], null, 0.5, 1),
  wightarcher: L([['bone', 1, 2, 0.8], ['wood', 1, 1, 0.4]], null, 0.4, 1),
  warden: L([['bone', 3, 5, 1], ['soul', 2, 3, 1]], ['crownshard', 1], 1, 4),
  banshee: L([['ecto', 1, 3, 1]], ['keeningveil', 0.3], 0, 0.5),
  wildhunt: L([['ecto', 2, 3, 1], ['horn', 1, 2, 0.6]], ['huntantler', 0.3], 0.6, 1.5),
  jiangshi: L([['linen', 1, 2, 0.8], ['bone', 1, 1, 0.5]], null, 0.3, 1),
  strigoi: L([['bone', 1, 1, 0.5], ['ecto', 1, 1, 0.5], ['fang', 1, 2, 0.7]], null, 0.4, 1.5),
  revenant: L([['linen', 2, 3, 1], ['bone', 1, 1, 0.5]], null, 0.4, 2),
  gashadokuro: L([['bone', 4, 6, 1]], ['giantbone', 0.35], 0.4, 1),
  wisp: L([['ecto', 1, 2, 1]], null, 0, 0),
  rusalka: L([['ecto', 1, 2, 0.9], ['waterlily', 1, 2, 0.6]], null, 0, 0.5),
  oni: L([['horn', 1, 2, 0.8], ['pelt', 1, 1, 0.5]], ['onihorn', 0.35], 0.7, 2),
  bull: L([['horn', 2, 2, 1], ['pelt', 1, 2, 0.8]], ['labyrinthhorn', 0.35], 0.7, 2),
  troll: L([['pelt', 1, 2, 0.7], ['bone', 1, 2, 0.6]], ['trollheart', 0.3], 0.2, 0.5),
  cyclops: L([['bone', 1, 2, 0.6], ['ember', 1, 2, 0.6]], ['cyclopsember', 0.35], 0.8, 2),
  kappa: L([['scale', 1, 1, 0.7], ['waterlily', 1, 1, 0.4]], null, 0, 0.3),
  satyr: L([['pelt', 1, 1, 0.6], ['wood', 1, 1, 0.5], ['horn', 1, 1, 0.3]], ['goldenfleece', 0.08], 0.3, 1),
  harpy: L([['feather', 1, 3, 1]], null, 0, 0.3),
  gorgon: L([['scale', 1, 3, 1], ['venom', 1, 1, 0.5]], ['gorgoneye', 0.35], 0.5, 2),
  lamia: L([['scale', 2, 3, 1], ['venom', 1, 2, 0.7]], null, 0.4, 2),
  tengu: L([['feather', 2, 3, 1]], null, 0.6, 1.5),
  golem: L([['clay', 2, 4, 1]], null, 1, 0.5),
  leshen: L([['wood', 2, 4, 1], ['mistletoe', 1, 2, 0.6], ['flyagaric', 1, 2, 0.5]], ['heartroot', 0.35], 0, 0),
  jorogumo: L([['silk', 2, 4, 1], ['venom', 1, 2, 0.8]], null, 0, 0.5),
  ifrit: L([['ember', 3, 5, 1]], ['brassheart', 0.35], 0.6, 3),
  basilisk: L([['scale', 2, 4, 1], ['venom', 1, 2, 0.8]], ['basiliskcrest', 0.35], 0, 0),
  bandit: L([['linen', 1, 2, 0.6], ['iron', 1, 1, 0.3], ['pelt', 1, 1, 0.3]], null, 0.4, 2.2),
  watchman: L([['linen', 1, 1, 0.5], ['iron', 1, 1, 0.4]], null, 0.2, 0.5),
  banditarcher: L([['linen', 1, 1, 0.6], ['wood', 1, 2, 0.6], ['feather', 1, 2, 0.4]], null, 0.3, 2),
  marauder: L([['pelt', 1, 2, 0.7], ['steel', 1, 1, 0.4], ['linen', 1, 2, 0.5]], null, 0.7, 3.5),
  gunner: L([['linen', 1, 2, 0.5], ['iron', 1, 1, 0.4], ['coal', 1, 1, 0.3]], null, 0.4, 2.4), enforcer: L([['steel', 1, 2, 0.6], ['linen', 1, 2, 0.4]], null, 0.8, 3.5), sharpshooter: L([['steel', 1, 1, 0.4], ['gemdust', 1, 4, 0.5]], null, 0.6, 4),
  roguemage: L([['soul', 1, 2, 0.7], ['gemdust', 2, 5, 0.6]], null, 0.4, 3), runner: L([['iron', 2, 4, 1], ['steel', 1, 2, 0.6]], null, 0.5, 0), turret: L([['steel', 1, 2, 0.8], ['gemdust', 1, 3, 0.6]], null, 0.3, 0), hunterdrone: L([['iron', 1, 2, 0.7], ['gemdust', 1, 4, 0.7], ['silver', 1, 1, 0.2]], null, 0.5, 0), riotwalker: L([['steel', 2, 4, 1], ['gemdust', 4, 8, 0.8], ['silver', 1, 2, 0.5]], ['cyclopsember', 0.2], 1, 0),
  wireddead: L([['bone', 1, 2, 0.7], ['gemdust', 1, 3, 0.5]], null, 0.4, 1), glitchwraith: L([['ecto', 1, 3, 1], ['gemdust', 1, 4, 0.5]], null, 0, 0.5),
  necromancer: L([['soul', 1, 2, 0.8], ['bone', 1, 3, 0.7], ['ecto', 1, 1, 0.4]], null, 0.3, 3),
  collector: L([['silver', 1, 1, 0.4], ['gemdust', 1, 3, 0.5], ['linen', 1, 1, 0.4]], null, 0.5, 3), burnout: L([['soul', 1, 1, 0.5], ['ember', 1, 2, 0.7]], null, 0.2, 0.5), adjuster: L([['silver', 3, 5, 1], ['soul', 2, 3, 1]], null, 1, 10),
  firstlight: L([['soul', 5, 8, 1], ['ember', 4, 6, 1], ['gemdust', 10, 20, 1]], ['crownshard', 1], 1, 10),
  apeth: L([['scale', 4, 6, 1], ['venom', 3, 4, 1], ['soul', 4, 6, 1]], ['crownshard', 1], 1, 10),
  lindworm: L([['scale', 3, 5, 1], ['venom', 2, 3, 1]], ['lindwormfang', 0.4], 0.5, 3),
  coatl: L([['feather', 3, 5, 1]], null, 0, 0),
};
export const ENEMY_LVL = { gunner: 4, collector: 5, burnout: 7, adjuster: 15, enforcer: 9, sharpshooter: 8, roguemage: 8, hunterdrone: 4, turret: 5, runner: 3, riotwalker: 14, wireddead: 6, glitchwraith: 8, watchman: 40, deer: 1, elk: 3, ibex: 2, aurochs: 4, gazelle: 1, hare: 1, wildboar: 2, fenwolf: 1, boar: 2, satyr: 3, kappa: 3, wisp: 3, wight: 3, wightarcher: 4, barghest: 5, cusith: 5, harpy: 5, kelpie: 6, jiangshi: 6, revenant: 6, rusalka: 6, warden: 6, strigoi: 7, banshee: 7, nue: 8, jorogumo: 8, griffin: 9, hellhound: 9, gorgon: 10, lamia: 10, troll: 10, leshen: 11, tengu: 11, chimera: 12, basilisk: 12, goldenlion: 12, oni: 13, cyclops: 13, wildhunt: 13, golem: 14, ifrit: 15, bull: 15, gashadokuro: 16, lindworm: 18, coatl: 20, bandit: 3, banditarcher: 4, marauder: 8, necromancer: 9, apeth: 24, firstlight: 24 };
for (const c of ROSTER) { const t = lootFor(c); LOOT[c.key] = L(t.common, t.rare, t.ingot, t.gold); ENEMY_LVL[c.key] = levelFor(c); }
ENEMY_LVL.whiterabbit = 45; ENEMY_LVL.hen = 1; LOOT.hen = L([['feather', 1, 2, 1], ['meat', 1, 1, 0.6]], null, 0, 0); LOOT.whiterabbit = L([['pelt', 1, 1, 1], ['bone', 2, 4, 1]], null, 0.5, 4); // curiosities
// Loot rarity. Every drop belongs to one of five ranks; a corpse glows in the colour of the best rank it holds.
export const RANKS = [
  { key: 'common', name: 'Common', color: 0xb0b0b0, css: '#b8b8b8' },
  { key: 'uncommon', name: 'Uncommon', color: 0x40e040, css: '#5ee05e' },
  { key: 'rare', name: 'Rare', color: 0x3a7aff, css: '#5a9aff' },
  { key: 'legendary', name: 'Legendary', color: 0xff2a2a, css: '#ff5050' },
  { key: 'mythical', name: 'Mythical', color: 0xffc020, css: '#ffcc40' },
];
// Split each creature's table into ranks: common parts, uncommon parts and reagents, rare gear,
// legendary exclusive drops, and mythical finished pieces of rare gear.
export function lootTable(key, L = ENEMY_LVL[key] || 1) {
  const t = LOOT[key]; if (!t) return null;
  const common = t.common.filter(c => c[3] >= 0.5), uncommon = t.common.filter(c => c[3] < 0.5);
  const unc = [...uncommon]; if (t.ingot) unc.push(['ingot', 1, 1, t.ingot]); if (key !== 'coatl') unc.push(['soul', 1, 1, 0.25]);
  const gearChance = key === 'coatl' ? 0 : Math.min(0.4, 0.06 + L * 0.012 + (t.ingot || 0) * 0.15);
  const myth = t.rare ? RARE.filter(r => r.need[t.rare[0]]) : [];
  return { common, uncommon: unc, rare: gearChance, legendary: t.rare, mythical: myth.length ? { items: myth.map(r => r.key), chance: t.rare[1] * 0.12 } : null };
}
const GEAR_POOL = [['weapon', 'sword'], ['weapon', 'mace'], ['weapon', 'axe'], ['weapon', 'spear'], ['weapon', 'bow'], ['weapon', 'dagger'], ['weapon', 'staff'], ['weapon', 'pistol'], ['weapon', 'pistol'], ['weapon', 'smg'], ['weapon', 'shotgun'], ['weapon', 'rifle'], ['weapon', 'sniper'], ...ARMOR_PIECES.flatMap(p => [[p, 'heavy'], [p, 'light']]), ['ring', null], ['amulet', null], ['cape', null]];
export function randomGear(L, rnd = Math.random, affixChance = 0.5, trad = null) {
  const tier = Math.max(0, tierForLevel(L) - (rnd() < 0.4 ? 1 : 0)), [slot, base] = GEAR_POOL[Math.floor(rnd() * GEAR_POOL.length)];
  if (ACCESSORIES[slot]) return makeAccessory(slot, tier, rnd);
  const tr = trad && STYLES[trad] ? trad : Object.keys(STYLES)[Math.floor(rnd() * 12)], reg = rnd() < (trad ? 0.7 : 0.35), opt = {};
  if (slot === 'weapon' && (WEAPONS[base].gun ? rnd() < 0.5 : rnd() < 0.16 + tier * 0.02)) { const pool = armsOf('mt').filter(a => a.fam === base && (WEAPONS[base].gun || tier >= 1)); if (pool.length) opt.kind = pool[Math.floor(rnd() * pool.length)].key; }
  else if (reg && slot === 'weapon' && !WEAPONS[base].gun) { const pool = armsOf(tr); opt.kind = pool[Math.floor(rnd() * pool.length)].key; }
  else if (reg && PIECES[slot]) opt.style = tr;
  return makeGear(slot, base, tier, rnd() < 0.3 ? 1 : 0, null, rnd() < affixChance ? rollAffix(tier, rnd) : null, opt);
}
// Higher player level and Luck make every rank above common more likely: +5% per level past 1.
export const rarityBoost = (playerLvl = 1, luck = 0) => (1 + Math.min(30, Math.max(0, playerLvl - 1)) * 0.05 + Math.max(0, Math.min(99, playerLvl) - 31) * 0.01) * (1 + Math.min(100, luck) / 200);
// Hard ceilings so nothing is ever certain, even at the highest level and Luck.
export const LOOT_CAP = { legendary: 0.6, mythical: 0.12 };
export function rollLoot(key, L, rnd = Math.random, luck = 0, playerLvl = 1) {
  const T = lootTable(key, L), out = { mats: {}, gear: [], gold: 0, rank: -1 }; if (!T) return out;
  const bump = r => { out.rank = Math.max(out.rank, r); };
  const lk = rarityBoost(playerLvl, luck), lk2 = Math.sqrt(lk) * lk; // the top two ranks scale faster
  for (const [m, a, b, c] of T.common) if (rnd() < c) { out.mats[m] = (out.mats[m] || 0) + a + Math.floor(rnd() * (b - a + 1)); bump(0); }
  for (const [m, a, b, c] of T.uncommon) if (rnd() < c * lk) {
    const k = m === 'ingot' ? TIERS[Math.max(0, Math.min(TOP_TIER, tierForLevel(L) - (rnd() < 0.5 ? 1 : 0)))].key : m;
    out.mats[k] = (out.mats[k] || 0) + a + Math.floor(rnd() * (b - a + 1)); bump(1); }
  if (rnd() < Math.min(0.75, T.rare * lk)) { out.gear.push(randomGear(L, rnd, 0.5, tradOf(key))); bump(2); }
  if (T.legendary && L >= 6 && rnd() < Math.min(LOOT_CAP.legendary, T.legendary[1] * 0.5 * lk2)) { out.mats[T.legendary[0]] = 1; bump(3); }
  if (T.mythical && L >= 8 && rnd() < Math.min(LOOT_CAP.mythical, T.mythical.chance * 0.6 * lk2)) { const pick = T.mythical.items[Math.floor(rnd() * T.mythical.items.length)], r = RARE.find(x => x.key === pick); out.gear.push({ ...makeGear(r.slot, r.base ?? null, Math.max(r.tier ?? 2, tierForLevel(playerLvl)), 0, r), mythic: true }); bump(4); }
  if (LOOT[key].gold) { out.gold = Math.round((4 + L * 3) * LOOT[key].gold * (0.6 + rnd() * 0.8)); bump(0); }
  return out;
}
// Rank of a single item, for colouring lists.
export const rankOfMat = k => (MATS[k]?.gem ? Math.min(4, 1 + Math.floor((gemOf(k)?.r ?? 1) / 3)) : MATS[k]?.rare ? 3 : (TIERS.some(t => t.key === k) || k === 'soul') ? 1 : 0);
export const rankOfGear = g => (g.mythic || (g.rare && g.set) ? 4 : g.rare ? 3 : g.bon?.length > (PIECES[g.slot] ? 1 : 0) || ACCESSORIES[g.slot] ? 2 : 1);

// ---------- Ores, coal and gems ----------
// Ores are mined from veins in the world and smelted into the ingots above at a smelter. Steel takes iron ore and coal.
export const ORES = [
  { key: 'ore_iron', name: 'Scrap iron', ingot: 'iron', t: 0 }, { key: 'coal', name: 'Coal', t: 0 },
  { key: 'ore_silver', name: 'Scrap silver', ingot: 'silver', t: 2 }, { key: 'ore_orichalcum', name: 'Scrap orichalcum', ingot: 'orichalcum', t: 3 },
  { key: 'ore_adamant', name: 'Scrap adamant', ingot: 'adamant', t: 4 }, { key: 'ore_meteoric', name: 'Scrap meteoric iron', ingot: 'meteoric', t: 5 },
  { key: 'ore_starmetal', name: 'Scrap starmetal', ingot: 'starmetal', t: 6 }, { key: 'ore_skyglass', name: 'Skyglass shards', ingot: 'skyglass', t: 7 },
  { key: 'ore_godforged', name: 'Scrap godsblood', ingot: 'godforged', t: 8 }, { key: 'ore_primordial', name: 'Scrap primordial metal', ingot: 'primordial', t: 9 },
];
for (const o of ORES) MATS[o.key] = { name: o.name, value: 3 + o.t * 6, ore: 1 };
// Smelter recipes: 2 ore makes 1 ingot; steel is 2 iron ore and 1 coal.
export const SMELT = [
  { out: 'iron', need: { ore_iron: 2 } }, { out: 'steel', need: { ore_iron: 2, coal: 1 } },
  ...ORES.filter(o => o.ingot && o.ingot !== 'iron').map(o => ({ out: o.ingot, need: { [o.key]: 2 } })),
];
// Gems: one per skill and one per kind of damage. Each has a rarity (1 common to 5 legendary) and is found in ranks 1 to 10.
// Strength = base x rarity x rank. No two gems share an effect.
export const GEM_RAR = ['Common', 'Uncommon', 'Rare', 'Epic', 'Legendary'], GEM_RMULT = [1, 1.25, 1.5, 1.8, 2.2];
export const GEMS = {
  // skill gems: set in any gear, they raise one skill
  diamond: { name: 'Diamond', skill: 'blade', rar: 4, col: 0xf0f8ff }, onyx: { name: 'Onyx', skill: 'blunt', rar: 1, col: 0x1a1a1a },
  garnet: { name: 'Garnet', skill: 'firearm', rar: 1, col: 0x8a1a2a }, tourmaline: { name: 'Tourmaline', skill: 'polearm', rar: 2, col: 0x3aa070 },
  peridot: { name: 'Peridot', skill: 'archery', rar: 1, col: 0x9ad040 }, jade: { name: 'Jade', skill: 'block', rar: 2, col: 0x40a060 },
  hematite: { name: 'Hematite', skill: 'heavy', rar: 0, col: 0x4a4a50 }, jasper: { name: 'Jasper', skill: 'brawl', rar: 0, col: 0xa04a2a },
  aventurine: { name: 'Aventurine', skill: 'athletics', rar: 0, col: 0x5ab070 }, pyrite: { name: 'Pyrite', skill: 'smithing', rar: 0, col: 0xc8a840 },
  opal: { name: 'Opal', skill: 'elem', rar: 3, col: 0xe8f0ff }, bloodstone: { name: 'Bloodstone', skill: 'cyber', rar: 2, col: 0x2a4a2a },
  lapis: { name: 'Lapis Lazuli', skill: 'rune', rar: 2, col: 0x2a40a0 }, rosequartz: { name: 'Rose Quartz', skill: 'resto', rar: 0, col: 0xf0b0c0 },
  moonstone: { name: 'Moonstone', skill: 'crafting', rar: 2, col: 0xd8e0f0 }, obsidian: { name: 'Obsidian', skill: 'demo', rar: 1, col: 0x101014 },
  labradorite: { name: 'Labradorite', skill: 'illusion', rar: 2, col: 0x5a7a9a }, amethyst: { name: 'Amethyst', skill: 'myst', rar: 1, col: 0x9a50d0 },
  malachite: { name: 'Malachite', skill: 'alchemy', rar: 1, col: 0x1a8a5a }, alexandrite: { name: 'Alexandrite', skill: 'enchant', rar: 4, col: 0x5a8a7a },
  smokyquartz: { name: 'Smoky Quartz', skill: 'sneak', rar: 0, col: 0x6a5a4a }, citrine: { name: 'Citrine', skill: 'light', rar: 0, col: 0xf0c040 },
  topaz: { name: 'Topaz', skill: 'survival', rar: 1, col: 0xf0a040 }, aquamarine: { name: 'Aquamarine', skill: 'athletics', rar: 2, col: 0x80d0e0 },
  spinel: { name: 'Spinel', skill: 'short', rar: 2, col: 0xd02a5a }, zircon: { name: 'Zircon', skill: 'lock', rar: 1, col: 0x6ab0e0 },
  tanzanite: { name: 'Tanzanite', skill: 'transmute', rar: 3, col: 0x4a3ab0 }, pearl: { name: 'Pearl', skill: 'speech', rar: 2, col: 0xf4eee0 },
  amber: { name: 'Amber', skill: 'leadership', rar: 1, col: 0xd08a20 }, tigerseye: { name: 'Tiger\u2019s Eye', skill: 'hunt', rar: 1, col: 0xb07a2a },
  moldavite: { name: 'Moldavite', skill: 'kinet', rar: 2, col: 0x5a8a3a }, benitoite: { name: 'Benitoite', skill: 'techno', rar: 2, col: 0x3a6af0 },
  // damage gems: weapons only, each adds its own kind of damage
  ruby: { name: 'Ruby', dmg: 'fire', rar: 3, col: 0xd01020, text: 'fire damage' }, sapphire: { name: 'Sapphire', dmg: 'frost', rar: 3, col: 0x2050d0, text: 'frost damage that slows' },
  fulgurite: { name: 'Fulgurite', dmg: 'shock', rar: 2, col: 0xd0d8ff, text: 'shock damage' }, emerald: { name: 'Emerald', dmg: 'poison', rar: 3, col: 0x10a040, text: 'poison damage' },
  carnelian: { name: 'Carnelian', dmg: 'flame', rar: 1, col: 0xc04020, text: 'flame damage' }, jet: { name: 'Jet', dmg: 'drain', rar: 2, col: 0x0a0a0a, text: 'drain damage that heals you a quarter of it' },
  sunstone: { name: 'Sunstone', dmg: 'holy', rar: 4, col: 0xffc860, text: 'holy damage, doubled against the undead and spirits' },
};
export const gemKey = (k, r) => `gem_${k}_${r}`;
// Gem dust: grind a gem for dust worth its strength, or make a gem of your choice from three times as much.
export const gemDustOf = key => { const g = gemOf(key); if (!g) return 0; const rar = Math.max(...g.kinds.map(k => GEMS[k].rar)); return Math.max(1, Math.round(g.r * g.r * (1 + rar) * (g.fused ? 2 : 1))); };
export const gemDustCost = (k, r) => 3 * r * r * (1 + GEMS[k].rar);
// Each land's rock favours its own gems (gem veins and geodes found there).
export const REGION_GEMS = { vale: ['amethyst', 'topaz', 'pearl', 'peridot', 'citrine'], hrimmark: ['sapphire', 'moonstone', 'aquamarine', 'diamond'], jotunfell: ['diamond', 'hematite', 'labradorite', 'sapphire'],
  sahrun: ['sunstone', 'lapis', 'carnelian', 'citrine'], tirsidhe: ['emerald', 'moonstone', 'opal', 'jade'], greyfen: ['jet', 'bloodstone', 'malachite', 'obsidian'],
  quetzal: ['jade', 'obsidian', 'fulgurite', 'amber'], kumohara: ['jade', 'pearl', 'spinel', 'tanzanite'], nagaloka: ['ruby', 'sapphire', 'spinel', 'pearl'] };
export function regionGemKey(reg, L, rnd = Math.random) { const list = REGION_GEMS[reg]; if (!list || rnd() < 0.3) return randomGemKey(L, rnd); const k = list[Math.floor(rnd() * list.length)];
  return gemKey(k, Math.max(1, Math.min(10, Math.round(L / 10 + (rnd() - 0.3) * 3)))); }
export const fusedKey = (kinds, r) => `gemf_${[...new Set(kinds)].sort().join('+')}_${r}`;
// gem info from a material key: { kinds: [..], r } or null
export function gemOf(key) {
  let m = /^gem_([a-z]+)_(\d+)$/.exec(key); if (m && GEMS[m[1]]) return { kinds: [m[1]], r: +m[2], key };
  m = /^gemf_([a-z+]+)_(\d+)$/.exec(key); if (m) { const kinds = m[1].split('+'); if (kinds.length > 1 && kinds.every(k => GEMS[k])) return { kinds, r: +m[2], key, fused: true }; }
  return null;
}
export function gemName(key) { const g = gemOf(key); if (!g) return key; return g.kinds.length > 3 ? `Fused gem of ${g.kinds.length} stones (rank ${g.r})` : `${g.kinds.map(k => GEMS[k].name).join('-')} ${g.fused ? 'fused gem ' : ''}(rank ${g.r})`; }
export function registerGem(key) { const g = gemOf(key); if (!g || MATS[key]) return; const rar = Math.max(...g.kinds.map(k => GEMS[k].rar)); MATS[key] = { name: gemName(key), value: Math.round(15 * GEM_RMULT[rar] * g.r * g.r * (g.fused ? 2.5 : 1)), gem: 1, rare: rar >= 3 ? 1 : 0 }; }
for (const k of Object.keys(GEMS)) for (let r = 1; r <= 10; r++) registerGem(gemKey(k, r));
// What one gem kind does at a rank, scaled by enchanting power (1 = plain).
export function gemEffect(k, r, power = 1) { const G = GEMS[k], m = GEM_RMULT[G.rar] * power;
  return G.skill ? { skill: G.skill, amt: Math.max(1, Math.round(r * 1.5 * m)) } : { dmg: G.dmg, amt: Math.max(1, Math.round((3 + r * 2.2) * m)) }; }
// A random gem fit for a level: rank rises with level, rarer kinds are rarer finds.
export function randomGemKey(L, rnd = Math.random) {
  const ks = Object.keys(GEMS), wt = k => [10, 6, 3.5, 1.8, 0.8][GEMS[k].rar]; let tot = 0; for (const k of ks) tot += wt(k);
  let p = rnd() * tot, kind = ks[0]; for (const k of ks) { p -= wt(k); if (p <= 0) { kind = k; break; } }
  const r = Math.max(1, Math.min(10, Math.round(L / 10 + (rnd() - 0.4) * 3))); return gemKey(kind, r);
}

// Two hands and dual wielding: every melee weapon uses the one Melee skill. Great weapons and polearms take both hands;
// swords, axes, maces and daggers in one hand can be dual wielded.
export const isTwoHanded = g => !!(g && (WEAPONS[g.base]?.twoHand || ARMS[g.kind]?.two));
export const canDual = g => !!(g && g.slot === 'weapon' && ['sword', 'axe', 'mace', 'dagger'].includes(g.base) && !ARMS[g.kind]?.two);
// Staves: spell power from the staff itself (+12% at Iron, +56% at Primordial, smithing adds a little), plus its culture's school (+15% to +59%).
export function staffPower(g, school) { if (!g || g.base !== 'staff') return 0; const T = TIERS[g.tier] ?? TIERS[0], A = ARMS[g.kind];
  const up = 0.1 * (T.mult - 1); let p = (WEAPONS.staff.spell + up) * (1 + 0.06 * (g.plus || 0)); if (A?.school && A.school === school) p += 0.15 + up; return p; }
// Enchantments and gems are 50% stronger on staves, which are made to carry magic.
export const magicMult = g => (g?.base === 'staff' ? 1.5 : 1);
