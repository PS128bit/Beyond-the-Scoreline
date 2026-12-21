/**
 * The drawn footballers: properly proportioned anime athletes (about 7.5 heads tall) built on
 * a skeleton, so running, kicking, the free-kick stance, celebrations and keeper dives are
 * real poses rather than a shape being tilted.
 *
 * Outfield players are drawn in profile. Keepers are drawn facing us, the way they are in
 * most football art: ready stance, a stretched dive towards the ball, and a landing.
 *
 * Units are pitch units (StatsBomb, 120 x 80). Feet stand at the player's position, height
 * goes up the screen.
 */
import type { PlayerState } from "./engine";
import { lookFor, type Look } from "./looks";
import type { Kit } from "./kits";

export const INK = "#16110e";

type V = [number, number];
const rad = (d: number) => (d * Math.PI) / 180;
/** unit vector at angle `a` degrees from straight down, positive = forward (+x) */
const down = (a: number): V => [Math.sin(rad(a)), Math.cos(rad(a))];
const add = (p: V, d: V, k = 1): V => [p[0] + d[0] * k, p[1] + d[1] * k];
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const lerpV = (a: V, b: V, k: number): V => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
const clamp01 = (k: number) => Math.min(Math.max(k, 0), 1);
const smooth = (k: number) => k * k * (3 - 2 * k);

export function shade(hex: string, k: number) {
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number) => Math.max(0, Math.min(255, Math.round(v * k)));
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
}

// skeleton (pitch units)
const THIGH = 1.66, SHIN = 1.6, UARM = 1.15, FARM = 1.05, TORSO = 2.05, NECK = 0.24, HEAD = 0.5, SOLE = 0.16;

/** A tapered limb from a to b (radius r1 at a, r2 at b), with an ink outline. */
function limb(a: V, b: V, r1: number, r2: number) {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const L = Math.hypot(dx, dy) || 1e-3;
  const n: V = [-dy / L, dx / L];
  const p1 = add(a, n, r1), p2 = add(b, n, r2), p3 = add(b, n, -r2), p4 = add(a, n, -r1);
  return `M${p1[0]} ${p1[1]} L${p2[0]} ${p2[1]} A${r2} ${r2} 0 0 0 ${p3[0]} ${p3[1]} L${p4[0]} ${p4[1]} A${r1} ${r1} 0 0 0 ${p1[0]} ${p1[1]}Z`;
}

function Limb({ a, b, r1, r2, fill, sw = 0.075, shadow = true }: { a: V; b: V; r1: number; r2: number; fill: string; sw?: number; shadow?: boolean }) {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const L = Math.hypot(dx, dy) || 1e-3;
  const n: V = [dy / L, -dx / L];
  return (
    <g>
      <path d={limb(a, b, r1, r2)} fill={fill} stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
      {shadow && (
        <path d={limb(add(a, n, r1 * 0.45), add(b, n, r2 * 0.45), r1 * 0.45, r2 * 0.45)} fill={INK} opacity={0.16} />
      )}
    </g>
  );
}

/** Boot from the ankle, pointing along the foot. */
function Boot({ ankle, dir, colour }: { ankle: V; dir: number; colour: string }) {
  const f = down(dir);
  const toe = add(ankle, f, 0.58), heel = add(ankle, f, -0.12);
  const up: V = [f[1], -f[0]];
  const sole = (p: V) => add(p, up, -0.1);
  return (
    <g>
      <path
        d={`M${heel[0] + up[0] * 0.12} ${heel[1] + up[1] * 0.12} Q${ankle[0] + up[0] * 0.22} ${ankle[1] + up[1] * 0.22} ${toe[0] + up[0] * 0.02} ${toe[1] + up[1] * 0.02} Q${toe[0] + f[0] * 0.08} ${toe[1] + f[1] * 0.08} ${sole(toe)[0]} ${sole(toe)[1]} L${sole(heel)[0]} ${sole(heel)[1]} Z`}
        fill="#18181b"
        stroke={INK}
        strokeWidth={0.07}
        strokeLinejoin="round"
      />
      <path d={`M${lerpV(heel, toe, 0.25)[0]} ${lerpV(heel, toe, 0.25)[1]} L${lerpV(heel, toe, 0.7)[0] + up[0] * 0.08} ${lerpV(heel, toe, 0.7)[1] + up[1] * 0.08}`} stroke={colour} strokeWidth={0.07} strokeLinecap="round" />
    </g>
  );
}

// ---------- heads (drawn on a unit circle, scaled by HEAD) ----------

const SIDE_FACE =
  "M-0.62 0.62 C-1.08 0.25 -1.06 -0.58 -0.5 -0.93 C0 -1.2 0.78 -1.02 0.96 -0.42 L0.99 -0.05 L1.12 0.3 L0.96 0.42 L0.99 0.54 L0.92 0.62 C0.88 0.84 0.74 0.98 0.52 1.02 C0.24 1.03 -0.02 0.86 -0.28 0.72 Z";

function sideHair(look: Look): { back?: string; main?: string; extra?: string[]; opacity: number } {
  const cap = "M-1.0 0.3 C-1.12 -0.5 -0.58 -1.16 0.08 -1.12 C0.62 -1.1 0.98 -0.78 0.96 -0.42 L0.66 -0.52 C0.4 -0.42 0.18 -0.18 0.1 0.16 L-0.06 0.2 C-0.2 0.0 -0.36 -0.08 -0.46 0.02 C-0.62 0.22 -0.78 0.36 -1.0 0.3 Z";
  switch (look.hair) {
    case "quiff":
      return {
        main: cap,
        extra: [
          "M-0.45 -0.98 C-0.1 -1.5 0.62 -1.58 1.05 -1.08 C1.1 -0.86 1.0 -0.66 0.9 -0.5 C0.6 -0.74 0.2 -0.86 -0.45 -0.98 Z",
          "M0.05 -1.2 C0.35 -1.34 0.62 -1.32 0.86 -1.12",
        ],
        opacity: 1,
      };
    case "crop":
      return { main: cap.replace("L0.66 -0.52", "L1.02 -0.3 L0.76 -0.36"), opacity: 1 };
    case "buzz":
      return { main: cap, opacity: 0.6 };
    case "bald":
      return { main: "M-1.0 0.3 C-1.06 -0.1 -0.95 -0.4 -0.7 -0.55 L-0.4 -0.3 C-0.46 -0.1 -0.42 0.05 -0.46 0.02 C-0.62 0.22 -0.78 0.36 -1.0 0.3 Z", opacity: 0.7 };
    case "long":
      return {
        back: "M-0.9 -0.2 C-1.3 0.5 -1.2 1.4 -0.8 2.0 L-0.3 1.85 C-0.42 1.2 -0.4 0.6 -0.2 0.2 Z",
        main: "M-1.02 0.4 C-1.16 -0.5 -0.58 -1.18 0.1 -1.14 C0.66 -1.12 1.02 -0.76 0.98 -0.34 C0.8 -0.6 0.55 -0.72 0.4 -0.7 C0.3 -0.2 0.2 0.3 0.06 0.62 C-0.1 0.3 -0.2 0.0 -0.36 -0.06 C-0.6 0.2 -0.8 0.5 -1.02 0.4 Z",
        opacity: 1,
      };
    case "afro":
      return { main: cap, extra: ["afro"], opacity: 1 };
    case "slick":
      return {
        main: "M-1.0 0.3 C-1.14 -0.55 -0.55 -1.24 0.12 -1.2 C0.66 -1.16 1.0 -0.82 0.97 -0.45 L0.66 -0.5 C0.4 -0.42 0.18 -0.18 0.1 0.16 L-0.06 0.2 C-0.2 0.0 -0.36 -0.08 -0.46 0.02 C-0.62 0.22 -0.78 0.36 -1.0 0.3 Z",
        extra: ["shine"],
        opacity: 1,
      };
    case "spiky":
      return {
        main: "M-1.0 0.3 L-1.25 -0.2 L-0.98 -0.42 L-1.1 -0.9 L-0.62 -0.9 L-0.5 -1.38 L-0.1 -1.06 L0.22 -1.45 L0.4 -1.06 L0.86 -1.2 L0.8 -0.8 L1.16 -0.62 L0.66 -0.52 C0.4 -0.42 0.18 -0.18 0.1 0.16 L-0.06 0.2 C-0.2 0 -0.36 -0.08 -0.46 0.02 C-0.62 0.22 -0.78 0.36 -1.0 0.3 Z",
        opacity: 1,
      };
    case "messy":
      return {
        main: "M-1.02 0.3 L-1.16 -0.1 L-1.04 -0.4 L-1.12 -0.72 L-0.8 -0.92 L-0.7 -1.2 L-0.3 -1.16 L-0.04 -1.32 L0.3 -1.16 L0.62 -1.2 L0.76 -0.92 L1.08 -0.74 L0.96 -0.5 L1.04 -0.28 L0.7 -0.44 C0.42 -0.38 0.2 -0.16 0.1 0.16 L-0.06 0.2 C-0.2 0 -0.36 -0.08 -0.46 0.02 C-0.62 0.22 -0.78 0.36 -1.0 0.3 Z",
        opacity: 1,
      };
    default:
      return {
        main: "M-1.0 0.3 C-1.12 -0.5 -0.58 -1.18 0.08 -1.14 C0.62 -1.12 1.0 -0.8 0.98 -0.4 L0.8 -0.46 L0.7 -0.36 L0.6 -0.5 C0.4 -0.42 0.18 -0.18 0.1 0.16 L-0.06 0.2 C-0.2 0 -0.36 -0.08 -0.46 0.02 C-0.62 0.22 -0.78 0.36 -1.0 0.3 Z",
        opacity: 1,
      };
  }
}

const AFRO: [number, number, number][] = [
  [-0.75, -0.55, 0.5], [-0.25, -1.0, 0.52], [0.35, -1.0, 0.5], [0.8, -0.62, 0.38], [-1.0, 0.0, 0.42], [-0.6, 0.25, 0.38],
];

function SideHead({ look, shout, glance }: { look: Look; shout: boolean; glance: number }) {
  const hair = sideHair(look);
  const sw = 0.16;
  return (
    <g>
      {hair.back && <path d={hair.back} fill={look.hairColour} stroke={INK} strokeWidth={sw} />}
      {hair.extra?.[0] === "afro" &&
        AFRO.map(([x, y, r], i) => <circle key={`o${i}`} cx={x} cy={y} r={r + 0.07} fill={INK} />)}
      {hair.extra?.[0] === "afro" && AFRO.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill={look.hairColour} />)}
      <path d={SIDE_FACE} fill={look.skin} stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
      {/* jaw shade */}
      <path d="M-0.28 0.72 C0.0 0.86 0.24 1.0 0.52 1.0 C0.3 0.86 0.2 0.6 0.1 0.4 C-0.05 0.5 -0.15 0.62 -0.28 0.72 Z" fill={INK} opacity={0.14} />
      {look.beard === "stubble" && (
        <path d="M-0.02 0.44 C0.1 0.7 0.3 0.98 0.52 1.0 C0.76 0.98 0.88 0.82 0.92 0.62 L0.98 0.5 L0.9 0.44 C0.7 0.5 0.55 0.6 0.42 0.56 C0.3 0.5 0.18 0.4 -0.02 0.44 Z" fill={look.hairColour} opacity={0.35} />
      )}
      {look.beard === "full" && (
        <path
          d="M-0.1 0.3 C0.0 0.7 0.26 1.08 0.54 1.08 C0.8 1.06 0.94 0.86 0.96 0.62 L0.98 0.48 L0.86 0.44 C0.78 0.56 0.68 0.6 0.6 0.58 L0.88 0.56 L0.62 0.5 C0.44 0.5 0.3 0.4 0.2 0.2 C0.1 0.3 0 0.3 -0.1 0.3 Z"
          fill={look.hairColour}
          stroke={INK}
          strokeWidth={0.08}
          opacity={0.95}
        />
      )}
      {/* ear */}
      <ellipse cx={-0.24} cy={0.12} rx={0.16} ry={0.24} fill={look.skin} stroke={INK} strokeWidth={0.12} />
      <path d="M-0.26 0.02 q0.08 0.1 0 0.22" stroke={INK} strokeWidth={0.07} fill="none" opacity={0.6} />
      {hair.main && <path d={hair.main} fill={look.hairColour} fillOpacity={hair.opacity} stroke={INK} strokeWidth={hair.opacity < 1 ? 0.08 : sw} strokeLinejoin="round" />}
      {hair.extra?.slice(0, 1).map((d) =>
        d === "afro" || d === "shine" ? null : <path key={d} d={d} fill={look.hairColour} stroke={INK} strokeWidth={sw} strokeLinejoin="round" />,
      )}
      {hair.extra?.slice(1).map((d) => <path key={d} d={d} fill="none" stroke={INK} strokeWidth={0.07} opacity={0.6} />)}
      {(hair.extra?.[0] === "shine" || look.hair === "quiff") && (
        <path d="M-0.5 -0.86 C-0.2 -1.04 0.2 -1.06 0.5 -0.96" stroke="white" strokeOpacity={0.35} strokeWidth={0.1} fill="none" strokeLinecap="round" />
      )}
      {look.band && <path d="M0.96 -0.46 C0.4 -0.62 -0.4 -0.5 -1.04 -0.1" stroke={look.band} strokeWidth={0.2} fill="none" />}
      {/* brow, eye, nose, mouth */}
      <path d="M0.36 -0.28 L0.86 -0.2" stroke={look.hair === "bald" ? shade(look.skin, 0.45) : look.hairColour} strokeWidth={0.13} strokeLinecap="round" />
      <path d="M0.4 -0.04 Q0.6 -0.14 0.84 -0.04 L0.82 0.18 Q0.6 0.24 0.42 0.14 Z" fill="white" stroke={INK} strokeWidth={0.05} />
      <ellipse cx={0.7 + glance * 0.04} cy={0.06} rx={0.1} ry={0.14} fill="#3b2a1f" />
      <circle cx={0.73 + glance * 0.04} cy={0.0} r={0.045} fill="white" />
      <path d="M0.36 -0.06 Q0.6 -0.2 0.9 -0.06" stroke={INK} strokeWidth={0.11} fill="none" strokeLinecap="round" />
      <path d="M1.04 0.14 L1.1 0.3 L0.98 0.34" stroke={INK} strokeWidth={0.06} fill="none" opacity={0.7} />
      {shout ? (
        <path d="M0.66 0.56 Q0.86 0.5 0.96 0.56 Q0.9 0.84 0.7 0.78 Z" fill="#5b1414" stroke={INK} strokeWidth={0.06} />
      ) : (
        <path d="M0.74 0.62 Q0.84 0.64 0.94 0.6" stroke={INK} strokeWidth={0.06} fill="none" />
      )}
    </g>
  );
}

const FRONT_FACE = "M0 -1 C0.66 -1 0.96 -0.56 0.93 0 C0.9 0.52 0.46 0.98 0 1.06 C-0.46 0.98 -0.9 0.52 -0.93 0 C-0.96 -0.56 -0.66 -1 0 -1 Z";

function FrontHead({ look, gaze, shout }: { look: Look; gaze: V; shout: boolean }) {
  const sw = 0.15;
  const hairD =
    look.hair === "messy"
      ? "M-1.0 0.1 L-1.08 -0.3 L-0.92 -0.6 L-0.98 -0.92 L-0.6 -1.06 L-0.32 -1.3 L0 -1.12 L0.34 -1.3 L0.6 -1.06 L0.98 -0.92 L0.92 -0.6 L1.08 -0.3 L1.0 0.1 L0.88 -0.2 C0.7 -0.5 0.5 -0.44 0.38 -0.6 L0.2 -0.36 L0.0 -0.58 L-0.2 -0.36 L-0.4 -0.6 C-0.5 -0.44 -0.7 -0.5 -0.88 -0.2 Z"
      : "M-1.0 0.1 C-1.08 -0.7 -0.6 -1.16 0 -1.16 C0.6 -1.16 1.08 -0.7 1.0 0.1 L0.9 -0.22 C0.8 -0.5 0.5 -0.5 0.3 -0.56 L0.12 -0.46 L-0.1 -0.6 C-0.4 -0.5 -0.78 -0.5 -0.9 -0.22 Z";
  const op = look.hair === "buzz" ? 0.6 : 1;
  const eye = (x: number, s: number) => (
    <g>
      <path d={`M${x - 0.2 * s} 0.02 Q${x} -0.12 ${x + 0.2 * s} 0.0 L${x + 0.19 * s} 0.2 Q${x} 0.26 ${x - 0.19 * s} 0.18 Z`} fill="white" stroke={INK} strokeWidth={0.05} />
      <ellipse cx={x + gaze[0] * 0.07} cy={0.1 + gaze[1] * 0.04} rx={0.09} ry={0.13} fill="#3b2a1f" />
      <circle cx={x + gaze[0] * 0.07 + 0.03} cy={0.04} r={0.04} fill="white" />
      <path d={`M${x - 0.23 * s} 0.0 Q${x} -0.16 ${x + 0.23 * s} -0.02`} stroke={INK} strokeWidth={0.1} fill="none" strokeLinecap="round" />
      <path d={`M${x - 0.24 * s} -0.26 L${x + 0.2 * s} -0.2`} stroke={look.hairColour} strokeWidth={0.12} strokeLinecap="round" />
    </g>
  );
  return (
    <g>
      <ellipse cx={-0.95} cy={0.12} rx={0.14} ry={0.22} fill={look.skin} stroke={INK} strokeWidth={0.1} />
      <ellipse cx={0.95} cy={0.12} rx={0.14} ry={0.22} fill={look.skin} stroke={INK} strokeWidth={0.1} />
      <path d={FRONT_FACE} fill={look.skin} stroke={INK} strokeWidth={sw} />
      {look.beard !== "none" && (
        <path
          d="M-0.86 0.2 C-0.8 0.7 -0.4 1.08 0 1.1 C0.4 1.08 0.8 0.7 0.86 0.2 C0.7 0.5 0.4 0.5 0.2 0.48 Q0 0.42 -0.2 0.48 C-0.4 0.5 -0.7 0.5 -0.86 0.2 Z"
          fill={look.hairColour}
          opacity={look.beard === "full" ? 0.92 : 0.32}
        />
      )}
      <path d={hairD} fill={look.hairColour} fillOpacity={op} stroke={INK} strokeWidth={op < 1 ? 0.07 : sw} strokeLinejoin="round" />
      {eye(-0.4, -1)}
      {eye(0.4, 1)}
      <path d="M0.02 0.22 L0.08 0.42 L-0.04 0.44" stroke={INK} strokeWidth={0.05} fill="none" opacity={0.6} />
      {shout ? (
        <ellipse cx={0} cy={0.7} rx={0.16} ry={0.12} fill="#5b1414" stroke={INK} strokeWidth={0.05} />
      ) : (
        <path d="M-0.14 0.68 Q0 0.64 0.14 0.68" stroke={INK} strokeWidth={0.06} fill="none" />
      )}
    </g>
  );
}

// ---------- outfield players, in profile ----------

type Pose = {
  lean: number;
  legs: [number, number][]; // [thigh angle, knee bend] near, far
  arms: [number, number][]; // [shoulder angle, elbow bend] near, far
  head: number;
};

const mix = (a: Pose, b: Pose, k: number): Pose => ({
  lean: lerp(a.lean, b.lean, k),
  head: lerp(a.head, b.head, k),
  legs: a.legs.map((l, i) => [lerp(l[0], b.legs[i][0], k), lerp(l[1], b.legs[i][1], k)]),
  arms: a.arms.map((l, i) => [lerp(l[0], b.arms[i][0], k), lerp(l[1], b.arms[i][1], k)]),
});

function runPose(phase: number, run: number, breathe: number): Pose {
  const leg = (ph: number): [number, number] => [
    lerp(3, 40 * Math.sin(ph), run),
    lerp(8, 16 + 70 * Math.max(0, Math.cos(ph)) + 10 * Math.max(0, -Math.sin(ph)), run),
  ];
  const arm = (ph: number): [number, number] => [lerp(6, -34 * Math.sin(ph), run), lerp(16, 85, run)];
  return {
    lean: lerp(3 + breathe, 16, run),
    legs: [leg(phase), leg(phase + Math.PI)],
    arms: [arm(phase + Math.PI), arm(phase)],
    head: lerp(0, -8, run),
  };
}

function kickPose(k: number): Pose {
  // near leg strikes; plant leg braced; arms out for balance
  let thigh: number, knee: number;
  if (k < 0.55) {
    const w = smooth(k / 0.55);
    thigh = lerp(10, -32, w);
    knee = lerp(30, 100, w);
  } else if (k < 0.7) {
    const w = (k - 0.55) / 0.15;
    thigh = lerp(-32, 62, w);
    knee = lerp(100, 6, w);
  } else {
    const w = (k - 0.7) / 0.3;
    thigh = lerp(62, 48, w);
    knee = lerp(6, 30, w);
  }
  return {
    lean: k < 0.55 ? 2 : -6,
    legs: [[thigh, knee], [14, 22]],
    arms: [[-48, 20], [62, 24]],
    head: 10,
  };
}

const STANCE: Pose = { lean: -5, legs: [[17, 3], [-17, 3]], arms: [[-6, 6], [5, 6]], head: -4 };
const CHEER: Pose = { lean: 4, legs: [[30, 40], [-25, 20]], arms: [[150, 55], [140, 50]], head: -18 };
const LEAP: Pose = { lean: -4, legs: [[38, 75], [5, 45]], arms: [[172, 8], [165, 10]], head: -22 };

function shoulderOf(hip: V, lean: number): V {
  return add(hip, [Math.sin(rad(lean)), -Math.cos(rad(lean))], TORSO);
}

function ProfileFigure({ s, kit, t, look }: { s: PlayerState; kit: Kit; t: number; look: Look }) {
  const speed = Math.hypot(s.v[0], s.v[1]);
  const run = Math.min(speed / 7.5, 1);
  const seed = [...s.id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
  const phase = t * (5.2 + speed * 0.95) + (seed % 13);
  let pose = runPose(phase, run, Math.sin(t * 2.2 + seed) * 1.2);
  if (s.stance) pose = STANCE;
  if (s.kick >= 0) {
    const w = Math.min(smooth(clamp01(s.kick / 0.12)), smooth(clamp01((1 - s.kick) / 0.15)));
    pose = mix(pose, kickPose(s.kick), w);
  }
  if (s.celebrate) pose = mix(runPose(phase, Math.max(run, 0.6), 0), CHEER, 0.7);
  if (s.jump > 0.05) pose = mix(pose, LEAP, clamp01(s.jump / 0.8));

  // solve the skeleton with the hip at the origin, then stand it on the ground
  const legPts = pose.legs.map(([th, kn]) => {
    const knee = add([0, 0], down(th), THIGH);
    const shinA = th - kn;
    const ankle = add(knee, down(shinA), SHIN);
    return { knee, ankle, foot: shinA + 90 - (kn > 60 ? 25 : 0) };
  });
  const lowest = Math.max(...legPts.map((l) => Math.max(l.ankle[1], add(l.ankle, down(l.foot), 0.58)[1])));
  const hipY = -(lowest + SOLE) - s.jump;
  const hip: V = [0, hipY];
  const sh = shoulderOf(hip, pose.lean);
  const shJ = add(sh, [Math.sin(rad(pose.lean)), -Math.cos(rad(pose.lean))], -0.22);
  const headC = add(sh, [Math.sin(rad(pose.lean + pose.head * 0.4)), -Math.cos(rad(pose.lean + pose.head * 0.4))], NECK + HEAD * 0.9);
  const L = legPts.map((l) => ({ knee: add(hip, l.knee), ankle: add(hip, l.ankle), foot: l.foot }));
  const A = pose.arms.map(([sa, eb]) => {
    const elbow = add(shJ, down(sa + pose.lean * 0.5), UARM);
    const hand = add(elbow, down(sa + pose.lean * 0.5 + eb), FARM);
    return { elbow, hand };
  });

  const shirt = kit.shirt, shorts = kit.shorts, socks = kit.socks;
  const far = (c: string) => shade(c.startsWith("#") ? c : "#888888", 0.78);
  const leg = (i: number, f: boolean) => {
    const { knee, ankle, foot } = L[i];
    const c = (x: string) => (f ? far(x) : x);
    return (
      <g key={`l${i}`}>
        <Limb a={hip} b={knee} r1={0.34} r2={0.22} fill={c(look.skin)} />
        <Limb a={lerpV(knee, ankle, 0.02)} b={ankle} r1={0.25} r2={0.14} fill={c(look.skin)} />
        <Limb a={lerpV(knee, ankle, 0.3)} b={ankle} r1={0.25} r2={0.16} fill={c(socks)} />
        <Boot ankle={ankle} dir={foot} colour={kit.boot} />
        <Limb a={hip} b={lerpV(hip, knee, 0.42)} r1={0.36} r2={0.31} fill={c(shorts)} />
      </g>
    );
  };
  const arm = (i: number, f: boolean) => {
    const { elbow, hand } = A[i];
    const c = (x: string) => (f ? far(x) : x);
    return (
      <g key={`a${i}`}>
        <Limb a={shJ} b={elbow} r1={0.2} r2={0.15} fill={c(look.skin)} />
        <Limb a={elbow} b={hand} r1={0.15} r2={0.11} fill={c(look.skin)} />
        <circle cx={hand[0]} cy={hand[1]} r={0.13} fill={c(look.skin)} stroke={INK} strokeWidth={0.07} />
        <Limb a={shJ} b={lerpV(shJ, elbow, 0.5)} r1={0.23} r2={0.19} fill={c(shirt)} shadow={false} />
      </g>
    );
  };
  // torso as a tapered shirt between hips and shoulders
  const u: V = [Math.sin(rad(pose.lean)), -Math.cos(rad(pose.lean))];
  const fw: V = [Math.cos(rad(pose.lean)), Math.sin(rad(pose.lean))];
  const P = (uu: number, vv: number): V => add(add(hip, u, uu), fw, vv);
  const pts = [P(-0.05, -0.38), P(0.9, -0.36), P(1.7, -0.48), P(2.1, -0.3), P(2.2, 0.14), P(1.95, 0.44), P(1.3, 0.46), P(0.5, 0.36), P(-0.05, 0.36)];
  const torso = `M${pts.map((p) => `${p[0]} ${p[1]}`).join(" L")} Z`;
  const neckA = add(sh, u, -0.05), neckB = add(sh, u, NECK + 0.1);
  const stripes = kit.stripes;

  return (
    <g>
      {leg(1, true)}
      {arm(1, true)}
      <Limb a={neckA} b={neckB} r1={0.19} r2={0.17} fill={look.skin} />
      <path d={torso} fill={shirt} stroke={INK} strokeWidth={0.08} strokeLinejoin="round" />
      {stripes && (
        <g opacity={0.95}>
          {[-0.18, 0.1].map((v) => (
            <path key={v} d={`M${P(0.02, v)[0]} ${P(0.02, v)[1]} L${P(2.1, v - 0.04)[0]} ${P(2.1, v - 0.04)[1]}`} stroke={stripes} strokeWidth={0.14} />
          ))}
        </g>
      )}
      <path d={`M${P(-0.05, -0.32)[0]} ${P(-0.05, -0.32)[1]} L${P(2.1, -0.26)[0]} ${P(2.1, -0.26)[1]} L${P(2.05, -0.06)[0]} ${P(2.05, -0.06)[1]} L${P(0, -0.1)[0]} ${P(0, -0.1)[1]} Z`} fill={INK} opacity={0.14} />
      <path d={`M${P(2.05, 0.04)[0]} ${P(2.05, 0.04)[1]} Q${P(1.88, 0.16)[0]} ${P(1.88, 0.16)[1]} ${P(1.96, 0.34)[0]} ${P(1.96, 0.34)[1]}`} stroke={kit.trim} strokeWidth={0.07} fill="none" />
      <Limb a={P(0.02, -0.18)} b={P(0.02, 0.16)} r1={0.24} r2={0.24} fill={shorts} shadow={false} />
      {leg(0, false)}
      <g transform={`translate(${headC[0]} ${headC[1]}) rotate(${pose.head + pose.lean * 0.3}) scale(${HEAD})`}>
        <SideHead look={look} shout={s.celebrate || s.jump > 0.05} glance={0} />
      </g>
      {arm(0, false)}
    </g>
  );
}

// ---------- keepers, facing us ----------

type FrontPose = { hip: V; knees: [V, V]; ankles: [V, V]; shoulders: [V, V]; elbows: [V, V]; hands: [V, V]; head: V };

const READY: FrontPose = {
  hip: [0, -3.05],
  knees: [[-0.78, -1.62], [0.78, -1.62]],
  ankles: [[-0.82, -0.16], [0.82, -0.16]],
  shoulders: [[-0.66, -4.95], [0.66, -4.95]],
  elbows: [[-1.12, -3.95], [1.12, -3.95]],
  hands: [[-0.98, -3.12], [0.98, -3.12]],
  head: [0, -5.72],
};
const LOW: FrontPose = {
  hip: [0, -1.9],
  knees: [[-0.95, -0.55], [0.95, -0.95]],
  ankles: [[-0.6, -0.14], [1.2, -0.14]],
  shoulders: [[-0.66, -3.75], [0.66, -3.75]],
  elbows: [[-1.15, -2.8], [1.15, -2.8]],
  hands: [[-1.0, -2.05], [1.0, -2.05]],
  head: [0, -4.5],
};
/** stretched out, arms beyond the head (body upright; rotated into the dive) */
const DIVE: FrontPose = {
  hip: [0, -3.4],
  knees: [[-0.22, -1.72], [0.32, -1.9]],
  ankles: [[-0.3, -0.12], [0.1, -0.5]],
  shoulders: [[-0.6, -5.55], [0.6, -5.55]],
  elbows: [[-0.62, -6.75], [0.62, -6.75]],
  hands: [[-0.42, -7.8], [0.42, -7.8]],
  head: [0, -6.25],
};

const mixF = (a: FrontPose, b: FrontPose, k: number): FrontPose => {
  const m = (x: V, y: V) => lerpV(x, y, k);
  const m2 = (x: [V, V], y: [V, V]): [V, V] => [m(x[0], y[0]), m(x[1], y[1])];
  return {
    hip: m(a.hip, b.hip), knees: m2(a.knees, b.knees), ankles: m2(a.ankles, b.ankles), shoulders: m2(a.shoulders, b.shoulders),
    elbows: m2(a.elbows, b.elbows), hands: m2(a.hands, b.hands), head: m(a.head, b.head),
  };
};

/**
 * Where the keeper's body goes when he dives: rotated about the hips so his gloves end just
 * short of where the ball crosses the line, airborne, then landing on his side.
 */
export function keeperDive(feet: V, ballScreen: V, k: number, land: number) {
  const pelvis0: V = [feet[0], feet[1] - 3.05];
  const reach = 4.4 + 1.3; // hips to fingertips, plus the gap the ball beats him by
  let theta = (Math.atan2(ballScreen[0] - pelvis0[0], -(ballScreen[1] - pelvis0[1])) * 180) / Math.PI;
  theta = Math.min(Math.max(theta, 18), 84);
  const dir: V = [Math.sin(rad(theta)), -Math.cos(rad(theta))];
  const pelvis1: V = [ballScreen[0] - dir[0] * reach, ballScreen[1] - dir[1] * reach];
  const e = 1 - Math.pow(1 - k, 2.2);
  let pelvis = lerpV(pelvis0, pelvis1, e);
  let rot = theta * e;
  // landing: a stretched dive comes down on its side; an upright leap comes back to its feet
  const flat = theta > 50;
  const ground: V = [pelvis1[0], feet[1] + (ballScreen[1] - feet[1] > 0 ? 0.6 : -0.6)];
  if (land > 0) {
    const l = smooth(land);
    pelvis = lerpV(pelvis, flat ? [ground[0], ground[1] - 0.55] : [ground[0], ground[1] - 3.05], l);
    rot = lerp(rot, flat ? 86 : 0, l);
  }
  return { pelvis, rot, ground, pose: flat || land < 0.5 ? e : e * (1 - smooth((land - 0.5) * 2)) };
}

function FrontKeeper({ s, kit, look, ballScreen, target, number }: { s: PlayerState; kit: Kit; look: Look; ballScreen: V; target: V; number?: number }) {
  const gk = s.gk!;
  const feet: V = s.p;
  let pose = gk.mode === "low" ? LOW : READY;
  let transform = `translate(${feet[0]} ${feet[1]})`;
  let shadow = { x: feet[0], y: feet[1], rx: 1.0 };
  if (gk.mode === "dive" && gk.k > 0) {
    const d = keeperDive(feet, target, gk.k, gk.land);
    pose = mixF(READY, DIVE, d.pose);
    // place the pose's hips at the dive's pelvis, rotated
    transform = `translate(${d.pelvis[0]} ${d.pelvis[1]}) rotate(${d.rot}) translate(${-pose.hip[0]} ${-pose.hip[1]})`;
    shadow = { x: d.pelvis[0], y: lerp(feet[1], d.ground[1], Math.min(gk.k * 1.4, 1)), rx: 1.0 + 1.6 * Math.min(gk.k, 1) };
  } else if (gk.reach > 0) {
    // a standing keeper who got a glove to it: hands go out towards the ball
    const toBall: V = [target[0] - feet[0], target[1] - (feet[1] - 3.1)];
    const L = Math.hypot(...toBall) || 1;
    const r = Math.min(gk.reach, 1);
    pose = { ...pose, hands: pose.hands.map((h) => add(h, [toBall[0] / L, toBall[1] / L], r * 0.6)) as [V, V] };
  }
  const gaze: V = [Math.max(-1, Math.min(1, (ballScreen[0] - feet[0]) / 4)), Math.max(-1, Math.min(1, (ballScreen[1] - (feet[1] - 5.7)) / 4))];
  const p = pose;
  const glove = kit.glove;
  const legs = [0, 1].map((i) => (
    <g key={`l${i}`}>
      <Limb a={p.hip} b={p.knees[i]} r1={0.28} r2={0.2} fill={look.skin} />
      <Limb a={p.knees[i]} b={p.ankles[i]} r1={0.2} r2={0.13} fill={kit.socks} />
      <Limb a={lerpV(p.knees[i], p.ankles[i], 0.0)} b={lerpV(p.knees[i], p.ankles[i], 0.22)} r1={0.21} r2={0.19} fill={look.skin} shadow={false} />
      <ellipse cx={p.ankles[i][0] + (i ? 0.12 : -0.12)} cy={p.ankles[i][1] + 0.06} rx={0.26} ry={0.15} fill="#18181b" stroke={INK} strokeWidth={0.06} />
      <Limb a={p.hip} b={lerpV(p.hip, p.knees[i], 0.48)} r1={0.38} r2={0.32} fill={kit.shorts} />
    </g>
  ));
  const arms = [0, 1].map((i) => (
    <g key={`a${i}`}>
      <Limb a={p.shoulders[i]} b={p.elbows[i]} r1={0.2} r2={0.17} fill={kit.shirt} />
      <Limb a={p.elbows[i]} b={p.hands[i]} r1={0.17} r2={0.14} fill={kit.shirt} />
      <circle cx={p.hands[i][0]} cy={p.hands[i][1]} r={0.27} fill={glove} stroke={INK} strokeWidth={0.07} />
      <path d={`M${p.hands[i][0] - 0.12} ${p.hands[i][1] - 0.12} l0.24 0.24`} stroke={INK} strokeWidth={0.05} opacity={0.5} />
    </g>
  ));
  const [sl, sr] = p.shoulders;
  const torso = `M${sl[0] - 0.12} ${sl[1] + 0.05} Q${p.head[0]} ${sl[1] - 0.25} ${sr[0] + 0.12} ${sr[1] + 0.05} L${p.hip[0] + 0.48} ${p.hip[1] - 0.15} L${p.hip[0] - 0.48} ${p.hip[1] - 0.15} Z`;
  const neck: V = lerpV(p.head, lerpV(sl, sr, 0.5), 0.55);
  const chest = lerpV(lerpV(sl, sr, 0.5), p.hip, 0.38);
  return (
    <g>
      <ellipse cx={shadow.x} cy={shadow.y} rx={shadow.rx} ry={0.32} fill="#0b2a12" opacity={0.35} />
      <g transform={transform} filter="url(#ink)">
        {legs}
        <Limb a={neck} b={lerpV(sl, sr, 0.5)} r1={0.16} r2={0.16} fill={look.skin} shadow={false} />
        <path d={torso} fill={kit.shirt} stroke={INK} strokeWidth={0.08} strokeLinejoin="round" />
        <path d={`M${p.hip[0] + 0.48} ${p.hip[1] - 0.15} L${sr[0] + 0.12} ${sr[1] + 0.05} L${sr[0] - 0.12} ${sr[1] + 0.3} L${p.hip[0] + 0.22} ${p.hip[1] - 0.15} Z`} fill={INK} opacity={0.15} />
        {number !== undefined && (
          <text x={chest[0]} y={chest[1] + 0.25} fontSize={0.62} textAnchor="middle" fontFamily="var(--font-anime)" fill={kit.number}>
            {number}
          </text>
        )}
        {arms}
      </g>
      <g transform={transform}>
        <g transform={`translate(${p.head[0]} ${p.head[1]}) scale(${HEAD})`}>
          <FrontHead look={look} gaze={gaze} shout={false} />
        </g>
      </g>
    </g>
  );
}

// ---------- public component ----------

type Props = {
  s: PlayerState;
  kit: Kit;
  t: number;
  label?: string;
  number?: number;
  /** where the ball is on screen (for the keeper's eyes) */
  ballScreen: V;
  /** where the shot crosses the line, on screen (what a diving keeper goes for) */
  target: V;
};

export function Athlete({ s, kit, t, label, number, ballScreen, target }: Props) {
  const look = lookFor(s.name, s.id);
  const top = s.keeper ? 8.2 : 8.0 + s.jump;
  if (s.keeper && s.gk) {
    return <FrontKeeper s={s} kit={kit} look={look} ballScreen={ballScreen} target={target} number={number} />;
  }
  const facing = s.stance || s.kick >= 0 ? 1 : Math.abs(s.v[0]) > 0.4 ? Math.sign(s.v[0]) : s.attacking ? 1 : -1;
  return (
    <g transform={`translate(${s.p[0]} ${s.p[1]})`}>
      <ellipse cx={0} cy={0} rx={1.05} ry={0.32} fill="#0b2a12" opacity={0.35 / (1 + s.jump * 0.4)} />
      <g transform={`scale(${facing} 1)`}>
        <ProfileFigure s={s} kit={kit} t={t} look={look} />
      </g>
      {label && (
        <g transform={`translate(0 ${-top})`}>
          <rect x={-label.length * 0.36 - 0.5} y={-0.95} width={label.length * 0.72 + 1} height={1.3} rx={0.25} fill="white" stroke={INK} strokeWidth={0.14} />
          <path d="M-0.3 0.33 l0.3 0.45 l0.3 -0.45 z" fill="white" stroke={INK} strokeWidth={0.1} />
          <text x={0} y={0.05} fontSize={1.05} textAnchor="middle" fontFamily="var(--font-anime)" fill={INK} letterSpacing={0.05}>
            {label}
          </text>
        </g>
      )}
    </g>
  );
}
