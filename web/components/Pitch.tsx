/** A full pitch in StatsBomb units (120 × 80). Every pitch visual draws on top of this. */
export default function Pitch() {
  const line = { fill: "none", stroke: "var(--pitch-line)", strokeWidth: 0.35 };
  return (
    <g aria-hidden="true">
      <rect x={0} y={0} width={120} height={80} fill="var(--pitch)" />
      {/* mowing stripes */}
      {Array.from({ length: 12 }, (_, i) =>
        i % 2 ? <rect key={i} x={i * 10} y={0} width={10} height={80} fill="var(--pitch-stripe)" /> : null,
      )}
      <rect x={0} y={0} width={120} height={80} {...line} />
      <line x1={60} y1={0} x2={60} y2={80} {...line} />
      <circle cx={60} cy={40} r={10} {...line} />
      <circle cx={60} cy={40} r={0.5} fill="var(--pitch-line)" />
      {[0, 1].map((side) => {
        const f = (x: number) => (side ? 120 - x : x);
        const w = (x: number, width: number) => (side ? 120 - x - width : x);
        return (
          <g key={side}>
            <rect x={w(0, 18)} y={18} width={18} height={44} {...line} />
            <rect x={w(0, 6)} y={30} width={6} height={20} {...line} />
            <rect x={w(-2, 2)} y={36} width={2} height={8} {...line} />
            <circle cx={f(12)} cy={40} r={0.5} fill="var(--pitch-line)" />
            <path
              d={side ? "M 102 32.7 A 10 10 0 0 0 102 47.3" : "M 18 32.7 A 10 10 0 0 1 18 47.3"}
              {...line}
            />
          </g>
        );
      })}
    </g>
  );
}

/** StatsBomb draws every team attacking left to right. We flip the home team so the two attack opposite ends. */
export function orient(x: number, y: number, isHome: boolean): [number, number] {
  return isHome ? [120 - x, 80 - y] : [x, y];
}
