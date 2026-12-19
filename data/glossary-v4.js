/* V4 glossary layer.
   1) MLDATA.glossUse: for every glossary term, one line on what it helps you find and which decision it supports.
   2) New terms used across lessons that were not in the V3 glossary (same format as data/glossary.js).
   3) MLDATA.glossAlias: other spellings that should open the same explanation.
   js/keywords.js turns these into hover / tap / keyboard explanations everywhere in the app. */
(function () {
  const D = (typeof window !== "undefined" ? window : globalThis).MLDATA;
  D.gloss.push(
    ["Histogram", "Bars showing how many values fall in each range of a numeric column.", "m10"],
    ["Box plot", "A chart of median, quartiles (the box), whiskers and outlier dots for a numeric column.", "m10"],
    ["Scatter plot", "One dot per row with two numeric columns on the axes; shows relationships and clusters.", "m10"],
    ["Heatmap", "A grid of coloured cells, for example a correlation matrix or a confusion matrix.", "m10"],
    ["Line chart", "Values joined in time order; the standard chart for trends and seasonality.", "m10"],
    ["Outlier", "A value far from the rest. It can be an error, a rare real event or the most interesting row.", "m07"],
    ["Missing value", "An empty cell (NaN or NULL). Why it is missing matters as much as how you fill it.", "m06"],
    ["Distribution", "How often each value occurs: its centre, spread, shape and tails.", "m07"],
    ["Normal distribution", "The symmetric bell curve; about 95% of values lie within 2 standard deviations of the mean.", "m07"],
    ["Skewness", "Lopsidedness of a distribution: a long right tail (skewed right) pulls the mean above the median.", "m07"],
    ["Central limit theorem", "Averages of many independent values are close to normally distributed, whatever the shape of the values.", "m08"],
    ["Standard error", "The standard deviation of an estimate (such as a mean) across repeated samples; shrinks with √n.", "m08"],
    ["Null hypothesis", "The 'nothing changed' assumption a test tries to find evidence against.", "m08"],
    ["A/B test", "A randomized comparison of two versions to measure the effect of a change.", "m08"],
    ["Sampling", "Taking part of a population to learn about the whole.", "m08"],
    ["Train set", "Rows the model learns from.", "m12"],
    ["Validation set", "Rows used to choose settings and thresholds; not for the final score.", "m12"],
    ["Test set", "Rows kept locked until the very end to estimate performance on new data, once.", "m12"],
    ["Loss function", "The number a model tries to make small during training, such as squared error or log-loss.", "m13"],
    ["Gradient", "The direction and steepness of the loss surface; gradient descent steps against it.", "m13"],
    ["Sigmoid", "The S-shaped function that turns any score into a probability between 0 and 1.", "m17"],
    ["Decision tree", "A model that splits data with yes/no questions on features until each leaf predicts a value.", "m21"],
    ["Entropy", "A measure of how mixed the classes are in a node; a split is good if it lowers it.", "m21"],
    ["Bias–variance trade-off", "Simple models miss patterns (bias); flexible models chase noise (variance); the best model balances both.", "m19"],
    ["Learning curve", "Score against training size; a gap between train and validation suggests more data or regularization.", "m19"],
    ["Centroid", "The mean point of a cluster; k-means moves it to the centre of its members.", "m24"],
    ["Elbow method", "Plot within-cluster error against k and look for the bend where extra clusters stop helping much.", "m24"],
    ["Dendrogram", "A tree diagram of hierarchical clustering; cut it at a height to get clusters.", "m24"],
    ["Anomaly", "A case that does not fit the normal pattern of the data.", "m25"],
    ["Seasonality", "A pattern that repeats on a fixed calendar cycle: daily, weekly, yearly.", "m26"],
    ["Trend", "A long-run rise or fall in a series.", "m26"],
    ["Autocorrelation", "How strongly a series is related to its own past values at a given lag.", "m26"],
    ["Seasonal naive", "A forecast that copies the value from one season ago; the baseline for seasonal data.", "m26"],
    ["Forecast horizon", "How far ahead a forecast predicts (1 day, 4 weeks).", "m26"],
    ["Moving average", "The average of the last k values, slid along a series to smooth noise.", "m26"],
    ["Exponential smoothing", "A forecast that averages past values with weights that decay for older data.", "m26"],
    ["ARIMA", "A forecasting model using past values (AR), differencing (I) and past errors (MA).", "m26"],
    ["JOIN", "SQL operation that combines rows from two tables on a matching key.", "m27"],
    ["GROUP BY", "SQL clause that collapses rows into one row per group so you can count, sum or average.", "m27"],
    ["OEE", "Overall equipment effectiveness = availability × performance × quality.", "m28"],
    ["Takt time", "Available production time divided by customer demand: the pace the line must keep.", "m28"],
    ["Predictive maintenance", "Using sensor and history data to service equipment just before it is likely to fail.", "m28"],
    ["Yield", "Share of units that are good; scrap rate = 1 − yield.", "m28"],
    ["Convolution", "Sliding a small filter over an image or signal and summing products to detect a local pattern.", "x02"],
    ["Fine-tuning", "Continuing to train a pretrained model on your own data with a small learning rate.", "x02"],
    ["Tokenization", "Splitting text into units (words or word pieces) that a model can count or embed.", "x03"],
    ["Prior / posterior", "Belief before data (prior) and after combining it with data (posterior) in Bayesian analysis.", "x05"],
    ["Cost matrix", "The money or time cost of each cell of the confusion matrix; used to choose a threshold.", "m23"],
    ["Interpretability", "How easily a person can understand why a model made its prediction.", "x07"],
    ["Hold-out", "Data set aside and not used for fitting, to measure performance honestly.", "m12"]
  );
  D.glossAlias = {
    "Accuracy": ["accuracy"], "Baseline": ["baseline", "baselines"], "Calibration": ["calibrated", "calibration"],
    "Confusion matrix": ["confusion matrix"], "Cross-validation": ["cross-validation", "cross validation", "cross-validated"],
    "Data leakage": ["leakage", "data leakage", "leak"], "Decision threshold": ["threshold", "thresholds"],
    "Feature": ["features", "feature"], "Target": ["target"], "Overfitting": ["overfitting", "overfit", "overfits"], "Underfitting": ["underfitting", "underfit"],
    "Precision": ["precision"], "Recall": ["recall"], "Residual": ["residuals", "residual"], "Regularization": ["regularization", "regularisation"],
    "Hyperparameter": ["hyperparameters", "hyperparameter"], "Pipeline": ["pipeline", "pipelines"], "Standardization": ["standardization", "standardize", "scaling"],
    "Imputation": ["imputation", "impute"], "One-hot encoding": ["one-hot", "one-hot encoding"], "Coefficient": ["coefficients", "coefficient"],
    "Embedding": ["embeddings", "embedding"], "Ensemble": ["ensembles", "ensemble"], "Generalization": ["generalize", "generalization", "generalise"],
    "Outlier": ["outliers", "outlier"], "Missing value": ["missing values", "missing value", "NaN"], "Histogram": ["histogram", "histograms"],
    "Box plot": ["box plot", "box plots", "boxplot"], "Scatter plot": ["scatter plot", "scatter plots", "scatter"], "Heatmap": ["heatmap", "heat map"],
    "Distribution": ["distribution", "distributions"], "Seasonality": ["seasonality", "seasonal pattern"], "Trend": ["trend"],
    "Autocorrelation": ["autocorrelation"], "Train set": ["training set", "train set", "training data"], "Test set": ["test set", "test data"], "Validation set": ["validation set"],
    "Loss function": ["loss function", "loss"], "Gradient": ["gradient", "gradients"], "Sigmoid": ["sigmoid"], "Decision tree": ["decision tree", "decision trees"],
    "Centroid": ["centroid", "centroids"], "Anomaly": ["anomaly", "anomalies"], "JOIN": ["JOIN", "LEFT JOIN", "INNER JOIN", "joining tables"], "GROUP BY": ["GROUP BY", "groupby"],
    "Gradient descent": ["gradient descent"], "Learning rate": ["learning rate"], "Random forest": ["random forest", "random forests"], "Boosting": ["boosting", "gradient boosting"],
    "Logistic regression": ["logistic regression"], "K-means": ["k-means", "K-means"], "kNN": ["kNN", "k-nearest neighbors", "nearest neighbours", "nearest neighbors"],
    "PCA": ["PCA", "principal component", "principal components"], "Lag feature": ["lag feature", "lag features", "lags"], "Walk-forward validation": ["walk-forward"],
    "Confidence interval": ["confidence interval", "confidence intervals"], "p-value": ["p-value", "p-values"], "Standard deviation": ["standard deviation"],
    "Mean / median": ["median"], "MAE / RMSE": ["MAE", "RMSE"], "ROC curve / ROC AUC": ["ROC", "AUC", "ROC AUC"], "PR curve / PR AUC": ["PR AUC", "precision–recall curve"],
    "F1 score": ["F1"], "Correlation": ["correlation", "correlated"], "Interaction": ["interaction", "interactions"], "Bootstrap": ["bootstrap"],
    "Stratified split": ["stratified", "stratify"], "Seed / random_state": ["random_state", "seed"], "Vectorization": ["vectorized", "vectorization"],
    "DataFrame": ["DataFrame", "DataFrames"], "Boolean mask": ["boolean mask", "mask"], "Broadcasting": ["broadcasting"], "Prior / posterior": ["posterior"],
    "Central limit theorem": ["central limit theorem", "CLT"], "Standard error": ["standard error"], "Entropy": ["entropy"], "Gini impurity": ["Gini"],
    "Support vector": ["support vectors", "support vector"], "Cost matrix": ["cost matrix"], "Hold-out": ["held-out", "hold-out"],
    "Feature engineering": ["feature engineering"], "Feature selection": ["feature selection"], "Effect size": ["effect size"], "Confounder": ["confounder", "confounders"],
    "Bias–variance trade-off": ["bias–variance", "bias-variance"], "Learning curve": ["learning curve", "learning curves"], "Elbow method": ["elbow"], "Silhouette": ["silhouette"],
    "Explained variance": ["explained variance"], "Concept drift": ["concept drift"], "Data drift": ["drift"], "Moving average": ["moving average", "rolling mean"],
    "Seasonal naive": ["seasonal naive", "seasonal-naive"], "Forecast horizon": ["horizon"], "Exponential smoothing": ["exponential smoothing"], "Interpretability": ["interpretable", "explainable"],
    "Yield": ["yield"], "OEE": ["OEE"], "Takt time": ["takt"], "Convolution": ["convolution"], "Fine-tuning": ["fine-tune", "fine-tuning"], "Tokenization": ["tokens", "tokenize"],
    "Odds ratio": ["odds ratio", "odds"], "Softmax": ["softmax"], "Epoch": ["epoch", "epochs"], "Parameter": ["parameters"], "Dummy model": ["dummy baseline", "DummyClassifier"]
  };
  /* what it helps you find → which decision it supports */
  const U = D.glossUse = {};
  const u = (t, s) => { U[t] = s; };
  u("Accuracy", "Shows the share of correct predictions. Decide with it only when classes are balanced; with rare positives, check recall and precision instead.");
  u("Activation function", "Lets a network bend its boundaries. Choose ReLU in hidden layers by default; sigmoid or softmax only on the output.");
  u("AIC / BIC", "Compares models of different sizes on the same data. Pick the lowest to decide how many inputs to keep without a separate test.");
  u("ANOVA", "Finds whether group means (machines, shifts) differ beyond noise. Decide which factor deserves a follow-up experiment.");
  u("API", "Lets your code fetch data or send predictions. Decide how a model will receive inputs in production.");
  u("Attention", "Shows which positions of a sequence inform each prediction. Use it to decide whether a transformer fits long-context data.");
  u("Autoencoder", "Finds a compact code and flags inputs that rebuild badly. Decide which parts or windows to inspect.");
  u("Backpropagation", "Assigns each weight its share of the error. Understanding it tells you why learning rate and scaling matter.");
  u("Bagging", "Reduces the wobble of high-variance models. Decide whether averaging many trees beats one deep tree.");
  u("Baseline", "Gives the score to beat. Decide whether any model is worth deploying at all.");
  u("Bias (model)", "Reveals a model too simple for the pattern. Next: add features or use a more flexible model.");
  u("Boolean mask", "Selects rows that meet a condition. Use it to pull the out-of-spec lots for review.");
  u("Boosting", "Finds interactions and gives top tabular accuracy. Decide whether the gain over a forest is worth the tuning.");
  u("Bootstrap", "Estimates how much a number would vary on new samples. Decide how much trust to put in a metric.");
  u("Broadcasting", "Applies an operation across a whole array without loops. Use it to normalise every sensor column at once.");
  u("Calibration", "Checks whether predicted probabilities match real frequencies. Decide whether you can use them directly in cost calculations.");
  u("Censoring", "Keeps machines that have not failed yet in the analysis. Decide maintenance intervals without biased failure times.");
  u("Class weight", "Makes rare-class errors count more in training. Decide whether to reweight or move the threshold.");
  u("Clustering", "Finds natural groups without labels. Decide segment-specific actions, then validate with experts.");
  u("CNN", "Detects visual patterns like scratches and cracks. Decide whether automated visual inspection is feasible.");
  u("Coefficient", "Shows how much the prediction moves per unit of an input. Decide which driver to control first.");
  u("ColumnTransformer", "Applies different preprocessing to numeric and categorical columns safely. Use it to keep preprocessing inside the pipeline.");
  u("Concept drift", "Signals that the input–output relationship changed. Decide to retrain or redesign the model.");
  u("Confidence interval", "Shows the plausible range of an estimate. Decide whether a difference is big enough and certain enough to act on.");
  u("Confounder", "Exposes a third factor that fakes or hides an effect. Decide whether a comparison is fair before claiming cause.");
  u("Confusion matrix", "Counts each kind of correct and wrong prediction. Decide whether misses or false alarms are acceptable, then set the threshold.");
  u("Control chart", "Separates normal variation from special causes over time. Decide when to stop and investigate the process.");
  u("Correlation", "Measures how two numeric columns move together. Decide which relationships to investigate, not which cause which.");
  u("Cp / Cpk", "Compares process spread and centring with spec limits. Decide whether a process can meet tolerance or needs improvement.");
  u("Cross-validation", "Gives a score and its variability from several splits. Decide which model or setting is really better.");
  u("Data drift", "Shows inputs have shifted from training data. Decide when to retrain or check the sensors.");
  u("Data leakage", "Exposes information the model would not have at prediction time. Decide to drop the column or fix the split before trusting a score.");
  u("Data lineage", "Traces where every number came from. Decide whether a result can be audited and reproduced.");
  u("DataFrame", "Holds a table with named columns. Use it to filter, group and join data before modelling.");
  u("DBSCAN", "Finds dense groups of any shape and marks lonely points as noise. Decide which readings are odd.");
  u("Decision threshold", "Converts probabilities into actions. Decide how many alerts to raise from costs and capacity.");
  u("DOE", "Tests several factors at once with few runs. Decide which settings truly change the outcome.");
  u("Dropout", "Randomly switches neurons off in training to reduce overfitting. Use it when validation loss rises while training loss falls.");
  u("Dummy model", "Predicts the majority or the mean. It is the floor every model must clear.");
  u("Early stopping", "Stops training when validation stops improving. Decide the number of boosting rounds or epochs without guessing.");
  u("Effect size", "Says how big a difference is, not just whether it exists. Decide whether a change is worth the cost.");
  u("Elastic net", "Keeps or drops groups of correlated inputs together. Decide a stable feature shortlist.");
  u("Embedding", "Places similar items close together as vectors. Use it for semantic search, clustering or features.");
  u("Ensemble", "Combines models so their errors cancel. Decide whether the extra complexity buys enough accuracy.");
  u("Epoch", "One full pass over the training data. Watch validation loss per epoch to decide when to stop.");
  u("ETL / ELT", "Moves and reshapes data between systems. Decide where cleaning happens so analysis is reproducible.");
  u("Exogenous variable", "An outside driver of a series (price, weather). Use it only if its future value is known when forecasting.");
  u("Explained variance", "Shows how much spread each component captures. Decide how many components to keep.");
  u("F1 score", "Balances precision and recall in one number. Use it when both kinds of error matter similarly.");
  u("False positive rate", "Share of negatives wrongly flagged. Decide whether alarm fatigue is acceptable.");
  u("Feature", "An input column. Decide which measurements are available at prediction time and worth collecting.");
  u("Feature engineering", "Turns raw data into useful signals (ratios, lags, counts). Often the biggest lever on performance.");
  u("Feature selection", "Finds a smaller set of inputs that predicts as well. Decide what to keep measuring.");
  u("fit / transform / predict", "The scikit-learn contract. Fit only on training data to avoid leakage.");
  u("Generalization", "How well a model does on new data. It is the only score that matters for a decision.");
  u("Gini impurity", "Measures class mixing in a tree node. The tree picks the split that lowers it most.");
  u("Gradient descent", "Improves parameters step by step. Tune the learning rate if loss jumps around or crawls.");
  u("Grid search", "Tries combinations of settings with cross-validation. Decide hyperparameters without peeking at the test set.");
  u("Group split", "Keeps all rows of one machine or customer on one side. Decide a split that matches how the model will be used.");
  u("Hazard", "The instantaneous failure risk at a given age. Decide when preventive maintenance pays off.");
  u("Hyperparameter", "A setting you choose before training (depth, k, alpha). Tune it on validation data, never on the test set.");
  u("Imputation", "Fills missing values. Decide how, after asking why they are missing; fit it inside the pipeline.");
  u("Interaction", "One input's effect depends on another. Decide whether to add product terms or use trees.");
  u("IQR", "The middle 50% range. Use 1.5 × IQR fences to flag outliers robustly.");
  u("Isolation Forest", "Ranks unusual cases without labels. Decide which batches to inspect first.");
  u("Kaplan-Meier", "Estimates the share still running over time with censoring. Compare groups to set service intervals.");
  u("Kernel (notebook)", "The Python process behind a notebook. Restart and run all to make sure results are reproducible.");
  u("Kernel (SVM)", "Lets a linear method draw curved boundaries. Decide between linear and RBF SVM by validation score.");
  u("K-means", "Finds k round groups. Decide segment-specific plans after checking k with silhouette.");
  u("kNN", "Finds the most similar past cases. Use them as a benchmark and as concrete examples for engineers.");
  u("Lag feature", "Yesterday's or last week's value as a column. Use it to forecast with any regression model, built only from the past.");
  u("Lasso", "Drops weak inputs to zero. Decide which sensors to keep.");
  u("Learning rate", "Size of each update step. Too high diverges, too low crawls; tune it with early stopping.");
  u("LLM", "A large language model. Decide whether a pretrained model can answer or label text reliably for your use.");
  u("Log-loss", "Punishes confident wrong probabilities. Use it to compare probability quality between models.");
  u("Logistic regression", "Gives probabilities with explainable odds ratios. A strong, honest first classifier.");
  u("LSTM / GRU", "Remembers information over long sequences. Consider it only after lag features plus boosting fall short.");
  u("MAE / RMSE", "Average size of errors in the target's units. Decide whether forecast or prediction error is small enough to plan with.");
  u("MASE", "Forecast error relative to a naive forecast. Below 1 means you beat the naive baseline.");
  u("Mean / median", "Typical values. Report the median when outliers or skew are present.");
  u("Multicollinearity", "Inputs that move together make coefficients unstable. Decide to drop, combine or regularize them.");
  u("Nested cross-validation", "Gives an honest score when you also tune. Use it on small datasets where a separate test set is too small.");
  u("Odds ratio", "How much the odds multiply per unit of an input. Report it to explain a logistic model.");
  u("One-hot encoding", "Turns categories into 0/1 columns. Use it for nominal categories in linear models.");
  u("Out-of-bag score", "A free validation score for bagged trees. Use it for a quick check of a forest.");
  u("Overfitting", "Shows a model memorising noise (great train, poor test). Decide to simplify, regularize or get more data.");
  u("p-value", "How surprising the data would be if nothing changed. Combine with effect size and an interval before deciding.");
  u("Parameter", "A value learned from data (a coefficient). Contrast with hyperparameters you set.");
  u("Partial dependence", "Shows the average effect of one input on predictions. Use it to explain a complex model's main drivers.");
  u("PCA", "Finds the few directions that carry most variation. Decide how many independent signals you have and what to monitor.");
  u("Permutation importance", "Measures how much the score drops when a column is shuffled. Decide which inputs truly matter on held-out data.");
  u("Pipeline", "Chains preprocessing and model so they are fitted together. Use it to prevent leakage and simplify deployment.");
  u("Precision", "Of the cases you flagged, the share that were real. Decide whether the alert list wastes inspection time.");
  u("PR curve / PR AUC", "Precision against recall over all thresholds. Use it when positives are rare.");
  u("PSI", "Measures how much a distribution shifted. Decide when to investigate drift (above about 0.2).");
  u("Quantile regression", "Predicts percentiles, not just averages. Use it to promise times or sizes with a chosen risk.");
  u("R²", "Share of variation explained. Check it with error in units; a high R² can still mean large errors.");
  u("RAG", "Retrieves documents before a language model answers. Decide whether answers can be grounded and checked.");
  u("Random forest", "A strong benchmark that needs little tuning. Every new model should beat it.");
  u("Recall", "Of the real positives, the share you caught. Decide whether missed failures or defects are acceptable.");
  u("Regularization", "Penalises complexity to reduce overfitting. Tune its strength by cross-validation.");
  u("Residual", "Actual minus predicted. Plot residuals to find missing patterns before trusting a model.");
  u("Ridge", "Stabilises coefficients when inputs are correlated. Use it before reading effect sizes.");
  u("ROC curve / ROC AUC", "Ranking quality over all thresholds. Use it to compare models; choose the operating point from costs.");
  u("Schema validation", "Checks incoming data has the expected columns and ranges. Reject bad inputs before the model sees them.");
  u("Seed / random_state", "Fixes randomness so results repeat. Set it in every split and model when you report numbers.");
  u("SHAP", "Splits one prediction into contributions per input. Use it to explain individual decisions.");
  u("Silhouette", "Scores how well points fit their cluster versus the next one. Use it to compare numbers of clusters.");
  u("SMOTE", "Creates synthetic minority examples. Apply only inside training folds; try class weights and thresholds first.");
  u("Softmax", "Turns scores for several classes into probabilities that sum to 1.");
  u("SPC", "Statistical process control. Decide when a process has changed and needs attention.");
  u("Standard deviation", "Typical distance from the mean. Decide whether a process is consistent enough.");
  u("Standardization", "Rescales columns to mean 0, sd 1. Needed for distance and gradient-based models; fit on training data only.");
  u("Stratified split", "Keeps class shares equal across splits. Use it whenever a class is rare.");
  u("Support vector", "The points that define an SVM boundary. Few support vectors means a simple boundary.");
  u("SVD", "Factorises a matrix into components. Use it to compress sparse text or rating tables.");
  u("Target", "The column you predict. Decide it from the business action, and make sure it is known only after prediction time.");
  u("TF-IDF", "Weights distinctive words in a document. Use it for text search and classification features.");
  u("Time-series split", "Trains on the past and tests on the future. Use it for any time-ordered data.");
  u("Transfer learning", "Reuses a model trained on big data. Decide whether a small labelled set can be enough.");
  u("Transformer", "Uses attention to relate all positions. Default choice for modern text models.");
  u("Underfitting", "A model too simple: poor on both train and test. Add features or flexibility.");
  u("Variance (model)", "Sensitivity of a model to the particular training sample. Reduce it with more data, regularization or averaging.");
  u("Vectorization", "Operating on whole arrays at once. Use it to make data processing fast and short.");
  u("VIF", "Flags inputs explained by other inputs. Decide which correlated inputs to drop or combine.");
  u("Walk-forward validation", "Tests forecasts repeatedly on the next period. The honest way to estimate forecast error.");
  u("Weibull distribution", "Models time to failure, with a shape that tells early, random or wear-out failures apart. Decide maintenance strategy.");
  u("Window function", "Computes running totals or ranks in SQL without collapsing rows. Use it for rolling KPIs and ranking.");
  u("Histogram", "Shows the shape of one numeric column: centre, spread, skew, gaps. Decide whether to transform, cap or split the data.");
  u("Box plot", "Compares distributions across groups and marks outliers. Decide which machine or shift behaves differently.");
  u("Scatter plot", "Reveals relationships, clusters and outliers between two numbers. Decide whether a linear model is reasonable.");
  u("Heatmap", "Shows patterns in a grid (correlations, confusion). Decide which pairs to investigate.");
  u("Line chart", "Shows trend and seasonality over time. Decide on baselines and forecast models.");
  u("Outlier", "Flags readings far from the rest. Decide: fix an error, keep a real rare event, or investigate it as the signal.");
  u("Missing value", "Reveals gaps in data collection. Decide whether to fill, flag or fix the source.");
  u("Distribution", "Shows how values are spread. Decide summaries, transformations and which model assumptions hold.");
  u("Normal distribution", "Gives the bell-curve rule of thumb. Decide limits like mean ± 3 sd when data is roughly normal.");
  u("Skewness", "Shows a long tail. Decide to report medians or log-transform.");
  u("Central limit theorem", "Explains why averages are nearly normal. It justifies confidence intervals for means.");
  u("Standard error", "Measures uncertainty of an estimate. Decide sample size: four times the data halves it.");
  u("Null hypothesis", "The no-effect assumption. Decide what evidence would make you act.");
  u("A/B test", "Measures the causal effect of a change. Decide whether to roll it out.");
  u("Sampling", "Gives a view of the whole from part. Decide how many units to inspect and how to pick them.");
  u("Train set", "Data the model learns from. Never evaluate on it alone.");
  u("Validation set", "Data for choosing settings. Decide hyperparameters and thresholds here.");
  u("Test set", "The final, untouched check. Use it once to report the number you quote.");
  u("Loss function", "Defines what 'wrong' means for the model. Pick one that matches the business cost.");
  u("Gradient", "Points uphill on the loss. Gradient descent moves the other way.");
  u("Sigmoid", "Turns a score into a probability. Decide the threshold on that probability from costs.");
  u("Decision tree", "Finds readable thresholds. Use it to explain, and ensembles of trees to predict.");
  u("Entropy", "Measures mixing in a node. Splits that reduce it separate the classes.");
  u("Bias–variance trade-off", "Explains why too simple and too flexible both fail. Decide model complexity from validation error.");
  u("Learning curve", "Shows whether more data would help. Decide whether to collect data or change the model.");
  u("Centroid", "The centre of a cluster. Describe a cluster by its centroid's values.");
  u("Elbow method", "Suggests a number of clusters. Confirm with silhouette and domain sense.");
  u("Dendrogram", "Shows how groups merge. Decide the number of clusters from a large vertical gap.");
  u("Anomaly", "A case that does not fit. Decide what to inspect first.");
  u("Seasonality", "A repeating calendar pattern. Use a seasonal baseline and seasonal features.");
  u("Trend", "Long-run movement. Decide capacity or stock changes.");
  u("Autocorrelation", "Similarity with past values. Decide which lags to use as features.");
  u("Seasonal naive", "Last season copied forward. The forecast baseline to beat.");
  u("Forecast horizon", "How far ahead you predict. Evaluate error at the horizon the decision needs.");
  u("Moving average", "Smooths noise. Use it to see the level and as a simple forecast.");
  u("Exponential smoothing", "Weights recent data more. A strong first forecasting model for level, trend and season.");
  u("ARIMA", "Models short-term dynamics. Compare with ETS and seasonal naive in a backtest.");
  u("JOIN", "Combines tables on a key. Check row counts afterwards for duplicates.");
  u("GROUP BY", "Summarises per group in SQL. Use it to compare machines, shifts or suppliers.");
  u("OEE", "Breaks losses into availability, performance and quality. Decide which loss to attack first.");
  u("Takt time", "The pace demand requires. Compare with cycle time to find bottlenecks.");
  u("Predictive maintenance", "Predicts failures from sensors. Decide when to service each machine.");
  u("Yield", "Share of good units. Track it to find which line or shift loses most.");
  u("Convolution", "Detects local patterns. The building block of image models.");
  u("Fine-tuning", "Adapts a pretrained model. Decide whether your small dataset can reach target accuracy.");
  u("Tokenization", "Splits text into units. Decide how words, numbers and part codes are handled.");
  u("Prior / posterior", "Combines belief with data. Decide with honest uncertainty when data is scarce.");
  u("Cost matrix", "Puts money on each error type. Decide the threshold that minimises expected cost.");
  u("Interpretability", "How explainable a model is. Decide whether stakeholders will accept and act on it.");
  u("Hold-out", "Data kept aside. Use it to check performance honestly.");
})();
