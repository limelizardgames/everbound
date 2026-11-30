"""Crafting v1 content, from Everbound_Crafting_and_Gathering_v0.1 (approved 2026-11-30).

Numbers marked ✎ in the doc are playtest values. build_crafting.py turns this into
supabase/content_crafting_v1.sql and checks every reference.
"""

PROFESSIONS = [
    # key, name, description, ties (gathering roles), sort
    ('blacksmithing', 'Blacksmithing', 'Smelt ore into ingots and forge weapons, medium and heavy armor and shields.', ['mining', 'salvaging'], 1),
    ('leatherworking', 'Leatherworking', 'Cure hides and stitch light armor, packs, snares and climbing kits.', ['skinning'], 2),
    ('tailoring', 'Tailoring', 'Spin, weave and sew cloth armor and robes for spellcasters, cloaks, pouches and banners.', ['herbalism', 'skinning'], 3),
    ('alchemy', 'Alchemy', 'Brew draughts, tonics and elixirs, and mix bombs, smoke and salves.', ['herbalism', 'fishing'], 4),
    ('cooking', 'Cooking', 'Cook Well Fed meals for one, or feasts for the whole party.', ['fishing', 'herbalism'], 5),
    ('artificing', 'Artificing', 'Bind crystal, wire and glass into foci, trinkets, charms, wards and lanterns.', ['mining', 'salvaging'], 6),
    ('runescribing', 'Runescribing', 'Scribe scrolls and Guild maps, and carve runes that add a property to your gear.', ['salvaging'], 7),
]

GATHERING = [
    # key, name, description, skill used at the table, ties (professions), sort
    ('mining', 'Mining', 'Ore, coal, stone, crystal, glass and gems.', 'Craft', ['blacksmithing', 'artificing'], 1),
    ('herbalism', 'Herbalism', 'Herbs, roots, moss, bark, fibers and fungus.', 'Medicine or Survival', ['alchemy', 'tailoring', 'cooking'], 2),
    ('skinning', 'Skinning', 'Hide, bone, scale, feathers, silk and wool from beasts.', 'Survival', ['leatherworking', 'tailoring'], 3),
    ('fishing', 'Fishing', 'Fish, eels, ink, shells and pearls.', 'Survival', ['cooking', 'alchemy'], 4),
    ('salvaging', 'Salvaging', 'Old iron, relics, runestones, parchment and construct parts, from ruins, wrecks and battlefields.', 'Investigation', ['runescribing', 'artificing', 'blacksmithing'], 5),
]

ROLE = {'M': 'mining', 'H': 'herbalism', 'S': 'skinning', 'F': 'fishing', 'V': 'salvaging', None: None}

# Materials: slug, name, rarity, gathered by (M/H/S/F/V or None), region, description
MATERIALS = [
    # Heartlands
    ('wild-game', 'Wild Game', 'common', 'S', 'heartlands', 'Fresh venison and fowl from around Emberfall.'),
    ('rough-hide', 'Rough Hide', 'common', 'S', 'heartlands', 'An untreated hide from the Emberfall hunting grounds.'),
    ('ashwood', 'Ashwood Timber', 'common', 'H', 'heartlands', 'Fire-hardened wood from the charred oaks of the Ashen Road.'),
    ('honeycomb', 'Honeycomb', 'common', 'H', 'heartlands', 'Wild honey from the hives on Tumblehill.'),
    ('flax', 'Flax', 'common', 'H', 'heartlands', 'Blue-flowered flax from the Heartlands fields, ready to weave.'),
    ('emberfall-grain', 'Emberfall Grain', 'common', None, 'heartlands', 'Golden grain from Emberfall\'s famous harvest. Bought at any market.'),
    ('river-eel', 'River Eel', 'common', 'F', 'heartlands', 'A fat eel from the fords of the Heartland rivers.'),
    ('ember-root', 'Ember Root', 'uncommon', 'H', 'heartlands', 'A warm red root that grows in the Ashen Road\'s burned soil.'),
    ('boar-tusk', 'Boar Tusk', 'uncommon', 'S', 'heartlands', 'A curved tusk from a Heartlands boar.'),
    ('turtle-shell', 'Turtle Shell', 'uncommon', 'S', 'heartlands', 'A broad shell from a snapping turtle.'),
    # Glimmering Marsh
    ('moonpetal', 'Moonpetal', 'common', 'H', 'glimmering-marsh', 'Pale blossoms from the edge of Silverfen. An alchemist\'s staple.'),
    ('marsh-water', 'Marsh Water', 'common', None, 'glimmering-marsh', 'Brackish, faintly glowing water from the Glimmering Marsh. Anyone can fill a flask.'),
    ('reed-silk', 'Reed-silk', 'common', 'H', 'glimmering-marsh', 'Fine fibers stripped from marsh reeds.'),
    ('fresh-fish', 'Fresh Fish', 'common', 'F', 'glimmering-marsh', 'A day\'s catch from the marsh channels or the coast.'),
    ('glimmer-dust', 'Glimmer Dust', 'uncommon', 'M', 'glimmering-marsh', 'Fine powder scraped from Silverfen crystals. Hums when shaken.'),
    ('leech-oil', 'Leech Oil', 'uncommon', 'S', 'glimmering-marsh', 'Rendered from giant marsh leeches. It never quite dries.'),
    ('heron-plume', 'Heron Plume', 'uncommon', 'S', 'glimmering-marsh', 'A long grey plume from a marsh heron.'),
    ('mirrorfin-scale', 'Mirrorfin Scale', 'uncommon', 'F', 'glimmering-marsh', 'A scale so bright it shows your face.'),
    ('silverfen-crystal-shard', 'Silverfen Crystal Shard', 'rare', 'M', 'glimmering-marsh', 'Hums faintly near running water. Counts as a Rare essence when crafting gear.'),
    ('bog-oak', 'Bog Oak', 'rare', 'H', 'glimmering-marsh', 'Black oak that has lain a thousand years in the bog.'),
    # Greyridge
    ('iron-ore', 'Iron Ore', 'common', 'M', 'greyridge', 'Raw ore from the upper galleries of Whisperstone.'),
    ('coal', 'Coal', 'common', 'M', 'greyridge', 'Fuel for the forge.'),
    ('copper-ore', 'Copper Ore', 'common', 'M', 'greyridge', 'Green-streaked ore from the Greyridge seams.'),
    ('cave-moss', 'Cave Moss', 'common', 'H', 'greyridge', 'Soft grey moss from damp mine walls.'),
    ('goat-wool', 'Goat Wool', 'common', 'S', 'greyridge', 'Thick wool from the highland goats.'),
    ('singing-stone', 'Singing Stone', 'uncommon', 'M', 'greyridge', 'A stone that rings when struck, and keeps ringing.'),
    ('runestone-fragment', 'Runestone Fragment', 'uncommon', 'V', 'greyridge', 'A chip of old dwarven runestone, still faintly carved.'),
    ('lantern-heart', 'Lantern-heart', 'rare', 'V', 'greyridge', 'The glowing core of a bronze hound.'),
    ('master-forged-gear', 'Master-forged Gear', 'rare', 'V', 'greyridge', 'A perfect cog from Old Clank\'s workings.'),
    # Thornwood
    ('living-wood-bark', 'Living-wood Bark', 'uncommon', 'H', 'thornwood', 'Bark that slowly grows back over its own cut edge.'),
    ('moth-silk', 'Moth-silk', 'uncommon', 'S', 'thornwood', 'Pale silk from the great moths of the Thornwood.'),
    ('spider-venom', 'Spider Venom', 'uncommon', 'S', 'thornwood', 'A sealed vial of thornwood spider venom.'),
    ('barkskin-plate', 'Barkskin Plate', 'rare', 'S', 'thornwood', 'A plate of armored bark from a thornwood beast.'),
    # Frostmarch
    ('old-watch-iron', 'Old Watch Iron', 'common', 'V', 'frostmarch', 'Rusted iron from the fallen watchtowers.'),
    ('frost-lichen', 'Frost Lichen', 'uncommon', 'H', 'frostmarch', 'A blue lichen from the Frostmarch that stays cold even in a fire.'),
    ('elk-horn', 'Elk Horn', 'uncommon', 'S', 'frostmarch', 'A tine from a Frostmarch elk.'),
    ('cold-iron', 'Cold Iron', 'uncommon', 'M', 'frostmarch', 'Ore that frosts over in your hand.'),
    ('crawler-chitin', 'Crawler Chitin', 'uncommon', 'S', 'frostmarch', 'A plate of ice-crawler shell.'),
    ('ice-fish', 'Ice-fish', 'uncommon', 'F', 'frostmarch', 'A clear-fleshed fish caught through the ice.'),
    ('white-bear-pelt', 'White Bear Pelt', 'rare', 'S', 'frostmarch', 'A heavy white pelt from a Frostmarch bear.'),
    # Brinecoast
    ('kelp', 'Kelp', 'common', 'H', 'brinecoast', 'Long brown kelp from the Brinecoast shallows.'),
    ('sea-glass', 'Sea-glass', 'common', 'V', 'brinecoast', 'Smoothed glass from the tideline.'),
    ('coral', 'Coral', 'uncommon', 'M', 'brinecoast', 'A branch of red reef coral.'),
    ('octopus-ink', 'Octopus Ink', 'uncommon', 'F', 'brinecoast', 'A sac of black ink. Scribes prize it.'),
    ('ships-brass', 'Ship\'s Brass', 'uncommon', 'V', 'brinecoast', 'Fittings pried from a wreck.'),
    ('saltreach-pearl', 'Saltreach Pearl', 'rare', 'F', 'brinecoast', 'A pearl from the Saltreach beds, dived for at great risk.'),
    # Cinderlands
    ('obsidian', 'Obsidian', 'common', 'M', 'cinderlands', 'Black volcanic glass.'),
    ('fire-salts', 'Fire Salts', 'uncommon', 'M', 'cinderlands', 'Red crystals that sputter in water.'),
    ('ember-shard', 'Ember Shard', 'uncommon', 'M', 'cinderlands', 'A shard of stone that never cools.'),
    ('beetle-shell', 'Beetle Shell', 'uncommon', 'S', 'cinderlands', 'A heat-proof shell from a cinder beetle.'),
    ('salamander-scales', 'Salamander Scales', 'rare', 'S', 'cinderlands', 'Scales that shed heat like a hearth.'),
    ('perfect-glass-core', 'Perfect Glass Core', 'rare', 'V', 'cinderlands', 'The flawless heart of an obsidian golem.'),
    # Northern Ruins
    ('grave-moss', 'Grave-moss', 'common', 'H', 'northern-ruins', 'Moss from old barrow stones.'),
    ('crow-feathers', 'Crow Feathers', 'common', 'S', 'northern-ruins', 'Black feathers from the ruin crows.'),
    ('old-parchment', 'Old Parchment', 'common', 'V', 'northern-ruins', 'Blank pages salvaged from ruined libraries.'),
    ('ash-glass', 'Ash-glass', 'uncommon', 'V', 'northern-ruins', 'Grey glass from the burned towers of Kingsfall.'),
    ('royal-seal', 'Royal Seal', 'rare', 'V', 'northern-ruins', 'A seal from the Kingsfall vaults.'),
    # Underdeep
    ('glowcap', 'Glowcap', 'common', 'H', 'underdeep', 'A mushroom that glows soft blue.'),
    ('blind-cavefish', 'Blind Cavefish', 'common', 'F', 'underdeep', 'A pale fish from the Underdeep lake.'),
    ('deep-glass', 'Deep-glass', 'uncommon', 'M', 'underdeep', 'Dark glass that holds a faint light.'),
    ('spore-silk', 'Spore-silk', 'uncommon', 'H', 'underdeep', 'Silk spun by Underdeep fungus.'),
    ('living-quartz', 'Living Quartz', 'rare', 'M', 'underdeep', 'Quartz that grows a little each night.'),
    ('wurm-hide', 'Wurm Hide', 'rare', 'S', 'underdeep', 'Thick hide from a deep wurm.'),
    # Crimson Peaks
    ('drake-scales', 'Drake Scales', 'uncommon', 'S', 'crimson-peaks', 'Red scales from the Peak drakes.'),
    ('red-feathers', 'Red Feathers', 'uncommon', 'S', 'crimson-peaks', 'Crimson feathers from the Peak eyries.'),
    ('red-gold', 'Red Gold', 'rare', 'V', 'crimson-peaks', 'Gold from a Red Hand cache.'),
    # Epic, dropped only
    ('dragon-bone', 'Dragon Bone', 'epic', None, None, 'From a bone wyrmling. Drops only.'),
    ('lizard-eye', 'Lizard Eye', 'epic', None, None, 'From a stone-eyed lizard. Drops only.'),
    ('brinemaws-tooth', 'Brinemaw\'s Tooth', 'epic', None, None, 'Boss trophy. Drops only.'),
    ('brood-mothers-scale', 'Brood-mother\'s Scale', 'epic', None, None, 'Boss trophy. Drops only.'),
    ('briar-queens-heartwood', 'Briar Queen\'s Heartwood', 'epic', None, None, 'Boss trophy. Drops only.'),
    ('rime-crown', 'Captain Coldwater\'s Rime Crown', 'epic', None, None, 'Boss trophy. Drops only.'),
    ('drowned-abbots-bell', 'Drowned Abbot\'s Bell', 'epic', None, None, 'Boss trophy. Drops only.'),
    ('hollow-prophets-mask', 'Hollow Prophet\'s Mask', 'epic', None, None, 'Boss trophy. Drops only.'),
    ('pale-lattice-core', 'Pale Lattice Core', 'epic', None, None, 'Boss trophy. Drops only.'),
    ('sealgate-wardens-socket', 'Sealgate Warden\'s Socket', 'epic', None, None, 'Boss trophy. Drops only.'),
    # Legendary catalyst
    ('wyrm-scale', 'Wyrm Scale', 'legendary', None, None, 'From the Crimson Wyrm, on a successful raid. A Legendary catalyst (+30): the only way to craft a Legendary.'),
    # Essences, from salvage
    ('essence-uncommon', 'Uncommon Essence', 'uncommon', None, None, 'Salvaged from Uncommon gear. A catalyst: +5 on a gear craft.'),
    ('essence-rare', 'Rare Essence', 'rare', None, None, 'Salvaged from Rare gear. A catalyst: +10 on a gear craft.'),
    ('essence-epic', 'Epic Essence', 'epic', None, None, 'Salvaged from Epic gear. A catalyst: +15 on a gear craft.'),
    # Parts, made by professions
    ('iron-ingot', 'Iron Ingot', 'common', None, None, 'Smelted iron, ready for the anvil.'),
    ('cold-iron-ingot', 'Cold-iron Ingot', 'uncommon', None, None, 'Iron that stays cold. The base of Master smithing.'),
    ('copper-wire', 'Copper Wire', 'common', None, None, 'Drawn copper, for charms and foci.'),
    ('cured-leather', 'Cured Leather', 'common', None, None, 'Supple leather, ready for stitching.'),
    ('bear-leather', 'Bear Leather', 'rare', None, None, 'White bear pelt, cured and supple.'),
    ('silk-thread', 'Silk Thread', 'uncommon', None, None, 'Strong thread spun from moth- or spore-silk.'),
    ('wool-yarn', 'Wool Yarn', 'common', None, None, 'Spun goat wool.'),
    ('linen', 'Linen', 'common', None, None, 'Woven from flax or reed-silk.'),
    ('silk-cloth', 'Silk Cloth', 'uncommon', None, None, 'Woven silk, for robes and fine cloaks.'),
    ('glass-blank', 'Glass Blank', 'common', None, None, 'A clear blank for lenses and charms.'),
    ('rune-ink', 'Rune Ink', 'common', None, None, 'Ink that holds a rune.'),
]

CATALYST = {'silverfen-crystal-shard': 10, 'essence-uncommon': 5, 'essence-rare': 10, 'essence-epic': 15, 'wyrm-scale': 30}

# Gear: slug, name, slot, base value (gold), repair profession, built-in property, description
GEAR = [
    # light weapons
    ('iron-dagger', 'Iron Dagger', 'weapon', 2, 'blacksmithing', None, 'Light weapon (d6), Thrown 4. A plain, honest blade.'),
    ('hand-axe', 'Hand Axe', 'weapon', 5, 'blacksmithing', None, 'Light weapon (d6), Thrown 4.'),
    ('short-sword', 'Short Sword', 'weapon', 8, 'blacksmithing', None, 'Light weapon (d6).'),
    ('sickle', 'Sickle', 'weapon', 3, 'blacksmithing', None, 'Light weapon (d6).'),
    ('throwing-knives', 'Throwing Knives', 'weapon', 6, 'blacksmithing', None, 'Light weapon (d6), Thrown 6. A set of three.'),
    # standard weapons
    ('longsword', 'Longsword', 'weapon', 15, 'blacksmithing', None, 'Standard weapon (d8), Versatile.'),
    ('battleaxe', 'Battleaxe', 'weapon', 12, 'blacksmithing', None, 'Standard weapon (d8), Versatile.'),
    ('warhammer', 'Warhammer', 'weapon', 12, 'blacksmithing', None, 'Standard weapon (d8), Versatile, Crushing.'),
    ('mace', 'Mace', 'weapon', 8, 'blacksmithing', None, 'Standard weapon (d8), Crushing.'),
    ('spear', 'Spear', 'weapon', 5, 'blacksmithing', None, 'Standard weapon (d8), Versatile, Thrown 4.'),
    # heavy weapons
    ('greatsword', 'Greatsword', 'weapon', 25, 'blacksmithing', None, 'Heavy weapon (d10), Two-handed.'),
    ('greataxe', 'Greataxe', 'weapon', 20, 'blacksmithing', None, 'Heavy weapon (d10), Two-handed.'),
    ('maul', 'Maul', 'weapon', 18, 'blacksmithing', None, 'Heavy weapon (d10), Two-handed, Crushing.'),
    ('halberd', 'Halberd', 'weapon', 22, 'blacksmithing', None, 'Heavy weapon (d10), Two-handed, Reach.'),
    # named weapons
    ('frostforged-blade', 'Frostforged Blade', 'weapon', 15, 'blacksmithing', 'Elemental (frost)', 'Standard weapon (d8), Versatile, with Elemental (frost) built in.'),
    ('emberbrand', 'Emberbrand', 'weapon', 25, 'blacksmithing', 'Elemental (fire)', 'Heavy weapon (d10), Two-handed, with Elemental (fire) built in.'),
    ('wyrmbane', 'Wyrmbane', 'weapon', 15, 'blacksmithing', 'Keen', 'Standard weapon (d8), Versatile, with Keen built in.'),
    ('ashgrins-balanced-blade', 'Ashgrin\'s Balanced Blade', 'weapon', 15, 'blacksmithing', 'Keen', 'Standard weapon (d8), Versatile, with Keen built in. Torvald Ashgrin\'s signature.'),
    ('cold-forged-axe', 'Cold-forged Axe', 'weapon', 12, 'blacksmithing', 'Elemental (frost)', 'Standard weapon (d8), Versatile, with Elemental (frost) built in. Ragna Steelbreath\'s signature.'),
    ('deep-glass-blade', 'Deep-glass Blade', 'weapon', 15, 'blacksmithing', 'Elemental (lightning)', 'Standard weapon (d8), Versatile, with Elemental (lightning) built in. Durgan Coldforge\'s signature.'),
    # armor
    ('padded-robe', 'Padded Robe', 'armor', 5, 'tailoring', None, 'Cloth armor. Edge on Endurance against cold.'),
    ('leather-jerkin', 'Leather Jerkin', 'armor', 10, 'leatherworking', None, 'Light armor.'),
    ('hide-vest', 'Hide Vest', 'armor', 10, 'leatherworking', None, 'Light armor. Edge on Endurance against cold.'),
    ('studded-leather', 'Studded Leather', 'armor', 15, 'leatherworking', None, 'Light armor.'),
    ('hunters-jerkin', 'Hunter\'s Jerkin', 'armor', 10, 'leatherworking', 'Silent', 'Light armor with Silent built in.'),
    ('chain-shirt', 'Chain Shirt', 'armor', 25, 'blacksmithing', None, 'Medium armor.'),
    ('scale-coat', 'Scale Coat', 'armor', 20, 'blacksmithing', None, 'Medium armor. Strain on Stealth.'),
    ('brigandine', 'Brigandine', 'armor', 30, 'blacksmithing', None, 'Medium armor.'),
    ('cold-iron-plate', 'Cold-iron Plate', 'armor', 60, 'blacksmithing', 'Vital', 'Heavy armor with Vital built in. Strain on Stealth.'),
    ('chitin-brigandine', 'Chitin Brigandine', 'armor', 30, 'leatherworking', 'Warding (Vigor)', 'Medium armor with Warding (Vigor) built in.'),
    ('bearhide-coat', 'Bearhide Coat', 'armor', 10, 'leatherworking', 'Vital', 'Light armor with Vital built in.'),
    ('salamander-jerkin', 'Salamander Jerkin', 'armor', 15, 'leatherworking', 'Warding (Grace)', 'Light armor with Warding (Grace) built in.'),
    ('drakescale-mail', 'Drakescale Mail', 'armor', 30, 'leatherworking', 'Swift', 'Medium armor with Swift built in.'),
    ('scholars-robe', 'Scholar\'s Robe', 'armor', 5, 'tailoring', 'Steady', 'Cloth armor with Steady built in.'),
    ('healers-vestments', 'Healer\'s Vestments', 'armor', 5, 'tailoring', 'Mending', 'Cloth armor with Mending built in.'),
    ('shadowsilk-wraps', 'Shadowsilk Wraps', 'armor', 10, 'tailoring', 'Silent', 'Light armor with Silent built in.'),
    ('frostweave-robe', 'Frostweave Robe', 'armor', 5, 'tailoring', 'Warding (Vigor)', 'Cloth armor with Warding (Vigor) built in.'),
    ('emberweave-mantle', 'Emberweave Mantle', 'armor', 5, 'tailoring', 'Vital', 'Cloth armor with Vital built in.'),
    ('starweave-robe', 'Starweave Robe', 'armor', 5, 'tailoring', 'Steady', 'Cloth armor with Steady built in.'),
    ('hauberk-lined-jerkin', 'Hauberk-lined Jerkin', 'armor', 15, 'leatherworking', 'Vital', 'Light armor with Vital built in. Ivetta Brask\'s signature.'),
    ('drakehide-harness', 'Drakehide Harness', 'armor', 30, 'leatherworking', 'Warding (Grace)', 'Medium armor with Warding (Grace) built in. Drake-wrangler Skarn\'s signature.'),
    ('silverstitch-travelling-robe', 'Silverstitch Travelling Robe', 'armor', 5, 'tailoring', 'Swift', 'Cloth armor with Swift built in. Maren Silverstitch\'s signature.'),
    ('frost-ladys-gown', 'Frost-lady\'s Gown', 'armor', 5, 'tailoring', 'Warding (Insight)', 'Cloth armor with Warding (Insight) built in. Lady Ysmeine Whitethorn\'s signature.'),
    ('embermantle-plate', 'Embermantle Plate', 'armor', 60, 'blacksmithing', 'Warding (Vigor)', 'Heavy armor with Warding (Vigor) built in. Strain on Stealth. Forge-thane Ruuk Embermantle\'s signature.'),
    # shields
    ('ironwood-shield', 'Ironwood Shield', 'shield', 10, 'blacksmithing', None, 'Round shield (+1 Guard). Light as oak, hard as iron.'),
    ('deepwall-shield', 'Deepwall Shield', 'shield', 25, 'blacksmithing', 'Warding (Vigor)', 'Tower shield (+2 Guard, −1 move) with Warding (Vigor) built in.'),
    # foci
    ('wand', 'Wand', 'focus', 15, 'artificing', None, 'Spell focus for Arcanists.'),
    ('orb', 'Orb', 'focus', 15, 'artificing', None, 'Spell focus for Arcanists.'),
    ('holy-symbol', 'Holy Symbol', 'focus', 10, 'artificing', None, 'Spell focus for Luminaries.'),
    ('lute', 'Lute', 'focus', 15, 'artificing', None, 'Spell focus for Resonants.'),
    ('deep-glass-lens', 'Deep-glass Lens', 'focus', 15, 'artificing', 'Steady', 'Spell focus with Steady built in.'),
    ('lantern-heart-orb', 'Lantern-heart Orb', 'focus', 15, 'artificing', 'Elemental (lightning)', 'Spell focus with Elemental (lightning) built in.'),
    ('mending-beads', 'Mending Beads', 'focus', 10, 'artificing', 'Mending', 'Prayer beads (a Luminary focus worn on the wrist) with Mending built in.'),
    ('the-unlit-lantern', 'The Unlit Lantern', 'focus', 15, 'artificing', 'Steady', 'Spell focus with Steady built in. Speaker Nyx Veyl\'s signature.'),
    # trinkets
    ('lantern-of-clear-sight', 'Lantern of Clear Sight', 'trinket', 40, 'artificing', 'Bright', 'Trinket: Bright, and Edge to see through illusions.'),
    ('resonance-ward', 'Resonance Ward', 'trinket', 40, 'artificing', None, 'Trinket: once per session, as a reaction, one spell attack against you misses.'),
    ('swift-charm', 'Swift Charm', 'trinket', 15, 'artificing', 'Swift', 'Trinket with Swift built in.'),
    ('warding-charm', 'Warding Charm', 'trinket', 15, 'artificing', 'Warding (Presence)', 'Trinket with Warding (Presence) built in.'),
    ('vital-torc', 'Vital Torc', 'trinket', 15, 'artificing', 'Vital', 'Trinket with Vital built in.'),
    ('wardens-heart', 'The Warden\'s Heart', 'trinket', 15, 'artificing', 'Warding (Wits)', 'Trinket with Warding (Wits) built in.'),
    ('wurm-hide-cloak', 'Wurm-hide Cloak', 'trinket', 15, 'leatherworking', 'Swift', 'Trinket with Swift built in.'),
    ('travelers-cloak', 'Traveler\'s Cloak', 'trinket', 10, 'tailoring', None, 'Trinket: Edge on Endurance against weather.'),
    ('company-banner', 'Company Banner', 'trinket', 10, 'tailoring', None, 'Banner: allies who can see it get +1 on Resists against Frightened.'),
    ('wolfrunner-wraps', 'Wolfrunner Wraps', 'trinket', 10, 'leatherworking', 'Swift', 'Trinket with Swift built in. Packmother Hrenna\'s signature.'),
    ('mothlight-shawl', 'Mothlight Shawl', 'trinket', 10, 'tailoring', 'Steady', 'Trinket with Steady built in. Fenn Lacewing\'s signature.'),
    ('ravens-eye-monocle', 'Raven\'s-eye Monocle', 'trinket', 15, 'artificing', None, 'Trinket: Edge on Lore to study magic. Corvin Ashbury\'s signature.'),
    ('clockwork-sparrow', 'Clockwork Sparrow', 'trinket', 15, 'artificing', None, 'Trinket: once per session it scouts one room ahead and reports back. Tinker Brassjaw\'s signature.'),
    # gathering tools: Edge at gathering spots
    ('miners-pick', 'Miner\'s Pick', None, 3, None, None, 'Gathering tool: Edge on checks at Mining spots.'),
    ('skinners-knife', 'Skinner\'s Knife', None, 2, None, None, 'Gathering tool: Edge on checks at Skinning spots and harvests.'),
    # belt items (no durability, no quality roll)
    ('travelers-pack', 'Traveler\'s Pack', 'belt', 10, None, None, '+1 belt slot.'),
    ('herb-pouch', 'Herb Pouch', 'belt', 5, None, None, '+1 belt slot, for draughts and herbs only.'),
]

# Consumables, food, runes, scrolls: slug, name, type, rarity, description
GOODS = [
    ('healing-draught', 'Healing Draught', 'consumable', 'common', 'Heal 2d4+2.'),
    ('ember-tonic', 'Ember Tonic', 'consumable', 'uncommon', 'Halve fire damage for a fight.'),
    ('antidote', 'Antidote', 'consumable', 'common', 'Ends Poisoned.'),
    ('fire-flask', 'Fire Flask', 'consumable', 'common', 'Thrown fire bomb.'),
    ('smoke-pellet', 'Smoke Pellet', 'consumable', 'common', 'Hide in a cloud of smoke.'),
    ('elixir-of-clear-sight', 'Elixir of Clear Sight', 'consumable', 'rare', 'Edge on Perception; see through one illusion.'),
    ('flash-powder', 'Flash Powder', 'consumable', 'uncommon', 'Stagger one target.'),
    ('warding-salve', 'Warding Salve', 'consumable', 'uncommon', '+1 Guard for a fight.'),
    ('focus-draught', 'Focus Draught', 'consumable', 'uncommon', 'Edge on your next spell attack.'),
    ('second-wind-tonic', 'Second Wind Tonic', 'consumable', 'uncommon', 'Regain a Recovery Die.'),
    ('revival-draught', 'Revival Draught', 'consumable', 'rare', 'A Downed ally stands with 1d8 HP.'),
    ('wyrmfire-bomb', 'Wyrmfire Bomb', 'consumable', 'rare', 'Thrown, 3-square area, 3d6 fire.'),
    ('stoneblood-elixir', 'Stoneblood Elixir', 'consumable', 'epic', 'For a fight, critical hits against you count as normal hits.'),
    ('whetstone-oil', 'Whetstone Oil', 'consumable', 'common', 'Your weapon deals +1 damage for the next fight.'),
    ('snare-kit', 'Snare Kit', 'consumable', 'common', 'Set a snare. One use.'),
    ('climbing-kit', 'Climbing Kit', 'consumable', 'common', 'Edge on one climb. Three uses.'),
    ('kettle-fizz', 'Kettle Fizz', 'consumable', 'uncommon', 'Regain a Recovery Die and 2 HP. Pell and Posy\'s signature.'),
    ('wrens-marsh-remedy', 'Wren\'s Marsh Remedy', 'consumable', 'uncommon', 'Heal 2d4 and end Poisoned. Mother Wren\'s signature.'),
    ('lattice-eater-tonic', 'Lattice-eater Tonic', 'consumable', 'rare', 'Edge on Resists against being controlled, for a scene. Forager-chief Mabbet Dimwhistle\'s signature.'),
    # food (Well Fed, one food buff at a time)
    ('trail-rations', 'Trail Rations', 'consumable', 'common', 'Well Fed: +2 HP whenever you spend a Recovery Die.'),
    ('hearty-stew', 'Hearty Stew', 'consumable', 'common', 'Party meal. Well Fed: +3 max HP.'),
    ('moonpetal-tea', 'Moonpetal Tea', 'consumable', 'common', 'Well Fed: +1 to keep a sustained spell.'),
    ('ember-pepper-roast', 'Ember Pepper Roast', 'consumable', 'uncommon', 'Well Fed: Edge against Frightened and fear.'),
    ('fishermans-pie', 'Fisherman\'s Pie', 'consumable', 'common', 'Well Fed: +1 move.'),
    ('honey-cake', 'Honey Cake', 'consumable', 'uncommon', 'Well Fed: +1 to one Resist.'),
    ('spiced-cider', 'Spiced Cider', 'consumable', 'uncommon', 'Well Fed: Edge on Endurance against cold and hard travel.'),
    ('glowcap-broth', 'Glowcap Broth', 'consumable', 'uncommon', 'Well Fed: Edge on Perception in the dark.'),
    ('rimeford-mead-feast', 'Rimeford Mead Feast', 'consumable', 'uncommon', 'Party meal. Well Fed: +2 max HP and Edge against cold.'),
    ('saltmere-seafeast', 'Saltmere Seafeast', 'consumable', 'rare', 'Party meal. Well Fed: +4 max HP.'),
    ('drake-pepper-chili', 'Drake-pepper Chili', 'consumable', 'rare', 'Well Fed: Edge on Resists against fire and fear.'),
    ('banquet-of-heroes', 'Banquet of Heroes', 'consumable', 'rare', 'Party meal. Well Fed: +3 max HP and +1 to one Resist.'),
    ('cracked-bell-pie', 'Cracked Bell Pie', 'consumable', 'uncommon', 'Party meal. Well Fed: +2 max HP. Hetta Brune\'s signature.'),
    ('elks-rest-mead', 'Elk\'s Rest Mead', 'consumable', 'uncommon', 'Well Fed: Edge against cold and Frightened. Old Torfi\'s signature.'),
    ('saltmere-grand-platter', 'Saltmere Grand Platter', 'consumable', 'rare', 'Party meal. Well Fed: +4 max HP. Barnaby Gills\'s signature.'),
    ('glowing-cup-ale', 'Glowing Cup Ale', 'consumable', 'rare', 'Well Fed: see in the dark for the session. Grub Foamcap\'s signature.'),
    # runescribing
    ('camp-meal', 'Camp Meal', 'consumable', 'common', 'A quick craft at the table. Well Fed for up to 4 people: one Common food buff each.'),
    ('guild-map', 'Guild Map', 'consumable', 'common', 'Show it to the quartermaster: +1 of each material on your next expedition in that region.'),
    ('scroll-of-light', 'Scroll of Light', 'consumable', 'common', 'Bright for a scene.'),
    ('scroll-of-warding', 'Scroll of Warding', 'consumable', 'common', 'One ally gets +1 Guard for a fight (counts toward the gear cap).'),
    ('recipe-scroll', 'Recipe Scroll', 'consumable', 'uncommon', 'Teaches one ordinary Guild recipe the scribe knows to whoever reads it. Not invented or master recipes.'),
    ('scroll-of-sending', 'Scroll of Sending', 'consumable', 'uncommon', 'Send a 25-word message to anyone in Caldreth.'),
    ('scroll-of-return', 'Scroll of Return', 'consumable', 'rare', 'At the end of the scene, the party is back in the last town it visited.'),
    ('compact-survey-map', 'Compact Survey Map', 'consumable', 'uncommon', '+2 of each material on one expedition. Lorekeeper Grimmet Deepdelve\'s signature.'),
    ('deep-script', 'Deep Script', 'consumable', 'rare', 'A Scroll of Sending with no word limit. Archivist Vael Duskmere\'s signature.'),
]

# Runes: slug, name, rarity, property, slots it fits
RUNES = [
    ('hunters-rune', 'Hunter\'s Rune', 'uncommon', 'Hunter\'s', ['weapon']),
    ('warding-rune', 'Warding Rune', 'uncommon', 'Warding (Vigor)', ['armor', 'shield', 'trinket']),
    ('swift-rune', 'Swift Rune', 'uncommon', 'Swift', ['armor', 'trinket']),
    ('fire-rune', 'Elemental Rune (fire)', 'rare', 'Elemental (fire)', ['weapon', 'focus']),
    ('frost-rune', 'Elemental Rune (frost)', 'rare', 'Elemental (frost)', ['weapon', 'focus']),
    ('lightning-rune', 'Elemental Rune (lightning)', 'rare', 'Elemental (lightning)', ['weapon', 'focus']),
    ('keen-rune', 'Keen Rune', 'epic', 'Keen', ['weapon']),
    ('ashgrips-mending-rune', 'Ashgrip\'s Mending Rune', 'uncommon', 'Mending', ['focus', 'trinket']),
    ('watch-rune', 'Watch-rune', 'rare', 'Warding (Insight)', ['armor', 'shield', 'trinket']),
]

COSMETIC = [('glimmer-charm', 'Glimmer Charm', 'uncommon', 'Cosmetic trinket. Glows softly near magic.')]

# Guild recipes: (slug, name, profession, skill, output, qty, [(material, qty)], choices or None)
R = []
def rec(slug, name, prof, skill, out, mats, qty=1, choices=None):
    R.append((slug, name, prof, skill, out, qty, mats, choices))

# Blacksmithing
rec('smelt-iron-ingot', 'Smelt Iron Ingot', 'blacksmithing', 1, 'iron-ingot', [('iron-ore', 2), ('coal', 1)])
rec('forge-iron-dagger', 'Forge Iron Dagger', 'blacksmithing', 2, 'iron-dagger', [('iron-ingot', 2), ('ashwood', 1)])
rec('forge-light-weapon', 'Forge a Light Weapon', 'blacksmithing', 2, 'hand-axe', [('iron-ingot', 2), ('ashwood', 1)], choices=['hand-axe', 'short-sword', 'sickle', 'throwing-knives'])
rec('blend-whetstone-oil', 'Blend Whetstone Oil', 'blacksmithing', 2, 'whetstone-oil', [('coal', 1), ('leech-oil', 1)])
rec('forge-standard-weapon', 'Forge a Standard Weapon', 'blacksmithing', 3, 'longsword', [('iron-ingot', 3), ('ashwood', 1)], choices=['longsword', 'battleaxe', 'warhammer', 'mace', 'spear'])
rec('forge-ironwood-shield', 'Forge Ironwood Shield', 'blacksmithing', 4, 'ironwood-shield', [('iron-ingot', 3), ('ashwood', 2)])
rec('smelt-cold-iron-ingot', 'Smelt Cold-iron Ingot', 'blacksmithing', 4, 'cold-iron-ingot', [('cold-iron', 2), ('coal', 1)])
rec('smelt-watch-iron', 'Smelt Cold-iron Ingot from Old Watch Iron', 'blacksmithing', 4, 'cold-iron-ingot', [('old-watch-iron', 3), ('coal', 1)])
rec('forge-medium-armor', 'Forge Medium Armor', 'blacksmithing', 5, 'chain-shirt', [('iron-ingot', 5), ('cured-leather', 2)], choices=['chain-shirt', 'scale-coat', 'brigandine'])
rec('forge-heavy-weapon', 'Forge a Heavy Weapon', 'blacksmithing', 5, 'greatsword', [('iron-ingot', 5), ('ashwood', 2), ('boar-tusk', 1)], choices=['greatsword', 'greataxe', 'maul', 'halberd'])
rec('forge-frostforged-blade', 'Forge Frostforged Blade', 'blacksmithing', 6, 'frostforged-blade', [('iron-ingot', 4), ('frost-lichen', 2), ('glimmer-dust', 1)])
rec('forge-cold-iron-plate', 'Forge Cold-iron Plate', 'blacksmithing', 7, 'cold-iron-plate', [('cold-iron-ingot', 8), ('cured-leather', 3)])
rec('forge-emberbrand', 'Forge Emberbrand', 'blacksmithing', 8, 'emberbrand', [('cold-iron-ingot', 6), ('ember-shard', 2), ('salamander-scales', 1)])
rec('forge-deepwall-shield', 'Forge Deepwall Shield', 'blacksmithing', 8, 'deepwall-shield', [('cold-iron-ingot', 6), ('deep-glass', 2), ('living-quartz', 1)])
rec('forge-wyrmbane', 'Forge Wyrmbane', 'blacksmithing', 10, 'wyrmbane', [('cold-iron-ingot', 6), ('red-gold', 2), ('dragon-bone', 1)])
# Leatherworking
rec('cure-leather', 'Cure Leather', 'leatherworking', 1, 'cured-leather', [('rough-hide', 2), ('marsh-water', 1)])
rec('stitch-travelers-pack', 'Stitch Traveler\'s Pack', 'leatherworking', 2, 'travelers-pack', [('cured-leather', 3), ('travelers-rope', 1)])
rec('stitch-light-armor', 'Stitch Light Armor', 'leatherworking', 2, 'leather-jerkin', [('cured-leather', 3)], choices=['leather-jerkin', 'hide-vest'])
rec('make-snare-kit', 'Make a Snare Kit', 'leatherworking', 2, 'snare-kit', [('cured-leather', 1), ('ashwood', 1)])
rec('make-climbing-kit', 'Make a Climbing Kit', 'leatherworking', 3, 'climbing-kit', [('cured-leather', 2), ('iron-ingot', 1)])
rec('spin-silk-thread-moth', 'Spin Silk Thread from Moth-silk', 'leatherworking', 3, 'silk-thread', [('moth-silk', 2)])
rec('spin-silk-thread-spore', 'Spin Silk Thread from Spore-silk', 'leatherworking', 3, 'silk-thread', [('spore-silk', 2)])
rec('stitch-hunters-jerkin', 'Stitch Hunter\'s Jerkin', 'leatherworking', 4, 'hunters-jerkin', [('cured-leather', 4), ('ember-root', 1)])
rec('stitch-studded-leather', 'Stitch Studded Leather', 'leatherworking', 4, 'studded-leather', [('cured-leather', 4), ('iron-ingot', 1)])
rec('cure-bear-leather', 'Cure Bear Leather', 'leatherworking', 5, 'bear-leather', [('white-bear-pelt', 1), ('marsh-water', 1)])
rec('stitch-chitin-brigandine', 'Stitch Chitin Brigandine', 'leatherworking', 6, 'chitin-brigandine', [('cured-leather', 4), ('crawler-chitin', 2), ('iron-ingot', 2)])
rec('stitch-bearhide-coat', 'Stitch Bearhide Coat', 'leatherworking', 7, 'bearhide-coat', [('bear-leather', 4), ('silk-thread', 2)])
rec('stitch-salamander-jerkin', 'Stitch Salamander Jerkin', 'leatherworking', 8, 'salamander-jerkin', [('cured-leather', 4), ('salamander-scales', 2), ('fire-salts', 1)])
rec('stitch-wurm-hide-cloak', 'Stitch Wurm-hide Cloak', 'leatherworking', 8, 'wurm-hide-cloak', [('wurm-hide', 2), ('silk-thread', 2)])
rec('stitch-drakescale-mail', 'Stitch Drakescale Mail', 'leatherworking', 9, 'drakescale-mail', [('drake-scales', 6), ('cured-leather', 4), ('brood-mothers-scale', 1)])
# Alchemy
rec('brew-healing-draught', 'Brew Healing Draught', 'alchemy', 1, 'healing-draught', [('moonpetal', 3), ('marsh-water', 1)])
rec('brew-ember-tonic', 'Brew Ember Tonic', 'alchemy', 2, 'ember-tonic', [('ember-root', 2), ('marsh-water', 1)])
rec('brew-antidote', 'Brew Antidote', 'alchemy', 2, 'antidote', [('moonpetal', 2), ('cave-moss', 1)])
rec('mix-fire-flask', 'Mix a Fire Flask', 'alchemy', 3, 'fire-flask', [('ember-root', 2), ('coal', 1)])
rec('roll-smoke-pellet', 'Roll a Smoke Pellet', 'alchemy', 3, 'smoke-pellet', [('coal', 1), ('reed-silk', 1)])
rec('brew-elixir-of-clear-sight', 'Brew Elixir of Clear Sight', 'alchemy', 4, 'elixir-of-clear-sight', [('glimmer-dust', 2), ('moonpetal', 2), ('marsh-water', 1)])
rec('grind-flash-powder', 'Grind Flash Powder', 'alchemy', 4, 'flash-powder', [('glimmer-dust', 2), ('fire-salts', 1)])
rec('mix-warding-salve', 'Mix Warding Salve', 'alchemy', 5, 'warding-salve', [('leech-oil', 2), ('frost-lichen', 2)])
rec('brew-focus-draught', 'Brew Focus Draught', 'alchemy', 5, 'focus-draught', [('glimmer-dust', 2), ('glowcap', 1)])
rec('brew-second-wind-tonic', 'Brew Second Wind Tonic', 'alchemy', 6, 'second-wind-tonic', [('honeycomb', 2), ('living-wood-bark', 2), ('marsh-water', 1)])
rec('brew-revival-draught', 'Brew Revival Draught', 'alchemy', 7, 'revival-draught', [('moonpetal', 3), ('saltreach-pearl', 1), ('living-wood-bark', 1)])
rec('mix-wyrmfire-bomb', 'Mix a Wyrmfire Bomb', 'alchemy', 8, 'wyrmfire-bomb', [('fire-salts', 2), ('ember-shard', 1), ('salamander-scales', 1)])
rec('brew-stoneblood-elixir', 'Brew Stoneblood Elixir', 'alchemy', 9, 'stoneblood-elixir', [('lizard-eye', 1), ('cave-moss', 2)])
# Cooking
rec('cook-trail-rations', 'Cook Trail Rations', 'cooking', 1, 'trail-rations', [('wild-game', 1), ('emberfall-grain', 1)], qty=2)
rec('cook-hearty-stew', 'Cook Hearty Stew', 'cooking', 2, 'hearty-stew', [('wild-game', 2), ('moonpetal', 1), ('emberfall-grain', 1)])
rec('brew-moonpetal-tea', 'Brew Moonpetal Tea', 'cooking', 2, 'moonpetal-tea', [('moonpetal', 2), ('honeycomb', 1)])
rec('bake-fishermans-pie', 'Bake Fisherman\'s Pie', 'cooking', 3, 'fishermans-pie', [('fresh-fish', 2), ('emberfall-grain', 1)])
rec('bake-eel-pie', 'Bake Fisherman\'s Pie with River Eel', 'cooking', 3, 'fishermans-pie', [('river-eel', 2), ('emberfall-grain', 1)])
rec('cook-ember-pepper-roast', 'Cook Ember Pepper Roast', 'cooking', 4, 'ember-pepper-roast', [('wild-game', 2), ('ember-root', 2)])
rec('bake-honey-cake', 'Bake Honey Cake', 'cooking', 4, 'honey-cake', [('honeycomb', 2), ('emberfall-grain', 1)])
rec('mull-spiced-cider', 'Mull Spiced Cider', 'cooking', 4, 'spiced-cider', [('ember-root', 1), ('honeycomb', 1), ('marsh-water', 1)])
rec('cook-glowcap-broth', 'Cook Glowcap Broth', 'cooking', 5, 'glowcap-broth', [('glowcap', 3), ('cave-moss', 1)])
rec('cook-rimeford-mead-feast', 'Cook a Rimeford Mead Feast', 'cooking', 6, 'rimeford-mead-feast', [('honeycomb', 2), ('wild-game', 2), ('frost-lichen', 1)])
rec('cook-saltmere-seafeast', 'Cook a Saltmere Seafeast', 'cooking', 7, 'saltmere-seafeast', [('fresh-fish', 2), ('kelp', 2), ('octopus-ink', 1)])
rec('cook-drake-pepper-chili', 'Cook Drake-pepper Chili', 'cooking', 8, 'drake-pepper-chili', [('wild-game', 2), ('ember-root', 2), ('fire-salts', 1)])
rec('cook-banquet-of-heroes', 'Cook a Banquet of Heroes', 'cooking', 9, 'banquet-of-heroes', [('wild-game', 3), ('honeycomb', 2), ('saltreach-pearl', 1)])
# Artificing
rec('draw-copper-wire', 'Draw Copper Wire', 'artificing', 1, 'copper-wire', [('copper-ore', 2)])
rec('craft-glimmer-charm', 'Craft Glimmer Charm', 'artificing', 1, 'glimmer-charm', [('glimmer-dust', 2), ('iron-ingot', 1)])
rec('craft-simple-focus', 'Craft a Simple Focus', 'artificing', 2, 'wand', [('ashwood', 1), ('glimmer-dust', 1), ('copper-wire', 1)], choices=['wand', 'orb', 'holy-symbol', 'lute'])
rec('craft-lantern-of-clear-sight', 'Craft Lantern of Clear Sight', 'artificing', 3, 'lantern-of-clear-sight', [('glimmer-dust', 2), ('iron-ingot', 1), ('ashwood', 1)])
rec('cast-glass-blanks-obsidian', 'Cast Glass Blanks from Obsidian', 'artificing', 4, 'glass-blank', [('obsidian', 2)])
rec('cast-glass-blanks-sea-glass', 'Cast Glass Blanks from Sea-glass', 'artificing', 4, 'glass-blank', [('sea-glass', 3)])
rec('craft-resonance-ward', 'Craft Resonance Ward', 'artificing', 5, 'resonance-ward', [('silverfen-crystal-shard', 1), ('glimmer-dust', 3), ('iron-ingot', 2)])
rec('craft-swift-charm', 'Craft a Swift Charm', 'artificing', 5, 'swift-charm', [('heron-plume', 1), ('copper-wire', 2), ('glass-blank', 1)])
rec('craft-warding-charm', 'Craft a Warding Charm', 'artificing', 5, 'warding-charm', [('coral', 1), ('copper-wire', 2), ('glimmer-dust', 1)])
rec('grind-deep-glass-lens', 'Grind a Deep-glass Lens', 'artificing', 6, 'deep-glass-lens', [('deep-glass', 2), ('singing-stone', 1)])
rec('craft-lantern-heart-orb', 'Craft a Lantern-heart Orb', 'artificing', 7, 'lantern-heart-orb', [('lantern-heart', 1), ('deep-glass', 2)])
rec('string-mending-beads', 'String Mending Beads', 'artificing', 8, 'mending-beads', [('saltreach-pearl', 1), ('living-quartz', 1), ('silk-thread', 2)])
rec('craft-vital-torc', 'Craft a Vital Torc', 'artificing', 8, 'vital-torc', [('living-quartz', 2), ('copper-wire', 2), ('bear-leather', 1)])
rec('craft-wardens-heart', 'Craft the Warden\'s Heart', 'artificing', 10, 'wardens-heart', [('sealgate-wardens-socket', 1), ('living-quartz', 2)])
# Tailoring
rec('spin-wool-yarn', 'Spin Wool Yarn', 'tailoring', 1, 'wool-yarn', [('goat-wool', 2)])
rec('weave-linen-flax', 'Weave Linen from Flax', 'tailoring', 1, 'linen', [('flax', 2)])
rec('weave-linen-reed-silk', 'Weave Linen from Reed-silk', 'tailoring', 1, 'linen', [('reed-silk', 2)])
rec('sew-padded-robe', 'Sew a Padded Robe', 'tailoring', 2, 'padded-robe', [('wool-yarn', 3)])
rec('sew-herb-pouch', 'Sew an Herb Pouch', 'tailoring', 2, 'herb-pouch', [('linen', 2), ('cured-leather', 1)])
rec('sew-travelers-cloak', 'Sew a Traveler\'s Cloak', 'tailoring', 3, 'travelers-cloak', [('wool-yarn', 2), ('linen', 1)])
rec('weave-silk-cloth-moth', 'Weave Silk Cloth from Moth-silk', 'tailoring', 3, 'silk-cloth', [('moth-silk', 2)])
rec('weave-silk-cloth-spore', 'Weave Silk Cloth from Spore-silk', 'tailoring', 3, 'silk-cloth', [('spore-silk', 2)])
rec('sew-scholars-robe', 'Sew a Scholar\'s Robe', 'tailoring', 4, 'scholars-robe', [('silk-cloth', 3), ('glimmer-dust', 1)])
rec('sew-healers-vestments', 'Sew Healer\'s Vestments', 'tailoring', 5, 'healers-vestments', [('silk-cloth', 3), ('moonpetal', 1), ('living-wood-bark', 1)])
rec('sew-company-banner', 'Sew a Company Banner', 'tailoring', 6, 'company-banner', [('silk-cloth', 3), ('ashwood', 2)])
rec('sew-shadowsilk-wraps', 'Sew Shadowsilk Wraps', 'tailoring', 6, 'shadowsilk-wraps', [('silk-cloth', 4), ('cured-leather', 2), ('spider-venom', 1)])
rec('sew-frostweave-robe', 'Sew a Frostweave Robe', 'tailoring', 7, 'frostweave-robe', [('silk-cloth', 4), ('frost-lichen', 2), ('bear-leather', 1)])
rec('sew-emberweave-mantle', 'Sew an Emberweave Mantle', 'tailoring', 8, 'emberweave-mantle', [('silk-cloth', 4), ('salamander-scales', 2)])
rec('sew-starweave-robe', 'Sew a Starweave Robe', 'tailoring', 9, 'starweave-robe', [('silk-cloth', 4), ('living-quartz', 1), ('pale-lattice-core', 1)])
# Runescribing
rec('mix-rune-ink', 'Mix Rune Ink', 'runescribing', 1, 'rune-ink', [('octopus-ink', 1)])
rec('mix-rune-ink-coal', 'Mix Rune Ink from Coal', 'runescribing', 1, 'rune-ink', [('coal', 2), ('marsh-water', 1)])
rec('scribe-guild-map', 'Scribe a Guild Map', 'runescribing', 2, 'guild-map', [('old-parchment', 1), ('rune-ink', 1)])
rec('scribe-scroll-of-light', 'Scribe a Scroll of Light', 'runescribing', 2, 'scroll-of-light', [('old-parchment', 1), ('rune-ink', 1)])
rec('scribe-scroll-of-warding', 'Scribe a Scroll of Warding', 'runescribing', 3, 'scroll-of-warding', [('old-parchment', 1), ('rune-ink', 1), ('glimmer-dust', 1)])
rec('scribe-recipe-scroll', 'Scribe a Recipe Scroll', 'runescribing', 4, 'recipe-scroll', [('old-parchment', 1), ('rune-ink', 2)])
rec('carve-hunters-rune', 'Carve a Hunter\'s Rune', 'runescribing', 4, 'hunters-rune', [('runestone-fragment', 1), ('rune-ink', 1), ('boar-tusk', 1)])
rec('carve-warding-rune', 'Carve a Warding Rune', 'runescribing', 5, 'warding-rune', [('runestone-fragment', 1), ('rune-ink', 2), ('coral', 1)])
rec('scribe-scroll-of-sending', 'Scribe a Scroll of Sending', 'runescribing', 5, 'scroll-of-sending', [('old-parchment', 1), ('rune-ink', 1), ('heron-plume', 1)])
rec('carve-swift-rune', 'Carve a Swift Rune', 'runescribing', 6, 'swift-rune', [('runestone-fragment', 1), ('rune-ink', 2), ('red-feathers', 1)])
rec('carve-fire-rune', 'Carve an Elemental Rune (fire)', 'runescribing', 7, 'fire-rune', [('runestone-fragment', 2), ('rune-ink', 2), ('ember-shard', 1)])
rec('carve-frost-rune', 'Carve an Elemental Rune (frost)', 'runescribing', 7, 'frost-rune', [('runestone-fragment', 2), ('rune-ink', 2), ('frost-lichen', 1)])
rec('carve-lightning-rune', 'Carve an Elemental Rune (lightning)', 'runescribing', 7, 'lightning-rune', [('runestone-fragment', 2), ('rune-ink', 2), ('lantern-heart', 1)])
rec('scribe-scroll-of-return', 'Scribe a Scroll of Return', 'runescribing', 8, 'scroll-of-return', [('old-parchment', 2), ('rune-ink', 2), ('living-quartz', 1)])
rec('carve-keen-rune', 'Carve a Keen Rune', 'runescribing', 9, 'keen-rune', [('runestone-fragment', 2), ('rune-ink', 2), ('dragon-bone', 1)])

# Masters: slug, name, title, profession, tier, place, npc, signature (slug, name, skill, output, mats), asks, [(material, qty)]
# Signature numbers follow the recipe budget (doc §Masters): distinctive, not stronger ✎.
MASTERS = [
    ('torvald-ashgrin', 'Torvald Ashgrin', 'Smith of the Guild forge', 'blacksmithing', 'journeyman', 'highmere', 'torvald-ashgrin',
     ('ashgrins-balanced-blade', 'Ashgrin\'s Balanced Blade', 4, 'ashgrins-balanced-blade', [('iron-ingot', 4), ('ashwood', 1), ('boar-tusk', 1)]),
     'A test piece: bring the iron, and he watches you work it.', [('iron-ingot', 3), ('coal', 2)]),
    ('ragna-steelbreath', 'Ragna Steelbreath', 'Smith of Rimeford', 'blacksmithing', 'journeyman', 'rimeford', 'ragna-steelbreath',
     ('cold-forged-axe', 'Ragna\'s Cold-forged Axe', 5, 'cold-forged-axe', [('cold-iron-ingot', 3), ('ashwood', 1), ('frost-lichen', 1)]),
     'She wants iron from the fallen watchtowers, to prove you went looking.', [('old-watch-iron', 3), ('coal', 2)]),
    ('ruuk-embermantle', 'Forge-thane Ruuk Embermantle', 'Master of the Cinderhold forges', 'blacksmithing', 'master', 'cinderhold', 'ruuk-embermantle',
     ('embermantle-plate', 'Embermantle Plate', 7, 'embermantle-plate', [('cold-iron-ingot', 8), ('fire-salts', 2), ('salamander-scales', 1)]),
     'Fuel for his forge, and a salamander scale as proof of nerve.', [('fire-salts', 2), ('cold-iron-ingot', 2), ('salamander-scales', 1)]),
    ('durgan-coldforge', 'Durgan Coldforge', 'Master smith of Lanternfall', 'blacksmithing', 'master', 'lanternfall', 'durgan-coldforge',
     ('deep-glass-blade', 'Durgan\'s Deep-glass Blade', 8, 'deep-glass-blade', [('cold-iron-ingot', 5), ('deep-glass', 2), ('living-quartz', 1)]),
     'Deep-glass from the lake caves, and a piece of living quartz.', [('deep-glass', 2), ('cold-iron-ingot', 2), ('living-quartz', 1)]),
    ('ivetta-brask', 'Ivetta Brask', 'Leatherworker of Highmere', 'leatherworking', 'journeyman', 'highmere', 'ivetta-brask',
     ('hauberk-lined-jerkin', 'Hauberk-lined Jerkin', 4, 'hauberk-lined-jerkin', [('cured-leather', 4), ('iron-ingot', 2), ('boar-tusk', 1)]),
     'Hides she can judge by the smell.', [('cured-leather', 3), ('rough-hide', 2)]),
    ('packmother-hrenna', 'Packmother Hrenna', 'Of Packstone Moot', 'leatherworking', 'journeyman', 'packstone-moot', 'packmother-hrenna',
     ('wolfrunner-wraps', 'Wolfrunner Wraps', 5, 'wolfrunner-wraps', [('cured-leather', 2), ('moth-silk', 1), ('heron-plume', 1)]),
     'Help with one of the Moot\'s small troubles, then bring good leather.', [('cured-leather', 3), ('wild-game', 2)]),
    ('drake-wrangler-skarn', 'Drake-wrangler Skarn', 'Of Cinderhold', 'leatherworking', 'master', 'cinderhold', 'drake-wrangler-skarn',
     ('drakehide-harness', 'Drakehide Harness', 8, 'drakehide-harness', [('drake-scales', 3), ('cured-leather', 4), ('salamander-scales', 1)]),
     'Scales shed by a drake, and a salamander scale.', [('beetle-shell', 2), ('cured-leather', 2), ('salamander-scales', 1)]),
    ('maren-silverstitch', 'Maren Silverstitch', 'Tailor, the Silver Needle', 'tailoring', 'journeyman', 'highmere', 'maren-silverstitch',
     ('silverstitch-travelling-robe', 'Silverstitch Travelling Robe', 4, 'silverstitch-travelling-robe', [('silk-cloth', 3), ('heron-plume', 1), ('linen', 1)]),
     'A hem sewn in front of her, and cloth she approves of.', [('linen', 3), ('wool-yarn', 2)]),
    ('fenn-lacewing', 'Moot-caller Fenn Lacewing', 'Of the Mothlight Glades', 'tailoring', 'journeyman', 'mothlight-glades', 'fenn-lacewing',
     ('mothlight-shawl', 'Mothlight Shawl', 5, 'mothlight-shawl', [('silk-cloth', 2), ('moth-silk', 2), ('glimmer-dust', 1)]),
     'Moth-silk gathered without harming the moths.', [('moth-silk', 2), ('linen', 2)]),
    ('ysmeine-whitethorn', 'Lady Ysmeine Whitethorn', 'Of Whitethorn Hall', 'tailoring', 'master', 'whitethorn-hall', 'ysmeine-whitethorn',
     ('frost-ladys-gown', 'Frost-lady\'s Gown', 8, 'frost-ladys-gown', [('silk-cloth', 4), ('frost-lichen', 2), ('white-bear-pelt', 1)]),
     'A gift fit for the Hall: silk cloth and a white bear pelt.', [('silk-cloth', 2), ('frost-lichen', 2), ('white-bear-pelt', 1)]),
    ('pell-and-posy', 'Pell and Posy Underbough', 'Apothecaries of Highmere', 'alchemy', 'journeyman', 'highmere', 'pell-and-posy',
     ('kettle-fizz', 'Kettle Fizz', 4, 'kettle-fizz', [('honeycomb', 2), ('glimmer-dust', 1), ('marsh-water', 1)]),
     'Moonpetal picked at dawn, and a draught brewed while they argue.', [('moonpetal', 4), ('healing-draught', 1)]),
    ('mother-wren', 'Mother Wren', 'Herb-wife of Silverfen', 'alchemy', 'journeyman', 'silverfen', None,
     ('wrens-marsh-remedy', 'Wren\'s Marsh Remedy', 4, 'wrens-marsh-remedy', [('moonpetal', 3), ('leech-oil', 1), ('marsh-water', 1)]),
     'Leech oil, and a morning helping with her patients.', [('leech-oil', 1), ('moonpetal', 3)]),
    ('mabbet-dimwhistle', 'Forager-chief Mabbet Dimwhistle', 'Of the Gloomcap Warrens', 'alchemy', 'master', 'gloomcap-warrens', 'mabbet-dimwhistle',
     ('lattice-eater-tonic', 'Lattice-eater Tonic', 7, 'lattice-eater-tonic', [('glowcap', 2), ('spore-silk', 1), ('living-quartz', 1)]),
     'Spore-silk from the deep warrens and a piece of living quartz.', [('spore-silk', 2), ('glowcap', 2), ('living-quartz', 1)]),
    ('hetta-brune', 'Hetta Brune', 'Of the Cracked Bell', 'cooking', 'journeyman', 'highmere', 'hetta-brune',
     ('cracked-bell-pie', 'Cracked Bell Pie', 4, 'cracked-bell-pie', [('wild-game', 2), ('emberfall-grain', 1), ('honeycomb', 1), ('ember-root', 1)]),
     'Cook a meal for the Cracked Bell\'s regulars.', [('wild-game', 3), ('emberfall-grain', 2)]),
    ('old-torfi', 'Old Torfi', 'Brewer of Rimeford', 'cooking', 'journeyman', 'rimeford', 'old-torfi',
     ('elks-rest-mead', 'Elk\'s Rest Mead', 5, 'elks-rest-mead', [('honeycomb', 2), ('frost-lichen', 1), ('marsh-water', 1), ('emberfall-grain', 1)]),
     'Honey from the south, which Rimeford never has enough of.', [('honeycomb', 3), ('emberfall-grain', 2)]),
    ('barnaby-gills', 'Barnaby Gills', 'Cook of Port Saltmere', 'cooking', 'master', 'port-saltmere', 'barnaby-gills',
     ('saltmere-grand-platter', 'Saltmere Grand Platter', 7, 'saltmere-grand-platter', [('fresh-fish', 2), ('kelp', 2), ('saltreach-pearl', 1), ('octopus-ink', 1)]),
     'The finest catch of the coast, and a pearl for the platter.', [('octopus-ink', 2), ('fresh-fish', 2), ('saltreach-pearl', 1)]),
    ('grub-foamcap', 'Grub Foamcap', 'Of the Glowing Cup, Lanternfall', 'cooking', 'master', 'lanternfall', 'grub-foamcap',
     ('glowing-cup-ale', 'Glowing Cup Ale', 7, 'glowing-cup-ale', [('glowcap', 3), ('emberfall-grain', 2), ('living-quartz', 1)]),
     'Grain from the surface and glowcaps from the deep.', [('glowcap', 3), ('spore-silk', 1), ('living-quartz', 1)]),
    ('corvin-ashbury', 'Master Corvin Ashbury', 'Artificer of Highmere', 'artificing', 'journeyman', 'highmere', 'corvin-ashbury',
     ('ravens-eye-monocle', 'Raven\'s-eye Monocle', 4, 'ravens-eye-monocle', [('glass-blank', 1), ('copper-wire', 2), ('glimmer-dust', 1)]),
     'A charm made in front of him, and glimmer dust for his own work.', [('glimmer-dust', 2), ('copper-wire', 2)]),
    ('tinker-brassjaw', 'Tinker Brassjaw', 'Of the Forgeworks', 'artificing', 'journeyman', 'the-forgeworks', 'tinker-brassjaw',
     ('clockwork-sparrow', 'Clockwork Sparrow', 5, 'clockwork-sparrow', [('copper-wire', 3), ('singing-stone', 1), ('iron-ingot', 1)]),
     'Fix one of the Forgeworks\' broken machines, then bring copper.', [('copper-wire', 3), ('iron-ingot', 2)]),
    ('nyx-veyl', 'Speaker Nyx Veyl', 'Of Lanternfall', 'artificing', 'master', 'lanternfall', 'nyx-veyl',
     ('the-unlit-lantern', 'The Unlit Lantern', 8, 'the-unlit-lantern', [('lantern-heart', 1), ('deep-glass', 2), ('copper-wire', 1)]),
     'A lantern-heart, freely given.', [('deep-glass', 2), ('copper-wire', 2), ('lantern-heart', 1)]),
    ('kell-ashgrip', 'Runesmith Kell Ashgrip', 'Of Hammerdeep Hold', 'runescribing', 'journeyman', 'hammerdeep-hold', 'kell-ashgrip',
     ('ashgrips-mending-rune', 'Ashgrip\'s Mending Rune', 4, 'ashgrips-mending-rune', [('runestone-fragment', 1), ('rune-ink', 2), ('moonpetal', 1)]),
     'Runestone fragments from the old galleries.', [('runestone-fragment', 1), ('rune-ink', 2)]),
    ('grimmet-deepdelve', 'Lorekeeper Grimmet Deepdelve', 'Of Hammerdeep Hold', 'runescribing', 'journeyman', 'hammerdeep-hold', 'grimmet-deepdelve',
     ('compact-survey-map', 'Compact Survey Map', 4, 'compact-survey-map', [('old-parchment', 1), ('rune-ink', 1), ('copper-wire', 1)]),
     'A map of somewhere he hasn\'t been.', [('old-parchment', 2), ('rune-ink', 1)]),
    ('aelith-snowmere', 'Lorekeeper Aelith Snowmere', 'Of Whitethorn Hall', 'runescribing', 'master', 'whitethorn-hall', 'aelith-snowmere',
     ('watch-rune', 'Watch-rune', 7, 'watch-rune', [('runestone-fragment', 2), ('rune-ink', 2), ('cold-iron', 1), ('white-bear-pelt', 1)]),
     'Old watch iron and a rune carved with care.', [('runestone-fragment', 2), ('old-watch-iron', 2), ('white-bear-pelt', 1)]),
    ('vael-duskmere', 'Archivist Vael Duskmere', 'Of Lanternfall', 'runescribing', 'master', 'lanternfall', 'vael-duskmere',
     ('deep-script', 'Deep Script', 7, 'deep-script', [('old-parchment', 2), ('rune-ink', 2), ('deep-glass', 1), ('living-quartz', 1)]),
     'Pages for the archive, and something worth writing down.', [('old-parchment', 3), ('deep-glass', 1), ('living-quartz', 1)]),
]

# Expeditions: slug, title, place, rank, minutes, gold, role, bonus, description, [(material, min, max, chance)], new (requires discovery)
EXPEDITIONS = [
    # existing six get a gathering role and bonus
    ('gather-moonpetal', None, None, None, None, None, 'herbalism', 'bog-oak', None, [], False),
    ('mine-upper-galleries', None, None, None, None, None, 'mining', 'singing-stone', None, [], False),
    ('emberfall-hunt', None, None, None, None, None, 'skinning', 'boar-tusk', None, [], False),
    ('ashen-timber', None, None, None, None, None, 'herbalism', 'honeycomb', None, [], False),
    ('crystal-survey', None, None, None, None, None, 'mining', None, None, [], False),
    ('frostmarch-patrol', None, None, None, None, None, 'herbalism', 'cold-iron', None, [], False),
    # new, region by region
    ('bellwater-eels', 'Eel Traps at Bellwater Ford', 'bellwater-ford', 'F', 120, 3, 'fishing', 'turtle-shell',
     'Check the ferryman\'s eel traps and bring back the catch.', [('river-eel', 2, 3, 1.0)], True),
    ('tumblehill-hives', 'The Tumblehill Hives', 'tumblehill', 'F', 120, 3, 'herbalism', 'ember-root',
     'Help the halfling beekeepers smoke the hives and cut flax at the field edge.', [('honeycomb', 2, 3, 1.0), ('flax', 1, 2, 1.0)], True),
    ('reedholm-nets', 'Nets at Reedholm', 'reedholm', 'F', 120, 3, 'fishing', 'mirrorfin-scale',
     'Haul nets with the Reedholm fishers before the bog lights rise.', [('fresh-fish', 2, 3, 1.0), ('reed-silk', 1, 2, 0.7)], True),
    ('glasswater-leeches', 'Leeches of the Glasswater Pools', 'glasswater-pools', 'E', 180, 4, 'skinning', 'heron-plume',
     'Giant leeches make good oil, if you keep your boots on.', [('leech-oil', 1, 2, 1.0), ('heron-plume', 1, 1, 0.4)], True),
    ('spoil-heap-copper', 'Copper in the Spoil Heaps', 'greyridge-spoil-heaps', 'E', 180, 4, 'mining', 'singing-stone',
     'Pick copper out of the dwarves\' spoil heaps.', [('copper-ore', 2, 3, 1.0), ('coal', 1, 2, 1.0)], True),
    ('highland-flocks', 'Shearing the Highland Flocks', 'hammerdeep-hold', 'E', 120, 3, 'skinning', None,
     'The Hold\'s goatherds need extra hands at shearing time.', [('goat-wool', 2, 3, 1.0)], True),
    ('whisperstone-moss', 'Moss of the Deep Galleries', 'whisperstone-mines', 'E', 120, 3, 'herbalism', None,
     'Scrape cave moss from the lower galleries. Quietly.', [('cave-moss', 2, 3, 1.0)], True),
    ('deepdelve-dig', 'Grimmet\'s Dig', 'hammerdeep-hold', 'D', 240, 6, 'salvaging', 'lantern-heart',
     'Dig through an old dwarven gallery for runestone and anything else that survived.', [('runestone-fragment', 1, 2, 0.8), ('copper-ore', 1, 2, 1.0)], True),
    ('mothlight-silk', 'Moth-silk of the Glades', 'mothlight-glades', 'D', 240, 6, 'skinning', 'barkskin-plate',
     'Gather silk the great moths leave behind, and steer clear of the spiders.', [('moth-silk', 1, 2, 1.0), ('spider-venom', 1, 1, 0.5)], True),
    ('briarwatch-bark', 'Bark from the Briarwatch', 'briarwatch', 'D', 240, 6, 'herbalism', None,
     'The wardens allow a little living-wood to be cut, with care.', [('living-wood-bark', 1, 2, 1.0)], True),
    ('rimeford-ice-fishing', 'Ice-fishing at Rimeford', 'rimeford', 'D', 240, 6, 'fishing', None,
     'Cut a hole, sit very still, and try not to freeze.', [('ice-fish', 1, 2, 1.0)], True),
    ('cairnfields-salvage', 'Salvage in the Cairnfields', 'the-cairnfields', 'D', 240, 6, 'salvaging', None,
     'Pick over the old battlefield for watch iron.', [('old-watch-iron', 2, 3, 1.0)], True),
    ('saltmere-docks', 'The Saltmere Docks', 'port-saltmere', 'D', 240, 6, 'fishing', 'saltreach-pearl',
     'Work a day on the Saltmere boats for a share of the catch.', [('fresh-fish', 2, 2, 1.0), ('octopus-ink', 1, 1, 0.6)], True),
    ('reefward-kelp', 'Kelp at the Reefward', 'the-reefward', 'D', 180, 5, 'herbalism', None,
     'Cut kelp at low tide.', [('kelp', 2, 3, 1.0)], True),
    ('whitethorn-hunt', 'The Whitethorn Hunt', 'whitethorn-hall', 'C', 360, 8, 'skinning', 'white-bear-pelt',
     'Ride out with the Hall\'s huntsmen into the snow.', [('elk-horn', 1, 2, 1.0), ('crawler-chitin', 1, 1, 0.6)], True),
    ('rimeford-cold-iron', 'The Cold-iron Seam', 'rimeford', 'C', 360, 8, 'mining', None,
     'Mine the seam above Rimeford that frosts your pick.', [('cold-iron', 1, 2, 1.0), ('coal', 1, 1, 1.0)], True),
    ('wreckers-cove-salvage', 'Wreck-diving at Wreckers\' Cove', 'wreckers-cove', 'C', 360, 8, 'salvaging', None,
     'Strip brass from the wrecks the wreckers left.', [('sea-glass', 2, 2, 1.0), ('ships-brass', 1, 1, 1.0)], True),
    ('reefward-coral', 'Coral Beds of the Reefward', 'the-reefward', 'C', 240, 7, 'mining', None,
     'Break a little coral from the beds the Reefward allows.', [('coral', 1, 2, 1.0)], True),
    ('glass-flats-dig', 'Digging the Glass Flats', 'glass-flats', 'C', 360, 8, 'mining', 'ember-shard',
     'Obsidian and fire salts lie on the surface, for those who can stand the heat.', [('obsidian', 2, 3, 1.0), ('fire-salts', 1, 1, 0.7)], True),
    ('smokeveil-beetles', 'Beetles of Smokeveil', 'smokeveil', 'C', 360, 8, 'skinning', 'salamander-scales',
     'Cinder beetles shed their shells in the hot season.', [('beetle-shell', 1, 2, 1.0)], True),
    ('thornbriar-graves', 'The Thornbriar Graves', 'thornbriar-courts', 'C', 240, 7, 'herbalism', None,
     'Grave-moss grows thick on the old courts. So do crows.', [('grave-moss', 2, 2, 1.0), ('crow-feathers', 1, 2, 1.0)], True),
    ('kingsfall-salvage', 'The Kingsfall Archives', 'kingsfall', 'B', 480, 10, 'salvaging', 'royal-seal',
     'Search what is left of the royal archives.', [('old-parchment', 2, 2, 1.0), ('ash-glass', 1, 1, 1.0), ('runestone-fragment', 1, 1, 0.5)], True),
    ('gloomcap-foraging', 'Foraging the Gloomcap Warrens', 'gloomcap-warrens', 'B', 360, 9, 'herbalism', None,
     'Forage with the Dimwhistles in the glowing dark.', [('glowcap', 2, 3, 1.0), ('spore-silk', 1, 1, 0.7)], True),
    ('lanternfall-lake', 'The Lanternfall Lake', 'lanternfall', 'B', 360, 9, 'fishing', None,
     'Fish the black lake under the city lamps.', [('blind-cavefish', 2, 2, 1.0)], True),
    ('deep-glass-seam', 'The Deep-glass Seam', 'lanternfall', 'B', 480, 10, 'mining', 'living-quartz',
     'Mine deep-glass from the walls of the lake caves.', [('deep-glass', 1, 2, 1.0)], True),
    ('drake-roost', 'The Drake Roosts', 'crimson-peaks', 'A', 480, 12, 'skinning', None,
     'Collect shed scales and feathers from the drake roosts, if the drakes are out.', [('drake-scales', 1, 2, 1.0), ('red-feathers', 1, 1, 0.8)], True),
    ('hand-caches', 'Red Hand Caches', 'sealgate', 'A', 480, 12, 'salvaging', None,
     'Find what the Red Hand buried below the Sealgate.', [('red-gold', 1, 1, 0.4), ('ships-brass', 1, 1, 1.0)], True),
]

XP_BY_SKILL = {1: 10, 2: 18, 3: 25, 4: 40, 5: 60, 6: 85, 7: 110, 8: 140, 9: 170, 10: 200}
GOLD_BY_SKILL = {1: 0, 2: 1, 3: 2, 4: 4, 5: 6, 6: 8, 7: 15, 8: 20, 9: 25, 10: 30}
