import type { MatchData, ModelReport } from "./types";

import mPortugalSpain2018_match from "@/public/data/portugal-spain-2018/match.json";
import mPortugalSpain2018_shots from "@/public/data/portugal-spain-2018/shots.json";
import mPortugalSpain2018_timeline from "@/public/data/portugal-spain-2018/timeline.json";
import mPortugalSpain2018_passes from "@/public/data/portugal-spain-2018/passes.json";
import mPortugalSpain2018_replays from "@/public/data/portugal-spain-2018/replays.json";
import mUclFinal2017_match from "@/public/data/ucl-final-2017/match.json";
import mUclFinal2017_shots from "@/public/data/ucl-final-2017/shots.json";
import mUclFinal2017_timeline from "@/public/data/ucl-final-2017/timeline.json";
import mUclFinal2017_passes from "@/public/data/ucl-final-2017/passes.json";
import mUclFinal2017_replays from "@/public/data/ucl-final-2017/replays.json";
import mClasico2012_match from "@/public/data/clasico-2012/match.json";
import mClasico2012_shots from "@/public/data/clasico-2012/shots.json";
import mClasico2012_timeline from "@/public/data/clasico-2012/timeline.json";
import mClasico2012_passes from "@/public/data/clasico-2012/passes.json";
import mClasico2012_replays from "@/public/data/clasico-2012/replays.json";
import mPortugalMorocco2018_match from "@/public/data/portugal-morocco-2018/match.json";
import mPortugalMorocco2018_shots from "@/public/data/portugal-morocco-2018/shots.json";
import mPortugalMorocco2018_timeline from "@/public/data/portugal-morocco-2018/timeline.json";
import mPortugalMorocco2018_passes from "@/public/data/portugal-morocco-2018/passes.json";
import mPortugalMorocco2018_replays from "@/public/data/portugal-morocco-2018/replays.json";
import mHungaryPortugal2021_match from "@/public/data/hungary-portugal-2021/match.json";
import mHungaryPortugal2021_shots from "@/public/data/hungary-portugal-2021/shots.json";
import mHungaryPortugal2021_timeline from "@/public/data/hungary-portugal-2021/timeline.json";
import mHungaryPortugal2021_passes from "@/public/data/hungary-portugal-2021/passes.json";
import mHungaryPortugal2021_replays from "@/public/data/hungary-portugal-2021/replays.json";
import mUclFinal2016_match from "@/public/data/ucl-final-2016/match.json";
import mUclFinal2016_shots from "@/public/data/ucl-final-2016/shots.json";
import mUclFinal2016_timeline from "@/public/data/ucl-final-2016/timeline.json";
import mUclFinal2016_passes from "@/public/data/ucl-final-2016/passes.json";
import mUclFinal2016_replays from "@/public/data/ucl-final-2016/replays.json";
import mUclFinal2018_match from "@/public/data/ucl-final-2018/match.json";
import mUclFinal2018_shots from "@/public/data/ucl-final-2018/shots.json";
import mUclFinal2018_timeline from "@/public/data/ucl-final-2018/timeline.json";
import mUclFinal2018_passes from "@/public/data/ucl-final-2018/passes.json";
import mUclFinal2018_replays from "@/public/data/ucl-final-2018/replays.json";
import mPortugalGermany2021_match from "@/public/data/portugal-germany-2021/match.json";
import mPortugalGermany2021_shots from "@/public/data/portugal-germany-2021/shots.json";
import mPortugalGermany2021_timeline from "@/public/data/portugal-germany-2021/timeline.json";
import mPortugalGermany2021_passes from "@/public/data/portugal-germany-2021/passes.json";
import mPortugalGermany2021_replays from "@/public/data/portugal-germany-2021/replays.json";
import mPortugalFrance2021_match from "@/public/data/portugal-france-2021/match.json";
import mPortugalFrance2021_shots from "@/public/data/portugal-france-2021/shots.json";
import mPortugalFrance2021_timeline from "@/public/data/portugal-france-2021/timeline.json";
import mPortugalFrance2021_passes from "@/public/data/portugal-france-2021/passes.json";
import mPortugalFrance2021_replays from "@/public/data/portugal-france-2021/replays.json";
import mBelgiumPortugal2021_match from "@/public/data/belgium-portugal-2021/match.json";
import mBelgiumPortugal2021_shots from "@/public/data/belgium-portugal-2021/shots.json";
import mBelgiumPortugal2021_timeline from "@/public/data/belgium-portugal-2021/timeline.json";
import mBelgiumPortugal2021_passes from "@/public/data/belgium-portugal-2021/passes.json";
import mBelgiumPortugal2021_replays from "@/public/data/belgium-portugal-2021/replays.json";
import model from "@/public/data/model.json";

const all = {
  "portugal-spain-2018": { match: mPortugalSpain2018_match, shots: mPortugalSpain2018_shots, timeline: mPortugalSpain2018_timeline, passes: mPortugalSpain2018_passes, replays: mPortugalSpain2018_replays },
  "ucl-final-2017": { match: mUclFinal2017_match, shots: mUclFinal2017_shots, timeline: mUclFinal2017_timeline, passes: mUclFinal2017_passes, replays: mUclFinal2017_replays },
  "clasico-2012": { match: mClasico2012_match, shots: mClasico2012_shots, timeline: mClasico2012_timeline, passes: mClasico2012_passes, replays: mClasico2012_replays },
  "portugal-morocco-2018": { match: mPortugalMorocco2018_match, shots: mPortugalMorocco2018_shots, timeline: mPortugalMorocco2018_timeline, passes: mPortugalMorocco2018_passes, replays: mPortugalMorocco2018_replays },
  "hungary-portugal-2021": { match: mHungaryPortugal2021_match, shots: mHungaryPortugal2021_shots, timeline: mHungaryPortugal2021_timeline, passes: mHungaryPortugal2021_passes, replays: mHungaryPortugal2021_replays },
  "ucl-final-2016": { match: mUclFinal2016_match, shots: mUclFinal2016_shots, timeline: mUclFinal2016_timeline, passes: mUclFinal2016_passes, replays: mUclFinal2016_replays },
  "ucl-final-2018": { match: mUclFinal2018_match, shots: mUclFinal2018_shots, timeline: mUclFinal2018_timeline, passes: mUclFinal2018_passes, replays: mUclFinal2018_replays },
  "portugal-germany-2021": { match: mPortugalGermany2021_match, shots: mPortugalGermany2021_shots, timeline: mPortugalGermany2021_timeline, passes: mPortugalGermany2021_passes, replays: mPortugalGermany2021_replays },
  "portugal-france-2021": { match: mPortugalFrance2021_match, shots: mPortugalFrance2021_shots, timeline: mPortugalFrance2021_timeline, passes: mPortugalFrance2021_passes, replays: mPortugalFrance2021_replays },
  "belgium-portugal-2021": { match: mBelgiumPortugal2021_match, shots: mBelgiumPortugal2021_shots, timeline: mBelgiumPortugal2021_timeline, passes: mBelgiumPortugal2021_passes, replays: mBelgiumPortugal2021_replays },
} as unknown as Record<string, MatchData>;

/** Every match with a full data story, in the order the site lists them. */
export const SLUGS = ["portugal-spain-2018", "ucl-final-2017", "clasico-2012", "portugal-morocco-2018", "hungary-portugal-2021", "ucl-final-2016", "ucl-final-2018", "portugal-germany-2021", "portugal-france-2021", "belgium-portugal-2021"] as const;

/** The four popular matches, in home-page order. */
export const POPULAR = SLUGS.filter((s) => all[s].match.group === "popular");

export function getMatch(slug: string): MatchData | undefined {
  return all[slug];
}

export const modelReport = model as unknown as ModelReport;
