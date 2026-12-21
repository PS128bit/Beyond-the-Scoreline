/**
 * Hand-drawn pieces for the anime replays: pitch, goal, players and ball.
 * Ink outlines go through the "ink" filter (a slight wobble), shading is flat cel style.
 */
import type { PlayerState } from "./engine";

export const INK = "#16110e";

export function DrawnDefs() {
  return (
    <defs>
      {/* wobbly hand-drawn line */}
      <filter id="ink" x="-20%" y="-20%" width="140%" height="140%">
        <feTurbulence type="fractalNoise" baseFrequency="1.4" numOctaves="2" seed="7" result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale="0.22" xChannelSelector="R" yChannelSelector="G" />
      </filter>
      <filter id="chalk" x="-5%" y="-5%" width="110%" height="110%">
        <feTurbulence type="fractalNoise" baseFrequency="0.6" numOctaves="2" seed="3" result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale="0.5" xChannelSelector="R" yChannelSelector="G" />
      </filter>
      <pattern id="net" width="0.7" height="0.7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <path d="M0 0 L0 0.7 M0 0 L0.7 0" stroke="white" strokeOpacity="0.75" strokeWidth="0.08" />
      </pattern>
      <pattern id="grass" width="2" height="2" patternUnits="userSpaceOnUse">
        <path d="M0.3 1.4 l0.15 -0.5 M1.3 0.6 l0.12 -0.45 M0.9 1.9 l0.1 -0.4" stroke="#2c7a33" strokeWidth="0.09" strokeLinecap="round" />
      </pattern>
      <radialGradient id="ballShade" cx="35%" cy="30%" r="75%">
        <stop offset="0%" stopColor="#ffffff" />
        <stop offset="70%" stopColor="#f1efe8" />
        <stop offset="100%" stopColor="#c9c4b6" />
      </radialGradient>
    </defs>
  );
}

/** Grass, mowing stripes and chalk lines. Drawn once, the camera moves over it. */
export function DrawnPitch() {
  const chalk = { fill: "none", stroke: "#fbfbf2", strokeWidth: 0.32, strokeLinecap: "round" as const, opacity: 0.92 };
  return (
    <g>
      <rect x={-20} y={-20} width={160} height={120} fill="#3d9a44" />
      {Array.from({ length: 14 }, (_, i) => (
        <rect key={i} x={-10 + i * 10} y={-20} width={5} height={120} fill="#45a64c" />
      ))}
      <rect x={-20} y={-20} width={160} height={120} fill="url(#grass)" />
      <g filter="url(#chalk)">
        <rect x={0} y={0} width={120} height={80} {...chalk} />
        <line x1={60} y1={0} x2={60} y2={80} {...chalk} />
        <circle cx={60} cy={40} r={10} {...chalk} />
        <rect x={102} y={18} width={18} height={44} {...chalk} />
        <rect x={114} y={30} width={6} height={20} {...chalk} />
        <path d="M 102 32.7 A 10 10 0 0 0 102 47.3" {...chalk} />
        <rect x={0} y={18} width={18} height={44} {...chalk} />
        <rect x={0} y={30} width={6} height={20} {...chalk} />
        <path d="M 18 32.7 A 10 10 0 0 1 18 47.3" {...chalk} />
        <circle cx={108} cy={40} r={0.35} fill="#fbfbf2" />
        <circle cx={12} cy={40} r={0.35} fill="#fbfbf2" />
      </g>
    </g>
  );
}

/** Height is drawn straight up the screen: a point (x, y, z) sits at (x + z*0.25, y - z). */
const lift = (x: number, y: number, z: number) => [x + z * 0.25, y - z] as const;

/** The goal at x = 120, with a net that bulges when `bulge` > 0. */
export function DrawnGoal({ bulge = 0, ballY = 40 }: { bulge?: number; ballY?: number }) {
  const H = 2.6, D = 2.2;
  const [flx, fly] = lift(120, 36, H), [frx, fry] = lift(120, 44, H);
  const [blx, bly] = lift(120 + D, 36.6, H * 0.85), [brx, bry] = lift(120 + D, 43.4, H * 0.85);
  // net back edge pushed out around where the ball hit
  const push = (y: number) => bulge * 1.4 * Math.exp(-((y - ballY) ** 2) / 6);
  const back = Array.from({ length: 9 }, (_, i) => {
    const y = 36.6 + (6.8 * i) / 8;
    return `${120 + D + push(y)},${y}`;
  }).join(" ");
  return (
    <g filter="url(#ink)">
      {/* net: floor, back and roof */}
      <polygon points={`120,36 ${back} 120,44`} fill="url(#net)" stroke="white" strokeOpacity={0.5} strokeWidth={0.08} />
      <polygon points={`${flx},${fly} ${blx + push(36.6)},${bly} ${brx + push(43.4)},${bry} ${frx},${fry}`} fill="url(#net)" fillOpacity={0.9} />
      <polygon points={`120,36 ${flx},${fly} ${blx + push(36.6)},${bly} ${120 + D + push(36.6)},36.6`} fill="url(#net)" />
      <polygon points={`120,44 ${frx},${fry} ${brx + push(43.4)},${bry} ${120 + D + push(43.4)},43.4`} fill="url(#net)" />
      {/* frame: ink first, white on top */}
      {[INK, "#ffffff"].map((c, i) => (
        <g key={c} stroke={c} strokeWidth={i ? 0.28 : 0.5} strokeLinecap="round" fill="none">
          <line x1={120} y1={36} x2={flx} y2={fly} />
          <line x1={120} y1={44} x2={frx} y2={fry} />
          <line x1={flx} y1={fly} x2={frx} y2={fry} />
          <line x1={flx} y1={fly} x2={blx + push(36.6)} y2={bly} strokeWidth={i ? 0.14 : 0.3} />
          <line x1={frx} y1={fry} x2={brx + push(43.4)} y2={bry} strokeWidth={i ? 0.14 : 0.3} />
        </g>
      ))}
    </g>
  );
}

const HAIR = ["#1b1410", "#2b1d14", "#4a2f1c", "#0f0f14", "#c9a25f", "#3a2418"];
/** One stylised skin tone for everyone: the data does not tell us who is who in the crowd. */
const SKIN_TONE = "#e9b98f";
const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

function shade(hex: string, k: number) {
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number) => Math.max(0, Math.min(255, Math.round(v * k)));
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
}

type FigureProps = { s: PlayerState; kit: string; t: number; label?: string; number?: number };

/**
 * An anime footballer, drawn standing on the pitch (feet at s.p). Legs and arms swing with
 * running speed, keepers dive, scorers jump. Flat cel shading with ink outlines.
 */
export function DrawnPlayer({ s, kit, t, label, number }: FigureProps) {
  const h = hash(s.id + (s.name ?? ""));
  const hair = HAIR[h % HAIR.length];
  const skin = SKIN_TONE;
  const shirt = s.keeper ? "#b8f23a" : kit;
  const shorts = s.keeper ? "#1f2937" : shade(kit === "#F4F4F5" ? "#2a2a33" : kit, 0.55);
  const speed = Math.hypot(s.v[0], s.v[1]);
  const run = Math.min(speed / 7, 1);
  const cycle = t * (6 + speed * 1.3) + (h % 10);
  const swing = Math.sin(cycle) * 38 * run;
  const facing = s.keeper ? -1 : Math.abs(s.v[0]) > 0.4 ? Math.sign(s.v[0]) : s.attacking ? 1 : -1;
  const bob = Math.abs(Math.sin(cycle)) * 0.12 * run + s.jump;
  const tilt = s.keeper ? s.diveDir * s.dive * 75 : run * 8 * facing;
  const SC = 1.75;
  const leg = (angle: number, back: boolean) => (
    <g transform={`rotate(${angle} 0 -1.45)`}>
      <line x1={0} y1={-1.45} x2={0} y2={-0.12} stroke={INK} strokeWidth={0.62} strokeLinecap="round" />
      <line x1={0} y1={-1.45} x2={0} y2={-0.55} stroke={skin} strokeWidth={0.4} strokeLinecap="round" />
      <line x1={0} y1={-0.6} x2={0} y2={-0.15} stroke={back ? shade(shirt, 0.8) : shirt} strokeWidth={0.42} strokeLinecap="round" />
      <ellipse cx={0.18} cy={-0.07} rx={0.34} ry={0.15} fill={INK} />
    </g>
  );
  const arm = (angle: number) => (
    <g transform={`rotate(${angle} 0 -2.65)`}>
      <line x1={0} y1={-2.65} x2={0} y2={-1.75} stroke={INK} strokeWidth={0.5} strokeLinecap="round" />
      <line x1={0} y1={-2.65} x2={0} y2={-2.25} stroke={shirt} strokeWidth={0.32} strokeLinecap="round" />
      <line x1={0} y1={-2.2} x2={0} y2={-1.8} stroke={s.keeper ? "#f97316" : skin} strokeWidth={0.32} strokeLinecap="round" />
    </g>
  );
  return (
    <g transform={`translate(${s.p[0]} ${s.p[1]})`}>
      {/* shadow stays on the ground */}
      <ellipse cx={0} cy={0} rx={(0.95 + s.dive * 0.8) * SC} ry={0.3 * SC} fill="#0b2a12" opacity={0.35} />
      <g transform={`translate(0 ${-bob * SC}) scale(${facing * SC} ${SC}) rotate(${tilt} 0 -1.4)`} filter="url(#ink)">
        {leg(-swing, true)}
        {arm(s.jump > 0.2 ? -165 : swing * 0.9 + (s.keeper ? -60 * s.dive : 0))}
        {/* shorts + shirt */}
        <path d="M-0.55 -1.85 h1.1 l0.08 0.6 h-0.55 l-0.08 -0.2 l-0.08 0.2 h-0.55 z" fill={shorts} stroke={INK} strokeWidth={0.1} />
        <path d="M-0.62 -2.95 q0.62 -0.3 1.24 0 l-0.08 1.15 h-1.08 z" fill={shirt} stroke={INK} strokeWidth={0.12} />
        {/* cel shading on the back half */}
        <path d="M-0.62 -2.95 q0.3 -0.15 0.45 -0.12 l-0.12 1.27 h-0.41 z" fill={INK} opacity={0.18} />
        {number !== undefined && (
          <text x={0.05} y={-2.05} fontSize={0.62} textAnchor="middle" fontFamily="var(--font-anime)" fill={shade(shirt, 0.45)}>
            {number}
          </text>
        )}
        {leg(swing, false)}
        {arm(s.jump > 0.2 ? 165 : -swing * 0.9 + (s.keeper ? -80 * s.dive : 0))}
        {/* head: skin, spiky anime hair, eye */}
        <circle cx={0.06} cy={-3.45} r={0.56} fill={skin} stroke={INK} strokeWidth={0.12} />
        <path
          d="M-0.55 -3.45 l-0.25 -0.15 l0.25 -0.1 l-0.18 -0.35 l0.38 0.08 l0.02 -0.42 l0.32 0.3 l0.22 -0.4 l0.18 0.38 l0.35 -0.2 l-0.02 0.38 l0.32 0.02 l-0.3 0.25 q-0.55 -0.25 -1.29 0.21 z"
          fill={hair}
          stroke={INK}
          strokeWidth={0.1}
        />
        <path d="M0.36 -3.42 v0.2" stroke={INK} strokeWidth={0.13} strokeLinecap="round" />
        <path d="M0.3 -3.12 q0.12 0.06 0.2 0" stroke={INK} strokeWidth={0.06} fill="none" />
      </g>
      {label && (
        <g transform={`translate(0 ${-7.6 - bob * SC})`}>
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

/** The ball, with a ground shadow, rotating patches and a glowing trail in the air. */
export function DrawnBall({ p, z, spin, trail }: { p: [number, number]; z: number; spin: number; trail: [number, number][] }) {
  const [bx, by] = lift(p[0], p[1], z);
  const r = 0.55;
  return (
    <g>
      <ellipse cx={p[0]} cy={p[1]} rx={0.5 / (1 + z * 0.25)} ry={0.2 / (1 + z * 0.25)} fill="#0b2a12" opacity={0.45} />
      {trail.length > 1 && (
        <polyline
          points={trail.map(([x, y]) => `${x},${y}`).join(" ")}
          fill="none"
          stroke="#fff7c2"
          strokeOpacity={0.85}
          strokeWidth={0.55}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      <g transform={`translate(${bx} ${by}) rotate(${(spin * 57) % 360})`} filter="url(#ink)">
        <circle r={r} fill="url(#ballShade)" stroke={INK} strokeWidth={0.12} />
        <path d="M0 -0.2 l0.19 0.14 l-0.07 0.22 h-0.24 l-0.07 -0.22 z" fill={INK} />
        <path d="M0 -0.2 v-0.3 M0.19 -0.06 l0.3 -0.1 M0.12 0.16 l0.18 0.25 M-0.12 0.16 l-0.18 0.25 M-0.19 -0.06 l-0.3 -0.1" stroke={INK} strokeWidth={0.07} />
      </g>
    </g>
  );
}

export { lift };
