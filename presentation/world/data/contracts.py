"""The contract board: repeatable jobs any table can take, so the season never runs out of things to do.
Draft (2026-11-30, Claude).

A contract is drawn from a region's board with a number (for example HL-0417). The number fixes the story (goal, patron,
site, twist and which creatures); the party's level, size and chosen difficulty fix the fight. The same number always
gives the same contract, so a Senior GM can check a result against it. The GM Table's Board tab draws them live;
generate() below is the reference version and the build checks every region can fill every goal.

Rewards per adventurer (EB-01 section 10, contract = x0.5): XP gentle 55, moderate 100, hard 150 (includes +25 for
playing). Gold and renown are a proposal (marked in the season plan): gold (20 + 8 x level) and renown (10 + 4 x level),
x0.6 gentle, x1 moderate, x1.4 hard, rounded to 5. Contracts don't move world counters on their own; story quests do.
"""

GOALS = [
    {"id": "hunt", "titles": ["Hunt the {foe}", "The {foe} Problem", "A Bounty on the {foe}"], "mix": "beast",
     "pitch": "{patron} wants the {foe} that has been troubling {site} killed or driven off.",
     "beats": ["Hear {patron} out and find the first signs at {site}.", "Track it and choose where to meet it.", "The {foe}, on ground you picked or ground it picked."]},
    {"id": "clear", "titles": ["Clear {site}", "Nest at {site}", "Trouble at {site}"], "mix": "pack",
     "pitch": "{site} is overrun with {foes}. {patron} needs it cleared before the week is out.",
     "beats": ["Scout {site} and count what's there.", "Clear the outer part without being swarmed.", "The heart of the nest."]},
    {"id": "escort", "titles": ["Escort to {site}", "The {cargo} Run", "Safe Passage"], "mix": "mixed",
     "pitch": "{patron} needs {cargo} taken safely to {site}. The last escort didn't come back.",
     "beats": ["Load up and meet the drovers.", "Trouble on the road: an obstacle that slows everyone down.", "The ambush near {site}."]},
    {"id": "recover", "titles": ["Recover the {item}", "Lost at {site}", "What Was Left Behind"], "mix": "guarded",
     "pitch": "{patron} lost {item} at {site}. It must come back intact.",
     "beats": ["Learn what happened from {patron}.", "Get into {site}.", "Find {item}, and whatever is sitting on it."]},
    {"id": "rescue", "titles": ["Find {person}", "Missing near {site}", "Bring Them Home"], "mix": "mixed",
     "pitch": "{person} went to {site} three days ago and hasn't come back. {patron} is paying for news, good or bad.",
     "beats": ["Last-seen place and a trail.", "{site}, and signs of a struggle.", "{person}, alive, and what has them."]},
    {"id": "defend", "titles": ["Hold {site}", "Until Dawn", "The Night Watch"], "mix": "pack",
     "pitch": "Something comes to {site} every night. {patron} needs it held until dawn, just once, so the workers can finish.",
     "beats": ["Prepare the ground before dark.", "The first wave tests the defenses.", "The last wave, and what leads it."]},
    {"id": "investigate", "titles": ["What Happened at {site}?", "Quiet at {site}", "The {site} Question"], "mix": "mixed",
     "pitch": "{site} has gone quiet and nobody will say why. {patron} wants the truth before rumors spread.",
     "beats": ["Witnesses who disagree.", "Clues at {site} that point somewhere unexpected.", "The culprit, cornered."]},
    {"id": "deliver", "titles": ["A Letter for {person}", "Sealed and Urgent", "The Long Way Round"], "mix": "none",
     "pitch": "{patron} needs a sealed letter in the hands of {person} at {site} by tomorrow night. Nobody else may read it.",
     "beats": ["Take the letter and the warnings that come with it.", "A hazard on the way: weather, terrain or a toll.", "Someone wants that letter; deal with them without a fight if you can."]},
    {"id": "survey", "titles": ["Map {site}", "For the Guild Cartographers", "Fill in the Blank Space"], "mix": "pack",
     "pitch": "The Guild's map of {site} is fifty years out of date. {patron} will pay map-keeper rates for a new one.",
     "beats": ["Plan the route and the measurements.", "Hazards: three skill checks the whole party shares.", "What lives there now."]},
    {"id": "gather", "titles": ["Gather {material}", "A Crafter's Order", "Fresh {material}"], "mix": "pack",
     "pitch": "{patron} pays well for fresh {material}, and the best of it grows or lies at {site}.",
     "beats": ["Learn how to collect it without spoiling it.", "Collect it at {site} (a skill check per adventurer).", "The things that live there object."]},
]

GENERIC_TWISTS = [
    "A rival party from another Guild table is after the same job. Race them, or work together and split the pay.",
    "The patron lied about one thing. It isn't a crime, but it changes what the job is really about.",
    "Weather turns: everyone has Strain on Perception until shelter is found.",
    "The foes are being driven by something bigger that isn't here yet. Leave a clue for a future quest.",
    "A local child has followed the party and won't go home.",
    "Halfway through, the patron sends a runner: the pay is doubled if it's done before nightfall.",
    "One of the foes wants to surrender and has something to say.",
    "The job site has something valuable nobody mentioned (one roll on the region's loot).",
    "A Sleeper's Hand agent is watching from a distance and runs when spotted.",
    "Nothing is what it seems: the 'monsters' were defending their young.",
]

# Unique creatures (named bosses and set-piece foes) never appear on the board.
UNIQUE = {"rusk", "old-mossjaw", "briar-queen", "frostbound-captain", "brinemaw", "brood-mother", "hollow-prophet",
          "pale-lattice", "lanternless", "drowned-abbot", "mossback-ferry-beast", "gallery-gatekeeper-construct",
          "crimson-wyrm", "sealgate-warden", "tide-witch", "thorncrown-stag", "rimeback-elk", "hand-warcaller"}

BOARDS = {
    "heartlands": {"code": "HL", "from_act": 1,
        "patrons": ["Quartermaster Bram", "Alewife Gerta Hobb of Emberfall", "Ferrywarden Pipkin Rush", "Old Teodric of the Lantern Company", "a worried farmer named Corrin", "the Highmere wardens' sergeant"],
        "sites": ["the old mill above Emberfall", "the Bellwater weir", "the Tumblehill orchards", "a burned waystation on the Ashen Road", "the Highmere sewers", "the chalk pits south of the Crossroads", "the Kingsmile milestones", "the hedge-maze at the Copper Kettle"],
        "items": ["a wagon of salt", "the Emberfall harvest ledger", "a lantern from the Lantern Company", "a wedding ring", "the ferry's iron chain key"],
        "people": ["a carter named Wil", "Gerta Hobb's nephew", "a Guild runner", "the miller's daughter", "an old road-warden"],
        "cargo": ["grain", "ale casks", "lamp oil", "letters for the Guild"],
        "materials": ["Moonpetal", "Rough Hide", "Iron Ore", "honeycomb"],
        "twists": ["The bandits left a mark only Rusk's old crew uses.", "The orchard sprites are fond of the party and follow them home.", "A cart has broken down on the only bridge."]},
    "glimmering-marsh": {"code": "GM", "from_act": 1,
        "patrons": ["Mother Wren", "Scholar Ines Varo", "Reeve Grusha Mudfoot", "Old Fennick Weedwhistle", "a Silverfen eel-fisher"],
        "sites": ["the Glasswater shallows", "a drowned chapel in the reeds", "the Mossback ferry landing", "the eel traps east of Reedholm", "a crystal bank that hums at night", "the peat cuttings", "the heron rookery", "a sunken causeway"],
        "items": ["a crystal-cutting kit", "the abbey's tide-chart", "Mother Wren's lost spectacles", "a punt full of herbs", "a drowned bell clapper"],
        "people": ["an apprentice scholar", "Fennick's grandson", "a reed-cutter", "a pilgrim from Highmere", "a marsh orc courier"],
        "cargo": ["crystal shards", "dried herbs", "eel barrels", "medicines"],
        "materials": ["Glimmer Dust", "Marsh Water", "Moonpetal", "reed-silk"],
        "twists": ["The water rises a hand's width every hour.", "A fenwisp is leading the party somewhere on purpose.", "The crystals hum louder when someone lies."]},
    "greyridge": {"code": "GR", "from_act": 1,
        "patrons": ["Foreman Dagna", "Thane Borga Ironsworn", "Tinker Brassjaw", "Runesmith Kell Ashgrip", "Mother-Forge Unit Seven"],
        "sites": ["Whisperstone's upper galleries", "a flooded side-shaft", "the Spoil Heaps", "the old ore-cart line", "a collapsed forge", "the Compact's toll bridge", "a bat-choked chimney", "the Deepgate's outer hall"],
        "items": ["a dwarven survey rod", "a crate of blasting powder", "the Forgeworks' master key", "a runestone", "a miner's lucky hammer"],
        "people": ["a young miner", "a lost knocker-catcher", "a Compact clerk", "an ironforged messenger", "Dagna's cousin"],
        "cargo": ["ore", "tools", "powder kegs", "forged parts"],
        "materials": ["Iron Ore", "Glimmer Dust", "copper", "cave moss"],
        "twists": ["The tunnels echo, and the echo answers.", "A knocker is willing to trade information for shiny things.", "The floor is weaker than it looks: an Athletics check or a fall."]},
    "thornwood": {"code": "TW", "from_act": 2,
        "patrons": ["Warden Ilsevel", "Packmother Hrenna", "Elder Thistledown", "Moot-caller Fenn Lacewing", "a woodfoot charcoal-burner"],
        "sites": ["the bramble wall on the south trail", "a moth-lit glade", "the Packstone hunting grounds", "a ring of standing birches", "an old woodcutter's camp", "the badger hills", "a stream that runs backward", "the orchard at Briarwatch"],
        "items": ["a carved clan totem", "a bow of living wood", "a jar of moth-light", "a sylph's song-reed", "a Court message-leaf"],
        "people": ["a rabbitkin scout", "a wolfkin cub", "a Court messenger", "a lost Highmere hunter", "a sylph who flew too far"],
        "cargo": ["honey", "living-wood saplings", "Court gifts", "healing moss"],
        "materials": ["Moonpetal", "Rough Hide", "living-wood bark", "moth-silk"],
        "twists": ["The trees are listening and will tell the Court everything.", "A beastkin clan claims the job site as theirs.", "Fire is forbidden here, even to fight."]},
    "frostmarch": {"code": "FM", "from_act": 2,
        "patrons": ["Jarl Sigrun Halde", "Ice-speaker Gorrak", "Lorekeeper Aelith Snowmere", "Sergeant Hale", "a Rimeford trapper"],
        "sites": ["a Watch fort on the King's Road", "the frozen lake's fishing huts", "a cairn line in the snow", "the Rimeford woodlots", "an ice cave", "the old Watch beacon", "a snowbound pass", "the Whitethorn gardens under ice"],
        "items": ["a Watch banner", "a sled of furs", "a frost-elf tuning fork", "Hale's old sword", "a box of Watch records"],
        "people": ["a trapper", "a frost orc ice-fisher", "a Whitethorn page", "a Watch deserter", "a herder's child"],
        "cargo": ["grain", "firewood", "furs", "lamp oil"],
        "materials": ["Rough Hide", "frost-lichen", "Iron Ore", "elk horn"],
        "twists": ["A whiteout: the party can't see more than 3 squares.", "The ice cracks under heavy armor.", "The dead here only rise when someone speaks."]},
    "brinecoast": {"code": "BC", "from_act": 2,
        "patrons": ["Harbormistress Ysolde Brine", "Captain Mara Quell", "Pearl-speaker Ommu", "Eyrie-mother Kesska", "a Saltmere fishwife"],
        "sites": ["the Saltmere docks at low tide", "a sea cave", "the Reefward shallows", "a wreck on the outer rocks", "the gull cliffs", "a smugglers' stair", "the salt pans", "a lighthouse with no keeper"],
        "items": ["a ship's log", "a chest of Saltreach pearls", "a harbor seal", "a captain's compass", "a reefkin song-shell"],
        "people": ["a cabin boy", "a reefkin diver", "a Gull Company sailor", "a customs clerk", "an eaglekin fledgling"],
        "cargo": ["salt", "pearls", "fish", "ship's timber"],
        "materials": ["coral", "Marsh Water", "sea-glass", "Rough Hide"],
        "twists": ["The tide turns halfway through: half the map floods.", "The crew who hired the party are secretly wreckers.", "A storm rolls in: lightning strikes the tallest creature each round on a 6."]},
    "cinderlands": {"code": "CL", "from_act": 3,
        "patrons": ["Forge-thane Ruuk Embermantle", "War-chief Askra", "Smoke-reader Vesh", "a Cinderhold glassblower", "a smokeborn herder"],
        "sites": ["the slag pits", "a lava tube", "the herd pastures under ash", "a glassworks on the flats", "Kharrow's lower vents", "a sulfur spring", "an abandoned ember-dwarf outpost", "the obsidian fields"],
        "items": ["a glass lens", "a drake-shell shield", "an ember-dwarf forge seal", "Vesh's smoke-mirror", "a crate of fire salts"],
        "people": ["an ash orc scout", "a glassblower's apprentice", "a smokeborn child", "a herder", "an ember dwarf exile"],
        "cargo": ["glass", "fire salts", "obsidian", "water casks"],
        "materials": ["Ember Shard", "obsidian", "fire salts", "Rough Hide"],
        "twists": ["The ground is hot: anyone who stays still ends their turn taking 1 fire.", "Kharrow rumbles: everyone Resists Grace vs 12 or falls Prone.", "Ash orcs and ember dwarves both claim the reward."]},
    "northern-ruins": {"code": "NR", "from_act": 3,
        "patrons": ["a Guild scout captain", "High Warden Aldric Venn's aide", "a Kingsfall relic-hunter", "Lorekeeper Aelith Snowmere", "a Free Company sergeant"],
        "sites": ["a ruined guard tower", "the Kingsfall crypt steps", "a briar-choked courtyard", "a burned Hand camp", "the old royal road", "a collapsed chapel", "the lantern line at the Hollow's edge", "a sunken throne-room"],
        "items": ["a royal seal", "a scout's report", "a Hand ritual knife", "a crown fragment", "a herald's horn"],
        "people": ["a missing scout", "a relic-hunter", "a Hand defector", "a Free Company runner", "a Kingsfall ghost's last descendant"],
        "cargo": ["siege tools", "medicines", "scout supplies", "relics for the vault"],
        "materials": ["Glimmer Dust", "Iron Ore", "grave-moss", "ash-glass"],
        "twists": ["The dead here remember the old king and obey anyone who wears his colors.", "The Hand is watching: Seal pressure rises by 1 if the party is seen.", "The ruins shift at night: the way back is different."]},
    "underdeep": {"code": "UD", "from_act": 3,
        "patrons": ["Speaker Nyx Veyl", "Deepwarden Holt Gravelbeard", "Forager-chief Mabbet Dimwhistle", "Gate-sergeant Hulda Brake", "a Lanternfall lamplighter"],
        "sites": ["a fungus forest", "the deep road", "a crystal grotto", "a flooded cistern", "the lamplighters' tunnels", "a stalker's larder", "a mushroom farm", "the edge of the Pale Lattice"],
        "items": ["a lantern of deep-glass", "a spore-sample case", "a Compact toll-token", "a deep-elf map", "a lattice shard in a lead box"],
        "people": ["a cavefoot forager", "a lamplighter", "a deep dwarf miner", "a deep elf listener", "a lost surface trader"],
        "cargo": ["lamp oil", "mushrooms", "deep-glass", "Compact iron"],
        "materials": ["Glimmer Dust", "cave moss", "deep-glass", "spore-silk"],
        "twists": ["Total darkness: no light works for the first scene.", "The lattice hums, and everyone hears the Wyrm's heartbeat.", "The foragers want the creatures alive."]},
    "sunscour": {"code": "SS", "from_act": 3,
        "patrons": ["Well-mother Saffa Idrene", "Rahim Tal", "Runner-chief Ozka Longstride", "Warden Kesh of Thornwall", "a Khezra water seller"],
        "sites": ["the caravan way", "a salt pan", "the deep dunes", "the steppe's long grass", "a dry well", "Thornwall's lower lanes", "a buried tower top", "the Running Grounds stones"],
        "items": ["a water ledger page", "a caravan bell", "a sealed skyborn letter", "a cask of spring water", "a glass-bead veil"],
        "people": ["a lost caravan driver", "a steppe orc runner", "a thornscale child", "a water seller", "a serpentkin go-between"],
        "cargo": ["water casks", "salt", "glass beads", "dates"],
        "materials": ["Fire Salts", "Rough Hide", "obsidian", "Wild Game"],
        "twists": ["The heat: anyone in heavy armor ends each turn taking 1 damage unless they drank this hour.", "A glass storm hides everything beyond 4 squares.", "The raiders are thirsty, not cruel: water ends the fight."]},
    "galeward": {"code": "GW", "from_act": 2,
        "patrons": ["Speaker Kestrel Vane", "Old Grimmeld", "Harbourmistress Tova", "Lorewarden Isarael Lanthorn", "a skyborn family elder"],
        "sites": ["a sea stack ledge", "the Gullstair", "a storm reef", "a kelp cove", "a rope bridge", "a roc nest", "Lanthorn's library cliff", "the message perches"],
        "items": ["a sealed letter", "a roc egg", "a storm-glass bead", "an oilskin book", "a ship's chart"],
        "people": ["a lost fledgling", "a courier", "a High Elf scholar", "a stranded sailor", "an egg poacher"],
        "cargo": ["letters", "rope", "fish", "storm-glass"],
        "materials": ["Kelp", "sea-glass", "coral", "Fresh Fish"],
        "twists": ["The wind: every ranged attack has Strain, and anyone at a ledge's edge Resists Grace vs 12 or slides 1 square.", "A storm comes in against the wind.", "The skyborn want it done without killing a roc."]},
    "crimson-peaks": {"code": "CP", "from_act": 4,
        "patrons": ["High Warden Aldric Venn", "a Guild war captain", "Old Teodric of the Lantern Company", "Captain Mara Quell", "Thane Borga Ironsworn"],
        "sites": ["the red road", "a Hand outpost", "a scree slope", "a supply camp", "the high ridge", "a burned shrine", "a drake roost", "the war camp's outer palisade"],
        "items": ["a war banner", "a ballista bolt crate", "a ward stone", "a scout map", "a healer's chest"],
        "people": ["a missing war scout", "a captured Guild runner", "a Hand deserter", "a Free Company captain", "a healer"],
        "cargo": ["ballista bolts", "ward stones", "rations", "bandages"],
        "materials": ["Ember Shard", "Iron Ore", "ash-glass", "Red Gold"],
        "twists": ["The Wyrm stirs: every creature takes 2 fire at the end of round 3.", "A Hand war band is close: the fight has a second wave.", "The war camp needs the party back by dawn for a muster."]},
}

PER_PLAYER = {"gentle": 1, "moderate": 2, "hard": 2.5}
COST = {"Critter": 1, "Minion": 1, "Standard": 2, "Elite": 4}


class Rng:
    """mulberry32, the same generator the site uses, so the same number gives the same contract."""
    def __init__(self, seed):
        self.a = seed & 0xFFFFFFFF

    def next(self):
        M = 0xFFFFFFFF
        self.a = (self.a + 0x6D2B79F5) & M
        a = self.a
        t = ((a ^ (a >> 15)) * (1 | a)) & M
        t = ((t + (((t ^ (t >> 7)) * (61 | t)) & M)) & M) ^ t
        return ((t ^ (t >> 14)) & M) / 4294967296

    def pick(self, xs):
        return xs[int(self.next() * len(xs))]


def roster(creatures, tiers_of):
    return {t: sorted(c for c in creatures if tiers_of.get(c) == t and c not in UNIQUE) for t in COST}


def groups(region, places, region_creatures, tiers_of):
    """Foe groups for a region: the creatures listed together at each of its places (so a contract's foes belong
    together), plus the whole region as a fallback. A group needs at least a Minion or a Standard."""
    out = []
    for p in places:
        if p["region"] != region:
            continue
        r = roster(p["creatures"], tiers_of)
        if r["Minion"] or r["Standard"]:
            out.append(sorted(set(p["creatures"])))
    out.append(sorted(region_creatures))
    return out


def build_foes(rng, mix, ros, budget, size):
    """Spend the budget on one group's roster. Returns [(creature id, count)]."""
    if mix == "none":
        return []
    out = {}
    def add(c):
        out[c] = out.get(c, 0) + 1
    left = budget
    lead = {"beast": ["Elite", "Standard"], "guarded": ["Standard", "Elite"], "mixed": ["Standard"], "pack": []}[mix]
    for t in lead:
        if ros[t] and COST[t] <= left:
            add(rng.pick(ros[t])); left -= COST[t]; break
    kinds = [rng.pick(ros["Minion"]), rng.pick(ros["Minion"])] if ros["Minion"] else []
    cap = size + (2 if mix == "pack" else 0)
    n = 0
    while kinds and left >= 1 and n < cap:
        add(kinds[n % 2]); left -= 1; n += 1
    s = 0
    while ros["Standard"] and left >= 2 and s < 3:
        add(rng.pick(ros["Standard"])); left -= 2; s += 1
    if left >= 1 and ros["Critter"]:
        add(rng.pick(ros["Critter"]))           # a critter pack counts as one point
    return sorted(out.items())


def cap(t):
    """Capital letter at the start of every sentence (patrons and sites are written in lower case)."""
    out, up = [], True
    for ch in t:
        if up and ch.isalpha():
            out.append(ch.upper()); up = False
        else:
            out.append(ch)
            if ch in ".!?":
                up = True
            elif not ch.isspace():
                up = False
    return "".join(out)


def fill(t, ctx):
    for k, v in ctx.items():
        t = t.replace("{" + k + "}", v)
    return t


def generate(region, number, level, size, difficulty, foe_groups, tiers_of, names):
    b = BOARDS[region]
    rng = Rng(number * 7919 + sum(map(ord, region)))
    goal = rng.pick(GOALS)
    # the story is fixed by the number: pick the story parts before anything depends on party size
    ctx = {"patron": rng.pick(b["patrons"]), "site": rng.pick(b["sites"]), "item": rng.pick(b["items"]),
           "person": rng.pick(b["people"]), "cargo": rng.pick(b["cargo"]), "material": rng.pick(b["materials"])}
    twist = rng.pick(b["twists"] + GENERIC_TWISTS)
    title_t = rng.pick(goal["titles"])
    group = rng.pick(foe_groups)
    foes = build_foes(Rng(number * 31 + 7 + sum(map(ord, region))), goal["mix"], roster(group, tiers_of),
                      int(PER_PLAYER[difficulty] * size), size)
    main = max(foes, key=lambda f: (COST[tiers_of[f[0]]], f[1]))[0] if foes else None
    ctx["foe"] = names[main] if main else "trouble"
    ctx["foes"] = " and ".join(names[c].lower() + ("s" if n > 1 else "") for c, n in foes) or "trouble"
    mult = {"gentle": 0.6, "moderate": 1, "hard": 1.4}[difficulty]
    r5 = lambda x: int(5 * round(x / 5))
    return {"code": f"{b['code']}-{number:04d}", "region": region, "goal": goal["id"], "title": cap(fill(title_t, ctx)),
            "patron": ctx["patron"], "site": ctx["site"], "pitch": cap(fill(goal["pitch"], ctx)),
            "beats": [cap(fill(x, ctx)) for x in goal["beats"]], "twist": twist, "foes": foes,
            "level": level, "size": size, "difficulty": difficulty,
            "reward": {"xp": {"gentle": 55, "moderate": 100, "hard": 150}[difficulty],
                       "gold": r5((20 + 8 * level) * mult), "renown": r5((10 + 4 * level) * mult)}}
