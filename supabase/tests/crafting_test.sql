\set ON_ERROR_STOP 1
\pset format unaligned
\pset tuples_only on
-- Crafting v1 (20261130000001_crafting_v1.sql + content_crafting_v1.sql). Runs after gm_table_test.sql.
\echo '--- Crafting v1'
reset role;
select set_config('request.jwt.claim.sub', '', false);
insert into auth.users (id, email, raw_user_meta_data) values
 ('00000000-0000-0000-0000-0000000000b7', 'smith@x.test', '{"display_name":"Smith Sam"}'),
 ('00000000-0000-0000-0000-0000000000b8', 'buyer@x.test', '{"display_name":"Buyer Bea"}');
create temp table ct (k text primary key, v uuid);
grant all on ct to authenticated, anon, service_role;
with x as (insert into characters (profile_id, rule_set_id, name, species, class, attributes, hp_current, hp_max, level)
  values ('00000000-0000-0000-0000-0000000000b7', (select id from rule_sets where is_active), 'Sam Anvil', 'Dwarf', 'Vanguard', '{}', 20, 20, 1) returning id)
insert into ct select 'c1', id from x;
with x as (insert into characters (profile_id, rule_set_id, name, species, class, attributes, hp_current, hp_max, level)
  values ('00000000-0000-0000-0000-0000000000b8', (select id from rule_sets where is_active), 'Bea Coin', 'Human', 'Arcanist', '{}', 20, 20, 1) returning id)
insert into ct select 'c2', id from x;
-- Materials, gold and renown (rank E, for the Auction Hall), granted by an admin.
insert into inventory_transactions (character_id, item_id, quantity, reason, source_type)
select (select v from ct where k='c1'), id, 100, 'test', 'admin' from items
 where slug in ('moonpetal', 'marsh-water', 'iron-ore', 'coal', 'iron-ingot', 'ashwood', 'glimmer-dust', 'honeycomb', 'healing-draught', 'essence-rare', 'wyrm-scale', 'wild-game', 'emberfall-grain');
insert into ledger_entries (character_id, resource, amount, reason, source_type)
select v, r::ledger_resource, a, 'test', 'admin' from ct, (values ('gold', 500), ('renown', 150)) g(r, a);

select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000b7', false);
set role authenticated;
select t_assert(to_regprocedure('public.learn_profession(uuid, text)') is null, 'the old learn/forget profession calls are gone');
select t_assert(jsonb_array_length(crafting_state((select v from ct where k='c1')) -> 'professions') = 7, 'seven professions');
select t_assert(jsonb_array_length(crafting_state((select v from ct where k='c1')) -> 'gathering') = 5, 'five gathering skills');

-- Dabbling: anyone can craft Novice recipes; skill stops at 3 and the XP is banked.
select craft((select v from ct where k='c1'), (select id from recipes where slug='brew-healing-draught'), 20);
select t_assert(profession_skill((select v from ct where k='c1'), 'alchemy') = 3, 'dabbling stops at skill 3');
select t_assert((select xp from character_professions where character_id = (select v from ct where k='c1') and profession_key = 'alchemy') = 150, 'XP is banked up to skill 4');
select t_assert((crafting_state((select v from ct where k='c1')) -> 'professions' -> 3 ->> 'banked')::boolean, 'Workshop shows the banked XP');
select t_expect_error($$select craft((select v from ct where k='c1'), (select id from recipes where slug='brew-elixir-of-clear-sight'), 1)$$, 'need a specialization');
select choose_specialization((select v from ct where k='c1'), 'alchemy');
select t_expect_error($$select craft((select v from ct where k='c1'), (select id from recipes where slug='brew-elixir-of-clear-sight'), 1)$$, 'Requires Alchemy skill 4');

-- A journey to a Journeyman master lifts the cap and teaches a signature recipe.
select t_expect_error($$select craft((select v from ct where k='c1'), (select id from recipes where slug='sig-kettle-fizz'), 1)$$, 'Only those who hold');
insert into ct select 'j1', start_journey((select v from ct where k='c1'), (select id from masters where slug='pell-and-posy'));
select t_expect_error($$select start_journey((select v from ct where k='c1'), (select id from masters where slug='hetta-brune'))$$, 'already on the road');
select t_expect_error($$select finish_journey((select v from ct where k='j1'))$$, 'still on the road');
reset role;
select t_assert(_gold((select v from ct where k='c1')) = 485, 'the master''s fee is paid up front');
update master_journeys set ready_at = now() - interval '1 minute' where id = (select v from ct where k='j1');
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000b7', false);
set role authenticated;
select t_assert(finish_journey((select v from ct where k='j1')) ->> 'signature' = 'Kettle Fizz', 'the master teaches their signature');
select t_assert(profession_skill((select v from ct where k='c1'), 'alchemy') = 4, 'the banked XP turns into skill 4');
select t_assert((craft((select v from ct where k='c1'), (select id from recipes where slug='brew-elixir-of-clear-sight'), 1) ->> 'quantity')::int = 1, 'a Journeyman recipe now works');
select t_assert((craft((select v from ct where k='c1'), (select id from recipes where slug='sig-kettle-fizz'), 1) ->> 'quantity')::int = 1, 'the signature recipe works');
select t_expect_error($$select start_journey((select v from ct where k='c1'), (select id from masters where slug='pell-and-posy'))$$, 'already hold');
select t_expect_error($$select start_journey((select v from ct where k='c1'), (select id from masters where slug='mabbet-dimwhistle'))$$, 'skill 6');

-- Gear: one piece at a time, with a quality roll and its own rarity and durability.
select choose_specialization((select v from ct where k='c1'), 'blacksmithing');
select t_expect_error($$select choose_specialization((select v from ct where k='c1'), 'cooking')$$, 'already have 2 specializations');
select t_expect_error($$select craft((select v from ct where k='c1'), (select id from recipes where slug='forge-iron-dagger'), 2)$$, 'Requires Blacksmithing skill 2|one piece at a time');
reset role;
update character_professions set xp = 30 where character_id = (select v from ct where k='c1') and profession_key = 'blacksmithing';
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000b7', false);
set role authenticated;
select t_expect_error($$select craft((select v from ct where k='c1'), (select id from recipes where slug='forge-iron-dagger'), 2)$$, 'one piece at a time');
select t_expect_error($$select craft((select v from ct where k='c1'), (select id from recipes where slug='forge-light-weapon'), 1)$$, 'Choose what to make');
insert into ct select 'job1', (craft((select v from ct where k='c1'), (select id from recipes where slug='forge-iron-dagger'), 1) ->> 'job')::uuid;
select t_assert((select count(*) from item_instances where character_id = (select v from ct where k='c1') and status = 'held') = 1, 'the dagger is one piece of gear');
select t_assert((select durability = max_durability and max_durability between 3 and 5 and rarity in ('common', 'uncommon', 'rare') from item_instances where character_id = (select v from ct where k='c1')), 'Novice gear: Rare at best, full durability');
insert into ct select 'job2', (craft((select v from ct where k='c1'), (select id from recipes where slug='forge-light-weapon'), 1, (select id from items where slug='short-sword')) ->> 'job')::uuid;
select t_assert((select count(*) from item_instances i join items it on it.id = i.item_id where i.character_id = (select v from ct where k='c1') and it.slug = 'short-sword') = 1, 'a choice recipe makes the chosen item');
select push_the_forge((select v from ct where k='job1'));
select t_expect_error($$select push_the_forge((select v from ct where k='job1'))$$, 'once');
select t_assert((select coalesce(sum(quantity), 0) from inventory_balances b join items i on i.id = b.item_id where b.character_id = (select v from ct where k='c1') and i.slug = 'iron-dagger')
              = (select count(*) from item_instances i join items it on it.id = i.item_id where i.character_id = (select v from ct where k='c1') and it.slug = 'iron-dagger' and i.status = 'held'),
              'after pushing, the ledger and the pieces still agree');

-- Timed crafts: Journeyman gear takes 2 hours; one per bench; cancelling returns materials, not gold.
reset role;
update character_professions set xp = 250 where character_id = (select v from ct where k='c1') and profession_key = 'blacksmithing';
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000b7', false);
set role authenticated;
select t_assert(profession_skill((select v from ct where k='c1'), 'blacksmithing') = 3, 'a specialist without a mark is still held at 3');
select t_expect_error($$select gm_record_mark((select v from ct where k='c1'), (select id from masters where slug='torvald-ashgrin'))$$, 'Game Master');
reset role;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000a1', false);
set role authenticated;
select gm_record_mark((select v from ct where k='c1'), (select id from masters where slug='torvald-ashgrin'));
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000b7', false);
select t_assert(profession_skill((select v from ct where k='c1'), 'blacksmithing') = 5, 'a mark recorded at the table lifts the cap');
insert into ct select 'job3', (craft((select v from ct where k='c1'), (select id from recipes where slug='forge-ironwood-shield'), 1) ->> 'job')::uuid;
select t_assert((select status = 'running' and ready_at > now() + interval '119 minutes' from craft_jobs where id = (select v from ct where k='job3')), 'Journeyman gear takes 2 hours');
select t_expect_error($$select collect_craft((select v from ct where k='job3'))$$, 'not finished');
select t_expect_error($$select craft((select v from ct where k='c1'), (select id from recipes where slug='forge-ironwood-shield'), 1)$$, 'bench is busy');
select cancel_craft((select v from ct where k='job3'));
select t_assert((select sum(quantity) from inventory_transactions t join items i on i.id = t.item_id where t.character_id = (select v from ct where k='c1') and i.slug = 'ashwood') = 98, 'cancelling returns the materials');
insert into ct select 'job4', (craft((select v from ct where k='c1'), (select id from recipes where slug='forge-ironwood-shield'), 1, null, (select id from items where slug='essence-rare')) ->> 'job')::uuid;
select t_assert((select bonus from craft_jobs where id = (select v from ct where k='job4')) = 15, 'skill bonus +5 and a Rare essence +10');
reset role;
update craft_jobs set ready_at = now() - interval '1 minute' where id = (select v from ct where k='job4');
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000b7', false);
set role authenticated;
select t_assert(collect_craft((select v from ct where k='job4')) ->> 'rarity' in ('common', 'uncommon', 'rare', 'epic'), 'collecting rolls the quality (Epic at best)');
select t_expect_error($$select craft((select v from ct where k='c1'), (select id from recipes where slug='forge-ironwood-shield'), 1, null, (select id from items where slug='healing-draught'))$$, 'not an essence');

-- Salvage, repairs and the ledger staying in step with pieces of gear.
reset role;
update item_instances set rarity = 'rare', durability = 1, max_durability = 5
 where id = (select instance_id from craft_jobs where id = (select v from ct where k='job4'));
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000b7', false);
set role authenticated;
select t_assert(repair_item((select v from ct where k='c1'), (select instance_id from craft_jobs where id = (select v from ct where k='job4')), 'guild') = 'Repaired for 20 gold', 'Guild repair costs 10% of a Rare shield''s value');
select t_expect_error($$select repair_item((select v from ct where k='c1'), (select instance_id from craft_jobs where id = (select v from ct where k='job4')), 'guild')$$, 'already in good repair');
select t_assert(salvage_item((select v from ct where k='c1'), (select instance_id from craft_jobs where id = (select v from ct where k='job4'))) = 'Rare Essence', 'salvage gives an essence of the same rarity');
select t_assert((select count(*) from inventory_balances b join items i on i.id = b.item_id where b.character_id = (select v from ct where k='c1') and i.slug = 'ironwood-shield') = 0, 'the salvaged shield has left the ledger');
reset role;
insert into inventory_transactions (character_id, item_id, quantity, reason, source_type) select (select v from ct where k='c2'), id, 2, 'loot', 'admin' from items where slug = 'longsword';
select t_assert((select count(*) from item_instances i join items it on it.id = i.item_id where i.character_id = (select v from ct where k='c2') and it.slug = 'longsword' and i.status = 'held') = 2, 'loot from the ledger arrives as pieces of gear');
insert into inventory_transactions (character_id, item_id, quantity, reason, source_type) select (select v from ct where k='c2'), id, -1, 'used', 'admin' from items where slug = 'longsword';
select t_assert((select count(*) from item_instances i join items it on it.id = i.item_id where i.character_id = (select v from ct where k='c2') and it.slug = 'longsword' and i.status = 'held') = 1, 'removing one from the ledger removes one piece');

-- The Auction Hall sells single pieces of gear.
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000b7', false);
set role authenticated;
select t_expect_error($$select create_auction((select v from ct where k='c1'), (select id from items where slug='short-sword'), 1, 10, null, 24)$$, 'one piece at a time');
insert into ct select 'auc', create_instance_auction((select v from ct where k='c1'),
  (select i.id from item_instances i join items it on it.id = i.item_id where i.character_id = (select v from ct where k='c1') and it.slug = 'short-sword' and i.status = 'held'), 10, 30, 24);
select t_assert((select status from item_instances where id = (select instance_id from get_auctions('active') where id = (select v from ct where k='auc'))) = 'escrow', 'the listed piece is held in escrow');
select t_assert((select rarity from get_auctions('active') where id = (select v from ct where k='auc')) is not null, 'the listing shows the piece''s own rarity');
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000b8', false);
select t_assert(place_bid((select v from ct where k='auc'), (select v from ct where k='c2'), 30) ->> 'result' = 'bought', 'buy-now');
select t_assert((select character_id = (select v from ct where k='c2') and status = 'held' from item_instances where id = (select instance_id from get_auctions('mine') where id = (select v from ct where k='auc'))), 'the buyer now holds that exact piece');
select t_assert((select count(*) from item_instances where character_id = (select v from ct where k='c1')) = 0, 'players cannot see someone else''s gear');
select t_expect_error($$select crafting_state((select v from ct where k='c1'))$$, 'not found');

-- Gathering: expeditions raise the matching skill; a tied specialization gives +1 per material and 1.5× XP.
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000b7', false);
insert into ct select 'run', start_expedition((select v from ct where k='c1'), (select id from errands where slug='gather-moonpetal'));
reset role;
update errand_runs set ready_at = now() - interval '1 minute' where id = (select v from ct where k='run');
update errands set location_id = (select id from locations where not is_discovered limit 1) where slug = 'reedholm-nets';
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000b7', false);
set role authenticated;
select claim_expedition((select v from ct where k='run'));
select t_assert((select xp from character_gathering where character_id = (select v from ct where k='c1') and role_key = 'herbalism') = 8, 'Herbalism XP 5 × 1.5 for an Alchemist');
select t_assert((select (r ->> 'quantity')::int from errand_runs, jsonb_array_elements(rewards) r where id = (select v from ct where k='run') and r ->> 'item' = 'Moonpetal') between 3 and 5, 'the tie bonus adds one moonpetal');
select t_expect_error($$select start_expedition((select v from ct where k='c1'), (select id from errands where slug='reedholm-nets'))$$, 'not found the way');

-- Swapping a specialization goes through a master: once free each season, then once per 90 days.
select t_expect_error($$select swap_specialization((select v from ct where k='c1'), 'cooking', 'alchemy')$$, 'Journeyman master of Cooking');
reset role;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000a1', false);
set role authenticated;
select gm_record_mark((select v from ct where k='c1'), (select id from masters where slug='hetta-brune'));
select gm_record_mark((select v from ct where k='c1'), (select id from masters where slug='old-torfi'));
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000b7', false);
select t_assert((swap_specialization((select v from ct where k='c1'), 'cooking', 'alchemy') ->> 'free')::boolean, 'the first swap of the season is free');
select t_assert(profession_skill((select v from ct where k='c1'), 'alchemy') = 3, 'the old specialization sleeps at skill 3');
select t_assert((select xp from character_professions where character_id = (select v from ct where k='c1') and profession_key = 'alchemy') >= 150, '...but keeps its XP');
select t_assert((swap_specialization((select v from ct where k='c1'), 'alchemy', 'cooking') ->> 'fee')::int = 50, 'swapping back costs 25 gold per tier');
select t_assert(profession_skill((select v from ct where k='c1'), 'alchemy') = 4, 'and wakes it where it was');
select t_expect_error($$select swap_specialization((select v from ct where k='c1'), 'cooking', 'alchemy')$$, 'swap a specialization again on');
reset role;
\echo 'CRAFTING TESTS PASSED'
