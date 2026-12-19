/* Concept lessons 5: clustering, PCA and anomalies (m24, m25), forecasting (m26), deep learning (x01, x02), text (x03), vision (x04),
   specialized methods (x05, x06), explainability (x07), industrial analytics (m28), deployment (m29), portfolio (m30).
   Deep-learning lessons compute everything in NumPy so they run in the browser; framework code (PyTorch/Keras) is on the model pages. */
(function () {
  const { C, code, bug, mc, num, out, ord, mat } = MLDATA.cx;

  /* ---------- unsupervised ---------- */
  C({ id: "un-kmeans", m: "m24", ms: ["kmeans"], t: "k-means by hand", goal: "run the assign-and-update loop of k-means and compute inertia.", min: 9,
    pre: ["k-means alternates two steps. Which pair?", ["Assign each point to its nearest center; move each center to the mean of its points", "Split and merge clusters", "Fit a tree; prune it", "Sort points; cut in k pieces"], 0, "Assign, update, repeat until the assignments stop changing."],
    idea: "**Clustering** groups rows without any labels.\n**k-means**: pick k starting centers. **Assign** every point to its nearest center. **Update** each center to the mean of its points. Repeat until nothing moves.\nIt minimizes **inertia**: the sum of squared distances from points to their own center.\nYou must choose k (elbow plot of inertia, silhouette score, and above all usefulness). Scale features first. Results depend on the starting centers, so use several starts (`n_init`).\nIt assumes roughly round, similar-sized groups.",
    trace: "points 1, 2, 3, 10, 11, 12      start centers 1 and 2\nassign: {1} | {2, 3, 10, 11, 12}      update: 1.0 | 7.6\nassign: {1, 2, 3} | {10, 11, 12}      update: 2.0 | 11.0\nassign: unchanged -> stop\ninertia = (1 + 0 + 1) + (1 + 0 + 1) = 4",
    code: `import numpy as np
from sklearn.cluster import KMeans
x = np.array([1.0, 2, 3, 10, 11, 12]); c = np.array([1.0, 2.0])
for step in range(3):
    lab = np.abs(x[:, None] - c[None, :]).argmin(axis=1)
    c = np.array([x[lab == j].mean() for j in range(2)])
    print(step + 1, lab, c.round(2))
km = KMeans(n_clusters=2, n_init=10, random_state=0).fit(x.reshape(-1, 1))
print(sorted(km.cluster_centers_.ravel().round(2)), km.inertia_)`,
    lines: [["np.abs(x[:, None] - c[None, :]).argmin(axis=1)", "distance from every point to every center; keep the nearest center's number"], ["x[lab == j].mean()", "the new center: mean of the points assigned to it"]],
    ex: [code("Write kmeans_step(X, centers): for 2-D arrays X (n × d) and centers (k × d) return (labels, new_centers) after one assign-and-update step. Assume no cluster ends up empty.", `import numpy as np

def kmeans_step(X, centers):
    ...

X = np.array([[1.0, 1], [2, 1], [1, 2], [9, 9], [10, 9], [9, 10]])
print(kmeans_step(X, np.array([[0.0, 0], [5, 5]])))`, `import numpy as np

def kmeans_step(X, centers):
    d = ((X[:, None, :] - centers[None, :, :]) ** 2).sum(axis=2)
    labels = d.argmin(axis=1)
    new = np.array([X[labels == j].mean(axis=0) for j in range(len(centers))])
    return labels, new

X = np.array([[1.0, 1], [2, 1], [1, 2], [9, 9], [10, 9], [9, 10]])
print(kmeans_step(X, np.array([[0.0, 0], [5, 5]])))`, [["labels are [0, 0, 0, 1, 1, 1]", "list(kmeans_step(X, np.array([[0.0, 0], [5, 5]]))[0]) == [0, 0, 0, 1, 1, 1]"], ["new centers are the two group means", "np.allclose(kmeans_step(X, np.array([[0.0, 0], [5, 5]]))[1], [[4/3, 4/3], [28/3, 28/3]])"], ["a second step from those centers changes nothing", "(lambda a: np.allclose(kmeans_step(X, a[1])[1], a[1]))(kmeans_step(X, np.array([[0.0, 0], [5, 5]])))"]], ["Squared distances with X[:, None, :] - centers[None, :, :], summed over axis=2.", "argmin(axis=1) gives labels; mean(axis=0) per label gives centers."]),
      num("What is the Euclidean distance between (2, 1) and (8, 9)?", 10, 0.01, "√(36 + 64).", "Square the differences, add, take the root.", "dist")],
    avoid: "Do not use k-means on elongated or nested shapes, on unscaled features, or to 'discover' groups without checking that they are stable and useful.",
    xfer: "Open the k-means lab and start the centers in a bad place. Does it recover?" });

  C({ id: "un-choose", m: "m24", ms: ["dbscan", "hier", "gmm"], t: "How many clusters, and which method", goal: "compute a silhouette score and match a clustering method to the shape of the data.", min: 8,
    pre: ["Inertia always decreases as k increases. So choosing the k with the lowest inertia gives:", ["k = number of points, which is useless", "the right answer", "k = 2", "k = 1"], 0, "Every point alone in its own cluster has inertia 0. You look for the elbow where the improvement flattens, or use silhouette."],
    idea: "**Silhouette** of a point = (b − a) / max(a, b), where a = mean distance to its own cluster's points and b = mean distance to the nearest other cluster. Near 1: well placed; near 0: on a border; negative: probably in the wrong cluster. Average it to score a clustering.\nMethods:\n**k-means**: round groups, you choose k. **Hierarchical**: builds a tree of merges you can cut at any level; good for small data. **DBSCAN**: finds dense regions of any shape and labels sparse points as noise (−1); you choose a radius `eps` and `min_samples`. **Gaussian mixture**: soft, elliptical clusters with membership probabilities.\nNo score proves clusters are real. Check stability across resamples and whether the groups mean something to the people who run the process.",
    code: `import numpy as np
from sklearn.cluster import KMeans, DBSCAN
from sklearn.datasets import make_blobs, make_moons
from sklearn.metrics import silhouette_score
X, _ = make_blobs(n_samples=300, centers=3, cluster_std=0.8, random_state=0)
for k in (2, 3, 4, 6):
    km = KMeans(k, n_init=10, random_state=0).fit(X)
    print(k, round(km.inertia_), round(silhouette_score(X, km.labels_), 3))
M, _ = make_moons(300, noise=0.06, random_state=0)
print(len(set(DBSCAN(eps=0.2, min_samples=5).fit_predict(M)) - {-1}), round(silhouette_score(M, KMeans(2, n_init=10, random_state=0).fit_predict(M)), 3))`,
    lines: [["silhouette_score(X, labels)", "mean silhouette over all points"], ["DBSCAN(eps=0.2, min_samples=5)", "finds the two moon shapes that k-means cuts through"]],
    ex: [code("Write silhouette_point(i, X, labels): the silhouette of point i for a 1-D array X and labels, using absolute differences as distance. a excludes the point itself.", `import numpy as np

def silhouette_point(i, X, labels):
    ...

X = np.array([1.0, 2, 3, 10, 11, 12]); labels = np.array([0, 0, 0, 1, 1, 1])
print(silhouette_point(0, X, labels))`, `import numpy as np

def silhouette_point(i, X, labels):
    d = np.abs(X - X[i])
    own = (labels == labels[i]); own[i] = False
    a = d[own].mean()
    b = min(d[labels == c].mean() for c in set(labels.tolist()) if c != labels[i])
    return float((b - a) / max(a, b))

X = np.array([1.0, 2, 3, 10, 11, 12]); labels = np.array([0, 0, 0, 1, 1, 1])
print(silhouette_point(0, X, labels))`, [["point 0: a = 1.5, b = 10, silhouette 0.85", "abs(silhouette_point(0, X, labels) - 0.85) < 1e-12"], ["matches scikit-learn's mean silhouette", "abs(np.mean([silhouette_point(i, X, labels) for i in range(6)]) - __import__('sklearn.metrics').metrics.silhouette_score(X.reshape(-1, 1), labels)) < 1e-9"], ["a misplaced point gets a negative value", "silhouette_point(2, X, np.array([0, 0, 1, 1, 1, 1])) < 0"]], ["a: mean distance to other points with the same label (exclude i).", "b: the smallest mean distance to any other cluster."]),
      mat("Match the situation to a method.", [["two crescent-shaped groups plus scattered noise", "DBSCAN"], ["round groups, large dataset, k known", "k-means"], ["need a tree of nested groups for 200 products", "hierarchical clustering"], ["need membership probabilities for overlapping groups", "Gaussian mixture"]])],
    avoid: "Do not report clusters as findings unless they survive a different random seed, a resample of the data and a sanity check by someone who knows the process.",
    xfer: "Cluster the downtime-reasons case and name each cluster in plain words." });

  C({ id: "un-pca", m: "m25", ms: ["pca"], t: "PCA: principal components by hand", goal: "compute principal components from a covariance matrix and read explained variance.", min: 9,
    pre: ["Ten sensors on one machine mostly rise and fall together. How many numbers are really needed to describe its state, roughly?", ["Far fewer than ten", "Exactly ten", "Twenty", "Zero"], 0, "Correlated measurements repeat the same information. PCA finds the few directions that carry most of the variation."],
    idea: "**Principal component analysis** rotates the axes so that the first new axis (PC1) points along the direction of greatest variance, PC2 along the greatest remaining variance at right angles to PC1, and so on.\nRecipe: standardize the features → compute the covariance matrix → find its **eigenvectors** (the directions) and **eigenvalues** (the variance along each).\n**Explained variance ratio** = eigenvalue / sum of eigenvalues. Keep enough components to reach, say, 90%.\nUses: compression, noise reduction, plotting high-dimensional data, decorrelating features. Components are mixtures of features, so they are harder to interpret. Fit PCA on training data only.",
    trace: "two standardized features with correlation 0.8\ncovariance = [[1, 0.8], [0.8, 1]]\neigenvalues: 1.8 and 0.2\neigenvectors: (0.707, 0.707) and (-0.707, 0.707)\nPC1 explains 1.8 / 2.0 = 90%    -> one number captures most of the two",
    code: `import numpy as np
from sklearn.decomposition import PCA
rng = np.random.default_rng(0)
load = rng.normal(0, 1, 500)
X = np.column_stack([load + rng.normal(0, 0.3, 500), 2 * load + rng.normal(0, 0.5, 500), rng.normal(0, 1, 500)])
Z = (X - X.mean(axis=0)) / X.std(axis=0)
vals, vecs = np.linalg.eigh(np.cov(Z.T))
order = np.argsort(vals)[::-1]
print((vals[order] / vals.sum()).round(3))
print(PCA().fit(Z).explained_variance_ratio_.round(3))`,
    lines: [["np.cov(Z.T)", "covariance matrix of the columns"], ["np.linalg.eigh(...)", "eigenvalues and eigenvectors of a symmetric matrix, smallest first"], ["np.argsort(vals)[::-1]", "reorder from largest variance to smallest"]],
    ex: [code("Write pca_fit(X): standardize the columns (population SD), compute the covariance matrix with np.cov(Z.T), and return (ratios, components): explained variance ratios sorted from largest to smallest, and the matching eigenvectors as rows.", `import numpy as np

def pca_fit(X):
    ...

rng = np.random.default_rng(1)
t = rng.normal(0, 1, 300)
X = np.column_stack([t, t + rng.normal(0, 0.1, 300), rng.normal(0, 1, 300)])
print(pca_fit(X)[0].round(3))`, `import numpy as np

def pca_fit(X):
    Z = (X - X.mean(axis=0)) / X.std(axis=0)
    vals, vecs = np.linalg.eigh(np.cov(Z.T))
    order = np.argsort(vals)[::-1]
    return vals[order] / vals.sum(), vecs[:, order].T

rng = np.random.default_rng(1)
t = rng.normal(0, 1, 300)
X = np.column_stack([t, t + rng.normal(0, 0.1, 300), rng.normal(0, 1, 300)])
print(pca_fit(X)[0].round(3))`, [["ratios sum to 1 and are sorted", "(lambda r: abs(r.sum() - 1) < 1e-9 and r[0] >= r[1] >= r[2])(pca_fit(X)[0])"], ["matches scikit-learn's explained variance ratio", "np.allclose(pca_fit(X)[0], __import__('sklearn.decomposition').decomposition.PCA().fit((X - X.mean(axis=0)) / X.std(axis=0)).explained_variance_ratio_)"], ["the first component weights the two twin features equally and ignores the third", "(lambda c: abs(abs(c[0]) - abs(c[1])) < 0.05 and abs(c[2]) < 0.2)(pca_fit(X)[1][0])"]], ["vals, vecs = np.linalg.eigh(np.cov(Z.T))", "Sort descending; eigenvectors are the COLUMNS of vecs, so return vecs[:, order].T."]),
      mc("PCA is fitted on unscaled data where one feature is in grams (thousands) and the rest in metres. PC1 will mostly be:", ["the grams feature", "an even mix", "the smallest feature", "random"], 0, "PCA follows variance, and the largest numbers have the largest variance. Standardize first.", "Variance depends on units.")],
    avoid: "Do not use PCA when you need to explain the model in terms of original features, when the important structure is nonlinear, or when the target depends on a low-variance direction.",
    xfer: "Open the PCA lab and rotate the cloud until one axis carries almost all the spread." });

  C({ id: "un-anom", m: "m25", ms: ["iqr-z", "iforest"], t: "Anomaly detection and alert budgets", goal: "flag anomalies with a robust score and set the threshold from an alert budget.", min: 8,
    pre: ["You set an alarm at 3 standard deviations, with the mean and SD computed on data that includes the faults. The problem:", ["The faults inflate the SD and hide themselves", "Nothing", "The threshold is too low", "Means cannot be used"], 0, "Extreme points stretch the SD they are judged by. Robust statistics (median and MAD) or a clean baseline period avoid this masking."],
    idea: "**Anomaly detection** looks for rows that do not resemble the rest, usually with no labels.\n**Robust z-score**: (x − median) / (1.4826 × MAD), where MAD is the median absolute deviation. Extremes barely move the median or MAD.\n**Isolation forest**: random splits isolate odd points in few steps; works across many features.\n**Reconstruction error**: compress with PCA or an autoencoder; rows that reconstruct poorly are unusual.\nThe threshold is an **alert budget** decision: how many alarms can people investigate? Evaluate with whatever labels exist: precision of alerts and time-to-detection matter more than a score.",
    trace: "data: 10, 11, 9, 10, 12, 10, 48\nmean 15.7, SD 13.2     z(48) = 2.45   -> NOT flagged at 3 sigma (masked)\nmedian 10, MAD = median(|x - 10|) = median(0, 1, 1, 0, 2, 0, 38) = 1\nrobust z(48) = (48 - 10) / (1.4826 × 1) = 25.6  -> flagged",
    code: `import numpy as np
from sklearn.ensemble import IsolationForest
x = np.array([10.0, 11, 9, 10, 12, 10, 48])
z = (x - x.mean()) / x.std(ddof=1)
mad = np.median(np.abs(x - np.median(x)))
rz = (x - np.median(x)) / (1.4826 * mad)
print(z.round(2)[-1], rz.round(1)[-1])
rng = np.random.default_rng(0)
X = np.vstack([rng.normal(0, 1, (500, 2)), [[6, 6], [-5, 7]]])
print(np.where(IsolationForest(contamination=0.01, random_state=0).fit_predict(X) == -1)[0])`,
    lines: [["np.median(np.abs(x - np.median(x)))", "MAD: the median distance from the median"], ["1.4826 * mad", "scaled so that it matches the SD for normal data"], ["contamination=0.01", "the alert budget: flag the most unusual 1%"]],
    ex: [code("Write robust_flags(x, budget): compute robust z-scores and return the positions of the budget points with the largest |robust z|, sorted ascending by position.", `import numpy as np

def robust_flags(x, budget):
    ...

x = np.array([10.0, 11, 9, 10, 12, 10, 48, 10, -20, 11])
print(robust_flags(x, 2))`, `import numpy as np

def robust_flags(x, budget):
    med = np.median(x)
    mad = np.median(np.abs(x - med))
    rz = np.abs(x - med) / (1.4826 * mad)
    return sorted(np.argsort(rz)[::-1][:budget].tolist())

x = np.array([10.0, 11, 9, 10, 12, 10, 48, 10, -20, 11])
print(robust_flags(x, 2))`, [["a budget of 2 flags positions 6 and 8", "robust_flags(x, 2) == [6, 8]"], ["a budget of 1 flags position 6", "robust_flags(x, 1) == [6]"], ["a budget of 0 flags nothing", "robust_flags(x, 0) == []"]], ["rz = |x − median| / (1.4826 × MAD)", "np.argsort(rz)[::-1][:budget], then sort the positions."]),
      mc("Your team can investigate 5 alerts per week from 10,000 readings. The threshold should be set so that:", ["about 5 readings a week exceed it", "accuracy is maximal", "z = 3 exactly", "no alert is ever missed"], 0, "An alarm nobody has time to check is noise. Start from capacity, then measure how many of those alerts were real.", "What is the binding constraint?")],
    avoid: "Do not call a point an anomaly because a score is high without checking it against process knowledge, and do not estimate normal behavior from a period that contains the faults.",
    xfer: "Run the anomaly lab with a contaminated baseline, then a clean one, and compare what is caught." });

  /* ---------- forecasting ---------- */
  C({ id: "ts-base", m: "m26", ms: ["naive-fc"], t: "Forecast baselines and MASE", goal: "build naive and seasonal-naive forecasts and score a model against them.", min: 8,
    pre: ["Daily demand has a strong weekly pattern. The simplest sensible forecast for next Tuesday is:", ["last Tuesday's value", "yesterday's value", "the all-time mean", "zero"], 0, "The seasonal-naive forecast repeats the value from one season ago. Many elaborate models fail to beat it."],
    idea: "A **time series** is ordered in time; order carries information and the future must never inform the past.\n**Naive** forecast: the last observed value. **Seasonal naive**: the value one season ago (7 days, 12 months). **Drift**: last value plus the average historical change.\n**MAE** is in the series' units. **MASE** = model MAE / in-sample MAE of the naive (or seasonal-naive) forecast: below 1 means the model beats the baseline.\nAvoid MAPE when values can be near zero: it explodes.",
    trace: "series:  100  120  110  130 | actual next: 125\nnaive forecast: 130            error 5\ndrift: average change = (130 - 100) / 3 = 10  -> 140     error 15\nin-sample naive errors: |120-100|, |110-120|, |130-110| = 20, 10, 20   mean 16.67\na model with MAE 10 has MASE = 10 / 16.67 = 0.6",
    code: `import numpy as np
rng = np.random.default_rng(0)
t = np.arange(84); y = 200 + 0.5 * t + 30 * np.sin(2 * np.pi * t / 7) + rng.normal(0, 8, 84)
train, test = y[:70], y[70:]
naive = np.full(14, train[-1])
snaive = np.array([train[-7 + (h % 7)] for h in range(14)])
scale = np.abs(train[7:] - train[:-7]).mean()
for name, f in (("naive", naive), ("seasonal naive", snaive)):
    mae = np.abs(test - f).mean()
    print(name, round(mae, 1), round(mae / scale, 2))`,
    lines: [["train[-7 + (h % 7)]", "the value from the same weekday in the last observed week"], ["np.abs(train[7:] - train[:-7]).mean()", "in-sample error of the seasonal-naive method: the MASE scale"]],
    ex: [code("Write seasonal_naive(train, horizon, season): return an array of length horizon repeating the last season of train. Then mase(test, forecast, train, season) = MAE of the forecast divided by the mean |train[t] − train[t − season]|.", `import numpy as np

def seasonal_naive(train, horizon, season):
    ...

def mase(test, forecast, train, season):
    ...

train = np.array([10.0, 20, 30, 12, 22, 32, 14, 24, 34])
print(seasonal_naive(train, 5, 3), mase(np.array([16.0, 26, 36]), seasonal_naive(train, 3, 3), train, 3))`, `import numpy as np

def seasonal_naive(train, horizon, season):
    last = train[-season:]
    return np.array([last[h % season] for h in range(horizon)])

def mase(test, forecast, train, season):
    scale = np.abs(train[season:] - train[:-season]).mean()
    return float(np.abs(test - forecast).mean() / scale)

train = np.array([10.0, 20, 30, 12, 22, 32, 14, 24, 34])
print(seasonal_naive(train, 5, 3), mase(np.array([16.0, 26, 36]), seasonal_naive(train, 3, 3), train, 3))`, [["the forecast repeats 14, 24, 34, 14, 24", "list(seasonal_naive(train, 5, 3)) == [14, 24, 34, 14, 24]"], ["MASE of the seasonal-naive forecast here is 1.0", "abs(mase(np.array([16.0, 26, 36]), seasonal_naive(train, 3, 3), train, 3) - 1) < 1e-12"], ["a perfect forecast has MASE 0", "mase(np.array([16.0, 26, 36]), np.array([16.0, 26, 36]), train, 3) == 0"]], ["last = train[-season:]; index it with h % season.", "scale = np.abs(train[season:] - train[:-season]).mean()"]),
      mc("A forecasting model has MASE 1.15 against the seasonal-naive baseline. That means:", ["it is 15% worse than repeating last season", "it is 15% better", "its error is 1.15 units", "it is 115% accurate"], 0, "Above 1 means the baseline wins.", "Model error divided by baseline error.")],
    xfer: "Compute the seasonal-naive MAE for the demand case and compare with the case's model." });

  C({ id: "ts-smooth", m: "m26", ms: ["ets", "ma-smooth"], t: "Exponential smoothing", goal: "update a level with exponential smoothing and explain alpha.", min: 8,
    pre: ["In exponential smoothing with alpha = 0.9, the forecast:", ["follows the latest observation closely", "barely reacts to new data", "ignores the last value", "is the overall mean"], 0, "Alpha is the weight on the newest observation. High alpha reacts fast and passes noise through; low alpha is smooth and slow."],
    idea: "**Simple exponential smoothing** keeps one number, the **level**, and updates it each period:\nlevel = alpha × observation + (1 − alpha) × previous level.\nThe forecast for every future step is the current level. Older observations fade with weights alpha(1 − alpha)^k.\n**Holt** adds a trend component; **Holt–Winters** adds a seasonal one. Together they form the **ETS** family (error, trend, season).\nChoose alpha by minimizing one-step-ahead error on training data, then check on later data.",
    trace: "alpha = 0.3      start level = 100\nobserve 110: level = 0.3×110 + 0.7×100   = 103.0\nobserve 105: level = 0.3×105 + 0.7×103   = 103.6\nobserve 120: level = 0.3×120 + 0.7×103.6 = 108.52\nforecast for all future periods: 108.52",
    code: `import numpy as np
def ses(y, alpha):
    level = y[0]; fitted = []
    for obs in y:
        fitted.append(level)                 # forecast made BEFORE seeing obs
        level = alpha * obs + (1 - alpha) * level
    return np.array(fitted), level
rng = np.random.default_rng(0); y = 100 + np.cumsum(rng.normal(0, 2, 60)) + rng.normal(0, 5, 60)
for a in (0.1, 0.3, 0.9):
    f, last = ses(y, a)
    print(a, round(np.abs(y[1:] - f[1:]).mean(), 2), round(last, 1))`,
    lines: [["fitted.append(level)", "record the forecast before the observation is used: no peeking"], ["level = alpha * obs + (1 - alpha) * level", "the update"]],
    ex: [num("Level is 200, the new observation is 240 and alpha = 0.25. What is the new level?", 210, 0.01, "0.25 × 240 + 0.75 × 200.", "Weight the new value by alpha.", "ses"),
      code("Write best_alpha(y, alphas): for each alpha run simple exponential smoothing starting at level y[0] and compute the mean absolute one-step-ahead error over y[1:], where each forecast is the level before that observation is seen. Return the alpha with the lowest error.", `import numpy as np

def best_alpha(y, alphas):
    ...

print(best_alpha(np.array([10.0, 10, 10, 30, 30, 30, 30]), [0.1, 0.9]))`, `import numpy as np

def best_alpha(y, alphas):
    scores = {}
    for a in alphas:
        level, errs = y[0], []
        for obs in y[1:]:
            errs.append(abs(obs - level))
            level = a * obs + (1 - a) * level
        scores[a] = np.mean(errs)
    return min(scores, key=scores.get)

print(best_alpha(np.array([10.0, 10, 10, 30, 30, 30, 30]), [0.1, 0.9]))`, [["a level shift favors the fast alpha 0.9", "best_alpha(np.array([10.0, 10, 10, 30, 30, 30, 30]), [0.1, 0.9]) == 0.9"], ["pure noise around a constant favors the slow alpha 0.1", "best_alpha(np.array([10.0, 14, 6, 13, 7, 12, 8, 14, 6, 10]), [0.1, 0.9]) == 0.1"]], ["Record |obs − level| BEFORE updating the level.", "Return min(scores, key=scores.get)."])],
    avoid: "Do not use simple smoothing on a series with a clear trend or season (use Holt or Holt–Winters), and do not expect it to anticipate turning points.",
    xfer: "Open the forecasting lab and find the alpha that minimizes the error shown." });

  C({ id: "ts-cv", m: "m26", ms: ["tree-fc", "arima"], t: "Lag features and walk-forward validation", goal: "turn a series into a supervised table and validate it in time order.", min: 9,
    pre: ["You shuffle a daily series and run ordinary 5-fold cross-validation. Why is the score too good?", ["Training folds contain days after the validation days", "Shuffling adds data", "Folds are too small", "It is not too good"], 0, "The model interpolates between known neighbors on both sides. Real forecasting only has the past."],
    idea: "Any regressor can forecast once the series is a table: each row is a time, the features are **lags** (y at t−1, t−7), rolling statistics of the past, and calendar fields; the target is y at t.\nEvery feature must be computable at prediction time. Shift before rolling.\n**Walk-forward validation**: train on the past, test on the next block, move the origin forward, repeat (`TimeSeriesSplit`). Never shuffle.\nFor multi-step forecasts, either predict recursively (feeding predictions back in) or train one model per horizon.\n**ARIMA** models the same ideas statistically: autoregression on lags (AR), differencing to remove trend (I), and moving-average error terms (MA).",
    trace: "TimeSeriesSplit on 12 periods, 3 splits\nsplit 1: train 0-2   test 3-5\nsplit 2: train 0-5   test 6-8\nsplit 3: train 0-8   test 9-11\ntraining always ends before testing starts",
    code: `import numpy as np, pandas as pd
from sklearn.ensemble import HistGradientBoostingRegressor
from sklearn.model_selection import TimeSeriesSplit, KFold, cross_val_score
rng = np.random.default_rng(0); n = 400; t = np.arange(n)
y = pd.Series(200 + 0.3 * t + 25 * np.sin(2 * np.pi * t / 7) + np.cumsum(rng.normal(0, 3, n)))
df = pd.DataFrame({"lag1": y.shift(1), "lag7": y.shift(7), "past7_mean": y.shift(1).rolling(7).mean(), "dow": t % 7, "y": y}).dropna()
X, target = df.drop(columns="y"), df["y"]
m = HistGradientBoostingRegressor(random_state=0)
for name, cv in (("shuffled k-fold", KFold(5, shuffle=True, random_state=0)), ("walk-forward", TimeSeriesSplit(5))):
    print(name, round(-cross_val_score(m, X, target, cv=cv, scoring="neg_mean_absolute_error").mean(), 2))`,
    lines: [["y.shift(1).rolling(7).mean()", "mean of the previous seven days only"], [".dropna()", "the first rows have no history"], ["TimeSeriesSplit(5)", "five expanding-window splits in time order"]],
    ex: [code("Write make_lags(y, lags): for a pandas Series y return a DataFrame with a column 'lag<k>' for every k in lags plus the column 'y', with rows containing missing values removed.", `import pandas as pd

def make_lags(y, lags):
    ...

print(make_lags(pd.Series([10, 20, 30, 40, 50]), [1, 2]))`, `import pandas as pd

def make_lags(y, lags):
    df = pd.DataFrame({"lag" + str(k): y.shift(k) for k in lags})
    df["y"] = y
    return df.dropna()

print(make_lags(pd.Series([10, 20, 30, 40, 50]), [1, 2]))`, [["columns are lag1, lag2, y", "list(make_lags(pd.Series([10, 20, 30, 40, 50]), [1, 2]).columns) == ['lag1', 'lag2', 'y']"], ["three complete rows remain", "len(make_lags(pd.Series([10, 20, 30, 40, 50]), [1, 2])) == 3"], ["the first row is lag1 20, lag2 10, y 30", "make_lags(pd.Series([10, 20, 30, 40, 50]), [1, 2]).iloc[0].tolist() == [20, 10, 30]"]], ["y.shift(k) for each k", "Add y, then .dropna()."]),
      code("Write walk_forward(n, n_splits, test_size): return a list of (train_end, test_end) pairs for expanding-window validation where the last test block ends at n, each test block has test_size rows, and training uses rows [0, train_end).", `def walk_forward(n, n_splits, test_size):
    ...

print(walk_forward(12, 3, 3))`, `def walk_forward(n, n_splits, test_size):
    out = []
    for i in range(n_splits):
        test_end = n - (n_splits - 1 - i) * test_size
        out.append((test_end - test_size, test_end))
    return out

print(walk_forward(12, 3, 3))`, [["12 rows, 3 splits of 3: (3, 6), (6, 9), (9, 12)", "walk_forward(12, 3, 3) == [(3, 6), (6, 9), (9, 12)]"], ["100 rows, 2 splits of 10: (80, 90), (90, 100)", "walk_forward(100, 2, 10) == [(80, 90), (90, 100)]"]], ["The last test block ends at n; earlier ones end test_size sooner each.", "train_end = test_end − test_size"])],
    avoid: "Do not use lag-feature models with random splits, and do not build features from values that will not exist when the forecast is made.",
    xfer: "Add lag-7 and a past-7 mean to the demand case and compare walk-forward MAE with the seasonal-naive baseline." });

  /* ---------- deep learning ---------- */
  C({ id: "dl-neuron", m: "x01", ms: ["perceptron", "mlp"], t: "A neuron and a forward pass", goal: "compute the output of a small network by hand.", min: 9,
    pre: ["A network made only of linear layers, however many, can represent:", ["only a linear function", "any function", "only curves", "nothing"], 0, "A chain of linear steps collapses into one linear step. Nonlinear activation functions between layers are what give networks their power."],
    idea: "A **neuron** computes a weighted sum plus a bias, then applies an **activation function**: a = f(w·x + b).\n**ReLU**(z) = max(0, z) is the usual hidden activation; **sigmoid** squashes to (0, 1) for a binary output; **softmax** turns several scores into probabilities that sum to 1.\nA **layer** is many neurons side by side: A = f(X @ W + b). A **network** stacks layers; the **forward pass** pushes inputs through them in order.\nWith weights W of shape (inputs, units), a batch X of shape (n, inputs) gives (n, units).",
    trace: "x = [2, 1]\nhidden unit 1: w = [1, -1], b = 0    z = 2 - 1 = 1     ReLU -> 1\nhidden unit 2: w = [-1, 2], b = -1   z = -2 + 2 - 1 = -1  ReLU -> 0\noutput: w = [2, 3], b = -1           z = 2×1 + 3×0 - 1 = 1\nsigmoid(1) = 0.731",
    code: `import numpy as np
relu = lambda z: np.maximum(0, z)
sigmoid = lambda z: 1 / (1 + np.exp(-z))
x = np.array([[2.0, 1.0]])
W1 = np.array([[1.0, -1.0], [-1.0, 2.0]]); b1 = np.array([0.0, -1.0])     # columns = hidden units
W2 = np.array([[2.0], [3.0]]); b2 = np.array([-1.0])
h = relu(x @ W1 + b1)
print(h, sigmoid(h @ W2 + b2).round(3))
z = np.array([2.0, 1.0, 0.1]); print((np.exp(z) / np.exp(z).sum()).round(3))`,
    lines: [["x @ W1 + b1", "all hidden units at once: (1, 2) @ (2, 2) → (1, 2)"], ["np.exp(z) / np.exp(z).sum()", "softmax: positive scores normalized to sum to 1"]],
    ex: [code("Write forward(X, W1, b1, W2, b2): hidden = ReLU(X @ W1 + b1), output = sigmoid(hidden @ W2 + b2). Return (hidden, output).", `import numpy as np

def forward(X, W1, b1, W2, b2):
    ...

X = np.array([[2.0, 1.0], [0.0, 3.0]])
W1 = np.array([[1.0, -1.0], [-1.0, 2.0]]); b1 = np.array([0.0, -1.0])
W2 = np.array([[2.0], [3.0]]); b2 = np.array([-1.0])
print(forward(X, W1, b1, W2, b2))`, `import numpy as np

def forward(X, W1, b1, W2, b2):
    hidden = np.maximum(0, X @ W1 + b1)
    output = 1 / (1 + np.exp(-(hidden @ W2 + b2)))
    return hidden, output

X = np.array([[2.0, 1.0], [0.0, 3.0]])
W1 = np.array([[1.0, -1.0], [-1.0, 2.0]]); b1 = np.array([0.0, -1.0])
W2 = np.array([[2.0], [3.0]]); b2 = np.array([-1.0])
print(forward(X, W1, b1, W2, b2))`, [["hidden activations are [[1, 0], [0, 5]]", "np.allclose(forward(X, W1, b1, W2, b2)[0], [[1, 0], [0, 5]])"], ["outputs are sigmoid(1) and sigmoid(14)", "np.allclose(forward(X, W1, b1, W2, b2)[1].ravel(), [1 / (1 + np.exp(-1)), 1 / (1 + np.exp(-14))])"], ["output shape is (2, 1)", "forward(X, W1, b1, W2, b2)[1].shape == (2, 1)"]], ["np.maximum(0, X @ W1 + b1)", "1 / (1 + np.exp(-(hidden @ W2 + b2)))"]),
      num("A layer maps 20 inputs to 8 units. How many trainable numbers does it have (weights plus biases)?", 168, 0, "20 × 8 + 8.", "One weight per input per unit, plus one bias per unit.")],
    avoid: "Do not start with a neural network on a small table of clean numeric features: gradient-boosted trees or a linear model are usually as good, faster and easier to explain.",
    xfer: "Open the neural-network lab and set the hidden layer to one unit. What shape of boundary can it draw?" });

  C({ id: "dl-backprop", m: "x01", ms: ["mlp"], t: "Backpropagation and a training loop", goal: "compute gradients with the chain rule and train a tiny network in NumPy.", min: 12,
    pre: ["Backpropagation is:", ["the chain rule applied layer by layer from the output back to the input", "a way to initialize weights", "a kind of activation", "random search"], 0, "It computes how the loss changes with every weight by passing error signals backward through the network."],
    idea: "Training = repeat: **forward pass** → **loss** → **backward pass** (gradients) → **update**.\nFor a sigmoid output with log loss the error signal at the output is simply (p − y).\nGoing backward through a layer: gradient for its weights = (layer input)ᵀ @ (error signal); error signal for the layer below = (error signal @ Wᵀ) × derivative of the activation (for ReLU: 1 where the unit was active, else 0).\nOne pass over the data is an **epoch**; data is usually fed in **mini-batches**. Watch training and validation loss together: validation rising while training falls is overfitting.",
    trace: "one example, one weight:  p = sigmoid(w·x),  x = 2, w = 0.5, y = 1\nz = 1.0      p = 0.731      loss = -ln(0.731) = 0.313\ndLoss/dz = p - y = -0.269\ndLoss/dw = (p - y) × x = -0.538\nw <- 0.5 - 0.1 × (-0.538) = 0.554     (learning rate 0.1): p rises toward 1",
    code: `import numpy as np
rng = np.random.default_rng(0)
X = rng.uniform(-1, 1, (200, 2)); y = ((X[:, 0] * X[:, 1]) > 0).astype(float).reshape(-1, 1)     # XOR-like: not linearly separable
W1 = rng.normal(0, 1, (2, 8)); b1 = np.zeros(8); W2 = rng.normal(0, 1, (8, 1)); b2 = np.zeros(1); lr = 0.5
for epoch in range(2001):
    h = np.maximum(0, X @ W1 + b1); p = 1 / (1 + np.exp(-(h @ W2 + b2)))                    # forward
    d2 = (p - y) / len(X); d1 = (d2 @ W2.T) * (h > 0)                                        # backward
    W2 -= lr * h.T @ d2; b2 -= lr * d2.sum(0); W1 -= lr * X.T @ d1; b1 -= lr * d1.sum(0)     # update
    if epoch % 500 == 0:
        loss = -np.mean(y * np.log(p + 1e-12) + (1 - y) * np.log(1 - p + 1e-12))
        print(epoch, round(loss, 3), round(((p > 0.5) == y).mean(), 3))`,
    lines: [["d2 = (p - y) / len(X)", "error signal at the output, averaged over the batch"], ["(d2 @ W2.T) * (h > 0)", "send the error back through W2, then through ReLU's on/off gate"], ["W2 -= lr * h.T @ d2", "gradient = layer input transposed times error signal"]],
    ex: [code("Write grad_step(w, b, X, y, lr) for logistic regression (a network with no hidden layer): compute p = sigmoid(X @ w + b), the gradients Xᵀ(p − y)/n and mean(p − y), and return the updated (w, b).", `import numpy as np

def grad_step(w, b, X, y, lr):
    ...

X = np.array([[2.0], [-1.0]]); y = np.array([1.0, 0.0])
print(grad_step(np.array([0.5]), 0.0, X, y, 0.1))`, `import numpy as np

def grad_step(w, b, X, y, lr):
    p = 1 / (1 + np.exp(-(X @ w + b)))
    gw = X.T @ (p - y) / len(y)
    gb = (p - y).mean()
    return w - lr * gw, b - lr * gb

X = np.array([[2.0], [-1.0]]); y = np.array([1.0, 0.0])
print(grad_step(np.array([0.5]), 0.0, X, y, 0.1))`, [["one example: w goes from 0.5 to 0.5538", "abs(grad_step(np.array([0.5]), 0.0, np.array([[2.0]]), np.array([1.0]), 0.1)[0][0] - (0.5 + 0.1 * 2 * (1 - 1 / (1 + np.exp(-1))))) < 1e-12"], ["matches a numerical gradient on two examples", "(lambda f: abs((grad_step(np.array([0.5]), 0.0, X, y, 1.0)[0][0] - 0.5) + (f(0.5 + 1e-6) - f(0.5 - 1e-6)) / 2e-6) < 1e-6)(lambda w: -np.mean(y * np.log(1 / (1 + np.exp(-(X[:, 0] * w)))) + (1 - y) * np.log(1 - 1 / (1 + np.exp(-(X[:, 0] * w))))))"], ["200 steps separate the two examples", "(lambda r: r)((lambda w, b: all(((1 / (1 + np.exp(-(X @ w + b)))) > 0.5) == (y == 1)))(*__import__('functools').reduce(lambda s, _: grad_step(s[0], s[1], X, y, 0.5), range(200), (np.array([0.0]), 0.0))))"]], ["p = 1 / (1 + np.exp(-(X @ w + b)))", "gw = X.T @ (p - y) / len(y); gb = (p - y).mean()"]),
      ord("Order the steps of one training iteration.", ["Forward pass: compute predictions", "Compute the loss", "Backward pass: compute gradients", "Update the weights", "Check validation loss"], "Forward, loss, backward, update. Validation is checked between epochs to decide when to stop.")],
    avoid: "Do not train without a validation curve, with unscaled inputs, or with a learning rate chosen without trying one ten times smaller and larger.",
    xfer: "Change the learning rate in the sample to 5.0 and to 0.01 and describe each loss curve." });

  C({ id: "dl-conv", m: "x02", ms: ["cnn"], t: "Convolution and pooling by hand", goal: "slide a filter over a small image and compute the output size.", min: 9,
    pre: ["Why do convolutional networks suit images better than a plain dense network?", ["The same small filter is reused at every position, so far fewer weights detect a pattern anywhere", "They use more weights", "They ignore pixel positions entirely", "They need no training"], 0, "Weight sharing: an edge detector learned once works in every corner of the image."],
    idea: "A **convolution** slides a small grid of weights (a **filter** or kernel, often 3 × 3) across the image. At each position it multiplies overlapping values and sums them, producing a **feature map** that is large where the filter's pattern occurs.\nOutput size = (input − kernel + 2 × padding) / stride + 1.\n**Pooling** shrinks a feature map by taking the maximum (or mean) of each small block, giving tolerance to small shifts.\nA **CNN** stacks conv → activation → pool blocks: early layers find edges, later ones parts and objects. Filters are learned by backpropagation.",
    trace: "image row:   0 0 9 9        filter [-1, 1]  (detects a rise from left to right)\nposition 0: -0 + 0 = 0\nposition 1: -0 + 9 = 9      <- the edge\nposition 2: -9 + 9 = 0\nfeature map: 0 9 0       size = (4 - 2) / 1 + 1 = 3",
    code: `import numpy as np
img = np.array([[0, 0, 9, 9], [0, 0, 9, 9], [0, 0, 9, 9], [0, 0, 9, 9]], dtype=float)
k = np.array([[-1, 1], [-1, 1]], dtype=float)         # vertical edge detector
out = np.zeros((3, 3))
for i in range(3):
    for j in range(3):
        out[i, j] = (img[i:i + 2, j:j + 2] * k).sum()
print(out)
print(img.reshape(2, 2, 2, 2).max(axis=(1, 3)))        # 2 x 2 max pooling`,
    lines: [["img[i:i + 2, j:j + 2] * k", "the patch under the filter, multiplied element-wise"], ["out[i, j] = (...).sum()", "one number per position"], ["reshape(2, 2, 2, 2).max(axis=(1, 3))", "split into 2 × 2 blocks and keep each block's maximum"]],
    ex: [code("Write conv2d(img, kernel): valid convolution (no padding, stride 1) of a 2-D image with a 2-D kernel, returning the feature map.", `import numpy as np

def conv2d(img, kernel):
    ...

img = np.array([[0, 0, 9, 9], [0, 0, 9, 9], [0, 0, 9, 9]], dtype=float)
print(conv2d(img, np.array([[-1.0, 1.0]])))`, `import numpy as np

def conv2d(img, kernel):
    kh, kw = kernel.shape
    oh, ow = img.shape[0] - kh + 1, img.shape[1] - kw + 1
    out = np.zeros((oh, ow))
    for i in range(oh):
        for j in range(ow):
            out[i, j] = (img[i:i + kh, j:j + kw] * kernel).sum()
    return out

img = np.array([[0, 0, 9, 9], [0, 0, 9, 9], [0, 0, 9, 9]], dtype=float)
print(conv2d(img, np.array([[-1.0, 1.0]])))`, [["a 3 × 4 image with a 1 × 2 kernel gives a 3 × 3 map", "conv2d(img, np.array([[-1.0, 1.0]])).shape == (3, 3)"], ["the edge shows up in the middle column", "np.allclose(conv2d(img, np.array([[-1.0, 1.0]])), [[0, 9, 0]] * 3)"], ["a 3 × 3 kernel of ones on a 3 × 3 patch sums it", "conv2d(np.arange(9.0).reshape(3, 3), np.ones((3, 3)))[0, 0] == 36"]], ["Output size: image size − kernel size + 1 in each direction.", "Two loops; multiply the patch by the kernel and sum."]),
      num("A 28 × 28 image passes through a 5 × 5 convolution with stride 1 and no padding. What is the output width?", 24, 0, "(28 − 5) / 1 + 1.", "(input − kernel) / stride + 1.")],
    avoid: "Do not train a CNN from scratch on a few hundred images: start from a pretrained network (transfer learning) and augment. Do not use one where a simple measurement or threshold solves the inspection.",
    xfer: "Design a 3 × 3 filter that responds to horizontal edges and test it with conv2d." });

  C({ id: "dl-attn", m: "x02", ms: ["transformer", "lstm-gru"], t: "Attention in miniature", goal: "compute scaled dot-product attention weights and outputs by hand.", min: 10,
    pre: ["In 'The valve failed because it was corroded', what must a model do to understand 'it'?", ["Give most weight to 'valve' when representing 'it'", "Ignore earlier words", "Weight all words equally", "Look only at 'corroded'"], 0, "Attention lets each position decide which other positions matter for it, with learned weights."],
    idea: "**Attention** builds each position's new representation as a weighted average of all positions' values. The weights say 'how relevant is that position to me?'.\n**Scaled dot-product attention**: scores = Q @ Kᵀ / √d; weights = softmax(scores) row by row; output = weights @ V.\nQ (queries), K (keys) and V (values) are learned linear views of the same inputs in **self-attention**.\nA **transformer** stacks attention and small dense layers, with position information added because attention itself has no sense of order.\nEarlier sequence models (**RNN, LSTM, GRU**) pass a state along step by step; attention reaches any position directly, which trains better on long sequences.",
    trace: "query q = [1, 0]     keys: k1 = [1, 0], k2 = [0, 1]      d = 2\nscores = q·k1, q·k2 = 1, 0      scaled by 1/sqrt(2): 0.707, 0\nsoftmax: e^0.707 = 2.028, e^0 = 1   -> weights 0.670, 0.330\nvalues v1 = [10, 0], v2 = [0, 10]\noutput = 0.670×v1 + 0.330×v2 = [6.70, 3.30]",
    code: `import numpy as np
def softmax(z):
    e = np.exp(z - z.max(axis=-1, keepdims=True))
    return e / e.sum(axis=-1, keepdims=True)
Q = np.array([[1.0, 0.0]]); K = np.array([[1.0, 0.0], [0.0, 1.0]]); V = np.array([[10.0, 0.0], [0.0, 10.0]])
w = softmax(Q @ K.T / np.sqrt(K.shape[1]))
print(w.round(3), (w @ V).round(2))`,
    lines: [["z - z.max(...)", "subtracting the row maximum avoids overflow and does not change the result"], ["Q @ K.T / np.sqrt(d)", "similarity of each query with each key, scaled"], ["w @ V", "weighted average of the values"]],
    ex: [code("Write attention(Q, K, V) returning (weights, output) for scaled dot-product attention. Each row of weights must sum to 1.", `import numpy as np

def attention(Q, K, V):
    ...

Q = np.array([[1.0, 0.0]]); K = np.array([[1.0, 0.0], [0.0, 1.0]]); V = np.array([[10.0, 0.0], [0.0, 10.0]])
print(attention(Q, K, V))`, `import numpy as np

def attention(Q, K, V):
    s = Q @ K.T / np.sqrt(K.shape[1])
    e = np.exp(s - s.max(axis=1, keepdims=True))
    w = e / e.sum(axis=1, keepdims=True)
    return w, w @ V

Q = np.array([[1.0, 0.0]]); K = np.array([[1.0, 0.0], [0.0, 1.0]]); V = np.array([[10.0, 0.0], [0.0, 10.0]])
print(attention(Q, K, V))`, [["weights are about 0.670 and 0.330", "np.allclose(attention(Q, K, V)[0], [[0.66976155, 0.33023845]])"], ["output is the weighted average of the values", "np.allclose(attention(Q, K, V)[1], [[6.6976155, 3.3023845]])"], ["every row of weights sums to 1 for several queries", "np.allclose(attention(np.array([[1.0, 2], [0, -3], [5, 5]]), K, V)[0].sum(axis=1), 1)"], ["identical keys give equal weights", "np.allclose(attention(Q, np.array([[1.0, 1], [1, 1]]), V)[0], 0.5)"]], ["scores = Q @ K.T / np.sqrt(K.shape[1])", "Row-wise softmax, then weights @ V."]),
      mc("Why do transformers add positional information to their inputs?", ["Attention alone treats the input as an unordered set", "To make them faster", "To reduce the number of weights", "To avoid softmax"], 0, "A weighted average does not know which item came first. Position must be supplied.", "Does a weighted average depend on order?")],
    avoid: "Do not reach for a transformer on small tabular data or short, simple sequences where lag features and boosting work; attention models need a lot of data or pretraining.",
    xfer: "Change the query to [0, 1] and predict the new weights before running." });

  /* ---------- text and vision ---------- */
  C({ id: "tx-tfidf", m: "x03", ms: ["tfidf", "bow", "text-clf"], t: "Bag of words and TF-IDF by hand", goal: "turn short documents into count and TF-IDF vectors and classify them.", min: 9,
    pre: ["Why does TF-IDF give the word 'the' a low weight?", ["It appears in almost every document, so it distinguishes none", "It is short", "It is at the start of sentences", "It is misspelled often"], 0, "Inverse document frequency shrinks words that occur everywhere and boosts words concentrated in few documents."],
    idea: "Models need numbers, so text is turned into vectors.\n**Bag of words**: one column per vocabulary word, the value is how often it occurs. Word order is discarded.\n**TF-IDF** = term frequency × inverse document frequency. A common textbook form: idf = ln(N / df), where N is the number of documents and df how many contain the word. (scikit-learn uses a smoothed variant and normalizes each row.)\nA linear classifier on TF-IDF is a strong, fast baseline for maintenance logs, defect notes and tickets.\n**Embeddings** go further: dense vectors where similar meanings are close, learned by neural networks.",
    trace: "docs: 'pump leak', 'pump noise', 'belt noise loud'      N = 3\ndf: pump 2, leak 1, noise 2, belt 1, loud 1\nidf: pump ln(3/2) = 0.405   leak ln(3/1) = 1.099\ndoc 1 'pump leak': tf-idf pump 0.405, leak 1.099  -> 'leak' characterizes it",
    code: `import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline
docs = ["pump leak at seal", "pump noise and vibration", "belt noise loud", "oil leak under pump", "belt slipping noise", "seal leak dripping"]
y = [1, 0, 0, 1, 0, 1]                                 # 1 = leak-related
vec = TfidfVectorizer().fit(docs)
print(len(vec.vocabulary_), dict(zip(vec.get_feature_names_out(), vec.idf_.round(2)))["leak"])
model = make_pipeline(TfidfVectorizer(), LogisticRegression()).fit(docs, y)
print(model.predict(["small leak near the belt", "loud belt"]))`,
    lines: [["TfidfVectorizer()", "tokenizes, builds the vocabulary and computes weighted, normalized vectors"], ["make_pipeline(TfidfVectorizer(), LogisticRegression())", "the vectorizer is fitted on training text only"]],
    ex: [code("Write tfidf(docs): docs is a list of strings with words separated by spaces. Return (vocab, matrix): vocab is the sorted list of distinct words, and matrix a list of rows where each value = count of the word in the document × ln(N / df).", `import math

def tfidf(docs):
    ...

vocab, m = tfidf(["pump leak", "pump noise", "belt noise loud"])
print(vocab, [[round(v, 3) for v in row] for row in m])`, `import math

def tfidf(docs):
    toks = [d.split() for d in docs]
    vocab = sorted(set(w for t in toks for w in t))
    n = len(docs)
    df = {w: sum(1 for t in toks if w in t) for w in vocab}
    return vocab, [[t.count(w) * math.log(n / df[w]) for w in vocab] for t in toks]

vocab, m = tfidf(["pump leak", "pump noise", "belt noise loud"])
print(vocab, [[round(v, 3) for v in row] for row in m])`, [["vocabulary is belt, leak, loud, noise, pump", "tfidf(['pump leak', 'pump noise', 'belt noise loud'])[0] == ['belt', 'leak', 'loud', 'noise', 'pump']"], ["'leak' in document 1 weighs ln 3", "abs(tfidf(['pump leak', 'pump noise', 'belt noise loud'])[1][0][1] - math.log(3)) < 1e-12"], ["'pump' in document 1 weighs ln 1.5", "abs(tfidf(['pump leak', 'pump noise', 'belt noise loud'])[1][0][4] - math.log(1.5)) < 1e-12"], ["a word in every document weighs 0", "tfidf(['a b', 'a c'])[1][0][0] == 0"]], ["df[w] = number of documents containing w", "value = t.count(w) * math.log(n / df[w])"]),
      mc("'not good' and 'good' look almost identical to a bag-of-words model. A simple fix:", ["Include word pairs (bigrams) such as 'not good'", "Remove the word 'good'", "Lowercase everything", "Use fewer documents"], 0, "ngram_range=(1, 2) adds two-word features, which recovers some local word order.", "What information did bag of words throw away?")],
    avoid: "Do not use bag-of-words models when meaning depends on long-range word order or context; and never fit the vectorizer on text that includes the test set.",
    xfer: "Classify the maintenance-log case's notes with TF-IDF and read the five strongest words per class." });

  C({ id: "tx-llm", m: "x03", ms: ["embeddings", "llm-rag"], t: "Embeddings, similarity and retrieval", goal: "rank documents by cosine similarity and explain retrieval-augmented generation.", min: 8,
    pre: ["Two sentences share no words but mean the same thing. Which representation can still judge them similar?", ["Embeddings", "Bag of words", "TF-IDF", "Character counts"], 0, "Embeddings place text in a space where closeness reflects meaning, not shared spelling."],
    idea: "An **embedding** maps a word, sentence or document to a dense vector such that similar meanings land close together.\n**Cosine similarity** = a·b / (‖a‖‖b‖) compares direction: 1 = same direction, 0 = unrelated.\n**Semantic search**: embed the query, embed the documents, return the nearest ones.\n**Retrieval-augmented generation (RAG)**: retrieve relevant passages first, then give them to a large language model with the question, so the answer is grounded in your documents and can cite them.\nLarge language models predict the next token; they can state falsehoods fluently. For anything that matters, require sources and check them.",
    code: `import numpy as np
docs = {"bearing replacement procedure": [0.9, 0.1, 0.0], "lubrication schedule": [0.6, 0.5, 0.1], "holiday calendar": [0.0, 0.1, 0.9]}
query = np.array([0.8, 0.3, 0.0])                     # 'how do I change a bearing?'
def cos(a, b): return float(a @ b / (np.linalg.norm(a) * np.linalg.norm(b)))
for name, v in sorted(docs.items(), key=lambda kv: -cos(query, np.array(kv[1]))):
    print(round(cos(query, np.array(v)), 3), name)`,
    lines: [["a @ b / (norm(a) * norm(b))", "cosine similarity"], ["sorted(..., key=...)", "rank documents from most to least similar"]],
    ex: [code("Write top_k(query, matrix, k): return the row positions of the k rows of matrix most similar to query by cosine similarity, best first.", `import numpy as np

def top_k(query, matrix, k):
    ...

M = np.array([[0.9, 0.1, 0.0], [0.6, 0.5, 0.1], [0.0, 0.1, 0.9]])
print(top_k(np.array([0.8, 0.3, 0.0]), M, 2))`, `import numpy as np

def top_k(query, matrix, k):
    sims = matrix @ query / (np.linalg.norm(matrix, axis=1) * np.linalg.norm(query))
    return np.argsort(-sims)[:k].tolist()

M = np.array([[0.9, 0.1, 0.0], [0.6, 0.5, 0.1], [0.0, 0.1, 0.9]])
print(top_k(np.array([0.8, 0.3, 0.0]), M, 2))`, [["the two nearest rows are 0 then 1", "top_k(np.array([0.8, 0.3, 0.0]), M, 2) == [0, 1]"], ["length does not matter: a scaled copy of row 2 retrieves row 2", "top_k(np.array([0.0, 1.0, 9.0]), M, 1) == [2]"], ["k = 3 returns all rows", "len(top_k(np.array([1.0, 1, 1]), M, 3)) == 3"]], ["matrix @ query gives all dot products.", "Divide by the row norms and the query norm, then np.argsort(-sims)[:k]."]),
      mat("Match each term.", [["embedding", "a dense vector that encodes meaning"], ["retrieval", "finding the passages most similar to the question"], ["grounding", "answering from supplied sources"], ["hallucination", "a fluent statement with no support"]])],
    avoid: "Do not use a language model's answer for a safety, quality or financial decision without a cited source you have checked.",
    xfer: "Write three questions a technician might ask and list which plant documents a retrieval system should return for each." });

  C({ id: "cv-metrics", m: "x04", ms: ["img-clf", "detection", "segmentation"], t: "Images as arrays, and how vision is scored", goal: "treat an image as an array, compute intersection over union and choose the right vision task.", min: 8,
    pre: ["A grayscale image of 100 × 80 pixels is stored as:", ["a 100 × 80 array of brightness values", "a list of shapes", "a single number", "text"], 0, "Each pixel is a number (0 = black, 255 = white). A color image adds a third axis for red, green and blue."],
    idea: "An image is an array: (height, width) for grayscale, (height, width, 3) for color.\nThree task types:\n**Classification**: one label per image (good / defective).\n**Detection**: boxes around objects, each with a label.\n**Segmentation**: a label for every pixel.\nBoxes and masks are scored by **intersection over union (IoU)** = overlap area / combined area. A detection usually counts as correct when IoU ≥ 0.5.\nFor inspection, lighting, camera position and label quality matter more than the network. Split by part or batch, not by image crop, or near-duplicates leak.",
    trace: "box A: x 0-4, y 0-4   area 16\nbox B: x 2-6, y 2-6   area 16\noverlap: x 2-4, y 2-4  area 4\nunion = 16 + 16 - 4 = 28\nIoU = 4 / 28 = 0.143",
    code: `import numpy as np
img = np.zeros((6, 8), dtype=np.uint8); img[2:4, 3:6] = 200          # a bright defect
print(img.shape, img.mean().round(1), np.argwhere(img > 100).min(axis=0), np.argwhere(img > 100).max(axis=0))
truth = np.zeros((6, 8), bool); truth[2:5, 3:6] = True
pred = img > 100
print(round((truth & pred).sum() / (truth | pred).sum(), 3))          # mask IoU`,
    lines: [["img[2:4, 3:6] = 200", "rows 2–3, columns 3–5 set to bright"], ["np.argwhere(img > 100)", "coordinates of bright pixels: min and max give a bounding box"], ["(truth & pred).sum() / (truth | pred).sum()", "IoU for masks"]],
    ex: [code("Write iou(a, b) for boxes given as (x1, y1, x2, y2) with x1 < x2 and y1 < y2. Return 0.0 when they do not overlap.", `def iou(a, b):
    ...

print(iou((0, 0, 4, 4), (2, 2, 6, 6)))`, `def iou(a, b):
    w = min(a[2], b[2]) - max(a[0], b[0])
    h = min(a[3], b[3]) - max(a[1], b[1])
    if w <= 0 or h <= 0:
        return 0.0
    inter = w * h
    area = lambda r: (r[2] - r[0]) * (r[3] - r[1])
    return inter / (area(a) + area(b) - inter)

print(iou((0, 0, 4, 4), (2, 2, 6, 6)))`, [["the example gives 4/28", "abs(iou((0, 0, 4, 4), (2, 2, 6, 6)) - 4/28) < 1e-12"], ["identical boxes give 1", "iou((1, 1, 3, 5), (1, 1, 3, 5)) == 1"], ["separate boxes give 0.0", "iou((0, 0, 1, 1), (5, 5, 6, 6)) == 0.0"], ["a box inside another gives the area ratio", "abs(iou((0, 0, 4, 4), (1, 1, 3, 3)) - 0.25) < 1e-12"]], ["Overlap width = min(right edges) − max(left edges); same for height.", "union = area A + area B − overlap"]),
      num("Box A covers 120 pixels, box B 100, and they overlap by 60. What is IoU? (3 decimals)", 0.375, 0.002, "60 / 160.", "Union = A + B − overlap.", "iou")],
    avoid: "Do not judge an inspection model by accuracy when defects are rare, and do not split augmented copies of one image across train and test.",
    xfer: "For a visual defect you know, decide: classification, detection or segmentation? What would one label cost to produce?" });

  /* ---------- specialized ---------- */
  C({ id: "sp-surv", m: "x06", ms: ["survival"], t: "Survival analysis: censoring and Kaplan–Meier", goal: "compute a Kaplan–Meier survival curve by hand with censored observations.", min: 9,
    pre: ["Ten pumps are observed for a year. Four failed; six are still running. What is wrong with averaging the four failure times to estimate pump life?", ["It ignores the six that lasted at least a year", "Nothing", "Four is too many", "A year is too short to average"], 0, "The survivors are censored: we know their life exceeds a year. Dropping them makes life look far shorter than it is."],
    idea: "**Survival analysis** models time until an event (failure, churn) when some units have not had the event yet.\n**Censoring**: the unit's time is known only to exceed what was observed.\n**Kaplan–Meier**: at each failure time, multiply the running survival by (1 − failures / units still at risk). Censored units leave the risk set without causing a drop.\n**Hazard**: the instantaneous failure rate among those still alive. A **Cox model** relates the hazard to features; a **Weibull** model describes wear-out or infant mortality with a shape parameter.",
    trace: "times (months): 2 F, 3 C, 5 F, 5 F, 8 C, 9 F      F = failed, C = censored\nt = 2: at risk 6, failures 1 -> S = 1 × (1 - 1/6) = 0.833\nt = 3: one censored -> at risk drops to 4, S unchanged\nt = 5: at risk 4, failures 2 -> S = 0.833 × (1 - 2/4) = 0.417\nt = 8: one censored -> at risk 1\nt = 9: at risk 1, failures 1 -> S = 0",
    code: `import numpy as np
t = np.array([2, 3, 5, 5, 8, 9]); failed = np.array([1, 0, 1, 1, 0, 1])
s = 1.0
for time in np.unique(t[failed == 1]):
    at_risk = (t >= time).sum(); d = ((t == time) & (failed == 1)).sum()
    s *= 1 - d / at_risk
    print(time, at_risk, d, round(s, 3))`,
    lines: [["(t >= time).sum()", "units still under observation just before this time"], ["s *= 1 - d / at_risk", "survive this step with probability 1 − failures / at risk"]],
    ex: [code("Write kaplan_meier(t, failed) returning a list of (time, survival) for each distinct failure time in increasing order, with survival rounded to 4 decimals.", `import numpy as np

def kaplan_meier(t, failed):
    ...

print(kaplan_meier(np.array([2, 3, 5, 5, 8, 9]), np.array([1, 0, 1, 1, 0, 1])))`, `import numpy as np

def kaplan_meier(t, failed):
    s, out = 1.0, []
    for time in np.unique(t[failed == 1]):
        at_risk = (t >= time).sum()
        d = ((t == time) & (failed == 1)).sum()
        s *= 1 - d / at_risk
        out.append((int(time), round(float(s), 4)))
    return out

print(kaplan_meier(np.array([2, 3, 5, 5, 8, 9]), np.array([1, 0, 1, 1, 0, 1])))`, [["the worked example: 0.8333, 0.4167, 0.0", "kaplan_meier(np.array([2, 3, 5, 5, 8, 9]), np.array([1, 0, 1, 1, 0, 1])) == [(2, 0.8333), (5, 0.4167), (9, 0.0)]"], ["with no censoring it equals the share still alive", "kaplan_meier(np.array([1, 2, 3, 4]), np.array([1, 1, 1, 1])) == [(1, 0.75), (2, 0.5), (3, 0.25), (4, 0.0)]"], ["all censored gives an empty list", "kaplan_meier(np.array([5, 6]), np.array([0, 0])) == []"]], ["Loop over np.unique(t[failed == 1]).", "at_risk = (t >= time).sum(); d = failures at exactly that time."]),
      mc("A Weibull shape parameter above 1 indicates:", ["wear-out: the failure rate rises with age", "infant mortality", "a constant failure rate", "no failures"], 0, "Shape < 1: early failures dominate. Shape = 1: random failures. Shape > 1: aging.", "What happens to old parts under wear?")],
    avoid: "Do not drop censored units or treat their last observed time as a failure time. Do not predict time-to-failure with plain regression on failed units only.",
    xfer: "List three assets you know whose failure data would be mostly censored." });

  C({ id: "sp-causal", m: "x06", ms: ["causal"], t: "Causation: confounding and A/B tests", goal: "show how a confounder reverses a comparison and why randomization fixes it.", min: 9,
    pre: ["Machines that received extra maintenance fail MORE often in the records. Does maintenance cause failures?", ["Probably not: older, troubled machines get more maintenance", "Yes", "Only on night shift", "Maintenance has no effect"], 0, "Machine age drives both maintenance and failures. It is a confounder, and it can make a helpful action look harmful."],
    idea: "A **confounder** influences both the treatment and the outcome, creating an association that is not the treatment's effect.\n**Simpson's paradox**: a trend in every subgroup can reverse when the subgroups are pooled.\n**Randomized experiments (A/B tests)** break the link: random assignment makes the groups alike in everything except the treatment, on average.\nWithout randomization: compare like with like (stratify or adjust for the confounders you can measure), and say plainly that unmeasured ones may remain.\nA predictive model's coefficients and importances are not causal effects.",
    trace: "                old machines          new machines         pooled\n            failures / machines     failures / machines\nmaintained      30 / 100 = 30%          1 / 10 = 10%      31 / 110 = 28%\nnot maint.       8 / 20  = 40%         18 / 120 = 15%     26 / 140 = 19%\n\nwithin each age group maintenance is better; pooled, it looks worse",
    code: `import numpy as np
rng = np.random.default_rng(0); n = 20000
old = rng.random(n) < 0.5
treated_obs = rng.random(n) < np.where(old, 0.8, 0.1)                    # old machines get maintained
p_fail = np.where(old, 0.40, 0.15) - 0.08 * treated_obs                  # true effect: -8 points
fail = rng.random(n) < p_fail
print("observational:", round(fail[treated_obs].mean() - fail[~treated_obs].mean(), 3))
treated_rct = rng.random(n) < 0.5                                         # coin flip
fail2 = rng.random(n) < (np.where(old, 0.40, 0.15) - 0.08 * treated_rct)
print("randomized:   ", round(fail2[treated_rct].mean() - fail2[~treated_rct].mean(), 3))
print("stratified:   ", round(np.mean([fail[treated_obs & g].mean() - fail[~treated_obs & g].mean() for g in (old, ~old)]), 3))`,
    lines: [["np.where(old, 0.8, 0.1)", "the confounder decides who gets treated"], ["- 0.08 * treated", "the true causal effect built into the simulation"], ["comparison within old and within new, then averaged", "adjusting for the confounder recovers about −0.08"]],
    ex: [code("Write adjusted_effect(treated, outcome, group): for each distinct value of group compute mean(outcome | treated) − mean(outcome | not treated), then return the average of those differences weighted by group size. All inputs are NumPy arrays (treated is boolean).", `import numpy as np

def adjusted_effect(treated, outcome, group):
    ...

treated = np.array([1, 1, 1, 0, 1, 0, 0, 0], dtype=bool)
outcome = np.array([3.0, 3, 3, 4, 1, 2, 2, 2]); group = np.array([0, 0, 0, 0, 1, 1, 1, 1])
print(outcome[treated].mean() - outcome[~treated].mean(), adjusted_effect(treated, outcome, group))`, `import numpy as np

def adjusted_effect(treated, outcome, group):
    total = 0.0
    for g in np.unique(group):
        m = group == g
        diff = outcome[m & treated].mean() - outcome[m & ~treated].mean()
        total += diff * m.sum()
    return float(total / len(group))

treated = np.array([1, 1, 1, 0, 1, 0, 0, 0], dtype=bool)
outcome = np.array([3.0, 3, 3, 4, 1, 2, 2, 2]); group = np.array([0, 0, 0, 0, 1, 1, 1, 1])
print(outcome[treated].mean() - outcome[~treated].mean(), adjusted_effect(treated, outcome, group))`, [["within each group the effect is −1, so the adjusted effect is −1", "abs(adjusted_effect(treated, outcome, group) + 1) < 1e-12"], ["the naive pooled difference is 0: the confounder hides the effect", "outcome[treated].mean() - outcome[~treated].mean() == 0"], ["with one group it equals the plain difference", "abs(adjusted_effect(treated, outcome, np.zeros(8, int)) - (outcome[treated].mean() - outcome[~treated].mean())) < 1e-12"]], ["Loop over np.unique(group) with a mask m = group == g.", "Weight each group's difference by m.sum() and divide by the total count."]),
      mc("Which design supports the claim 'the new fixture reduces scrap'?", ["Randomly assign lots to old or new fixture and compare", "Compare last year (old) with this year (new)", "Compare the best operator on new with others on old", "Fit a model and read the feature importance"], 0, "Only random assignment rules out the other things that changed.", "What makes the two groups comparable?")],
    avoid: "Do not make intervention decisions from correlations in historical data without at least naming the likely confounders and, where possible, running a trial.",
    xfer: "Name a confounder for 'customers with higher credit limits default less' in your project." });

  C({ id: "sp-rec", m: "x05", ms: ["recsys", "bayes", "semi-self"], t: "Recommenders and Bayesian updating in miniature", goal: "score items by user similarity and update a rate estimate with a prior.", min: 9,
    pre: ["A new supplier's first 2 deliveries were both late. Is its late rate 100%?", ["No: two observations should be tempered by what is typical of suppliers", "Yes", "It is 0%", "It cannot be estimated"], 0, "A Bayesian estimate blends prior knowledge with the data. With little data the prior dominates; with much data the data do."],
    idea: "**Collaborative filtering**: recommend what similar users liked. Compute similarity between users from the items both rated, then predict a missing rating as a similarity-weighted average of other users' ratings. New users and new items have no history (the cold-start problem).\n**Bayesian updating** for a rate: start with a **Beta(a, b)** prior, which acts like a previous a successes and b failures. After s successes and f failures the posterior is Beta(a + s, b + f), with mean (a + s) / (a + b + s + f).\nThe result is an estimate that shrinks small-sample rates toward the typical value, plus a full distribution for uncertainty.",
    trace: "prior: late rate around 10%, worth 20 deliveries -> Beta(2, 18)\ndata: 2 late of 2\nposterior Beta(4, 18): mean 4 / 22 = 0.182     (not 100%)\nafter 50 late of 100: Beta(52, 68): mean 0.433 (data now dominate)",
    code: `import numpy as np
R = np.array([[5, 4, 0, 1], [4, 5, 1, 0], [1, 0, 5, 4]], dtype=float)     # 0 = not rated; users × items
def sim(a, b):
    m = (a > 0) & (b > 0)
    return float(a[m] @ b[m] / (np.linalg.norm(a[m]) * np.linalg.norm(b[m]))) if m.sum() else 0.0
s = np.array([sim(R[0], R[u]) for u in (1, 2)])
rated = R[[1, 2], 2] > 0
print(s.round(3), round((s[rated] @ R[[1, 2], 2][rated]) / s[rated].sum(), 2))        # user 0's predicted rating of item 2
a, b = 2, 18
for late, n in ((2, 2), (50, 100)):
    print(round((a + late) / (a + b + n), 3))`,
    lines: [["m = (a > 0) & (b > 0)", "compare two users only on items both rated"], ["similarity-weighted average", "users who agree with you count more"], ["(a + late) / (a + b + n)", "posterior mean of the late rate"]],
    ex: [code("Write shrunk_rate(successes, n, prior_rate, prior_strength): the posterior mean with a Beta prior equivalent to prior_strength earlier observations at prior_rate.", `def shrunk_rate(successes, n, prior_rate, prior_strength):
    ...

print(shrunk_rate(2, 2, 0.10, 20), shrunk_rate(50, 100, 0.10, 20))`, `def shrunk_rate(successes, n, prior_rate, prior_strength):
    a = prior_rate * prior_strength
    return (a + successes) / (prior_strength + n)

print(shrunk_rate(2, 2, 0.10, 20), shrunk_rate(50, 100, 0.10, 20))`, [["2 of 2 with a 10% prior worth 20 gives 0.1818", "abs(shrunk_rate(2, 2, 0.10, 20) - 4/22) < 1e-12"], ["no data returns the prior", "abs(shrunk_rate(0, 0, 0.25, 8) - 0.25) < 1e-12"], ["zero prior strength returns the raw rate", "shrunk_rate(3, 4, 0.5, 0) == 0.75"]], ["Prior successes a = prior_rate × prior_strength.", "(a + successes) / (prior_strength + n)"]),
      mc("A recommender cannot suggest anything for a brand-new user. This is called:", ["the cold-start problem", "overfitting", "censoring", "leakage"], 0, "No history means no similar users. Fall back on popular items or on user and item attributes.", "What is missing for a new user?")],
    avoid: "Do not rank suppliers, operators or machines by raw rates when sample sizes differ widely: the top and bottom of such a list are mostly small samples.",
    xfer: "Shrink the scrap rates of lines with very different lot counts toward the plant average and see how the ranking changes." });

  /* ---------- explainability, industrial, deployment, portfolio ---------- */
  C({ id: "xp-explain", m: "x07", t: "Explaining predictions and checking fairness", goal: "decompose a linear prediction into contributions and compare error rates across groups.", min: 9,
    pre: ["A model's overall recall is 70%. Is that enough to call it fair across two plants?", ["No: recall could be 90% at one plant and 40% at the other", "Yes", "Only if AUC is high", "Fairness cannot be measured"], 0, "Averages hide group differences. Compute the metric per group."],
    idea: "**Global explanations** describe the model overall: permutation importance, partial dependence (how the average prediction moves as one feature varies).\n**Local explanations** describe one prediction. For a linear model the contribution of a feature is coefficient × (value − average value); contributions plus the average prediction add up exactly to the prediction. **SHAP values** generalize this additive idea to any model.\n**Fairness checks** compare error rates (recall, false positive rate, calibration) across groups that should be treated alike.\nExplanations describe the model, not the world. They do not show causes, and they can be confidently wrong for correlated features.",
    trace: "prediction = 40 + 2.0×temp_dev - 1.5×speed_dev\naverage part: temp 210, speed 32 -> prediction 40\nthis part:    temp 214, speed 30\n  temp contribution  = 2.0 × (214 - 210) = +8.0\n  speed contribution = -1.5 × (30 - 32)  = +3.0\n  prediction = 40 + 8 + 3 = 51",
    code: `import numpy as np
from sklearn.linear_model import LinearRegression
rng = np.random.default_rng(0)
X = np.column_stack([rng.normal(210, 5, 300), rng.normal(32, 2, 300)]); y = 40 + 2 * (X[:, 0] - 210) - 1.5 * (X[:, 1] - 32) + rng.normal(0, 1, 300)
m = LinearRegression().fit(X, y)
row = np.array([214.0, 30.0])
contrib = m.coef_ * (row - X.mean(axis=0))
print(contrib.round(2), round(m.predict(X).mean() + contrib.sum(), 2), round(m.predict([row])[0], 2))`,
    lines: [["m.coef_ * (row - X.mean(axis=0))", "each feature's push away from the average prediction"], ["mean prediction + sum of contributions", "equals this row's prediction exactly"]],
    ex: [code("Write group_recall(y_true, y_pred, group): return a dict mapping each group value to the recall within that group (TP / actual positives).", `import numpy as np

def group_recall(y_true, y_pred, group):
    ...

y_true = np.array([1, 1, 1, 1, 0, 1, 1, 0]); y_pred = np.array([1, 1, 1, 0, 0, 1, 0, 0])
group = np.array(["A", "A", "A", "A", "A", "B", "B", "B"])
print(group_recall(y_true, y_pred, group))`, `import numpy as np

def group_recall(y_true, y_pred, group):
    out = {}
    for g in np.unique(group):
        pos = (group == g) & (y_true == 1)
        out[str(g)] = float((y_pred[pos] == 1).mean())
    return out

y_true = np.array([1, 1, 1, 1, 0, 1, 1, 0]); y_pred = np.array([1, 1, 1, 0, 0, 1, 0, 0])
group = np.array(["A", "A", "A", "A", "A", "B", "B", "B"])
print(group_recall(y_true, y_pred, group))`, [["recall is 0.75 for A and 0.5 for B", "group_recall(y_true, y_pred, group) == {'A': 0.75, 'B': 0.5}"], ["a perfect model gives 1.0 everywhere", "set(group_recall(y_true, y_true, group).values()) == {1.0}"]], ["pos = (group == g) & (y_true == 1)", "Recall in the group = share of those rows predicted 1."]),
      mc("A SHAP plot shows AGE with a large contribution to a credit decision. This tells you:", ["the model relies on AGE for this prediction", "age causes default", "the model is unfair for certain", "AGE should be removed for certain"], 0, "It describes the model's behavior. Whether using AGE is acceptable is a policy and legal question.", "Model behavior or real-world cause?")],
    xfer: "Compute recall for your credit model separately by SEX and by EDUCATION group. What would you report?" });

  C({ id: "ie-oee", m: "m28", t: "Industrial metrics: OEE, takt and cost of quality", goal: "compute OEE and takt time and translate a model's errors into money.", min: 8,
    pre: ["Availability 90%, performance 90%, quality 90%. OEE is:", ["72.9%", "90%", "270%", "81%"], 0, "The three losses multiply: 0.9 × 0.9 × 0.9."],
    idea: "**OEE** (overall equipment effectiveness) = availability × performance × quality.\nAvailability = run time / planned time. Performance = (ideal cycle time × total count) / run time. Quality = good count / total count.\n**Takt time** = available time / customer demand: the pace needed to meet demand.\nA model earns its keep through a decision. Convert its confusion matrix to money: value = (caught problems × saving per catch) − (false alarms × cost per alarm) − running costs. Compare with the baseline policy (inspect nothing, inspect everything, or the current rule).",
    trace: "shift 480 min, breaks 30 -> planned 450; downtime 45 -> run time 405\navailability = 405 / 450 = 0.90\nideal cycle 0.5 min, 729 parts -> performance = 0.5 × 729 / 405 = 0.90\n656 good -> quality = 656 / 729 = 0.90\nOEE = 0.729\ntakt for 600 parts demand = 450 / 600 = 0.75 min per part",
    code: `planned, downtime, ideal_cycle, total, good = 450, 45, 0.5, 729, 656
run = planned - downtime
a, p, q = run / planned, ideal_cycle * total / run, good / total
print(round(a, 3), round(p, 3), round(q, 3), round(a * p * q, 3))
tp, fp, fn = 461, 240, 866                            # your credit model at threshold 0.5
print(tp * 5000 - fp * 200, "versus missing all:", 0, "| still missed:", fn)`,
    lines: [["ideal_cycle * total / run", "how much of the running time was used at ideal speed"], ["tp * 5000 - fp * 200", "illustrative costs: each caught default saves 5,000; each false alarm costs 200"]],
    ex: [code("Write oee(planned_min, downtime_min, ideal_cycle_min, total, good) returning a dict with availability, performance, quality and oee.", `def oee(planned_min, downtime_min, ideal_cycle_min, total, good):
    ...

print(oee(450, 45, 0.5, 729, 656))`, `def oee(planned_min, downtime_min, ideal_cycle_min, total, good):
    run = planned_min - downtime_min
    a = run / planned_min
    p = ideal_cycle_min * total / run
    q = good / total
    return {"availability": a, "performance": p, "quality": q, "oee": a * p * q}

print(oee(450, 45, 0.5, 729, 656))`, [["availability 0.9 and performance 0.9", "(lambda r: abs(r['availability'] - 0.9) < 1e-12 and abs(r['performance'] - 0.9) < 1e-12)(oee(450, 45, 0.5, 729, 656))"], ["oee is the product of the three", "(lambda r: abs(r['oee'] - r['availability'] * r['performance'] * r['quality']) < 1e-12)(oee(480, 60, 1.0, 400, 380))"], ["a perfect shift scores 1.0", "oee(100, 0, 1.0, 100, 100)['oee'] == 1.0"]], ["run = planned − downtime", "performance = ideal cycle × total / run"]),
      code("Write net_value(tp, fp, saving_per_catch, cost_per_alarm): the value of acting on a model's flags. Then best(thresholds): given a list of (threshold, tp, fp) return the threshold with the highest net value for saving 5000 and alarm cost 200.", `def net_value(tp, fp, saving_per_catch, cost_per_alarm):
    ...

def best(rows):
    ...

print(best([(0.5, 461, 240), (0.2, 947, 1341), (0.1, 1228, 3400)]))`, `def net_value(tp, fp, saving_per_catch, cost_per_alarm):
    return tp * saving_per_catch - fp * cost_per_alarm

def best(rows):
    return max(rows, key=lambda r: net_value(r[1], r[2], 5000, 200))[0]

print(best([(0.5, 461, 240), (0.2, 947, 1341), (0.1, 1228, 3400)]))`, [["net_value(461, 240, 5000, 200) is 2,257,000", "net_value(461, 240, 5000, 200) == 2257000"], ["with a cheap alarm the lowest threshold wins", "best([(0.5, 461, 240), (0.2, 947, 1341), (0.1, 1228, 3400)]) == 0.1"], ["it picks by value, not by position", "best([(0.9, 10, 0), (0.5, 9, 1000)]) == 0.9"]], ["tp × saving − fp × cost", "max(rows, key=...) and return the threshold."])],
    xfer: "Put your own two costs into net_value for the credit model and find the best threshold in project lesson 13." });

  C({ id: "dp-save", m: "m29", t: "Saving, loading and input validation", goal: "persist a fitted pipeline, reload it and refuse bad inputs.", min: 8,
    pre: ["You save only the trained classifier, not the scaler that was fitted with it. In production the model receives raw values. Result:", ["Wrong predictions with no error message", "An error", "Correct predictions", "Faster predictions"], 0, "The model expects standardized inputs. Saving the whole pipeline keeps preprocessing and model together."],
    idea: "Deploy the **whole pipeline** as one object so preprocessing is identical in training and serving.\nSave with `joblib.dump(pipe, path)`; load with `joblib.load(path)`. Record library versions with the file: a pickle may not load, or may behave differently, under other versions. Only load files you trust.\n**Validate inputs** before predicting: required columns present, types right, values inside training ranges, categories known. Reject or flag anything else.\nAlso save: the training data version, the metric values, the threshold and the date.",
    code: `import io, joblib, numpy as np, sklearn
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression
rng = np.random.default_rng(0); X = rng.normal(100, 20, (300, 2)); y = (X[:, 0] + X[:, 1] > 200).astype(int)
pipe = make_pipeline(StandardScaler(), LogisticRegression()).fit(X, y)
buf = io.BytesIO(); joblib.dump({"model": pipe, "sklearn": sklearn.__version__, "threshold": 0.5, "ranges": (X.min(axis=0), X.max(axis=0))}, buf)
buf.seek(0); bundle = joblib.load(buf)
print(np.allclose(bundle["model"].predict_proba(X), pipe.predict_proba(X)), len(buf.getvalue()) > 0, bundle["threshold"])`,
    lines: [["joblib.dump({...}, buf)", "save model plus the facts needed to use it; here to memory, on disk you would pass a filename"], ["joblib.load(buf)", "restore; only from a source you trust"]],
    ex: [code("Write validate(row, spec): row is a dict of feature → value; spec is a dict of feature → (low, high). Return a list of problem strings: 'missing:<name>' for absent features, 'range:<name>' for values outside [low, high], 'type:<name>' for values that are not int or float. Check features in the order of spec.", `def validate(row, spec):
    ...

spec = {"temp": (150, 260), "speed": (10, 60)}
print(validate({"temp": 300, "speed": "fast"}, spec), validate({"temp": 210}, spec))`, `def validate(row, spec):
    problems = []
    for name, (low, high) in spec.items():
        if name not in row:
            problems.append("missing:" + name)
        elif isinstance(row[name], bool) or not isinstance(row[name], (int, float)):
            problems.append("type:" + name)
        elif not low <= row[name] <= high:
            problems.append("range:" + name)
    return problems

spec = {"temp": (150, 260), "speed": (10, 60)}
print(validate({"temp": 300, "speed": "fast"}, spec), validate({"temp": 210}, spec))`, [["a valid row has no problems", "validate({'temp': 210, 'speed': 30}, spec) == []"], ["out-of-range and wrong type are both reported", "validate({'temp': 300, 'speed': 'fast'}, spec) == ['range:temp', 'type:speed']"], ["a missing feature is reported", "validate({'temp': 210}, spec) == ['missing:speed']"], ["boundary values are accepted", "validate({'temp': 150, 'speed': 60}, spec) == []"]], ["Loop over spec.items().", "Check missing first, then type with isinstance, then range."]),
      mc("Why record the scikit-learn version next to a saved model?", ["A pickle may fail or behave differently under another version", "For marketing", "To make the file smaller", "It is required by joblib"], 0, "Saved models are tied to the code that created them.", "What does a pickle depend on?")],
    xfer: "Save your credit pipeline with joblib and reload it in a fresh session. Do the first five predictions match?" });

  C({ id: "dp-drift", m: "m29", t: "Monitoring and drift", goal: "measure distribution shift with the population stability index and decide what to watch after deployment.", min: 8,
    pre: ["A model was accurate at launch and degrades over months although the code is unchanged. The most likely cause:", ["The data it receives has drifted from what it was trained on", "The code wore out", "The server slowed down", "Random chance"], 0, "Processes, suppliers, sensors and customers change. A model is a snapshot of the past."],
    idea: "After deployment, watch four things:\n1 **Inputs**: are feature distributions shifting (data drift)?\n2 **Outputs**: is the share of alerts or the score distribution shifting?\n3 **Outcomes**: when true labels arrive, is performance holding (concept drift)?\n4 **Operations**: missing values, latency, volume.\nThe **population stability index** compares a feature's binned distribution now with training: PSI = Σ (new% − old%) × ln(new% / old%). Rough guide: below 0.1 stable; 0.1–0.25 watch; above 0.25 investigate.\nDecide in advance who is alerted, at what level, and what happens next: retrain, recalibrate, or switch the model off.",
    trace: "bin      train%   now%    (now - train) × ln(now / train)\nlow       0.30    0.20    (-0.10) × ln(0.667) = 0.0405\nmiddle    0.50    0.50     0\nhigh      0.20    0.30    ( 0.10) × ln(1.5)   = 0.0405\nPSI = 0.081  -> stable, just",
    code: `import numpy as np
def psi(train, now, edges):
    a = np.histogram(train, edges)[0] / len(train); b = np.histogram(now, edges)[0] / len(now)
    a, b = np.clip(a, 1e-6, None), np.clip(b, 1e-6, None)
    return float(((b - a) * np.log(b / a)).sum())
rng = np.random.default_rng(0); train = rng.normal(210, 5, 5000)
edges = np.concatenate([[-np.inf], np.quantile(train, [0.2, 0.4, 0.6, 0.8]), [np.inf]])
for shift in (0, 2, 6):
    print(shift, round(psi(train, rng.normal(210 + shift, 5, 2000), edges), 3))`,
    lines: [["np.quantile(train, [0.2, ...])", "bin edges from the training data: five equal-count bins"], ["np.clip(a, 1e-6, None)", "avoid division by zero for an empty bin"]],
    ex: [code("Write psi_from_shares(old, new): the population stability index for two lists of bin shares that each sum to 1.", `import math

def psi_from_shares(old, new):
    ...

print(psi_from_shares([0.3, 0.5, 0.2], [0.2, 0.5, 0.3]))`, `import math

def psi_from_shares(old, new):
    return sum((n - o) * math.log(n / o) for o, n in zip(old, new))

print(psi_from_shares([0.3, 0.5, 0.2], [0.2, 0.5, 0.3]))`, [["the worked example gives 0.0811", "abs(psi_from_shares([0.3, 0.5, 0.2], [0.2, 0.5, 0.3]) - (0.1 * math.log(1.5) * 2)) < 1e-12"], ["identical distributions give 0", "psi_from_shares([0.25, 0.75], [0.25, 0.75]) == 0"], ["PSI is symmetric", "abs(psi_from_shares([0.1, 0.9], [0.4, 0.6]) - psi_from_shares([0.4, 0.6], [0.1, 0.9])) < 1e-12"]], ["Sum over bins of (new − old) × ln(new / old)."]),
      mat("Match what you observe to the kind of problem.", [["a sensor now reports in °F instead of °C", "data drift (input change)"], ["same inputs, but a new supplier's parts fail differently", "concept drift (relationship change)"], ["half the rows arrive with a missing field", "pipeline or operations fault"], ["alerts doubled after a threshold edit", "configuration change"]])],
    xfer: "Choose three features of your credit model to monitor and write the action for PSI above 0.25." });

  C({ id: "pf-report", m: "m30", t: "Reporting results honestly", goal: "write a result statement that a reviewer cannot pick apart.", min: 7,
    pre: ["Which statement is the strongest for a report?", ["Test ROC AUC 0.7745 on 6,000 held-out rows (dummy 0.5); CV 0.7826 ± 0.0066; threshold 0.5 gives recall 0.347", "The model is 82% accurate", "The model performs very well", "AUC is 0.77"], 0, "It names the metric, the data it was measured on, the baseline, the uncertainty and the operating point."],
    idea: "A complete result statement has six parts:\n1 **What was predicted and for what decision.**\n2 **Data**: source, size, time period, target rate, known problems.\n3 **Method**: split, preprocessing, models tried, how the final one was chosen.\n4 **Result**: metric with baseline, uncertainty and the operating point (threshold, confusion matrix).\n5 **Limits**: what was not checked, what could invalidate it.\n6 **Next step**: the cheapest action that would most reduce uncertainty.\nSeparate what was **run and verified** from what is **expected**. Keep every number traceable to a cell that produced it.",
    trace: "weak:    'The random forest performed best with 82% accuracy.'\n\nstrong:  'On 6,000 held-out clients the tuned random forest reached ROC AUC 0.7745\n          (cross-validation 0.7826 +/- 0.0066; a no-skill model scores 0.5).\n          At threshold 0.5 it flags 701 clients, of whom 461 default (precision 0.658),\n          and misses 866 of 1,327 defaulters (recall 0.347).\n          Accuracy is 0.8157 against 0.7788 for predicting that nobody defaults.\n          Not checked: calibration, stability over time, performance by client group.'",
    ex: [ord("Order the parts of a model report.", ["The decision the model supports", "Data: source, size, target rate, known issues", "Method: split, preprocessing, model selection", "Results against a baseline, with uncertainty", "Limitations and next steps"], "Readers need the decision first and the caveats before they act."),
      code("Write statement(metric, test, cv_mean, cv_sd, baseline, n_test) returning exactly this sentence format: 'Test ROC AUC 0.7745 on 6,000 rows (baseline 0.5000); CV 0.7826 ± 0.0066.' with 4 decimals and a thousands separator.", `def statement(metric, test, cv_mean, cv_sd, baseline, n_test):
    ...

print(statement("ROC AUC", 0.774496, 0.782595, 0.006644, 0.5, 6000))`, `def statement(metric, test, cv_mean, cv_sd, baseline, n_test):
    return f"Test {metric} {test:.4f} on {n_test:,} rows (baseline {baseline:.4f}); CV {cv_mean:.4f} ± {cv_sd:.4f}."

print(statement("ROC AUC", 0.774496, 0.782595, 0.006644, 0.5, 6000))`, [["matches the required sentence", "statement('ROC AUC', 0.774496, 0.782595, 0.006644, 0.5, 6000) == 'Test ROC AUC 0.7745 on 6,000 rows (baseline 0.5000); CV 0.7826 ± 0.0066.'"], ["works for another metric and size", "statement('MAE', 3.14159, 3.0, 0.25, 4.5, 1234567) == 'Test MAE 3.1416 on 1,234,567 rows (baseline 4.5000); CV 3.0000 ± 0.2500.'"]], ["Use an f-string with :.4f and :, formats."]),
      mc("Your notebook says 'accuracy 82%' and a reviewer asks 'compared with what?'. The honest answer for your project:", ["77.9% for always predicting no default, so the lift is 3.7 points", "100%", "50%", "It needs no comparison"], 0, "That baseline is the first thing an experienced reviewer checks.", "What does the dummy classifier score?")],
    xfer: "Rewrite the conclusion of your credit report using the six parts, with only verified numbers." });

  C({ id: "pf-interview", m: "m30", t: "Explaining your project in an interview", goal: "answer the standard technical questions about your own project with evidence.", min: 8,
    pre: ["An interviewer asks: 'Why did you choose ROC AUC?'. The best kind of answer:", ["It measures ranking across all thresholds, which suits an imbalanced target; I then chose the threshold separately from costs", "Everyone uses it", "It was the highest number", "The assignment said so"], 0, "Name the property that fits the problem and what the metric does not cover."],
    idea: "Interview questions about a project follow a pattern. Prepare an evidence-backed answer for each:\n**Why this metric?** → what it measures, what it ignores, what the baseline scores.\n**How do you know it generalizes?** → split design, CV-to-test gap, leakage controls.\n**Why this model?** → what you compared, the size of the differences relative to the noise, the tie-breaker.\n**What would you do differently?** → the issues you found yourself.\n**What is it worth?** → the decision, the error costs, the operating point.\nSay 'I do not know, and here is how I would find out' when that is the truth. Never claim a result you did not produce.",
    trace: "Q: 'Is your model good?'\n\nclaim      It ranks defaulters above non-defaulters 77% of the time (test ROC AUC 0.7745).\nevidence   6,000 held-out clients; cross-validation agreed within 0.008.\ncomparison A no-skill ranking scores 0.5; accuracy beats the do-nothing baseline by 3.7 points.\nlimit      At the default threshold it misses 65% of defaulters, so the threshold must be set from costs.\nnext       Choose the threshold on validation data with the lender's two error costs.",
    ex: [mat("Match each interview question to the evidence from your credit project.", [["How do you know it is not overfitting?", "CV AUC 0.7826 versus test 0.7745: a gap of 0.008"], ["Is 82% accuracy good?", "the dummy scores 77.9%; recall is only 34.7%"], ["Why a random forest?", "best CV AUC, though all four models were within about 0.006"], ["What is the main weakness?", "866 of 1,327 defaulters are missed at threshold 0.5"]], "Every answer is a number with its comparison."),
      mc("You are asked about a technique you have not used (say, SHAP). The best response:", ["Say what you know it does, that you have not applied it, and how you would on your project", "Bluff", "Change the subject", "Say it is not important"], 0, "Honest limits plus a concrete plan read as competence.", "What can you say truthfully?"),
      ord("Order a two-minute project walkthrough.", ["The business question and the decision", "The data and its problems", "How you validated and what you compared", "The result against the baseline", "What you would do next"], "Lead with why it matters; finish with judgment.")],
    xfer: "Record yourself answering 'walk me through your credit default project' in two minutes, then check every number against the verified results page." });
})();
