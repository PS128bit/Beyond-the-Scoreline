import Link from "next/link";
import { SLUGS, getMatch, modelReport } from "@/lib/data";
import { STORIES } from "@/content/stories";
import { teamColour } from "@/lib/teams";
import { formatDate } from "@/lib/format";

export default function Home() {
  return (
    <main className="mx-auto max-w-5xl px-5 py-14 md:py-24">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">A data story in four matches</p>
      <h1 className="mt-3 text-4xl font-black leading-[1.05] tracking-tight md:text-6xl">
        Ronaldo,
        <br />
        by the numbers
      </h1>
      <p className="mt-5 max-w-xl text-lg leading-relaxed text-white/70">
        Four nights, retold shot by shot. Every chance is rated by an expected-goals model trained from{" "}
        {modelReport.non_penalty_shots.toLocaleString("en-GB")} shots for this project. Pick a match and scroll.
      </p>

      <ul className="mt-12 grid gap-4 sm:grid-cols-2">
        {SLUGS.map((slug) => {
          const { match } = getMatch(slug)!;
          const story = STORIES[slug];
          return (
            <li key={slug}>
              <Link
                href={`/match/${slug}`}
                className="group block h-full rounded-2xl border border-white/10 bg-[var(--card)] p-6 transition hover:border-white/30 focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
              >
                <p className="text-xs text-white/50">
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
                <p className="mt-4 text-sm leading-relaxed text-white/70">{story.hook}</p>
                <p className="mt-4 flex gap-4 text-xs text-white/50 tabular-nums">
                  <span>
                    xG {match.stats[match.home].xg.toFixed(2)}–{match.stats[match.away].xg.toFixed(2)}
                  </span>
                  <span>
                    Ronaldo: {match.ronaldo.goals} {match.ronaldo.goals === 1 ? "goal" : "goals"} from {match.ronaldo.xg.toFixed(2)} xG
                  </span>
                </p>
                <span className="mt-5 inline-block text-sm font-semibold text-[var(--accent)] group-hover:underline">
                  Read the story →
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </main>
  );
}
