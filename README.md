# The Hollow Crown II

An open-world modern fantasy RPG that runs in the browser. It is set three thousand years after the first game, in a city that covers the whole continent of Aurenth.

The hero won, and the lights came on. Now Crownlight Energy powers the city by burning the dead through the Hollow Crown, thirty-one of your cousins have died in accidents this year, and you are the last living descendant of the hero.

## Play it

There is no build step. The game is plain JavaScript modules, so it needs a web server rather than a double click on `index.html`:

```sh
python3 -m http.server 8000
```

Then open <http://localhost:8000>. You need an internet connection, because three.js and the fonts load from public servers. Saves stay in your browser.

## What is in it

- 13 story missions with three endings, 269 quests, five guilds and 14 companions
- 33 skills in three trees, and 81 spells and tricks
- 15 firearms, and blades with monomolecular, vibrating and laser edges
- Cars and motorbikes, a hookshot harness, hacking, implants and explosives
- 12 races, 41 gods and 357 creatures
- Keyboard and mouse, controller and touch

## Main controls

| Key | Action |
| --- | --- |
| W A S D, Shift, Space | Move or drive, sprint, jump |
| Left click, right click | Attack or fire, block or aim |
| R, H | Reload, switch special rounds |
| G, Y | Throw an explosive, choose the next one |
| Z | Hookshot |
| F, B | Cast, next spell |
| E | Talk, use, loot, hack, get in or out |
| C, X | Sneak, dodge |
| Tab, M, N | Tablet, world map, local map |

## Graphics settings

Open the tablet, then Options. Low, Medium and High change how sharp and detailed the picture is, and on every level the picture softens for a while if the game slows down. Soft shading, which darkens corners and the ground under cars, is a separate switch and starts off.

## Where things are

| File | What it holds |
| --- | --- |
| `index.html` | Page, styles and HUD |
| `game.js` | Main loop, combat, quests, saving and menus |
| `story.js` | Main story and guild jobs |
| `quests2.js` | District jobs |
| `cast.js`, `companions.js` | People |
| `world.js`, `city.js`, `towns.js`, `regions.js`, `dungeon.js` | The map and everything built on it |
| `items.js`, `arms.js`, `guns.js`, `mods.js`, `alchemy.js`, `content.js` | Gear, guns, vehicles, implants and guilds |
| `skills.js` | Skills, perks, races, backgrounds and gods |
| `bestiary.js`, `roster.js`, `models.js`, `kit.js` | Creatures and models |
| `engine.js`, `lod.js`, `textures.js`, `assets.js`, `sounds.js`, `icons.js`, `tablet.js` | Rendering, sound and interface |
| `models/`, `tex/` | 3D models and surface textures |

## Credits

- 3D engine: [three.js](https://threejs.org) 0.160 (MIT), loaded from jsDelivr
- Scanned props, rocks and surfaces: [Poly Haven](https://polyhaven.com) (CC0)
- Human body: [MakeHuman](http://www.makehumancommunity.org) base mesh (CC0)
- Fonts: Barlow and Barlow Condensed, from Google Fonts (SIL Open Font License)
