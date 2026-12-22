/**
 * Every major final Ronaldo played, and the Euro and Nations League semi-finals. The Champions
 * League finals from 2009 on have full stories; the rest open Ronaldo's own page where WhoScored
 * has his actions. Euro 2004 and the 2008 final have no
 * touch-by-touch data anywhere free, so they stay as score cards.
 */
import type { Season } from "./fixtures";

const RM = "Real Madrid";
const MU = "Manchester United";
const PT = "Portugal";

export const FINALS: Season[] = [
  {
    id: "finals-ucl",
    title: "Champions League finals",
    subtitle: "Six finals, five winners' medals",
    fixtures: [
      { date: "2008-05-21", stage: "Final, Moscow", phase: "ko", home: MU, away: "Chelsea", score: [1, 1], extra: "Manchester United won 6–5 on penalties", ronaldoGoals: 1, ronaldoAssists: 0, note: "Headed the opener, then had his shoot-out penalty saved. United won it anyway." },
      { date: "2009-05-27", stage: "Final, Rome", phase: "ko", home: "Barcelona", away: MU, score: [2, 0], ronaldoGoals: 0, ronaldoAssists: 0, slug: "ucl-final-2009", note: "His last game for United: six shots, no way past Valdés." },
      { date: "2014-05-24", stage: "Final, Lisbon", phase: "ko", home: RM, away: "Atlético Madrid", score: [4, 1], extra: "after extra time", ronaldoGoals: 1, ronaldoAssists: 0, slug: "ucl-final-2014", note: "La Décima. His penalty made it 4–1 in extra time, and a record 17th goal of the campaign." },
      { date: "2016-05-28", stage: "Final, Milan", phase: "ko", home: RM, away: "Atlético Madrid", score: [1, 1], extra: "Real Madrid won 5–3 on penalties", ronaldoGoals: 0, ronaldoAssists: 0, slug: "ucl-final-2016", note: "Scored the winning penalty in the shoot-out." },
      { date: "2017-06-03", stage: "Final, Cardiff", phase: "ko", home: "Juventus", away: RM, score: [1, 4], ronaldoGoals: 2, ronaldoAssists: 0, slug: "ucl-final-2017" },
      { date: "2018-05-26", stage: "Final, Kyiv", phase: "ko", home: RM, away: "Liverpool", score: [3, 1], ronaldoGoals: 0, ronaldoAssists: 0, slug: "ucl-final-2018" },
    ],
  },
  {
    id: "finals-euro",
    title: "Euro semis and finals",
    subtitle: "Heartbreak at 19, the trophy at 31",
    fixtures: [
      { date: "2004-06-30", stage: "Euro 2004 semi-final, Lisbon", phase: "ko", home: PT, away: "Netherlands", score: [2, 1], ronaldoGoals: 1, ronaldoAssists: 0, note: "A 19-year-old's header puts Portugal on the way to a home final." },
      { date: "2004-07-04", stage: "Euro 2004 final, Lisbon", phase: "ko", home: PT, away: "Greece", score: [0, 1], ronaldoGoals: 0, ronaldoAssists: 0, note: "Beaten by Greece at home. He left the pitch in tears." },
      { date: "2012-06-27", stage: "Euro 2012 semi-final, Donetsk", phase: "ko", home: PT, away: "Spain", score: [0, 0], extra: "Spain won 4–2 on penalties", ronaldoGoals: 0, ronaldoAssists: 0, note: "Saved himself for the fifth penalty and never got to take it." },
      { date: "2016-07-06", stage: "Euro 2016 semi-final, Lyon", phase: "ko", home: PT, away: "Wales", score: [2, 0], ronaldoGoals: 1, ronaldoAssists: 1, note: "A towering header, then the shot Nani turned in." },
      { date: "2016-07-10", stage: "Euro 2016 final, Saint-Denis", phase: "ko", home: PT, away: "France", score: [1, 0], extra: "after extra time", ronaldoGoals: 0, ronaldoAssists: 0, note: "Injured early, he coached from the touchline as Eder won it." },
    ],
  },
  {
    id: "finals-unl",
    title: "Nations League semis and finals",
    subtitle: "Two finals, two trophies",
    fixtures: [
      { date: "2019-06-05", stage: "2019 semi-final, Porto", phase: "ko", home: PT, away: "Switzerland", score: [3, 1], ronaldoGoals: 3, ronaldoAssists: 0, note: "A hat-trick: free kick, then two in the last 10 minutes." },
      { date: "2019-06-09", stage: "2019 final, Porto", phase: "ko", home: PT, away: "Netherlands", score: [1, 0], ronaldoGoals: 0, ronaldoAssists: 0, note: "Guedes scored; Ronaldo lifted the first Nations League." },
      { date: "2025-06-04", stage: "2025 semi-final, Munich", phase: "ko", home: "Germany", away: PT, score: [1, 2], ronaldoGoals: 1, ronaldoAssists: 0, note: "His winner, 1–0 down to 2–1 up in five minutes." },
      { date: "2025-06-08", stage: "2025 final, Munich", phase: "ko", home: PT, away: "Spain", score: [2, 2], extra: "Portugal won 5–3 on penalties", ronaldoGoals: 1, ronaldoAssists: 0, note: "At 40, the equaliser against the European champions, and another trophy." },
    ],
  },
];
