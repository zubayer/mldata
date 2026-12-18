"""Train every classifier family from the Models list on the real credit-default data, with the notebook's
split and preprocessing, and record each one's test confusion matrix at threshold 0.5.
Usage: python analysis/inspectors.py "default of credit card clients.csv"   -> writes data/inspectors.js
The six notebook models are copied from analysis/verified_results.json (re-run 17 Dec 2026), not retrained.
The others use default-ish settings, are NOT tuned and are NOT part of the original notebook."""
import sys, json, time, pathlib, datetime, warnings
import numpy as np, pandas as pd, sklearn
from sklearn.model_selection import train_test_split
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from sklearn.impute import SimpleImputer
from sklearn.metrics import confusion_matrix
from sklearn.linear_model import LogisticRegression, SGDClassifier
from sklearn.neighbors import KNeighborsClassifier
from sklearn.naive_bayes import GaussianNB
from sklearn.discriminant_analysis import LinearDiscriminantAnalysis, QuadraticDiscriminantAnalysis
from sklearn.tree import DecisionTreeClassifier
from sklearn.ensemble import (RandomForestClassifier, ExtraTreesClassifier, AdaBoostClassifier, GradientBoostingClassifier,
                              HistGradientBoostingClassifier, BaggingClassifier, VotingClassifier, StackingClassifier)
from sklearn.svm import SVC
from sklearn.neural_network import MLPClassifier
from xgboost import XGBClassifier
from lightgbm import LGBMClassifier
from catboost import CatBoostClassifier
warnings.filterwarnings("ignore")
root = pathlib.Path(__file__).resolve().parent.parent
df = pd.read_csv(sys.argv[1], header=1); df.columns = df.columns.str.strip()
df = df.drop(columns=["ID"]).rename(columns={"default payment next month": "default"})
df["EDUCATION"] = df["EDUCATION"].replace({0: 4, 5: 4, 6: 4}); df["MARRIAGE"] = df["MARRIAGE"].replace({0: 3})
y = df["default"].astype(int); X = df.drop(columns=["default"])
num = ["LIMIT_BAL", "AGE"] + [f"BILL_AMT{i}" for i in range(1, 7)] + [f"PAY_AMT{i}" for i in range(1, 7)] + ["PAY_0", "PAY_2", "PAY_3", "PAY_4", "PAY_5", "PAY_6"]
cat = ["SEX", "EDUCATION", "MARRIAGE"]
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.20, stratify=y, random_state=42)
prep = lambda: ColumnTransformer([("num", Pipeline([("i", SimpleImputer(strategy="median")), ("s", StandardScaler())]), num),
                                  ("cat", Pipeline([("i", SimpleImputer(strategy="most_frequent")), ("o", OneHotEncoder(handle_unknown="ignore", drop="first", sparse_output=False))]), cat)])
rf = lambda: RandomForestClassifier(200, max_depth=10, min_samples_leaf=5, random_state=42, n_jobs=-1)
NEW = [  # (model-page id, menu name, estimator)
 ("knn", "k-nearest neighbors (k = 15)", KNeighborsClassifier(15)),
 ("gnb", "Gaussian Naive Bayes", GaussianNB()),
 ("lda", "Linear discriminant analysis", LinearDiscriminantAnalysis()),
 ("qda", "Quadratic discriminant analysis", QuadraticDiscriminantAnalysis(reg_param=0.1)),
 ("tree", "Decision tree (depth 5)", DecisionTreeClassifier(max_depth=5, random_state=42)),
 ("extratrees", "Extra Trees", ExtraTreesClassifier(200, min_samples_leaf=5, random_state=42, n_jobs=-1)),
 ("svm-rbf", "Kernel SVM (RBF)", SVC(kernel="rbf", C=1.0, gamma="scale")),
 ("sgd", "SGD classifier (log-loss)", SGDClassifier(loss="log_loss", random_state=42)),
 ("adaboost", "AdaBoost", AdaBoostClassifier(n_estimators=200, learning_rate=0.5, random_state=42)),
 ("gbc", "Gradient boosting", GradientBoostingClassifier(random_state=42)),
 ("histgb", "Histogram gradient boosting", HistGradientBoostingClassifier(random_state=42)),
 ("xgboost", "XGBoost", XGBClassifier(n_estimators=200, learning_rate=0.1, max_depth=4, random_state=42)),
 ("lightgbm", "LightGBM", LGBMClassifier(n_estimators=200, learning_rate=0.05, num_leaves=15, verbose=-1, random_state=42)),
 ("catboost", "CatBoost", CatBoostClassifier(iterations=300, learning_rate=0.1, depth=4, verbose=0, random_seed=42)),
 ("mlp", "Neural network (MLP 32-16)", MLPClassifier((32, 16), early_stopping=True, max_iter=300, random_state=42)),
 ("bagging", "Bagging (100 trees)", BaggingClassifier(DecisionTreeClassifier(), n_estimators=100, random_state=42, n_jobs=-1)),
 ("voting", "Soft voting (logistic + forest)", VotingClassifier([("lr", LogisticRegression(max_iter=2000)), ("rf", rf())], voting="soft")),
 ("stacking", "Stacking (forest + kNN, logistic on top)", StackingClassifier([("rf", rf()), ("knn", KNeighborsClassifier(15))], final_estimator=LogisticRegression(), cv=5)),
]
V = json.loads((root / "analysis" / "verified_results.json").read_text())
ids = {"Logistic (baseline)": ("logreg", "Logistic regression (your first model)"), "Logistic L2 (Ridge)": ("logreg", "Logistic L2 (ridge penalty)"), "Logistic L1 (Lasso)": ("logreg", "Logistic L1 (lasso penalty)"),
       "Logistic (Lasso-selected)": ("logreg", "Logistic on lasso-selected features"), "Linear SVM": ("svm-linear", "Linear SVM"), "Random Forest": ("rf", "Random Forest (your final model)")}
out = [dict(key="lazy", g="Baseline", n="Always “no default”", tn=int((y_te == 0).sum()), fp=0, fn=int((y_te == 1).sum()), tp=0, src="Computed from the test labels. Not in your notebook.")]
for i, m in enumerate(V["models"]):
    t = m["test"]; out.append(dict(key=f"nb{i}", g="In your notebook", m=ids[m["model"]][0], n=ids[m["model"]][1], tn=t["tn"], fp=t["fp"], fn=t["fn"], tp=t["tp"],
        src="From the 17 Dec 2026 re-run of your notebook." + (" Matches cell 93: accuracy 0.8157, recall 0.3474." if m["model"] == "Random Forest" else " Your notebook shows this model's test results only as charts.")))
stamp = f"{datetime.date.today().isoformat()}, scikit-learn {sklearn.__version__}"
for mid, name, est in NEW:
    t0 = time.time(); pipe = Pipeline([("prep", prep()), ("model", est)]).fit(X_tr, y_tr)
    tn, fp, fn, tp = confusion_matrix(y_te, pipe.predict(X_te)).ravel()
    out.append(dict(key=mid, g="Other classifiers (not in your notebook)", m=mid, n=name, tn=int(tn), fp=int(fp), fn=int(fn), tp=int(tp),
        src=f"Trained by analysis/inspectors.py on {stamp}, same split and preprocessing as your notebook, settings not tuned. Not part of your original project."))
    print(f"{name:42s} acc {(tn+tp)/6000:.4f} recall {tp/(tp+fn):.4f} ({time.time()-t0:.0f}s)", flush=True)
(root / "data" / "inspectors.js").write_text("/* Generated by analysis/inspectors.py. Do not edit by hand. */\nwindow.MLDATA_INSPECTORS=" + json.dumps(out, ensure_ascii=False) + ";\n")
print("wrote data/inspectors.js with", len(out), "inspectors")
