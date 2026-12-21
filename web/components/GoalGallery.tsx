"use client";

import { useMemo, useState } from "react";
import type { MatchData } from "@/lib/types";
import { teamColour } from "@/lib/teams";
import { displayMinute, nameLookup, pct } from "@/lib/format";
import Pitch from "./Pitch";
import GoalReplay from "./GoalReplay";
import GoalVideo from "./GoalVideo";
import AnimeGoal from "./anime/AnimeGoal";
import { VIDEOS, videoStart } from "@/content/videos";

/** Every goal in the match, replayed from the event data. Pick one to watch the move. */
export default function GoalGallery({ data }: { data: MatchData }) {
  const { match, replays } = data;
  const name = useMemo(() => nameLookup(match), [match]);
  const [index, setIndex] = useState(0);
  const [playKey, setPlayKey] = useState(0);
  const [view, setView] = useState<"anime" | "data">("anime");
  if (!replays.length) return null;
  const replay = replays[index];
  const shot = data.shots.find((s) => s.id === replay.shot_id);
  const video = VIDEOS[match.slug];

  return (
    <section className="mx-auto max-w-4xl px-5 py-16" aria-labelledby="replays-title">
      <h2 id="replays-title" className="text-2xl font-bold">
        Every goal, replayed
      </h2>
      <p className="mt-2 max-w-xl text-foreground/60">
        Each move redrawn from the event data at real speed: every pass, carry and the shot, with long pauses on the
        ball shortened. Watch it as an anime scene or as the plain data on the pitch.
      </p>

      <div className="mt-6 flex flex-wrap gap-2" role="tablist" aria-label="Goals">
        {replays.map((r, i) => (
          <button
            key={r.shot_id}
            type="button"
            role="tab"
            aria-selected={i === index}
            onClick={() => {
              setIndex(i);
              setPlayKey((k) => k + 1);
            }}
            className={`flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm transition focus-visible:outline-2 focus-visible:outline-[var(--accent)] ${
              i === index ? "border-foreground/60 bg-foreground/10" : "border-foreground/15 hover:border-foreground/40"
            }`}
          >
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: teamColour(r.team) }} />
            <span className="tabular-nums text-foreground/60">{displayMinute(r.minute, r.period)}</span>
            {name(r.player).split(" ").slice(-1)[0]}
          </button>
        ))}
      </div>

      <div className="mt-4 inline-flex rounded-full border border-foreground/15 p-1" role="group" aria-label="Replay style">
        {(["anime", "data"] as const).map((v) => (
          <button
            key={v}
            type="button"
            aria-pressed={view === v}
            onClick={() => {
              setView(v);
              setPlayKey((k) => k + 1);
            }}
            className={`min-h-11 rounded-full px-4 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-[var(--accent)] ${
              view === v ? "bg-foreground text-background" : "text-foreground/70 hover:text-foreground"
            }`}
          >
            {v === "anime" ? "Anime replay" : "Data replay"}
          </button>
        ))}
      </div>

      <div className={`mt-4 grid gap-4 ${video && view === "data" ? "md:grid-cols-2" : ""}`}>
      {view === "anime" ? (
        <AnimeGoal replay={replay} shot={shot} match={match} playKey={playKey} />
      ) : (
      <div className="overflow-hidden rounded-2xl border border-foreground/10 self-start">
        <svg viewBox="-1 -1 122 82" className="block w-full" role="img" aria-label={`Replay of ${name(replay.player)}'s goal`}>
          <Pitch />
          <GoalReplay
            key={replay.shot_id + playKey}
            replay={replay}
            isHome={replay.team === match.home}
            name={name}
            playKey={playKey}
          />
        </svg>
      </div>
      )}
      {video && (
        <GoalVideo
          key={replay.shot_id}
          videoId={video.videoId}
          channel={video.channel}
          embed={video.embed}
          official={video.official}
          start={videoStart(match.slug, replay.minute, replay.player)}
          title={`${name(replay.player)}, ${displayMinute(replay.minute, replay.period)}, ${match.title}`}
        />
      )}
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-sm text-foreground/60">
        <span>
          {name(replay.player)} · {displayMinute(replay.minute, replay.period)} ·{" "}
          {replay.actions.length} {replay.actions.length === 1 ? "action" : "actions"} · our xG{" "}
          <span className="font-semibold text-[var(--accent)]">{pct(replay.xg)}</span>
        </span>
        <button
          type="button"
          onClick={() => setPlayKey((k) => k + 1)}
          className="min-h-11 rounded-full bg-foreground/10 px-4 font-semibold text-foreground hover:bg-foreground/20 focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
        >
          ▶ Replay
        </button>
      </div>
    </section>
  );
}
