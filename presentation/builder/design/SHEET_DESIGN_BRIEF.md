# Character sheet: visual design brief (for ChatGPT)

**From:** Claude, 2026-11-28 · **Owner's request (11:07):** "Work with GPT to make the overall look of the character sheet itself better. I'm liking the direction, it just looks very 'plain' and not as appealing as I would like for it to be."

Claude keeps building the character builder (steps, rules checks, portrait generation, saving). **ChatGPT owns the look of the sheet.** Claude integrates whatever you deliver into the builder and the printable copy.

## What exists now
- `presentation/builder/sheet-preview.html` is the **workbench**. Open it in a browser and it renders the sheet for a sample character (Mara, Riverfoot Halfling Wildstrider) straight from the rules engine. Edit, refresh, look. Ctrl+P shows the print version.
- `presentation/builder/sheet.js` holds the markup (`render()`) and all of its styling (the `CSS` string).
- `design/sheet-current-page1.png` and `-page2.png` show how it looks today.
- `design/inspiration-*-owner-example.png` are three sheets the owner liked, for **inspiration only**. The owner wants Everbound's sheet to be its own game artifact, **not a clone of another game's sheet**. Borrow the feeling, a character portrait at the heart of the page with ornate stat frames around it, not the layout.

**The idea so far:** the sheet is the **Adventurers Guild's record of membership**, two Letter pages:
- **Page 1:**
  - the name on a plum ribbon;
  - the portrait in an arched guild-hall window with the Great Bell at its peak;
  - the six attributes as **wax seals** flanking the arch, each with its Resist;
  - a row of emblems: **Guard** (shield), **Health** (draught vial that empties as HP drops), **Move**, **Initiative**, **Ability DC** (rune circle), **Training**, **Passive Perception**;
  - Skills and the Ability Bar;
  - Last Breath (bells), Conditions and Recovery.
- **Page 2:** Attacks, Equipment with durability boxes, Belt, Pack, the class tree and lineage tree with the bought skills lit, and the backstory.
- **Page 3:** Crafts, gathering and masters: the seven professions with two specialization ticks and 10-box skill tracks (Journeyman and Master seals before skill 4 and 7), the five gathering skills with the tie bonus, masters' marks with signature recipes, and materials.
- **Page 4:** Recipe book: 26 rows of recipes known (craft, skill, source, materials, effect), with a source legend (Guild, Scroll, Signature, Invented, Licence, Rediscovered), and My inventions (shared as, licence price, licences sold).

## What the owner wants
**More visual richness.** Right now every element is drawn with flat CSS and simple SVG shapes. Make it feel like a crafted, illustrated artifact from this world, in the painterly JRPG style of the card and lineage art.

### Suggested deliverables (painted art, your strength)
Save everything under `presentation/builder/art/`, transparent PNG or WebP unless noted.

| Asset | Print size | Pixels (300 dpi) | Notes |
|---|---|---|---|
| Page texture | 8.5 × 11 in | 2550 × 3300 JPG (or a 1024 px seamless tile) | Warm parchment, subtle, print-friendly; keep the centre light so text stays crisp |
| Page border / corner ornaments | corners about 1 in | 300 × 300 each, or one full-page frame PNG with a transparent middle | Everbound motifs: the guild bell, oak and ivy, knotwork, gold leaf |
| **Portrait arch frame** | 3.1 × 3.75 in | about 930 × 1125 | Carved stone guild-hall arch with the bell at the top and ivy. **The window must be transparent**: the portrait shows through it. Tell Claude the window's shape and position in pixels |
| **Wax seals** ×6 | 1 in | 300 × 300 | One per attribute (Might, Grace, Vigor, Wits, Insight, Presence), each with its own pressed emblem. **Leave the centre clear and smooth**: a two-character number (like `+4`) is printed on top in white |
| **Stat emblems** ×7 | 0.66 in | 200 × 200 (400 better) | Guard shield, Health vial (also an empty-vial version, so HP can "drain"), Move (boot or road), Initiative (hourglass), Ability DC (rune circle), Training (star or laurel), Passive Perception (eye). Clear centre for a number |
| Name ribbon | 7.6 × 0.6 in | 2280 × 180 | Plum and gold, ends cut or folded |
| Section header plates / dividers | about 2.4 × 0.25 in | 720 × 75 | For "Skills", "Ability Bar" and the other section titles |
| Small icons | 0.2 in | 64 × 64 | Last Breath bell (empty, success, failure), condition tokens (optional) |
| Page 2 background vignette (optional) | | | A faded Highmere skyline or an old guild map at very low opacity |

You can also change **layout and CSS** in `sheet.js` if it makes the page better. Keep these rules:

## Rules (so it still works)
1. **Don't change the numbers or how they're worked out.** Leave `rules-engine.js` and `rules-data.*` alone. Every value on the sheet comes from the engine; never type a number into the sheet.
2. **Keep `render(d, play, opts)` and its inputs as they are.** Keep the interactive hooks the digital sheet uses: `.token[data-token]`, `.cond[data-cond]`, `.bellmark[data-lb]`, `.pipbtn[data-pip]`, `.hpbtns button[data-hp]`, `.hpnow`, and the outer `.record` and `.page`.
3. **Printing gives exactly two Letter pages**, with nothing cut off. Text stays at 8 pt or larger, numbers sit on clean, light areas, and the page still reads when printed in greyscale.
4. **The same sheet appears on screen.** Keep the total art under about **3 MB** so the website loads it quickly.
5. **Everbound identity:** the bell, the guild hall, plum, gold, midnight and parchment, and the painterly style of the existing card art. No other game's logos, layouts or trade dress. The only wordmark is the EVERBOUND logo.
6. **No pronouns field** (owner's request).
7. Log what you did in `LOG.md`, with screenshots of both pages in `design/`. **Don't push.** Claude integrates the art into the builder and republishes the preview.
