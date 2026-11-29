-- Everbound Core Rules v0.2 as the site's active rule set, plus the naming fixes approved 2026-11-24.
-- Safe to run more than once. Run after seed.sql (the bundle and the tests do).
-- Existing characters keep the rule set they were made with; new lists on the site (home page classes,
-- registration) come from this one. Numbers mirror presentation/builder/rules-data.json (EB-01 v0.2).

insert into public.rule_sets (name, version, is_active, definition) values (
  'Everbound Core Rules', 2, false,
  $json${
  "summary": "Everbound Core Rules v0.2 (playtest values). Characters are made in the character builder and approved by a Guild Master.",
  "attributes": [
    {
      "key": "might",
      "label": "Might",
      "hint": "Strength, lifting, breaking, heavy weapons"
    },
    {
      "key": "grace",
      "label": "Grace",
      "hint": "Agility, balance, aim, light weapons, Guard"
    },
    {
      "key": "vigor",
      "label": "Vigor",
      "hint": "Toughness, stamina, extra HP each level"
    },
    {
      "key": "wits",
      "label": "Wits",
      "hint": "Reasoning, memory, study; Arcanist power"
    },
    {
      "key": "insight",
      "label": "Insight",
      "hint": "Awareness, intuition, care; Luminary power"
    },
    {
      "key": "presence",
      "label": "Presence",
      "hint": "Force of personality; Resonant power"
    }
  ],
  "attribute_min": 0,
  "attribute_max": 3,
  "starting_attribute_points": 6,
  "hp_attribute": "vigor",
  "starting_gold": 50,
  "level_thresholds": [
    0,
    300,
    900,
    1800,
    3000,
    4500,
    6500,
    9000,
    12000,
    16000
  ],
  "species": [
    {
      "key": "Human",
      "label": "Human",
      "traits": "+1 any attribute · +2 HP · Move 6 · Adaptable: one extra trained skill"
    },
    {
      "key": "Elf",
      "label": "Elf",
      "traits": "+1 Grace · +1 HP · Move 6 · Dim-light sight per lineage"
    },
    {
      "key": "Dwarf",
      "label": "Dwarf",
      "traits": "+1 Vigor · +4 HP · Move 5 · Stout: Edge to resist being knocked down"
    },
    {
      "key": "Halfling",
      "label": "Halfling",
      "traits": "+1 Grace · +2 HP · Move 5 · Small: moves through larger creatures' spaces"
    },
    {
      "key": "Orcborn",
      "label": "Orcborn",
      "traits": "+1 Might · +4 HP · Move 6 · Powerful build: carries heavy loads"
    },
    {
      "key": "Beastkin",
      "label": "Beastkin",
      "traits": "+1 Grace · +2 HP · Move 6 · Keen senses per lineage"
    },
    {
      "key": "Drakari",
      "label": "Drakari",
      "traits": "+1 Might · +3 HP · Move 6 · No wings or breath weapon"
    },
    {
      "key": "Ashborn",
      "label": "Ashborn",
      "traits": "+1 Presence · +2 HP · Move 6 · Ember-bright eyes: see in dim light"
    },
    {
      "key": "Sylph",
      "label": "Sylph",
      "traits": "+1 Insight · +0 HP · Move 6 · Glide: fall slowly, glide 2 squares per square dropped; no flight"
    },
    {
      "key": "Tidekin",
      "label": "Tidekin",
      "traits": "+1 Vigor · +2 HP · Move 6 · Hold breath 10 minutes; swim at full move"
    },
    {
      "key": "Skyborn",
      "label": "Skyborn",
      "traits": "+1 Insight · +1 HP · Move 6 · Wing-assisted jump and glide; no flight"
    },
    {
      "key": "Forgeborn",
      "label": "Forgeborn",
      "traits": "+1 Vigor · +3 HP · Move 6 · Standard healing and recovery; no immunities"
    }
  ],
  "classes": [
    {
      "key": "Vanguard",
      "label": "Vanguard",
      "hp_base": 12,
      "role": "The Unyielding Front",
      "summary": "Hold the line. Stand between your friends and danger, and shove enemies where you want them.",
      "primary": "Might",
      "guard_base": 14,
      "recovery_die": "d10",
      "armor": "Heavy"
    },
    {
      "key": "Wildstrider",
      "label": "Wildstrider",
      "hp_base": 9,
      "role": "The Path Unseen",
      "summary": "Strike and keep moving. Read the land, spot the ambush first, and pin down what you're hunting.",
      "primary": "Grace",
      "guard_base": 12,
      "recovery_die": "d8",
      "armor": "Light"
    },
    {
      "key": "Shadowblade",
      "label": "Shadowblade",
      "hp_base": 8,
      "role": "The Silent Edge",
      "summary": "Find the opening. Hit hardest when an enemy is distracted, then vanish before it can answer.",
      "primary": "Grace",
      "guard_base": 12,
      "recovery_die": "d8",
      "armor": "Light"
    },
    {
      "key": "Luminary",
      "label": "Luminary",
      "hp_base": 8,
      "role": "The Light That Endures",
      "summary": "Keep everyone standing. Shield, heal, and see what's hidden from everyone else.",
      "primary": "Insight",
      "guard_base": 13,
      "recovery_die": "d8",
      "armor": "Medium"
    },
    {
      "key": "Arcanist",
      "label": "Arcanist",
      "hp_base": 6,
      "role": "The Weaver of the Arcane",
      "summary": "Bend the elements. Strike from range, hit whole groups, and read the magic around you.",
      "primary": "Wits",
      "guard_base": 11,
      "recovery_die": "d6",
      "armor": "Cloth"
    },
    {
      "key": "Resonant",
      "label": "Resonant",
      "hp_base": 7,
      "role": "The Voice That Moves Worlds",
      "summary": "Make the whole party better. Boost a friend's roll, rattle an enemy, and hear what others miss.",
      "primary": "Presence",
      "guard_base": 11,
      "recovery_die": "d6",
      "armor": "Cloth"
    }
  ]
}$json$::jsonb
) on conflict (name, version) do update set definition = excluded.definition;

update public.rule_sets set is_active = false where is_active and not (name = 'Everbound Core Rules' and version = 2);
update public.rule_sets set is_active = true where name = 'Everbound Core Rules' and version = 2;

-- Guild rank C was renamed from "Vanguard" (clashed with the class) to "Veteran" (EB-09, owner 2026-11-24).
update public.rank_definitions set title = 'Veteran' where code = 'C' and title = 'Vanguard';

-- The rival faction is "The Sleeper's Hand" this season (EB-07, owner 2026-11-24).
update public.factions
   set name = 'The Sleeper''s Hand',
       description = 'Cultists who call the Crimson Wyrm "the Sleeper" and want it free. They sabotage sigil hunts and guard the Wyrm''s lair when the raid comes.'
 where slug = 'ashen-covenant' and name = 'The Ashen Covenant';
update public.quest_templates set description = replace(description, 'the Ashen Covenant', 'the Sleeper''s Hand')
 where slug = 'clash-at-the-ashen-crossroads' and description like '%the Ashen Covenant%';
update public.quest_template_secrets s
   set consequence_hooks = 'Guild win: ancient_sigils +1. Sleeper''s Hand win: the fragment is lost and the Hand gains a foothold on the Ashen Road.'
  from public.quest_templates t
 where t.id = s.template_id and t.slug = 'clash-at-the-ashen-crossroads' and s.consequence_hooks like '%Covenant%';

-- Oath I wording (EB-08, owner 2026-11-24), only if an admin saved the old wording in Names & Lore.
update public.admin_settings
   set value = jsonb_set(value, '{0,oath}', '"Raise no blade against a guildmate outside the field of honour."')
 where key = 'guild_oaths' and value -> 0 ->> 'oath' = 'Raise no blade against a guildmate.';
