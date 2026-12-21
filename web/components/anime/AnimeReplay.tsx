"use client";

import { useEffect, useMemo, useState } from "react";
import type { GoalReplay, Match, Shot } from "@/lib/types";
import { teamColour } from "@/lib/teams";
import { displayMinute, nameLookup, pct } from "@/lib/format";
import { buildEngine, IMPACT, type Engine } from "./engine";
import { DrawnBall, DrawnDefs, DrawnGoal, DrawnPitch, INK, lift } from "./Drawn";
import { Athlete } from "./Athlete";
import { kitFor } from "./kits";

const SCREEN_W = 160, SCREEN_H = 90;

type Props = {
  replay: GoalReplay;
  shot?: Shot;
  match: Match;
  /** change to restart */
  playKey?: number;
  /** render one frame at this time (seconds) instead of playing (a poster, or for testing) */
  fixedTime?: number;
  /** start playing from this many seconds in (to skip a long build-up) */
  startAt?: number;
};

/** Pseudo-random but stable per frame, so speed lines flicker like hand-drawn frames. */
function rand(seed: number) {
  const x = Math.sin(seed * 12.9898) * 43758.5453;
  return x - Math.floor(x);
}

/** Smoothed camera: frames the ball, zooms in for the shot and onto the goal for the celebration. */
function camera(e: Engine, t: number) {
  const samples = 8;
  let cx = 0, cy = 0;
  for (let i = 0; i < samples; i++) {
    const { p } = e.ball(Math.max(t - i * 0.09, 0));
    cx += p[0];
    cy += p[1];
  }
  cx /= samples;
  cy /= samples;
  const ph = e.phase(t);
  let w = 36;
  if (ph === "shot") w = 36 - 10 * Math.min((t - e.shotStart) / 0.6, 1);
  if (ph === "impact" || ph === "goal") {
    // first the ball in the net, then swing over to the celebrating scorer
    const k = Math.min((t - e.shotEnd) / 0.5, 1);
    w = 26;
    cx = cx + (e.end[0] - 3 - cx) * k;
    cy = cy + (e.end[1] - 2 - cy) * k;
    const k2 = Math.min(Math.max((t - e.shotEnd - 1.1) / 0.8, 0), 1);
    const scorer = e.players(t).find((p) => p.scorer);
    if (scorer && k2 > 0) {
      const ease = k2 * k2 * (3 - 2 * k2);
      cx += (scorer.p[0] + 2 - cx) * ease;
      cy += (scorer.p[1] - 2.5 - cy) * ease;
      w = 26 + 8 * ease;
    }
  }
  const h = (w * SCREEN_H) / SCREEN_W;
  // look a little ahead (towards goal) and keep inside the world
  cx = Math.min(Math.max(cx + 3, w / 2 - 6), 126 - w / 2);
  cy = Math.min(Math.max(cy - 1.5, h / 2 - 6), 86 - h / 2);
  return { x: cx - w / 2, y: cy - h / 2, w, h };
}

export default function AnimeReplay({ replay, shot, match, playKey = 0, fixedTime, startAt = 0 }: Props) {
  const engine = useMemo(() => buildEngine(replay, shot), [replay, shot]);
  const name = useMemo(() => nameLookup(match), [match]);
  const jersey = useMemo(() => {
    const m = new Map<string, number>();
    for (const team of Object.values(match.lineups)) for (const p of team) m.set(p.name, p.jersey);
    return m;
  }, [match]);
  const [now, setNow] = useState(startAt);

  useEffect(() => {
    if (fixedTime !== undefined) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0, start = 0;
    const tick = (ms: number) => {
      if (!start) start = ms;
      const t = reduce ? engine.shotEnd + IMPACT + 0.6 : startAt + (ms - start) / 1000;
      setNow(Math.min(t, engine.total));
      if (t < engine.total && !reduce) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [engine, playKey, fixedTime, startAt]);

  const t = fixedTime ?? now;
  const ph = engine.phase(t);
  const cam = camera(engine, t);
  const ball = engine.ball(t);
  // draw back to front, and the scorer always on top
  const people = engine.players(t).sort((a, b) => Number(a.scorer) - Number(b.scorer) || a.p[1] - b.p[1]);
  const attack = replay.team;
  const defend = match.home === attack ? match.away : match.home;
  const short = (n: string) => name(n).split(" ").slice(-1)[0].toUpperCase();

  // impact: shake + inverted ink frame
  const sinceShot = t - engine.shotEnd;
  const shaking = sinceShot > 0 && sinceShot < 0.6;
  const shake = shaking ? [(rand(t * 60) - 0.5) * 1.6, (rand(t * 60 + 3) - 0.5) * 1.6] : [0, 0];
  const inverted = sinceShot > 0 && sinceShot < 0.16;
  const flash = sinceShot > 0.16 && sinceShot < 0.5 ? 1 - (sinceShot - 0.16) / 0.34 : 0;

  const trail: [number, number][] =
    ph === "shot" || (ph === "build" && ball.z > 0.4)
      ? Array.from({ length: 10 }, (_, i) => {
          const b = engine.ball(Math.max(t - i * 0.035, 0));
          const [x, y] = lift(b.p[0], b.p[1], b.z);
          return [x, y] as [number, number];
        })
      : [];

  const goalK = ph === "goal" ? Math.min((t - engine.shotEnd - IMPACT) / 0.35, 1) : 0;
  const pop = goalK ? 1 + 0.25 * Math.sin(goalK * Math.PI) : 0;
  // after the first burst, the GOAL!! badge shrinks into the corner so the celebration shows
  const settle = ph === "goal" ? Math.min(Math.max((t - engine.shotEnd - IMPACT - 1.2) / 0.4, 0), 1) : 0;
  const xgFill = ph === "shot" ? Math.min((t - engine.shotStart) / 0.8, 1) * replay.xg : ph === "intro" || ph === "build" ? 0 : replay.xg;

  return (
    <div
      className="relative w-full overflow-hidden rounded-2xl border-2 border-black bg-black"
      style={{ aspectRatio: "16 / 9" }}
      data-shot-start={engine.shotStart.toFixed(2)}
      data-shot-end={engine.shotEnd.toFixed(2)}
      data-total={engine.total.toFixed(2)}
    >
      {/* the world, seen through the camera */}
      <svg
        viewBox={`${cam.x + shake[0]} ${cam.y + shake[1]} ${cam.w} ${cam.h}`}
        className="absolute inset-0 h-full w-full"
        style={{ filter: inverted ? "invert(1) grayscale(1) contrast(2.2)" : ph === "shot" ? "saturate(1.25) contrast(1.08)" : undefined }}
        role="img"
        aria-label={`Anime replay of ${name(replay.player)}'s goal, ${displayMinute(replay.minute, replay.period)}`}
      >
        <DrawnDefs />
        <DrawnPitch />
        <DrawnGoal bulge={sinceShot > 0 ? Math.max(0, Math.sin(Math.min(sinceShot / 0.5, 1) * Math.PI) * 1.2 + (sinceShot > 0.5 ? 0.35 : 0)) : 0} ballY={engine.end[1]} />
        {people.map((s) => (
          <Athlete
            key={s.id}
            s={s}
            t={t}
            kit={kitFor(s.attacking ? attack : defend, s.keeper)}
            ballScreen={[...lift(ball.p[0], ball.p[1], ball.z)] as [number, number]}
            target={[...lift(engine.end[0], engine.end[1], engine.endZ)] as [number, number]}
            number={s.name ? jersey.get(s.name) : undefined}
            label={s.onBall || (s.scorer && ph === "goal") ? short(s.name!) : undefined}
          />
        ))}
        <DrawnBall p={ball.p} z={ball.z} spin={ball.spin} trail={trail} />
      </svg>

      {/* screen-space overlays: speed lines, flash, manga lettering */}
      <svg viewBox={`0 0 ${SCREEN_W} ${SCREEN_H}`} className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
        {ph === "shot" && (
          <g>
            <rect width={SCREEN_W} height={SCREEN_H} fill="url(#vignette)" />
            {Array.from({ length: 44 }, (_, i) => {
              const a = rand(i * 7 + Math.floor(t * 24)) * Math.PI * 2;
              const r0 = 34 + rand(i + Math.floor(t * 24)) * 20;
              const cx = SCREEN_W / 2, cy = SCREEN_H / 2;
              return (
                <path
                  key={i}
                  d={`M${cx + Math.cos(a) * r0} ${cy + Math.sin(a) * r0 * 0.7} L${cx + Math.cos(a - 0.012) * 120} ${cy + Math.sin(a - 0.012) * 84} L${cx + Math.cos(a + 0.012) * 120} ${cy + Math.sin(a + 0.012) * 84} z`}
                  fill="white"
                  opacity={0.55}
                />
              );
            })}
          </g>
        )}
        <defs>
          <radialGradient id="vignette" cx="50%" cy="50%" r="70%">
            <stop offset="55%" stopColor="black" stopOpacity="0" />
            <stop offset="100%" stopColor="black" stopOpacity="0.55" />
          </radialGradient>
        </defs>

        {flash > 0 && <rect width={SCREEN_W} height={SCREEN_H} fill="white" opacity={flash * 0.85} />}

        {/* intro title card */}
        {ph === "intro" && (
          <g transform={`translate(${Math.min(t / 0.25, 1) * 8 - 8} 0)`}>
            <polygon points="0,58 92,52 98,74 0,80" fill={INK} />
            <polygon points="0,60 88,55 92,70 0,76" fill={teamColour(attack)} />
            <text x={6} y={70} fontFamily="var(--font-anime)" fontSize={11} fill={INK}>
              {displayMinute(replay.minute, replay.period)} {short(replay.player)}
            </text>
          </g>
        )}

        {/* xG power level */}
        {(ph === "shot" || ph === "impact") && (
          <g transform="translate(6 6)">
            <rect width={58} height={14} rx={1.5} fill="white" stroke={INK} strokeWidth={0.8} />
            <text x={3} y={6} fontFamily="var(--font-anime)" fontSize={4.6} fill={INK} letterSpacing={0.3}>
              XG POWER LEVEL
            </text>
            <rect x={3} y={8} width={40} height={3.4} fill="#e5e7eb" stroke={INK} strokeWidth={0.5} />
            <rect x={3} y={8} width={40 * xgFill} height={3.4} fill="#ef4444" />
            <text x={45} y={11.4} fontFamily="var(--font-anime)" fontSize={5.4} fill="#ef4444" stroke={INK} strokeWidth={0.25}>
              {pct(xgFill)}
            </text>
          </g>
        )}

        {/* GOAL!! burst */}
        {ph === "goal" && (
          <g
            transform={`translate(${SCREEN_W * (0.4 + 0.4 * settle)} ${SCREEN_H * (0.36 - 0.17 * settle)}) scale(${pop * (0.8 - 0.45 * settle)}) rotate(-6)`}
          >
            <polygon
              points={Array.from({ length: 28 }, (_, i) => {
                const a = (i / 28) * Math.PI * 2;
                const r = i % 2 ? 26 : 38 + rand(i) * 6;
                return `${Math.cos(a) * r * 1.35},${Math.sin(a) * r * 0.78}`;
              }).join(" ")}
              fill="#fde047"
              stroke={INK}
              strokeWidth={1.4}
            />
            <text textAnchor="middle" y={6} fontFamily="var(--font-anime)" fontSize={24} fill="#ef4444" stroke={INK} strokeWidth={1.2} paintOrder="stroke" letterSpacing={1}>
              GOAL!!
            </text>
            <text textAnchor="middle" y={15} fontFamily="var(--font-anime)" fontSize={6.5} fill={INK}>
              {short(replay.player)} · {displayMinute(replay.minute, replay.period)} · XG {pct(replay.xg)}
            </text>
          </g>
        )}
      </svg>
    </div>
  );
}
