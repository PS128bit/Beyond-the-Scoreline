import Link from "next/link";
import { ViewTransition } from "react";
import { POPULAR, getMatch } from "@/lib/data";
import { STORIES } from "@/content/stories";
import { teamColour } from "@/lib/teams";
import HomeTabs from "@/components/home/HomeTabs";
import { SeasonBlock } from "@/components/home/FixtureList";
import { RatingBadge } from "@/components/RatingCard";
import Badge from "@/components/Badge";
import { EURO_TOURNAMENTS, SOURCES, UCL_SEASONS } from "@/content/fixtures";
import { FINALS } from "@/content/finals";
import { GoalsAssists, IconKey } from "@/components/home/Icons";
import PrefetchMatches from "@/components/home/PrefetchMatches";
import { SLUGS } from "@/lib/data";

const pageMotion = {
  enter: { "nav-forward": "nav-forward", "nav-back": "nav-back", default: "none" },
  exit: { "nav-forward": "nav-forward", "nav-back": "nav-back", default: "none" },
  default: "none",
} as const;

/** A big, short panel heading: one line of title, one line of tone. */
function PanelHead({ title, line }: { title: string; line: string }) {
  return (
    <div className="rise mb-10" style={{ "--i": 0 } as React.CSSProperties}>
      <h2 className="text-5xl font-black uppercase leading-[0.9] tracking-tight md:text-7xl">{title}</h2>
      <p className="mt-3 text-lg text-foreground/60 md:text-xl">{line}</p>
    </div>
  );
}

export default function Home() {
  return (
    <ViewTransition {...pageMotion}>
      <main id="top" className="relative overflow-x-clip pb-28 md:pb-0 md:pl-[5.75rem]">
        <PrefetchMatches slugs={SLUGS} />
        {/* Hero: one loud line, nothing else to read */}
        <header className="relative flex min-h-[78svh] flex-col justify-center px-6 py-16 md:px-16">
          <span
            aria-hidden
            className="pointer-events-none absolute -top-[8vw] right-[-4vw] select-none text-[42vw] leading-none font-black text-[var(--emerald)] opacity-[0.09] md:text-[34vw]"
          >
            7
          </span>
          <span
            aria-hidden
            className="pointer-events-none absolute top-1/3 left-1/3 h-[40vw] w-[40vw] rounded-full bg-[var(--accent)] opacity-[0.08] blur-[120px]"
          />
          <p className="rise text-sm font-bold uppercase tracking-[0.3em] text-[var(--accent)]" style={{ "--i": 0 } as React.CSSProperties}>
            A data story
          </p>
          <h1 className="relative mt-4 font-black uppercase leading-[0.82] tracking-[-0.04em]">
            <span className="rise block text-[clamp(3.5rem,15vw,13rem)]" style={{ "--i": 1 } as React.CSSProperties}>
              Ronaldo
            </span>
            <span
              className="rise block bg-[linear-gradient(100deg,var(--accent)_20%,#fff3c4_40%,var(--accent)_60%)] bg-[length:200%_100%] bg-clip-text text-[clamp(2.2rem,6.4vw,5.6rem)] text-transparent motion-safe:animate-[shine_6s_linear_infinite]"
              style={{ "--i": 2 } as React.CSSProperties}
            >
              by the numbers
            </span>
          </h1>
          <p className="rise mt-8 max-w-md text-xl font-medium text-foreground/70 md:text-2xl" style={{ "--i": 3 } as React.CSSProperties}>
            His biggest nights, shot by shot.
          </p>
          <a
            href="#panels"
            className="rise group mt-12 inline-flex w-fit items-center gap-3 rounded-full bg-[var(--accent)] px-7 py-4 text-lg font-black text-[var(--bg)] shadow-[0_12px_40px_-12px_var(--accent)] transition hover:scale-105 active:scale-95"
            style={{ "--i": 4 } as React.CSSProperties}
          >
            Pick a night
            <span className="transition-transform group-hover:translate-y-1">↓</span>
          </a>
        </header>

        <div id="panels" className="scroll-mt-8 px-6 pb-24 md:px-16">
          <HomeTabs
            panels={{
              popular: (
                <>
                  <PanelHead title="Popular nights" line="The games everyone remembers." />
                  <ul className="grid gap-5 lg:grid-cols-2">
                    {POPULAR.map((slug, i) => {
                      const { match } = getMatch(slug)!;
                      const story = STORIES[slug];
                      const [a, b] = [teamColour(match.home), teamColour(match.away)];
                      return (
                        <li key={slug} className="rise" style={{ "--i": i + 1 } as React.CSSProperties}>
                          <Link
                            href={`/match/${slug}`}
                            transitionTypes={["nav-forward"]}
                            prefetch
                            className="group relative block h-full overflow-hidden rounded-[2rem] border border-foreground/10 bg-[var(--card)] p-7 transition duration-300 ease-[cubic-bezier(.2,.8,.2,1)] hover:-translate-y-1.5 hover:border-[var(--accent)]/70 hover:shadow-[0_30px_70px_-30px_var(--accent)] focus-visible:outline-2 focus-visible:outline-[var(--accent)] md:p-8"
                          >
                            {/* The two teams' colours, glowing in from the corners */}
                            <span
                              aria-hidden
                              className="pointer-events-none absolute inset-0 opacity-[0.14] transition-opacity duration-500 group-hover:opacity-30"
                              style={{ background: `radial-gradient(circle at 0% 0%, ${a}, transparent 55%), radial-gradient(circle at 100% 100%, ${b}, transparent 55%)` }}
                            />
                            <p className="relative text-xs font-bold uppercase tracking-[0.18em] text-foreground/50">
                              {match.competition.split(" · ")[0]}
                            </p>
                            <ViewTransition name={`score-${slug}`} share="morph" default="none">
                              <div className="relative mt-5 space-y-3">
                                {[match.home, match.away].map((t) => (
                                  <div key={t} className="flex items-center gap-4">
                                    <Badge team={t} size={44} className="transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6" />
                                    <span className="text-2xl font-black tracking-tight md:text-3xl">{t}</span>
                                    <span className="ml-auto text-5xl font-black tabular-nums md:text-6xl">{match.score[t]}</span>
                                  </div>
                                ))}
                              </div>
                            </ViewTransition>
                            <p className="relative mt-6 text-lg font-semibold leading-snug text-foreground/80">{story.hook}</p>
                            <div className="relative mt-6 flex items-center gap-3">
                              <span className="text-xs font-bold uppercase tracking-[0.18em] text-foreground/50">CR7</span>
                              {match.ronaldo.rating && <RatingBadge rating={match.ronaldo.rating.rating} size="md" />}
                              <GoalsAssists goals={match.ronaldo.goals} assists={0} />
                              <span className="ml-auto grid h-12 w-12 place-items-center rounded-full border border-[var(--accent)]/50 text-xl text-[var(--accent)] transition duration-300 group-hover:translate-x-1 group-hover:bg-[var(--accent)] group-hover:text-[var(--bg)]">
                                →
                              </span>
                            </div>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </>
              ),
              ucl: (
                <>
                  <PanelHead title="The three-peat" line="Three Champions Leagues in a row with Real Madrid." />
                  <div className="space-y-14">
                    <IconKey />
                    {UCL_SEASONS.map((s) => (
                      <SeasonBlock key={s.id} season={s} />
                    ))}
                  </div>
                </>
              ),
              euro: (
                <>
                  <PanelHead title="The Euros" line="Champions in 2016. Top scorer in 2020." />
                  <div className="space-y-14">
                    <IconKey />
                    {EURO_TOURNAMENTS.map((s) => (
                      <SeasonBlock key={s.id} season={s} />
                    ))}
                  </div>
                </>
              ),
              finals: (
                <>
                  <PanelHead title="The finals" line="Every final he played, and the semis that got Portugal there." />
                  <div className="space-y-14">
                    <IconKey />
                    {FINALS.map((s) => (
                      <SeasonBlock key={s.id} season={s} />
                    ))}
                  </div>
                </>
              ),
            }}
          />
          <p className="mt-20 text-xs leading-relaxed text-foreground/35">
            Match events from StatsBomb open data. Games without event data are checked against{" "}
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
        </div>
      </main>
    </ViewTransition>
  );
}
