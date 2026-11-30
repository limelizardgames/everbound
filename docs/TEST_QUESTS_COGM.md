# Test quests: try the Co-GM, Gather & craft, and Reopen

Three short test runs, each 15–30 minutes, built on quests that are already on the site. Run them in order on
the live site. Use **your own account as GM and your own characters** as the party. Don't make new accounts.

## Before you start
1. In Supabase, SQL Editor, choose **Run without RLS** and run these files in order:
   1. `Everbound_Crafting2_Part1_Database.txt`
   2. `Everbound_Crafting2_Part2_Content.txt`
   3. `Everbound_CoGM_Database.txt`
   4. `Everbound_Session_Reopen_Database.txt`
2. Tell Claude "push". This puts the site and the `cogm` function live.
3. Supabase, Edge Functions, Secrets: `OPENAI_API_KEY` must be there. Never put it in the repo.
4. **GM, Sessions:** make one session for **The Missing Caravan**.
   - Start it now. Put yourself as GM and use any table label, for example "TEST".
5. Open **GM Table** for that session.
   - **Walk-ins:** check in one or two of your own characters.
   - **Script:** choose **The Missing Caravan**.
   - Press **Start session** on the live sheets.

Every Co-GM answer costs a fraction of a cent. The line beside the **Co-GM** heading shows this month's spend and how many questions you've asked tonight. Each answer shows its own cost underneath.

---

## Test 1 · "The Long Way Round" (off the script)
**Quest:** The Missing Caravan, between *Bryn's contract* and *Burned bridge*.

**The setup.** The party skips the bridge and heads for a farmstead they spotted off the Ashen Road. They want
to buy a cart horse and ask about the caravan.

Try these on the **Co-GM** tab:

| Button | Type after it | What a good answer looks like |
|---|---|---|
| **Off the script** | "…stop at a farmstead off the Ashen Road to buy a horse and ask about the caravan." | A farmer and their mood. One clue that points back to the burned bridge or the toll house. No new main plot. |
| **Fill the scene** | "…the farmstead yard at dusk." | Three sentences, plus one thing to find (for example fresh wheel ruts). |
| **NPC reaction** | "The farmer is asked whether the toll-house men pay for their grain." | A Presence or Insight check with a DC, and what each result gives. |
| **Rules call** | "Can a character Help another's Persuasion roll if they only speak through gestures?" | Cites the Help rule from the core rules. Short. |
| **Think harder** (once) | "Give me a way to steer them back to the toll house that doesn't feel forced." | A slower, longer answer. The counter goes from 15 to 14. |

**Check:**
- The answers use this session's quest and party, not a generic fantasy setting.
- A ruling never invents a new rule or dice that Everbound doesn't use.
- The month's spend rises by well under $0.05 for the whole test.

---

## Test 2 · "Sticky Fingers" (NPC memory)
**Quest:** the same session, at the toll house, or back at the guild.

**The setup.** One of your characters pockets Quartermaster Bram's spare lantern while the others talk.
A second character pays Bram for rope and tips generously.

1. **Session notes:** on the **Run Session** page (link at the top of the GM Table), write the theft and the tip in a line each, using character names, and save.
2. **NPC reaction:** "Bram notices the missing lantern later that evening. What does he do next time he sees
   [character]?"
3. Under the answer, the Co-GM should suggest a memory. Check the NPC, the character, the attitude
   (hostile or wary) and the importance. Tap **Save**.
4. Press **Find tonight's NPC memories** (the Wrap-up panel). It reads the Session notes and lists both interactions. Save the tip as **friendly / Minor**.
5. Look at the **What NPCs remember** panel. Both memories show under Bram.
6. **The real test:**
   1. Make a second short session (any quest). Check the same character in.
   2. Open the Co-GM tab. **What NPCs remember** shows Bram's memories straight away, with no AI call.
   3. Ask: "The party walks into the guild stores. How does Bram greet them?" He should treat the thief and the
      tipper differently.
7. When you're done, press **Forget** on the test memories so they don't follow your characters into the beta.

---

## Test 3 · "Moonpetal and Mud" (gather, craft, end, reopen)
**Quest:** Herbs for the Apothecary (Mother Wren). Use a new session, or stay in the Caravan one.

1. **Gather & craft** tab, **Gathering**:
   1. Pick a character, **Herbalism**, **Gathering spot**, type a spot name ("Silverfen edge") and pick
      Moonpetal, then **Gather**.
   2. Try once with a typed total of 9 (below DC 10, so nothing) and once with 14.
   3. Check the character's **Inventory**. The material is there.
2. **Harvest:** switch to **Harvest**. Type the creature (for example "Bog leech 1"), pick **Skinning** and a
   material, then **Harvest**. A second harvest of the same creature, or a second harvest by the same adventurer
   in the same fight, should be refused.
3. **Quick craft:** craft **Camp Meal** for one character. The materials leave their Pack and the meal appears.
   The site doesn't count "one per Breather"; that limit is yours to keep at the table.
4. Ask the Co-GM: "Mother Wren offers to pay in remedies instead of gold. What would be fair at rank F?"
5. **End by mistake:** on the live sheets, press **End session**. The header says "Session closed".
   - GM, Sessions and the Command Center now say **played · results due** instead of "in progress".
6. **Reopen:** press **Reopen session** and confirm.
   - The live sheets come back with the same HP and marks.
   - The label goes back to "in progress".
7. Reopen also works after **Submit results**. The results go back to draft.
   - It stops once a Senior GM **approves** the results, because rewards have been paid by then.

---

## Clean up
- **GM, Session:** set each test session's status to **canceled**. Don't submit or approve results for a test.
  Approving pays real gold, renown and XP to your characters.
- **Forget** the test NPC memories (Test 2, step 7).
- Gathered materials and quick crafts stay in your own characters' inventories. Leave them, or ask Claude for a
  ledger correction if you want them gone before the beta.

## Tell Claude
- Any answer that broke a rule, or forgot the party or quest. Note its cost line.
- Anything slow (the Co-GM should answer in a few seconds; Think harder takes longer).
- The month's spend at the end of all three tests.
