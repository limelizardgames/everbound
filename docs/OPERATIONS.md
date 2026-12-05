# Operations handbook

## Running a session (Game Master)

1. **Command Center → Session Manager → Schedule a session.** This creates the bookable instance and a private party room in the Tavern.
2. At the table, open the session on a tablet. The **Roster** shows each adventurer's level, rank, seat and payment. Use **Live character sheets** for approved sheets and the roster HP and condition fields for older characters.
3. **End session → results & rewards**: tick attendance, enter XP, gold and renown, choose loot and achievements, and write a spoiler-safe recap. Optionally add world consequences (flag ± changes, location status changes, a Chronicle story).
4. **Submit for approval.** A Senior GM or admin reviews and clicks **Approve & publish**. Everything is applied in one database transaction: ledgers, inventory, attendance, rank-ups, quest completions, world flags, location changes, Chronicle post, and raid evaluation.

Safeguards built into the database:
- No one can approve rewards for their own character. The other founder approves.
- Approval runs once. Re-submitting or double-clicking cannot pay out twice (idempotency keys).
- If two tables change the same location, the second change is parked under **World Editor → Conflicting updates** for an admin to decide.
- Rewards outside sane per-session limits are rejected.

### The GM Table (run the night from one screen)

Open **GM Table** in the portal menu, or **Open the GM Table** on a session. Its tabs are Party, Story, Foes, Contracts, Loot & notes, Gather & craft, Co-GM and Search, and a quick-search box stays at the top.

- **Party.** Check people in as they sit down. Once anyone is checked in, **Start session** gives live sheets only to checked-in adventurers, so no-shows don't clutter the table. For a **walk-in**, search by adventurer name, player name or Guild Card number and select **Check in**: they get a pay-at-table seat (take payment in store) and, if play has started, a live sheet straight away. Walk-ins need a claimed Guild Card and a character; an adventurer without an approved sheet is tracked on paper. Below the check-in list are party cards (HP, Guard, Move, Initiative, Passive, the six attributes, Ability DC, Recovery and the Ability Bar) and the usual live sheets.
- **Story.** Pick the quest script (it defaults to the quest's own script when there is one). Scenes show their time, what to read out and what to watch for. Tick each scene when it's done; the next one opens and is marked **Up next**. Foes a scene calls for appear as chips: open the stat block or select **Add to fight**. The quest's GM secrets sit at the top.
- **Foes.** One initiative list for foes and the party, highest first. Adding foes rolls their initiative once per group (d20 + the creature's bonus); **Roll for the party** does the same from each sheet's initiative, or type the players' own rolls. Use − and + with an amount for damage and healing. A foe at 0 HP is marked defeated. Toggle conditions, add a short note, then use **Clear defeated** between fights. Add foes from the bestiary or as a custom foe for anything improvised. Foes are saved to the session, so a second device sees the same fight.
- **Loot & notes.** One panel per adventurer at the table. Give gold (a negative amount takes gold they have), any item with a quantity, and a journal note. **It's paid at once**: their purse, Pack and journal update straight away, with no approval step (owner, 2026-12-05). Every award is listed under **Given this session**; **Undo** takes gold or an item back if they still have it. You can't give loot to your own character. XP, renown and achievements are still set when you submit the results, and paid on approval. Each panel also shows the player's own notes.
- **Search.** Type anything: a condition, a creature, an NPC, an item, a class or lineage ability, a rule section or a quest scene. Filter by kind and open a result to read it in full. Creatures open with their stat block and an **Add to the fight** button.

**Player notes.** Players keep their own notes on any session they booked: under **My notes** on **My Bookings**, and on their character page during a live session. Only the player and that session's GM (or a Senior GM) can read them. They show on the GM Table's Loot & notes tab and on the session page under **Players' notes**.

The reference behind Story and Search is built from the rulebooks, the GM screen, the bestiary cards, the shop lists and the quest scripts by `presentation/tools/gm/build_gm_reference.py`. When those documents change, rerun it and push; the `gm-reference` Edge Function redeploys with the new text. Only Guild staff can load it.

## Character sheets and approvals

1. Open **Command Center → Character Approvals**. The newest requests appear first. Filter by request type and select an adventurer.
2. Read the before-and-after changes, check the rendered sheet, and look for rules-engine to-dos. For a first submission, review the full sheet as there is no earlier build to compare.
3. Select **Approve** to run the server check and make the sheet official. To return it, explain what the player should fix and select **Reject**. Players see the decision and your note under **My character → Character requests**.
4. Use this queue for new sheets, older-character rebuilds, level-ups, gear or skill changes and backstory amendments. Player notes stay editable from the portal at any time.

### Running live play

- From **Session Manager**, open the session and select **Start session** in **Live character sheets**. Confirmed and attended seats with official sheets start at full HP. If another seat confirms during play, select **Add newly confirmed sheets** to add it without resetting the other sheets.
- Use the compact cards or **Show full sheet** to mark HP, ability uses, conditions, Last Breath and Recovery. Use the **Lingering wound** field to record a wound that carries until the next check-in.
- **Players can mark their own** starts off. Switch it on to let players mark their own live sheet from **My character**. The GM still handles lingering wounds.
- Select **End fight** to clear fight-only marks and wake stable Downed adventurers at 1 HP. For a breather, enter the Recovery Dice spent and total healing rolled, then select **Record breather**. The card shows how many dice and breathers have been used.
- Record consumed inventory items with **Use** in the roster pack. Select **End session** to close the live sheets. Play marks reset for the next session. Record attendance, rewards and the recap below in **Results & rewards**, and submit them for the existing Senior GM approval.

### Granting a portrait repaint

In **Character Approvals → Grant portrait**, find the approved adventurer, write the cosmetic they earned, and select **Grant repaint**. The grant gives them three attempts. They open **My character → Use a portrait grant**, paint and choose the portrait to keep. The daily account limit and the shared monthly budget still apply.

### Staff rollout test and cleanup

1. Keep **Settings & Orders → Character builder → Builder access** on **Staff only**. After the owner applies the additive character builder migration and Claude deploys the site and the Edge Functions, use an existing staff account, a character named exactly `TEST`, and a session with venue exactly `TEST`.
2. Submit a sheet, review its diff and approve it. Check the updated official sheet and print view. Try notes, a request withdrawal and a rejection with a note. If testing a repaint, grant it on the test character and verify that the player can select the generated portrait.
3. Open the **GM Table** for the test session and check in the test character (try it as a walk-in too). Add a foe, damage it and clear it, tick a scene, and search for a rule. Start live play, mark a few fields, check that another view updates, and verify that a player cannot mark until the GM enables the switch. Test a breather, End fight and End session. Leave real bookings and rewards alone.
4. Confirm the test names and venue, then run [the test cleanup SQL](../supabase/undo/cleanup_test_character.sql) in the Supabase SQL Editor. Confirm the test rows are gone. If a portrait was generated, remove only the recorded test image paths from the portraits bucket, since database cleanup does not remove Storage objects.
5. The owner can change **Builder access** to **Everyone** after the staff test passes. The same settings panel controls daily portrait attempts and the site-wide monthly spending budget.

## Fixing mistakes

Ledgers are append-only. To correct gold, renown or XP, use **Players & Moderation → Correct** with a reason. That records a new +/− entry, and the audit log records who did it.

## Raids

Raids watch a world flag. The seeded *Crimson Wyrm* unlocks automatically when `ancient_sigils` reaches 5: the Raid Center changes, a Chronicle proclamation is published, and every player is notified. Then use **Raid Controller** to open registration, run the raid and resolve it. **Emergency pause** stops automatic transitions, and admins can override the state (logged).

## Age policy

- **Minimum age** to create an account: Command Center → Settings & Orders → *Minimum age to join* (default **13**). Raising it affects new sign-ups only.
- **Under 18:** sign-up requires the player to confirm a parent or guardian's permission. Only birth month and year are stored.
- **Age-rated quests:** in the Quest Creator, set *Age rating* to **15+** on mature quests (there are no 18+ quests). Booking is refused for younger players, or for anyone who hasn't added their birth month and year (they can add it once in Settings; after that only an admin can change it).
- **Playing adult for ages 15–17:** a 15–17-year-old may play a 15+ quest only if a playing adult is booked into the same session: their parent or guardian, or an adult the guardian has named in writing. *The website doesn't check this yet*: the Guild Master confirms it at check-in.
- Content advisories on each quest tell players and guardians what to expect.

## Guild Errands & Professions

Players do mini-quests from home: **expeditions** (send your adventurer away for a few hours, then collect materials) and **riddles** (lore questions answered from the Chronicle, quest pages and atlas; checked on the server). Errands pay **materials and at most 50 gold, never XP or renown**.

Materials feed five **professions** (Blacksmithing, Alchemy, Leatherworking, Cooking, Artificing). Each adventurer learns up to two; crafting raises that profession's skill (1–10), separate from character level. Recipes 3+ levels below your skill give almost no skill, so players move on to harder recipes.

- **Post errands / recipes:** Command Center → *Errands & Crafting* (Senior GM). Hide or publish any errand or recipe there.
- **At the table:** in Session Manager, each adventurer on the roster has a *Pack*. Click *Use* on a potion or ration to spend it; this is logged in their inventory.
- **Settings** (`admin_settings`): `expedition_slots` (2), `errand_daily_cap` (8 rewards per 24h), `riddle_attempts_per_day` (5), `profession_slots` (2).
- **New items** for recipes: add a row in Supabase → Table Editor → `items`, then it appears in the recipe form.
- Item descriptions starting "Table effect:" are suggestions for the GM; the rules engine does not enforce them.

## The Auction Hall

Players at Rank E and above can auction tradeable items to each other for gold. Items go into escrow when listed; a bid's gold is held and returned automatically when outbid. Finished auctions settle the next time anyone opens the Auction Hall.

- **Remove a listing:** any Game Master sees a *GM: remove listing* button on each auction. The bid is refunded, the item returns to the seller, and it is written to the audit log.
- **Settings** (Supabase → Table Editor → `admin_settings`): `auction_min_rank` (default `"E"`), `auction_listing_fee` (2 gold), `auction_fee_percent` (5), `auction_max_price` (5000).
- **Bound items:** story artifacts, keys and trophies cannot be sold. To change one item, set `is_tradeable` (and optionally `max_auction_price`) on its row in `items`.

## Allegiances & party-vs-party (PvP)

Every adventurer starts in **The Adventurers Guild**. From guild rank `allegiance_min_rank` (default **D**) they can pledge to another allegiance on **Portal → Allegiance**: **The Sleeper's Hand** (this season's rival faction; defends in two-sided raids) or **The Free Companies** (choose a side at raid sign-up). Changing again is blocked for `allegiance_cooldown_days` (default **90**), and nobody can switch sides while signed up for a raid or a PvP quest. Both settings are in **Settings & Orders**.

- **PvP is opt-in** per adventurer (Portal → Allegiance). It can be turned off at any time unless they are signed up for a PvP quest or two-sided raid.
- **PvP quests:** in the Quest Creator set *Party vs party* to **Skirmish** (rival parties clash) or **Contested** (rival parties race for an objective). Only opted-in adventurers can book them, and the Quest Board shows a ⚔ PvP tag. Split the table by allegiance at session zero.
- **Two-sided raids:** in the Raid Controller tick *Two-sided raid*. Registration then requires PvP, records each adventurer's side (Sleeper's Hand → defenders, Guild → raiders, Free Companies choose), and the Raid Center shows the count per side. The seeded Crimson Wyrm is two-sided.
- **Corrections:** administrators can set any adventurer's allegiance from **Players & Moderation** (reason required, ignores rank and cooldown, written to the Audit Log).
- **Rename allegiances** (name, motto, description, colour) in **Command Center → Names & Lore** (administrators). Members stay in place. To add a new faction, insert a row in the `factions` table with a `slug` and `raid_side`.
- Faction names are working names: check them in the trademark review along with "Everbound".

## Names & Lore

**Command Center → Names & Lore** (administrators) edits the allegiance names and the wording of **The Ten Oaths** (each oath and its plain-language meaning). Both show on the site immediately. *Restore original wording* puts the oaths back. The saved oaths live in `admin_settings.guild_oaths`.

## Moderation

**Who can do what** (Command Center → Players & Moderation):

| Action | Who |
| --- | --- |
| Remove chat messages, resolve reports, mute (1 hour – 1 week) | Game Master and up |
| Suspend (lifts automatically) | Administrators, any length. Game Masters up to `gm_max_suspension_days` (default **0** = not yet; raise it in Settings & Orders when GMs are ready) |
| Ban (permanent), optionally retiring the guild card | Administrators |
| Restrict an administrator | Owner only |
| Lift a restriction early | Any administrator, or whoever issued it |

Every suspension and ban needs a reason, which the player sees in their portal and in a notification. Nobody can restrict themselves, and everything is written to the Audit Log.

**Bookings during a suspension:** sessions that start *after* the suspension ends are kept. Sessions *during* it are flagged, and the player must reschedule (to a later session of the same or lower price) or cancel within `suspension_response_hours` (default 72) or before the session starts, whichever is sooner. Untouched bookings are canceled as **forfeited** (no refund). For bans, bookings can only be canceled. The roster shows a warning on flagged bookings.

**Appeals:** a restricted player can send one appeal per restriction from their portal. Administrators see it under *Open appeals*. The person who issued the restriction cannot decide its appeal (except the owner). Granting the appeal lifts the restriction; either way the player sees your response.

**Suggested ladder** (publish it as your code of conduct): warning → chat mute → suspension (1–4 weeks) → ban. Skip straight to suspension or ban for harassment, threats or anything affecting a minor's safety; for players aged 13–17, contact a parent or guardian at the suspension stage. Agree bans between both founders.

Tavern messages are filtered for email addresses and phone numbers and rate-limited. Private messaging is intentionally not built.

## Scheduled maintenance (Supabase → Database → Cron)

Enable the `pg_cron` extension, then:

```sql
-- Purge Tavern messages older than the retention setting (default 180 days), nightly at 4am UTC.
select cron.schedule('purge-tavern', '0 4 * * *', $$select public.purge_old_messages()$$);
```

## Backups and restore

- **Automatic**: Supabase Pro ($25/mo) keeps daily backups for 7 days, and Point-in-Time Recovery is an add-on. The free tier has **no automatic backups**, so upgrade before real players' progress matters.
- **Manual**: run this weekly and keep the file somewhere safe.

  ```bash
  pg_dump "postgresql://postgres:PASSWORD@db.YOUR-PROJECT.supabase.co:5432/postgres" \
    --schema=public --schema=auth --no-owner -Fc -f everbound-$(date +%F).dump
  ```

- **Restore test** (do this once before launch): create a scratch Supabase project, then

  ```bash
  pg_restore --no-owner --clean -d "postgresql://postgres:PASSWORD@db.SCRATCH.supabase.co:5432/postgres" everbound-YYYY-MM-DD.dump
  ```

  Sign in on a local build (`npm run dev`) pointed at the scratch project and confirm characters, ledgers and cards look right.

## Investigating problems

- **Audit Log** (admins): every reward approval, card change, role change, raid override and correction.
- **World Editor → World history**: every world-state change, with source session and GM.
- Supabase → **Logs** for API and auth errors. GitHub → **Actions** for failed deploys. Consider adding browser error monitoring (e.g. Sentry) before public launch.
