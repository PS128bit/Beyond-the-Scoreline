/**
 * Hand-drawn pieces for the anime replays: pitch, goal, players and ball.
 * Ink outlines go through the "ink" filter (a slight wobble), shading is flat cel style.
 */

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
