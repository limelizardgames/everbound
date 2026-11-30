"""Table references based on Crafting and Gathering v0.1 and Gear & Crafting v0.2 §10."""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "crafting"))
from crafting_data import CATALYST, GATHERING


def references():
    checks = [(role[1], role[3]) for role in GATHERING]
    tiers = [
        ("Spot DC", "Set by the material: Common 10 · Uncommon 13 · Rare 16."),
        ("Your skill 1–3", "+1 to the check. Best material: Common."),
        ("Your skill 4–6", "+2 to the check. Best material: Uncommon."),
        ("Your skill 7–10", "+3 to the check. Best material: Rare."),
    ]
    harvest = ("At wrap-up, each adventurer can take one eligible material from the loot list of one creature. "
               "Use the material's gathering role and your tier in it. "
               "Each creature can be harvested once. Harvest adds to the usual loot. "
               "Epic and Legendary materials drop only.")
    gathering = [
        ("Checks", checks),
        ("Spots and gathering tiers", tiers),
        ("After a fight", [("", harvest)]),
    ]
    spots = [
        ("Haul", "Success gives 1d3, plus one per 5 over DC. Failure gives one."),
        ("Specialization tie", "+2 to check, +1 per haul and ×1.5 gathering XP."),
        ("Limits", "One spot per adventurer per scene. A spot runs dry after three hauls."),
        ("Natural 1", "Roll the region's encounter table for the noise."),
    ]
    recipes = [
        ("Camp meal · Cooking 10", "1 Wild Game + 1 other food material. Well Fed for up to 4."),
        ("Field draught · Alchemy 12", "3 Moonpetal + 1 Marsh Water. Healing Draught. Failure costs 1 Moonpetal."),
        ("Field remedy · Alchemy 12", "2 of any herb. Antidote."),
        ("Field repair · matching craft 12", "1 Iron Ingot, Cured Leather or Glimmer Dust. Restore 1 durability, "
         "or 2 on 17+. A Broken piece returns to 1. Once per item per session."),
        ("Quick snare · Leatherworking 10", "1 Cured Leather. One Snare Kit (one use)."),
        ("Hone the edge · Blacksmithing 10", "1 Coal. One ally's weapon deals +1 damage next fight."),
        ("Tune a focus · Artificing 12", "1 Glimmer Dust. One ally gets Edge on their first spell attack next fight."),
    ]
    quality = [
        ("Total", "d100 + 5 per skill level above the recipe. Skill bonus capped at +25."),
        ("One optional catalyst", f"Essence: +{CATALYST['essence-uncommon']} Uncommon, "
         f"+{CATALYST['essence-rare']} Rare, +{CATALYST['essence-epic']} Epic. A Wyrm Scale adds +{CATALYST['wyrm-scale']}."),
        ("Rarity bands", "1–75 Common · 76–95 Uncommon · 96–110 Rare · 111–125 Epic · 126+ Legendary."),
        ("Ceiling", "Novice: Rare. Journeyman: Epic. Master: Epic, or Legendary with a Legendary catalyst."),
        ("Push the forge", "One reroll at +10. Keep the new result. A raw 1–15 ruins the craft."),
    ]
    return [
        {
            "id": "craft-gathering-harvest", "kind": "reference", "name": "Gathering & harvest",
            "player": gathering,
            "gm": [
                ("Resolving a spot", spots),
                ("Who can harvest", [
                    ("Skinning", "Beasts."),
                    ("Mining", "Stone creatures."),
                    ("Herbalism", "Plants and fungus."),
                    ("Salvaging", "Constructs, undead gear and Hand fighters' kit."),
                ]),
                ("Wrap-up", [("", harvest)]),
            ],
        },
        {
            "id": "craft-quick-crafts-quality", "kind": "reference", "name": "Quick crafts & quality",
            "player": [
                ("One per adventurer per Breather", [("", "Roll Craft against the listed DC. Specialists get +2. "
                                                     "Quick crafts are Common, with no quality roll or profession XP.")]),
                ("Quick crafts", recipes),
            ],
            "gm": [
                ("Quick craft at the table", [("", "Spend ingredients from the Pack. For field repair, use "
                  "Blacksmithing with Iron Ingot, Leatherworking with Cured Leather, or Artificing with Glimmer Dust, "
                  "matching the item. A failed field draught still spends 1 Moonpetal.")]),
                ("Website gear quality", quality),
            ],
        },
    ]
