import type { Match } from "./types";

/** StatsBomb minutes count elapsed time, so 0:30 is the 1st minute. Stoppage time reads 45+2 / 90+2. */
export function displayMinute(minute: number, period = minute < 45 ? 1 : 2): string {
  const m = minute + 1;
  if (period === 1 && m > 45) return `45+${m - 45}'`;
  if (period === 2 && m > 90) return `90+${m - 90}'`;
  return `${m}'`;
}

export const pct = (xg: number) => `${Math.round(xg * 100)}%`;

/** Map full registered names to the names fans know (from the line-up nicknames). */
export function nameLookup(match: Match) {
  // A few players StatsBomb lists without a short name
  const map = new Map<string, string>([["Marco Asensio Willemsen", "Marco Asensio"]]);
  for (const team of Object.values(match.lineups)) for (const p of team) map.set(p.name, p.nickname);
  return (name: string | null | undefined) => (name ? map.get(name) ?? name : "");
}

export function formatFormation(f: string | null) {
  return f ? f.split("").join("-") : "";
}

export function formatDate(iso: string) {
  return new Date(iso + "T12:00:00Z").toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}
