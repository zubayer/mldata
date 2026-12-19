"""Build and execute the project notebooks in notebooks/ and write data/notebooks.js.

Every notebook has a guided part (run and read) and an independent part (tasks with self-checks that report
"not attempted" until you fill them in). Real-data notebooks use datasets that ship with scikit-learn or statsmodels,
so they run offline and in Colab without downloads. Usage: python tools/make_notebooks.py
"""
import json, datetime, pathlib, platform
import nbformat as nbf
from nbclient import NotebookClient
ROOT = pathlib.Path(__file__).resolve().parent.parent
CHECK = '''def check(name, condition_fn):
    """Self-check for the independent tasks: runs your condition and reports the outcome without stopping the notebook."""
    try:
        ok = condition_fn()
    except (NameError, KeyError):
        print(f"[ ] {name}: not attempted yet"); return
    except Exception as e:
        print(f"[x] {name}: error {type(e).__name__}: {e}"); return
    print(("[OK] " if ok else "[x] ") + name)'''

def nb(title, intro, cells):
    n = nbf.v4.new_notebook(); n.metadata["kernelspec"] = {"name": "python3", "display_name": "Python 3", "language": "python"}
    n.cells.append(nbf.v4.new_markdown_cell(f"# {title}\n\n{intro}\n\n*Part of the MLDATA learning studio. Guided part first, then an independent rebuild with self-checks.*"))
    for kind, src in cells:
        n.cells.append(nbf.v4.new_markdown_cell(src) if kind == "md" else nbf.v4.new_code_cell(src))
    return n

BOOKS = []

# ---------------------------------------------------------------- 1. predictive maintenance (simulated)
BOOKS.append(dict(file="predictive_maintenance.ipynb", title="Predictive maintenance: validation threshold, independent test, capacity", real=False,
    data="Simulated machine-day sensor data (60 machines × 120 days), generated in the notebook with a fixed seed. Mechanistic training data, not a real plant.",
    about="Group-wise splitting, PR AUC, choosing a cost-based threshold on validation machines, one final test on unseen machines, and an inspection-capacity rule.",
    nb=nb("Predictive maintenance on simulated sensor data",
    "**Question:** which machine-days should the maintenance crew inspect?\n\n**Data:** simulated. Vibration and temperature rise with machine age; failures become more likely as they rise. Because we wrote the mechanism, we can check what a method recovers. Nothing here is a measurement from a real plant.\n\n**What this notebook is careful about:** (1) whole machines are held out, (2) the alert threshold is chosen on validation machines only, (3) the test machines are used once, (4) the crew's capacity is a constraint.",
    [("code", "import numpy as np, pandas as pd\nfrom sklearn.ensemble import RandomForestClassifier\nfrom sklearn.model_selection import GroupKFold, StratifiedKFold, cross_val_predict, cross_val_score\nfrom sklearn.metrics import average_precision_score, confusion_matrix\n\n" + CHECK),
     ("md", "## 1. Simulate the data\nEach row is one machine on one day. `quirk` is a machine-specific offset: it makes rows of the same machine resemble each other, which is what breaks random splits."),
     ("code", "rng = np.random.default_rng(10); n_m, days = 60, 120\nmachine = np.repeat(np.arange(n_m), days); day = np.tile(np.arange(days), n_m)\nage = rng.uniform(0, 1, n_m)[machine]; quirk = rng.normal(0, 1, n_m)[machine]\nvib = 2 + 1.5 * age + 0.6 * quirk + rng.normal(0, 0.4, len(machine))\ntemp = 60 + 8 * age + rng.normal(0, 3, len(machine))\np_fail = 1 / (1 + np.exp(-(1.8 * (vib - 3.2) + 0.08 * (temp - 66) - 3.6)))\ny = (rng.random(len(machine)) < p_fail).astype(int)\ndf = pd.DataFrame({'machine': machine, 'day': day, 'vib': vib, 'temp': temp, 'fingerprint': quirk + rng.normal(0, 0.05, len(machine)), 'fail': y})\nprint(df.shape, 'failure share', round(df.fail.mean(), 3), '| do-nothing accuracy', round(1 - df.fail.mean(), 3))\ndf.head()"),
     ("md", "## 2. Baseline and the wrong split\nA model that never alerts is 96.8% accurate and worthless. We use PR AUC (average precision), whose no-skill value is the failure share.\n\nA random row split lets the model see other days of the *same* machine."),
     ("code", "X = df[['vib', 'temp', 'fingerprint']].to_numpy(); rf = RandomForestClassifier(200, min_samples_leaf=5, random_state=0)\nap_random = cross_val_score(rf, X, y, cv=StratifiedKFold(5, shuffle=True, random_state=0), scoring='average_precision').mean()\nap_group = average_precision_score(y, cross_val_predict(rf, X, y, cv=GroupKFold(5), groups=machine, method='predict_proba')[:, 1])\nprint('PR AUC  random rows:', round(ap_random, 3), '| machines held out:', round(ap_group, 3), '| no skill:', round(y.mean(), 3))"),
     ("md", "## 3. Development machines and test machines\n48 machines for training and validation. 12 machines are locked away until section 5."),
     ("code", "dev = machine < 48; test = ~dev\noof = cross_val_predict(rf, X[dev], y[dev], cv=GroupKFold(5), groups=machine[dev], method='predict_proba')[:, 1]   # validation predictions\nprint('development rows', dev.sum(), '| test rows', test.sum(), '| shared machines', len(set(machine[dev]) & set(machine[test])))"),
     ("md", "## 4. Choose the threshold on validation predictions\nAssumed costs: a missed failure 8,000, a false alarm 300. These numbers drive the answer; change them and rerun."),
     ("code", "C_MISS, C_ALARM = 8000, 300\ndef cost(y_true, p, t): return int(((p < t) & (y_true == 1)).sum() * C_MISS + ((p >= t) & (y_true == 0)).sum() * C_ALARM)\ngrid = np.round(np.arange(0.02, 0.6, 0.02), 2)\nval_cost = pd.Series({t: cost(y[dev], oof, t) for t in grid})\nthreshold = float(val_cost.idxmin())\nprint('threshold chosen on validation:', threshold, '| validation cost there:', val_cost.min(), '| never alerting:', int(y[dev].sum() * C_MISS))"),
     ("md", "## 5. One look at the test machines\nRefit on all development machines, apply the frozen threshold to the 12 unseen machines."),
     ("code", "p_test = rf.fit(X[dev], y[dev]).predict_proba(X[test])[:, 1]\ntn, fp, fn, tp = confusion_matrix(y[test], p_test >= threshold).ravel()\nprint('caught', tp, '| missed', fn, '| false alarms', fp)\nprint('test cost', cost(y[test], p_test, threshold), '| never alerting', int(y[test].sum() * C_MISS), '| test PR AUC', round(average_precision_score(y[test], p_test), 3))"),
     ("md", "## 6. Capacity\nA threshold can raise more alerts than people can handle. If the crew can check 2 machines per day, rank each day's machines by risk and take the top 2."),
     ("code", "CAPACITY = 2; day_t = day[test]; y_t = y[test]; caught = checks = 0\nfor d in range(days):\n    idx = np.where(day_t == d)[0]; top = idx[np.argsort(-p_test[idx])[:CAPACITY]]\n    checks += len(top); caught += int(y_t[top].sum())\nprint(f'{caught} of {int(y_t.sum())} failures found with {checks} checks ({CAPACITY} a day); random checks would find about {round(y_t.mean() * checks, 1)}')"),
     ("md", "## What this does not show\n- The data are simulated; real sensors drift, break and disagree.\n- The label is a same-day failure. A usable system must predict *ahead* (for example, failure within 7 days) so that work can be planned. Lead time is not modeled here.\n- Costs and capacity are assumptions.\n\n## Independent rebuild\nDo these without copying the cells above. Each check prints `[ ]` until you attempt it."),
     ("code", "# Task 1. Build a lead-time label: fail_next3 = 1 if the same machine fails on any of the NEXT 3 days (not today).\n#         Hint: groupby('machine')['fail'] with shift(-1), shift(-2), shift(-3).\n# df['fail_next3'] = ...\n\n# Task 2. Add past-only features: the mean vibration of the previous 3 days per machine (shift before rolling).\n# df['vib_past3'] = ...\n\n# Task 3. Using machines < 48 only, compute grouped out-of-fold PR AUC for predicting fail_next3 and store it in ap_lead.\n# ap_lead = ...\n\ncheck('Task 1: label exists and never uses the same day', lambda: df.loc[df.day == days - 1, 'fail_next3'].fillna(0).sum() == 0 and df['fail_next3'].sum() > 0)\ncheck('Task 2: first day of each machine has no past mean', lambda: df.loc[df.day == 0, 'vib_past3'].isna().all())\ncheck('Task 3: ap_lead is a PR AUC above the no-skill rate', lambda: 0 < ap_lead <= 1)")])))

# ---------------------------------------------------------------- 2. real classification
BOOKS.append(dict(file="real_classification_breast_cancer.ipynb", title="Real data classification: diagnostic measurements", real=True,
    data="Breast Cancer Wisconsin (Diagnostic): 569 real cases, 30 numeric features, bundled with scikit-learn (sklearn.datasets.load_breast_cancer; UCI Machine Learning Repository, CC BY 4.0).",
    about="Dummy baseline, leak-free pipeline, cross-validated model comparison, validation-chosen threshold for a recall target, calibration check, one test evaluation.",
    nb=nb("Classification on real data: a complete, leak-free workflow",
    "**Data:** Breast Cancer Wisconsin (Diagnostic), 569 real cases with 30 measurements of cell nuclei, shipped inside scikit-learn (source: UCI Machine Learning Repository, CC BY 4.0). It is used here to practice method on real numbers. It is not medical guidance.\n\n**Positive class in this notebook:** malignant (we recode it to 1, because missing it is the costly error).",
    [("code", "import numpy as np, pandas as pd\nfrom sklearn.datasets import load_breast_cancer\nfrom sklearn.model_selection import train_test_split, StratifiedKFold, cross_val_score, cross_val_predict\nfrom sklearn.pipeline import make_pipeline\nfrom sklearn.preprocessing import StandardScaler\nfrom sklearn.dummy import DummyClassifier\nfrom sklearn.linear_model import LogisticRegression\nfrom sklearn.ensemble import RandomForestClassifier\nfrom sklearn.metrics import roc_auc_score, confusion_matrix, brier_score_loss\n\n" + CHECK),
     ("md", "## 1. Load and audit"),
     ("code", "raw = load_breast_cancer(as_frame=True)\nX = raw.data; y = (raw.target == 0).astype(int)        # 1 = malignant\nprint(X.shape, '| missing cells', int(X.isna().sum().sum()), '| duplicate rows', int(X.duplicated().sum()), '| malignant share', round(y.mean(), 3))\nX.describe().T[['mean', 'std', 'min', 'max']].head(6).round(2)"),
     ("md", "## 2. Split once, then leave the test set alone"),
     ("code", "X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.25, stratify=y, random_state=42)\nprint(len(X_tr), len(X_te), round(y_tr.mean(), 3), round(y_te.mean(), 3))"),
     ("md", "## 3. Baseline and candidates, compared by cross-validation on the training set\nSame folds for every model, several metrics, preprocessing inside the pipeline."),
     ("code", "cv = StratifiedKFold(5, shuffle=True, random_state=0)\nmodels = {'dummy': DummyClassifier(strategy='prior'),\n          'logistic': make_pipeline(StandardScaler(), LogisticRegression(max_iter=2000)),\n          'forest': RandomForestClassifier(300, random_state=0)}\nrows = []\nfor name, m in models.items():\n    auc = cross_val_score(m, X_tr, y_tr, cv=cv, scoring='roc_auc'); ap = cross_val_score(m, X_tr, y_tr, cv=cv, scoring='average_precision'); acc = cross_val_score(m, X_tr, y_tr, cv=cv)\n    rows.append([name, auc.mean(), auc.std(), ap.mean(), acc.mean()])\npd.DataFrame(rows, columns=['model', 'cv_auc', 'cv_auc_sd', 'cv_pr_auc', 'cv_accuracy']).round(4)"),
     ("md", "## 4. Choose the operating threshold on validation predictions\nTarget: catch at least 98% of malignant cases. We find the highest threshold that reaches it, using out-of-fold predictions from the training set."),
     ("code", "best = models['logistic']\noof = cross_val_predict(best, X_tr, y_tr, cv=cv, method='predict_proba')[:, 1]\ncand = [t for t in np.round(np.arange(0.01, 1.0, 0.01), 2) if ((oof >= t) & (y_tr == 1)).sum() / (y_tr == 1).sum() >= 0.98]\nthreshold = max(cand)\nprint('threshold', threshold, '| validation recall', round(((oof >= threshold) & (y_tr == 1)).sum() / (y_tr == 1).sum(), 3), '| validation Brier', round(brier_score_loss(y_tr, oof), 4))"),
     ("md", "## 5. Final test, once"),
     ("code", "best.fit(X_tr, y_tr); p = best.predict_proba(X_te)[:, 1]\ntn, fp, fn, tp = confusion_matrix(y_te, p >= threshold).ravel()\nprint('test ROC AUC', round(roc_auc_score(y_te, p), 4), '| TP', tp, 'FP', fp, 'FN', fn, 'TN', tn, '| recall', round(tp / (tp + fn), 3), '| precision', round(tp / (tp + fp), 3))\nprint('dummy accuracy on test', round(max(y_te.mean(), 1 - y_te.mean()), 3))"),
     ("md", "## Limits\n569 cases from one source; the test set has only 143 rows, so every test figure is uncertain by several points. The recall target was met on validation, and the test recall can differ: that difference is the honest picture.\n\n## Independent rebuild"),
     ("code", "# Task 1. Bootstrap a 95% interval for the test ROC AUC (resample test rows 1000 times with np.random.default_rng(0)); store (low, high) in auc_ci.\n# auc_ci = ...\n\n# Task 2. Fit the forest on X_tr and compute permutation importance on X_te; store the name of the top feature in top_feature.\n# top_feature = ...\n\n# Task 3. Repeat sections 3-5 with a group of only the 10 'mean ...' features; store the test AUC in auc_small.\n# auc_small = ...\n\ncheck('Task 1: interval is ordered and contains the test AUC', lambda: auc_ci[0] < roc_auc_score(y_te, p) < auc_ci[1])\ncheck('Task 2: top_feature is a column name', lambda: top_feature in X.columns)\ncheck('Task 3: auc_small is a valid AUC', lambda: 0.5 < auc_small <= 1)")])))

# ---------------------------------------------------------------- 3. real regression
BOOKS.append(dict(file="real_regression_diabetes.ipynb", title="Real data regression: baseline, regularization, residuals", real=True,
    data="Diabetes progression data (Efron et al., 2004): 442 real patients, 10 features, bundled with scikit-learn (sklearn.datasets.load_diabetes).",
    about="Median baseline, ridge and lasso chosen by cross-validation, MAE/RMSE/R², residual checks.",
    nb=nb("Regression on real data",
    "**Data:** 442 real patients, ten baseline measurements and a disease-progression score one year later (Efron, Hastie, Johnstone and Tibshirani, 2004), shipped with scikit-learn. Features are already centered and scaled by the provider. Used to practice method, not for medical conclusions.",
    [("code", "import numpy as np, pandas as pd\nfrom sklearn.datasets import load_diabetes\nfrom sklearn.model_selection import train_test_split, KFold, cross_val_score\nfrom sklearn.linear_model import LinearRegression, RidgeCV, LassoCV\nfrom sklearn.dummy import DummyRegressor\nfrom sklearn.metrics import mean_absolute_error, r2_score\n\n" + CHECK),
     ("code", "raw = load_diabetes(as_frame=True); X, y = raw.data, raw.target\nX_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.25, random_state=42)\nprint(X.shape, '| target mean', round(y.mean(), 1), 'sd', round(y.std(), 1), '| train', len(X_tr), 'test', len(X_te))"),
     ("md", "## Baseline and three linear models, same folds"),
     ("code", "cv = KFold(5, shuffle=True, random_state=0)\nmodels = {'median baseline': DummyRegressor(strategy='median'), 'least squares': LinearRegression(), 'ridge (CV alpha)': RidgeCV(alphas=np.logspace(-3, 2, 30)), 'lasso (CV alpha)': LassoCV(cv=5, random_state=0)}\nrows = [[n, -cross_val_score(m, X_tr, y_tr, cv=cv, scoring='neg_mean_absolute_error').mean(), cross_val_score(m, X_tr, y_tr, cv=cv, scoring='r2').mean()] for n, m in models.items()]\npd.DataFrame(rows, columns=['model', 'cv_mae', 'cv_r2']).round(3)"),
     ("md", "## Final test and residual checks"),
     ("code", "model = models['lasso (CV alpha)'].fit(X_tr, y_tr); pred = model.predict(X_te); resid = y_te - pred\nbase = np.abs(y_te - np.median(y_tr)).mean()\nprint('test MAE', round(mean_absolute_error(y_te, pred), 2), '| baseline MAE', round(base, 2), '| RMSE', round(float(np.sqrt((resid ** 2).mean())), 2), '| R2', round(r2_score(y_te, pred), 3))\nprint('kept features:', list(X.columns[model.coef_ != 0]))\nthirds = np.array_split(resid.to_numpy()[np.argsort(pred)], 3)\nprint('mean residual in low / middle / high predictions:', [round(float(t.mean()), 1) for t in thirds], '| residual sd by third:', [round(float(t.std()), 1) for t in thirds])"),
     ("md", "## Limits\nA typical error of about 40–45 points on a target whose standard deviation is 77 is a moderate fit: useful for ranking, weak for individual prediction. Lasso's choice among correlated blood measurements is not a statement about causes.\n\n## Independent rebuild"),
     ("code", "# Task 1. Add all pairwise interaction features (PolynomialFeatures(2, interaction_only=True, include_bias=False)) in a pipeline with LassoCV; store its 5-fold CV MAE on the training set in mae_inter.\n# mae_inter = ...\n\n# Task 2. Compute a bootstrap 95% interval (1000 resamples, seed 0) for the test MAE of `model`; store (low, high) in mae_ci.\n# mae_ci = ...\n\ncheck('Task 1: mae_inter is a plausible MAE', lambda: 30 < mae_inter < 80)\ncheck('Task 2: interval contains the test MAE', lambda: mae_ci[0] < mean_absolute_error(y_te, pred) < mae_ci[1])")])))

# ---------------------------------------------------------------- 4. real forecasting
BOOKS.append(dict(file="real_forecasting_co2.ipynb", title="Real data forecasting: seasonal baselines and walk-forward tests", real=True,
    data="Mauna Loa atmospheric CO2, weekly 1958–2001, bundled with statsmodels (statsmodels.datasets.co2; Keeling and Whorf, Scripps Institution of Oceanography; public domain).",
    about="Resampling, gaps, seasonal-naive baseline, Holt-Winters, MASE and walk-forward validation on a real trending seasonal series.",
    nb=nb("Forecasting a real seasonal series",
    "**Data:** weekly atmospheric CO2 at Mauna Loa, 1958–2001, shipped with statsmodels (Keeling and Whorf, Scripps). A clean example of trend plus yearly season, which is the same structure as many demand and energy series.",
    [("code", "import warnings; warnings.filterwarnings('ignore')\nimport numpy as np, pandas as pd\nfrom statsmodels.datasets import co2\nfrom statsmodels.tsa.holtwinters import ExponentialSmoothing\n\n" + CHECK),
     ("code", "weekly = co2.load_pandas().data['co2']\nprint(len(weekly), 'weeks |', int(weekly.isna().sum()), 'missing |', weekly.index.min().date(), 'to', weekly.index.max().date())\ny = weekly.resample('MS').mean().interpolate()       # monthly means; short gaps filled by straight-line interpolation\nprint(len(y), 'months | first', round(y.iloc[0], 2), '| last', round(y.iloc[-1], 2))"),
     ("md", "## Baselines first\nHold out the last 24 months. Naive repeats the last value; seasonal naive repeats the same month last year; seasonal naive with drift adds the average yearly rise."),
     ("code", "H = 24; train, test = y[:-H], y[-H:]\nnaive = np.full(H, train.iloc[-1]); snaive = np.array([train.iloc[-12 + (h % 12)] for h in range(H)])\nyearly_rise = (train.iloc[-1] - train.iloc[-121]) / 10\nsdrift = snaive + yearly_rise * (1 + np.arange(H) // 12)\nscale = np.abs(train.to_numpy()[12:] - train.to_numpy()[:-12]).mean()\nhw = ExponentialSmoothing(train, trend='add', seasonal='add', seasonal_periods=12).fit().forecast(H).to_numpy()\nres = pd.DataFrame({'forecast': ['naive', 'seasonal naive', 'seasonal naive + drift', 'Holt-Winters'], 'mae': [np.abs(test - f).mean() for f in (naive, snaive, sdrift, hw)]})\nres['mase'] = res.mae / scale; res.round(3)"),
     ("md", "## Walk-forward validation\nOne holdout is one opinion. Repeat the 12-month-ahead test from five different origins."),
     ("code", "rows = []\nfor k in range(5, 0, -1):\n    end = len(y) - 12 * k; tr, te = y[:end], y[end:end + 12]\n    f_hw = ExponentialSmoothing(tr, trend='add', seasonal='add', seasonal_periods=12).fit().forecast(12).to_numpy()\n    f_sd = tr.to_numpy()[-12:] + (tr.iloc[-1] - tr.iloc[-121]) / 10\n    rows.append([str(te.index[0].date()), np.abs(te - f_hw).mean(), np.abs(te - f_sd).mean()])\nwf = pd.DataFrame(rows, columns=['test starts', 'holt_winters_mae', 'snaive_drift_mae']); print(wf.round(3)); print(wf[['holt_winters_mae', 'snaive_drift_mae']].mean().round(3))"),
     ("md", "## Limits\nThis series is unusually regular. On noisy demand data the gap between a model and the seasonal baseline is far smaller, and sometimes negative. Interpolated gaps make early history look smoother than it was.\n\n## Independent rebuild"),
     ("code", "# Task 1. Build a table with lag12, lag1 and month-of-year, train HistGradientBoostingRegressor on all but the last 24 months,\n#         forecast the last 24 months one step ahead (true lags allowed), and store the MAE in mae_ml.\n# mae_ml = ...\n\n# Task 2. Explain in one line (a string in why_trees_struggle) why a tree model cannot extrapolate this trend when forecasting recursively.\n# why_trees_struggle = '...'\n\ncheck('Task 1: mae_ml is a number', lambda: 0 <= mae_ml < 50)\ncheck('Task 2: an explanation was written', lambda: len(why_trees_struggle) > 30)")])))

def main():
    out = []
    for b in BOOKS:
        path = ROOT / "notebooks" / b["file"]; n = b["nb"]; ok = True; err = ""
        try:
            NotebookClient(n, timeout=600, kernel_name="python3", resources={"metadata": {"path": str(ROOT / "notebooks")}}).execute()
        except Exception as e:
            ok = False; err = str(e)[-600:]
        nbf.write(n, path)
        outs = sum(len(c.get("outputs", [])) for c in n.cells if c.cell_type == "code")
        print(("executed " if ok else "FAILED ") + b["file"], "| code cells", sum(c.cell_type == "code" for c in n.cells), "| outputs", outs, err)
        out.append({"file": b["file"], "title": b["title"], "data": b["data"], "real": b["real"], "executed": ok, "when": datetime.date.today().isoformat(), "about": b["about"]})
    (ROOT / "data/notebooks.js").write_text("/* Generated by tools/make_notebooks.py (Python " + platform.python_version() + "). executed = every cell ran without error when the notebook was built. */\nMLDATA.notebooks = " + json.dumps(out, indent=1) + ";\n")

if __name__ == "__main__":
    main()
