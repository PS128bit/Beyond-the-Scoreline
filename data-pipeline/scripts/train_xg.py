"""Train and evaluate our own xG models, then save the best one.

* Penalties are handled separately: their xG is the penalty conversion rate in the
  training data.
* Train/test split is by MATCH (20% of matches held out), so shots from one game never
  appear on both sides.
* StatsBomb's own xG is used only as a benchmark on the test set.

Run:  python scripts/train_xg.py
Outputs: outputs/xg_model.joblib, outputs/xg_report.json, outputs/calibration.png
"""
from __future__ import annotations

import json
from pathlib import Path

import joblib
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
from sklearn.calibration import calibration_curve
from sklearn.compose import ColumnTransformer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import brier_score_loss, log_loss, roc_auc_score
from sklearn.model_selection import GroupShuffleSplit
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, SplineTransformer, StandardScaler
from xgboost import XGBClassifier

from fetch_training_shots import STORY_MATCH_IDS
from xg_features import BOOLEAN, CATEGORICAL, NUMERIC, build_features

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "outputs"
SEED = 7  # CR7


def logistic_model() -> Pipeline:
    pre = ColumnTransformer([
        ("splines", SplineTransformer(n_knots=6, degree=3), ["distance", "angle"]),
        ("num", StandardScaler(), NUMERIC),
        ("bool", "passthrough", BOOLEAN),
        ("cat", OneHotEncoder(handle_unknown="ignore", min_frequency=50), CATEGORICAL),
    ])
    return Pipeline([("pre", pre), ("clf", LogisticRegression(max_iter=3000))])


def xgb_model() -> Pipeline:
    pre = ColumnTransformer([
        ("num", "passthrough", NUMERIC + BOOLEAN),
        ("cat", OneHotEncoder(handle_unknown="ignore", min_frequency=50, sparse_output=False), CATEGORICAL),
    ])
    clf = XGBClassifier(
        n_estimators=600, learning_rate=0.03, max_depth=4, min_child_weight=10,
        subsample=0.8, colsample_bytree=0.8, reg_lambda=2.0,
        objective="binary:logistic", eval_metric="logloss", random_state=SEED, n_jobs=4,
    )
    return Pipeline([("pre", pre), ("clf", clf)])


def metrics(y, p) -> dict:
    p = np.clip(p, 1e-4, 1 - 1e-4)
    return {
        "log_loss": round(float(log_loss(y, p)), 4),
        "brier": round(float(brier_score_loss(y, p)), 4),
        "roc_auc": round(float(roc_auc_score(y, p)), 4),
        "mean_pred": round(float(np.mean(p)), 4),
        "goal_rate": round(float(np.mean(y)), 4),
    }


def main() -> None:
    raw = pd.read_parquet(OUT / "training_shots.parquet")
    raw = raw[~raw.match_id.isin(STORY_MATCH_IDS)]  # in case the parquet predates a new story match
    raw = raw[raw.shot_type != "Corner"]  # 16 direct corner shots, too rare to learn from
    pens = raw[raw.shot_type == "Penalty"]
    shots = raw[raw.shot_type != "Penalty"].reset_index(drop=True)

    X = build_features(shots)
    y = shots["goal"].to_numpy()
    split = GroupShuffleSplit(n_splits=1, test_size=0.2, random_state=SEED)
    tr, te = next(split.split(X, y, groups=shots["match_id"]))

    report = {
        "training_matches": int(raw.match_id.nunique()),
        "non_penalty_shots": int(len(shots)),
        "train_shots": int(len(tr)),
        "test_shots": int(len(te)),
        "penalties": int(len(pens)),
        "penalty_xg": round(float(pens.goal.mean()), 4),
        "models": {},
    }

    preds = {}
    for name, make in [("logistic_regression", logistic_model), ("xgboost", xgb_model)]:
        m = make().fit(X.iloc[tr], y[tr])
        preds[name] = m.predict_proba(X.iloc[te])[:, 1]
        report["models"][name] = metrics(y[te], preds[name])
        print(name, report["models"][name])

    sb = shots["statsbomb_xg"].to_numpy()[te]
    report["benchmark_statsbomb_xg"] = metrics(y[te], sb)
    print("statsbomb (benchmark)", report["benchmark_statsbomb_xg"])
    # agreement with StatsBomb's numbers
    for name, p in preds.items():
        report["models"][name]["corr_with_statsbomb"] = round(float(np.corrcoef(p, sb)[0, 1]), 4)

    best = min(report["models"], key=lambda k: report["models"][k]["log_loss"])
    report["chosen_model"] = best
    print("chosen:", best)

    # Calibration plot on the test set
    fig, ax = plt.subplots(figsize=(5, 5))
    ax.plot([0, 1], [0, 1], "--", color="#999", lw=1, label="perfect")
    for name, p in [*preds.items(), ("statsbomb (benchmark)", sb)]:
        frac, mean = calibration_curve(y[te], p, n_bins=12, strategy="quantile")
        ax.plot(mean, frac, marker="o", ms=3, label=name)
    ax.set_xlabel("predicted xG"); ax.set_ylabel("actual goal rate")
    ax.set_title("Calibration on held-out matches"); ax.legend(frameon=False)
    fig.tight_layout(); fig.savefig(OUT / "calibration.png", dpi=150)

    # Refit the chosen model on all non-penalty shots and save it
    final = (logistic_model if best == "logistic_regression" else xgb_model)().fit(X, y)
    joblib.dump({"model": final, "penalty_xg": report["penalty_xg"], "name": best}, OUT / "xg_model.joblib")
    (OUT / "xg_report.json").write_text(json.dumps(report, indent=2))
    print(json.dumps(report, indent=2))


if __name__ == "__main__":
    main()
