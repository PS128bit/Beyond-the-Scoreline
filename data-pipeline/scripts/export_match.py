"""Export the JSON files the website reads, one folder per story match.

For each match in MATCHES this writes web/public/data/<slug>/:
  match.json     score, date, venue, line-ups, formations, Ronaldo's numbers
  shots.json     every shot, scored with OUR xG model
  timeline.json  cumulative xG per team, minute by minute, plus goal markers
  passes.json    pass network for each starting XI (until the first substitution)
and web/public/data/matches.json (the index for the match picker) + model.json.

Run after train_xg.py:  python scripts/export_match.py
"""
from __future__ import annotations

import json
import warnings
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
from statsbombpy import sb

from fetch_training_shots import get_json
from train_rating import actions as rating_actions, impact as rating_impact, player_minutes, keepers, to_rating
from xg_features import build_features

warnings.filterwarnings("ignore")  # statsbombpy warns about missing credentials (open data)

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "web" / "public" / "data"
MODEL = ROOT / "data-pipeline" / "outputs"
RONALDO = "Cristiano Ronaldo dos Santos Aveiro"

# group: which tab of the site the match sits in
MATCHES = [
    {"slug": "portugal-spain-2018", "competition_id": 43, "season_id": 3, "match_id": 7576, "group": "popular",
     "title": "Portugal 3–3 Spain", "competition": "FIFA World Cup 2018 · Group B"},
    {"slug": "ucl-final-2017", "competition_id": 16, "season_id": 2, "match_id": 18244, "group": "popular",
     "title": "Juventus 1–4 Real Madrid", "competition": "UEFA Champions League 2016/17 · Final"},
    {"slug": "clasico-2012", "competition_id": 11, "season_id": 23, "match_id": 69324, "group": "popular",
     "title": "Barcelona 1–2 Real Madrid", "competition": "La Liga 2011/12"},
    {"slug": "clasico-2012-draw", "competition_id": 11, "season_id": 24, "match_id": 70300, "group": "popular",
     "title": "Barcelona 2–2 Real Madrid", "competition": "La Liga 2012/13"},
    {"slug": "hungary-portugal-2021", "competition_id": 55, "season_id": 43, "match_id": 3788752, "group": "euro",
     "title": "Hungary 0–3 Portugal", "competition": "UEFA Euro 2020 · Group F"},
    {"slug": "ucl-final-2016", "competition_id": 16, "season_id": 27, "match_id": 18243, "group": "ucl",
     "title": "Real Madrid 1–1 Atlético Madrid", "competition": "UEFA Champions League 2015/16 · Final"},
    {"slug": "ucl-final-2018", "competition_id": 16, "season_id": 1, "match_id": 18245, "group": "ucl",
     "title": "Real Madrid 3–1 Liverpool", "competition": "UEFA Champions League 2017/18 · Final"},
    {"slug": "portugal-germany-2021", "competition_id": 55, "season_id": 43, "match_id": 3788764, "group": "euro",
     "title": "Portugal 2–4 Germany", "competition": "UEFA Euro 2020 · Group F"},
    {"slug": "portugal-france-2021", "competition_id": 55, "season_id": 43, "match_id": 3788773, "group": "euro",
     "title": "Portugal 2–2 France", "competition": "UEFA Euro 2020 · Group F"},
    {"slug": "belgium-portugal-2021", "competition_id": 55, "season_id": 43, "match_id": 3794687, "group": "euro",
     "title": "Belgium 1–0 Portugal", "competition": "UEFA Euro 2020 · Round of 16"},
    {"slug": "ucl-final-2009", "competition_id": 16, "season_id": 41, "match_id": 3750201, "group": "finals",
     "title": "Barcelona 2–0 Manchester United", "competition": "UEFA Champions League 2008/09 · Final"},
    {"slug": "ucl-final-2014", "competition_id": 16, "season_id": 25, "match_id": 18241, "group": "finals",
     "title": "Real Madrid 4–1 Atlético Madrid", "competition": "UEFA Champions League 2013/14 · Final"},
]


def nick(p: dict) -> str:
    n = p.get("player_nickname")
    return n if isinstance(n, str) and n else p["player_name"]


def r(v, n=3):
    return None if v is None or (isinstance(v, float) and np.isnan(v)) else round(float(v), n)


def as_bool(s: pd.Series) -> pd.Series:
    return s.fillna(False).astype(bool) if s is not None else False


def col(df, name, default=None):
    return df[name] if name in df.columns else pd.Series(default, index=df.index)


def shots_table(events: pd.DataFrame, model) -> pd.DataFrame:
    by_id = events.set_index("id")
    s = events[events.type == "Shot"].copy()
    kp = col(s, "shot_key_pass_id")
    def kp_field(field):
        out = []
        for k in kp:
            if isinstance(k, str) and k in by_id.index and field in by_id.columns:
                out.append(by_id.at[k, field])
            else:
                out.append(None)
        return pd.Series(out, index=s.index)

    raw = pd.DataFrame({
        "id": s["id"], "minute": s["minute"], "second": s["second"], "period": s["period"],
        "team": s["team"], "player": s["player"],
        "x": s["location"].str[0], "y": s["location"].str[1],
        "end_location": col(s, "shot_end_location"),
        "play_pattern": s["play_pattern"],
        "under_pressure": as_bool(col(s, "under_pressure")),
        "body_part": s["shot_body_part"], "technique": s["shot_technique"], "shot_type": s["shot_type"],
        "first_time": as_bool(col(s, "shot_first_time")), "one_on_one": as_bool(col(s, "shot_one_on_one")),
        "open_goal": as_bool(col(s, "shot_open_goal")), "aerial_won": as_bool(col(s, "shot_aerial_won")),
        "follows_dribble": as_bool(col(s, "shot_follows_dribble")),
        "assist_cross": as_bool(kp_field("pass_cross")),
        "assist_through_ball": as_bool(kp_field("pass_through_ball")),
        "assist_cut_back": as_bool(kp_field("pass_cut_back")),
        "assist_height": kp_field("pass_height"),
        "assist_player": kp_field("player"),
        "freeze_frame": col(s, "shot_freeze_frame").apply(lambda f: f if isinstance(f, list) else []),
        "outcome": s["shot_outcome"],
    })
    X = build_features(raw)
    raw["xg"] = model["model"].predict_proba(X)[:, 1]
    raw.loc[raw.shot_type == "Penalty", "xg"] = model["penalty_xg"]
    raw["distance"] = X["distance"]
    raw["blockers"] = X["ff_blockers"]
    return raw.sort_values(["period", "minute", "second"]).reset_index(drop=True)


def goal_events(events: pd.DataFrame, shots: pd.DataFrame, teams: list[str]) -> list[dict]:
    goals = [{"minute": int(g.minute), "second": int(g.second), "period": int(g.period), "team": g.team,
              "player": g.player, "type": g.shot_type, "own_goal": False}
             for g in shots[shots.outcome == "Goal"].itertuples()]
    for og in events[events.type == "Own Goal Against"].itertuples():
        other = [t for t in teams if t != og.team][0]
        goals.append({"minute": int(og.minute), "second": int(og.second), "period": int(og.period),
                      "team": other, "player": og.player, "type": "Own Goal", "own_goal": True})
    return sorted(goals, key=lambda g: (g["period"], g["minute"], g["second"]))


def timeline(shots: pd.DataFrame, teams: list[str], end_minute: int, goals: list[dict]) -> dict:
    series = {}
    for t in teams:
        pts, total = [{"minute": 0, "xg": 0.0}], 0.0
        for s in shots[shots.team == t].itertuples():
            total += s.xg
            pts.append({"minute": r(s.minute + s.second / 60, 2), "xg": r(total)})
        pts.append({"minute": end_minute, "xg": r(total)})
        series[t] = pts
    return {"end_minute": end_minute, "series": series,
            "goals": [{"minute": r(g["minute"] + g["second"] / 60, 2), "team": g["team"],
                       "player": g["player"], "type": g["type"]} for g in goals]}


def pass_network(events: pd.DataFrame, lineups: dict, team: str) -> dict:
    ev = events[events.team == team]
    subs = ev[ev.type == "Substitution"]
    cutoff = (subs.minute + subs.second / 60).min() if len(subs) else 999
    passes = ev[(ev.type == "Pass") & ((ev.minute + ev.second / 60) < cutoff)]
    done = passes[passes["pass_outcome"].isna()] if "pass_outcome" in passes else passes
    starters = [p for p in lineups[team] if any(pos.get("start_reason") == "Starting XI" for pos in p["positions"])]
    names = {p["player_name"] for p in starters}
    nodes = []
    for p in starters:
        mine = done[done.player == p["player_name"]]
        if not len(mine):
            continue
        loc = np.array(mine.location.tolist())
        nodes.append({"player": p["player_name"], "nickname": nick(p),
                      "jersey": p["jersey_number"], "position": p["positions"][0]["position"],
                      "x": r(loc[:, 0].mean(), 1), "y": r(loc[:, 1].mean(), 1), "passes": int(len(mine))})
    pairs = done[done.pass_recipient.isin(names)].groupby(["player", "pass_recipient"]).size()
    edges = [{"from": a, "to": b, "count": int(c)} for (a, b), c in pairs.items() if c >= 3]
    return {"until_minute": r(min(cutoff, 95), 1), "nodes": nodes, "edges": edges}


ACTIONS = {"Pass", "Carry", "Dribble", "Shot"}
MAX_ACTIONS = 14


def seconds(ts: str) -> float:
    h, m, sec = ts.split(":")
    return int(h) * 3600 + int(m) * 60 + float(sec)


def three_sixty(match_id: int) -> dict:
    """360 freeze frames (where every visible player stood) where StatsBomb has them, keyed by event id."""
    import requests
    url = f"https://raw.githubusercontent.com/statsbomb/open-data/master/data/three-sixty/{match_id}.json"
    r = requests.get(url, timeout=60)
    if r.status_code != 200:
        return {}
    return {f["event_uuid"]: f["freeze_frame"] for f in r.json()}


def goal_replays(events: pd.DataFrame, shots: pd.DataFrame, frames: dict) -> list[dict]:
    """The ball's path in the move that led to each goal, timed from the event timestamps.

    StatsBomb stores each event in the acting team's attacking direction, so events by the
    other team are flipped into the scoring team's frame. Only the scoring team's on-ball
    actions are kept, and only the last MAX_ACTIONS of a long move.
    """
    out = []
    for g in shots[shots.outcome == "Goal"].itertuples():
        shot_ev = events[events.id == g.id].iloc[0]
        seq = events[(events.possession == shot_ev.possession) & (events.period == shot_ev.period)
                     & (events["index"] <= shot_ev["index"])].sort_values("index")
        seq = seq[(seq.team == g.team) & seq.type.isin(ACTIONS)].tail(MAX_ACTIONS)
        t0 = seconds(seq.iloc[0].timestamp)
        actions = []
        for e in seq.itertuples():
            end = {"Pass": getattr(e, "pass_end_location", None), "Carry": getattr(e, "carry_end_location", None),
                   "Shot": getattr(e, "shot_end_location", None)}.get(e.type)
            if not isinstance(end, list):
                end = e.location
            dur = e.duration if isinstance(e.duration, float) and not np.isnan(e.duration) else 0.4
            frame = frames.get(e.id)
            actions.append({
                "type": e.type, "player": e.player,
                "t": r(seconds(e.timestamp) - t0, 2), "duration": r(min(max(dur, 0.25), 4), 2),
                "start": [r(e.location[0], 1), r(e.location[1], 1)],
                "end": [r(min(end[0], 120.5), 1), r(end[1], 1)],
                "cross": bool(getattr(e, "pass_cross", False) is True),
                **({"frame": [[r(p["location"][0], 1), r(p["location"][1], 1), int(p["teammate"]),
                               int(p.get("keeper", False))] for p in frame]} if frame else {}),
            })
        # what the keeper did: StatsBomb logs "Diving" / "Standing" (or nothing) on the
        # Goal Keeper event that answers the shot, so the drawing only dives when he really did
        gk = events[(events["index"] > shot_ev["index"]) & (events["index"] <= shot_ev["index"] + 6)
                    & (events.type == "Goal Keeper")]
        keeper = None
        if len(gk):
            k = gk.iloc[0]
            val = lambda c: k[c] if c in k and isinstance(k[c], str) else None
            keeper = {"name": k.player, "technique": val("goalkeeper_technique"), "position": val("goalkeeper_position")}
        out.append({"shot_id": g.id, "team": g.team, "player": g.player, "minute": int(g.minute),
                    "keeper": keeper,
                    "second": int(g.second), "period": int(g.period), "shot_type": g.shot_type,
                    "xg": r(g.xg), "actions": actions})
    return out


RATING = json.loads((MODEL / "rating_model.json").read_text())


def match_ratings(match_id: int, shots: pd.DataFrame, lineups: dict) -> list[dict]:
    """OUR rating (train_rating.py) for every player who played 45+ minutes, best first."""
    raw = [e for e in get_json(f"events/{match_id}.json") if e["period"] <= 4]
    xg_of = dict(zip(shots["id"], shots["xg"]))
    xt = np.array(RATING["xt"])
    cuts = [(c["impact"], c["rating"]) for c in RATING["scale"]]
    mins = player_minutes(raw)
    gks = keepers(raw)
    team_of = {p["player_name"]: t for t, ps in lineups.items() for p in ps}
    out = []
    for p, v in rating_impact(rating_actions(raw, xg_of), xt).items():
        if mins.get(p, 0) < 45 or p in gks:
            continue
        out.append({"player": p, "team": team_of.get(p), "minutes": int(mins[p]), "rating": to_rating(v["impact"], cuts),
                    "impact": r(v["impact"]), "parts": {k: r(v.get(k, 0.0)) for k in
                    ("shooting", "creating", "progression", "losses", "defending")}})
    return sorted(out, key=lambda x: -x["impact"])


def export(meta: dict, model) -> dict:
    mrow = sb.matches(competition_id=meta["competition_id"], season_id=meta["season_id"])
    m = mrow[mrow.match_id == meta["match_id"]].iloc[0]
    events = sb.events(match_id=meta["match_id"])
    # a penalty shoot-out (period 5) is kept apart: it isn't open play, so no xG, timeline or rating
    pens = events[(events.period == 5) & (events.type == "Shot")].sort_values("index")
    shootout = [{"team": p.team, "player": p.player, "scored": p.shot_outcome == "Goal"} for p in pens.itertuples()]
    events = events[events.period <= 4]
    lineups_df = sb.lineups(match_id=meta["match_id"])
    lineups = {t: df.to_dict("records") for t, df in lineups_df.items()}
    # StatsBomb escapes some apostrophes twice ("Eto''o"); show them once
    events["player"] = events["player"].str.replace("''", "'", regex=False)
    for players in lineups.values():
        for p in players:
            p["player_name"] = p["player_name"].replace("''", "'")
    home, away = m.home_team, m.away_team
    teams = [home, away]

    shots = shots_table(events, model)
    goals = goal_events(events, shots, teams)
    end_minute = int(events.minute.max()) + 1

    formations = {}
    for t in teams:
        xi = events[(events.type == "Starting XI") & (events.team == t)]
        formations[t] = str(int(xi.iloc[0]["tactics"]["formation"])) if len(xi) else None

    def lineup(t):
        out = []
        for p in lineups[t]:
            starter = any(pos.get("start_reason") == "Starting XI" for pos in p["positions"])
            out.append({"name": p["player_name"], "nickname": nick(p),
                        "jersey": p["jersey_number"], "starter": starter,
                        "position": p["positions"][0]["position"] if p["positions"] else None})
        return out

    cr = shots[shots.player == RONALDO]
    cr_passes = events[(events.type == "Pass") & (events.player == RONALDO)]
    stats = {}
    for t in teams:
        st = shots[shots.team == t]
        ps = events[(events.type == "Pass") & (events.team == t)]
        stats[t] = {"goals": sum(g["team"] == t for g in goals), "xg": r(st.xg.sum(), 2),
                    "shots": int(len(st)), "on_target": int(st.outcome.isin(["Goal", "Saved", "Saved To Post"]).sum()),
                    "passes": int(len(ps)), "pass_accuracy": r(ps.pass_outcome.isna().mean() * 100, 1),
                    "possession": None}
    poss = events.groupby("possession_team").duration.sum()
    for t in teams:
        stats[t]["possession"] = r(poss.get(t, 0) / poss.sum() * 100, 1)

    ratings = match_ratings(meta["match_id"], shots, lineups)
    cr_rating = next((x for x in ratings if x["player"] == RONALDO), None)

    match = {
        **{k: meta[k] for k in ("slug", "title", "competition", "group")},
        "date": str(m.match_date), "kickoff": str(m.kick_off), "stadium": m.get("stadium"),
        "referee": m.get("referee"), "home": home, "away": away,
        "score": {home: int(m.home_score), away: int(m.away_score)},
        "formations": formations, "lineups": {t: lineup(t) for t in teams},
        "goals": goals, "stats": stats,
        "ronaldo": {"team": cr.team.iloc[0] if len(cr) else None, "shots": int(len(cr)),
                    "goals": int((cr.outcome == "Goal").sum()), "xg": r(cr.xg.sum(), 2),
                    "passes": int(len(cr_passes)), "rating": cr_rating},
        "ratings": ratings[:5],
        "shootout": shootout,
    }

    shots_out = [{
        "id": s.id, "minute": int(s.minute), "second": int(s.second), "period": int(s.period),
        "team": s.team, "player": s.player, "location": [r(s.x, 1), r(s.y, 1)],
        "end_location": [r(v, 1) for v in s.end_location] if isinstance(s.end_location, list) else None,
        "xg": r(s.xg), "outcome": s.outcome, "body_part": s.body_part, "shot_type": s.shot_type,
        "technique": s.technique, "assist": s.assist_player if isinstance(s.assist_player, str) else None,
        "distance": r(s.distance, 1), "blockers": int(s.blockers),
        # where everyone stood at the moment of the shot: [x, y, is_teammate, is_keeper]
        "freeze_frame": [[r(p["location"][0], 1), r(p["location"][1], 1), int(p["teammate"]),
                          int(p.get("position", {}).get("name") == "Goalkeeper")] for p in s.freeze_frame],
    } for s in shots.itertuples()]

    d = OUT / meta["slug"]
    d.mkdir(parents=True, exist_ok=True)
    (d / "match.json").write_text(json.dumps(match, ensure_ascii=False, allow_nan=False))
    (d / "shots.json").write_text(json.dumps(shots_out, ensure_ascii=False))
    (d / "timeline.json").write_text(json.dumps(timeline(shots, teams, end_minute, goals), ensure_ascii=False))
    (d / "replays.json").write_text(json.dumps(goal_replays(events, shots, three_sixty(meta["match_id"])),
                                              ensure_ascii=False, allow_nan=False))
    (d / "passes.json").write_text(json.dumps({t: pass_network(events, lineups, t) for t in teams}, ensure_ascii=False))
    print(f"{meta['slug']}: {len(shots_out)} shots, xG {stats[home]['xg']}–{stats[away]['xg']}, "
          f"score {m.home_score}–{m.away_score}")
    return {**{k: match[k] for k in ("slug", "title", "competition", "group", "date", "home", "away", "score")},
            "ronaldo_goals": match["ronaldo"]["goals"],
            "ronaldo_rating": cr_rating["rating"] if cr_rating else None,
            "penalties": {t: sum(p["scored"] for p in shootout if p["team"] == t) for t in teams} if shootout else None}


def main() -> None:
    model = joblib.load(MODEL / "xg_model.joblib")
    index = [export(meta, model) for meta in MATCHES]
    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / "matches.json").write_text(json.dumps(index, ensure_ascii=False, indent=1))
    report = json.loads((MODEL / "xg_report.json").read_text())
    report["rating"] = {k: RATING[k] for k in ("scale", "player_matches", "matches", "weights")}
    (OUT / "model.json").write_text(json.dumps(report, indent=1))


if __name__ == "__main__":
    main()
