import Link from "next/link";
import { CTA, PageHeader, RankLadder } from "@/components/ui";
import { GuildOaths } from "@/components/GuildOaths";

export const metadata = { title: "How It Works" };

export default function HowItWorks() {
  return (
    <div className="container-eb py-12">
      <PageHeader eyebrow="The Guild handbook" title="How Everbound works">
        A persistent tabletop adventure you can join on your schedule. Your progress belongs to you, and the world keeps moving whether you are at the table or not.
      </PageHeader>

      <div className="grid gap-6 lg:grid-cols-2">
        <Section n="1" title="Obtain your guild card">
          Every adventurer receives a physical guild card with a unique member number and QR code. Scan it with your phone, create an account, and the card is bound to you —
          once, and only to you. Lost it? A Guild Master can retire it and issue a replacement without touching your progress. Scanning a card never signs anyone in; it
          shows a verified public profile.
        </Section>
        <Section n="2" title="Register your adventurer">
          Sign in and open <Link className="link" href="/portal/character/">My character</Link> to get started. The character builder guides you through lineage,
          class, attributes, starting gear and story. Submit your choices for Guild Master approval when the builder is open to players.
        </Section>
        <Section n="3" title="Accept quests">
          The Quest Board lists hosted adventures at our partner game store. Reserve a seat, join a waitlist if the table is full, and see every upcoming booking on your
          dashboard. Each quest is about three hours.
        </Section>
        <Section n="4" title="Play, earn, return">
          After the session, your Guild Master records what happened. XP, gold, loot and renown are added to your permanent record, and you can reread the adventure in
          your journal.
        </Section>
        <Section n="5" title="Come and go freely">
          You don&apos;t have to attend every week. Miss three weeks and there will still be quests for you. Other parties keep the world moving in the meantime — and
          your past choices still matter.
        </Section>
        <Section n="6" title="Change the world">
          Quest outcomes update the shared world: roads reopen, villages fall, merchants restock, and sealed raids awaken. The Everbound Chronicle reports it all.
        </Section>
        <Section n="7" title="Between sessions: errands and crafting">
          Send your adventurer on timed expeditions and solve the Guild&apos;s lore riddles from home to gather materials and a little gold. Every adventurer can
          dabble in all seven crafts; specialize in two and travel to the masters to go further. Craft gear and potions to bring to the table or sell in the
          Auction Hall. Errands never grant XP or renown, so rank is always earned at the table.
        </Section>
      </div>

      <section id="crafting" className="panel mt-6 scroll-mt-24">
        <p className="eyebrow">Crafting and gathering</p>
        <h2 className="heading mt-1 text-xl">How crafting works</h2>
        <ul className="muted mt-3 grid gap-2 text-sm leading-relaxed md:grid-cols-2">
          <li>◆ <strong className="text-parchment">Seven professions:</strong> Blacksmithing, Leatherworking, Tailoring, Alchemy, Cooking, Artificing and Runescribing. Anyone can craft Novice recipes and reach skill 3 in all of them.</li>
          <li>◆ <strong className="text-parchment">Two specializations:</strong> only these go past skill 3, up to 10. XP you earn at the cap is banked, so nothing is wasted.</li>
          <li>◆ <strong className="text-parchment">Masters across Caldreth:</strong> skill 4 needs a Journeyman master&apos;s mark and skill 7 a master of the craft. Earn a mark at the table or by a journey on the website; each master teaches a signature recipe.</li>
          <li>◆ <strong className="text-parchment">Changing your mind:</strong> swap a specialization through a Journeyman master of the new craft, once free each season and then once per 90 days. The old one sleeps at skill 3 and keeps its progress.</li>
          <li>◆ <strong className="text-parchment">Gathering for everyone:</strong> Mining, Herbalism, Skinning, Fishing and Salvaging rise with every expedition. Skill 1–3 takes Common materials, 4–6 Uncommon, 7–10 Rare. A role tied to a specialization gives +1 of every material.</li>
          <li>◆ <strong className="text-parchment">Every piece of gear is its own:</strong> forging rolls d100 + your skill bonus + any essence, and the total sets its rarity, durability and properties. Novice recipes reach Rare, Journeyman and Master reach Epic, and only a Legendary catalyst makes a Legendary.</li>
          <li>◆ <strong className="text-parchment">Time:</strong> potions, food, parts and Novice gear are instant. Journeyman gear takes 2 hours and Master gear 8; one timed craft per profession at a time.</li>
          <li>◆ <strong className="text-parchment">Invent your own recipes:</strong> from skill 4, propose a recipe in the Workshop. The site checks it against the written budget, you make a trial craft, and a Senior GM checks the name and wording. The recipe is yours: keep it, give it away or sell licences in the Auction Hall, and every item made from it says Recipe by you.</li>
          <li>◆ <strong className="text-parchment">Push the forge, salvage, repair:</strong> reroll a fresh piece at +10 (it can be ruined on a 1–15), break Uncommon to Epic gear into essences, and repair at the Guild Hall or at your own bench.</li>
        </ul>
        <p className="mt-4"><Link className="btn-ghost btn-sm" href="/portal/workshop/">Open the Workshop ▸</Link></p>
      </section>

      <section id="character-sheets" className="panel mt-6">
        <h2 className="heading text-2xl">Build, print and play</h2>
        <ol className="muted mt-3 list-decimal space-y-3 pl-5 text-sm leading-relaxed">
          <li>Once the builder is open to players, anyone can build a character and print a draft. Sign in to save across devices, request a portrait or submit your sheet for review.</li>
          <li>Check <Link className="link" href="/portal/character/">My character</Link> for your request status and any message from your GM. You can withdraw a pending request there. After approval, use <strong>Print official sheet</strong> for a four-page Letter copy (pages 3 and 4 track your crafts and recipes, and fill in from the Workshop).</li>
          <li>Use <strong>Request a change</strong>, <strong>Request a level-up</strong> or <strong>Request a backstory amendment</strong> to propose an update to your official sheet. You can save your personal notes any time. If you see <strong>Rebuild needed</strong>, open the builder to bring your older character up to the current rules.</li>
          <li>At the table, open <strong>Live session</strong> in My character. You can see the GM&apos;s marks as they happen. Your GM can let you mark your own sheet for that session. Your next session starts with fresh HP, ability uses and Recovery Dice.</li>
          <li>You can generate up to three portraits per day by default while building. After approval, ask your GM about earned cosmetic repaints. If you receive a grant, open <strong>Use a portrait grant</strong> to paint and choose a replacement.</li>
        </ol>
      </section>

      <div className="divider-ornament" aria-hidden>✦</div>

      <div className="grid gap-6">
        <div className="panel sm:p-8">
          <h2 className="heading text-2xl">Guild ranks</h2>
          <p className="muted mt-1 text-sm">Rank reflects service to the Guild and is separate from character level. Higher ranks unlock elite quests and upgraded physical cards.</p>
          <div className="mt-6"><RankLadder /></div>
        </div>
        <div className="panel">
          <h2 className="heading text-2xl">Three kinds of progress</h2>
          <table className="table-eb mt-4">
            <thead><tr><th>Resource</th><th>Earned through</th><th>Used for</th></tr></thead>
            <tbody>
              <tr><td className="font-semibold text-gold-light">Gold</td><td>Quests, treasure</td><td>In-world gear at the Arcane Exchange</td></tr>
              <tr><td className="font-semibold text-gold-light">Renown</td><td>Guild achievements</td><td>Rank and recognition</td></tr>
              <tr><td className="font-semibold text-gold-light">XP</td><td>Adventuring</td><td>Character level</td></tr>
            </tbody>
          </table>
          <p className="muted mt-4 text-sm">Gold can never be bought with real money. Store purchases are physical or cosmetic and never give a gameplay advantage.</p>
        </div>
      </div>

      <GuildOaths className="mt-10" />
      <p className="muted mt-3 text-center text-sm">The full rules are in the <Link className="link" href="/conduct/">Code of Conduct</Link>.</p>

      <div className="mt-10 text-center">
        <CTA href="/join/">Join the Guild</CTA>
      </div>
    </div>
  );
}

function Section({ n, title, children }: { n: string; title: string; children: React.ReactNode }) {
  return (
    <section className="reveal panel">
      <p className="eyebrow">Step {n}</p>
      <h2 className="heading mt-1 text-xl">{title}</h2>
      <p className="muted mt-2 text-sm leading-relaxed">{children}</p>
    </section>
  );
}
