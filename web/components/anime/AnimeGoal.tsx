"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import type { GoalReplay, Match, Shot } from "@/lib/types";
import AnimeReplay from "./AnimeReplay";
import { buildEngine } from "./engine";

const noop = () => () => {};

type Props = { replay: GoalReplay; shot?: Shot; match: Match; playKey: number };

/**
 * The anime replay as it sits on the page: shows a still until it scrolls into view, then
 * plays. Long build-ups get a "skip to the shot" button.
 */
export default function AnimeGoal({ replay, shot, match, playKey }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);
  // drawn on the client only: the figures use trig whose last digits differ between server and browser
  const mounted = useSyncExternalStore(noop, () => true, () => false);
  const [skip, setSkip] = useState<{ at: number; key: number } | null>(null);
  const engine = useMemo(() => buildEngine(replay, shot), [replay, shot]);
  const skipTo = Math.max(engine.shotStart - 1.6, 0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setSeen(true), { threshold: 0.5 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // a fresh replay (new goal or the Replay button) starts from the beginning again
  const active = skip && skip.key === playKey ? skip.at : 0;

  return (
    <div ref={ref} className="relative">
      {!mounted ? (
        <div className="w-full rounded-2xl border-2 border-black bg-[#3d9a44]" style={{ aspectRatio: "16 / 9" }} />
      ) : (
      <AnimeReplay
        key={`${replay.shot_id}-${playKey}-${active}`}
        replay={replay}
        shot={shot}
        match={match}
        playKey={playKey}
        startAt={active}
        fixedTime={seen ? undefined : 0.3}
      />
      )}
      {seen && skipTo > 3 && active === 0 && (
        <button
          type="button"
          onClick={() => setSkip({ at: skipTo, key: playKey })}
          className="absolute bottom-3 right-3 min-h-11 rounded-full border-2 border-black bg-white px-4 text-sm font-semibold text-black shadow-[2px_2px_0_#000] hover:bg-yellow-200 focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
        >
          Skip to the shot ⏭
        </button>
      )}
    </div>
  );
}
