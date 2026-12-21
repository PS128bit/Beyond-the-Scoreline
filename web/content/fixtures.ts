/**
 * Every Ronaldo game of the Champions League three-peat (2015/16 to 2017/18) and of Euro 2016
 * and Euro 2020. StatsBomb's free event data only covers the three UCL finals and Euro 2020,
 * so those link to full match stories (`slug`). The rest are fact cards: score and Ronaldo's
 * goals, checked against the clubs' season pages and UEFA match reports, and his assists from
 * FBref's match logs.
 */
export type Fixture = {
  date: string;
  stage: string;
  /** "group" games get stats only; knockouts are the nights the story focuses on */
  phase: "group" | "ko";
  home: string;
  away: string;
  score: [number, number];
  /** e.g. "after extra time", "Real Madrid won 5–3 on penalties" */
  extra?: string;
  ronaldoGoals: number;
  /** FBref's count for games outside the event data; StatsBomb's goal assists for games inside it */
  ronaldoAssists: number;
  /** a full data story exists for this match */
  slug?: string;
  note?: string;
};

export type Season = { id: string; title: string; subtitle: string; fixtures: Fixture[] };

const RM = "Real Madrid";

export const UCL_SEASONS: Season[] = [
  {
    id: "ucl-2016",
    title: "2015/16",
    subtitle: "Title one: Milan, on penalties",
    fixtures: [
      { date: "2015-09-15", stage: "Group A", phase: "group", home: RM, away: "Shakhtar Donetsk", score: [4, 0], ronaldoAssists: 0, ronaldoGoals: 3 },
      { date: "2015-09-30", stage: "Group A", phase: "group", home: "Malmö", away: RM, score: [0, 2], ronaldoAssists: 0, ronaldoGoals: 2, note: "His 500th career goal." },
      { date: "2015-10-21", stage: "Group A", phase: "group", home: "Paris Saint-Germain", away: RM, score: [0, 0], ronaldoAssists: 0, ronaldoGoals: 0 },
      { date: "2015-11-03", stage: "Group A", phase: "group", home: RM, away: "Paris Saint-Germain", score: [1, 0], ronaldoAssists: 0, ronaldoGoals: 0 },
      { date: "2015-11-25", stage: "Group A", phase: "group", home: "Shakhtar Donetsk", away: RM, score: [3, 4], ronaldoAssists: 1, ronaldoGoals: 2 },
      { date: "2015-12-08", stage: "Group A", phase: "group", home: RM, away: "Malmö", score: [8, 0], ronaldoAssists: 1, ronaldoGoals: 4, note: "Four in one night." },
      { date: "2016-02-17", stage: "Round of 16, 1st leg", phase: "ko", home: "Roma", away: RM, score: [0, 2], ronaldoAssists: 0, ronaldoGoals: 1 },
      { date: "2016-03-08", stage: "Round of 16, 2nd leg", phase: "ko", home: RM, away: "Roma", score: [2, 0], ronaldoAssists: 1, ronaldoGoals: 1 },
      { date: "2016-04-06", stage: "Quarter-final, 1st leg", phase: "ko", home: "Wolfsburg", away: RM, score: [2, 0], ronaldoAssists: 0, ronaldoGoals: 0 },
      { date: "2016-04-12", stage: "Quarter-final, 2nd leg", phase: "ko", home: RM, away: "Wolfsburg", score: [3, 0], ronaldoAssists: 0, ronaldoGoals: 3, note: "A hat-trick to overturn a 2–0 first-leg defeat." },
      { date: "2016-04-26", stage: "Semi-final, 1st leg", phase: "ko", home: "Manchester City", away: RM, score: [0, 0], ronaldoAssists: 0, ronaldoGoals: 0, note: "Missed through injury." },
      { date: "2016-05-04", stage: "Semi-final, 2nd leg", phase: "ko", home: RM, away: "Manchester City", score: [1, 0], ronaldoAssists: 0, ronaldoGoals: 0 },
      { date: "2016-05-28", stage: "Final, Milan", phase: "ko", home: RM, away: "Atlético Madrid", score: [1, 1], extra: "Real Madrid won 5–3 on penalties", ronaldoAssists: 0, ronaldoGoals: 0, slug: "ucl-final-2016", note: "Scored the winning penalty in the shoot-out." },
    ],
  },
  {
    id: "ucl-2017",
    title: "2016/17",
    subtitle: "Title two: Cardiff, and a knockout-round storm",
    fixtures: [
      { date: "2016-09-14", stage: "Group F", phase: "group", home: RM, away: "Sporting CP", score: [2, 1], ronaldoAssists: 0, ronaldoGoals: 1, note: "A free kick against his first club." },
      { date: "2016-09-27", stage: "Group F", phase: "group", home: "Borussia Dortmund", away: RM, score: [2, 2], ronaldoAssists: 0, ronaldoGoals: 1 },
      { date: "2016-10-18", stage: "Group F", phase: "group", home: RM, away: "Legia Warsaw", score: [5, 1], ronaldoAssists: 2, ronaldoGoals: 0 },
      { date: "2016-11-02", stage: "Group F", phase: "group", home: "Legia Warsaw", away: RM, score: [3, 3], ronaldoAssists: 1, ronaldoGoals: 0 },
      { date: "2016-11-22", stage: "Group F", phase: "group", home: "Sporting CP", away: RM, score: [1, 2], ronaldoAssists: 1, ronaldoGoals: 0 },
      { date: "2016-12-07", stage: "Group F", phase: "group", home: RM, away: "Borussia Dortmund", score: [2, 2], ronaldoAssists: 0, ronaldoGoals: 0 },
      { date: "2017-02-15", stage: "Round of 16, 1st leg", phase: "ko", home: RM, away: "Napoli", score: [3, 1], ronaldoAssists: 1, ronaldoGoals: 0 },
      { date: "2017-03-07", stage: "Round of 16, 2nd leg", phase: "ko", home: "Napoli", away: RM, score: [1, 3], ronaldoAssists: 0, ronaldoGoals: 0 },
      { date: "2017-04-12", stage: "Quarter-final, 1st leg", phase: "ko", home: "Bayern Munich", away: RM, score: [1, 2], ronaldoAssists: 0, ronaldoGoals: 2 },
      { date: "2017-04-18", stage: "Quarter-final, 2nd leg", phase: "ko", home: RM, away: "Bayern Munich", score: [4, 2], extra: "after extra time", ronaldoAssists: 0, ronaldoGoals: 3 },
      { date: "2017-05-02", stage: "Semi-final, 1st leg", phase: "ko", home: RM, away: "Atlético Madrid", score: [3, 0], ronaldoAssists: 0, ronaldoGoals: 3 },
      { date: "2017-05-10", stage: "Semi-final, 2nd leg", phase: "ko", home: "Atlético Madrid", away: RM, score: [2, 1], ronaldoAssists: 0, ronaldoGoals: 0 },
      { date: "2017-06-03", stage: "Final, Cardiff", phase: "ko", home: "Juventus", away: RM, score: [1, 4], ronaldoAssists: 0, ronaldoGoals: 2, slug: "ucl-final-2017" },
    ],
  },
  {
    id: "ucl-2018",
    title: "2017/18",
    subtitle: "Title three: Kyiv, after scoring in every group game",
    fixtures: [
      { date: "2017-09-13", stage: "Group H", phase: "group", home: RM, away: "APOEL", score: [3, 0], ronaldoAssists: 0, ronaldoGoals: 2 },
      { date: "2017-09-26", stage: "Group H", phase: "group", home: "Borussia Dortmund", away: RM, score: [1, 3], ronaldoAssists: 0, ronaldoGoals: 2 },
      { date: "2017-10-17", stage: "Group H", phase: "group", home: RM, away: "Tottenham Hotspur", score: [1, 1], ronaldoAssists: 0, ronaldoGoals: 1 },
      { date: "2017-11-01", stage: "Group H", phase: "group", home: "Tottenham Hotspur", away: RM, score: [3, 1], ronaldoAssists: 0, ronaldoGoals: 1 },
      { date: "2017-11-21", stage: "Group H", phase: "group", home: "APOEL", away: RM, score: [0, 6], ronaldoAssists: 1, ronaldoGoals: 2 },
      { date: "2017-12-06", stage: "Group H", phase: "group", home: RM, away: "Borussia Dortmund", score: [3, 2], ronaldoAssists: 0, ronaldoGoals: 1 },
      { date: "2018-02-14", stage: "Round of 16, 1st leg", phase: "ko", home: RM, away: "Paris Saint-Germain", score: [3, 1], ronaldoAssists: 0, ronaldoGoals: 2 },
      { date: "2018-03-06", stage: "Round of 16, 2nd leg", phase: "ko", home: "Paris Saint-Germain", away: RM, score: [1, 2], ronaldoAssists: 1, ronaldoGoals: 1 },
      { date: "2018-04-03", stage: "Quarter-final, 1st leg", phase: "ko", home: "Juventus", away: RM, score: [0, 3], ronaldoAssists: 1, ronaldoGoals: 2, note: "The overhead kick in Turin." },
      { date: "2018-04-11", stage: "Quarter-final, 2nd leg", phase: "ko", home: RM, away: "Juventus", score: [1, 3], ronaldoAssists: 0, ronaldoGoals: 1, note: "The stoppage-time penalty that sent Madrid through 4–3 on aggregate." },
      { date: "2018-04-25", stage: "Semi-final, 1st leg", phase: "ko", home: "Bayern Munich", away: RM, score: [1, 2], ronaldoAssists: 0, ronaldoGoals: 0 },
      { date: "2018-05-01", stage: "Semi-final, 2nd leg", phase: "ko", home: RM, away: "Bayern Munich", score: [2, 2], ronaldoAssists: 0, ronaldoGoals: 0 },
      { date: "2018-05-26", stage: "Final, Kyiv", phase: "ko", home: RM, away: "Liverpool", score: [3, 1], ronaldoAssists: 0, ronaldoGoals: 0, slug: "ucl-final-2018" },
    ],
  },
];

const PT = "Portugal";

export const EURO_TOURNAMENTS: Season[] = [
  {
    id: "euro-2016",
    title: "Euro 2016",
    subtitle: "Champions of Europe, in France",
    fixtures: [
      { date: "2016-06-14", stage: "Group F", phase: "group", home: PT, away: "Iceland", score: [1, 1], ronaldoAssists: 0, ronaldoGoals: 0 },
      { date: "2016-06-18", stage: "Group F", phase: "group", home: PT, away: "Austria", score: [0, 0], ronaldoAssists: 0, ronaldoGoals: 0, note: "Hit the post with a penalty." },
      { date: "2016-06-22", stage: "Group F", phase: "group", home: "Hungary", away: PT, score: [3, 3], ronaldoAssists: 1, ronaldoGoals: 2 },
      { date: "2016-06-25", stage: "Round of 16", phase: "ko", home: "Croatia", away: PT, score: [0, 1], extra: "after extra time", ronaldoAssists: 1, ronaldoGoals: 0 },
      { date: "2016-06-30", stage: "Quarter-final", phase: "ko", home: "Poland", away: PT, score: [1, 1], extra: "Portugal won 5–3 on penalties", ronaldoAssists: 0, ronaldoGoals: 0 },
      { date: "2016-07-06", stage: "Semi-final", phase: "ko", home: PT, away: "Wales", score: [2, 0], ronaldoAssists: 1, ronaldoGoals: 1 },
      { date: "2016-07-10", stage: "Final, Saint-Denis", phase: "ko", home: PT, away: "France", score: [1, 0], extra: "after extra time", ronaldoAssists: 0, ronaldoGoals: 0, note: "Injured early, he coached from the touchline as Eder won it." },
    ],
  },
  {
    id: "euro-2020",
    title: "Euro 2020",
    subtitle: "Top scorer of the tournament",
    fixtures: [
      { date: "2021-06-15", stage: "Group F", phase: "group", home: "Hungary", away: PT, score: [0, 3], ronaldoAssists: 0, ronaldoGoals: 2, slug: "hungary-portugal-2021" },
      { date: "2021-06-19", stage: "Group F", phase: "group", home: PT, away: "Germany", score: [2, 4], ronaldoAssists: 1, ronaldoGoals: 1, slug: "portugal-germany-2021" },
      { date: "2021-06-23", stage: "Group F", phase: "group", home: PT, away: "France", score: [2, 2], ronaldoAssists: 0, ronaldoGoals: 2, slug: "portugal-france-2021" },
      { date: "2021-06-27", stage: "Round of 16", phase: "ko", home: "Belgium", away: PT, score: [1, 0], ronaldoAssists: 0, ronaldoGoals: 0, slug: "belgium-portugal-2021" },
    ],
  },
];

/** Popular matches that aren't in the free event data (shown as fact cards next to the stories). */
export const POPULAR_FACTS: (Fixture & { competition: string; hook: string })[] = [
  {
    date: "2025-06-08",
    competition: "UEFA Nations League 2025 · Final",
    stage: "Final, Munich",
    phase: "ko",
    home: PT,
    away: "Spain",
    score: [2, 2],
    extra: "Portugal won 5–3 on penalties",
    ronaldoGoals: 1,
    ronaldoAssists: 0,
    hook: "At 40, the equaliser against the European champions, and another trophy.",
    note: "His volley on 61' made it 2–2 after Spain had led twice. Not in the free event data, so this one is a fact card.",
  },
];

export const SOURCES = [
  { label: "Real Madrid season pages (Wikipedia)", href: "https://en.wikipedia.org/wiki/2016%E2%80%9317_Real_Madrid_CF_season" },
  { label: "UEFA match reports", href: "https://www.uefa.com/uefachampionsleague/history/" },
  { label: "Portugal at the European Championship (Wikipedia)", href: "https://en.wikipedia.org/wiki/Portugal_at_the_UEFA_European_Championship" },
  { label: "FBref match logs (assists)", href: "https://fbref.com/en/players/dea698d9/Cristiano-Ronaldo" },
];
