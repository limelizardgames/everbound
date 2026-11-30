-- =============================================================================
-- EVERBOUND: Crafting v2 (approved 2026-11-30; build steps 3 and 4)
--
-- Step 3, the Recipe Workshop:
--   * A specialist with skill 4 or more proposes a recipe. The database checks it against
--     the written budget. Inside the budget it goes to a trial craft. Outside it is sent back
--     with the reason, or flagged for a Senior GM when the inventor asks for a special case.
--   * Trial craft: the inventor spends the materials and gold. 1 to 20 on a d100 fails and
--     the materials are lost (1 to 40 for a rediscovery). Success makes the item.
--   * Senior GM review (name, wording, special cases). Approval makes the recipe live and
--     gives the inventor the recipe XP times 3.
--   * Secret recipe, public item. The inventor keeps it, gives it away or sells licences at
--     their price (normal house cut). Licences cannot be resold.
--   * Every item made from it says Recipe by the inventor.
--   * Rediscovery: same profession, kind of item and effect, and two thirds of the same
--     materials as an approved invention. The rediscoverer learns it after a harder trial,
--     but only the inventor sells licences.
-- Step 4, the GM Table Gather and Craft panel:
--   * gm_gather: gathering spots (check plus gathering bonus against DC 10, 13 or 16) and
--     harvests after a fight (one material per adventurer per fight, each creature once).
--   * gm_quick_craft: the seven quick crafts at a Breather, spending from the Pack.
--   * Marks (gm_record_mark) and wear (gm_wear_item) already exist from v1.
--
-- Builds on 20261130000001_crafting_v1.sql. Content: supabase/content_crafting_v1.sql
-- (rebuilt with the camp meal and the two gathering tools).
-- Undo: supabase/undo/20261130000002_crafting_v2_undo.sql
-- Numbers marked ✎ are playtest values.
-- =============================================================================

insert into public.admin_settings (key, value, description) values
  ('inventions_per_profession', '3', 'Invented recipes one adventurer may make per profession each season'),
  ('invention_trial_fail', '20', 'A trial craft fails on a d100 at or below this'),
  ('rediscovery_trial_fail', '40', 'A rediscovery trial craft fails on a d100 at or below this')
on conflict (key) do nothing;

alter table public.items add column if not exists recipe_by text;

alter table public.recipes add column if not exists inventor_character_id uuid references public.characters (id) on delete set null;
alter table public.recipes add column if not exists inventor_name text;
alter table public.recipes add column if not exists sharing text not null default 'private' check (sharing in ('private', 'licence', 'free'));
alter table public.recipes add column if not exists licence_price int not null default 0 check (licence_price between 0 and 5000);

create table if not exists public.inventions (
  id uuid primary key default gen_random_uuid(),
  character_id uuid not null references public.characters (id) on delete cascade,
  profile_id uuid not null references public.profiles (id) on delete cascade,
  profession_key text not null references public.professions (key),
  name text not null check (length(name) between 3 and 60),
  story text not null default '' check (length(story) <= 500),
  output_kind text not null check (output_kind in ('gear', 'consumable', 'food')),
  base_item_id uuid references public.items (id),
  property text,
  effect jsonb,
  required_level int not null check (required_level between 4 and 10),
  materials jsonb not null,
  special_case boolean not null default false,
  flag_reason text,
  season text not null,
  status text not null default 'trial' check (status in ('trial', 'review', 'approved', 'rejected', 'rediscovered', 'withdrawn')),
  trial_failures int not null default 0,
  rediscovery_of uuid references public.recipes (id),
  recipe_id uuid references public.recipes (id),
  output_item_id uuid references public.items (id),
  review_note text,
  reviewed_by uuid,
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists inventions_char_idx on public.inventions (character_id, status);
create index if not exists inventions_status_idx on public.inventions (status, created_at);

create table if not exists public.recipe_learners (
  recipe_id uuid not null references public.recipes (id) on delete cascade,
  character_id uuid not null references public.characters (id) on delete cascade,
  via text not null check (via in ('licence', 'free', 'rediscovered')),
  price int not null default 0,
  learned_at timestamptz not null default now(),
  primary key (recipe_id, character_id)
);

create table if not exists public.gather_log (
  id bigint generated always as identity primary key,
  session_id uuid not null references public.quest_sessions (id) on delete cascade,
  character_id uuid not null references public.characters (id) on delete cascade,
  mode text not null check (mode in ('spot', 'harvest')),
  spot text not null,
  role_key text not null references public.gathering_roles (key),
  item_id uuid not null references public.items (id),
  quantity int not null,
  total int,
  dc int,
  fight_no int not null default 0,
  created_by uuid,
  created_at timestamptz not null default now()
);
create index if not exists gather_log_session_idx on public.gather_log (session_id);

create table if not exists public.quick_craft_log (
  id bigint generated always as identity primary key,
  session_id uuid not null references public.quest_sessions (id) on delete cascade,
  character_id uuid not null references public.characters (id) on delete cascade,
  kind text not null,
  total int not null,
  success boolean not null,
  target_id uuid,
  result text not null,
  created_by uuid,
  created_at timestamptz not null default now()
);

alter table public.inventions enable row level security;
alter table public.recipe_learners enable row level security;
alter table public.gather_log enable row level security;
alter table public.quick_craft_log enable row level security;
drop policy if exists inventions_read on public.inventions;
create policy inventions_read on public.inventions for select using (profile_id = auth.uid() or public.is_staff());
drop policy if exists recipe_learners_read on public.recipe_learners;
create policy recipe_learners_read on public.recipe_learners for select
  using (public.is_staff() or exists (select 1 from public.characters c where c.id = character_id and c.profile_id = auth.uid()));
drop policy if exists gather_log_read on public.gather_log;
create policy gather_log_read on public.gather_log for select
  using (public.is_staff() or exists (select 1 from public.characters c where c.id = character_id and c.profile_id = auth.uid()));
drop policy if exists quick_craft_log_read on public.quick_craft_log;
create policy quick_craft_log_read on public.quick_craft_log for select
  using (public.is_staff() or exists (select 1 from public.characters c where c.id = character_id and c.profile_id = auth.uid()));

-- Who may see how an invented recipe is made: its inventor, anyone who learned it, and staff.
create or replace function public._knows_recipe(p_recipe uuid)
returns boolean language sql stable security definer set search_path = public
as $$
  select coalesce((select r.kind <> 'invented'
       or exists (select 1 from public.characters c where c.id = r.inventor_character_id and c.profile_id = auth.uid())
       or exists (select 1 from public.recipe_learners l join public.characters c on c.id = l.character_id
                   where l.recipe_id = r.id and c.profile_id = auth.uid())
     from public.recipes r where r.id = p_recipe), false) or public.is_staff()
$$;

-- The item is public; the recipe (materials) is secret.
drop policy if exists recipes_read on public.recipes;
create policy recipes_read on public.recipes for select using ((is_active and kind <> 'invented') or public._knows_recipe(id));
drop policy if exists ingredients_read on public.recipe_ingredients;
create policy ingredients_read on public.recipe_ingredients for select using (public._knows_recipe(recipe_id));

-- Can this adventurer make this recipe right now (beyond skill)?
create or replace function public._may_make(p_character uuid, r public.recipes)
returns boolean language sql stable security definer set search_path = public
as $$
  select case r.kind
    when 'guild' then true
    when 'signature' then exists (select 1 from public.character_marks where character_id = p_character and master_id = r.master_id)
    when 'invented' then exists (select 1 from public.character_professions where character_id = p_character and profession_key = r.profession_key and specialized)
      and (r.inventor_character_id = p_character or exists (select 1 from public.recipe_learners where recipe_id = r.id and character_id = p_character))
    else false end
$$;

-- =============================================================================
-- The budget the site checks ✎ (Crafting and Gathering v0.1, Inventing your own recipes)
-- =============================================================================
create or replace function public._dice_avg(p_n int, p_size int, p_plus int)
returns numeric language sql immutable
as $$ select coalesce(p_n, 0) * (coalesce(p_size, 0) + 1) / 2.0 + coalesce(p_plus, 0) $$;

-- Returns null when the proposal fits, or the reason it does not.
create or replace function public._invention_budget(p_kind text, p_level int, p_base uuid, p_property text, p_effect jsonb, p_materials jsonb)
returns text language plpgsql stable security definer set search_path = public
as $$
declare v_master boolean := p_level >= 7; b public.items%rowtype; v_total int := 0; v_best int := 0; m jsonb; it public.items%rowtype;
        v_type text := p_effect ->> 'type'; v_prop text := split_part(coalesce(p_property, ''), ' (', 1); v_n int; v_avg numeric;
begin
  -- Materials
  if jsonb_typeof(p_materials) <> 'array' or jsonb_array_length(p_materials) = 0 then return 'List the materials'; end if;
  for m in select * from jsonb_array_elements(p_materials) loop
    select * into it from public.items where id = (m ->> 'item_id')::uuid;
    if not found or it.item_type <> 'material' then return 'Only crafting materials can go into a recipe'; end if;
    if it.legendary_catalyst then return 'A Legendary catalyst cannot be a recipe material'; end if;
    v_n := (m ->> 'quantity')::int;
    if v_n is null or v_n < 1 or v_n > 12 then return 'Each material needs a quantity from 1 to 12'; end if;
    v_total := v_total + v_n;
    v_best := greatest(v_best, public._rarity_rank(it.rarity));
  end loop;
  if not v_master and (v_total < 5 or v_total > 8) then return 'Journeyman recipes use 5 to 8 materials in all'; end if;
  if v_master and (v_total < 8 or v_total > 12) then return 'Master recipes use 8 to 12 materials in all'; end if;
  if not v_master and v_best < 2 then return 'Journeyman recipes need at least one Uncommon material'; end if;
  if not v_master and v_best > 3 then return 'Journeyman recipes use Rare materials at most'; end if;
  if v_master and v_best < 3 then return 'Master recipes need at least one Rare material'; end if;

  if p_kind = 'gear' then
    select * into b from public.items where id = p_base;
    if not found or b.item_type <> 'gear' or b.gear_slot not in ('weapon', 'focus', 'armor', 'shield', 'trinket')
       or b.built_in is not null or b.recipe_by is not null or b.base_value is null then
      return 'Start from a plain base item from the catalog';
    end if;
    if v_prop = '' then return 'Journeyman and Master gear has one built-in property'; end if;
    if not (v_prop = any (case b.gear_slot
        when 'weapon' then array['Keen', 'Elemental', 'Hunter''s', 'Bright']
        when 'focus' then array['Elemental', 'Mending', 'Steady', 'Bright']
        when 'armor' then array['Warding', 'Swift', 'Vital', 'Silent', 'Bright']
        when 'shield' then array['Warding', 'Guarding', 'Bright']
        else array['Warding', 'Swift', 'Vital', 'Mending', 'Steady', 'Bright'] end)) then
      return format('%s cannot go on a %s', v_prop, b.gear_slot);
    end if;
    if v_prop = 'Elemental' and p_property !~ '^Elemental \((fire|frost|lightning)\)$' then return 'Choose fire, frost or lightning for Elemental'; end if;
    if v_prop = 'Warding' and p_property !~ '^Warding \((Might|Grace|Vigor|Wits|Insight|Presence)\)$' then return 'Choose the Resist that Warding protects'; end if;
    return null;
  end if;

  if p_effect is null or v_type is null then return 'Choose one effect'; end if;
  if p_kind = 'consumable' then
    if coalesce(p_effect ->> 'duration', 'fight') not in ('instant', 'fight', 'scene') then return 'Consumables last for a fight or a scene at most'; end if;
    case v_type
      when 'heal' then
        v_avg := public._dice_avg((p_effect ->> 'dice')::int, (p_effect ->> 'size')::int, (p_effect ->> 'plus')::int);
        if (p_effect ->> 'size')::int not in (4, 6, 8) then return 'Healing uses d4, d6 or d8'; end if;
        if v_avg > (case when v_master then 14 else 9 end) then
          return format('Too strong: %s healing on average is %s at most', case when v_master then 'Master' else 'Journeyman' end, case when v_master then '14 (about 3d6+3)' else '9 (about 2d6+2)' end);
        end if;
      when 'damage' then
        v_avg := public._dice_avg((p_effect ->> 'dice')::int, (p_effect ->> 'size')::int, 0);
        if (p_effect ->> 'size')::int not in (4, 6, 8) then return 'Damage uses d4, d6 or d8'; end if;
        if v_avg > (case when v_master then 10.5 else 7 end) then return case when v_master then 'Too strong: Master bombs deal about 3d6 at most' else 'Too strong: Journeyman bombs deal about 2d6 at most' end; end if;
        if coalesce((p_effect ->> 'area')::int, 1) > (case when v_master then 3 else 1 end) then return 'The area is too large for this tier'; end if;
        if coalesce(p_effect ->> 'element', '') not in ('', 'fire', 'frost', 'lightning') then return 'Damage is fire, frost, lightning or plain'; end if;
      when 'bonus' then
        if p_effect ->> 'target' not in ('Guard', 'a Resist', 'damage', 'move') then return 'A flat bonus goes to Guard, a Resist, damage or move'; end if;
        if (p_effect ->> 'value')::int > (case when v_master then 2 else 1 end) or (p_effect ->> 'value')::int < 1 then
          return case when v_master then 'Master bonuses are +1 or +2' else 'Journeyman bonuses are +1' end;
        end if;
      when 'edge' then
        if length(coalesce(p_effect ->> 'check', '')) < 3 then return 'Name the kind of check that gets Edge'; end if;
      when 'end' then
        if p_effect ->> 'condition' not in ('Pinned', 'Exposed', 'Staggered', 'Prone', 'Frightened', 'Poisoned') then return 'Choose a condition it ends'; end if;
      when 'impose' then
        if p_effect ->> 'condition' not in ('Pinned', 'Exposed', 'Staggered', 'Prone', 'Frightened', 'Poisoned') then return 'Choose a condition it puts on the target'; end if;
        if (p_effect ->> 'dc')::int < 12 or (p_effect ->> 'dc')::int > (case when v_master then 14 else 13 end) then
          return case when v_master then 'The target Resists against 12 to 14' else 'The target Resists against 12 or 13' end;
        end if;
      else return 'That kind of effect is not on the list';
    end case;
    return null;
  end if;

  -- Food: one Well Fed effect, for one or for the party.
  case v_type
    when 'maxhp' then
      if (p_effect ->> 'value')::int < 1 or (p_effect ->> 'value')::int > (case when v_master then 4 else 3 end) then
        return case when v_master then 'Master meals give up to +4 max HP' else 'Journeyman meals give up to +3 max HP' end;
      end if;
    when 'bonus' then
      if p_effect ->> 'target' not in ('a Resist', 'move', 'keeping a sustained spell', 'HP when you spend a Recovery Die') then return 'Choose what the meal improves'; end if;
      if (p_effect ->> 'value')::int <> 1 and not (p_effect ->> 'target' = 'HP when you spend a Recovery Die' and (p_effect ->> 'value')::int <= (case when v_master then 3 else 2 end)) then
        return 'Meal bonuses are +1 (or +2 HP per Recovery Die, +3 at Master)';
      end if;
    when 'edge' then
      if length(coalesce(p_effect ->> 'check', '')) < 3 then return 'Name the kind of check that gets Edge'; end if;
    else return 'That kind of meal effect is not on the list';
  end case;
  return null;
end $$;

-- A readable line for the item card.
create or replace function public._effect_text(p_kind text, p_property text, p_effect jsonb)
returns text language sql immutable
as $$
  select case
    when p_kind = 'gear' then 'Built in: ' || p_property || '.'
    else (case when p_kind = 'food' then case when coalesce((p_effect ->> 'party')::boolean, false) then 'Party meal. Well Fed: ' else 'Well Fed: ' end else '' end)
      || case p_effect ->> 'type'
        when 'heal' then format('Heal %sd%s%s.', p_effect ->> 'dice', p_effect ->> 'size', case when coalesce((p_effect ->> 'plus')::int, 0) > 0 then '+' || (p_effect ->> 'plus') else '' end)
        when 'damage' then format('Thrown, %s-square area, %sd%s%s damage.', coalesce(p_effect ->> 'area', '1'), p_effect ->> 'dice', p_effect ->> 'size',
                                  case when coalesce(p_effect ->> 'element', '') <> '' then ' ' || (p_effect ->> 'element') else '' end)
        when 'bonus' then format('+%s to %s%s.', p_effect ->> 'value', p_effect ->> 'target', case when p_kind = 'food' then '' else ' for a ' || coalesce(p_effect ->> 'duration', 'fight') end)
        when 'maxhp' then format('+%s max HP.', p_effect ->> 'value')
        when 'edge' then format('Edge on %s%s.', p_effect ->> 'check', case when p_kind = 'food' then '' else ' for a ' || coalesce(p_effect ->> 'duration', 'scene') end)
        when 'end' then format('Ends %s.', p_effect ->> 'condition')
        when 'impose' then format('The target Resists vs %s or is %s.', p_effect ->> 'dc', p_effect ->> 'condition')
        else '' end
  end
$$;

-- =============================================================================
-- Proposing, trial, review
-- =============================================================================
create or replace function public.propose_invention(p_character uuid, p_profession text, p_name text, p_kind text, p_level int,
  p_base uuid, p_property text, p_effect jsonb, p_materials jsonb, p_story text, p_special boolean default false)
returns jsonb language plpgsql security definer set search_path = public
as $$
declare v_skill int; v_reason text; v_season text := public.setting_text('crafting_season', 'season-1'); v_id uuid := gen_random_uuid();
        v_redisc uuid; v_inventor text; v_mats jsonb := '[]'::jsonb; m jsonb; v_name text := btrim(coalesce(p_name, ''));
        v_prof text; v_effect jsonb := p_effect;
begin
  perform public._own_character(p_character);
  select name into v_prof from public.professions where key = p_profession;
  if v_prof is null then raise exception 'Unknown profession'; end if;
  if p_kind not in ('gear', 'consumable', 'food') then raise exception 'Choose gear, a consumable or food'; end if;
  if p_kind = 'gear' and p_profession not in ('blacksmithing', 'leatherworking', 'tailoring', 'artificing') then raise exception '% does not make gear', v_prof; end if;
  if p_kind = 'food' and p_profession <> 'cooking' then raise exception 'Only Cooking makes food'; end if;
  if p_kind = 'consumable' and p_profession not in ('alchemy', 'runescribing', 'leatherworking', 'blacksmithing') then raise exception '% does not make consumables', v_prof; end if;
  if not exists (select 1 from public.character_professions where character_id = p_character and profession_key = p_profession and specialized) then
    raise exception 'Only specialists invent recipes';
  end if;
  v_skill := public.profession_skill(p_character, p_profession);
  if v_skill < 4 then raise exception 'You can invent from % skill 4', v_prof; end if;
  if p_level is null or p_level < 4 or p_level > v_skill then raise exception 'Set the recipe skill between 4 and your skill (%)', v_skill; end if;
  if length(v_name) < 3 or length(v_name) > 60 then raise exception 'Give it a name of 3 to 60 characters'; end if;
  perform pg_advisory_xact_lock(hashtext('errands:' || p_character));
  if exists (select 1 from public.inventions where character_id = p_character and status in ('trial', 'review')) then
    raise exception 'You already have an invention in progress. Finish or withdraw it first.';
  end if;
  if (select count(*) from public.inventions where character_id = p_character and profession_key = p_profession and season = v_season
        and status in ('review', 'approved', 'rediscovered')) >= public.setting_text('inventions_per_profession', '3')::int then
    raise exception 'You have made % % recipes this season', public.setting_text('inventions_per_profession', '3'), v_prof;
  end if;
  -- Merge repeated materials.
  select coalesce(jsonb_agg(jsonb_build_object('item_id', item_id, 'quantity', q)), '[]'::jsonb) into v_mats
  from (select (e ->> 'item_id') as item_id, sum((e ->> 'quantity')::int) as q from jsonb_array_elements(coalesce(p_materials, '[]'::jsonb)) e
        where coalesce(e ->> 'item_id', '') <> '' group by 1) x;
  if p_kind = 'gear' then v_effect := null; end if;
  if p_kind = 'food' then v_effect := coalesce(v_effect, '{}'::jsonb) || jsonb_build_object('party', coalesce((p_effect ->> 'party')::boolean, false)); end if;
  v_reason := public._invention_budget(p_kind, p_level, p_base, p_property, v_effect, v_mats);
  if v_reason is not null and not coalesce(p_special, false) then
    raise exception 'Outside the budget: %. Change it, or ask for a special case.', v_reason;
  end if;
  if v_reason is not null and exists (select 1 from public.inventions where character_id = p_character and profession_key = p_profession
                                       and season = v_season and special_case and status not in ('rejected', 'withdrawn')) then
    raise exception 'One special case per profession each season. Outside the budget: %', v_reason;
  end if;

  -- Rediscovery: same profession, kind and effect, and two thirds of the materials of an approved invention by someone else.
  select r.id into v_redisc
  from public.inventions i join public.recipes r on r.id = i.recipe_id
  where i.status = 'approved' and r.is_active and i.character_id <> p_character and i.profession_key = p_profession and i.output_kind = p_kind
    and (case when p_kind = 'gear' then i.base_item_id = p_base and i.property = p_property
              else (i.effect - 'duration') = (v_effect - 'duration') end)
    and (select count(*) from jsonb_array_elements(i.materials) a where a ->> 'item_id' in (select b ->> 'item_id' from jsonb_array_elements(v_mats) b))
        * 3 >= jsonb_array_length(i.materials) * 2
    and not exists (select 1 from public.recipe_learners l where l.recipe_id = r.id and l.character_id = p_character)
  order by i.reviewed_at limit 1;

  insert into public.inventions (id, character_id, profile_id, profession_key, name, story, output_kind, base_item_id, property, effect, required_level,
                                 materials, special_case, flag_reason, season, rediscovery_of)
  values (v_id, p_character, auth.uid(), p_profession, v_name, coalesce(p_story, ''), p_kind, case when p_kind = 'gear' then p_base end,
          case when p_kind = 'gear' then p_property end, v_effect, p_level, v_mats, v_reason is not null, v_reason, v_season, v_redisc);
  if v_redisc is not null then
    select inventor_name into v_inventor from public.recipes where id = v_redisc;
    return jsonb_build_object('id', v_id, 'rediscovery', true, 'inventor', v_inventor, 'flagged', false);
  end if;
  return jsonb_build_object('id', v_id, 'rediscovery', false, 'flagged', v_reason is not null, 'reason', v_reason);
end $$;

-- The trial craft. On success the invention goes to review (or, for a rediscovery, the recipe is learned).
create or replace function public.invention_trial(p_invention uuid)
returns jsonb language plpgsql security definer set search_path = public
as $$
declare i public.inventions%rowtype; v_gold int; v_xp int; v_fail int; v_roll int := 1 + floor(random() * 100)::int; m jsonb; v_have int;
        v_item uuid; v_recipe uuid; v_inventor text; v_base public.items%rowtype; v_key text := gen_random_uuid()::text; v_job uuid; v_out jsonb;
        x record; r public.recipes%rowtype; v_desc text;
begin
  select * into i from public.inventions where id = p_invention for update;
  if not found or i.profile_id is distinct from auth.uid() then raise exception 'Invention not found'; end if;
  perform public._own_character(i.character_id);
  if i.status <> 'trial' then raise exception 'This invention is not waiting for a trial craft'; end if;
  if i.rediscovery_of is not null then
    select * into r from public.recipes where id = i.rediscovery_of;
    v_gold := r.gold_cost; v_xp := r.prof_xp;
  else
    v_gold := (array[0, 1, 2, 4, 6, 8, 15, 20, 25, 30])[i.required_level];
    v_xp := (array[10, 18, 25, 40, 60, 85, 110, 140, 170, 200])[i.required_level];
  end if;
  perform pg_advisory_xact_lock(hashtext('gold:' || i.character_id));
  for m in select * from jsonb_array_elements(i.materials) loop
    select coalesce(sum(quantity), 0) into v_have from public.inventory_transactions where character_id = i.character_id and item_id = (m ->> 'item_id')::uuid;
    if v_have < (m ->> 'quantity')::int then
      raise exception 'Not enough % (% needed, % held)', (select name from public.items where id = (m ->> 'item_id')::uuid), m ->> 'quantity', v_have;
    end if;
  end loop;
  if public._gold(i.character_id) < v_gold then raise exception 'Workshop fee: % gold needed', v_gold; end if;
  for m in select * from jsonb_array_elements(i.materials) loop
    insert into public.inventory_transactions (character_id, item_id, quantity, reason, source_type, source_id, idempotency_key, created_by)
    values (i.character_id, (m ->> 'item_id')::uuid, -(m ->> 'quantity')::int, 'Trial craft: ' || i.name, 'crafting', i.id::text, format('trial:%s:%s', v_key, m ->> 'item_id'), auth.uid());
  end loop;
  if v_gold > 0 then
    insert into public.ledger_entries (character_id, resource, amount, reason, source_type, source_id, created_by)
    values (i.character_id, 'gold', -v_gold, 'Trial craft fee: ' || i.name, 'crafting', i.id::text, auth.uid());
  end if;
  v_fail := case when i.rediscovery_of is not null then public.setting_text('rediscovery_trial_fail', '40')::int else public.setting_text('invention_trial_fail', '20')::int end;
  if v_roll <= v_fail then
    update public.inventions set trial_failures = trial_failures + 1 where id = i.id;
    return jsonb_build_object('success', false, 'roll', v_roll, 'fail_on', v_fail);
  end if;

  if i.rediscovery_of is not null then
    v_recipe := i.rediscovery_of; v_item := r.output_item_id;
    insert into public.recipe_learners (recipe_id, character_id, via) values (v_recipe, i.character_id, 'rediscovered') on conflict do nothing;
    update public.inventions set status = 'rediscovered', recipe_id = v_recipe, output_item_id = v_item where id = i.id;
    x := public._add_prof_xp(i.character_id, i.profession_key, v_xp * 3);
    insert into public.character_history (character_id, entry_type, title, created_by)
    values (i.character_id, 'achievement', format('Worked out %s for themselves', r.name), auth.uid());
  else
    -- The item card is public; it carries the inventor name from the start.
    select name into v_inventor from public.characters where id = i.character_id;
    if i.output_kind = 'gear' then select * into v_base from public.items where id = i.base_item_id; end if;
    v_desc := case when i.output_kind = 'gear' then coalesce(v_base.description, '') || ' ' else '' end || public._effect_text(i.output_kind, i.property, i.effect);
    insert into public.items (slug, name, description, item_type, rarity, is_tradeable, gear_slot, base_value, built_in, repair_profession, recipe_by)
    values ('inv-' || replace(i.id::text, '-', ''), i.name, v_desc, case when i.output_kind = 'gear' then 'gear' else 'consumable' end,
            case when i.output_kind = 'gear' then 'common' when i.required_level >= 7 then 'rare' else 'uncommon' end, true,
            v_base.gear_slot, v_base.base_value, i.property, v_base.repair_profession, v_inventor)
    on conflict (slug) do update set name = excluded.name
    returning id into v_item;
    insert into public.recipes (slug, name, profession_key, required_level, output_item_id, output_quantity, prof_xp, gold_cost, kind, is_active,
                                inventor_character_id, inventor_name, description)
    values ('inv-' || replace(i.id::text, '-', ''), i.name, i.profession_key, i.required_level, v_item, 1, v_xp, v_gold, 'invented', false,
            i.character_id, v_inventor, v_desc)
    on conflict (slug) do update set name = excluded.name
    returning id into v_recipe;
    insert into public.recipe_ingredients (recipe_id, item_id, quantity)
    select v_recipe, (e ->> 'item_id')::uuid, (e ->> 'quantity')::int from jsonb_array_elements(i.materials) e
    on conflict do nothing;
    update public.inventions set status = 'review', recipe_id = v_recipe, output_item_id = v_item where id = i.id;
  end if;

  -- Make the first one.
  if public._is_instance_item(v_item) then
    insert into public.craft_jobs (character_id, profile_id, recipe_id, profession_key, output_item_id, bonus, ready_at)
    values (i.character_id, auth.uid(), v_recipe, i.profession_key, v_item,
            least(25, 5 * greatest(0, public.profession_skill(i.character_id, i.profession_key) - i.required_level)), now())
    returning id into v_job;
    v_out := public._finish_craft(v_job);
  else
    insert into public.inventory_transactions (character_id, item_id, quantity, reason, source_type, source_id, idempotency_key, created_by)
    values (i.character_id, v_item, 1, 'Trial craft: ' || i.name, 'crafting', i.id::text, format('trial:%s:out', v_key), auth.uid());
    v_out := jsonb_build_object('item', i.name, 'quantity', 1);
  end if;
  return v_out || jsonb_build_object('success', true, 'roll', v_roll, 'rediscovered', i.rediscovery_of is not null);
end $$;

create or replace function public.withdraw_invention(p_invention uuid)
returns void language plpgsql security definer set search_path = public
as $$
begin
  update public.inventions set status = 'withdrawn' where id = p_invention and profile_id = auth.uid() and status in ('trial', 'review');
  if not found then raise exception 'Invention not found'; end if;
end $$;

-- Senior GM review: approve (optionally renaming) or send back with a note.
create or replace function public.review_invention(p_invention uuid, p_approve boolean, p_note text default null, p_name text default null)
returns void language plpgsql security definer set search_path = public
as $$
declare i public.inventions%rowtype; v_name text := nullif(btrim(coalesce(p_name, '')), ''); x record; v_xp int;
begin
  if not public.has_role('senior_gm') then raise exception 'Only a Senior GM reviews inventions'; end if;
  select * into i from public.inventions where id = p_invention for update;
  if not found or i.status <> 'review' then raise exception 'This invention is not waiting for review'; end if;
  if i.character_id in (select id from public.characters where profile_id = auth.uid()) then raise exception 'You cannot review your own invention'; end if;
  if p_approve then
    if v_name is not null then
      update public.inventions set name = v_name where id = i.id;
      update public.recipes set name = v_name where id = i.recipe_id;
      update public.items set name = v_name where id = i.output_item_id;
    end if;
    update public.recipes set is_active = true where id = i.recipe_id;
    select prof_xp into v_xp from public.recipes where id = i.recipe_id;
    x := public._add_prof_xp(i.character_id, i.profession_key, v_xp * 3);
    update public.inventions set status = 'approved', review_note = p_note, reviewed_by = auth.uid(), reviewed_at = now() where id = i.id;
    insert into public.character_history (character_id, entry_type, title, created_by)
    values (i.character_id, 'achievement', 'Invented ' || coalesce(v_name, i.name), auth.uid());
    perform public.notify(i.profile_id, 'Your recipe was approved!', format('%s is now yours to make, keep, give away or license.%s', coalesce(v_name, i.name),
                          case when p_note is not null then ' Note: ' || p_note else '' end), '/portal/workshop/?tab=inventions');
  else
    if coalesce(btrim(p_note), '') = '' then raise exception 'Say why, so the inventor can fix it'; end if;
    update public.inventions set status = 'rejected', review_note = p_note, reviewed_by = auth.uid(), reviewed_at = now() where id = i.id;
    perform public.notify(i.profile_id, 'Your recipe needs another look', format('%s was not approved: %s', i.name, p_note), '/portal/workshop/?tab=inventions');
  end if;
  perform public.write_audit('crafting.invention_review', 'invention', i.id::text, jsonb_build_object('approved', p_approve, 'note', p_note, 'renamed', v_name));
end $$;

-- =============================================================================
-- Licences
-- =============================================================================
create or replace function public.set_recipe_sharing(p_recipe uuid, p_sharing text, p_price int default 0)
returns void language plpgsql security definer set search_path = public
as $$
declare r public.recipes%rowtype;
begin
  select * into r from public.recipes where id = p_recipe and kind = 'invented' and is_active;
  if not found or not exists (select 1 from public.characters where id = r.inventor_character_id and profile_id = auth.uid()) then
    raise exception 'Only the inventor decides who else can make it';
  end if;
  if p_sharing not in ('private', 'licence', 'free') then raise exception 'Keep it, sell licences or give it away'; end if;
  if p_sharing = 'licence' and (p_price is null or p_price < 1 or p_price > public.setting_text('auction_max_price', '5000')::int) then
    raise exception 'Set a licence price from 1 to % gold', public.setting_text('auction_max_price', '5000');
  end if;
  update public.recipes set sharing = p_sharing, licence_price = case when p_sharing = 'licence' then p_price else 0 end where id = r.id;
end $$;

create or replace function public.learn_licence(p_character uuid, p_recipe uuid)
returns jsonb language plpgsql security definer set search_path = public
as $$
declare r public.recipes%rowtype; v_fee int; v_inventor uuid;
begin
  select * into r from public.recipes where id = p_recipe and kind = 'invented' and is_active for update;
  if not found or r.sharing = 'private' then raise exception 'That recipe is not offered'; end if;
  if r.sharing = 'licence' then perform public._auction_gate(p_character); else perform public._own_character(p_character); end if;
  if r.inventor_character_id = p_character then raise exception 'You invented it'; end if;
  if exists (select 1 from public.recipe_learners where recipe_id = r.id and character_id = p_character) then raise exception 'You already know this recipe'; end if;
  perform pg_advisory_xact_lock(hashtext('gold:' || p_character));
  if r.sharing = 'licence' then
    if public._gold(p_character) < r.licence_price then raise exception 'The licence costs % gold', r.licence_price; end if;
    v_fee := ceil(r.licence_price * public.setting_text('auction_fee_percent', '5')::numeric / 100)::int;
    insert into public.ledger_entries (character_id, resource, amount, reason, source_type, source_id, created_by)
    values (p_character, 'gold', -r.licence_price, 'Recipe licence: ' || r.name, 'auction', r.id::text, auth.uid());
    if r.inventor_character_id is not null and r.licence_price - v_fee > 0 then
      insert into public.ledger_entries (character_id, resource, amount, reason, source_type, source_id)
      values (r.inventor_character_id, 'gold', r.licence_price - v_fee, format('Licence sold: %s (%s gold, %s house cut)', r.name, r.licence_price, v_fee), 'auction', r.id::text);
    end if;
  end if;
  insert into public.recipe_learners (recipe_id, character_id, via, price) values (r.id, p_character, case when r.sharing = 'licence' then 'licence' else 'free' end, r.licence_price);
  select profile_id into v_inventor from public.characters where id = r.inventor_character_id;
  if v_inventor is not null then
    perform public.notify(v_inventor, case when r.sharing = 'licence' then 'A licence sold' else 'Someone learned your recipe' end,
                          format('%s learned %s%s.', (select name from public.characters where id = p_character), r.name,
                                 case when r.sharing = 'licence' then format(' for %s gold', r.licence_price) else '' end), '/portal/workshop/?tab=inventions');
  end if;
  return jsonb_build_object('recipe', r.name, 'price', r.licence_price);
end $$;

-- The licence counter in the Auction Hall: the item and inventor are public, the materials are not.
create or replace function public.get_licences()
returns table (recipe_id uuid, name text, profession_key text, required_level int, item_name text, item_description text, item_type text,
               gear_slot text, inventor_name text, sharing text, price int, learners int, rediscovered_by text[], i_know boolean)
language sql stable security definer set search_path = public
as $$
  select r.id, r.name, r.profession_key, r.required_level, i.name, i.description, i.item_type, i.gear_slot, r.inventor_name, r.sharing, r.licence_price,
         (select count(*)::int from public.recipe_learners l where l.recipe_id = r.id and l.via <> 'rediscovered'),
         (select coalesce(array_agg(c.name order by l.learned_at), '{}') from public.recipe_learners l join public.characters c on c.id = l.character_id
           where l.recipe_id = r.id and l.via = 'rediscovered'),
         exists (select 1 from public.characters c where c.profile_id = auth.uid()
                  and (c.id = r.inventor_character_id or exists (select 1 from public.recipe_learners l where l.recipe_id = r.id and l.character_id = c.id)))
  from public.recipes r join public.items i on i.id = r.output_item_id
  where r.kind = 'invented' and r.is_active
  order by (r.sharing <> 'private') desc, r.name
$$;

-- =============================================================================
-- Crafting: invented recipes (replaces v1 craft, same signature)
-- =============================================================================
create or replace function public.craft(p_character uuid, p_recipe uuid, p_times int default 1, p_output uuid default null, p_catalyst uuid default null)
returns jsonb language plpgsql security definer set search_path = public
as $$
declare r public.recipes%rowtype; v_skill int; v_out uuid; v_inst boolean; v_have int; ing record; v_key text := gen_random_uuid()::text;
        v_cat public.items%rowtype; v_minutes int := 0; v_bonus int; v_job uuid; v_mats jsonb := '[]'::jsonb; v_name text; v_per int; x record; v_prof text;
begin
  perform public._own_character(p_character);
  select * into r from public.recipes where id = p_recipe and is_active;
  if not found then raise exception 'Unknown recipe'; end if;
  select name into v_prof from public.professions where key = r.profession_key;
  if r.kind = 'signature' and not exists (select 1 from public.character_marks where character_id = p_character and master_id = r.master_id) then
    raise exception 'Only those who hold %''s mark know this recipe', (select name from public.masters where id = r.master_id);
  end if;
  if r.kind = 'invented' and not public._may_make(p_character, r) then
    if r.inventor_character_id = p_character or exists (select 1 from public.recipe_learners where recipe_id = r.id and character_id = p_character) then
      raise exception 'You can make it only while you specialize in %', v_prof;
    end if;
    raise exception 'That recipe belongs to %. Learn it with a licence first.', coalesce(r.inventor_name, 'its inventor');
  end if;
  v_skill := public.profession_skill(p_character, r.profession_key);
  if v_skill < r.required_level then
    if r.required_level > 3 and not exists (select 1 from public.character_professions where character_id = p_character and profession_key = r.profession_key and specialized) then
      raise exception 'Journeyman and Master recipes need a specialization in %', v_prof;
    end if;
    raise exception 'Requires % skill %', v_prof, r.required_level;
  end if;

  if exists (select 1 from public.recipe_outputs where recipe_id = r.id) then
    if p_output is null or not exists (select 1 from public.recipe_outputs where recipe_id = r.id and item_id = p_output) then
      raise exception 'Choose what to make';
    end if;
    v_out := p_output;
  else
    v_out := r.output_item_id;
  end if;
  v_inst := public._is_instance_item(v_out);
  if v_inst then
    if coalesce(p_times, 1) <> 1 then raise exception 'Gear is crafted one piece at a time'; end if;
    p_times := 1;
  elsif p_times is null or p_times < 1 or p_times > 20 then
    raise exception 'Craft between 1 and 20 at a time';
  end if;
  if p_catalyst is not null then
    if not v_inst then raise exception 'Essences and catalysts are only used when crafting gear'; end if;
    select * into v_cat from public.items where id = p_catalyst;
    if not found or v_cat.catalyst_bonus = 0 then raise exception 'That is not an essence or catalyst'; end if;
  end if;

  perform pg_advisory_xact_lock(hashtext('gold:' || p_character));
  for ing in select ri.item_id, ri.quantity, i.name from public.recipe_ingredients ri join public.items i on i.id = ri.item_id where ri.recipe_id = r.id loop
    select coalesce(sum(quantity), 0) into v_have from public.inventory_transactions where character_id = p_character and item_id = ing.item_id;
    if v_have < (ing.quantity * p_times + (case when ing.item_id = p_catalyst then 1 else 0 end)) then
      raise exception 'Not enough % (% needed, % held)', ing.name, ing.quantity * p_times, v_have;
    end if;
  end loop;
  if p_catalyst is not null then
    select coalesce(sum(quantity), 0) into v_have from public.inventory_transactions where character_id = p_character and item_id = p_catalyst;
    if v_have < 1 then raise exception 'You have no %', v_cat.name; end if;
  end if;
  if r.gold_cost > 0 and public._gold(p_character) < r.gold_cost * p_times then
    raise exception 'Workshop fee: % gold needed', r.gold_cost * p_times;
  end if;
  if v_inst then
    v_minutes := case when coalesce(v_cat.legendary_catalyst, false) then 1440 when r.required_level >= 7 then 480 when r.required_level >= 4 then 120 else 0 end;
    if v_minutes > 0 and exists (select 1 from public.craft_jobs where character_id = p_character and profession_key = r.profession_key and status = 'running') then
      raise exception 'Your % bench is busy. Collect or cancel that craft first.', v_prof;
    end if;
  end if;

  for ing in select ri.item_id, ri.quantity from public.recipe_ingredients ri where ri.recipe_id = r.id loop
    insert into public.inventory_transactions (character_id, item_id, quantity, reason, source_type, source_id, idempotency_key, created_by)
    values (p_character, ing.item_id, -ing.quantity * p_times, 'Crafting: ' || r.name, 'crafting', r.id::text, format('craft:%s:in:%s', v_key, ing.item_id), auth.uid());
    v_mats := v_mats || jsonb_build_object('item_id', ing.item_id, 'quantity', ing.quantity * p_times);
  end loop;
  if p_catalyst is not null then
    insert into public.inventory_transactions (character_id, item_id, quantity, reason, source_type, source_id, idempotency_key, created_by)
    values (p_character, p_catalyst, -1, 'Catalyst: ' || r.name, 'crafting', r.id::text, format('craft:%s:cat', v_key), auth.uid());
  end if;
  if r.gold_cost > 0 then
    insert into public.ledger_entries (character_id, resource, amount, reason, source_type, source_id, idempotency_key, created_by)
    values (p_character, 'gold', -r.gold_cost * p_times, 'Workshop fee: ' || r.name, 'crafting', r.id::text, format('craft:%s:fee', v_key), auth.uid());
  end if;

  if not v_inst then
    insert into public.inventory_transactions (character_id, item_id, quantity, reason, source_type, source_id, idempotency_key, created_by)
    values (p_character, v_out, r.output_quantity * p_times, 'Crafted: ' || r.name, 'crafting', r.id::text, format('craft:%s:out', v_key), auth.uid());
    v_per := case when v_skill - r.required_level >= 3 then 1 else r.prof_xp end;
    x := public._add_prof_xp(p_character, r.profession_key, v_per * p_times);
    insert into public.crafting_log (character_id, recipe_id, times, xp_gained) values (p_character, r.id, p_times, x.gained);
    select name into v_name from public.items where id = v_out;
    return jsonb_build_object('item', v_name, 'quantity', r.output_quantity * p_times, 'xp_gained', x.gained,
                              'skill', x.new_skill, 'level', x.new_skill, 'leveled_up', x.new_skill > x.old_skill);
  end if;

  v_bonus := least(25, 5 * greatest(0, v_skill - r.required_level)) + coalesce(v_cat.catalyst_bonus, 0);
  insert into public.craft_jobs (character_id, profile_id, recipe_id, profession_key, output_item_id, catalyst_item_id, materials, gold_spent, bonus, legendary, ready_at)
  values (p_character, auth.uid(), r.id, r.profession_key, v_out, p_catalyst, v_mats, r.gold_cost, v_bonus, coalesce(v_cat.legendary_catalyst, false),
          now() + make_interval(mins => v_minutes))
  returning id into v_job;
  if v_minutes = 0 then return public._finish_craft(v_job); end if;
  select name into v_name from public.items where id = v_out;
  return jsonb_build_object('job', v_job, 'item', v_name, 'timed', true, 'ready_at', now() + make_interval(mins => v_minutes));
end $$;

-- Pieces show their recipe: get_auctions gains recipe_by.
drop function if exists public.get_auctions(text);
create or replace function public.get_auctions(p_tab text default 'active')
returns table (id uuid, item_id uuid, item_name text, item_description text, item_type text, rarity text, quantity int,
               start_price int, buy_now_price int, current_bid int, min_next_bid int, bid_count int, status text, final_price int,
               ends_at timestamptz, seller_name text, is_mine boolean, i_am_top boolean,
               instance_id uuid, durability int, max_durability int, properties text[], built_in text, maker_name text, recipe_by text)
language plpgsql security definer set search_path = public
as $$
begin
  perform public.settle_due_auctions();
  return query
  select a.id, i.id, i.name, i.description, i.item_type, coalesce(ins.rarity, i.rarity), a.quantity, a.start_price, a.buy_now_price, a.current_bid,
         case when a.current_bid is null then a.start_price else a.current_bid + greatest(1, ceil(a.current_bid * 0.05)::int) end,
         a.bid_count, a.status, a.final_price, a.ends_at, c.name,
         a.seller_profile_id = auth.uid(), coalesce(a.current_bidder_profile_id = auth.uid(), false),
         a.instance_id, ins.durability, ins.max_durability, ins.properties, i.built_in, ins.maker_name, i.recipe_by
  from public.auctions a
  join public.items i on i.id = a.item_id
  join public.characters c on c.id = a.seller_character_id
  left join public.item_instances ins on ins.id = a.instance_id
  where case when p_tab = 'mine'
             then auth.uid() is not null and (a.seller_profile_id = auth.uid()
                  or exists (select 1 from public.auction_bids b where b.auction_id = a.id and b.bidder_profile_id = auth.uid()))
             else a.status = 'active' end
  order by (a.status = 'active') desc, case when a.status = 'active' then a.ends_at end asc, a.settled_at desc nulls last
  limit 100;
end $$;

-- =============================================================================
-- At the table: gathering spots, harvests and quick crafts
-- =============================================================================
create or replace function public._table_gate(p_reservation uuid)
returns public.reservations language plpgsql stable security definer set search_path = public
as $$
declare v_res public.reservations%rowtype; v_gm uuid;
begin
  select * into v_res from public.reservations where id = p_reservation;
  if not found or v_res.status = 'canceled' then raise exception 'That adventurer is not at this table'; end if;
  select gm_id into v_gm from public.quest_sessions where id = v_res.session_id;
  if not (public.has_role('senior_gm') or (public.is_staff() and v_gm = auth.uid())) then
    raise exception 'Only the assigned Game Master can record this';
  end if;
  return v_res;
end $$;

-- A gathering spot (p_mode spot) or a harvest after a fight (p_mode harvest). p_total is the check the player rolled
-- with their sheet (Craft, Survival, Medicine or Investigation); the gathering bonus and tie bonus are added here.
create or replace function public.gm_gather(p_reservation uuid, p_role text, p_item uuid, p_mode text, p_spot text, p_total int default null, p_nat1 boolean default false)
returns jsonb language plpgsql security definer set search_path = public
as $$
declare v_res public.reservations%rowtype; it public.items%rowtype; v_level int; v_tied boolean; v_dc int; v_total int; v_qty int; v_fight int;
        v_spot text := btrim(coalesce(p_spot, '')); v_xp int; v_name text; v_ok boolean := true;
begin
  v_res := public._table_gate(p_reservation);
  if p_mode not in ('spot', 'harvest') then raise exception 'Choose a gathering spot or a harvest'; end if;
  if length(v_spot) < 2 then raise exception 'Name the spot or the creature'; end if;
  select * into it from public.items where id = p_item and item_type = 'material';
  if not found then raise exception 'Choose a material'; end if;
  if public._rarity_rank(it.rarity) >= 4 then raise exception 'Epic and Legendary materials only drop; they cannot be gathered'; end if;
  if p_mode = 'spot' and it.gathered_by is distinct from p_role then raise exception '% is not gathered by %', it.name, initcap(p_role); end if;
  v_level := public.gathering_level(v_res.character_id, p_role);
  if public._rarity_rank(it.rarity) > public._rarity_rank(public._gather_tier(v_level)) then
    raise exception '% needs % skill % to take %', (select name from public.characters where id = v_res.character_id), initcap(p_role),
                    case when it.rarity = 'rare' then 7 else 4 end, it.name;
  end if;
  v_tied := public._gather_tied(v_res.character_id, p_role);
  select fight_no into v_fight from public.quest_sessions where id = v_res.session_id;
  perform pg_advisory_xact_lock(hashtext('gather:' || v_res.session_id));
  if p_mode = 'spot' then
    if p_total is null then raise exception 'Enter the check the player rolled'; end if;
    if exists (select 1 from public.gather_log where session_id = v_res.session_id and mode = 'spot' and spot = v_spot and character_id = v_res.character_id) then
      raise exception 'One haul per adventurer at each spot';
    end if;
    if (select count(*) from public.gather_log where session_id = v_res.session_id and mode = 'spot' and spot = v_spot) >= 3 then
      raise exception 'That spot has run dry (three hauls)';
    end if;
    v_dc := case it.rarity when 'rare' then 16 when 'uncommon' then 13 else 10 end;
    v_total := p_total + case when v_level >= 7 then 3 when v_level >= 4 then 2 else 1 end + case when v_tied then 2 else 0 end;
    v_ok := v_total >= v_dc;
    v_qty := case when v_ok then 1 + floor(random() * 3)::int + (v_total - v_dc) / 5 else 1 end + case when v_tied then 1 else 0 end;
  else
    if exists (select 1 from public.gather_log where session_id = v_res.session_id and mode = 'harvest' and spot = v_spot) then
      raise exception '% has already been harvested', v_spot;
    end if;
    if exists (select 1 from public.gather_log where session_id = v_res.session_id and mode = 'harvest' and character_id = v_res.character_id and fight_no = v_fight) then
      raise exception 'One harvest per adventurer per fight';
    end if;
    v_qty := 1;
  end if;
  insert into public.inventory_transactions (character_id, item_id, quantity, reason, source_type, source_id, created_by)
  values (v_res.character_id, it.id, v_qty, format('%s at the table: %s', case when p_mode = 'spot' then 'Gathered' else 'Harvested' end, v_spot), 'session', v_res.session_id::text, auth.uid());
  v_xp := round(case public._rarity_rank(it.rarity) when 3 then 20 when 2 then 10 else 5 end * case when v_tied then 1.5 else 1 end);
  insert into public.character_gathering (character_id, role_key, xp) values (v_res.character_id, p_role, least(v_xp, 1500))
  on conflict (character_id, role_key) do update set xp = least(public.character_gathering.xp + v_xp, 1500);
  insert into public.gather_log (session_id, character_id, mode, spot, role_key, item_id, quantity, total, dc, fight_no, created_by)
  values (v_res.session_id, v_res.character_id, p_mode, v_spot, p_role, it.id, v_qty, v_total, v_dc, v_fight, auth.uid());
  select name into v_name from public.characters where id = v_res.character_id;
  return jsonb_build_object('adventurer', v_name, 'item', it.name, 'quantity', v_qty, 'dc', v_dc, 'total', v_total, 'success', v_ok,
                            'noise', p_mode = 'spot' and coalesce(p_nat1, false), 'xp', v_xp, 'tied', v_tied);
end $$;

-- Quick crafts at a Breather ✎. No quality roll, no profession XP, never gear.
create or replace function public.gm_quick_craft(p_reservation uuid, p_kind text, p_total int, p_target uuid default null)
returns jsonb language plpgsql security definer set search_path = public
as $$
declare v_res public.reservations%rowtype; v_prof text; v_dc int; v_total int; v_ok boolean; v_spec boolean; v_result text; v_name text;
        v_uses jsonb := '[]'::jsonb; v_make text; u jsonb; v_have int; ins public.item_instances%rowtype; it public.items%rowtype; v_mat text; v_lost jsonb := '[]'::jsonb;
begin
  v_res := public._table_gate(p_reservation);
  if p_total is null then raise exception 'Enter the Craft check the player rolled'; end if;
  select name into v_name from public.characters where id = v_res.character_id;
  case p_kind
    when 'camp_meal' then
      v_prof := 'cooking'; v_dc := 10; v_make := 'camp-meal';
      select * into it from public.items where id = p_target and item_type = 'material' and slug in ('emberfall-grain', 'fresh-fish', 'river-eel', 'honeycomb', 'blind-cavefish', 'ice-fish', 'kelp', 'glowcap', 'wild-game');
      if not found then raise exception 'Choose the other food material (grain, fish, honey ...)'; end if;
      v_uses := jsonb_build_array(jsonb_build_object('slug', 'wild-game', 'n', case when it.slug = 'wild-game' then 2 else 1 end));
      if it.slug <> 'wild-game' then v_uses := v_uses || jsonb_build_object('slug', it.slug, 'n', 1); end if;
    when 'field_draught' then
      v_prof := 'alchemy'; v_dc := 12; v_make := 'healing-draught';
      v_uses := '[{"slug": "moonpetal", "n": 3}, {"slug": "marsh-water", "n": 1}]';
      v_lost := '[{"slug": "moonpetal", "n": 1}]';
    when 'field_remedy' then
      v_prof := 'alchemy'; v_dc := 12; v_make := 'antidote';
      select * into it from public.items where id = p_target and item_type = 'material' and gathered_by = 'herbalism';
      if not found then raise exception 'Choose the herb (2 of it)'; end if;
      v_uses := jsonb_build_array(jsonb_build_object('slug', it.slug, 'n', 2));
    when 'quick_snare' then
      v_prof := 'leatherworking'; v_dc := 10; v_make := 'snare-kit'; v_uses := '[{"slug": "cured-leather", "n": 1}]';
    when 'hone_edge' then
      v_prof := 'blacksmithing'; v_dc := 10; v_uses := '[{"slug": "coal", "n": 1}]';
    when 'tune_focus' then
      v_prof := 'artificing'; v_dc := 12; v_uses := '[{"slug": "glimmer-dust", "n": 1}]';
    when 'field_repair' then
      select * into ins from public.item_instances where id = p_target and character_id = v_res.character_id and status = 'held' for update;
      if not found then raise exception 'Choose the piece of gear to repair'; end if;
      select * into it from public.items where id = ins.item_id;
      v_prof := coalesce(it.repair_profession, 'blacksmithing');
      if v_prof not in ('blacksmithing', 'leatherworking', 'artificing', 'tailoring') then raise exception 'That piece cannot be field-repaired'; end if;
      if ins.durability >= ins.max_durability then raise exception 'It is already in good repair'; end if;
      if exists (select 1 from public.quick_craft_log where session_id = v_res.session_id and kind = 'field_repair' and target_id = ins.id and success) then
        raise exception 'Each piece can be field-repaired once per session';
      end if;
      v_dc := 12;
      v_mat := case v_prof when 'blacksmithing' then 'iron-ingot' when 'leatherworking' then 'cured-leather' when 'tailoring' then 'linen' else 'glimmer-dust' end;
      v_uses := jsonb_build_array(jsonb_build_object('slug', v_mat, 'n', 1));
    else raise exception 'Unknown quick craft';
  end case;
  v_spec := exists (select 1 from public.character_professions where character_id = v_res.character_id and profession_key = v_prof and specialized);
  v_total := p_total + case when v_spec then 2 else 0 end;
  v_ok := v_total >= v_dc;
  for u in select * from jsonb_array_elements(v_uses) loop
    select coalesce(sum(t.quantity), 0) into v_have from public.inventory_transactions t join public.items i on i.id = t.item_id
     where t.character_id = v_res.character_id and i.slug = u ->> 'slug';
    if v_have < (u ->> 'n')::int then
      raise exception '% needs % % in their Pack (has %)', v_name, u ->> 'n', (select name from public.items where slug = u ->> 'slug'), v_have;
    end if;
  end loop;
  -- Success spends the materials; a failed field draught still loses 1 Moonpetal.
  for u in select * from jsonb_array_elements(case when v_ok then v_uses else v_lost end) loop
    insert into public.inventory_transactions (character_id, item_id, quantity, reason, source_type, source_id, created_by)
    select v_res.character_id, id, -(u ->> 'n')::int, 'Quick craft at the table', 'session', v_res.session_id::text, auth.uid() from public.items where slug = u ->> 'slug';
  end loop;
  if v_ok then
    if v_make is not null then
      insert into public.inventory_transactions (character_id, item_id, quantity, reason, source_type, source_id, created_by)
      select v_res.character_id, id, 1, 'Quick craft at the table', 'session', v_res.session_id::text, auth.uid() from public.items where slug = v_make;
      v_result := 'Made 1 ' || (select name from public.items where slug = v_make);
    elsif p_kind = 'field_repair' then
      update public.item_instances set durability = least(max_durability, greatest(durability, 0) + case when v_total >= 17 then 2 else 1 end), updated_at = now()
       where id = ins.id returning durability into v_have;
      v_result := format('%s repaired to %s/%s', it.name, v_have, ins.max_durability);
    elsif p_kind = 'hone_edge' then v_result := 'One ally weapon deals +1 damage for the next fight';
    else v_result := 'One ally has Edge on their first spell attack in the next fight';
    end if;
  else
    v_result := case when p_kind = 'field_draught' then 'Failed: 1 Moonpetal lost' else 'Failed: nothing used' end;
  end if;
  insert into public.quick_craft_log (session_id, character_id, kind, total, success, target_id, result, created_by)
  values (v_res.session_id, v_res.character_id, p_kind, v_total, v_ok, case when p_kind = 'field_repair' then ins.id end, v_result, auth.uid());
  return jsonb_build_object('adventurer', v_name, 'success', v_ok, 'total', v_total, 'dc', v_dc, 'specialist', v_spec, 'result', v_result);
end $$;

-- =============================================================================
-- Grants
-- =============================================================================
do $$
declare f text;
begin
  foreach f in array array['_knows_recipe(uuid)', '_may_make(uuid, public.recipes)', '_dice_avg(int, int, int)',
                           '_invention_budget(text, int, uuid, text, jsonb, jsonb)', '_effect_text(text, text, jsonb)', '_table_gate(uuid)'] loop
    execute format('revoke all on function public.%s from public, anon, authenticated', f);
  end loop;
  foreach f in array array['propose_invention(uuid, text, text, text, int, uuid, text, jsonb, jsonb, text, boolean)', 'invention_trial(uuid)',
                           'withdraw_invention(uuid)', 'review_invention(uuid, boolean, text, text)', 'set_recipe_sharing(uuid, text, int)',
                           'learn_licence(uuid, uuid)', 'craft(uuid, uuid, int, uuid, uuid)', 'get_auctions(text)',
                           'gm_gather(uuid, text, uuid, text, text, int, boolean)', 'gm_quick_craft(uuid, text, int, uuid)'] loop
    execute format('revoke execute on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end $$;
grant execute on function public.get_auctions(text) to anon;
grant execute on function public.get_licences() to anon, authenticated;
-- RLS policies call _knows_recipe as the reader.
grant execute on function public._knows_recipe(uuid) to anon, authenticated;
