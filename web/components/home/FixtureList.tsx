import Link from "next/link";
import type { Fixture, Season } from "@/content/fixtures";
import { getMatch } from "@/lib/data";
import { formatDate } from "@/lib/format";
import { RatingBadge } from "@/components/RatingCard";
import { Boot, GoalsAssists } from "./Icons";

function ScoreLine({ f }: { f: Fixture }) {
  return (
    <div className="space-y-0.5 font-bold">
      {[f.home, f.away].map((t, i) => (
        <div key={t} className="flex items-center justify-between gap-3">
          <span className={t === "Real Madrid" || t === "Portugal" ? "text-foreground" : "text-foreground/70"}>{t}</span>
          <span className="tabular-nums">{f.score[i]}</span>
        </div>
      ))}
    </div>
  );
}

export function KnockoutCard({ f }: { f: Fixture }) {
  const data = f.slug ? getMatch(f.slug) : undefined;
  const rating = data?.match.ronaldo.rating?.rating;
  const body = (
    <>
      <p className="flex items-center justify-between gap-2 text-xs text-foreground/50">
        <span>
          {f.stage} · {formatDate(f.date)}
        </span>
        {f.slug ? (
          <span className="rounded-full bg-[var(--accent)] px-2 py-0.5 font-semibold text-black">Full story</span>
        ) : (
          <span className="rounded-full border border-foreground/15 px-2 py-0.5">Fact card</span>
        )}
      </p>
      <div className="mt-3">
        <ScoreLine f={f} />
      </div>
      {f.extra && <p className="mt-1 text-xs text-foreground/50">{f.extra}</p>}
      <p className="mt-3 flex items-center gap-2 text-sm">
        <span className="text-foreground/60">Ronaldo</span>
        <GoalsAssists goals={f.ronaldoGoals} assists={f.ronaldoAssists} />
        {rating !== undefined && (
          <span className="ml-auto flex items-center gap-2 whitespace-nowrap text-xs text-foreground/50">
            our rating <RatingBadge rating={rating} />
          </span>
        )}
      </p>
      {f.note && <p className="mt-2 text-sm leading-relaxed text-foreground/70">{f.note}</p>}
      {f.slug && <span className="mt-3 inline-block text-sm font-semibold text-[var(--accent)]">Shots, xG and anime replays →</span>}
    </>
  );
  const cls = "block h-full rounded-2xl border bg-[var(--card)] p-5";
  return f.slug ? (
    <Link
      href={`/match/${f.slug}`}
      className={`${cls} border-[var(--accent)]/40 transition hover:border-[var(--accent)] focus-visible:outline-2 focus-visible:outline-[var(--accent)]`}
    >
      {body}
    </Link>
  ) : (
    <div className={`${cls} border-foreground/10`}>{body}</div>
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
            const data = f.slug ? getMatch(f.slug) : undefined;
            const rating = data?.match.ronaldo.rating?.rating;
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
                  {f.slug ? (
                    <Link href={`/match/${f.slug}`} className="underline decoration-[var(--accent)] underline-offset-4 hover:text-[var(--accent)]">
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
                    <span className="ml-2">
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
          <h3 id={`${season.id}-title`} className="text-3xl font-black tracking-tight">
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
          <h4 className="mt-6 text-xs font-semibold uppercase tracking-wider text-foreground/50">Knockouts</h4>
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
          <h4 className="mt-8 text-xs font-semibold uppercase tracking-wider text-foreground/50">Group stage</h4>
          <div className="mt-3">
            <GroupTable fixtures={group} />
          </div>
        </>
      )}
    </section>
  );
}
