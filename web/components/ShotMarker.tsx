import * as d3 from "d3";

export const radius = d3.scaleSqrt().domain([0, 1]).range([0.9, 4.4]);

type Props = {
  x: number;
  y: number;
  xg: number;
  goal: boolean;
  colour: string;
  square: boolean;
  emphasis?: boolean;
  dim?: boolean;
  scale?: number;
};

/** Size = xG, filled = goal, outline = miss. Away team is a square so the teams differ by shape as well as colour. */
export default function ShotMarker({ x, y, xg, goal, colour, square, emphasis, dim, scale = 1 }: Props) {
  const r = radius(xg) * scale;
  const common = {
    fill: goal ? colour : "transparent",
    fillOpacity: goal ? 0.95 : 0,
    stroke: colour,
    strokeWidth: (emphasis ? 0.7 : 0.4) * Math.max(scale, 0.7),
    opacity: dim ? 0.25 : 1,
    style: { transition: "opacity 400ms" },
  };
  return (
    <g>
      {emphasis && <circle cx={x} cy={y} r={r + 1.6 * scale} fill="none" stroke="var(--accent)" strokeWidth={0.35 * scale} strokeDasharray={`${0.8 * scale} ${0.6 * scale}`} />}
      {square ? (
        <rect x={x - r * 0.88} y={y - r * 0.88} width={r * 1.76} height={r * 1.76} rx={0.25} {...common} />
      ) : (
        <circle cx={x} cy={y} r={r} {...common} />
      )}
    </g>
  );
}
