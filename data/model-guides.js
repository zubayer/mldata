/* V4 model guides: one entry per model page.
   pic    = which picture js/guides.js draws (seeded demo data, labelled axes)
   an     = the graph / data analogy: what the model does, told as a picture of the data
   find   = what it helps you find in the data
   decide = which decision that finding supports
   next   = what to do after you have the result
   interp = how easy it is to explain (1 hard, 2 partly, 3 easy); diff = difficulty 1-4; cost = training cost; data = data types it suits */
(function () {
  const D = (typeof window !== "undefined" ? window : globalThis).MLDATA; D.guides = D.guides || {};
  const G = (id, pic, interp, diff, cost, data, an, find, decide, next) => { D.guides[id] = { pic, interp, diff, cost, data, an, find, decide, next }; };
  const T = ["tabular"];

  /* ---------- regression ---------- */
  G("linreg", "line", 3, 1, "low", T, "Picture a scatter of cycle time (y) against part weight (x). Linear regression lays the one straight ruler through the cloud that makes the squared vertical gaps (residuals) as small as possible. The slope reads as 'each extra gram adds this many seconds'.",
    "How much the target moves per unit of each input, and whether a straight-line relationship explains most of the variation.",
    "Whether a driver is worth controlling (big, stable slope) and a first, explainable number to quote for planning.",
    "Plot residuals against each input. A curve or funnel in the residuals tells you to add terms, transform y, or move to a flexible model; a flat band means the line is good enough to use.");
  G("polyreg", "curve", 3, 2, "low", T, "Same scatter, but the ruler is now a bendable wire. Degree 2 lets it bend once, degree 9 lets it wiggle through every point. Training error always falls as you add bends; test error falls, then rises once the wire starts chasing noise.",
    "Whether the relationship curves (a sweet spot in oven temperature, diminishing returns in speed).",
    "Where an operating optimum lies, and how flexible a model the data can support before it overfits.",
    "Pick the degree with cross-validation, not training error. If a degree-2 curve has a clear peak, test that setting on the line; if the curve wiggles, go back to a lower degree or a tree model.");
  G("ridge", "shrink", 3, 2, "low", T, "Imagine every coefficient as a spring pulled toward zero. Ridge adds that spring force to the line fit: correlated inputs stop fighting each other with huge opposite slopes and share the effect instead. Turn alpha up and every bar on the coefficient chart shrinks smoothly.",
    "Stable effect sizes when many inputs move together (sensor readings from the same zone).",
    "Which group of signals matters and a model that will not swing wildly when you retrain next month.",
    "Tune alpha by cross-validation, then compare test error to plain linear regression. If ridge wins, report its coefficients with the note that they are shrunk; if you need to drop sensors, try lasso.");
  G("lasso", "shrink", 3, 2, "low", T, "Same springs, but now they snap: weak coefficients are pulled exactly to zero. On the coefficient chart, bars disappear one by one as alpha grows, leaving a short list of inputs.",
    "A small subset of inputs that carries most of the predictive signal.",
    "Which sensors or features to keep measuring, and a compact model you can write on one slide.",
    "Check the chosen set is stable across cross-validation folds. If different folds keep different features, they are correlated: report the group, or switch to elastic net.");
  G("enet", "shrink", 3, 2, "low", T, "A mix of ridge springs and lasso snaps. Groups of correlated inputs are kept or dropped together instead of lasso picking one at random.",
    "Which groups of related signals matter when you have many correlated columns.",
    "A feature shortlist that is stable enough to base a measurement plan on.",
    "Tune both alpha and l1_ratio by cross-validation; compare against ridge and lasso on the same folds and keep the simplest model that is within one standard error of the best.");
  G("glm-poisson", "counts", 3, 3, "low", T, "Plot defects per batch against line speed: the dots are whole numbers, never negative, and spread out more as the average rises. A Poisson model fits a curve on the log scale, so each extra unit of speed multiplies the expected count by a fixed factor.",
    "Rate drivers for counts: how much each factor multiplies the expected number of defects, calls or failures.",
    "Which factor to change to cut the defect rate, quoted as 'x% more defects per unit'.",
    "Check over-dispersion (variance much bigger than mean). If present, move to a negative binomial model; then use exp(coefficient) as the rate ratio in your report.");
  G("knn-reg", "neighbors", 2, 1, "low", T, "To predict a new job's cycle time, find the k most similar past jobs on the scatter and average their times. No formula is learned: the data itself is the model.",
    "Local patterns that a single global formula misses, as long as the inputs are on comparable scales.",
    "A quick, assumption-light benchmark; also 'which past jobs look like this one' for an engineer to inspect.",
    "Scale the inputs, tune k by cross-validation, and compare with linear and tree models. If kNN wins clearly, the relationship is local or non-linear; a tree ensemble usually gives the same gain with faster predictions.");
  G("tree-reg", "steps", 3, 1, "low", T, "The tree cuts the x-axis into intervals and predicts a flat average in each one, so its fitted line looks like a staircase. Each cut is the question 'is weight above 312 g?' that reduces squared error the most.",
    "Thresholds in the process: the setting where cycle time jumps.",
    "Simple operating rules ('above 312 g, plan the long fixture') that a supervisor can follow without a computer.",
    "Limit depth or leaf size by cross-validation. Use the tree for explanation, and a random forest or boosting model when you need accuracy.");
  G("rf-reg", "forest", 2, 2, "medium", T, "Many staircases, each built on a different bootstrap sample with random features, averaged into a smoother curve. Each tree is noisy; their average is steady.",
    "A strong, low-tuning estimate of a non-linear target, plus which inputs reduce error most.",
    "Whether a flexible model beats the linear baseline by enough to justify losing a simple formula.",
    "Check permutation importance on held-out data and partial-dependence plots for the top inputs. Remember it cannot extrapolate beyond the training range.");
  G("gbr", "boost", 2, 3, "medium", T, "Start with a flat line at the average. Fit a small tree to what is still wrong (the residuals), add a fraction of it, and repeat. The prediction curve creeps toward the data one correction at a time.",
    "Usually the most accurate tabular prediction, including interactions between inputs.",
    "Whether the extra accuracy over a random forest is worth the tuning effort and the explanation work.",
    "Use early stopping on a validation set, tune learning rate and depth together, and explain with permutation importance or SHAP. Monitor it after deployment because it can be sensitive to drift.");
  G("svr", "tube", 1, 3, "medium", T, "Draw a tube of width epsilon around a curve. Points inside the tube cost nothing; only points outside pull the curve. The kernel lets the curve bend smoothly.",
    "A smooth fit that ignores small noise, on small to medium datasets.",
    "A robust benchmark when you have few hundred to a few thousand rows and smooth physics.",
    "Scale inputs, tune C, epsilon and gamma by cross-validation. If training is slow or the data grows, switch to gradient boosting.");
  G("huber", "robust", 3, 2, "low", T, "Most points follow a line but a few sensor glitches sit far away. Ordinary least squares tilts toward the glitches; Huber regression treats far points with a gentler pull, so the line stays with the majority.",
    "The true trend when a few readings are faulty.",
    "Whether outliers are bending your conclusions; a slope you can trust despite bad readings.",
    "Compare the Huber slope with the ordinary slope. If they differ a lot, investigate the outlying rows: fix the sensor, or document why they are excluded.");
  G("quantile", "bands", 3, 3, "low", T, "Instead of one line through the middle, draw several: one that 90% of points sit below, one through the median, one that 10% sit below. The gap between them is your prediction band.",
    "How the spread of the target changes with an input, not just its average.",
    "Planning with risk: promise a delivery time that will be met 90% of the time, or size a buffer.",
    "Check coverage on a test set (about 90% of actual values should fall below the 0.9 line). Use the band width to set safety stock or due-date promises.");

  /* ---------- classification ---------- */
  G("logreg", "sigmoid", 3, 1, "low", T, "On a scatter of two inputs, logistic regression draws one straight boundary. Distance from the line is turned into a probability by the S-shaped sigmoid: far on one side is near 0, on the line is 0.5.",
    "Which inputs raise or lower the odds of the outcome, and a calibrated-ish probability per case.",
    "A threshold decision ('inspect if p > 0.3') with each driver explained as an odds ratio.",
    "Check calibration and pick the threshold from costs, not 0.5. If the boundary is clearly curved, add interactions or try a tree ensemble.");
  G("knn", "neighbors", 2, 1, "low", T, "A new point looks at its k nearest labelled neighbours on the scatter and takes a vote. The decision boundary is jagged and local, following the data exactly.",
    "Cases that resemble past cases; local class structure.",
    "A similarity-based decision ('this part looks like the 5 parts that failed').",
    "Scale features first, tune k, and check performance against logistic regression. Show the actual neighbours to an engineer: that is its explanation.");
  G("gnb", "blobs", 2, 1, "low", T, "For each class, fit a bell curve to every feature separately, as if features were unrelated. A new point is scored by how well it fits each class's bells.",
    "A fast first classifier, useful even with very few rows.",
    "A baseline that tells you if any signal exists before you invest in bigger models.",
    "Compare against a dummy baseline and logistic regression. Its probabilities are often over-confident, so calibrate them before using a threshold.");
  G("mnb", "textbars", 2, 1, "low", T, "Picture each class as a bag of words with its own word frequencies. A new document is scored by how likely its words are under each class's bag.",
    "Which words point to each category in short texts such as maintenance notes or complaints.",
    "Fast routing of tickets or notes to the right team.",
    "Use TF-IDF or counts as input, check per-class precision and recall, and read the top words per class to confirm they make sense.");
  G("lda", "blobs", 3, 2, "low", T, "Assume each class is an elliptical cloud with the same shape. LDA finds the straight boundary halfway between the cloud centres, adjusted for their shared shape.",
    "Linear directions that separate classes, and a compact projection to plot.",
    "A simple, stable classifier when classes are roughly Gaussian.",
    "Plot the data on the LDA axis to see separation; compare with logistic regression. If the clouds have different shapes, try QDA.");
  G("qda", "blobs", 2, 2, "low", T, "Each class gets its own elliptical cloud with its own tilt and size, so the boundary between them is curved.",
    "Classes that differ in spread, not just in average (a stable process versus an erratic one).",
    "Whether variability itself is a warning sign.",
    "Needs enough rows per class to estimate each cloud; compare with LDA via cross-validation and use regularization if covariances are unstable.");
  G("tree", "tree", 3, 1, "low", T, "The scatter is cut by vertical and horizontal lines into boxes; every box predicts its majority class. Reading the cuts from the top gives a flowchart of yes/no questions.",
    "Readable rules and thresholds that separate outcomes.",
    "An inspection or triage rule a person can apply by hand.",
    "Limit depth to keep it honest, check test performance, and use it to explain. For accuracy, move to random forest or boosting and use the tree as the story.");
  G("rf", "forest", 2, 2, "medium", T, "Hundreds of box-cutting trees, each trained on a different bootstrap sample with random features, vote. Individual trees overfit in different directions; the vote cancels much of it out.",
    "A strong classifier with little tuning, plus a ranking of useful inputs.",
    "A robust benchmark every other model must beat; a shortlist of drivers for engineers to investigate.",
    "Use permutation importance (not impurity importance), check the PR curve if positives are rare, choose the threshold from costs, and compare with gradient boosting.");
  G("extratrees", "forest", 2, 2, "medium", T, "Like a random forest, but each cut position is chosen at random rather than optimised, so trees differ even more and the averaged boundary is smoother.",
    "Similar to random forest, often faster to train and slightly less variance.",
    "A quick strong benchmark when training time matters.",
    "Compare with random forest on the same folds; keep whichever is better within noise.");
  G("svm-linear", "margin", 2, 2, "low", T, "Among all straight lines that separate the classes, pick the one with the widest empty street on both sides. Only points on the street's edges (support vectors) decide where it sits.",
    "A robust linear boundary, especially in many dimensions such as text.",
    "A strong classifier for wide data where logistic regression struggles to converge.",
    "Scale features, tune C, and calibrate scores if you need probabilities. Compare with logistic regression; they often tie.");
  G("svm-rbf", "margin", 1, 3, "high", T, "The kernel quietly lifts the points into a higher space where a flat street can separate them; seen back on the original scatter, the boundary curves around the classes.",
    "Curved class boundaries on small to medium datasets.",
    "Whether a smooth non-linear boundary beats linear models enough to justify being harder to explain.",
    "Scale features and tune C and gamma together with a grid. Avoid beyond roughly 20,000 rows; use boosting there.");
  G("sgd", "line", 2, 2, "low", T, "A linear boundary learned one small batch at a time: after each batch, the line is nudged a little in the direction that reduces error. It can learn from data that does not fit in memory.",
    "A linear model on very large or streaming data.",
    "Whether a fast, updatable model is good enough for a high-volume stream.",
    "Scale inputs, tune learning rate and regularization, and compare with a full-batch logistic regression on a sample.");
  G("adaboost", "boost", 2, 2, "medium", T, "Fit a tiny tree, then make the points it got wrong heavier, fit another tiny tree that focuses on them, and so on. The final boundary is a weighted vote of many simple cuts.",
    "Hard cases that a single simple rule keeps getting wrong.",
    "A historical benchmark for boosting; useful for teaching how reweighting works.",
    "Compare with gradient boosting, which usually does better; watch for label noise, which AdaBoost over-weights.");
  G("gbc", "boost", 2, 3, "medium", T, "Each new tree is fitted to the gradient of the loss: the direction in which the current probabilities are most wrong. Many small trees add up to a flexible boundary.",
    "Often the most accurate tabular classifier, including interactions.",
    "Whether the extra accuracy is worth the tuning and explanation effort.",
    "Use early stopping, tune learning rate, depth and number of trees together; explain with permutation importance or SHAP; set the threshold from costs.");
  G("histgb", "boost", 2, 3, "medium", T, "Gradient boosting that first sorts every feature into 255 bins, so each split search is a quick look through a histogram. Same picture as boosting, much faster on large tables, and it handles missing values natively.",
    "Accurate predictions on large tables with missing values.",
    "A fast strong default for tabular problems in scikit-learn.",
    "Tune learning rate, max_leaf_nodes and early stopping; compare with random forest; explain with permutation importance.");
  G("xgboost", "boost", 2, 3, "medium", T, "Gradient boosting with a penalty on tree complexity and second-order steps, so each correction is both aimed and size-controlled.",
    "Top accuracy on structured data, widely used in competitions and industry.",
    "Whether a library outside scikit-learn is worth adding to the production stack.",
    "Use early stopping on a validation set; compare with HistGradientBoosting before adding a dependency. Not available in the in-browser Python: run it in Colab.");
  G("lightgbm", "boost", 2, 3, "medium", T, "Boosting that grows each tree leaf by leaf, always splitting the leaf that helps most, on histogram-binned features. Very fast on big tables.",
    "Accurate predictions on large datasets quickly.",
    "A production-grade boosting choice when data is large.",
    "Control num_leaves and min_data_in_leaf to avoid overfitting; use early stopping; compare with HistGradientBoosting.");
  G("catboost", "boost", 2, 3, "medium", T, "Boosting that handles category columns (supplier, machine ID) itself, using ordered target statistics so the category encoding does not leak the answer.",
    "Strong predictions when many columns are categorical.",
    "Whether you can skip hand-made encoding for high-cardinality categories.",
    "Pass categorical columns by name, use early stopping, and compare with one-hot plus HistGradientBoosting. Runs in Colab, not in the in-browser Python.");
  G("multiclass", "regions", 2, 2, "low", T, "The scatter is divided into three or more coloured regions, one per class (defect type A, B, C). One-vs-rest draws one boundary per class; softmax shares probability across all classes so they sum to 1.",
    "Which of several categories a case belongs to, and which pairs of classes get confused.",
    "Routing to one of several actions (rework, scrap, accept).",
    "Read the multiclass confusion matrix: merge or collect more data for classes that are always confused; report macro and per-class recall.");
  G("multilabel", "regions", 2, 3, "medium", T, "Each case can carry several tags at once (scratch AND dent). Picture one yes/no boundary per tag, each drawn on the same scatter, overlapping freely.",
    "Which combinations of issues appear together.",
    "Which inspections to trigger for a part, possibly several at once.",
    "Evaluate per label and with Hamming loss or micro/macro F1; consider classifier chains if labels depend on each other.");

  /* ---------- ensembles ---------- */
  G("bagging", "forest", 2, 2, "medium", T, "Draw many bootstrap samples (rows picked with replacement), train the same model on each, and average. On a plot, each model's curve wobbles; the average wobbles much less.",
    "How much of a model's error is variance that averaging can remove.",
    "Whether a high-variance model (deep tree) can be stabilised cheaply.",
    "Compare the bagged model with the single model on the same folds; if bagging helps a lot, a random forest is usually the next step.");
  G("voting", "votes", 2, 2, "medium", T, "Three different models each mark the scatter with their own boundary; the final answer is the majority (hard vote) or the average probability (soft vote).",
    "Whether different model families make different mistakes.",
    "A simple ensemble when no single model is clearly best.",
    "Check that the members' errors are not all the same; use soft voting with calibrated probabilities; compare with the best single model.");
  G("stacking", "votes", 1, 3, "high", T, "Base models make predictions; a second-level model learns how much to trust each one, using out-of-fold predictions so it never sees answers it was trained on.",
    "The best combination of several models' strengths.",
    "Whether a small accuracy gain justifies a more complex system to maintain.",
    "Use cross-validated predictions for the meta-model, compare with the best single model, and keep it only if the gain is clear on the test set.");
  G("blending", "votes", 1, 3, "medium", T, "Like stacking, but the combiner is trained on one held-out slice of data instead of cross-validated predictions. Simpler, uses less data for the base models.",
    "A quick weighted combination of several models' outputs, learned on held-out rows.",
    "Whether a simple weighted average of models is better than any single model.",
    "Keep the blend set separate from the final test set; prefer stacking if data is scarce.");

  /* ---------- clustering ---------- */
  G("kmeans", "clusters", 3, 1, "low", T, "Drop k pins on the scatter. Each point joins its nearest pin; each pin moves to the centre of its points; repeat until nothing moves. The result is k round groups.",
    "Natural groups of similar machines, jobs or customers when groups are roughly round and similar in size.",
    "Segment-specific actions: a maintenance plan per machine group, a pricing tier per customer group.",
    "Scale features, compare k with silhouette and the elbow plot, then describe each cluster by its averages. Validate with domain experts: clusters are a hypothesis, not a fact.");
  G("hier", "dendrogram", 3, 2, "medium", T, "Start with every point alone, then repeatedly join the two closest groups. The joining history is a tree (dendrogram); cutting it at a height gives clusters.",
    "Nested groups and how far apart they are, without fixing k first.",
    "How many segments make sense and which ones are close enough to treat the same.",
    "Try single, complete and Ward linkage, read the dendrogram for a large gap, and profile the resulting groups. Use on up to a few thousand rows.");
  G("dbscan", "dbscan", 3, 2, "low", T, "Draw a circle of radius eps around every point. Points with enough neighbours inside are cores; groups of connected cores form clusters of any shape, and lonely points are labelled noise.",
    "Arbitrarily shaped clusters and points that belong nowhere (possible anomalies).",
    "Which readings to treat as unusual and which operating modes exist.",
    "Choose eps from a k-distance plot, scale features, check the noise share, and inspect noise points with an engineer.");
  G("hdbscan", "dbscan", 2, 3, "medium", T, "DBSCAN tried at every radius at once: it keeps clusters that persist over many densities, so it finds both dense and sparse groups.",
    "Clusters of different density without hand-tuning eps.",
    "Operating modes in sensor data where some modes are tight and others loose.",
    "Tune min_cluster_size, check cluster stability scores, and profile clusters and noise.");
  G("gmm", "ellipses", 2, 2, "low", T, "Fit several tilted elliptical bell curves to the scatter. Each point gets a probability of belonging to each ellipse instead of a hard label.",
    "Overlapping groups and how confident each assignment is.",
    "Soft segmentation where borderline cases deserve a human look.",
    "Choose the number of components with BIC, inspect uncertain points, and use low overall likelihood as an anomaly score.");
  G("meanshift", "clusters", 2, 2, "medium", T, "Every point climbs uphill on a smoothed density map until it reaches a peak. Points that reach the same peak form a cluster; the number of peaks is found, not set.",
    "The number and location of dense modes (operating states) without choosing k.",
    "How many distinct operating states a process has.",
    "Tune the bandwidth, compare with k-means, and avoid on high-dimensional data.");
  G("spectral", "rings", 1, 3, "high", T, "Build a graph linking each point to its near neighbours, then split the graph where few links cross. This separates rings and spirals that k-means cannot.",
    "Clusters defined by connectivity rather than distance to a centre.",
    "Grouping when the shape of groups is complex.",
    "Use on small datasets, tune the affinity, and compare with DBSCAN.");

  /* ---------- dimensionality reduction ---------- */
  G("pca", "projection", 2, 2, "low", T, "Rotate the scatter so the first axis runs along the direction of greatest spread, the second along the next, and so on. Keeping the first two axes is like photographing a 3D cloud from its most informative angle.",
    "Which combinations of correlated sensors carry most of the variation, and a 2D map of many-column data.",
    "How many independent signals you really have; whether to compress inputs before modelling.",
    "Scale first, read the explained-variance plot, inspect loadings to name components, and use the components as features or for monitoring (Hotelling's T²).");
  G("svd", "projection", 2, 2, "low", ["tabular", "text"], "The same rotation idea as PCA, applied directly to large sparse tables such as document-term matrices, without centring.",
    "Hidden topics in text or latent factors in large sparse tables.",
    "Whether a compact representation is good enough for search or clustering.",
    "Choose the number of components by explained variance, then cluster or classify in the reduced space.");
  G("lda-proj", "projection", 3, 2, "low", T, "Instead of the direction of most spread, find the direction along which the classes are most separated relative to their spread.",
    "The view of the data that best separates known groups.",
    "Whether known classes are separable at all with these features.",
    "Plot the projected data by class; if classes overlap, features are weak, so collect better signals before tuning models.");
  G("ica", "projection", 1, 3, "medium", ["tabular", "time"], "Several microphones record a mix of voices; ICA finds the independent sources that were mixed. Applied to sensors, it separates overlapping vibration sources.",
    "Independent underlying sources in mixed signals.",
    "Which machine component is producing a vibration pattern.",
    "Check that the sources are plausible physically; compare with PCA.");
  G("tsne", "embedding", 1, 3, "high", T, "A map that keeps near neighbours near: every point tries to keep the same friends in 2D as in the original space. Distances between far clusters on the map mean little.",
    "Visual clusters and odd points in high-dimensional data.",
    "Where to look closer; not a measurement in itself.",
    "Try several perplexities and seeds; confirm any pattern with a proper clustering or a labelled check before reporting.");
  G("umap", "embedding", 1, 3, "medium", T, "Like t-SNE, a neighbour-keeping map, but faster and somewhat better at keeping the overall layout.",
    "Visual structure in large high-dimensional datasets.",
    "Which visual groups deserve a proper clustering or labelled check before any claim.",
    "Vary n_neighbors and min_dist, confirm patterns with other methods. Not in the in-browser Python: run in Colab.");

  /* ---------- anomaly ---------- */
  G("iqr-z", "fences", 3, 1, "low", ["tabular", "time"], "Draw fences on a single sensor's histogram: mean ± 3 standard deviations, or the box-plot whiskers at 1.5 × IQR. Anything outside the fences is flagged.",
    "Individual readings that are far from normal on one variable.",
    "A simple, explainable alarm limit for a sensor.",
    "Check the false-alarm rate on known-good data, set limits from stable periods only, and move to multivariate methods if problems show up only in combinations.");
  G("iforest", "anomaly", 2, 2, "low", T, "Cut the data with random lines. Odd points are isolated after very few cuts because they sit alone; normal points need many cuts. Short isolation path = anomaly.",
    "Unusual combinations of many sensor readings, without labels.",
    "Which machines or batches to inspect first.",
    "Rank by score, inspect the top cases with an engineer, set the threshold from inspection capacity, and track how many flagged cases were real problems.");
  G("lof", "anomaly", 2, 2, "medium", T, "Compare each point's local crowding with its neighbours' crowding. A point in a sparse spot next to a dense group stands out, even if globally it is not far away.",
    "Local anomalies that sit just outside a tight cluster.",
    "Which cases are odd relative to their peers (machines of the same type).",
    "Tune n_neighbors, scale features, and review the top-ranked cases.");
  G("ocsvm", "anomaly", 1, 3, "medium", T, "Draw the tightest smooth fence around the normal data; anything outside is novel.",
    "New behaviour compared with a clean reference period.",
    "Whether today's data looks like the approved baseline.",
    "Train only on known-good data, tune nu (expected outlier share), and validate against a few known faults.");
  G("ae-anomaly", "anomaly", 1, 4, "high", ["tabular", "time", "image"], "A network learns to compress and rebuild normal data. Abnormal inputs rebuild badly; the reconstruction error becomes the anomaly score.",
    "Subtle anomalies in high-dimensional signals or images.",
    "Which parts or time windows need a closer look.",
    "Train on normal data only, set the threshold on a validation set of normal data, and compare with Isolation Forest first. Use Colab for real training.");

  /* ---------- time series ---------- */
  G("naive-fc", "series", 3, 1, "low", ["time"], "Tomorrow = today (naive), or next Monday = last Monday (seasonal naive). On the line chart, the forecast is the last value or last season copied forward.",
    "The score any forecasting model must beat.",
    "Whether a fancy model is worth building at all.",
    "Backtest it with walk-forward splits and record its MAE. Every other model is compared against this number.");
  G("ma-smooth", "series", 3, 1, "low", ["time"], "Slide a window along the line chart and plot the window's average. Noise is flattened; trends lag behind by about half the window.",
    "The underlying level and trend of a noisy series.",
    "A stable planning number and a view of whether demand is drifting.",
    "Choose window length to match the noise and the season; compare as a forecast against seasonal naive.");
  G("ets", "seasonal", 3, 2, "low", ["time"], "Keep a running level, a running trend and a seasonal pattern, each updated with a weighted average that favours recent data. The forecast continues level + trend + season.",
    "Level, trend and seasonality, with recent data weighted most.",
    "Weekly or monthly demand plans and staffing levels.",
    "Fit on training periods, backtest walk-forward, check residual autocorrelation, and report prediction intervals, not only the point forecast.");
  G("arima", "series", 2, 3, "low", ["time"], "Predict the next value from a weighted mix of recent values (AR) and recent surprises (MA), after differencing to remove trend (I).",
    "Short-term dynamics and autocorrelation in a series.",
    "Short-horizon forecasts for control or inventory.",
    "Check stationarity, choose orders with AIC and ACF/PACF plots, backtest, and compare with ETS and seasonal naive.");
  G("sarima", "seasonal", 2, 3, "medium", ["time"], "ARIMA plus a seasonal copy of the same idea at lag 7, 12 or 24; SARIMAX adds outside drivers such as promotions or temperature.",
    "Seasonal dynamics and the effect of known drivers.",
    "Forecasts that react to planned events such as promotions, shutdowns or holidays.",
    "Make sure future values of drivers are known at forecast time, backtest walk-forward, and compare with ETS.");
  G("tree-fc", "lags", 2, 3, "medium", ["time", "tabular"], "Turn the series into a table: each row is a day, the columns are yesterday, last week, rolling averages and calendar flags. A boosted tree model then predicts the target column.",
    "Non-linear effects of lags, calendar and drivers across many related series.",
    "Forecasts for many products or machines with one model.",
    "Build lags only from the past, split by time, backtest walk-forward, and compare with seasonal naive and ETS.");
  G("exog-fc", "lags", 2, 3, "medium", ["time", "tabular"], "Plot demand and a driver (price, temperature) on the same time axis. The model learns how the driver shifts demand, but can only use driver values known at forecast time.",
    "How much outside drivers explain the series.",
    "Planning that responds to promotions, weather or orders.",
    "Check that every driver value is available when you forecast; backtest with forecast (not actual) driver values when relevant.");

  /* ---------- deep learning ---------- */
  G("perceptron", "line", 3, 1, "low", T, "A single straight boundary; each misclassified point nudges the line toward classifying it correctly. It stops only if the classes can be split by a line.",
    "Whether the two classes can be split by a single straight line at all.",
    "A teaching model; in practice use logistic regression.",
    "Compare with logistic regression and move to an MLP if the boundary must bend.");
  G("mlp", "network", 1, 3, "medium", T, "Layers of neurons each draw a straight boundary and bend it with an activation; stacking layers combines many bent lines into curved regions.",
    "Non-linear patterns when you have enough data.",
    "Whether a neural network beats tree ensembles on your table (often it does not).",
    "Scale inputs, use early stopping, compare with gradient boosting; for real training use Colab with PyTorch or Keras.");
  G("cnn", "image", 1, 4, "high", ["image"], "Slide small filters over an image like a magnifying glass looking for edges, then textures, then parts. A map of where each pattern appears feeds the classifier.",
    "Visual patterns such as scratches, cracks or missing parts.",
    "Whether automatic visual inspection can replace or support manual checks on a line.",
    "Start with transfer learning on a pretrained network, check per-class recall on defect types, and review misclassified images.");
  G("rnn", "series", 1, 4, "high", ["time", "text"], "Read a sequence one step at a time, carrying a memory vector forward; the memory summarises what was seen.",
    "Patterns that depend on order in sequences.",
    "Whether a sequence model beats lag features plus boosting.",
    "Compare against simpler lag models; for long sequences use LSTM, GRU or attention.");
  G("lstm-gru", "series", 1, 4, "high", ["time", "text"], "An RNN with gates that decide what to remember and what to forget, so useful information can travel across many steps.",
    "Long-range patterns in sensor sequences or text.",
    "Sequence forecasting or classification when simpler models fail.",
    "Backtest against seasonal naive and boosted lags; train in Colab.");
  G("autoencoder", "network", 1, 3, "high", ["tabular", "image"], "Squeeze the data through a narrow middle layer and rebuild it; the middle layer becomes a compact code.",
    "Compact representations and reconstruction errors.",
    "Compression for visualisation, denoising or anomaly scoring.",
    "Compare its compression with PCA; use reconstruction error for anomaly detection on normal-only training data.");
  G("transformer", "attention", 1, 4, "high", ["text", "time", "image"], "Every word looks at every other word and decides how much attention to pay to it; the attention grid shows which words inform which.",
    "Context-dependent meaning in text and long-range relations in sequences.",
    "Whether a pretrained language model can solve your text task.",
    "Use a pretrained model with fine-tuning or embeddings; evaluate on your own labelled examples.");
  G("transfer", "network", 1, 3, "medium", ["image", "text"], "Borrow a network trained on millions of images or texts, keep its early layers, and retrain only the last layer on your small dataset.",
    "Good accuracy with only hundreds of labelled examples.",
    "Whether a vision or text project is feasible with your data budget.",
    "Freeze, train the head, then unfreeze a few layers with a low learning rate; evaluate on held-out images from different days or lines.");

  /* ---------- NLP ---------- */
  G("bow", "textbars", 3, 1, "low", ["text"], "Turn each document into a row of word counts, one column per word. Order is lost; the bar chart of counts is the document.",
    "Which words appear in which documents, and how often, as a table a model can use.",
    "A simple text feature set for search or classification.",
    "Remove very rare and very common words, then move to TF-IDF.");
  G("tfidf", "textbars", 3, 1, "low", ["text"], "Like word counts, but each word is weighted down if it appears in every document. Distinctive words stand tall in the bar chart.",
    "The words that distinguish one document from others.",
    "Search, similarity and keyword features for classifiers.",
    "Use with a linear classifier or cosine similarity; inspect top-weighted terms per class.");
  G("text-clf", "textbars", 2, 2, "low", ["text"], "A pipeline: text → TF-IDF bars → linear classifier boundary → label.",
    "Which category a maintenance note, complaint or ticket belongs to.",
    "Whether tickets or notes can be routed or tagged automatically, and for which categories.",
    "Check per-class recall, read misclassified examples, and compare with embedding-based models.");
  G("embeddings", "embedding", 1, 3, "medium", ["text"], "Place every word or sentence as a point in a space where similar meanings sit close together; 'bearing failure' lands near 'bearing worn'.",
    "Similar documents even when different words are used.",
    "Semantic search, de-duplication and clustering of text.",
    "Evaluate with labelled pairs or a small classifier; compare with TF-IDF before adding a large model.");
  G("llm-rag", "attention", 1, 4, "high", ["text"], "Retrieve the most relevant documents for a question, place them in front of a large language model, and let it answer from them.",
    "Answers grounded in your documents (manuals, SOPs).",
    "Whether an assistant can answer staff questions reliably.",
    "Evaluate with a set of real questions and known answers, check citations, and keep a human in the loop for safety-critical answers.");

  /* ---------- vision ---------- */
  G("img-clf", "image", 1, 3, "high", ["image"], "Each image becomes a grid of pixel numbers; a CNN turns the grid into one label: OK or defect type.",
    "Which images show a defect, and which defect type, with a confidence per image.",
    "Automatic accept/reject or routing for manual inspection.",
    "Collect balanced examples, use transfer learning, measure recall on defects, and review false accepts.");
  G("detection", "image", 1, 4, "high", ["image"], "The model draws boxes around each object and names it, so one image can contain several findings.",
    "Where defects or objects are and how many.",
    "Counting, locating and sorting items on a conveyor.",
    "Evaluate with mAP at a fixed IoU, and check small or overlapping objects. Train in Colab.");
  G("segmentation", "image", 1, 4, "high", ["image"], "Every pixel gets a label, producing a coloured mask over the image.",
    "The exact shape, location and area of every defect region in an image.",
    "Grading or rejecting parts by defect size or area against a specification.",
    "Evaluate with IoU or Dice per class; label carefully since masks are expensive.");

  /* ---------- specialized ---------- */
  G("recsys", "recmatrix", 2, 3, "medium", T, "A big grid of users by items with most cells empty. The model fills in the empty cells from patterns in the filled ones.",
    "Items a user is likely to want, or parts commonly ordered together.",
    "What to recommend to each user, which items to stock together, and which to bundle.",
    "Evaluate with ranking metrics on a time-based split, compare with a popularity baseline.");
  G("graph-ml", "graph", 1, 4, "high", ["graph"], "Data as dots (machines, suppliers) and lines (connections). Features of a node include features of its neighbours.",
    "Risk that spreads along connections, such as supplier disruptions.",
    "Which nodes (suppliers, machines) to monitor or protect because risk spreads through them.",
    "Start with simple graph features (degree, neighbour averages) in a tree model before using graph neural networks.");
  G("bayes", "posterior", 3, 3, "medium", T, "Start with a prior bell curve for a quantity, look at data, and get a narrower posterior curve that combines both.",
    "An estimate with honest uncertainty, even from few data points.",
    "Decisions under uncertainty: 'is the new supplier's defect rate likely below 2%?'",
    "Check sensitivity to the prior, report credible intervals, and update as data arrives.");
  G("survival", "survival", 3, 3, "low", T, "Plot the share of machines still running against time. The curve steps down at each failure; machines still running at the end (censored) still count.",
    "Time until failure and what speeds it up, without throwing away machines that have not failed yet.",
    "Maintenance intervals, warranty periods and spare-part stocking.",
    "Fit Kaplan–Meier by group, then a Cox model for drivers; check proportional hazards; plan maintenance from survival probabilities.");
  G("causal", "causal", 3, 3, "low", T, "Draw arrows for what causes what. A confounder (machine age) can affect both the treatment (new lubricant) and the outcome (failures), so a raw comparison misleads.",
    "The effect of a change, not just an association.",
    "Whether an intervention actually works and is worth rolling out.",
    "Prefer a designed experiment; otherwise adjust for confounders, check balance, and test sensitivity of the result.");
  G("semi-self", "clusters", 1, 3, "medium", T, "A few labelled points and many unlabelled ones. Labels spread to nearby unlabelled points, or the model learns structure from unlabelled data first.",
    "Useful models when labelling is expensive.",
    "How many labels you really need to pay for before accuracy stops improving.",
    "Compare against a model trained on labels only; validate on a properly labelled test set.");
  G("rl", "policy", 1, 4, "high", T, "An agent tries actions in a simulator, gets rewards, and gradually learns which action is best in each state.",
    "Sequential policies such as dispatching or inventory control in simulation.",
    "Whether a learned policy beats your current rule in a simulator.",
    "Benchmark against simple rules, test in simulation thoroughly, and keep human oversight before any real deployment.");
  G("generative", "embedding", 1, 4, "high", ["image", "text", "tabular"], "Learn the shape of the data cloud well enough to sample new points from it.",
    "Synthetic examples, augmentation, or text and image generation.",
    "Whether synthetic data or generated text is good enough for its purpose.",
    "Check realism and privacy; never report synthetic data as real; evaluate generated text with real users and rubrics.");
})();
