# Caldreth: the Season 1 world (DRAFT)

Everything about the full game world lives here as data, so the map, the database, the GM Table and the atlas
all come from one source. Status: **draft until the owner approves it in EB-12.** The 43 approved cards and the
Missing Caravan script are untouched; the 28 new creatures use the v0.3 balance numbers (also a draft).

| File | What it holds |
|---|---|
| `data/realm.py` | The realm, its history, the five sigils, the 12 regions and the factions |
| `data/places.py` | 45 places (10 existing, 35 new) with map coordinates, creatures, people and quest hooks |
| `data/creatures.py` | 28 new creature cards, in the same format as `presentation/cards/cards.json` |
| `data/quests.py` | The four acts, the world counters and 55 quests (8 already scripted) |
| `build_world.py` | Checks everything and writes `world.json`, `world_creatures.json` and `supabase/world_season1.sql` |
| `draw_map.py` | Draws the atlas (`map/*.svg`), the site's terrain art and `src/lib/worldGeo.ts` |

## Change something

1. Edit the files in `data/`.
2. `python3 presentation/world/build_world.py` (fails loudly on a broken hook, foe, flag or coordinate).
3. If a place moved or a region changed shape: `python3 presentation/world/draw_map.py`, then turn the terrain
   into WebP and delete the SVG (the site only ships the WebP):
   `rsvg-convert -w 2400 public/world/map-terrain.svg -o /tmp/t.png && convert /tmp/t.png -quality 80 public/world/map-terrain.webp && rm public/world/map-terrain.svg`
4. `python3 presentation/tools/gm/build_gm_reference.py` so the GM Table's Search finds the new places, quests and creatures.
5. Run `supabase/world_season1.sql` in the Supabase SQL Editor (safe to run again).

## How it shows on the site

- New places load **hidden** (`is_discovered = false`). Players see them only after a Senior GM approves a session
  result that discovers them. Staff see them faded and dashed on the map.
- A region stays under fog until a place in it is discovered. The two frontier regions (Sunscour, Galeward) stay
  fogged all season.
