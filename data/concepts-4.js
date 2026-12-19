/* Concept lessons 4: regression (m14–m16), classification (m17, m20), evaluation (m18, m19, m23), trees and ensembles (m21, m22).
   Model-family lessons go: miniature calculation by hand → library call → when not to use. */
(function () {
  const { C, code, bug, mc, num, out, ord, mat } = MLDATA.cx;

  /* ---------- regression ---------- */
  C({ id: "rg-ols", m: "m14", ms: ["linreg"], t: "Least squares by hand", goal: "compute a slope and intercept from five points and match them with scikit-learn.", min: 9,
    pre: ["A fitted line is y = 12 + 0.8x. What does 0.8 mean?", ["y rises 0.8 on average for each 1-unit rise in x", "y is 0.8 when x is 0", "80% of points are on the line", "The correlation is 0.8"], 0, "The slope is the average change in y per unit of x. 12 is the intercept: the prediction at x = 0."],
    idea: "**Linear regression** draws the line that makes the sum of squared vertical misses (residuals) as small as possible.\nFor one feature: **slope** b = Σ(x − x̄)(y − ȳ) / Σ(x − x̄)², **intercept** a = ȳ − b·x̄.\nThe line always passes through (x̄, ȳ). A **residual** is actual − predicted.\nWith several features the same idea gives one coefficient per feature, each read as 'holding the others fixed'.",
    trace: "x: 1 2 3 4 5        y: 2 4 5 4 5        x-bar 3, y-bar 4\n(x - 3): -2 -1 0 1 2     (y - 4): -2 0 1 0 1\nproducts: 4 0 0 0 2  sum 6         squares: 4 1 0 1 4  sum 10\nslope = 6 / 10 = 0.6      intercept = 4 - 0.6×3 = 2.2\nprediction at x = 6: 2.2 + 3.6 = 5.8      residual at x = 2: 4 - 3.4 = 0.6",
    code: `import numpy as np
from sklearn.linear_model import LinearRegression
x = np.array([1.0, 2, 3, 4, 5]); y = np.array([2.0, 4, 5, 4, 5])
b = ((x - x.mean()) * (y - y.mean())).sum() / ((x - x.mean()) ** 2).sum()
a = y.mean() - b * x.mean()
m = LinearRegression().fit(x.reshape(-1, 1), y)
print(round(b, 3), round(a, 3), m.coef_.round(3), round(m.intercept_, 3))
print((y - (a + b * x)).round(2), round((y - (a + b * x)).sum(), 10))`,
    lines: [["x.reshape(-1, 1)", "scikit-learn wants X as a 2-D table: 5 rows, 1 column"], ["m.coef_, m.intercept_", "learned values end with an underscore"], ["residuals sum to 0", "a property of least squares with an intercept"]],
    ex: [code("Write fit_line(x, y) returning (slope, intercept) from the formulas, without scikit-learn or np.polyfit.", `import numpy as np

def fit_line(x, y):
    ...

print(fit_line(np.array([1.0, 2, 3, 4, 5]), np.array([2.0, 4, 5, 4, 5])))`, `import numpy as np

def fit_line(x, y):
    dx = x - x.mean()
    slope = (dx * (y - y.mean())).sum() / (dx ** 2).sum()
    return slope, y.mean() - slope * x.mean()

print(fit_line(np.array([1.0, 2, 3, 4, 5]), np.array([2.0, 4, 5, 4, 5])))`, [["slope 0.6, intercept 2.2", "np.allclose(fit_line(np.array([1.0, 2, 3, 4, 5]), np.array([2.0, 4, 5, 4, 5])), (0.6, 2.2))"], ["recovers an exact line y = 3 − 2x", "np.allclose(fit_line(np.array([0.0, 1, 2, 5]), 3 - 2 * np.array([0.0, 1, 2, 5])), (-2, 3))"], ["no polyfit or sklearn", "'polyfit' not in _src and 'sklearn' not in _src"]], ["slope = Σ(dx·dy) / Σ(dx²)", "intercept = mean(y) − slope × mean(x)"]),
      num("A model predicts y = 14 + 0.5·x. What does it predict for x = 30?", 29, 0.01, "14 + 15.", "Multiply, then add.", "line")],
    avoid: "Do not use a straight line when the scatter plot curves, when the spread of residuals grows with x, or to predict far outside the range of x you observed.",
    xfer: "Fit cycle time against part weight for a process you know. Read the slope in a sentence with units." });

  C({ id: "rg-metrics", m: "m14", t: "MAE, RMSE and R²", goal: "compute the three standard regression metrics and choose between them.", min: 7,
    pre: ["R² = 0.60 means:", ["the model's squared error is 60% lower than always predicting the mean", "60% of predictions are correct", "predictions are within 60%", "the correlation is 0.60"], 0, "R² compares the model with the mean-only baseline: 1 − SS_residual / SS_total."],
    idea: "**MAE**: mean |error|, in the target's units; easy to explain; every unit of error counts the same.\n**RMSE**: √(mean error²), in the target's units; large misses weigh more.\n**R²** = 1 − Σ(y − ŷ)² / Σ(y − ȳ)²: share of variance explained relative to predicting the mean. 0 = no better than the mean; negative on test data = worse than the mean.\nReport an error metric in real units next to R². 'R² = 0.9' can hide an error too large to be useful.",
    trace: "y:    10  20  30        y-hat: 12  18  33\nerrors: -2   2  -3\nMAE  = (2 + 2 + 3) / 3 = 2.333\nRMSE = sqrt((4 + 4 + 9) / 3) = 2.380\nSS_res = 17     SS_tot = 100 + 0 + 100 = 200     R2 = 1 - 17/200 = 0.915",
    code: `import numpy as np
from sklearn.metrics import mean_absolute_error, r2_score
y = np.array([10.0, 20, 30]); p = np.array([12.0, 18, 33])
print(round(mean_absolute_error(y, p), 3), round(np.sqrt(((y - p) ** 2).mean()), 3), round(r2_score(y, p), 3))`,
    ex: [code("Write metrics(y, p) returning a dict with keys mae, rmse and r2, computed with NumPy only.", `import numpy as np

def metrics(y, p):
    ...

print(metrics(np.array([10.0, 20, 30]), np.array([12.0, 18, 33])))`, `import numpy as np

def metrics(y, p):
    e = y - p
    return {"mae": float(np.abs(e).mean()), "rmse": float(np.sqrt((e ** 2).mean())),
            "r2": float(1 - (e ** 2).sum() / ((y - y.mean()) ** 2).sum())}

print(metrics(np.array([10.0, 20, 30]), np.array([12.0, 18, 33])))`, [["mae 2.333", "abs(metrics(np.array([10.0, 20, 30]), np.array([12.0, 18, 33]))['mae'] - 7/3) < 1e-9"], ["rmse 2.380", "abs(metrics(np.array([10.0, 20, 30]), np.array([12.0, 18, 33]))['rmse'] - (17/3) ** 0.5) < 1e-9"], ["r2 0.915", "abs(metrics(np.array([10.0, 20, 30]), np.array([12.0, 18, 33]))['r2'] - 0.915) < 1e-9"], ["predicting the mean gives r2 of 0", "abs(metrics(np.array([1.0, 2, 3]), np.array([2.0, 2, 2]))['r2']) < 1e-12"]], ["e = y - p", "r2 = 1 − Σe² / Σ(y − mean(y))²"]),
      mc("Errors are 1, 1, 1 and 9 minutes. Which metric is larger?", ["RMSE (4.58) is larger than MAE (3.0)", "MAE is larger", "They are equal", "Cannot tell"], 0, "Squaring lets the 9 dominate. RMSE ≥ MAE always, with equality only when all errors have equal size.", "Which one squares?")],
    xfer: "For a regression you have run, report MAE in units and say whether that error is small enough for the decision." });

  C({ id: "rg-resid", m: "m14", t: "Residual diagnostics", goal: "use residuals to detect curvature, unequal spread and influential points.", min: 7,
    pre: ["Residuals plotted against predictions form a clear U-shape. This means:", ["the true relation is curved and the line misses it", "the model is perfect", "there are too many rows", "the data are random"], 0, "Good residuals look like structureless noise. Any pattern is signal the model failed to capture."],
    idea: "**Residual = actual − predicted.** If the model has captured the structure, residuals are patternless noise around zero.\nPlot residuals against predictions and against each feature:\n**Curve** → missing nonlinearity (add a squared term or a transform).\n**Funnel** (spread grows) → unequal variance; consider modeling log(y).\n**Isolated extreme points** → check for data errors or influential observations.\n**Trend over time** → the observations are not independent.",
    code: `import numpy as np
from sklearn.linear_model import LinearRegression
rng = np.random.default_rng(0)
x = np.linspace(0, 10, 60); y = 5 + 0.5 * x ** 2 + rng.normal(0, 1, 60)      # truly curved
X1 = x.reshape(-1, 1); X2 = np.column_stack([x, x ** 2])
for name, X in (("line", X1), ("with x squared", X2)):
    r = y - LinearRegression().fit(X, y).predict(X)
    thirds = [r[:20].mean().round(2), r[20:40].mean().round(2), r[40:].mean().round(2)]
    print(name, thirds, round(r.std(), 2))`,
    lines: [["np.column_stack([x, x ** 2])", "add a squared feature: still a linear model in its coefficients"], ["mean residual by thirds of x", "+, −, + across the range is the U-shape, in numbers"]],
    ex: [code("Write curvature(x, y): fit a straight line with np.polyfit(x, y, 1), compute residuals, and return the mean residual of the middle third of points (sorted by x) minus the mean residual of the two outer thirds combined. Near 0 means no curvature.", `import numpy as np

def curvature(x, y):
    ...

x = np.linspace(0, 9, 30)
print(curvature(x, 2 + 3 * x), curvature(x, x ** 2))`, `import numpy as np

def curvature(x, y):
    order = np.argsort(x)
    x, y = x[order], y[order]
    b, a = np.polyfit(x, y, 1)
    r = y - (a + b * x)
    k = len(x) // 3
    outer = np.concatenate([r[:k], r[-k:]])
    return float(r[k:-k].mean() - outer.mean())

x = np.linspace(0, 9, 30)
print(curvature(x, 2 + 3 * x), curvature(x, x ** 2))`, [["a straight line gives about 0", "abs(curvature(np.linspace(0, 9, 30), 2 + 3 * np.linspace(0, 9, 30))) < 1e-8"], ["a U-shape gives a clearly negative value", "curvature(np.linspace(0, 9, 30), np.linspace(0, 9, 30) ** 2) < -5"], ["an upside-down U gives a positive value", "curvature(np.linspace(0, 9, 30), -np.linspace(0, 9, 30) ** 2) > 5"]], ["np.polyfit(x, y, 1) returns (slope, intercept).", "k = len(x) // 3; middle is r[k:-k]."]),
      mat("Match the residual pattern to the remedy.", [["U-shape against a feature", "add a squared term or transform the feature"], ["funnel: spread grows with the prediction", "model log(y) or use weighted fitting"], ["one point far from all others", "check the record; fit with and without it"], ["no pattern", "nothing to fix"]])],
    xfer: "Plot residuals against each feature for a regression of your own and name any pattern." });

  C({ id: "rg-poly", m: "m15", t: "Polynomial features and overfitting", goal: "show that training error keeps falling with flexibility while validation error turns back up.", min: 8,
    pre: ["You fit polynomials of degree 1 to 12 to 20 points. Training error will:", ["keep decreasing as degree rises", "rise steadily", "stay constant", "be lowest at the true degree"], 0, "More flexibility always fits the training points better. That is why training error cannot choose model complexity."],
    idea: "Adding powers of a feature (x², x³, …) lets a linear model bend. `PolynomialFeatures(degree=d)` creates them.\nAs degree grows, **training error only goes down**. **Validation error** falls, reaches a minimum, then rises as the curve starts chasing noise.\nChoose complexity by cross-validation, never by training error. Prefer the simplest model whose validation error is close to the best.",
    code: `import numpy as np
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import PolynomialFeatures, StandardScaler
from sklearn.linear_model import LinearRegression
from sklearn.model_selection import cross_val_score
rng = np.random.default_rng(0)
x = np.sort(rng.uniform(0, 10, 40)); y = np.sin(x) * 3 + 0.4 * x + rng.normal(0, 0.8, 40); X = x.reshape(-1, 1)
for d in (1, 3, 5, 12):
    m = make_pipeline(PolynomialFeatures(d), StandardScaler(), LinearRegression())
    cv = -cross_val_score(m, X, y, cv=5, scoring="neg_mean_absolute_error").mean()
    tr = np.abs(y - m.fit(X, y).predict(X)).mean()
    print(d, round(tr, 2), round(cv, 2))`,
    lines: [["PolynomialFeatures(d)", "adds x², …, x^d"], ["scoring=\"neg_mean_absolute_error\"", "scikit-learn maximizes scores, so errors are negated"]],
    ex: [code("Complete best_degree(X, y, degrees): for each degree build make_pipeline(PolynomialFeatures(d), StandardScaler(), LinearRegression()), score it by 5-fold cross-validated mean absolute error, and return the degree with the lowest error.", `import numpy as np
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import PolynomialFeatures, StandardScaler
from sklearn.linear_model import LinearRegression
from sklearn.model_selection import cross_val_score

def best_degree(X, y, degrees):
    ...

rng = np.random.default_rng(1)
x = np.sort(rng.uniform(-3, 3, 80)); y = 1 + 2 * x - 1.5 * x ** 2 + rng.normal(0, 1, 80)
print(best_degree(x.reshape(-1, 1), y, [1, 2, 9]))`, `import numpy as np
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import PolynomialFeatures, StandardScaler
from sklearn.linear_model import LinearRegression
from sklearn.model_selection import cross_val_score

def best_degree(X, y, degrees):
    errors = {}
    for d in degrees:
        m = make_pipeline(PolynomialFeatures(d), StandardScaler(), LinearRegression())
        errors[d] = -cross_val_score(m, X, y, cv=5, scoring="neg_mean_absolute_error").mean()
    return min(errors, key=errors.get)

rng = np.random.default_rng(1)
x = np.sort(rng.uniform(-3, 3, 80)); y = 1 + 2 * x - 1.5 * x ** 2 + rng.normal(0, 1, 80)
print(best_degree(x.reshape(-1, 1), y, [1, 2, 9]))`, [["quadratic data: degree 2 wins over 1 and 9", "best_degree(x.reshape(-1, 1), y, [1, 2, 9]) == 2"], ["with only one candidate it returns that candidate", "best_degree(x.reshape(-1, 1), y, [3]) == 3"]], ["Store errors in a dict keyed by degree.", "return min(errors, key=errors.get)"]),
      mc("Degree 12 has training MAE 0.3 and cross-validated MAE 4.1. Degree 3 has 0.7 and 0.9. Choose:", ["Degree 3", "Degree 12", "Either", "Neither can be judged"], 0, "The large gap for degree 12 is overfitting. Pick by the validation error.", "Which number estimates performance on new data?")],
    xfer: "Open the bias–variance lab and find the degree where validation error turns upward." });

  C({ id: "rg-reg", m: "m16", ms: ["ridge", "lasso"], t: "Ridge and lasso: shrinking coefficients", goal: "explain the penalty, see lasso set coefficients to zero and choose alpha by cross-validation.", min: 9,
    pre: ["Two features are nearly copies of each other. Plain least squares may give them coefficients of +250 and −248. Why is that a problem?", ["The estimates are unstable: tiny data changes swing them wildly", "It is not a problem", "The model cannot predict", "The sum is too small"], 0, "The data cannot tell the two apart, so huge opposite coefficients fit equally well. Regularization prefers small, stable ones."],
    idea: "**Regularization** adds a price for large coefficients to the loss:\n**Ridge**: loss + α·Σβ². Shrinks all coefficients smoothly toward 0; keeps every feature; handles correlated features well.\n**Lasso**: loss + α·Σ|β|. Can set coefficients exactly to 0, so it selects features.\n**α** (alpha) is the strength: 0 = plain least squares; large = everything shrunk to 0.\nScale features first, because the penalty compares coefficient sizes. Choose α by cross-validation.\nIn one dimension with a standardized feature, ridge divides the plain coefficient by (1 + α/n) and lasso subtracts a fixed amount, stopping at 0.",
    trace: "plain coefficient 2.0, one standardized feature\nridge (shrink factor 0.5):   2.0 × 0.5       = 1.0      never exactly 0\nlasso (threshold 0.8):       2.0 - 0.8       = 1.2\nlasso on coefficient 0.5:    0.5 - 0.8 < 0   -> 0        the feature is dropped",
    code: `import numpy as np
from sklearn.linear_model import LinearRegression, Ridge, Lasso
from sklearn.preprocessing import StandardScaler
rng = np.random.default_rng(0); n = 120
x1 = rng.normal(0, 1, n); x2 = x1 + rng.normal(0, 0.02, n); x3 = rng.normal(0, 1, n); noise = rng.normal(0, 1, (n, 3))
X = StandardScaler().fit_transform(np.column_stack([x1, x2, x3, noise])); y = 3 * x1 + 2 * x3 + rng.normal(0, 1, n)
for name, m in (("ols", LinearRegression()), ("ridge", Ridge(alpha=10)), ("lasso", Lasso(alpha=0.2))):
    print(name, m.fit(X, y).coef_.round(2))`,
    lines: [["x2 = x1 + tiny noise", "a near-duplicate feature"], ["Ridge(alpha=10)", "splits the weight evenly between the twins"], ["Lasso(alpha=0.2)", "keeps one twin, zeros the pure-noise features"]],
    ex: [code("Write soft_threshold(b, t): the lasso update for one coefficient. Move b toward 0 by t, and return 0.0 if |b| ≤ t.", `def soft_threshold(b, t):
    ...

print(soft_threshold(2.0, 0.8), soft_threshold(-2.0, 0.8), soft_threshold(0.5, 0.8))`, `def soft_threshold(b, t):
    if b > t:
        return b - t
    if b < -t:
        return b + t
    return 0.0

print(soft_threshold(2.0, 0.8), soft_threshold(-2.0, 0.8), soft_threshold(0.5, 0.8))`, [["2.0 with t 0.8 gives 1.2", "abs(soft_threshold(2.0, 0.8) - 1.2) < 1e-12"], ["−2.0 gives −1.2", "abs(soft_threshold(-2.0, 0.8) + 1.2) < 1e-12"], ["small coefficients become exactly 0", "soft_threshold(0.5, 0.8) == 0 and soft_threshold(-0.8, 0.8) == 0"]], ["Three cases: b > t, b < −t, otherwise 0."]),
      code("Use LassoCV (cv=5, random_state=0) inside a pipeline with StandardScaler to fit X, y. Store the fitted pipeline in model, the chosen alpha in alpha and the number of non-zero coefficients in n_kept.", `import numpy as np
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LassoCV
rng = np.random.default_rng(0)
X = rng.normal(0, 1, (200, 10)); y = 4 * X[:, 0] - 3 * X[:, 3] + rng.normal(0, 1, 200)
model = ...
alpha = ...
n_kept = ...
print(alpha, n_kept)`, `import numpy as np
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LassoCV
rng = np.random.default_rng(0)
X = rng.normal(0, 1, (200, 10)); y = 4 * X[:, 0] - 3 * X[:, 3] + rng.normal(0, 1, 200)
model = make_pipeline(StandardScaler(), LassoCV(cv=5, random_state=0)).fit(X, y)
alpha = model[-1].alpha_
n_kept = int((model[-1].coef_ != 0).sum())
print(alpha, n_kept)`, [["model is a fitted pipeline ending in LassoCV", "type(model[-1]).__name__ == 'LassoCV' and hasattr(model[-1], 'alpha_')"], ["alpha is the cross-validated choice", "alpha == model[-1].alpha_"], ["features 0 and 3 are kept", "model[-1].coef_[0] != 0 and model[-1].coef_[3] != 0"], ["n_kept counts the non-zero coefficients", "n_kept == int((model[-1].coef_ != 0).sum())"]], ["make_pipeline(StandardScaler(), LassoCV(cv=5, random_state=0)).fit(X, y)", "model[-1] is the last step."])],
    avoid: "Do not read lasso's selection as 'the true causes': among correlated features it keeps one almost arbitrarily. Do not regularize unscaled features.",
    xfer: "Open the regularization lab and find the alpha at which the first coefficient reaches zero." });

  /* ---------- classification ---------- */
  C({ id: "cl-logit", m: "m17", ms: ["logreg"], t: "Logistic regression by hand", goal: "turn a linear score into a probability with the sigmoid and read a coefficient as an odds ratio.", min: 9,
    pre: ["A linear score for 'defect' can be any number, such as −3.2 or 7.1. How does logistic regression turn it into a probability between 0 and 1?", ["It passes the score through the sigmoid function", "It clips at 0 and 1", "It divides by 100", "It rounds"], 0, "The sigmoid 1 / (1 + e^(−z)) squeezes any number into (0, 1): z = 0 gives 0.5, large positive gives nearly 1."],
    idea: "**Logistic regression** = a linear score followed by the **sigmoid**:\nz = b0 + b1·x1 + … ; p = 1 / (1 + e^(−z)).\nz is the **log-odds**: ln(p / (1 − p)). Each coefficient adds to the log-odds, so **e^b is an odds ratio**: the factor by which the odds multiply per unit of the feature.\nIt is trained by minimizing log loss with gradient descent-like methods. The decision boundary (p = 0.5 ⇔ z = 0) is a straight line or plane.\nDespite the name it is a classifier, and its probabilities are usually well calibrated.",
    trace: "z = -4 + 0.05 × temp\ntemp = 60:  z = -1.0   p = 1 / (1 + e^1.0)  = 0.269\ntemp = 80:  z =  0.0   p = 0.5\ntemp = 100: z =  1.0   p = 1 / (1 + e^-1.0) = 0.731\n\nodds ratio per degree = e^0.05 = 1.051  -> odds rise about 5% per degree\nper 20 degrees = e^1.0 = 2.72",
    code: `import numpy as np
from sklearn.linear_model import LogisticRegression
def sigmoid(z): return 1 / (1 + np.exp(-z))
temp = np.array([60, 80, 100])
print(sigmoid(-4 + 0.05 * temp).round(3), np.exp(0.05).round(3))

rng = np.random.default_rng(0)
t = rng.uniform(40, 120, 2000); y = (rng.random(2000) < sigmoid(-4 + 0.05 * t)).astype(int)
m = LogisticRegression(C=1e6, max_iter=1000).fit(t.reshape(-1, 1), y)
print(m.intercept_.round(2), m.coef_.round(3), m.predict_proba([[80]])[0, 1].round(3))`,
    lines: [["1 / (1 + np.exp(-z))", "the sigmoid"], ["LogisticRegression(C=1e6)", "C is the inverse of regularization strength; a huge C means almost none, so the fit recovers −4 and 0.05"], ["predict_proba(...)[0, 1]", "probability of class 1 for the first row"]],
    ex: [code("Write predict_proba(X, w, b) returning sigmoid(X @ w + b), and predict(X, w, b, threshold=0.5) returning 0/1 integers.", `import numpy as np

def predict_proba(X, w, b):
    ...

def predict(X, w, b, threshold=0.5):
    ...

X = np.array([[60.0], [80.0], [100.0]])
print(predict_proba(X, np.array([0.05]), -4), predict(X, np.array([0.05]), -4, 0.6))`, `import numpy as np

def predict_proba(X, w, b):
    return 1 / (1 + np.exp(-(X @ w + b)))

def predict(X, w, b, threshold=0.5):
    return (predict_proba(X, w, b) >= threshold).astype(int)

X = np.array([[60.0], [80.0], [100.0]])
print(predict_proba(X, np.array([0.05]), -4), predict(X, np.array([0.05]), -4, 0.6))`, [["probabilities are 0.269, 0.5, 0.731", "np.allclose(predict_proba(X, np.array([0.05]), -4), [0.26894142, 0.5, 0.73105858])"], ["at threshold 0.6 only the last is flagged", "list(predict(X, np.array([0.05]), -4, 0.6)) == [0, 0, 1]"], ["default threshold 0.5 flags the last two", "list(predict(X, np.array([0.05]), -4)) == [0, 1, 1]"]], ["1 / (1 + np.exp(-(X @ w + b)))", "(p >= threshold).astype(int)"]),
      num("A coefficient is 0.693. By what factor do the odds multiply per unit increase? (1 decimal)", 2.0, 0.05, "e^0.693 = 2.", "Odds ratio = e^coefficient.")],
    avoid: "Do not use plain logistic regression when classes are separated by a curved or patchy boundary unless you add interaction or polynomial features. Do not read coefficients causally.",
    xfer: "In your project, convert one logistic coefficient to an odds ratio and state it in a sentence." });

  C({ id: "cl-nb", m: "m17", ms: ["gnb", "mnb"], t: "Naive Bayes in miniature", goal: "classify by multiplying a prior with per-feature likelihoods.", min: 8,
    pre: ["Naive Bayes is called 'naive' because it assumes:", ["features are independent of each other within a class", "all classes are equally likely", "the data are normal", "there is no noise"], 0, "It multiplies per-feature probabilities as if each feature carried separate evidence. Rarely true, often good enough."],
    idea: "**Naive Bayes** applies Bayes' rule with a shortcut: within each class, treat features as independent.\nscore(class) = P(class) × P(x1 | class) × P(x2 | class) × …; predict the class with the largest score. Normalize the scores to get probabilities.\nFor counts of words use `MultinomialNB`; for numeric features `GaussianNB` (a bell curve per feature per class).\nFast, needs little data, strong for text. Its probabilities tend to be too extreme because correlated evidence is counted twice.\n**Smoothing** (add 1 to every count) prevents a single unseen word from forcing the probability to zero.",
    trace: "prior: P(defect) = 0.2, P(ok) = 0.8\nevidence: 'vibration high' seen in 70% of defects, 10% of ok\n          'temp high'      seen in 60% of defects, 30% of ok\nscore(defect) = 0.2 × 0.7 × 0.6 = 0.084\nscore(ok)     = 0.8 × 0.1 × 0.3 = 0.024\nP(defect | both) = 0.084 / (0.084 + 0.024) = 0.778",
    code: `import numpy as np
from sklearn.naive_bayes import GaussianNB
prior = np.array([0.8, 0.2])                      # ok, defect
like = np.array([[0.1, 0.3], [0.7, 0.6]])         # rows: class; columns: P(feature present | class)
score = prior * like.prod(axis=1)
print(score.round(3), (score / score.sum()).round(3))

rng = np.random.default_rng(0)
X = np.vstack([rng.normal([50, 3], [5, 1], (300, 2)), rng.normal([62, 5], [5, 1], (80, 2))]); y = np.array([0] * 300 + [1] * 80)
print(GaussianNB().fit(X, y).predict_proba([[58, 4.5]]).round(3))`,
    lines: [["like.prod(axis=1)", "multiply the likelihoods across features for each class"], ["score / score.sum()", "normalize so that the classes add to 1"]],
    ex: [code("Write nb_posterior(prior, likelihoods): prior is a list of class probabilities; likelihoods is a list (one per class) of lists of P(feature | class). Return the list of posterior probabilities.", `def nb_posterior(prior, likelihoods):
    ...

print(nb_posterior([0.8, 0.2], [[0.1, 0.3], [0.7, 0.6]]))`, `def nb_posterior(prior, likelihoods):
    scores = []
    for p, ls in zip(prior, likelihoods):
        s = p
        for l in ls:
            s = s * l
        scores.append(s)
    total = sum(scores)
    return [s / total for s in scores]

print(nb_posterior([0.8, 0.2], [[0.1, 0.3], [0.7, 0.6]]))`, [["posterior for the second class is 0.778", "abs(nb_posterior([0.8, 0.2], [[0.1, 0.3], [0.7, 0.6]])[1] - 0.084 / 0.108) < 1e-12"], ["posteriors sum to 1", "abs(sum(nb_posterior([0.5, 0.3, 0.2], [[0.2], [0.5], [0.9]])) - 1) < 1e-12"], ["no evidence returns the prior", "nb_posterior([0.3, 0.7], [[], []]) == [0.3, 0.7]"]], ["Multiply the prior by each likelihood for that class.", "Divide every score by the total."]),
      mc("A word never appeared in 'ok' reports during training. Without smoothing, a new report containing it gets P(ok) =", ["exactly 0, whatever the other words say", "0.5", "unchanged", "1"], 0, "One zero in a product makes the whole product zero. Add-one smoothing prevents this.", "What does multiplying by zero do?")],
    avoid: "Do not trust naive Bayes probabilities as calibrated risks, and do not use it when the interaction between features is the signal.",
    xfer: "Open the Bayes lab and vary the base rate. Watch the posterior move." });

  C({ id: "cl-knn", m: "m20", ms: ["knn"], t: "k-nearest neighbors by hand", goal: "classify a point by majority vote of its nearest neighbors and see why scaling matters.", min: 8,
    pre: ["k-NN compares points by distance. One feature is in millimetres (0–5) and another in pascals (0–500,000). Without scaling:", ["pressure decides everything", "both count equally", "millimetres dominate", "distance cannot be computed"], 0, "A difference of 1,000 Pa swamps any difference in millimetres. Standardize so each feature has a fair say."],
    idea: "**k-nearest neighbors** has no training step: it stores the data. To predict, find the k closest stored points and take a majority vote (classification) or the average (regression).\n**k** controls smoothness: k = 1 memorizes (jagged boundary, overfits); large k averages over a wide area (smooth, may underfit).\nAlways **scale** features. Prediction is slow on large data, and distance loses meaning with many irrelevant features (the curse of dimensionality).",
    trace: "query (2, 2)     stored points and labels:\n(1, 1) A   distance 1.41\n(3, 2) B   distance 1.00\n(2, 4) B   distance 2.00\n(6, 6) A   distance 5.66\nk = 1 -> nearest is (3, 2) -> B\nk = 3 -> votes B, A, B -> B",
    code: `import numpy as np
from sklearn.neighbors import KNeighborsClassifier
X = np.array([[1.0, 1], [3, 2], [2, 4], [6, 6]]); y = np.array(["A", "B", "B", "A"]); q = np.array([2.0, 2])
d = np.sqrt(((X - q) ** 2).sum(axis=1))
print(d.round(2), y[np.argsort(d)[:3]])
print(KNeighborsClassifier(n_neighbors=3).fit(X, y).predict([q]))`,
    lines: [["np.argsort(d)[:3]", "positions of the three smallest distances"]],
    ex: [code("Write knn_predict(X, y, q, k): return the majority label among the k nearest rows of X to q (Euclidean distance). y holds 0/1 labels; break ties in favor of 1.", `import numpy as np

def knn_predict(X, y, q, k):
    ...

X = np.array([[1.0, 1], [3, 2], [2, 4], [6, 6], [5, 5]]); y = np.array([0, 1, 1, 0, 0])
print(knn_predict(X, y, np.array([2.0, 2]), 3))`, `import numpy as np

def knn_predict(X, y, q, k):
    d = np.sqrt(((X - q) ** 2).sum(axis=1))
    nearest = y[np.argsort(d)[:k]]
    return int(nearest.mean() >= 0.5)

X = np.array([[1.0, 1], [3, 2], [2, 4], [6, 6], [5, 5]]); y = np.array([0, 1, 1, 0, 0])
print(knn_predict(X, y, np.array([2.0, 2]), 3))`, [["k = 3 near (2, 2) gives 1", "knn_predict(X, y, np.array([2.0, 2]), 3) == 1"], ["k = 1 near (1, 1) gives 0", "knn_predict(X, y, np.array([1.1, 0.9]), 1) == 0"], ["k = 5 uses all points: majority 0", "knn_predict(X, y, np.array([2.0, 2]), 5) == 0"], ["agrees with scikit-learn for k = 3 at (5, 4)", "knn_predict(X, y, np.array([5.0, 4]), 3) == int(__import__('sklearn.neighbors').neighbors.KNeighborsClassifier(n_neighbors=3).fit(X, y).predict([[5.0, 4]])[0])"]], ["Distances with broadcasting, then np.argsort(d)[:k].", "The share of 1s among the neighbors decides."]),
      mc("Raising k from 1 to 25 will usually:", ["lower variance and raise bias", "raise variance", "have no effect", "always improve test accuracy"], 0, "More neighbors smooth the decision; past some point the smoothing hides real structure.", "Averaging over more points is smoother.")],
    avoid: "Do not use k-NN with many irrelevant features, with unscaled features, or when predictions must be fast on millions of stored rows.",
    xfer: "Open the k-NN lab and compare the boundary at k = 1 and k = 15." });

  C({ id: "cl-svm", m: "m20", ms: ["svm-rbf", "svm-linear"], t: "Support vector machines: margins", goal: "compute a hinge loss and explain margin, C and kernels.", min: 8,
    pre: ["Several straight lines separate two classes perfectly. Which one does an SVM choose?", ["The one with the widest gap to the nearest points of each class", "The steepest", "The first found", "The one through the origin"], 0, "The widest margin leaves the most room for new points to vary without being misclassified."],
    idea: "A **support vector machine** looks for the boundary with the largest **margin**: the gap between the boundary and the closest points, called **support vectors**. Only those points determine the boundary.\nWith labels y = ±1 and score s = w·x + b, the **hinge loss** is max(0, 1 − y·s): zero for points safely beyond the margin, growing linearly for points inside it or on the wrong side.\n**C** trades margin width against violations: small C = wide, tolerant margin (more regularization); large C = narrow, strict.\nA **kernel** (such as RBF) lets the boundary curve by measuring similarity instead of using raw coordinates; **gamma** sets how local that similarity is. Scale features first.",
    trace: "y = +1, score = 2.5   -> 1 - 2.5 < 0      -> loss 0      safely correct\ny = +1, score = 0.4   -> 1 - 0.4          -> loss 0.6    correct but inside the margin\ny = +1, score = -1.0  -> 1 + 1.0          -> loss 2.0    wrong side\ny = -1, score = -3.0  -> 1 - 3 < 0        -> loss 0",
    code: `import numpy as np
from sklearn.svm import SVC
from sklearn.datasets import make_moons
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import cross_val_score
y = np.array([1, 1, 1, -1]); s = np.array([2.5, 0.4, -1.0, -3.0])
print(np.maximum(0, 1 - y * s))
X, t = make_moons(300, noise=0.25, random_state=0)
for kernel in ("linear", "rbf"):
    print(kernel, cross_val_score(make_pipeline(StandardScaler(), SVC(kernel=kernel, C=1)), X, t, cv=5).mean().round(3))`,
    lines: [["np.maximum(0, 1 - y * s)", "hinge loss, element-wise"], ["SVC(kernel=\"rbf\", C=1)", "a curved boundary; C and gamma are the settings to tune"]],
    ex: [code("Write hinge(y, s) returning the mean hinge loss for labels y in {−1, +1} and scores s, and n_support(y, s) returning how many points have y·s ≤ 1 (on or inside the margin).", `import numpy as np

def hinge(y, s):
    ...

def n_support(y, s):
    ...

y = np.array([1, 1, 1, -1]); s = np.array([2.5, 0.4, -1.0, -3.0])
print(hinge(y, s), n_support(y, s))`, `import numpy as np

def hinge(y, s):
    return float(np.maximum(0, 1 - y * s).mean())

def n_support(y, s):
    return int((y * s <= 1).sum())

y = np.array([1, 1, 1, -1]); s = np.array([2.5, 0.4, -1.0, -3.0])
print(hinge(y, s), n_support(y, s))`, [["mean hinge loss is 0.65", "abs(hinge(y, s) - 0.65) < 1e-12"], ["two points are on or inside the margin", "n_support(y, s) == 2"], ["perfectly separated scores give 0", "hinge(np.array([1, -1]), np.array([5.0, -5.0])) == 0"]], ["np.maximum(0, 1 - y * s).mean()", "(y * s <= 1).sum()"]),
      mc("Your RBF SVM scores 1.00 on training data and 0.71 in cross-validation. A sensible change:", ["Lower C or gamma", "Raise C", "Raise gamma", "Remove the scaler"], 0, "The model is too flexible. Smaller C widens the margin; smaller gamma smooths the boundary.", "Which direction means more regularization?")],
    avoid: "Do not use kernel SVMs on very large datasets (training time grows fast), or when you need calibrated probabilities without an extra calibration step.",
    xfer: "Open the SVM lab and watch the number of support vectors change as C falls." });

  /* ---------- evaluation ---------- */
  C({ id: "ev-cm", m: "m18", t: "The confusion matrix", goal: "fill in TP, FP, FN and TN and compute accuracy, precision and recall.", min: 8,
    pre: ["A model flags 100 parts as defective; 60 really are. In total 150 parts were defective. What is recall?", ["40%", "60%", "67%", "100%"], 0, "Recall = caught / all real positives = 60 / 150. Precision = correct flags / all flags = 60 / 100."],
    idea: "Every prediction lands in one of four boxes:\n**TP** predicted positive, truly positive · **FP** predicted positive, truly negative (false alarm)\n**FN** predicted negative, truly positive (miss) · **TN** predicted negative, truly negative\n**Accuracy** = (TP + TN) / all. **Precision** = TP / (TP + FP): can I trust a flag? **Recall** = TP / (TP + FN): how many did I catch? **Specificity** = TN / (TN + FP).\n**F1** = 2PR / (P + R): one number that is high only when both are.\nYour own project: 461 TP, 240 FP, 866 FN, 4,433 TN → precision 0.658, recall 0.347.",
    trace: "                 predicted default   predicted pay\nactual default        TP 461              FN 866        1,327 real defaults\nactual pay            FP 240              TN 4,433\n\nprecision = 461 / (461 + 240) = 0.658\nrecall    = 461 / (461 + 866) = 0.347\naccuracy  = (461 + 4433) / 6000 = 0.816",
    code: `import numpy as np
from sklearn.metrics import confusion_matrix, precision_score, recall_score, f1_score
y_true = np.array([1] * 1327 + [0] * 4673)
y_pred = np.array([1] * 461 + [0] * 866 + [1] * 240 + [0] * 4433)
tn, fp, fn, tp = confusion_matrix(y_true, y_pred).ravel()
print(tp, fp, fn, tn)
print(round(precision_score(y_true, y_pred), 3), round(recall_score(y_true, y_pred), 3), round(f1_score(y_true, y_pred), 3))`,
    lines: [["confusion_matrix(y_true, y_pred).ravel()", "scikit-learn's order is tn, fp, fn, tp"]],
    ex: [code("Write confusion(y_true, y_pred) returning a dict with tp, fp, fn, tn, precision, recall and f1, using NumPy masks only. If a denominator is 0, return 0.0 for that metric.", `import numpy as np

def confusion(y_true, y_pred):
    ...

print(confusion(np.array([1, 1, 1, 0, 0, 0, 0, 0]), np.array([1, 0, 0, 1, 0, 0, 0, 0])))`, `import numpy as np

def confusion(y_true, y_pred):
    tp = int(((y_true == 1) & (y_pred == 1)).sum()); fp = int(((y_true == 0) & (y_pred == 1)).sum())
    fn = int(((y_true == 1) & (y_pred == 0)).sum()); tn = int(((y_true == 0) & (y_pred == 0)).sum())
    p = tp / (tp + fp) if tp + fp else 0.0
    r = tp / (tp + fn) if tp + fn else 0.0
    f = 2 * p * r / (p + r) if p + r else 0.0
    return {"tp": tp, "fp": fp, "fn": fn, "tn": tn, "precision": p, "recall": r, "f1": f}

print(confusion(np.array([1, 1, 1, 0, 0, 0, 0, 0]), np.array([1, 0, 0, 1, 0, 0, 0, 0])))`, [["counts are tp 1, fp 1, fn 2, tn 4", "(lambda r: (r['tp'], r['fp'], r['fn'], r['tn']) == (1, 1, 2, 4))(confusion(np.array([1, 1, 1, 0, 0, 0, 0, 0]), np.array([1, 0, 0, 1, 0, 0, 0, 0])))"], ["precision 0.5, recall 1/3", "(lambda r: abs(r['precision'] - 0.5) < 1e-12 and abs(r['recall'] - 1/3) < 1e-12)(confusion(np.array([1, 1, 1, 0, 0, 0, 0, 0]), np.array([1, 0, 0, 1, 0, 0, 0, 0])))"], ["f1 is 0.4", "abs(confusion(np.array([1, 1, 1, 0, 0, 0, 0, 0]), np.array([1, 0, 0, 1, 0, 0, 0, 0]))['f1'] - 0.4) < 1e-12"], ["a model that flags nothing gives precision 0.0 without crashing", "confusion(np.array([1, 0]), np.array([0, 0]))['precision'] == 0.0"]], ["Four masks combined with &.", "Guard each division: value if denominator else 0.0."]),
      num("TP = 45, FP = 15, FN = 30. What is precision? (3 decimals)", 0.75, 0.002, "45 / 60.", "TP / (TP + FP).", "precision")],
    rev: num("TP = 45, FP = 15, FN = 30. What is recall? (3 decimals)", 0.6, 0.002, "45 / 75.", "TP / (TP + FN).", "recall"),
    xfer: "Recompute your project's precision and recall from 461, 240, 866 and 4,433 on paper." });

  C({ id: "ev-thr", m: "m18", t: "Thresholds: trading precision for recall", goal: "apply a threshold to probabilities and trace how the confusion matrix moves.", min: 8,
    pre: ["You lower the decision threshold from 0.5 to 0.2. What happens?", ["Recall rises, precision usually falls", "Both rise", "Both fall", "Nothing: the model is the same"], 0, "More cases are flagged, so more real positives are caught and more false alarms are raised. The model's ranking is unchanged."],
    idea: "A classifier produces a **score or probability**. A **threshold** turns it into a decision: flag if p ≥ threshold. `predict()` silently uses 0.5.\nLowering the threshold moves cases from 'negative' to 'positive': FN become TP (recall up) and TN become FP (precision usually down).\nThe threshold is a business decision set by error costs and capacity, chosen on validation data, never on the test set.\nYour project: at 0.5 the forest catches 461 of 1,327 defaulters; at 0.2 it catches 947, with 1,341 false alarms instead of 240.",
    trace: "p:      0.9  0.7  0.6  0.4  0.3  0.1\ntruth:   1    1    0    1    0    0\nthreshold 0.5 -> flag 0.9 0.7 0.6      TP 2 FP 1 FN 1   precision 0.67  recall 0.67\nthreshold 0.35 -> flag + 0.4           TP 3 FP 1 FN 0   precision 0.75  recall 1.00\nthreshold 0.2 -> flag + 0.3            TP 3 FP 2 FN 0   precision 0.60  recall 1.00",
    code: `import numpy as np
p = np.array([0.9, 0.7, 0.6, 0.4, 0.3, 0.1]); y = np.array([1, 1, 0, 1, 0, 0])
for t in (0.5, 0.35, 0.2):
    f = p >= t
    tp, fp, fn = (f & (y == 1)).sum(), (f & (y == 0)).sum(), (~f & (y == 1)).sum()
    print(t, tp, fp, fn, round(tp / (tp + fp), 2), round(tp / (tp + fn), 2))`,
    lines: [["f = p >= t", "the decision rule"], ["~f & (y == 1)", "not flagged but truly positive: the misses"]],
    ex: [code("Write sweep(y, p, thresholds) returning a list of (threshold, precision, recall) tuples. Use precision 1.0 when nothing is flagged.", `import numpy as np

def sweep(y, p, thresholds):
    ...

p = np.array([0.9, 0.7, 0.6, 0.4, 0.3, 0.1]); y = np.array([1, 1, 0, 1, 0, 0])
print(sweep(y, p, [0.5, 0.2]))`, `import numpy as np

def sweep(y, p, thresholds):
    rows = []
    for t in thresholds:
        f = p >= t
        tp = int((f & (y == 1)).sum()); fp = int((f & (y == 0)).sum()); fn = int((~f & (y == 1)).sum())
        rows.append((t, tp / (tp + fp) if tp + fp else 1.0, tp / (tp + fn)))
    return rows

p = np.array([0.9, 0.7, 0.6, 0.4, 0.3, 0.1]); y = np.array([1, 1, 0, 1, 0, 0])
print(sweep(y, p, [0.5, 0.2]))`, [["at 0.5: precision 2/3, recall 2/3", "np.allclose(sweep(y, p, [0.5])[0], (0.5, 2/3, 2/3))"], ["at 0.2: precision 0.6, recall 1", "np.allclose(sweep(y, p, [0.2])[0], (0.2, 0.6, 1.0))"], ["at 0.95 nothing is flagged: precision 1.0, recall 0", "np.allclose(sweep(y, p, [0.95])[0], (0.95, 1.0, 0.0))"]], ["f = p >= t", "Guard the precision division when tp + fp is 0."]),
      mc("Inspectors can check 50 units a day. The right threshold is the one that:", ["flags about 50 units a day, chosen on validation data", "maximizes accuracy", "equals 0.5", "maximizes AUC"], 0, "Capacity is a hard constraint. Rank by risk and take the top 50.", "What is the binding limit?")],
    lab: "threshold",
    xfer: "Open project lesson 13 and find the threshold at which recall first exceeds 0.70. What is precision there?" });

  C({ id: "ev-roc", m: "m18", t: "ROC and precision–recall curves, AUC", goal: "compute AUC as a ranking probability and know when to prefer a precision–recall curve.", min: 9,
    pre: ["A model has ROC AUC 0.77. What does that number mean?", ["A random positive outranks a random negative 77% of the time", "77% of predictions are correct", "Precision is 77%", "Recall is 77% at threshold 0.5"], 0, "AUC is about ranking, with no threshold involved. Your forest's 0.7745 means a random defaulter gets a higher score than a random payer about 77% of the time."],
    idea: "The **ROC curve** plots recall (true positive rate) against the false positive rate FP / (FP + TN) at every threshold. **ROC AUC** is the area under it: 0.5 = random ranking, 1.0 = perfect.\nEquivalent definition: the probability that a randomly chosen positive scores higher than a randomly chosen negative.\nThe **precision–recall curve** plots precision against recall. Its area (**average precision**) has the positive rate as its random baseline, so it is more revealing when positives are rare.\nAUC summarizes ranking. It says nothing about calibration or about which threshold to use.",
    trace: "scores:  positives 0.9, 0.7, 0.4        negatives 0.6, 0.3, 0.1\npairs (positive, negative): 9 in total\n0.9 beats 0.6, 0.3, 0.1   -> 3\n0.7 beats 0.6, 0.3, 0.1   -> 3\n0.4 beats 0.3, 0.1        -> 2     (loses to 0.6)\nAUC = 8 / 9 = 0.889",
    code: `import numpy as np
from sklearn.metrics import roc_auc_score, average_precision_score
y = np.array([1, 1, 0, 1, 0, 0]); p = np.array([0.9, 0.7, 0.6, 0.4, 0.3, 0.1])
pos, neg = p[y == 1], p[y == 0]
print(round((pos[:, None] > neg[None, :]).mean(), 3), round(roc_auc_score(y, p), 3), round(average_precision_score(y, p), 3))`,
    lines: [["pos[:, None] > neg[None, :]", "a 3 × 3 table comparing every positive with every negative"]],
    ex: [code("Write auc(y, p): the share of (positive, negative) pairs in which the positive has the higher score, counting ties as half.", `import numpy as np

def auc(y, p):
    ...

print(auc(np.array([1, 1, 0, 1, 0, 0]), np.array([0.9, 0.7, 0.6, 0.4, 0.3, 0.1])))`, `import numpy as np

def auc(y, p):
    pos, neg = p[y == 1], p[y == 0]
    wins = (pos[:, None] > neg[None, :]).sum() + 0.5 * (pos[:, None] == neg[None, :]).sum()
    return float(wins / (len(pos) * len(neg)))

print(auc(np.array([1, 1, 0, 1, 0, 0]), np.array([0.9, 0.7, 0.6, 0.4, 0.3, 0.1])))`, [["the small example gives 8/9", "abs(auc(np.array([1, 1, 0, 1, 0, 0]), np.array([0.9, 0.7, 0.6, 0.4, 0.3, 0.1])) - 8/9) < 1e-12"], ["constant scores give 0.5", "auc(np.array([1, 0, 1, 0]), np.array([0.3, 0.3, 0.3, 0.3])) == 0.5"], ["matches scikit-learn on 200 random rows with tied scores", "(lambda yy, pp: abs(auc(yy, pp) - __import__('sklearn.metrics').metrics.roc_auc_score(yy, pp)) < 1e-12)((np.random.default_rng(5).random(200) < 0.3).astype(int), np.random.default_rng(6).random(200).round(1))"]], ["Compare every positive with every negative using [:, None] and [None, :].", "Ties count 0.5."]),
      mc("Positives are 0.5% of the data. Which summary is more informative?", ["The precision–recall curve / average precision", "ROC AUC", "Accuracy", "They are the same"], 0, "With rare positives, a tiny false positive rate still means many false alarms. Precision exposes that; the ROC curve hides it.", "Which one shows the cost of false alarms relative to true hits?")],
    xfer: "Open the Lesson 1 inspector and compare two models with similar AUC. Do their confusion matrices at 0.5 agree?" });

  C({ id: "ev-cv", m: "m19", t: "Cross-validation", goal: "run k-fold cross-validation by hand and with the library, and report mean and spread.", min: 8,
    pre: ["Why use 5-fold cross-validation instead of one validation split?", ["Every row is used for validation once, giving a steadier estimate", "It trains faster", "It needs no test set", "It prevents all overfitting"], 0, "A single split depends on which rows happened to land in it. Averaging five reduces that luck and shows the spread."],
    idea: "**k-fold cross-validation**: cut the training data into k equal folds. Train on k − 1, validate on the remaining one, rotate, and average the k scores.\nReport the **mean and the standard deviation**: a difference between two models smaller than the fold-to-fold spread is not evidence.\nUse `StratifiedKFold` for classification, `GroupKFold` when rows share a machine or customer, `TimeSeriesSplit` for time.\nAll preprocessing must sit inside the pipeline so that each fold refits it.",
    trace: "20 rows, 4 folds of 5\nround 1: validate rows  0-4,  train on 5-19\nround 2: validate rows  5-9,  train on 0-4 and 10-19\nround 3: validate rows 10-14, ...\nround 4: validate rows 15-19, ...\neach row is validated exactly once; score = mean of the 4",
    code: `import numpy as np
from sklearn.datasets import make_classification
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import StratifiedKFold, cross_val_score
X, y = make_classification(n_samples=600, n_informative=4, random_state=0)
cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=0)
s = cross_val_score(LogisticRegression(max_iter=1000), X, y, cv=cv, scoring="roc_auc")
print(s.round(3), s.mean().round(3), s.std().round(3))`,
    lines: [["StratifiedKFold(n_splits=5, shuffle=True, random_state=0)", "five folds with equal class mix, shuffled reproducibly"], ["s.mean(), s.std()", "always report both"]],
    ex: [code("Write kfold_indices(n, k): return a list of k (train_idx, val_idx) pairs of NumPy integer arrays for n rows, using consecutive blocks in order (no shuffling). Assume n is divisible by k.", `import numpy as np

def kfold_indices(n, k):
    ...

for tr, va in kfold_indices(6, 3):
    print(tr, va)`, `import numpy as np

def kfold_indices(n, k):
    idx = np.arange(n); size = n // k; out = []
    for i in range(k):
        val = idx[i * size:(i + 1) * size]
        train = np.concatenate([idx[:i * size], idx[(i + 1) * size:]])
        out.append((train, val))
    return out

for tr, va in kfold_indices(6, 3):
    print(tr, va)`, [["3 folds for 6 rows", "len(kfold_indices(6, 3)) == 3"], ["first validation block is [0, 1]", "list(kfold_indices(6, 3)[0][1]) == [0, 1] and list(kfold_indices(6, 3)[0][0]) == [2, 3, 4, 5]"], ["every row is validated exactly once", "sorted(np.concatenate([v for _, v in kfold_indices(20, 5)]).tolist()) == list(range(20))"], ["train and validation never overlap", "all(len(set(t.tolist()) & set(v.tolist())) == 0 for t, v in kfold_indices(20, 4))"]], ["Validation block i is idx[i * size:(i + 1) * size].", "Training is everything before and after, joined with np.concatenate."]),
      mc("Model A: CV AUC 0.781 ± 0.007. Model B: 0.783 ± 0.008. The right conclusion:", ["No real difference; choose on simplicity or cost", "B is better", "A is better", "Run on the test set to decide"], 0, "A gap of 0.002 is far inside the fold-to-fold spread. Using the test set to break the tie would contaminate it.", "Compare the gap with the spread.")],
    xfer: "Your project's four tuned models were within about 0.006 CV AUC. What does this lesson say about ranking them?" });

  C({ id: "ev-tune", m: "m19", t: "Hyperparameter tuning without fooling yourself", goal: "run a grid search inside training data and report an untouched test score.", min: 9,
    pre: ["GridSearchCV reports best_score_ = 0.80. Is that an honest estimate of performance on new data?", ["Slightly optimistic: it is the maximum over many tries", "Yes, exactly", "Pessimistic", "It is the test score"], 0, "Picking the best of many noisy scores selects partly for luck. The held-out test set, or nested cross-validation, gives the honest number."],
    idea: "**Parameters** are learned from data (coefficients, split points). **Hyperparameters** are set before training (tree depth, C, number of neighbors).\n`GridSearchCV` tries every combination in a grid; `RandomizedSearchCV` samples a fixed number, which scales better. Both score each candidate by cross-validation on the training set and refit the winner.\nRules: search over a pipeline; fix `random_state`; state the scoring metric; never include the test set; and remember that `best_score_` is optimistic.\nYour project fitted about 420 models in its searches and then evaluated the winner once on the 6,000 test rows.",
    code: `from sklearn.datasets import make_classification
from sklearn.model_selection import train_test_split, GridSearchCV
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.svm import SVC
from sklearn.metrics import roc_auc_score
X, y = make_classification(n_samples=500, n_informative=4, random_state=0)
X_tr, X_te, y_tr, y_te = train_test_split(X, y, stratify=y, random_state=0)
pipe = Pipeline([("scale", StandardScaler()), ("svm-rbf", "svm-linear", SVC())])
gs = GridSearchCV(pipe, {"svc__C": [0.1, 1, 10], "svc__gamma": [0.01, 0.1]}, cv=5, scoring="roc_auc").fit(X_tr, y_tr)
print(gs.best_params_, round(gs.best_score_, 3), round(roc_auc_score(y_te, gs.decision_function(X_te)), 3))
print(len(gs.cv_results_["params"]) * 5 + 1, "models fitted")`,
    lines: [["{\"svc__C\": [...], \"svc__gamma\": [...]}", "the grid: 3 × 2 = 6 candidates"], ["gs.best_score_", "mean CV score of the winner: optimistic"], ["candidates × folds + 1", "the number of fits: 6 × 5 plus the final refit"]],
    ex: [code("Tune a decision tree: GridSearchCV over max_depth [2, 4, 8] and min_samples_leaf [1, 20] with cv=5 and scoring='roc_auc', fitted on the training data only. Store the search in gs, the number of models fitted (including the final refit) in n_fits, and the winner's test ROC AUC in test_auc.", `from sklearn.datasets import make_classification
from sklearn.model_selection import train_test_split, GridSearchCV
from sklearn.tree import DecisionTreeClassifier
from sklearn.metrics import roc_auc_score
X, y = make_classification(n_samples=600, n_informative=4, flip_y=0.1, random_state=0)
X_tr, X_te, y_tr, y_te = train_test_split(X, y, stratify=y, random_state=0)
gs = ...
n_fits = ...
test_auc = ...
print(gs.best_params_, n_fits, test_auc)`, `from sklearn.datasets import make_classification
from sklearn.model_selection import train_test_split, GridSearchCV
from sklearn.tree import DecisionTreeClassifier
from sklearn.metrics import roc_auc_score
X, y = make_classification(n_samples=600, n_informative=4, flip_y=0.1, random_state=0)
X_tr, X_te, y_tr, y_te = train_test_split(X, y, stratify=y, random_state=0)
gs = GridSearchCV(DecisionTreeClassifier(random_state=0), {"max_depth": [2, 4, 8], "min_samples_leaf": [1, 20]}, cv=5, scoring="roc_auc").fit(X_tr, y_tr)
n_fits = 3 * 2 * 5 + 1
test_auc = roc_auc_score(y_te, gs.predict_proba(X_te)[:, 1])
print(gs.best_params_, n_fits, test_auc)`, [["the search covered 6 candidates with 5 folds", "len(gs.cv_results_['params']) == 6 and gs.n_splits_ == 5"], ["it was fitted on the 450 training rows", "gs.best_estimator_.tree_.n_node_samples[0] == 450"], ["n_fits is 31", "n_fits == 31"], ["test_auc comes from the refitted winner", "abs(test_auc - roc_auc_score(y_te, gs.predict_proba(X_te)[:, 1])) < 1e-12"]], ["GridSearchCV(DecisionTreeClassifier(random_state=0), {...}, cv=5, scoring=\"roc_auc\").fit(X_tr, y_tr)", "candidates × folds + 1 refit"]),
      mat("Parameter or hyperparameter?", [["a regression coefficient", "parameter (learned)"], ["max_depth of a tree", "hyperparameter (set by you)"], ["the split threshold inside a tree", "parameter (learned) "], ["C in an SVM", "hyperparameter (set by you) "]])],
    xfer: "Count the fits in one of your project's grid searches from its grid and cv value." });

  C({ id: "ev-imb", m: "m23", t: "Imbalanced classes", goal: "evaluate and train sensibly when positives are rare.", min: 8,
    pre: ["Fraud is 0.2% of transactions. A model that never flags fraud has what accuracy?", ["99.8%", "50%", "0.2%", "0%"], 0, "And it is useless. With rare positives, accuracy mostly measures how common the negative class is."],
    idea: "With rare positives:\n**Measure** with precision, recall, F1, average precision and cost, not accuracy.\n**Split** with stratification so every fold contains positives.\n**Train** with `class_weight='balanced'` (errors on the rare class count more) or by resampling the *training folds only*. Never resample before splitting: copies of the same row would land in train and test.\n**Decide** by moving the threshold; often that alone achieves what reweighting does.\nReweighting and resampling distort predicted probabilities. Recalibrate if you need real risks.",
    code: `from sklearn.datasets import make_classification
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, recall_score, precision_score
X, y = make_classification(n_samples=4000, weights=[0.95], n_informative=4, random_state=0)
X_tr, X_te, y_tr, y_te = train_test_split(X, y, stratify=y, random_state=0)
for w in (None, "balanced"):
    p = LogisticRegression(max_iter=1000, class_weight=w).fit(X_tr, y_tr).predict(X_te)
    print(w, round(accuracy_score(y_te, p), 3), round(recall_score(y_te, p), 3), round(precision_score(y_te, p), 3))`,
    lines: [["class_weight=\"balanced\"", "weight each class inversely to its frequency"], ["accuracy falls while recall rises", "the model now accepts false alarms to catch more positives"]],
    ex: [code("Write balanced_weights(y): return a dict mapping each class (0 and 1) to n_samples / (2 × count of that class), which is what class_weight='balanced' uses for two classes.", `import numpy as np

def balanced_weights(y):
    ...

print(balanced_weights(np.array([0] * 95 + [1] * 5)))`, `import numpy as np

def balanced_weights(y):
    n = len(y)
    return {c: n / (2 * int((y == c).sum())) for c in (0, 1)}

print(balanced_weights(np.array([0] * 95 + [1] * 5)))`, [["95/5 split gives weights 0.526 and 10", "(lambda w: abs(w[0] - 100/190) < 1e-12 and abs(w[1] - 10) < 1e-12)(balanced_weights(np.array([0] * 95 + [1] * 5)))"], ["balanced data gives 1 and 1", "balanced_weights(np.array([0, 1, 0, 1])) == {0: 1.0, 1: 1.0}"]], ["n / (2 * count of the class)"]),
      bug("This oversamples the rare class BEFORE splitting, so copies of the same row end up in both train and test. Fix it: split first, then oversample the training part only.", `import numpy as np
from sklearn.model_selection import train_test_split
rng = np.random.default_rng(0)
X = rng.normal(0, 1, (400, 3)); y = np.array([0] * 380 + [1] * 20)
pos = np.where(y == 1)[0]
extra = rng.choice(pos, 360, replace=True)
X_big, y_big = np.vstack([X, X[extra]]), np.concatenate([y, y[extra]])
X_tr, X_te, y_tr, y_te = train_test_split(X_big, y_big, stratify=y_big, random_state=0)
print(len(X_tr), len(X_te), y_te.mean())`, `import numpy as np
from sklearn.model_selection import train_test_split
rng = np.random.default_rng(0)
X = rng.normal(0, 1, (400, 3)); y = np.array([0] * 380 + [1] * 20)
X_tr, X_te, y_tr, y_te = train_test_split(X, y, stratify=y, random_state=0)
pos = np.where(y_tr == 1)[0]
extra = rng.choice(pos, int((y_tr == 0).sum() - len(pos)), replace=True)
X_tr, y_tr = np.vstack([X_tr, X_tr[extra]]), np.concatenate([y_tr, y_tr[extra]])
print(len(X_tr), len(X_te), y_te.mean())`, [["the test set keeps the true 5% positive rate", "abs(y_te.mean() - 0.05) < 1e-9 and len(X_te) == 100"], ["no test row is a copy of a training row", "len(set(map(tuple, X_te.round(9))) & set(map(tuple, X_tr.round(9)))) == 0"], ["the training set is balanced", "abs(y_tr.mean() - 0.5) < 0.01"]], ["Call train_test_split on the original X, y first.", "Sample extra positives from the training indices only."])],
    xfer: "Your credit data is 22% positive. Which of these steps did your notebook take, and which would you add?" });

  C({ id: "ev-cal", m: "m23", t: "Calibration and cost-based decisions", goal: "check whether predicted probabilities match observed rates and derive a threshold from costs.", min: 9,
    pre: ["Among 1,000 customers given a predicted default risk of about 30%, how many should default if the model is well calibrated?", ["About 300", "About 500", "All of them", "None"], 0, "Calibration means a predicted 30% comes true about 30% of the time."],
    idea: "**Calibration**: predicted probabilities agree with observed frequencies. Check with a **reliability table**: bin predictions, then compare each bin's mean prediction with its actual positive rate.\nThe **Brier score** is the mean squared error of probabilities (lower is better).\nA model can rank well (high AUC) and still be badly calibrated. Fix with `CalibratedClassifierCV` fitted on training folds.\nWith calibrated risks and known costs, the decision rule is simple: act when **p × cost of a miss > (1 − p) × cost of a false alarm**, that is, when p > c_FP / (c_FP + c_FN).",
    trace: "bin        mean predicted   actual rate   verdict\n0.0-0.2        0.10            0.11       good\n0.2-0.4        0.30            0.22       over-predicts\n0.6-0.8        0.70            0.52       over-predicts a lot\n\ncosts: false alarm 200, miss 5000\nthreshold = 200 / (200 + 5000) = 0.038   -> act on anything above 3.8% risk",
    code: `import numpy as np
rng = np.random.default_rng(0)
true_p = rng.uniform(0, 1, 5000); y = (rng.random(5000) < true_p).astype(int)
overconfident = np.clip(0.5 + (true_p - 0.5) * 1.8, 0.01, 0.99)
for name, p in (("calibrated", true_p), ("overconfident", overconfident)):
    bins = np.digitize(p, [0.2, 0.4, 0.6, 0.8])
    table = [(p[bins == b].mean().round(2), y[bins == b].mean().round(2)) for b in range(5)]
    print(name, "Brier", ((p - y) ** 2).mean().round(4), table)`,
    lines: [["np.digitize(p, [0.2, 0.4, 0.6, 0.8])", "bin number 0–4 for each prediction"], ["(p - y) ** 2).mean()", "the Brier score"]],
    ex: [code("Write reliability(y, p, edges) returning a list of (mean_predicted, observed_rate, count) for each bin defined by np.digitize(p, edges), skipping empty bins. Round the first two to 3 decimals.", `import numpy as np

def reliability(y, p, edges):
    ...

y = np.array([0, 0, 1, 0, 1, 1, 1, 0]); p = np.array([0.1, 0.2, 0.3, 0.4, 0.6, 0.7, 0.9, 0.8])
print(reliability(y, p, [0.5]))`, `import numpy as np

def reliability(y, p, edges):
    b = np.digitize(p, edges); rows = []
    for i in range(len(edges) + 1):
        m = b == i
        if m.sum():
            rows.append((round(float(p[m].mean()), 3), round(float(y[m].mean()), 3), int(m.sum())))
    return rows

y = np.array([0, 0, 1, 0, 1, 1, 1, 0]); p = np.array([0.1, 0.2, 0.3, 0.4, 0.6, 0.7, 0.9, 0.8])
print(reliability(y, p, [0.5]))`, [["two bins: (0.25, 0.25, 4) and (0.75, 0.75, 4)", "reliability(y, p, [0.5]) == [(0.25, 0.25, 4), (0.75, 0.75, 4)]"], ["empty bins are skipped", "len(reliability(y, p, [0.5, 0.95])) == 2"]], ["b = np.digitize(p, edges); loop over bin numbers 0 … len(edges)."]),
      num("A false alarm costs 300 and a missed failure costs 2,700. With calibrated probabilities, above what risk should you act? (3 decimals)", 0.1, 0.002, "300 / 3000.", "c_FP / (c_FP + c_FN).", "cost")],
    xfer: "With your project's costs (your choice), compute the threshold and look up the confusion matrix there in project lesson 13." });

  /* ---------- trees and ensembles ---------- */
  C({ id: "tr-split", m: "m21", ms: ["tree"], t: "How a tree chooses a split", goal: "compute Gini impurity and the gain of a candidate split by hand.", min: 9,
    pre: ["A node holds 10 good and 10 defective parts. Split A gives children (10 good, 0 defective) and (0 good, 10 defective). Split B gives (5, 5) and (5, 5). Which is better?", ["A: both children are pure", "B: it is balanced", "They are equal", "Neither"], 0, "A tree looks for the question whose answers make the groups as pure as possible. B changes nothing."],
    idea: "A **decision tree** asks a sequence of yes/no questions (`temp ≤ 215?`), each chosen to make the resulting groups purer.\n**Gini impurity** of a node with positive share p: 2p(1 − p). 0 = pure; 0.5 = a 50/50 mix.\n**Gain** of a split = parent impurity − weighted average of the children's impurity. The tree tries every feature and every threshold and takes the largest gain, then repeats inside each child.\nA leaf predicts its majority class; its positive share is the predicted probability.\nUnrestricted trees grow until they memorize. Limit with `max_depth`, `min_samples_leaf` or pruning (`ccp_alpha`).",
    trace: "parent: 20 parts, 8 defective    p = 0.4    Gini = 2 × 0.4 × 0.6 = 0.48\nsplit temp <= 215:\n  left : 12 parts, 2 defective   p = 0.167   Gini = 0.278\n  right:  8 parts, 6 defective   p = 0.75    Gini = 0.375\nweighted = (12/20) × 0.278 + (8/20) × 0.375 = 0.317\ngain = 0.48 - 0.317 = 0.163",
    code: `import numpy as np
from sklearn.tree import DecisionTreeClassifier, export_text
def gini(y): p = y.mean(); return 2 * p * (1 - p)
temp = np.array([205, 208, 210, 211, 212, 213, 214, 214, 215, 215, 215, 215, 216, 217, 218, 219, 220, 221, 222, 224])
y = np.array([0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1])
left, right = y[temp <= 215], y[temp > 215]
gain = gini(y) - (len(left) * gini(left) + len(right) * gini(right)) / len(y)
print(round(gini(y), 3), round(gini(left), 3), round(gini(right), 3), round(gain, 3))
print(export_text(DecisionTreeClassifier(max_depth=1).fit(temp.reshape(-1, 1), y), feature_names=["temp"]))`,
    lines: [["2 * p * (1 - p)", "Gini impurity for two classes"], ["weighted child impurity", "each child counts in proportion to its size"], ["export_text(...)", "prints the fitted tree's rules"]],
    ex: [num("A node holds 40 parts, 10 defective. What is its Gini impurity? (3 decimals)", 0.375, 0.002, "2 × 0.25 × 0.75.", "p is the defective share.", "gini"),
      code("Write best_threshold(x, y): try every midpoint between consecutive distinct sorted values of x as a threshold (left = x ≤ threshold) and return (threshold, gain) with the largest Gini gain.", `import numpy as np

def gini(y):
    p = y.mean()
    return 2 * p * (1 - p)

def best_threshold(x, y):
    ...

x = np.array([1.0, 2, 3, 4, 5, 6]); y = np.array([0, 0, 0, 1, 1, 1])
print(best_threshold(x, y))`, `import numpy as np

def gini(y):
    p = y.mean()
    return 2 * p * (1 - p)

def best_threshold(x, y):
    vals = np.unique(x); best = (None, -1.0)
    for a, b in zip(vals[:-1], vals[1:]):
        t = (a + b) / 2
        left, right = y[x <= t], y[x > t]
        gain = gini(y) - (len(left) * gini(left) + len(right) * gini(right)) / len(y)
        if gain > best[1]:
            best = (float(t), float(gain))
    return best

x = np.array([1.0, 2, 3, 4, 5, 6]); y = np.array([0, 0, 0, 1, 1, 1])
print(best_threshold(x, y))`, [["perfectly separable data: threshold 3.5, gain 0.5", "np.allclose(best_threshold(x, y), (3.5, 0.5))"], ["agrees with scikit-learn's stump on other data", "(lambda xs, ys: abs(best_threshold(xs, ys)[0] - __import__('sklearn.tree').tree.DecisionTreeClassifier(max_depth=1).fit(xs.reshape(-1, 1), ys).tree_.threshold[0]) < 1e-9)(np.array([3.0, 1, 4, 1.5, 9, 2.6, 5, 3.5]), np.array([0, 0, 1, 0, 1, 0, 1, 0]))"]], ["Midpoints: zip(vals[:-1], vals[1:]) on np.unique(x).", "gain = gini(y) − weighted child gini."])],
    avoid: "Do not present a single deep tree as a stable description of the process: small data changes can rearrange it. Do not expect a tree to extrapolate beyond the range it saw.",
    xfer: "Open the decision-tree lab and move the threshold to maximize the gain." });

  C({ id: "tr-forest", m: "m21", ms: ["rf", "bagging"], t: "Bagging and random forests", goal: "explain why averaging many varied trees beats one tree, and read out-of-bag scores.", min: 8,
    pre: ["Why does a random forest train each tree on a random resample and a random subset of features?", ["To make the trees disagree, so their errors cancel when averaged", "To save memory", "To make each tree more accurate", "To avoid needing labels"], 0, "Averaging helps only when the things averaged are different. Randomness decorrelates the trees."],
    idea: "One deep tree has low bias and high variance: it changes a lot with the data.\n**Bagging**: train many trees, each on a **bootstrap sample** (rows drawn with replacement), and average their predictions. Variance falls; bias stays.\n**Random forest** = bagging + at every split only a random subset of features is considered (`max_features`), which makes the trees less alike.\nEach tree never saw about 37% of the rows. Predicting those gives the **out-of-bag (OOB)** score, a free validation estimate.\nMore trees never overfit; they only cost time. Depth and leaf size control fit.",
    trace: "three trees vote on one part\ntree 1: defect  (p 0.8)\ntree 2: ok      (p 0.3)\ntree 3: defect  (p 0.7)\nforest probability = (0.8 + 0.3 + 0.7) / 3 = 0.6  -> defect\n\nbootstrap of rows [0 1 2 3 4] -> [1 1 3 4 4]   rows 0 and 2 are out-of-bag for this tree",
    code: `import numpy as np
from sklearn.datasets import make_classification
from sklearn.tree import DecisionTreeClassifier
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import roc_auc_score
X, y = make_classification(n_samples=1500, n_features=12, n_informative=5, flip_y=0.1, random_state=0)
X_tr, X_te, y_tr, y_te = train_test_split(X, y, stratify=y, random_state=0)
tree = DecisionTreeClassifier(random_state=0).fit(X_tr, y_tr)
rf = RandomForestClassifier(n_estimators=200, oob_score=True, random_state=0).fit(X_tr, y_tr)
print(round(roc_auc_score(y_te, tree.predict_proba(X_te)[:, 1]), 3), round(roc_auc_score(y_te, rf.predict_proba(X_te)[:, 1]), 3), round(rf.oob_score_, 3))
print(round(1 - (1 - 1 / 1000) ** 1000, 3))`,
    lines: [["oob_score=True", "score each row using only the trees that did not train on it"], ["1 - (1 - 1/n)^n", "share of distinct rows in a bootstrap sample: about 63%"]],
    ex: [code("Write bagged_proba(X_tr, y_tr, X_te, n_trees, seed): train n_trees DecisionTreeClassifier(random_state=i) models, each on a bootstrap sample of the training rows drawn with np.random.default_rng(seed), and return the average of their predict_proba[:, 1] on X_te.", `import numpy as np
from sklearn.tree import DecisionTreeClassifier
from sklearn.datasets import make_classification

def bagged_proba(X_tr, y_tr, X_te, n_trees=25, seed=0):
    rng = np.random.default_rng(seed)
    ...

X, y = make_classification(n_samples=400, n_informative=4, flip_y=0.15, random_state=1)
print(bagged_proba(X[:300], y[:300], X[300:], 25)[:5])`, `import numpy as np
from sklearn.tree import DecisionTreeClassifier
from sklearn.datasets import make_classification

def bagged_proba(X_tr, y_tr, X_te, n_trees=25, seed=0):
    rng = np.random.default_rng(seed)
    total = np.zeros(len(X_te))
    for i in range(n_trees):
        idx = rng.integers(0, len(X_tr), len(X_tr))
        total += DecisionTreeClassifier(random_state=i).fit(X_tr[idx], y_tr[idx]).predict_proba(X_te)[:, 1]
    return total / n_trees

X, y = make_classification(n_samples=400, n_informative=4, flip_y=0.15, random_state=1)
print(bagged_proba(X[:300], y[:300], X[300:], 25)[:5])`, [["returns one probability per test row, between 0 and 1", "(lambda p: p.shape == (100,) and p.min() >= 0 and p.max() <= 1)(bagged_proba(X[:300], y[:300], X[300:], 10))"], ["averaged probabilities are not all 0 or 1", "len(np.unique(bagged_proba(X[:300], y[:300], X[300:], 10))) > 2"], ["25 bagged trees rank better than a single tree", "__import__('sklearn.metrics').metrics.roc_auc_score(y[300:], bagged_proba(X[:300], y[:300], X[300:], 25)) > __import__('sklearn.metrics').metrics.roc_auc_score(y[300:], DecisionTreeClassifier(random_state=0).fit(X[:300], y[:300]).predict_proba(X[300:])[:, 1])"]], ["idx = rng.integers(0, len(X_tr), len(X_tr)) draws a bootstrap sample.", "Add each tree's predict_proba(X_te)[:, 1] to a running total and divide."]),
      mc("Adding trees to a random forest from 200 to 2,000 will most likely:", ["change the score very little and cost more time", "overfit badly", "double accuracy", "reduce bias a lot"], 0, "Averaging more trees reduces variance with diminishing returns. It does not overfit.", "What does averaging reduce?")],
    avoid: "Do not use a forest when you must extrapolate a trend, when a compact explainable formula is required, or when prediction latency and model size are tight.",
    xfer: "Your selected model is a forest with max_depth 10. What does its 0.0081 CV-to-test gap tell you?" });

  C({ id: "tr-imp", m: "m21", t: "Feature importance done properly", goal: "compute permutation importance on held-out data and avoid three misreadings.", min: 8,
    pre: ["A feature has high importance in a random forest. Does increasing it cause the outcome to change?", ["Not necessarily: importance measures predictive use, not cause", "Yes", "Only if importance exceeds 0.5", "Yes, for trees"], 0, "Importance says the model leans on that feature to predict. A correlated stand-in gets importance without being a cause."],
    idea: "Two kinds:\n**Impurity importance** (`feature_importances_`): total impurity reduction from splits on a feature, measured on training data. Fast, but inflated for features with many distinct values and for overfitted trees.\n**Permutation importance**: shuffle one feature's column in held-out data and measure how much the score drops. Model-agnostic and honest about generalization.\nThree cautions: importance is not causation; correlated features share or hide importance; importance depends on the model and the metric.",
    code: `import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.inspection import permutation_importance
from sklearn.model_selection import train_test_split
rng = np.random.default_rng(0); n = 1500
signal = rng.normal(0, 1, n); noise_id = rng.permutation(n).astype(float); weak = rng.normal(0, 1, n)
X = np.column_stack([signal, noise_id, weak]); y = (signal + 0.3 * weak + rng.normal(0, 1, n) > 0).astype(int)
X_tr, X_te, y_tr, y_te = train_test_split(X, y, random_state=0)
rf = RandomForestClassifier(200, random_state=0).fit(X_tr, y_tr)
print(rf.feature_importances_.round(3))
print(permutation_importance(rf, X_te, y_te, n_repeats=10, random_state=0, scoring="roc_auc").importances_mean.round(3))`,
    lines: [["noise_id", "a random unique number per row: pure noise with many distinct values"], ["feature_importances_", "gives the noise column a sizeable share"], ["permutation_importance(rf, X_te, y_te, ...)", "on held-out rows the noise column drops to about 0"]],
    ex: [code("Write perm_importance(model, X, y, col, seed=0): return the model's accuracy on (X, y) minus its accuracy after shuffling column col of a COPY of X with np.random.default_rng(seed).permutation.", `import numpy as np
from sklearn.linear_model import LogisticRegression

def perm_importance(model, X, y, col, seed=0):
    ...

rng = np.random.default_rng(0)
X = rng.normal(0, 1, (500, 3)); y = (X[:, 0] > 0).astype(int)
model = LogisticRegression().fit(X, y)
print([round(perm_importance(model, X, y, c), 3) for c in range(3)])`, `import numpy as np
from sklearn.linear_model import LogisticRegression

def perm_importance(model, X, y, col, seed=0):
    base = model.score(X, y)
    Xp = X.copy()
    Xp[:, col] = np.random.default_rng(seed).permutation(Xp[:, col])
    return base - model.score(Xp, y)

rng = np.random.default_rng(0)
X = rng.normal(0, 1, (500, 3)); y = (X[:, 0] > 0).astype(int)
model = LogisticRegression().fit(X, y)
print([round(perm_importance(model, X, y, c), 3) for c in range(3)])`, [["the informative column has a large importance", "perm_importance(model, X, y, 0) > 0.3"], ["an irrelevant column has importance near 0", "abs(perm_importance(model, X, y, 2)) < 0.05"], ["X itself is left unchanged", "(lambda before: (perm_importance(model, X, y, 0), np.array_equal(before, X))[1])(X.copy())"]], ["Xp = X.copy() first.", "Shuffle one column, rescore, subtract."]),
      mc("Two features are near-duplicates. Permutation importance for each is small, yet dropping both hurts badly. Why?", ["When one is shuffled the model uses the other", "They are useless", "The metric is wrong", "Permutation cannot handle numbers"], 0, "Correlated features back each other up. Permute them together or cluster them first.", "What information remains after shuffling one twin?")],
    xfer: "Compare impurity and permutation importance for your credit forest. Does PAY_0 stay on top?" });

  C({ id: "tr-boost", m: "m22", ms: ["gbc", "histgb", "xgboost"], t: "Gradient boosting step by step", goal: "build a two-round boosted model by fitting each new tree to the previous residuals.", min: 10,
    pre: ["A forest averages independent trees. Boosting instead:", ["adds trees one at a time, each correcting the errors left by the previous ones", "trains one giant tree", "votes among random models", "removes bad trees"], 0, "Boosting is sequential error correction, which lowers bias. Bagging is parallel averaging, which lowers variance."],
    idea: "**Gradient boosting** for squared error:\n1 Start with a constant prediction: the mean.\n2 Compute **residuals** (actual − current prediction).\n3 Fit a small tree to the residuals.\n4 Add **learning rate × tree's output** to the prediction.\n5 Repeat.\nSmall trees (depth 2–6), a small learning rate (0.03–0.3) and many rounds work best. Unlike a forest, too many rounds **do overfit**, so use **early stopping** on a validation set.\nXGBoost, LightGBM, CatBoost and scikit-learn's HistGradientBoosting are fast implementations with extra regularization.",
    trace: "y:           10    20    30    40\nstart F0 = 25 for all\nresiduals:  -15    -5     5    15\nstump on x splits into {first two} and {last two}: predicts -10 and +10\nlearning rate 0.5:  F1 = 25 + 0.5 × (-10, -10, 10, 10) = 20, 20, 30, 30\nnew residuals: -10, 0, 0, 10      MSE fell from 125 to 50",
    code: `import numpy as np
from sklearn.tree import DecisionTreeRegressor
x = np.array([[1.0], [2], [3], [4]]); y = np.array([10.0, 20, 30, 40])
F = np.full(4, y.mean()); lr = 0.5
for rnd in range(3):
    resid = y - F
    stump = DecisionTreeRegressor(max_depth=1).fit(x, resid)
    F = F + lr * stump.predict(x)
    print(rnd + 1, F.round(2), round(((y - F) ** 2).mean(), 2))`,
    lines: [["F = np.full(4, y.mean())", "round 0: predict the mean"], ["fit(x, resid)", "each tree learns the current errors, not the target"], ["F = F + lr * stump.predict(x)", "take a partial step toward fixing them"]],
    ex: [code("Write boost(X, y, n_rounds, lr): start from the mean of y, and for each round fit DecisionTreeRegressor(max_depth=1, random_state=0) to the residuals and add lr × its predictions. Return the final training predictions.", `import numpy as np
from sklearn.tree import DecisionTreeRegressor

def boost(X, y, n_rounds, lr):
    ...

X = np.array([[1.0], [2], [3], [4]]); y = np.array([10.0, 20, 30, 40])
print(boost(X, y, 1, 0.5))`, `import numpy as np
from sklearn.tree import DecisionTreeRegressor

def boost(X, y, n_rounds, lr):
    F = np.full(len(y), y.mean())
    for _ in range(n_rounds):
        tree = DecisionTreeRegressor(max_depth=1, random_state=0).fit(X, y - F)
        F = F + lr * tree.predict(X)
    return F

X = np.array([[1.0], [2], [3], [4]]); y = np.array([10.0, 20, 30, 40])
print(boost(X, y, 1, 0.5))`, [["zero rounds returns the mean", "np.allclose(boost(X, y, 0, 0.5), 25)"], ["one round with lr 0.5 gives 20, 20, 30, 30", "np.allclose(boost(X, y, 1, 0.5), [20, 20, 30, 30])"], ["training error keeps falling with more rounds", "((y - boost(X, y, 20, 0.5)) ** 2).mean() < ((y - boost(X, y, 2, 0.5)) ** 2).mean()"]], ["F = np.full(len(y), y.mean())", "Fit the tree to y - F, then F = F + lr * tree.predict(X)."]),
      mc("Validation loss falls until round 180, then rises. You should:", ["stop at about 180 rounds (early stopping)", "train 2,000 rounds", "raise the learning rate", "use deeper trees"], 0, "The rise is overfitting. Early stopping keeps the best round.", "What does rising validation loss mean?")],
    avoid: "Do not use boosting with default settings on tiny noisy datasets, without a validation set for early stopping, or when a linear model already fits and must be explained.",
    xfer: "Open the boosting lab and compare learning rates 0.1 and 1.0 after 20 rounds." });
})();
