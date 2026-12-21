import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { SLUGS, getMatch } from "@/lib/data";
import { STORIES } from "@/content/stories";
import { formatDate } from "@/lib/format";
import { teamColour } from "@/lib/teams";
import Story from "@/components/Story";
import StatTable from "@/components/StatTable";
import Method from "@/components/Method";
import GoalGallery from "@/components/GoalGallery";
import RatingCard from "@/components/RatingCard";

export function generateStaticParams() {
  return SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/match/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const data = getMatch(slug);
  return data ? { title: `${data.match.title} · Ronaldo, by the numbers`, description: STORIES[slug].hook } : {};
}

export default function MatchPage({ params }: PageProps<"/match/[slug]">) {
  // Reading the URL inside Suspense keeps one shared, instant shell for every match link.
  return (
    <Suspense fallback={<div className="min-h-svh" />}>
      <MatchContent params={params} />
    </Suspense>
  );
}

async function MatchContent({ params }: { params: PageProps<"/match/[slug]">["params"] }) {
  const { slug } = await params;
  const data = getMatch(slug);
  const story = STORIES[slug];
  if (!data || !story) notFound();
  const { match } = data;
  // "next" stays within the same tab of the home page
  const group = SLUGS.filter((s) => getMatch(s)!.match.group === match.group);
  const next = group[(group.indexOf(slug as (typeof SLUGS)[number]) + 1) % group.length];
  const home = match.group === "popular" ? "/" : `/#${match.group}`;
  const pens = match.shootout.length
    ? [match.home, match.away].map((t) => match.shootout.filter((k) => k.team === t && k.scored).length)
    : null;

  return (
    <main>
      {/* 1. Hero */}
      <header className="flex min-h-[88svh] flex-col justify-end px-5 pb-14 pt-6 md:px-16">
        <Link href={home} className="mb-auto text-sm text-foreground/60 hover:text-foreground">
          ← All matches
        </Link>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">
          {match.competition}
        </p>
        <h1 className="mt-4 flex flex-col gap-1 text-5xl font-black leading-none tracking-tight md:text-7xl">
          {[match.home, match.away].map((t) => (
            <span key={t} className="flex items-baseline gap-4">
              <span className="tabular-nums" style={{ color: teamColour(t) }}>
                {match.score[t]}
              </span>
              {t}
            </span>
          ))}
        </h1>
        {pens && (
          <p className="mt-3 text-lg font-semibold text-foreground/70">
            {pens[0] > pens[1] ? match.home : match.away} won {Math.max(...pens)}–{Math.min(...pens)} on penalties
          </p>
        )}
        <p className="mt-6 max-w-xl text-2xl font-semibold leading-snug">{story.hook}</p>
        <p className="mt-4 max-w-xl leading-relaxed text-foreground/70">{story.intro}</p>
        <p className="mt-6 text-sm text-foreground/50">
          {formatDate(match.date)} · {story.kicker}
        </p>
        <p className="mt-10 animate-bounce text-sm text-foreground/40" aria-hidden="true">
          Scroll ↓
        </p>
      </header>

      {/* 2–7. The scrollytelling story */}
      <Story data={data} story={story} />

      {/* Goal replays */}
      <GoalGallery data={data} />

      {/* Our rating */}
      <RatingCard match={match} />

      {/* Full-time numbers */}
      <section className="mx-auto max-w-2xl px-5 py-16">
        <h2 className="text-2xl font-bold">The numbers</h2>
        <p className="mt-2 text-foreground/60">
          Ronaldo: {match.ronaldo.shots} shots, {match.ronaldo.xg.toFixed(2)} xG, {match.ronaldo.goals}{" "}
          {match.ronaldo.goals === 1 ? "goal" : "goals"}.
        </p>
        <div className="mt-8">
          <StatTable match={match} />
        </div>
      </section>

      {/* 8. Method and credits */}
      <Method />

      <nav className="mx-auto flex max-w-2xl justify-between px-5 pb-16 text-sm font-semibold">
        <Link href={home} className="text-foreground/60 hover:text-foreground">
          ← All matches
        </Link>
        <Link href={`/match/${next}`} className="text-[var(--accent)] hover:underline">
          Next: {getMatch(next)!.match.title} →
        </Link>
      </nav>
    </main>
  );
}
