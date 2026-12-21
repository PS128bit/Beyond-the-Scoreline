import Link from "next/link";
import { POPULAR, getMatch, modelReport } from "@/lib/data";
import { STORIES } from "@/content/stories";
import { teamColour } from "@/lib/teams";
import { formatDate } from "@/lib/format";
import HomeTabs from "@/components/home/HomeTabs";
import { SeasonBlock } from "@/components/home/FixtureList";
import { RatingBadge } from "@/components/RatingCard";
import { EURO_TOURNAMENTS, POPULAR_FACTS, SOURCES, UCL_SEASONS } from "@/content/fixtures";
import { GoalsAssists, IconKey } from "@/components/home/Icons";

export default function Home() {
  return (
    <main className="mx-auto max-w-6xl px-5 py-14 md:px-8 md:py-24">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">A data story</p>
      <h1 className="mt-3 text-4xl font-black leading-[1.05] tracking-tight md:text-6xl">
        Ronaldo,
        <br />
        by the numbers
      </h1>
      <p className="mt-5 max-w-xl text-lg leading-relaxed text-foreground/70">
        His biggest nights, retold shot by shot. Every chance is rated by an expected-goals model trained from{" "}
        {modelReport.non_penalty_shots.toLocaleString("en-GB")} shots for this project, and every performance by a
        match rating we built the same way. Pick a match and scroll.
      </p>

      <HomeTabs
        panels={{
          popular: (
          <ul className="grid gap-4 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2">
            {POPULAR.map((slug) => {
              const { match } = getMatch(slug)!;
              const story = STORIES[slug];
              return (
                <li key={slug}>
                  <Link
                    href={`/match/${slug}`}
                    className="group block h-full rounded-2xl border border-foreground/10 bg-[var(--card)] p-6 transition hover:border-foreground/30 focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
                  >
                    <p className="text-xs text-foreground/50">
                      {match.competition} · {formatDate(match.date)}
                    </p>
                    <div className="mt-4 space-y-1 text-xl font-bold">
                      {[match.home, match.away].map((t) => (
                        <div key={t} className="flex items-center justify-between">
                          <span className="flex items-center gap-2">
                            <span className="h-3 w-3 rounded-full" style={{ background: teamColour(t) }} />
                            {t}
                          </span>
                          <span className="tabular-nums">{match.score[t]}</span>
                        </div>
                      ))}
                    </div>
                    <p className="mt-4 text-sm leading-relaxed text-foreground/70">{story.hook}</p>
                    <p className="mt-4 flex flex-wrap items-center gap-4 text-xs text-foreground/50 tabular-nums">
                      <span>
                        xG {match.stats[match.home].xg.toFixed(2)}–{match.stats[match.away].xg.toFixed(2)}
                      </span>
                      <span>
                        Ronaldo: {match.ronaldo.goals} {match.ronaldo.goals === 1 ? "goal" : "goals"} from {match.ronaldo.xg.toFixed(2)} xG
                      </span>
                      {match.ronaldo.rating && (
                        <span className="flex items-center gap-1.5">
                          rating <RatingBadge rating={match.ronaldo.rating.rating} />
                        </span>
                      )}
                    </p>
                    <span className="mt-5 inline-block text-sm font-semibold text-[var(--accent)] group-hover:underline">
                      Read the story →
                    </span>
                  </Link>
                </li>
              );
            })}
            {POPULAR_FACTS.map((f) => (
              <li key={f.date}>
                <div className="h-full rounded-2xl border border-foreground/10 bg-[var(--card)] p-6">
                  <p className="flex items-start justify-between gap-2 text-xs text-foreground/50">
                    <span>
                      {f.competition} · {formatDate(f.date)}
                    </span>
                    <span className="shrink-0 rounded-full border border-foreground/15 px-2 py-0.5">Fact card</span>
                  </p>
                  <div className="mt-4 space-y-1 text-xl font-bold">
                    {[f.home, f.away].map((t, i) => (
                      <div key={t} className="flex items-center justify-between">
                        <span className="flex items-center gap-2">
                          <span className="h-3 w-3 rounded-full" style={{ background: teamColour(t) }} />
                          {t}
                        </span>
                        <span className="tabular-nums">{f.score[i]}</span>
                      </div>
                    ))}
                  </div>
                  {f.extra && <p className="mt-1 text-xs text-foreground/50">{f.extra}</p>}
                  <p className="mt-4 text-sm leading-relaxed text-foreground/70">{f.hook}</p>
                  <p className="mt-4 flex items-center gap-2 text-xs text-foreground/50">
                    Ronaldo <GoalsAssists goals={f.ronaldoGoals} assists={f.ronaldoAssists} />
                  </p>
                  {f.note && <p className="mt-3 text-xs leading-relaxed text-foreground/50">{f.note}</p>}
                </div>
              </li>
            ))}
          </ul>
          ),
          ucl: (
            <div className="space-y-10">
              <p className="max-w-2xl leading-relaxed text-foreground/70">
                Three Champions Leagues in a row with Real Madrid, from 2015/16 to 2017/18, and Ronaldo the top scorer in
                all three. The knockout nights are the story. The three finals have full event data, so they get shot
                maps, our xG, his rating and anime replays; the other games are fact cards.
              </p>
              <IconKey />
              {UCL_SEASONS.map((s) => (
                <SeasonBlock key={s.id} season={s} />
              ))}
            </div>
          ),
          euro: (
            <div className="space-y-10">
              <p className="max-w-2xl leading-relaxed text-foreground/70">
                Euro 2016, which Portugal won, and Euro 2020, where Ronaldo was top scorer. All four of Portugal&apos;s
                Euro 2020 games have full event data. Euro 2016 isn&apos;t in the free data, so those are fact cards.
              </p>
              <IconKey />
              {EURO_TOURNAMENTS.map((s) => (
                <SeasonBlock key={s.id} season={s} />
              ))}
            </div>
          ),
        }}
      />
      <p className="mt-16 text-xs leading-relaxed text-foreground/40">
        Fact cards checked against{" "}
        {SOURCES.map((src, i) => (
          <span key={src.href}>
            {i > 0 && (i === SOURCES.length - 1 ? " and " : ", ")}
            <a href={src.href} className="underline hover:text-foreground/70" target="_blank" rel="noreferrer">
              {src.label}
            </a>
          </span>
        ))}
        .
      </p>
    </main>
  );
}
