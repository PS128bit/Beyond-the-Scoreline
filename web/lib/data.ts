import type { MatchData, ModelReport } from "./types";

import psMatch from "@/public/data/portugal-spain-2018/match.json";
import psShots from "@/public/data/portugal-spain-2018/shots.json";
import psTimeline from "@/public/data/portugal-spain-2018/timeline.json";
import psPasses from "@/public/data/portugal-spain-2018/passes.json";
import psReplays from "@/public/data/portugal-spain-2018/replays.json";
import uclMatch from "@/public/data/ucl-final-2017/match.json";
import uclShots from "@/public/data/ucl-final-2017/shots.json";
import uclTimeline from "@/public/data/ucl-final-2017/timeline.json";
import uclPasses from "@/public/data/ucl-final-2017/passes.json";
import uclReplays from "@/public/data/ucl-final-2017/replays.json";
import clMatch from "@/public/data/clasico-2012/match.json";
import clShots from "@/public/data/clasico-2012/shots.json";
import clTimeline from "@/public/data/clasico-2012/timeline.json";
import clPasses from "@/public/data/clasico-2012/passes.json";
import clReplays from "@/public/data/clasico-2012/replays.json";
import huMatch from "@/public/data/hungary-portugal-2021/match.json";
import huShots from "@/public/data/hungary-portugal-2021/shots.json";
import huTimeline from "@/public/data/hungary-portugal-2021/timeline.json";
import huPasses from "@/public/data/hungary-portugal-2021/passes.json";
import huReplays from "@/public/data/hungary-portugal-2021/replays.json";
import model from "@/public/data/model.json";

const all = {
  "portugal-spain-2018": { match: psMatch, shots: psShots, timeline: psTimeline, passes: psPasses, replays: psReplays },
  "ucl-final-2017": { match: uclMatch, shots: uclShots, timeline: uclTimeline, passes: uclPasses, replays: uclReplays },
  "clasico-2012": { match: clMatch, shots: clShots, timeline: clTimeline, passes: clPasses, replays: clReplays },
  "hungary-portugal-2021": { match: huMatch, shots: huShots, timeline: huTimeline, passes: huPasses, replays: huReplays },
} as unknown as Record<string, MatchData>;

/** Story order on the home page. */
export const SLUGS = ["portugal-spain-2018", "ucl-final-2017", "clasico-2012", "hungary-portugal-2021"] as const;

export function getMatch(slug: string): MatchData | undefined {
  return all[slug];
}

export const modelReport = model as unknown as ModelReport;
