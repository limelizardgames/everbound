\set ON_ERROR_STOP 1
\pset format unaligned
\pset tuples_only on
-- Crafting v2: the Recipe Workshop and the GM Gather & Craft panel. Runs after crafting_test.sql.
\echo '--- Crafting v2'
reset role;
select set_config('request.jwt.claim.sub', '', false);
create temp table cv (k text primary key, v uuid);
grant all on cv to authenticated, anon, service_role;
insert into cv select 'sam', id from characters where name = 'Sam Anvil';
insert into cv select 'bea', id from characters where name = 'Bea Coin';
insert into auth.users (id, email, raw_user_meta_data) values ('00000000-0000-0000-0000-0000000000b6', 'third@x.test', '{"display_name":"Third Tam"}');
with x as (insert into characters (profile_id, rule_set_id, name, species, class, attributes, hp_current, hp_max, level)
  values ('00000000-0000-0000-0000-0000000000b6', (select id from rule_sets where is_active), 'Tam Third', 'Elf', 'Luminary', '{}', 20, 20, 1) returning id)
insert into cv select 'tam', id from x;
insert into ledger_entries (character_id, resource, amount, reason, source_type)
select v, r::ledger_resource, a, 'test', 'admin' from cv, (values ('gold', 300), ('renown', 150)) g(r, a) where k = 'tam';
insert into inventory_transactions (character_id, item_id, quantity, reason, source_type)
select c.v, i.id, 40, 'test', 'admin' from cv c, items i where c.k in ('sam', 'bea') and i.slug in ('moonpetal', 'glimmer-dust', 'leech-oil', 'marsh-water', 'rough-hide');
-- Bea becomes an Alchemy specialist at skill 4, for the rediscovery.
insert into character_professions (character_id, profession_key, xp, specialized, cap_override)
values ((select v from cv where k='bea'), 'alchemy', 150, true, 4) on conflict (character_id, profession_key) do update set xp = 150, specialized = true, cap_override = 4;
update admin_settings set value = '0' where key in ('invention_trial_fail', 'rediscovery_trial_fail');

select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000b7', false);
set role authenticated;
select t_expect_error($$select propose_invention((select v from cv where k='sam'), 'alchemy', 'Sam''s Big Heal', 'consumable', 4, null, null,
  '{"type":"heal","dice":3,"size":6,"plus":3}', jsonb_build_array(jsonb_build_object('item_id', (select id from items where slug='moonpetal'), 'quantity', 4), jsonb_build_object('item_id', (select id from items where slug='glimmer-dust'), 'quantity', 1)), '', false)$$,
  'Outside the budget: Too strong');
select t_expect_error($$select propose_invention((select v from cv where k='sam'), 'alchemy', 'Sam''s Draught', 'consumable', 4, null, null,
  '{"type":"heal","dice":2,"size":6,"plus":2}', jsonb_build_array(jsonb_build_object('item_id', (select id from items where slug='moonpetal'), 'quantity', 5)), '', false)$$,
  'at least one Uncommon');
select t_expect_error($$select propose_invention((select v from cv where k='sam'), 'cooking', 'Pie', 'food', 4, null, null, '{"type":"maxhp","value":2}', '[]', '', false)$$, 'Only specialists');
insert into cv select 'inv1', (propose_invention((select v from cv where k='sam'), 'alchemy', 'Sam''s Draught', 'consumable', 4, null, null,
  '{"type":"heal","dice":2,"size":6,"plus":2}', jsonb_build_array(jsonb_build_object('item_id', (select id from items where slug='moonpetal'), 'quantity', 4), jsonb_build_object('item_id', (select id from items where slug='glimmer-dust'), 'quantity', 1)), 'A grandmother''s cure.', false) ->> 'id')::uuid;
select t_expect_error($$select propose_invention((select v from cv where k='sam'), 'alchemy', 'Another', 'consumable', 4, null, null, '{"type":"edge","check":"Perception"}',
  jsonb_build_array(jsonb_build_object('item_id', (select id from items where slug='moonpetal'), 'quantity', 4), jsonb_build_object('item_id', (select id from items where slug='glimmer-dust'), 'quantity', 1)), '', false)$$, 'already have an invention in progress');
select t_assert((invention_trial((select v from cv where k='inv1')) ->> 'success')::boolean, 'the trial craft succeeds');
select t_assert((select status from inventions where id = (select v from cv where k='inv1')) = 'review', 'then it waits for a Senior GM');
select t_assert((select recipe_by from items where id = (select output_item_id from inventions where id = (select v from cv where k='inv1'))) = 'Sam Anvil', 'the item says Recipe by the inventor');
select t_assert((select count(*) from inventory_balances b where b.character_id = (select v from cv where k='sam') and b.item_id = (select output_item_id from inventions where id = (select v from cv where k='inv1'))) = 1, 'the trial makes the first one');
select t_expect_error($$select review_invention((select v from cv where k='inv1'), true)$$, 'Senior GM');

-- A Senior GM approves it, with a new name.
reset role;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000f2', false);
set role authenticated;
select review_invention((select v from cv where k='inv1'), true, 'Lovely.', 'Anvil Draught');
insert into cv select 'rec', recipe_id from inventions where id = (select v from cv where k='inv1');
select t_assert((select is_active and name = 'Anvil Draught' from recipes where id = (select v from cv where k='rec')), 'approved and renamed');

-- Bea, another Alchemist, sees the item but not the recipe.
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000b8', false);
select t_assert((select count(*) from recipe_ingredients where recipe_id = (select v from cv where k='rec')) = 0, 'the materials stay secret');
select t_assert((select count(*) from get_licences() where name = 'Anvil Draught') = 1, 'the invention is listed with its inventor');
select t_expect_error($$select craft((select v from cv where k='bea'), (select v from cv where k='rec'), 1)$$, 'belongs to Sam Anvil');
-- ...and works it out herself: a rediscovery.
insert into cv select 'inv2', (propose_invention((select v from cv where k='bea'), 'alchemy', 'Bea''s Tonic', 'consumable', 4, null, null,
  '{"type":"heal","dice":2,"size":6,"plus":2}', jsonb_build_array(jsonb_build_object('item_id', (select id from items where slug='moonpetal'), 'quantity', 3), jsonb_build_object('item_id', (select id from items where slug='glimmer-dust'), 'quantity', 1), jsonb_build_object('item_id', (select id from items where slug='leech-oil'), 'quantity', 1)), '', false) ->> 'id')::uuid;
select t_assert((select rediscovery_of is not null from inventions where id = (select v from cv where k='inv2')), 'same effect and most of the materials is a rediscovery');
select t_assert((invention_trial((select v from cv where k='inv2')) ->> 'rediscovered')::boolean, 'the rediscovery trial teaches her the recipe');
select t_assert((craft((select v from cv where k='bea'), (select v from cv where k='rec'), 1) ->> 'quantity')::int = 1, 'she can now make it');
select t_assert((select rediscovered_by from get_licences() where name = 'Anvil Draught') = array['Bea Coin'], 'the recipe page says also worked out by');
select t_expect_error($$select set_recipe_sharing((select v from cv where k='rec'), 'licence', 30)$$, 'Only the inventor');

-- Sam sells licences.
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000b7', false);
select set_recipe_sharing((select v from cv where k='rec'), 'licence', 30);
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000b6', false);
select t_assert((learn_licence((select v from cv where k='tam'), (select v from cv where k='rec')) ->> 'price')::int = 30, 'Tam buys a licence');
select t_expect_error($$select learn_licence((select v from cv where k='tam'), (select v from cv where k='rec'))$$, 'already know');
select t_expect_error($$select craft((select v from cv where k='tam'), (select v from cv where k='rec'), 1)$$, 'only while you specialize');
reset role;
select t_assert((select sum(amount) from ledger_entries where character_id = (select v from cv where k='sam') and reason like 'Licence sold%') = 28, 'the inventor gets the price less the 5% house cut');
update admin_settings set value = '20' where key = 'invention_trial_fail';
update admin_settings set value = '40' where key = 'rediscovery_trial_fail';

-- Gear inventions: a base item and one property from the list.
update character_professions set xp = 250 where character_id = (select v from cv where k='sam') and profession_key = 'blacksmithing';
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000b7', false);
set role authenticated;
select t_expect_error($$select propose_invention((select v from cv where k='sam'), 'blacksmithing', 'Sam''s Sword', 'gear', 4, (select id from items where slug='longsword'), 'Silent', null,
  jsonb_build_array(jsonb_build_object('item_id', (select id from items where slug='iron-ingot'), 'quantity', 4), jsonb_build_object('item_id', (select id from items where slug='glimmer-dust'), 'quantity', 1)), '', false)$$, 'Silent cannot go on a weapon');
select t_expect_error($$select propose_invention((select v from cv where k='sam'), 'blacksmithing', 'Sam''s Sword', 'gear', 4, (select id from items where slug='frostforged-blade'), 'Keen', null,
  jsonb_build_array(jsonb_build_object('item_id', (select id from items where slug='iron-ingot'), 'quantity', 4), jsonb_build_object('item_id', (select id from items where slug='glimmer-dust'), 'quantity', 1)), '', false)$$, 'plain base item');
select t_assert((propose_invention((select v from cv where k='sam'), 'blacksmithing', 'Sam''s Sword', 'gear', 4, (select id from items where slug='longsword'), 'Elemental (fire)', null,
  jsonb_build_array(jsonb_build_object('item_id', (select id from items where slug='iron-ingot'), 'quantity', 4), jsonb_build_object('item_id', (select id from items where slug='glimmer-dust'), 'quantity', 1)), '', true) ->> 'flagged') = 'false', 'a gear invention inside the budget');
select withdraw_invention((select id from inventions where name = 'Sam''s Sword'));

-- The GM Table: gathering spots, harvests and quick crafts.
reset role;
with s as (insert into quest_sessions (template_id, starts_at, venue, capacity, gm_id)
  values ((select id from quest_templates where slug = 'the-missing-caravan'), now(), 'TEST', 4, '00000000-0000-0000-0000-0000000000a1') returning id)
insert into cv select 'sess', id from s;
with r as (insert into reservations (session_id, profile_id, character_id, status, payment_status)
  values ((select v from cv where k='sess'), '00000000-0000-0000-0000-0000000000b7', (select v from cv where k='sam'), 'confirmed', 'pay_at_table') returning id)
insert into cv select 'res', id from r;
insert into inventory_transactions (character_id, item_id, quantity, reason, source_type) select (select v from cv where k='sam'), id, 1, 'loot', 'admin' from items where slug = 'chain-shirt';
update item_instances set durability = 0 where character_id = (select v from cv where k='sam') and item_id = (select id from items where slug='chain-shirt');
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000b7', false);
set role authenticated;
select t_expect_error($$select gm_gather((select v from cv where k='res'), 'herbalism', (select id from items where slug='moonpetal'), 'spot', 'Herb patch', 12)$$, 'assigned Game Master');
reset role;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000a1', false);
set role authenticated;
select t_assert((select q between 2 and 5 from (select (gm_gather((select v from cv where k='res'), 'herbalism', (select id from items where slug='moonpetal'), 'spot', 'Herb patch', 12) ->> 'quantity')::int as q) g), 'a herb patch: check + 1 + 2 tie vs DC 10, 1d3 + 1 for the tie');
select t_expect_error($$select gm_gather((select v from cv where k='res'), 'herbalism', (select id from items where slug='moonpetal'), 'spot', 'Herb patch', 12)$$, 'One haul per adventurer');
select t_expect_error($$select gm_gather((select v from cv where k='res'), 'herbalism', (select id from items where slug='bog-oak'), 'spot', 'Old bog', 20)$$, 'needs Herbalism skill 7');
select t_expect_error($$select gm_gather((select v from cv where k='res'), 'skinning', (select id from items where slug='dragon-bone'), 'harvest', 'Wyrmling')$$, 'only drop');
select t_assert((gm_gather((select v from cv where k='res'), 'skinning', (select id from items where slug='rough-hide'), 'harvest', 'Wolf 1') ->> 'quantity')::int = 1, 'a harvest gives one material');
select t_expect_error($$select gm_gather((select v from cv where k='res'), 'skinning', (select id from items where slug='rough-hide'), 'harvest', 'Wolf 1')$$, 'already been harvested');
select t_expect_error($$select gm_gather((select v from cv where k='res'), 'skinning', (select id from items where slug='rough-hide'), 'harvest', 'Wolf 2')$$, 'One harvest per adventurer per fight');
select t_assert(not (gm_quick_craft((select v from cv where k='res'), 'field_draught', 5) ->> 'success')::boolean, 'a failed field draught');
select t_assert((gm_quick_craft((select v from cv where k='res'), 'field_draught', 12) ->> 'specialist')::boolean, 'Alchemists get +2');
select t_assert((gm_quick_craft((select v from cv where k='res'), 'field_repair', 15,
  (select id from item_instances where character_id = (select v from cv where k='sam') and item_id = (select id from items where slug='chain-shirt') and status = 'held')) ->> 'result') like 'Chain Shirt repaired to 2/%', 'a field repair restores 2 on 17+ (15 + 2 for a Blacksmith)');
select t_expect_error($$select gm_quick_craft((select v from cv where k='res'), 'field_repair', 15, (select id from item_instances where character_id = (select v from cv where k='sam') and item_id = (select id from items where slug='chain-shirt') and status = 'held'))$$, 'once per session');
reset role;
select t_assert((select sum(quantity) from inventory_transactions t join items i on i.id = t.item_id where t.character_id = (select v from cv where k='sam') and i.slug = 'moonpetal' and t.reason = 'Quick craft at the table') = -4, 'the failed draught lost 1 Moonpetal, the good one used 3');
\echo 'CRAFTING V2 TESTS PASSED'
