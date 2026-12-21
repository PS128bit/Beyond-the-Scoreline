"""Train OUR match rating (0-10), the way we trained our own xG.

Two steps, both learned from the same open-data matches as the xG model (story matches held out):

1. Expected threat (xT). The pitch is split into a 16 x 12 grid. For every zone we learn how
   likely a team is to shoot from there (and score, using our own xG), or to move the ball
   on, and where it usually goes. Solving that gives each zone a value: the chance the
   possession ends in a goal. A pass or carry is worth the xT it gains.

2. A player's impact in a match, added up from his actions:
     shooting     xG of his shots, plus 0.7 x (goals - xG) so finishing counts
     creating     half the xG of shots he set up, plus 0.3 per assist
     progression  xT gained by his completed passes and carries
     ball losses  minus the xT where he lost the ball (failed pass, dispossessed, miscontrol)
     defending    the opponent's xT where he won the ball back (tackle, interception, recovery,
                  block, clearance), plus a little for doing it at all

   Impact is turned into a 0-10 rating by where it ranks among every outfield player who
   played at least 45 minutes in the training matches: the median performance is a 6.5,
   the top 10% are 7.7+, the top 1% are 8.9+.

Writes outputs/rating_model.json (the xT grid, weights and the rating scale).
Run after train_xg.py:  python scripts/train_rating.py [n_matches]
"""
from __future__ import annotations

import json
import random
import sys
from collections import defaultdict
from pathlib import Path

import joblib
import numpy as np
import pandas as pd

from fetch_training_shots import STORY_MATCH_IDS
from xg_features import build_features

ROOT = Path(__file__).resolve().parents[1]
CACHE = ROOT / "cache" / "events"
OUT = ROOT / "outputs"
GX, GY = 16, 12
SEED = 7

W = {"finish": 0.7, "xa": 0.5, "assist": 0.3, "win_base": 0.01}
# rating scale: percentile of impact -> rating
SCALE = [(0.0, 3.0), (0.10, 5.6), (0.50, 6.5), (0.90, 7.7), (0.99, 8.9), (1.0, 10.0)]


def zone(x: float, y: float) -> int:
    i = min(max(int(x / 120 * GX), 0), GX - 1)
    j = min(max(int(y / 80 * GY), 0), GY - 1)
    return i * GY + j


def fit_xt(moves: list[tuple[int, int]], failed: list[int], shots: list[tuple[int, float]]) -> np.ndarray:
    n = GX * GY
    shot_n = np.zeros(n)
    shot_xg = np.zeros(n)
    move_n = np.zeros(n)
    trans = np.zeros((n, n))
    for z, xg in shots:
        shot_n[z] += 1
        shot_xg[z] += xg
    for a, b in moves:
        move_n[a] += 1
        trans[a, b] += 1
    for a in failed:
        move_n[a] += 1  # tried to move it on and lost it: counts as a move that leads nowhere
    total = shot_n + move_n
    total[total == 0] = 1
    p_shot = shot_n / total
    p_move = move_n / total
    goal = np.divide(shot_xg, shot_n, out=np.zeros(n), where=shot_n > 0)
    row = move_n.copy()
    row[row == 0] = 1
    T = trans / row[:, None]
    xt = np.zeros(n)
    for _ in range(40):
        xt = p_shot * goal + p_move * (T @ xt)
    return xt


def player_minutes(ev: list[dict]) -> dict[str, float]:
    end = max(e["minute"] for e in ev) + 1
    on: dict[str, float] = {}
    off: dict[str, float] = {}
    for e in ev:
        t = e["type"]["name"]
        if t == "Starting XI":
            for p in e["tactics"]["lineup"]:
                on[p["player"]["name"]] = 0
        elif t == "Substitution":
            off[e["player"]["name"]] = e["minute"]
            on[e["substitution"]["replacement"]["name"]] = e["minute"]
    return {p: off.get(p, end) - s for p, s in on.items()}


def keepers(ev: list[dict]) -> set[str]:
    out = set()
    for e in ev:
        if e["type"]["name"] == "Starting XI":
            out |= {p["player"]["name"] for p in e["tactics"]["lineup"] if p["position"]["name"] == "Goalkeeper"}
    return out


WIN_TYPES = {"Interception", "Ball Recovery", "Block", "Clearance"}


def actions(ev: list[dict], xg_of: dict[str, float]):
    """Yield (player, kind, payload) for everything the rating counts."""
    by_id = {e["id"]: e for e in ev}
    for e in ev:
        t = e["type"]["name"]
        p = e.get("player", {}).get("name")
        if not p or "location" not in e:
            continue
        x, y = e["location"][:2]
        if t == "Pass":
            ps = e["pass"]
            if ps.get("type", {}).get("name") in ("Kick Off",):
                continue
            if "outcome" in ps:
                if ps["outcome"]["name"] in ("Incomplete", "Out", "Pass Offside"):
                    yield p, "lost", (x, y)
                continue
            ex, ey = ps["end_location"][:2]
            yield p, "move", (x, y, ex, ey)
            if ps.get("goal_assist"):
                yield p, "assist", None
        elif t == "Carry":
            ex, ey = e["carry"]["end_location"][:2]
            yield p, "move", (x, y, ex, ey)
        elif t == "Shot":
            s = e["shot"]
            xg = xg_of.get(e["id"])
            if xg is None:
                continue
            goal = s["outcome"]["name"] == "Goal"
            yield p, "shot", (x, y, xg, goal)
            kp = s.get("key_pass_id")
            if kp and kp in by_id and "player" in by_id[kp]:
                yield by_id[kp]["player"]["name"], "chance", xg
        elif t in ("Dispossessed", "Miscontrol"):
            yield p, "lost", (x, y)
        elif t == "Dribble" and e.get("dribble", {}).get("outcome", {}).get("name") == "Incomplete":
            yield p, "lost", (x, y)
        elif t in WIN_TYPES:
            if t == "Interception" and e.get("interception", {}).get("outcome", {}).get("name") in ("Lost", "Lost In Play", "Lost Out"):
                continue
            yield p, "win", (x, y)
        elif t == "Duel" and e.get("duel", {}).get("type", {}).get("name") == "Tackle":
            if e["duel"].get("outcome", {}).get("name") in ("Won", "Success In Play", "Success Out", "Success"):
                yield p, "win", (x, y)


def impact(acts, xt: np.ndarray) -> dict[str, float]:
    """Impact per player and the parts it is made of."""
    parts = defaultdict(lambda: defaultdict(float))
    for p, kind, d in acts:
        b = parts[p]
        if kind == "move":
            x, y, ex, ey = d
            b["progression"] += xt[zone(ex, ey)] - xt[zone(x, y)]
        elif kind == "lost":
            b["losses"] -= xt[zone(*d)]
        elif kind == "shot":
            x, y, xg, goal = d
            b["shooting"] += xg + W["finish"] * (float(goal) - xg)
            b["goals"] += float(goal)
            b["xg"] += xg
        elif kind == "chance":
            b["creating"] += W["xa"] * d
        elif kind == "assist":
            b["creating"] += W["assist"]
            b["assists"] += 1
        elif kind == "win":
            x, y = d
            b["defending"] += xt[zone(120 - x, 80 - y)] + W["win_base"]
    out = {}
    for p, b in parts.items():
        total = sum(b[k] for k in ("shooting", "creating", "progression", "losses", "defending"))
        out[p] = {"impact": total, **{k: float(v) for k, v in b.items()}}
    return out


def to_rating(value: float, cuts: list[tuple[float, float]]) -> float:
    """cuts: (impact at that percentile, rating). Linear between them."""
    xs = [c[0] for c in cuts]
    ys = [c[1] for c in cuts]
    return round(float(np.interp(value, xs, ys)), 1)


def main() -> None:
    n = int(sys.argv[1]) if len(sys.argv) > 1 else 700
    model = joblib.load(OUT / "xg_model.joblib")
    shots = pd.read_parquet(OUT / "training_shots.parquet")
    shots = shots[~shots.match_id.isin(STORY_MATCH_IDS)].reset_index(drop=True)
    xg = model["model"].predict_proba(build_features(shots))[:, 1]
    xg[(shots.shot_type == "Penalty").to_numpy()] = model["penalty_xg"]
    xg_of = dict(zip(shots["id"], xg))

    files = sorted(p for p in CACHE.glob("*.json") if int(p.stem) not in STORY_MATCH_IDS)
    random.Random(SEED).shuffle(files)
    files = files[:n]
    print(f"{len(files)} matches")

    matches = []
    moves, failed, shot_z = [], [], []
    for i, f in enumerate(files):
        ev = json.loads(f.read_text())
        acts = list(actions(ev, xg_of))
        matches.append((player_minutes(ev), keepers(ev), acts))
        del ev
        for p, kind, d in acts:
            if kind == "move":
                moves.append((zone(d[0], d[1]), zone(d[2], d[3])))
            elif kind == "lost":
                failed.append(zone(*d))
            elif kind == "shot":
                shot_z.append((zone(d[0], d[1]), d[2]))
        if i % 100 == 0:
            print(" loaded", i)
    xt = fit_xt(moves, failed, shot_z)

    rows = []
    for mins, gks, acts in matches:
        for p, v in impact(acts, xt).items():
            if mins.get(p, 0) >= 45 and p not in gks:
                rows.append(v["impact"])
    vals = np.array(rows)
    cuts = [(float(np.quantile(vals, q)), r) for q, r in SCALE]
    print(f"{len(vals)} player-matches; impact percentiles:", [(q, round(c[0], 3)) for (q, _), c in zip(SCALE, cuts)])

    out = {
        "grid": [GX, GY],
        "xt": [round(float(v), 5) for v in xt],
        "weights": W,
        "scale": [{"percentile": q, "impact": round(c, 4), "rating": r} for (q, r), (c, _) in zip(SCALE, cuts)],
        "player_matches": int(len(vals)),
        "matches": len(files),
    }
    (OUT / "rating_model.json").write_text(json.dumps(out, indent=1))
    print("best zone xT", round(float(xt.max()), 3))


if __name__ == "__main__":
    main()
