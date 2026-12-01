"""Generate printable NPC cards from the world and crafting sources."""
import json
import re
import sys
from pathlib import Path

PRESENTATION = Path(__file__).resolve().parents[2]
CARDS = PRESENTATION / "cards"
WORLD = PRESENTATION / "world"
sys.path[:0] = [str(WORLD / "data"), str(PRESENTATION / "tools" / "crafting")]

from crafting_data import MASTERS, PROFESSIONS
from creatures_more import TEMPLATES
from npcs import NPCS
from npcs_towns import TOWNSFOLK
from places import PLACES
from quests import QUESTS
from quests_more import MORE_QUESTS
from settlements import SETTLEMENTS


# The source role/manner in these cases includes knowledge a player cannot see.
PUBLIC_ROLE = {"mr-red": "A well-dressed man"}
PUBLIC_MANNER = {
    "foundry-boss-gauge": "Barks orders and counts everything.",
    "margery-hobb": "Talks to crows and watches the weather.",
    "dana-thorne": "Charming in public. Keeps score.",
    "oren-vale": "Smooth and jokey. Gets nervous around elves.",
}


def read(path):
    return json.loads(path.read_text(encoding="utf-8"))


def public_role(npc):
    role = re.sub(r"\s*\([^)]*\)", "", npc["role"])
    return PUBLIC_ROLE.get(npc["id"], role.split(";", 1)[0])


TITLES = {"high", "warden", "master", "mistress", "sister", "brother", "mother", "father", "old", "young", "scholar",
          "captain", "sergeant", "councillor", "thane", "lady", "lord", "sir", "dame", "archivist", "ferrywarden",
          "map-keeper", "tinker", "foundry", "boss", "the", "and", "of", "quartermaster", "elder", "keeper"}


def name_words(npc):
    """Words that identify this person in a rumour: their names, not their titles."""
    words = re.findall(r"[\w'-]+", npc["name"].casefold())
    return {w for w in words if len(w) > 2 and w not in TITLES}


def mentions(text, words):
    found = set(re.findall(r"[\w-]+", text.casefold().replace("'s", "")))
    return bool(found & words)


def towns_near(npc, place, places, towns):
    """The person's own settlement first, then the other settlements in the region, closest first."""
    def distance(town):
        target = places[town["place"]]
        return (target["x"] - place["x"]) ** 2 + (target["y"] - place["y"]) ** 2
    own = [towns[place["slug"]]] if place["slug"] in towns else []
    region = [t for slug, t in towns.items() if places[slug]["region"] == npc["region"] and slug != place["slug"]]
    if not own and not region:  # a region with no settlement guide: use the closest towns anywhere
        region = list(towns.values())
    return own + sorted(region, key=distance)


def knows(npc, place, places, towns, used):
    """Up to three rumours the person would pass on.

    Never a rumour about themselves (they wouldn't tell the party their own secret). Among the rest, the least-used
    rumours come first, so neighbours don't all repeat the same three lines."""
    words = name_words(npc)
    picks = []
    # Two from their own town (or the nearest), then one heard from the next town along the road.
    for i, town in enumerate(towns_near(npc, place, places, towns)):
        pool = [r for r in town["rumours"] if not mentions(r, words) and r not in picks]
        start = sum(map(ord, npc["id"])) % (len(pool) or 1)
        pool = pool[start:] + pool[:start]
        pool.sort(key=lambda r: used.get(r, 0))
        picks.extend(pool[:(2 if i == 0 else 3 - len(picks))])
        if len(picks) >= 3:
            break
    for r in picks:
        used[r] = used.get(r, 0) + 1
    return picks


def quest_lines(npc, quests):
    """Which quests the person turns up in, by title and act, without the pitch text (no spoilers on the card)."""
    out = []
    for slug in npc["hooks"]:
        q = quests.get(slug)
        if q:
            out.append(f"{q['title']} (Act {q['act']})" if q.get("act") else q["title"])
    return out


def build():
    npcs = NPCS + TOWNSFOLK
    places = {place["slug"]: place for place in PLACES}
    quests = {quest["slug"]: quest for quest in QUESTS + MORE_QUESTS}
    towns = {town["place"]: town for town in SETTLEMENTS}
    templates = {card["id"]: card["name"] for card in TEMPLATES}
    professions = {row[0]: row[1] for row in PROFESSIONS}
    approved = read(CARDS / "cards.json")
    approved_ids = {card["id"] for card in approved["cards"] if card["kind"] == "npc"}
    teaching = {}
    for master_id, _, _, profession, tier, _, npc_id, recipe, *_ in MASTERS:
        cid = npc_id or master_id
        teaching[cid] = f"Teaches: {professions[profession]} to {tier.title()}. Test piece: {recipe[1]}."
    cards = []
    used = {}
    for npc in npcs:
        cid = npc["id"]
        place = places[npc["place"]]
        gm = {
            "role": npc["role"],
            "wants": npc["wants"],
            "knows": knows(npc, place, places, towns, used),
            "quests": quest_lines(npc, quests),
            # The front already shows their manner as the tell; only repeat it when the front was made public-safe.
            "attitude": npc["manner"] if cid in PUBLIC_MANNER else "",
            "stats": f"Fights as {templates[npc['fights_as']]}",
            "notes": f"Secret: {npc['secret']}" if npc["secret"] else "",
        }
        if cid in teaching:
            gm["teaching"] = teaching.pop(cid)
        if not 1 <= len(gm["knows"]) <= 3:
            raise ValueError(f"{cid} needs at least one conversation lead")
        if any(mentions(k, name_words(npc)) for k in gm["knows"]):
            raise ValueError(f"{cid} has a rumour about themselves")
        cards.append({
            "id": cid, "kind": "npc", "name": npc["name"], "region": npc["region"], "draft": True,
            "player": {
                "subtitle": public_role(npc),
                "description": npc["look"],
                "tell": PUBLIC_MANNER.get(cid, npc["manner"]),
                "where": place["name"],
                "art": f"art/{cid}.jpg" if (PRESENTATION / "cards" / "art" / f"{cid}.jpg").exists() else "",
            },
            "gm": gm,
        })
    if len({card["id"] for card in cards}) != len(cards):
        raise ValueError("Duplicate world NPC card ID")
    if teaching.keys() - approved_ids:
        raise ValueError(f"Unknown crafting masters: {teaching.keys() - approved_ids}")
    out = CARDS / "people_cards.json"
    out.write_text(json.dumps({"cards": cards, "approved_teaching": teaching}, ensure_ascii=False, indent=2) + "\n",
                   encoding="utf-8")
    print(f"Wrote {len(cards)} people cards to {out}")


if __name__ == "__main__":
    build()
