"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { GoalReplay as Replay } from "@/lib/types";
import { teamColour } from "@/lib/teams";
import { orient } from "./Pitch";

/** Long pauses between actions (a player waiting on the ball) are shortened to this many seconds. */
const MAX_GAP = 0.6;
/** Penalties and direct free kicks are one action; give them a short run-up. */
const LEAD_IN = 0.5;

type Scheduled = Replay["actions"][number] & { at: number };

/** Re-time the move: real speed for every pass and carry, long gaps squeezed out. */
export function schedule(replay: Replay): { actions: Scheduled[]; total: number } {
  let clock = LEAD_IN;
  let prevEnd = 0;
  const actions = replay.actions.map((a, i) => {
    if (i > 0) clock += Math.min(Math.max(a.t - prevEnd, 0), MAX_GAP);
    const at = clock;
    clock += a.duration;
    prevEnd = a.t + a.duration;
    return { ...a, at };
  });
  return { actions, total: clock + 0.4 };
}

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const short = (n: string, name: (n: string) => string) => {
  const s = name(n).split(" ");
  return s.length > 1 ? s[s.length - 1] : s[0];
};

type Props = {
  replay: Replay;
  isHome: boolean;
  name: (n: string) => string;
  /** change this number to restart the animation */
  playKey: number;
  onDone?: () => void;
};

/**
 * Animated build-up to a goal, drawn from event data at real speed: the ball travels along
 * every pass (solid), carry (dashed) and the shot (yellow), with the player on the ball named.
 * Where 360 data exists, the dots show every visible player at each moment.
 */
export default function GoalReplay({ replay, isHome, name, playKey, onDone }: Props) {
  const { actions, total } = useMemo(() => schedule(replay), [replay]);
  const [t, setT] = useState(0);
  const done = useRef(onDone);
  useEffect(() => {
    done.current = onDone;
  }, [onDone]);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let start = 0;
    const tick = (now: number) => {
      if (!start) start = now;
      const elapsed = reduce ? total : (now - start) / 1000;
      setT(Math.min(elapsed, total));
      if (elapsed < total) raf = requestAnimationFrame(tick);
      else done.current?.();
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playKey, total]);

  const colour = teamColour(replay.team);
  const o = (p: [number, number]) => orient(p[0], p[1], isHome);

  // Where is the ball, and whose action is it?
  let current = actions[0];
  for (const a of actions) if (a.at <= t) current = a;
  const k = Math.min(Math.max((t - current.at) / current.duration, 0), 1);
  const [sx, sy] = o(current.start);
  const [ex, ey] = o(current.end);
  const ball: [number, number] = t < current.at ? [sx, sy] : [lerp(sx, ex, k), lerp(sy, ey, k)];
  const finished = t >= total - 0.01;
  const frame = [...actions].reverse().find((a) => a.at <= t && a.frame)?.frame;

  return (
    <g>
      {/* 360 data: everyone the camera could see at this moment */}
      {frame?.map(([x0, y0, mate, keeper], i) => {
        const [x, y] = o([x0, y0]);
        return (
          <circle
            key={i}
            cx={x}
            cy={y}
            r={0.9}
            fill={mate ? colour : keeper ? "none" : "#9ca3af"}
            fillOpacity={mate ? 0.5 : 0.8}
            stroke={keeper ? "#fde047" : "none"}
            strokeWidth={0.4}
            style={{ transition: "cx 300ms linear, cy 300ms linear" }}
          />
        );
      })}

      {/* the path so far */}
      {actions.map((a, i) => {
        if (a.at > t) return null;
        const [x1, y1] = o(a.start);
        const [x2, y2] = o(a.end);
        const kk = Math.min((t - a.at) / a.duration, 1);
        const shot = a.type === "Shot";
        return (
          <g key={i}>
            <line
              x1={x1}
              y1={y1}
              x2={lerp(x1, x2, kk)}
              y2={lerp(y1, y2, kk)}
              stroke={shot ? "var(--accent)" : colour}
              strokeWidth={shot ? 0.6 : 0.4}
              strokeOpacity={a === current ? 1 : 0.55}
              strokeDasharray={a.type === "Carry" || a.type === "Dribble" ? "0.8 0.6" : undefined}
              strokeLinecap="round"
            />
            <circle cx={x1} cy={y1} r={0.7} fill={colour} opacity={0.9} />
          </g>
        );
      })}

      {/* the ball */}
      {!finished && (
        <circle cx={ball[0]} cy={ball[1]} r={1} fill="white" stroke="#0b0f0c" strokeWidth={0.25} />
      )}

      {/* who has it */}
      {!finished && (
        <text
          x={sx}
          y={sy - 2.4}
          textAnchor="middle"
          fontSize={2.6}
          fontWeight={700}
          fill="white"
          stroke="#0b0f0c"
          strokeWidth={0.5}
          paintOrder="stroke"
        >
          {short(current.player, name)}
        </text>
      )}

      {finished && (
        <text
          x={ex}
          y={ey - 3}
          textAnchor={isHome ? "start" : "end"}
          fontSize={4}
          fontWeight={900}
          fill="var(--accent)"
          stroke="#0b0f0c"
          strokeWidth={0.6}
          paintOrder="stroke"
        >
          GOAL
        </text>
      )}
    </g>
  );
}
