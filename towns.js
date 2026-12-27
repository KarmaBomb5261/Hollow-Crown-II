// Towns of the Vale: who lives where, what they sell, what they ask of you, and what they know.

export const TOWNS = {
  harrowmere: { name: 'Harrowmere', x: 0, z: 40, style: 'vale', blurb: "Harrowmere District, the old heart of Aurenth, built around a well nobody has ever dared to pave over. North is Barrow Station. South is Pantheon Plaza." },
  ravensholm: { name: 'Ravensholm', x: -195, z: 55, style: 'norse', blurb: "A Hrimborn district of steel-framed longhouse blocks under the western hills, with its own ward wall and its own opinions." },
  karumsahr: { name: 'Karum Sahr', x: 85, z: -5, style: 'desert', blurb: "A round-the-clock freight market where Anubari and Nagari traders meet the eastern expressway." },
};

// Places that quests send you to.
export const PLACES = {
  ring: { name: "Pantheon Plaza", x: 0, z: 118 }, barrow: { name: "Barrow Station", x: 40, z: -150 }, lake: { name: 'Mirrorlake', x: 110, z: 120 },
  ruins: { name: "the Eastern Stacks", x: 125, z: -60 }, peaks: { name: "the Antenna Peaks", x: 125, z: -205 },
};

// at: offset from the town centre. race picks the body. shop names a SHOPS entry; station opens a crafting station.
export const NPCS = [
  // Harrowmere (Ines Calloway and the school-crossing warden keep their own dialogue in the game code)
  { id: 'trader', town: 'harrowmere', name: 'Sehkat, Anubari trader', race: 'anubari', at: [-9, 8], shop: 'sehkat', greet: "I buy anything a beast or a dead station gives up, and I sell what keeps you alive. Medkits, magazines, matches.",
    lore: [['The Anubari', "My people have guided the dead down the Underline for longer than there have been trains on it. Lately the dead come up the escalators by themselves, asking for people by name. Someone below has stopped weighing hearts."]] },
  { id: 'smith', town: 'harrowmere', name: "Brynja, Hrimborn fabricator", race: 'hrimborn', at: [-10.5, -6.5], shop: 'brynja', station: 'anvil', greet: "The fabricator does metal, guns and refits; the workbench does bows, soft armor, rings and capes. Better metal needs your level and your Smithing both. Bring me the spoils of great beasts and we will print legends.",
    lore: [["Metals of Harrowmere", "Iron and steel from the hills. Silver burns the dead, so load silver rounds before you ride the Underline. Orichalcum is what the island kings traded in; it conducts magic better than copper conducts current. Adamant comes only from the deep roots of the World-Ash. I have held it twice."], ['Sets of armor', "Wear helm, chest, greaves and boots of one metal and their fields join up. You will feel it. The old heroes’ harness, the lion hide, the troll plate, those want their brothers beside them too."]] },
  { id: 'ilaya', town: 'harrowmere', name: "Ilaya, Nagari pharmacist", race: 'nagari', at: [10, 9], shop: 'ilaya', station: 'cauldron', quests: ['yarrow'], greet: "Every leaf in the city’s parks hides four secrets, and the big labs have only patented three. Taste carefully. Mix more carefully.",
    lore: [['How alchemy works', "Each ingredient carries four virtues. Taste one and you learn the first of them; skill lets you taste deeper. Two ingredients that share a virtue will lend it to a mix. Share a poison and you have a blade-coat instead."], ['Where things grow', "Yarrow, silphium, mugwort and the marigold of the dead in any open lot. Wolfsbane, fly agaric, rowan and mistletoe under the Greywood trees. Lotus and lily at the water’s edge. Edelweiss, ginseng, lingzhi and soma up in the high north. Asphodel and mandrake wherever the city buried people and forgot. And they say the fern flower opens only in a blackout."]] },
  { id: 'osric', town: 'harrowmere', name: "Osric, landlord of the Ferryman’s Rest", race: 'midfolk', at: [-14, 16], quests: ['letter'], greet: "Beer, burgers and gossip, traveller. The first two cost credits.",
    lore: [['The Ferryman\u2019s Rest', "Named for Kharos the ferryman. My grandmother swore he drank here once, paid with a coin from under his own tongue, and left on the last train. There has not been a train on that platform in ninety years."], ['The failing sun', "The days get shorter every year, and it is not the season and it is not the smog. There is an old song about a hero who rowed the sun home every night. My gran sang it. She always cried at the verse where nobody comes to take the oar."], ['Rumours', "A one-eyed giant in the western hills, bigger than a bus. A lion in the south-west parkland that bullets will not pierce. And Ravensholm has not sent its fur shipment this winter."]] },
  { id: 'hollis', town: 'harrowmere', name: "Hollis, rooftop farmer", race: 'midfolk', at: [24, -10], quests: ['boars'], greet: "Mind the planters.",
    lore: [['The harvest', "Forty storeys up and the barley still comes in pale and thin. I have grow lamps. It does not want lamps. It wants the sun."]] },
  // Ravensholm
  { id: 'jarl', town: 'ravensholm', name: "Alderman Ásvor of Ravensholm", race: 'hrimborn', at: [0, -10], quests: ['troll'], greet: "Speak, stranger. The office is warm and my patience is short.",
    lore: [['Ravensholm', "My ancestor raised this district’s wall from the first frost giant he killed. We keep the western passes and the western grid. When the Wild Hunt rides, we drop the shutters and turn the music up."], ['The World-Ash', "Ashveldr’s roots run under every foundation in the Harrowmere District. The survey crews hear it groan at night. A tree that old does not groan for nothing."]] },
  { id: 'hrafna', town: 'ravensholm', name: "Hrafna the seer", race: 'sidhe', at: [9, 4], shop: 'hrafna', quests: ['mistletoe'], greet: "I saw you coming three nights ago. You were taller in the vision, and somebody was walking behind you, wearing your face.",
    lore: [['Seidr', "Seeing is a craft like any other. Herbs open the eye, a low bass line steadies the hand. Freyja taught it first, and Odin begged her to teach him too."], ['Tehomet', "Before the gods there was only the Deep-Mother, the salt and sweet waters tangled together. The young gods cut her apart and built the world from her body, and we built Aurenth on top of that. She is not dead. She is dreaming. The crown they cut from her skull remembers her. It remembers your family, too."]] },
  { id: 'ulfrun', town: 'ravensholm', name: "Ulfrun, podcaster and skald", race: 'midfolk', at: [-8, 6], quests: ['verses'], greet: "A new face! A new episode, perhaps.",
    lore: [['The Wild Hunt', "Storm-riders with antlered helmets and engines that make no sound, hounds of smoke running beside them. Some say a one-eyed god leads them; some say a drowned king. Everyone agrees: if they call your name, do not answer. Do not even look at your phone."], ['Old heroes', "Sigurd who tasted dragon blood, Herakles in his lion skin, Gilgamesh who wanted to live forever. And the Hero of the Hollow Crown, whose name nobody wrote down, which I have always thought was strange. Three thousand years of statues and not one with a name on it."]] },
  { id: 'eyvind', town: 'ravensholm', name: "Eyvind, ranger and bowyer", race: 'kitsunari', at: [12, -8], shop: 'eyvind', quests: ['pelts'], greet: "Quiet feet, clean shots. That is all hunting is, whatever you shoot with.",
    lore: [['Tracking', "Fenwolves run in packs through the rail cuttings and flee when bloodied. Boars charge. Harpies come off the rooftops. Kill clean, then take the hide yourself; a trader pays less for a ragged pelt."]] },
  { id: 'sigrid', town: 'ravensholm', name: "Sigrid Hammer-Hand, fabricator", race: 'hrimborn', at: [-12, -6], shop: 'sigrid', station: 'anvil', greet: "Axes are honest. Swords are for people who talk a lot. Guns are for people who are late.",
    lore: [['Troll-hide', 'Bring me a troll\u2019s heart and I will show you plate that heals its own dents. Wear the whole of it and you will heal with it.']] },
  // Karum Sahr
  { id: 'ninsar', town: 'karumsahr', name: "Ninsar, freight boss", race: 'anubari', at: [6, 8], shop: 'ninsar', quests: ['harpies'], greet: "Every expressway is a river of money. Mine has harpies over it.",
    lore: [['Karum Sahr', "“Karum” is the oldest word we have for a trading dock. Tin from the west, lapis from the east, and now and then a sealed container that should not be opened."], ['Sahrun Reach', "Past the eastern hills the solar desert begins, and at its edge is the Terminal, where the Sunline comes in each dawn. The platform has been empty for a while now. The sun still rises. Nobody is driving it."]] },
  { id: 'meret', town: 'karumsahr', name: "Meret, pharmacist", race: 'nagari', at: [-8, 7], shop: 'meret', station: 'cauldron', quests: ['lotus'], greet: 'Lotus for the mind, lingzhi for the long life, moly for the cursed. What ails you?',
    lore: [['The blue lotus', "Each morning the sun was born from a lotus on the first waters. We still float them in the rooftop pools. Mixed right, they quicken magicka and hide you in shadow."], ['Peaches of immortality', "A peach tree grows by Pantheon Plaza, from a stone dropped by the Queen Mother of the West. The council built a railing round it. One bite will not make you immortal. It will make you very healthy."]] },
  { id: 'ishme', town: 'karumsahr', name: "Ishme, data archaeologist", race: 'midfolk', at: [-4, -9], quests: ['tablet'], greet: "Mind the clay. It has outlasted every drive I own.",
    lore: [['The Deluge', "Every land tells it: the gods grew tired of the noise of mortals and sent the flood. One family built a boat. The tablet that tells it truest was lost in the Eastern Stacks when the gorgons moved in."], ['Aurenth', "The world is the body of the Deep-Mother: her ribs the mountains, her blood the rivers, her skull the dome of the sky. Gods from every land came to sit on her bones, and three thousand years later nine districts came to sit on theirs. That is why their shrines share one plaza."]] },
  { id: 'tahir', town: 'karumsahr', name: 'Tahir, armorer and jeweller', race: 'kitsunari', at: [10, -6], shop: 'tahir', station: 'enchant', greet: "Scale weave for the quick, plate for the stubborn, rings for the vain. I am a little of all three.",
    lore: [['The jinn', "Made of smokeless fire, older than mortals. A brass ifrit bound for an Age burns under a reactor in the far south. Its heart, they say, can be set in a ring that commands fire."]] },
];
export const npcName = id => (id === 'maren' ? 'Ines Calloway' : NPCS.find(n => n.id === id)?.name.split(',')[0] ?? id);

// sells: pots, ingots, goods, ingredients, weapons, heavy, light, jewels. plants limits ingredients.
export const SHOPS = {
  sehkat: { title: 'Sehkat\u2019s wares', blurb: "General goods and ammunition.", sells: ['pots', 'goods', 'ingots'] },
  brynja: { title: "Brynja’s fabshop", blurb: "Guns, blades, plate and ingots.", sells: ['weapons', 'heavy', 'ingots'] },
  ilaya: { title: "Ilaya’s pharmacy", blurb: "Park and forest herbs, tinctures.", sells: ['pots', 'ingredients'], plants: ['yarrow', 'silphium', 'mugwort', 'marigold', 'wolfsbane', 'flyagaric', 'rowan', 'belladonna'] },
  hrafna: { title: "The seer’s stores", blurb: 'Herbs of the forest and the heights, and charms.', sells: ['ingredients', 'jewels'], plants: ['mistletoe', 'flyagaric', 'rowan', 'edelweiss', 'ginseng', 'wolfsbane', 'fernflower'] },
  eyvind: { title: 'Eyvind\u2019s bows and leathers', blurb: 'Bows, light armor and pelts.', sells: ['light', 'goods'], bases: ['bow', 'dagger'] },
  sigrid: { title: "Sigrid’s fabshop", blurb: "Axes, spears, heavy arms and plate.", sells: ['weapons', 'heavy', 'ingots'], bases: ['axe', 'spear', 'mace'] },
  ninsar: { title: "The freight market", blurb: 'Goods from every road, and the odd jewel.', sells: ['pots', 'goods', 'ingots', 'jewels'] },
  meret: { title: "Meret’s pharmacy", blurb: 'Rare reagents from river, temple and tomb.', sells: ['pots', 'ingredients'], plants: ['bluelotus', 'waterlily', 'lingzhi', 'soma', 'asphodel', 'mandrake', 'moly', 'peach'] },
  tahir: { title: 'Tahir\u2019s armory', blurb: 'Armor of both weights, rings, amulets and capes.', sells: ['light', 'heavy', 'jewels'] },
};

// kind: kill (target, n), bring (need), deliver (to), visit (places), fetch (place, item).
// reward: gold, pots, mats, train [skill, uses], gear (random piece of your level, better rank), learn [ingredients].
export const QUESTS = []; // filled by content.js (the story and the guilds) and quests2.js (everybody else)

// Who is a woman among the townsfolk (everyone else is a man unless their entry says gender: 'f').
export const FEMALE_NPCS = new Set(['smith', 'ilaya', 'hrafna', 'ulfrun', 'sigrid', 'ninsar', 'meret', 'highjarl', 'thyra', 'ragna', 'frida', 'mathra', 'ammet', 'dervla', 'ferry', 'kesta', 'kuzunoha', 'hanzo', 'oyuki', 'ankhuret', 'nefret', 'vasuki', 'kadru', 'itzel', 'xochi', 'nuala', 'aine', 'fiadh', 'miller', 'ferrywoman', 'salter', 'cairnwife', 'asgerd', 'sigvor', 'eira', 'morwen', 'tamsin', 'ume', 'iltani', 'khepri', 'sita', 'devika', 'ixchel', 'tozi', 'brigid', 'niamh', 'ysolde', 'ulla', 'pip', 'maren']);
export const npcGender = n => n?.gender ?? (FEMALE_NPCS.has(n?.id) ? 'f' : 'm');
