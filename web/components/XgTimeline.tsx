"use client";

import * as d3 from "d3";
import type { MatchData } from "@/lib/types";
import { teamInk } from "@/lib/teams";
import { nameLookup } from "@/lib/format";

const W = 480, H = 360, M = { top: 20, right: 16, bottom: 34, left: 36 };

/** Two stepped lines of cumulative xG, with goal markers. Revealed up to `upTo`. */
export default function XgTimeline({ data, upTo }: { data: MatchData; upTo: number }) {
  const { timeline, match } = data;
  const name = nameLookup(match);
  const maxXg = d3.max(Object.values(timeline.series).flat(), (p) => p.xg) ?? 1;
  const x = d3.scaleLinear().domain([0, timeline.end_minute]).range([M.left, W - M.right]);
  const y = d3.scaleLinear().domain([0, Math.max(1, maxXg * 1.1)]).nice().range([H - M.bottom, M.top]);
  const line = d3
    .line<{ minute: number; xg: number }>()
    .x((p) => x(p.minute))
    .y((p) => y(p.xg))
    .curve(d3.curveStepAfter);
  const clipW = Math.max(0, x(Math.min(upTo, timeline.end_minute)) - M.left);
  const id = `clip-${match.slug}`;

  const xgAt = (team: string, minute: number) => {
    const pts = timeline.series[team];
    let v = 0;
    for (const p of pts) if (p.minute <= minute + 0.001) v = p.xg;
    return v;
  };

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-full w-full" role="img" aria-label="Cumulative expected goals for both teams over the match">
      <defs>
        <clipPath id={id}>
          <rect x={M.left - 8} y={0} width={clipW + 8} height={H} style={{ transition: "width 900ms ease" }} />
        </clipPath>
      </defs>
      {y.ticks(4).map((t) => (
        <g key={t}>
          <line x1={M.left} x2={W - M.right} y1={y(t)} y2={y(t)} stroke="var(--foreground)" strokeOpacity={0.08} />
          <text x={M.left - 8} y={y(t) + 4} textAnchor="end" fontSize={12} fill="var(--foreground)" opacity={0.5}>
            {t}
          </text>
        </g>
      ))}
      {[0, 15, 30, 45, 60, 75, 90].map((t) => (
        <text key={t} x={x(t)} y={H - 12} textAnchor="middle" fontSize={12} fill="var(--foreground)" opacity={0.5}>
          {t}&apos;
        </text>
      ))}
      <line x1={x(45)} x2={x(45)} y1={M.top} y2={H - M.bottom} stroke="var(--foreground)" strokeOpacity={0.15} strokeDasharray="3 4" />
      <text x={x(45) + 4} y={M.top + 10} fontSize={11} fill="var(--foreground)" opacity={0.4}>HT</text>

      <g clipPath={`url(#${id})`}>
        {Object.entries(timeline.series).map(([team, pts]) => (
          <path key={team} d={line(pts) ?? ""} fill="none" style={{ stroke: teamInk(team) }} strokeWidth={3} />
        ))}
        {timeline.goals.map((g, i) => {
          const gx = x(g.minute), gy = y(xgAt(g.team, g.minute));
          const away = g.team === match.away;
          return (
            <g key={i}>
              {away ? (
                <rect x={gx - 6} y={gy - 6} width={12} height={12} rx={2} style={{ fill: teamInk(g.team) }} stroke="#0b0f0c" strokeWidth={2} />
              ) : (
                <circle cx={gx} cy={gy} r={6.5} style={{ fill: teamInk(g.team) }} stroke="#0b0f0c" strokeWidth={2} />
              )}
              <text x={gx} y={i % 2 ? gy + 22 : gy - 12} textAnchor="middle" fontSize={11} fill="var(--foreground)" opacity={0.85}>
                {name(g.player).split(" ").slice(-1)[0]}
              </text>
            </g>
          );
        })}
      </g>
      {Object.keys(timeline.series).map((team, i) => (
        <text key={team} x={M.left + 6} y={M.top + 4 + i * 18} fontSize={13} fontWeight={700} style={{ fill: teamInk(team) }}>
          {team} {xgAt(team, upTo).toFixed(2)} xG
        </text>
      ))}
    </svg>
  );
}
