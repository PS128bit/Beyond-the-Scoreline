import Link from "next/link";
import type { Fixture, Season } from "@/content/fixtures";
import { getMatch } from "@/lib/data";
import { formatDate } from "@/lib/format";
import { RatingBadge } from "@/components/RatingCard";
import { Boot, GoalsAssists } from "./Icons";
import Badge from "@/components/Badge";
import { ronaldoGame } from "@/lib/ronaldo";

/** Where a fixture leads: its full story, or Ronaldo's own page for a fact card that has his data. */
function target(f: Fixture) {
  if (f.slug) return { href: `/match/${f.slug}`, rating: getMatch(f.slug)?.match.ronaldo.rating?.rating, source: "ours" as const };
  const g = ronaldoGame(f.date);
  return g ? { href: `/ronaldo/${f.date}`, rating: g.rating ?? undefined, source: "whoscored" as const } : { href: undefined, rating: undefined, source: undefined };
}

function ScoreLine({ f }: { f: Fixture }) {
  return (
    <div className="space-y-2 font-bold">
      {[f.home, f.away].map((t, i) => (
        <div key={t} className="flex items-center gap-3">
          <Badge team={t} size={30} />
          <span className={`text-lg ${t === "Real Madrid" || t === "Portugal" ? "text-foreground" : "text-foreground/70"}`}>{t}</span>
          <span className="ml-auto text-3xl font-black tabular-nums">{f.score[i]}</span>
        </div>
      ))}
    </div>
  );
}

export function KnockoutCard({ f }: { f: Fixture }) {
  const { href, rating, source } = target(f);
  const body = (
    <>
      <p className="flex items-center justify-between gap-2 text-xs text-foreground/50">
        <span>
          {f.stage} · {formatDate(f.date)}
        </span>
        {f.slug ? (
          <span className="rounded-full bg-[var(--accent)] px-2 py-0.5 font-bold text-[var(--bg)]">Full story</span>
        ) : href ? (
          <span className="rounded-full border border-[var(--accent)]/60 px-2 py-0.5 font-bold text-[var(--accent)]">Ronaldo&apos;s game</span>
        ) : null}
      </p>
      <div className="mt-4">
        <ScoreLine f={f} />
      </div>
      {f.extra && <p className="mt-1 text-xs text-foreground/50">{f.extra}</p>}
      <p className="mt-4 flex min-h-7 items-center gap-2 border-t border-foreground/10 pt-3 text-sm">
        <span className="text-foreground/50">CR7</span>
        <GoalsAssists goals={f.ronaldoGoals} assists={f.ronaldoAssists} />
        {rating !== undefined && (
          <span className="ml-auto inline-flex items-center gap-1.5" title={source === "whoscored" ? "WhoScored rating" : "Our rating"}>
            {source === "whoscored" && <span className="text-[10px] font-semibold uppercase tracking-wider text-foreground/40">WS</span>}
            <RatingBadge rating={rating} />
          </span>
        )}
        {href && <span className="text-lg text-[var(--accent)] transition-transform group-hover:translate-x-1">→</span>}
      </p>
    </>
  );
  const cls = "group block h-full rounded-3xl border bg-[var(--card)] p-5 transition duration-300";
  return href ? (
    <Link
      href={href}
      transitionTypes={["nav-forward"]}
      prefetch
      title={f.note}
      className={`${cls} ${f.slug ? "border-[var(--accent)]/50" : "border-foreground/15"} shadow-[0_0_0_0_var(--accent)] hover:-translate-y-1 hover:border-[var(--accent)] hover:shadow-[0_18px_50px_-20px_var(--accent)] focus-visible:outline-2 focus-visible:outline-[var(--accent)]`}
    >
      {body}
    </Link>
  ) : (
    <div className={`${cls} border-foreground/10 hover:border-foreground/25`} title={f.note}>
      {body}
    </div>
  );
}

function GroupTable({ fixtures }: { fixtures: Fixture[] }) {
  return (
    <div className="overflow-hidden rounded-xl border border-foreground/10">
      <table className="w-full text-left text-sm">
        <caption className="sr-only">Group stage results</caption>
        <thead className="bg-foreground/5 text-xs text-foreground/50">
          <tr>
            <th className="px-3 py-2 font-medium">Date</th>
            <th className="px-3 py-2 font-medium">Match</th>
            <th className="px-3 py-2 text-right font-medium">Ronaldo</th>
          </tr>
        </thead>
        <tbody>
          {fixtures.map((f) => {
            const { href, rating, source } = target(f);
            const match = (
              <>
                {f.home} <span className="tabular-nums font-semibold">{f.score[0]}–{f.score[1]}</span> {f.away}
              </>
            );
            return (
              <tr key={f.date} className="border-t border-foreground/10 align-top">
                <td className="whitespace-nowrap px-3 py-2 tabular-nums text-foreground/50">
                  {new Date(f.date + "T12:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" })}
                </td>
                <td className="px-3 py-2">
                  {href ? (
                    <Link href={href} transitionTypes={["nav-forward"]} className="underline decoration-[var(--accent)] underline-offset-4 hover:text-[var(--accent)]">
                      {match}
                    </Link>
                  ) : (
                    match
                  )}
                  {f.note && <span className="block text-xs text-foreground/50">{f.note}</span>}
                </td>
                <td className="whitespace-nowrap px-3 py-2 text-right">
                  {f.ronaldoGoals || f.ronaldoAssists ? (
                    <GoalsAssists goals={f.ronaldoGoals} assists={f.ronaldoAssists} />
                  ) : (
                    <span className="text-foreground/30">–</span>
                  )}
                  {rating !== undefined && (
                    <span className="ml-2" title={source === "whoscored" ? "WhoScored rating" : "Our rating"}>
                      <RatingBadge rating={rating} />
                    </span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/** One season or tournament: the knockout nights as cards, then the group games as a table. */
export function SeasonBlock({ season }: { season: Season }) {
  const ko = season.fixtures.filter((f) => f.phase === "ko");
  const group = season.fixtures.filter((f) => f.phase === "group");
  const goals = season.fixtures.reduce((n, f) => n + f.ronaldoGoals, 0);
  const assists = season.fixtures.reduce((n, f) => n + f.ronaldoAssists, 0);
  return (
    <section aria-labelledby={`${season.id}-title`} className="border-t border-foreground/10 pt-10 first:border-t-0 first:pt-0">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h3 id={`${season.id}-title`} className="text-4xl font-black tracking-tight md:text-5xl">
            {season.title}
          </h3>
          <p className="mt-1 text-foreground/60">{season.subtitle}</p>
        </div>
        <p className="text-sm text-foreground/60">
          Ronaldo: <span className="text-xl font-bold tabular-nums text-foreground">{goals}</span>{" "}
          <span aria-hidden="true">⚽</span>
          <span className="sr-only">goals,</span>{" "}
          <span className="text-xl font-bold tabular-nums text-foreground">{assists}</span> <Boot />
          <span className="sr-only">assists</span> in {season.fixtures.length} games
        </p>
      </div>
      {ko.length > 0 && (
        <>
          <h4 className="mt-8 text-xs font-semibold uppercase tracking-wider text-foreground/50">Knockouts</h4>
          <ul className="mt-3 grid gap-3 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2 xl:grid-cols-3">
            {ko.map((f) => (
              <li key={f.date}>
                <KnockoutCard f={f} />
              </li>
            ))}
          </ul>
        </>
      )}
      {group.length > 0 && (
        <>
          <details className="group/g mt-8">
            <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 text-xs font-semibold uppercase tracking-wider text-foreground/50 hover:text-foreground [&::-webkit-details-marker]:hidden">
              <span className="transition-transform group-open/g:rotate-90">▸</span> Group stage · {group.length} games
            </summary>
            <div className="mt-3">
              <GroupTable fixtures={group} />
            </div>
          </details>
        </>
      )}
    </section>
  );
}
