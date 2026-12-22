/**
 * Goal videos. Official rights holders (FIFA, UEFA, LaLiga) block playback on other sites,
 * so where theirs won't play in-page we embed a fan upload that does, and keep a link to
 * the official highlights next to it. `goals` maps a goal (data minute + part of the scorer's
 * name) to the second in the video where that goal's move starts, found by scrubbing
 * through the video by hand.
 */
export type MatchVideo = {
  videoId: string;
  /** who uploaded `videoId` */
  channel: string;
  /** true only for uploads we have seen play inside the site */
  embed?: boolean;
  /** the rights holder's own highlights, linked alongside a fan upload */
  official?: { videoId: string; channel: string };
  goals: { minute: number; player: string; start: number }[];
};

export const VIDEOS: Record<string, MatchVideo | undefined> = {
  "portugal-spain-2018": {
    videoId: "coneLOiAM8g",
    channel: "GugaKaka22, a fan account",
    embed: true,
    official: { videoId: "eLJ5MoSPjVE", channel: "FIFA" },
    goals: [
      { minute: 3, player: "Ronaldo", start: 46 },
      { minute: 23, player: "Costa", start: 106 },
      { minute: 43, player: "Ronaldo", start: 158 },
      { minute: 54, player: "Costa", start: 178 },
      { minute: 57, player: "Fern", start: 200 },
      { minute: 87, player: "Ronaldo", start: 285 },
    ],
  },
  // Real Madrid's own upload plays in-page
  "ucl-final-2017": {
    videoId: "G4vcAxJA0-8",
    channel: "Real Madrid",
    embed: true,
    goals: [
      { minute: 19, player: "Ronaldo", start: 0 },
      { minute: 26, player: "Mand", start: 11 },
      { minute: 60, player: "Casimiro", start: 19 },
      { minute: 63, player: "Ronaldo", start: 29 },
      { minute: 89, player: "Asensio", start: 53 },
    ],
  },
  "clasico-2012": {
    videoId: "Nqh0EAu1RN4",
    channel: "Robert, a fan account",
    embed: true,
    official: { videoId: "hY1IpOJpbO0", channel: "LALIGA EA SPORTS" },
    goals: [
      { minute: 16, player: "Khedira", start: 0 },
      { minute: 69, player: "Alexis", start: 85 },
      { minute: 72, player: "Ronaldo", start: 155 },
    ],
  },
  "clasico-2012-draw": {
    videoId: "oCMaUf6DJAk",
    channel: "CDNC22, a fan account (English commentary)",
    embed: true,
    official: { videoId: "-uQdAr2t6EQ", channel: "LALIGA EA SPORTS" },
    goals: [
      { minute: 22, player: "Ronaldo", start: 150 },
      { minute: 30, player: "Messi", start: 293 },
      { minute: 60, player: "Messi", start: 379 },
      { minute: 65, player: "Ronaldo", start: 402 },
    ],
  },
  "hungary-portugal-2021": {
    videoId: "0Enx4DfvGYE",
    channel: "Seleções de Portugal, a fan account",
    embed: true,
    official: { videoId: "JJydBns9ZvM", channel: "UEFA" },
    goals: [
      { minute: 83, player: "Guerreiro", start: 431 },
      { minute: 86, player: "Ronaldo", start: 463 },
      { minute: 91, player: "Ronaldo", start: 485 },
    ],
  },
};

export function videoStart(slug: string, minute: number, player: string): number | undefined {
  return VIDEOS[slug]?.goals.find((g) => g.minute === minute && player.includes(g.player))?.start;
}
