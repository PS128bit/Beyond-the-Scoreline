import type { Match, RatingPart } from "@/lib/types";
import { nameLookup } from "@/lib/format";
import { teamInk } from "@/lib/teams";
import { modelReport } from "@/lib/data";

const PARTS: { key: RatingPart; label: string }[] = [
  { key: "shooting", label: "Shooting" },
  { key: "creating", label: "Creating chances" },
  { key: "progression", label: "Moving the ball forward" },
  { key: "defending", label: "Winning the ball back" },
  { key: "losses", label: "Giving the ball away" },
];

/** Colour for a 0-10 rating: red below 6, amber to 7, green above. */
export function ratingColour(r: number) {
  return r >= 8 ? "#22c55e" : r >= 7 ? "#84cc16" : r >= 6 ? "#facc15" : "#f87171";
}

export function RatingBadge({ rating, size = "sm" }: { rating: number; size?: "sm" | "md" | "lg" }) {
  return (
    <span
      className={`inline-flex items-center justify-center rounded-md font-black tabular-nums text-black ${
        size === "lg" ? "h-16 w-20 text-4xl" : size === "md" ? "h-11 min-w-14 rounded-xl px-2.5 text-2xl" : "h-6 min-w-9 px-1.5 text-sm"
      }`}
      style={{ background: ratingColour(rating) }}
    >
      {rating.toFixed(1)}
    </span>
  );
}

/** Ronaldo's rating from our model, what it is made of, and the best-rated players in the match. */
export default function RatingCard({ match }: { match: Match }) {
  const name = nameLookup(match);
  const cr = match.ronaldo.rating;
  if (!cr) return null;
  const max = Math.max(...PARTS.map((p) => Math.abs(cr.parts[p.key])), 0.4);
  return (
    <section className="mx-auto max-w-2xl px-5 py-16" aria-labelledby="rating-title">
      <h2 id="rating-title" className="text-2xl font-bold">
        Ronaldo&apos;s rating
      </h2>
      <p className="mt-2 text-foreground/60">
        Our own 0–10 match rating, built from every action he took ({cr.minutes} minutes) and ranked against{" "}
        {modelReport.rating.player_matches.toLocaleString("en-GB")} performances in other matches. A 6.5 is a typical
        game, 7.7 is the top 10% and 8.9 the top 1%.
      </p>
      <div className="mt-6 flex flex-col gap-5 sm:flex-row sm:items-center">
        <RatingBadge rating={cr.rating} size="lg" />
        <dl className="w-full flex-1 space-y-2">
          {PARTS.map(({ key, label }) => {
            const v = cr.parts[key];
            return (
              <div key={key} className="grid grid-cols-[8.5rem_1fr_3rem] items-center gap-3 text-sm">
                <dt className="text-foreground/70">{label}</dt>
                <dd className="relative h-2 rounded-full bg-foreground/10" aria-hidden="true">
                  <span
                    className="absolute top-0 h-2 rounded-full"
                    style={{
                      width: `${(Math.abs(v) / max) * 50}%`,
                      left: v >= 0 ? "50%" : `${50 - (Math.abs(v) / max) * 50}%`,
                      background: v >= 0 ? "var(--accent)" : "#f87171",
                    }}
                  />
                  <span className="absolute left-1/2 top-[-3px] h-[14px] w-px bg-foreground/30" />
                </dd>
                <dd className="text-right tabular-nums text-foreground/60">
                  {v >= 0 ? "+" : "−"}
                  {Math.abs(v).toFixed(2)}
                </dd>
              </div>
            );
          })}
        </dl>
      </div>
      <h3 className="mt-10 text-sm font-semibold uppercase tracking-wider text-foreground/50">Best rated in this match</h3>
      <ol className="mt-3 divide-y divide-white/10 rounded-xl border border-foreground/10">
        {match.ratings.map((r, i) => (
          <li key={r.player} className="flex items-center gap-3 px-4 py-2.5 text-sm">
            <span className="w-4 tabular-nums text-foreground/40">{i + 1}</span>
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: teamInk(r.team) }} />
            <span className={`flex-1 ${r.player === cr.player ? "font-semibold" : ""}`}>{name(r.player)}</span>
            <RatingBadge rating={r.rating} />
          </li>
        ))}
      </ol>
    </section>
  );
}
