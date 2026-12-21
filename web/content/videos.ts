/**
 * Official highlight videos, embedded from the rights holders' own YouTube channels
 * (never re-hosted). `goals` maps a goal (data minute + part of the scorer's name) to the
 * second in the video where that goal's move starts. A goal with no time opens the video
 * at the beginning.
 */
export type MatchVideo = {
  videoId: string;
  channel: string;
  goals: { minute: number; player: string; start: number }[];
};

export const VIDEOS: Record<string, MatchVideo | undefined> = {
  // FIFA's own channel
  "portugal-spain-2018": { videoId: "eLJ5MoSPjVE", channel: "FIFA", goals: [] },
  // UEFA's own upload blocks embedding; TNT Sports held the UK broadcast rights
  "ucl-final-2017": { videoId: "lOCJdR8yJdw", channel: "TNT Sports Football", goals: [] },
  // LaLiga's own channel
  "clasico-2012": { videoId: "YaM9BOo--CM", channel: "LALIGA EA SPORTS", goals: [] },
  // BBC Sport held the UK broadcast rights for Euro 2020
  "hungary-portugal-2021": { videoId: "m0dwTj6mmNU", channel: "BBC Sport", goals: [] },
};

export function videoStart(slug: string, minute: number, player: string): number | undefined {
  return VIDEOS[slug]?.goals.find((g) => g.minute === minute && player.includes(g.player))?.start;
}
