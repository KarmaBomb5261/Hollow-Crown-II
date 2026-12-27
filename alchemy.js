// Alchemy: ingredients with four hidden effects each. Taste one to learn an effect, or brew two or three
// that share an effect. Plants grow in regions of the Vale; creature parts come from loot.

export const EFFECTS = {
  heal: { name: 'Restore Health', mag: 35, dur: 0, unit: 'health', val: 0.6 },
  mana: { name: 'Restore Magicka', mag: 35, dur: 0, unit: 'magicka', val: 0.6 },
  stam: { name: 'Restore Stamina', mag: 40, dur: 0, unit: 'stamina', val: 0.4 },
  regen: { name: 'Regeneration', mag: 2, dur: 30, unit: 'health a second', val: 18 },
  str: { name: 'Fortify Strength', mag: 15, dur: 60, unit: '% weapon damage', val: 2.5 },
  swift: { name: 'Swiftness', mag: 12, dur: 60, unit: '% speed', val: 2.5 },
  shadow: { name: 'Shadowveil', mag: 25, dur: 60, unit: 'Sneak', val: 1.5 },
  rfire: { name: 'Resist Fire', mag: 25, dur: 60, unit: '% fire damage', val: 1.5 },
  rfrost: { name: 'Resist Frost', mag: 25, dur: 60, unit: '% frost damage', val: 1.5 },
  rshock: { name: 'Resist Shock', mag: 25, dur: 60, unit: '% shock damage', val: 1.5 },
  cure: { name: 'Cure Poison', mag: 1, dur: 0, unit: '', val: 30 },
  smith: { name: 'Fortify Metalworking', mag: 10, dur: 120, unit: 'Metalworking', val: 3 },
  luck: { name: 'Fortune', mag: 15, dur: 120, unit: 'Luck', val: 2.5 },
  sight: { name: 'Owl Sight', mag: 1, dur: 60, unit: '', val: 25 },
  venom: { name: 'Venom', mag: 5, dur: 6, unit: 'damage a second', val: 6, poison: 1 },
  paralyze: { name: 'Paralysis', mag: 2.5, dur: 0, unit: 'seconds', val: 18, poison: 1 },
  slow: { name: 'Leaden Limbs', mag: 50, dur: 6, unit: '% slower', val: 0.5, poison: 1 },
  frailty: { name: 'Frailty', mag: 20, dur: 10, unit: '% more damage taken', val: 1.5, poison: 1 },
};

// [key, name, myth note, effects, where it grows]
export const INGREDIENTS = {
  yarrow: { name: 'Yarrow', lore: 'Greek: the herb Achilles used to close his soldiers\u2019 wounds.', fx: ['heal', 'stam', 'rfrost', 'cure'], biome: 'meadow', value: 4, look: { kind: 'flower', stem: 0x5a7a3a, bloom: 0xf2ecd8, n: 5 } },
  silphium: { name: 'Silphium', lore: 'Roman: the giant fennel of Cyrene, worth its weight in silver until it vanished.', fx: ['stam', 'swift', 'heal', 'luck'], biome: 'meadow', value: 9, look: { kind: 'umbel', stem: 0x6a8a3a, bloom: 0xe8d040 } },
  mugwort: { name: 'Mugwort', lore: 'Anglo-Saxon: first of the Nine Herbs, carried by travellers against weariness.', fx: ['stam', 'sight', 'shadow', 'rshock'], biome: 'meadow', value: 4, look: { kind: 'bush', leaf: 0x7a9a80, berry: null } },
  marigold: { name: 'Cempas\u00fachil', lore: 'Aztec: the marigold whose scent guides the dead home.', fx: ['rfire', 'heal', 'sight', 'luck'], biome: 'meadow', value: 6, look: { kind: 'flower', stem: 0x4a7a2a, bloom: 0xff9a10, n: 4 } },
  wolfsbane: { name: 'Wolfsbane', lore: 'Greek: grew where Cerberus\u2019 spittle fell. Hecate\u2019s poison.', fx: ['venom', 'paralyze', 'frailty', 'shadow'], biome: 'forest', value: 8, look: { kind: 'spike', stem: 0x3a5a2a, bloom: 0x5a4ad0 } },
  flyagaric: { name: 'Fly Agaric', lore: 'Norse folklore: the red cap some say drove berserkers to fury.', fx: ['str', 'venom', 'swift', 'mana'], biome: 'forest', value: 6, look: { kind: 'shroom', cap: 0xd02010, spots: 1 } },
  mistletoe: { name: 'Mistletoe', lore: 'Norse and Celtic: the dart that slew Baldr, and the druids\u2019 all-heal.', fx: ['cure', 'regen', 'frailty', 'luck'], biome: 'forest', value: 9, look: { kind: 'bush', leaf: 0x8aa040, berry: 0xf4f4e0 } },
  belladonna: { name: 'Belladonna', lore: 'European: deadly nightshade, the sorceress\u2019s berry.', fx: ['venom', 'sight', 'slow', 'mana'], biome: 'forest', value: 7, look: { kind: 'bush', leaf: 0x2a5a2a, berry: 0x1a1020 } },
  fernflower: { name: 'Fern Flower', lore: 'Slavic: blooms one night a year, and shows its finder hidden treasure.', fx: ['luck', 'shadow', 'sight', 'regen'], biome: 'forest', night: true, value: 40, look: { kind: 'fern', leaf: 0x3a7a3a, glow: 0xff6040 } },
  bluelotus: { name: 'Blue Lotus', lore: 'Egyptian: the flower from which the sun was born each dawn.', fx: ['mana', 'regen', 'shadow', 'rfire'], biome: 'water', value: 10, look: { kind: 'lotus', bloom: 0x6a8aff } },
  waterlily: { name: 'Rusalka Lily', lore: 'Slavic: the pale lily that marks where a drowned maiden sleeps.', fx: ['mana', 'rfrost', 'slow', 'shadow'], biome: 'water', value: 7, look: { kind: 'lotus', bloom: 0xf0f4ff } },
  edelweiss: { name: 'Edelweiss', lore: 'Alpine: picked from cliffs as proof of courage.', fx: ['rfrost', 'stam', 'luck', 'rshock'], biome: 'high', value: 8, look: { kind: 'flower', stem: 0x8a9a8a, bloom: 0xf4f4f0, n: 6 } },
  ginseng: { name: 'Ginseng', lore: 'Chinese: the man-shaped root that restores the breath of life.', fx: ['stam', 'str', 'regen', 'mana'], biome: 'high', value: 12, look: { kind: 'bush', leaf: 0x4a8a3a, berry: 0xd02020 } },
  lingzhi: { name: 'Lingzhi', lore: 'Chinese: the mushroom of immortality, painted beside cranes and sages.', fx: ['regen', 'heal', 'rshock', 'cure'], biome: 'high', value: 14, look: { kind: 'shroom', cap: 0x8a3a1a, spots: 0, flat: 1 } },
  soma: { name: 'Soma Vine', lore: 'Vedic: pressed for the drink that gave Indra his strength.', fx: ['mana', 'str', 'swift', 'rfire'], biome: 'high', value: 16, look: { kind: 'vine', leaf: 0x5aa040, bloom: 0xe0c040 } },
  asphodel: { name: 'Asphodel', lore: 'Greek: the pale flower of the fields where ordinary souls wander.', fx: ['mana', 'slow', 'frailty', 'sight'], biome: 'grave', value: 8, look: { kind: 'spike', stem: 0x6a7a5a, bloom: 0xf0e8e0 } },
  mandrake: { name: 'Mandrake', lore: 'Hebrew and European: the root that screams when pulled.', fx: ['paralyze', 'heal', 'slow', 'str'], biome: 'grave', value: 12, look: { kind: 'bush', leaf: 0x3a6a2a, berry: 0xe0b030 } },
  moly: { name: 'Moly', lore: 'Greek: the black-rooted, white-flowered gift of Hermes that broke Circe\u2019s spell.', fx: ['cure', 'rshock', 'rfire', 'luck'], biome: 'sacred', value: 30, look: { kind: 'flower', stem: 0x1a1a1a, bloom: 0xffffff, n: 3 } },
  peach: { name: 'Peach of Immortality', lore: 'Chinese: from the orchard of the Queen Mother of the West.', fx: ['heal', 'regen', 'luck', 'stam'], biome: 'sacred', value: 45, look: { kind: 'fruit', leaf: 0x4a8a3a, fruit: 0xffa080 } },
  rowan: { name: 'Rowan Berries', lore: 'Norse: the rowan bent down to pull Thor from a raging river.', fx: ['rshock', 'rfrost', 'smith', 'heal'], biome: 'forest', value: 5, look: { kind: 'bush', leaf: 0x5a8a2a, berry: 0xe03a10 } },
  // habitat plants: each grows only where its kind would
  inkcap: { name: 'Shaggy Ink Cap', lore: 'European: the mushroom that melts into ink overnight; monks wrote charters with it.', fx: ['sight', 'mana', 'venom', 'shadow'], biome: 'swamp', value: 6, look: { kind: 'shroom', cap: 0xe8e0d0 } },
  deadfingers: { name: 'Dead Man\u2019s Fingers', lore: 'English folklore: black fungus pushing up from rotten stumps, said to be the dead reaching out.', fx: ['frailty', 'paralyze', 'shadow', 'rfrost'], biome: 'swamp', value: 7, look: { kind: 'shroom', cap: 0x1a1a1e } },
  sundew: { name: 'Sundew', lore: 'Medieval: ros solis, the dew that never dries in the sun, brewed against the plague.', fx: ['cure', 'heal', 'slow', 'luck'], biome: 'swamp', value: 8, look: { kind: 'flower', stem: 0x8a3a2a, bloom: 0xd04040, n: 6 } },
  bogmyrtle: { name: 'Bog Myrtle', lore: 'Norse: sweet gale, brewed into ale before hops and said to make berserkers bolder.', fx: ['str', 'stam', 'venom', 'swift'], biome: 'swamp', value: 5, look: { kind: 'bush', leaf: 0x5a7a3a, berry: 0xa08040 } },
  frankincense: { name: 'Frankincense Tears', lore: 'Egyptian and Arabian: resin of the desert tree, burned for the gods in every temple of Kemet.', fx: ['mana', 'cure', 'rfire', 'sight'], biome: 'desert', value: 12, look: { kind: 'bush', leaf: 0x7a8a5a, berry: 0xf0d8a0 } },
  harmal: { name: 'Harmal', lore: 'Persian: espand, the seed thrown on coals against the evil eye.', fx: ['shadow', 'sight', 'luck', 'frailty'], biome: 'desert', value: 9, look: { kind: 'flower', stem: 0x6a8a4a, bloom: 0xf8f4e8, n: 5 } },
  desertrose: { name: 'Sand-Lily', lore: 'Egyptian: the pale lily of the wadis, pressed into the perfume Kyphi.', fx: ['rfire', 'stam', 'regen', 'slow'], biome: 'desert', value: 7, look: { kind: 'spike', stem: 0x8a9a6a, bloom: 0xf8e0d0 } },
  icelichen: { name: 'Iceland Moss', lore: 'Norse: the lichen the hungry boiled through the long winters.', fx: ['rfrost', 'heal', 'stam', 'cure'], biome: 'snow', value: 6, look: { kind: 'bush', leaf: 0xb8c0a0, berry: 0xd8d8c8 } },
  snowlotus: { name: 'Snow Lotus', lore: 'Chinese and Tibetan: the high-mountain flower that blooms in snow, cure for every chill.', fx: ['rfrost', 'mana', 'regen', 'rshock'], biome: 'snow', value: 18, look: { kind: 'lotus', bloom: 0xf0f0e0 } },
  cacao: { name: 'Cacao Pod', lore: 'Maya: the food of the gods, drunk bitter and frothing by kings.', fx: ['stam', 'str', 'swift', 'luck'], biome: 'jungle', value: 10, look: { kind: 'fruit', leaf: 0x2a6a2a, fruit: 0xb05a20 } },
  ololiuqui: { name: 'Ololiuhqui', lore: 'Aztec: morning-glory seeds that let priests speak with the gods.', fx: ['sight', 'mana', 'paralyze', 'shadow'], biome: 'jungle', value: 11, look: { kind: 'vine', leaf: 0x3a8a3a, bloom: 0xf0f0ff } },
  tulsi: { name: 'Tulsi', lore: 'Hindu: holy basil, the goddess as a plant, grown in every courtyard.', fx: ['heal', 'cure', 'rshock', 'regen'], biome: 'jungle', value: 8, look: { kind: 'flower', stem: 0x3a6a2a, bloom: 0xa060c0, n: 7 } },
  samphire: { name: 'Samphire', lore: 'European: sea-asparagus gathered from salt marsh, the sailor\u2019s cure for scurvy.', fx: ['cure', 'stam', 'rshock', 'swift'], biome: 'shore', value: 4, look: { kind: 'spike', stem: 0x4a8a3a, bloom: 0x6aa04a } },
  seakelp: { name: 'Bladderwrack', lore: 'Celtic: the knotted kelp hung over doors and burned for iodine salts.', fx: ['mana', 'rfrost', 'slow', 'regen'], biome: 'shore', value: 5, look: { kind: 'bush', leaf: 0x5a5a2a, berry: 0x6a6a30 } },
  // creature parts that also serve as reagents
  fang: { name: 'Fang', fx: ['str', 'swift', 'frailty', 'venom'] },
  venom: { name: 'Venom sac', fx: ['venom', 'paralyze', 'slow', 'frailty'] },
  ecto: { name: 'Ectoplasm', fx: ['mana', 'shadow', 'sight', 'paralyze'] },
  ember: { name: 'Ember', fx: ['rfire', 'str', 'smith', 'swift'] },
  feather: { name: 'Feather', fx: ['swift', 'rshock', 'luck', 'shadow'] },
  horn: { name: 'Horn', fx: ['smith', 'str', 'stam', 'rfrost'] },
  bone: { name: 'Bone', fx: ['smith', 'frailty', 'rfrost', 'paralyze'] },
  scale: { name: 'Serpent scale', fx: ['rfire', 'rshock', 'slow', 'regen'] },
};
export const PLANTS = Object.keys(INGREDIENTS).filter(k => INGREDIENTS[k].biome);

// How many of an ingredient's effects tasting can reveal at this Alchemy skill.
export const tasteCap = alch => 1 + Math.floor(alch / 25);
// Effects shared by at least two of the chosen ingredients, in a stable order.
export function sharedEffects(keys) {
  const count = {};
  for (const k of new Set(keys)) for (const e of INGREDIENTS[k].fx) count[e] = (count[e] || 0) + 1;
  return Object.keys(EFFECTS).filter(e => count[e] >= 2);
}
export function brewResult(keys, alch, bonus = 0) {
  const fx = sharedEffects(keys); if (!fx.length) return null;
  const k = (1 + alch / 60) * (1 + bonus);
  const mk = list => list.map(e => ({ e, mag: EFFECTS[e].mag * (['paralyze', 'cure', 'sight'].includes(e) ? (e === 'paralyze' ? Math.sqrt(k) : 1) : k), dur: EFFECTS[e].dur ? Math.round(EFFECTS[e].dur * Math.sqrt(k)) : 0 }));
  const good = fx.filter(e => !EFFECTS[e].poison), bad = fx.filter(e => EFFECTS[e].poison);
  const out = [];
  if (good.length) out.push(item('potion', mk(good)));
  if (bad.length) out.push(item('poison', mk(bad)));
  return out;
}
function item(kind, fx) {
  const main = EFFECTS[fx[0].e].name;
  const name = (kind === 'poison' ? 'Poison of ' : fx.length > 1 ? 'Elixir of ' : 'Potion of ') + main + (fx.length > 1 ? ` +${fx.length - 1}` : '');
  const value = Math.round(fx.reduce((s, f) => s + EFFECTS[f.e].val * f.mag * (f.dur ? 0.1 + f.dur / 60 : 1), 0) + 5);
  const sig = kind + ':' + fx.map(f => f.e + Math.round(f.mag)).join(',');
  return { kind, name, fx: fx.map(f => ({ e: f.e, mag: Math.round(f.mag * 10) / 10, dur: f.dur })), value, sig };
}
export function describe(fx) {
  return fx.map(f => { const E = EFFECTS[f.e]; if (f.e === 'cure') return E.name; if (f.e === 'sight') return `${E.name} for ${f.dur}s`; return `${E.name} ${Math.round(f.mag)}${E.unit.startsWith('%') ? '' : ' '}${E.unit}${f.dur ? ` for ${f.dur}s` : ''}`; }).join(', ');
}
