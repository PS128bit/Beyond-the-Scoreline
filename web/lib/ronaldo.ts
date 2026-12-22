/**
 * Ronaldo's own numbers for the games outside the free event data (the fact cards): his
 * WhoScored rating, stat line and every on-ball action WhoScored logged for him, collected
 * by hand from WhoScored's match centre (its data comes from Opta). Only Ronaldo is kept.
 */
import games from "@/public/data/ronaldo/games.json";
import { EURO_TOURNAMENTS, UCL_SEASONS, type Fixture } from "@/content/fixtures";
import { FINALS } from "@/content/finals";

/** [minute, period, type, successful 1/0, x, y, endX?, endY?, "Goal,Shot,KeyPass,Assist,Penalty,Head,FreeKick,Yellow…"?] */
export type RawEvent = [number, number, string, 0 | 1, number, number, (number | null)?, (number | null)?, string?];

export type RonaldoGame = {
  /** WhoScored match id (null when the data comes from StatsBomb) */
  ws: number | null;
  src: "whoscored" | "statsbomb";
  side: "home" | "away";
  /** WhoScored's position code, e.g. FW, AML */
  pos: string;
  start: boolean;
  on: number | null;
  off: number | null;
  /** last minute of the match, stoppage time included */
  end: number;
  motm: boolean;
  /** WhoScored's rating; null where only StatsBomb has the game */
  rating: number | null;
  stats: Record<string, number>;
  ev: RawEvent[];
};

const GAMES = games as unknown as Record<string, RonaldoGame>;

export const WHOSCORED = { label: "WhoScored", href: "https://www.whoscored.com/Players/5583/Show/Cristiano-Ronaldo" };
export const STATSBOMB = { label: "StatsBomb open data", href: "https://github.com/statsbomb/open-data" };

export type Tab = "ucl" | "euro" | "finals";

export type Action = {
  minute: number;
  /** 1, 2, 3/4 extra time, 5 shoot-out */
  period: number;
  type: string;
  ok: boolean;
  /** pitch position in StatsBomb units (120 × 80), Ronaldo attacking left to right */
  x: number;
  y: number;
  end?: [number, number];
  tags: string[];
};

/** WhoScored uses 0-100 on both axes with y running bottom to top; the site draws 120 × 80, top to bottom. */
const toPitch = (x: number, y: number): [number, number] => [(x * 120) / 100, ((100 - y) * 80) / 100];

export function actions(g: RonaldoGame): Action[] {
  return g.ev.map(([minute, period, type, ok, x, y, ex, ey, tags]) => {
    const [px, py] = toPitch(x, y);
    return {
      minute,
      period,
      type,
      ok: ok === 1,
      x: px,
      y: py,
      end: ex != null && ey != null ? toPitch(ex, ey) : undefined,
      tags: tags ? tags.split(",") : [],
    };
  });
}

export type GameSummary = {
  minutes: number;
  goals: number;
  assists: number;
  shots: number;
  onTarget: number;
  keyPasses: number;
  passes: number;
  passesOk: number;
  takeOns: number;
  takeOnsOk: number;
  touches: number;
  aerialsWon: number;
  aerials: number;
  ballWins: number;
  foulsWon: number;
  offsides: number;
  yellow: boolean;
  red: boolean;
};

export function summarise(g: RonaldoGame): GameSummary {
  const a = actions(g).filter((e) => e.period < 5);
  const count = (f: (e: Action) => boolean) => a.filter(f).length;
  const s = g.stats;
  const from = g.on ?? 0;
  const to = g.off ?? g.end;
  return {
    minutes: Math.max(0, Math.min(to, g.end) - from),
    goals: count((e) => e.tags.includes("Goal") || e.type === "Goal"),
    assists: count((e) => e.tags.includes("Assist")),
    shots: s.shotsTotal ?? 0,
    onTarget: s.shotsOnTarget ?? 0,
    keyPasses: s.passesKey ?? 0,
    passes: s.passesTotal ?? 0,
    passesOk: s.passesAccurate ?? 0,
    takeOns: count((e) => e.type === "TakeOn"),
    takeOnsOk: count((e) => e.type === "TakeOn" && e.ok),
    touches: s.touches ?? 0,
    aerialsWon: s.aerialsWon ?? 0,
    aerials: s.aerialsTotal ?? 0,
    ballWins: count((e) => ["Tackle", "Interception", "BallRecovery"].includes(e.type) && e.ok),
    foulsWon: count((e) => e.type === "Foul" && e.ok),
    offsides: s.offsidesCaught ?? 0,
    yellow: count((e) => e.tags.includes("Yellow") || e.tags.includes("SecondYellow")) > 0,
    red: count((e) => e.tags.includes("Red") || e.tags.includes("SecondYellow")) > 0,
  };
}

export function ronaldoGame(date: string): RonaldoGame | undefined {
  return GAMES[date];
}

/** Every fact-card game (no full story) that has Ronaldo's data, with where it sits on the site. */
export function factGames(): { fixture: Fixture; tab: Tab; season: string }[] {
  const out: { fixture: Fixture; tab: Tab; season: string }[] = [];
  const seen = new Set<string>();
  for (const [tab, seasons] of [
    ["ucl", UCL_SEASONS],
    ["euro", EURO_TOURNAMENTS],
    ["finals", FINALS],
  ] as const)
    for (const s of seasons)
      for (const f of s.fixtures)
        if (!f.slug && GAMES[f.date] && !seen.has(f.date)) {
          seen.add(f.date);
          out.push({ fixture: f, tab, season: s.title });
        }
  return out;
}
