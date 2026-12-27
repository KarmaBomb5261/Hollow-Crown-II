// Character progression: 10 attributes, 33 skills in 3 trees, races, gods and their blessings.
export const ATTRS = [
  ['str', 'Strength', 'Melee damage, some health and stamina'],
  ['end', 'Endurance', 'Health (more each level), stamina and stamina regeneration'],
  ['agi', 'Agility', 'Stamina, stamina regeneration, archery and dodging'],
  ['spd', 'Speed', 'Movement speed'],
  ['int', 'Intelligence', 'Magicka (more each level), a little magicka regeneration'],
  ['wil', 'Willpower', 'Magicka regeneration and some magicka'],
  ['spi', 'Spirit', 'Spell power'],
  ['per', 'Perception', 'Critical aim and spotting the hidden'],
  ['prs', 'Personality', 'Prices and persuasion'],
  ['lck', 'Luck', 'Critical hits, lockpicking and better loot'],
];
// key, name, school, governing attribute, what it does
export const SKILLS = [
  ['blade', 'Melee', 'Combat', 'str', 'Every blade, axe, mace, polearm and staff, in one hand or two, from a kitchen knife to a laser sword'],
  ['blunt', 'Dual Wielding', 'Combat', 'agi', 'A one-handed weapon in each hand: off-hand damage and attack speed'],
  ['firearm', 'Firearms', 'Combat', 'per', 'Pistols, submachine guns, shotguns, rifles, sniper rifles, and laser, plasma and rail weapons'],
  ['leadership', 'Leadership', 'Combat', 'prs', 'Your followers, pets and drones hit harder and last longer'],
  ['block', 'Block', 'Combat', 'end', 'Hold right mouse to block. A riot shield stops bullets as well as blades, and energy shields stop more'],
  ['heavy', 'Heavy Armor', 'Combat', 'end', 'Riot gear, plate and powered shells: more of their rating, and less of their weight'],
  ['brawl', 'Brawling', 'Combat', 'str', 'Fists (7)'],
  ['smithing', 'Metalworking', 'Combat', 'end', 'Forge, temper and refit at the fabricator, from riot plate to monomolecular and laser edges, and strip wrecks and machines for metal'],
  ['grapple', 'Grappling', 'Combat', 'agi', 'The Skyline Harness: longer, faster and cheaper swings, and harder blows from the air'],
  ['cyber', 'Cybernetics', 'Combat', 'end', 'Body implants: how many you can carry, how good a grade, and how much each one gives (tablet: Implants)'],
  ['crafting', 'Crafting', 'Combat', 'int', 'Makes all your crafting (smithing, brewing, enchanting, transmuting) cheaper and stronger'],
  ['elem', 'Elemental', 'Magic', 'spi', 'Fire, Frost, Lightning and Earth spells'],
  ['rune', 'Runecraft', 'Magic', 'int', 'Lay rune traps that fire when foes step near'],
  ['resto', 'Restoration', 'Magic', 'wil', 'Healing, Light, and the wards that absorb damage'],
  ['illusion', 'Illusion', 'Magic', 'prs', 'Terror, Dark and Shadow'],
  ['myst', 'Mysticism', 'Magic', 'int', 'Soul Sight, Moon and the soul'],
  ['kinet', 'Thaumophysics', 'Magic', 'int', 'The physical magics: Gravity, Magnetic and Sonic force, and Plasma, Laser and Radiation energy'],
  ['techno', 'Technomancy', 'Magic', 'int', 'The informed magics: Data, Nano and Chrono. Hack minds and machines, mend with swarms, bend time'],
  ['demo', 'Demolitions', 'Magic', 'int', 'Volatile alchemy: grenades, mines and breaching charges hit harder and wider, and open what locks keep shut'],
  ['alchemy', 'Alchemy', 'Magic', 'int', 'Tinctures, poisons and street chemistry: brew at the lab bench, and cook stims'],
  ['enchant', 'Enchanting', 'Magic', 'int', 'Bind soul shards to weapons'],
  ['transmute', 'Transmutation', 'Magic', 'wil', 'Change ores, gems and supplies into others with magicka (Transmute tab)'],
  ['sneak', 'Sneak', 'Stealth', 'agi', 'Crouch (C) to stay unseen'],
  ['light', 'Light Armor', 'Stealth', 'spd', 'Ballistic vests, smart leather and scale weave: more of their rating'],
  ['archery', 'Archery', 'Stealth', 'agi', 'Compound bows and crossbows: the quiet way to do it from a distance'],
  ['short', 'Disguise', 'Stealth', 'prs', "Pass a foe’s perception check: walk through camps, sabotage them, slip past the wardens"],
  ['lock', 'Thievery', 'Stealth', 'lck', "Pick mechanical locks and pockets; fences and black markets pay you more, and the wardens rarely find what you stole"],
  ['speech', 'Speech', 'Stealth', 'prs', 'Persuasion and better prices'],
  ['hack', 'Hacking', 'Stealth', 'int', 'Break electronic locks, cars, cameras and kiosks, sell stolen data, and turn drones and turrets to your side'],
  ['drive', 'Driving', 'Stealth', 'spd', 'Bikes, cars and vans: speed, grip, how much they can take, and how hard they hit'],
  ['athletics', 'Athletics', 'Stealth', 'spd', 'Run faster for longer, jump higher, dodge roll (X) for less stamina, and take less from falls (none at 100)'],
  ['survival', 'Survival', 'Stealth', 'end', 'Street survival: live through a killing blow, shrug off falls and poison, follow tracks, harvest trophies and strike at a beast\u2019s weak points'],
  ['assassin', 'Assassination', 'Stealth', 'agi', 'Silent takedowns, deadlier sneak attacks, hidden bodies, and tricks: a thrown stone, smoke, playing dead and a shadow double'],
];
// Skills merged on Dec 26: their old keys still work everywhere (saves, gear, gods) and count toward the skill they joined.
export const ALIAS = { axe: 'blade', acro: 'athletics', evasion: 'athletics', merc: 'speech', pick: 'lock', ward: 'resto', hunt: 'survival', polearm: 'smithing', blood: 'kinet', conj: 'techno' };
export const sk = k => ALIAS[k] || k;
const viaAlias = (o, k) => { if (!o) return 0; let v = o[k] ?? 0; for (const [a, t] of Object.entries(ALIAS)) if (t === k && o[a]) v += o[a]; return v; };
export { viaAlias };
export const SKILL = Object.fromEntries(SKILLS.map(s => [s[0], { key: s[0], name: s[1], school: s[2], attr: s[3], desc: s[4] }]));
for (const [a, t] of Object.entries(ALIAS)) SKILL[a] = SKILL[t]; // old keys (quest rewards, gems in old saves) name the skill they joined
// Background: who you were before the story starts. Small attribute nudges and a starting kit.
export const BACKGROUNDS = {
  soldier: { name: 'Soldier', note: "Served in a district guard. Knows which end is which.", attrs: { str: 5, end: 5 }, kit: { mats: { iron: 3 }, gold: 0 } },
  scholar: { name: 'Scholar', note: "Three degrees, two of them useful, from the Open Lyceum.", attrs: { int: 5, wil: 5 }, kit: { mats: { soul: 2 }, gold: 20 } },
  hunter: { name: 'Hunter', note: "Lived off the Greywood and the rail cuttings.", attrs: { agi: 5, per: 5 }, kit: { mats: { pelt: 3, fang: 2 }, gold: 0 } },
  noble: { name: 'Noble', note: "Born to an old house, now bankrupt.", attrs: { prs: 5, lck: 5 }, kit: { mats: {}, gold: 175 } },
  outlaw: { name: 'Outlaw', note: "Ran with an expressway crew.", attrs: { spd: 5, agi: 5 }, kit: { mats: { silk: 2 }, gold: 60 }, skills: { lock: 5, survival: 5 } },
  pilgrim: { name: 'Pilgrim', note: "Walked from shrine to shrine, mostly at night.", attrs: { spi: 5, wil: 5 }, kit: { mats: { yarrow: 3, mugwort: 2 }, gold: 10, pots: 2 } },
};
// Guiding star: the constellation you were born under. A lasting gift.
export const STARS = {
  bear: { name: 'The Bear', note: '+20 health', health: 20 },
  owl: { name: 'The Owl', note: '+30 magicka', magicka: 30 },
  stag: { name: 'The Stag', note: '+25 stamina', stamina: 25 },
  fox: { name: 'The Fox', note: '+5% critical chance', crit: 0.05 },
  hearth: { name: 'The Hearth', note: 'Magicka returns 50% faster', mregen: 0.5 },
  wanderer: { name: 'The Wanderer', note: 'Move 6% faster', speed: 0.06 },
};
export const PRESETS = {
  Gunslinger: ['firearm', 'light', 'athletics', 'grapple', 'sneak', 'drive', 'speech', 'survival', 'lock', 'smithing'],
  Trooper: ['firearm', 'heavy', 'block', 'athletics', 'smithing', 'survival', 'leadership', 'demo', 'resto', 'drive'],
  Bladerunner: ['blade', 'blunt', 'light', 'athletics', 'grapple', 'sneak', 'smithing', 'survival', 'assassin', 'cyber'],
  Netrunner: ['hack', 'techno', 'firearm', 'light', 'sneak', 'cyber', 'drive', 'grapple', 'enchant', 'speech'],
  Sapper: ['demo', 'firearm', 'heavy', 'alchemy', 'crafting', 'smithing', 'athletics', 'survival', 'hack', 'block'],
  Warrior: ['blade', 'blunt', 'block', 'heavy', 'athletics', 'smithing', 'cyber', 'leadership', 'grapple', 'survival'],
  Mage: ['elem', 'rune', 'kinet', 'resto', 'transmute', 'techno', 'illusion', 'myst', 'alchemy', 'enchant'],
  Technomancer: ['techno', 'kinet', 'elem', 'enchant', 'transmute', 'crafting', 'firearm', 'light', 'hack', 'demo'],
  Thief: ['sneak', 'short', 'archery', 'light', 'athletics', 'assassin', 'lock', 'hack', 'speech', 'grapple'],
  Ranger: ['archery', 'grapple', 'sneak', 'light', 'athletics', 'alchemy', 'blade', 'firearm', 'survival', 'resto'],
  Assassin: ['short', 'sneak', 'firearm', 'light', 'athletics', 'blunt', 'alchemy', 'assassin', 'lock', 'blade'],
  Paladin: ['blade', 'block', 'heavy', 'resto', 'leadership', 'athletics', 'smithing', 'speech', 'firearm', 'enchant'],
  Battlemage: ['elem', 'kinet', 'rune', 'block', 'resto', 'blade', 'heavy', 'techno', 'athletics', 'enchant'],
  Bard: ['speech', 'leadership', 'illusion', 'light', 'blade', 'athletics', 'lock', 'resto', 'alchemy', 'firearm'],
  Artisan: ['smithing', 'crafting', 'cyber', 'alchemy', 'enchant', 'transmute', 'speech', 'demo', 'survival', 'firearm'],
  Spellsword: ['blade', 'block', 'light', 'athletics', 'elem', 'rune', 'resto', 'kinet', 'enchant', 'speech'],
};
// race: skill bonuses and attribute changes; key matches models.RACES
export const RACE_BONUS = {
  midfolk: { skills: { firearm: 10, speech: 10, blade: 5, leadership: 5, athletics: 5 }, attrs: { prs: 5, lck: 5 }, note: 'Balanced. Good with guns, blades and words.' },
  hrimborn: { skills: { blade: 10, heavy: 10, firearm: 5, elem: 5, block: 5 }, attrs: { str: 10, end: 10, spd: -5, prs: -5 }, note: 'Huge and hardy. Great axes, heavy armor, frost.' },
  nagari: { skills: { alchemy: 10, resto: 10, transmute: 5, demo: 5, short: 5 }, attrs: { int: 5, wil: 5, end: 5, spd: -5 }, note: 'Serpent-folk healers and brewers.' },
  sidhe: { skills: { illusion: 10, sneak: 10, myst: 5, archery: 5, rune: 5 }, attrs: { int: 10, agi: 5, end: -10, str: -5 }, note: 'Fae of the hollow hills. Illusion and stealth.' },
  kitsunari: { skills: { grapple: 10, short: 10, lock: 5, athletics: 5, hack: 5 }, attrs: { spd: 10, agi: 10, str: -5, end: -5 }, note: 'Fox-spirits. Quick, sly, masters of disguise, fond of fire.' },
  anubari: { skills: { resto: 10, myst: 10, rune: 5, blade: 5, speech: 5 }, attrs: { wil: 10, spi: 5, per: 5, str: -5 }, note: 'Jackal-headed guides of the dead.' },
  theronai: { skills: { blade: 10, block: 10, firearm: 5, cyber: 5, athletics: 5 }, attrs: { str: 5, prs: 5 }, note: 'Hero-blooded. Spear, shield, servo arm and glory.' },
  itzari: { skills: { archery: 10, grapple: 10, survival: 5, elem: 5, alchemy: 5 }, attrs: { agi: 5, spi: 5 }, note: 'Feathered people of the cloud-forest plateaus.' },
  volkari: { skills: { survival: 10, blade: 10, sneak: 5, light: 5, drive: 5 }, attrs: { end: 5, per: 5 }, note: 'Wolf-cloaked forest folk of the eastern marches.' },
  longwei: { skills: { blade: 10, resto: 10, enchant: 5, athletics: 5, rune: 5 }, attrs: { wil: 5, agi: 5 }, note: 'Dragon-blooded scholars of the Jade Court.' },
  lamassi: { skills: { techno: 10, enchant: 10, cyber: 5, speech: 5, hack: 5 }, attrs: { per: 5, wil: 5, end: 5, spd: -5 }, note: 'Bull-crowned scribes of the river cities.' },
  djinnari: { skills: { elem: 10, demo: 10, illusion: 5, kinet: 5, drive: 5 }, attrs: { int: 5, spi: 10, end: -5, str: -5 }, note: 'Born of smokeless fire. Flame and trickery.' },
};
// Which mythology each race comes from.
export const RACE_MYTH = { midfolk: 'Roman and old European folklore', hrimborn: 'Norse and Germanic', nagari: 'Indian and Southeast Asian', sidhe: 'Celtic: Irish and Scottish', kitsunari: 'Japanese', anubari: 'Egyptian', theronai: 'Greek', itzari: 'Mesoamerican: Aztec and Maya', volkari: 'Slavic and Romanian', longwei: 'Chinese', lamassi: 'Mesopotamian: Sumerian and Babylonian', djinnari: 'Arabian and Persian' };

// Gods and goddesses who grant blessings for their quests.
// quest kinds: kill (n of target types), use (count of an action), visit
export const GODS = [
  { key: 'apollo', god: 'Apollo', land: 'Greek', domain: 'archery, light and prophecy', color: 0xffd86a,
    quest: { title: "Off Air", text: "Somebody has put a tower of loudspeakers next to my park, and something with too many eyes has moved in to enjoy the music. It is a basilisk, and it has no taste. Switch it off.", kind: 'kill', types: ['basilisk'], n: 1 },
    blessing: 'Archery damage +30% and arrows fly faster. Sun damage +25%.', fx: { sunDmg: 0.25, archeryDmg: 0.3, arrowSpeed: 0.4 } },
  { key: 'artemis', god: 'Artemis', land: 'Greek', domain: 'the hunt and the wild', color: 0xd8e8ff,
    quest: { title: "Rooftop Season", text: "They have started to sell hunting trips to people in helicopters. Show me how it should be done. Your own two feet, your own line, nine swings between the towers without anybody carrying you.", kind: 'use', action: 'hook', n: 9 },
    blessing: 'Survival +15, Sneak +10, and every trophy is doubled. Moon damage +30%.', fx: { moonDmg: 0.3, skills: { hunt: 15, sneak: 10 }, trophies: 2 } },
  { key: 'athena', god: 'Athena', land: 'Greek', domain: 'wisdom and the shield', color: 0xc0d0e0,
    quest: { title: "Counsel for the Defence", text: "A gorgon has set up as a consultant. Everyone who hires her ends up petrified, and she bills by the hour. I invented the hour. Go and end the contract.", kind: 'kill', types: ['gorgon'], n: 1 },
    blessing: 'Blocking stops 20% more damage and Wards are 50% stronger.', fx: { block: 0.2, ward: 0.5 } },
  { key: 'hephaestus', god: 'Hephaestus', land: 'Greek', domain: 'the forge', color: 0xff8a40,
    quest: { title: "Right to Repair", text: "They glue things shut now, so that nobody can mend them. I limp to every one of those funerals. Improve three pieces of your own gear at a fabricator. Leave the screws where people can reach them.", kind: 'use', action: 'smith', n: 3 },
    blessing: 'Metalworking +15 and weapons can be improved two tiers higher. Metal damage +30%, magma damage +20% and plasma damage +20%.', fx: { plasmaDmg: 0.2, metalDmg: 0.3, magmaDmg: 0.2, skills: { smithing: 15 }, tierCap: 2 } },
  { key: 'hermes', god: 'Hermes', land: 'Greek', domain: 'speed, thieves and trade', color: 0xf0f0a0,
    quest: { title: "Return Policy", text: "I am the god of messengers, and there is a van full of parcels that never arrived. The drivers sell them. Lift two wallets from people who will not miss them, and call it a delivery fee.", kind: 'use', action: 'pick', n: 2 },
    blessing: 'Speed +10%, Thievery and Speech +10.', fx: { speed: 0.1, skills: { lock: 10, speech: 10 } } },
  { key: 'thor', god: 'Thor', land: 'Norse', domain: 'thunder and the hammer', color: 0x7ab8ff,
    quest: { title: "Noise Abatement", text: "A troll and a cyclops have opened a demolition yard behind my park. They start at five in the morning. FIVE. I am supposed to be the loud one.", kind: 'kill', types: ['troll', 'cyclops'], n: 2 },
    blessing: 'Lightning damage +40% (all Lightning: base, thunder and wind spells, enchantments and gems) and mace and club damage +20%.', fx: { stormDmg: 0.4, blunt: 0.2 } },
  { key: 'odin', god: 'Odin', land: 'Norse', domain: 'wisdom, magic and the Wild Hunt', color: 0x9fb0ff,
    quest: { title: "Terms and Conditions", text: "I gave an eye for wisdom. People give away more than that every day, to use a map. Break into three machines and take back what they know. I will know if you read it.", kind: 'use', action: 'hack', n: 3 },
    blessing: 'Magicka +40 and Mysticism +15. Every kill yields an extra soul shard. Void damage +20% and wind damage +20%.', fx: { voidDmg: 0.2, windDmg: 0.2, magicka: 40, skills: { myst: 15 }, shards: 1 } },
  { key: 'freyja', god: 'Freyja', land: 'Norse', domain: 'love, seidr magic and healing', color: 0xffa0c8,
    quest: { title: "Something for the Pain", text: "My clinic has a queue round the block, and the good medicine has gone up nine hundred percent. Mix three of your own at a lab bench. I will see that they reach the right people. No invoice.", kind: 'use', action: 'brew', n: 3 },
    blessing: 'Healing spells +40% and you slowly regenerate health in battle.', fx: { heal: 0.4, regen: 1.5 } },
  { key: 'anubis', god: 'Anubis', land: 'Egyptian', domain: 'the dead and their guidance', color: 0xd8a840,
    quest: { title: "Missing from the Ledger", text: "My scales have been idle. People die in this city and never reach me. Five have come back up through the drains, burned grey, with nobody at their side. Bring them to me gently. I would like to know their names.", kind: 'kill', types: ['burnout', 'wireddead', 'wight'], n: 5 },
    blessing: 'Your weapons and spells deal +50% damage to the undead. Dark damage +20% (all Dark: base, shadow and void).', fx: { darkDmg: 0.2, undead: 0.5 } },
  { key: 'sekhmet', god: 'Sekhmet', land: 'Egyptian', domain: 'the lioness of war', color: 0xff6040,
    quest: { title: "Personal Trainer", text: "There is a golden lion on the south-west lawns that no bullet will mark. Everyone films it. Nobody fights it. I am so bored that I could start a war. Entertain me.", kind: 'kill', types: ['goldenlion'], n: 1 },
    blessing: 'All melee damage +15% and fire hurts you half as much. Flame damage +20%.', fx: { flameDmg: 0.2, melee: 0.15, fireRes: 0.5 } },
  { key: 'ra', god: 'Ra', land: 'Egyptian', domain: 'the sun', color: 0xffc040,
    quest: { title: "Solar Tariff", text: "They have put a meter on sunlight. On MINE. And a lindworm has coiled itself around the panels to keep warm, and I am told that I must fill in a form. Burn the worm. I will deal with the form.", kind: 'kill', types: ['lindworm'], n: 1 },
    blessing: 'Fire damage +40% (all Fire: base, flame and magma spells, enchantments and gems) and magicka regenerates twice as fast in daylight. Sun damage +30%.', fx: { sunDmg: 0.3, fireDmg: 0.4, sunRegen: 1 } },
  { key: 'morrigan', god: 'The Morr\u00edgan', land: 'Irish', domain: 'war, fate and crows', color: 0x8a60c0,
    quest: { title: "Obituaries", text: "I used to be told about every death. Now I find out from the papers, days late, and the names are wrong. Two banshees are selling the news before it happens. Close their desk.", kind: 'kill', types: ['banshee'], n: 2 },
    blessing: 'Critical hit chance +10% and Terror lasts twice as long. Shadow damage +25%.', fx: { shadowDmg: 0.25, crit: 0.1, fear: 1 } },
  { key: 'veles', god: 'Veles', land: 'Slavic', domain: 'forests, beasts and the underworld', color: 0x60c080,
    quest: { title: "Green Belt", text: "The Leshen guards the last of my forest from the bulldozers. It has stopped telling builders from hikers, and it rents the canopy to a spider. I am fond of it. Do it quickly.", kind: 'kill', types: ['leshen', 'jorogumo'], n: 2 },
    blessing: 'You deal 20% more damage to the undead. Survival +10. Water damage +25%.', fx: { waterDmg: 0.25, undead: 0.2, skills: { hunt: 10 } } },
  { key: 'quetzalcoatl', god: 'Quetzalcoatl', land: 'Aztec', domain: 'wind, learning and the morning star', color: 0x40e0b0,
    quest: { title: "A Small Gift", text: "The Coatl on the eastern hill has eleven million followers, and nobody has ever brought it anything. Take it three herbs or flowers. Do not raise a hand. Do not raise a phone either.", kind: 'use', action: 'offer', n: 1 },
    blessing: 'All skills improve 15% faster and Intelligence +10. Wind damage +30%.', fx: { windDmg: 0.3, learn: 0.15, attrs: { int: 10 } } },
  { key: 'inanna', god: 'Inanna', land: 'Sumerian', domain: 'love, war and the descent', color: 0xff80a0,
    quest: { title: "Down Seven Floors", text: "I once went down through seven gates and gave up something at each one. You would call it airport security. Talk your way past two people who have decided to say no.", kind: 'use', action: 'persuade', n: 2 },
    blessing: 'Personality +10, Speech +15 and better prices everywhere. Moon damage +15% and shadow damage +15%.', fx: { moonDmg: 0.15, shadowDmg: 0.15, attrs: { prs: 10 }, skills: { speech: 15 }, prices: 0.15 } },
  // ---- the wider pantheon: at least three gods for every mythology in Aurenth ----
  { key: 'lugh', god: 'Lugh', land: 'Irish', domain: 'every skill, the spear and the long arm of light', color: 0xffd060,
    quest: { title: "Jack of All Trades", text: "I came to a gate once, and they asked me what I could do. I said, all of it. Two one-eyed giants are working that gate now as bouncers, and they are turning away the talented. Fire them.", kind: 'kill', types: ['fomorian', 'fachan'], n: 2 },
    blessing: 'Melee +15 and every skill improves 10% faster.', fx: { skills: { blade: 15 }, learn: 0.1 } },
  { key: 'brigid', god: 'Brigid', land: 'Irish', domain: 'the forge, healing wells and poetry', color: 0xffa060,
    quest: { title: "Community Garden", text: "They want to put a car park on my well. The rules say that they cannot if things are growing there. Gather six plants, so that I have some evidence.", kind: 'use', action: 'harvest', n: 6 },
    blessing: 'Restoration +10, Metalworking +10, and you slowly regenerate health. Metal damage +20% and flame damage +15%.', fx: { metalDmg: 0.2, flameDmg: 0.15, skills: { resto: 10, smithing: 10 }, regen: 1 } },
  { key: 'cernunnos', god: 'Cernunnos', land: 'Gaulish', domain: 'the horned lord of beasts and the wild', color: 0x8ac060,
    quest: { title: "Exotic Pets", text: "Rich people buy wild things as kittens, and dump them in my park when they start to eat the postman. Three of them have gone past helping. It is not their fault. Be kind, and be quick.", kind: 'kill', types: ['eachuisge', 'afanc', 'catsith', 'gwyllgi', 'pooka'], n: 3 },
    blessing: 'You deal 25% more damage to beasts. Survival +10. Wood damage +30%.', fx: { woodDmg: 0.3, beastDmg: 0.25, skills: { hunt: 10 } } },
  { key: 'perun', god: 'Perun', land: 'Slavic', domain: 'thunder, oaks and the warrior\u2019s axe', color: 0x9ac0ff,
    quest: { title: "Lightning Conductor", text: "A many-headed thing has wrapped itself around the lightning rod of the opera house. Every time I strike, it gets stronger, and I get a letter from the opera. Hit it with something that is not me.", kind: 'kill', types: ['balaur', 'zmey'], n: 1 },
    blessing: 'Lightning damage +30% (all Lightning: base, thunder and wind spells, enchantments and gems) and Melee +15. Thunder damage +15% more.', fx: { thunderDmg: 0.15, stormDmg: 0.3, skills: { blade: 15 } } },
  { key: 'mokosh', god: 'Mokosh', land: 'Slavic', domain: 'moist earth, weaving and fate', color: 0xa08a60,
    quest: { title: "Slow Fashion", text: "A shirt used to take a month, and last a lifetime. Now it takes a minute, and lasts a Tuesday. Bring me six plants to spin. I am going to show somebody how it is done.", kind: 'use', action: 'harvest', n: 6 },
    blessing: 'Alchemy +15 and maximum health +25. Earth damage +25% (all Earth: base, wood and metal).', fx: { earthDmg: 0.25, skills: { alchemy: 15 }, health: 25 } },
  { key: 'dazhbog', god: 'Dazhbog', land: 'Slavic', domain: 'the giving sun', color: 0xffd040,
    quest: { title: "Late Licence", text: "There is a nightclub under my hill where nobody ever leaves, and nobody has a reflection. Three of the regulars are older than the licence. Turn the lights on.", kind: 'kill', types: ['upyr', 'moroi', 'strigoi', 'pricolici', 'vukodlak'], n: 3 },
    blessing: 'Your weapons and spells deal +30% damage to the undead, and traders give 10% better prices. Sun damage +30%.', fx: { sunDmg: 0.3, undead: 0.3, prices: 0.1 } },
  { key: 'huitzilopochtli', god: 'Huitzilopochtli', land: 'Aztec', domain: 'the sun and war', color: 0x40a0ff,
    quest: { title: "No-Fly Zone", text: "I keep the sky. It is a simple job. Now it is full of little buzzing eyes with guns, and not one of them has asked. Clear five of them. Loudly.", kind: 'kill', types: ['hunterdrone'], n: 5 },
    blessing: 'All melee damage +15% and stamina +30. Sun damage +20%.', fx: { sunDmg: 0.2, melee: 0.15, stamina: 30 } },
  { key: 'tlaloc', god: 'Tlaloc', land: 'Aztec', domain: 'rain, storms and the waters', color: 0x60c0d0,
    quest: { title: "Water Board", text: "They have sold my rain. It falls on the hills and goes straight into bottles. Two ahuizotl guard the outflow, and take a hand from anyone who drinks. Reopen the tap.", kind: 'kill', types: ['ahuizotl'], n: 2 },
    blessing: 'Lightning hurts you 40% less, frost 30% less, and Elemental +10. Water damage +40%.', fx: { waterDmg: 0.4, shockRes: 0.4, frostRes: 0.3, skills: { elem: 10 } } },
  { key: 'itzamna', god: 'Itzamna', land: 'Maya', domain: 'writing, healing and the sky', color: 0xc0e0a0,
    quest: { title: "Backups", text: "I invented writing, and they keep it all on one server. One! Two bats from the underworld are nesting in the cooling. Remove the bats. Then have a word with somebody about backups.", kind: 'kill', types: ['camazotz', 'zotz', 'kisin'], n: 2 },
    blessing: 'Magicka +25, healing spells +20% and Mysticism +10. Moon damage +20%.', fx: { moonDmg: 0.2, magicka: 25, heal: 0.2, skills: { myst: 10 } } },
  { key: 'marduk', god: 'Marduk', land: 'Babylonian', domain: 'the city, kingship and the slaying of chaos', color: 0xd0a040,
    quest: { title: "City Planning", text: "I made the first city out of a dead dragon. I recommend it. Two of her children have been digging under the new metro line. I would like the trains to run on time. I would like that very much.", kind: 'kill', types: ['mushussu', 'ushumgallu', 'bashmu', 'mushmahhu', 'umudabrutu'], n: 2 },
    blessing: 'Melee +15 and all weapon damage +10%. Wind damage +25%.', fx: { windDmg: 0.25, skills: { blade: 15 }, dmgAll: 0.1 } },
  { key: 'enki', god: 'Enki', land: 'Sumerian', domain: 'the sweet waters, craft and magic', color: 0x60b0e0,
    quest: { title: "Open Source", text: "I gave people a hundred gifts, and somebody has put a password on ninety of them. Lay down three runes, wherever you like. Leave them where a child could copy them.", kind: 'use', action: 'rune', n: 3 },
    blessing: 'Enchanting +15 and Runecraft +15. Water damage +30%.', fx: { waterDmg: 0.3, skills: { enchant: 15, rune: 15 } } },
  { key: 'mars', god: 'Mars', land: 'Roman', domain: 'war and the defence of the fields', color: 0xc04030,
    quest: { title: "Private Security", text: "Cacus hires out his muscle to anyone who will pay, and calls it an army. An army has a flag, and a bad song, and somebody who writes home. That is a protection racket on fire. End him.", kind: 'kill', types: ['cacus'], n: 1 },
    blessing: 'Melee damage +10%, maximum health +20 and Heavy Armor +10.', fx: { melee: 0.1, health: 20, skills: { heavy: 10 } } },
  { key: 'fortuna', god: 'Fortuna', land: 'Roman', domain: 'luck and the turning wheel', color: 0xf0e0a0,
    quest: { title: "The House Always Wins", text: "I have been banned from every casino in the city. For what? For being present! Lift three wallets without being caught. Call it a systems test.", kind: 'use', action: 'pick', n: 3 },
    blessing: 'Luck +15 and critical hit chance +5%.', fx: { attrs: { lck: 15 }, crit: 0.05 } },
  { key: 'janus', god: 'Janus', land: 'Roman', domain: 'doors, gates and beginnings', color: 0xb0b0c0,
    quest: { title: "Two-Factor Authentication", text: "I guard doors. I look both ways. And three dead men have been walking through mine all week, because somebody left it on the latch. Send them back, and shut it behind you.", kind: 'kill', types: ['lemure', 'larva'], n: 3 },
    blessing: 'Thievery +15 and Restoration +10.', fx: { skills: { lock: 15, resto: 10 } } },
  { key: 'amaterasu', god: 'Amaterasu', land: 'Japanese', domain: 'the sun and the imperial mirror', color: 0xffe080,
    quest: { title: "Night Shift", text: "I went into a cave once, and the whole world noticed. Now the lights are so bright that I could be gone for a month. Three ghosts have moved into my morning. I would like my morning back.", kind: 'kill', types: ['onryo', 'gaki', 'onibi', 'kasha'], n: 3 },
    blessing: 'Fire damage +30% (all Fire: base, flame and magma spells, enchantments and gems) and you deal 25% more damage to spirits. Sun damage +30%.', fx: { sunDmg: 0.3, fireDmg: 0.3, spiritDmg: 0.25 } },
  { key: 'susanoo', god: 'Susanoo', land: 'Japanese', domain: 'storms, the sea and the sword', color: 0x5070b0,
    quest: { title: "Under New Management", text: "Orochi sells whisky now. Eight heads, eight brands, one hangover. Its cousin the centipede does the deliveries. Drink nothing. Kill either.", kind: 'kill', types: ['orochi', 'omukade'], n: 1 },
    blessing: 'Melee +15 and lightning damage +25% (all Lightning: base, thunder and wind spells, enchantments and gems). Water damage +20%.', fx: { waterDmg: 0.2, skills: { blade: 15 }, stormDmg: 0.25 } },
  { key: 'inari', god: 'Inari', land: 'Japanese', domain: 'rice, foxes and prosperity', color: 0xff7040,
    quest: { title: "Farm to Table", text: "My foxes run nine restaurants, and every one of them has started to buy frozen. Shameful. Gather five fresh plants, and leave them where the foxes will be embarrassed.", kind: 'use', action: 'harvest', n: 5 },
    blessing: 'Speech +15, Illusion +10 and 15% better prices. Wood damage +20%.', fx: { woodDmg: 0.2, skills: { speech: 15, illusion: 10 }, prices: 0.15 } },
  { key: 'guandi', god: 'Guan Di', land: 'Chinese', domain: 'loyalty, war and the guandao', color: 0xc03020,
    quest: { title: "Non-Compete Clause", text: "I am the god of loyalty and, for some reason, of accountants. Three demons are poaching staff from the noodle houses. They poach them, and then they fry them. Terminate three.", kind: 'kill', types: ['yaoguai', 'chimei', 'yecha', 'shanxiao'], n: 3 },
    blessing: 'Melee +15 and blocking stops 10% more damage. Metal damage +20%.', fx: { metalDmg: 0.2, skills: { blade: 15 }, block: 0.1 } },
  { key: 'zhongkui', god: 'Zhong Kui', land: 'Chinese', domain: 'the queller of ghosts and demons', color: 0x6a2a8a,
    quest: { title: "Landlord\u2019s Remedy", text: "Ghosts, in rented flats, being charged rent! Three of them have stopped paying and started screaming. I sympathise. The neighbours have work in the morning. Move them on.", kind: 'kill', types: ['gui', 'hangingghost', 'shuigui', 'jiangshi'], n: 3 },
    blessing: 'You deal 30% more damage to spirits and 20% more to the undead. Light damage +20% (all Light: base, sun and moon).', fx: { lightDmg: 0.2, spiritDmg: 0.3, undead: 0.2 } },
  { key: 'shennong', god: 'Shennong', land: 'Chinese', domain: 'farming and the hundred herbs', color: 0x80c040,
    quest: { title: "Side Effects May Include", text: "I tasted a hundred herbs so that you would not have to. I was poisoned seventy times in one day. And they put that on a leaflet, in tiny letters. Gather six. Taste carefully.", kind: 'use', action: 'harvest', n: 6 },
    blessing: 'Alchemy +20 and poison cannot take hold of you. Wood damage +25%.', fx: { woodDmg: 0.25, skills: { alchemy: 20 }, poisonRes: 1 } },
  { key: 'indra', god: 'Indra', land: 'Vedic', domain: 'thunder, rain and the vajra', color: 0x80a0ff,
    quest: { title: "Power Surge", text: "Two serpents have wound themselves around the dam, and the whole south coast is flickering. I am the storm. I should not have to explain to anyone why their fridge has gone off.", kind: 'kill', types: ['vritra', 'makara', 'nagini'], n: 2 },
    blessing: 'Lightning damage +30% (all Lightning: base, thunder and wind spells, enchantments and gems) and Melee +15.', fx: { stormDmg: 0.3, skills: { blade: 15 } } },
  { key: 'durga', god: 'Durga', land: 'Hindu', domain: 'the invincible warrior goddess', color: 0xff5050,
    quest: { title: "Workplace Violence", text: "A buffalo-demon runs a call centre. Nobody has been home since spring. I have ten arms, and I would use every one of them, but they have asked me to go through channels. You are the channel. Two of them, please.", kind: 'kill', types: ['mahisha', 'daitya', 'asura', 'rakshasa'], n: 2 },
    blessing: 'Melee damage +15%, Melee +10 and Block +10. Metal damage +15%.', fx: { metalDmg: 0.15, melee: 0.15, skills: { blade: 10, block: 10 } } },
  { key: 'saraswati', god: 'Saraswati', land: 'Hindu', domain: 'knowledge, speech and music', color: 0xf0f0ff,
    quest: { title: "Freedom of Speech", text: "There is so much talk in this city, and so little of it is said to anyone. Change two minds. Out loud, face to face. You will be amazed at how strange it feels.", kind: 'use', action: 'persuade', n: 2 },
    blessing: 'Every skill improves 10% faster, Speech +10 and Enchanting +10.', fx: { learn: 0.1, skills: { speech: 10, enchant: 10 } } },
  { key: 'mithra', god: 'Mithra', land: 'Persian', domain: 'oaths, light and the covenant', color: 0xffc070,
    quest: { title: "Small Print", text: "I am the god of the handshake. There are Crownlight men at my gates, collecting on contracts nobody remembers signing. Three of them have refused to show me the paper. Void them.", kind: 'kill', types: ['collector'], n: 3 },
    blessing: 'Blocking stops 10% more damage and Wards are 30% stronger. Light damage +30% (all Light: base, sun and moon).', fx: { lightDmg: 0.3, block: 0.1, ward: 0.3 } },
  { key: 'anahita', god: 'Anahita', land: 'Persian', domain: 'the waters, healing and fertility', color: 0x80d0ff,
    quest: { title: "Bottled at Source", text: "I was a river. I had lions. Now I am a flavour. Gather five plants that have never seen a bottle, and let me smell them.", kind: 'use', action: 'harvest', n: 5 },
    blessing: 'Healing spells +30%, frost hurts you 30% less and you slowly regenerate health. Frost damage +25% (all Frost: base, ice and water).', fx: { frostDmg: 0.25, heal: 0.3, frostRes: 0.3, regen: 1 } },
  { key: 'verethragna', god: 'Verethragna', land: 'Persian', domain: 'victory over evil', color: 0xe0a030,
    quest: { title: "Heavyweight", text: "I have beaten everything that ever stood in my way, as a wind, as a bull, as a camel once. There is one great brute left in the desert, and nobody will pay to see it fight. I will. Any of the three. Ring the bell.", kind: 'kill', types: ['azhidahaka', 'whitediv', 'akvandiv'], n: 1 },
    blessing: 'Critical hit chance +8% and melee damage +10%. Earth damage +20% (all Earth: base, wood and metal).', fx: { earthDmg: 0.2, crit: 0.08, melee: 0.1 } },
];

// ---------- character model ----------
export function newCharacter(race, primaries, armor, extra = {}) {
  const c = { race, primaries: [...primaries], armor, bg: extra.bg, star: extra.star, look: extra.look, name: extra.name, skills: {}, sxp: {}, attrs: {}, blood: extra.blood === 'hollow' ? 'hollow' : 'helm', lvl: 1, lvlPts: 0, blessings: [], skV2: 1, skV3: 1, skV4: 1, skV5: 1 };
  for (const [k] of SKILLS) { c.skills[k] = primaries.includes(k) ? 25 : 5; c.sxp[k] = 0; }
  for (const [k] of ATTRS) c.attrs[k] = 40;
  const rb = RACE_BONUS[race];
  for (const [k, v] of Object.entries(rb.skills)) c.skills[sk(k)] += v;
  for (const [k, v] of Object.entries(rb.attrs)) c.attrs[k] += v;
  const bg = BACKGROUNDS[extra.bg]; if (bg) { for (const [k, v] of Object.entries(bg.attrs)) c.attrs[k] += v; for (const [k, v] of Object.entries(bg.skills || {})) c.skills[sk(k)] += v; }
  return c;
}
export const skillNeed = v => 3 + v * 0.22;   // uses needed for the next point
// Train a skill; returns number of points gained. Primary skill-ups count fully toward the next level, others a quarter.
export function train(c, key, uses, onUp, learn = 0) {
  if (!c) return 0; key = sk(key); c.skills[key] ??= 5; c.sxp[key] ??= 0;
  const prim = c.primaries.includes(key);
  c.sxp[key] += uses * (prim ? 1.25 : 1) * (1 + learn);
  let n = 0, need;
  while (c.skills[key] < 100 && c.sxp[key] >= (need = skillNeed(c.skills[key]))) {
    c.sxp[key] -= need; c.skills[key]++; n++; c.lvlPts += prim ? 1 : 0.25; onUp?.(key, c.skills[key], prim);
  }
  return n;
}
export const MAX_LEVEL = 100;
export const canLevel = c => c && c.lvl < MAX_LEVEL && c.lvlPts >= lvlNeed(c.lvl);
export function levelUp(c, alloc) {
  c.lvlPts -= lvlNeed(c.lvl); c.lvl++;
  for (const [k, v] of Object.entries(alloc)) c.attrs[k] = Math.min(100, c.attrs[k] + v);
}
// Everyone is the last descendant of the first game's hero; this says who else is in the family tree. Small, permanent leanings; the dead and the story know the difference.
export const BLOODLINES = {
  helm: { name: 'The Keeper\u2019s Line', note: 'You are the last living descendant of the Hero of the Hollow Crown, who took the crown and never said what became of it. +15 health, Light spells 15% stronger, healing 10% stronger, +10% damage to the undead. The dead notice you sooner.', fx: { sunDmg: 0.15, moonDmg: 0.15, holyDmg: 0.15, lightDmg: 0.15, heal: 0.1, undead: 0.1 }, health: 15, aggro: 1.2 },
  hollow: { name: 'Both Lines', note: 'You are the last living descendant of the hero, and one of them once married the last daughter of King Aurek, whose crown it was. You are the thief and the robbed. +20 magicka, Dark spells 15% stronger, combat drones last 15% longer. The dead are slow to raise a hand to you, but shops charge 3% more.', fx: { magicka: 20, darkDmg: 0.15, shadowDmg: 0.15, voidDmg: 0.15, summon: 0.15, prices: -0.03 }, aggro: 0.65 } };
export const bloodOf = c => BLOODLINES[c?.blood] ?? BLOODLINES.helm;
export function blessFx(c, key) { let s = bloodOf(c).fx[key] ?? 0; for (const g of GODS) if (c.blessings.includes(g.key) && g.fx[key]) s += g.fx[key]; return s; }
export function skillVal(c, k) { k = sk(k); let v = c.skills[k] ?? 5; for (const g of GODS) if (c.blessings.includes(g.key)) v += viaAlias(g.fx.skills, k); return Math.min(125, v); }
export function attrVal(c, k) { let v = c.attrs[k]; for (const g of GODS) if (c.blessings.includes(g.key)) v += g.fx.attrs?.[k] ?? 0; return v; }

// ---------- Skill milestones ----------
// At 25, 50, 75 and 100 in a skill you earn its perks: abilities, bonuses to loot, and new spells (spells list their own req).
// fx keys are read in game.js through pk(): dmg_<skill>, pow_<skill>, cost_<skill>, health, magicka, stamina, regen, mregenMult, sregen,
// crit, speed, armorPct, block, lootLuck, gold, trophies, herbs, prices, lock, pick, speech, sneak, sneakDmg, jump, run, dodgeCost, potion, ench, xpKill.
export const PERK_AT = [25, 50, 75, 100];
export const PERKS = {
  hack: [['Script Kiddie', 'Every hack is 10% more likely.', { hack: 10 }], ['Backdoor', 'Machines you turn serve half again as long; terminals give 25% more data and credits.', { hackT: 0.5, dataX: 0.25 }], ['Zero Trace', 'Hacks are 15% more likely, and a failed one raises no alarm.', { hack: 15, hackQuiet: 1 }], ['Root of the City', 'Run two more turned machines at once; hacks 20% more likely; foes carry 15% more credits.', { hack: 20, hackN: 2, gold: 0.15 }]],
  grapple: [['Long Line', 'Hooks reach 15% further.', { hookR: 0.15 }], ['Gas Economy', 'Swinging costs 25% less stamina.', { hookCost: 0.25 }], ['Falling Star', 'Blows from the air and landings hit 25% harder; swings are 10% faster.', { airDmg: 0.25, hookV: 0.1 }], ['Skyline Ghost', 'Another 15% speed, 25% less stamina, and blows from the air hit another 35% harder.', { hookV: 0.15, hookCost: 0.25, airDmg: 0.35 }]],
  drive: [['Clean Lines', 'Vehicles grip and turn 15% better.', { carTurn: 0.15 }], ['Reinforced', 'Vehicles take 30% more punishment.', { carHp: 0.3 }], ['Lead Foot', 'Top speed 12% higher; jobs pay 20% more.', { carTop: 0.12, jobPay: 0.2 }], ['Road Warrior', 'Ramming hits 60% harder, vehicles take another 40% more, top speed another 10% higher.', { ramDmg: 0.6, carHp: 0.4, carTop: 0.1 }]],
  cyber: [['Good Tissue Match', 'Implants give 10% more.', { cybX: 0.1 }], ['Surgeon\'s Discount', 'Implants cost 25% less to fit; +15 health.', { cybCost: 0.25, health: 15 }], ['More Machine', 'Implants give another 15%.', { cybX: 0.15 }], ['Ghost in the Shell', 'Implants give another 20% and no longer cost you magicka; +25 health.', { cybX: 0.2, cybFree: 1, health: 25 }]],
  demo: [['Shaped Charge', 'Explosives hit 15% harder.', { demoDmg: 0.15 }], ['Wide Load', 'Explosions reach 20% further, and you take half the harm from your own.', { demoR: 0.2, demoSafe: 0.5 }], ['Packrat', 'A 30% chance that a grenade, mine or charge is not used up.', { demoKeep: 0.3 }], ['Thunder-Bringer', 'Explosives hit another 40% harder.', { demoDmg: 0.4 }]],
  blade: [['Steady Grip', 'Melee weapons deal 10% more damage.', { dmg_blade: 0.1 }], ['Duellist', 'Melee weapons deal 15% more damage; +3% crit.', { dmg_blade: 0.15, crit: 0.03 }], ['Earthshaker', 'Melee weapons deal 20% more damage; +15 health.', { dmg_blade: 0.2, health: 15 }], ['Weapon Master', 'Melee weapons deal 25% more damage; +25 stamina.', { dmg_blade: 0.25, stamina: 25 }]],
  blunt: [['Ambidextrous', 'Dual-wielded attacks are 5% faster.', { dualSpeed: 0.05 }], ['Twin Fangs', 'Off-hand hits deal 10% more damage (up to full strength).', { offDmg: 0.1 }], ['Whirlwind', 'Dual-wielded attacks are another 8% faster.', { dualSpeed: 0.08 }], ['Storm of Steel', 'Both hands hit for 125%; dual attacks another 5% faster.', { dualSpeed: 0.05 }]],
  firearm: [['Steady Aim', 'Guns deal 10% more damage and reload 10% faster.', { dmg_firearm: 0.1, reload: 0.1 }], ['Marksman', 'Guns deal 15% more damage; shots spread 25% less.', { dmg_firearm: 0.15, gunSpread: 0.25 }], ['Fast Hands', 'Guns deal 15% more damage; reload another 20% faster; +2% crit.', { dmg_firearm: 0.15, reload: 0.2, crit: 0.02 }], ['Deadeye', 'Guns deal 20% more damage; magazines hold 25% more; +3% crit.', { dmg_firearm: 0.2, magX: 0.25, crit: 0.03 }]],
  kinet: [['Field Theory', 'Thaumophysics 10% stronger. Unlocks Magnetic Crush and Gamma Pulse.', { pow_kinet: 0.1 }], ['Resonance', 'Thaumophysics costs 10% less. Unlocks Gravity Well, Sonic Boom and Prism Beam.', { cost_kinet: 0.1 }], ['Critical Mass', 'Thaumophysics 20% stronger; +20 magicka. Unlocks Plasma Storm.', { pow_kinet: 0.2, magicka: 20 }], ['Unified Field', 'Thaumophysics 30% stronger and costs 15% less.', { pow_kinet: 0.3, cost_kinet: 0.15 }]],
  techno: [['Script Mage', 'Technomancy 10% stronger. Unlocks Combat Drone and Nano Plating.', { pow_techno: 0.1 }], ['Root Access', 'Technomancy costs 10% less. Unlocks System Crash and Grey Swarm.', { cost_techno: 0.1 }], ['Overclocked', 'Technomancy 20% stronger; magicka returns 15% faster. Unlocks Time Dilation.', { pow_techno: 0.2, mregenMult: 0.15 }], ['Ghost in the Grid', 'Technomancy 30% stronger; +30 magicka.', { pow_techno: 0.3, magicka: 30 }]],
  archery: [['Steady Aim', 'Bows deal 10% more damage.', { dmg_archery: 0.1 }], ['Eagle Eye', 'Bows deal 15% more damage; +3% crit.', { dmg_archery: 0.15, crit: 0.03 }], ['Hunter\'s Draw', 'Bows deal 20% more damage; beasts drop 20% more trophies.', { dmg_archery: 0.2, trophies: 0.2 }], ['Far-Shooter', 'Bows deal 25% more damage; +5% crit.', { dmg_archery: 0.25, crit: 0.05 }]],
  block: [['Shield Wall', 'Blocking stops 5% more damage.', { block: 0.05 }], ['Iron Guard', 'Blocking stops 8% more damage; +20 stamina.', { block: 0.08, stamina: 20 }], ['Bulwark', 'Blocking stops 10% more damage; +5% armor.', { block: 0.1, armorPct: 0.05 }], ['Unbreakable', 'Blocking stops 12% more damage; +30 health.', { block: 0.12, health: 30 }]],
  heavy: [['Plate Wearer', '+5% armor.', { armorPct: 0.05 }], ['Juggernaut', '+10% armor; +15 health.', { armorPct: 0.1, health: 15 }], ['Fortress', '+15% armor.', { armorPct: 0.15 }], ['Walking Castle', '+20% armor; +40 health.', { armorPct: 0.2, health: 40 }]],
  brawl: [['Hard Knuckles', 'Fists deal 15% more damage.', { dmg_brawl: 0.15 }], ['Pit Fighter', 'Fists deal 25% more damage; +20 health.', { dmg_brawl: 0.25, health: 20 }], ['Iron Fist', 'Fists deal 35% more damage.', { dmg_brawl: 0.35 }], ['Hands of Heracles', 'Fists deal 50% more damage; +5% crit.', { dmg_brawl: 0.5, crit: 0.05 }]],
  athletics: [['Light Feet', 'Stamina returns 15% faster, you jump higher and dodge rolls cost 15% less.', { sregen: 0.15, jump: 0.6, dodgeCost: 0.15 }], ['Second Wind', '+40 stamina, +2% crit; dodge rolls cost another 20% less.', { stamina: 40, crit: 0.02, dodgeCost: 0.2 }], ['Spring-Heeled', 'Sprint faster, walk 3% faster, jump much higher; dodge rolls cost another 20% less.', { run: 0.08, speed: 0.03, jump: 1.2, dodgeCost: 0.2 }], ['Pheidippides', 'Stamina returns 55% faster; +30 stamina; move 5% faster.', { sregen: 0.55, stamina: 30, speed: 0.05 }]],
  smithing: [['Scrapper', 'Corpses and chests give a little better loot (+5 luck for loot). Wrecks give an extra piece of metal 25% of the time.', { lootLuck: 5, oreX: 0.25 }], ['Edge-Keeper', 'Every weapon you hold deals 5% more damage. Gems turn up 50% more often in scrap.', { dmgAll: 0.05, gemX: 0.5 }], ['Armorer', '+8% armor. Another 35% chance of extra metal.', { armorPct: 0.08, oreX: 0.35 }], ['Hephaestus\'s Heir', 'Every weapon deals 8% more damage; +10 luck for loot.', { dmgAll: 0.08, lootLuck: 10 }]],
  elem: [['Kindler', 'Elemental spells 10% stronger. Unlocks Flame Wave.', { pow_elem: 0.1 }], ['Stormcaller', 'Elemental spells cost 10% less. Unlocks Ice Storm.', { cost_elem: 0.1 }], ['Archmage of the Elements', 'Elemental spells 20% stronger. Unlocks Thunderhead.', { pow_elem: 0.2 }], ['Living Tempest', 'Elemental spells 30% stronger and cost 15% less.', { pow_elem: 0.3, cost_elem: 0.15 }]],
  rune: [['Carver', 'Runes 10% stronger.', { pow_rune: 0.1 }], ['Glyph-Wright', 'Runes cost 15% less.', { cost_rune: 0.15 }], ['Runemaster', 'Runes 25% stronger.', { pow_rune: 0.25 }], ['Odin\'s Eye', 'Runes 35% stronger; +30 magicka.', { pow_rune: 0.35, magicka: 30 }]],
  resto: [['Mender', 'Healing and wards 15% stronger.', { pow_resto: 0.15, pow_ward: 0.15 }], ['Physician', 'Unlocks Greater Heal and Aegis; +0.3 health per second; +5% armor.', { regen: 0.3, armorPct: 0.05 }], ['Asclepian', 'Healing and wards 30% stronger; restoration costs 15% less.', { pow_resto: 0.3, pow_ward: 0.3, cost_resto: 0.15 }], ['Hand of Eir', 'Healing and wards 45% stronger; +30 health and +30 magicka.', { pow_resto: 0.45, pow_ward: 0.45, health: 30, magicka: 30 }]],
  illusion: [['Unsettling', 'Illusion 15% stronger.', { pow_illusion: 0.15 }], ['Dread Lord', 'Illusion costs 20% less. Unlocks Dread.', { cost_illusion: 0.2 }], ['Mind-Thief', 'Illusion 30% stronger; prices 5% better.', { pow_illusion: 0.3, prices: 0.05 }], ['Master of Masks', 'Illusion 45% stronger; Sneak +15.', { pow_illusion: 0.45, sneak: 15 }]],
  myst: [['Seer', 'Magicka returns 15% faster; Mysticism spells hit 10% harder.', { mregenMult: 0.15, pow_myst: 0.1 }], ['Soul Reader', '+20 magicka; +5 luck for loot. Unlocks Soul Lance.', { magicka: 20, lootLuck: 5 }], ['Far-Sight', 'Magicka returns 30% faster; Mysticism spells hit another 20% harder.', { mregenMult: 0.3, pow_myst: 0.2 }], ['Thrice-Great', 'Every spell costs 10% less; +40 magicka.', { cost_all: 0.1, magicka: 40 }]],
  alchemy: [['Herbalist', '35% chance of an extra herb when you harvest.', { herbs: 0.35 }], ['Apothecary', 'Potions restore 20% more.', { potion: 0.2 }], ['Green Thumb', 'Another 35% chance of an extra herb.', { herbs: 0.35 }], ['Panacea', 'Potions restore 40% more; +20 health.', { potion: 0.4, health: 20 }]],
  enchant: [['Soul Binder', 'Enchantments +3 damage.', { ench: 3 }], ['Soul Harvester', 'Slain foes drop better loot (+5 luck for loot).', { lootLuck: 5 }], ['Arcane Smith', 'Enchantments +6 damage.', { ench: 6 }], ['Weaver of Fates', 'Enchantments +10 damage; +10 luck for loot.', { ench: 10, lootLuck: 10 }]],
  sneak: [['Shadow Step', 'Sneak +10.', { sneak: 10 }], ['Assassin\'s Patience', 'Sneak attacks deal 25% more.', { sneakDmg: 0.25 }], ['Unseen', 'Sneak +15.', { sneak: 15 }], ['Nightwalker', 'Sneak attacks deal 50% more.', { sneakDmg: 0.5 }]],
  light: [['Supple Leather', '+5% armor; move 2% faster.', { armorPct: 0.05, speed: 0.02 }], ['Skirmisher', '+20 stamina.', { stamina: 20 }], ['Windrunner', '+10% armor; move 3% faster.', { armorPct: 0.1, speed: 0.03 }], ['Mercury\'s Grace', '+15% armor; +30 stamina.', { armorPct: 0.15, stamina: 30 }]],
  short: [['Borrowed Face', 'Your disguise counts as 10 points better in perception checks.', { disguise: 10 }], ['Saboteur', 'Sabotage weakens a camp another 10%.', { sabotage: 0.1 }], ['Many Faces', 'Your disguise counts as another 15 points better.', { disguise: 15 }], ['Ghost in the Ranks', "Bounties you earn are 25% lower; the wardens forget you sooner.", { bountyCut: 0.25 }]],
  lock: [['Light Fingers', 'Locks and pockets 10% easier.', { lock: 10, pick: 10 }], ['Treasure Hunter', "Chests give better loot (+10 luck for loot); foes carry 15% more credits; fences pay 10% more.", { lootLuck: 10, gold: 0.15, smuggle: 0.1 }], ['Locksmith', 'Locks and pockets 15% easier; prices 5% better.', { lock: 15, pick: 15, prices: 0.05 }], ['Prince of Thieves', "Chests, corpses and foes hold 25% more credits; +10 luck for loot; fences pay 15% more.", { gold: 0.25, lootLuck: 10, smuggle: 0.15 }]],
  speech: [['Silver Tongue', 'Persuasion 10% easier; prices 4% better.', { speech: 10, prices: 0.04 }], ['Haggler', "Prices 5% better; foes carry 10% more credits.", { prices: 0.05, gold: 0.1 }], ['Orator', 'Persuasion 15% easier; prices 6% better.', { speech: 15, prices: 0.06 }], ['Voice of Hermes', "Prices 8% better, persuasion 10% easier; credits found +20%.", { prices: 0.08, speech: 10, gold: 0.2 }]],
  assassin: [['Cutthroat', 'Sneak attacks 25% stronger.', { assDmg: 0.25 }], ['Quiet Work', 'Silent takedowns 10% more likely.', { takedown: 0.1 }], ['Trickster', 'Tricks cost 30% less stamina.', { trickCost: 0.3 }], ['Death from Above', 'Sneak attacks another 50% stronger; takedowns another 10% more likely.', { assDmg: 0.5, takedown: 0.1 }]],
  survival: [['Hardy', '10% more chance to live through a killing blow; poison wears off 30% faster. Beasts give 20% more trophies.', { lastStand: 0.1, poisonFast: 0.3, trophies: 0.2 }], ['Weatherworn', '+20 health; falls hurt 25% less. Beasts give another 30% more trophies.', { health: 20, fallRes: 0.25, trophies: 0.3 }], ['Deathless', 'Another 10% to live through a killing blow, and you get back 25% of your health when you do. Trophies up another 50%.', { lastStand: 0.1, lastHeal: 0.25, trophies: 0.5 }], ['Unbroken', '+40 health; health returns 0.5 a second.', { health: 40, regen: 0.5 }]],
  leadership: [['Captain', 'Followers, pets and drones hit 10% harder.', { allyDmg: 0.1 }], ['Warband', 'Followers, pets and drones take 20% less damage; hiring costs 20% less.', { allyHp: 0.2, hireCost: 0.2 }], ['Commander', 'They hit another 15% harder; drones last 25% longer.', { allyDmg: 0.15, summonT: 0.25 }], ['Warlord', 'They hit 25% harder and take 25% less damage.', { allyDmg: 0.25, allyHp: 0.25 }]],
  crafting: [['Thrifty', '15% chance to keep your materials when you forge, craft, brew, enchant or transmute.', { saveMat: 0.15 }], ['Fine Work', 'What you make is 10% stronger.', { craftPow: 0.1 }], ['Master Thrift', 'Another 15% chance to keep your materials.', { saveMat: 0.15 }], ['Masterwork', 'What you make is another 15% stronger.', { craftPow: 0.15 }]],
  transmute: [['Transmuter', 'Transmutation costs 20% less magicka.', { tmCost: 0.2 }], ['Philosopher', 'Ores and supplies change two for one instead of three.', { tmRatio: 1 }], ['Gem Shaper', 'Changing gems costs 30% less magicka.', { tmGem: 0.3 }], ['Great Work', 'Ore can rise two tiers at once; +30 magicka.', { tmTwo: 1, magicka: 30 }]],
};
export function perksOf(c) { const out = []; if (!c) return out; for (const [k] of SKILLS) (PERKS[k] || []).forEach((p, i) => { if (c.skills[k] >= PERK_AT[i]) out.push({ skill: k, at: PERK_AT[i], name: p[0], text: p[1], fx: p[2] }); }); return out; }
export function perkFx(c, key) { let s = 0; if (!c) return 0; for (const [k] of SKILLS) (PERKS[k] || []).forEach((p, i) => { if (c.skills[k] >= PERK_AT[i] && p[2][key]) s += p[2][key]; }); return s; }
// Level curve: points needed grow with level (10 at level 1, about 20 at 30, about 45 at 99).
export const lvlNeed = lvl => Math.round((10 + Math.max(0, lvl - 1) * 0.36) * 4) / 4;
