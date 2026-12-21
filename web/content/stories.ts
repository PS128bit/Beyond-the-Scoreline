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
        body: "He drew the foul from Nacho and sent De Gea the wrong way. Our model gives every penalty the same value: the 74% conversion rate across 958 penalties in its training data.",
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
        body: "Twenty-four yards out, five Spanish bodies between the ball and the goal. Our model rated it a 9% chance. Ronaldo curled it over the wall and inside De Gea's post for his hat-trick.",
        stat: { value: "9%", label: "chance of scoring" },
      },
      {
        kind: "fulltime",
        upTo: 95,
        title: "Full time: 3–3",
        body: "Spain created more, 2.00 xG to 1.34. Ronaldo's five shots added up to 1.09 xG, and he scored three of them.",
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
        body: "Ronaldo laid it off to Carvajal, ran into the box and took the return first time. The finish took a nick off Bonucci on its way in. Our model: 16%.",
        stat: { value: "16%", label: "chance of scoring" },
      },
      {
        kind: "moment",
        shot: { player: "Mandžukić", minute: 26 },
        title: "27'. One of the great final goals",
        body: "Juventus worked it forward with a string of chest-downs and volleys, and Mandžukić finished with an overhead kick over Navas. Our model gave it 2%.",
        stat: { value: "2%", label: "chance of scoring" },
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
        stat: { value: "18%", label: "xG of Ronaldo's second" },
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
        body: "Asensio added a fourth late on. Madrid finished with 1.72 xG to Juventus' 0.28, and Ronaldo's two goals came from 1.10 xG across six shots.",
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
        body: "Barcelona failed to clear after a corner and Khedira bundled it in from three yards. Our model rated it 61%.",
        stat: { value: "61%", label: "chance of scoring" },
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
        body: "On 70' Alexis Sánchez scored from close range, an 84% chance. By then Barcelona's xG line was well above Madrid's.",
      },
      {
        kind: "moment",
        shot: { player: "Ronaldo", minute: 72 },
        title: "73'. Özil finds him. Calma.",
        body: "Two minutes after the equaliser, Özil slipped Ronaldo in. He finished past Valdés, then turned to the crowd and told them to calm down. Our model: 20%.",
        stat: { value: "20%", label: "chance of scoring" },
      },
      {
        kind: "fulltime",
        upTo: 95,
        title: "Full time: Barcelona 1–2 Real Madrid",
        body: "Barcelona won the xG battle 2.70 to 1.58. Madrid won the game, and it all but decided the 2011/12 title.",
      },
    ],
  },

  "portugal-morocco-2018": {
    slug: "portugal-morocco-2018",
    kicker: "Luzhniki Stadium, Moscow",
    hook: "One header in the fourth minute, then 90 minutes of holding on.",
    intro:
      "Five days after his hat-trick against Spain, Ronaldo scored again before most people had found their seats. Morocco then had the better of almost everything else, and lost anyway, which knocked them out of the World Cup.",
    steps: [
      {
        kind: "lineups",
        title: "Two up front for Portugal",
        body: "Portugal played 4-4-2 with Gonçalo Guedes alongside Ronaldo. Morocco used a 4-2-3-1 with Hakim Ziyech and Younès Belhanda behind the striker.",
      },
      {
        kind: "moment",
        shot: { player: "Ronaldo", minute: 3 },
        title: "4'. The header that beat Puskás",
        body: "A short corner, a cross from João Moutinho, and Ronaldo met it at the near post. Our model gave the header a 25% chance. It was his 85th goal for Portugal, one more than Ferenc Puskás, and no European man had scored more for his country.",
        stat: { value: "25%", label: "chance of scoring" },
      },
      {
        kind: "shots",
        upTo: 45,
        title: "Morocco take over",
        body: "After the goal, Morocco took two of every three shots: headers from corners and crosses, and Ziyech efforts that were blocked or saved. Few were clear chances, but they kept coming.",
      },
      {
        kind: "timeline",
        upTo: 95,
        title: "A second half under siege",
        body: "After the break Morocco's chances were worth 1.00 xG to Portugal's 0.36. Medhi Benatia alone had three good looks, and the best of them, in stoppage time, went wide.",
        stat: { value: "1.00", label: "Morocco's second-half xG" },
      },
      {
        kind: "fulltime",
        upTo: 95,
        title: "Full time: Portugal 1–0 Morocco",
        body: "Morocco won the xG 1.24 to 0.92 and took 17 shots to Portugal's 12. Ronaldo's six shots were worth 0.54 xG, and our rating made him the best player on the pitch at 8.1, just ahead of Moutinho.",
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
        body: "Just before half-time, Ronaldo had a half-volley from six yards and put it over. Our model rated it 44%, the best chance of the half.",
        stat: { value: "44%", label: "Ronaldo's missed chance" },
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
        body: "Raphaël Guerreiro's shot deflected off Orbán and past Gulácsi. A 6% chance by our model, and the wall was finally down.",
        stat: { value: "6%", label: "chance of scoring" },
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
        body: "A one-two with Rafa Silva, a touch past Gulácsi and an open net. Our model rated it 74%. Number 11.",
        stat: { value: "74%", label: "chance of scoring" },
      },
      {
        kind: "fulltime",
        upTo: 95,
        title: "Full time: Hungary 0–3 Portugal",
        body: "Portugal finished with 2.67 xG to Hungary's 0.22. Ronaldo's four shots were worth 2.15 xG, the most of any match in this project.",
      },
    ],
  },

  "ucl-final-2016": {
    slug: "ucl-final-2016",
    kicker: "San Siro, Milan",
    hook: "A quiet final for Ronaldo, until the last kick of the night.",
    intro:
      "A Madrid derby for the trophy, two years after Real had beaten Atlético in the 2014 final. Ronaldo spent most of the night on the edges of the game. He still took the kick that won it.",
    steps: [
      {
        kind: "lineups",
        title: "Zidane's first final",
        body: "Zidane had taken over in January. His Madrid lined up with Casemiro shielding the back four and Bale, Benzema and Ronaldo up front. Simeone's Atlético played two tight banks of four.",
      },
      {
        kind: "moment",
        shot: { player: "Ramos", minute: 14 },
        title: "15'. Ramos again",
        body: "From a free kick, Bale flicked the ball on and Ramos poked it in from close range. Our model rated the chance at 40%.",
        stat: { value: "40%", label: "chance of scoring" },
      },
      {
        kind: "shots",
        upTo: 50,
        title: "A penalty off the woodwork",
        body: "Atlético were given a penalty straight after half-time. Griezmann hit the woodwork from the spot, a 74% chance gone.",
      },
      {
        kind: "moment",
        shot: { player: "Carrasco", minute: 78 },
        title: "79'. Carrasco levels it",
        body: "Juanfran crossed first time and the substitute Carrasco arrived at the back post. Our model: 40%.",
        stat: { value: "40%", label: "chance of scoring" },
      },
      {
        kind: "timeline",
        upTo: 121,
        title: "Two hours, almost nothing between them",
        body: "After 120 minutes the xG read 2.58 for Madrid and 2.47 for Atlético. Ronaldo had six shots worth 0.65 xG and none of them went in.",
      },
      {
        kind: "fulltime",
        upTo: 125,
        title: "The fifth penalty",
        body: "Madrid scored all five. Juanfran hit the post with Atlético's fourth, and Ronaldo stepped up last to win it 5–3. Our rating gives him 6.6 for the 120 minutes, a quiet night, and he still lifted the trophy.",
      },
    ],
  },

  "ucl-final-2018": {
    slug: "ucl-final-2018",
    kicker: "Olympic Stadium, Kyiv",
    hook: "Three in a row. Ronaldo didn't score, but nobody scored more that season.",
    intro:
      "Real Madrid against Klopp's Liverpool, with a third straight European title on the line. Ronaldo came in as the competition's top scorer with 15 goals. The night belonged to someone else.",
    steps: [
      {
        kind: "lineups",
        title: "Diamond against the front three",
        body: "Madrid played a midfield diamond with Isco at the tip, behind Benzema and Ronaldo. Liverpool went 4-3-3 with Salah, Firmino and Mané. Salah went off injured before half-time.",
      },
      {
        kind: "moment",
        shot: { player: "Benzema", minute: 50 },
        title: "51'. Karius's throw",
        body: "The Liverpool keeper tried to roll the ball out and Benzema stuck out a leg. It trickled into the empty net. Our model gave the moment 29%.",
        stat: { value: "29%", label: "chance of scoring" },
      },
      {
        kind: "moment",
        shot: { player: "Mané", minute: 54 },
        title: "55'. Mané answers",
        body: "Four minutes later Liverpool were level from close range, a 70% chance.",
        stat: { value: "70%", label: "chance of scoring" },
      },
      {
        kind: "moment",
        shot: { player: "Bale", minute: 63 },
        title: "64'. The other overhead kick",
        body: "Bale had been on the pitch for three minutes. Marcelo crossed and Bale volleyed it in over his own head. Our model rated it 5%.",
        stat: { value: "5%", label: "chance of scoring" },
      },
      {
        kind: "timeline",
        upTo: 85,
        title: "83'. Bale again",
        body: "A long-range shot that Karius couldn't hold, a 2% chance by our model. The xG was almost level, 1.54 to 1.45. The goals came from the moments the model can't see.",
      },
      {
        kind: "fulltime",
        upTo: 95,
        title: "Full time: Real Madrid 3–1 Liverpool",
        body: "Ronaldo had three shots worth 0.51 xG and our rating gives him 6.0, a quiet night. He had already done his work on the way to Kyiv: 15 goals, the most of any player that season.",
      },
    ],
  },

  "portugal-germany-2021": {
    slug: "portugal-germany-2021",
    kicker: "Allianz Arena, Munich",
    hook: "The best player on the pitch, on the losing side.",
    intro:
      "Portugal were European champions, Germany had lost their opener to France. Ronaldo put Portugal ahead and set up their second, and they still lost by two.",
    steps: [
      {
        kind: "lineups",
        title: "Germany's wing-backs",
        body: "Germany played three at the back with Kimmich and Gosens as wing-backs, and both of them hurt Portugal all evening.",
      },
      {
        kind: "moment",
        shot: { player: "Ronaldo", minute: 14 },
        title: "15'. From his own box to theirs",
        body: "Germany had a corner. Portugal broke, Ronaldo ran the length of the pitch, and Jota squared it for a tap-in. Our model: 90%.",
        stat: { value: "90%", label: "chance of scoring" },
      },
      {
        kind: "timeline",
        upTo: 61,
        title: "Four goals in 25 minutes",
        body: "Two own goals in four minutes, from Rúben Dias and Guerreiro, both from balls driven across the six-yard box. Then Havertz and Gosens scored early in the second half.",
      },
      {
        kind: "moment",
        shot: { player: "Diogo José", minute: 66 },
        title: "67'. Ronaldo turns provider",
        body: "Ronaldo was in the box and slid it across for Jota, an 80% chance. It made the score 4–2.",
        stat: { value: "80%", label: "chance of scoring" },
      },
      {
        kind: "fulltime",
        upTo: 95,
        title: "Full time: Portugal 2–4 Germany",
        body: "Germany had more of everything: 2.44 xG to 1.94 and 13 shots to 7. But our rating gives Ronaldo an 8.8, the best of anyone on the pitch, for a goal, an assist and his part in the defending.",
      },
    ],
  },

  "portugal-france-2021": {
    slug: "portugal-france-2021",
    kicker: "Puskás Aréna, Budapest",
    hook: "Two penalties, and level with the all-time record.",
    intro:
      "The world champions against the European champions, in a group where any result could send either side out. Ronaldo scored twice from the spot. Benzema scored twice in two minutes.",
    steps: [
      {
        kind: "lineups",
        title: "Two strong sides, little space",
        body: "Portugal set up 4-1-4-1 with Ronaldo alone up front. France went 4-2-3-1 with Benzema, Mbappé and Griezmann.",
      },
      {
        kind: "moment",
        shot: { player: "Ronaldo", minute: 30 },
        title: "31'. The first penalty",
        body: "Ronaldo put Portugal ahead from the spot. Every penalty is worth the same to our model: 74%, the rate across 958 penalties in its training data.",
        stat: { value: "74%", label: "every penalty, by our model" },
      },
      {
        kind: "timeline",
        upTo: 48,
        title: "Benzema, twice",
        body: "Benzema scored a penalty of his own just before half-time and then got in behind straight after it, a 32% chance by our model.",
      },
      {
        kind: "moment",
        shot: { player: "Ronaldo", minute: 59 },
        title: "60'. The second penalty",
        body: "His second penalty made it 2–2 and was his 109th goal for Portugal, level with Ali Daei's men's international record.",
        stat: { value: "109", label: "goals for Portugal" },
      },
      {
        kind: "fulltime",
        upTo: 95,
        title: "Full time: Portugal 2–2 France",
        body: "The xG was close, 1.92 to 1.52. Our rating puts Ronaldo top on 8.5, just ahead of Benzema, and both teams went through.",
      },
    ],
  },

  "belgium-portugal-2021": {
    slug: "belgium-portugal-2021",
    kicker: "La Cartuja, Seville",
    hook: "23 shots, no goals. The holders go out.",
    intro:
      "Portugal's defence of their title ended in the round of 16 against the world's top-ranked side. They had far more of the ball and far more shots. Belgium had one moment.",
    steps: [
      {
        kind: "lineups",
        title: "Belgium sit deep",
        body: "Belgium played three at the back, with Lukaku up front. Portugal set up 4-3-3 with Ronaldo through the middle.",
      },
      {
        kind: "moment",
        shot: { player: "Hazard", minute: 41 },
        title: "42'. From nowhere",
        body: "Thorgan Hazard hit a dipping shot from outside the box past Rui Patrício. Our model rated it 1%, and it was Belgium's only shot on target.",
        stat: { value: "1%", label: "chance of scoring" },
      },
      {
        kind: "shots",
        upTo: 95,
        title: "Portugal keep shooting",
        body: "Twenty-three shots, worth 1.03 xG between them. Ronaldo had four, including two free kicks, worth 0.17. It wasn't his night.",
        stat: { value: "23", label: "Portugal shots" },
      },
      {
        kind: "fulltime",
        upTo: 95,
        title: "Full time: Belgium 1–0 Portugal",
        body: "Belgium won with 0.16 xG. Ronaldo, rated 6.2 by our model here, still finished as the tournament's top scorer with five goals.",
      },
    ],
  },
};
