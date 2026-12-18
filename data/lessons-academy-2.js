/* Academy part 2: M11–M20 (ML foundations, splitting and preprocessing, math, regression, selection, regularization, logistic, metrics, validation, kNN and SVM). */
MLDATA.lessons.push(
{id:"m11",t:"Machine learning foundations and baselines",tr:"A",mod:"M11",fam:"Model evaluation",lvl:2,min:30,pre:["m05"],
 obj:"separate features, labels, parameters and hyperparameters, and pick the right do-nothing baseline.",
 why:"The estimator pattern (fit, then predict) is the same for every model in scikit-learn. Learn it once.",
 model:"A model is an adjustable fixture. `fit` adjusts its internal settings (parameters) to the training data. `predict` uses the adjusted fixture on new parts. Hyperparameters are the knobs you set before adjusting begins.",
 tech:"X: table of features, shape (n rows, p columns). y: the label per row. Supervised learning maps X → y.\nParameters are learned (coefficients, tree splits). Hyperparameters are chosen (C, max_depth, k).\nLoss: the number training tries to make small (squared error, log-loss).\nGeneralization: performance on rows the model has not seen. Training performance is not evidence of it.\nBaselines: `DummyClassifier(strategy='most_frequent')`, `DummyRegressor(strategy='mean')`, last value for a forecast, the current business rule.\nSemi-supervised uses a few labels plus many unlabeled rows; reinforcement learning learns from rewards (lesson x06).",
 ex:"Cycle-time regression: predicting the training mean for every job gives MAE 2.1 s. A model with MAE 2.0 s has earned almost nothing.",
 viz:{flow:["X_train, y_train","model.fit(X_train, y_train) → learns parameters","model.predict(X_new) → uses them","compare predictions with y_new","compare that score with the dummy's score"]},
 code:`from sklearn.datasets import make_regression
from sklearn.dummy import DummyRegressor
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error
from sklearn.model_selection import train_test_split

X, y = make_regression(n_samples=400, n_features=5, noise=20, random_state=0)
X_tr, X_te, y_tr, y_te = train_test_split(X, y, random_state=0)
for name, model in [("dummy mean", DummyRegressor()), ("linear", LinearRegression())]:
    model.fit(X_tr, y_tr)                                   # learn from training rows only
    print(name, "test MAE:", round(mean_absolute_error(y_te, model.predict(X_te)), 1))
print("learned parameters:", LinearRegression().fit(X_tr, y_tr).coef_.round(1))`,
 notes:[["model.fit(X, y)","learn parameters from data"],["model.predict(X)","apply them to rows"],["coef_","trailing underscore: exists only after fit"]],
 quiz:[{q:"Which is a hyperparameter?",o:["max_depth of a tree","A regression coefficient","The split threshold a tree learned","The training mean"],a:0,h:"Which one do you set before fitting?",w:"You choose max_depth; the others are learned."},
  {q:"A forecast model has MAE 48 units; 'same as last week' has MAE 45. The model is:",o:["worse than the naive baseline","good","overfit","unbiased"],a:0,h:"Lower error is better.",w:"It loses to doing nothing clever."}],
 pit:["Scoring on training rows.","No baseline.","Calling fit on test data."],alt:"A simple business rule is often the baseline a manager cares about most.",
 ie:"For scrap prediction the baseline is 'flag nothing'; for demand it is seasonal-naive; for cycle time it is the standard time from the routing.",
 iq:"What is the difference between a parameter and a hyperparameter?",ia:"Learned from data during fit against set before fit and tuned by validation; examples of each; why tuning on the test set is wrong.",
 xfer:"For three problems you know, name the do-nothing baseline and the metric you would compare on.",ms:["linreg","logreg"]},

{id:"m12",t:"Splitting, preprocessing and pipelines",tr:"A",mod:"M12",fam:"Preprocessing",lvl:2,min:45,pre:["m11"],
 obj:"choose a split that matches deployment and build a leak-free preprocessing pipeline with imputation, encoding, scaling and feature creation.",
 why:"Leakage is the most common reason a model that tested well fails in use.",
 model:"Calibrate on the training pile only. Everything learned from data (means, category lists, selected features) is calibration and must be redone inside each fold.",
 tech:"Splits: random holdout; stratified (keep class shares); group (keep all rows of a machine or customer together); time (train on past, test on future).\nImputation: median or most-frequent, plus an 'is missing' indicator when missingness carries meaning.\nEncoding: one-hot for unordered categories, ordinal for ordered. Scaling: standard (z-score), min-max (0–1, also called normalization), robust (median and IQR). `Normalizer` instead rescales each row to unit length.\nTransformations: log for right-skewed positives. Feature creation: ratios, differences, interactions (`PolynomialFeatures`), date parts.\nFeature selection: filter (rank by a statistic), wrapper (try subsets with a model, e.g. RFE), embedded (lasso, tree importance). Extraction (PCA) builds new features.\n`ColumnTransformer` routes columns; `Pipeline` chains steps so cross-validation refits them per fold.",
 ex:"Selecting the 10 features most correlated with y on all rows and then cross-validating gives inflated scores even on pure noise. Put the selector inside the pipeline.",
 viz:{lab:"split"},
 code:`import numpy as np, pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.feature_selection import SelectKBest, f_classif
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_val_score
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

rng = np.random.default_rng(0); n = 600
X = pd.DataFrame({"temp": rng.normal(70, 5, n), "speed": rng.normal(100, 10, n), "shift": rng.choice(["day", "night"], n)})
X.loc[rng.choice(n, 40, replace=False), "temp"] = np.nan
y = ((X["speed"] > 105) | (X["shift"] == "night") & (rng.random(n) < 0.3)).astype(int)
num = Pipeline([("impute", SimpleImputer(strategy="median", add_indicator=True)), ("scale", StandardScaler())])
prep = ColumnTransformer([("num", num, ["temp", "speed"]), ("cat", OneHotEncoder(handle_unknown="ignore"), ["shift"])])
pipe = Pipeline([("prep", prep), ("select", SelectKBest(f_classif, k=3)), ("model", LogisticRegression())])
print("CV ROC AUC:", cross_val_score(pipe, X, y, cv=5, scoring="roc_auc").mean().round(3))   # every step refit per fold`,
 notes:[["add_indicator=True","adds a 0/1 'was missing' column"],["SelectKBest(f_classif, k=3)","filter selection, safely inside the pipeline"],["handle_unknown='ignore'","a category unseen in training becomes all zeros instead of an error"]],
 quiz:[{q:"Readings from 30 machines, many rows each. You will deploy on machines not in the data. Which split?",o:["Group split by machine","Random row split","Stratified row split","No split"],a:0,h:"Match the test to deployment.",w:"Held-out machines imitate new machines."},
  {q:"Where must feature selection happen to avoid leakage?",o:["Inside the pipeline, refit on each training fold","Once on the full dataset before splitting","On the test set","After the final evaluation"],a:0,h:"Selection uses y.",w:"Selection learned from all rows has already seen the validation labels."}],
 pit:["fit_transform on the full data.","Scaling before the split.","One-hot encoding a column with thousands of levels."],alt:"Target encoding for high-cardinality categories, computed out-of-fold only.",
 ie:"A new product code appears next month. `handle_unknown='ignore'` keeps the scoring job running; monitoring should flag how often that happens.",
 iq:"How do you prevent data leakage in preprocessing?",ia:"Split first; all fitted steps in a Pipeline; group and time splits where rows relate; features limited to prediction-time information; selection and resampling inside folds.",
 xfer:"Add a fake feature of pure noise ×50 columns to the code, move SelectKBest outside the pipeline (fit on all rows), and compare the CV score with the correct version.",ms:["pca","lasso"]},

{id:"m13",t:"Math for machine learning: vectors, distance, loss and gradients",tr:"A",mod:"M13",fam:"Foundations",lvl:2,min:40,pre:["m04"],
 obj:"compute a dot product, a distance and one gradient-descent step by hand and connect each to a model.",
 why:"Linear models are dot products, kNN and k-means are distances, and nearly everything is trained by following a gradient.",
 model:"A prediction is a weighted checklist (dot product). Loss is the height of the ground you stand on; the gradient points uphill; training walks downhill in small steps.",
 tech:"Dot product: w·x = Σ wᵢxᵢ. Linear prediction: ŷ = w·x + b. Matrix form: ŷ = Xw + b.\nEuclidean distance: √Σ(aᵢ − bᵢ)². Manhattan: Σ|aᵢ − bᵢ|.\nMean squared error (MSE): L = mean((y − ŷ)²). For ŷ = w·x: ∂L/∂w = −2·mean(x·(y − ŷ)).\nGradient descent: w ← w − η·∂L/∂w, with learning rate η. Too large diverges, too small crawls.\nRegularization adds a penalty: L2 adds λΣw², L1 adds λΣ|w|.\nOptimization also underlies process optimization: minimize cost subject to constraints.",
 ex:"x = 2, y = 10, w = 3 (no intercept). ŷ = 6, error 4, loss 16. Gradient = −2·2·4 = −16. With η = 0.05: w = 3 + 0.8 = 3.8. New ŷ = 7.6, loss 5.76.",
 viz:{table:{head:["Step","w","prediction","error","loss","gradient"],rows:[["0","3.00","6.00","4.00","16.00","−16.00"],["1","3.80","7.60","2.40","5.76","−9.60"],["2","4.28","8.56","1.44","2.07","−5.76"],["3","4.57","9.14","0.86","0.75","−3.46"]]},note:"x = 2, y = 10, learning rate 0.05. The loss falls each step as w approaches 5."},
 code:`import numpy as np

w, x = np.array([0.5, -1.0, 2.0]), np.array([4.0, 1.0, 0.5])
print("dot:", w @ x, "| euclid:", np.linalg.norm(w - x).round(3), "| manhattan:", np.abs(w - x).sum())
x1, y1, wt, lr = 2.0, 10.0, 3.0, 0.05
for step in range(4):
    pred = wt * x1; loss = (y1 - pred) ** 2; grad = -2 * x1 * (y1 - pred)
    print(step, round(wt, 2), round(pred, 2), round(loss, 2), round(grad, 2))
    wt = wt - lr * grad                                     # one gradient-descent step`,
 notes:[["w @ x","dot product (matrix multiplication operator)"],["np.linalg.norm(v)","length of a vector"],["wt - lr * grad","move against the gradient"]],
 quiz:[{q:"w = [2, −1, 0.5], x = [3, 4, 2]. What is w·x?",n:3,tol:0,h:"Multiply pairwise and add.",w:"6 − 4 + 1 = 3."},
  {q:"In the worked example, what happens with learning rate 0.5 instead of 0.05 on the first step?",o:["w jumps to 11 and the loss grows: the step overshoots","It converges faster","Nothing changes","w becomes 0"],a:0,h:"w = 3 − 0.5·(−16).",w:"3 + 8 = 11, prediction 22, loss 144. Too large a step diverges."}],
 pit:["Distances on unscaled features: the largest unit dominates.","Confusing loss (what training minimizes) with metric (what you report).","Assuming gradient descent finds the global best in non-convex problems."],
 alt:"Closed-form solutions exist for linear regression; trees are trained by greedy search, not gradients.",
 ie:"Linear programming for a production mix uses the same vocabulary: an objective (dot product of profit and quantities) and constraints.",
 iq:"Explain gradient descent.",ia:"Loss as a function of parameters; gradient gives the steepest-ascent direction; step opposite, scaled by learning rate; repeat; stochastic and mini-batch variants; convergence issues.",
 xfer:"Extend the code to learn both a weight and an intercept from five (x, y) points of your choice; print the loss each step.",ms:["linreg","mlp"]},

{id:"m14",t:"Linear, multiple and polynomial regression",tr:"A",mod:"M14",fam:"Regression",lvl:2,min:45,pre:["m11","m13"],
 obj:"fit and interpret a regression, compute MAE, RMSE and R², read a residual plot, and explain what an inference table adds.",
 why:"Regression is the workhorse for cycle time, energy, cost and yield, and the reference every other regressor is compared with.",
 model:"Draw the line that makes the squared vertical misses as small as possible. A residual is one miss: actual minus predicted.",
 tech:"ŷ = b₀ + b₁x₁ + … + bₚxₚ. Least squares minimizes RSS = Σ(y − ŷ)².\nb₁: expected change in y per unit of x₁, holding the others fixed.\nMAE = mean|y − ŷ| (units of y). RMSE = √mean((y − ŷ)²) (punishes large misses). R² = 1 − RSS/TSS: share of variance explained; adjusted R² penalizes extra features.\nPolynomial regression adds x², x³; interactions add x₁·x₂; still linear in the coefficients.\nAssumptions for inference: linearity, independent errors, constant error variance (no funnel in the residual plot), roughly normal errors.\nRegression inference (statsmodels) gives each coefficient a standard error, confidence interval and p-value.",
 ex:"cycle_s = 8.0 + 0.05·weight_g. A 200 g part: 18.0 s predicted. Actual 19.5 s → residual +1.5 s. Each extra 100 g adds 5 s on average.",
 viz:{lab:"poly"},
 code:`import numpy as np, statsmodels.api as sm
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
from sklearn.model_selection import train_test_split

rng = np.random.default_rng(0)
weight = rng.uniform(100, 400, 200); operators = rng.integers(1, 4, 200)
cycle = 8 + 0.05 * weight - 1.2 * operators + rng.normal(0, 1.5, 200)
X = np.column_stack([weight, operators])
X_tr, X_te, y_tr, y_te = train_test_split(X, cycle, random_state=0)
m = LinearRegression().fit(X_tr, y_tr); p = m.predict(X_te)
print("intercept", m.intercept_.round(2), "coefs", m.coef_.round(3))
print("MAE", round(mean_absolute_error(y_te, p), 2), "RMSE", round(float(np.sqrt(mean_squared_error(y_te, p))), 2), "R2", round(r2_score(y_te, p), 3))
print("baseline MAE (predict the mean):", round(float(np.abs(y_te - y_tr.mean()).mean()), 2))
ols = sm.OLS(y_tr, sm.add_constant(X_tr)).fit()
print(ols.conf_int().round(3))                 # 95% interval for intercept and each coefficient`,
 notes:[["coef_ / intercept_","the learned slopes and constant"],["sm.add_constant(X)","statsmodels needs an explicit intercept column"],["conf_int()","95% confidence interval per coefficient"]],
 quiz:[{q:"Model: energy_kWh = 12 + 0.8·tons. Prediction for 25 tons?",n:32,tol:0,h:"12 + 0.8 × 25.",w:"12 + 20 = 32 kWh."},
  {q:"The residual plot fans out: errors grow as predictions grow. This indicates:",o:["non-constant error variance (heteroscedasticity)","a perfect fit","multicollinearity","too few features"],a:0,h:"The spread of errors changes with the level.",w:"Intervals and p-values are unreliable; consider a log target or a quantile model."}],
 pit:["Extrapolating beyond the observed range.","Reading a coefficient causally.","High R² on training data with many polynomial terms."],alt:"Tree-based regressors for steps and interactions; quantile regression for ranges; Poisson for counts.",
 ie:"Standard-time estimation: regress cycle time on part weight, number of features and material to quote new parts.",
 iq:"How do you interpret a regression coefficient?",ia:"Expected change in the target per unit change in that feature with others held fixed; units; uncertainty via interval; association not cause; beware collinearity and scale.",
 xfer:"In the lab, find the degree with the lowest test RMSE at noise 0.3 and 14 points, then at 60 points. Explain why the best degree changed.",ms:["linreg","polyreg","glm-poisson"]},

{id:"m15",t:"Model selection: subsets, information criteria and resampling",tr:"A",mod:"M15",fam:"Model evaluation",lvl:3,min:40,pre:["m14"],
 obj:"compare models of different size fairly using cross-validation, adjusted R², AIC/BIC and the bootstrap, and detect multicollinearity.",
 why:"Adding features always improves the training fit. You need a rule that charges for complexity.",
 model:"Two ways to charge for complexity: a formula penalty per extra parameter (AIC, BIC, Cp, adjusted R²), or direct measurement on held-out data (cross-validation).",
 tech:"Forward selection adds the best feature one at a time; backward starts full and removes. Both are greedy wrappers.\nAIC = 2k − 2·ln(L); BIC = k·ln(n) − 2·ln(L); lower is better; BIC penalizes size harder. Mallows' Cp plays the same role for least squares.\nThese criteria suit inference on one dataset; cross-validation suits prediction and works for any model.\nBootstrap: refit on resamples drawn with replacement to see how much a coefficient or a selection varies.\nMulticollinearity: features that predict each other. VIF (variance inflation factor) = 1 / (1 − R²ⱼ); above about 5–10, coefficients are unstable.\nSelection must sit inside cross-validation, or the score is biased.",
 ex:"Feature A predicted from the others with R² = 0.9 has VIF = 1 / 0.1 = 10: its coefficient's variance is ten times what it would be if A were unrelated to the rest.",
 viz:{table:{head:["Tool","Charges for size by","Best for"],rows:[["Adjusted R²","formula","quick linear comparison"],["AIC","2 per parameter","predictive leaning, likelihood models"],["BIC","ln(n) per parameter","favoring smaller models"],["k-fold CV","held-out error","any model, prediction"],["Bootstrap","refit on resamples","stability, intervals"]]}},
 code:`import numpy as np, statsmodels.api as sm
from sklearn.feature_selection import SequentialFeatureSelector
from sklearn.linear_model import LinearRegression
from sklearn.model_selection import cross_val_score
from statsmodels.stats.outliers_influence import variance_inflation_factor

rng = np.random.default_rng(0); n = 200
X = rng.normal(size=(n, 6)); X[:, 5] = X[:, 0] + 0.1 * rng.normal(size=n)       # column 5 nearly copies column 0
y = 3 * X[:, 0] + 2 * X[:, 1] + rng.normal(size=n)
for cols in ([0, 1], [0, 1, 2, 3, 4, 5]):
    fit = sm.OLS(y, sm.add_constant(X[:, cols])).fit()
    cv = -cross_val_score(LinearRegression(), X[:, cols], y, cv=5, scoring="neg_mean_squared_error").mean()
    print(cols, "AIC", round(fit.aic, 1), "BIC", round(fit.bic, 1), "adjR2", round(fit.rsquared_adj, 4), "CV MSE", round(cv, 3))
print("VIF:", [round(variance_inflation_factor(X, j), 1) for j in range(6)])
sfs = SequentialFeatureSelector(LinearRegression(), n_features_to_select=2, direction="forward", cv=5).fit(X, y)
print("forward selection kept columns:", np.where(sfs.get_support())[0])`,
 notes:[["fit.aic / fit.bic","information criteria from statsmodels"],["scoring='neg_mean_squared_error'","scikit-learn maximizes scores, so errors are negated"],["SequentialFeatureSelector","forward or backward wrapper selection"]],
 quiz:[{q:"A feature can be predicted from the other features with R² = 0.8. What is its VIF?",n:5,tol:0.01,h:"1 / (1 − R²).",w:"1 / 0.2 = 5."},
  {q:"Two models: A has AIC 412, B has AIC 405 with three more parameters. By AIC you prefer:",o:["B, the lower AIC, since the penalty is already included","A, because it is smaller","Neither can be compared","A, because AIC should be high"],a:0,h:"Lower is better and size is already charged.",w:"AIC already includes 2 per parameter."}],
 pit:["Stepwise selection on all data, then cross-validating the chosen set.","Comparing AIC across different datasets or targets.","Trusting p-values after selection."],alt:"Lasso performs selection and fitting in one step (m16).",
 ie:"Many process tags are near-duplicates (two thermocouples on one zone). VIF finds them before they scramble your coefficients.",
 iq:"How do you choose between a simpler and a more complex model?",ia:"Out-of-sample error via CV on identical folds; difference against fold variability; one-standard-error rule; interpretability and maintenance cost; information criteria for inference settings.",
 xfer:"Remove column 5 from the code, recompute the VIFs, and explain the change.",ms:["linreg","lasso"]},

{id:"m16",t:"Regularization: ridge, lasso and elastic net",tr:"A",mod:"M16",fam:"Regression",lvl:3,min:40,pre:["m14"],
 obj:"explain shrinkage versus sparsity, tune penalty strength by cross-validation, and say why scaling comes first.",
 why:"With many or correlated features, plain least squares overfits. A penalty trades a little bias for much less variance.",
 model:"Give the model a budget for the total size of its weights. Ridge spends the budget evenly; lasso prefers to spend on few features and zero the rest; elastic net mixes the two.",
 tech:"Ridge minimizes RSS + α·Σw² (L2). Lasso minimizes RSS + α·Σ|w| (L1). Elastic net: α·[ρ·Σ|w| + (1 − ρ)·Σw²/2] with mix `l1_ratio` = ρ.\nLarger α = more shrinkage = simpler model = more bias, less variance. In `LogisticRegression` the knob is C = 1/α.\nScale features first: the penalty treats all coefficients alike, so units would otherwise decide who is punished.\nTune α with `RidgeCV`, `LassoCV`, `ElasticNetCV` or a grid search, inside a pipeline.\nA coefficient path plots each weight against α.",
 ex:"Two near-identical sensors: least squares may give +40 and −37; ridge gives about +1.5 each; lasso gives 3 and 0.",
 viz:{lab:"shrink"},
 code:`import numpy as np
from sklearn.linear_model import ElasticNetCV, LassoCV, LinearRegression, RidgeCV
from sklearn.model_selection import cross_val_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

rng = np.random.default_rng(0); n = 80
X = rng.normal(size=(n, 30)); X[:, 1] = X[:, 0] + 0.05 * rng.normal(size=n)
y = 3 * X[:, 0] + 1.5 * X[:, 2] + rng.normal(size=n)
models = {"least squares": LinearRegression(), "ridge": RidgeCV(alphas=np.logspace(-3, 3, 20)),
          "lasso": LassoCV(cv=5, random_state=0), "elastic net": ElasticNetCV(l1_ratio=0.5, cv=5, random_state=0)}
for name, m in models.items():
    pipe = make_pipeline(StandardScaler(), m)
    mse = -cross_val_score(pipe, X, y, cv=5, scoring="neg_mean_squared_error").mean()
    coef = pipe.fit(X, y)[-1].coef_
    print(f"{name:14s} CV MSE {mse:6.2f} | nonzero coefficients {int((np.abs(coef) > 1e-8).sum())} of 30")`,
 notes:[["RidgeCV(alphas=…)","ridge with built-in cross-validated choice of α"],["l1_ratio=0.5","half L1, half L2"],["pipe[-1].coef_","coefficients of the last step in the pipeline"]],
 quiz:[{q:"Which penalty can set coefficients exactly to zero?",o:["L1 (lasso)","L2 (ridge)","Both","Neither"],a:0,h:"Which one performs selection?",w:"The L1 penalty has a corner at zero; L2 only shrinks toward it."},
  {q:"Why standardize features before ridge or lasso?",o:["The penalty compares coefficient sizes, which depend on units","To make training faster only","Because the target must be normal","It is not needed"],a:0,h:"Grams against kilograms.",w:"Without scaling, a feature in small units needs a big coefficient and is punished unfairly."}],
 pit:["Interpreting lasso's survivors as causes.","Tuning α on the test set.","Forgetting that C in logistic regression runs the opposite way to α."],alt:"Tree ensembles need no penalty of this kind; their brakes are depth, leaf size and learning rate.",
 ie:"Yield models on hundreds of correlated process tags: elastic net is the usual linear choice because lasso alone picks arbitrarily within a correlated group.",
 iq:"When would you choose ridge over lasso?",ia:"Many small effects or correlated groups → ridge; need a sparse, readable model → lasso; correlated groups plus sparsity → elastic net; always scaled and cross-validated.",
 xfer:"In the lab, write down the five ridge coefficients at α = 1, then the lasso ones. Explain what happened to speed_copy in each.",ms:["ridge","lasso","enet"]},

{id:"m17",t:"Logistic regression and probabilistic classifiers",tr:"A",mod:"M17",fam:"Classification",lvl:2,min:40,pre:["m13","m11"],
 obj:"compute a probability from a logistic model, interpret odds ratios, and contrast it with Naive Bayes and discriminant analysis.",
 why:"It is the default first classifier: fast, readable and usually hard to beat by much on small tabular data.",
 model:"Score each case with a weighted checklist, then squash the score into a probability with an S-curve. The decision is a separate step: compare the probability with a threshold.",
 tech:"z = b + w·x; p = 1/(1 + e^(−z)); odds = p/(1 − p); log-odds = z. A coefficient w multiplies the odds by e^w per unit of x.\nFitted by maximum likelihood, the same as minimizing log-loss.\nMulticlass: one-vs-rest or multinomial (softmax). Multilabel: several yes/no targets at once.\nGenerative relatives model each class's feature distribution and apply Bayes: Gaussian Naive Bayes (features treated as independent normals), multinomial NB (word counts), LDA (shared covariance, linear boundary), QDA (per-class covariance, curved boundary).\n`SGDClassifier(loss='log_loss')` fits the same model by stochastic gradient descent for very large data.",
 ex:"z = −4 + 0.02·speed. At speed 250: z = 1, p = 1/(1 + e^(−1)) = 0.731. Each +50 in speed multiplies the odds by e^1 = 2.72.",
 viz:{lab:"sigmoid"},
 code:`import numpy as np
from sklearn.datasets import make_classification
from sklearn.discriminant_analysis import LinearDiscriminantAnalysis, QuadraticDiscriminantAnalysis
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_val_score
from sklearn.naive_bayes import GaussianNB
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

X, y = make_classification(n_samples=1000, n_features=8, n_informative=4, random_state=0)
for name, m in [("logistic", LogisticRegression(max_iter=1000)), ("gaussian NB", GaussianNB()),
                ("LDA", LinearDiscriminantAnalysis()), ("QDA", QuadraticDiscriminantAnalysis(reg_param=0.1))]:
    s = cross_val_score(make_pipeline(StandardScaler(), m), X, y, cv=5, scoring="neg_log_loss").mean()
    print(f"{name:12s} CV log-loss {-s:.3f}")
lr = make_pipeline(StandardScaler(), LogisticRegression(max_iter=1000)).fit(X, y)
print("odds ratios:", np.exp(lr[-1].coef_[0]).round(2))
print("p for z = 1:", round(1 / (1 + np.exp(-1)), 3))`,
 notes:[["predict_proba","class probabilities; column 1 is the positive class"],["scoring='neg_log_loss'","log-loss rewards honest probabilities, not only correct labels"],["np.exp(coef)","odds ratio per unit (here per standard deviation)"]],
 quiz:[{q:"A logistic model gives z = 0 for a part. What probability does it predict?",n:0.5,tol:0.001,h:"1/(1 + e^0).",w:"1/2 = 0.5."},
  {q:"A coefficient of 0.693 on 'night shift' (0/1) means night shift:",o:["doubles the odds of a defect","doubles the probability","adds 69.3 points to the probability","has no effect"],a:0,h:"e^0.693 ≈ 2, applied to odds.",w:"Odds double; the probability change depends on the starting level."}],
 pit:["Treating scores as calibrated probabilities without checking.","Perfect separation making coefficients explode; regularize.","Forgetting to scale when using a penalty."],alt:"Naive Bayes for tiny data or text counts; boosting when boundaries are far from linear.",
 ie:"Probability that a lot fails final test given process settings: a logistic model's odds ratios tell process engineers which setting to look at first.",
 iq:"Why is it called regression if it classifies?",ia:"It regresses the log-odds on the features with a linear model; classification comes from thresholding the resulting probability.",
 xfer:"In the lab, find w and b giving the lowest log-loss you can. Note the vibration level where p = 0.5 and say what that means for an alarm setting.",ms:["logreg","gnb","mnb","lda","qda","sgd","multiclass","multilabel"]},

{id:"m18",t:"Classification metrics",tr:"A",mod:"M18",fam:"Model evaluation",lvl:2,min:40,pre:["m17"],
 obj:"compute every confusion-matrix metric by hand and pick the one that fits the cost structure.",
 why:"One model can be 'excellent' by one metric and useless by another. The choice of metric is a business decision.",
 model:"Four bins: caught bad parts (TP), bad parts that escaped (FN), good parts rejected (FP), good parts passed (TN). Every metric is a ratio of these bins.",
 tech:"accuracy = (TP + TN)/N. precision = TP/(TP + FP). recall (sensitivity, TPR) = TP/(TP + FN). specificity = TN/(TN + FP). FPR = 1 − specificity.\nF1 = 2PR/(P + R). Balanced accuracy = (recall + specificity)/2.\nROC curve: TPR against FPR over all thresholds; ROC AUC = chance a random positive outranks a random negative.\nPR curve: precision against recall; average precision's no-skill level equals the positive share.\nLog-loss and Brier score judge the probabilities themselves. Calibration: among cases given p = 0.3, about 30% should be positive.\nMulticlass: macro average (each class equal) or weighted average.",
 ex:"100 units, 10 defective. Detector flags 15: 8 true, 7 false. TP 8, FP 7, FN 2, TN 83. Recall 0.80, precision 0.533, accuracy 0.91, specificity 0.922, F1 0.64.",
 viz:{lab:"threshold"},
 code:`import numpy as np
from sklearn.metrics import (accuracy_score, balanced_accuracy_score, brier_score_loss, confusion_matrix,
                             f1_score, precision_score, recall_score, roc_auc_score)

y_true = np.array([0] * 90 + [1] * 10)
y_pred = np.array([0] * 83 + [1] * 7 + [0] * 2 + [1] * 8)
tn, fp, fn, tp = confusion_matrix(y_true, y_pred, labels=[0, 1]).ravel()
print("TN FP FN TP:", tn, fp, fn, tp)
print("accuracy", accuracy_score(y_true, y_pred), "| precision", round(precision_score(y_true, y_pred), 3),
      "| recall", recall_score(y_true, y_pred), "| F1", round(f1_score(y_true, y_pred), 3),
      "| balanced acc", round(balanced_accuracy_score(y_true, y_pred), 3))
rng = np.random.default_rng(0); score = np.clip(0.15 + 0.5 * y_true + rng.normal(0, 0.15, 100), 0, 1)
print("ROC AUC", round(roc_auc_score(y_true, score), 3), "| Brier", round(brier_score_loss(y_true, score), 3))`,
 notes:[[".ravel()","flatten the 2×2 matrix into TN, FP, FN, TP"],["labels=[0, 1]","fixes row and column order"],["brier_score_loss","mean squared error of the probabilities"]],
 quiz:[{q:"TP = 30, FP = 20, FN = 10. What is precision?",n:0.6,tol:0.001,h:"TP / (TP + FP).",w:"30 / 50 = 0.6."},
  {q:"Missing a cracked weld is far worse than re-inspecting a good one. Which metric leads?",o:["Recall","Precision","Accuracy","Specificity"],a:0,h:"Which error must be rare?",w:"Recall counts the share of cracked welds caught."}],
 pit:["Accuracy on unbalanced data.","Mixing up which class is 'positive'.","F1 when the two errors have very different costs."],alt:"An explicit cost matrix turns the choice into arithmetic (m23).",
 ie:"Automated optical inspection is specified as 'escape rate' (1 − recall) and 'false call rate' (FPR): the same matrix under plant names.",
 iq:"Precision or recall: which matters more?",ia:"Depends on error costs and capacity; give an example for each; mention the threshold trade-off and PR curve; accuracy misleads under imbalance.",
 xfer:"A second detector flags all 10 defects but also 17 good units. Compute its precision, recall and F1 and decide which detector you would run, stating your cost assumption.",ms:["logreg"]},

{id:"m19",t:"Validation, tuning and the bias–variance trade-off",tr:"A",mod:"M19",fam:"Model evaluation",lvl:3,min:45,pre:["m12","m18"],
 obj:"design a cross-validation scheme, tune hyperparameters without touching the test set, and diagnose under- and overfitting from curves.",
 why:"This is the part of a project reviewers probe hardest.",
 model:"Bias is a fixture too stiff to follow the part's real shape. Variance is one so loose it follows every scratch. Cross-validation measures the result; tuning searches the knob settings; the test set audits once.",
 tech:"k-fold CV: k rotations of train and validate; report mean and spread. Stratified, group and time-series variants match the data's structure. Repeated CV reduces noise.\nGrid search tries all combinations; randomized search samples them and usually finds good settings faster; Bayesian optimization (Optuna, scikit-optimize) uses earlier results to choose the next trial.\nNested CV: an inner loop tunes, an outer loop estimates performance, when no separate test set can be spared.\nLearning curve: score against training size. Validation curve: score against one hyperparameter.\nUnderfit: training and validation both poor. Overfit: training high, validation much lower.\nBootstrap out-of-bag estimates serve a similar role for bagged models.",
 ex:"Depth-1 tree: train 0.70, validation 0.69 (underfit). Depth-20: train 1.00, validation 0.74 (overfit). Depth-5: train 0.84, validation 0.80 (chosen).",
 viz:{lab:"poly"},
 code:`import numpy as np
from scipy.stats import randint
from sklearn.datasets import make_classification
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import RandomizedSearchCV, StratifiedKFold, cross_val_score, validation_curve
from sklearn.tree import DecisionTreeClassifier

X, y = make_classification(n_samples=1500, n_features=20, n_informative=6, flip_y=0.08, random_state=0)
inner, outer = StratifiedKFold(3, shuffle=True, random_state=1), StratifiedKFold(5, shuffle=True, random_state=2)
tr, va = validation_curve(DecisionTreeClassifier(random_state=0), X, y, param_name="max_depth", param_range=[1, 5, 20], cv=outer, scoring="roc_auc")
for d, a, b in zip([1, 5, 20], tr.mean(1), va.mean(1)): print(f"depth {d:2d}  train {a:.3f}  validation {b:.3f}")
search = RandomizedSearchCV(RandomForestClassifier(n_estimators=60, random_state=0),
                            {"max_depth": randint(2, 12), "min_samples_leaf": randint(1, 20)}, n_iter=6, cv=inner, scoring="roc_auc", random_state=0)
nested = cross_val_score(search, X, y, cv=outer, scoring="roc_auc")     # tuning happens inside every outer fold
print("nested CV ROC AUC:", nested.mean().round(3), "+/-", nested.std().round(3))`,
 notes:[["validation_curve","train and validation scores across one hyperparameter"],["RandomizedSearchCV(…, n_iter=6)","try 6 random settings"],["cross_val_score(search, …)","nested CV: the search itself is cross-validated"]],
 quiz:[{q:"Training AUC 0.99, validation AUC 0.71. The model is:",o:["overfitting (high variance)","underfitting (high bias)","well tuned","leaking"],a:0,h:"Large gap.",w:"It memorizes training rows. Constrain it or get more data."},
  {q:"A grid of 4 × 5 settings with 5-fold CV runs how many fits (before the final refit)?",n:100,tol:0,h:"Settings × folds.",w:"20 × 5 = 100."}],
 pit:["Reporting the best CV score from a large search as the expected performance.","Shuffled folds on time-ordered data.","Tuning until the test score looks good."],alt:"A fixed validation set is enough when data is very large.",
 ie:"Time-series CV for a daily yield model: train on weeks 1–8, validate on 9; then 1–9 and 10; never the reverse.",
 iq:"What is the bias–variance trade-off?",ia:"Error = bias² + variance + noise; simple models miss structure, flexible ones chase noise; complexity knobs move along the trade-off; diagnose with train-versus-validation scores; more data lowers variance.",
 xfer:"In the lab set 14 training points and step the degree from 1 to 10, recording train and test RMSE. Sketch the validation curve and mark under- and overfit regions.",ms:["rf","tree"]},

{id:"m20",t:"k-nearest neighbors and support vector machines",tr:"A",mod:"M20",fam:"Classification",lvl:3,min:40,pre:["m13","m18"],
 obj:"explain how kNN and SVMs decide, what k, C, kernel and gamma control, and why both need scaling.",
 why:"They are the two classic geometry-based learners and common interview topics.",
 model:"kNN: to judge a new part, look at the k most similar past parts and take their majority (or average, for regression). SVM: put the widest possible empty street between the classes; only the points on the curb (support vectors) matter.",
 tech:"kNN has no training step; prediction cost grows with data size. Small k = wiggly boundary (variance); large k = smooth (bias). Distance needs scaled features and suffers when many features are irrelevant.\nLinear SVM minimizes ½‖w‖² + C·Σ hinge loss, hinge = max(0, 1 − y·f(x)). Large C = few margin violations = tighter fit.\nKernel SVM replaces dot products with a kernel; RBF kernel: exp(−γ‖a − b‖²). Large γ = each point's influence is local = wiggly.\nSVMs output a decision score, not a probability; calibrate if you need probabilities. `SVR` is the regression version with an ε-wide no-penalty tube. `KNeighborsRegressor` averages neighbors.\nKernel SVM training scales poorly beyond tens of thousands of rows; use `LinearSVC` or `SGDClassifier` then.",
 ex:"New point's 5 nearest neighbors: 3 fail, 2 pass → predict fail with vote share 0.6. With k = 1 the single nearest decides, so one mislabeled neighbor flips the answer.",
 viz:{lab:"boundary"},
 code:`from sklearn.datasets import make_moons
from sklearn.model_selection import cross_val_score
from sklearn.neighbors import KNeighborsClassifier
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.svm import SVC

X, y = make_moons(n_samples=400, noise=0.3, random_state=0)
X[:, 1] *= 1000                                                    # put one feature in different units
for name, m in [("kNN k=1", KNeighborsClassifier(1)), ("kNN k=15", KNeighborsClassifier(15)),
                ("SVM linear", SVC(kernel="linear", C=1)), ("SVM RBF", SVC(kernel="rbf", C=1, gamma="scale"))]:
    raw = cross_val_score(m, X, y, cv=5).mean()
    scaled = cross_val_score(make_pipeline(StandardScaler(), m), X, y, cv=5).mean()
    print(f"{name:11s} accuracy unscaled {raw:.3f} | scaled {scaled:.3f}")`,
 notes:[["KNeighborsClassifier(k)","majority vote of the k nearest training points"],["SVC(kernel='rbf', C, gamma)","kernel SVM; C and gamma set flexibility"],["make_pipeline(StandardScaler(), m)","scale inside the pipeline"]],
 quiz:[{q:"Raising k in kNN from 1 to 25 generally:",o:["smooths the boundary: lower variance, higher bias","makes the boundary more jagged","has no effect","speeds up training"],a:0,h:"More voters.",w:"Averaging over more neighbors smooths noise and can blur real detail."},
  {q:"Feature A ranges 0–1 and feature B ranges 0–10,000. Unscaled kNN will:",o:["let B dominate the distance","let A dominate","treat them equally","fail to run"],a:0,h:"Which differences are numerically larger?",w:"Distances are driven by the largest-scaled feature; standardize first."}],
 pit:["Unscaled features.","kNN in high dimensions with many irrelevant features.","Reading SVM decision scores as probabilities."],alt:"Tree ensembles when features are mixed-type and unscaled; logistic regression when a linear boundary and probabilities suffice.",
 ie:"kNN is a natural 'find similar past jobs' tool for quoting; SVMs were long the standard for small-sample sensor classification such as tool-wear states.",
 iq:"What are support vectors?",ia:"Training points on or inside the margin; they alone define the boundary; C controls how many violations are tolerated; kernels allow curved boundaries.",
 xfer:"In the boundary lab record training and holdout accuracy for k = 1, 5, 15, 25 and for SVM at C = 0.01, 1, 100. Which settings overfit?",ms:["knn","knn-reg","svm-linear","svm-rbf","svr"]}
);
