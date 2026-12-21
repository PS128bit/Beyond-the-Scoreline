"use client";

import { useMemo, useState, type Ref } from "react";
import { Scrollama, Step as ScrollStep } from "react-scrollama";
import type { MatchData } from "@/lib/types";
import type { Step, Story as StoryContent } from "@/content/stories";
import MatchVisual, { findShot, shotTime } from "./MatchVisual";

/** The scrollytelling block: one pinned visual, text cards scroll past it. */
export default function Story({ data, story }: { data: MatchData; story: StoryContent }) {
  const [current, setCurrent] = useState(0);

  // The match clock each step shows: it never runs backwards as you scroll down.
  const times = useMemo(() => {
    const own = story.steps.map(
      (s) => s.upTo ?? (s.shot ? shotTime(findShot(data.shots, s.shot) ?? { minute: 0, second: 0 }) : 0),
    );
    return own.map((_, i) => Math.max(...own.slice(0, i + 1)));
  }, [data.shots, story.steps]);

  const step = story.steps[current];

  return (
    <section className="relative md:grid md:grid-cols-[2fr_3fr]">
      <div className="sticky top-0 z-0 h-[min(60svh,calc(68vw+96px))] bg-[var(--bg)] md:order-2 md:h-svh">
        <MatchVisual data={data} step={step} time={times[current]} />
      </div>
      <div className="relative z-10 pb-[40svh] md:order-1">
        <Scrollama offset={0.6} onStepEnter={({ data: i }: { data: number }) => setCurrent(i)}>
          {story.steps.map((s, i) => (
            <ScrollStep data={i} key={i}>
              <StepCard step={s} index={i} active={i === current} />
            </ScrollStep>
          ))}
        </Scrollama>
      </div>
    </section>
  );
}

function StepCard({ step, index, active, ref }: { step: Step; index: number; active: boolean; ref?: Ref<HTMLDivElement> }) {
  // react-scrollama passes extra props (entry, data-*) to its child; we only keep the ref.
  return (
    <div ref={ref} className="mx-4 my-[45svh] first:mt-[10svh] md:mx-10 md:my-[60svh]">
      <article
        className={`rounded-2xl border border-foreground/10 bg-[var(--card)]/95 p-5 shadow-2xl backdrop-blur transition-opacity duration-500 md:p-6 ${
          active ? "opacity-100" : "opacity-40"
        }`}
      >
        <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-foreground/40">Step {index + 1}</p>
        <h3 className="text-lg font-bold leading-snug md:text-xl">{step.title}</h3>
        <p className="mt-2 text-[15px] leading-relaxed text-foreground/80">{step.body}</p>
        {step.stat && (
          <p className="mt-4 flex items-baseline gap-2 border-t border-foreground/10 pt-3">
            <span className="text-3xl font-black tabular-nums text-[var(--accent)]">{step.stat.value}</span>
            <span className="text-sm text-foreground/60">{step.stat.label}</span>
          </p>
        )}
      </article>
    </div>
  );
}
