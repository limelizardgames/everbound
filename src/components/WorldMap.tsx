import Link from "next/link";
import type { Location } from "@/lib/types";
import { BASE_PATH } from "@/lib/env";
import { WORLD_REGIONS, WORLD_VIEWBOX } from "@/lib/worldGeo";

const DOT: Record<string, string> = {
  peaceful: "#4ADE80", threatened: "#F0D79A", besieged: "#FF7A5C", destroyed: "#E0533D", rebuilding: "#46BDD6", unknown: "#9aa3b5",
};
const FRONTIER = new Set(["sunscour", "galeward"]);
const UNDERDEEP = "The Underdeep";

/**
 * The realm of Caldreth. Terrain art (public/world/map-terrain.webp) is drawn by presentation/world/draw_map.py.
 * Regions stay under fog until a location in them is discovered; pins are live data from `locations`.
 * Staff also see undiscovered places, drawn faded and dashed ("hidden from players").
 */
export function WorldMap({ locations }: { locations: Location[] }) {
  const known = new Set(locations.filter((l) => l.is_discovered).map((l) => l.region));
  const showUnderdeep = locations.some((l) => l.region === UNDERDEEP);
  const { w, h } = WORLD_VIEWBOX;
  return (
    <div className="relative aspect-[16/9] w-full overflow-hidden rounded-md border border-gold/40 bg-midnight-950 shadow-[0_30px_60px_-30px_rgba(0,0,0,.9),inset_0_0_0_6px_rgba(7,11,20,.9),inset_0_0_0_7px_rgba(212,170,90,.25)]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`${BASE_PATH}/world/map-terrain.webp`} alt="" className="absolute inset-0 h-full w-full select-none object-cover" draggable={false} />
      <svg viewBox={`0 0 ${w} ${h}`} className="absolute inset-0 h-full w-full" aria-hidden>
        <defs>
          <pattern id="wm-fog" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)">
            <line x1="0" y1="0" x2="0" y2="9" stroke="#D4AA5A" strokeOpacity=".16" strokeWidth="1.2" />
          </pattern>
        </defs>
        {WORLD_REGIONS.map((r) => {
          const fogged = FRONTIER.has(r.id) || !known.has(r.name);
          const [lx, ly] = [(r.label[0] / 100) * w, (r.label[1] / 100) * h];
          return (
            <g key={r.id}>
              {fogged && (
                <>
                  <path d={r.path} fill="#070b14" fillOpacity=".78" />
                  <path d={r.path} fill="url(#wm-fog)" />
                </>
              )}
              <text x={lx} y={ly} textAnchor={r.id === "galeward" ? "start" : "middle"} fontFamily="Cinzel, Georgia, serif" fontWeight={600}
                fontSize={FRONTIER.has(r.id) || r.id === "crimson-peaks" ? 14 : 20} letterSpacing={fogged ? 3 : r.spacing}
                fill={fogged ? "#9aa3b5" : "#EBD39A"} fillOpacity={fogged ? 0.55 : 0.85} style={{ paintOrder: "stroke" }} stroke="#070b14" strokeWidth={5} strokeOpacity={0.8}>
                {fogged ? (r.id === "crimson-peaks" ? "HERE BE WYRMS" : "UNCHARTED") : r.name.toUpperCase()}
              </text>
            </g>
          );
        })}
        {showUnderdeep && (
          <g>
            <rect x={0.866 * w} y={0.252 * h} width={0.128 * w} height={0.216 * h} rx="6" fill="#070b14" fillOpacity=".92" stroke="#D4AA5A" strokeOpacity=".7" />
            <text x={0.93 * w} y={0.252 * h + 18} textAnchor="middle" fontFamily="Cinzel, Georgia, serif" fontSize="10.5" fontWeight={700} letterSpacing="1.5" fill="#EBD39A">BENEATH THE GREYRIDGE</text>
          </g>
        )}
      </svg>
      <svg aria-hidden viewBox="-60 -60 120 120" className="absolute right-3 top-3 h-12 w-12 text-gold/50 sm:h-16 sm:w-16" fill="none" stroke="currentColor">
        <circle r="40" /><circle r="31" strokeDasharray="2 3" />
        <path d="M0 -52 L7 -7 L0 0 L-7 -7 Z" fill="currentColor" /><path d="M0 52 L7 7 L0 0 L-7 7 Z" /><path d="M-52 0 L-7 -7 L0 0 L-7 7 Z" /><path d="M52 0 L7 -7 L0 0 L7 7 Z" />
      </svg>
      {locations.map((l) => {
        const hidden = !l.is_discovered;
        return (
          <Link key={l.id} href={`/place/?s=${l.slug}`} className="group absolute z-10 -translate-x-1/2 -translate-y-1/2 focus:outline-none"
            style={{ left: `${l.map_x}%`, top: `${l.map_y}%` }} aria-label={`${l.name} — ${hidden ? "hidden from players" : l.status}`}>
            <span className="relative flex h-5 w-5 items-center justify-center">
              {!hidden && (l.status === "threatened" || l.status === "besieged") && <span className="absolute inset-0 animate-ping rounded-full opacity-40" style={{ background: DOT[l.status] }} />}
              <span className={`block h-3 w-3 rotate-45 border-2 transition group-hover:scale-150 group-focus-visible:scale-150 ${hidden ? "border-dashed border-parchment/50 bg-transparent" : "border-midnight-950"}`}
                style={hidden ? undefined : { background: DOT[l.status], boxShadow: `0 0 14px ${DOT[l.status]}` }} />
            </span>
            <span className={`pointer-events-none absolute left-1/2 top-6 -translate-x-1/2 whitespace-nowrap font-display text-[9px] uppercase tracking-[0.16em] transition [text-shadow:0_1px_4px_#070b14,0_0_10px_#070b14] group-hover:text-gold-light sm:text-[11px] ${hidden ? "italic text-parchment/45" : "text-parchment/85"}`}>
              {l.name}
            </span>
          </Link>
        );
      })}
      <div className="absolute bottom-2 left-2 flex max-w-[70%] flex-wrap gap-x-3 gap-y-1 rounded-sm border border-white/10 bg-midnight-950/85 px-2.5 py-1.5 font-ui text-[11px] font-bold uppercase tracking-[0.14em]">
        {Object.entries(DOT).map(([k, c]) => <span key={k} className="flex items-center gap-1.5" style={{ color: c }}><span className="h-1.5 w-1.5 rotate-45" style={{ background: c }} />{k}</span>)}
      </div>
    </div>
  );
}
