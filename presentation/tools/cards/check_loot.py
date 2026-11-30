"""List creature loot lines that don't name something the crafting data knows.

Usage:  python3 presentation/tools/cards/check_loot.py [--world-only]
Reads:  presentation/cards/cards.json, presentation/world/world_creatures.json,
        presentation/tools/crafting/crafting_data.py

Harvesting at the table (Crafting and Gathering, "After a fight") takes one material from the creature's loot list,
so each loot line should be one of these:
  - a material, gear piece or good, named exactly as in crafting_data.py;
  - a gear roll: "Light weapon", "Standard weapon", "Heavy weapon", "Bow", "Shield", "Light armor", "Medium armor",
    "Heavy armor", "Spell focus" or "Trinket" (rolled with Gear section 11);
  - a story item, marked "(story item)";
  - coins: "<n> gold".
Prints each line that is none of these, grouped by card, and exits 1 if there are any.
The approved-deck audit keeps the original tolerance for legacy case, quantity and rarity suffixes.
Use --world-only to verify the draft deck while the approved swaps are under review.
"""
import argparse, json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(ROOT, 'tools', 'crafting'))
import crafting_data as cd  # noqa: E402

ROLLS = {'light weapon', 'standard weapon', 'heavy weapon', 'bow', 'shield', 'light armor', 'medium armor',
         'heavy armor', 'spell focus', 'trinket'}
known = {row[1].lower() for table in (cd.MATERIALS, cd.GEAR, cd.GOODS) for row in table}


def ok(line):
    s = line.strip().lower()
    if '(story item' in s or re.fullmatch(r'\d+(-\d+)? gold', s):
        return True
    s = re.sub(r'\s*(x\d+|\((rare|uncommon|common|epic|legendary)\))\s*$', '', s)
    return s in known or s in ROLLS


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument('--world-only', action='store_true', help='Check the draft world deck for beta readiness.')
    args = parser.parse_args()
    bad = 0
    paths = ['world/world_creatures.json']
    if not args.world_only:
        paths.insert(0, 'cards/cards.json')
    exact = {row[1] for table in (cd.MATERIALS, cd.GEAR, cd.GOODS) for row in table}
    exact.update(roll.capitalize() for roll in ROLLS)
    for path in paths:
        for c in json.load(open(os.path.join(ROOT, path), encoding='utf-8'))['cards']:
            if c['kind'] != 'creature':
                continue
            if path.startswith('world/'):
                miss = [line for line in c['gm'].get('loot', [])
                        if line not in exact and not re.fullmatch(r'.+ \(story item\)|\d+ gold', line)]
            else:
                miss = [line for line in c['gm'].get('loot', []) if not ok(line)]
            if miss:
                bad += len(miss)
                print(f"{path}  {c['id']}: " + ' | '.join(miss))
    print(f'\n{bad} loot lines to fix.' if bad else 'All loot lines name known things.')
    sys.exit(1 if bad else 0)


if __name__ == '__main__':
    main()
