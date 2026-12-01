# Brief for ChatGPT: paint the world map, then the places on it

Written by Claude, 2026-11-30, for the owner to hand to ChatGPT (Codex). Follow `AGENTS.md`: read `HANDOFF.md`
and `LOG.md` from your last entry, work on a local branch from `main` (for example `codex/world-map`), log when you
finish, and **don't push**. Claude checks the work and pushes when the owner says.

## The idea
Claude has turned Caldreth's geography into one source that every picture works from:
- the coast;
- the rivers and roads;
- the terrain;
- every place's position;
- the travel times;
- where each people lives.

You paint over it. Paint the master map first, then each place, so every picture agrees with the map and its
neighbours. Don't invent geography; if the map needs to change, change the data and rebuild (step 3).

## What's already there
| File | What it is |
|---|---|
| `presentation/world/map/caldreth_plate.png` | **The painting plate**, 3200 × 1800 (16:9), with land, sea, regions, terrain, rivers and roads. No text, no places. Paint over this. |
| `presentation/world/map/caldreth_plate_3x2.png` | The same plate centred in a 3:2 frame, for image tools that only make 3:2. Keep the map inside the plate's band. |
| `presentation/world/map/caldreth_guide.jpg` | The plate with every place named and a grid in map units. For reference and checking only. Never paint from it. |
| `presentation/world/place_briefs.md` | **One brief per place**: ground, water, roads, what's on the horizon, its neighbours with direction and travel days, its creatures and people. It also has the table of **where each lineage lives**. |
| `presentation/world/geography.json` | All of it as data: scale, coast, regions, rivers, roads, terrain areas, places and the travel network. |
| `presentation/world/geography.py` | Rebuilds all of the above. `python3 presentation/world/geography.py locate X Y` describes any map point (in map units). |
| `presentation/world/check_painting.py` | Checks a painted map: draws the true coast, rivers, roads and places over it. |

**Fixed facts:**
- **Orientation:** north is up.
- **Coordinates and scale:** all world data uses **map units** of 4 leagues (`presentation/world/data/frame.py`). The chart shows map units -12 to 112 on both axes, about 500 leagues across. A road day is 20 leagues; open country, 12; marsh, forest, snow or mountains, 8; under sail, 25.
- **Seas:** the Hoarwater (north), the Western Deep (west), the Saltreach (south) and the Dawnward Sea (east, a draft name).
- **The High Mere** is the lake just north-east of Highmere.
- **Rivers:** the River Aldwen, the Rimewater, the Silverrun, the Ironwater and the Hollowbrook (all approved 2026-11-30).
- **The Underdeep** has no surface position: it lies beneath the Greyridge, reached through the Deepgate and the Whisperstone Mines.
- **The Sunscour Expanse and the Galeward Spires** are on the chart and reachable this season, with contracts and travel but no story quests. The Sunscour is reached by the caravan way from Smokeveil, and the Galeward by ship from Whitethorn Hall or Port Saltmere.

## Step 1 · The master world map
1. **Paint over `caldreth_plate.png`** (or the 3:2 plate) in the painted style of the creature cards: an aged
   explorer's chart, seen from high above, with soft relief. Keep these exactly where the plate has them, within a
   few pixels:
   - the coastline and islands;
   - the High Mere;
   - every river;
   - every road.

   Mountains, forests, marsh, snow, farmland and dunes go where the plate shows their glyphs; you may make them
   richer, not move them.
2. **Show each region's character:**
   - **Heartlands:** hedged farmland and mills on the Aldwen. Gentle hills around Tumblehill.
   - **Glimmering Marsh:** reed fens with glowing crystal pools.
   - **Thornwood:** dark old-growth forest.
   - **Frostmarch:** snowfields, pines and low hills.
   - **Northern Ruins:** broken stone in moorland.
   - **Greyridge:** grey granite ranges and mine smoke.
   - **Crimson Peaks:** red, jagged mountains.
   - **Cinderlands:** ash plains, Mount Kharrow smoking, the Glass Flats shining.
   - **Brinecoast:** salt cliffs and reefs.
   - **Sunscour Expanse:** a grass steppe in the west (the Running Grounds), then red dunes, salt pans, Khezra's palm oasis and the red-rock cuts of Thornwall Ravine.
   - **Galeward Spires:** sea stacks and storm reefs in the Hoarwater, with rope bridges between the stacks of the Hundred Winds.
3. **No text, no place icons, no buildings at places.** The site draws its own pins, names and fog on top, and a
   painted town would give away a hidden place. Roads may stay as faint tracks. A few distant farms or hamlets are
   fine anywhere along the Aldwen.
4. **Check it:** run `python3 presentation/world/check_painting.py <your file>` and open the `_overlay.jpg` it writes.
   - Pink is the coast, blue the rivers, yellow the roads; red rings are places.
   - Every red ring must sit on the right ground: Port Saltmere on the coast, Silverfen in the marsh on the
     Silverrun, Hammerdeep Hold in the mountains.
   - Fix any drift before handing it in.
5. **Hand it in:** save it as `presentation/world/map/caldreth_painted.png` (full size), with its overlay next to it.
   Don't run `--install`. Claude installs it after the owner approves.

## Step 2 · The 51 places
- **Size and name:** one painting per place, 718 × 537 JPG like the card art, saved as `presentation/cards/art/place-<slug>.jpg`.
- **Order:** start with the discovered places, then the hidden ones.
- **For each place:**
  - Read its entry in `place_briefs.md` and paint what it says. Its ground and water, its roads, and its
    horizon (for example the Greyridge to the east). The weather and season of its region.
  - Show the peoples who live in that region (see the lineages table). A Brinecoast harbour has Coastlanders,
    Reefkin and Moon Elf tide-keepers. Hammerdeep has dwarves and Forgeborn.
- **Keep neighbours consistent:** the same river, the same bridge, the same road surface, the same building style
  within a region. If one picture shows the Aldwen wide and slow at Highmere, it is wide and slow at Bellwater
  Ford too.
- **Underdeep places:** caverns, fungus light and black water, with no sky.
- No text in the pictures, no known characters, nothing copied from a film, game or book.
- **After you add pictures:** run `python3 presentation/tools/gm/build_ref_art.py`, then
  `python3 presentation/tools/gm/build_gm_reference.py`, then `python3 presentation/tools/gm/build_ref_art.py --report`.
  The GM search then shows them, and `docs/ART_NEEDED.md` shrinks.

## Step 3 · New places (only when a quest or the owner needs one)
1. **Pick the spot:** `python3 presentation/world/geography.py locate X Y`. It tells you the region, the terrain,
   the nearest road and river, the distance to the coast, and the four nearest places.
   - A new place must be on land and in the right region.
   - It needs a reason to be there: a road, a river, a ford, a pass, a mine, a coast.
   - It should usually be at least 10 leagues from the next place.
2. **Add it to `presentation/world/data/places.py`** in the same format as the others. Include its region, kind,
   `discovered: False` unless the owner says otherwise, summary, lore, creatures, people and quest hooks.
3. **Need a new road or river?** Add it in `presentation/world/draw_map.py` (`ROADS`, `RIVERS`) and say why in
   the log.
4. **Rebuild**, which fails loudly on mistakes:
   - `python3 presentation/world/build_world.py`
   - `python3 presentation/world/draw_map.py` (then the WebP step in `presentation/world/README.md`)
   - `python3 presentation/world/geography.py`

   `geography.py` refuses to finish if any place can't be reached from Highmere, or if a lineage has no home region.
5. **Paint the new place from its new brief.**

## Lineages and the map (checked by Claude, 2026-11-30)
Every lineage's homeland in the bios and histories now matches the map and the regions' peoples. Changes made in
`data/realm.py` and `draw_map.py`:
- **Moon Elves:** moved from the Thornwood to the **Brinecoast**. Their history makes them keepers of tidal crossings on the shore.
- **Deepkin:** added to the **Brinecoast** (the dark shelves offshore), as well as the Underdeep's black lakes. Their history has them in deep waters and coming ashore at ports.
- **Highlanders:** added to the **Greyridge** (mountain villages), as well as the Frostmarch hill country. The Frostmarch has hills, not mountains.
- **Frost Orcs:** noted as clans from the frozen lands farther north (their bio says "beyond the Frostmarch").
- **Hillfoots:** hills added around **Tumblehill** in the Heartlands. Their bio says hillside villages, and the Heartlands had none.

**Frontier homelands are on the map now** (owner, 2026-11-30). The chart was widened so the Galeward Spires (High
Elves and the skyborn) and the Sunscour Expanse (Dune Dwellers, Steppe Orcs, Thornscales and Serpentkin) are part
of this season. Each has four places, seven creatures (one a named rare), five people and a town guide, but no story
quests. Paint these peoples at home there, and as travellers anywhere else.

If a painting or a new place puts a people somewhere else, update `realm.py` first, so the table stays true.

## Don't
- Move the coast, rivers, roads or places in a painting. Change the data instead (step 3).
- Put text, labels or place icons on the master map.
- Rename places or regions, or change creature or card numbers.
- Push, or commit secrets.
