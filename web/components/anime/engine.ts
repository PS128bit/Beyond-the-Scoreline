/**
 * The "match engine" behind the anime goal replays.
 *
 * Everything is driven by real event data:
 *  - the ball follows every pass, carry and the shot, at real speed (long pauses squeezed out),
 *  - the players on the ball run between the spots where they really touched it,
 *  - everyone else starts from where they really stood at the moment of the shot (the shot's
 *    freeze frame) and shifts with the ball, the way a team keeps its shape.
 *
 * Coordinates are StatsBomb's (120 x 80), with the scoring team attacking to the right.
 */
import type { GoalReplay, Shot } from "@/lib/types";

export const SLOWMO = 2.4; // the shot plays this many times slower than real time
const INTRO = 1.1;
const MAX_GAP = 0.5;
export const IMPACT = 0.45;
export const CELEBRATE = 2.6;

export type Vec = [number, number];
export type Phase = "intro" | "build" | "shot" | "impact" | "goal";

type Act = GoalReplay["actions"][number] & { at: number; dur: number };

export type Engine = {
  total: number;
  shotStart: number;
  shotEnd: number;
  acts: Act[];
  /** ball ground position + height */
  ball: (t: number) => { p: Vec; z: number; spin: number };
  phase: (t: number) => Phase;
  players: (t: number) => PlayerState[];
  end: Vec;
  endZ: number;
};

export type PlayerState = {
  id: string;
  p: Vec;
  /** velocity, units per second (for running animation and facing) */
  v: Vec;
  attacking: boolean;
  keeper: boolean;
  name?: string;
  onBall: boolean;
  scorer: boolean;
  /** 0 = standing, 1 = full dive (keeper) */
  dive: number;
  diveDir: number;
  jump: number;
};

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const lerpV = (a: Vec, b: Vec, k: number): Vec => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
const ease = (k: number) => (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);
const dist = (a: Vec, b: Vec) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const clamp01 = (k: number) => Math.min(Math.max(k, 0), 1);

export function buildEngine(replay: GoalReplay, shot: Shot | undefined): Engine {
  // 1. Re-time the actions: real speed, long gaps squeezed, the shot in slow motion.
  let clock = INTRO;
  let prevEnd = 0;
  const acts: Act[] = replay.actions.map((a, i) => {
    if (i > 0) clock += Math.min(Math.max(a.t - prevEnd, 0), MAX_GAP);
    const isShot = a.type === "Shot";
    const dur = Math.max(a.duration, isShot ? 0.55 : 0.3) * (isShot ? SLOWMO : 1);
    const act = { ...a, at: clock, dur };
    clock += dur;
    prevEnd = a.t + a.duration;
    return act;
  });
  const shotAct = acts[acts.length - 1];
  const shotStart = shotAct.at;
  const shotEnd = shotAct.at + shotAct.dur;
  const total = shotEnd + IMPACT + CELEBRATE;

  const end: Vec = [Math.min(shotAct.end[0], 120), shotAct.end[1]];
  const endZ = shot?.end_location?.[2] ?? (shot?.body_part === "Head" ? 1.6 : 0.6);

  // 2. Ball path. Long passes and crosses fly; free kicks curl.
  function ball(t: number) {
    if (t <= acts[0].at) return { p: acts[0].start as Vec, z: 0, spin: 0 };
    let a = acts[0];
    for (const x of acts) if (x.at <= t) a = x;
    const k = clamp01((t - a.at) / a.dur);
    const s = a.start as Vec;
    const e: Vec = a.type === "Shot" ? end : (a.end as Vec);
    const d = dist(s, e);
    let p = lerpV(s, e, a.type === "Shot" ? k : ease(k));
    let z = 0;
    if (a.type === "Pass") {
      const peak = a.cross ? Math.min(3 + d * 0.06, 5) : d > 28 ? Math.min(d * 0.1, 5) : 0;
      z = 4 * peak * k * (1 - k);
    } else if (a.type === "Shot") {
      const set = replay.shot_type === "Free Kick";
      const peak = set ? 2.6 : 0.6 + endZ * 0.4;
      z = Math.max(4 * peak * k * (1 - k) * (1 - k) + endZ * k * k, 0);
      if (set) {
        // curl: bend sideways, back onto target at the end
        const nx = -(e[1] - s[1]) / (d || 1), ny = (e[0] - s[0]) / (d || 1);
        const bend = 3.2 * Math.sin(Math.PI * k);
        p = [p[0] + nx * bend, p[1] + ny * bend];
      }
    }
    // after the shot: the ball nestles into the net
    if (t > shotEnd) {
      const k2 = clamp01((t - shotEnd) / 0.5);
      p = [end[0] + 1.6 * Math.sin((k2 * Math.PI) / 2), end[1]];
      z = endZ * (1 - k2 * 0.6);
    }
    return { p, z, spin: t * (a.type === "Carry" ? 3 : 9) };
  }

  const phase = (t: number): Phase =>
    t < INTRO ? "intro" : t < shotStart ? "build" : t < shotEnd ? "shot" : t < shotEnd + IMPACT ? "impact" : "goal";

  // 3. Players on the ball: anchor points where they really touched it.
  type Anchor = { t: number; p: Vec };
  const named = new Map<string, Anchor[]>();
  const add = (n: string, a: Anchor) => named.set(n, [...(named.get(n) ?? []), a]);
  acts.forEach((a, i) => {
    add(a.player, { t: a.at, p: a.start as Vec });
    if (a.type === "Carry" || a.type === "Dribble") add(a.player, { t: a.at + a.dur, p: a.end as Vec });
    const next = acts[i + 1];
    if (a.type === "Pass" && next) add(next.player, { t: a.at + a.dur, p: a.end as Vec });
  });
  for (const list of named.values()) list.sort((x, y) => x.t - y.t);
  const ballAt = (t: number) => ball(Math.min(t, shotStart)).p;
  const ballShot = ballAt(shotStart);

  function namedPos(list: Anchor[], t: number): Vec {
    if (t <= list[0].t) {
      // jog towards the first touch, keeping pace with the play
      const b = ballAt(t), b0 = ballAt(list[0].t);
      return [list[0].p[0] + (b[0] - b0[0]) * 0.35, list[0].p[1] + (b[1] - b0[1]) * 0.35];
    }
    for (let i = 0; i < list.length - 1; i++) {
      if (t <= list[i + 1].t) {
        const k = (t - list[i].t) / Math.max(list[i + 1].t - list[i].t, 0.01);
        return lerpV(list[i].p, list[i + 1].p, clamp01(k));
      }
    }
    const last = list[list.length - 1];
    const b = ballAt(t), b0 = ballAt(last.t);
    return [last.p[0] + (b[0] - b0[0]) * 0.3, last.p[1] + (b[1] - b0[1]) * 0.3];
  }

  // 4. Everyone else, from the freeze frame at the shot.
  const frame = (shot?.freeze_frame ?? []).map(([x, y, mate, keeper]) => ({ p: [x, y] as Vec, mate: !!mate, keeper: !!keeper }));
  // remove the anonymous teammate standing where a named player is at the shot
  for (const [n, list] of named) {
    if (n === replay.player) continue;
    const at = namedPos(list, shotStart);
    let best = -1, bd = 4;
    frame.forEach((f, i) => {
      if (f.mate && dist(f.p, at) < bd) { bd = dist(f.p, at); best = i; }
    });
    if (best >= 0) frame.splice(best, 1);
  }
  // no freeze frame (old data, penalties): put a keeper on his line
  if (!frame.some((f) => f.keeper)) frame.push({ p: [119, 40], mate: false, keeper: true });

  function crowdPos(p: Vec, t: number, keeper: boolean): Vec {
    const b = ballAt(t);
    const k = keeper ? 0.05 : 0.35;
    return [p[0] + (b[0] - ballShot[0]) * k, p[1] + (b[1] - ballShot[1]) * (keeper ? 0.15 : k)];
  }

  function players(t: number): PlayerState[] {
    const dt = 0.06;
    const out: PlayerState[] = [];
    const current = acts.reduce((c, a) => (a.at <= t ? a : c), acts[0]);
    const celebrating = t > shotEnd + IMPACT;
    // the scorer peels away towards the nearest touchline, then leaps
    const celebrate = (p0: Vec, tt: number): Vec => {
      const k = clamp01((tt - shotEnd - 0.2) / 1.3);
      const side = Math.sign(p0[1] - 40) || 1;
      return [p0[0] - 2.5 * ease(k), p0[1] + side * 6 * ease(k)];
    };
    for (const [n, list] of named) {
      const scorer = n === replay.player;
      let p = namedPos(list, t), q = namedPos(list, t - dt);
      if (scorer && t > shotEnd) {
        const base = namedPos(list, shotEnd);
        p = celebrate(base, t);
        q = celebrate(base, t - dt);
      }
      let jump = 0;
      const tj = t - shotEnd - 1.6;
      if (scorer && celebrating && tj > 0 && tj < 0.7) jump = Math.sin((tj / 0.7) * Math.PI) * 2.2;
      out.push({
        id: n, p, v: [(p[0] - q[0]) / dt, (p[1] - q[1]) / dt], attacking: true, keeper: false, name: n,
        onBall: current.player === n && t < shotEnd, scorer, dive: 0, diveDir: 0, jump,
      });
    }
    frame.forEach((f, i) => {
      const p = crowdPos(f.p, t, f.keeper), q = crowdPos(f.p, t - dt, f.keeper);
      let dive = 0, diveDir = 0;
      if (f.keeper && t > shotStart) {
        dive = clamp01((t - shotStart - shotAct.dur * 0.45) / (shotAct.dur * 0.5));
        diveDir = Math.sign(end[1] - f.p[1]) || 1;
      }
      const dp: Vec = f.keeper ? [p[0], p[1] + diveDir * dive * 1.6] : p;
      out.push({
        id: `ff${i}`, p: dp, v: [(p[0] - q[0]) / dt, (p[1] - q[1]) / dt], attacking: f.mate, keeper: f.keeper,
        onBall: false, scorer: false, dive, diveDir, jump: 0,
      });
    });
    return out;
  }

  return { total, shotStart, shotEnd, acts, ball, phase, players, end, endZ };
}
