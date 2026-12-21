import type { Match } from "@/lib/types";
import { teamColour } from "@/lib/teams";

const ROWS: { key: keyof Match["stats"][string]; label: string; fmt?: (v: number) => string }[] = [
  { key: "goals", label: "Goals" },
  { key: "xg", label: "Expected goals (our model)", fmt: (v) => v.toFixed(2) },
  { key: "shots", label: "Shots" },
  { key: "on_target", label: "On target" },
  { key: "possession", label: "Possession", fmt: (v) => `${Math.round(v)}%` },
  { key: "passes", label: "Passes" },
  { key: "pass_accuracy", label: "Pass accuracy", fmt: (v) => `${Math.round(v)}%` },
];

/** Side-by-side numbers with a bar showing each team's share. */
export default function StatTable({ match }: { match: Match }) {
  const { home, away } = match;
  return (
    <div className="w-full">
      <div className="mb-3 flex justify-between text-sm font-semibold">
        <span style={{ color: teamColour(home) }}>{home}</span>
        <span style={{ color: teamColour(away) }}>{away}</span>
      </div>
      <dl className="space-y-3">
        {ROWS.map(({ key, label, fmt }) => {
          const a = match.stats[home][key], b = match.stats[away][key];
          const share = a + b === 0 ? 0.5 : a / (a + b);
          const f = fmt ?? ((v: number) => String(v));
          return (
            <div key={key}>
              <div className="flex justify-between text-sm tabular-nums">
                <span className="font-semibold">{f(a)}</span>
                <dt className="text-foreground/60">{label}</dt>
                <span className="font-semibold">{f(b)}</span>
              </div>
              <div className="mt-1 flex h-1.5 overflow-hidden rounded-full bg-foreground/10" aria-hidden="true">
                <div style={{ width: `${share * 100}%`, background: teamColour(home) }} />
                <div style={{ width: `${(1 - share) * 100}%`, background: teamColour(away) }} />
              </div>
            </div>
          );
        })}
      </dl>
    </div>
  );
}
