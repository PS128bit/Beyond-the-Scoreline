/**
 * Kits for the drawn replays. Where we know what the team wore in that match the drawing
 * follows it (Barcelona's and Juventus's stripes, Real Madrid's all white); otherwise it
 * uses the team's colour from the rest of the site.
 */
import { teamColour } from "@/lib/teams";

export type Kit = {
  shirt: string; shorts: string; socks: string; trim: string; number: string; boot: string; glove: string;
  stripes?: string;
};

const KITS: Record<string, Kit> = {
  "Real Madrid": { shirt: "#f4f4f5", shorts: "#f4f4f5", socks: "#f4f4f5", trim: "#c9a227", number: "#1f2937", boot: "#f97316" , glove: "#f5f5f4" },
  Barcelona: { shirt: "#1d4ed8", shorts: "#1e3a8a", socks: "#1e3a8a", trim: "#facc15", number: "#facc15", boot: "#facc15", glove: "#f5f5f4", stripes: "#9f1239" },
  Juventus: { shirt: "#f5f5f5", shorts: "#f5f5f5", socks: "#111111", trim: "#d4af37", number: "#111111", boot: "#ef4444", glove: "#f5f5f4", stripes: "#111111" },
  "Atlético Madrid": { shirt: "#f5f5f5", shorts: "#1e3a8a", socks: "#dc2626", trim: "#1e3a8a", number: "#1e3a8a", boot: "#22c55e", glove: "#f5f5f4", stripes: "#dc2626" },
  Liverpool: { shirt: "#c8102e", shorts: "#c8102e", socks: "#c8102e", trim: "#f5f5f5", number: "#f5f5f5", boot: "#f5f5f5", glove: "#f5f5f4" },
  Germany: { shirt: "#f5f5f5", shorts: "#111111", socks: "#f5f5f5", trim: "#111111", number: "#111111", boot: "#ef4444", glove: "#f5f5f4" },
  France: { shirt: "#1e2a5a", shorts: "#f5f5f5", socks: "#b91c1c", trim: "#f5f5f5", number: "#f5f5f5", boot: "#f5f5f5", glove: "#f5f5f4" },
  Belgium: { shirt: "#b91c1c", shorts: "#111111", socks: "#b91c1c", trim: "#facc15", number: "#facc15", boot: "#facc15", glove: "#f5f5f4" },
  // Morocco wore their white away kit in Moscow
  Morocco: { shirt: "#f5f5f5", shorts: "#f5f5f5", socks: "#f5f5f5", trim: "#c1272d", number: "#c1272d", boot: "#f97316", glove: "#f5f5f4" },
  // Rome 2009: red shirts, white shorts, black socks
  "Manchester United": { shirt: "#da291c", shorts: "#f5f5f5", socks: "#111111", trim: "#111111", number: "#f5f5f5", boot: "#111111", glove: "#f5f5f4" },
  Portugal: { shirt: "#c8102e", shorts: "#1f6f3f", socks: "#c8102e", trim: "#facc15", number: "#facc15", boot: "#22d3ee", glove: "#f5f5f4" },
};

const KEEPER: Record<string, string> = {
  Liverpool: "#16a34a", "Atlético Madrid": "#16a34a", Germany: "#16a34a", France: "#111827", Belgium: "#f97316",
  Portugal: "#facc15", Spain: "#16a34a", Juventus: "#111827", "Real Madrid": "#7c3aed", Barcelona: "#f97316", Hungary: "#1f2937", Morocco: "#16a34a", "Manchester United": "#4b5563",
};

const fallback = (team: string): Kit => {
  const c = teamColour(team);
  return { shirt: c, shorts: "#1f2937", socks: c, trim: "#ffffff", number: "#1f2937", boot: "#e5e7eb", glove: "#f5f5f4" };
};

export function kitFor(team: string, keeper = false): Kit {
  const k = KITS[team] ?? fallback(team);
  if (!keeper) return k;
  const c = KEEPER[team] ?? "#a3e635";
  return { ...k, shirt: c, shorts: c === "#facc15" ? "#1f2937" : c, socks: c, stripes: undefined, number: "#ffffff", glove: "#fde047" };
}
