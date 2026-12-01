"""Encounter tables for when players go off-script. Draft (2026-11-30, Claude).

Roll a d20 for the region the party is in (the GM Table's Contracts tab rolls it for you):
  1-8    Creatures: a group that lives here, sized to the party (routine), from one of the region's places.
  9-12   Someone: one of the region's people (or a traveller), with what they want right now.
  13-16  Something strange: roll on the region's sights below.
  17-19  Signs: tracks or traces of one of the region's creatures (its card's "tell"). Follow them, or don't.
  20     The region's rare creature, if it has one; otherwise its strongest elite.
Use it for travel, for a party that wanders, or when a session runs short. Nothing on it moves world counters.
"""

SIGHTS = {
    "heartlands": [
        "A milestone of the old King's Road with fresh flowers left on it, and a name nobody recognizes.",
        "A burned-out cart with no bodies, no horses and a full strongbox under the seat.",
        "A wedding party on the road, short one fiddler. They'll pay well for music.",
        "Two farmers arguing over a boundary stone that has moved overnight.",
        "A scarecrow facing the wrong way. Every scarecrow in the next field faces it.",
        "A Guild runner asleep under a hedge, satchel open, a sealed letter half out.",
    ],
    "glimmering-marsh": [
        "A bell rings under the water, somewhere toward the Sunken Abbey.",
        "Crystals in a pool light up in a pattern, like a map of stars.",
        "An empty punt drifting, a lantern still lit in its bow.",
        "A marsh orc fishing with her bare hands. She offers to teach for a price.",
        "Footprints that walk into a pool and don't come out.",
        "A heron standing perfectly still on a drowned statue's head.",
    ],
    "greyridge": [
        "A knocking in the rock: three knocks, a pause, three knocks.",
        "An abandoned ore-cart full of silver-grey stone that sings when touched.",
        "A dwarven memorial carved into the cliff, with one name freshly chiselled out.",
        "A goat herd on a cliff, and a goatherd stuck on a ledge below them.",
        "Steam rising from a crack, smelling of cooking meat.",
        "A Compact patrol asking for tokens. Yours are out of date.",
    ],
    "thornwood": [
        "A ring of mushrooms with a tiny, perfect table laid inside it.",
        "A tree with a door in it, locked from the inside.",
        "Wolfkin howling a song, and one voice singing it wrong.",
        "A path that is there when you look away and gone when you look back.",
        "A Highmere hunter's snare holding a sylph by the wing.",
        "Antlers hung on a branch, decorated with ribbons: a warning or an offering.",
    ],
    "frostmarch": [
        "A Watch beacon tower with its fire laid but not lit, and fresh tracks leading away.",
        "A frozen lake with a figure under the ice, eyes open, moving very slowly.",
        "A frostlander funeral on the road: they ask strangers to carry the bier for luck.",
        "Wolves sitting in a line on a ridge, watching, not hunting.",
        "An elk skull hung with blue ice beads: Gorrak's mark. Someone has cut it down.",
        "A sled of furs, abandoned, the dogs still harnessed and whining.",
    ],
    "brinecoast": [
        "A message in a bottle, written in a hand that matches someone in the party.",
        "A lighthouse with its lamp lit and no keeper anywhere.",
        "Gulls mobbing a sea cave, and something inside throwing stones back.",
        "A reefkin child stranded in a rock pool as the tide goes out.",
        "A ship's figurehead washed ashore, its painted eyes wet as if crying.",
        "Smugglers unloading in broad daylight, waving cheerfully.",
    ],
    "cinderlands": [
        "A glass statue on the flats, so lifelike it must have been a person.",
        "Ash falls like snow, warm on the skin, for exactly one minute.",
        "An ash orc and an ember dwarf playing dice on a rock, each accusing the other of cheating.",
        "A drake's shed skin, big enough to make a tent from.",
        "A smokeborn child who walks out of the smoke, says your name, and walks back in.",
        "A hot spring with three goats sitting in it, very contented.",
    ],
    "northern-ruins": [
        "A ghostly market in a ruined square, selling things that don't exist any more.",
        "A crow that speaks one word, over and over: a name.",
        "A Hand shrine of red handprints, still wet.",
        "A royal banner hanging perfectly clean on a broken tower.",
        "Two skeletons in armor, holding hands.",
        "A Guild scout's camp, fire still warm, no scout.",
    ],
    "underdeep": [
        "Total silence. Even your own footsteps make no sound.",
        "A lantern-post with a story pinned to it, addressed to 'the King'.",
        "Glowing mushrooms that dim when you speak and brighten when you're quiet.",
        "A deep dwarf cart going the other way, its driver asking for news from the surface.",
        "A wall of pale crystal humming the Wyrm's heartbeat.",
        "A cavefoot forager stuck up a stalagmite, waving frantically.",
    ],
    "sunscour": [
        "A caravan's bones half-buried in a dune, every waterskin slit open.",
        "A mirage of Highmere's bell tower, so clear you can hear the bell.",
        "A ring of steppe orc runners racing at dawn; they invite the fastest of the party.",
        "Glass sand fused into a perfect bowl, still warm.",
        "A thornscale child guarding a single goat with enormous seriousness.",
        "A brass bell ringing somewhere on the steppe, then stopping.",
    ],
    "galeward": [
        "A sea stack carved into the shape of a giant falcon, its eyes two caves.",
        "A ravenkin courier landing beside you, checking your face against a sketch, and flying off.",
        "Rain that falls upwards in the wind off a spire.",
        "A roc's moulted feather as long as a rowing boat, drifting on the swell.",
        "A High Elf in a coracle, rowing calmly through the surf, reading a book.",
        "Kelp on the rocks arranged into letters that spell nothing, or a name.",
    ],
    "crimson-peaks": [
        "Red snow that tastes of iron.",
        "A Hand war banner planted on a ridge, unguarded.",
        "The ground shakes in a slow rhythm: the Wyrm breathing.",
        "A wounded Guild scout with a map, too weak to walk.",
        "Drake eggshells, still warm.",
        "Old carvings on a cliff: the last king, sealing the Wyrm, with five figures at his side.",
    ],
}
