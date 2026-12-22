"""Download StatsBomb open-data events for many men's matches and pull out every shot.

Output: data-pipeline/outputs/training_shots.parquet (one row per shot, raw fields
plus the freeze frame), used by 02_xg_model.ipynb / train_xg.py.

Raw event files are cached in data-pipeline/cache/ so re-runs are fast.
"""
from __future__ import annotations

import json
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import pandas as pd
import requests

BASE = "https://raw.githubusercontent.com/statsbomb/open-data/master/data"
ROOT = Path(__file__).resolve().parents[1]
CACHE = ROOT / "cache"
OUT = ROOT / "outputs"

# Men's competitions with modern event data. (competition_id, season_id)
TRAINING_SEASONS = [
    (43, 3), (43, 106),            # World Cup 2018, 2022
    (55, 43), (55, 282),           # Euro 2020, 2024
    (223, 282),                    # Copa America 2024
    (1267, 107),                   # AFCON 2023
    (9, 281), (9, 27),             # Bundesliga
    (7, 235), (7, 108), (7, 27),   # Ligue 1
    (2, 27), (12, 27),             # Premier League, Serie A 2015/16
    (44, 107),                     # MLS 2023
    *[(11, s) for s in (90, 42, 4, 1, 2, 27, 26, 25, 24, 23, 22, 21, 41, 40, 39, 38, 37)],  # La Liga
    *[(16, s) for s in (4, 1, 2, 27, 26, 25, 24, 23, 22, 21, 41, 39, 37, 44)],               # UCL
]

# Every match the site tells a story about is held out, so the model never trains on them:
# the four popular matches, the 2016 and 2018 Champions League finals, and Portugal's
# other Euro 2020 games.
STORY_MATCH_IDS = {7576, 70300, 3750201, 18241, 18244, 69324, 3788752, 18243, 18245, 3788773, 3788764, 3794687}


def get_json(path: str):
    local = CACHE / path
    if local.exists():
        return json.loads(local.read_text())
    r = requests.get(f"{BASE}/{path}", timeout=60)
    r.raise_for_status()
    local.parent.mkdir(parents=True, exist_ok=True)
    local.write_text(r.text)
    return r.json()


def shots_from_match(match: dict) -> list[dict]:
    events = get_json(f"events/{match['match_id']}.json")
    by_id = {e["id"]: e for e in events}
    rows = []
    for e in events:
        if e["type"]["name"] != "Shot":
            continue
        s = e["shot"]
        key_pass = by_id.get(s.get("key_pass_id"), {}).get("pass", {}) if s.get("key_pass_id") else {}
        rows.append({
            "match_id": match["match_id"],
            "competition": match["competition"]["competition_name"],
            "season": match["season"]["season_name"],
            "id": e["id"],
            "minute": e["minute"],
            "team": e["team"]["name"],
            "player": e["player"]["name"],
            "x": e["location"][0],
            "y": e["location"][1],
            "play_pattern": e["play_pattern"]["name"],
            "under_pressure": bool(e.get("under_pressure", False)),
            "body_part": s["body_part"]["name"],
            "technique": s["technique"]["name"],
            "shot_type": s["type"]["name"],
            "first_time": bool(s.get("first_time", False)),
            "one_on_one": bool(s.get("one_on_one", False)),
            "open_goal": bool(s.get("open_goal", False)),
            "aerial_won": bool(s.get("aerial_won", False)),
            "follows_dribble": bool(s.get("follows_dribble", False)),
            "assist_cross": bool(key_pass.get("cross", False)),
            "assist_through_ball": bool(key_pass.get("through_ball", False)),
            "assist_cut_back": bool(key_pass.get("cut_back", False)),
            "assist_height": key_pass.get("height", {}).get("name"),
            "freeze_frame": json.dumps(s.get("freeze_frame", [])),
            "outcome": s["outcome"]["name"],
            "goal": int(s["outcome"]["name"] == "Goal"),
            # Kept ONLY to benchmark our model against. Never used as a feature or in the site.
            "statsbomb_xg": s.get("statsbomb_xg"),
        })
    return rows


def main() -> None:
    matches = []
    for comp, season in TRAINING_SEASONS:
        try:
            matches += get_json(f"matches/{comp}/{season}.json")
        except requests.HTTPError as err:
            print("skip", comp, season, err, file=sys.stderr)
    matches = [m for m in matches if m["match_id"] not in STORY_MATCH_IDS]
    print(f"{len(matches)} training matches")

    rows: list[dict] = []
    with ThreadPoolExecutor(max_workers=16) as pool:
        for i, r in enumerate(pool.map(shots_from_match, matches), 1):
            rows += r
            if i % 100 == 0:
                print(f"  {i}/{len(matches)} matches, {len(rows)} shots")

    OUT.mkdir(exist_ok=True)
    df = pd.DataFrame(rows)
    df.to_parquet(OUT / "training_shots.parquet", index=False)
    print(f"saved {len(df)} shots from {df.match_id.nunique()} matches")


if __name__ == "__main__":
    main()
