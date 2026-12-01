"""Season 1 world: the realm, its history spine, regions, peoples and factions. Draft (2026-11-30, Claude).

Everything here is seed content that the owner can rename. Season rule (EB-12, Approved): names inside a season's
world never use "Everbound". Existing places, creatures and NPCs from EB-09, the Bestiary and the 43 cards keep
their names, positions and roles.
"""

REALM = {
    "name": "Caldreth",
    "tagline": "A broken kingdom that still keeps one promise: the Wyrm stays asleep.",
    "summary": (
        "Caldreth is a temperate realm between a cold northern sea and the warm southern Saltreach. Two hundred years "
        "ago its last king died holding the north against the Crimson Wyrm. The twelve peoples of the realm sealed the "
        "Wyrm beneath the Crimson Peaks with five sigils, then split the sigils between five keepers so no single hand "
        "could open the seal. The kingdom never recovered. Its roads became trade routes, its forts became ruins, and "
        "its capital, Kingsfall, became a name on old maps. Highmere's Adventurers Guild is the closest thing Caldreth "
        "has to a crown today."
    ),
    "history": [
        ("The Burning", "The Crimson Wyrm rises from the northern peaks and burns the old north for a generation. "
                        "The Black Hollow is the scar of its first landing."),
        ("The Sealing", "The last king of Caldreth falls at the Sealgate. The twelve peoples bind the Wyrm with five sigils "
                        "and give one to each of five keepers: the Kingsfall crown, the Northern Watch, the Abbey of the Tide, "
                        "the Whisperstone deep-hall and the Thornwood court."),
        ("The Long Quiet", "Two hundred years of peace. The Old King's Road and the Ashen Road carry trade. The keepers die "
                           "out or forget. Three sigils pass into the Guild's vault in Highmere as heirlooms and gifts."),
        ("The Waking (now)", "The seal weakens. A cult called the Sleeper's Hand begins hunting the two missing sigils so the "
                             "Wyrm can wake at full strength. The Northern Watchtower falls, caravans vanish on the Ashen Road "
                             "and the Guild opens its founding charter."),
    ],
    "sigils": [
        {"n": 1, "name": "The Crown Sigil", "status": "In the Guild vault", "note": "Recovered from Kingsfall long ago."},
        {"n": 2, "name": "The Tide Sigil", "status": "In the Guild vault", "note": "A gift from the last abbot of the Sunken Abbey before the waters rose."},
        {"n": 3, "name": "The Deep Sigil", "status": "In the Guild vault", "note": "Traded by the dwarves of Hammerdeep for the Guild's oath of aid."},
        {"n": 4, "name": "The Watch Sigil", "status": "Lost at the Northern Watchtower", "note": "In the captain's quarters (Ashes of the Watchtower)."},
        {"n": 5, "name": "The Thorn Sigil", "status": "Taken by the Sleeper's Hand", "note": "Stolen from the Thornwood court and carried to the Black Hollow (Act III)."},
    ],
    "why_sigils": (
        "With all five sigils the Guild can open the Sealgate on its own terms and face a half-woken Wyrm. If the Hand "
        "gathers them first, the Wyrm wakes whole. Reaching five sigils unlocks the Crimson Wyrm raid (EB-09)."
    ),
}

# Map space: x and y are percentages of a 16:9 chart (the site's WorldMap uses the same space).
REGIONS = [
    {
        "id": "heartlands", "name": "The Heartlands", "act": 1, "levels": "1-3", "ranks": "F-D",
        "color": "#C9A55A", "climate": "Rolling farmland, hedgerows and river meadows",
        "peoples": ["Plainsfolk humans", "Hillfoot and Riverfoot halflings", "Rabbitkin and Foxkin beastkin", "Woodforged forgeborn"],
        "summary": "The safe middle of Caldreth, and the Guild's home. Farms, mills and market towns along the River Aldwen.",
        "tension": "The Ashen Road is choked by bandits who answer to someone else. The Hand recruits in the taverns.",
        "landmarks": "The River Aldwen, the Ashen Road, the Highmere bell tower",
        "status": "known",
    },
    {
        "id": "glimmering-marsh", "name": "The Glimmering Marsh", "act": 1, "levels": "1-4", "ranks": "F-C",
        "color": "#46BDD6", "climate": "Reed fens, crystal pools and slow channels that glow on moonless nights",
        "peoples": ["Marshfoot halflings", "Marsh orcs", "Riverkin tidekin", "Moth and Dragonfly sylphs"],
        "summary": "A wide fen west of Highmere where crystals hum beneath the water. Stilt villages, ferry beasts and lantern-lit causeways.",
        "tension": "The Silverfen crystals answer to the Wyrm's heartbeat. The Sunken Abbey's bells ring again.",
        "landmarks": "Silverfen, the Glasswater Pools, the drowned Abbey of the Tide",
        "status": "known",
    },
    {
        "id": "greyridge", "name": "The Greyridge", "act": 1, "levels": "2-5", "ranks": "E-C",
        "color": "#9AA3B5", "climate": "Grey granite ridges, spoil heaps, mine heads and foundry smoke",
        "peoples": ["Mountain and Hill dwarves", "Cavefoot halflings", "Mountain orcs", "Highlander humans in the high villages", "Stoneforged, Ironforged and Bronzeforged forgeborn", "Crystal dwarves"],
        "summary": "The iron spine of the east. Dwarven holds and Forgeborn foundries, and the abandoned Whisperstone Mines.",
        "tension": "Voices in the deep galleries. The dwarves sealed a door at the bottom of Whisperstone and won't say why.",
        "landmarks": "Hammerdeep Hold, the Forgeworks, the Whisperstone Mines, the Deepgate",
        "status": "known",
    },
    {
        "id": "thornwood", "name": "The Thornwood", "act": 2, "levels": "2-5", "ranks": "E-C",
        "color": "#4ADE80", "climate": "Old-growth forest, bramble walls and glades lit by moths",
        "peoples": ["Wood elves", "Woodfoot halflings", "Wolfkin, Foxkin, Catkin and Bearkin beastkin", "Butterfly, Lacewing and Cicada sylphs"],
        "summary": "A great forest north-west of the Heartlands. Its court once kept the Thorn Sigil and lost it.",
        "tension": "The Thornwood court is split over the theft. Brambles are closing the old roads, and something rules the barrow under the Hollow Oak.",
        "landmarks": "Briarwatch, the Mothlight Glades, Packstone Moot",
        "status": "rumored",
    },
    {
        "id": "frostmarch", "name": "The Frostmarch", "act": 2, "levels": "3-6", "ranks": "E-B",
        "color": "#BFE3F2", "climate": "Pine stands, snowfields, frozen fords and roadside cairns",
        "peoples": ["Frostlander humans", "Frost elves", "Frost orcs (clans from the frozen lands farther north)", "Highlander humans in the hill country"],
        "summary": "The cold north along the Old King's Road, once held by the Northern Watch.",
        "tension": "The Watchtower has fallen and its garrison went through the gate. The dead walk the road at night.",
        "landmarks": "The Old King's Road, the Northern Watchtower, Rimeford, the Cairnfields",
        "status": "known",
    },
    {
        "id": "brinecoast", "name": "The Brinecoast", "act": 2, "levels": "3-6", "ranks": "D-B",
        "color": "#6FA8DC", "climate": "Salt cliffs, coves, reefs and the warm Saltreach sea",
        "peoples": ["Coastlander humans", "Reefkin, Sharkkin and Raykin tidekin", "Hawkin, Eaglekin and Falconkin skyborn", "Serpentkin drakari", "Moon elves, keepers of the tidal crossings", "Deepkin tidekin off the dark shelves"],
        "summary": "Caldreth's southern coast. Port Saltmere ships Heartlands grain, and the Reefward trades pearls and storm-glass.",
        "tension": "Wreckers lure ships onto the rocks, and the Hand pays them in red gold. Something huge feeds off the Reefward.",
        "landmarks": "Port Saltmere, the Reefward, Gullcry Aerie",
        "status": "rumored",
    },
    {
        "id": "cinderlands", "name": "The Cinderlands", "act": 3, "levels": "4-7", "ranks": "C-A",
        "color": "#E0533D", "climate": "Ash plains, obsidian flats and a smoking volcano",
        "peoples": ["Ember dwarves", "Ash orcs", "Cinderborn, Smokeborn and Paleash ashborn", "Drakekin and Wyrmkin drakari"],
        "summary": "Volcanic country south-east of the Greyridge, where the Wyrm's heat comes closest to the surface.",
        "tension": "Mount Kharrow's drakes are breeding. The Ashborn say the Wyrm is dreaming through the mountain.",
        "landmarks": "Cinderhold, Smokeveil, the Glass Flats, Mount Kharrow",
        "status": "unknown",
    },
    {
        "id": "northern-ruins", "name": "The Northern Ruins", "act": 3, "levels": "5-8", "ranks": "C-S",
        "color": "#A78BFA", "climate": "Burned forests, broken walls and the red stone of the old north",
        "peoples": ["Few live here. Ravenkin and Owlkin skyborn keep watch posts. Thornhorn and Duskhorn ashborn wander the ruins"],
        "summary": "What is left of the old kingdom's heart: Kingsfall, the Black Hollow, and the road to the Sealgate.",
        "tension": "The Sleeper's Hand holds the Black Hollow and the Thorn Sigil. Green lights rise every night.",
        "landmarks": "Kingsfall, the Black Hollow, the Thornbriar Courts, the Sealgate",
        "status": "known",
    },
    {
        "id": "underdeep", "name": "The Underdeep", "act": 3, "levels": "6-9", "ranks": "B-S",
        "color": "#7DD3FC", "climate": "Lightless caverns, fungus forests and crystal lattices beneath the Greyridge",
        "peoples": ["Deep elves", "Deep dwarves", "Cavefoot halflings", "Deepkin tidekin", "Crystalforged forgeborn", "Crystaldrake drakari"],
        "summary": "A second world under the Greyridge, reached through the Deepgate. The Wyrm's roots run through it.",
        "tension": "A crystal mind is waking in the lattice and singing the Wyrm's song. The deep cities are choosing sides.",
        "landmarks": "Lanternfall, the Gloomcap Warrens, the Pale Lattice",
        "status": "unknown",
    },
    {
        "id": "crimson-peaks", "name": "The Crimson Peaks", "act": 4, "levels": "8-10", "ranks": "B-SS",
        "color": "#FF7A5C", "climate": "Red stone mountains, ash snow and the sealed gate",
        "peoples": ["None who will speak of it"],
        "summary": "The edge of the known world, and the Wyrm's prison. The season's finale raid.",
        "tension": "Dust shakes from the Sealgate. Every sigil recovered weakens the Wyrm, and so does every sigil the Hand loses.",
        "landmarks": "The Sealgate, the Wyrm's Hollow",
        "status": "unknown",
    },
    {
        "id": "sunscour", "name": "The Sunscour Expanse", "act": 3, "levels": "4-7", "ranks": "C-A",
        "color": "#F0D79A", "climate": "Red dunes, salt pans and a grass steppe beyond the Glass Flats",
        "peoples": ["Dune Dweller humans", "Steppe orcs", "Thornscale and Serpentkin drakari"],
        "summary": "Desert and steppe south-east of the Cinderlands, reached by the caravan way from Smokeveil. No story quests this season: contracts, trade and travel.",
        "tension": "Caravans from the Sunscour have stopped coming. Khezra's spring is failing.",
        "landmarks": "Khezra Oasis, the Running Grounds, Thornwall Ravine, the deep dunes",
        "status": "rumored",
    },
    {
        "id": "galeward", "name": "The Galeward Spires", "act": 2, "levels": "3-6", "ranks": "D-B",
        "color": "#E5E7EB", "climate": "Sea stacks, storm reefs and wind-carved spires off the far north-west",
        "peoples": ["Hawkin, Eaglekin, Falconkin, Owlkin and Ravenkin skyborn", "High elves"],
        "summary": "The skyborn homeland: islands in the Hoarwater, reached by ship from Whitethorn Hall or Port Saltmere. No story quests this season: contracts, trade and travel.",
        "tension": "Skyborn messengers have started arriving in Highmere with sealed letters for the High Warden.",
        "landmarks": "The Aerie of the Hundred Winds, Gullstair Landing, Lanthorn Springs, the Spires",
        "status": "rumored",
    },
]

FACTIONS = [
    {"name": "The Adventurers Guild", "seat": "Highmere", "role": "Every adventurer starts here. Recover the sigils, protect the realm, keep the Wyrm asleep or face it on our terms.",
     "people": ["High Warden Aldric Venn (the Guild's in-world head; stern, keeps the sigil vault)", "Quartermaster Bram (Guild Hall supply)", "Bryn Tallow (merchant's daughter who brings The Missing Caravan to the Guild)"]},
    {"name": "The Sleeper's Hand", "seat": "The Black Hollow", "role": "This season's rival faction. Cultists who call the Crimson Wyrm 'the Sleeper' and want it free. Recruit the desperate, pay in red gold, sabotage sigil hunts.",
     "people": ["The Hollow Prophet (leader, never seen unmasked)", "Rusk (bandit captain on their payroll, may not know who pays him)", "Brother Calloway (Highmere recruiter posing as a priest of the Tide)"]},
    {"name": "The Free Companies", "seat": "Port Saltmere and the Ashen Crossroads", "role": "Mercenary companies loyal to coin. They take contracts from either side.",
     "people": ["Captain Mara Quell of the Gull Company (Port Saltmere)", "Old Teodric of the Lantern Company (Ashen Crossroads)"]},
    {"name": "The Thornwood Court", "seat": "Briarwatch", "role": "Elven and beastkin court that kept the Thorn Sigil. Split between those who blame the Guild and those who want its help.",
     "people": ["Warden Ilsevel (wood elf, wants the sigil back quietly)", "Packmother Hrenna (wolfkin, wants blood)"]},
    {"name": "The Hammerdeep Compact", "seat": "Hammerdeep Hold", "role": "Dwarven and forgeborn holds of the Greyridge. Gave the Deep Sigil to the Guild; owe and are owed.",
     "people": ["Thane Borga Ironsworn (mountain dwarf)", "Foreman Dagna (Whisperstone)", "Mother-Forge Unit Seven (ironforged foundry speaker)"]},
    {"name": "The Saltreach Traders", "seat": "Port Saltmere", "role": "Merchant houses and the Reefward pearl guilds. Rich, nervous, and quietly paying wreckers' protection money.",
     "people": ["Harbormistress Ysolde Brine", "Pearl-speaker Ommu (reefkin)"]},
]
