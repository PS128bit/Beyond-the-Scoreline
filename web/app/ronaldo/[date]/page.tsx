import { ViewTransition } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { actions, factGames, ronaldoGame, summarise, STATSBOMB, WHOSCORED } from "@/lib/ronaldo";
import { formatDate } from "@/lib/format";
import { teamInk } from "@/lib/teams";
import Badge from "@/components/Badge";
import { RatingBadge } from "@/components/RatingCard";
import { GoalsAssists } from "@/components/home/Icons";
import RonaldoActions, { Moments } from "@/components/RonaldoActions";

export function generateStaticParams() {
  return factGames().map(({ fixture }) => ({ date: fixture.date }));
}

const find = (date: string) => factGames().find((g) => g.fixture.date === date);

export async function generateMetadata({ params }: PageProps<"/ronaldo/[date]">): Promise<Metadata> {
  const { date } = await params;
  const g = find(date);
  if (!g) return {};
  const f = g.fixture;
  return {
    title: `Ronaldo in ${f.home} ${f.score[0]}–${f.score[1]} ${f.away} · Ronaldo, by the numbers`,
    description: `Cristiano Ronaldo's rating, numbers and every action in ${f.home} v ${f.away}, ${f.stage}.`,
  };
}

/** Prerendered for every game, so the page can arrive whole rather than as a shell. */
export const instant = false;

export default async function RonaldoGamePage({ params }: PageProps<"/ronaldo/[date]">) {
  return <Content params={params} />;
}

function Stat({ value, label, sub }: { value: string | number; label: string; sub?: string }) {
  return (
    <div className="rounded-2xl border border-foreground/10 bg-[var(--card)] p-4">
      <dd className="text-3xl font-black tabular-nums">{value}</dd>
      <dt className="mt-1 text-sm text-foreground/60">{label}</dt>
      {sub && <p className="text-xs text-foreground/45">{sub}</p>}
    </div>
  );
}

async function Content({ params }: { params: PageProps<"/ronaldo/[date]">["params"] }) {
  const { date } = await params;
  const found = find(date);
  const game = ronaldoGame(date);
  if (!found || !game) notFound();
  const { fixture: f, tab, season } = found;
  const s = summarise(game);
  const acts = actions(game);
  const pct = (a: number, b: number) => (b ? `${Math.round((a / b) * 100)}%` : "–");
  const source = game.src === "statsbomb" ? STATSBOMB : WHOSCORED;

  return (
    <ViewTransition
      enter={{ "nav-forward": "nav-forward", "nav-back": "nav-back", default: "none" }}
      exit={{ "nav-forward": "nav-forward", "nav-back": "nav-back", default: "none" }}
      default="none"
    >
      <main className="mx-auto max-w-5xl px-5 pb-24 pt-6 md:px-10">
        <Link href={`/#${tab}`} transitionTypes={["nav-back"]} className="text-sm text-foreground/60 hover:text-foreground">
          ← {tab === "ucl" ? "The three-peat" : tab === "euro" ? "The Euros" : "The finals"}
        </Link>

        <header className="mt-10">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">
            {season} · {f.stage} · {formatDate(f.date)}
          </p>
          <ViewTransition name={`fact-${f.date}`} share="morph" default="none">
            <h1 className="mt-5 flex w-fit flex-col gap-3 text-4xl font-black leading-none tracking-tight md:text-6xl">
              {[f.home, f.away].map((t, i) => (
                <span key={t} className="flex items-center gap-4 md:gap-6">
                  <Badge team={t} size={56} />
                  <span>{t}</span>
                  <span className="ml-auto pl-6 tabular-nums" style={{ color: teamInk(t) }}>
                    {f.score[i]}
                  </span>
                </span>
              ))}
            </h1>
          </ViewTransition>
          {f.extra && <p className="mt-3 text-lg font-semibold text-foreground/70">{f.extra}</p>}
          {f.note && <p className="mt-5 max-w-xl text-xl font-semibold leading-snug">{f.note}</p>}
        </header>

        <section aria-labelledby="cr7" className="mt-14 grid items-start gap-8 md:grid-cols-[auto_1fr]">
          <div className="rounded-3xl border border-[var(--accent)]/40 bg-[var(--card)] p-6 text-center">
            <p id="cr7" className="text-xs font-bold uppercase tracking-[0.18em] text-foreground/50">
              Ronaldo&apos;s rating
            </p>
            {game.rating != null ? (
              <>
                <div className="mt-3">
                  <RatingBadge rating={game.rating} size="lg" />
                </div>
                <p className="mt-3 text-xs text-foreground/50">
                  from{" "}
                  <a href={WHOSCORED.href} className="underline hover:text-foreground" target="_blank" rel="noreferrer">
                    {WHOSCORED.label}
                  </a>
                </p>
              </>
            ) : (
              <p className="mt-3 max-w-[11rem] text-sm text-foreground/60">No rating: WhoScored&apos;s ratings start after this game.</p>
            )}
            {game.motm && <p className="mt-2 text-sm font-bold text-[var(--accent)]">★ Player of the match</p>}
            <p className="mt-4 flex justify-center text-2xl">
              <GoalsAssists goals={f.ronaldoGoals} assists={f.ronaldoAssists} />
            </p>
          </div>
          <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            <Stat value={`${s.minutes}'`} label="Minutes" sub={game.start ? (game.off != null ? `off on ${game.off}'` : "full game") : `on at ${game.on}'`} />
            <Stat value={s.shots} label="Shots" sub={`${s.onTarget} on target`} />
            <Stat value={s.keyPasses} label="Chances created" sub="passes that led to a shot" />
            <Stat value={pct(s.passesOk, s.passes)} label="Pass accuracy" sub={`${s.passesOk} of ${s.passes}`} />
            <Stat value={`${s.takeOnsOk}/${s.takeOns}`} label="Take-ons won" />
            <Stat value={s.touches} label="Touches" />
            <Stat value={`${s.aerialsWon}/${s.aerials}`} label="Headers won" />
            <Stat value={s.ballWins} label="Ball won back" sub="tackles, interceptions, recoveries" />
          </dl>
        </section>

        <section aria-labelledby="moments" className="mt-16">
          <h2 id="moments" className="text-2xl font-black">
            His moments
          </h2>
          <div className="mt-6">
            <Moments actions={acts} on={game.on} off={game.off} start={game.start} />
          </div>
        </section>

        <section aria-labelledby="map" className="mt-16">
          <h2 id="map" className="text-2xl font-black">
            Everything he did on the ball
          </h2>
          <p className="mt-2 max-w-2xl text-foreground/60">
            {acts.filter((a) => a.period < 5).length} actions, Ronaldo&apos;s only. Pick what to show, and point at a mark for the minute.
          </p>
          <div className="mt-6">
            <RonaldoActions actions={acts} />
          </div>
        </section>

        <p className="mt-16 text-xs leading-relaxed text-foreground/40">
          {game.src === "statsbomb" ? (
            <>
              Ronaldo&apos;s numbers and actions come from{" "}
              <a href={source.href} className="underline hover:text-foreground/70" target="_blank" rel="noreferrer">
                {source.label}
              </a>
              , the same data as the full stories, shown here for him alone.
            </>
          ) : (
            <>
              This game isn&apos;t in StatsBomb&apos;s free event data, so it has no full story and none of our own xG or rating. Ronaldo&apos;s rating,
              numbers and actions come from{" "}
              <a href={source.href} className="underline hover:text-foreground/70" target="_blank" rel="noreferrer">
                {source.label}
              </a>
              &apos;s match centre (Opta data).
            </>
          )}{" "}
          Goal and assist counts on the cards are checked against UEFA match reports and FBref.
        </p>
      </main>
    </ViewTransition>
  );
}
