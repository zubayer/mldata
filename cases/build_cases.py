"""Build and score the nine case studies. All data is SEEDED SYNTHETIC, generated in this file.
Run:  python cases/build_cases.py        -> rewrites data/cases-results.js
Every number shown on a case page comes from this script. To use real data, replace a make_* block with a loader
that returns the same columns, and rerun."""
import json, datetime, pathlib, warnings
import numpy as np, pandas as pd, sklearn
from sklearn.cluster import KMeans
from sklearn.decomposition import PCA
from sklearn.dummy import DummyClassifier, DummyRegressor
from sklearn.ensemble import HistGradientBoostingClassifier, HistGradientBoostingRegressor, IsolationForest, RandomForestClassifier
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LinearRegression, LogisticRegression
from sklearn.metrics import (average_precision_score, confusion_matrix, f1_score, mean_absolute_error, mean_squared_error,
                             recall_score, silhouette_score)
from sklearn.model_selection import GroupKFold, StratifiedKFold, cross_val_predict, cross_val_score, train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
warnings.filterwarnings("ignore")
R = {}
r3 = lambda v: round(float(v), 3)


def maintenance():
    rng = np.random.default_rng(10); n_m, days = 60, 120
    machine = np.repeat(np.arange(n_m), days); age = rng.uniform(0, 1, n_m)[machine]; quirk = rng.normal(0, 1, n_m)[machine]
    vib = 2 + 1.5 * age + 0.6 * quirk + rng.normal(0, 0.4, len(machine)); temp = 60 + 8 * age + rng.normal(0, 3, len(machine))
    p = 1 / (1 + np.exp(-(1.8 * (vib - 3.2) + 0.08 * (temp - 66) - 3.6))); y = (rng.random(len(machine)) < p).astype(int)
    X = np.column_stack([vib, temp, quirk + rng.normal(0, 0.05, len(machine))])   # third column nearly identifies the machine
    rf = RandomForestClassifier(200, min_samples_leaf=5, random_state=0)
    ap_rand = cross_val_score(rf, X, y, cv=StratifiedKFold(5, shuffle=True, random_state=0), scoring="average_precision").mean()
    oof = cross_val_predict(rf, X, y, cv=GroupKFold(5), groups=machine, method="predict_proba")[:, 1]
    ap_grp = average_precision_score(y, oof)
    # Threshold choice and final check are kept apart: 48 machines for training and validation, 12 machines never touched until the end.
    c_fn, c_fp = 8000, 300; dev = machine < 48; test = ~dev
    oof_dev = cross_val_predict(rf, X[dev], y[dev], cv=GroupKFold(5), groups=machine[dev], method="predict_proba")[:, 1]
    cost = lambda yy, pp, t: int(((pp < t) & (yy == 1)).sum() * c_fn + ((pp >= t) & (yy == 0)).sum() * c_fp)
    grid = np.round(np.arange(0.02, 0.6, 0.02), 2); best = min(grid, key=lambda t: cost(y[dev], oof_dev, t))
    p_test = rf.fit(X[dev], y[dev]).predict_proba(X[test])[:, 1]
    tn, fp, fn, tp = confusion_matrix(y[test], p_test >= best).ravel()
    day = np.tile(np.arange(days), n_m)[test]; cap = 2; hit = flagged = 0          # capacity: the crew can check 2 machines a day
    for d in range(days):
        idx = np.where(day == d)[0]; top = idx[np.argsort(-p_test[idx])[:cap]]; flagged += len(top); hit += int(y[test][top].sum())
    R["maintenance"] = dict(head=["Measure", "Value"], rows=[["Machine-days", len(y)], ["Failure share", r3(y.mean())], ["Do-nothing accuracy", r3(1 - y.mean())],
        ["PR AUC, random row split", r3(ap_rand)], ["PR AUC, whole machines held out", r3(ap_grp)], ["No-skill PR AUC", r3(y.mean())],
        ["Threshold chosen on validation (48 machines, out-of-fold; miss 8,000 : false alarm 300)", float(best)],
        ["Validation cost at that threshold", cost(y[dev], oof_dev, best)],
        ["Independent test (12 machines never used): failures caught / missed", f"{tp} / {fn}"], ["Independent test: false alarms", int(fp)],
        ["Independent test: PR AUC", r3(average_precision_score(y[test], p_test))],
        ["Independent test: total cost", cost(y[test], p_test, best)], ["Independent test: cost of never alerting", int(y[test].sum() * c_fn)],
        [f"With capacity for {cap} checks a day on the test machines: failures caught / checks made", f"{hit} / {flagged}"], ["Failures on the test machines", int(y[test].sum())]],
        bars=[["random row split", r3(ap_rand)], ["machines held out", r3(ap_grp)], ["no skill", r3(y.mean())]], barNote="PR AUC under two validation designs.",
        note="Random forest. The random split looks better because the model recognizes machines it has already seen. The threshold is chosen on validation machines only and then applied once to 12 machines the model never saw. The data are simulated: each row is a machine-day with a same-day failure flag, so no warning lead time is modeled; a real project must label failures some days ahead so that maintenance can be scheduled. Costs and the capacity of 2 checks a day are assumptions.")


def defects():
    rng = np.random.default_rng(11); n = 4000
    temp = rng.normal(210, 6, n); pressure = rng.normal(80, 5, n); speed = rng.normal(30, 3, n); humid = rng.normal(45, 8, n)
    z = 0.25 * (temp - 214) + 0.004 * (temp - 210) * (pressure - 80) + 0.3 * np.maximum(speed - 32, 0) - 2.6
    y = (rng.random(n) < 1 / (1 + np.exp(-z))).astype(int); X = np.column_stack([temp, pressure, speed, humid])
    X_tr, X_te, y_tr, y_te = train_test_split(X, y, stratify=y, random_state=0)
    rows = [["Lots", n], ["Defect share", r3(y.mean())], ["Dummy accuracy (test)", r3(DummyClassifier().fit(X_tr, y_tr).score(X_te, y_te))]]
    models = {"Logistic regression": make_pipeline(StandardScaler(), LogisticRegression(max_iter=1000)), "Hist gradient boosting": HistGradientBoostingClassifier(max_iter=150, random_state=0)}
    cvs = {}
    for name, m in models.items():
        cvs[name] = cross_val_score(m, X_tr, y_tr, cv=5, scoring="average_precision").mean(); rows.append([f"{name}: CV PR AUC", r3(cvs[name])])
    winner = max(cvs, key=cvs.get); rows.append(["Selected by CV", winner])
    m = models[winner].fit(X_tr, y_tr); p = m.predict_proba(X_te)[:, 1]; rows.append(["Selected model: test PR AUC", r3(average_precision_score(y_te, p))])
    for t in (0.5, 0.15):
        tn, fp, fn, tp = confusion_matrix(y_te, p >= t).ravel(); rows.append([f"Test, threshold {t}: TP / FP / FN / TN", f"{tp} / {fp} / {fn} / {tn}"])
        rows.append([f"Test, threshold {t}: recall, precision", f"{r3(tp / (tp + fn))}, {r3(tp / max(tp + fp, 1))}"])
    R["defects"] = dict(head=["Measure", "Value"], rows=rows, note="Threshold 0.15 was picked for illustration; in practice choose it from costs on training-fold predictions. Model selected by CV, test used once.")


def cycle_time():
    rng = np.random.default_rng(12); n = 1500
    weight = rng.uniform(100, 600, n); holes = rng.integers(0, 12, n); material = rng.integers(0, 3, n); operator_exp = rng.uniform(0, 10, n)
    y = 20 + 0.05 * weight + 2.2 * holes + np.array([0, 6, 11])[material] - 0.8 * operator_exp + 0.004 * weight * (material == 2) + rng.normal(0, 3 + 0.004 * weight, n)
    X = pd.DataFrame({"weight_g": weight, "holes": holes, "mat_1": material == 1, "mat_2": material == 2, "operator_years": operator_exp}).astype(float)
    X_tr, X_te, y_tr, y_te = train_test_split(X, y, random_state=0); rows = []
    for name, m in [("Predict the mean", DummyRegressor()), ("Linear regression", LinearRegression()), ("Hist gradient boosting", HistGradientBoostingRegressor(random_state=0))]:
        p = m.fit(X_tr, y_tr).predict(X_te); rows.append([name, r3(mean_absolute_error(y_te, p)), r3(np.sqrt(mean_squared_error(y_te, p)))])
    lin = LinearRegression().fit(X_tr, y_tr); res = y_te - lin.predict(X_te); heavy = X_te["weight_g"] > 400
    R["cycle"] = dict(head=["Model", "Test MAE (s)", "Test RMSE (s)"], rows=rows,
        bars=[["residual SD, parts up to 400 g", r3(res[~heavy].std())], ["residual SD, parts over 400 g", r3(res[heavy].std())]], unit=" s", barNote="Linear model residual spread by part weight.",
        note=f"1,500 jobs. Linear coefficients: {dict(zip(X.columns, lin.coef_.round(3)))}. Residual spread grows with weight, so a single plus-or-minus figure understates risk for heavy parts.")


def forecast():
    rng = np.random.default_rng(13); t = np.arange(96)
    y = pd.Series(500 + 3 * t + 80 * np.sin(2 * np.pi * (t - 2) / 12) + rng.normal(0, 25, 96), index=pd.date_range("2019-01-01", periods=96, freq="MS"))
    from statsmodels.tsa.holtwinters import ExponentialSmoothing
    err = {"naive": [], "seasonal-naive": [], "Holt-Winters": [], "boosted trees on lags": []}
    df = pd.DataFrame({"y": y, "lag12": y.shift(12), "lag13": y.shift(13), "lag24": y.shift(24), "month": y.index.month}); df["target"] = df["y"] - df["lag12"]
    for origin in range(72, 96):                                    # walk forward: one-step-ahead forecasts for the last 24 months
        tr = y.iloc[:origin]; actual = y.iloc[origin]
        err["naive"].append(abs(actual - tr.iloc[-1])); err["seasonal-naive"].append(abs(actual - tr.iloc[-12]))
        err["Holt-Winters"].append(abs(actual - ExponentialSmoothing(tr, trend="add", seasonal="add", seasonal_periods=12).fit().forecast(1).iloc[0]))
        d = df.iloc[24:origin]; gb = HistGradientBoostingRegressor(max_iter=80, random_state=0).fit(d[["lag12", "lag13", "lag24", "month"]], d["target"])
        err["boosted trees on lags"].append(abs(actual - (gb.predict(df.iloc[[origin]][["lag12", "lag13", "lag24", "month"]])[0] + df["lag12"].iloc[origin])))
    mae = {k: float(np.mean(v)) for k, v in err.items()}; sn = mae["seasonal-naive"]
    R["forecast"] = dict(head=["Method", "Walk-forward MAE (units)", "MASE vs seasonal-naive"], rows=[[k, r3(v), r3(v / sn)] for k, v in mae.items()],
        bars=[[k, r3(v)] for k, v in mae.items()], unit=" units", barNote="One-step-ahead MAE over the last 24 months.",
        note="96 months of synthetic demand with trend and yearly season. Every forecast uses only earlier months. Safety stock for a 1-month lead time at about 95% service would be roughly 1.65 x the forecast-error SD.")


def patterns():
    rng = np.random.default_rng(14)
    modes = [([40, 1.0, 55], 300), ([75, 2.2, 70], 250), ([95, 3.6, 88], 150)]
    X = np.vstack([rng.normal(c, [5, 0.25, 4], (n, 3)) for c, n in modes]); true = np.repeat([0, 1, 2], [300, 250, 150])
    extra = np.column_stack([X[:, 0] * 0.9 + rng.normal(0, 2, 700), X[:, 1] * 10 + rng.normal(0, 1, 700), X[:, 2] + rng.normal(0, 2, 700)]); X = np.hstack([X, extra])
    anomalies = rng.normal([40, 3.8, 90, 36, 38, 90], 2, (14, 6)); X = np.vstack([X, anomalies])      # low load but high vibration and temperature
    Z = StandardScaler().fit_transform(X); sil = {k: silhouette_score(Z[:700], KMeans(k, n_init=10, random_state=0).fit_predict(Z[:700])) for k in (2, 3, 4, 5)}
    pca = PCA().fit(Z); iso = IsolationForest(contamination=0.02, random_state=0).fit(Z); flag = iso.predict(Z) == -1
    R["patterns"] = dict(head=["Measure", "Value"], rows=[[f"Silhouette, k={k}", r3(v)] for k, v in sil.items()] + [["PCA variance explained by 2 components", r3(pca.explained_variance_ratio_[:2].sum())],
        ["Isolation Forest alerts", int(flag.sum())], ["Injected anomalies caught", f"{int(flag[-14:].sum())} of 14"], ["False alerts", int(flag[:700].sum())]],
        bars=[[f"k={k}", r3(v)] for k, v in sil.items()], barNote="Silhouette by number of clusters.",
        note="714 machine-hours, 6 sensors driven by 3 operating modes, plus 14 injected anomalies (low load with high vibration). The true modes are known only because the data is synthetic.")


def text():
    rng = np.random.default_rng(15)
    vocab = {"mechanical": "bearing shaft vibration noisy worn coupling belt alignment gearbox grinding".split(), "electrical": "motor trip breaker fuse sensor wiring short drive fault overload".split(),
             "hydraulic": "oil leak seal hose pressure pump cylinder valve drip fluid".split(), "quality": "label misprint scratch dent reject dimension out tolerance burr color".split()}
    common = "the machine line operator reported checked replaced again during shift after start stopped and on at".split()
    docs, labels = [], []
    for cls, words in vocab.items():
        for _ in range(150):
            other = rng.choice([w for c, ws in vocab.items() if c != cls for w in ws], rng.integers(0, 3))
            docs.append(" ".join(rng.permutation(np.concatenate([rng.choice(words, rng.integers(2, 5)), rng.choice(common, rng.integers(4, 9)), other])))); labels.append(cls)
    labels = np.array(labels); flip = rng.random(len(labels)) < 0.08; labels[flip] = rng.choice(list(vocab), flip.sum())     # 8% label noise
    X_tr, X_te, y_tr, y_te = train_test_split(docs, labels, stratify=labels, random_state=0)
    pipe = make_pipeline(TfidfVectorizer(ngram_range=(1, 2)), LogisticRegression(max_iter=2000)).fit(X_tr, y_tr); pred = pipe.predict(X_te)
    kw = np.array([max(vocab, key=lambda c: sum(w in d.split() for w in vocab[c])) for d in X_te])
    R["text"] = dict(head=["Measure", "Value"], rows=[["Reports", len(docs)], ["Classes", 4], ["Most-frequent-class accuracy", r3(max(np.mean(y_te == c) for c in vocab))],
        ["Keyword-count rule: macro-F1", r3(f1_score(y_te, kw, average="macro"))], ["TF-IDF + logistic regression: macro-F1", r3(f1_score(y_te, pred, average="macro"))],
        ["Per-class recall", ", ".join(f"{c} {r3(recall_score(y_te == c, pred == c))}" for c in vocab)]],
        note="600 template-generated reports with shared filler words, cross-class terms and 8% deliberately wrong labels, so no method can reach 1.0. The keyword rule is given the true vocabulary, which a real project would not have.")


def images():
    rng = np.random.default_rng(16)
    def part(defect):
        img = rng.normal(0.5, 0.06, (16, 16))
        if defect:
            r, c, L = rng.integers(2, 12), rng.integers(2, 10), rng.integers(4, 7)
            for k in range(L): img[min(r + k // 2, 15), min(c + k, 15)] += rng.uniform(0.12, 0.3)
        return img
    y = (rng.random(2400) < 0.1).astype(int); imgs = np.array([part(d) for d in y]); X = imgs.reshape(len(y), -1)
    feat = np.column_stack([imgs.max(axis=(1, 2)), np.abs(np.diff(imgs, axis=2)).max(axis=(1, 2)), imgs.std(axis=(1, 2))])   # three hand-made features
    X_tr, X_te, f_tr, f_te, y_tr, y_te = train_test_split(X, feat, y, stratify=y, random_state=0); rows = [["Images (16x16)", len(y)], ["Defect share", r3(y.mean())]]
    for name, a, b, m in [("Logistic on 256 raw pixels", X_tr, X_te, LogisticRegression(max_iter=3000, class_weight="balanced")), ("Logistic on 3 hand-made features", f_tr, f_te, make_pipeline(StandardScaler(), LogisticRegression(class_weight="balanced")))]:
        p = m.fit(a, y_tr).predict_proba(b)[:, 1]; thr = np.quantile(p[y_te == 0], 0.98)                       # threshold that rejects 2% of good parts
        rows.append([f"{name}: PR AUC", r3(average_precision_score(y_te, p))]); rows.append([f"{name}: defect recall at 2% false rejects", r3(((p > thr) & (y_te == 1)).sum() / y_te.sum())])
    R["images"] = dict(head=["Measure", "Value"], rows=rows, note="Synthetic grey parts with a faint scratch on 10%. The scratch moves around, so single pixels carry little signal while position-free features (brightest pixel, strongest edge) do. A CNN learns such position-free features itself; no CNN is trained here.")


def reliability():
    rng = np.random.default_rng(17); n = 300
    life = 1200 * rng.weibull(2.2, n); end = rng.uniform(600, 1500, n)                 # units entered service at different times, so follow-up differs
    obs = np.minimum(life, end); failed = life <= end; S, km = 1.0, []
    for t in np.sort(obs[failed]): S *= 1 - 1 / (obs >= t).sum(); km.append((t, S))
    q = lambda s: next((t for t, v in km if v <= s), float("nan")); true_q = lambda s: 1200 * (-np.log(s)) ** (1 / 2.2)
    R["reliability"] = dict(head=["Measure", "Value"], rows=[["Units", n], ["Failed / still running (censored)", f"{int(failed.sum())} / {int((~failed).sum())}"],
        ["Mean life of failed units only (h)", round(float(obs[failed].mean()))], ["Kaplan-Meier B10 life (10% failed), h", round(q(0.9))], ["True B10 life, h", round(float(true_q(0.9)))],
        ["Kaplan-Meier median life, h", round(q(0.5))], ["True median life, h", round(float(true_q(0.5)))], ["True mean life, h", round(float(1200 * 0.8856))]],
        note="Synthetic Weibull lifetimes (shape 2.2, scale 1,200 h) with staggered follow-up. The failed-only mean is far below the true mean because long-lived units are the ones still running.")


def doe():
    rng = np.random.default_rng(18)
    def yield_pct(temp, time, noise=True): return 70 + 6 * temp - 3 * time + 4 * temp * time - 5 * temp ** 2 + (rng.normal(0, 0.8) if noise else 0)   # coded units, optimum inside the range
    hist_t = rng.normal(0, 0.5, 300); hist_time = -0.8 * hist_t + rng.normal(0, 0.2, 300)          # operators shorten time when they raise temperature
    hist_y = np.array([yield_pct(a, b) for a, b in zip(hist_t, hist_time)])
    slope_hist = np.polyfit(hist_t, hist_y, 1)[0]
    runs = [(a, b) for a in (-1, 1) for b in (-1, 1)] * 2; ys = np.array([yield_pct(a, b) for a, b in runs]); A = np.array([r[0] for r in runs]); B = np.array([r[1] for r in runs])
    eA, eB, eAB = ys[A == 1].mean() - ys[A == -1].mean(), ys[B == 1].mean() - ys[B == -1].mean(), ys[A * B == 1].mean() - ys[A * B == -1].mean()
    grid = np.linspace(-1, 1, 41); best = max(((a, b) for a in grid for b in grid), key=lambda p: yield_pct(p[0], p[1], False))
    R["doe"] = dict(head=["Measure", "Value"], rows=[["Historical data: yield change per coded unit of temperature (regression slope)", r3(slope_hist)],
        ["2x2 factorial, 2 replicates: main effect of temperature (low to high)", r3(eA)], ["Main effect of time", r3(eB)], ["Temperature x time interaction", r3(eAB)],
        ["True effects in the generator (temp, time, interaction)", "12, -6, 8"], ["Best setting on the true surface (coded temp, time)", f"{best[0]:.2f}, {best[1]:.2f}"],
        ["Yield there vs. at the best factorial corner", f"{r3(yield_pct(best[0], best[1], False))} vs {r3(max(yield_pct(a, b, False) for a in (-1, 1) for b in (-1, 1)))}"]],
        bars=[["temperature", r3(eA)], ["time", r3(eB)], ["interaction", r3(eAB)]], barNote="Estimated effects from the 8-run experiment (yield points).",
        note="Coded units: -1 = low setting, +1 = high. In the historical data time moved with temperature, so the regression slope mixes the two. The experiment separates them. A two-level design cannot see the curvature that puts the optimum between the corners; that needs center or axial points.")


if __name__ == "__main__":
    for fn in (maintenance, defects, cycle_time, forecast, patterns, text, images, reliability, doe): fn(); print("built", fn.__name__)
    stamp = f"cases/build_cases.py, {datetime.date.today().isoformat()}, scikit-learn {sklearn.__version__}, seeded synthetic data"
    for v in R.values(): v["note"] = v["note"] + " Built by " + stamp + "."
    out = pathlib.Path(__file__).resolve().parent.parent / "data" / "cases-results.js"
    out.write_text("/* Generated by cases/build_cases.py. Do not edit by hand. */\nMLDATA.caseResults=" + json.dumps(R, default=lambda o: o.item() if hasattr(o, "item") else str(o)) + ";\n")
    print("wrote", out)
