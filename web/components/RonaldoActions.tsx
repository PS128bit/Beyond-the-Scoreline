"use client";

import { useMemo, useState } from "react";
import Pitch from "./Pitch";
import type { Action } from "@/lib/ronaldo";
import { displayMinute } from "@/lib/format";

type Layer = "shots" | "passes" | "dribbles" | "defence" | "other";

const LAYERS: { id: Layer; label: string; match: (a: Action) => boolean }[] = [
  { id: "shots", label: "Shots", match: (a) => a.tags.includes("Shot") || ["Goal", "SavedShot", "MissedShots", "ShotOnPost"].includes(a.type) },
  { id: "passes", label: "Passes", match: (a) => a.type === "Pass" || a.type === "OffsidePass" },
  { id: "dribbles", label: "Take-ons", match: (a) => a.type === "TakeOn" },
  { id: "defence", label: "Winning it back", match: (a) => ["Tackle", "Interception", "BallRecovery", "Clearance", "Challenge", "BlockedPass"].includes(a.type) },
  {
    id: "other",
    label: "Everything else",
    match: (a) => ["Aerial", "Foul", "BallTouch", "Dispossessed", "OffsideGiven", "CornerAwarded", "GoodSkill"].includes(a.type),
  },
];

const GOLD = "#e3b94f";
const BAD = "#f87171";
const INK = "#f3eedf";

function describe(a: Action): string {
  if (a.type === "Goal") return a.tags.includes("Penalty") ? "Scored a penalty" : a.tags.includes("Head") ? "Headed goal" : a.tags.includes("FreeKick") ? "Free-kick goal" : "Goal";
  if (a.tags.includes("Assist")) return "Assist";
  if (a.type === "SavedShot") return a.tags.includes("Head") ? "Header saved or blocked" : "Shot saved or blocked";
  if (a.type === "MissedShots") return a.tags.includes("Head") ? "Header off target" : "Shot off target";
  if (a.type === "ShotOnPost") return "Hit the woodwork";
  if (a.tags.includes("KeyPass")) return "Pass that set up a shot";
  if (a.type === "Pass") return a.ok ? "Pass" : "Pass lost";
  if (a.type === "TakeOn") return a.ok ? "Beat his man" : "Take-on stopped";
  if (a.type === "Foul") return a.ok ? "Won a foul" : "Gave away a foul";
  if (a.type === "Aerial") return a.ok ? "Won a header" : "Lost a header";
  const names: Record<string, string> = {
    Tackle: "Tackle",
    Interception: "Interception",
    BallRecovery: "Won the ball back",
    Clearance: "Clearance",
    Challenge: "Was dribbled past",
    BlockedPass: "Blocked a pass",
    Dispossessed: "Lost the ball",
    OffsideGiven: "Caught offside",
    CornerAwarded: "Won a corner",
    BallTouch: "Heavy touch",
    GoodSkill: "Piece of skill",
    OffsidePass: "Pass to an offside team-mate",
  };
  return names[a.type] ?? a.type;
}

/** Every action WhoScored logged for Ronaldo in one game, on a pitch, with a layer switch. */
export default function RonaldoActions({ actions }: { actions: Action[] }) {
  const inPlay = useMemo(() => actions.filter((a) => a.period < 5 && a.type !== "SubstitutionOff" && a.type !== "Card" && a.type !== "Save"), [actions]);
  const [on, setOn] = useState<Set<Layer>>(new Set(["shots", "passes", "dribbles"]));
  const [hover, setHover] = useState<Action | null>(null);
  const shown = inPlay.filter((a) => LAYERS.some((l) => on.has(l.id) && l.match(a)));
  const toggle = (id: Layer) =>
    setOn((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });

  return (
    <div>
      <div role="group" aria-label="Show actions" className="flex flex-wrap gap-2">
        {LAYERS.map((l) => {
          const n = inPlay.filter(l.match).length;
          const active = on.has(l.id);
          return (
            <button
              key={l.id}
              type="button"
              aria-pressed={active}
              onClick={() => toggle(l.id)}
              disabled={!n}
              className={`flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-[var(--accent)] disabled:opacity-40 ${
                active ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--bg)]" : "border-foreground/15 text-foreground/70 hover:border-foreground/40"
              }`}
            >
              {l.label}
              <span className={`tabular-nums text-xs ${active ? "opacity-80" : "text-foreground/45"}`}>{n}</span>
            </button>
          );
        })}
      </div>

      <div className="relative mt-4">
        <svg viewBox="-2 -2 124 84" className="w-full rounded-2xl" role="img" aria-label={`Pitch map of ${shown.length} of Ronaldo's actions, attacking left to right`}>
          <defs>
            <marker id="arrow-ok" viewBox="0 0 6 6" refX="5" refY="3" markerWidth="3.2" markerHeight="3.2" orient="auto-start-reverse">
              <path d="M0 0L6 3L0 6z" fill={INK} />
            </marker>
            <marker id="arrow-key" viewBox="0 0 6 6" refX="5" refY="3" markerWidth="3.2" markerHeight="3.2" orient="auto-start-reverse">
              <path d="M0 0L6 3L0 6z" fill={GOLD} />
            </marker>
            <marker id="arrow-bad" viewBox="0 0 6 6" refX="5" refY="3" markerWidth="3.2" markerHeight="3.2" orient="auto-start-reverse">
              <path d="M0 0L6 3L0 6z" fill={BAD} />
            </marker>
          </defs>
          <Pitch />
          {shown.map((a, i) => {
            const key = a.tags.includes("KeyPass") || a.tags.includes("Assist");
            const isShot = LAYERS[0].match(a);
            const common = {
              onMouseEnter: () => setHover(a),
              onMouseLeave: () => setHover(null),
              onFocus: () => setHover(a),
              onBlur: () => setHover(null),
              tabIndex: isShot || key ? 0 : undefined,
              style: { cursor: "pointer" },
            };
            if (a.end && (a.type === "Pass" || a.type === "OffsidePass")) {
              const colour = key ? GOLD : a.ok ? INK : BAD;
              return (
                <g key={i} {...common}>
                  <line x1={a.x} y1={a.y} x2={a.end[0]} y2={a.end[1]} stroke="transparent" strokeWidth={2.4} />
                  <line
                    x1={a.x}
                    y1={a.y}
                    x2={a.end[0]}
                    y2={a.end[1]}
                    stroke={colour}
                    strokeOpacity={key ? 1 : a.ok ? 0.55 : 0.6}
                    strokeWidth={key ? 0.6 : 0.35}
                    markerEnd={`url(#arrow-${key ? "key" : a.ok ? "ok" : "bad"})`}
                  />
                </g>
              );
            }
            if (isShot) {
              const goal = a.type === "Goal";
              return (
                <g key={i} {...common} transform={`translate(${a.x} ${a.y})`}>
                  {goal ? (
                    <>
                      <circle r={2.6} fill={GOLD} stroke="#08110d" strokeWidth={0.4} />
                      <text y={1} textAnchor="middle" fontSize={2.6} aria-hidden="true">
                        ⚽
                      </text>
                    </>
                  ) : (
                    <circle
                      r={1.6}
                      fill={a.type === "SavedShot" ? INK : "transparent"}
                      fillOpacity={0.85}
                      stroke={a.type === "ShotOnPost" ? GOLD : INK}
                      strokeWidth={0.45}
                    />
                  )}
                </g>
              );
            }
            if (a.type === "TakeOn")
              return (
                <path
                  key={i}
                  {...common}
                  d={`M${a.x} ${a.y - 1.4}L${a.x + 1.4} ${a.y}L${a.x} ${a.y + 1.4}L${a.x - 1.4} ${a.y}Z`}
                  fill={a.ok ? "#34d399" : "transparent"}
                  stroke={a.ok ? "#34d399" : BAD}
                  strokeWidth={0.4}
                />
              );
            return (
              <rect
                key={i}
                {...common}
                x={a.x - 0.9}
                y={a.y - 0.9}
                width={1.8}
                height={1.8}
                rx={0.3}
                fill={a.ok ? "#93c5fd" : "transparent"}
                stroke={a.ok ? "#93c5fd" : BAD}
                strokeWidth={0.35}
              />
            );
          })}
          <text x={118} y={78.5} textAnchor="end" fontSize={2.2} fill="var(--pitch-line)">
            attacking →
          </text>
        </svg>
        <div aria-live="polite" className="pointer-events-none absolute bottom-2 left-2 max-w-[16rem] rounded-lg bg-black/75 px-3 py-2 text-xs text-white backdrop-blur md:text-sm" hidden={!hover}>
          {hover && (
            <>
              <span className="font-semibold">{describe(hover)}</span> · {displayMinute(hover.minute, hover.period)}
            </>
          )}
        </div>
      </div>

      <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-xs text-foreground/60">
        <li>
          <span style={{ color: GOLD }}>●</span> goal or pass that set up a shot
        </li>
        <li>○ shot off target · ● shot saved or blocked</li>
        <li>
          <span className="text-[#34d399]">◆</span> beat his man
        </li>
        <li>
          <span style={{ color: BAD }}>red</span> = lost the ball
        </li>
      </ul>
    </div>
  );
}

/** The big moments, in order: goals, assists, chances, cards and substitutions. */
export function Moments({ actions, on, off, start }: { actions: Action[]; on: number | null; off: number | null; start: boolean }) {
  const items: { minute: number; period: number; text: string; icon: string }[] = [];
  if (!start && on != null) items.push({ minute: on, period: on > 45 ? 2 : 1, text: "Came on", icon: "↑" });
  for (const a of actions) {
    if (a.period === 5) {
      if (a.type === "Goal") items.push({ minute: a.minute, period: 5, text: "Scored in the shoot-out", icon: "⚽" });
      else if (a.tags.includes("Shot")) items.push({ minute: a.minute, period: 5, text: "Missed in the shoot-out", icon: "✕" });
      continue;
    }
    if (a.type === "Goal") items.push({ minute: a.minute, period: a.period, text: describe(a), icon: "⚽" });
    else if (a.tags.includes("Assist")) items.push({ minute: a.minute, period: a.period, text: "Assist", icon: "👟" });
    else if (a.type === "ShotOnPost") items.push({ minute: a.minute, period: a.period, text: "Hit the woodwork", icon: "▮" });
    else if (a.tags.includes("Penalty") && a.tags.includes("Shot")) items.push({ minute: a.minute, period: a.period, text: "Missed a penalty", icon: "✕" });
    else if (a.type === "Card") items.push({ minute: a.minute, period: a.period, text: "Booked", icon: "🟨" });
  }
  if (off != null) items.push({ minute: off, period: off > 45 ? 2 : 1, text: "Went off", icon: "↓" });
  items.sort((a, b) => a.period - b.period || a.minute - b.minute);
  if (!items.length) return <p className="text-foreground/50">No goals, assists or cards: a quiet night on the scoresheet.</p>;
  return (
    <ol className="relative space-y-3 border-l border-foreground/15 pl-6">
      {items.map((it, i) => (
        <li key={i} className="relative">
          <span className="absolute -left-[2.15rem] grid h-7 w-7 place-items-center rounded-full border border-foreground/15 bg-[var(--card)] text-sm" aria-hidden="true">
            {it.icon}
          </span>
          <span className="mr-3 tabular-nums text-foreground/50">{it.period === 5 ? "Pens" : displayMinute(it.minute, it.period)}</span>
          <span className="font-semibold">{it.text}</span>
        </li>
      ))}
    </ol>
  );
}
