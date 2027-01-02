"""
Phase 7: Leak-Free Machine Learning Pipeline for AMR Susceptibility Prediction.

KEY SCIENTIFIC SAFEGUARDS:
1. Trains ONLY on actual laboratory-confirmed AST phenotypes (`master_ast_dataset.csv`)
   with valid S / I / R target labels.
2. STRICT NO-LEAKAGE FEATURE SET:
   - EXCLUDES `MIC_value`, `MIC_unit`, `original_MIC_text`, `breakpoint_used`,
     `original_susceptibility_label`, `resistance_gene`, `genomic_prediction`, `record_id`.
   - Why? Because S/I/R is directly derived from MIC vs breakpoint; including MIC would
     create artificial target leakage rather than genuine metadata-based prediction.
3. GROUP-BASED TRAIN/TEST SPLIT (`GroupShuffleSplit` on `genome_id` / `microorganism_strain`)
   so the same bacterial isolate NEVER appears in both training and test sets.
4. Evaluates Random Forest, Decision Tree, Logistic Regression, and XGBoost.
5. Explicitly reports class imbalance, per-class metrics, confusion matrix, ROC-AUC,
   and retrospective-dataset limitations. Never claims clinical accuracy.
"""

import json
from datetime import datetime, timezone
from pathlib import Path
import joblib
import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (
    accuracy_score,
    confusion_matrix,
    f1_score,
    precision_score,
    recall_score,
    roc_auc_score,
)
from sklearn.model_selection import GroupShuffleSplit
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import LabelEncoder, OneHotEncoder, StandardScaler
from sklearn.tree import DecisionTreeClassifier
from sklearn.ensemble import RandomForestClassifier

try:
    from xgboost import XGBClassifier
    HAS_XGB = True
except ImportError:
    HAS_XGB = False

ROOT = Path(__file__).resolve().parents[1]
DATASET_PATH = ROOT / "datasets" / "processed" / "master_ast_dataset.csv"
MODELS_DIR = ROOT / "ml" / "models"
MODELS_DIR.mkdir(parents=True, exist_ok=True)

FEATURE_COLS = [
    "microorganism",
    "antibiotic_name",
    "antibiotic_class",
    "specimen_type",
    "country",
    "region",
    "AST_testing_method",
    "interpretation_standard",
    "collection_year",
]

EXCLUDED_LEAKAGE_COLS = [
    "MIC_value",
    "MIC_unit",
    "original_MIC_text",
    "breakpoint_used",
    "original_susceptibility_label",
    "resistance_gene",
    "genomic_prediction",
    "record_id",
    "source_record_id",
    "susceptibility_result",
]


def extract_year(val):
    if pd.isna(val):
        return np.nan
    s = str(val).strip()
    if len(s) >= 4 and s[:4].isdigit():
        yr = int(s[:4])
        if 1950 <= yr <= 2030:
            return yr
    return np.nan


def main():
    if not DATASET_PATH.exists():
        raise FileNotFoundError(f"Missing {DATASET_PATH}. Run data_pipeline/process_datasets.py first.")

    df = pd.read_csv(DATASET_PATH, dtype=str).fillna("")
    # Keep strictly S/I/R actual lab phenotypes
    valid_labels = ["Susceptible", "Intermediate", "Resistant"]
    df = df[df["susceptibility_result"].isin(valid_labels)].copy()
    df["collection_year"] = df["collection_date"].apply(extract_year)

    # Normalise blanks for categorical features
    cat_cols = [c for c in FEATURE_COLS if c != "collection_year"]
    for c in cat_cols:
        df[c] = df[c].replace("", "Unknown")

    # Group identifier so same isolate/strain cannot cross train/test split
    df["group_id"] = np.where(df["genome_id"] != "", df["genome_id"], df["microorganism_strain"])

    # Save prepared ML dataset snapshot
    ml_df = df[FEATURE_COLS + ["group_id", "susceptibility_result"]].copy()
    ml_df.to_csv(ROOT / "datasets" / "processed" / "ml_prepared_dataset.csv", index=False)

    # Sufficiency check per organism-antibiotic pair
    pair_stats = (
        df.groupby(["microorganism", "antibiotic_name", "susceptibility_result"])
        .size()
        .unstack(fill_value=0)
    )
    pair_stats["total"] = pair_stats.sum(axis=1)
    pair_stats["classes_present"] = (pair_stats[valid_labels].reindex(columns=valid_labels, fill_value=0) > 0).sum(axis=1)
    sufficient_pairs = pair_stats[(pair_stats["total"] >= 50) & (pair_stats["classes_present"] >= 2)].sort_values("total", ascending=False)

    print(f"ML dataset size: {len(df)} rows | Unique isolates/strains: {df['group_id'].nunique()}")
    print("Class distribution:", df["susceptibility_result"].value_counts().to_dict())
    print(f"Sufficient organism-antibiotic pairs (>=50 rows, >=2 classes): {len(sufficient_pairs)}")

    if len(df) < 100 or df["susceptibility_result"].nunique() < 2:
        report = {
            "status": "insufficient_data",
            "message": "Insufficient valid S/I/R records for ML training.",
            "rows": int(len(df)),
        }
        (MODELS_DIR / "model_evaluation.json").write_text(json.dumps(report, indent=2), encoding="utf-8")
        return

    label_encoder = LabelEncoder()
    y = label_encoder.fit_transform(df["susceptibility_result"])
    class_names = label_encoder.classes_.tolist()
    X = df[FEATURE_COLS].copy()
    groups = df["group_id"].values

    splitter = GroupShuffleSplit(n_splits=1, test_size=0.2, random_state=42)
    train_idx, test_idx = next(splitter.split(X, y, groups=groups))

    X_train, X_test = X.iloc[train_idx], X.iloc[test_idx]
    y_train, y_test = y[train_idx], y[test_idx]

    # Verify zero group leakage
    overlap = len(set(groups[train_idx]).intersection(set(groups[test_idx])))
    assert overlap == 0, f"Group leakage detected: {overlap} overlapping isolates!"

    num_cols = ["collection_year"]
    preprocessor = ColumnTransformer(
        transformers=[
            (
                "cat",
                OneHotEncoder(handle_unknown="ignore", sparse_output=False),
                cat_cols,
            ),
            (
                "num",
                Pipeline([
                    ("imputer", SimpleImputer(strategy="median")),
                    ("scaler", StandardScaler()),
                ]),
                num_cols,
            ),
        ]
    )

    models = {
        "Logistic Regression": LogisticRegression(
            max_iter=600, class_weight="balanced", random_state=42
        ),
        "Decision Tree": DecisionTreeClassifier(
            max_depth=12, min_samples_leaf=5, class_weight="balanced", random_state=42
        ),
        "Random Forest": RandomForestClassifier(
            n_estimators=180, max_depth=18, min_samples_leaf=2, class_weight="balanced", random_state=42, n_jobs=-1
        ),
    }

    if HAS_XGB:
        models["XGBoost"] = XGBClassifier(
            n_estimators=180,
            max_depth=6,
            learning_rate=0.08,
            eval_metric="mlogloss",
            random_state=42,
            n_jobs=-1,
        )

    results = []
    best_model_name = None
    best_f1 = -1.0
    best_pipeline = None

    for name, clf in models.items():
        pipe = Pipeline([("preprocess", preprocessor), ("model", clf)])
        pipe.fit(X_train, y_train)
        y_pred = pipe.predict(X_test)
        y_proba = pipe.predict_proba(X_test) if hasattr(pipe, "predict_proba") else None

        acc = float(accuracy_score(y_test, y_pred))
        prec_w = float(precision_score(y_test, y_pred, average="weighted", zero_division=0))
        rec_w = float(recall_score(y_test, y_pred, average="weighted", zero_division=0))
        f1_w = float(f1_score(y_test, y_pred, average="weighted", zero_division=0))
        f1_m = float(f1_score(y_test, y_pred, average="macro", zero_division=0))
        cm = confusion_matrix(y_test, y_pred, labels=list(range(len(class_names)))).tolist()

        roc_auc = None
        if y_proba is not None and len(np.unique(y_test)) == len(class_names):
            try:
                if len(class_names) == 2:
                    roc_auc = float(roc_auc_score(y_test, y_proba[:, 1]))
                else:
                    roc_auc = float(roc_auc_score(y_test, y_proba, multi_class="ovr", average="macro"))
            except Exception:
                roc_auc = None

        entry = {
            "model_name": name,
            "accuracy": round(acc, 4),
            "precision_weighted": round(prec_w, 4),
            "recall_weighted": round(rec_w, 4),
            "f1_weighted": round(f1_w, 4),
            "f1_macro": round(f1_m, 4),
            "roc_auc_macro_ovr": round(roc_auc, 4) if roc_auc is not None else None,
            "confusion_matrix": cm,
        }
        results.append(entry)
        print(f"  {name:22s} -> Acc={acc:.3f} | F1(w)={f1_w:.3f} | F1(macro)={f1_m:.3f} | AUC={entry['roc_auc_macro_ovr']}")

        if f1_w > best_f1:
            best_f1 = f1_w
            best_model_name = name
            best_pipeline = pipe

    # Save best model bundle for FastAPI inference
    artifact = {
        "pipeline": best_pipeline,
        "label_encoder": label_encoder,
        "feature_cols": FEATURE_COLS,
        "model_name": best_model_name,
        "classes": class_names,
    }
    joblib.dump(artifact, MODELS_DIR / "amr_metadata_model.joblib")

    # Feature options for safe UI dropdowns
    feature_options = {
        c: sorted([v for v in df[c].unique().tolist() if v != "Unknown"])[:40]
        for c in ["microorganism", "antibiotic_name", "antibiotic_class", "specimen_type", "country", "region", "AST_testing_method", "interpretation_standard"]
    }

    report = {
        "status": "trained",
        "trained_at": datetime.now(timezone.utc).isoformat(),
        "best_model": best_model_name,
        "split_strategy": "GroupShuffleSplit (80/20) grouped by genome_id/strain — zero isolate leakage verified",
        "train_rows": int(len(train_idx)),
        "test_rows": int(len(test_idx)),
        "train_unique_isolates": int(len(set(groups[train_idx]))),
        "test_unique_isolates": int(len(set(groups[test_idx]))),
        "group_overlap_verified": int(overlap),
        "class_names": class_names,
        "class_distribution_total": df["susceptibility_result"].value_counts().to_dict(),
        "class_distribution_train": pd.Series(label_encoder.inverse_transform(y_train)).value_counts().to_dict(),
        "class_distribution_test": pd.Series(label_encoder.inverse_transform(y_test)).value_counts().to_dict(),
        "features_used": FEATURE_COLS,
        "excluded_leakage_features": EXCLUDED_LEAKAGE_COLS,
        "models_evaluated": sorted(results, key=lambda x: x["f1_weighted"], reverse=True),
        "sufficient_pairs_count": int(len(sufficient_pairs)),
        "top_sufficient_pairs": sufficient_pairs.reset_index().head(20).to_dict(orient="records"),
        "feature_options": feature_options,
        "limitations": [
            "Retrospective public datasets (BV-BRC) reflect variable study designs, sampling biases, and incomplete metadata.",
            "The Intermediate class is typically heavily imbalanced, which depresses macro-F1.",
            "MIC values and breakpoints are intentionally excluded to prevent trivial target leakage.",
            "Model outputs are exploratory research predictions ONLY — NOT clinically validated or suitable for patient treatment decisions.",
        ],
    }

    (MODELS_DIR / "model_evaluation.json").write_text(json.dumps(report, indent=2), encoding="utf-8")
    print(f"\nSaved best model ({best_model_name}) and evaluation report -> {MODELS_DIR}")


if __name__ == "__main__":
    main()
