/**
 * The written story for each match. Each step changes what the pinned visual shows.
 * Numbers quoted here come from the exported JSON (our own xG model), so if the model is
 * retrained, re-check the percentages in this file.
 */
export type StepKind = "lineups" | "shots" | "timeline" | "passes" | "moment" | "fulltime";

export type Step = {
  kind: StepKind;
  title: string;
  body: string;
  /** reveal shots / timeline up to this elapsed match minute */
  upTo?: number;
  /** pass network team */
  team?: string;
  /** shot to zoom in on: player's name contains `player`, at this data minute */
  shot?: { player: string; minute: number };
  stat?: { value: string; label: string };
};

export type Story = {
  slug: string;
  kicker: string;
  hook: string;
  intro: string;
  steps: Step[];
};

export const STORIES: Record<string, Story> = {
  "portugal-spain-2018": {
    slug: "portugal-spain-2018",
    kicker: "Fisht Stadium, Sochi",
    hook: "Spain had the ball. Ronaldo had the answers.",
    intro:
      "The European champions against the 2010 world champions, in the opening group game for both. Spain passed Portugal into the ground for long spells, and three times a 33-year-old Ronaldo pulled them back level or ahead.",
    steps: [
      {
        kind: "lineups",
        title: "Two very different plans",
        body: "Portugal lined up in a compact 4-4-2 built to absorb pressure and break. Spain went 4-3-3 with Busquets, Koke, Iniesta, Isco and Silva all looking for the ball.",
      },
      {
        kind: "moment",
        shot: { player: "Ronaldo", minute: 3 },
        title: "4'. Ronaldo wins it, Ronaldo takes it",
        body: "He drew the foul from Nacho and sent De Gea the wrong way. Our model gives every penalty the same value: the 74% conversion rate across 971 penalties in its training data.",
        stat: { value: "74%", label: "chance of scoring" },
      },
      {
        kind: "shots",
        upTo: 45,
        title: "A first half of mistakes",
        body: "Diego Costa bullied his way past Pepe for 1–1. Then, a minute before the break, Ronaldo hit a left-footer from outside the box that De Gea let through his hands. Our model rated that shot at just 4%.",
        stat: { value: "4%", label: "xG of Ronaldo's second goal" },
      },
      {
        kind: "timeline",
        upTo: 60,
        title: "Spain take over",
        body: "Costa's tap-in on 55' was a 92% chance. Three minutes later Nacho's dipping half-volley went in off the post, a 4% shot. Spain led 3–2 and the xG line shows they had earned it.",
      },
      {
        kind: "passes",
        team: "Spain",
        title: "The tiki-taka machine",
        body: "Spain completed passes at 92% and had 65% of the ball. Each line is a passing link used at least three times before the first substitution. Thicker lines mean more passes.",
        stat: { value: "780", label: "Spain passes (Portugal: 388)" },
      },
      {
        kind: "moment",
        shot: { player: "Ronaldo", minute: 87 },
        title: "88'. The free kick",
        body: "Twenty-four yards out, five Spanish bodies between the ball and the goal. Our model rated it a 10% chance. Ronaldo curled it over the wall and inside De Gea's post for his hat-trick.",
        stat: { value: "10%", label: "chance of scoring" },
      },
      {
        kind: "fulltime",
        upTo: 95,
        title: "Full time: 3–3",
        body: "Spain created more, 1.98 xG to 1.33. Ronaldo's five shots added up to 1.07 xG, and he scored three of them.",
      },
    ],
  },

  "ucl-final-2017": {
    slug: "ucl-final-2017",
    kicker: "National Stadium of Wales, Cardiff",
    hook: "The night Real Madrid made history twice over.",
    intro:
      "Juventus arrived with the meanest defence in Europe. Real Madrid left as the first team to retain the Champions League since it took its modern name in 1992, with Ronaldo scoring twice.",
    steps: [
      {
        kind: "lineups",
        title: "Diamond against the wall",
        body: "Zidane's Madrid played a 4-4-2 diamond with Isco at the tip, behind Benzema and Ronaldo. Allegri's Juventus set up 4-2-3-1 with Dybala and Higuaín.",
      },
      {
        kind: "moment",
        shot: { player: "Ronaldo", minute: 19 },
        title: "20'. First blood",
        body: "Ronaldo laid it off to Carvajal, ran into the box and took the return first time. The finish took a nick off Bonucci on its way in. Our model: 17%.",
        stat: { value: "17%", label: "chance of scoring" },
      },
      {
        kind: "moment",
        shot: { player: "Mandžukić", minute: 26 },
        title: "27'. One of the great final goals",
        body: "Juventus worked it forward with a string of chest-downs and volleys, and Mandžukić finished with an overhead kick over Navas. Our model gave it 3%.",
        stat: { value: "3%", label: "chance of scoring" },
      },
      {
        kind: "timeline",
        upTo: 60,
        title: "Level at the break, then Madrid take over",
        body: "Juventus' xG barely moves after the equaliser. They would finish the match with 0.28 xG in total.",
      },
      {
        kind: "shots",
        upTo: 64,
        title: "61' and 64'. The final turns in three minutes",
        body: "Casemiro's long shot (a 2% chance) deflected off Khedira and in. Three minutes later Modrić cut it back and Ronaldo met it at the near post: 3–1.",
        stat: { value: "16%", label: "xG of Ronaldo's second" },
      },
      {
        kind: "passes",
        team: "Real Madrid",
        title: "Built through the middle",
        body: "Madrid's passing ran through Kroos, Modrić and Casemiro. Thicker lines are passing links used more often before the first substitution.",
      },
      {
        kind: "fulltime",
        upTo: 95,
        title: "Full time: Juventus 1–4 Real Madrid",
        body: "Asensio added a fourth late on. Madrid finished with 1.67 xG to Juventus' 0.28, and Ronaldo's two goals came from 1.07 xG across six shots.",
      },
    ],
  },

  "clasico-2012": {
    slug: "clasico-2012",
    kicker: "Camp Nou, Barcelona",
    hook: "Calma. Calma.",
    intro:
      "Real Madrid came to Camp Nou in April 2012 with the league title within reach and Barcelona chasing. Guardiola's side had the ball for three-quarters of the match. Madrid had the winner.",
    steps: [
      {
        kind: "lineups",
        title: "Guardiola's three at the back",
        body: "Barcelona went with three centre-backs and Messi floating behind the attack. Mourinho's Madrid played 4-2-3-1 with Özil behind Benzema and Ronaldo on the left.",
      },
      {
        kind: "moment",
        shot: { player: "Khedira", minute: 16 },
        title: "17'. Khedira from a corner",
        body: "Barcelona failed to clear after a corner and Khedira bundled it in from three yards. Our model rated it 63%.",
        stat: { value: "63%", label: "chance of scoring" },
      },
      {
        kind: "passes",
        team: "Barcelona",
        title: "75% of the ball",
        body: "Barcelona made 688 passes to Madrid's 274. Their network is dense, with Xavi, Busquets and the back three all heavily involved.",
        stat: { value: "688", label: "Barcelona passes (Madrid: 274)" },
      },
      {
        kind: "timeline",
        upTo: 71,
        title: "Barcelona deserve their equaliser",
        body: "On 70' Alexis Sánchez scored from close range, an 83% chance. By then Barcelona's xG line was well above Madrid's.",
      },
      {
        kind: "moment",
        shot: { player: "Ronaldo", minute: 72 },
        title: "73'. Özil finds him. Calma.",
        body: "Two minutes after the equaliser, Özil slipped Ronaldo in. He finished past Valdés, then turned to the crowd and told them to calm down. Our model: 21%.",
        stat: { value: "21%", label: "chance of scoring" },
      },
      {
        kind: "fulltime",
        upTo: 95,
        title: "Full time: Barcelona 1–2 Real Madrid",
        body: "Barcelona won the xG battle 2.68 to 1.57. Madrid won the game, and it all but decided the 2011/12 title.",
      },
    ],
  },

  "hungary-portugal-2021": {
    slug: "hungary-portugal-2021",
    kicker: "Puskás Aréna, Budapest",
    hook: "Eighty-three minutes of nothing. Then three goals in eight.",
    intro:
      "Budapest, the only stadium at Euro 2020 allowed to fill every seat. Hungary defended deep for most of the night, until Portugal broke through late and Ronaldo became the top scorer in the history of the European Championship.",
    steps: [
      {
        kind: "lineups",
        title: "Hungary's wall of five",
        body: "Hungary set up in a 3-5-2 that became a back five without the ball. Portugal played 4-2-3-1 with Bruno Fernandes behind Ronaldo.",
      },
      {
        kind: "shots",
        upTo: 45,
        title: "The miss of the first half",
        body: "Just before half-time, Ronaldo had a half-volley from six yards and put it over. Our model rated it 45%, the best chance of the half.",
        stat: { value: "45%", label: "Ronaldo's missed chance" },
      },
      {
        kind: "timeline",
        upTo: 83,
        title: "Pressure without goals",
        body: "Portugal's xG line kept climbing while Hungary's barely moved, and it was still 0–0 with seven minutes left.",
      },
      {
        kind: "moment",
        shot: { player: "Guerreiro", minute: 83 },
        title: "84'. A lucky break",
        body: "Raphaël Guerreiro's shot deflected off Orbán and past Gulácsi. A 5% chance by our model, and the wall was finally down.",
        stat: { value: "5%", label: "chance of scoring" },
      },
      {
        kind: "moment",
        shot: { player: "Ronaldo", minute: 86 },
        title: "87'. A record-breaking penalty",
        body: "Rafa Silva was fouled in the box and Ronaldo scored the penalty. It was his 10th goal at the European Championship, more than anyone in history.",
        stat: { value: "74%", label: "every penalty, by our model" },
      },
      {
        kind: "moment",
        shot: { player: "Ronaldo", minute: 91 },
        title: "90+2'. Round the keeper",
        body: "A one-two with Rafa Silva, a touch past Gulácsi and an open net. Our model rated it 72%. Number 11.",
        stat: { value: "72%", label: "chance of scoring" },
      },
      {
        kind: "fulltime",
        upTo: 95,
        title: "Full time: Hungary 0–3 Portugal",
        body: "Portugal finished with 2.67 xG to Hungary's 0.22. Ronaldo's four shots were worth 2.15 xG, the most of any of the four matches in this project.",
      },
    ],
  },
};
