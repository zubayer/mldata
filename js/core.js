/* Shared registry. Data files push into these arrays; app.js and tests read them. Works in a browser and in Node. */
(function (g) {
  g.MLDATA = {
    lessons: [],   // academy + project lessons
    models: [],    // model and method pages
    cases: [],     // project case studies
    gloss: [],     // [term, definition, lessonId]
    cover: [],     // [family, topic, route]
    labs: {},      // id -> {title, family, make(container)}
    caseResults: {}, codeStatus: {}, credit: null,
    concepts: [],  // atomic micro-lessons (children of lessons)
    tracks: [],    // skill tracks: ordered lists of module ids
    sqlFx: {},     // SQL practice databases: {name: {a: visible setup, b: hidden setup, about}}
    variants: {},  // generators of fresh numeric questions for review
    notebooks: [], exStatus: {},
    /* Constructors used by data/concepts-*.js. Exercise kinds: code, bug, sql, mc, num, out, order, match. */
    cx: {
      C: o => { (typeof window !== "undefined" ? window : globalThis).MLDATA.concepts.push(o); },
      code: (p, s, sol, t, h) => ({ k: "code", p, s, sol, t, h }),
      bug: (p, s, sol, t, h) => ({ k: "bug", p, s, sol, t, h }),
      sql: (p, db, s, sol, h, ord) => ({ k: "sql", p, db, s, sol, h, ord: !!ord }),
      mc: (q, o, a, w, h, fig) => (fig ? { k: "mc", q, o, a, w, h, fig } : { k: "mc", q, o, a, w, h }),
      num: (q, n, tol, w, h, g) => ({ k: "num", q, n, tol, w, h, g }),
      out: (q, code, ans, w, h) => ({ k: "out", q, code, ans, w, h }),
      ord: (q, items, w, h) => ({ k: "order", q, items, w, h }),
      mat: (q, pairs, w, h) => ({ k: "match", q, pairs, w, h })
    },
    /* Code templates for model pages. {IMP} and {EST} are filled from the model entry. */
    tpl: {
      clf: "from sklearn.datasets import make_classification\nfrom sklearn.model_selection import train_test_split, StratifiedKFold, cross_val_score\nfrom sklearn.dummy import DummyClassifier\nfrom sklearn.metrics import roc_auc_score, average_precision_score, recall_score, precision_score\n{IMP}\n\nX, y = make_classification(n_samples=600, n_features=8, n_informative=4, weights=[0.8], random_state=0)\nX_tr, X_te, y_tr, y_te = train_test_split(X, y, stratify=y, random_state=0)      # one fixed split for every model page\ncv = StratifiedKFold(5, shuffle=True, random_state=0)\n\ndef scores(m):      # works for models with predict_proba or decision_function\n    m.fit(X_tr, y_tr)\n    return m.predict_proba(X_te)[:, 1] if hasattr(m, 'predict_proba') else m.decision_function(X_te)\n\nmodel = {EST}\nfor name, m in (('dummy baseline', DummyClassifier(strategy='prior')), ('this model', model)):\n    cv_auc = cross_val_score(m, X_tr, y_tr, cv=cv, scoring='roc_auc')          # training data only\n    s = scores(m); pred = m.predict(X_te)\n    print(f'{name:15s} CV AUC {cv_auc.mean():.3f} +/- {cv_auc.std():.3f} | test AUC {roc_auc_score(y_te, s):.3f} | PR AUC {average_precision_score(y_te, s):.3f} | recall {recall_score(y_te, pred):.3f} | precision {precision_score(y_te, pred, zero_division=0):.3f}')",
      reg: "from sklearn.datasets import make_regression\nfrom sklearn.model_selection import train_test_split, KFold, cross_val_score\nfrom sklearn.dummy import DummyRegressor\nfrom sklearn.metrics import mean_absolute_error, r2_score\n{IMP}\n\nX, y = make_regression(n_samples=500, n_features=6, n_informative=4, noise=15, random_state=0)\ny = y - y.min() + 1   # keep the target positive so count and quantile models also apply\nX_tr, X_te, y_tr, y_te = train_test_split(X, y, random_state=0)      # one fixed split for every model page\ncv = KFold(5, shuffle=True, random_state=0)\n\nmodel = {EST}\nfor name, m in (('median baseline', DummyRegressor(strategy='median')), ('this model', model)):\n    cv_mae = -cross_val_score(m, X_tr, y_tr, cv=cv, scoring='neg_mean_absolute_error')      # training data only\n    p = m.fit(X_tr, y_tr).predict(X_te)\n    print(f'{name:15s} CV MAE {cv_mae.mean():.2f} +/- {cv_mae.std():.2f} | test MAE {mean_absolute_error(y_te, p):.2f} | test R2 {r2_score(y_te, p):.3f}')",
      clu: "from sklearn.datasets import make_blobs\nfrom sklearn.preprocessing import StandardScaler\nfrom sklearn.metrics import silhouette_score\n{IMP}\n\nX, _ = make_blobs(n_samples=400, centers=3, cluster_std=1.0, random_state=0)\nX = StandardScaler().fit_transform(X)\nlabels = {EST}.fit_predict(X)\nk = len(set(labels) - {-1})\nprint('clusters found:', k)\nif k > 1: print('silhouette:', round(silhouette_score(X, labels), 3))",
      dr: "from sklearn.datasets import load_digits\nfrom sklearn.preprocessing import StandardScaler\n{IMP}\n\nX, y = load_digits(return_X_y=True)\nX = StandardScaler().fit_transform(X)[:500]\nZ = {EST}.fit_transform(X)\nprint('shape before:', X.shape, 'after:', Z.shape)",
      ano: "import numpy as np\n{IMP}\n\nrng = np.random.default_rng(0)\nX = np.vstack([rng.normal(0, 1, (300, 2)), rng.uniform(-6, 6, (12, 2))])   # 12 injected anomalies at the end\nflag = {EST}.fit_predict(X)      # -1 = anomaly, 1 = normal\nprint('flagged:', int((flag == -1).sum()), '| injected anomalies caught:', int((flag[-12:] == -1).sum()), 'of 12')"
    }
  };
})(typeof window !== "undefined" ? window : globalThis);
