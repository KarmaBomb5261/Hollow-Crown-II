// The wider bestiary: creatures of every mythology in Aurenth, one line each.
// key|Name|tradition|tier 1-6|kit|options|myth line
// Kits: man, beast, horse, spider, snake, spirit, skel, bird, elem, orb, centaur, rider.
// Tradition codes: gr Greek, ro Roman and European folklore, no Norse, ce Celtic, sl Slavic, eg Egyptian,
// me Mesopotamian, ar Arabian and Persian, jp Japanese, cn Chinese, in Indian and Southeast Asian, ma Mesoamerican.
const LINES = `
hydra|Hydra|gr|5|snake|c=2a5a3a e=ffd020 h=1.4 heads=5 regen water poison|Greek: the many-headed serpent of the Lernaean marsh
scylla|Scylla|gr|6|snake|hd=wolf c=5a3a4a e=ff8040 h=1.6 heads=6 water fins @nagaloka|Greek: the six-headed horror of the strait
stymph|Stymphalian Bird|gr|2|bird|c=7a7a80 c2=a0a0a8 e=ff6020 fly pack r=arrow|Greek: bronze-beaked birds that shed feathers like darts
empusa|Empusa|gr|3|man|c=d8b8a0 c2=3a1a2a hair=ff6a20 long legs=empusa noct drain e=ff4020|Greek: Hekate's servant with a bronze leg and hair of flame
ker|Ker|gr|3|spirit|c=3a2a3a c2=1a1218 e=ff2020 wg=bat drain noct|Greek: the black-winged spirits of violent death
siren|Siren|gr|3|bird|hd=human c=e0c0a0 c2=d8c8a8 hair=3a2a1a fly r=shock wail @nagaloka|Greek: bird-bodied singers who lure sailors onto the rocks
talos|Bronze Talos|gr|5|man|mat=metal c=b07a3a c2=b07a3a e=ffa040 h=2.3 b=1.5 bare skirt r=rock|Greek: the bronze giant who walked the shore hurling stones
centaur|Centaur|gr|3|centaur|c=c89070 c2=6a4a2a c3=3a2a1a hair=2a1a10 beard w=bow r=arrow keep|Greek: wild horse-men of the mountain forests
orthrus|Orthrus|gr|3|beast|c=3a2a20 c2=2a1a12 e=ff6020 heads=2 tail h=1.35|Greek: the two-headed hound of Geryon's red cattle
myrmex|Myrmex|gr|1|spider|c=3a1a10 c2=2a120a e=ff4020 pack h=0.6 legs6 mandibles|Greek: giant ants that dig gold from the sands
teumessian|Teumessian Fox|gr|2|beast|c=c86a2a c2=f0e0d0 e=ffd040 h=1.0 blink fast|Greek: the vixen fated never to be caught
lycaon|Arcadian Wolf-Man|gr|3|man|hd=wolf c=5a4a3a c2=3a2a20 claws noct regen b=1.15|Greek: the cursed of Lykaon, made wolves for their crimes
spartoi|Spartos|gr|2|man|c=c8946a c2=8a2a20 c3=b08040 hair=2a1a10 beard w=spear armor helm shield pack|Greek: warriors grown from sown dragon's teeth
ketos|Ketos|gr|4|snake|c=2a4a5a e=ffe040 h=1.5 fins water @nagaloka|Greek: the sea-monster sent against the coasts
erinys|Erinys|gr|5|man|c=8a7a70 c2=1a1018 wg=bat hair=2a1a12 long e=ff3010 r=fire fly snakehair|Greek: the Furies who hunt oath-breakers and kin-slayers
drakon|Drakon|gr|4|snake|c=6a5a2a e=ff8020 h=1.7 spikes poison|Greek: the sleepless serpent that guards the sacred groves
lemure|Lemur|ro|2|spirit|c=6a7a8a e=c0e0ff noct|Roman: the hungry dead driven out each May at the Lemuria
larva|Larva|ro|3|spirit|c=4a3a5a e=ff3060 hair noct drain wail|Roman: the malevolent ghosts of the wicked dead
strix|Strix|ro|2|bird|c=5a4a3a c2=8a7a60 e=ffb020 h=0.7 noct drain fly|Roman: blood-drinking night owls of ill omen
faun|Faun|ro|1|man|c=c8946a c2=6a4a2a hair=3a2a1a legs=hoof hn=goat w=club pack bare|Roman: goat-legged spirits of the woods, wild when roused
cacus|Cacus|ro|4|man|hd=demon c=a06a4a c2=4a3020 h=1.6 b=1.5 r=fire w=club bare skirt|Roman: the fire-breathing giant of the Aventine cave
werewolf|Werewolf|ro|3|man|hd=wolf c=4a3a2e c2=3a2a20 claws noct regen b=1.2 h=1.1 bare fur|European folklore: men who wear the wolf under the full moon
cockatrice|Cockatrice|ro|3|bird|c=c8a040 c2=a03020 e=60ff40 tail r=shock petrify comb|European bestiaries: the rooster-serpent whose glance kills
wyvern|Wyvern|ro|4|bird|hd=croc c=4a5a3a c2=3a4a2a e=ffa020 wg=bat tail poison fly h=1.8 scaly|European heraldry: the two-legged poison dragon
kobold|Kobold|ro|1|man|c=8a7a5a c2=5a4a3a h=0.65 w=dagger pack|Germanic folklore: spiteful mine-sprites that steal and sour the ore
nix|Nix|ro|2|man|c=7a9a8a c2=2a4a3a hair=2a5a3a long water r=water noct|Germanic folklore: the river-spirit who sings swimmers under
tatzelwurm|Tatzelwurm|ro|2|snake|hd=cat c=8a8a70 e=ffd040 h=0.9 forelegs poison|Alpine folklore: the cat-faced lizard of the high passes
gargoyle|Gargoyle|ro|3|man|hd=demon c=7a7870 c2=6a6860 bare hn=short wg=bat claws fly mat=stone|French folklore: stone guardians that wake at dusk
tarasque|Tarasque|ro|5|beast|hd=cat mane c=5a6a3a c2=3a4a2a e=ff6020 shell spikes h=2 scaly @tirsidhe sting|French legend: the dragon-turtle of the river Rhone
krampus|Krampus|ro|3|man|hd=goat c=3a2a20 c2=2a1a12 hn=goat legs=hoof bare claws noct w=club fur|Alpine folklore: the horned punisher who walks with the winter
mare|Mare|ro|2|spirit|c=2a2a3a e=a060ff noct drain hair|European folklore: the night-rider who sits on sleepers' chests
wolpertinger|Wolpertinger|ro|1|beast|c=8a6a4a c2=a08a6a hn=antler hs=0.6 wg=feather ws=0.4 h=0.55|Bavarian folklore: the horned, winged hare of the forest
melusine|Melusine|ro|3|man|c=e0c8b8 c2=2a5a6a legs=serpent hair=c0a040 long wg=bat water r=water|French legend: the serpent-tailed lady of the springs
ogre|Ogre|ro|4|man|hd=demon c=a08a6a c2=5a4a30 h=1.6 b=1.6 bare skirt w=club enrage @tirsidhe|French folklore: the man-eating giant of the old tales
grindylow|Grindylow|ro|1|man|c=4a6a5a c2=3a5a4a h=0.6 claws water bare hair=1a2a1a|English folklore: the long-armed lurker in the ponds
hobgoblin|Hobgoblin|ro|1|man|c=8a6a4a c2=4a3a2a h=0.75 w=club pack beard hair=3a2a1a|English folklore: hearth-goblins turned wild and thieving
bonnacon|Bonnacon|ro|2|beast|hn=bull c=7a5a3a c2=5a3a20 h=1.3 charge r=fire|European bestiaries: the horned bull that scorches its pursuers
vouivre|Vouivre|ro|4|snake|c=3a6a4a e=ff2040 wg=bat h=1.3 crown r=fire fly @tirsidhe|French folklore: the winged serpent with a jewel for an eye
questing|Questing Beast|ro|4|beast|hd=snake c=c8a040 c2=8a6a20 tail h=1.4 charge poison @tirsidhe|Arthurian legend: the serpent-headed beast with a belly full of baying hounds
haugbui|Haugbui|no|2|man|undead hd=skull c=6a6250 c2=2a2a26 w=axe robe|Norse: the mound-dweller who will not leave its grave-goods
jotun|Frost Jotun|no|6|man|c=a8c0d0 c2=6a7a8a hair=e0e8f0 beard h=2.2 b=1.6 bare skirt w=club r=frost|Norse: the rime-giants of the frozen wastes
eldjotun|Fire Jotun|no|6|man|c=4a2a1a c2=2a1a10 hair=ff6a20 beard h=2.1 b=1.6 bare skirt w=sword r=fire|Norse: the sons of Muspel who will burn the world
nidwyrm|Corpse-Gnawer Wyrm|no|5|snake|c=2a2a1a e=a0ff40 wg=bat h=1.5 poison|Norse: the brood of Nidhogg that gnaws the roots of the world-tree
warg|Warg|no|3|beast|c=3a3a3a c2=2a2a2a e=ffd020 h=1.6 pack|Norse: the giant wolves that ride with the trolls
garm|Garm|no|5|beast|c=2a1a14 c2=5a1a10 e=ff2010 h=2 enrage mane|Norse: the blood-chested hound at the gate of the dead
valkyrie|Fallen Valkyrie|no|4|man|c=d8c0a8 c2=8a8a90 hair=e0c080 long wg=feather w=spear fly armor|Norse: a chooser of the slain who chose wrongly
svartalf|Svartalf|no|2|man|c=5a5a6a c2=1a1a22 hair=d0d0e0 long h=0.85 w=dagger noct blink|Norse: the dark elves who dwell under the stone
dvergr|Dvergr Smith|no|2|man|c=c8946a c2=5a3a2a hair=8a4a1a beard h=0.72 b=1.4 w=axe armor|Norse: dwarves of the deep forges, jealous of their gold
nokken|Nokken|no|2|man|c=8aa0a0 c2=2a4a4a hair=1a3a2a long bare water r=water noct|Norse: the fiddler in the waterfall who drowns his listeners
huldra|Huldra|no|2|man|c=e0c0a8 c2=4a5a2a hair=c08040 long tail w=staff r=shock|Norse: the fair forest woman with a cow's tail and a hollow back
myling|Myling|no|1|spirit|c=8a9aa8 e=c0e0ff h=0.6 noct wail|Norse: the restless ghost of an abandoned child
berserker|Cursed Berserker|no|3|man|c=c8946a c2=4a3a2a c3=5a3a20 hair=8a3a1a beard bare b=1.3 w=axe enrage cloak hood|Norse: bear-shirted warriors whose rage outlived them
ulfhednar|Ulfhednar|no|3|man|hd=wolf c=6a6050 c2=3a3028 b=1.2 w=axe pack fur|Norse: the wolf-coats, warriors sworn to the wolves
seidwitch|Seidr Witch|no|3|man|c=d8c0b0 c2=2a2a3a hair=e0e0e0 long robe hood w=staff r=frost keep|Norse: a seeress whose spirit-songs turned to curses
helhest|Helhest|no|3|horse|c=2a2a2a c2=1a1a1a e=ff3020 undead charge noct legs3|Norse: the three-legged death-horse of the underworld
icewyrm|Ice Wyrm|no|4|snake|c=b0d0e0 e=60c0ff h=1.6 r=frost spikes|Norse: the white serpent coiled under the glaciers
eikthyrnir|Eikthyrnir Stag|no|2|beast|c=8a6a4a c2=c0a080 hn=antler hs=1.4 h=1.6 charge|Norse: the great stag whose antlers feed the rivers
rimetroll|Rime Troll|no|4|man|c=a0b8c0 c2=8aa0a8 h=1.7 b=1.7 bare skirt claws regen w=club|Norse: a mountain troll crusted in old ice
gygr|Gygr|no|4|man|hd=demon c=7a6a5a c2=4a3a2a hair=4a3a2a long h=1.8 b=1.6 bare skirt w=club r=rock|Norse: the troll-wife of the high fells, a hurler of boulders
fossegrim|Fossegrim|no|2|spirit|c=6aa0b0 e=e0ffff hair water r=water|Norse: the spirit of the waterfall who teaches fatal music
redcap|Redcap|ce|2|man|c=a08a6a c2=4a3a2a h=0.7 w=axe hat=a01010 beard hair=8a8a80|Border folklore: a murderous goblin who dyes its cap in blood
dullahan|Dullahan|ce|4|rider|c=1a1a1a c2=2a2a2e headless noct charge w=sword carryhead|Irish: the headless rider who calls out the names of the dying
fomorian|Fomorian|ce|5|man|hd=eye1 c=6a7a5a c2=3a4a2a h=1.9 b=1.5 bare skirt w=club r=fire|Irish: the misshapen sea-giants who warred with the gods
sluagh|Sluagh|ce|3|bird|hd=skull c=1a1a1e c2=2a2a30 e=c0d0ff fly pack noct undead|Scottish: the host of the unforgiven dead, flying like birds
eachuisge|Each-uisge|ce|4|horse|c=1a3a3a c2=2a5a4a e=80ffd0 water charge|Highland folklore: the sea-horse more vicious than any kelpie
selkie|Selkie|ce|1|man|c=d8c0b0 c2=5a5a60 hair=2a2a2a long water cloak c3=6a6a70|Scottish: a seal-woman turned spiteful when her skin was stolen
pooka|Puca|ce|2|beast|c=1a1a1a c2=2a2a2a e=ffd040 hn=goat h=1.2 blink noct|Irish: the shapeshifting goblin-beast of November nights
leanansidhe|Leannan Sidhe|ce|3|spirit|c=d0a0c0 e=ffd0ff hair drain|Irish: the fairy muse who feeds on the lives of her lovers
deargdue|Dearg-due|ce|3|man|c=e0d0d0 c2=6a0a10 hair=c02020 long noct drain claws|Irish: the red blood-drinker who rises from her grave
bugulnoz|Bugul Noz|ce|2|man|hd=demon c=6a7a5a c2=2a3a2a hood robe w=staff noct|Breton: the ugly shepherd of the night forest
ankou|Ankou|ce|4|skel|c=c8c0a8 e=60a0ff robe hood r=frost undead w=scythe|Breton: the reaper who gathers the souls of the year's dead
catsith|Cat Sith|ce|2|beast|hd=cat c=1a1a1a c2=f0f0f0 e=80ff60 h=0.9 noct blink|Scottish: the black fairy cat with a white star on its breast
afanc|Afanc|ce|4|beast|hd=croc c=4a4a30 c2=3a3a22 h=1.8 water scaly|Welsh: the lake monster that floods the valleys
gwyllgi|Gwyllgi|ce|2|beast|c=1a1a1a c2=0a0a0a e=ff2010 h=1.4 noct|Welsh: the Dog of Darkness on lonely roads
caoranach|Caoranach|ce|4|snake|c=3a4a2a e=ffa040 h=1.6 water poison|Irish: the mother of demons, a serpent of the lough
fachan|Fachan|ce|3|man|hd=eye1 c=8a7a6a c2=4a3a2a h=1.2 b=1.2 bare skirt w=club onearm oneleg hop|Highland folklore: one eye, one hand, one leg and a vile temper
nuckelavee|Nuckelavee|ce|5|rider|hd=demon c=8a2a20 c2=a03a2a e=ff4020 poison skinless|Orkney: the skinless sea-demon, horse and rider fused into one
ellen|Ellen Trechend|ce|5|beast|c=6a2a1a c2=4a1a10 e=ffa020 heads=3 r=fire h=1.8 wg=bat scaly|Irish: the three-headed beast from the cave of Cruachan
oilliphiest|Oilliphiest|ce|5|snake|c=2a4a3a e=ffd040 h=2 water|Irish: the great serpent that carved the rivers
boobrie|Boobrie|ce|2|bird|c=1a1a1a c2=2a2a2a e=ffd040 h=1.3 water|Highland folklore: a giant water bird that carries off livestock
spriggan|Spriggan|ce|2|elem|mat=wood c=5a4a2a e=a0ff60 h=0.8 root|Cornish: the wooden guardians of fairy treasure
knocker|Knocker|ce|1|man|c=a08060 c2=4a3a2a h=0.6 beard hair=6a6a60 w=mace pack|Cornish: the mine-spirits who knock before a collapse
brollachan|Brollachan|ce|2|spirit|c=1a1a1a e=ff8020 h=0.9|Highland folklore: a shapeless thing with only eyes and a mouth
glaistig|Glaistig|ce|3|man|c=d0c0a8 c2=3a6a3a hair=c0a060 long legs=hoof drain|Highland folklore: the goat-legged green lady of the waters
wulver|Wulver|ce|2|man|hd=wolf c=6a4a2a c2=4a3a2a b=1.1 claws fur|Shetland: the wolf-headed man of the sea-caves
firbolg|Fir Bolg Spearman|ce|2|man|c=c8946a c2=3a5a3a hair=a05020 beard w=spear pack|Irish: the old people of the bag, driven into the hills
vila|Vila|sl|3|man|c=e8d8c8 c2=e0e0d0 hair=e0d080 long wg=feather fly r=shock|Slavic: the winged mountain nymphs who shoot arrows of storm
bannik|Bannik|sl|1|man|c=a07a5a c2=6a5a4a h=0.6 bare claws beard hair=e0e0e0|Slavic: the bathhouse spirit who scalds the careless
kikimora|Kikimora|sl|1|man|hd=bird c=4a4a3a c2=3a3a30 h=0.7 claws noct|Slavic: the long-nosed night spirit of the marsh and the hearth
vodyanoy|Vodyanoy|sl|3|man|hd=frog c=4a6a3a c2=2a3a20 b=1.4 h=1.1 water bare|Slavic: the frog-faced old lord of the millpond
upyr|Upyr|sl|3|man|c=d0c8c0 c2=3a1a1a hair=1a1a1a claws drain noct cloak|Slavic: the restless dead who drink the blood of their kin
vukodlak|Vukodlak|sl|3|man|hd=wolf c=3a3028 c2=2a2018 b=1.2 claws regen noct fur|Serbian: the wolf-skinned revenant
zmey|Zmey|sl|6|beast|c=3a5a2a c2=2a4a1a e=ffa020 heads=3 wg=bat tail r=fire fly h=2.6 scaly|Slavic: the three-headed fire dragon of the mountains
bonehag|Bone-Leg Crone|sl|5|man|c=a8a090 c2=3a3a2a hair=d0d0c8 long robe hood w=staff r=fire summon mortar float|Slavic: the iron-toothed witch of the forest hut
koschei|Koschei|sl|5|skel|c=d8d0b8 e=80ff60 crown h=1.15 regen r=frost cloak|Slavic: the deathless king who hid his death in a needle
poludnitsa|Poludnitsa|sl|2|spirit|c=f0e8c0 e=ffff80 hair w=scythe|Slavic: Lady Midday, who strikes down field-workers in the heat
polevik|Polevik|sl|1|man|c=8a7a40 c2=6a6a30 h=0.6 hair=c0a040|Slavic: the little field spirit dressed in grass
likho|Likho|sl|3|man|hd=eye1 c=8a8070 c2=2a2a22 h=1.2 b=1.1 robe w=club|Slavic: one-eyed Ill-Fortune, a gaunt giantess
bies|Bies|sl|4|man|hd=demon c=5a2a1a c2=2a1a10 hn=goat legs=hoof bare tail claws enrage|Slavic: a horned demon of the dark woods
sirin|Sirin|sl|3|bird|hd=human c=e0c0a0 c2=3a2a4a hair=1a1a1a fly wail|Slavic: the sorrow-bird with a maiden's face
psoglav|Psoglav|sl|3|man|hd=wolf c=4a3a2a c2=3a2a20 legs=horse claws noct fur|Serbian: the dog-headed, iron-toothed eater of the dead
moroi|Moroi|sl|2|spirit|c=5a5a6a e=ff4040 drain noct|Romanian: the ghost of a vampire, pale and cold
pricolici|Pricolici|sl|3|beast|c=4a4038 c2=2a2420 e=ff2020 undead noct h=1.5 drain|Romanian: an undead wolf risen from the grave of the wicked
zburator|Zburator|sl|3|orb|c=ff8020 e=ffd040 r=fire blink fly|Romanian: the fiery flying spirit that visits by night
iele|Iele|sl|2|spirit|c=e0d0ff e=ffffff hair pack wail|Romanian: the dancing fairies whose circle drives men mad
balaur|Balaur|sl|5|snake|c=4a6a2a e=ffa020 heads=3 wg=bat h=1.6 r=fire|Romanian: the many-headed winged serpent of the deep
mumapadurii|Muma Padurii|sl|4|man|c=6a5a3a c2=3a4a20 hair=4a5a2a long robe root w=staff summon|Romanian: the Forest Mother, a hag of bark and moss
solomonar|Solomonar|sl|4|man|c=c8a888 c2=3a3a4a hair=6a6a6a beard robe hood w=staff r=shock keep|Romanian: the storm-wizards who ride dragons in the clouds
mavka|Mavka|sl|2|man|c=d8e0c8 c2=3a6a3a hair=3a5a2a long noct root|Ukrainian: the forest maiden with no back, whose laughter kills
chort|Chort|sl|2|man|hd=boar c=2a2018 c2=1a1410 hn=short legs=hoof tail bare fur|Slavic: the hoofed, pig-snouted little devil
simargl|Simargl|sl|4|beast|c=a07a40 c2=f0e0c0 e=ffd040 wg=feather h=1.5 fly|Slavic: the winged dog that guards the seed of every plant
ammit|Ammit|eg|5|beast|hd=croc c=8a6a3a c2=c0903a e=ffd040 h=1.8 mane enrage|Egyptian: the Devourer of hearts that fail the scales
serqet|Scorpion of Serqet|eg|3|spider|c=3a2a1a c2=4a3a20 e=ff6020 sting claws poison h=0.9|Egyptian: the great scorpions sacred to the goddess of venom
jackalwarden|Jackal Warden|eg|3|man|hd=jackal c=2a2a2a c2=e0d8c0 c3=d0a040 w=spear armor skirt fur|Egyptian: jackal-headed guards of the necropolis
lioness|Sekhmet's Lioness|eg|4|beast|hd=cat c=c89a50 c2=d8b070 e=ff4020 h=1.5 enrage|Egyptian: the lioness who drank the world's blood in her fury
serpopard|Serpopard|eg|2|beast|c=c0a060 c2=8a7a40 e=ffd040 h=1.2 tail longneck|Egyptian: the long-necked serpent-leopard of the oldest palettes
shabeast|Sha Beast|eg|3|beast|c=8a4a3a c2=6a3020 e=ff4020 hn=short hs=1.3 h=1.3 tail charge|Egyptian: the strange beast of the red god, square-eared and fork-tailed
akhekh|Akhekh|eg|4|beast|hd=bird c=c0a060 c2=6a8ac0 wg=feather h=1.4 fly|Egyptian: the winged griffin of the far wastes
apepspawn|Coil of Apep|eg|3|snake|c=2a1a3a e=ff2060 h=1.2 poison noct|Egyptian: lesser serpents of the chaos-snake that hates the sun
bawraith|Wandering Ba|eg|2|bird|hd=human c=6a5a3a c2=d0a040 hair=1a1a1a fly|Egyptian: the human-headed soul-bird that never found its tomb
akh|Akh Wraith|eg|3|spirit|c=d0c080 e=ffe080 drain blink|Egyptian: the shining dead, twisted by a broken tomb
ushabti|Ushabti|eg|2|elem|mat=stone c=4a6a7a e=40e0ff h=0.7 pack|Egyptian: funerary servants that answer when the dead call
mummypriest|Embalmer-Priest|eg|4|man|undead wrap c=c8b890 c2=e0d8c0 c3=d0a040 robe r=poison summon keep|Egyptian: a priest who embalmed himself to serve forever
sobekite|Sobek's Spawn|eg|4|man|hd=croc c=4a5a30 c2=e0d8c0 c3=d0a040 b=1.3 skirt bare w=spear water scaly|Egyptian: crocodile-headed hunters of the river reeds
uraeus|Uraeus|eg|2|snake|c=d0a040 e=ff4020 h=0.8 cobra r=fire|Egyptian: the rearing cobra that spits fire for the crown
bennu|Bennu Flame|eg|4|bird|c=ff7a20 c2=d04010 e=ffff80 fly r=fire regen h=1.2|Egyptian: the heron of the first sunrise, burning and reborn
medjed|Medjed|eg|2|spirit|c=f0f0e8 e=60c0ff r=shock blink|Egyptian: the Smiter, unseen, who shoots light from its eyes
scarab|Khepri Scarab|eg|1|spider|c=1a2a3a c2=2a4a5a e=60ff80 h=0.55 pack shell legs6 mandibles|Egyptian: beetles of the rolling sun, grown huge in the tombs
sphinx|Desert Sphinx|eg|6|beast|hd=human c=c8a060 c2=d8b070 hair=1a1a1a crown h=2.6 r=shock|Egyptian and Greek: the man-faced lion who keeps the riddle
criosphinx|Criosphinx|eg|5|beast|hn=goat hs=1.6 c=c0a070 c2=d8c090 h=2.2 charge mane|Egyptian: the ram-headed sphinx of the processional ways
hieracosphinx|Hieracosphinx|eg|4|beast|hd=bird c=b08040 c2=d0a060 wg=feather h=1.8 fly|Egyptian: the hawk-headed sphinx of the dawn
sethreaver|Reaver of Set|eg|5|man|hd=jackal c=8a3a2a c2=2a1a1a c3=d0a040 h=1.25 b=1.3 w=axe r=shock armor fur|Egyptian: storm-chosen killers in the red desert's service
apisbull|Bull of Apis|eg|3|beast|hn=bull c=1a1a1a c2=f0f0f0 h=1.6 charge crown|Egyptian: the sacred black bull, maddened in its ruined temple
shezmu|Shezmu|eg|5|man|hd=cat c=5a2a1a c2=3a0a0a c3=d0a040 b=1.3 h=1.2 w=mace drain enrage fur|Egyptian: the lion-headed demon of the wine-press and slaughter
duatgate|Gatekeeper of the Duat|eg|6|man|hd=jackal c=1a1a1a c2=d0a040 c3=d0a040 h=2 b=1.5 w=spear armor crown summon fur|Egyptian: a knife-bearing guardian of the underworld gates
nilehippo|Taweret's Brood|eg|3|beast|c=6a5a5a c2=7a6a6a h=1.6 b=1.6 water charge tusk|Egyptian: the river-horses, savage in their shallows
shedu|Shedu|me|5|beast|hd=human hn=bull c=b0a080 c2=d0b890 hair=1a1410 beard crown wg=feather h=2.2 charge|Mesopotamian: the winged bull-guardian of the palace gates
girtablilu|Girtablilu|me|4|spider|torso c=4a3a2a c2=6a5030 e=ff6020 hair=1a1410 beard sting claws w=bow r=arrow poison|Babylonian: the scorpion-men who guard the mountain gate of the sun
mushussu|Mushussu|me|5|beast|hd=snake c=3a5a6a c2=d0a040 e=ffd040 hn=short h=1.6 tail poison scaly|Babylonian: the fierce serpent-dragon of the city god
ugallu|Ugallu|me|3|man|hd=cat c=b08a50 c2=4a3a2a legs=talon w=dagger bare skirt fur|Mesopotamian: the lion-headed storm demon with a bird's feet
pazuzu|Pazuzu's Brood|me|5|man|hd=demon c=5a5a3a c2=3a3a20 wg=feather claws fly r=shock tail sting|Assyrian: wind-demons of the south-west, bringers of locusts
lamashtu|Lamashtu|me|5|man|hd=cat c=6a5a3a c2=2a2a20 claws legs=talon drain fur|Mesopotamian: the lion-headed demoness who preys on mothers
lilitu|Lilitu|me|3|man|c=d8c0b0 c2=1a1a2a hair=1a1a1a long wg=feather legs=talon noct drain fly|Mesopotamian: owl-footed night spirits of the waste
utukku|Utukku|me|2|spirit|c=6a6a5a e=ff8040 noct|Mesopotamian: restless spirits come up from the underworld
gallu|Gallu|me|3|man|hd=demon c=3a3a3a c2=1a1a1a w=mace claws pack|Mesopotamian: the underworld constables who drag the dead below
asag|Asag|me|6|elem|mat=stone c=4a4038 e=ff4020 h=1.6 spikes r=rock poison|Sumerian: the rock-demon whose army is made of stones
humbaba|Humbaba|me|6|man|hd=demon c=8a6a4a c2=3a5a2a h=2.3 b=1.7 bare skirt w=club r=fire hair=3a2a1a beard|Mesopotamian: the monstrous guardian of the Cedar Forest
anzu|Anzu|me|5|bird|hd=cat c=5a4a3a c2=8a6a3a e=ffd040 h=2 fly r=shock|Mesopotamian: the lion-headed thunderbird who stole the Tablet of Destinies
kusarikku|Kusarikku|me|3|man|hn=bull c=b08a60 c2=6a4a2a legs=hoof beard hair=1a1410 w=spear bare skirt|Mesopotamian: the bull-man who holds the gateposts of the sun
urmahlullu|Urmahlullu|me|3|centaur|lion c=c09050 c2=6a4a2a hair=1a1410 beard w=mace|Mesopotamian: the lion-centaur who guards the gate
bashmu|Bashmu|me|3|snake|c=5a3a2a e=ffa020 hn=short h=1.3 poison forelegs|Mesopotamian: the horned venom-serpent of the abyss
kulullu|Kulullu|me|2|man|c=a0b0a0 c2=4a7a8a hair=1a1a1a beard water fins r=water|Mesopotamian: the fish-man who swims up from the sweet-water deep
apkallu|Apkallu Exile|me|3|man|hd=bird c=c0a080 c2=e0d8c0 wg=feather robe w=staff r=water keep|Mesopotamian: an eagle-masked sage gone over to the chaos-mother
edimmu|Edimmu|me|2|spirit|c=5a5040 e=c0ff80 drain noct|Mesopotamian: the ghosts of the unburied, hungry for breath
uridimmu|Uridimmu|me|2|man|hd=wolf c=8a6a3a c2=5a4a2a w=mace fur|Babylonian: the mad lion-dog of the chaos-mother's eleven
gugalanna|Bull of Heaven|me|6|beast|hn=bull hs=1.6 c=6a5a8a c2=8a7aa0 e=ffffff h=3 charge enrage|Sumerian: the great bull loosed on the city when the goddess was spurned
mushmahhu|Mushmahhu|me|6|snake|c=4a1a2a e=ff2040 heads=7 h=1.8 poison|Babylonian: the seven-headed serpent of the chaos-sea
lahmu|Lahmu|me|2|man|c=b08a60 c2=6a4a2a hair=1a1410 long beard bare skirt w=spear|Mesopotamian: the hairy one, a guardian with six curls
ushumgallu|Ushumgallu|me|5|beast|hd=cat c=6a4a2a c2=3a5a3a e=ffa020 h=2 wg=bat tail r=fire scaly|Babylonian: the great lion-dragon of the abyss
umudabrutu|Storm-Beast|me|4|beast|c=4a4a5a c2=2a2a3a e=a0e0ff h=1.6 r=shock charge|Babylonian: a lion-beast made of the storm itself
alu|Alu|me|2|man|hd=faceless c=6a6a5a c2=1a1a1a robe noct|Mesopotamian: the faceless demon that lurks in empty rooms
rabisu|Rabisu|me|1|spirit|c=4a4a4a e=ff8020 h=0.7 noct|Akkadian: the lurker who waits at doorways
ghul|Ghul|ar|2|man|undead c=8a8a70 c2=3a3a30 hair=3a3a2a claws pack noct bare|Arabian: grave-robbing ghouls of the desert
marid|Marid|ar|5|man|c=4a7ab0 c2=2a3a6a c3=d0a040 h=1.5 b=1.3 bare smoke float r=water blink|Arabian: the proud water jinn of the deep
shaytan|Shaytan|ar|4|man|hd=demon c=6a2a1a c2=2a1010 hn=short smoke float r=fire blink|Arabian: the rebel jinn who whispers and burns
nasnas|Nasnas|ar|1|man|c=b08a6a c2=6a5a40 h=0.8 hop onearm oneleg|Arabian: the half-man who hops on its one leg
silat|Si'lat|ar|3|man|c=c8a080 c2=4a2a4a hair=1a1a1a long robe w=staff r=shock blink|Arabian: shape-shifting jinn-witches of the waste
roc|Roc|ar|6|bird|c=8a6a4a c2=c0a080 e=ffd040 h=4 fly|Arabian: the bird so vast it carries elephants to its nest
manticore|Manticore|ar|4|beast|hd=human c=b05030 c2=8a3020 hair=8a2a10 tail sting h=1.5 r=arrow mane|Persian: the man-eater with a human face and a tail of darts
div|Div|ar|4|man|hd=demon c=5a5a4a c2=3a2a1a hn=bull h=1.7 b=1.5 bare skirt w=club enrage|Persian: the horned demons who fought the heroes of the old kings
whitediv|White Div|ar|6|man|hd=demon c=e0e0d8 c2=8a8a80 hn=bull h=2.4 b=1.7 bare skirt w=club r=rock summon|Persian: the white giant of the mountains who blinded a king's army
peri|Fallen Peri|ar|2|man|c=e8d8c8 c2=8a6ac0 hair=e0c080 long wg=feather fly r=shock|Persian: a winged spirit barred from paradise, bitter in exile
al|Al|ar|2|man|c=8a7a6a c2=3a2a20 hair=2a2a2a long claws noct drain|Persian and Armenian: the hag who steals the breath of the newborn
karkadann|Karkadann|ar|4|beast|unicorn hs=1.6 c=7a6a5a c2=5a4a3a h=1.8 b=1.4 charge|Persian: the one-horned monster of the grasslands
shadhavar|Shadhavar|ar|2|beast|unicorn hs=1.4 c=c0a080 c2=e0d0b0 h=1.2 wail|Persian: the antelope whose hollow horns sing a fatal song
azhidahaka|Azhi Dahaka|ar|6|beast|c=3a2a3a c2=2a1a2a e=ff2020 heads=3 wg=bat tail h=2.6 r=fire poison fly scaly|Persian: the three-headed dragon of lies, chained beneath the mountain
serpentking|Serpent-Shouldered King|ar|5|man|c=c8a080 c2=6a1a1a c3=d0a040 crown snakes w=sword drain beard hair=1a1a1a|Persian: a tyrant whose shoulders sprout brain-eating serpents
hinn|Hinn|ar|1|beast|c=8a7a5a c2=6a5a40 e=ffa020 h=0.9 pack|Arabian: the weakest jinn, which take the shape of dogs
ghaddar|Ghaddar|ar|3|man|hd=demon c=6a5a3a c2=3a2a1a claws|Yemeni folklore: the jinn who terrifies travellers and drags them off
jann|Jann|ar|2|spirit|c=e0b060 e=ffff80 blink r=fire|Arabian: the desert jinn, whirlwinds with eyes
qutrub|Qutrub|ar|3|man|hd=wolf c=6a5a4a c2=3a3020 noct claws undead fur|Arabian: the wolf-ghoul of the graveyards
bakhtak|Bakhtak|ar|2|spirit|c=2a2a2a e=ff2020 noct drain h=0.8|Persian: the nightmare jinn that crushes sleepers
aeshma|Aeshma|ar|5|man|hd=demon c=8a1a10 c2=2a0a0a hn=goat b=1.3 h=1.3 w=mace enrage claws|Persian: the demon of wrath with the bloody mace
dakhanavar|Dakhanavar|ar|3|man|c=d0c8c0 c2=2a1a2a hair=1a1a1a drain noct cloak|Armenian: the mountain vampire who drinks from sleepers' feet
akvandiv|Akvan Div|ar|5|man|hd=demon c=6a5040 c2=3a2a1a h=2 b=1.6 bare skirt r=rock w=club|Persian: the wind-demon who hurled a hero into the sea
shahmaran|Shahmaran|ar|4|man|c=e0c8b0 c2=d0a040 c3=d0a040 legs=serpent crown hair=1a1a1a long r=poison|Anatolian and Persian: the serpent-queen, half woman, wise and deadly
pairika|Pairika|ar|3|spirit|c=c080e0 e=ffe0ff hair blink r=shock|Persian: the witch-stars that fall to tempt the righteous
yako|Yako|jp|2|beast|c=c86a2a c2=f0e0d0 e=60c0ff h=1.0 blink r=fire|Japanese: a wild fox spirit that burns fox-fire
kamaitachi|Kamaitachi|jp|2|beast|c=c0a080 c2=e0d0b0 h=0.6 pack fast|Japanese: sickle-clawed weasels riding the whirlwind
rokurokubi|Rokurokubi|jp|2|man|c=e8d0c0 c2=6a2a3a hair=1a1a1a long longneck noct|Japanese: by day a woman, by night a neck that stretches without end
yukionna|Yuki-onna|jp|4|spirit|c=e0f0ff e=a0e0ff hair r=frost|Japanese: the snow woman whose breath freezes travellers
nureonna|Nure-onna|jp|3|man|c=c0d0c0 c2=2a4a3a hair=0a0a0a long legs=serpent water poison|Japanese: the wet woman, serpent below, who waits by the shore
umibozu|Umibozu|jp|5|spirit|c=1a1a2a e=ffffff h=2.6 water|Japanese: the black sea-monk that rises to overturn boats
yamauba|Yamauba|jp|3|man|hd=demon c=a09080 c2=6a5a3a hair=e0e0e0 long w=dagger|Japanese: the mountain hag with a mouth atop her head
kasha|Kasha|jp|3|beast|hd=cat c=3a2a20 c2=ff6a20 e=ffd040 h=1.2 r=fire noct|Japanese: the fire-cat that steals corpses from funerals
nekomata|Nekomata|jp|2|man|hd=cat sleek c=e0d8c8 c2=c88a40 e=ffd040 tails=2 h=0.8 noct bare fur claws legs=paw|Japanese: the two-tailed cat that walks on its hind legs
ushioni|Ushi-oni|jp|5|spider|hd=bull hn=bull c=2a2020 c2=3a2a2a e=ff2020 h=1.6 poison water|Japanese: the ox-headed spider-demon of the coast
tsuchigumo|Tsuchigumo|jp|4|spider|c=4a3a2a c2=6a5a3a e=ffa020 h=1.5 r=web|Japanese: the earth-spider clan that hides in mountain caves
onryo|Onryo|jp|3|spirit|c=e0e0e8 e=ff2020 hair wail drain noct|Japanese: a vengeful ghost in burial white
onibi|Onibi|jp|1|orb|c=60a0ff e=a0d0ff blink noct|Japanese: the blue ghost-fires of the marshes
amanojaku|Amanojaku|jp|1|man|hd=demon c=6a3a2a c2=4a2a1a h=0.65 hn=short bare w=club|Japanese: the contrary little demon who provokes wickedness
hannya|Hannya|jp|4|man|hd=demon c=d0c0b0 c2=a02030 hn=short hs=1.3 hair=1a1a1a long r=fire|Japanese: a woman turned demon by jealousy
omukade|Omukade|jp|5|centipede|c=6a2a1a c2=d0a040 e=ffd040 h=1.4 poison|Japanese: the giant centipede of the mountain lake
raiju|Raiju|jp|3|beast|c=4a6ab0 c2=a0c0ff e=ffffff h=1.2 r=shock blink|Japanese: the thunder-beast that falls with the lightning
kodama|Kodama|jp|1|spirit|c=b0d0a0 e=203020 h=0.5 pack|Japanese: the tree spirits whose echo answers in the forest
orochi|Orochi|jp|6|snake|c=3a2a1a e=ff2020 heads=8 h=2 poison regen|Japanese: the eight-headed, eight-tailed serpent of the river country
mikoshi|Mikoshi-nyudo|jp|3|man|c=d0b8a0 c2=2a2a2a h=1.8 robe longneck|Japanese: the monk who grows taller the longer you look
shutendoji|Shuten-doji|jp|6|man|hd=demon c=c03020 c2=2a2a3a hn=short hs=1.5 h=1.9 b=1.6 w=club enrage|Japanese: the drunken king of the oni of the mountain
ittanmomen|Ittan-momen|jp|1|ribbon|c=f0f0e8 e=1a1a1a fly|Japanese: a flying strip of cotton that wraps the faces of the unwary
wanyudo|Wanyudo|jp|4|orb|ring c=ff6a20 e=ffd040 r=fire charge|Japanese: a burning ox-cart wheel bearing a tormented face
gaki|Gaki|jp|1|man|c=8a8a70 c2=4a4a3a h=0.8 b=0.7 bare claws pack|Japanese: hungry ghosts with swollen bellies and needle throats
nian|Nian|cn|4|beast|unicorn hs=1.3 c=a03020 c2=d0a040 e=ffd040 h=1.8 mane charge|Chinese: the new-year beast driven off by red and by fire-crackers
pixiu|Pixiu|cn|3|beast|hd=cat hn=short wg=feather c=8a9a6a c2=c0c0a0 h=1.4 fly|Chinese: the winged lion that guards treasure
taotie|Taotie|cn|5|beast|hd=demon c=6a5a3a c2=4a3a20 e=ff4020 hn=bull h=2 drain|Chinese: the glutton whose face is cast on ancient bronzes
hundun|Hundun|cn|4|sack|c=d0a040 c2=d04020 h=1.4 blink|Chinese: faceless Chaos with six legs and four wings
qiongqi|Qiongqi|cn|4|beast|hd=cat c=e09040 c2=f0f0e0 wg=feather h=1.6 fly tiger|Chinese: the winged tiger that rewards the wicked
taowu|Taowu|cn|4|beast|hd=human c=6a5a4a c2=4a3a2a tusk tail h=1.8 enrage tiger|Chinese: the stubborn tiger-man with boar's tusks
hulijing|Huli Jing|cn|3|beast|c=e08a30 c2=f0e8d8 e=ff60c0 tails=9 h=1.1 drain blink|Chinese: the nine-tailed fox who drinks the vital breath
gui|Gui|cn|1|spirit|c=8a9a8a e=80ff80 noct|Chinese: the restless ghost of one without descendants
hangingghost|Hanged Ghost|cn|2|spirit|c=e0e0e0 e=ff2020 hair wail noct|Chinese: the long-tongued ghost of the hanged
yaoguai|Yaoguai|cn|2|man|hd=boar c=6a5a40 c2=3a3a2a w=spear pack fur|Chinese: animal demons who seek immortality by eating pilgrims
xiangliu|Xiangliu|cn|6|snake|c=2a3a1a e=ffd040 heads=9 h=2 poison|Chinese: the nine-headed serpent whose blood poisons the land
jiaolong|Jiaolong|cn|5|snake|c=3a6a6a e=ffd040 hn=short h=1.8 water r=water|Chinese: the flood dragon that churns the rivers
zhenniao|Zhenniao|cn|2|bird|c=5a2a5a c2=2a6a3a e=ffd040 poison fly r=poison|Chinese: the poison-feathered bird whose plume tips a killing cup
bifang|Bifang|cn|3|bird|c=3a6ac0 c2=d03020 e=ffffff r=fire fly oneleg|Chinese: the one-legged crane that brings strange fires
jiufeng|Jiufeng|cn|5|bird|c=6a3a6a c2=a06aa0 e=ffd040 heads=9 h=1.8 fly|Chinese: the nine-headed bird of the southern marshes
niutou|Ox-Head|cn|4|man|hd=bull hn=bull c=3a2a20 c2=2a2a3a c3=d0a040 b=1.3 h=1.2 w=spear armor fur|Chinese: one of the two guardians of the underworld gate
mamian|Horse-Face|cn|4|man|hd=horse c=6a4a2a c2=2a2a3a c3=d0a040 b=1.3 h=1.2 w=spear armor fur|Chinese: the horse-faced guardian who drags the dead below
shanxiao|Shanxiao|cn|1|man|c=8a6a4a c2=5a4a30 h=0.6 hop fur oneleg|Chinese: the one-legged mountain imp that steals salt
kui|Kui|cn|4|beast|hn=short c=5a5a6a c2=3a3a4a e=a0e0ff h=1.8 r=shock charge oneleg|Chinese: the one-legged thunder-ox of the eastern sea
hanba|Hanba|cn|3|man|c=a07a50 c2=6a3a1a hair=e0c080 long bare r=fire|Chinese: the drought demon in whose steps the rivers die
yecha|Yecha|cn|3|man|hd=demon c=3a5a6a c2=2a2a2a hair=ff4020 w=spear fast|Chinese: the swift, fierce night-demons of the temple tales
shuigui|Shui Gui|cn|2|man|undead c=8aa0a0 c2=3a4a4a hair=0a0a0a long water drain|Chinese: the drowned ghost who pulls others down to take its place
yeren|Yeren|cn|2|man|c=8a5a3a c2=8a5a3a fur b=1.4 h=1.2 bare claws hair=8a4a2a|Chinese: the red-haired wild man of the deep forests
gudiao|Gudiao|cn|3|bird|hn=short c=6a5a3a c2=a08a60 e=ffd040 fly wail|Chinese: the horned eagle whose cry is a baby's
chimei|Chimei|cn|2|man|hd=demon c=4a5a3a c2=2a3a20 hair=2a3a1a long claws noct|Chinese: the mountain goblins of miasma and bog
bashe|Bashe|cn|5|snake|c=3a3a5a e=ffa020 h=2.4|Chinese: the serpent that swallows elephants whole
rakshasa|Rakshasa|in|4|man|hd=cat c=c08040 c2=6a1a2a c3=d0a040 b=1.2 h=1.15 w=sword armor r=fire claws tiger|Indian: tiger-headed night-demons, masters of illusion
vetala|Vetala|in|3|man|undead c=7a7a6a c2=3a3a2a hair=1a1a1a long wg=bat drain noct|Indian: the corpse-spirit that hangs from cremation-ground trees
pishacha|Pishacha|in|2|man|c=4a4a3a c2=2a2a20 claws bare pack noct|Indian: dark flesh-eaters of the burning grounds
bhuta|Bhuta|in|1|spirit|c=8a8a9a e=ffd0a0 noct|Indian: the restless ghost of one who died too soon
preta|Preta|in|1|man|c=9a9a80 c2=4a4a30 h=0.8 b=0.7 bare claws|Indian: hungry ghosts with tiny mouths and endless craving
asura|Asura Warlord|in|5|man|c=4a5a8a c2=6a1a1a c3=d0a040 h=1.5 b=1.4 crown w=sword armor enrage hair=1a1a1a|Indian: the titans who war with the gods for the nectar of immortality
daitya|Daitya|in|4|man|hd=demon c=5a3a3a c2=3a2a1a h=1.7 b=1.5 bare skirt w=mace|Indian: the giant sons of the dark mother, enemies of heaven
yaksha|Yaksha|in|3|man|c=4a6a4a c2=d0a040 c3=d0a040 b=1.3 crown w=club hair=1a1a1a|Indian: the treasure-guarding spirits of the roots of trees
nagawarrior|Naga Warrior|in|3|man|c=4a7a5a c2=2a4a3a c3=d0a040 legs=serpent cobra w=trident water|Indian: the serpent-folk of the underwater cities
gandabherunda|Gandabherunda|in|5|bird|c=6a3a2a c2=d0a040 heads=2 h=2.2 fly|Indian: the two-headed bird mighty enough to carry elephants
makara|Makara|in|4|beast|hd=croc c=3a6a5a c2=2a4a3a tail tusk h=1.6 water scaly trunk|Indian: the sea-creature with a crocodile's jaws and an elephant's trunk
sharabha|Sharabha|in|5|beast|hd=cat c=c0a060 c2=8a6a30 wg=feather h=2 spikes enrage fly mane legs8|Indian: the eight-legged lion-bird that tames the fierce
yali|Yali|in|4|beast|hd=cat c=8a8a7a c2=6a6a5a tusk h=1.8 mane trunk|Indian: the lion-elephant guardian of the temple pillars
churel|Churel|in|3|man|c=6a6a5a c2=3a3a3a hair=0a0a0a long noct drain claws|Indian: the vengeful ghost of a wronged woman, feet turned backwards
kabandha|Kabandha|in|4|man|headless c=6a4a3a c2=3a2a1a h=1.6 b=1.6 bare skirt claws bellymouth|Indian: the headless giant with a mouth in its belly
mahisha|Mahisha|in|6|man|hd=bull hn=bull hs=1.5 c=2a2a2a c2=4a1a1a c3=d0a040 h=1.9 b=1.6 w=axe armor enrage fur|Indian: the buffalo-demon who could not be killed by any man
pontianak|Pontianak|in|3|man|c=e0d8d0 c2=e8e8e0 hair=0a0a0a long noct drain claws robe|Malay: the white-robed ghost who smells of frangipani
penanggalan|Penanggalan|in|3|orb|hd=human c=c04040 e=ff2020 fly drain noct hair=0a0a0a|Malay: the flying head that trails its own entrails
toyol|Toyol|in|1|man|c=6a8a5a c2=4a6a3a h=0.5 bare blink|Malay: the child-spirit thief raised by sorcerers
tikbalang|Tikbalang|in|3|man|hd=horse c=3a2a20 c2=2a2018 h=1.3 b=1.1 legs=horse bare claws fur|Philippine: the horse-headed trickster of the forest paths
aswang|Aswang|in|3|man|c=8a7a6a c2=2a1a1a hair=1a1a1a long claws noct drain|Philippine: the shapeshifting eater of the dead
manananggal|Manananggal|in|4|man|c=c0a090 c2=4a1a1a hair=0a0a0a long wg=bat legs=none fly drain noct|Philippine: the self-severing winged horror of the night
bakunawa|Bakunawa|in|6|snake|c=3a4a6a e=ffffff wg=bat h=2.4 water|Philippine: the sea-serpent that rises to swallow the moon
leyak|Leyak|in|2|orb|hd=skull c=d0e0a0 e=ff4020 fly noct|Balinese: the flying head of a witch, trailing glowing guts
vritra|Vritra|in|6|snake|c=4a3a2a e=ff4020 h=2.6 hn=short summon|Vedic: the serpent of drought who swallowed the waters
nagini|Nagini|in|2|snake|c=3a5a4a e=ffd040 cobra h=0.9 poison|Indian: the lesser serpents of the naga courts
ahuizotl|Ahuizotl|ma|3|beast|c=1a2a3a c2=2a3a4a e=ffd040 h=1.1 water tailhand|Aztec: the water-dog with a hand on its tail that drowns fishermen
cipactli|Cipactli|ma|5|beast|hd=croc c=4a5a3a c2=6a4a2a e=ffa020 spikes h=2 enrage scaly|Aztec: the toothed earth-monster from whose body the world was made
tzitzimitl|Tzitzimitl|ma|4|skel|c=e0d8c0 e=ffffff wg=feather fly r=shock|Aztec: the skeletal star-demons who descend at the eclipse
camazotz|Camazotz|ma|4|man|hd=bat c=2a2a2a c2=1a1a1a wg=bat claws fly drain noct fur|Maya: the death-bat of the House of Bats
zotz|Zotz|ma|1|bird|hd=bat c=2a2a2a c2=2a2a2a wg=bat h=0.5 pack noct fly drain|Maya: the vampire bats of the underworld houses
jaguarwarrior|Cursed Jaguar Warrior|ma|3|man|hd=cat c=c89040 c2=c89040 c3=1a1a1a w=macu tiger|Aztec: jaguar knights bound to their pelts by sorcery
nahual|Nahual|ma|3|beast|hd=cat c=c89040 c2=d8a050 e=ffd040 tiger h=1.4 blink noct|Mesoamerican: the sorcerer who walks in a jaguar's skin
cihuateteo|Cihuateteo|ma|3|spirit|c=e0e0d0 e=ff4020 hair wail noct|Aztec: the restless spirits of women who died in childbirth
xtabay|Xtabay|ma|2|man|c=d8b090 c2=e0e0d0 hair=0a0a0a long drain|Maya: the woman of the ceiba tree who lures men to ruin
chaneque|Chaneque|ma|1|man|c=8a5a3a c2=6a4a2a h=0.55 pack blink|Aztec: little forest guardians who frighten souls out of trespassers
alux|Alux|ma|1|man|c=7a6a4a c2=d0d0c0 h=0.5 w=dagger|Maya: the knee-high field sprites who turn on careless farmers
sisimite|Sisimite|ma|3|man|c=4a3a2a c2=4a3a2a fur b=1.5 h=1.35 bare claws hair=3a2a1a|Maya: the shaggy mountain giant whose feet point backwards
mictlanskel|Dead of Mictlan|ma|2|skel|c=d8d0c0 e=ff6020 pack|Aztec: the bones of the dead on their four-year road
xolotl|Xolotl Hound|ma|2|beast|c=5a4a4a c2=4a3a3a e=ffa020 h=1.0 undead noct|Aztec: the dog of the evening star who guides and guards the dead
vucubcaquix|Vucub Caquix|ma|5|bird|c=c03030 c2=2a8a4a e=ffff80 crown h=2.2 fly r=fire|Maya: the vain false-sun bird with emerald teeth
zipacna|Zipacna|ma|5|man|hd=croc c=5a6a3a c2=3a4a2a h=2 b=1.6 bare skirt w=club water scaly|Maya: the crocodile-giant who built mountains overnight
cabrakan|Cabrakan|ma|6|elem|mat=stone c=6a5a4a e=ff6020 h=1.8 r=rock|Maya: the mountain-destroyer, bringer of earthquakes
itzpapalotl|Itzpapalotl|ma|5|man|hd=skull c=d0c8b0 c2=2a2a2a wg=feather claws fly r=fire|Aztec: the Obsidian Butterfly, skeletal queen of the star-demons
kisin|Kisin|ma|4|man|undead hd=skull c=c0b8a0 c2=2a1a1a w=axe summon|Maya: the stinking death-lord who shakes the earth
huaychivo|Huay Chivo|ma|3|man|hd=goat hn=goat c=2a2a2a c2=2a2a2a legs=hoof noct claws fur|Maya: the sorcerer who becomes a fire-eyed goat-beast
xiuhcoatl|Xiuhcoatl|ma|4|snake|c=d06020 e=ffff80 h=1.4 r=fire spikes|Aztec: the turquoise fire-serpent, weapon of the sun
mazacoatl|Mazacoatl|ma|2|snake|hn=antler hs=0.8 c=8a6a3a e=ffd040 h=1.0|Aztec: the antlered deer-serpent of the dry hills
tlacatecolotl|Tlacatecolotl|ma|3|man|hd=bird c=6a5a3a c2=2a2a2a wg=feather robe w=staff r=shock noct keep|Aztec: the owl-man sorcerer who sends sickness
cadejo|Black Cadejo|ma|2|beast|c=1a1a1a c2=0a0a0a e=ff2010 hn=goat h=1.3 noct|Central American folklore: the red-eyed dog that stalks late travellers
teyollocuani|Teyollocuani|ma|3|man|c=a07050 c2=2a2a2a hair=0a0a0a long robe drain w=dagger|Aztec: the heart-eater sorcerer of the night
wayob|Wayob|ma|2|spirit|c=60a080 e=ffff80 pack blink|Maya: the dream-companions of sorcerers, sent to do harm
llorona|Weeping Woman|ma|3|spirit|c=e0e0e8 e=a0c0ff hair wail water noct|Mexican folklore: the weeping ghost who searches the rivers
`;

export const TRADITIONS = { gr: 'Greek', ro: 'Roman and European folklore', no: 'Norse and Germanic', ce: 'Celtic', sl: 'Slavic and Romanian', eg: 'Egyptian', me: 'Mesopotamian', ar: 'Arabian and Persian', jp: 'Japanese', cn: 'Chinese', in: 'Indian and Southeast Asian', ma: 'Mesoamerican' };
// The creatures already in the core bestiary, by tradition (for counts and the storyboard).
export const CORE_TRADITION = { boar: 'gr', goldenlion: 'gr', griffin: 'gr', chimera: 'gr', hellhound: 'gr', cyclops: 'gr', satyr: 'gr', harpy: 'gr', gorgon: 'gr', lamia: 'gr', bull: 'gr',
  fenwolf: 'no', wight: 'no', wightarcher: 'no', troll: 'no', lindworm: 'no', wildhunt: 'no', cusith: 'ce', kelpie: 'ce', banshee: 'ce', strigoi: 'sl', rusalka: 'sl', leshen: 'sl',
  revenant: 'eg', apeth: 'eg', ifrit: 'ar', oni: 'jp', tengu: 'jp', jorogumo: 'jp', nue: 'jp', gashadokuro: 'jp', kappa: 'jp', jiangshi: 'cn', coatl: 'ma',
  wisp: 'ro', basilisk: 'ro', barghest: 'ro', golem: 'ro' };

const TIER = { hp: [0, 40, 70, 110, 170, 250, 360], dmg: [0, 8, 12, 16, 20, 25, 30], xp: [0, 25, 45, 80, 130, 200, 300], lvl: [0, 2, 4, 7, 10, 14, 18] };
const SPEED = { man: 4.4, beast: 6, horse: 7, spider: 5.4, snake: 4.3, spirit: 4.2, skel: 3.8, bird: 5.8, elem: 3, orb: 5, centaur: 6.5, rider: 7, centipede: 5, sack: 4, ribbon: 6 };
const HOME = { gr: t => (t <= 4 ? 'vale' : 'sahrun'), ro: t => (t <= 2 ? 'vale' : 'greyfen'), no: t => (t <= 3 ? 'hrimmark' : 'jotunfell'), ce: () => 'tirsidhe', sl: () => 'greyfen',
  eg: () => 'sahrun', me: () => 'sahrun', ar: () => 'sahrun', jp: () => 'kumohara', cn: () => 'kumohara', in: () => 'nagaloka', ma: () => 'quetzal' };

function parse(line) {
  const [key, name, trad, tier, kit, opts, myth] = line.split('|'), o = {}, t = +tier;
  for (const tok of opts.split(/\s+/).filter(Boolean)) {
    if (tok[0] === '@') { o.region = tok.slice(1); continue; }
    const i = tok.indexOf('='); if (i < 0) { o[tok] = true; continue; }
    const k = tok.slice(0, i), v = tok.slice(i + 1);
    o[k] = /^(c|c2|c3|e|hair|hat)$/.test(k) ? parseInt(v, 16) : /^(h|b|hs|ws|heads|tails)$/.test(k) ? +v : v;
  }
  return { key, name, trad, tier: t, kit, o, myth, region: o.region ?? HOME[trad](t) };
}
export const ROSTER = LINES.trim().split('\n').map(parse);

const RANGED = {
  fire: { color: 0xff6a20, speed: 18, dtype: 'fire', cd: 3, range: 16 }, frost: { color: 0x80d0ff, speed: 18, dtype: 'frost', cd: 3, range: 16, slow: 2 },
  shock: { color: 0x9fd0ff, speed: 30, dtype: 'shock', cd: 3.5, range: 18 }, poison: { color: 0x9aff30, speed: 16, dtype: 'hand', cd: 3.5, range: 15, poison: 4 },
  arrow: { color: 0xd8c8a0, speed: 32, dtype: 'pierce', cd: 2.4, range: 24, arrow: 1 }, rock: { color: 0x7a7468, speed: 20, dtype: 'blunt', cd: 4, range: 22, rock: 1 },
  web: { color: 0xf0f0f0, speed: 18, dtype: 'hand', cd: 4, range: 14, slow: 3 }, water: { color: 0x60a0ff, speed: 17, dtype: 'frost', cd: 3, range: 14, slow: 1.5 },
};
// Stats, abilities and resistances from tier, kit and flags.
export function statsFor(c) {
  const { tier: t, kit, o } = c, big = (o.h ?? 1) >= 1.5 && (kit === 'man' || kit === 'elem');
  const s = { name: c.name, myth: c.myth, hp: TIER.hp[t], dmg: TIER.dmg[t], xp: TIER.xp[t], speed: SPEED[kit] + (o.fast ? 1.6 : 0) - (big ? 0.6 : 0), behav: {} };
  const sz = kit === 'beast' || kit === 'snake' || kit === 'bird' ? (o.h ?? 1.3) / 1.3 : (o.h ?? 1);
  s.reach = +(2 + Math.max(0, sz - 1) * 0.9).toFixed(2); s.aggro = 20 + (o.r ? 6 : 0) + (t > 3 ? 2 : 0);
  if (o.undead || kit === 'skel') s.undead = true;
  if (kit === 'spirit' || kit === 'orb' || kit === 'ribbon' || kit === 'sack' || o.spirit) s.spirit = true;
  if (['beast', 'horse', 'spider', 'snake', 'bird', 'centipede'].includes(kit)) s.beast = true;
  const b = s.behav, res = {};
  for (const f of ['pack', 'charge', 'blink', 'wail', 'summon', 'root', 'enrage', 'hop', 'water']) if (o[f]) b[f] = 1;
  if (o.noct) b.nocturnal = 1;
  if (o.fly) { b.fly = 1; b.dive = 1; }
  if (o.float || kit === 'orb' || o.smoke) b.float = kit === 'orb' ? 1 : 0.4;
  if (kit === 'spirit' || kit === 'ribbon' || kit === 'sack') b.float = 0.6;
  if (o.regen) b.regen = 2 + t;
  if (o.poison) b.poison = 3 + Math.ceil(t / 2);
  if (o.drain) b.drain = 0.4;
  if (o.keep) b.keepAway = 11;
  if (o.r) { b.ranged = { ...RANGED[o.r], dmg: Math.round(s.dmg * 0.8) }; if (o.petrify) b.ranged.petrify = 3; if (o.r === 'arrow' && kit === 'man') b.keepAway = b.keepAway ?? 10; }
  if (s.undead) Object.assign(res, { frost: 0.6, blunt: 1.3 });
  if (s.spirit) Object.assign(res, { slash: 0.5, blunt: 0.5, pierce: 0.5, hand: 0.5 });
  if (o.mat === 'stone' || o.mat === 'metal') Object.assign(res, { slash: 0.5, pierce: 0.4, hand: 0.6, blunt: 1.4 });
  if (o.mat === 'wood') Object.assign(res, { fire: 1.8, pierce: 0.6 });
  if (o.r === 'fire') Object.assign(res, { fire: 0, frost: 1.6 });
  if (o.r === 'frost') Object.assign(res, { frost: 0, fire: 1.6 });
  if (o.scaly || o.shell) Object.assign(res, { slash: 0.8, pierce: 0.8 });
  if (Object.keys(res).length) s.resist = res;
  if (!Object.keys(b).length) delete s.behav;
  return s;
}
export const levelFor = c => TIER.lvl[c.tier];
// Loot that fits the body: hide from beasts, feathers from birds, ectoplasm from ghosts, and so on.
export function lootFor(c) {
  const { tier: t, kit, o } = c, n = t >= 4 ? 2 : 1, m = t >= 5 ? 1 : 0, out = [];
  const add = (k, a, b, p) => { if (!out.some(x => x[0] === k)) out.push([k, a, b, p]); };
  const undead = o.undead || kit === 'skel', spirit = kit === 'spirit' || kit === 'orb' || kit === 'ribbon' || kit === 'sack';
  if (undead) { add('bone', n, n + 1, 0.9); add('linen', 1, n, 0.5); }
  if (spirit) add('ecto', n, n + 1, 1);
  if (kit === 'beast' || kit === 'horse' || kit === 'centaur' || kit === 'rider') { add(o.scaly ? 'scale' : 'pelt', n, n + 1, 0.9); add(o.hn || o.tusk || o.unicorn ? 'horn' : 'fang', 1, n, 0.6); }
  if (kit === 'centipede') { add('scale', n, n + 1, 1); add('venom', 1, n, 0.7); }
  if (kit === 'bird' || o.wg === 'feather') add('feather', n + 1, n + 2, 1);
  if (kit === 'snake' || o.legs === 'serpent' || o.scaly) { add('scale', n, n + 1, 1); add('venom', 1, n, 0.6); }
  if (kit === 'spider') { add(o.sting ? 'venom' : 'silk', n, n + 1, 1); add(o.shell || o.sting ? 'scale' : 'venom', 1, n, 0.7); }
  if (kit === 'elem') add(o.mat === 'wood' ? 'wood' : o.mat === 'metal' ? 'iron' : 'clay', n + 1, n + 2, 1);
  if (kit === 'man' && !undead) { if (o.fur || o.hd) add('pelt', 1, n, 0.6); add('linen', 1, n, 0.5); if (o.w || o.armor) add(t >= 4 ? 'steel' : 'iron', 1, 1, 0.35); }
  if (o.hn) add('horn', 1, n, 0.6);
  if (o.r === 'fire' || o.mat === 'fire') add('ember', 1, n + 1, 0.7);
  if (o.poison || o.r === 'poison') add('venom', 1, n, 0.6);
  if (o.summon || o.drain) add('soul', 1, m + 1, 0.35);
  if (o.root || o.mat === 'wood') add('wood', 1, n + 1, 0.6);
  if (!out.length) add('pelt', 1, 1, 0.6);
  let rare = null;
  if (t >= 5) { const p = t >= 6 ? 0.3 : 0.18;
    rare = [o.r === 'fire' ? 'hellember' : kit === 'snake' || o.legs === 'serpent' ? 'basiliskcrest' : spirit ? 'keeningveil' : undead ? 'giantbone' : kit === 'bird' || o.wg === 'feather' ? 'griffinplume'
      : o.mat ? 'cyclopsember' : o.hn ? 'onihorn' : kit === 'man' ? ((o.h ?? 1) >= 1.5 ? 'giantbone' : 'brassheart') : 'nemean', p]; }
  const gold = kit === 'man' || kit === 'centaur' || kit === 'rider' ? 1 + t * 0.35 : spirit || undead ? 0.4 + t * 0.1 : 0;
  const ingot = o.armor ? 0.6 : kit === 'man' && o.w ? 0.3 : kit === 'elem' ? 0.6 : 0;
  return { common: out, rare, ingot, gold: +gold.toFixed(2) };
}
// Which creatures live where.
export const WILD = {};
for (const c of ROSTER) (WILD[c.region] ??= []).push(c.key);
// Which mythologies are at home in a region (for regional shops and loot).
export const regionTrads = r => Object.keys(HOME).filter(t => [1, 2, 3, 4, 5, 6].some(n => HOME[t](n) === r));
export const tradOf = key => ROSTER.find(c => c.key === key)?.trad ?? CORE_TRADITION[key] ?? null;
