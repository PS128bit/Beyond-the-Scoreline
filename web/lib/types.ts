export type Shot = {
  id: string;
  minute: number;
  second: number;
  period: number;
  team: string;
  player: string;
  location: [number, number];
  end_location: number[] | null;
  xg: number;
  outcome: string;
  body_part: string;
  shot_type: string;
  technique: string;
  assist: string | null;
  distance: number;
  blockers: number;
  /** [x, y, isTeammate, isKeeper] */
  freeze_frame: [number, number, number, number][];
};

export type Player = {
  name: string;
  nickname: string;
  jersey: number;
  starter: boolean;
  position: string | null;
};

export type Goal = {
  minute: number;
  second: number;
  period: number;
  team: string;
  player: string;
  type: string;
  own_goal: boolean;
};

export type TeamStats = {
  goals: number;
  xg: number;
  shots: number;
  on_target: number;
  passes: number;
  pass_accuracy: number;
  possession: number;
};

export type Match = {
  slug: string;
  title: string;
  competition: string;
  date: string;
  kickoff: string;
  stadium: string | null;
  referee: string | null;
  home: string;
  away: string;
  score: Record<string, number>;
  formations: Record<string, string | null>;
  lineups: Record<string, Player[]>;
  goals: Goal[];
  stats: Record<string, TeamStats>;
  ronaldo: { team: string; shots: number; goals: number; xg: number; passes: number; rating: PlayerRating | null };
  /** which tab of the site the match sits in */
  group: "popular" | "ucl" | "euro" | "finals";
  /** our rating's top five players in the match */
  ratings: PlayerRating[];
  /** penalty shoot-out kicks in order, empty when there wasn't one */
  shootout: { team: string; player: string; scored: boolean }[];
};

export type RatingPart = "shooting" | "creating" | "progression" | "losses" | "defending";

/** OUR 0-10 match rating (data-pipeline/scripts/train_rating.py) */
export type PlayerRating = {
  player: string;
  team: string;
  minutes: number;
  rating: number;
  impact: number;
  parts: Record<RatingPart, number>;
};

export type Timeline = {
  end_minute: number;
  series: Record<string, { minute: number; xg: number }[]>;
  goals: { minute: number; team: string; player: string; type: string }[];
};

export type PassNode = {
  player: string;
  nickname: string;
  jersey: number;
  position: string;
  x: number;
  y: number;
  passes: number;
};
export type PassNet = {
  until_minute: number;
  nodes: PassNode[];
  edges: { from: string; to: string; count: number }[];
};

export type MatchData = {
  match: Match;
  shots: Shot[];
  timeline: Timeline;
  passes: Record<string, PassNet>;
  replays: GoalReplay[];
};

export type ModelReport = {
  training_matches: number;
  non_penalty_shots: number;
  train_shots: number;
  test_shots: number;
  penalties: number;
  penalty_xg: number;
  chosen_model: string;
  models: Record<string, { log_loss: number; brier: number; roc_auc: number; corr_with_statsbomb: number }>;
  benchmark_statsbomb_xg: { log_loss: number; brier: number; roc_auc: number };
  rating: {
    scale: { percentile: number; impact: number; rating: number }[];
    player_matches: number;
    matches: number;
  };
};

export type ReplayAction = {
  type: "Pass" | "Carry" | "Dribble" | "Shot";
  player: string;
  /** seconds since the first action of the move */
  t: number;
  duration: number;
  start: [number, number];
  end: [number, number];
  cross: boolean;
  /** 360 data: [x, y, isTeammate, isKeeper] for every visible player (Euro 2020 only) */
  frame?: [number, number, number, number][];
};

export type GoalReplay = {
  shot_id: string;
  team: string;
  player: string;
  minute: number;
  second: number;
  period: number;
  shot_type: string;
  xg: number;
  /** what the keeper did, from StatsBomb's Goal Keeper event ("Diving", "Standing" or null) */
  keeper: { name: string; technique: string | null; position: string | null } | null;
  actions: ReplayAction[];
};
