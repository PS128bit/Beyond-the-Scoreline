/**
 * A team's badge. Clubs show their crest (PNG in /public/badges, on a light plate so dark
 * crests like Juventus's stay visible in dark mode). National teams show a round flag, drawn
 * here. To use a federation crest instead, drop `<slug>.png` in /public/badges and add the
 * team to CRESTS. Anything unknown falls back to initials in the team colour.
 */
import { teamColour } from "@/lib/teams";

const CRESTS = new Set([
  "Atlético Madrid", "Barcelona", "Bayern Munich", "Borussia Dortmund", "Juventus", "Legia Warsaw",
  "Liverpool", "Malmö", "Manchester City", "Manchester United", "Chelsea", "Napoli", "Paris Saint-Germain", "Real Madrid", "Roma",
  "Shakhtar Donetsk", "Sporting CP", "Tottenham Hotspur", "Wolfsburg",
]);

export const slugify = (t: string) =>
  t.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

type Stripe = [string, number]; // colour, share of the width or height
const h = (...s: Stripe[]) => ({ dir: "h" as const, s });
const v = (...s: Stripe[]) => ({ dir: "v" as const, s });

/** Simplified national flags: stripes, plus one mark for the flags that need it. */
const FLAGS: Record<string, { dir: "h" | "v"; s: Stripe[]; mark?: "pt" | "ma" | "is" | "hr" | "es" | "wl" | "ch" | "gr" }> = {
  Portugal: { ...v(["#046a38", 0.4], ["#da291c", 0.6]), mark: "pt" },
  Spain: { ...h(["#aa151b", 0.25], ["#f1bf00", 0.5], ["#aa151b", 0.25]), mark: "es" },
  Morocco: { ...h(["#c1272d", 1]), mark: "ma" },
  Hungary: h(["#ce2939", 1 / 3], ["#ffffff", 1 / 3], ["#477050", 1 / 3]),
  Germany: h(["#000000", 1 / 3], ["#dd0000", 1 / 3], ["#ffce00", 1 / 3]),
  France: v(["#002395", 1 / 3], ["#ffffff", 1 / 3], ["#ed2939", 1 / 3]),
  Belgium: v(["#000000", 1 / 3], ["#fdda24", 1 / 3], ["#ef3340", 1 / 3]),
  Austria: h(["#ed2939", 1 / 3], ["#ffffff", 1 / 3], ["#ed2939", 1 / 3]),
  Croatia: { ...h(["#ff0000", 1 / 3], ["#ffffff", 1 / 3], ["#171796", 1 / 3]), mark: "hr" },
  Iceland: { ...h(["#02529c", 1]), mark: "is" },
  Poland: h(["#ffffff", 0.5], ["#dc143c", 0.5]),
  Wales: { ...h(["#ffffff", 0.5], ["#00b140", 0.5]), mark: "wl" },
  Netherlands: h(["#ae1c28", 1 / 3], ["#ffffff", 1 / 3], ["#21468b", 1 / 3]),
  Switzerland: { ...h(["#da291c", 1]), mark: "ch" },
  Greece: { ...h(["#0d5eaf", 1 / 9], ["#ffffff", 1 / 9], ["#0d5eaf", 1 / 9], ["#ffffff", 1 / 9], ["#0d5eaf", 1 / 9], ["#ffffff", 1 / 9], ["#0d5eaf", 1 / 9], ["#ffffff", 1 / 9], ["#0d5eaf", 1 / 9]), mark: "gr" },
};

function Flag({ team, size }: { team: string; size: number }) {
  const f = FLAGS[team];
  const starts = f.s.map((_, i) => f.s.slice(0, i).reduce((n, [, share]) => n + share * 30, 0));
  const id = `flag-${slugify(team)}`;
  return (
    <svg viewBox="0 0 30 30" width={size} height={size} aria-hidden className="shrink-0 drop-shadow-sm">
      <clipPath id={id}>
        <circle cx="15" cy="15" r="15" />
      </clipPath>
      <g clipPath={`url(#${id})`}>
        {f.s.map(([c, share], i) => {
          const a = starts[i];
          return f.dir === "h" ? (
            <rect key={i} x={0} y={a} width={30} height={share * 30 + 0.2} fill={c} />
          ) : (
            <rect key={i} x={a} y={0} width={share * 30 + 0.2} height={30} fill={c} />
          );
        })}
        {f.mark === "pt" && (
          <g>
            <circle cx="12" cy="15" r="5.2" fill="none" stroke="#ffe900" strokeWidth="1.4" />
            <path d="M9.6 12.4h4.8v4.4a2.4 2.4 0 0 1-4.8 0z" fill="#ffffff" stroke="#da291c" strokeWidth="0.8" />
          </g>
        )}
        {f.mark === "es" && <rect x="7.5" y="12" width="4" height="6" rx="1" fill="#aa151b" opacity="0.85" />}
        {f.mark === "ma" && (
          <path
            d="M15 8.6l1.9 5.6h5.9l-4.8 3.5 1.8 5.6L15 19.8l-4.8 3.5 1.8-5.6-4.8-3.5h5.9z"
            fill="none"
            stroke="#006233"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
        )}
        {f.mark === "is" && (
          <g>
            <rect x="8" y="0" width="6" height="30" fill="#ffffff" />
            <rect x="0" y="12" width="30" height="6" fill="#ffffff" />
            <rect x="9.5" y="0" width="3" height="30" fill="#dc1e35" />
            <rect x="0" y="13.5" width="30" height="3" fill="#dc1e35" />
          </g>
        )}
        {f.mark === "hr" && (
          <g>
            {Array.from({ length: 9 }, (_, i) => (
              <rect key={i} x={11 + (i % 3) * 2.7} y={10.5 + Math.floor(i / 3) * 2.7} width={2.7} height={2.7} fill={i % 2 ? "#ffffff" : "#ff0000"} />
            ))}
          </g>
        )}
        {f.mark === "ch" && <path d="M13 8h4v5h5v4h-5v5h-4v-5H8v-4h5z" fill="#ffffff" />}
        {f.mark === "gr" && (
          <g>
            <rect x="0" y="0" width="16.7" height="16.7" fill="#0d5eaf" />
            <path d="M6.9 0h2.9v16.7H6.9zM0 6.9h16.7v2.9H0z" fill="#ffffff" />
          </g>
        )}
        {f.mark === "wl" && <path d="M8 19c3-4 7-6 13-5-2 1-3 2-3 4 2-1 4-1 5 0-3 0-5 2-6 4-3-2-6-3-9-3z" fill="#d30731" />}
      </g>
      <circle cx="15" cy="15" r="14.5" fill="none" stroke="rgba(0,0,0,0.15)" />
    </svg>
  );
}

export default function Badge({ team, size = 32, className = "" }: { team: string; size?: number; className?: string }) {
  if (CRESTS.has(team)) {
    return (
      <span
        className={`grid shrink-0 place-items-center rounded-full bg-[#fbf8f0] shadow-sm ring-1 ring-black/10 ${className}`}
        style={{ width: size, height: size }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- tiny static crests, no optimisation needed */}
        <img src={`/badges/${slugify(team)}.png`} alt="" width={size * 0.62} height={size * 0.8} className="object-contain" style={{ width: size * 0.62, height: size * 0.72 }} />
      </span>
    );
  }
  if (FLAGS[team]) {
    return (
      <span className={`inline-flex shrink-0 ${className}`}>
        <Flag team={team} size={size} />
      </span>
    );
  }
  return (
    <span
      className={`grid shrink-0 place-items-center rounded-full text-[0.6em] font-black text-black ${className}`}
      style={{ width: size, height: size, background: teamColour(team) }}
      aria-hidden
    >
      {team.split(/\s+/).map((w) => w[0]).join("").slice(0, 3)}
    </span>
  );
}
