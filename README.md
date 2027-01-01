# Ronaldo, by the numbers

A scroll-driven, mobile-first data story of four Cristiano Ronaldo matches, built with
StatsBomb open data and **an expected-goals (xG) model trained for this project**.

| Match | Competition |
| --- | --- |
| Portugal 3–3 Spain | FIFA World Cup 2018 |
| Juventus 1–4 Real Madrid | Champions League final 2017 |
| Barcelona 1–2 Real Madrid | La Liga, April 2012 |
| Hungary 0–3 Portugal | Euro 2020 |

Plus tabs for the Champions League three-peat (2015/16–2017/18) and the Euros (2016, 2020). The 2016 and 2018 UCL finals and Portugal's other Euro 2020 games have full stories; games outside the free data are fact cards.

## How it fits together

```
data-pipeline/  (Python, runs on your laptop)
  scripts/fetch_training_shots.py   download ~2,500 matches, pull out every shot
  scripts/xg_features.py            distance, angle, freeze-frame features ...
  scripts/train_xg.py               train + evaluate our xG model (logistic vs XGBoost)
  scripts/train_rating.py           our 0-10 match rating (expected threat + action values)
  scripts/export_match.py           score the story matches, write JSON for the site
  notebooks/01_explore_match.ipynb  shot maps and xG timelines for each match
  notebooks/02_xg_model.ipynb       the model walkthrough
web/            (Next.js + D3 + Scrollama + Tailwind, deployed on Vercel)
  public/data/<match>/              match.json, shots.json, timeline.json, passes.json
  content/stories.ts                the written story steps
  content/fixtures.ts               fact cards: UCL 2015/16-2017/18 and Euro 2016/2020 games
  components/                       Pitch, ShotMap layers, XgTimeline, PassNetwork, Story
```

The JSON files in `web/public/data` are the contract between the two halves.

**Goal replays:** `replays.json` holds the move behind every goal (each pass, carry and the shot, with
timestamps). The site animates it at real speed, squeezing out long pauses. For Euro 2020 the 360 data
adds the position of every visible player at each action.

## Our xG model

* Trained on 60,335 non-penalty shots from 2,451 men's matches in StatsBomb open data.
  The 12 matches with a full story are held out.
* Features: distance and angle to goal, body part, technique, shot type, play pattern,
  assist type (cross, through ball, cut-back, high pass), first-time / one-on-one /
  under-pressure flags, and freeze-frame features (defenders in the shooting cone,
  nearest opponent, keeper position).
* Split by match (80/20). XGBoost beat a spline logistic regression and was chosen.
* Penalties = training-data conversion rate (74%).

| On 12,128 held-out shots | Log loss | ROC AUC |
| --- | --- | --- |
| Logistic regression | 0.255 | 0.811 |
| **XGBoost (ours, used)** | **0.252** | **0.816** |
| StatsBomb xG (benchmark only) | 0.255 | 0.811 |

StatsBomb's own xG is used only for this comparison, never as a feature or on the site.

## Run it

```bash
# data
cd data-pipeline
python -m venv .venv && source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
python scripts/fetch_training_shots.py   # ~7 GB download into cache/, first run only
python scripts/train_xg.py
python scripts/train_rating.py
python scripts/export_match.py

# site
cd ../web
npm install
npm run dev        # http://localhost:3000
```

## Deploy

Import the repo on Vercel and set **Root Directory** to `web`.

Data: [StatsBomb open data](https://github.com/statsbomb/open-data).
