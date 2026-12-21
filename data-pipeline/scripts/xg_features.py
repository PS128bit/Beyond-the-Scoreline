"""Feature engineering for our own xG model.

StatsBomb pitch: 120 x 80, every team attacks towards x = 120.
Goal centre (120, 40), posts at y = 36 and y = 44.
"""
from __future__ import annotations

import json

import numpy as np
import pandas as pd

GOAL_X, GOAL_Y, POST_L, POST_R = 120.0, 40.0, 36.0, 44.0


def distance_angle(x, y):
    dx = GOAL_X - np.asarray(x, float)
    y = np.asarray(y, float)
    distance = np.hypot(dx, GOAL_Y - y)
    # angle between the lines to each post (the guide's formula)
    angle = np.abs(np.arctan2(POST_R - y, dx) - np.arctan2(POST_L - y, dx))
    return distance, angle


def _in_triangle(p, a, b, c) -> bool:
    def sign(p1, p2, p3):
        return (p1[0] - p3[0]) * (p2[1] - p3[1]) - (p2[0] - p3[0]) * (p1[1] - p3[1])
    d1, d2, d3 = sign(p, a, b), sign(p, b, c), sign(p, c, a)
    has_neg = d1 < 0 or d2 < 0 or d3 < 0
    has_pos = d1 > 0 or d2 > 0 or d3 > 0
    return not (has_neg and has_pos)


def freeze_frame_features(x: float, y: float, frame_json: str) -> dict:
    """Who stood between the ball and the goal when the shot was taken."""
    frame = json.loads(frame_json) if isinstance(frame_json, str) else frame_json
    shot = (x, y)
    a, b = (GOAL_X, POST_L), (GOAL_X, POST_R)
    blockers = teammates_in_cone = 0
    nearest_opp = 30.0
    gk_dist_goal, gk_in_cone, gk_dist_shot = 6.0, 1, np.hypot(GOAL_X - x, GOAL_Y - y)
    has_gk = False
    for p in frame or []:
        loc = p["location"]
        d_shot = float(np.hypot(loc[0] - x, loc[1] - y))
        in_cone = _in_triangle(loc, shot, a, b)
        is_gk = p.get("position", {}).get("name") == "Goalkeeper"
        if p["teammate"]:
            teammates_in_cone += in_cone
            continue
        if is_gk:
            has_gk = True
            gk_dist_goal = float(np.hypot(GOAL_X - loc[0], GOAL_Y - loc[1]))
            gk_dist_shot = d_shot
            gk_in_cone = int(in_cone)
            continue
        blockers += in_cone
        nearest_opp = min(nearest_opp, d_shot)
    if not has_gk:  # keeper not in frame: usually out of position / open goal
        gk_in_cone, gk_dist_goal = 0, 20.0
    return {
        "ff_blockers": blockers,
        "ff_teammates_in_cone": teammates_in_cone,
        "ff_nearest_opp": min(nearest_opp, 30.0),
        "ff_gk_dist_goal": min(gk_dist_goal, 40.0),
        "ff_gk_dist_shot": min(gk_dist_shot, 60.0),
        "ff_gk_in_cone": gk_in_cone,
        "ff_has_frame": int(bool(frame)),
    }


NUMERIC = [
    "distance", "angle", "abs_y_offset", "log_distance",
    "ff_blockers", "ff_teammates_in_cone", "ff_nearest_opp",
    "ff_gk_dist_goal", "ff_gk_dist_shot", "ff_gk_in_cone", "ff_has_frame",
]
BOOLEAN = [
    "under_pressure", "first_time", "one_on_one", "open_goal", "aerial_won",
    "follows_dribble", "assist_cross", "assist_through_ball", "assist_cut_back",
    "is_header", "is_other_body", "is_free_kick", "assist_high",
]
CATEGORICAL = ["technique", "play_pattern"]


def build_features(df: pd.DataFrame) -> pd.DataFrame:
    """Turn raw shot rows (from fetch_training_shots.py or a match's events) into model inputs."""
    out = pd.DataFrame(index=df.index)
    out["distance"], out["angle"] = distance_angle(df["x"], df["y"])
    out["log_distance"] = np.log1p(out["distance"])
    out["abs_y_offset"] = (df["y"] - GOAL_Y).abs()
    ff = pd.DataFrame(
        [freeze_frame_features(x, y, f) for x, y, f in zip(df["x"], df["y"], df["freeze_frame"])],
        index=df.index,
    )
    out = out.join(ff)
    for col in ["under_pressure", "first_time", "one_on_one", "open_goal", "aerial_won",
                "follows_dribble", "assist_cross", "assist_through_ball", "assist_cut_back"]:
        out[col] = df[col].astype(int)
    out["is_header"] = (df["body_part"] == "Head").astype(int)
    out["is_other_body"] = (df["body_part"] == "Other").astype(int)
    out["is_free_kick"] = (df["shot_type"] == "Free Kick").astype(int)
    out["assist_high"] = (df["assist_height"] == "High Pass").astype(int)
    out["technique"] = df["technique"].fillna("Normal")
    out["play_pattern"] = df["play_pattern"].fillna("Regular Play")
    return out
