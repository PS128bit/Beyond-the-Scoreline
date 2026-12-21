/**
 * Official highlight videos on the rights holders' own YouTube channels. We link to them
 * (never re-host or embed: the owners block playback on other sites). `goals` maps a goal (data minute + part of the scorer's name) to the
 * second in the video where that goal's move starts. A goal with no time opens the video
 * at the beginning.
 */
export type MatchVideo = {
  videoId: string;
  channel: string;
  /** true only for uploads we have seen play inside another site (most owners block it) */
  embed?: boolean;
  goals: { minute: number; player: string; start: number }[];
};

export const VIDEOS: Record<string, MatchVideo | undefined> = {
  // FIFA's own channel (FIFA blocks playback on other sites, so this is a link card)
  "portugal-spain-2018": { videoId: "eLJ5MoSPjVE", channel: "FIFA", goals: [] },
  // Real Madrid's own channel: the one official upload we have seen play in-page
  "ucl-final-2017": { videoId: "G4vcAxJA0-8", channel: "Real Madrid", embed: true, goals: [] },
  // LaLiga's own channel, the 21 April 2012 match (matchday 35); LaLiga blocks embedding
  "clasico-2012": { videoId: "hY1IpOJpbO0", channel: "LALIGA EA SPORTS", goals: [] },
  // UEFA's own "all 142 goals of EURO 2020" (no official single-match upload is viewable worldwide)
  "hungary-portugal-2021": { videoId: "JJydBns9ZvM", channel: "UEFA", goals: [] },
};

export function videoStart(slug: string, minute: number, player: string): number | undefined {
  return VIDEOS[slug]?.goals.find((g) => g.minute === minute && player.includes(g.player))?.start;
}
