// The people of The Hollow Crown II: who they are, what they do for a living and what they know. Ids, places in town and
// shops are laid out in towns.js, content.js and quests2.js; this file gives each of them a name, a voice and a trade.
// One line each: id | name, job | greeting | topic > what they say || topic > what they say
const PEOPLE = `
trader | Moss Adeyemi, corner shop | Medkits, magazines, matches, milk. If it keeps you alive until morning, it is on a shelf in here somewhere. | the power bill > Eleven years in this shop and the lights have not flickered once. Not in storms, not in the flood. You would think that was a good thing. My grandmother used to unplug everything at night and say sorry to the socket.
smith | Billie Rusk, fabricator | The fabricator does metal, guns and refits. The workbench does bows, soft armor, rings and capes. Bring me scrap and I will make you something with an opinion. | better metal > Iron and steel off any wreck. Silver for the dead. Orichalcum conducts magic better than copper conducts anything. Past that you are into meteoric, and past that you are into arguments with physics. Your level and your Metalworking both have to be up to it. || matching sets > Wear a helmet, chest, greaves and boots of one metal and their fields join up. You will feel it click.
ilaya | Dr. Farah Quill, street pharmacist | Free clinic on Tuesdays. The rest of the week I sell things to people who can pay, so that Tuesday can happen. | mixing > Every plant carries four effects. Taste one and you learn the first. Two that share an effect will lend it to a mix. Share a poison and you have a blade coating instead. || where things grow > Yarrow, silphium and marigold in any empty lot. Wolfsbane and mistletoe in the woods by the rail cutting. Lotus at the water’s edge. The expensive ones are up in the north. Asphodel grows wherever the city buried people and forgot.
osric | Len Harker, landlord of the Dead Letter | Pints, pies and gossip. The first two cost credits. | the pub’s name > This was a post office. When it closed there was one sack of mail nobody could deliver, all to the same family, going back about nine hundred years. It is still in the cellar. I have never had the nerve. || the accidents > Have you noticed the obituaries lately? A lift in Ravensholm. A gas leak in Saltmere. My wife does the crossword on the same page. She says it is always the same surname, one generation back.
hollis | Beatriz Oakes, rooftop farmer | Mind the planters. Forty storeys up and I still get slugs. | the farm > I feed nine hundred people off this roof. The developers call it unused air rights.
jarl | Mayor Edda Falk of Ravensholm | Speak. The office is warm and my diary is not. | Ravensholm > We were a company town for the railway, then a company town for the grid. Now we are just a town. It suits us. || Crownlight > They pay for our school, our clinic and our football club. I have asked them eleven times to show me what is in the substation under the school. Eleven very polite letters.
hrafna | Isolde Wren, forecaster | I do weather, markets and deaths. The weather is hardest. | forecasting > Put your name in a list with a hundred others and I can tell you which will be crossed off first. I did it for an insurance man last spring. Thirty-two names. I should have asked what the list was for.
ulfrun | Freya Lindqvist, host of Dead Air | You are listening to Dead Air. Well, you are standing in it. | the show > Unsolved deaths, unexplained noises, unanswered letters to the electricity company. Two million downloads. Crownlight has bought every advert slot for a year and never once sent me an advert. That is how you tell someone to be quiet when you are polite. || the hero > The Hero of the Hollow Crown. Three thousand years of statues and not one with a name on it. I looked for the name. Somebody had it removed. Not chiselled off in anger, either. Removed by court order.
eyvind | Joss Hawthorn, outfitter | Bows, boots and rope. Everything I sell works when the battery does not. | going quiet > Kill the lights, get off the road, walk on the grass. Ninety percent of not being shot is footwear.
sigrid | Hanne Brandt, armourer | Axes are honest. Guns are for people who are late. | troll plate > Bring me a troll’s heart and I will show you plate that heals its own dents.
ninsar | Odette Marchetti, freight boss | Nine hundred trucks a day go through this yard, and I know what is in eight hundred and ninety of them. | the other ten > White trucks, gold stripe, no manifest. Crownlight. They come from the hospitals. They come in heavy and they leave light, and the drivers are paid not to talk to anyone. My drivers buy them coffee anyway.
meret | Soraya Vance, pharmacist | Something for sleep, or something for staying awake? | bad sleep > Half this street dreams the same dream. A lit room, a long queue, somebody reading names. I prescribe less coffee. I have started having it too.
ishme | Cass Nimmo, data broker | I do not steal data. I find it wandering about and give it a home. | the hero’s file > You want something odd? Search the city register for the Hero of the Hollow Crown and you get one result. It is a land lease. It is still active. The rent is one name a year. || privacy > Everyone in Aurenth is worth about four credits to me. You, though. Someone has a standing order out on your file for ninety thousand.
tahir | Idris Vale, tailor of soft armour | Suits that stop bullets and rings that stop arguments. | the fit > A ballistic weave has to move with you. If it does not, you are only wearing a very expensive target.
highjarl | Mayor Britta Stormgard of Jarnvik | I was a welder for thirty years. I can still tell when something is about to crack. What do you need? | Jarnvik > Steel, ships and strikes. This bay has stopped the city three times and it will do it again if it has to. || the linesmen > The people who climb the pylons. Best union in Aurenth. Forty of them opened the wrong cabinet last month and Crownlight has not let them come home since.
thyra | Captain Sunniva Dahl, Ironside Response | If you hear screaming, we are already late. Can you lift a door? | Ironside > We started as a dock fire brigade. Then the fires started having teeth. Now we do trolls, floods, gas and gangs. Nobody funds us, so everybody does: a credit a week from every household on the coast.
bersi | Magnus Oke, shipyard fabricator | Ship steel. Thicker than it needs to be, like me. 
ragna | Petra Lund, landlady of the Dry Dock | Kitchen closes at ten. Fights close when I say so. | news > There are strikers camped outside Depot Nine and soldiers inside it. Only they are not soldiers. They have electricity bills printed on their vans.
skuli | Piet Aldous, rune engraver | A rune is a line of code that never needed a machine to run it.
haldor | Director Hakon Frost of Kaldheim | Welcome to the coldest server room in the world. Please do not touch the glacier. | the servers > Nine districts keep their memory in our ice: bank records, wedding photos, every message anyone ever sent. It is cheap to cool. One vault is not ours. Crownlight leases it, and it is the only one that is warm. || Ymir > The core samples come up with marrow in them. We put that in the brochure. Tourists love it.
frida | Noor Lindholm, cold-weather supplier | Fur, fleece and heat packs. Dying of cold is a failure of shopping.
orm | Stellan Berg, cryo-smith | Quench it in glacier melt and it holds an edge until your grandchildren are bored of it.
mathra | Mayor Danika Morozova of Brannoc | Mind the causeway. The water is deeper than it looks, and it looks back. | Brannoc > The city drains to us. Every storm, every flush, every body. We used to bury ninety a year here. Now nobody is ever sent to us at all. I run a cemetery district with no funerals. Ask yourself where they go. || the pumps > Six pumps keep this district dry. Pump Six has started singing.
ammet | Judge Meryt Sa of the Quiet Office | Sit down. Everyone does eventually. | the Quiet Office > Some people cannot be tried. They own the court, or the building the court is in. We hear those cases at night. We are very careful, there is no appeal, and we have never once been wrong. I lose sleep over that last part.
dervla | Aoife Fenn, bog chemist | Things that grow only where the dead lie down. I am having trouble with supply.
cormac | Oskar Bell, night porter at the Causeway Hotel | Dry rooms, mostly. The third floor is a pool now.
ferry | Yusra Nakhla, pump engineer | Forty years on these pumps. I know what water sounds like. That is not water. | Pump Six > It hums in words. I wrote some down. They were names, and then one of them was my husband’s. He died in the spring. The hospital said he was collected.
kesta | Roz Varga, president of the Wolfshead | You rode in here on your own. Most people come in the boot. What do you want? | the Wolfshead > Long ago an outlaw was a wolf’s head: anyone could kill them and no court would ask why. So we stopped asking courts for anything. We take tolls on the expressways, we rob the fat and we leave the poor alone, mostly. || the crews > The crews in the yards pay a cut to this hall. Wear our patch and they will lower their guns. Hit one and the whole crew remembers.
pell | Duckworth, the Fence | I don’t ask where it came from. You don’t ask where it goes.
ostap | Little Tomas, lookout | Keep your voice down, and your phone off. | the hall > Everyone here is wanted for something. Roz is wanted for everything. It saves time.
kuzunoha | Rin Hoshizora, creative director of Ninetails | Love the jacket. Is it yours? It was a moment ago. | Ninetails Creative > On paper we are a public relations agency. We make people look at the wrong thing. After nine hundred years of practice it turns out that is also how you empty a vault. Nobody gets hurt. Hurting people is off-brand.
daimyo | Governor Kaito Arimura of Kitsugawa | You have two minutes. That was four seconds of them. | Kitsugawa > We sell the future here. Phones, films, implants. The past is bad for business, which is why I would like yours to finish happening somewhere else. || the man with the clipboard > He rents a suite in this district under a different name each month. Always pays, never sleeps, never uses the lights. My police will not touch him. I would not mind if you did.
hanzo | Emi Kurosawa, blade technician | One molecule wide. Do not test it with your thumb. Everyone tests it with their thumb.
oyuki | Mina Sato, manager of the Capsule Hotel Paradise | Pods by the hour. Tea included. Snoring is extra.
ryo | Wen Bo, supplements and stimulants | Long life, strong life or a very exciting weekend. Choose one.
ankhuret | Sabine Corvane, chair of Crownlight | I know who you are, of course. I have been to a great many of your family’s funerals. Do sit down. | Crownlight > Every hospital, every train, every night light in every child’s bedroom, nine hundred years without one failure. I did not build it. I inherited it, just as you did. We are both only trying to keep something running that somebody else started. || the accidents > Thirty-one deaths, in a city of forty million. You could find a pattern like that in anything. I would be careful in lifts, all the same.
thothmes | Professor Djeser Amun of the Open Lyceum | Do not sign anything. Not here. Anywhere. People should stop signing things. | the Open Lyceum > Magic used to be free. Then somebody patented fire. We publish spells: every one we can find, write or steal back, open to anyone who can read. We have been sued by nineteen companies and one god. || the new schools > The old elements were only the start. Force, Energy and Code were worked out in this building, mostly by accident, mostly at three in the morning.
sabu | Tariq Osman, platform vendor | Everything from every train. Some of it is even what the box says.
nefret | Layla Kasri, solar smith | Everyone else here buys power from the tower. I have a mirror and a hill.
hapu | Mama Zuberi, canteen owner | Shift workers eat first. You are not a shift worker. Wait.
vasuki | Governor Priya Vasant of Bhogavati | Few people come this far down the coast. Fewer leave without owing somebody something. | the lagoon banks > We hold the city’s secrets below the waterline. Deeds, wills, share registers. It is discreet and it is flooded, which discourages burglars and accountants. || the hero’s debt > My family lent yours a pearl, once. You gave it back with a thank-you note. We have it framed. It is why I am still talking to you.
mani | Rohan Sagar, houseboat landlord | Hammocks, fish curry, and a jewel or two that fell off a yacht.
kadru | Dr. Leela Naidu, marine toxicologist | Everything in this lagoon is trying to kill you. It is wonderful.
arjun | Vikram Bose, bow-maker | Carbon, horn and patience. A bow never needs a firmware update.
itzel | Yaretzi Cole, grid engineer | Sorry, I have been awake for three days. Do you hear that hum? Tell me you hear that hum. | the hum > Fifty cycles a second, everywhere, always. I slowed a recording of it down. It is people. It is millions of people, all talking at once. I handed that to my manager and my pass stopped working. || the turbines > This pyramid could run half the district on wind. Crownlight bought it, switched it off and put it on the brochure.
tezca | Ramon Obsidio, glass-smith | Volcanic glass cuts finer than steel and breaks sooner than pride.
xochi | Flor Amaya, florist | Marigolds for the dead. I have a warehouse full. Nobody is holding funerals any more.
cuauh | Beto Rosales, sports bar owner | Chocolate, beer, four screens, no betting. Officially.
nuala | Chief Justice Orla Sweeney of Liathmore | Court is in recess. Speak quickly and do not lie, the walls hear it. | the oldest contract > There is a door in the hill behind this court. The first contracts are kept behind it, the ones signed with a name and a drop of something. They cannot be broken, only finished. Your ancestor signed one. I have read it. I wish I had not. || the hill > We tried to build a car park in it once. We lost a survey team for a hundred years. They came back very annoyed about their pensions.
goibniu | Declan Roe, fabricator | Three blows and it is done. The fourth is for the invoice.
aine | Siobhan Kerr, landlady of the Long Night | Live music, cold beer, and please do not dance with anyone who will not say their name.
fiadh | Rowan Ash, park ranger | Forty towers round this park and nobody would sign the order to cut one tree. I like to think that was me.
miller | Gloria Pennyworth, all-night bakery | Bread, coffee and a bed over the ovens.
aldo | Councillor Stephen Marsh of Millbrook | Trouble on the western expressway? There is always trouble on the western expressway.
ferrywoman | Lucia Duarte, toll bridge operator | Two credits. Or a good story. Mostly two credits.
ewan | Alfie Trout, urban angler | You would be amazed what comes out of this river. I have caught three bicycles and a judge.
salter | Joan Brackwater, salt works canteen | Salt fish, salt pork, salt on the salt.
pip | Pixel, drone kid | I have six drones. I had seven. I am not supposed to say what the seventh one saw.
herdsman | Karl Uphill, goat farmer | Mind the goats. They bite, and two of them have podcasts.
cairnwife | Agnes Holloway, hill store | Cheese, boots and gossip, in order of freshness.
isvik_inn | Marit Holm, ice hotel manager | Yes, it is all ice. Yes, the beds too. No refunds.
isvik_old | Einar Holm, retired driller | I drilled that glacier for forty years. At nine hundred metres it told me to stop, so I did. | the glacier > It creaks at night. The scientists say it is stress. I say you would creak too.
berg_inn | Kaja Storm, truck stop owner | Hot food, hot showers, and a stove you can fall asleep beside.
berg_old | Bruno Eck, mountain rescue | Forty years pulling people off that mountain. The mountain is winning. | the mountain > We leave a cup of coffee out for it each night. The one year we stopped, the pass came down on the expressway.
ulf_inn | Leif Garrow, motel owner | Clean sheets, loud pipes, good breakfast.
ulf_old | Signe Marr, retired signals officer | I listened to dead radio channels for a living. They were not dead. | the static > Between two and three every morning, under the static, somebody reads out a list. I used to think it was a numbers station. It is people.
sigr_inn | Dagny Holt, veterans’ club | Old soldiers drink here. Do not ask about their wars unless you have all night.
sigr_old | Sergeant Otto Kvist, retired | I guarded a door for eleven years and they never told me what was behind it. | the door > It was warm. That is all I know. In the middle of winter that door was warm, like a hand.
rus_inn | Vera Dudek, houseboat hostel | Soup, bunks, and a rope to the far bank. Do not let go of the rope.
rus_old | Grandad Lev, river pilot | They sing on summer nights. Wear headphones. | the singers > They used to be people who fell in. Now there are fewer every year. Even the drowned are being collected.
mire_inn | Tom Peat, off-grid lodge | Peat fire, candles, no socket in the house. You will sleep better here than you have in years. Think about why.
mire_old | Mother Bridie, bog keeper | The bog gives things back when it is ready. | the bog bodies > We find old dead in the peat with their last meal still in them. They look peaceful. I have been to the new hospital. Nobody there looks peaceful.
kiri_inn | Sayuri Ando, hot spring hotel | Leave your phone in the basket and your weapons in the other basket.
kiri_old | Coach Genji, retired | Sit. Breathe. The mountain will still be there. So will your inbox. | the mist > Some mornings the mist hides a second neighbourhood. The rents are better there. Nobody has come back to confirm the bills.
tsuki_inn | Haru Tanabe, projector-lantern maker | Rice wine and a lantern for the road.
tsuki_old | Grandmother Chiyo, moon watcher | On the full moon we turn the lights off for an hour. Crownlight fines us. We pay it. | the hour > In the dark hour you can see something rise off the city, like breath on a cold day. When the lights come back on it all goes back down.
per_inn | Amina Farouk, palm court motel | Cold water, warm bread, and shade. Shade costs extra in summer.
per_old | Old Bashir, well technician | The well never runs dry. I make sure of that. | the well > I dug it out again after the sandstorm. At the bottom I found a cable as thick as my leg, running to the tower. It was humming.
wadi_inn | Farid Aziz, truckers’ motel | Every driver sleeps here. Every driver pays.
wadi_old | Shirin Bahar, birdwatcher | There is a bird out here the size of an aeroplane. Air traffic control has stopped answering me. | the bird > It avoids the tower. Every living thing avoids that tower, except accountants.
dun_inn | Maeve Tully, brewery tap | Heather beer and a dog. The dog is friendly. The beer is not.
dun_old | Cathal Byrne, wedding druid | I do weddings, funerals and planning objections. Two of those are drying up. | the well > Tie a rag there and make one wish. Lately they all come true a day late and slightly wrong. Something is using up the luck.
glen_inn | Rory Flynn, music venue | Music every night, whether you want it or not.
glen_old | Old Morag, choreographer | If a stranger asks you to dance, get a name and a contract. | the dance > I danced one song with them in the glen. When I got home my flat had been sold twice.
coy_inn | Nadia Cruz, chocolate café | Chilli chocolate, corn cakes and a hammock.
coy_old | Tlaloc Reyes, storm chaser | Every storm in this city starts over the same chimney. I have forty years of charts. | the storms > When the old burn too fast, the sky gets angry. I do not know what I mean by that. It came to me in a storm.
itz_inn | Atzin Moreno, glass-blower | Glass, cool water and a bed. Watch your fingers.
itz_old | Abuela Citla, night nurse | Forty years on the night ward. I used to open a window when somebody died. They sealed the windows. | the windows > It was a Crownlight refurbishment. Lovely new ward. No windows that open, and a gold plate in the ceiling over every bed.
ratna_inn | Lalita Menon, dive school | Rice, fish and a hammock over the water.
ratna_old | Uncle Takshak, retired smuggler | I never smuggled anything alive, and I never smuggled anything dead. Then somebody asked me for both. | the cargo > Refrigerated boxes, hospital labels, gold stripe. I opened one. There was nobody in it. There had been.
jala_inn | Mohan Pillai, boatyard café | Lentils, rice and a dry mat. The frogs sing all night.
jala_old | Sister Uma, keeper of the lotus tank | Take your shoes off and tell the truth. | the tank > People come here to say goodbye to their dead. Lately they say nobody is listening. I tell them someone is. I am not sure that is a comfort.
asgerd | Tilda Voss, union rep | If you are looking for a fight, I know three. If you are looking for a drink, ask Petra.
torvald | Anders Quay, harbourmaster | Every ship in this bay pays me, and every ship in this bay complains.
kolbein | Marko Strand, van dealer | One careful owner. Several careless ones. None of them asking for it back.
sigvor | Ingrid Nyman, avalanche controller | I blow up mountains so they do not fall on people. It is a very calming job.
hallgrim | Old Tor, radio presenter | Kaldheim FM. All the hits, as long as they are sad.
eira | Dr. Linnea Rask, ice-core scientist | A hundred thousand years of weather, in a freezer. Please close the door.
morwen | Kasia Reed, eel wholesaler | Eels in, eels out. I do not name them any more.
radomir | Father Pavel, chaplain without a graveyard | I have not buried anyone in two years. That should be good news. It is not.
tamsin | Tess Lampard, streetlight technician | I look after nine thousand lamps. None of them has ever needed a new bulb. Does that not bother anyone else?
ume | Sora Inari, shrine influencer | Ring the bell twice, bow once, tag the shrine.
jinhai | Leo Zhao, game designer | I came to Kitsugawa to make one game. That was eleven years ago. It is nearly finished.
kenta | Ryota Mori, bodyguard between clients | My last client is dead. I would like that not to be the first thing on my profile.
iltani | Rim Haddad, contract archivist | Every contract since the first flood is in my cellar. No, there is no app. Mind the steps.
rashid | Karim Nur, lamp repair and refugees’ advice | Yes, I lived in one. No, I do not do wishes. I do housing applications.
khepri | Hesi Maru, funeral director | I have the best funeral home in Sahrun and no customers. Everyone is collected now.
sita | Meena Tide, free diver | I can hold my breath for eight minutes. You can hear a lot in eight minutes.
bao | Captain Huy Linh, container ship master | My ship is the fastest on the coast. My crew is the laziest. It averages out.
devika | Tara Kapoor, dancer | Every step is a prayer. Some of them are complaints.
cipac | Chema Balam, ball-court champion | Hips, not hands. That is the whole secret of the game, and of life.
ixchel | Dr. Lucha Ramos, midwife | I bring them in. Somebody else has been taking them out wrong.
tozi | Tonia Plume, costume designer | Feathers, sequins, structural engineering.
brigid | Chief Nora Hearn, fire station | We have had no electrical fires in nine hundred years. As a professional, I find that suspicious.
fergus | Eamon Doyle, dairy farmer | The fair folk borrow my cows. They bring them back with opinions.
niamh | Saoirse Darke, singer | A song for your road? It will cost you a story for mine.
corin | Marcus Bates, garage owner | I served nine years. Now I fix brakes. Same job, really: stopping things.
ysolde | Yvonne Marsh, bridge warden | Nobody crosses without paying, except the things under it.
nikolai | Niko Petrov, trawlerman | Every net has a hole. The trick is to choose where.
ulla | Una Stone, memorial mason | I carve names. Lately people order the stone and there is nobody to put under it.
jw_harrow | Margot Goldwire, jeweller | Rough stones in, bright stones out.
jw_jarnvik | Sven Amber, jeweller | Amber from the bay, garnet from the hills. I cut both, for a price.
jw_kaldheim | Astra Ice, jeweller | The glacier spits out sapphires if you know where to look. I know.
jw_brannoc | Zora Jet, jeweller | Jet from the black water. Mind your fingers on the bench.
jw_kitsu | Aoi Tani, jeweller | A stone is only a stone until it is polished. Then it is a promise.
jw_sahrun | Dina Lazuli, jeweller | Lapis for the dead, carnelian for the living, sunstone for whoever pays.
jw_bhoga | Kavya Rubin, jeweller | Pearls from the lagoon floor and rubies from the hills. Look closely.
jw_tollan | Diego Jade, jeweller | Jade is worth more than gold here. Obsidian I give away to friends.
jw_liath | Ciara Torr, jeweller | Opal and moonstone, cut by moonlight. It matters, whatever the workshop says.
bm_harrow | Finch, a hooded dealer | Keep walking unless you have something worth my time.
bm_jarnvik | Runa Two-Purse, a hooded dealer | Coats that fell off a truck. Silver that fell out of an office. Things fall.
bm_kaldheim | Quiet Jens, a hooded dealer | Speak softly. The ice carries voices.
bm_brannoc | Baba Grey, a hooded dealer | What the bog gives back, I sell. What you take, I buy.
bm_kitsu | Zero, a hooded dealer | Nine pockets, all of them empty, if the police ask.
bm_sahrun | Sefu of the Back Alley, a hooded dealer | Tomb gold spends like any other money. Better, even.
bm_bhoga | Nila Lowtide, a hooded dealer | The tide brings things in at night. I buy what it brings.
bm_tollan | Itz the Shade, a hooded dealer | Jade without a stamp. Feathers without a tax. Ask me nothing.
bm_liath | Tansy Underhill, a hooded dealer | Fair folk trade fair. Mostly.
`;
// shop key | title | blurb
const SHOPFRONTS = `
sehkat | Moss’s corner shop | General goods and ammunition. Open all night.
brynja | Rusk Fabrication | Guns, blades, plate and ingots.
ilaya | The Tuesday Clinic | Park and forest herbs, tinctures.
hrafna | Wren Forecasting | Herbs of the woods and the heights, and lucky charms.
eyvind | Hawthorn Outfitters | Bows, light armor and pelts.
sigrid | Brandt Armoury | Axes, spears, heavy arms and plate.
ninsar | The freight yard | Goods from every road, and the odd jewel.
meret | Vance Pharmacy | Rare reagents from river, rooftop and tomb.
tahir | Vale & Daughter | Armor of both weights, rings, amulets and capes.
pell | Duckworth’s lock-up | Stolen goods, bought and sold, no questions.
bersi | Oke Shipyard Steel | Axes, swords, guns and heavy plate.
ragna | The Dry Dock | Food, drink and travelling goods.
frida | Lindholm Cold Supply | Light armor and trade goods.
orm | Berg Cryoworks | Heavy plate and spears.
dervla | Fenn Botanicals | Grave herbs and tinctures.
cormac | The Causeway Hotel | General goods and ammunition.
masako | Kurosawa Edges | Mono-edged blades and light armor.
oyuki | Capsule Hotel Paradise | Tea, charms and goods.
ryo | Bo Performance | Rare roots and mushrooms.
sabu | Platform One Market | Goods from every road.
nefret | The Mirror Forge | Weapons and both weights of armor.
hapu | Mama Zuberi’s | Food and drink.
mani | The Houseboats | Jewels and trade goods.
kadru | Naidu Laboratory | Water herbs and poisons.
arjun | Bose Bows | Bows, daggers and light armor.
tezca | Obsidio Glass | Weapons and heavy armor.
xochi | Amaya Flowers | Flowers, roots and tinctures.
cuauh | The Fourth Quarter | Food, drink and goods.
goibniu | Roe Fabrication | Spears, swords and plate.
aine | The Long Night | Beer and goods.
fiadh | The ranger’s hut | Forest herbs.
edda | Pennyworth’s | Food and tinctures.
marta | The toll booth | Goods.
holla | Brackwater Canteen | Goods.
asa | Holloway’s | Goods and light armor.
isvik_inn | The Ice Hotel |
berg_inn | The Last Truck Stop |
ulf_inn | The Garrow Motel |
sigr_inn | The Veterans’ Club |
rus_inn | The Rope Hostel |
mire_inn | The Unplugged |
kiri_inn | The Mist Hot Springs |
tsuki_inn | The Moon Lantern Bar |
per_inn | The Palm Court Motel |
wadi_inn | The Feather Motel |
dun_inn | The Tully Tap |
glen_inn | Flynn’s |
coy_inn | Café Cruz |
itz_inn | The Glass House |
ratna_inn | The Dive School |
jala_inn | The Boatyard Café |
`;
// place key | name on the map
const LANDMARKS = `
leystone_w | the Jarnvik Feeder Stone
leystone_s | the Liathmore Feeder Stone
leystone_e | the Sahrun Feeder Stone
redcamp | Depot Nine
labyrinth | the Sunken Multistorey
thrymhall | the Icehouse
ymirpeak | the Skymast
necrotower | the Leaning Mast
onifort | the Red Door Casino
moonshrine | the Moonview Observatory
windpyramid | the Turbine Pyramid
brassprison | the Brass Reactor
drownedtemple | the Drowned Metro
helmsman | Terminal Zero
kharos | the Ferry Tunnel
underriver | the Filament
rimeheart | Cold Storage
shamash | the Burned Archive
jadetomb | the Jade Exchange
nagavault | the Lagoon Depository
oathbarrow | the Strike-Breakers’ Tunnel
sidhemound | Club Hollow Hill
fennhaven | Pump Station Six
kumocave | the Silkworks
tlaloc | the Floodworks
banditkeep | Greyhook Towers
smugglers | Pier Thirteen
wolfden | the Old Kennels
lionrock | the Abandoned Safari Park
greenknight | the Overgrown Mall
serpentisle | Quarantine Island
nightmarket | the Lantern Arcade
giantscairn | the Cairn Interchange
oasis | the Oasis Desalination Plant
dragonfen | the Tyre Lake
quarry | the Crane Yard
`;
// dungeon key | creature key | name of whatever runs the place
const BOSSES = `
thrymhall | troll | The Butcher of Line Six
windpyramid | chimera | The Thing in the Turbines
brassprison | apeth | The Coil in the Reactor
drownedtemple | gorgon | Miss Halloway of Lost Property
helmsman | revenant | The Last Commuter
kharos | strigoi | The Fare Dodger
underriver | firstlight | The First Light
rimeheart | riotwalker | Asset Protection Unit 31
shamash | golem | The Shredder
jadetomb | gashadokuro | The Market Correction
nagavault | lamia | The Relationship Manager
oathbarrow | wight | Foreman Krag
sidhemound | leshen | The Doorman
fennhaven | banshee | The Voice of Pump Six
kumocave | jorogumo | The Floor Manager
tlaloc | basilisk | The Floodgate Lizard
`;
export const BAND_NAMES = ['Satyr Rave Camp', 'Centaur Motor Club', 'Hobgoblin Chop Shop', 'Chort Debt Collectors', 'Redcap Demolition Crew', 'Firbolg Squat', 'Jaguar School Fight Pit', 'Sisimite Logging Camp',
  'Rakshasa Casino Crew', 'Naga Smuggling Ring', 'Jackal Repo Crew', 'Div Drag Strip', 'Ugallu Storm Chasers', 'Amanojaku Loan Office', 'Yaoguai Ganger Camp', 'Berserker Boxing Gym', 'Troll Scrapyard'];
export const ELDER_NAMES = ['The Reservoir Hydra', 'Hrimgrim, the Walking Glacier', 'Gorynych, the Three-Alarm Fire', 'The Eight-Lane Serpent', 'Garm, Hound of the Last Stop', 'The Riddler of Gate Nine', 'Bres, Landlord of the Deep', 'Cipactli, the Sinkhole', 'Vritra, the Drought'];
const rows = s => s.trim().split('\n').map(l => l.split(' | ').map(x => x.trim().replace(/ \|$/, '')));
export function applyCast({ NPCS, SHOPS, PLACES, DUNGEONS, POIS }) {
  for (const [id, name, greet, lore] of rows(PEOPLE)) { const n = NPCS.find(x => x.id === id); if (!n) continue; n.name = name; if (greet) n.greet = greet; n.lore = lore ? lore.split(' || ').map(t => { const i = t.indexOf(' > '); return [t.slice(0, i), t.slice(i + 3)]; }) : id.startsWith('jw_') ? n.lore : []; }
  for (const [k, title, blurb] of rows(SHOPFRONTS)) if (SHOPS[k]) { SHOPS[k].title = title; if (blurb) SHOPS[k].blurb = blurb; }
  for (const n of NPCS) if (n.shop?.startsWith('jeweler_')) SHOPS[n.shop].title = `${n.name.split(',')[0]}\u2019s gems`; else if (n.shop?.startsWith('black_')) SHOPS[n.shop].title = `${n.name.split(',')[0]}\u2019s black market`;
  for (const [k, name] of rows(LANDMARKS)) { const p = PLACES[k]; if (!p) continue; p.name = name; const poi = POIS.find(x => x.id === k); if (poi) poi.name = name.replace(/^the /, 'The '); if (DUNGEONS[k]) DUNGEONS[k].name = name.replace(/^the /, 'The '); }
  for (const [k, key, name] of rows(BOSSES)) if (DUNGEONS[k]) DUNGEONS[k].boss = [key, name];
}
