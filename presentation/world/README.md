# Caldreth: the Season 1 world (DRAFT)

Everything about the full game world lives here as data, so the map, the database, the GM Table and the atlas
all come from one source. Status: **draft until the owner approves it in EB-12.** The 43 approved cards and the
Missing Caravan script are untouched; the 28 new creatures use the v0.3 balance numbers (also a draft).

| File | What it holds |
|---|---|
| `data/frame.py` | The chart frame: world data is in map units (4 leagues each); the chart shows -12 to 112; `to_chart` gives the site's map_x / map_y |
| `data/realm.py` | The realm, its history, the five sigils, the 12 regions and the factions |
| `data/places.py` | 45 places (10 existing, 35 new) with map coordinates, creatures, people and quest hooks |
| `data/creatures.py` | 34 new creature cards (the first batch), in the same format as `presentation/cards/cards.json` |
| `data/quests.py` | The four acts (with their pacing in season weeks), the world counters and the first 55 quests (8 scripted) |
| `data/quests_more.py` | 46 more quests for Acts 2-4, including the War for the Sealgate, and the war readiness counter |
| `data/contracts.py` | The contract board: repeatable jobs for every region, drawn by number (the GM Table's Contracts tab uses the same rules in `src/lib/contracts.ts`) |
| `data/events.py` | Twelve monthly world events every table can join |
| `data/creatures_more.py` | 53 more creatures (every region now has 12-21 kinds, each with a named rare) and 10 NPC fight templates |
| `data/npcs.py` | 53 people: character cards (look, manner, wants, secret, how they fight) for every named person and new travellers |
| `data/npcs_towns.py` | 78 townsfolk: the people who run each settlement's inns, shops, gates and temples (Highmere's shopkeepers from the Market Quarter guide) |
| `data/settlements.py` | 22 town guides: size, ruler, feel, spots and who runs them, services, customs, law, six rumours and three small troubles |
| `data/encounters.py` | The off-script encounter table (d20) and each region's strange sights |
| `build_world.py` | Checks everything and writes `world.json`, `world_creatures.json` and `supabase/world_season1.sql` |
| `draw_map.py` | Draws the atlas (`map/*.svg`), the site's terrain art and `src/lib/worldGeo.ts` |
| `geography.py` | One geography source for painting: `geography.json`, `place_briefs.md` (a setting brief per place, and where each lineage lives), the painting plate and guide in `map/`, and `locate X Y` for picking a new place's spot. Run after `draw_map.py` |
| `check_painting.py` | Overlays the true coast, rivers, roads and places on a painted map, and `--install` puts an approved painting on the site |

## Change something

1. Edit the files in `data/`.
2. `python3 presentation/world/build_world.py` (fails loudly on a broken hook, foe, flag or coordinate).
3. If a place moved or a region changed shape: `python3 presentation/world/draw_map.py`, then turn the terrain
   into WebP and delete the SVG (the site only ships the WebP):
   `rsvg-convert -w 2400 public/world/map-terrain.svg -o /tmp/t.png && convert /tmp/t.png -quality 80 public/world/map-terrain.webp && rm public/world/map-terrain.svg`
4. `python3 presentation/world/geography.py` (place briefs, plate, travel network; fails if a place is cut off or a lineage has no home).
5. `python3 presentation/tools/gm/build_gm_reference.py` so the GM Table's Search finds the new places, quests and creatures.
6. Run `supabase/world_season1.sql` in the Supabase SQL Editor (safe to run again).
7. If you change `contracts.py`'s generate(), change `src/lib/contracts.ts` the same way: the same contract code must give
   the same contract on both. The build checks 4,000 draws per region fit their budget.

## Pacing

Each act has season weeks: when it opens, the earliest week it may end, and the week to aim for. An act ends when its
counter gate is met **and** its earliest week has passed. Story quests with a `week` can't be run before that week.
Contracts and monthly events fill the time between story beats.

## How it shows on the site

- New places load **hidden** (`is_discovered = false`). Players see them only after a Senior GM approves a session
  result that discovers them. Staff see them faded and dashed on the map.
- A region stays under fog until a place in it is discovered. The Sunscour and the Galeward each start with one
  discovered town (Khezra Oasis, the Hundred Winds), so they show from the start.
