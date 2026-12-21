"use client";

import { useMemo, useState } from "react";
import * as d3 from "d3";
import type { MatchData, Shot } from "@/lib/types";
import type { Step } from "@/content/stories";
import { teamColour, teamInk } from "@/lib/teams";
import { displayMinute, formatFormation, nameLookup, pct } from "@/lib/format";
import Pitch, { orient } from "./Pitch";
import ShotMarker, { radius } from "./ShotMarker";
import { POSITION_XY } from "./positions";
import XgTimeline from "./XgTimeline";
import GoalReplay from "./GoalReplay";

export const shotTime = (s: Pick<Shot, "minute" | "second">) => s.minute + s.second / 60;

export function findShot(shots: Shot[], q?: Step["shot"]) {
  if (!q) return undefined;
  return shots.find((s) => s.minute === q.minute && s.player.includes(q.player));
}

type Props = { data: MatchData; step: Step; time: number };

export default function MatchVisual({ data, step, time }: Props) {
  const { match, shots } = data;
  const name = useMemo(() => nameLookup(match), [match]);
  const [selected, setSelected] = useState<Shot | null>(null);
  const isHome = (team: string) => team === match.home;
  const focus = step.kind === "moment" ? findShot(shots, step.shot) : undefined;
  const replay = focus ? data.replays.find((r) => r.shot_id === focus.id) : undefined;
  // Each goal moment first replays the move at real speed, then zooms in on the shot.
  const [doneFor, setDoneFor] = useState<string | null>(null);
  const [playKey, setPlayKey] = useState(0);
  const replaying = !!replay && doneFor !== replay.shot_id;
  const pitchKinds = ["lineups", "shots", "passes", "moment", "fulltime"];
  const showPitch = pitchKinds.includes(step.kind);

  // Zoom into the attacking third for a single moment.
  let zoom = "translate(0px, 0px) scale(1)";
  let markerScale = 1;
  if (focus && !replaying) {
    const [fx, fy] = orient(focus.location[0], focus.location[1], isHome(focus.team));
    const k = 2.4;
    const w = 120 / k, h = 80 / k;
    const x0 = fx > 60 ? 120 - w + 1 : -1;
    const y0 = Math.min(Math.max(fy - h / 2, -1), 80 - h + 1);
    zoom = `translate(${-x0 * k}px, ${-y0 * k}px) scale(${k})`;
    markerScale = 0.55; // keep markers a sensible size when zoomed in
  } else if (replay && replaying) {
    // Frame the whole move: fit its bounding box (3:2, at least half a pitch wide).
    const pts = replay.actions.flatMap((a) => [a.start, a.end]).map((p) => orient(p[0], p[1], isHome(replay.team)));
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    const w = Math.min(Math.max(Math.max(...xs) - Math.min(...xs) + 16, (Math.max(...ys) - Math.min(...ys) + 14) * 1.5, 60), 122);
    const h = w / 1.5;
    const cx = (Math.max(...xs) + Math.min(...xs)) / 2, cy = (Math.max(...ys) + Math.min(...ys)) / 2;
    const x0 = Math.min(Math.max(cx - w / 2, -1), 121 - w);
    const y0 = Math.min(Math.max(cy - h / 2, -1), 81 - h);
    const k = 122 / w;
    zoom = `translate(${-1 - x0 * k}px, ${-1 - y0 * k}px) scale(${k})`;
  }

  const visibleShots = replaying
    ? []
    : step.kind === "moment" && focus
      ? shots.filter((s) => shotTime(s) <= shotTime(focus))
      : step.kind === "shots" || step.kind === "fulltime"
        ? shots.filter((s) => shotTime(s) <= time)
        : [];

  // While a goal's build-up is replaying, the scoreboard hasn't changed yet.
  const clock = replaying ? time - 0.02 : time;
  const goalsSoFar = match.goals.filter((g) => g.minute + g.second / 60 <= clock + 0.01);
  const score = (team: string) => goalsSoFar.filter((g) => g.team === team).length;

  return (
    <div className="flex h-full w-full flex-col gap-2 p-3 md:p-6">
      {/* Scoreboard */}
      <div className="flex items-center justify-center gap-3 text-sm font-semibold tabular-nums md:text-base" aria-live="polite">
        <TeamChip team={match.home} />
        <span className="rounded-md bg-foreground/10 px-2.5 py-1 text-lg md:text-xl">
          {score(match.home)}–{score(match.away)}
        </span>
        <TeamChip team={match.away} square />
        <span className="ml-1 w-14 text-xs font-normal text-foreground/50">
          {time > 0 ? displayMinute(Math.floor(Math.min(time, data.timeline.end_minute - 1))) : "KO"}
        </span>
      </div>

      <div className="relative min-h-0 flex-1">
        {/* Pitch visuals */}
        <svg
          viewBox="-1 -1 122 82"
          className="absolute inset-0 h-full w-full transition-opacity duration-500"
          style={{ opacity: showPitch ? 1 : 0 }}
          role="img"
          aria-label={ariaFor(step, match.home, match.away)}
          onClick={() => setSelected(null)}
        >
          <defs>
            <clipPath id="pitch-clip">
              <rect x={-1} y={-1} width={122} height={82} />
            </clipPath>
          </defs>
          <g clipPath="url(#pitch-clip)">
          <g style={{ transform: zoom, transition: "transform 900ms cubic-bezier(.2,.7,.2,1)" }}>
            <Pitch />

            {/* Line-ups */}
            <g style={{ opacity: step.kind === "lineups" ? 1 : 0, transition: "opacity 500ms" }}>
              {[match.home, match.away].map((team) =>
                match.lineups[team]
                  .filter((p) => p.starter && p.position && POSITION_XY[p.position])
                  .map((p) => {
                    const [px, py] = POSITION_XY[p.position!];
                    const [x, y] = orient(px, py, isHome(team));
                    return (
                      <g key={team + p.name}>
                        <circle cx={x} cy={y} r={2.6} fill={teamColour(team)} />
                        <text x={x} y={y + 0.9} textAnchor="middle" fontSize={2.4} fontWeight={700} fill="#0b0f0c">
                          {p.jersey}
                        </text>
                        <text x={x} y={y + 5.4} textAnchor="middle" fontSize={2} fill="white" opacity={0.85}>
                          {short(p.nickname)}
                        </text>
                      </g>
                    );
                  }),
              )}
              {[match.home, match.away].map((team) => (
                <text
                  key={team}
                  x={isHome(team) ? 90 : 30}
                  y={-0.2}
                  textAnchor="middle"
                  fontSize={2.6}
                  fill="white"
                  opacity={0.6}
                  dominantBaseline="hanging"
                  dy={1.4}
                >
                  {formatFormation(match.formations[team])}
                </text>
              ))}
            </g>

            {/* Pass network */}
            {step.kind === "passes" && step.team && <PassLayer data={data} team={step.team} isHome={isHome(step.team)} />}

            {/* Freeze frame for the moment */}
            {focus && !replaying && <FreezeFrame shot={focus} isHome={isHome(focus.team)} />}

            {/* Animated build-up */}
            {replay && replaying && (
              <GoalReplay
                key={replay.shot_id + playKey}
                replay={replay}
                isHome={isHome(replay.team)}
                name={name}
                playKey={playKey}
                onDone={() => setDoneFor(replay.shot_id)}
              />
            )}

            {/* Shots */}
            {visibleShots.map((s) => {
              const [x, y] = orient(s.location[0], s.location[1], isHome(s.team));
              const isFocus = focus?.id === s.id;
              return (
                <g
                  key={s.id}
                  className="cursor-pointer"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelected(s);
                  }}
                >
                  <circle cx={x} cy={y} r={Math.max(radius(s.xg), 3)} fill="transparent" />
                  <ShotMarker
                    scale={markerScale}
                    x={x}
                    y={y}
                    xg={s.xg}
                    goal={s.outcome === "Goal"}
                    colour={teamColour(s.team)}
                    square={!isHome(s.team)}
                    emphasis={isFocus || selected?.id === s.id}
                    dim={!!focus && !isFocus}
                  />
                </g>
              );
            })}
          </g>
          </g>
        </svg>

        {/* xG timeline */}
        <div
          className="absolute inset-0 transition-opacity duration-500"
          style={{ opacity: step.kind === "timeline" ? 1 : 0, pointerEvents: step.kind === "timeline" ? "auto" : "none" }}
        >
          <XgTimeline data={data} upTo={time} />
        </div>

        {/* Shot detail (tap / click a shot) */}
        {replay && !replaying && (
          <button
            type="button"
            onClick={() => {
              setDoneFor(null);
              setPlayKey((k) => k + 1);
            }}
            className="absolute right-1 bottom-1 min-h-11 rounded-full bg-black/60 px-4 text-sm font-semibold text-white backdrop-blur hover:bg-black/75 focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
          >
            ▶ Replay the move
          </button>
        )}

        {!replaying && (selected || focus) && step.kind !== "timeline" && step.kind !== "lineups" && step.kind !== "passes" && (
          <ShotCard shot={(selected ?? focus)!} name={name} />
        )}
      </div>

      <Legend kind={step.kind} replaying={replaying} />
    </div>
  );
}

function TeamChip({ team, square }: { team: string; square?: boolean }) {
  return (
    <span className="flex items-center gap-1.5">
      <span
        className={square ? "inline-block h-2.5 w-2.5 rounded-[2px]" : "inline-block h-2.5 w-2.5 rounded-full"}
        style={{ background: teamInk(team) }}
      />
      {team}
    </span>
  );
}

function short(n: string) {
  const parts = n.split(" ");
  return parts.length > 1 ? parts[parts.length - 1] : n;
}

function ariaFor(step: Step, home: string, away: string) {
  switch (step.kind) {
    case "lineups":
      return `Starting line-ups of ${home} and ${away} on a pitch`;
    case "passes":
      return `Pass network for ${step.team}`;
    case "moment":
      return `Close-up of a shot, showing where every player stood`;
    default:
      return `Shot map of ${home} against ${away}`;
  }
}

function PassLayer({ data, team, isHome }: { data: MatchData; team: string; isHome: boolean }) {
  const net = data.passes[team];
  const byName = new Map(net.nodes.map((n) => [n.player, n]));
  const maxCount = d3.max(net.edges, (e) => e.count) ?? 1;
  const width = d3.scaleLinear().domain([3, maxCount]).range([0.25, 1.6]);
  const nodeR = d3.scaleSqrt().domain([0, d3.max(net.nodes, (n) => n.passes) ?? 1]).range([0.8, 3.6]);
  const colour = teamColour(team);
  return (
    <g>
      {net.edges.map((e) => {
        const a = byName.get(e.from), b = byName.get(e.to);
        if (!a || !b) return null;
        const [x1, y1] = orient(a.x, a.y, isHome);
        const [x2, y2] = orient(b.x, b.y, isHome);
        return (
          <line
            key={e.from + e.to}
            x1={x1} y1={y1} x2={x2} y2={y2}
            stroke={colour}
            strokeOpacity={0.15 + 0.6 * (e.count / maxCount)}
            strokeWidth={width(e.count)}
            strokeLinecap="round"
          />
        );
      })}
      {net.nodes.map((n) => {
        const [x, y] = orient(n.x, n.y, isHome);
        return (
          <g key={n.player}>
            <circle cx={x} cy={y} r={nodeR(n.passes) + 0.6} fill="var(--pitch)" stroke={colour} strokeWidth={0.4} />
            <text x={x} y={y + 0.8} textAnchor="middle" fontSize={2.2} fontWeight={700} fill="white">
              {n.jersey}
            </text>
            <text x={x} y={y + nodeR(n.passes) + 3.4} textAnchor="middle" fontSize={1.9} fill="white" opacity={0.8}>
              {short(n.nickname)}
            </text>
          </g>
        );
      })}
    </g>
  );
}

function FreezeFrame({ shot, isHome }: { shot: Shot; isHome: boolean }) {
  const colour = teamColour(shot.team);
  const [sx, sy] = orient(shot.location[0], shot.location[1], isHome);
  const end = shot.end_location ?? [120, 40];
  const [ex, ey] = orient(Math.min(end[0], 120.5), end[1], isHome);
  const [p1x, p1y] = orient(120, 36, isHome);
  const [p2x, p2y] = orient(120, 44, isHome);
  return (
    <g>
      {/* the shooting cone: everyone inside it could block */}
      <polygon points={`${sx},${sy} ${p1x},${p1y} ${p2x},${p2y}`} fill={colour} fillOpacity={0.12} />
      {shot.freeze_frame.map(([x0, y0, mate, keeper], i) => {
        const [x, y] = orient(x0, y0, isHome);
        return mate ? (
          <circle key={i} cx={x} cy={y} r={0.9} fill={colour} fillOpacity={0.55} />
        ) : (
          <circle
            key={i}
            cx={x}
            cy={y}
            r={keeper ? 1.1 : 0.9}
            fill={keeper ? "none" : "#9ca3af"}
            stroke={keeper ? "#fde047" : "none"}
            strokeWidth={0.45}
          />
        );
      })}
      <line x1={sx} y1={sy} x2={ex} y2={ey} stroke="white" strokeWidth={0.3} strokeDasharray="0.9 0.6" opacity={0.85} />
    </g>
  );
}

function ShotCard({ shot, name }: { shot: Shot; name: (n: string | null) => string }) {
  return (
    <div className="pointer-events-none absolute bottom-1 left-1 max-w-[16rem] rounded-lg bg-black/75 px-3 py-2 text-xs text-white leading-relaxed backdrop-blur md:text-sm">
      <div className="font-semibold">
        {name(shot.player)} <span className="font-normal text-white/60">· {displayMinute(shot.minute, shot.period)}</span>
      </div>
      <div>
        <span className="font-semibold text-[var(--accent)]">{pct(shot.xg)}</span> chance ·{" "}
        {shot.outcome === "Goal" ? "Goal" : shot.outcome.toLowerCase()}
      </div>
      <div className="text-white/60">
        {shot.shot_type !== "Open Play" ? `${shot.shot_type}, ` : ""}
        {shot.body_part.toLowerCase()}
        {shot.technique !== "Normal" ? `, ${shot.technique.toLowerCase()}` : ""}
        {shot.assist ? ` · from ${name(shot.assist)}` : ""}
      </div>
    </div>
  );
}

function Legend({ kind, replaying }: { kind: Step["kind"]; replaying: boolean }) {
  const text: Record<Step["kind"], string> = {
    lineups: "Starting XIs and formations",
    shots: "Size = xG · filled = goal · outline = missed · tap a shot",
    fulltime: "Every shot · size = xG · filled = goal · tap a shot",
    timeline: "Cumulative xG: the running total of chance quality",
    passes: "Average pass positions · line thickness = passes between players",
    moment: "Grey = defenders · yellow ring = keeper · shaded = shooting cone",
  };
  return (
    <p className="text-center text-[11px] text-foreground/50 md:text-xs">
      {replaying ? "The move at real speed · solid = pass · dashed = carry · yellow = shot" : text[kind]}
    </p>
  );
}
