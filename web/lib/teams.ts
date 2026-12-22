/**
 * Team colours. Several of these teams wear red, so every pair in a match is picked to be
 * easy to tell apart (also with colour-blindness), and the away team is drawn with a
 * different marker shape (square) as a second cue.
 */
export const TEAM_COLOURS: Record<string, string> = {
  Portugal: "#EF3340",
  Spain: "#FFC72C",
  "Real Madrid": "#F4F4F5",
  Juventus: "#F472B6",
  Barcelona: "#3B82F6",
  Hungary: "#34D399",
  "Atlético Madrid": "#F87171",
  Liverpool: "#DC2626",
  Germany: "#E5E7EB",
  France: "#3B82F6",
  Belgium: "#FACC15",
  Morocco: "#E5E7EB", // their white away kit; green would vanish on the emerald pitch
  "Manchester United": "#EF4444",
  Chelsea: "#3B82F6",
  Netherlands: "#F97316",
  Switzerland: "#F87171",
  Greece: "#60A5FA",
};

export const teamColour = (team: string) => TEAM_COLOURS[team] ?? "#A3A3A3";

/**
 * A team colour for use on the page itself rather than on the dark pitch: in light mode it
 * is darkened so white and yellow kits stay readable on the ivory background.
 */
export const teamInk = (team: string) => {
  const c = teamColour(team);
  return `light-dark(color-mix(in oklab, ${c} 55%, #10231a), ${c})`;
};
