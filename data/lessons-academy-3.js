/* Academy part 3: M21–M30 and eight advanced lessons X01–X08. */
MLDATA.lessons.push(
{id:"m21",t:"Decision trees, bagging and random forests",tr:"A",mod:"M21",fam:"Ensembles",lvl:3,min:40,pre:["m19"],
 obj:"trace how a tree chooses a split, explain why averaging trees reduces variance, and read importances with caution.",
 why:"Tree ensembles are the default strong model for tables: no scaling, mixed types, interactions for free.",
 model:"A tree plays twenty questions with the data, each question chosen to make the two resulting groups as pure as possible. One tree is jumpy. A forest asks hundreds of slightly different trees and averages them, like averaging many noisy gauges.",
 tech:"Gini impurity for a node with positive share p: 2p(1 − p). A split's quality = size-weighted impurity of the children; the tree takes the best split greedily, then recurses. Regression trees minimize squared error and predict leaf means.\nBrakes: `max_depth`, `min_samples_leaf`, cost-complexity pruning (`ccp_alpha`).\nBagging: train each tree on a bootstrap resample, average. Random forest adds a random subset of features at each split (`max_features`) to decorrelate trees. Extra Trees also randomizes the split thresholds.\nOut-of-bag (OOB) score: each tree is tested on rows it did not draw, a free validation estimate.\nImpurity importance favors high-cardinality features and splits credit among correlated ones; cross-check with permutation importance.\nVoting combines different model types; stacking trains a meta-model on their out-of-fold predictions; blending does the same with one holdout set.",
 ex:"Node: 10 parts, 4 bad → Gini = 2·0.4·0.6 = 0.48. Split into (4 parts, 3 bad) and (6 parts, 1 bad): Gini 0.375 and 0.278. Weighted = 0.4·0.375 + 0.6·0.278 = 0.317. Impurity fell by 0.163.",
 viz:{lab:"boundary"},
 code:`from sklearn.datasets import make_classification
from sklearn.ensemble import BaggingClassifier, ExtraTreesClassifier, RandomForestClassifier, StackingClassifier, VotingClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_val_score
from sklearn.tree import DecisionTreeClassifier, export_text

X, y = make_classification(n_samples=1200, n_features=12, n_informative=5, flip_y=0.05, random_state=0)
print(export_text(DecisionTreeClassifier(max_depth=2, random_state=0).fit(X, y)))
models = {"one deep tree": DecisionTreeClassifier(random_state=0),
          "bagging (50 trees)": BaggingClassifier(DecisionTreeClassifier(), n_estimators=50, random_state=0),
          "random forest": RandomForestClassifier(100, random_state=0), "extra trees": ExtraTreesClassifier(100, random_state=0)}
models["voting"] = VotingClassifier([("lr", LogisticRegression(max_iter=1000)), ("rf", models["random forest"])], voting="soft")
models["stacking"] = StackingClassifier([("lr", LogisticRegression(max_iter=1000)), ("rf", RandomForestClassifier(50, random_state=0))], cv=3)
for name, m in models.items():
    print(f"{name:20s} CV ROC AUC {cross_val_score(m, X, y, cv=5, scoring='roc_auc').mean():.3f}")
print("OOB accuracy:", round(RandomForestClassifier(100, oob_score=True, random_state=0).fit(X, y).oob_score_, 3))`,
 notes:[["export_text(tree)","print the learned rules"],["oob_score=True","score each tree on the rows left out of its bootstrap sample"],["voting='soft'","average predicted probabilities"]],
 quiz:[{q:"A node holds 20 parts, 5 defective. What is its Gini impurity?",n:0.375,tol:0.001,h:"2·p·(1 − p) with p = 0.25.",w:"2 × 0.25 × 0.75 = 0.375."},
  {q:"Why does a random forest usually beat one deep tree?",o:["Averaging many decorrelated trees cancels much of their individual error","Each tree is deeper","It uses a better loss function","It scales the features"],a:0,h:"Think of averaging noisy measurements.",w:"Variance falls with averaging, more so when the trees disagree in different ways."}],
 pit:["Reading impurity importance as causal or as a ranking among correlated features.","Unlimited depth on small noisy data.","Expecting trees to extrapolate a trend."],alt:"Boosting (m22) usually edges out forests when tuned; a single shallow tree when rules must be read aloud.",
 ie:"A depth-3 tree on scrap data gives rules like 'die temperature > 212 °C and cycle < 28 s': something a process engineer can check on the floor.",
 iq:"How does a random forest reduce overfitting?",ia:"Bootstrap samples plus random feature subsets make trees differ; averaging reduces variance; each tree still low-bias; OOB estimate; limits: no extrapolation, importance caveats.",
 xfer:"In the lab compare tree depth 8 with forest depth 8. Report the holdout accuracy of each and explain the difference in one sentence.",ms:["tree","tree-reg","rf","rf-reg","extratrees","bagging","voting","stacking","blending"]},

{id:"m22",t:"Boosting and a first look at neural networks",tr:"A",mod:"M22",fam:"Ensembles",lvl:3,min:40,pre:["m21"],
 obj:"explain boosting as sequential error correction, name its key settings, and describe a neural network's forward pass.",
 why:"Gradient boosting wins most tabular benchmarks. Neural networks dominate images, text and sound.",
 model:"Boosting is a relay of weak learners: each small tree studies what the team so far got wrong and adds a correction, scaled down by the learning rate. A neural network is layers of weighted sums, each passed through a bend (activation) so the stack can model curves.",
 tech:"AdaBoost reweights misclassified rows. Gradient boosting fits each new tree to the gradient of the loss (for squared error, the residuals): F ← F + η·tree.\nSettings: `learning_rate` η (smaller needs more trees), `n_estimators`, tree depth or leaves, subsampling, early stopping on a validation set.\nHistogram boosting bins features for speed (scikit-learn `HistGradientBoosting*`, LightGBM). XGBoost adds regularized objectives; CatBoost handles categories natively with ordered boosting. All accept missing values.\nNeuron: a = g(w·x + b). Layer: many neurons. Network: layers in sequence. Training: gradient descent with gradients from backpropagation. Details in lesson x01.\nMore capacity helps only while validation error falls; small tabular data often favors boosting over networks.",
 ex:"True cycle time 20 s. Start with the mean 16. Residual 4. Tree 1 predicts +3 → with η = 0.5 the model moves to 17.5. New residual 2.5. Tree 2 predicts +2 → 18.5. Each step closes part of the gap.",
 viz:{table:{head:["Round","Model output (s)","Residual (s)","Tree predicts","Added (× 0.5)"],rows:[["0","16.0","4.0","+3.0","+1.5"],["1","17.5","2.5","+2.0","+1.0"],["2","18.5","1.5","+1.2","+0.6"],["3","19.1","0.9","…","…"]]},note:"Illustrative numbers from the worked example: learning rate 0.5, target 20 s."},
 code:`from sklearn.datasets import make_classification
from sklearn.ensemble import AdaBoostClassifier, GradientBoostingClassifier, HistGradientBoostingClassifier
from sklearn.model_selection import cross_val_score, train_test_split
from sklearn.neural_network import MLPClassifier
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

X, y = make_classification(n_samples=2000, n_features=20, n_informative=8, random_state=0)
models = {"AdaBoost": AdaBoostClassifier(n_estimators=100, random_state=0),
          "gradient boosting": GradientBoostingClassifier(random_state=0),
          "hist gradient boosting": HistGradientBoostingClassifier(early_stopping=True, random_state=0),
          "small neural net": make_pipeline(StandardScaler(), MLPClassifier((32, 16), max_iter=500, random_state=0))}
for name, m in models.items():
    print(f"{name:23s} CV ROC AUC {cross_val_score(m, X, y, cv=3, scoring='roc_auc').mean():.3f}")
X_tr, X_va, y_tr, y_va = train_test_split(X, y, random_state=0)
gb = GradientBoostingClassifier(n_estimators=150, learning_rate=0.1, random_state=0).fit(X_tr, y_tr)
acc = [(p == y_va).mean() for p in gb.staged_predict(X_va)]
print("validation accuracy after 10 / 50 / 150 trees:", round(acc[9], 3), round(acc[49], 3), round(acc[149], 3))`,
 notes:[["learning_rate","how much of each tree's correction is kept"],["early_stopping=True","stop adding trees when a held-out score stops improving"],["staged_predict","predictions after each boosting round"]],
 quiz:[{q:"In gradient boosting for squared error, each new tree is fitted to:",o:["the current residuals","the original target","a bootstrap sample of the target","random noise"],a:0,h:"Sequential error correction.",w:"Residuals are the negative gradient of squared-error loss."},
  {q:"Model output 30, target 38, next tree predicts +6, learning rate 0.1. New output?",n:30.6,tol:0.001,h:"Add learning rate × tree prediction.",w:"30 + 0.1 × 6 = 30.6."}],
 pit:["Too many trees with a high learning rate and no early stopping.","Comparing a tuned booster with an untuned baseline.","Using a neural network on 500 tabular rows because it sounds advanced."],alt:"Random forests need less tuning; linear models when relationships are simple and must be explained.",
 ie:"Yield and energy models in process plants are commonly gradient-boosted trees: they absorb missing sensor values and nonlinear set-point effects.",
 iq:"Bagging versus boosting: what is the difference?",ia:"Bagging trains independent models in parallel on resamples and averages (cuts variance); boosting trains sequentially on errors (cuts bias, can overfit); settings and early stopping; both tree-based typically.",
 xfer:"Rerun the code with learning_rate 1.0 and report the three staged accuracies. Explain what changed.",ms:["adaboost","gbc","gbr","histgb","xgboost","lightgbm","catboost","mlp"]},

{id:"m23",t:"Imbalanced data, thresholds, calibration and costs",tr:"A",mod:"M23",fam:"Model evaluation",lvl:3,min:40,pre:["m18","m19"],
 obj:"handle a rare positive class with class weights or in-fold resampling, check calibration, and pick a threshold from a cost table.",
 why:"Failures, defects and fraud are rare. The default 0.5 threshold and accuracy both fail there.",
 model:"The model ranks cases by risk. Imbalance does not break ranking; it breaks naive decisions. You fix decisions with the threshold and, if needed, by telling the learner that a missed positive costs more.",
 tech:"`class_weight='balanced'` scales each class's loss by n / (classes × class count).\nResampling: random under- or over-sampling, SMOTE (synthetic minority over-sampling: new points between minority neighbors). Only ever inside training folds (`imblearn.pipeline.Pipeline`), never on validation or test data.\nResampling and weighting distort predicted probabilities; recalibrate if you need them.\nCalibration: reliability curve; `CalibratedClassifierCV` with sigmoid (Platt) or isotonic.\nExpected cost at threshold t = FN(t)·c_FN + FP(t)·c_FP. With calibrated probabilities the cost-minimizing threshold is c_FP / (c_FP + c_FN).\nCapacity view: flag the top N the team can handle and report precision and recall there. Check metrics per subgroup.",
 ex:"A missed failure costs 5,000; a false alarm 250. Threshold = 250 / (250 + 5,000) = 0.048: alert whenever the calibrated failure probability exceeds about 5%.",
 viz:{lab:"threshold"},
 code:`import numpy as np
from sklearn.calibration import CalibratedClassifierCV
from sklearn.datasets import make_classification
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import brier_score_loss, precision_score, recall_score
from sklearn.model_selection import train_test_split

X, y = make_classification(n_samples=6000, n_features=10, weights=[0.96], random_state=0)
X_tr, X_te, y_tr, y_te = train_test_split(X, y, stratify=y, random_state=0)
for name, m in [("plain", LogisticRegression(max_iter=1000)), ("class_weight=balanced", LogisticRegression(max_iter=1000, class_weight="balanced")),
                ("balanced + calibrated", CalibratedClassifierCV(LogisticRegression(max_iter=1000, class_weight="balanced"), cv=3))]:
    p = m.fit(X_tr, y_tr).predict_proba(X_te)[:, 1]
    print(f"{name:22s} recall@0.5 {recall_score(y_te, p >= 0.5):.2f} precision@0.5 {precision_score(y_te, p >= 0.5):.2f} Brier {brier_score_loss(y_te, p):.4f}")
c_fn, c_fp = 5000, 250
t = c_fp / (c_fp + c_fn)
print("cost-based threshold:", round(t, 3), "| alerts:", int((p >= t).sum()), "| recall:", round(recall_score(y_te, p >= t), 2))`,
 notes:[["weights=[0.96]","make 96% of the synthetic rows negative"],["class_weight='balanced'","errors on the rare class count more in training"],["CalibratedClassifierCV","refit probabilities so they match observed frequencies"]],
 quiz:[{q:"False alarm costs 100, missed failure costs 900. With calibrated probabilities, the cost-minimizing threshold is:",n:0.1,tol:0.001,h:"c_FP / (c_FP + c_FN).",w:"100 / 1,000 = 0.10."},
  {q:"Where may SMOTE be applied?",o:["Only to the training part of each fold","To the whole dataset before splitting","To the test set to balance it","Anywhere"],a:0,h:"Synthetic points must not leak into evaluation.",w:"Resampling validation or test data fabricates performance."}],
 pit:["Oversampling before the split.","Reporting metrics on a rebalanced test set.","Trusting probabilities after class weighting without recalibration."],alt:"Often the simplest fix is no resampling at all: keep the data, move the threshold.",
 ie:"A maintenance crew can inspect 10 machines a week. Rank by risk, take the top 10, and report how many real failures that list contained last quarter.",
 iq:"How do you deal with class imbalance?",ia:"Right metric (PR, recall at capacity); stratified or group CV; threshold from costs; class weights; resampling only in training folds; calibrate; monitor base-rate drift.",
 xfer:"In the lab, find the lowest-cost threshold for cost ratios 1:1, 5:1 and 20:1 and tabulate precision and recall at each.",ms:["logreg","histgb"]},

{id:"m24",t:"Clustering: finding groups without labels",tr:"A",mod:"M24",fam:"Unsupervised",lvl:3,min:40,pre:["m13"],
 obj:"run and compare k-means, hierarchical, DBSCAN and Gaussian mixtures, and judge clusters without pretending they are ground truth.",
 why:"Grouping machines, products or customers is often the first step toward different policies for each group.",
 model:"k-means plants k flags and moves each to the center of the points closest to it until nothing changes. DBSCAN walks through crowds: dense regions are clusters, loners are noise. Hierarchical clustering merges the two closest groups repeatedly, drawing a family tree.",
 tech:"k-means minimizes inertia = Σ squared distance to assigned centroid; needs k, scaled features, several starts (`n_init`); finds round, similar-size groups.\nSilhouette for a point: (b − a)/max(a, b), a = mean distance to own cluster, b = to nearest other cluster; near 1 is good, near 0 overlapping.\nElbow: plot inertia against k and look for the bend. Inertia always falls with k.\nAgglomerative: linkage (ward, average, complete) defines group distance; cut the dendrogram at a height.\nDBSCAN: `eps` radius and `min_samples`; any shape; labels noise −1; struggles with varying density. HDBSCAN removes the single eps by building a density hierarchy.\nGaussian mixture: soft membership probabilities, elliptical clusters, BIC to choose the number.\nMean shift climbs to density peaks; spectral clustering cuts a similarity graph and handles non-convex shapes.",
 ex:"Point with a = 1.0 and b = 3.0: silhouette = (3 − 1)/3 = 0.67.",
 viz:{lab:"cluster"},
 code:`from sklearn.cluster import DBSCAN, HDBSCAN, AgglomerativeClustering, KMeans, MeanShift, SpectralClustering
from sklearn.datasets import make_blobs, make_moons
from sklearn.metrics import adjusted_rand_score, silhouette_score
from sklearn.mixture import GaussianMixture
from sklearn.preprocessing import StandardScaler

Xb, _ = make_blobs(n_samples=400, centers=3, random_state=0); Xb = StandardScaler().fit_transform(Xb)
for k in (2, 3, 4, 5):
    km = KMeans(n_clusters=k, n_init=10, random_state=0).fit(Xb)
    print(f"k={k} inertia {km.inertia_:7.1f} silhouette {silhouette_score(Xb, km.labels_):.3f}")
print("GMM BIC for 2/3/4 components:", [round(GaussianMixture(k, random_state=0).fit(Xb).bic(Xb)) for k in (2, 3, 4)])
Xm, ym = make_moons(n_samples=400, noise=0.06, random_state=0); Xm = StandardScaler().fit_transform(Xm)
algos = {"k-means": KMeans(2, n_init=10, random_state=0), "agglomerative (ward)": AgglomerativeClustering(2), "DBSCAN": DBSCAN(eps=0.3),
         "HDBSCAN": HDBSCAN(min_cluster_size=15), "spectral": SpectralClustering(2, affinity="nearest_neighbors", random_state=0), "mean shift": MeanShift()}
for name, a in algos.items():       # the true moon labels are used only to score this demo
    print(f"{name:21s} agreement with the two moons (ARI): {adjusted_rand_score(ym, a.fit_predict(Xm)):.2f}")`,
 notes:[["n_init=10","run k-means from 10 random starts, keep the best"],["silhouette_score","mean silhouette over all points"],["adjusted_rand_score","agreement with known labels; usable only when a reference exists"]],
 quiz:[{q:"A point's mean distance to its own cluster is 2; to the nearest other cluster, 5. Its silhouette?",n:0.6,tol:0.001,h:"(b − a) / max(a, b).",w:"(5 − 2) / 5 = 0.6."},
  {q:"Why can't you choose k by picking the lowest inertia?",o:["Inertia always decreases as k increases","Inertia is random","Lower inertia means worse clusters","Inertia ignores the data"],a:0,h:"What happens when k equals the number of points?",w:"It reaches zero with one point per cluster. Use the elbow, silhouette, stability and usefulness."}],
 pit:["Unscaled features.","Treating cluster labels as truth and then 'predicting' them.","Forcing k-means on elongated or nested shapes."],alt:"If you have a target, a supervised model usually answers the business question more directly.",
 ie:"Clustering machines by (mean vibration, temperature, load) often reveals operating modes; each mode then gets its own alarm limits.",
 iq:"How do you evaluate a clustering?",ia:"Internal indices (silhouette), stability under resampling, whether experts can name and act on clusters, external labels if any; no single correct answer; sensitivity to scaling and k.",
 xfer:"In the lab, on the moons data, list the k-means result at k = 2 and the DBSCAN result at eps 0.3 and 0.15. Explain each outcome.",ms:["kmeans","hier","dbscan","hdbscan","gmm","meanshift","spectral"]},

{id:"m25",t:"Dimensionality reduction and anomaly detection",tr:"A",mod:"M25",fam:"Unsupervised",lvl:3,min:45,pre:["m24"],
 obj:"compute explained variance from PCA, say what loadings mean, avoid over-reading 2-D embeddings, and set an anomaly threshold with its trade-off.",
 why:"Sensor data has hundreds of correlated channels. PCA compresses them; anomaly detection finds the reading that does not belong.",
 model:"PCA finds the direction along which the cloud of points is longest, then the next longest at right angles, and so on; keeping the first few is like describing a sheet-metal part by length and width and ignoring thickness. An anomaly detector scores how hard a point is to explain by the bulk of the data.",
 tech:"PCA: center (and usually standardize), eigen-decompose the covariance matrix, or equivalently take the SVD (singular value decomposition) X = UΣVᵀ. Explained variance ratio of component i = λᵢ / Σλ. Loadings: each component's weights on the original features. Reconstruction error = what the dropped components held.\nTruncated SVD works on sparse matrices (text). ICA separates independent sources. LDA as a projection uses labels to maximize class separation. Selection keeps original columns; extraction builds new ones.\nt-SNE and UMAP make 2-D maps that preserve neighborhoods; distances between clusters and cluster sizes in those maps are not meaningful.\nAnomaly methods: z-score or IQR limits; Isolation Forest (anomalies are isolated in few random splits); Local Outlier Factor (density compared with neighbors); One-Class SVM (boundary around normal data); autoencoder or PCA reconstruction error.\nEvery method outputs a score; the threshold sets alerts against misses.",
 ex:"Eigenvalues 4.2, 1.1, 0.5, 0.2 (sum 6.0). PC1 explains 70%, PC1 + PC2 explain 88.3%.",
 viz:{lab:"pca"},
 code:`import numpy as np
from sklearn.decomposition import PCA, FastICA, TruncatedSVD
from sklearn.ensemble import IsolationForest
from sklearn.neighbors import LocalOutlierFactor
from sklearn.preprocessing import StandardScaler
from sklearn.svm import OneClassSVM

rng = np.random.default_rng(0); n = 500
load = rng.normal(0, 1, n); heat = rng.normal(0, 1, n)                       # two hidden drivers
X = np.column_stack([load + 0.1 * rng.normal(size=n) for _ in range(4)] + [heat + 0.1 * rng.normal(size=n) for _ in range(4)])
X[-10:] += rng.normal(0, 4, (10, 8))                                           # 10 injected anomalies
Z = StandardScaler().fit_transform(X)
pca = PCA().fit(Z)
print("explained variance ratio:", pca.explained_variance_ratio_[:4].round(3))
print("PC1 loadings:", pca.components_[0].round(2))
recon = PCA(2).fit(Z); err = ((Z - recon.inverse_transform(recon.transform(Z))) ** 2).sum(1)
detectors = {"PCA reconstruction error": err >= np.sort(err)[-10], "Isolation Forest": IsolationForest(contamination=0.02, random_state=0).fit_predict(Z) == -1,
             "Local Outlier Factor": LocalOutlierFactor(contamination=0.02).fit_predict(Z) == -1, "One-Class SVM": OneClassSVM(nu=0.02).fit_predict(Z) == -1}
for name, flag in detectors.items(): print(f"{name:25s} flagged {int(flag.sum()):2d} | injected caught {int(flag[-10:].sum())} of 10")
print("TruncatedSVD / ICA output shapes:", TruncatedSVD(2).fit_transform(Z).shape, FastICA(2, random_state=0).fit_transform(Z).shape)`,
 notes:[["explained_variance_ratio_","share of total variance per component"],["components_","loadings: one row per component"],["contamination=0.02","expected share of anomalies; this sets the threshold"]],
 quiz:[{q:"Eigenvalues are 6, 3 and 1. What share of variance does the first component explain, in percent?",n:60,tol:0.01,h:"6 / (6 + 3 + 1).",w:"6 / 10 = 60%."},
  {q:"Two clusters sit far apart in a t-SNE plot. You may conclude:",o:["Points within each cluster are near neighbors; the gap size itself means little","The clusters are very different by exactly that distance","There are exactly two groups in the data","The larger cluster has more variance"],a:0,h:"t-SNE preserves local neighborhoods.",w:"Global distances and cluster sizes are distorted by the method and its perplexity setting."}],
 pit:["PCA without standardizing mixed-unit features.","Calling every anomaly a fault.","Fitting the detector on data that already contains the faults you want to find, unknowingly."],alt:"When even a few fault labels exist, a supervised classifier usually beats unsupervised detection.",
 ie:"Multivariate SPC uses exactly this: Hotelling's T² on the PCA scores and the squared prediction error (Q statistic) on the residual.",
 iq:"What does PCA do, and what are its limits?",ia:"Orthogonal directions of maximum variance; decorrelates and compresses; linear only; variance is not relevance to a target; components can be hard to name; scale-sensitive.",
 xfer:"In the lab, set correlation 0.5 and 0.95 and record PC1's share. Then explain why eight sensors driven by two hidden factors need only two components.",ms:["pca","svd","ica","lda-proj","tsne","umap","iqr-z","iforest","lof","ocsvm","ae-anomaly"]},

{id:"m26",t:"Time series and forecasting",tr:"A",mod:"M26",fam:"Time series",lvl:3,min:45,pre:["m11"],
 obj:"decompose a series, build naive baselines, fit smoothing and ARIMA-type models, and validate with a walk-forward backtest.",
 why:"Demand, throughput and energy plans all rest on forecasts, and the commonest error is validating them with shuffled data.",
 model:"A series is level + trend + season + noise. A forecast may use only the past. The honest test replays history: stand at each past date, forecast forward, then reveal what happened.",
 tech:"Baselines: naive (last value), seasonal-naive (value one season ago), moving average.\nSimple exponential smoothing: level ← α·y + (1 − α)·level. Holt adds trend; Holt-Winters (ETS) adds season.\nARIMA(p, d, q): p autoregressive lags, d differences to remove trend, q moving-average error terms; SARIMA adds seasonal terms.\nFeature-based ML: lags, rolling means and calendar features fed to boosted trees; exogenous variables (price, promotions, weather) enter as extra columns, or as `exog` in SARIMAX. Rolling features must use only earlier rows.\nErrors: MAE; MAPE (undefined at zero demand); MASE = MAE / MAE of the naive forecast, below 1 beats naive.\nWalk-forward (expanding window) validation; report error by horizon. Prediction intervals widen with horizon.",
 ex:"Demand 100, 110, 120 and α = 0.5 starting at level 100: after 110 → 105; after 120 → 112.5. Forecast for the next period: 112.5.",
 viz:{lab:"forecast"},
 code:`import numpy as np, pandas as pd
from sklearn.ensemble import HistGradientBoostingRegressor
from statsmodels.tsa.arima.model import ARIMA
from statsmodels.tsa.holtwinters import ExponentialSmoothing

rng = np.random.default_rng(0); t = np.arange(72)
y = pd.Series(200 + 1.5 * t + 30 * np.sin(2 * np.pi * t / 12) + rng.normal(0, 8, 72), index=pd.date_range("2021-01-01", periods=72, freq="MS"))
train, test = y[:60], y[60:]
mae = lambda f: float(np.abs(test.values - np.asarray(f)).mean())
print("seasonal-naive MAE:", round(mae(train[-12:].values), 1))
ets = ExponentialSmoothing(train, trend="add", seasonal="add", seasonal_periods=12).fit()
print("Holt-Winters MAE:", round(mae(ets.forecast(12)), 1))
sar = ARIMA(train, order=(1, 1, 1), seasonal_order=(0, 1, 1, 12)).fit()
print("SARIMA MAE:", round(mae(sar.forecast(12)), 1))
df = pd.DataFrame({"y": y, "lag1": y.shift(1), "lag12": y.shift(12), "month": y.index.month}).dropna()
gb = HistGradientBoostingRegressor(random_state=0).fit(df.loc[:train.index[-1], ["lag1", "lag12", "month"]], df.loc[:train.index[-1], "y"])
print("boosted trees on lags, one-step MAE:", round(mae(gb.predict(df.loc[test.index, ["lag1", "lag12", "month"]])), 1))`,
 notes:[["y.shift(12)","the value 12 rows earlier: a lag feature that uses only the past"],["seasonal_periods=12","one season is 12 months"],["order=(p, d, q)","ARIMA's three counts"]],
 quiz:[{q:"Level is 200, new observation 240, α = 0.25. New level under simple exponential smoothing?",n:210,tol:0.001,h:"α·y + (1 − α)·level.",w:"0.25 × 240 + 0.75 × 200 = 210."},
  {q:"Why is shuffled k-fold cross-validation wrong for forecasting?",o:["Training folds would contain the future of the validation rows","It is too slow","Time series have no labels","It uses too little data"],a:0,h:"What may a forecast use?",w:"Shuffling leaks future information. Use walk-forward splits."}],
 pit:["MAPE with zeros or tiny volumes.","Rolling features computed with the current value included.","Reporting one overall error instead of error per horizon.","Tree models trained on raw levels cannot follow a trend past the range they saw (the last line of the code shows it); model the change from a lag instead, as the tree-forecasting model page does."],alt:"For many related series, one global boosted model across all series; for intermittent demand, Croston-type methods.",
 ie:"Safety stock = z × forecast-error standard deviation × √lead time. A better forecast shows up directly as less inventory.",
 iq:"How would you validate a demand forecast?",ia:"Seasonal-naive baseline; walk-forward backtest at the real horizon and cadence; MAE or MASE by horizon; no future leakage in features; intervals; monitor after launch.",
 xfer:"In the lab, find the method and setting with the lowest MAE. Does it beat seasonal-naive? Explain what that means for which model to deploy.",ms:["naive-fc","ma-smooth","ets","arima","sarima","tree-fc","exog-fc"]},

{id:"m27",t:"SQL and data workflows",tr:"A",mod:"M27",fam:"Data manipulation",lvl:2,min:40,pre:["m06"],
 obj:"write SELECT queries with filters, aggregates, joins and window functions, and explain keys.",
 why:"Plant and business data live in databases. Pulling the right table correctly is half of most analyst jobs.",
 model:"A query describes the table you want, not the steps to build it. Read it in the order the database does: FROM (which tables), WHERE (which rows), GROUP BY (which bins), HAVING (which bins to keep), SELECT (which columns), ORDER BY.",
 tech:"`SELECT cols FROM t WHERE cond GROUP BY k HAVING agg_cond ORDER BY c`.\nAggregates: COUNT, SUM, AVG, MIN, MAX. NULL is 'unknown'; `COUNT(col)` skips NULLs.\nJoins: INNER keeps matches; LEFT keeps all left rows with NULLs where unmatched. A primary key identifies a row; a foreign key points to another table's primary key. Joining on a non-unique key multiplies rows.\nWindow functions compute across related rows without collapsing them: `AVG(x) OVER (PARTITION BY line ORDER BY day ROWS BETWEEN 2 PRECEDING AND CURRENT ROW)` is a 3-row moving average; `ROW_NUMBER()`, `RANK()`, `LAG(x)`.\nCTE: `WITH name AS (SELECT …)` names a sub-result.\nETL/ELT pipelines schedule these extracts; APIs and files are other sources.",
 ex:"`SELECT line, SUM(scrap) * 1.0 / SUM(units) FROM lots GROUP BY line` gives the true scrap rate per line (total over total), unlike averaging each lot's rate.",
 viz:{flow:["FROM lots JOIN lines ON lots.line_id = lines.id","WHERE day >= '2026-03-01'","GROUP BY line","HAVING SUM(units) > 1000","SELECT line, SUM(scrap)*1.0/SUM(units)","ORDER BY 2 DESC"],note:"The order a database evaluates a query, which differs from the order you write it."},
 code:`import sqlite3
con = sqlite3.connect(":memory:")
con.executescript("""
CREATE TABLE lines(id INTEGER PRIMARY KEY, name TEXT);
CREATE TABLE lots(lot INTEGER PRIMARY KEY, line_id INTEGER REFERENCES lines(id), day TEXT, units INTEGER, scrap INTEGER);
INSERT INTO lines VALUES (1,'L1'),(2,'L2'),(3,'L3');
INSERT INTO lots VALUES (1,1,'2026-03-01',500,12),(2,1,'2026-03-02',480,30),(3,1,'2026-03-03',510,9),
                        (4,2,'2026-03-01',495,15),(5,2,'2026-03-02',505,8),(6,2,'2026-03-03',490,21);
""")
q1 = """SELECT l.name, SUM(t.units) AS units, ROUND(100.0 * SUM(t.scrap) / SUM(t.units), 2) AS scrap_pct
        FROM lines l LEFT JOIN lots t ON t.line_id = l.id GROUP BY l.name ORDER BY l.name"""
for row in con.execute(q1): print(row)                       # L3 has no lots: LEFT JOIN keeps it with NULLs
q2 = """SELECT line_id, day, scrap,
               ROUND(AVG(scrap) OVER (PARTITION BY line_id ORDER BY day ROWS BETWEEN 1 PRECEDING AND CURRENT ROW), 1) AS avg2,
               scrap - LAG(scrap) OVER (PARTITION BY line_id ORDER BY day) AS change
        FROM lots ORDER BY line_id, day"""
for row in con.execute(q2): print(row)`,
 notes:[["LEFT JOIN … ON","keep every row of the left table"],["GROUP BY","one output row per group"],["OVER (PARTITION BY … ORDER BY …)","a window: compute across related rows, keep every row"],["LAG(x)","the previous row's value within the window"]],
 quiz:[{q:"Line L1 has lots with (units, scrap) = (500, 12), (480, 30), (510, 9). What is SUM(scrap) * 100.0 / SUM(units), to two decimals?",n:3.42,tol:0.01,h:"51 / 1490.",w:"51 / 1,490 = 3.42%."},
  {q:"Which clause filters groups after aggregation?",o:["HAVING","WHERE","ORDER BY","PARTITION BY"],a:0,h:"WHERE runs before grouping.",w:"WHERE filters rows; HAVING filters groups."}],
 pit:["Joining on a non-unique key and double-counting.","Filtering a LEFT JOIN's right table in WHERE, which turns it into an inner join.","`AVG` of percentages instead of ratio of sums."],alt:"pandas does all of this in memory (m06); use SQL when the data is large or lives in a database.",
 ie:"OEE dashboards are GROUP BY line, shift over the MES event table, with window functions for rolling 7-day figures.",
 iq:"What is the difference between WHERE and HAVING, and between INNER and LEFT JOIN?",ia:"WHERE filters rows before grouping, HAVING filters groups after; INNER keeps only matches, LEFT keeps all left rows with NULLs; mention key uniqueness and row-count checks.",
 xfer:"Add a query that ranks days within each line by scrap using RANK() OVER, and one using a CTE to return only each line's worst day.",ms:[]},

{id:"m28",t:"Industrial engineering applications",tr:"A",mod:"M28",fam:"Industrial applications",lvl:3,min:40,pre:["m18","m14"],
 obj:"frame eight common plant problems as data tasks with the right target, split, metric and decision.",
 why:"Employers hire for the framing. The algorithm is usually the easy part.",
 model:"Same four questions every time: what is one row, what is the label and when is it known, what decision follows a prediction, and what does each kind of error cost.",
 tech:"Predictive maintenance: rare-event classification or time-to-failure; group and time splits; recall at alert capacity.\nDefect prediction: classification on process settings; cost-based threshold.\nProcess quality: SPC (statistical process control) monitors stability; a predictive model does not replace a control chart.\nForecasting demand and inventory: seasonal baselines, walk-forward validation, error feeds safety stock.\nThroughput and cycle time: regression; MAE in seconds; bottleneck analysis.\nSafety analytics: very rare events, leading indicators, human oversight, privacy.\nProcess optimization: a predictive model says what tends to happen; a designed experiment (DOE) says what changing a setting does; optimization chooses settings subject to constraints.\nLogistics and energy: routing and scheduling are optimization; load and consumption are forecasting or regression. Simulation (discrete-event) tests policies before the floor does.\nEach of these has a worked case study on the Projects tab.",
 ex:"'Reduce changeover time' is not a prediction task. 'Predict which changeovers will overrun 30 minutes so we can add a second setter' is.",
 viz:{table:{head:["Problem","Task","Split","Lead metric","Case study"],rows:[["Machine failure","classification, rare","by machine / time","PR AUC, recall at capacity","Predictive maintenance"],["Defects","classification","by lot","cost at threshold","Defect classification"],["Cycle time, energy","regression","by time or job","MAE in units","Cycle-time prediction"],["Demand","forecasting","walk-forward","MASE","Demand forecasting"],["Operating modes","clustering, anomaly","stability checks","silhouette, alerts caught","Pattern discovery"],["Service reports","text classification","by author / asset","macro-F1","Text analytics"],["Visual inspection","image classification","by part","recall at false-reject rate","Image inspection"],["Time to failure","survival","by unit","concordance, survival curve","Reliability"],["Best settings","DOE + optimization","randomized runs","effect sizes","DOE decision"]]}},
 code:`import numpy as np
problems = {"failure alerts": dict(p=0.03, c_fn=8000, c_fp=300), "defect holds": dict(p=0.08, c_fn=400, c_fp=60), "safety near-miss flags": dict(p=0.005, c_fn=50000, c_fp=150)}
for name, d in problems.items():
    do_nothing = d["p"] * d["c_fn"]                          # expected cost per unit if you never act
    always_act = (1 - d["p"]) * d["c_fp"]                    # expected cost per unit if you always act
    thr = d["c_fp"] / (d["c_fp"] + d["c_fn"])
    print(f"{name:22s} baseline accuracy {1 - d['p']:.1%} | never act {do_nothing:7.1f} | always act {always_act:7.1f} | act when risk > {thr:.3f}")`,
 notes:[["dict(p=…, c_fn=…)","another way to build a dictionary"],["p * c_fn","expected cost per unit of doing nothing"],["c_fp / (c_fp + c_fn)","risk level above which acting is cheaper"]],
 quiz:[{q:"Failures occur on 3% of machine-weeks. A missed failure costs 8,000 and an inspection 300. Expected cost per machine-week of never inspecting?",n:240,tol:0.01,h:"p × cost of a miss.",w:"0.03 × 8,000 = 240."},
  {q:"A manager asks which oven temperature maximizes yield. The most reliable evidence comes from:",o:["A designed experiment that varies temperature","The coefficient in a model fitted to historical data","Feature importance","A correlation heatmap"],a:0,h:"Prediction is not intervention.",w:"Historical data mixes temperature with everything that changed alongside it. An experiment isolates its effect."}],
 pit:["Promising production gains from an offline score.","Ignoring how the prediction will reach the person who acts.","Random splits on plant data with batches, machines and time."],alt:"Sometimes the right tool is a control chart, a time study or a simulation, not a model.",
 ie:"This whole lesson is the industrial example. Pick the row of the table closest to a role you are applying for and open its case.",
 iq:"Give an example of applying machine learning in manufacturing.",ia:"Concrete problem; row, label, decision, costs; baseline; split that matches deployment; metric; how operators use the output; pilot before claiming benefit.",
 xfer:"For a plant problem you know, fill the five columns of the table and compute the three cost numbers the code prints, with your own cost assumptions.",ms:["rf","histgb","ets","survival"]},

{id:"m29",t:"Reproducibility, deployment and MLOps",tr:"A",mod:"M29",fam:"MLOps",lvl:3,min:40,pre:["m12","m03"],
 obj:"save a full pipeline, reload it, validate incoming data, detect drift, and list what a responsible deployment needs.",
 why:"A model that lives only in a notebook has not delivered anything. One that is deployed and unmonitored is a liability.",
 model:"Ship the whole fixture, not only the cutting tool: preprocessing and model together, with the drawing (versions), an incoming-inspection step (input validation), gauges in service (monitoring) and a way to pull it off the line (rollback).",
 tech:"Serialization: `joblib.dump(pipeline, 'model.joblib')` stores the fitted pipeline; load only files you trust; record library versions.\nEnvironment: `requirements.txt` or a lock file; a container for exact reproduction.\nTests: unit tests for features; a smoke test that the saved model predicts a known row.\nVersioning: code in Git; data and models with hashes or DVC; experiment tracking (MLflow) logs parameters, metrics and artifacts.\nServing: batch scoring on a schedule, or an API (FastAPI) for one row at a time.\nInput validation: column names, types, ranges, unseen categories.\nMonitoring: data drift (inputs change; population stability index, PSI), concept drift (relationship changes), performance once labels arrive, calibration. Retrain on a trigger or schedule; keep the previous version for rollback.\nPrivacy: store the minimum; no personal data in logs. High-stakes uses need human review and compliance sign-off.",
 ex:"PSI = Σ (new% − old%) · ln(new% / old%) over bins. Below 0.1 stable, 0.1–0.25 watch, above 0.25 investigate (common rules of thumb).",
 viz:{flow:["Train pipeline, log parameters and metrics","Save pipeline + versions + data hash","Validate each incoming batch","Score (batch or API)","Monitor drift, performance, calibration","Trigger: retrain, or roll back to previous version"]},
 code:`import io, joblib, numpy as np, sklearn
from sklearn.datasets import make_classification
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

X, y = make_classification(n_samples=1000, n_features=5, random_state=0)
pipe = make_pipeline(StandardScaler(), LogisticRegression()).fit(X, y)
buf = io.BytesIO(); joblib.dump({"model": pipe, "sklearn": sklearn.__version__, "n_features": 5}, buf); buf.seek(0)
bundle = joblib.load(buf)                                    # in practice: a file on disk
def validate(batch, n):
    assert batch.ndim == 2 and batch.shape[1] == n, "wrong number of columns"
    assert np.isfinite(batch).all(), "missing or infinite values"
validate(X[:5], bundle["n_features"]); print("reloaded model predicts:", bundle["model"].predict(X[:5]), "| saved with sklearn", bundle["sklearn"])
def psi(old, new, bins=10):
    edges = np.quantile(old, np.linspace(0, 1, bins + 1)); edges[0], edges[-1] = -np.inf, np.inf
    a, b = np.histogram(old, edges)[0] / len(old) + 1e-6, np.histogram(new, edges)[0] / len(new) + 1e-6
    return float(((b - a) * np.log(b / a)).sum())
rng = np.random.default_rng(0)
print("PSI same distribution:", round(psi(X[:, 0], rng.permutation(X[:, 0])[:500]), 3), "| PSI after a 1-sd shift:", round(psi(X[:, 0], X[:, 0] + X[:, 0].std()), 3))`,
 notes:[["joblib.dump / load","save and restore a fitted pipeline"],["assert … , message","cheap input validation"],["psi(old, new)","population stability index between training and new data"]],
 quiz:[{q:"What should be saved for deployment?",o:["The whole fitted pipeline (preprocessing + model) with library versions","Only the model's coefficients","The training notebook","The test set"],a:0,h:"New data must be transformed exactly as training data was.",w:"Saving the model alone loses the fitted scaler and encoder."},
  {q:"Inputs still look like training data, yet accuracy has dropped since a supplier change. This is most likely:",o:["concept drift: the input–outcome relationship changed","data drift","a software bug only","overfitting"],a:0,h:"Inputs unchanged, relationship changed.",w:"Concept drift needs labels to detect and usually retraining to fix."}],
 pit:["Training-serving skew: features computed differently in production.","Loading pickles from untrusted sources (they can run code).","No owner for the model after launch."],alt:"For a first deployment, a scheduled batch job writing to a table is far simpler than a live API.",
 ie:"Treat a deployed model like a gauge: it has a calibration date, an owner, a check procedure and a tag-out process.",
 iq:"How would you deploy and monitor this model?",ia:"Package the pipeline with versions; validate inputs; batch or API by latency need; log predictions; monitor drift, performance and calibration; retraining trigger; rollback; human review for high-stakes decisions.",
 xfer:"Save the pipeline to a real file, restart Python, reload it, and predict one row. Then write a three-line model card: purpose, data, limits.",ms:[]},

{id:"m30",t:"Capstone: rebuild, report and transfer",tr:"A",mod:"M30",fam:"Foundations",lvl:3,min:120,pre:["m19","m23"],
 obj:"complete one project end to end on your own and defend every choice.",
 why:"Evidence of skill is a project you built, can rerun, and can explain under questions.",
 model:"The capstone is a first-article inspection of you: a fixed checklist, objective checks, and a short report.",
 tech:"Deliverables: 1 problem statement with decision and costs; 2 data audit; 3 split with reasons; 4 baseline; 5 at least two model families in pipelines, tuned comparably; 6 cross-validated comparison on identical folds; 7 threshold or interval from costs; 8 one test evaluation; 9 error analysis by subgroup; 10 limits and next steps; 11 README with how to run; 12 a 2-minute spoken summary.\nRubric (0–3 each): framing, data handling, validation, interpretation, communication, reproducibility.\nTwo routes: rebuild your credit-default project (lesson p14), or take any case study on the Projects tab and redo it with different data settings.",
 ex:"A passing validation section reads: 'Stratified 5-fold on the training set, same folds for all models; preprocessing inside the pipeline; test set used once after selection; CV 0.78, test 0.77.'",
 viz:{flow:["Frame: decision, costs, baseline","Audit and split","Pipelines for two model families","Cross-validate on the same folds","Choose model and threshold on training data","Test once","Error analysis and limits","README + 2-minute summary"]},
 code:`rubric = {"framing": None, "data handling": None, "validation": None, "interpretation": None, "communication": None, "reproducibility": None}
checks = ["baseline reported next to every model score", "all fitted preprocessing inside a Pipeline", "same folds for every model",
          "threshold or interval chosen without the test set", "test set evaluated exactly once", "limits section names at least three",
          "notebook runs top to bottom from a clean kernel", "library versions recorded"]
for i, c in enumerate(checks, 1): print(f"[ ] {i}. {c}")
print("score each rubric line 0-3 only with evidence:", list(rubric))`,
 notes:[["None","a placeholder meaning 'not assessed yet'"],["enumerate(checks, 1)","number the checklist from 1"]],
 quiz:[{q:"Which statement shows a valid evaluation design?",o:["Models compared by 5-fold CV on the training set; the winner tested once on the holdout","Each model tuned until its test score stopped improving","The best of ten test-set scores reported","Accuracy on the training set reported"],a:0,h:"Where does selection happen?",w:"Selection on CV, one audit on the test set."},
  {q:"A rubric line may be scored 3 when:",o:["you did it correctly and independently and can justify it","you read the lesson","the notebook contains the code","you feel confident"],a:0,h:"Evidence, not exposure.",w:"Independent, correct and justified."}],
 pit:["Scope too large to finish.","Polishing the model while the framing is unclear.","No written limits."],alt:"If time is short, do the capstone on one case study's synthetic data; the method is what is assessed.",
 ie:"Choose the case closest to your target role; a maintenance or defect capstone speaks directly to a manufacturing interviewer.",
 iq:"Walk me through a project end to end.",ia:"Problem, data, split, baseline, models, validation, result against baseline, limits, what you would do next; two minutes; numbers stated with their split.",
 xfer:"Pick your route, do it, and paste the eight checklist outputs and your 2-minute summary to Claude for rubric scoring.",ms:[]},

{id:"x01",t:"Deep learning 1: perceptron to trained network",tr:"A",mod:"X01",fam:"Deep learning",lvl:4,min:45,pre:["m13","m22"],
 obj:"compute a forward pass, explain backpropagation in words, and read training and validation curves.",
 why:"Every modern vision and language model is this idea scaled up.",
 model:"A neuron is a weighted checklist followed by a bend. Stack layers of them and the network can draw curved boundaries. Training nudges every weight a little in the direction that lowers the loss, working backward from the output.",
 tech:"Perceptron: output 1 if w·x + b > 0. A single one draws a straight line only.\nMLP (multi-layer perceptron): layers of a = g(Wx + b). Activations g: ReLU max(0, z), tanh, sigmoid; softmax on the output for class probabilities.\nLoss: cross-entropy for classes, MSE for numbers.\nBackpropagation: the chain rule applied layer by layer gives ∂loss/∂weight for every weight. Optimizers: SGD (stochastic gradient descent, small random batches), momentum, Adam (per-weight adaptive step).\nEpoch: one pass over the training data. Batch size: rows per update.\nRegularization: weight decay (L2), dropout (randomly silence units while training), early stopping, data augmentation. Batch normalization rescales layer inputs to stabilize training.\nCurves: training loss falling while validation loss rises = overfitting; stop there.",
 ex:"x = (1, 0.5), hidden weights [[0.5, −0.6], [0.3, 0.8]], biases (0.1, −0.1): z = (0.3, 0.6); ReLU keeps both. Output weights (0.7, −0.4): z = 0.21 − 0.24 = −0.03; sigmoid → 0.493.",
 viz:{lab:"nn"},
 code:`import numpy as np
from sklearn.datasets import make_moons
from sklearn.model_selection import train_test_split
from sklearn.neural_network import MLPClassifier
from sklearn.preprocessing import StandardScaler

x = np.array([1.0, 0.5]); W1 = np.array([[0.5, -0.6], [0.3, 0.8]]); b1 = np.array([0.1, -0.1]); W2 = np.array([0.7, -0.4])
a = np.maximum(0, W1 @ x + b1); p = 1 / (1 + np.exp(-(W2 @ a)))
print("hidden:", a, "| output probability:", round(float(p), 3))
X, y = make_moons(1000, noise=0.25, random_state=0); X = StandardScaler().fit_transform(X)
X_tr, X_va, y_tr, y_va = train_test_split(X, y, random_state=0)
net = MLPClassifier(hidden_layer_sizes=(16, 16), activation="relu", solver="adam", alpha=1e-4, max_iter=1, warm_start=True, random_state=0)
import warnings; warnings.filterwarnings("ignore")
for epoch in range(1, 61):
    net.fit(X_tr, y_tr)                                       # warm_start: one more epoch each call
    if epoch in (1, 10, 30, 60): print(f"epoch {epoch:2d} training loss {net.loss_:.3f} validation accuracy {net.score(X_va, y_va):.3f}")`,
 notes:[["np.maximum(0, z)","ReLU activation"],["hidden_layer_sizes=(16, 16)","two hidden layers of 16 units"],["alpha","L2 weight decay"],["warm_start=True","continue training from the current weights"]],
 quiz:[{q:"A ReLU unit receives z = −2.3. Its output is:",n:0,tol:0,h:"max(0, z).",w:"Negative inputs give 0."},
  {q:"Training loss keeps falling while validation loss has been rising for 20 epochs. You should:",o:["stop earlier and/or add regularization","train longer","increase the learning rate","remove the validation set"],a:0,h:"Which curve predicts real performance?",w:"The network is memorizing. Early stopping picks the epoch with the best validation loss."}],
 pit:["Unscaled inputs.","Judging by training loss.","A network far larger than the data can support."],alt:"On small tables, gradient boosting usually matches or beats an MLP with less tuning.",
 ie:"A small MLP on vibration spectrum features is a common tool-wear classifier; it needs hundreds of labeled cuts per wear state to be dependable.",
 iq:"Explain backpropagation without equations.",ia:"Forward pass computes the output and loss; the error is sent backward; each weight learns how much it contributed via the chain rule; the optimizer nudges weights against that contribution; repeat over batches.",
 xfer:"In the lab, take ten gradient steps with each activation from the same start and record the final loss. Which learns fastest here, and why might ReLU stall?",ms:["perceptron","mlp"]},

{id:"x02",t:"Deep learning 2: CNNs, sequence models, attention and transfer",tr:"A",mod:"X02",fam:"Deep learning",lvl:4,min:45,pre:["x01"],
 obj:"say which architecture fits which data and why, and explain transfer learning and autoencoders.",
 why:"You will rarely train these from scratch, but you must choose, fine-tune and question them.",
 model:"Each architecture bakes in an assumption. CNN: nearby pixels belong together and a pattern means the same anywhere in the image. RNN: order matters and the past is summarized in a running memory. Transformer: every element may look directly at every other and decide what matters (attention).",
 tech:"CNN (convolutional neural network): convolution layers slide small learned filters over the image; pooling shrinks the map; later layers combine edges into shapes.\nRNN (recurrent neural network): hidden state h_t = g(W·x_t + U·h_{t−1}). LSTM (long short-term memory) and GRU (gated recurrent unit) add gates that keep or forget information, easing vanishing gradients.\nAttention: output = weighted average of all positions, weights = softmax of query·key similarity. Transformers stack attention and feed-forward layers and process positions in parallel.\nAutoencoder: compress (encoder) then rebuild (decoder); reconstruction error flags anomalies; the bottleneck is a learned feature set.\nTransfer learning: start from a network pretrained on a huge dataset, replace the last layer, train briefly on your small dataset (fine-tuning).\nThe code below computes attention weights and a convolution with NumPy; training real CNNs or Transformers needs PyTorch or TensorFlow and usually a GPU.",
 ex:"Attention scores for three positions: 2, 1, 0. Softmax weights: e² : e¹ : e⁰ = 7.39 : 2.72 : 1 → 0.665, 0.245, 0.090.",
 viz:{lab:"conv"},
 code:`import numpy as np

scores = np.array([2.0, 1.0, 0.0])
weights = np.exp(scores) / np.exp(scores).sum()                  # softmax
values = np.array([[1.0, 0.0], [0.0, 1.0], [1.0, 1.0]])
print("attention weights:", weights.round(3), "| attended output:", (weights @ values).round(3))

img = np.zeros((6, 6)); img[:, 3:] = 1.0                          # dark left, bright right
kernel = np.array([[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]])           # vertical-edge filter
out = np.array([[(img[i:i + 3, j:j + 3] * kernel).sum() for j in range(4)] for i in range(4)])
print("feature map row:", out[0], "| after 2x2 max pooling:", out.reshape(2, 2, 2, 2).max(axis=(1, 3))[0])

h = np.zeros(2); W, U = np.array([[0.5], [-0.3]]), np.array([[0.8, 0.0], [0.1, 0.6]])
for x_t in [1.0, 0.0, 1.0]:                                       # an RNN reading three time steps
    h = np.tanh(W[:, 0] * x_t + U @ h)
print("RNN hidden state after 3 steps:", h.round(3))`,
 notes:[["np.exp(s) / np.exp(s).sum()","softmax: positive weights that sum to 1"],["img[i:i+3, j:j+3] * kernel","one convolution step: patch times filter, summed"],["np.tanh(W*x + U@h)","RNN update: new memory from input and old memory"]],
 quiz:[{q:"Which architecture is the usual starting point for classifying photos of parts?",o:["A pretrained CNN, fine-tuned","An RNN","k-means","Linear regression"],a:0,h:"Spatial patterns, small dataset.",w:"Convolutions match image structure, and transfer learning supplies features you could not learn from a few hundred images."},
  {q:"Two attention scores are equal (1 and 1). Their softmax weights are:",o:["0.5 and 0.5","1 and 1","0 and 1","0.73 and 0.27"],a:0,h:"Equal scores share equally.",w:"e¹/(e¹ + e¹) = 0.5 each."}],
 pit:["Training a large network from scratch on a small dataset.","Test images that are near-duplicates of training images.","Assuming a pretrained model has seen anything like your parts."],alt:"Hand-built features plus boosting are a strong, cheap alternative for sensor and tabular data.",
 ie:"LSTM or 1-D CNN models on vibration windows for remaining-useful-life estimates; CNNs for weld and surface inspection.",
 iq:"What problem does attention solve?",ia:"RNNs squeeze the past into one vector and lose long-range detail; attention lets each position weigh all others directly; enables parallel training; basis of Transformers and LLMs.",
 xfer:"Change the attention scores to (5, 1, 0) and predict the weights before running. Then apply the horizontal-edge kernel to the image and explain the all-zero output.",ms:["cnn","rnn","lstm-gru","transformer","autoencoder","transfer"]},

{id:"x03",t:"Text and language models",tr:"A",mod:"X03",fam:"NLP",lvl:3,min:40,pre:["m17"],
 obj:"turn text into features with bag-of-words and TF-IDF, train a text classifier, and explain embeddings, LLMs and retrieval.",
 why:"Maintenance logs, quality reports and customer complaints are text, and mostly unread.",
 model:"Bag-of-words counts which words appear and ignores order. TF-IDF turns up words that are frequent in this document and rare elsewhere. An embedding places each word or sentence at a point in space so that similar meanings sit close together.",
 tech:"Preprocessing: lowercase, tokenize, optionally remove stop words; keep part numbers and error codes. n-grams capture short phrases ('not ok').\nTF-IDF weight = term frequency × inverse document frequency; scikit-learn's idf = ln((1 + N)/(1 + df)) + 1, then each document vector is scaled to length 1.\nClassifier on top: multinomial Naive Bayes, logistic regression or linear SVM. Sentiment analysis is text classification with positive/negative labels.\nEmbeddings: dense vectors from a pretrained model; cosine similarity compares them.\nSequence models (RNN, Transformer) read order. LLMs (large language models) are Transformers trained to predict the next token; they generate fluent text and can be wrong with confidence.\nRAG (retrieval-augmented generation): retrieve relevant passages from your documents by embedding similarity, then have the LLM answer from them with citations.\nEvaluate with macro-F1 for classifiers; for LLM output, check against sources and sample by hand.",
 ex:"6 notes; 'bearing' appears in 2: idf = ln(7/3) + 1 = 1.85. 'the' appears in 5: idf = ln(7/6) + 1 = 1.15.",
 viz:{lab:"tfidf"},
 code:`from sklearn.feature_extraction.text import CountVectorizer, TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics.pairwise import cosine_similarity
from sklearn.naive_bayes import MultinomialNB
from sklearn.pipeline import make_pipeline

notes = ["bearing noisy and hot on conveyor motor", "replaced worn bearing greased shaft", "motor bearing vibration high",
         "label printer jams labels misaligned", "printer ribbon replaced label alignment calibrated", "labels smudged printer head dirty",
         "hydraulic press leaks oil at seal", "replaced hydraulic seal topped up oil", "oil leak under press cylinder"]
y = ["mechanical"] * 3 + ["labeling"] * 3 + ["hydraulic"] * 3
print("vocabulary size:", len(CountVectorizer().fit(notes).vocabulary_))
tfidf = TfidfVectorizer(ngram_range=(1, 2)).fit(notes)
sim = cosine_similarity(tfidf.transform(["oil on the floor near the press"]), tfidf.transform(notes))[0]
print("most similar past note:", notes[sim.argmax()], round(sim.max(), 2))
for name, clf in [("naive Bayes", MultinomialNB()), ("logistic", LogisticRegression(max_iter=1000))]:
    model = make_pipeline(TfidfVectorizer(), clf).fit(notes, y)
    print(name, "->", model.predict(["bearing on shaft is hot", "seal leaking oil", "label not aligned"]))`,
 notes:[["TfidfVectorizer(ngram_range=(1, 2))","words and two-word phrases"],["cosine_similarity","angle-based similarity between vectors"],["make_pipeline(TfidfVectorizer(), clf)","text in, class out"]],
 quiz:[{q:"A word appears in every document. Under TF-IDF its weight is:",o:["low, because it does not distinguish documents","high, because it is frequent","zero always","undefined"],a:0,h:"Inverse document frequency.",w:"Words found everywhere carry little information about any one document."},
  {q:"With N = 9 documents and a term in 2 of them, scikit-learn's idf = ln((1 + N)/(1 + df)) + 1 equals (two decimals):",n:2.2,tol:0.01,h:"ln(10/3) + 1.",w:"ln(3.333) = 1.204; plus 1 = 2.20."}],
 pit:["Stripping codes and numbers that carry the meaning.","Testing on notes by the same technician about the same asset as training.","Trusting LLM answers without checking them against sources."],alt:"Keyword rules are a legitimate baseline and often the first thing to beat.",
 ie:"Classifying free-text downtime reasons into a standard Pareto category list turns years of operator notes into a usable loss tree.",
 iq:"How would you classify maintenance work orders by failure type?",ia:"Label a sample; TF-IDF with n-grams; linear classifier; macro-F1 with a split by asset or author; error review with technicians; consider embeddings or an LLM for few labels; keep a human check.",
 xfer:"In the lab, pick note 5 and explain its three highest-weighted terms. Then add two notes of your own to the code and classify them.",ms:["bow","tfidf","mnb","text-clf","embeddings","llm-rag","transformer"]},

{id:"x04",t:"Computer vision for inspection",tr:"A",mod:"X04",fam:"Computer vision",lvl:3,min:40,pre:["x02"],
 obj:"describe an image as an array, apply a filter, and choose between classification, detection, segmentation and anomaly approaches for an inspection task.",
 why:"Visual inspection is one of the most common industrial uses of machine learning.",
 model:"An image is a grid of brightness numbers. A filter slides a small stencil over it and reports how strongly each patch matches. Classification says what is in the picture; detection says what and where with boxes; segmentation labels every pixel.",
 tech:"Grayscale image: array (height, width), values 0–255; color adds a third dimension of 3 channels.\nPreprocessing: resize, normalize, consistent lighting and framing. Augmentation (flips, small rotations, brightness) on training images only.\nClassical features: edges (Sobel), histograms, blob counts, fed to a standard classifier.\nCNN transfer learning: pretrained backbone + new final layer; needs hundreds of images per class rather than millions.\nObject detection (boxes; YOLO-type models) is scored by IoU (intersection over union) and mean average precision. Segmentation (pixel masks; U-Net-type) by IoU or Dice.\nWhen defects are rare and varied: train on good parts only and flag high reconstruction or feature-distance error.\nSplit by part or batch so near-identical frames do not straddle train and test. Report recall on defects at a fixed false-reject rate.",
 ex:"Box A covers 100 pixels, box B 100, overlap 50. IoU = 50 / (100 + 100 − 50) = 0.333.",
 viz:{lab:"conv"},
 code:`import numpy as np
from sklearn.datasets import load_digits
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.metrics import recall_score

digits = load_digits()                                   # 1,797 real 8x8 grayscale images (UCI digits, bundled with scikit-learn)
img = digits.images[0]; print("one image:", img.shape, "min", img.min(), "max", img.max())
gx = img[:, 2:] - img[:, :-2]                            # simple horizontal gradient = vertical edges
print("edge strength per column:", np.abs(gx).sum(axis=0))
X = digits.data / 16.0; y = (digits.target == 8).astype(int)   # stand-in task: treat digit 8 as the 'defect' class
X_tr, X_te, y_tr, y_te = train_test_split(X, y, stratify=y, random_state=0)
clf = LogisticRegression(max_iter=2000, class_weight="balanced").fit(X_tr, y_tr)
p = clf.predict_proba(X_te)[:, 1]
for t in (0.5, 0.2): print(f"threshold {t}: defect recall {recall_score(y_te, p >= t):.2f}, false-reject rate {((p >= t) & (y_te == 0)).mean():.3f}")
a, b, overlap = 100, 100, 50; print("IoU:", round(overlap / (a + b - overlap), 3))`,
 notes:[["digits.images","array (n, 8, 8): n small images"],["img[:, 2:] - img[:, :-2]","difference between pixels two columns apart"],["digits.data / 16.0","flatten to 64 features and scale to 0–1"]],
 quiz:[{q:"Two boxes of 200 pixels each overlap by 100 pixels. IoU?",n:0.333,tol:0.002,h:"overlap / (A + B − overlap).",w:"100 / 300 = 0.333."},
  {q:"You have 5,000 images of good parts and 12 of defects. The most workable approach:",o:["Model normal appearance and flag deviations","Train a defect classifier from scratch","Object detection with 12 examples","Ignore the defects"],a:0,h:"Which class do you have plenty of?",w:"Anomaly-style inspection learns 'good' and flags what does not fit; add supervised models as defect images accumulate."}],
 pit:["Random image-level splits with repeated frames of the same part.","Changing lighting between training and production.","Reporting accuracy when 99% of parts are good."],alt:"A fixed threshold on one measured feature (area, brightness) is sometimes all the line needs.",
 ie:"The image inspection case study builds a tiny scratch detector and shows the escape-rate against false-reject trade-off.",
 iq:"How would you build a visual defect inspection system?",ia:"Control imaging first; define defect classes and costs; collect and label; split by part; transfer learning or anomaly approach by data availability; recall at fixed false-reject; pilot in shadow mode; monitor drift.",
 xfer:"In the lab, note which filter makes the scratch brightest. Then change the code's 'defect' digit to 1 and report recall and false-reject rate at both thresholds.",ms:["img-clf","cnn","transfer","detection","segmentation","ae-anomaly"]},

{id:"x05",t:"Recommenders, graphs, Bayesian models and learning with few labels",tr:"A",mod:"X05",fam:"Specialized ML",lvl:4,min:40,pre:["m24","m08"],
 obj:"explain collaborative filtering, what a graph model adds, how a Bayesian posterior is formed, and how unlabeled data can help.",
 why:"These four families cover most problems that do not fit the plain 'table in, label out' mold.",
 model:"Recommender: people who agreed before will agree again. Graph learning: you are known by your connections. Bayesian: start with a belief, weigh it against evidence, end with an updated belief and its uncertainty. Semi- and self-supervised: let the structure of unlabeled data do part of the teaching.",
 tech:"Content-based filtering recommends items similar to those a user liked, using item features. Collaborative filtering uses only the user × item matrix: neighbor methods or matrix factorization (R ≈ U·Vᵀ, each user and item a short vector). Cold start: new users and items have no history.\nGraphs: nodes and edges (parts and assemblies, machines and lines, suppliers and plants). Features such as degree and centrality, or graph neural networks that pass messages along edges.\nBayesian: posterior ∝ likelihood × prior. Beta-binomial: prior Beta(a, b) plus k successes in n trials gives posterior Beta(a + k, b + n − k), with mean (a + k)/(a + b + n). Outputs are distributions, so uncertainty is built in. Naive Bayes and Gaussian processes belong here.\nSemi-supervised: self-training or label propagation spreads a few labels through similar unlabeled points. Self-supervised: invent a task from the data itself (predict the masked word or patch) to learn features, then fine-tune with few labels.",
 ex:"Prior Beta(1, 1). Inspect 20 parts, 2 defective: posterior Beta(3, 19). Mean defect rate = 3/22 = 0.136, with a 95% interval of roughly 0.03 to 0.30.",
 viz:{table:{head:["Family","Data shape","Typical question","Watch for"],rows:[["Collaborative filtering","user × item matrix","what will this user want next?","cold start, popularity bias"],["Graph ML","nodes + edges","which supplier is a single point of failure?","leakage along edges"],["Bayesian","data + prior","what is the rate, and how sure are we?","prior choice"],["Semi-/self-supervised","few labels, many unlabeled","can unlabeled data improve the model?","confirming its own mistakes"]]}},
 code:`import numpy as np
from scipy import stats
from sklearn.datasets import make_moons
from sklearn.semi_supervised import LabelSpreading

R = np.array([[5, 4, 0, 1], [4, 5, 1, 0], [1, 0, 5, 4], [0, 1, 4, 5], [5, 0, 1, 1]], dtype=float)   # 5 users x 4 items, 0 = not rated
U, s, Vt = np.linalg.svd(R, full_matrices=False)
approx = (U[:, :2] * s[:2]) @ Vt[:2]                              # rank-2 factorization
print("user 5's predicted score for unrated item 2:", round(approx[4, 1], 2))
post = stats.beta(1 + 2, 1 + 18)                                  # prior Beta(1,1), 2 defects in 20
print("posterior mean:", round(post.mean(), 3), "| 95% interval:", np.round(post.interval(0.95), 3))
X, y = make_moons(300, noise=0.1, random_state=0); y_few = np.full(300, -1); y_few[[0, 1, 2, 3, 4, 5]] = y[[0, 1, 2, 3, 4, 5]]
ls = LabelSpreading(kernel="knn", n_neighbors=7).fit(X, y_few)   # only 6 labels given; -1 means unlabeled
print("accuracy on the 294 unlabeled points:", round((ls.transduction_[6:] == y[6:]).mean(), 3))`,
 notes:[["np.linalg.svd","factorize the ratings matrix"],["stats.beta(a, b)","the posterior distribution for a rate"],["y_few = -1","scikit-learn's marker for 'no label'"]],
 quiz:[{q:"Prior Beta(2, 2); you observe 6 successes in 10 trials. Posterior mean?",n:0.571,tol:0.002,h:"(a + k) / (a + b + n).",w:"(2 + 6)/(4 + 10) = 8/14 = 0.571."},
  {q:"A brand-new product has no purchase history. Collaborative filtering struggles because of:",o:["the cold-start problem","overfitting","too many features","class imbalance"],a:0,h:"It relies only on past interactions.",w:"With no interactions there is nothing to factorize; fall back on content features."}],
 pit:["Evaluating recommenders on random splits instead of future interactions.","Treating a prior as neutral when it is not.","Self-training that amplifies early label errors."],alt:"Often a popularity baseline or a plain supervised model on engineered features is competitive.",
 ie:"Spare-parts suggestion ('machines like yours also needed…'), supplier-network risk, and defect-rate estimation for small lots where a point estimate would be misleading.",
 iq:"Explain collaborative filtering.",ia:"Use patterns in user–item interactions; neighbor or matrix-factorization approaches; no item features needed; cold start and sparsity; evaluate on later interactions with ranking metrics.",
 xfer:"Change the Bayesian example to 0 defects in 20 parts and report the posterior mean and interval. Why is the answer not 'exactly 0'?",ms:["recsys","graph-ml","bayes","semi-self"]},

{id:"x06",t:"Survival, causal inference, reinforcement learning and generative models",tr:"A",mod:"X06",fam:"Specialized ML",lvl:4,min:45,pre:["m08","m14"],
 obj:"handle censored lifetimes, separate causal from predictive questions, describe the reinforcement learning loop, and name the main generative model types.",
 why:"Reliability and 'what if we change it' are core industrial questions that ordinary supervised learning answers badly.",
 model:"Survival: some units have not failed yet; 'not yet' is information, not a missing value. Causal: a forecast tells you what will happen if you leave things alone; a causal estimate tells you what happens if you step in. Reinforcement learning: learn by trial, reward and correction. Generative: learn the data's distribution well enough to draw new samples.",
 tech:"Censoring: a unit still running at the end of observation is right-censored. Kaplan-Meier survival estimate: S(t) = Π (1 − dᵢ/nᵢ) over failure times, d = failures, n = units still at risk. Hazard = instantaneous failure rate. Weibull shape β < 1 infant mortality, = 1 random, > 1 wear-out. Cox proportional hazards relates covariates to hazard. MTBF computed from failed units only is biased low.\nCausal: confounders drive both treatment and outcome. Randomized experiments break the link. From observational data: adjust for confounders (regression, matching, propensity scores), difference-in-differences; all rest on untestable assumptions.\nReinforcement learning: agent, state, action, reward, policy; Q-learning update Q(s, a) ← Q + α[r + γ·max Q(s′, ·) − Q]; exploration against exploitation. Needs a simulator or safe trial environment.\nGenerative: GAN (generator against discriminator), VAE (variational autoencoder: probabilistic latent space), diffusion (learn to remove noise step by step), autoregressive LLMs (next token).",
 ex:"10 pumps. Failures at 100 h (10 at risk) and 200 h (8 at risk, since one was withdrawn at 150 h). S(100) = 0.9; S(200) = 0.9 × (1 − 1/8) = 0.7875.",
 viz:{table:{head:["Time (h)","At risk","Failed","Censored","S(t)"],rows:[["100","10","1","0","0.900"],["150","9","0","1","0.900"],["200","8","1","0","0.788"],["300","7","1","0","0.675"]]},note:"Kaplan-Meier table for the worked example. The censored pump leaves the risk set without counting as a failure."},
 code:`import numpy as np

t = np.array([100, 150, 200, 300, 400, 400, 400, 400, 400, 400]); failed = np.array([1, 0, 1, 1, 0, 0, 0, 0, 0, 0])
S = 1.0
for time in np.unique(t[failed == 1]):
    at_risk = (t >= time).sum(); d = ((t == time) & (failed == 1)).sum(); S *= 1 - d / at_risk
    print(f"t={time}: at risk {at_risk}, failed {d}, S(t)={S:.3f}")
print("naive mean life of failed units only:", t[failed == 1].mean(), "h (biased low: ignores 7 survivors)")

rng = np.random.default_rng(0); n = 5000
skill = rng.normal(size=n); trained = (skill + rng.normal(size=n) > 0).astype(int)       # skilled operators are trained more often
output = 2.0 * trained + 3.0 * skill + rng.normal(size=n)                               # true training effect = 2.0
naive = output[trained == 1].mean() - output[trained == 0].mean()
Xc = np.column_stack([np.ones(n), trained, skill]); adj = np.linalg.lstsq(Xc, output, rcond=None)[0][1]
print("naive difference:", round(naive, 2), "| adjusted for skill:", round(adj, 2), "| truth: 2.0")

Q = np.zeros((3, 2))                                               # 3 machine states x 2 actions (run, maintain)
Q[1, 1] += 0.5 * (10 + 0.9 * Q[0].max() - Q[1, 1]); print("Q after one update:", Q[1])`,
 notes:[["(t >= time).sum()","units still at risk at that time"],["np.linalg.lstsq","least squares: regression that includes the confounder"],["Q[s, a] += α(r + γ·max Q[s′] − Q[s, a])","one Q-learning update"]],
 quiz:[{q:"20 units at risk, 2 fail at this time. The Kaplan-Meier factor (1 − d/n) for this step is:",n:0.9,tol:0.001,h:"1 − 2/20.",w:"0.9."},
  {q:"Plants that adopted a new lubricant have fewer failures. Before crediting the lubricant you must consider:",o:["confounding: better-run plants may have adopted it first","overfitting","class imbalance","the learning rate"],a:0,h:"What else differs between adopters and non-adopters?",w:"Without randomization or adjustment, the gap may reflect plant quality, not the lubricant."}],
 pit:["Dropping censored units or treating them as failures.","Causal claims from feature importance.","Letting an RL agent explore on real equipment."],alt:"When you can run an experiment, do: a designed experiment beats any observational adjustment (x08).",
 ie:"Warranty and reliability analysis (Weibull plots), evaluating whether a kaizen actually moved the metric, and RL for scheduling in simulation.",
 iq:"What is censoring and why does it matter?",ia:"Unit's failure time is only known to exceed some value; ignoring or mislabeling it biases lifetime estimates; Kaplan-Meier and Weibull or Cox models use the partial information correctly.",
 xfer:"Add a failure at 350 h to the code's data and recompute S(t) by hand before running. Then set the true training effect to 0 and show the naive comparison still finds one.",ms:["survival","causal","rl","generative"]},

{id:"x07",t:"Explainability and responsible AI",tr:"A",mod:"X07",fam:"Explainability",lvl:3,min:40,pre:["m21","m23"],
 obj:"apply coefficients, permutation importance and partial dependence, describe SHAP and LIME, and run a subgroup evaluation.",
 why:"A model people cannot question will not be used, and one that fails a group silently should not be.",
 model:"Three levels. Global: which inputs matter overall. Shape: how the prediction moves as one input changes. Local: why this one case got this score. Responsibility adds: for whom does it fail, how sure is it, and who can overrule it.",
 tech:"Coefficients: direction and size on a linear scale; comparable only for standardized inputs.\nImpurity importance: fast, biased toward many-valued features, computed on training data.\nPermutation importance: shuffle one column on held-out data and measure the score drop; correlated features hide each other.\nPartial dependence (PDP): average prediction as one feature is swept; ICE curves show it per row.\nSHAP: splits each prediction into additive contributions per feature using Shapley values from game theory; local, and sums to global. LIME: fits a small linear model around one case.\nNone of these give causes.\nFairness: compare recall, false positive rate and calibration across groups; removing a protected column leaves proxies. Uncertainty: prediction intervals, conformal prediction, abstaining when unsure.\nAlso: privacy (minimize data), distribution shift (monitor), costs (who bears each error), human oversight for consequential decisions.",
 ex:"Shuffling 'temperature' on the validation set drops AUC from 0.86 to 0.74: permutation importance 0.12. Shuffling 'operator_id' drops it to 0.859: importance 0.001.",
 viz:{table:{head:["Method","Scope","Answers","Main caveat"],rows:[["Coefficients","global","direction and size","needs scaling; linear only"],["Impurity importance","global","how much trees used it","biased; training data"],["Permutation importance","global","how much the score needs it","correlated features"],["Partial dependence","shape","how the output moves with one input","averages over interactions"],["SHAP","local + global","contribution per feature per case","cost; not causal"],["LIME","local","a simple local approximation","unstable"]]}},
 code:`import numpy as np, pandas as pd
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.inspection import partial_dependence, permutation_importance
from sklearn.metrics import recall_score
from sklearn.model_selection import train_test_split

rng = np.random.default_rng(0); n = 4000
X = pd.DataFrame({"temp": rng.normal(200, 10, n), "pressure": rng.normal(5, 1, n), "noise": rng.normal(size=n), "shift": rng.integers(0, 2, n)})
p = 1 / (1 + np.exp(-(0.15 * (X["temp"] - 205) + 0.8 * (X["pressure"] - 5) - 1.5)))
y = (rng.random(n) < p).astype(int)
X_tr, X_te, y_tr, y_te = train_test_split(X, y, stratify=y, random_state=0)
m = HistGradientBoostingClassifier(random_state=0).fit(X_tr, y_tr)
imp = permutation_importance(m, X_te, y_te, scoring="roc_auc", n_repeats=5, random_state=0)
print(pd.Series(imp.importances_mean, index=X.columns).round(3).to_dict())
pd_temp = partial_dependence(m, X_te, ["temp"], grid_resolution=5)
print("partial dependence of defect risk on temp:", dict(zip(pd_temp["grid_values"][0].round(0), pd_temp["average"][0].round(3))))
pred = m.predict_proba(X_te)[:, 1] >= 0.3
for g in (0, 1): print("shift", g, "recall", round(recall_score(y_te[X_te["shift"] == g], pred[X_te["shift"] == g]), 3))`,
 notes:[["permutation_importance","score drop when a column is shuffled, on held-out data"],["partial_dependence","average prediction across a grid of one feature"],["y_te[X_te['shift'] == g]","subgroup evaluation with a mask"]],
 quiz:[{q:"Validation AUC is 0.90. After shuffling feature F it is 0.83. Permutation importance of F?",n:0.07,tol:0.001,h:"Baseline minus shuffled.",w:"0.90 − 0.83 = 0.07."},
  {q:"A SHAP value of +0.2 for 'temperature' on one prediction means:",o:["temperature moved this prediction up by 0.2 relative to the average, according to the model","raising temperature causes 20% more defects","temperature is 20% important","the model is 20% sure"],a:0,h:"It describes the model, for this case.",w:"It is an attribution of the model's output, not a causal effect in the process."}],
 pit:["Presenting attributions as causes.","Checking fairness only by removing a column.","Explaining a model that has not been validated."],alt:"When explanation matters most, start with a model that is readable by design: sparse linear or a shallow tree.",
 ie:"Before a scrap model drives set-point changes, show engineers the partial-dependence curves; if a curve contradicts process physics, suspect the data.",
 iq:"How would you explain a black-box model's prediction to an operator?",ia:"Top contributing factors for that case (SHAP or similar) in plain terms; how reliable the model has been in similar cases; what would change the prediction; that it reflects patterns, not causes; who decides.",
 xfer:"Add a column that is a near-copy of temp to the code and rerun. What happens to temp's permutation importance, and why?",ms:["histgb","rf","logreg"]},

{id:"x08",t:"Experiments and process statistics: ANOVA, DOE and SPC",tr:"A",mod:"X08",fam:"Statistics",lvl:3,min:45,pre:["m08"],
 obj:"compare several group means with ANOVA, compute main effects and an interaction from a factorial design, and set control chart limits.",
 why:"These are the industrial engineer's own statistical tools, and they answer the causal and stability questions that predictive models cannot.",
 model:"ANOVA asks whether the groups differ by more than the scatter inside them. A designed experiment changes factors on purpose, in a balanced pattern, so each effect can be read cleanly. A control chart listens to a process and speaks up only when the variation is more than its usual noise.",
 tech:"One-way ANOVA: F = variance between group means / variance within groups; a large F with small p means at least one mean differs. Follow with pairwise comparisons.\n2ᵏ factorial DOE (design of experiments): every factor at low (−1) and high (+1), all combinations. Main effect of A = mean(y at A+) − mean(y at A−). Interaction AB = half the difference between A's effect at B+ and at B−. Randomize run order; replicate to estimate noise.\nResponse surface designs then locate an optimum. Prediction ≠ experimental effect ≠ optimization.\nSPC (statistical process control): X-bar chart limits = grand mean ± A₂·R̄ (A₂ = 0.577 for subgroups of 5); individuals chart = mean ± 2.66·mean moving range. A point beyond the limits, or a run of 8 on one side, signals a special cause.\nCapability: Cp = (USL − LSL)/(6σ); Cpk = min(USL − μ, μ − LSL)/(3σ). Control limits come from the process; specification limits come from the customer.",
 ex:"2² design, yields: (A−, B−) 60, (A+, B−) 72, (A−, B+) 54, (A+, B+) 68. Main effect A = (72 + 68)/2 − (60 + 54)/2 = 13. Main effect B = (54 + 68)/2 − (60 + 72)/2 = −5. Interaction = [(68 − 54) − (72 − 60)]/2 = 1.",
 viz:{bars:[["Main effect A (temperature)",13],["Main effect B (pressure)",-5],["Interaction AB",1]],note:"Effects on yield from the worked 2² example (illustrative numbers). Bars show size; B's effect is negative."},
 code:`import numpy as np
from scipy import stats

rng = np.random.default_rng(0)
lines = [rng.normal(mu, 1.0, 12) for mu in (15.0, 15.2, 16.1)]           # cycle time on three lines
F, p = stats.f_oneway(*lines); print("ANOVA F:", round(F, 2), "p:", round(p, 4))

A = np.array([-1, 1, -1, 1]); B = np.array([-1, -1, 1, 1]); y = np.array([60, 72, 54, 68])
print("effect A:", y[A == 1].mean() - y[A == -1].mean(), "| effect B:", y[B == 1].mean() - y[B == -1].mean(),
      "| interaction AB:", y[A * B == 1].mean() - y[A * B == -1].mean())

sub = rng.normal(50.0, 0.4, (25, 5)); xbar, R = sub.mean(1), np.ptp(sub, axis=1)
ucl, lcl = xbar.mean() + 0.577 * R.mean(), xbar.mean() - 0.577 * R.mean()
print("X-bar limits:", round(lcl, 3), "to", round(ucl, 3), "| subgroups outside:", int(((xbar > ucl) | (xbar < lcl)).sum()))
sigma = R.mean() / 2.326; usl, lsl = 51.5, 48.5
print("Cp:", round((usl - lsl) / (6 * sigma), 2), "| Cpk:", round(min(usl - xbar.mean(), xbar.mean() - lsl) / (3 * sigma), 2))`,
 notes:[["stats.f_oneway(*groups)","one-way ANOVA across the groups"],["y[A == 1].mean() - y[A == -1].mean()","a main effect: high minus low"],["np.ptp(sub, axis=1)","range (max − min) of each subgroup"],["R.mean() / 2.326","sigma estimated from the average range for n = 5"]],
 quiz:[{q:"2² design results: (A−,B−) 20, (A+,B−) 30, (A−,B+) 24, (A+,B+) 38. Main effect of A?",n:12,tol:0.001,h:"Mean at A+ minus mean at A−.",w:"(30 + 38)/2 − (20 + 24)/2 = 34 − 22 = 12."},
  {q:"A process is in statistical control but Cpk = 0.7. This means:",o:["it is stable but not capable of meeting the specification","it is unstable","it is capable","the chart is wrong"],a:0,h:"Control and capability are different questions.",w:"Stable variation that is too wide or off-center for the specification limits."}],
 pit:["Changing one factor at a time and missing interactions.","Putting specification limits on a control chart.","Running the experiment in a convenient order instead of a random one."],alt:"When you cannot experiment, careful observational analysis with adjustment is the fallback (x06).",
 ie:"The DOE case study on the Projects tab contrasts what a predictive model, a factorial experiment and an optimizer each tell you about oven settings.",
 iq:"What is the difference between control limits and specification limits?",ia:"Control limits are computed from the process's own variation and signal special causes; specification limits are customer requirements; a process can be in control and still not capable; Cp and Cpk connect the two.",
 xfer:"Add a third factor C to the code's design (8 runs, your own yields) and compute all three main effects and the AB interaction.",ms:["causal"]}
);
