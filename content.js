// The wider world: regional towns and villages, their people, the four guilds, the rest of the main quest,
// side quests, landmarks and named dungeons. Adds to the tables in towns.js.
import { TOWNS, NPCS, SHOPS, QUESTS, PLACES } from './towns.js';
import { rawH, WATER, REGIONS, regionAt, addSite, addRoad, inWorld, HALF, CELL, onLand, toDisc, ROADS, SITES, shapeCoast } from './regions.js';
import { rng, hash } from './engine.js';
import { GODS } from './skills.js';
import { MAIN, GUILDWORK } from './story.js';
import { applyCast, BAND_NAMES, ELDER_NAMES } from './cast.js';

// Find dry, fairly level ground near a point (towns and landmarks are placed by hand, then settled).
export function settle(x, z, maxH = 60) {
  const ok = (a, b) => { const h = rawH(a, b); if (h < WATER + 3 || h > maxH) return false; let v = 0; for (const [dx, dz] of [[25, 0], [-25, 0], [0, 25], [0, -25]]) v = Math.max(v, Math.abs(rawH(a + dx, b + dz) - h)); return v < 9; };
  if (ok(x, z)) return [x, z];
  for (let r = 30; r < 700; r += 30) for (let a = 0; a < 12; a++) { const px = x + Math.cos(a * 0.5236 + r) * r, pz = z + Math.sin(a * 0.5236 + r) * r; if (inWorld(px, pz) && Math.max(Math.abs(px), Math.abs(pz)) < HALF - 350 && ok(px, pz)) return [px, pz]; }
  return [x, z];
}

// ---------- towns ----------
const NEW_TOWNS = {
  jarnvik: { name: 'Jarnvik', x: -1950, z: 120, style: 'norse', size: 'town', blurb: "The steel bay of the Hrimborn: container cranes, foundries, the longest picket line in the city, and the dispatch room of Ironside Response." },
  kaldheim: { name: 'Kaldheim', x: -1850, z: -1800, style: 'frost', size: 'town', maxH: 90, blurb: "A frost-bitten research town under the glaciers, where giant-bones hold up the hangar roofs." },
  brannoc: { name: 'Brannoc', x: 40, z: -1880, style: 'fen', size: 'town', blurb: "A causeway district on black water, where the last honest judge in Aurenth keeps a very quiet office behind the drowned chapel." },
  kitsugawa: { name: 'Kitsugawa', x: 1850, z: -1820, style: 'eastern', size: 'town', maxH: 80, blurb: "Fox-river district of red gates, neon and paper lanterns. Half of what you see here is true. Ninetails Creative made the other half." },
  sahrun: { name: 'Sahrun', x: 1950, z: 80, style: 'desert', size: 'town', blurb: "Solar fields to the horizon, the Crownlight Tower at the end of them, and the Open Lyceum, which will teach anybody anything." },
  bhogavati: { name: 'Bhogavati', x: 1850, z: 1820, style: 'coast', size: 'town', blurb: "Stilt towers of the serpent-folk on the lagoons, where rents are still quoted in pearls." },
  tollan: { name: 'Tollan', x: -30, z: 1900, style: 'jungle', size: 'town', maxH: 80, blurb: "Stepped arcology of the cloud forest, raised under the Wind Pyramid." },
  liathmore: { name: 'Liathmore', x: -1850, z: 1820, style: 'celtic', size: 'town', blurb: "Garden district on a green hill, with a door in the hill that no developer has managed to open." },
  millbrook: { name: 'Millbrook', x: -950, z: 260, style: 'vale', size: 'village', blurb: "A bedroom suburb on the western expressway, halfway to the Hrimborn highlands." },
  ashford: { name: 'Ashford', x: 900, z: -800, style: 'vale', size: 'village', blurb: "A bridge district on the north-eastern expressway, famous for its eels and its quarrels." },
  saltmere: { name: 'Saltmere', x: 950, z: 950, style: 'vale', size: 'village', blurb: "Salt works and trawlers where the south-eastern expressway meets the lagoons." },
  whitecairn: { name: 'Whitecairn', x: -950, z: -900, style: 'norse', size: 'village', blurb: "A hill suburb below a white cairn that marks a giant’s grave and a very old zoning dispute." },
};
for (const [k, t] of Object.entries(NEW_TOWNS)) { [t.x, t.z] = toDisc(t.x, t.z); [t.x, t.z] = settle(t.x, t.z, t.maxH ?? 50); t.region = regionAt(t.x, t.z).key; TOWNS[k] = t; }
for (const t of Object.values(TOWNS)) if (!t.region) t.region = 'vale';

// ---------- landmarks (named places quests send you to) ----------
// kind: ruin, camp, lair, stones, shrine, dungeon, tower, peak. enemies listed are spawned there.
const LM = {
  leystone_w: { name: 'the Hrimmark Ley Stone', x: -1500, z: -300, kind: 'stones' },
  leystone_s: { name: 'the Sidhe Ley Stone', x: -1300, z: 1350, kind: 'stones' },
  leystone_e: { name: 'the Sahrun Ley Stone', x: 1400, z: 500, kind: 'stones' },
  redcamp: { name: "Hrolf’s Yard", x: -1450, z: 450, kind: 'camp', enemies: ['collector', 'gunner', 'banditarcher', 'marauder', 'turret'] },
  labyrinth: { name: "the Sunken Multistorey", x: 2350, z: -350, kind: 'ruin', enemies: ['golem', 'harpy'] },
  thrymhall: { name: 'the Hall of Thrym', x: -2100, z: -1300, kind: 'dungeon' },
  ymirpeak: { name: 'Ymir\u2019s Tooth', x: -2350, z: -2200, kind: 'peak', maxH: 400 },
  necrotower: { name: 'the Leaning Tower', x: -500, z: -1550, kind: 'tower', enemies: ['wight', 'wight', 'revenant'] },
  onifort: { name: 'Oni-ga-shiro', x: 2300, z: -2250, kind: 'ruin', maxH: 300, enemies: ['oni', 'oni', 'gunner', 'tengu'] },
  moonshrine: { name: 'the Moon-Viewing Shrine', x: 1450, z: -1350, kind: 'shrine', enemies: ['tengu', 'tengu', 'kappa'] },
  windpyramid: { name: 'the Wind Pyramid', x: 300, z: 2250, kind: 'dungeon', maxH: 120 },
  brassprison: { name: "the Brass Reactor", x: 2400, z: 600, kind: 'dungeon' },
  drownedtemple: { name: 'the Drowned Temple', x: 2250, z: 2250, kind: 'dungeon' },
  helmsman: { name: "the Helmsman’s Platform", x: 2250, z: -100, kind: 'dungeon' },
  kharos: { name: 'Kharos\u2019s Landing', x: -350, z: -2350, kind: 'dungeon' },
  underriver: { name: "the Underline Gate", x: 2050, z: 300, kind: 'dungeon' },
  rimeheart: { name: "the Rime Lab", x: -2400, z: -1700, kind: 'dungeon', maxH: 400 },
  shamash: { name: 'the Library of Ashes', x: 1600, z: 900, kind: 'dungeon' },
  jadetomb: { name: "the Jade Emperor’s Vault", x: 1100, z: -2100, kind: 'dungeon', maxH: 200 },
  nagavault: { name: 'the Serpent Vault', x: 1450, z: 2350, kind: 'dungeon' },
  oathbarrow: { name: "the Oathbreaker’s Vault", x: -1650, z: -500, kind: 'dungeon' },
  sidhemound: { name: 'the Hollow Hill', x: -2200, z: 2100, kind: 'dungeon' },
  fennhaven: { name: "the Mire-Queen’s Pumping Station", x: 600, z: -1600, kind: 'dungeon' },
  kumocave: { name: "the Spider-Silk Tunnels", x: 2000, z: -1350, kind: 'dungeon', maxH: 200 },
  tlaloc: { name: 'the Rain Cenote', x: -700, z: 2200, kind: 'dungeon' },
  banditkeep: { name: "Greyhook Towers", x: 600, z: 400, kind: 'camp', enemies: ['bandit', 'gunner', 'bandit', 'banditarcher', 'enforcer', 'marauder', 'turret', 'hunterdrone'] },
  smugglers: { name: "Smugglers’ Dock", x: 1450, z: 1500, kind: 'camp', enemies: ['bandit', 'banditarcher', 'bandit', 'marauder', 'turret'] },
  wolfden: { name: 'the Wolf-Mother\u2019s Den', x: -800, z: -350, kind: 'lair', enemies: ['bandit', 'fenwolf', 'fenwolf', 'fenwolf', 'fenwolf'] },
  lionrock: { name: 'Lion Rock', x: 450, z: 1300, kind: 'lair', enemies: ['goldenlion', 'griffin'] },
  greenknight: { name: 'the Green Chapel', x: -1150, z: 1700, kind: 'shrine', enemies: ['leshen', 'cusith'] },
  serpentisle: { name: 'Serpent Isle', x: 2550, z: 1600, kind: 'ruin', enemies: ['lamia', 'lamia', 'gorgon'] },
  nightmarket: { name: 'the Night Market', x: 1200, z: -1700, kind: 'ruin', enemies: ['jorogumo', 'gunner', 'sharpshooter'] },
  giantscairn: { name: 'the White Cairn', x: -1050, z: -1000, kind: 'stones', enemies: ['troll'] },
  oasis: { name: 'the Oasis of Nekh', x: 2550, z: -800, kind: 'shrine', enemies: ['lamia', 'basilisk'] },
  dragonfen: { name: 'the Wyrm-Mere', x: -600, z: -2000, kind: 'lair', enemies: ['lindworm'] },
  quarry: { name: 'the Old Quarry', x: 650, z: -500, kind: 'camp', enemies: ['bandit', 'bandit', 'banditarcher', 'turret'] },
};
for (const [k, p] of Object.entries(LM)) { [p.x, p.z] = toDisc(p.x, p.z); [p.x, p.z] = settle(p.x, p.z, p.maxH ?? 70); p.region = regionAt(p.x, p.z).key; p.landmark = true; PLACES[k] = p; }

// ---------- named dungeons ----------
// theme: barrow, cave, tomb, temple, ice, hill. boss: enemy key (with a name). item: a quest item in the last room.
export const DUNGEONS = {
  thrymhall: { place: 'thrymhall', theme: 'ice', rooms: 10, boss: ['troll', 'Thrym\u2019s Thane'], extra: 3 },
  windpyramid: { place: 'windpyramid', theme: 'temple', rooms: 11, boss: ['chimera', 'The Pyramid Guardian'], extra: 3 },
  brassprison: { place: 'brassprison', theme: 'tomb', rooms: 10, boss: ['ifrit', 'Shamhat the Bound Flame'], extra: 3 },
  drownedtemple: { place: 'drownedtemple', theme: 'temple', rooms: 11, boss: ['gorgon', 'The Drowned Priestess'], extra: 3 },
  helmsman: { place: 'helmsman', theme: 'tomb', rooms: 9, boss: ['revenant', 'Neb-Ra the Helmsman'], extra: 2 },
  kharos: { place: 'kharos', theme: 'barrow', rooms: 9, boss: ['strigoi', 'The Lantern Thief'], extra: 2 },
  underriver: { place: 'underriver', theme: 'cave', rooms: 16, boss: ['apeth', 'Apeth, the Coil of Night'], extra: 5 },
  rimeheart: { place: 'rimeheart', theme: 'ice', rooms: 10, boss: ['lindworm', 'Hrimfaxi the White Wyrm'], extra: 3 },
  shamash: { place: 'shamash', theme: 'tomb', rooms: 10, boss: ['golem', 'The Ash Librarian'], extra: 3 },
  jadetomb: { place: 'jadetomb', theme: 'temple', rooms: 10, boss: ['gashadokuro', 'The Jade Emperor\u2019s Bones'], extra: 3 },
  nagavault: { place: 'nagavault', theme: 'temple', rooms: 10, boss: ['lamia', 'Ulupi of the Vault'], extra: 3 },
  oathbarrow: { place: 'oathbarrow', theme: 'barrow', rooms: 9, boss: ['wight', 'Eirik Oathbreaker'], extra: 2 },
  sidhemound: { place: 'sidhemound', theme: 'hill', rooms: 10, boss: ['leshen', 'The Hollow King\u2019s Huntsman'], extra: 3 },
  fennhaven: { place: 'fennhaven', theme: 'barrow', rooms: 9, boss: ['banshee', 'The Mire-Queen'], extra: 2 },
  kumocave: { place: 'kumocave', theme: 'cave', rooms: 10, boss: ['jorogumo', 'Jorogumo Matriarch'], extra: 3 },
  tlaloc: { place: 'tlaloc', theme: 'cave', rooms: 9, boss: ['basilisk', 'The Rain-Eater'], extra: 2 },
};

// ---------- roads and flattened ground ----------
const T = TOWNS;
const P = k => [T[k].x, T[k].z];
addRoad([[0, 40], [-60, 30], [-130, 45], [-195, 55]], 0); addRoad([[0, 40], [10, -10], [30, -80], [40, -150]], 0); addRoad([[0, 40], [0, 118]], 0); addRoad([[10, -10], [50, -8], [85, -5]], 0);
addRoad([[-195, 55], [-500, 120], P('millbrook'), [-1400, 180], P('jarnvik')]);
addRoad([P('jarnvik'), [-1950, -600], P('whitecairn')]); addRoad([P('whitecairn'), [-1300, -1400], P('kaldheim')]);
addRoad([P('millbrook'), [-950, -300], P('whitecairn')]);
addRoad([[40, -150], [60, -800], [40, -1400], P('brannoc')]);
addRoad([P('brannoc'), [700, -1800], [1300, -1850], P('kitsugawa')]);
addRoad([[85, -5], [500, -200], P('ashford')]); addRoad([P('ashford'), [1400, -1300], P('kitsugawa')]);
addRoad([[85, -5], [700, 40], [1400, 60], P('sahrun')]); addRoad([P('sahrun'), [1950, -900], P('kitsugawa')]);
addRoad([P('sahrun'), [1900, 900], P('bhogavati')]);
addRoad([[0, 118], [400, 500], P('saltmere'), [1400, 1500], P('bhogavati')]);
addRoad([[0, 118], [-20, 900], P('tollan')]); addRoad([P('tollan'), [-900, 1900], P('liathmore')]);
addRoad([P('liathmore'), [-1900, 1000], P('millbrook')]);
addRoad([P('whitecairn'), [-400, -1300], P('brannoc')]);
for (const [k, t] of Object.entries(TOWNS)) { if (['harrowmere', 'ravensholm', 'karumsahr'].includes(k)) continue; t.h = addSite(t.x, t.z, t.size === 'village' ? 28 : 44, t.size === 'village' ? 70 : 105).h; }

// ---------- people ----------
const lore = (...a) => a;
const N = (id, town, name, race, at, o = {}) => NPCS.push({ id, town, name, race, at, greet: o.greet ?? "Hey. Good to see you.", lore: o.lore ?? [], ...o });
// Jarnvik
N('highjarl', 'jarnvik', "High Alderman Gunnhild of Jarnvik", 'hrimborn', [0, -16], { greet: 'Jarnvik stands. It always stands. What do you want of it?',
  lore: lore(['Jarnvik', "Iron bay. The first Hrimborn hauled bog-iron out of these shallows and beat it into the axes that cut the frost giants down. These days it is ship plate and railgun barrels. We kept the axes."], ['The giants', "North, in Jotunfell, their halls are only fallen, not empty. Thrym’s thanes still wait for a king who will not come back. If you ask me, three thousand years is long enough to take a hint."]) });
N('thyra', 'jarnvik', "Thyra Shieldbreaker, Commander of the Shield-Oath", 'hrimborn', [-14, 6], { guild: 'shieldoath', greet: 'You have the hands of someone who has held a weapon. Have you held an oath?',
  lore: lore(['The Shield-Oath', "We are the oldest private security firm in the world. We swear on a shield, not a god and not a contract. Gods change their minds and contracts have clauses. Sign with the Oath and you stand in front of whoever needs it, at a fair price."]) });
N('bersi', 'jarnvik', "Bersi Coal-Beard, fabricator", 'midfolk', [12, -6], { shop: 'bersi', station: 'anvil', greet: "Bay steel, mountain steel, and silver for the dead. Pick." });
N('ragna', 'jarnvik', "Ragna, landlady of the Gull and Anchor", 'hrimborn', [10, 10], { shop: 'ragna', inn: 1, greet: 'Sit. Drink. Pay. In that order.', lore: lore(['News', "Hrolf the Red has a yard east of here and has been taking tolls on the expressway. The Shield-Oath will want that seen to."]) });
N('skuli', 'jarnvik', 'Skuli the rune-carver', 'midfolk', [-8, -8], { station: 'enchant', greet: "A rune is a line of code that does not need a machine to run it." });
// Kaldheim
N('haldor', 'kaldheim', 'Haldor Ice-Eye, warden of Kaldheim', 'hrimborn', [0, -12], { greet: "Few come up the ice road on purpose. Fewer check the forecast first.", lore: lore(['Ymir', "The first giant. The gods killed him and built the world from his corpse, his skull the sky, his bones the mountains. Our core samples come up with marrow in them. Some say Ymir and the Deep-Mother are two names for one body."]) });
N('frida', 'kaldheim', "Frida, outfitter and trader", 'kitsunari', [10, 6], { shop: 'frida', inn: 1, greet: "Fur keeps the cold out. Credits keep me in fur." });
N('orm', 'kaldheim', "Orm the frost-fabricator", 'hrimborn', [-10, 6], { shop: 'orm', station: 'anvil', greet: "Steel tempered in glacier-melt holds an edge like nothing else. I have tried liquid nitrogen. The glacier is better." });
// Brannoc
N('mathra', 'brannoc', "Councillor Mathra of Brannoc", 'volkari', [0, -12], { greet: 'Mind the causeway. The water on either side is deeper than it looks, and some of it looks back.',
  lore: lore(['The Greyfen', "When the Underline floods, it floods here first. The drowned come up through the storm drains. We burn them with rowan and say the old words, and then we file a report nobody reads."]) });
N('ammet', 'brannoc', 'Mother Ammet of the Silent Scale', 'anubari', [-15, 10], { guild: 'silentscale', greet: 'Your heart is heavy, stranger. Heavier than a feather. That interests me.',
  lore: lore(['The Silent Scale', "Below, the dead are weighed against a feather. Some escape the scale by living too well guarded to die. Penthouses. Private wards. We correct that. For a price, and only for the heavy-hearted."]) });
N('dervla', 'brannoc', 'Dervla, bog-herb woman', 'sidhe', [12, 6], { shop: 'dervla', station: 'cauldron', greet: 'Asphodel, mandrake, and things that grow only where the dead lie down.' });
N('cormac', 'brannoc', "Cormac of the Drowned Bell, hotelier", 'volkari', [8, -10], { shop: 'cormac', inn: 1, greet: 'Dry beds, mostly.' });
N('ferry', 'brannoc', "Old Nettle, pump-keeper", 'anubari', [-6, -12], { greet: "Kharos built a landing in the far north of the fen, before the fen was a fen, and long before it was a transit stop.", lore: lore(['Kharos', "The ferryman of the Underline. He carries the signal lantern that finds the way between the living and the dead. Whoever took the sun down three thousand years ago took it by that light. Nobody has carried it since."]) });
// Kitsugawa
N('kesta', 'wolfshead', "Kesta Wolfshead, boss of the Band", 'volkari', [-12, 6], { guild: 'wolfshead', greet: "You walked in here on your own feet. Most people are carried in, zip-tied. What do you want?",
  lore: lore(['The Band', "Three thousand years ago an outlaw was a wolf’s head: anyone could kill them and no court would ask why. So we stopped asking courts for anything. We take tolls on the expressways, we rob the fat and we leave the poor alone, mostly."], ["The crews", "The crews in the yards pay a cut to this hall. Wear our token and they will lower their guns. Hit one and the whole crew remembers."]) });
N('pell', 'wolfshead', 'Pell the Fence', 'midfolk', [10, -6], { shop: 'pell', greet: 'I don\u2019t ask where it came from. You don\u2019t ask where it goes.' });
N('ostap', 'wolfshead', 'Ostap One-Ear, lookout', 'volkari', [4, 14], { greet: "Keep your voice down, and your phone off.", lore: lore(['The ear', "A Harrowmere warden took it. I took his car. We are even, I say. He disagrees."]) });
N('kuzunoha', 'kitsugawa', 'Madam Kuzunoha of the Nine Tails', 'kitsunari', [14, 8], { guild: 'ninetails', greet: 'Such heavy footsteps. Let us fix that.',
  lore: lore(['The Nine Tails', 'A fox grows a tail for every century of cleverness. Nine tails, nine hundred years. The guild is older. We take from those who hoard, and we never take a life. Taking a life is lazy.']) });
N('daimyo', 'kitsugawa', "Chairman Tadamori of Kitsugawa", 'longwei', [0, -16], { greet: 'Bow, please. Thank you.', lore: lore(['The oni', "The oni of Oni-ga-shiro come down each autumn for rice and sake. Shuten, their lord, drinks a tanker a night and has never once been drunk."]) });
N('hanzo', 'kitsugawa', "Masako the sword-polisher, bladesmith", 'kitsunari', [-12, -6], { shop: 'masako', station: 'anvil', greet: "One molecule wide, and it is still a mirror. Polish it until you can see your own intent." });
N('oyuki', 'kitsugawa', 'Oyuki of the Lantern Teahouse', 'sidhe', [10, -10], { shop: 'oyuki', inn: 1, greet: 'Tea, rice, and rumours. The rumours are free.' });
N('ryo', 'kitsugawa', 'Ryo, herbalist of the mountain', 'longwei', [-10, 8], { shop: 'ryo', station: 'cauldron', greet: 'Lingzhi for long life. Ginseng for strong life. Fugu for short life. Choose well.' });
// Sahrun
N('ankhuret', 'sahrun', "Ankhuret, High Lector of the Sunline", 'anubari', [0, -20], { greet: "The platform is empty, and the sun drives itself across the sky with nobody at the controls. You feel it too. Your family always has.",
  lore: lore(["The Sunline", "Our ancestors saw a boat and called it the Sun Barque. We saw a train and laid a platform. It is the same thing: each dusk the sun goes down into the Underline and each dawn somebody brings it back. For three thousand years that somebody was one person. They have stopped answering."], ['Apeth', "The Coil of Night, older than the gods, a piece of the Deep-Mother that would not be built into anything. The hero of the old songs broke it. Nobody asked what happens when you spend three thousand years alone in the dark with the pieces."]) });
N('thothmes', 'sahrun', 'Magister Thothmes of the Ibis Lyceum', 'anubari', [-16, 10], { guild: 'ibis', greet: "Ibis-headed Thoth wrote the first word. We have been copying it out ever since, and lately we have been compiling it.",
  lore: lore(['The Ibis Lyceum', "A university, a library and a quarrel, in that order. The old six elements were only the beginning. Force, Energy and Code were worked out in this building, usually by accident. Bring curiosity. Leave your certainty at the door."]) });
N('sabu', 'sahrun', "Sabu, merchant of the empty platform", 'lamassi', [12, 8], { shop: 'sabu', greet: 'Everything from every road. Some of it is even what I say it is.' });
N('nefret', 'sahrun', "Nefret, fabricator of the sun-forge", 'djinnari', [-12, -10], { shop: 'nefret', station: 'anvil', greet: "Bronze for show, steel for war, orichalcum for conductors." });
N('hapu', 'sahrun', 'Hapu, keeper of the House of Beer', 'anubari', [14, -8], { shop: 'hapu', inn: 1, greet: 'Beer, bread and a roof. What else does a person need?' });
// Bhogavati
N('vasuki', 'bhogavati', 'Rani Vasuki of Bhogavati', 'nagari', [0, -14], { greet: 'Few land-walkers come so far down the coast. Fewer leave without trading.',
  lore: lore(['The nagas', "We keep the jewels of the deep and the rains of the land. When the world was churned for the nectar of immortality, Vasuki of the old days was the rope. I am the ninety-first of the name. We do not forget favours, or debts."]) });
N('mani', 'bhogavati', 'Mani, pearl-trader', 'nagari', [10, 8], { shop: 'mani', inn: 1, greet: 'Pearls, coral, and the odd drowned ring.' });
N('kadru', 'bhogavati', 'Kadru, alchemist of the lagoon', 'nagari', [-10, 8], { shop: 'kadru', station: 'cauldron', greet: 'Every serpent is half poison, half medicine. So is every plant.' });
N('arjun', 'bhogavati', 'Arjun, bow-maker', 'midfolk', [-12, -8], { shop: 'arjun', station: 'bench', greet: "Bamboo, horn and carbon fibre. A bow is a living thing." });
// Tollan
N('itzel', 'tollan', "Itzel, engineer of the Wind Pyramid", 'itzari', [0, -16], { greet: "The turbines have stopped singing in the pyramid. Something sits in its throat.",
  lore: lore(['The Feathered Serpent', "Quetzal, the plumed wind, gave us maize and the calendar and the reed boats. He sailed east on a raft of snakes and promised to return. The Coatl you may meet over the towers are his children."]) });
N('tezca', 'tollan', 'Tezca, obsidian-smith', 'itzari', [-12, -6], { shop: 'tezca', station: 'anvil', greet: 'Obsidian cuts finer than steel and breaks sooner than pride.' });
N('xochi', 'tollan', "Xochi, florist", 'itzari', [10, 8], { shop: 'xochi', station: 'cauldron', greet: 'Marigolds for the dead. Cacao for the living.' });
N('cuauh', 'tollan', "Cuauh, keeper of the ball-court bar", 'itzari', [12, -8], { shop: 'cuauh', inn: 1, greet: 'Chocolate, maize beer, and no betting on the ball game. Officially.' });
// Liathmore
N('nuala', 'liathmore', 'Queen Nuala of Liathmore', 'sidhe', [0, -14], { greet: "Mortal. You smell of petrol and hurry. Both are rude here, but we forgive guests once.",
  lore: lore(['The hollow hills', "Every green mound is a door. Under them the Sidhe courts feast for a night that lasts a hundred of your years. We lost a whole survey team that way. Never eat what you are offered there."], ['The Wild Hunt', "It rides out of the Hollow Hill when a king dies. It has been riding a great deal lately, and no king has died. So whose death is it riding for?"]) });
N('goibniu', 'liathmore', "Goibniu, fabricator of the hill", 'sidhe', [-12, -6], { shop: 'goibniu', station: 'anvil', greet: 'Three blows and a spear is made. The fourth is for luck.' });
N('aine', 'liathmore', "Aine, keeper of the mead-bar", 'midfolk', [10, -8], { shop: 'aine', inn: 1, greet: 'Mead, honey-cakes, and a harper on feast nights.' });
N('fiadh', 'liathmore', 'Fiadh, druid and herb-gatherer', 'sidhe', [10, 8], { shop: 'fiadh', station: 'cauldron', greet: 'Mistletoe cut with a gold sickle on the sixth night of the moon. Or a knife, if you are in a hurry.' });
// villages
N('miller', 'millbrook', "Edda, baker and night clerk", 'midfolk', [6, -8], { shop: 'edda', inn: 1, greet: "Bread, coffee, and a bed over the ovens." });
N('aldo', 'millbrook', "Aldo, ward manager of Millbrook", 'theronai', [-8, 4], { greet: "Trouble on the western expressway? There is always trouble on the western expressway." });
N('ferrywoman', 'ashford', "Marta the bridge-keeper", 'nagari', [6, -8], { shop: 'marta', inn: 1, greet: "Toll is two credits. Or a good story." });
N('ewan', 'ashford', 'Ewan the eel-man', 'midfolk', [-8, 6], { greet: 'Eels! Eels for sale! Or eels for free, if you will help me with the river.' });
N('salter', 'saltmere', 'Brine-Wife Holla', 'hrimborn', [6, -8], { shop: 'holla', inn: 1, greet: 'Salt fish, salt pork, salt everything.' });
N('pip', 'saltmere', "Pip, dock kid", 'kitsunari', [-6, 6], { greet: 'Have you seen the lady in the water? She sings at night.' });
N('herdsman', 'whitecairn', "Ketil the goat-keeper", 'hrimborn', [-6, 6], { greet: 'Mind the goats. They bite.' });
N('cairnwife', 'whitecairn', "Asa of the hill store", 'midfolk', [6, -8], { shop: 'asa', inn: 1, greet: "Cheese, hides and hot soup." });

// ---------- shops ----------
Object.assign(SHOPS, {
  pell: { title: 'Pell\u2019s back room', blurb: 'Stolen goods, bought and sold, no questions.', sells: ['goods', 'jewels', 'pots', 'weapons'], fence: 1 },
  bersi: { title: "Bersi’s fabshop", blurb: "Axes, swords, guns and heavy plate.", sells: ['weapons', 'heavy', 'ingots'] },
  ragna: { title: 'The Gull and Anchor', blurb: 'Food, drink and travelling goods.', sells: ['pots', 'goods'] },
  frida: { title: "Frida’s outfitters", blurb: 'Light armor and trade goods.', sells: ['light', 'goods', 'pots'] },
  orm: { title: 'Orm\u2019s ice-forge', blurb: 'Heavy plate and spears.', sells: ['heavy', 'weapons', 'ingots'], bases: ['spear', 'axe', 'sword'] },
  dervla: { title: 'Dervla\u2019s bog-herbs', blurb: 'Grave herbs and tinctures.', sells: ['ingredients', 'pots'], plants: ['asphodel', 'mandrake', 'wolfsbane', 'belladonna', 'waterlily', 'mistletoe'] },
  cormac: { title: 'The Drowned Bell', blurb: "General goods and ammunition.", sells: ['pots', 'goods', 'jewels'] },
  masako: { title: 'Masako\u2019s polishing house', blurb: "Mono-edged blades and light armor.", sells: ['weapons', 'light'], bases: ['sword', 'dagger', 'spear', 'bow'] },
  oyuki: { title: 'The Lantern Teahouse', blurb: 'Teas, charms and goods.', sells: ['pots', 'goods', 'jewels'] },
  ryo: { title: 'Ryo\u2019s mountain herbs', blurb: 'Rare roots and mushrooms.', sells: ['ingredients', 'pots'], plants: ['lingzhi', 'ginseng', 'edelweiss', 'soma', 'peach', 'flyagaric'] },
  sabu: { title: "The platform market", blurb: 'Goods from every road.', sells: ['goods', 'ingots', 'jewels', 'pots'] },
  nefret: { title: 'The sun-forge', blurb: 'Weapons and both weights of armor.', sells: ['weapons', 'heavy', 'light'] },
  hapu: { title: 'The House of Beer', blurb: 'Food and drink.', sells: ['pots', 'goods'] },
  mani: { title: 'Mani\u2019s pearls', blurb: 'Jewels and trade goods.', sells: ['jewels', 'goods'] },
  kadru: { title: "Kadru’s lagoon pharmacy", blurb: 'Water herbs and poisons.', sells: ['ingredients', 'pots'], plants: ['bluelotus', 'waterlily', 'moly', 'belladonna', 'marigold', 'soma'] },
  arjun: { title: 'Arjun\u2019s bows', blurb: 'Bows, daggers and light armor.', sells: ['light', 'weapons'], bases: ['bow', 'dagger'] },
  tezca: { title: 'The obsidian workshop', blurb: 'Weapons and heavy armor.', sells: ['weapons', 'heavy', 'ingots'] },
  xochi: { title: 'Xochi\u2019s flowers', blurb: 'Flowers, roots and tinctures.', sells: ['ingredients', 'pots'], plants: ['marigold', 'silphium', 'yarrow', 'bluelotus', 'peach', 'mugwort'] },
  cuauh: { title: "The ball-court bar", blurb: 'Food, drink and goods.', sells: ['pots', 'goods'] },
  goibniu: { title: "Goibniu’s fabshop", blurb: 'Spears, swords and plate.', sells: ['weapons', 'heavy', 'ingots'] },
  aine: { title: "Aine’s mead-bar", blurb: 'Mead and goods.', sells: ['pots', 'goods', 'jewels'] },
  fiadh: { title: 'The druid\u2019s stores', blurb: 'Forest herbs.', sells: ['ingredients', 'pots'], plants: ['mistletoe', 'rowan', 'fernflower', 'wolfsbane', 'flyagaric', 'yarrow'] },
  edda: { title: "The bakery", blurb: 'Food and tinctures.', sells: ['pots', 'goods'] },
  marta: { title: "The bridge house", blurb: 'Goods.', sells: ['pots', 'goods'] },
  holla: { title: 'The salt house', blurb: 'Goods.', sells: ['pots', 'goods'] },
  asa: { title: "The hill store", blurb: 'Goods and light armor.', sells: ['pots', 'goods', 'light'] },
});

// ---------- guilds ----------
export const GUILDS = {
  shieldoath: { name: 'Ironside Response', kind: 'warriors', leader: 'thyra', town: 'jarnvik', ranks: ['Volunteer', 'Responder', 'Breacher', 'Squad Lead', 'Lieutenant', 'Captain', 'Chief', 'Commissioner', 'Commissioner'],
    blurb: "The emergency crew that nobody funds, so everybody does. Trolls, floods, tower fires and gangs.", join: "There is no exam. There is a helmet, and there is a door with somebody behind it. Put the helmet on. Good. You are a Volunteer. Ask me for work, there is always work." },
  ibis: { name: 'The Open Lyceum', kind: 'mages', leader: 'thothmes', town: 'sahrun', ranks: ['Reader', 'Contributor', 'Editor', 'Maintainer', 'Reviewer', 'Fellow', 'Principal', 'Dean', 'Archmagus'],
    blurb: "Scholars who find, write and steal back spells, and publish every one of them for free.", join: "Normally there is a form. I have burned the form. You are a Reader now. Mind the terminal by the window, it bites, and do ask me for work." },
  ninetails: { name: 'Ninetails Creative', kind: 'thieves', leader: 'kuzunoha', town: 'kitsugawa', ranks: ['Temp', 'Runner', 'Stylist', 'Grifter', 'Producer', 'Fixer', 'Closer', 'Ghost', 'Partner'],
    blurb: "A public relations agency on paper, and the best heist crew in the city everywhere else. Nobody gets hurt.", join: "You took my phone while I was talking. Good. Keep it, it is not mine either. You are a Temp now. Crouch, keep your hands quick, and never say the word \u2018robbery\u2019 on the premises." },
  wolfshead: { name: 'The Wolfshead', kind: 'raiders', leader: 'kesta', town: 'wolfshead', ranks: ['Prospect', 'Lookout', 'Driver', 'Patched', 'Road Captain', 'Enforcer', 'Vice President', 'President'],
    blurb: "Outlaws who toll the expressways and rob the rich. Members are safe in the gang yards.", join: 'Take this patch and wear it where the crews can see it. They will not shoot you now, unless you give them a reason. You are a Prospect. Ask me for work.' },
  silentscale: { name: 'The Quiet Office', kind: 'assassins', leader: 'ammet', town: 'brannoc', ranks: ['Clerk', 'Bailiff', 'Process Server', 'Examiner', 'Advocate', 'Recorder', 'Magistrate', 'Justice', 'The Last Word'],
    blurb: 'A night court for the people who own the day courts. It hears evidence first, and it is never in a hurry.', join: 'You will never choose the name. You will always read the file. If the file does not convince you, bring it back, and we will look again. Those are all the rules. Welcome, Clerk.' },
};

// ---------- quests ----------
// The main story and the guilds' work are written in story.js; the districts' own work is in quests2.js.
QUESTS.push(...MAIN, ...GUILDWORK);

// ---------- unique guild rewards ----------
export const UNIQUES = {
  oathshield: { slot: 'shield', base: 'heavy', name: 'The Fire Door', bon: [{ t: 'attr', k: 'end', v: 12 }, { t: 'fx', k: 'block', v: 0.25 }, { t: 'fx', k: 'health', v: 40 }] },
  starreed: { slot: 'amulet', base: null, name: 'The Only Copy', bon: [{ t: 'attr', k: 'int', v: 15 }, { t: 'fx', k: 'magicka', v: 60 }, { t: 'fx', k: 'spellCost', v: -0.15 }] },
  foxcape: { slot: 'cape', base: null, name: 'The Vanishing Act', bon: [{ t: 'skill', k: 'sneak', v: 20 }, { t: 'skill', k: 'lock', v: 15 }, { t: 'attr', k: 'agi', v: 10 }] },
  sundisk: { slot: 'amulet', base: null, name: 'The First Filament', bon: [{ t: 'fx', k: 'regen', v: 2 }, { t: 'fx', k: 'health', v: 60 }, { t: 'attr', k: 'wil', v: 12 }] },
  nightcloak: { slot: 'cape', base: null, name: 'The First Night', bon: [{ t: 'skill', k: 'sneak', v: 15 }, { t: 'fx', k: 'health', v: 50 }, { t: 'attr', k: 'agi', v: 10 }, { t: 'fx', k: 'magicka', v: 40 }] },
  hollowcrown: { slot: 'helmet', base: 'light', name: 'The Hollow Crown', bon: [{ t: 'skill', k: 'illusion', v: 25 }, { t: 'attr', k: 'int', v: 12 }, { t: 'fx', k: 'magicka', v: 60 }] },
  wolfcrown: { slot: 'helmet', base: 'light', name: 'The Crown of Every Crew', bon: [{ t: 'skill', k: 'axe', v: 15 }, { t: 'skill', k: 'speech', v: 15 }, { t: 'attr', k: 'str', v: 10 }, { t: 'fx', k: 'health', v: 40 }] },
  maatknife: { slot: 'weapon', base: 'dagger', name: 'The Last Word', bon: [{ t: 'fx', k: 'crit', v: 0.1 }, { t: 'fx', k: 'dmgAll', v: 0.25 }, { t: 'skill', k: 'sneak', v: 10 }] },
};

// ---------- procedural places to explore ----------
// Camps, ruins, lairs, shrines, standing stones and dungeons scattered on a jittered 300 m grid.
export const POIS = [];
const KINDS = [['camp', 0.34], ['ruin', 0.16], ['lair', 0.12], ['dungeon', 0.16], ['shrine', 0.1], ['stones', 0.06], ['tower', 0.06]];
const WORDS = { camp: ["Yard", 'Squat', 'Impound'], ruin: ["Stacks", "Condemned Block", 'Dead Mall'], lair: ['Culvert', 'Nest', 'Sinkhole'], dungeon: ["Vault", 'Tunnels', 'Substation', "Sublevel"], shrine: ['Shrine', 'Wayshrine'], stones: ['Stones', 'Ring'], tower: ['Tower', 'Mast'] };
const THEME = { jotunfell: 'ice', greyfen: 'barrow', kumohara: 'cave', hrimmark: 'barrow', vale: 'barrow', sahrun: 'tomb', tirsidhe: 'hill', quetzal: 'temple', nagaloka: 'temple' };
{
  const r = rng(424242), STEP = 300, used = new Set();
  for (let gx = -10; gx <= 9; gx++) for (let gz = -10; gz <= 9; gz++) {
    const x0 = (gx + 0.2 + r() * 0.6) * STEP, z0 = (gz + 0.2 + r() * 0.6) * STEP;
    if (Math.max(Math.abs(x0), Math.abs(z0)) < 480 || Math.max(Math.abs(x0), Math.abs(z0)) > HALF - 380) continue;
    const [x, z] = toDisc(x0, z0);
    const h = rawH(x, z); if (h < WATER + 2 || h > 140) continue;
    if (Object.values(TOWNS).some(t => Math.hypot(t.x - x, t.z - z) < 260) || Object.values(PLACES).some(p => p.landmark && Math.hypot(p.x - x, p.z - z) < 180)) continue;
    let s = 0; for (const [dx, dz] of [[14, 0], [-14, 0], [0, 14], [0, -14]]) s = Math.max(s, Math.abs(rawH(x + dx, z + dz) - h)); if (s > 7) continue;
    let pick = r(), kind = 'camp'; for (const [k, p] of KINDS) { if (pick < p) { kind = k; break; } pick -= p; }
    const R = regionAt(x, z), nm = R.namesA[Math.floor(r() * R.namesA.length)] + R.namesB[Math.floor(r() * R.namesB.length)];
    const name = `${nm} ${WORDS[kind][Math.floor(r() * WORDS[kind].length)]}`; if (used.has(name)) continue; used.add(name);
    const ros = R.enemies, n = kind === 'lair' ? 1 + Math.floor(r() * 2) : kind === 'camp' ? 3 + Math.floor(r() * 3) : kind === 'shrine' || kind === 'stones' ? Math.floor(r() * 2) : 2 + Math.floor(r() * 3);
    let base = ros[Math.floor(r() * ros.length)]; const types = [];
    const men = R.danger >= 5 ? ['marauder', 'enforcer', 'gunner', 'gunner', 'sharpshooter'] : ['bandit', 'gunner', 'banditarcher', 'marauder'];
    for (let i = 0; i < n; i++) types.push(kind === 'camp' ? (r() < 0.8 ? men[Math.floor(r() * (R.danger >= 3 ? 4 : 3))] : base) : kind === 'tower' && i === 0 ? 'necromancer' : ros[Math.floor(r() * ros.length)]);
    if (kind === 'lair') types.sort(() => 0); // one tough beast and maybe a friend
    const id = `p${gx + 10}_${gz + 10}`;
    const poi = { id, name, kind, x, z, region: R.key, types, danger: R.danger, seed: Math.floor(r() * 1e9) };
    if (kind === 'dungeon') { poi.dungeon = id; DUNGEONS[id] = { place: id, theme: THEME[R.key], rooms: 6 + Math.floor(r() * 5), boss: [ros[Math.floor(r() * ros.length)], null], extra: 1 + Math.floor(r() * 2), generic: 1 }; }
    POIS.push(poi); PLACES[id] = { name, x, z, kind, region: R.key, poi: 1 };
  }
}
// The round coast leaves the outer lands smaller: make sure every region still has dungeons to clear and every one of its creatures somewhere to be met.
for (const R of REGIONS) {
  const mine = POIS.filter(p => p.region === R.key), dun = mine.filter(p => p.kind === 'dungeon');
  const spare = mine.filter(p => ['ruin', 'tower', 'camp', 'stones'].includes(p.kind)).sort((a, b) => ['ruin', 'tower', 'stones', 'camp'].indexOf(a.kind) - ['ruin', 'tower', 'stones', 'camp'].indexOf(b.kind));
  while (dun.length < 4 && spare.length) { const p = spare.shift(), w = WORDS.dungeon[dun.length % WORDS.dungeon.length], h = Math.floor(hash(p.x, p.z) * 1e9);
    p.name = p.name.replace(/ [^ ]+( [^ ]+)?$/, '') + ' ' + w; p.kind = 'dungeon'; p.dungeon = p.id; PLACES[p.id].name = p.name; PLACES[p.id].kind = 'dungeon';
    p.types = p.types.filter(t => !['bandit', 'banditarcher', 'marauder'].includes(t)); if (!p.types.length) p.types = [R.enemies[h % R.enemies.length], R.enemies[(h >> 3) % R.enemies.length]];
    DUNGEONS[p.id] = { place: p.id, theme: THEME[R.key], rooms: 6 + (h % 5), boss: [R.enemies[(h >> 5) % R.enemies.length], null], extra: 1 + (h % 2), generic: 1 }; dun.push(p); }
  const hosts = mine.filter(p => p.kind !== 'shrine'); let j = 0;
  for (const e of new Set([...R.enemies, 'bandit', 'banditarcher', 'marauder', 'gunner', 'hunterdrone', 'wireddead', ...(R.danger >= 3 ? ['enforcer', 'sharpshooter', 'roguemage', 'glitchwraith'] : []), ...(R.danger >= 5 ? ['riotwalker'] : [])])) { let have = mine.reduce((n, p) => n + p.types.filter(t => t === e).length, 0); while (hosts.length && have < 4) { const p = hosts[j++ % hosts.length]; p.types.push(e); have++; } }
}
// Landmarks join the list of places to explore.
for (const [k, p] of Object.entries(LM)) { const R = REGIONS.find(r => r.key === p.region); const poi = { id: k, name: p.name.replace(/^the /, 'The '), kind: p.kind, x: p.x, z: p.z, region: p.region, types: p.enemies || [], danger: R.danger, landmark: 1, seed: Math.floor(hash(p.x, p.z) * 1e9) }; if (p.kind === 'dungeon') poi.dungeon = k; POIS.push(poi); }
for (const p of POIS) addSite(p.x, p.z, p.kind === 'dungeon' ? 7 : 10, p.kind === 'dungeon' ? 18 : 26);
for (const d of Object.values(DUNGEONS)) { const p = PLACES[d.place]; d.name = p.name.replace(/^the /, 'The '); d.region = p.region; d.danger = REGIONS.find(r => r.key === p.region).danger; }

// Haunts: lairs of the wider bestiary (roster.js), spread through every region so each of its creatures can be met.
// Added last so the places and quests above keep their picks. Each region also hands one of its own creatures to its ruins, towers and dungeon mouths.
{
  const r = rng(515151), STEP = 300, names = new Set(POIS.map(p => p.name)), WORD = ['Underpass', 'Scrapyard', 'Drain', 'Lot', 'Basement', 'Yard End'];
  const order = {}, next = key => { const R = REGIONS.find(x => x.key === key), o = order[key] ??= { i: 0, list: [...R.wild] }; return o.list.length ? o.list[o.i++ % o.list.length] : null; };
  const haunts = [];
  for (let gx = -10; gx <= 9; gx++) for (let gz = -10; gz <= 9; gz++) {
    const x0 = (gx + 0.7 + r() * 0.6) * STEP, z0 = (gz + 0.7 + r() * 0.6) * STEP, roll = r(), pick = r(), wv = r();
    if (Math.max(Math.abs(x0), Math.abs(z0)) < 520 || Math.max(Math.abs(x0), Math.abs(z0)) > HALF - 360) continue;
    const [x, z] = toDisc(x0, z0);
    const h = rawH(x, z); if (h < WATER + 2 || h > 150) continue;
    if (Object.values(TOWNS).some(t => Math.hypot(t.x - x, t.z - z) < 280) || Object.values(PLACES).some(p => Math.hypot(p.x - x, p.z - z) < (p.landmark ? 190 : 130))) continue;
    let s = 0; for (const [dx, dz] of [[12, 0], [-12, 0], [0, 12], [0, -12]]) s = Math.max(s, Math.abs(rawH(x + dx, z + dz) - h)); if (s > 8) continue;
    const R = regionAt(x, z); if (!R.wild?.length) continue;
    const name = `${R.namesA[Math.floor(pick * R.namesA.length)]}${R.namesB[Math.floor(wv * R.namesB.length)]} ${WORD[Math.floor(roll * WORD.length)]}`; if (names.has(name)) continue; names.add(name);
    const id = `h${gx + 10}_${gz + 10}`, n = 1 + (roll < 0.65 ? 1 : 0) + (roll < 0.25 ? 1 : 0), types = [];
    for (let i = 0; i < n; i++) { const k = next(R.key); if (k && !types.includes(k)) types.push(k); }
    if (types.length === 1) types.push(types[0]); // nothing hunts alone in a haunt
    const poi = { id, name, kind: 'lair', x, z, region: R.key, types, danger: R.danger, haunt: 1, seed: Math.floor(wv * 1e9) };
    haunts.push(poi); PLACES[id] = { name, x, z, kind: 'lair', region: R.key, poi: 1 }; addSite(x, z, 10, 24);
  }
  for (const p of POIS) if (!p.landmark && !p.core && p.kind !== 'camp' && p.kind !== 'shrine' && p.kind !== 'stones') { const k = next(p.region); if (k) p.types.push(k); }
  // Crowded regions (the desert holds three mythologies) top up their haunts until every creature has a home.
  for (const R of REGIONS) { const o = order[R.key], mine = [...haunts, ...POIS.filter(p => !p.landmark && !p.core && ['lair', 'ruin', 'dungeon', 'tower'].includes(p.kind))].filter(h => h.region === R.key); if (!o || !mine.length) continue; let j = 0;
    while (o.i < o.list.length) { const h = mine[j++ % mine.length], k = next(R.key); if (!h.types.includes(k)) h.types.push(k); } }
  POIS.push(...haunts);
}

// ---------- the gods' own shrines ----------
// Each god's shrine stands in the land of its mythology; the Pantheon Ring keeps a light for every one you find.
export const GOD_LAND = { Greek: 'vale', Roman: 'vale', Norse: ['hrimmark', 'jotunfell'], Egyptian: 'sahrun', Sumerian: 'sahrun', Babylonian: 'sahrun', Persian: 'sahrun', Irish: 'tirsidhe', Gaulish: 'tirsidhe', Slavic: 'greyfen',
  Aztec: 'quetzal', Maya: 'quetzal', Japanese: 'kumohara', Chinese: 'kumohara', Vedic: 'nagaloka', Hindu: 'nagaloka' };
export const GOD_SITES = {};
{
  const byReg = {}; let norse = 0;
  for (const g of GODS) { let k = GOD_LAND[g.land] ?? 'vale'; if (Array.isArray(k)) k = k[norse++ % k.length]; (byReg[k] ??= []).push(g); }
  const taken = [...Object.values(TOWNS), ...POIS, ...Object.values(PLACES).filter(p => p.landmark)];
  for (const [rk, gods] of Object.entries(byReg)) {
    const i = REGIONS.findIndex(r => r.key === rk), cx = ((i % 3) - 1) * CELL, cz = (Math.floor(i / 3) - 1) * CELL, corner = cx && cz;
    const bx = rk === 'vale' ? 0 : cx * (corner ? 0.6 : 0.72), bz = rk === 'vale' ? 118 : cz * (corner ? 0.6 : 0.72), rad = rk === 'vale' ? 900 : 480;
    gods.forEach((g, n) => {
      let best = null;
      for (let t = 0; t < 24 && !best; t++) {
        const a = (n / gods.length) * Math.PI * 2 + hash(n, i) * 0.6 + t * 0.37, rr = rad * (1 + (t % 3) * 0.18);
        const [x, z] = settle(bx + Math.cos(a) * rr, bz + Math.sin(a) * rr, 90);
        if (!onLand(x, z) || rawH(x, z) < WATER + 3 || regionAt(x, z).key !== rk && rk !== 'vale') continue;
        if (Math.hypot(x, z - 118) < 520 || taken.some(p => Math.hypot(p.x - x, p.z - z) < 140)) continue;
        best = [x, z];
      }
      if (!best) best = settle(bx + Math.cos(n) * rad, bz + Math.sin(n) * rad, 90);
      const [x, z] = best; taken.push({ x, z }); addSite(x, z, 9, 22);
      GOD_SITES[g.key] = { x, z, region: rk };
      PLACES['god_' + g.key] = { name: `Shrine of ${g.god}`, x, z, kind: 'shrine', region: rk, godShrine: g.key };
    });
  }
}

// ---------- warbands: camps of thinking monsters that live and fight together ----------
// Each band is folk of one mythology who would plausibly share a fire, with the weaker beasts they have tamed. Innkeepers post work to clear them.
export const WARBANDS = [
  ['vale', 'Satyr Revel-Camp', ['satyr', 'satyr', 'centaur', 'faun'], ['boar'], 'gr'], ['vale', 'Centaur Steppe-Camp', ['centaur', 'centaur', 'centaur', 'satyr'], ['teumessian'], 'gr'],
  ['greyfen', 'Hobgoblin Warren', ['hobgoblin', 'hobgoblin', 'kobold', 'ogre'], ['tatzelwurm'], 'ro'], ['greyfen', 'Chort Rout', ['chort', 'chort', 'bies', 'likho'], ['pricolici'], 'sl'],
  ['tirsidhe', 'Redcap Holdfast', ['redcap', 'redcap', 'firbolg', 'fachan'], ['gwyllgi', 'gwyllgi'], 'ce'], ['tirsidhe', 'Firbolg Fastness', ['firbolg', 'firbolg', 'knocker', 'wulver'], ['catsith'], 'ce'],
  ['quetzal', 'Jaguar War-Camp', ['jaguarwarrior', 'jaguarwarrior', 'sisimite', 'chaneque'], ['cadejo'], 'ma'], ['quetzal', 'Sisimite Den-Camp', ['sisimite', 'sisimite', 'alux', 'jaguarwarrior'], ['xolotl'], 'ma'],
  ['nagaloka', 'Rakshasa Encampment', ['rakshasa', 'yaksha', 'yaksha', 'daitya'], ['nagini'], 'in'], ['nagaloka', 'Naga War-Band', ['nagawarrior', 'nagawarrior', 'yaksha', 'tikbalang'], ['nagini'], 'in'],
  ['sahrun', 'Jackal-Warden Camp', ['jackalwarden', 'jackalwarden', 'sobekite', 'sethreaver'], ['serpopard', 'serpopard'], 'eg'], ['sahrun', 'Div Encampment', ['div', 'ghaddar', 'silat', 'nasnas'], ['shadhavar'], 'ar'],
  ['sahrun', 'Ugallu Storm-Camp', ['ugallu', 'ugallu', 'kulullu', 'uridimmu'], ['bashmu'], 'me'],
  ['kumohara', 'Oni Camp', ['amanojaku', 'yamauba', 'hannya', 'amanojaku'], ['kamaitachi'], 'jp'], ['kumohara', "Yaoguai Ganger-Camp", ['yaoguai', 'yaoguai', 'yecha', 'niutou'], ['pixiu'], 'cn'],
  ['hrimmark', 'Berserker Steading', ['berserker', 'berserker', 'ulfhednar', 'seidwitch'], ['fenwolf', 'fenwolf'], 'no'], ['jotunfell', 'Troll-Fire Camp', ['rimetroll', 'gygr', 'rimetroll', 'dvergr'], ['warg'], 'no'],
];
{
  const r = rng(424242), names = new Set(POIS.map(p => p.name));
  WARBANDS.forEach(([reg, name0, types, tame, trad], i) => { const name = BAND_NAMES[i] ?? name0;
    for (let t = 0; t < 5000; t++) {
      const x = (r() * 2 - 1) * (HALF - 400), z = (r() * 2 - 1) * (HALF - 400); if (!onLand(x, z) || regionAt(x, z).key !== reg) continue;
      const h = rawH(x, z); if (h < WATER + 2 || h > 120) continue;
      if (Object.values(TOWNS).some(T => Math.hypot(T.x - x, T.z - z) < 300) || Object.values(PLACES).some(p => Math.hypot(p.x - x, p.z - z) < 150)) continue;
      let s = 0; for (const [dx, dz] of [[14, 0], [-14, 0], [0, 14], [0, -14]]) s = Math.max(s, Math.abs(rawH(x + dx, z + dz) - h)); if (s > 7) continue;
      const id = 'wb' + i, nm = names.has(name) ? name + ' II' : name; names.add(nm);
      const poi = { id, name: nm, kind: 'camp', x, z, region: reg, types: [...types, ...tame], tame, danger: REGIONS.find(R => R.key === reg).danger, warband: trad, seed: Math.floor(r() * 1e9) };
      POIS.push(poi); PLACES[id] = { name: nm, x, z, kind: 'camp', region: reg, poi: 1 }; addSite(x, z, 12, 26); break;
    }
  });
}

// ---------- elder beasts: one ancient terror per land, far above any traveller, beatable with patience ----------
export const ELDERS = [
  ['vale', 'hydra', 'The Elder Hydra'], ['jotunfell', 'jotun', 'Hrimgrim, Eldest of Jotuns'], ['greyfen', 'zmey', 'Gorynych the Thrice-Headed'],
  ['kumohara', 'orochi', 'Yamata, the Eight-Fold'], ['hrimmark', 'garm', 'Garm of the Gnipa Cave'], ['sahrun', 'sphinx', 'The Riddler of the Sands'],
  ['tirsidhe', 'fomorian', 'Bres, King of the Fomori'], ['quetzal', 'cipactli', 'Cipactli the Earth-Maw'], ['nagaloka', 'vritra', 'Vritra the Coiled Drought'],
];
{
  const r = rng(909090);
  ELDERS.forEach(E => { E[2] = ELDER_NAMES[ELDERS.indexOf(E)] ?? E[2]; });
  ELDERS.forEach(([reg, key, name], i) => {
    for (let t = 0; t < 8000; t++) { const lax = t > 4000;
      const x = (r() * 2 - 1) * (HALF - 380), z = (r() * 2 - 1) * (HALF - 380); if (!onLand(x, z) || regionAt(x, z).key !== reg) continue;
      const h = rawH(x, z); if (h < WATER + 2 || h > 140) continue;
      if (Object.values(TOWNS).some(T => Math.hypot(T.x - x, T.z - z) < (lax ? 380 : 550)) || Object.values(PLACES).some(p => Math.hypot(p.x - x, p.z - z) < (lax ? 110 : 160))) continue;
      const id = 'elder' + i, poi = { id, name: name.split(',')[0] + '\u2019s Lair', kind: 'lair', x, z, region: reg, types: [key], danger: 0, elder: { key, name }, seed: Math.floor(r() * 1e9) };
      POIS.push(poi); PLACES[id] = { name: poi.name, x, z, kind: 'lair', region: reg, poi: 1 }; addSite(x, z, 14, 30); break;
    }
  });
}

// Added after every other place is laid out, so nothing older moves.
// The Wolfshead's hidden village, in the empty hills north-west of Harrowmere. It has no watch, and a fence who asks no questions.
{ const t = { name: 'Wolfshead Hollow', style: 'vale', size: 'village', outlaw: 1, blurb: "A hidden estate of outlaws in the hills south of Harrowmere. The Wolfshead keeps its hall and its fence here." };
  [t.x, t.z] = settle(-100, -350, 50); t.region = regionAt(t.x, t.z).key; TOWNS.wolfshead = t; t.h = addSite(t.x, t.z, 28, 70).h; }

// ---------- regional villages (Dec 23): two to each land, in its own style, added last so nothing older moves ----------
{ const segD = (px, pz, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((px - a[0]) * dx + (pz - a[1]) * dz) / (dx * dx + dz * dz || 1))); return [Math.hypot(px - a[0] - dx * t, pz - a[1] - dz * t), a[0] + dx * t, a[1] + dz * t]; };
  const roadsNow = ROADS.slice(), V = [
    ['isvik', 'Isvik', -1820, -1180, 'frost', "A frost suburb of whalebone and turf roofs under the glaciers, where the ice-fishers wait out the long night."],
    ['bergholm', 'Bergholm', -1060, -1540, 'frost', "A walled hill suburb on the giant-road, whose people still leave a cup of mead out for the mountain."],
    ['ulfstead', 'Ulfstead', -1900, -340, 'norse', "A row of longhouse flats on the western fjords, proud of its wolf-headed gables."],
    ['sigrholm', 'Sigrholm', -1380, 540, 'norse', "A retirement village in the pine hills where old soldiers go to grow old."],
    ['rusalkin', 'Rusalkin Ford', 60, -1340, 'fen', "A district of stilted flats on black water, where nobody swims after dusk."],
    ['mirecross', 'Mirecross', 660, -1860, 'fen', "A crossroads district on oak piles, with a chapel half sunk in the bog."],
    ['kirinosato', 'Kiri-no-Sato', 1220, -1940, 'eastern', "A misty mountain suburb of tea terraces and paper lanterns."],
    ['tsukimura', 'Tsukimura', 1860, -1180, 'eastern', "A moon-viewing suburb on a high ridge, famous for its lantern festival."],
    ['permedjet', 'Per-Medjet', 1900, 900, 'desert', "A walled oasis district of date palms and solar roofs, on the southern expressway."],
    ['wadianqa', 'Wadi Anqa', 1420, -20, 'desert', "A district in a dry river valley where a giant bird is said to have nested."],
    ['dunbreac', 'Dun Breac', -1900, 1660, 'celtic', "A ring of roundhouses inside an earthen bank, with a sacred well and very good broadband."],
    ['glenmorra', 'Glenmorra', -1180, 2260, 'celtic', "A glen of crofters and musicians, where the fair folk come to the dances."],
    ['coyolcan', 'Coyolcan', -20, 900, 'jungle', "A neighbourhood of bright low houses on the road south, under a small stepped shrine to the rain."],
    ['itzmalli', 'Itzmalli', -1020, 1780, 'jungle', "A cloud-forest neighbourhood of obsidian knappers, high in the trees."],
    ['ratnadvipa', 'Ratnadvipa', 1140, 1140, 'coast', "A stilted pearl-diving district on a lagoon island."],
    ['jalakund', 'Jalakund', 1100, 1820, 'coast', "A temple-tank district on the southern coast, where the naga priests bless the boats."],
  ];
  for (const [k, name, x0, z0, style, blurb] of V) { const t = { name, style, size: 'village', blurb, newVillage: 1 }; [t.x, t.z] = settle(x0, z0, 60); t.region = regionAt(t.x, t.z).key; t.h = addSite(t.x, t.z, 28, 70).h; TOWNS[k] = t;
    let best = [1e9]; for (const R of roadsNow) for (let i = 1; i < R.length; i++) { const d = segD(t.x, t.z, R[i - 1], R[i]); if (d[0] < best[0]) best = d; } if (best[0] > 40 && best[0] < 700) addRoad([[t.x, t.z], [best[1], best[2]]], 0.5); } }
N('isvik_inn', 'isvik', 'Hallveig the ice-fisher', 'hrimborn', [8, -6], { gender: 'f', shop: 'isvik_inn', inn: 1, greet: 'Fish stew and a fire. Take your boots off; you will lose a toe otherwise.' });
N('isvik_old', 'isvik', 'Gudmund Rime-Beard', 'hrimborn', [-7, 5], { gender: 'm', greet: 'The ice gives and the ice takes. Mostly it takes.', lore: lore(['The giants', 'When the glacier groans at night, we say Ymir is turning in his sleep. Nobody laughs when we say it.']) });
SHOPS['isvik_inn'] = { title: 'The Whalebone Hearth', blurb: 'Food, drink, beds and local goods.', sells: ['pots', 'goods', 'ingredients'] };
N('berg_inn', 'bergholm', 'Thorkatla Goat-Wife', 'hrimborn', [8, -6], { gender: 'f', shop: 'berg_inn', inn: 1, greet: 'Mead, cheese, a bed. The goats are not for sale.' });
N('berg_old', 'bergholm', 'Old Arnbjorn', 'midfolk', [-7, 5], { gender: 'm', greet: 'Mind the road at night. The stones on it move.', lore: lore(['The mountain', "We pour a cup for the mountain every evening. The one year we forgot, the pass came down on the expressway."]) });
SHOPS['berg_inn'] = { title: 'The Mead-Cup', blurb: 'Food, drink, beds and local goods.', sells: ['pots', 'goods', 'ingredients'] };
N('ulf_inn', 'ulfstead', 'Bodvar of the Grey Prow', 'hrimborn', [8, -6], { gender: 'm', shop: 'ulf_inn', inn: 1, greet: 'Sit by the long fire. Ale is ale; ours is better.' });
N('ulf_old', 'ulfstead', 'Ragnfrid the seeress', 'hrimborn', [-7, 5], { gender: 'f', greet: 'The runes said you would come. They did not say why.', lore: lore(['Seidr', 'Seidr is listening to what the land wants. It mostly wants to be left alone.']) });
SHOPS['ulf_inn'] = { title: 'The Grey Prow', blurb: 'Food, drink, beds and local goods.', sells: ['pots', 'goods', 'ingredients'] };
N('sigr_inn', 'sigrholm', 'Ingrid Ale-Maker', 'hrimborn', [8, -6], { gender: 'f', shop: 'sigr_inn', inn: 1, greet: "Old soldiers drink here. Do not ask them about their wars unless you have all night." });
N('sigr_old', 'sigrholm', 'Old Starkad', 'hrimborn', [-7, 5], { gender: 'm', greet: "I fought for three aldermen. All of them are dead and I am still here. Make of that what you will.", lore: lore(['The old wars', "We fought the giants at the Cairn and the draugr in the vaults. Now we fight boredom, and the draugr again."]) });
SHOPS['sigr_inn'] = { title: "The Shield-Wall Hotel", blurb: 'Food, drink, beds and local goods.', sells: ['pots', 'goods', 'ingredients'] };
N('rus_inn', 'rusalkin', 'Zlata of the Ford', 'volkari', [8, -6], { gender: 'f', shop: 'rus_inn', inn: 1, greet: 'Stew, beds, and a rope to the far bank. Do not let go of the rope.' });
N('rus_old', 'rusalkin', 'Grandfather Vodan', 'volkari', [-7, 5], { gender: 'm', greet: 'The water-maidens sing on summer nights. Stop your ears with wax.', lore: lore(['The rusalki', 'Drowned girls become rusalki. Give them a ribbon on the shore at midsummer and they let the fishermen be.']) });
SHOPS['rus_inn'] = { title: 'The Ferry-Rope', blurb: 'Food, drink, beds and local goods.', sells: ['pots', 'goods', 'ingredients'] };
N('mire_inn', 'mirecross', 'Ewin the peat-cutter', 'sidhe', [8, -6], { gender: 'm', shop: 'mire_inn', inn: 1, greet: 'Peat fire, bog-ale and a dry bed. Dry-ish.' });
N('mire_old', 'mirecross', 'Mother Grainne', 'sidhe', [-7, 5], { gender: 'f', greet: 'The bog keeps what it takes. Bodies, swords, butter. All of it, forever.', lore: lore(['The bog', 'We find old dead in the peat sometimes, with their last meal still in them. We bury them again, politely.']) });
SHOPS['mire_inn'] = { title: 'The Sunken Chapel', blurb: 'Food, drink, beds and local goods.', sells: ['pots', 'goods', 'ingredients'] };
N('kiri_inn', 'kirinosato', "Sayo of the Mist Hotel", 'kitsunari', [8, -6], { gender: 'f', shop: 'kiri_inn', inn: 1, greet: 'Tea, rice and a quiet room. The mist is free.' });
N('kiri_old', 'kirinosato', 'Old Master Genkai', 'longwei', [-7, 5], { gender: 'm', greet: 'Sit. Breathe. The mountain will still be there.', lore: lore(['The mist', "On some mornings the mist hides a second neighbourhood. The tea there is better, they say. No one comes back to compare."]) });
SHOPS['kiri_inn'] = { title: "The Mist Hotel", blurb: 'Food, drink, beds and local goods.', sells: ['pots', 'goods', 'ingredients'] };
N('tsuki_inn', 'tsukimura', 'Haru the lantern-maker', 'kitsunari', [8, -6], { gender: 'm', shop: 'tsuki_inn', inn: 1, greet: "Rice wine and a lantern to light your road. Two credits." });
N('tsuki_old', 'tsukimura', 'Grandmother Kaguya', 'longwei', [-7, 5], { gender: 'f', greet: 'On the full moon we leave rice cakes for the moon-rabbit.', lore: lore(['The moon', 'The rabbit in the moon pounds the elixir of life. We have asked him to share. He has not answered.']) });
SHOPS['tsuki_inn'] = { title: 'The Moon Lantern', blurb: 'Food, drink, beds and local goods.', sells: ['pots', 'goods', 'ingredients'] };
N('per_inn', 'permedjet', 'Tiye of the Date Palms', 'anubari', [8, -6], { gender: 'f', shop: 'per_inn', inn: 1, greet: 'Dates, cool water and shade. Shade costs extra in summer.' });
N('per_old', 'permedjet', 'Old Imhotep the well-keeper', 'anubari', [-7, 5], { gender: 'm', greet: 'The well never runs dry. I make sure of it.', lore: lore(['The well', 'The well was dug by a god, they say. I dug it out again after the sandstorm, and I am no god.']) });
SHOPS['per_inn'] = { title: 'The Palm Court', blurb: 'Food, drink, beds and local goods.', sells: ['pots', 'goods', 'ingredients'] };
N('wadi_inn', 'wadianqa', "Farid the motel keeper", 'djinnari', [8, -6], { gender: 'm', shop: 'wadi_inn', inn: 1, greet: "Every trucker sleeps here. Every trucker pays." });
N('wadi_old', 'wadianqa', 'Old Shirin', 'lamassi', [-7, 5], { gender: 'f', greet: 'The Anqa nested in the cliffs once. Its feathers still turn up after storms.', lore: lore(['The Anqa', 'A bird so large it carried off elephants. Then it flew past the edge of the world, and good riddance.']) });
SHOPS['wadi_inn'] = { title: "The Feather Motel", blurb: 'Food, drink, beds and local goods.', sells: ['pots', 'goods', 'ingredients'] };
N('dun_inn', 'dunbreac', 'Orlaith the brewer', 'sidhe', [8, -6], { gender: 'f', shop: 'dun_inn', inn: 1, greet: 'Heather ale and a place by the fire. The hound is friendly. Mostly.' });
N('dun_old', 'dunbreac', 'Druid Cathbad', 'sidhe', [-7, 5], { gender: 'm', greet: 'Tie a rag at the well and make your wish. Only one.', lore: lore(['The well', 'The well is the door to the otherworld. Do not lean in too far.']) });
SHOPS['dun_inn'] = { title: 'The Speckled Hound', blurb: 'Food, drink, beds and local goods.', sells: ['pots', 'goods', 'ingredients'] };
N('glen_inn', 'glenmorra', 'Ruairi the harper', 'sidhe', [8, -6], { gender: 'm', shop: 'glen_inn', inn: 1, greet: 'Music every night, whether you want it or not.' });
N('glen_old', 'glenmorra', 'Old Morna', 'sidhe', [-7, 5], { gender: 'f', greet: 'If a stranger asks you to dance, ask their name first.', lore: lore(['The fair folk', 'They dance in rings in the glen at night. Join them and a night is a hundred years.']) });
SHOPS['glen_inn'] = { title: 'The Harper\u2019s Rest', blurb: 'Food, drink, beds and local goods.', sells: ['pots', 'goods', 'ingredients'] };
N('coy_inn', 'coyolcan', 'Nenetl the cacao-seller', 'itzari', [8, -6], { gender: 'f', shop: 'coy_inn', inn: 1, greet: 'Chocolate with chili, maize cakes, a hammock. Sleep well.' });
N('coy_old', 'coyolcan', 'Old Tlacaelel', 'itzari', [-7, 5], { gender: 'm', greet: 'We sweep the shrine every morning so the rain god does not forget us.', lore: lore(['The rain', 'When the rain god is angry he breaks his jars and the storms come. We bring him new jars.']) });
SHOPS['coy_inn'] = { title: 'The Cacao House', blurb: 'Food, drink, beds and local goods.', sells: ['pots', 'goods', 'ingredients'] };
N('itz_inn', 'itzmalli', 'Atl the knapper', 'itzari', [8, -6], { gender: 'm', shop: 'itz_inn', inn: 1, greet: 'Obsidian blades, cool water and a bed. Watch your fingers.' });
N('itz_old', 'itzmalli', 'Grandmother Citlal', 'itzari', [-7, 5], { gender: 'f', greet: 'The jaguar walks the forest at night. Do not walk with him.', lore: lore(['The obsidian', 'Black glass is the mirror of the smoking god. Look into it too long and he looks back.']) });
SHOPS['itz_inn'] = { title: 'The Black Glass', blurb: 'Food, drink, beds and local goods.', sells: ['pots', 'goods', 'ingredients'] };
N('ratna_inn', 'ratnadvipa', 'Lalita the pearl-diver', 'nagari', [8, -6], { gender: 'f', shop: 'ratna_inn', inn: 1, greet: 'Rice, fish and coconut, and a hammock over the water.' });
N('ratna_old', 'ratnadvipa', 'Old Takshak', 'nagari', [-7, 5], { gender: 'm', greet: 'The serpents of the deep are our cousins. We bow when they surface.', lore: lore(['The pearls', 'Every pearl is a tear of the sea-mother. We take only what she gives.']) });
SHOPS['ratna_inn'] = { title: 'The Pearl House', blurb: 'Food, drink, beds and local goods.', sells: ['pots', 'goods', 'ingredients'] };
N('jala_inn', 'jalakund', 'Mohan the boat-builder', 'nagari', [8, -6], { gender: 'm', shop: 'jala_inn', inn: 1, greet: 'Lentils, rice, and a dry mat. The frogs sing all night.' });
N('jala_old', 'jalakund', 'Priestess Ulupi', 'nagari', [-7, 5], { gender: 'f', greet: 'Bathe in the tank before you sail and the sea will know you.', lore: lore(['The tank', 'The tank was dug in a single night by the serpent kings. The water has never once gone stale.']) });
SHOPS['jala_inn'] = { title: 'The Lotus Tank', blurb: 'Food, drink, beds and local goods.', sells: ['pots', 'goods', 'ingredients'] };
// Each land's capital is walled, with gates where the roads come in; villages get palisades and watchtowers.
for (const k of ['harrowmere', 'jarnvik', 'kaldheim', 'brannoc', 'kitsugawa', 'sahrun', 'liathmore', 'tollan', 'bhogavati']) if (TOWNS[k]) TOWNS[k].capital = 1;
// Now that every town, road and site is placed, give the continent its real coastline (bays and peninsulas keep clear of all of them).
{ const pts = []; for (const t of Object.values(TOWNS)) pts.push([t.x, t.z, 420]); for (const p of POIS) pts.push([p.x, p.z, 300]); for (const s of SITES) pts.push([s.x, s.z, s.r1 + 260]); for (const rd of ROADS) for (let i = 0; i < rd.length; i += 4) pts.push([rd[i][0] ?? rd[i].x, rd[i][1] ?? rd[i].z, 200]);
  shapeCoast(pts); }
// Dec 26: a few sites were levelled before the coast was shaped, and the land around them rose afterwards, leaving them at
// the bottom of a steep pit (up to 60 m deep). Raise any site that sits well below the ground ringing it, so nothing is a trap.
for (const s of SITES) { let sum = 0, n = 0; for (let a = 0; a < 16; a++) { sum += rawH(s.x + Math.cos(a * 0.3927) * (s.r1 + 8), s.z + Math.sin(a * 0.3927) * (s.r1 + 8)); n++; }
  const ring = sum / n; if (ring - s.h > 6 && ring > WATER + 2.5) s.h = Math.max(s.h, ring - 2); }
// Jewelers (Dec 26): one in every capital. They sell a few gems that change every three days, uncut geodes and gem dust,
// and cut your gems a rank finer for gold. Added last, in open ground on each town square, so nothing older moves.
for (const [id, town, name, race, at, gender, greet] of [
  ['jw_harrow', 'harrowmere', 'Mirelle Goldwire, jeweler', 'midfolk', [6, -10.4], 'f', 'Rough stones in, bright stones out. Bring me what the hills give you.'],
  ['jw_jarnvik', 'jarnvik', 'Ketil Amberhand, jeweler', 'hrimborn', [3.1, -8.5], 'm', 'Amber from the bay, garnet from the fells. I cut both, for a price.'],
  ['jw_kaldheim', 'kaldheim', 'Svala Rime-Eye, jeweler', 'hrimborn', [-11.8, -2.1], 'f', 'The glacier spits out sapphires if you know where to look. I know.'],
  ['jw_brannoc', 'brannoc', 'Orlaith Jetwright, jeweler', 'volkari', [-6.9, 5.8], 'f', 'Jet and bloodstone from the black water. Mind your fingers on the bench.'],
  ['jw_kitsu', 'kitsugawa', 'Hisui the Stone-Polisher, jeweler', 'kitsunari', [0, 9], 'f', 'A stone is only a stone until it is polished. Then it is a promise.'],
  ['jw_sahrun', 'sahrun', 'Nebet of the Lapis Stall, jeweler', 'anubari', [-1.6, -8.9], 'f', 'Lapis for the dead, carnelian for the living, sunstone for whoever pays.'],
  ['jw_bhoga', 'bhogavati', 'Ratna Pearl-Diver, jeweler', 'nagari', [-9, 0], 'f', 'Pearls from the lagoon floor and rubies from the serpent hills. Look closely.'],
  ['jw_tollan', 'tollan', 'Chalchiuh Jade-Cutter, jeweler', 'itzari', [3.1, -8.5], 'm', 'Jade is worth more than gold here. Obsidian, I give away to friends.'],
  ['jw_liath', 'liathmore', 'Eithne Torc-Maker, jeweler', 'sidhe', [12, 0], 'f', 'Opal and moonstone, cut by moonlight. It matters, whatever the smiths say.'],
]) if (TOWNS[town]) { const key = 'jeweler_' + town; SHOPS[key] = { title: `${name.split(',')[0]}\u2019s gems`, blurb: "Gems that change every three days, uncut geodes and gem dust; she or he will cut your stones finer for credits.".replace('she or he', gender === 'f' ? 'she' : 'he'), sells: ['jewels'], region: TOWNS[town].region };
  NPCS.push({ id, town, name, race, at, gender, shop: key, greet, lore: [['Gems of this land', 'Every land\u2019s rock favours its own stones: what you mine and crack open here will lean toward them. A gem vein glows; a geode looks like nothing until it breaks.']] }); }
// Black markets (Dec 26): a hooded dealer beside each capital's jeweler. Fences like Pell: they buy stolen goods, and Thievery
// raises what they pay. They will not deal with you until your Thievery reaches 25. Added last, so nothing older moves.
for (const [id, town, name, race, gender, greet] of [
  ['bm_harrow', 'harrowmere', 'Crake, a hooded dealer', 'midfolk', 'm', 'Keep walking unless you have something worth my time.'],
  ['bm_jarnvik', 'jarnvik', "Clothes that fell off a truck. Silver that fell out of an office. Things fall.", 'hrimborn', 'f', 'Furs that fell off a sledge. Silver that fell out of a hall. Things fall.'],
  ['bm_kaldheim', 'kaldheim', 'Ulf the Quiet, a hooded dealer', 'hrimborn', 'm', 'Speak softly. The ice carries voices.'],
  ['bm_brannoc', 'brannoc', 'Mirka Grey-Hand, a hooded dealer', 'volkari', 'f', 'What the bog gives back, I sell. What you take, I buy.'],
  ['bm_kitsu', 'kitsugawa', 'Kage, a hooded dealer', 'kitsunari', 'm', 'Nine tails, nine pockets. All of them empty, if the magistrate asks.'],
  ['bm_sahrun', 'sahrun', 'Seti of the Back Alley, a hooded dealer', 'anubari', 'm', "Tomb gold spends like any other money. Better, even."],
  ['bm_bhoga', 'bhogavati', 'Nila Low-Tide, a hooded dealer', 'nagari', 'f', 'The tide brings things in at night. I buy what it brings.'],
  ['bm_tollan', 'tollan', 'Itzcoatl the Shade, a hooded dealer', 'itzari', 'm', 'Jade without a temple mark. Feathers without a tax. Ask me nothing.'],
  ['bm_liath', 'liathmore', 'Fenella Under-Hill, a hooded dealer', 'sidhe', 'f', 'Fair folk trade fair. Mostly.'],
]) { const jw = NPCS.find(n => n.id === 'jw_' + id.slice(3)); if (!TOWNS[town] || !jw) continue; const key = 'black_' + town;
  const [ax, az] = jw.at, l = Math.hypot(ax, az) || 1; // stand 2.4 m to the side of the jeweler, along the edge of the square
  SHOPS[key] = { title: `${name.split(',')[0]}\u2019s black market`, blurb: 'Stolen goods bought at fair prices, no questions. Foreign wares, rare gems and poisons sold.', sells: ['goods', 'jewels', 'pots', 'weapons', 'ingredients'], fence: 1, black: 1 };
  NPCS.push({ id, town, name, race, at: [ax - az / l * 2.4, az + ax / l * 2.4], gender, shop: key, black: 1, greet }); }
// Three old souls (Dec 26), standing on the other side of a jeweler's stall.
for (const [id, jw, town, name, race, gender, greet, lore] of [
  ['diogenes', 'jw_sahrun', 'sahrun', "Diogenes, who lives in a shipping container", 'theronai', 'm', 'You are standing in my sunlight. A little to the left. There.', [['his lamp', 'Looking for an honest man. I have a lamp for it, at noon. No luck yet. Do not take it personally.'], ['what he wants', 'What do I want? Only this: stand out of my sun. Kings have offered me cities. I asked them the same.']]],
  ['narcissus', 'jw_liath', 'liathmore', "Narcissus, by the fountain", 'theronai', 'm', "Shh. Do not move. Do not ripple the water. Look at him. Have you ever seen anyone so lovely? My phone does not do him justice.", [['the man in the water', 'You tell him it is his own reflection. "Then the water is very wise, to keep him. I will stay here until he speaks to me."'], ['food', 'Eaten? While he is right there?']]],
  ['fisherking', 'jw_brannoc', 'brannoc', 'The Fisher King, wounded and patient', 'midfolk', 'm', 'I fish because I cannot ride, and I cannot ride because of the wound. The land is sick with me. It has been a long time.', [['the Grail', 'You ask him the old question: whom does the Grail serve? He looks at you a long while, and for the first time in years he smiles. "No one has asked. Not in all these years. It serves the king, and the king serves the land." The air smells of rain on dry fields.'], ['his wound', 'Ask the right question. Most never do.']]],
]) { const j = NPCS.find(n => n.id === jw); if (!TOWNS[town] || !j) continue; const [ax, az] = j.at, l = Math.hypot(ax, az) || 1;
  NPCS.push({ id, town, name, race, at: [ax + az / l * 2.4, az - ax / l * 2.4], gender, greet, lore }); }

// Everyone and everywhere now has a place in the city: give them their names, trades and voices (cast.js).
applyCast({ NPCS, SHOPS, PLACES, DUNGEONS, POIS });
