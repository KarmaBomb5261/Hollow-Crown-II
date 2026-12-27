// The Hollow Crown II: the wider book of side quests. Every town has its own people and its own troubles,
// written as one line each: giver | kind | target | title | offer | thanks | options.
// Targets name a kind of place ("camp", "ruin", "lair", "tower", "shrine", "stones") and the quest picks one in the giver's own
// region, so the text can say {p} for its name, {d} for a dungeon, {r} for the region. An ask line ends with what the other
// person says and two things you may answer: opening // answer => reply // answer => reply.
import { NPCS, QUESTS, PLACES, TOWNS, SHOPS } from './towns.js';
import { POIS, DUNGEONS } from './content.js';
import { applyCast } from './cast.js';
import { REGIONS, regionKeyAt } from './regions.js';

// ---------- new people ----------
const ADD = [ // who, where, which people; cast.js gives them their names
  ['asgerd', 'jarnvik', 'hrimborn'], ['torvald', 'jarnvik', 'midfolk'], ['kolbein', 'jarnvik', 'volkari'], ['sigvor', 'kaldheim', 'hrimborn'],
  ['hallgrim', 'kaldheim', 'midfolk'], ['eira', 'kaldheim', 'sidhe'], ['morwen', 'brannoc', 'midfolk'], ['radomir', 'brannoc', 'volkari'],
  ['tamsin', 'brannoc', 'theronai'], ['ume', 'kitsugawa', 'kitsunari'], ['jinhai', 'kitsugawa', 'longwei'], ['kenta', 'kitsugawa', 'midfolk'],
  ['iltani', 'sahrun', 'lamassi'], ['rashid', 'sahrun', 'djinnari'], ['khepri', 'sahrun', 'anubari'], ['sita', 'bhogavati', 'nagari'],
  ['bao', 'bhogavati', 'longwei'], ['devika', 'bhogavati', 'nagari'], ['cipac', 'tollan', 'itzari'], ['ixchel', 'tollan', 'itzari'],
  ['tozi', 'tollan', 'itzari'], ['brigid', 'liathmore', 'sidhe'], ['fergus', 'liathmore', 'midfolk'], ['niamh', 'liathmore', 'sidhe'],
  ['corin', 'millbrook', 'theronai'], ['ysolde', 'ashford', 'midfolk'], ['nikolai', 'saltmere', 'volkari'], ['ulla', 'whitecairn', 'hrimborn'],
];
// Find each newcomer a free place around the square: clear of other folk, their workbenches and the town's centrepiece.
for (const [id, town, race] of ADD) {
  const T = TOWNS[town], here = NPCS.filter(n => n.town === town), busy = [];
  for (const n of here) { busy.push(n.at); if (n.station) { const a = Math.atan2(-n.at[0], -n.at[1]) + Math.PI / 2; for (const s of [1, -1]) busy.push([n.at[0] + Math.sin(a) * 2.6 * s, n.at[1] + Math.cos(a) * 2.6 * s]); } }
  const R = T.size === 'village' ? 11 : 15; let best = null, bd = -1;
  for (let i = 0; i < 36; i++) { const a = (i / 36) * Math.PI * 2, at = [Math.round(Math.cos(a) * R * 10) / 10, Math.round(Math.sin(a) * R * 10) / 10];
    if (T.style === 'eastern' && Math.abs(at[0]) < 6 && at[1] > 8) continue; if (T.style === 'jungle' && at[1] < -12) continue; if (Math.abs(at[0] - 5) < 3 && Math.abs(at[1] - 5) < 3) continue;
    const d = Math.min(...busy.map(b => Math.hypot(b[0] - at[0], b[1] - at[1]))); if (d > bd) { bd = d; best = at; } }
  NPCS.push({ id, town, name: id, race, at: best, greet: '', lore: [] });
}

applyCast({ NPCS, SHOPS, PLACES, DUNGEONS, POIS }); // the newcomers get their names, jobs and small talk from cast.js

// ---------- a city of every people ----------
// Three thousand years of trains and ferries have mixed the twelve peoples: any of them may live in any district. Only the
// heads of old houses and those who speak of their own blood keep the people the story gives them.
const PEOPLES = ['midfolk', 'hrimborn', 'nagari', 'sidhe', 'kitsunari', 'anubari', 'theronai', 'itzari', 'volkari', 'longwei', 'lamassi', 'djinnari'];
const OLD_BLOOD = new Set(['highjarl', 'thyra', 'haldor', 'mathra', 'ammet', 'kesta', 'kuzunoha', 'daimyo', 'ankhuret', 'thothmes', 'vasuki', 'kadru', 'itzel', 'nuala', 'jarl', 'fisherking', 'ferry', 'glen_old', 'berg_old']);
for (const n of NPCS) { if (OLD_BLOOD.has(n.id) || new RegExp(PEOPLES.join('|'), 'i').test(n.name)) continue; let h = 2166136261; for (const c of n.id + n.town) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h = (h ^ (h >>> 13)) >>> 0; n.race = PEOPLES[h % 12]; }

// ---------- the quest book ----------
const BOOK = {
// ===== Jarnvik District =====
jarnvik: { lvl: 4, lines: `
asgerd | hold | camp|bandit gunner bandit banditarcher|the picket | Hold the Line | The scrapyard hires gangers to break our strikes, because gangers are cheaper than a pension. They are coming to {p} at shift change. Stand on the line with my people. | Nobody crossed. Nobody has crossed one of my lines since I was nineteen, and I was not about to start today.
asgerd | photo | ruin|the unsafe crane | Accident Waiting | There is a crane at {p} held up by paint. The owner says it was inspected last week. I would like a photograph of the hole in it. | You can see daylight through the hook. I am going to have this framed, and then I am going to have him fired.
asgerd | slay | camp|marauder|Bosse the Blacklist | The Blacklist | Bosse sells employers a list of everyone who ever joined a union. People on it get visits. He runs it out of {p}. I would like the list, and I would like him not to write another. | My name is on page one. So is my mother\u2019s. I am keeping this page.
asgerd | ask | ragna | Closing Time | Petra lets the company\u2019s spies drink at the Dry Dock. She says that money is money. Go and change her mind. | Banned for life, all nine of them. What on earth did you say to her? | Petra is drying a glass. \u201cThey tip,\u201d she says. \u201cYour lot never tip.\u201d // They tip with money they took out of your customers\u2019 wages. => She puts the glass down, hard. \u201cHand me that chalk. No, the big chalk.\u201d // Then I will tip. (Put down a coin.) => She laughs for a full minute. \u201cOne coin. That is still one more than Tilda has managed in twenty years. All right.\u201d
torvald | hack | camp|the smugglers\u2019 crane controls | Dead in the Water | Somebody at {p} is driving my cranes by remote control at three in the morning, and I am the one who has to sign for what they lift. Get into the controls and change the password. Something rude. | I tried to log in and it called me a name. Perfect.
torvald | fetch | ruin|a sealed black box | The Black Box | The freighter Halcyon came in with nobody on board. The insurers took the flight recorder and lost it near {p}. I have eleven families asking me what happened. | I listened to it. They all got up, very calmly, and walked to the lifeboats, because a voice on the radio told them to. I need to make some calls.
torvald | kill | hunterdrone 4 | Runaway Security | We bought secondhand port drones. They still think it is wartime. Shoot down four before they sink a ferry. | I am going to buy a dog. A nice, stupid dog.
torvald | rush | bersi|a cracked propeller pin | Tide Table | There is a hospital ship leaving in minutes with a cracked pin in its propeller. Get this to Magnus Oke at the fabshop before the tide goes without it. | Tell Anders that it will hold as far as the islands. Tell him to stop buying ships off the internet.
kolbein | dash | camp|a hot van | Test Drive | A customer wants proof that my vans are fast. Get to {p} before his stopwatch runs out. If you are asked, the smoke is normal. | He bought four. He has not asked where the fifth one is.
kolbein | steal | torvald|the impound list | Off the Books | Anders keeps a list of every car he has impounded. Half of them are mine. Well. Half of them were in my yard. Crouch and lift it. | Eleven of these really were mine! I am as surprised as you are.
kolbein | slay | camp|marauder|Clutch Hansson | Clutch | Clutch Hansson steals the cars that I have already stolen. There is an order to these things. He works out of {p}. | The market can heal now.
skuli | bring | gemdust 5, silver 2 | Firmware | A rune is only code, and code needs a clean surface. Bring me silver to cut and gem dust to cut it with, and I will put it to work on the harbour wall. | Thirty characters, and the sea will think twice for a hundred years.
skuli | scan | stones shrine|the old runes | Backwards Compatible | The oldest stones here are still running. Nobody knows what. Scan the ones at {p} and at the shrine beyond, and do not press anything. | They are counting down. Slowly. We have about four thousand years. I will make a note.
ragna | kill | marauder 3 | Unpaid Tabs | Three crew bosses drank here for a week, broke a window and drove off. I am not a violent woman. I have you for that. | Paid in full. I will put their names on the wall, under \u201cbarred\u201d.
ragna | bring | mugwort 3, yarrow 2 | House Special | The brewery wants to sell me beer in a tablet. I would sooner make it myself. Mugwort and yarrow, please, three and two. | Smell that. That is the smell of nobody owning a patent.
highjarl | plant | camp|the illegal dam|bandit gunner | Pressure | A developer has dammed the river at {p} to make a lake for his brochure, and flooded sixty kitchens downstream. The court date is in the spring. My patience ran out on Tuesday. | You could hear the cheering from here. I was in a meeting all morning, with witnesses.
highjarl | slay | tower|sharpshooter|Longshot Vale | Eye on the Mayor | Somebody has been paid to shoot me from {p} during the parade. I am not cancelling the parade. | It was a lovely parade. I waved at the tower.
` },
// ===== Kaldheim District =====
kaldheim: { lvl: 12, lines: `
sigvor | plant | lair ruin|the snow shelf | Controlled Demolition | There is a shelf of snow the size of a stadium above the school bus route. Set charges at {p} and at the far end of the ridge, and let it come down while nobody is under it. | Beautiful. Four hundred thousand tonnes, and nobody even spilled a coffee.
sigvor | fix | tower|the warning siren | The Siren | The avalanche siren at {p} has been silent for a week. Something has been chewing on the wires. Fix it before I have to do the job by shouting. | I tested it at six this morning. The whole town hates us both.
sigvor | rush | haldor|a seismograph reading | Moving Glacier | The glacier moved four metres in the night. It moves four metres in a year. Get this printout to Director Frost, now, before it moves again. | Four metres. I see. Thank you. I am going to go and stand on the other side of the building.
hallgrim | hack | tower|the jammed transmitter | Requests | Someone is jamming my station from {p} and playing adverts over the sad songs. In thirty years I have never been so nearly angry. Get into their transmitter and put me back on. | This next one is for you. It is very long, and the dog dies.
hallgrim | ask | orm | Thirty Years of Silence | My brother and I stopped speaking over a guitar. He is Stellan, at the cryoworks. I am not going to apologise. Find out if he is going to. | He rang me. We did not say anything for eleven minutes. It was wonderful. | Stellan does not look up from the bench. \u201cIf this is about the guitar, he sat on it.\u201d // He plays your song every Friday. The sad one. => The hammer stops. \u201cHe told me he hated that one.\u201d He takes off his gloves and finds his phone. // He is old, Stellan. So are you. => \u201cThat is a low blow.\u201d A long pause. \u201cDoes he still have the same number?\u201d
hallgrim | kill | wireddead 4 | Dead Frequencies | Whatever is on two-point-four gigahertz up here has been getting into the old climbers. They came down the mountain last night, in step. Switch off four. | They were transmitting. A kind of roll call. I have not played it on air.
eira | scan | lair shrine|the ice | Core Sample | There is something under the ice at {p}, and at a second site past the shrine, that has a pulse. Run the scanner over both. If it speeds up, please leave. | Ninety beats a year, at both sites, in time with each other. It is one thing. I am going to need a bigger freezer.
eira | fetch | ruin|the missing core | Sample 9 | My ninth core was stolen by a man from a drinks company who wants to sell it as water. It is a hundred thousand years old, and it is not only water. He stopped at {p}. | He drank some. That explains the frost on the door handles. Well, we got most of it back.
eira | slay | lair|lindworm|Subject Zero | Subject Zero | We thawed something. It was my grant proposal and it is my fault. It ate the lab and moved into {p}. | I have written it up. The conclusion is \u201cdo not\u201d.
frida | bring | pelt 6, silk 2 | Search and Rescue | The rescue team go out in coats that a hamster would be cold in. Six pelts and two rolls of silk, and I will make something that keeps them alive. | They look like bears in evening wear. Warm bears.
frida | slay | camp|marauder|Down-Jacket Dave | Counterfeit | Dave sells coats stuffed with shredded paper. Two hikers froze to death last month in coats with my label on them. He works out of {p}. | I went to both funerals. Now I can look at the families.
orm | bring | orichalcum 2, ember 2 | Cryo-Quench | I want to try something stupid with two orichalcum bars, two embers and a glacier. Stand well back. | Did you hear it sing? That is either a breakthrough or a gas leak.
orm | kill | golem 3 | Snowmen | Children built some snowmen by the substation. They have started to move, and they are not friendly. Break three, and do not tell the children. | I told them that they went on holiday.
haldor | hack | ruin|a rogue server|hunterdrone hunterdrone | Memory Leak | A server has gone missing. Not switched off. Missing. It got out of the building, set itself up at {p} and is reading people\u2019s old love letters out loud. Shut it down. | It said goodbye. It said that it hoped she wrote back. I have locked my door.
haldor | hold | tower|hunterdrone gunner enforcer hunterdrone|the backup | Uptime | Every birth certificate in nine districts is copying through the mast at {p} tonight, and somebody would pay a lot to be the one holding them. Guard the copy until it finishes. | Nobody lost a birthday. You have no idea how rare that is in my job.
` },
// ===== Brannoc District =====
brannoc: { lvl: 5, lines: `
morwen | hack | camp|the fishing licence database | Eel Cartel | Four families have bought every eel licence in the district. My eels are illegal now, and so am I. There is a terminal at {p}. Add one more family. | I am now a cartel. I must say that it feels wonderful.
morwen | photo | lair|the pipe that should not be there | Something in the Water | My eels have started to glow. There is a pipe near {p} that is not on any map. Take a picture of whose name is on it. | Gold stripe. I thought so. They do not glow like that because they are happy.
morwen | slay | camp|bandit|Nettle-Hand Joe | Nettle-Hand | Joe cuts nets and charges us to mend them. He sits at {p} and waits for the phone to ring. Go and be the phone. | My phone has not rung all day. Bliss.
radomir | visit | shrine stones ruin | Unmarked | I have a list of people who died in the spring and were never sent to me. Families keep asking where to leave the flowers. Take a walk for me, to {p}, to the stones and to the ruin. Tell me if anybody is buried there. | Nobody. Not one new grave. Two hundred and six people, my friend. Where did they go?
radomir | ask | mathra | Permission to Mourn | I want to ring the bell for every person on my list. The council says that it counts as noise. Ask the Mayor. | Two hundred and six times, at noon. The traffic stopped. | Mayor Morozova rubs her eyes. \u201cPavel wants to ring a bell two hundred times at lunch. I have complaints from people who have not even heard it yet.\u201d // One of them might be yours. Have you checked the list? => She takes the list. She reads it standing up, and then she sits down. \u201cNoon,\u201d she says. \u201cTell him noon.\u201d // Let them complain. At least they are alive to do it. => She snorts. \u201cPut that on the poster. Fine. Noon.\u201d
radomir | slay | tower|strigoi|Mr. Afterhours | The Night Clinic | A man who calls himself Mr. Afterhours runs a blood bank at {p}. You give a pint. He gives you a voucher. Nobody has ever spent the voucher. | He had nine hundred vouchers in a drawer, all in date. I am going to honour them somehow.
tamsin | fix | stones ruin|a streetlight | Lamps Out | Two of my lamps went out. In eleven years I have never had one go out. I should be pleased to have something to do. I am a little frightened. They are at {p} and past the ruin. | You opened the casing? And there was no bulb in it? There was never a bulb. So what have I been looking after?
tamsin | kill | burnout 4 | Used Bulbs | I followed the cable from an empty lamp. It ends at a storm drain, and things climb out of it, grey, with a little light left in them. They are not trying to hurt anyone. They do, though. Please put four of them to rest. | One of them had a watch on. It was still going. I have it in my drawer. I do not know who to give it to.
tamsin | hack | tower|the switching box|collector | Off Switch | I am going to do something that will get me fired. One street, one night, properly dark. The switching box is at {p}. If anyone asks, you are me. | I sat on the kerb with my neighbours and we listened to frogs. Frogs! In the middle of the city! I have been given a written warning. I am going to frame it.
mathra | hold | ruin|wight wight burnout wight|the flood gate | High Water | The gate at {p} is jammed open and the tide is coming up, and so is everything that lives in the tide. My engineers need a few minutes. Be the reason they get them. | Gate shut, feet dry, all six engineers accounted for. If you ever run for office here, please do not.
mathra | kill | kelpie 2 | Motorcycle Crime | Two kelpies have learned to look like parked motorbikes. We have lost six thieves, which I could live with, and a traffic warden, which I cannot. | The warden\u2019s hat came back on the tide. She would have wanted it returned.
dervla | bring | asphodel 2, mandrake 1 | Controlled Substance | I make a sedative for people who hear the hum. It is illegal, because officially there is no hum. Two asphodel, one mandrake, no questions. | Thirty people will sleep tonight. I am one of them.
dervla | rush | ferry|a vial of something | Before It Turns | This is an antidote for the next eleven minutes. After that it is a poison. Yusra at the pump house has been bitten by something in the filter. Please run. | Bitter. Horrible. Thank you. Tell Aoife that my foot is a foot again.
cormac | photo | ruin|the guest who never left | Room 9 | A guest checked out in the spring. He still comes down for breakfast. He walks to {p} afterwards. Follow, take a picture, and tell me if he shows up in it. | An empty road with one wet footprint. Right. I will stop charging him for the eggs.
cormac | steal | dervla|the third-floor key | The Third Floor | Aoife rents my flooded floor for something she will not discuss, and she will not give me back my key. It is my floor. Crouch and get it. | It is a garden. A whole garden, underwater. I am going to pretend that I never saw it.
ferry | hack | ruin|the old pump log | Sixty Years of Water | The pump logs were deleted, but the old terminal at {p} keeps its own copy. I want to see what went through Pump Six before it started to sing. | Not water. It says \u201cpassengers\u201d. Sixty years of passengers, all going one way. I need to sit down.
` },
// ===== Kitsugawa District =====
kitsugawa: { lvl: 9, lines: `
ume | photo | shrine tower|the shrine at golden hour | Content | I need shrine content by tonight. The light is best at {p} and at the tower after that. Get my good side. Well, get the god\u2019s good side. | Eleven million likes, and one of them is from the god. I checked. The account is verified.
ume | kill | tengu 3 | Drone Strike | Tengu keep swatting my camera drones out of the sky and posting the footage themselves. Better footage. I cannot compete. Remove three of them. | Their last video is still trending. It is you, coming over the hill. It is so good. I hate it.
ume | ask | jinhai | Collaboration | Leo Zhao has made a game about my shrine and did not put me in it. Find out why. Be casual. | He put me in as a secret boss. I am hard to beat. I have never been so moved. | Leo Zhao has not slept, and is looking at one pixel. \u201cSora? I could not get her right. I tried nineteen times. She looked too ordinary.\u201d // Tell her that. Exactly that. => \u201cReally? It is only that every version I made was a person, and she is more like weather.\u201d He stops. \u201cOh. I should write that down.\u201d // Make her the final boss. => He looks up from the pixel for the first time in days. \u201cThat fixes the ending. That fixes the whole ending. Get out. Thank you. Get out.\u201d
jinhai | scan | stones ruin|the landscape | Level Design | I need the shape of a real place that feels wrong. Scan {p} for me, and then the ruin beyond. If the scan has a door in it that is not there, that is the one I want. | Two doors. One of them is open in the scan. I am putting it in the game, and I am never testing that level alone.
jinhai | fetch | camp|the stolen build | Leaked | Eleven years of work, on one drive, and gangers took it out of my bag for the headphones. They are at {p}. Please. There is no backup. I know. I know! | You saved eleven years of my life. You are in the credits now. Under \u201cbackup\u201d.
jinhai | slay | ruin|glitchwraith|Player Two | Player Two | I left the test server on. Something joined. It has been playing against itself for six years at {p}, and now it wants an opponent. | It left a high score. My name, and then \u201cGG\u201d. Now I feel terrible.
kenta | slay | camp|enforcer|Mr. Kuroda | The Last Client | Kuroda had my client killed, and then he sent me flowers. He is at {p}, with better bodyguards than me. | He asked you who sent you? Good. Did you tell him? Good.
kenta | hold | ruin|gunner sharpshooter gunner enforcer|a very important witness | Close Protection | A witness is hiding at {p} until the van comes. My knee is gone, so I cannot stand in front of her. You have two good knees. | She testified. My profile now says \u201cno clients lost this year\u201d. Do not tell anyone that it was your work.
kenta | rush | oyuki|an insulin case | Room 12 | A guest at the Capsule Hotel has run out of insulin, and the lifts are full of police. Get this to Mina. Take the stairs. Or the outside. | He is fine. He tipped me eleven credits. You can have six.
hanzo | bring | steel 3, gemdust 8 | One Molecule | I want to grind an edge so thin that it is technically a rumour. Three steel, eight gem dust. | Hold this hair. Now hold these two hairs.
hanzo | kill | kappa 3 | Whetstone Thieves | Something in the canal steals my whetstones, and has begun to win fights with them. Kappa. Three of them. Be careful, because I have seen the edges. | Better than my apprentice\u2019s work. I am going to show him these, and then I am going to be quiet for a while.
oyuki | hack | ruin|a hidden camera feed | Peeping | Somebody put cameras in my pods. The feed goes to a box at {p}. Wipe it, please. Then come back and tell me whose it was. | A dating app. A dating app! \u201cTo improve matching.\u201d I am going to improve something.
oyuki | bring | lingzhi 2, bluelotus 2 | Eight Hours | My pods are full of people who have forgotten how to sleep. My grandmother had a tea for that. Lingzhi and blue lotus, two of each. | Forty-one pods, forty-one people snoring. It is the loveliest noise in the world.
ryo | slay | camp|marauder|Coach Titan | Side Effects | Coach Titan sells a gym powder at {p} that works very well for a fortnight. After that your bones decide to leave. | I tested the powder. It is mostly oni. I have so many questions, and I do not want the answers.
ryo | bring | ginseng 2, peach 1 | Overtime | A whole office in tower nine has worked four days without a break and cannot stop. Two ginseng and a peach will bring them down gently. | They all fell asleep at once. The company has asked me to undo it. I have blocked the number.
daimyo | hack | tower|the election server|hunterdrone | Fair Vote | Someone is offering to make me win the election. I would like to win it by being disliked slightly less than the other fellow. Get into the server at {p} and lock everybody out, including me. | Forty-nine percent to forty-eight. It was horrible. I have never been so proud.
daimyo | kill | sharpshooter 2 | Roofline | There are snipers on my roofs who do not work for me. I checked. Twice. Clear two of them before the film festival. | The festival went very well. A critic was shot, but only in a review.
` },
// ===== Sahrun District =====
sahrun: { lvl: 6, lines: `
iltani | fetch | ruin|the tenants\u2019 agreement | Rent Control | Nine thousand people are being evicted from the old quarter. The original agreement says they can never be moved. Somebody stole it and dropped it at {p} when the alarm went off. | \u201cUntil the river runs dry.\u201d Signed and sealed. I looked out of the window. The river is fine.
iltani | hack | tower|the land registry|gunner | Clerical Error | Somebody has changed the owner of an orphanage to a car wash. The registry can be reached from the box at {p}. Change it back, and while you are in there, give them the car wash. | The children are charging four credits a car. There is a queue.
iltani | ask | sabu | A Matter of Record | Tariq Osman signed a contract with me in front of nine witnesses, and now says that it was a different Tariq Osman. Go and ask which one he is today. | He paid. In coins. He counted them out loud, to make a point. I enjoyed every single one. | Tariq Osman spreads his hands. \u201cContract? You want my cousin. He looks like me, he has my name, he works here on Tuesdays.\u201d // It is Tuesday. => He looks at the calendar. He looks at you. \u201cAh,\u201d he says, and reaches under the counter. // Rim has the original. Your thumbprint is on it. => \u201cWe have the same thumb,\u201d he says, without much hope. Then he sighs and opens the till.
rashid | rush | hapu|forty housing forms | By Five O\u2019Clock | Forty families, forty forms, and the office shuts at five. Mama Zuberi has the only stamp. She does not wait. Run. | Stamped, all forty. With four seconds to go, and gravy on number nineteen.
rashid | slay | camp|marauder|Landlord Zed | Landlord Zed | Zed rents out bottles. Sealed ones, to djinn who have nowhere else to go, and he puts the cork in himself. He keeps them on a shelf at {p}. | Thirty-one bottles. We opened them on the roof, and the whole sky went orange. My aunt was in number six.
rashid | photo | lair ruin|the slum conditions | Fit for Habitation | The council says that these flats are fine. Photograph {p}, and the other block after it. Get the ceiling, if there is one. | The Mayor\u2019s office has seen them. They asked if the crocodile was included in the rent.
khepri | visit | shrine ruin stones | Lost Property | People have been leaving me ashes that are not ashes. It is printer dust. The hospital gives it out in nice boxes. Go to {p}, to the ruin and to the stones, and scatter these for me. The families deserve that somebody did it properly. | Thank you. It was only dust. It was still the right thing to do.
khepri | hack | tower|the hospital transport log|collector collector | Collected | A white truck leaves the hospital every night at two. Nobody will tell me where it goes. The log can be read from {p}. | To the tower. Every night, for sixty years. I have been so angry with the wrong people.
khepri | kill | burnout 4 | Return to Sender | Something came to my back door last night, burned grey, and asked for a funeral. I said yes. There are more outside, and they are past asking. Put four of them down gently, and I will do the rest. | Four coffins, four names. I had to guess at one of them. I hope I was close.
nefret | fix | ruin stones|a solar mirror | Free Electricity | My mirrors power eleven streets, for nothing. Someone keeps breaking them. Two need fixing, at {p} and at the stones. | Kettle on. No meter. Do you taste the difference? You do not. That is what frightens them.
nefret | slay | camp|enforcer|Meter-Man Holt | Meter-Man | The man who breaks my mirrors is called Holt. He used to be a bailiff. He camps at {p}, with a hammer and a price list. | He had my address written down, and my daughter\u2019s school. Thank you.
hapu | bring | silphium 2, marigold 2 | Canteen Night | Three hundred on the night shift, and they are sick of lentils. Two silphium, two marigold, and I can make lentils taste like a holiday. | They sang. Three hundred welders, singing. The plates came back clean.
hapu | hold | camp|bandit banditarcher bandit marauder|the soup kitchen | Queue Here | Gangers want a cut of the soup kitchen at {p}. A cut of soup. Stand at the front of the queue tonight and explain things to them. | Nobody pushed in. One of them came back afterwards and asked for a bowl. I gave him one. That is how it works.
sabu | dash | ruin|a crate of ice cream | Perishable | I have sold two hundred ice creams to a wedding at {p}. It is forty degrees. Why are you still here? | Two hundred and one! One had a bite in it. We will not discuss who.
sabu | kill | hunterdrone 4 | Air Mail | A rival\u2019s delivery drones have started to shoot down my delivery drones. That is not competition, that is a war. Win it. Four of them. | Free delivery, all week! By me. On foot. I have not thought this through.
` },
// ===== Bhogavati District =====
bhogavati: { lvl: 9, lines: `
sita | photo | lair|the cable on the sea bed | Eight Minutes | At the bottom, off {p}, there is a cable as wide as a bus, and it is warm, and the fish will not go near it. I have told people. They want pictures. | You can see the light moving along it, all in one direction. It is not like current. It is more like a crowd.
sita | kill | rusalka 3 | Open Mic | Three of the singers in the lagoon have learned pop songs. People walk into the sea with the chorus stuck in their heads. | It is quiet. I have still got the chorus. I am going to have it until I die.
sita | fetch | ruin|the diver\u2019s last tank | The Last Dive | My teacher went down to look at that cable, and only the tank came up. It was in evidence, and then it was not. It was seen at {p}. | It is still full. He did not run out of air. He took it off. There is a message scratched on it: \u201cthey are so bright\u201d.
bao | hold | camp|marauder gunner bandit gunner|the cargo | Container 77 | Container 77 is full of vaccines, and everybody thinks that it is full of phones. It will sit at {p} until the truck comes. Do not let them open it. Cold in, cold out. | All cold. Nine thousand children, and you. My crew did a small dance. It is the most work they have done all year.
bao | slay | camp|marauder|Captain Paywall | Captain Paywall | A pirate has blocked the strait with a chain, and he sells passes by the hour. He has a loyalty card. He is at {p}. | I found the cards. One more stamp and I would have had a free crossing. Ah well.
bao | rush | mani|a captain\u2019s apology | Anniversary | It is my anniversary. I forgot it. My wife is at Rohan\u2019s houseboats, with a suitcase. This is a very good necklace. Go! | She laughed at the necklace. She said \u201che ran?\u201d and I said \u201csomebody did\u201d. She is unpacking.
devika | hack | ruin|the lighting rig | Lights Out on Broadway | My show opens tonight, and the lighting desk has been locked by the theatre next door. Their box is at {p}. Unlock mine. Do whatever feels right to theirs. | A standing ovation! Next door they performed the whole second act by the light of the fire exit.
devika | ask | vasuki | Public Performance | The Governor has banned dancing on the ghats after one man fell in. I would like it unbanned. She is frightening, so you go. | We danced until four. She came. She is quite good! | Governor Vasant does not look up from her papers. \u201cA man fell in. He was not even dancing. He was filming.\u201d // Then ban filming. => Her pen stops. \u201cThat,\u201d she says, \u201cis the first sensible sentence anyone has brought into this office since the monsoon.\u201d // When did you last dance, Governor? => She takes a long time to answer. \u201cI was good at it,\u201d she says, and signs something.
devika | slay | shrine|gorgon|The Critic | The Critic | There is a critic at {p} who turns actors to stone. I do not mean her reviews. I mean that I have lost a tenor. | She was reviewing you when you did it, I hear. Two stars. I thought you were marvellous.
vasuki | clear | dungeon | Dirty Laundry | The sort of money that cannot be seen goes to {d} to be made clean. Somebody runs a very profitable washing machine down there. Break it. | Eleven banks have rung me this morning to say how shocked they are. I have made a list of who rang first.
vasuki | photo | camp ruin|who is landing boats | Harbour Lights | Boats come in after midnight with no lights, and my coastguard sees nothing, in a brand new car. Photograph {p}, and then the ruin along the shore. | I see. I see! And that is his cousin. Thank you. I have a vacancy in the coastguard now, if you ever want a hat.
mani | kill | gorgon 2 | Bad Neighbours | Two gorgons have rented the end houseboat. Quiet, tidy, paid in advance. But the postman is a statue. | I have moved him to the garden. The pigeons like him. He was always good with pigeons.
kadru | bring | venom 2, scale 2 | Antivenom | Four hundred species, one pharmacy. Bring me two venom sacs and two scales, and I can cover another nine. | Wonderful. Nine more things that will only make you wish you were dead.
kadru | scan | lair shrine|the water | Bloom | The lagoon went pink last night, and it is spelling something. I need readings from {p} and from beside the shrine. | It says \u201cHELP\u201d, in algae, forty metres high. I do not know who is asking. I have started typing back.
arjun | fix | tower|the emergency beacon | Coastguard | The rescue beacon at {p} is dead, and three boats are out. I make bows. I do not make beacons. You look as if you could be either. | All three boats, in at dawn. One of them brought me a fish. You can have half of the fish.
` },
// ===== Tollan District =====
tollan: { lvl: 8, lines: `
cipac | slay | camp|marauder|Xolo the Fixer | Match Fixing | Somebody offered me four years\u2019 pay to lose on Saturday. I said no. So they took my brother\u2019s kneecaps. He is called Xolo, and he is at {p}. | My brother is going to watch from the bench. We are going to win. I am going to do it very slowly, so that he can enjoy it.
cipac | dash | ruin|the match ball | Kick-Off | The final is at {p}, and the ball is here. I am here too, but they can start without me. They cannot start without the ball. | You threw it from the road and it went straight in. That counted! That counted as ours!
cipac | hack | tower|the video referee|gunner | VAR | The video referee has decided eleven matches, all in the same direction. The box is at {p}. I do not want you to cheat for us. I only want it to stop. | A match with nothing but people in it. We lost. It was fantastic.
ixchel | rush | xochi|a birthing kit | Any Minute Now | Flor Amaya\u2019s sister is having a baby in the flower warehouse, and I am on the wrong side of the traffic. Take this. Tell them: hot water, and nobody faints. | It is a girl. Flor fainted. They are calling the baby after a van.
ixchel | hack | tower|the ward records | The Window | People used to die in my hospital with the window open. Now the ward is sealed, and the notes just say \u201ctransferred\u201d. I want to see to where. The records can be reached from {p}. | \u201cTransferred to main supply.\u201d That is what it says. Four hundred of my patients. I held some of their hands.
ixchel | hold | ruin|burnout hellhound burnout burnout|the field clinic | Triage | Something is coming up out of the drains by my clinic at {p}, and there are thirty people inside who cannot be moved. I need you on the door. | All thirty, still here. One woman slept through it. I want whatever she is on.
tozi | bring | feather 4, silk 2 | Opening Night | Sixty feathers in the headdress, and four of them are plastic. I will know. The whole back row will know. Four feathers and two silk. | Now it moves like something alive. The lead has asked if it bites. I said not yet.
tozi | steal | cuauh|a borrowed sequin jacket | Costume Drama | Beto borrowed a jacket for one party in the summer. It is winter. He is wearing it right now. Get it off him. You are clever. You will find a way. | How? He is still standing there with his arms out! I will never ask.
tozi | kill | harpy 3 | Wardrobe Malfunction | Harpies have started stealing costumes. They have also started wearing them. The one in the wedding dress is their leader. | You got the dress! There is one hole in it. The bride says it is \u201ca story\u201d. I love her.
itzel | fix | ruin tower|a wind turbine | Spare Power | Two small turbines, one at {p} and one at the tower. If they turn, a school runs on nothing but wind. I just want to prove that it can be done. | One school. Eleven classrooms. It is not humming. I stood in the corridor and it was not humming.
itzel | kill | hunterdrone 4 | Unauthorised Personnel | Crownlight has put drones over the pyramid to look for me. It is flattering. Please get rid of four of them. | I have the parts from two. I am going to make something that would really upset them.
tezca | slay | lair|golem|The Unpaid Statue | The Unpaid Statue | I made a guardian for a banker, and he never paid. So it left him. Now it lives at {p}, and it does not like anyone in a suit. Or a tie. Or a scarf, last week. | I found his bank card in its hand. I am going to regard that as payment.
tezca | bring | gemdust 6, iron 2 | Smart Glass | I can make a window that shows you what the room looked like yesterday. I need six gem dust and two iron, and a quiet afternoon. | Look. That is me, waiting for you. I look bored. I also look thinner.
xochi | visit | shrine ruin stones | Marigolds | Ten thousand marigolds, and no funerals. They will not keep. Leave some at {p}, at the ruin and at the stones. Somebody must be passing. | I went to look. Something had sat down beside each one. The grass was flat, and warm.
xochi | ask | itzel | Sleepless | My friend Yaretzi has not slept or eaten. She thinks that the lights are talking. Please just get her to eat a sandwich. | She ate it! She ate half. She told me the rest. I do not think I am going to sleep either. | Yaretzi has headphones on and a sandwich in front of her, untouched. \u201cThey do not stop to eat,\u201d she says. // They cannot. You can. Eat it for them. => She looks at the sandwich for a long time, and then eats it, very seriously, as if somebody were watching. // I heard it as well. You are not going mad. => Her face does something complicated. \u201cSay that again,\u201d she says, and she picks up the sandwich.
cuauh | kill | bandit 4 | Bad Losers | Four gangers lost a bet in my bar, and then they lost their tempers, and then I lost my windows. | New windows, better than the old ones. I should get robbed more often.
` },
// ===== Liathmore District =====
liathmore: { lvl: 6, lines: `
brigid | photo | ruin tower|the electrics | Nothing Ever Burns | Nine hundred years and not one electrical fire. I want to look inside a junction box. There is one at {p}, and one at the tower. Take the cover off, take the picture, and put the cover back. | There are no fuses. There is a handprint, on the inside of the cover. I have been a fire officer for thirty years, and I do not have a form for that.
brigid | hold | ruin|wisp satyr satyr wildhunt|the fire engine | Rural Callout | Engine Two has broken down at {p} with a full crew, and the hills have noticed. Keep them company until the tow truck comes. | Everyone home, and nobody dancing. The tow truck driver wants to know if you are single.
brigid | plant | camp|the fireworks store|bandit | Fireworks Night | Somebody at {p} is selling fireworks that explode in the shop. I would sooner they all exploded at once, with nobody near them, tonight, at nine. I may have sold tickets. | Best display in years! Four thousand people. I have cleared the pension fund\u2019s debts.
fergus | kill | cusith 3 | Milk Round | Three great green dogs have been following my milk van. They do not want the milk. They want the van. I think they like the music. | It is peaceful. I miss them a bit. I have left the music on.
fergus | ask | nuala | Fair Folk, Fair Trial | The fair folk have borrowed my best cow, and they say it was a gift. The Chief Justice understands them. She may even be one. Ask her what I should do. | It worked! She is back, and she can count to nine. I do not know what to do with a cow that can count. | Chief Justice Sweeney closes her eyes. \u201cDid he say the words \u2018help yourself\u2019 at any point? Think very carefully.\u201d // He says it to everyone. He is Eamon. => \u201cThen it was a gift, and by law he is owed one in return, of equal nuisance. Tell him to go to the hill and ask for their best musician.\u201d // No. He said \u201chelp yourself to a biscuit\u201d. => \u201cA biscuit.\u201d Something behind the wall groans. \u201cThen they have one hour to return a cow, or produce a biscuit the size of one.\u201d
fergus | rush | aine|four churns of ice cream | The Van in Question | The freezer has gone, and Siobhan has a wedding tonight. Four churns. The van drives itself downhill. That is not a feature. | Still solid. How fast were you going? No. Do not tell me. Not with the band listening.
niamh | fetch | ruin|the master tape | The Lost Album | I recorded an album in one night, in a house that is not there any more. The tape is at {p}. I have never heard it. Everyone who has says that they cannot describe it. | It is forty minutes of me crying, and it is the best thing I have ever done. I am going to call it \u201cThursday\u201d.
niamh | hack | tower|the streaming royalties | Royalties | Nine million plays. I got four credits. The rest went into a box at {p}. Would you mind? | Four credits a play. That seems fair. I have paid the band, and they are frightening everybody by being happy.
niamh | slay | lair|banshee|The Backing Singer | Backing Vocals | My backing singer was a banshee. It was amazing, for one tour. Then she started singing the names of people in the front row. She is at {p}. | I have dedicated the new one to her. No names in it.
nuala | visit | stones shrine ruin | Boundary Dispute | A developer says the hill has moved four metres to the left since the survey. It has. It does that. Walk to {p}, the shrine and the ruin, and tell me where they are today. | Good. It has gone round behind the developer. I will rule in its favour, then.
nuala | slay | shrine|leshen|The Unlicensed Planner | Planning Objection | Something in the woods at {p} has objected to the new flats, eleven times, in person. Six builders. I do have sympathy, but there is a procedure. | The flats will be somewhere else. It had a point. It simply should not have made it with builders.
goibniu | bring | steel 3, silver 1 | Invoice | Three steel and one silver. I am making a sign for the shop that says \u201cno\u201d in six languages. | It is beautiful. A fellow came in, read it and left. It works!
aine | kill | satyr 3 | Noise Complaint | Three satyrs have set up a sound system in the woods, and it is better than mine. That is unforgivable. | I have their speakers. Come on Friday. Bring earplugs, and somebody you like.
aine | photo | camp|the health inspector\u2019s real job | The Inspector | The health inspector has failed me nine times. He also seems to own a pub. He meets somebody at {p} on Mondays. It is Monday. | He is wearing an apron with the other pub\u2019s name on it. Oh, this is going up behind the bar. Life size.
fiadh | hold | shrine|bandit marauder bandit gunner|the oldest tree | Last Tree Standing | A crew is coming to {p} tonight with chainsaws and a permit that the ink has not dried on. The tree is four thousand years old. It could use a friend. | They left their saws. I have hung them in the branches. It looks pleased. You can tell, if you wait.
fiadh | bring | mistletoe 2, rowan 2 | Sap | The old trees have something wrong with them, on the side that faces the power line. Two mistletoe, two rowan. I am going to try a bandage. | They are leaning away from it now. All of them. The whole wood is leaning.
` },
// ===== Harrowmere and its neighbours =====
harrowmere: { lvl: 1, lines: `
osric | kill | bandit 3 | Last Orders | Three lads drank until closing, took the till and are still sitting on the wall outside, because they cannot remember where they live. Go and remind them. | They live a long way away. I see. Thank you. This one is on the house.
osric | photo | ruin|the name on the wall | Return to Sender | That sack of old mail in my cellar. Every letter is addressed to the same house, and the house has been gone for centuries. It stood at {p}. See if there is still a name on it. | A crest, and a gap where the name was. I have seen that crest. I had to colour it in at school. You had better take these letters. I think they are yours.
osric | slay | camp|bandit|Haskel the Loud | Karaoke | Haskel robbed my quiz night with a shotgun, and took the questions. We were on the final round! He is at {p}. | It was \u201cwhich district has the most bridges\u201d. We will never agree on it. Thank you all the same.
hollis | kill | boar 3 | Forty Storeys Up | Boars. On my roof. They came up in the freight lift, and I have no idea who pressed the button. | Barley saved, lift locked. It was the smallest one. I have seen the footage.
hollis | fix | tower|the irrigation pump | Pressure Drop | My tomatoes are dying. The pump that feeds nine roofs is at {p}, and the council says that it does not exist. Fix it, please, whatever it is. | Water! It is even hot. Why is it hot? Never mind. Tomatoes like it hot.
hollis | hack | camp|the developer\u2019s survey drone hub | Unused Air Rights | A developer has filed to build a helipad on top of my beans. His surveying drones run from {p}. Make them measure something else. | They have measured the Mayor\u2019s bathroom eleven times. The application has been withdrawn.
ilaya | bring | yarrow 3 | Free on Tuesdays | Tomorrow is Tuesday, and I am out of everything. Three yarrow from any empty lot, and I can keep the doors open. | Sixty-one patients. I ran out of chairs, not yarrow. Let me show you what else it does.
ilaya | rush | trader|a delivery for upstairs | House Call | The old man over the corner shop has run out of his heart tablets, and he is too proud to ring me. Give these to Moss. Quickly, please, and act as if it is nothing. | He took them with a biscuit and said that he was not ill. He is on his second biscuit. Good.
ilaya | kill | wisp 2 | Follow the Light | Two people have walked into the marsh this week, following a light on their phones. It was not on their phones. | It was a cold little thing, was it not? I hope that it was not a person. I have started to wonder.
trader | hold | ruin|bandit bandit banditarcher bandit|the delivery van | Milk Run | My van has broken down at {p}, with a month\u2019s stock in it, and word travels faster than a tow truck. Keep the vultures off. | Not a scratch, and the milk is still cold. I am giving you the family discount. It is a small family.
trader | hack | camp|the lottery machine | Lucky Numbers | A crew at {p} has got hold of the machine that prints scratch cards. My regulars have been scratching for years and have won one kettle. Make it fair. | Four winners before lunch! One of them won a kettle. She is furious.
smith | bring | iron 3, steel 1 | The Good Door | The shelter on Well Street wants a door that cannot be kicked in. Three iron, one steel, and I will do the hinges for love. | Somebody tried it last night. He has a broken foot. The door is fine.
smith | slay | camp|marauder|Snap-Lock Ivo | Recall | Ivo sells copies of my pistols. They go off in the holster. Three people are limping, and they are all angry with me. {p}. Go and issue the recall. | Two hundred of them. I am going to melt the lot and make a slide for the playground.
` },
ravensholm: { lvl: 2, lines: `
jarl | hack | tower|the school substation|collector | Eleven Polite Letters | I have stopped being polite. The substation under the school can be opened from a box at {p}. I want to know what is under my children. | A cable that goes down further than the building goes up. And small shoes, in a row, that do not belong to anyone at the school. I am closing the school today.
jarl | kill | gunner 3 | Rush Hour | Three gunmen are robbing the commuter buses. They have an app for it. It has very good reviews. | One star. \u201cDriver did not arrive.\u201d
hrafna | ask | jarl | Forecast | I have seen the Mayor\u2019s name on tomorrow\u2019s list. She does not believe in me. Make her stay at home. | She stayed at home, in a temper. A lift fell at the town hall at noon. There was nobody in it. | Mayor Falk is putting her coat on. \u201cIsolde says that I am going to die in a lift. Isolde also said that it would snow.\u201d // It is snowing, Mayor. => She looks out of the window. She takes her coat off again, slowly. // Then take the stairs, and prove her wrong. => \u201cFourteen floors?\u201d She thinks about it. \u201cI will work from home. For my knees. Not for Isolde.\u201d
hrafna | bring | wolfsbane 2, flyagaric 1 | Clear Skies | For a weather forecast I need a satellite. For the other kind I need two wolfsbane and a fly agaric. | Hm. I can see you in a very tall building, looking down, and somebody at the bottom looking up. It is the same face.
ulfrun | photo | shrine stones|something for the cover | Episode 212 | I need a picture of {p}, and then of the stones, that will make people stop scrolling. Last week we used my cat. | There is somebody standing behind the stones in this one. You did not see anyone? Best episode ever.
ulfrun | fetch | ruin|the interview tapes | The Man Who Rang In | A man rang my show in the spring. He said that he had thirty cousins dying in alphabetical order. He posted me tapes. The van was robbed at {p}. | He got as far as M. He says that there is a cousin at the end of the list who does not know yet. He sounds so worried about you.
eyvind | dash | lair|the lost child\u2019s inhaler | Off the Path | A school party is stuck at {p}, and one of them cannot breathe. The ambulance needs a road. You do not. | She is breathing. She has drawn you a picture. I think that you are the one with the wings.
eyvind | bring | pelt 4 | Lost and Found | The night shelter needs blankets that will last more than a week. Four pelts. | They fell asleep under them before I had finished cutting. I had to work round somebody\u2019s feet.
sigrid | slay | camp|marauder|Haki the Closer | Hostile Takeover | A man called Haki wants to buy my shop. He burned down the last two that said no. I have said no. {p}. | He left me his card. I am going to use it to level the workbench.
sigrid | bring | iron 3 | Horseshoes | A mounted police horse keeps kicking down my door to be shod. He only trusts me. Three iron, and hurry, he is looking at the window. | He left without paying. He always does. He is a very good horse.
` },
karumsahr: { lvl: 3, lines: `
ninsar | photo | camp|the white truck | No Manifest | One of those white trucks has stopped at {p}. They never stop. Take a picture of the back while it is open. | Rows of little glass jars, each with a name on it, and each one glowing a little. My driver says that one of them waved. I have told him to take the week off.
ninsar | dash | ruin|a tanker\u2019s brake code | Runaway | There is a tanker on the hill with no brakes, and the driver is holding it on the handbrake with both feet. This unlocks the emergency system at {p}. Please do not stop for anything. | It stopped a metre from the nursery. He is still holding the handbrake. We cannot get him to let go.
ninsar | kill | banditarcher 3 | Tyre Trouble | Somebody is shooting out my tyres, and their brother sells tyres. I respect it. Stop them. Three. | The brother has offered me a discount. I respect that as well.
meret | hack | tower|the prescription database | Repeat Prescription | Someone is prescribing sleeping pills to four thousand people who never asked for them, all on the same street. Find out who, from the box at {p}. | It is the electricity company. \u201cTo reduce reports of noise.\u201d I have stopped filling them. I have bought a lot of tea.
meret | bring | silphium 2 | Off Label | Two silphium. Do not look it up. | It is for my grandmother\u2019s soup. What did you think it was?
ishme | hack | ruin camp|a data cache | Finders Keepers | Two caches, no owner, one at {p} and one at the camp past it. Well, there is an owner. But they were careless, and I am a romantic. | Your name is in both of these. \u201cLast. Verify. Do not approach without Kyte.\u201d I am giving you this one for free, and I never do that.
ishme | steal | ninsar|a pass card | Social Engineering | Any fool can break a password. The best way through a door is somebody else\u2019s lunch break. Odette\u2019s pass, please. Crouch, and be charming in your head. | Lovely. I only want to use her canteen. It has a chef.
ishme | kill | hunterdrone 3 | Cease and Desist | I have been sent a legal letter by drone. By three drones. They have guns on them. It is quite a firm letter. | I have replied. I used the same drones.
tahir | rush | jarl|a finished waistcoat | Dressed to Survive | Mayor Falk speaks in public in a few minutes, and somebody in that crowd has a gun. This is the only waistcoat in the city that will stop it and still go with the shoes. | Fits perfectly. It has a dent in it now. She finished the speech.
tahir | bring | silk 3 | Black Tie | Three rolls of spider silk. A gentleman wants to be shot at a wedding, and he would like to look his best. | He was shot twice, and he danced afterwards. He is recommending me to everybody.
` },
millbrook: { lvl: 2, lines: `
corin | dash | ruin|the getaway part | Brake Test | I have fixed your brakes. No, I do not know whose brakes. Get to {p} on them before the clock runs out, and tell me if I am a genius. | You did not die! I am putting that on the sign.
corin | slay | camp|banditarcher|Deputy Brom | Protection | Brom says that my garage needs protection. He says it every month, with a bucket of petrol. He is at {p}. | I served nine years, and I was never that frightened of a man with a bucket. Thank you.
miller | kill | fenwolf 3 | The Bins | Three wolves are at the bins again. They only take the sourdough. It is very hard not to be flattered. | I have named a loaf after them.
miller | rush | corin|the night shift\u2019s breakfast | Hot Rolls | Marcus has worked through the night again. If these get there hot he will eat them. If they get there cold he will say \u201cin a minute\u201d. | Hot! I had four. Tell Gloria that I will marry her. She knows. Tell her again.
aldo | fix | stones ruin|the speed camera | Traffic Calming | Two of my speed cameras have stopped working, and nobody has complained, which is how I know. One is at {p}. | Nineteen complaints before lunch. Back to normal!
aldo | ask | miller | Zoning | Gloria\u2019s bakery is zoned as a library. I do not know how. I need her to become a bakery by Friday. | A bakery and library! There is a grant for that? There is a grant for that. | Gloria folds her arms. There is flour up to the elbows. \u201cI have been a library for thirty years,\u201d she says, \u201cand nobody has ever brought back a bun.\u201d // Keep both. Put up one shelf. => She thinks about it. \u201cCookery,\u201d she decides. \u201cAnd murders.\u201d // Libraries do not pay business rates, do they? => She puts a finger to her lips and gives you a bun.
` },
ashford: { lvl: 2, lines: `
ysolde | hold | camp|bandit bandit banditarcher bandit|the toll booth | The Troll Toll | A crew is coming to tax my bridge. My bridge already has a tax. It is me. Meet them at {p}, before they get here. | They paid the toll on the way home. I gave them a receipt.
ysolde | photo | lair|what is under the bridge | Underneath | Something under the bridge has started to leave me presents. Shoes, mostly. It goes home to {p}. Get a picture. I would like to know who I am thanking. | Oh, it is only a little one! Look at it with all those shoes. I am going to leave out a sandwich.
ewan | fetch | ruin|a prize-winning rod | The One That Got Away | My lucky rod was stolen by somebody I beat. He will be at {p}, feeling sorry for himself. | I caught a shopping trolley with my first cast. It was a personal best. The magic is still in it.
ewan | kill | kappa 2 | Catch and Release | Two kappa have been catching my fish, and measuring them, and posting the lengths. The lengths are lies. | I have measured theirs. Lies, all of it. I feel so much better.
ferrywoman | rush | ysolde|exact change | Exact Change | Yvonne is short of coins, and there is a coach party of a hundred and nine on the bridge, all paying with large notes. Hurry. I can hear them singing. | Coins! Thank all the gods. They were starting the second verse.
ferrywoman | hack | tower|the toll records | Frequent Traveller | A white truck has gone over my bridge every night for nine years, and it has never once paid. The records are in the box at {p}. Send them a bill. | They paid it. All nine years, in one go, no questions. Nobody does that. Now I am worried.
` },
saltmere: { lvl: 2, lines: `
nikolai | fix | ruin|the fog horn | Fog Horn | The horn at {p} has gone, and there is fog coming in as thick as soup. I can shout, but I have only got the one voice. | Did you hear it? Every boat turned at once. Like cows. Beautiful.
nikolai | kill | rusalka 2 | Net Loss | Two ladies have been sitting in my nets. They say that it is like a hammock. My nets are not a hammock. | I have hung up a real hammock. Just in case there are more.
salter | bring | waterlily 1, yarrow 1 | Soup of the Day | One lily, one yarrow. It is salt soup. It has always been salt soup. I just want it to have a friend. | It tastes of salt, and something else! People are asking me what it is. I have said \u201chope\u201d.
salter | photo | ruin|the gas leak | Gas Leak | They said that the house at {p} blew up because of a gas leak. That house was all electric. I took them soup every Thursday. | One gold sticker, and a brand new meter on a house that is not there. He was a lovely lad. He was always asking about his family tree.
pip | fetch | lair|Pixel\u2019s seventh drone | Number Seven | My seventh drone crashed at {p}, and it was still filming, and I am not supposed to say what. Please get it. I will show you, but you cannot tell my mum. | That is a man with a clipboard. He is changing the pipe. And then he looks up. He looks right at it. Can I stay at my aunt\u2019s tonight?
pip | hack | camp|a gang\u2019s drone | Number Eight | A gang at {p} has got a really, really good drone. I do not want you to steal it. I want you to ask it if it wants to come and live with me. | It does! It is called Gary now. Gary has a gun. I have taped over the gun.
` },
whitecairn: { lvl: 3, lines: `
ulla | visit | shrine ruin | Stone with No Name | Thirty-one headstones this year, from one family, and nobody came to any of the funerals except one old lady. Then I made hers. I made a spare, too. She had ordered it. Go to {p} and the ruin, and read what is on the others. | \u201cNot an accident.\u201d On every one, under the ivy. She had me carve it where nobody would look. Hers says \u201cAsk Ines\u201d. The spare is blank. I hope that it stays blank.
ulla | slay | ruin|necromancer|The Headhunter | Recruitment | A man at {p} is digging people up to offer them jobs. The dead do not ask for holidays. He has a very good brochure. | They have all gone back to bed. One of them wanted to know about the pension.
herdsman | kill | goldenlion 1 | Influencer | One of my goats has gone viral for fighting a lion. It was a lucky punch. The lion has come back. | The goat is taking the credit. She is doing interviews.
herdsman | dash | tower|the vet\u2019s medicine | Kidding | One of the goats is giving birth, and it is going badly. The vet has left the medicine at the box at {p}. Go, please. She has a podcast tomorrow. | Triplets! She is recording already. You are the guest.
cairnwife | rush | hrafna|a hot water bottle | Cold Reading | Isolde has seen so much that she has got cold, and it will not go. This is hot. It has to be hot when it gets there. | Oh. Oh, that is better. Tell Agnes thank you. Tell her to buy new batteries, too. She will know when.
cairnwife | hack | tower|the weather station | Wrong Kind of Snow | The weather station at {p} keeps saying \u201cfine and dry\u201d. I have sold no umbrellas since spring, and I have eleven hundred umbrellas. | \u201cHeavy rain, possible frogs.\u201d Sold out by four! There were even a few frogs.
` },
// ===== the smaller suburbs =====
isvik: { lvl: 11, lines: `
isvik_inn | fix | ruin|the ice hotel\u2019s cooling plant | Melting Point | The cooling has failed. It is minus nine outside and I am losing the honeymoon suite. The plant is at {p}. | Everything is frozen again, including the honeymooners. They say it was romantic.
isvik_inn | kill | rimetroll 2 | Do Not Disturb | Two trolls have checked in. They eat the room. Then they ask for another room. | Checked out. I have kept their deposit. It is a sheep.
` },
bergholm: { lvl: 10, lines: `
berg_inn | hold | camp|marauder gunner bandit enforcer|the stranded trucks | Snowed In | Nine trucks are stuck at {p}, and the crews know it. Keep the drivers company until the plough gets there. | Nine drivers, nine breakfasts. One of them cried into his eggs. It is that sort of place.
berg_inn | hack | tower|the road signs | Diversion | Somebody has changed the signs so that every truck goes to their motel. I want them changed back. Then I want theirs to point at the sea. | Two hundred trucks at the seaside! They are having a lovely time.
` },
ulfstead: { lvl: 5, lines: `
ulf_inn | photo | camp|the stolen motorbikes | Checkout Time | A crew stayed a week and rode off on my guests\u2019 bikes. They are at {p}, polishing them. Get me the plates. | All six plates. The wardens actually went. I nearly fainted.
ulf_inn | dash | shrine|a wedding ring | Cold Feet | The groom is at {p}, and his ring is here, in the soap dish. The music has started. | They stretched out the hymn to eleven verses. Everybody there knows it now.
` },
sigrholm: { lvl: 4, lines: `
sigr_inn | visit | stones ruin | Old Comrades | We toast the ones who did not come back, at the place where it happened. None of us can manage the hill now. Would you go to {p}, and then to the ruin, and raise a glass? | You did it out loud? Good. They would have shouted something rude back. You would not have heard. I did.
sigr_inn | slay | camp|marauder|Corporal Punishment | Stolen Valour | A man at {p} wears our medals and sells our war stories. In his version, he won it. On his own. | I have the medals. I will read you the real names. Sit down. It takes a while.
` },
rusalkin: { lvl: 7, lines: `
rus_inn | kill | rusalka 3 | Hostel Reviews | \u201cLovely view, friendly staff, drowned.\u201d I cannot have reviews like that. Three of them, in the shallows. | Four stars! \u201cNobody drowned.\u201d I am having it printed.
rus_inn | rush | mire_inn|a crate of candles | Candle Power | Tom at the Unplugged has run out of candles, and he will not have a lamp in the house. After last night I have started to see why. Get these to him before dark. | Just in time. It gets very dark here. It is supposed to. Would you like to sit for a minute?
` },
mirecross: { lvl: 6, lines: `
mire_inn | photo | tower|the new pylon | Unplugged | They have put up a pylon without asking, and it is aimed at my house. Get me a picture of {p}. I have a planning meeting, and a very big envelope. | It has got a face. No? Turn it sideways. There. The committee is going to love this.
mire_inn | plant | tower|the pylon\u2019s footing|collector | Very Unplugged | The committee did not love it. So. Go to {p}. I will be playing the accordion all evening, loudly, in front of witnesses. | What a terrible accident. I played eleven encores. Nobody has forgiven me.
` },
kirinosato: { lvl: 10, lines: `
kiri_inn | ask | kiri_old | The Other Basket | Coach Genji has been in the hot spring for nine days. He says that he is thinking. The other guests are getting nervous. | He is out! He looks like a walnut. He says you are very wise, or very rude. | Coach Genji is the colour of a boiled prawn. \u201cI am waiting for an answer,\u201d he says. // What was the question? => His mouth opens, and stays open. \u201cI have no idea,\u201d he says at last, and begins to laugh so hard that the water moves. // The answer is lunch. => He considers this for some time. \u201cYes,\u201d he says, with great respect. \u201cYes, I believe it is.\u201d
kiri_inn | kill | tengu 3 | Phone Basket | Tengu have stolen the phone basket. Forty phones. They are ringing people\u2019s mothers. | All forty. Some of the mothers have asked if the nice young tengu can ring again.
` },
tsukimura: { lvl: 9, lines: `
tsuki_inn | fix | shrine tower|a lantern projector | Lantern Festival | Two of my projectors are dark, and the festival is tonight. One is at {p}, and one is at the tower. They run on oil, not on the mains. My grandmother insisted. | Every lantern lit, and not one humming. Look at people\u2019s faces. They do not know why they feel so well.
tsuki_inn | hold | shrine|collector gunner collector hunterdrone|the dark hour | The Dark Hour | Once a month we switch the whole village off. Tonight Crownlight is sending someone to switch it back on. Stand at {p}. One hour of dark is all we ask. | We had our hour. Did you see them, going up? Like breath. There were so many of them this time.
` },
permedjet: { lvl: 7, lines: `
per_inn | hack | ruin|the water meter | By the Glass | Somebody has put a meter on the well. The well! It reports to a box at {p}. Tell the box that we have all moved away. | We do not exist! The water tastes better already.
per_inn | slay | lair|lamia|The Pool Attendant | Pool Rules | No running, no diving, and no eating the guests. She has broken two of those. She lives at {p}. | I have put up a sign. It says \u201cno lamia\u201d. I feel bad about it, but only a little.
` },
wadianqa: { lvl: 5, lines: `
wadi_inn | dash | ruin|a trucker\u2019s logbook | Tachograph | He has driven for nineteen hours. The inspector is waiting at {p}, and the logbook that says nine is here. I do not approve. He has four children. Go. | He slept for two days afterwards. I took his keys. I am keeping them until Thursday.
wadi_inn | kill | harpy 3 | Early Checkout | Harpies have been taking guests off the balcony. They were in the good rooms! | I am going to put up nets. And I am going to charge extra for the nets.
` },
dunbreac: { lvl: 7, lines: `
dun_inn | steal | dun_old|the secret ingredient | Secret Ingredient | Cathal has put something in my beer. I want to know what. He keeps it in a pouch on his belt. Crouch, and be careful, he hears grass grow. | It is only honey! All that whispering, and it is honey. I will not tell him that I know.
dun_inn | fetch | ruin|the dog\u2019s other ball | The Other Ball | My dog has two balls. One is at {p}. He will not eat, he will not sleep and he will not stop looking at me. I am begging you. | Look at him. Look at that! I have been married twice, and nobody has ever been that pleased to see me.
` },
glenmorra: { lvl: 7, lines: `
glen_inn | rush | dun_inn|a drum kit, slightly on fire | The Support Act | The band are at Tully\u2019s, and their drums are here. Some of the drums are on fire. That is part of the act, but not yet. | Still burning. Perfect. You are a professional.
glen_inn | kill | satyr 3 | Rival Venue | Three satyrs have opened a club in the wood. Free entry. Nobody has come out since Thursday. | They all came home with sore feet and no idea what year it is. I had to tell them. They took it quite well.
` },
coyolcan: { lvl: 6, lines: `
coy_inn | bring | silphium 1, marigold 2 | Hot Chocolate | Two marigold and one silphium. It is for a chocolate that makes you ring your mother. | Nobody has left. They are all on the phone. There is not a dry eye in the place.
coy_inn | slay | camp|marauder|The Bean Baron | Fair Trade | The Baron buys cocoa for nothing, by standing next to people\u2019s children while he bargains. He is at {p}. | The growers have set their own price. It is outrageous. I am paying it.
` },
itzmalli: { lvl: 9, lines: `
itz_inn | photo | lair|the jaguar | Night Vision | There is a jaguar at {p} that has not cast a shadow since the summer. I blow glass. I would like to blow one exactly like it. Get me a picture. | Look. The shadow is there, but it is sitting down. It is waiting for something. I am going to blow it just like that.
itz_inn | bring | gemdust 6 | Glass Houses | Six gem dust. I am making a window for somebody who cannot go outside. | She can see the sea in it. There is no sea here. I do not ask what my windows do.
` },
ratnadvipa: { lvl: 8, lines: `
ratna_inn | scan | lair shrine|the reef | School Trip | I take thirty children diving on Friday. Something new has been moving on the reef. Scan at {p}, and by the shrine, so that I know what to tell their parents. | A very large, very old turtle. It is asleep. I am going to tell the parents \u201ceducational\u201d.
ratna_inn | kill | kappa 3 | Deep End | Kappa in the training pool. Three of them, with goggles. Those are my goggles. | I have my goggles back. They had adjusted the straps. They fit better now.
` },
jalakund: { lvl: 9, lines: `
jala_inn | hold | ruin|bandit marauder gunner bandit|the last wooden boat | Seaworthy | A marina wants the old yard at {p}. Tonight somebody is coming to help them decide. There is one boat still on the slip. My father started it. | We launched it this morning. It floats! I never told my father that I was not sure.
jala_inn | rush | jala_old|a very fresh fish | Fresh | Sister Uma blesses the first fish of the season, and it has to be alive when she does it. It is in this bucket. It is angry. Go. | Blessed, and released. It bit me. That is good luck. I am almost sure that is good luck.
` },
};

// ---------- build ----------
const regionOf = t => regionKeyAt(TOWNS[t].x, TOWNS[t].z);
const near = {}; // region -> kind -> places, nearest the town first
function placesFor(town, kind) {
  const R = regionOf(town), T = TOWNS[town], key = town + ':' + kind;
  return near[key] ??= POIS.filter(p => p.region === R && p.kind === kind && !p.landmark && PLACES[p.id])
    .sort((a, b) => Math.hypot(a.x - T.x, a.z - T.z) - Math.hypot(b.x - T.x, b.z - T.z));
}
const used = {};
function pick(town, kind, avoid = []) {
  let L = placesFor(town, kind); if (!L.length) L = placesFor(town, 'ruin'); if (!L.length) L = placesFor(town, 'camp');
  const k = town + ':' + kind; let i = used[k] ?? 0, p; do { p = L[i % L.length]; i++; } while (avoid.includes(p.id) && i < (used[k] ?? 0) + L.length);
  used[k] = i; return p;
}
function dungeonFor(town) {
  const R = regionOf(town), L = Object.entries(DUNGEONS).filter(([k, d]) => d.generic && POIS.find(p => p.id === d.place)?.region === R).map(([k]) => k);
  const k = town + ':dun', i = used[k] ?? 0; used[k] = i + 1; return L[i % L.length];
}
const SKILLS = { kill: ['blade', 'firearm', 'blunt', 'archery', 'block'], slay: ['blade', 'heavy', 'firearm', 'athletics', 'sneak'], clear: ['heavy', 'light', 'lock', 'resto', 'survival'], fetch: ['sneak', 'lock', 'athletics'], visit: ['athletics', 'survival', 'myst'], bring: ['alchemy', 'survival', 'smithing', 'crafting', 'transmute'], steal: ['lock', 'sneak'], hack: ['hack', 'techno'], photo: ['sneak', 'survival'], scan: ['techno', 'myst'], fix: ['smithing', 'crafting'], plant: ['demo', 'athletics'], rush: ['drive', 'athletics', 'grapple'], hold: ['block', 'heavy', 'firearm', 'leadership'], ask: ['speech', 'leadership'] };
const GEAR = [['weapon', null], ['helmet', null], ['boots', null], ['greaves', null], ['chest', null], ['ring', null], ['amulet', null], ['cape', null]];
let seq = 0;
export const EXTRA_COUNT = { before: QUESTS.length };
for (const [town, { lvl, lines }] of Object.entries(BOOK)) {
  const R = REGIONS.find(r => r.key === regionOf(town)), byGiver = {};
  for (const raw of lines.trim().split('\n')) {
    const f = raw.split(' | ').map(s => s.trim()); if (f[1] === 'slay' && f.length === 5) f.splice(3, 0, f[2].split('|')[2]); // a named foe is its own title
    const [giver, act, arg, title, text, done, opts] = f, site = ['hack', 'photo', 'scan', 'fix', 'plant'].includes(act), kind = site ? 'site' : act === 'dash' ? 'rush' : act;
    const mine = (byGiver[giver] ??= []), i = mine.length, id = `y_${town}_${giver}_${i}`;
    const q = { id, giver, title, kind, text, done, side: 1 };
    const L = Math.round(lvl + i * 1.2); if (L > 1) q.needLvl = L;
    let p = null;
    if (kind === 'kill') { const [t, n] = arg.split(' '); q.target = t; q.n = +n; q.region = R.key; }
    else if (kind === 'slay') { const [pk, foe, name] = arg.split('|'); p = pick(town, pk); q.place = p.id; q.foe = [foe, name]; }
    else if (kind === 'fetch') { const [pk, item] = arg.split('|'); p = pick(town, pk); q.place = p.id; q.item = item; }
    else if (kind === 'visit') { const got = []; for (const pk of arg.split(' ')) got.push(pick(town, pk, got.map(g => g.id))); p = got[0]; q.places = [...new Set(got.map(g => g.id))]; }
    else if (kind === 'clear') { q.dungeon = arg === 'dungeon' ? dungeonFor(town) : arg; q.item = 'proof of the deed'; }
    else if (kind === 'bring') { q.need = Object.fromEntries(arg.split(',').map(s => s.trim().split(' ')).map(([k, n]) => [k, +n])); }
    else if (kind === 'steal') { const [who, item] = arg.split('|'); q.from = who; q.item = item; }
    else if (act === 'rush') { const [who, item] = arg.split('|'); q.to = who; q.item = item; }
    else if (act === 'dash') { const [pk, item] = arg.split('|'); p = pick(town, pk); q.place = p.id; q.item = item; }
    else if (kind === 'ask') { q.to = arg; const [say, ...a] = opts.split(' // '); q.say = say; q.picks = a.map(x => x.split(' => ')); }
    else if (kind === 'hold') { const [pk, foes, what] = arg.split('|'), F = foes.split(' '); p = pick(town, pk); q.place = p.id; q.what = what; q.waves = [F.slice(0, 2), F.slice(2), [F[0], ...F.slice(2)]]; }
    else if (site) { const [pks, what, guards] = arg.split('|'), got = []; for (const pk of pks.split(' ')) got.push(pick(town, pk, got.map(g => g.id))); p = got[0]; q.verb = act; q.places = [...new Set(got.map(g => g.id))]; q.what = what; if (guards) q.guards = guards.split(' '); }
    const sub = s => s.replace(/\{p\}/g, p ? PLACES[p.id].name : 'the place').replace(/\{d\}/g, q.dungeon ? DUNGEONS[q.dungeon].name : '').replace(/\{r\}/g, R.name);
    q.text = sub(q.text); q.done = sub(q.done);
    if (i >= 2) q.after = mine[i - 2].id; // two threads per person, each opening the next
    const gold = Math.round((50 + q.needLvl * 18 || 70) * ({ kill: 1, slay: 1.4, clear: 1.6, fetch: 1.1, visit: 0.9, bring: 0.8, steal: 1, hack: 1.1, photo: 0.9, scan: 0.9, fix: 0.9, plant: 1.2, rush: 1, dash: 1, hold: 1.5, ask: 0.8 }[act]) / 5) * 5;
    const r = { gold }, s = seq++ % 6, sk = SKILLS[act] ?? SKILLS.rush;
    if (s === 0) r.pots = { hp: 2 }; else if (s === 1) r.train = [sk[seq % sk.length], 5]; else if (s === 2) r.gearOf = GEAR[seq % GEAR.length]; else if (s === 3) r.jewel = 1; else if (s === 4) r.mats = { soul: 2 }; else r.pots = { mp: 2, hp: 1 };
    if (kind === 'bring') r.learn = Object.keys(q.need).filter(k => !['gemdust', 'pelt', 'fang', 'bone', 'horn', 'scale', 'silk', 'feather', 'ecto', 'linen', 'ember', 'clay', 'wood', 'venom', 'soul', 'iron', 'steel', 'silver', 'orichalcum', 'adamant', 'brassheart'].includes(k)).slice(0, 2);
    if (r.learn && !r.learn.length) delete r.learn;
    q.reward = r; mine.push(q); QUESTS.push(q);
  }
}
EXTRA_COUNT.after = QUESTS.length;
// Dec 26: a quest from a townsperson stays near home. Guild and main quests may still send you anywhere; any other quest
// whose place lies more than QMAX from the giver's town is moved to the nearest fitting place in that region, and its text
// follows. (Kill quests get a local pack of their quarry in game.js.) Deterministic, so a quest in a save points the same way.
{ const QMAX = 450, at = id => { const n = NPCS.find(x => x.id === id); return n && TOWNS[n.town]; }, P_ = id => POIS.find(p => p.id === id);
  const dist = (T, p) => Math.hypot(p.x - T.x, p.z - T.z), taken = new Set();
  for (const q of QUESTS) if (!q.guild && !q.main) for (const id of [q.place, q.dungeon && DUNGEONS[q.dungeon]?.place, ...(q.places || [])]) if (id) taken.add(id);
  const nearest = (T, ok, avoid) => nearest0(T, ok, avoid) || nearest0(T, ok, new Set()) || nearest0(T, ok, avoid, 0, 650) || nearest0(T, ok, new Set(), 0, 650);
  const nearest0 = (T, ok, avoid, any, lim = QMAX) => { let best = null, bd = lim; const R = regionKeyAt(T.x, T.z); for (const p of POIS) { if (!PLACES[p.id] || p.landmark || (!any && p.region !== R) || avoid.has(p.id) || !ok(p)) continue; const d = dist(T, p); if (d < bd) { bd = d; best = p; } } return best; };
  for (const q of QUESTS) { if (q.guild || q.main ) continue; const T = at(q.giver); if (!T) continue;
    const rename = (a, b) => { if (!a || !b || a === b) return; for (const f of ['text', 'done', 'title']) if (typeof q[f] === 'string') q[f] = q[f].split(a).join(b); };
    if (['slay', 'fetch', 'hold', 'rush'].includes(q.kind) && q.place && P_(q.place) && dist(T, P_(q.place)) > QMAX) { const o = P_(q.place), n = nearest(T, p => p.kind === o.kind, taken) || nearest(T, p => ['camp', 'ruin', 'lair'].includes(p.kind), taken);
      if (n) { taken.add(n.id); rename(PLACES[o.id].name, PLACES[n.id].name); q.place = n.id; } }
    if ((q.kind === 'visit' || q.kind === 'site') && q.places) q.places = q.places.map(id => { const o = P_(id); if (!o || dist(T, o) <= QMAX) return id; const n = nearest(T, p => p.kind === o.kind, new Set([...taken, ...q.places])) || nearest(T, p => !['dungeon'].includes(p.kind), new Set([...taken, ...q.places]));
      if (!n) return id; taken.add(n.id); rename(PLACES[o.id].name, PLACES[n.id].name); return n.id; }).filter((p, i, a) => a.indexOf(p) === i);
    if (q.kind === 'clear' && q.dungeon && DUNGEONS[q.dungeon]) { const o = P_(DUNGEONS[q.dungeon].place); if (o && dist(T, o) > QMAX) {
      const ok = new Set(Object.entries(DUNGEONS).filter(([, d]) => d.generic).map(([, d]) => d.place)); let n = nearest(T, p => ok.has(p.id), new Set());
      if (!n) { let bd = dist(T, o) * 0.8; for (const p of POIS) if (ok.has(p.id) && PLACES[p.id] && dist(T, p) < bd) { bd = dist(T, p); n = p; } }
      if (n) { const nk = Object.keys(DUNGEONS).find(k => DUNGEONS[k].place === n.id && DUNGEONS[k].generic); rename(DUNGEONS[q.dungeon].name, DUNGEONS[nk].name); rename(PLACES[o.id]?.name, PLACES[n.id]?.name); q.dungeon = nk; } } } } }
