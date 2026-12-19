/* Concept lessons 3: statistics (m07, m08, x08), exploration and charts (m09, m10), math for ML (m13), ML foundations and preprocessing (m11, m12). */
(function () {
  const { C, code, bug, mc, num, out, ord, mat } = MLDATA.cx;

  /* ---------- descriptive statistics ---------- */
  C({ id: "st-center", m: "m07", t: "Mean, median and outliers", goal: "compute the mean and median and choose between them.", min: 6,
    pre: ["Downtimes in minutes: 5, 6, 7, 8, 300. Which describes a typical stop better?", ["The median (7)", "The mean (65.2)", "The maximum", "They are equal"], 0, "One extreme stop drags the mean far from every typical value. The median does not move."],
    idea: "The **mean** is the balance point: add everything, divide by the count. Every value pulls on it, so one extreme value moves it a lot.\nThe **median** is the middle value after sorting. Half the data lies on each side, and extremes do not move it.\nMean far above median → a long right tail (skew). Report both, plus how many values are extreme.",
    trace: "data:   5, 6, 7, 8, 300\nmean    (5 + 6 + 7 + 8 + 300) / 5 = 326 / 5 = 65.2\nsorted  5, 6, [7], 8, 300      median = 7\nremove the 300:  mean 6.5, median 6.5      -> the outlier alone caused the gap",
    code: `import numpy as np
stops = np.array([5, 6, 7, 8, 300])
print(stops.mean(), np.median(stops))
print(np.mean(stops[stops < 100]), np.median(stops[stops < 100]))`,
    ex: [num("Cycle times: 12, 14, 13, 15, 96. What is the median?", 14, 0, "Sorted: 12, 13, 14, 15, 96.", "Sort first.", "median"),
      code("Write describe_center(values) that returns a tuple (mean, median, gap) where gap = mean − median, using NumPy.", `import numpy as np

def describe_center(values):
    ...

print(describe_center([5, 6, 7, 8, 300]))`, `import numpy as np

def describe_center(values):
    m, med = float(np.mean(values)), float(np.median(values))
    return m, med, m - med

print(describe_center([5, 6, 7, 8, 300]))`, [["mean 65.2, median 7, gap 58.2", "np.allclose(describe_center([5, 6, 7, 8, 300]), (65.2, 7, 58.2))"], ["works on symmetric data (gap 0)", "abs(describe_center([1, 2, 3])[2]) < 1e-12"]], ["np.mean(values), np.median(values)", "Return three values separated by commas."])],
    rev: num("Readings: 4, 6, 8, 42. What is the mean?", 15, 0.01, "60 / 4.", "Add and divide.", "mean"),
    xfer: "For LIMIT_BAL in your credit data, compare mean and median and say which way the tail points." });

  C({ id: "st-spread", m: "m07", t: "Spread: variance, standard deviation, IQR", goal: "compute and interpret the standard deviation and the interquartile range.", min: 8,
    pre: ["Two machines both average 50.0 mm. Machine A's parts range 49.9–50.1, machine B's 48–52. Which statistic shows the difference?", ["Standard deviation", "Mean", "Median", "Count"], 0, "The centers are equal. Spread is what differs, and spread is what quality is about."],
    idea: "**Variance**: the average squared distance from the mean. **Standard deviation (SD)**: its square root, in the data's own units.\nFor a sample, divide by n − 1 (`ddof=1`), because the mean was estimated from the same data.\n**Quartiles** cut sorted data into four equal parts. **IQR** = Q3 − Q1 is the width of the middle half; it ignores extremes.\nRule of thumb for bell-shaped data: about 68% within 1 SD of the mean, 95% within 2, 99.7% within 3.",
    trace: "data 2, 4, 4, 4, 5, 5, 7, 9      mean 5\ndeviations  -3 -1 -1 -1  0  0  2  4\nsquared      9  1  1  1  0  0  4 16     sum 32\npopulation variance 32 / 8 = 4        SD = 2\nsample variance     32 / 7 = 4.571    SD = 2.138",
    code: `import numpy as np
x = np.array([2, 4, 4, 4, 5, 5, 7, 9])
print(x.var(), x.std())                    # divide by n
print(x.var(ddof=1).round(3), x.std(ddof=1).round(3))   # divide by n - 1
q1, q3 = np.percentile(x, [25, 75])
print(q1, q3, q3 - q1)`,
    lines: [["x.std(ddof=1)", "sample standard deviation: divides by n − 1"], ["np.percentile(x, [25, 75])", "first and third quartiles"]],
    ex: [code("Without calling std or var, compute the sample standard deviation of x step by step: mean, squared deviations, sum divided by n − 1, square root. Store it in sd.", `import numpy as np
x = np.array([10.1, 9.8, 10.3, 10.0, 9.8])
sd = ...
print(sd)`, `import numpy as np
x = np.array([10.1, 9.8, 10.3, 10.0, 9.8])
dev = x - x.mean()
sd = np.sqrt((dev ** 2).sum() / (len(x) - 1))
print(sd)`, [["sd equals the sample standard deviation", "abs(sd - np.std(x, ddof=1)) < 1e-12"], ["computed by hand, without .std or var", "'.std(' not in _src.split('sd =')[0] + _src.split('sd =')[1].split('print')[0] and 'var(' not in _src"]], ["dev = x - x.mean()", "np.sqrt((dev ** 2).sum() / (len(x) - 1))"]),
      num("Q1 = 12 and Q3 = 20. Using the 1.5 × IQR rule, above what value is a point flagged as an outlier?", 32, 0.01, "IQR = 8; 20 + 1.5 × 8.", "Upper fence = Q3 + 1.5 × IQR.")],
    xfer: "Compute SD and IQR for two columns of your data and say which column has the heavier tails." });

  C({ id: "st-z", m: "m07", t: "z-scores and the normal distribution", goal: "standardize a value and use the 68–95–99.7 rule.", min: 6,
    pre: ["Mean 100, SD 10. How many standard deviations above the mean is 125?", ["2.5", "25", "1.25", "0.25"], 0, "(125 − 100) / 10 = 2.5. That is its z-score."],
    idea: "A **z-score** re-expresses a value as 'standard deviations from the mean': z = (x − mean) / SD.\nIt removes units, so a temperature and a pressure become comparable. Standardizing a whole column this way is what `StandardScaler` does.\nFor a **normal** (bell-shaped) distribution, |z| > 2 happens about 5% of the time and |z| > 3 about 0.3%. That is the logic behind 3-sigma control limits.",
    trace: "mean 50, SD 2\nx = 53  ->  z = (53 - 50) / 2 = 1.5\nx = 44  ->  z = (44 - 50) / 2 = -3.0     beyond 3 SD: rare if the process is stable\n\nwithin +-1 SD: 68%   +-2 SD: 95%   +-3 SD: 99.7%",
    code: `import numpy as np
from scipy import stats
x = np.array([50.5, 53.0, 44.0, 49.2])
z = (x - 50) / 2
print(z)
print(stats.norm.cdf(1.5).round(4), (2 * (1 - stats.norm.cdf(3))).round(4))`,
    lines: [["stats.norm.cdf(1.5)", "share of a standard normal distribution below z = 1.5"]],
    ex: [num("Mean 200, SD 8. What is the z-score of 188?", -1.5, 0.01, "(188 − 200) / 8.", "Below the mean gives a negative z.", "z"),
      code("Write zscores(x) that returns the z-scores of a NumPy array using its own mean and sample SD (ddof=1). Then set n_extreme to the number of values in data with |z| above 2.", `import numpy as np

def zscores(x):
    ...

data = np.array([10, 11, 9, 10, 12, 10, 11, 9, 10, 25])
n_extreme = ...
print(zscores(data).round(2), n_extreme)`, `import numpy as np

def zscores(x):
    return (x - x.mean()) / x.std(ddof=1)

data = np.array([10, 11, 9, 10, 12, 10, 11, 9, 10, 25])
n_extreme = int((np.abs(zscores(data)) > 2).sum())
print(zscores(data).round(2), n_extreme)`, [["z-scores have mean 0 and sample SD 1", "abs(zscores(data).mean()) < 1e-12 and abs(zscores(data).std(ddof=1) - 1) < 1e-12"], ["n_extreme is 1", "n_extreme == 1"]], ["(x - x.mean()) / x.std(ddof=1)", "np.abs(...) > 2, then .sum()"])],
    xfer: "Standardize BILL_AMT1 and count the customers beyond 3 SD." });

  C({ id: "st-corr", m: "m07", t: "Correlation", goal: "compute a correlation coefficient and say what it does and does not show.", min: 7,
    pre: ["Ice-cream sales and drownings rise and fall together. Does one cause the other?", ["No: both follow hot weather", "Yes, ice cream causes drowning", "Yes, drowning causes sales", "Correlation cannot be computed"], 0, "A third factor drives both. Correlation measures co-movement, not cause."],
    idea: "**Pearson correlation r** measures straight-line association between two numeric columns, from −1 (perfect falling line) through 0 (no linear pattern) to +1 (perfect rising line).\nr = average of (z-score of x × z-score of y).\nIt misses curved relations (r can be 0 for a perfect U-shape) and is pulled around by outliers. **Spearman** correlation uses ranks and handles any monotonic relation.\nAlways look at the scatter plot. Correlation is not causation.",
    trace: "x: 1, 2, 3      y: 2, 4, 7\nz(x): -1, 0, 1  (sample SD 1)\nz(y): -0.927, -0.132, 1.060\nproducts: 0.927, 0, 1.060    sum 1.987    / (n - 1) = 0.993\nr = 0.993: nearly a straight rising line",
    code: `import numpy as np
from scipy import stats
speed = np.array([30, 32, 34, 36, 38, 40])
scrap = np.array([2.1, 2.4, 2.2, 3.0, 3.4, 3.9])
print(np.corrcoef(speed, scrap)[0, 1].round(3))
x = np.array([-2, -1, 0, 1, 2]); y = x ** 2
print(np.corrcoef(x, y)[0, 1].round(3), stats.spearmanr(speed, scrap)[0].round(3))`,
    lines: [["np.corrcoef(a, b)[0, 1]", "the off-diagonal entry of the 2 × 2 correlation matrix"], ["y = x ** 2", "a perfect U-shape whose Pearson r is 0"]],
    ex: [code("Compute Pearson r between temp and defects by hand: standardize both with the sample SD, multiply element-wise, sum, divide by n − 1. Store it in r.", `import numpy as np
temp = np.array([200, 205, 210, 215, 220, 225])
defects = np.array([3, 4, 4, 6, 7, 9])
r = ...
print(r)`, `import numpy as np
temp = np.array([200, 205, 210, 215, 220, 225])
defects = np.array([3, 4, 4, 6, 7, 9])
zt = (temp - temp.mean()) / temp.std(ddof=1)
zd = (defects - defects.mean()) / defects.std(ddof=1)
r = (zt * zd).sum() / (len(temp) - 1)
print(r)`, [["r matches np.corrcoef", "abs(r - np.corrcoef(temp, defects)[0, 1]) < 1e-12"]], ["zt = (temp - temp.mean()) / temp.std(ddof=1), same for defects", "(zt * zd).sum() / (n - 1)"]),
      mc("r = 0.02 between oven temperature and scrap. What can you conclude?", ["No linear relation; a curved one is still possible", "Temperature does not affect scrap", "The data are wrong", "Scrap causes temperature"], 0, "Scrap may be lowest at a middle temperature and rise on both sides: strong relation, r near 0.", "What does r measure exactly?")],
    xfer: "Find the two most correlated numeric features in your credit data and plot them." });

  /* ---------- probability and inference ---------- */
  C({ id: "pr-bayes", m: "m08", t: "Conditional probability and Bayes' rule", goal: "update a probability with evidence using a table of counts.", min: 9,
    pre: ["1% of parts are defective. A test catches 90% of defects and wrongly flags 5% of good parts. A part is flagged. How likely is it defective?", ["About 15%", "90%", "95%", "About 50%"], 0, "Good parts are so common that their 5% false alarms outnumber the true detections. Work it with counts: of 10,000 parts, 90 true flags and 495 false ones."],
    idea: "**Conditional probability** P(A | B) is the probability of A among the cases where B happened.\n**Bayes' rule** turns P(evidence | cause) into P(cause | evidence):\nP(defect | flag) = P(flag | defect) × P(defect) / P(flag).\nThe easiest way to apply it: imagine 10,000 cases and fill in a 2 × 2 table of counts.\nThe starting rate P(defect) is the **base rate** or prior. Ignoring it is the most common error in reading alarms, tests and model outputs.",
    trace: "10,000 parts, 1% defective\n                flagged   not flagged   total\ndefective          90          10         100      (90% caught)\ngood              495        9405        9900      (5% false alarms)\ntotal             585        9415       10000\n\nP(defective | flagged) = 90 / 585 = 0.154",
    code: `prior, hit, false_alarm = 0.01, 0.90, 0.05
p_flag = prior * hit + (1 - prior) * false_alarm
posterior = prior * hit / p_flag
print(round(p_flag, 4), round(posterior, 4))`,
    lines: [["prior * hit + (1 - prior) * false_alarm", "all the ways to be flagged: true detections plus false alarms"], ["prior * hit / p_flag", "the share of flags that are real"]],
    ex: [code("Write posterior(prior, hit, false_alarm) returning P(condition | positive). It is tested on several inputs.", `def posterior(prior, hit, false_alarm):
    ...

print(posterior(0.01, 0.90, 0.05))`, `def posterior(prior, hit, false_alarm):
    p_pos = prior * hit + (1 - prior) * false_alarm
    return prior * hit / p_pos

print(posterior(0.01, 0.90, 0.05))`, [["posterior(0.01, 0.90, 0.05) ≈ 0.1538", "abs(posterior(0.01, 0.90, 0.05) - 0.9/5.85) < 1e-9"], ["posterior(0.5, 0.8, 0.2) is 0.8", "abs(posterior(0.5, 0.8, 0.2) - 0.8) < 1e-9"], ["a perfect test gives 1", "posterior(0.2, 1.0, 0.0) == 1"]], ["P(positive) = prior × hit + (1 − prior) × false_alarm"]),
      num("2% of bearings are faulty. A vibration check flags 80% of faulty and 10% of healthy bearings. Of flagged bearings, what percent are faulty? (1 decimal)", 14.0, 0.15, "0.016 / (0.016 + 0.098).", "Use 10,000 bearings: 160 true flags, 980 false.", "bayes")],
    xfer: "Your credit model's precision at threshold 0.5 is P(default | flagged). Relate it to the 22.1% base rate." });

  C({ id: "pr-clt", m: "m08", t: "Sampling variation and the standard error", goal: "explain why sample means vary and compute a standard error.", min: 8,
    pre: ["You measure 25 parts instead of 100. The sample mean becomes:", ["less precise: its standard error doubles", "more precise", "biased upward", "exactly the same"], 0, "Standard error = SD / √n. √100 = 10 and √25 = 5, so the error doubles when n falls to a quarter."],
    idea: "A sample statistic changes from sample to sample. The **standard error (SE)** is the standard deviation of that statistic across imagined repeat samples.\nFor a mean: **SE = SD / √n**. To halve the error you need four times the data.\n**Central limit theorem**: the mean of a reasonably large sample is approximately normally distributed, whatever the shape of the raw data. That is why ±2 SE is a useful uncertainty band.",
    trace: "population SD = 10\nn = 25    SE = 10 / 5  = 2.0\nn = 100   SE = 10 / 10 = 1.0\nn = 400   SE = 10 / 20 = 0.5       4x the data -> half the error",
    code: `import numpy as np
rng = np.random.default_rng(0)
population = rng.exponential(10, 100_000)          # very skewed
means = np.array([rng.choice(population, 100).mean() for _ in range(2000)])
print(population.std().round(2), means.std().round(3), (population.std() / np.sqrt(100)).round(3))
print(np.percentile(means, [2.5, 97.5]).round(2))`,
    lines: [["rng.choice(population, 100).mean()", "the mean of one random sample of 100"], ["means.std()", "the spread of 2,000 sample means: the standard error, observed"], ["population.std() / np.sqrt(100)", "the formula's prediction"]],
    ex: [num("Sample SD 12, sample size 36. What is the standard error of the mean?", 2, 0.01, "12 / 6.", "SD / √n.", "se"),
      code("Write se_mean(x) returning the standard error of the mean of array x (sample SD with ddof=1, divided by √n).", `import numpy as np

def se_mean(x):
    ...

print(se_mean(np.array([10.1, 9.8, 10.3, 10.0, 9.8, 10.2])))`, `import numpy as np

def se_mean(x):
    return x.std(ddof=1) / np.sqrt(len(x))

print(se_mean(np.array([10.1, 9.8, 10.3, 10.0, 9.8, 10.2])))`, [["matches SD / √n", "(lambda a: abs(se_mean(a) - a.std(ddof=1) / len(a) ** 0.5) < 1e-12)(np.array([10.1, 9.8, 10.3, 10.0, 9.8, 10.2]))"], ["4 values with SD 2 give SE 1", "abs(se_mean(np.array([1.0, 3.0, 5.0, 3.0]) * 2 / np.array([1.0, 3.0, 5.0, 3.0]).std(ddof=1)) - 1) < 1e-9"]], ["x.std(ddof=1) / np.sqrt(len(x))"])],
    xfer: "Your five cross-validation AUCs have SD 0.007. What is the standard error of their mean?" });

  C({ id: "pr-ci", m: "m08", t: "Confidence intervals and the bootstrap", goal: "build an interval for a mean two ways and interpret it correctly.", min: 9,
    pre: ["A 95% confidence interval for mean cycle time is 41.2–43.8 s. Which reading is right?", ["The method captures the true mean in 95% of repeated samples", "95% of cycles take 41.2–43.8 s", "The true mean changes 95% of the time", "There is a 5% chance the data are wrong"], 0, "The interval is about the mean, not individual cycles, and the 95% describes the procedure's long-run success rate."],
    idea: "A **confidence interval** is an estimate with honest error bars: estimate ± (critical value × standard error). For 95% and large n, the critical value is about 1.96; for small n use the t distribution.\nThe **bootstrap** gets an interval by brute force: resample your data with replacement many times, recompute the statistic each time, and take the middle 95% of the results. It works for medians, AUCs and other statistics with no simple formula.\nA narrow interval comes from more data or less variation, not from more decimals.",
    trace: "n = 36, mean = 42.5, SD = 4.2\nSE = 4.2 / 6 = 0.7\n95% CI ≈ 42.5 ± 1.96 × 0.7 = 42.5 ± 1.37  ->  41.13 to 43.87",
    code: `import numpy as np
from scipy import stats
rng = np.random.default_rng(1)
x = rng.normal(42.5, 4.2, 36)
se = x.std(ddof=1) / np.sqrt(len(x))
t = stats.t.ppf(0.975, df=len(x) - 1)
print((x.mean() - t * se).round(2), (x.mean() + t * se).round(2))
boot = [rng.choice(x, len(x), replace=True).mean() for _ in range(4000)]
print(np.percentile(boot, [2.5, 97.5]).round(2))`,
    lines: [["stats.t.ppf(0.975, df=n - 1)", "the t critical value: a little above 1.96 for small samples"], ["rng.choice(x, len(x), replace=True)", "one bootstrap resample: same size, drawn with replacement"], ["np.percentile(boot, [2.5, 97.5])", "the middle 95% of the resampled means"]],
    ex: [code("Write boot_ci(x, stat, n_boot=2000, seed=0) returning (low, high): the 2.5th and 97.5th percentiles of stat computed on n_boot resamples of x drawn with replacement from np.random.default_rng(seed).", `import numpy as np

def boot_ci(x, stat, n_boot=2000, seed=0):
    rng = np.random.default_rng(seed)
    ...

data = np.array([5, 6, 7, 8, 9, 10, 11, 12, 40, 6, 7, 9])
print(boot_ci(data, np.median))`, `import numpy as np

def boot_ci(x, stat, n_boot=2000, seed=0):
    rng = np.random.default_rng(seed)
    vals = [stat(rng.choice(x, len(x), replace=True)) for _ in range(n_boot)]
    low, high = np.percentile(vals, [2.5, 97.5])
    return low, high

data = np.array([5, 6, 7, 8, 9, 10, 11, 12, 40, 6, 7, 9])
print(boot_ci(data, np.median))`, [["returns two numbers with low < high", "(lambda r: len(r) == 2 and r[0] < r[1])(boot_ci(data, np.mean))"], ["the interval for the median contains the sample median", "(lambda r: r[0] <= np.median(data) <= r[1])(boot_ci(data, np.median))"], ["more data gives a narrower interval", "(lambda a, b: (b[1] - b[0]) < (a[1] - a[0]))(boot_ci(data, np.mean), boot_ci(np.tile(data, 16), np.mean))"]], ["Loop n_boot times: stat(rng.choice(x, len(x), replace=True))", "np.percentile(vals, [2.5, 97.5])"]),
      mc("To halve the width of a confidence interval for a mean you need roughly:", ["four times the sample size", "twice the sample size", "half the sample size", "a different confidence level only"], 0, "Width scales with 1 / √n.", "SE = SD / √n.")],
    xfer: "Bootstrap a 95% interval for your model's test AUC by resampling test rows." });

  C({ id: "pr-test", m: "m08", t: "Hypothesis tests and p-values", goal: "state hypotheses, read a p-value and avoid its common misreadings.", min: 9,
    pre: ["A test comparing two suppliers gives p = 0.03. What does that mean?", ["If the suppliers were truly equal, a difference this large would appear about 3% of the time", "There is a 3% chance the suppliers are equal", "Supplier A is 97% better", "The difference is large"], 0, "A p-value is computed assuming no real difference. It is not the probability that the hypothesis is true, and it says nothing about size."],
    idea: "A test asks: could chance alone produce what I see?\n**Null hypothesis H0**: no difference. **p-value**: the probability of data at least this extreme if H0 were true. Small p → the data are surprising under H0.\nBy convention p < 0.05 is called 'significant', which means you accept a 5% false-alarm rate (**Type I error**). Missing a real effect is a **Type II error**; **power** is the chance of detecting it.\nAlways report the **effect size** and its confidence interval. With huge samples, trivial differences become significant; with tiny samples, important ones do not.\nTesting 20 things at 5% gives one false alarm on average.",
    code: `import numpy as np
from scipy import stats
rng = np.random.default_rng(3)
a = rng.normal(50.0, 2.0, 40)      # supplier A
b = rng.normal(51.2, 2.0, 40)      # supplier B: truly 1.2 higher
t, p = stats.ttest_ind(a, b, equal_var=False)
diff = b.mean() - a.mean()
print(round(diff, 2), round(t, 2), round(p, 4))
print(round(diff / np.sqrt((a.var(ddof=1) + b.var(ddof=1)) / 2), 2))   # Cohen's d`,
    lines: [["stats.ttest_ind(a, b, equal_var=False)", "Welch's two-sample t-test: does not assume equal variances"], ["diff / pooled SD", "Cohen's d: the difference in units of standard deviation"]],
    ex: [code("Write permutation_p(a, b, n=5000, seed=0): the share of n random shuffles of the pooled data in which the absolute difference of group means is at least as large as the observed one. Use np.random.default_rng(seed) and rng.permutation.", `import numpy as np

def permutation_p(a, b, n=5000, seed=0):
    rng = np.random.default_rng(seed)
    observed = abs(a.mean() - b.mean())
    pooled = np.concatenate([a, b])
    ...

a = np.array([50.1, 49.8, 50.4, 50.0, 49.7, 50.2])
b = np.array([51.0, 51.3, 50.8, 51.5, 50.9, 51.1])
print(permutation_p(a, b))`, `import numpy as np

def permutation_p(a, b, n=5000, seed=0):
    rng = np.random.default_rng(seed)
    observed = abs(a.mean() - b.mean())
    pooled = np.concatenate([a, b])
    count = 0
    for _ in range(n):
        s = rng.permutation(pooled)
        if abs(s[:len(a)].mean() - s[len(a):].mean()) >= observed - 1e-12:
            count += 1
    return count / n

a = np.array([50.1, 49.8, 50.4, 50.0, 49.7, 50.2])
b = np.array([51.0, 51.3, 50.8, 51.5, 50.9, 51.1])
print(permutation_p(a, b))`, [["clearly different groups give p below 0.02", "permutation_p(a, b) < 0.02"], ["identical groups give p of 1", "permutation_p(a, a.copy()) == 1"], ["similar groups give a large p", "permutation_p(np.array([1.0, 2, 3, 4, 5]), np.array([1.5, 2.5, 2.9, 4.2, 4.8])) > 0.5"]], ["Shuffle pooled, split at len(a), compare the absolute mean difference with observed.", "Return count / n."]),
      mat("Match each term to its meaning.", [["Type I error", "declaring a difference that is not real"], ["Type II error", "missing a difference that is real"], ["power", "chance of detecting a real effect"], ["effect size", "how large the difference is"]], "Significance answers 'is it real?'. Effect size answers 'does it matter?'.")],
    xfer: "Use a paired t-test on your two models' five fold scores and report the mean difference with p." });

  C({ id: "pr-spc", m: "x08", t: "Control charts and capability", goal: "compute 3-sigma control limits and Cp / Cpk and tell them apart.", min: 9,
    pre: ["Control limits come from:", ["the process's own data", "the customer's specification", "the machine's manual", "management targets"], 0, "Control limits describe how the process behaves. Specification limits describe what the customer needs. Mixing them up is the classic error."],
    idea: "**Statistical process control (SPC)** separates routine noise (common cause) from signals (special cause).\nFor individual measurements: center line = mean; limits = mean ± 3 × sigma, where sigma is estimated from the average **moving range** (the absolute change between consecutive points) divided by 1.128.\nA point outside the limits, or a run of 8 on one side, is a signal to investigate.\n**Capability** compares the process with the specification: **Cp** = (USL − LSL) / 6σ (potential), **Cpk** = min(USL − mean, mean − LSL) / 3σ (actual, penalizes off-center). Cpk ≥ 1.33 is a common requirement.",
    trace: "x: 10.0, 10.2, 9.9, 10.1, 9.8      mean 10.0\nmoving ranges: 0.2, 0.3, 0.2, 0.3   average 0.25\nsigma = 0.25 / 1.128 = 0.2216\nUCL = 10.0 + 3 × 0.2216 = 10.665     LCL = 9.335\n\nspec 9.4 to 10.6:  Cp = 1.2 / (6 × 0.2216) = 0.90   -> not capable even when centered",
    code: `import numpy as np
x = np.array([10.0, 10.2, 9.9, 10.1, 9.8, 10.0, 10.3, 9.9, 10.1, 10.9])
base = x[:9]                                   # limits from a stable baseline
sigma = np.abs(np.diff(base)).mean() / 1.128
ucl, lcl = base.mean() + 3 * sigma, base.mean() - 3 * sigma
print(round(lcl, 3), round(ucl, 3), np.where((x > ucl) | (x < lcl))[0])
usl, lsl = 10.8, 9.2
cp = (usl - lsl) / (6 * sigma)
cpk = min(usl - base.mean(), base.mean() - lsl) / (3 * sigma)
print(round(cp, 2), round(cpk, 2))`,
    lines: [["np.abs(np.diff(base)).mean() / 1.128", "sigma from the average moving range"], ["np.where(mask)[0]", "positions of out-of-control points"], ["min(usl - mean, mean - lsl) / (3 * sigma)", "Cpk: distance to the nearer specification limit"]],
    ex: [code("Write limits(x) returning (lcl, center, ucl) for an individuals chart, with sigma = mean moving range / 1.128.", `import numpy as np

def limits(x):
    ...

print(limits(np.array([10.0, 10.2, 9.9, 10.1, 9.8])))`, `import numpy as np

def limits(x):
    center = x.mean()
    sigma = np.abs(np.diff(x)).mean() / 1.128
    return center - 3 * sigma, center, center + 3 * sigma

print(limits(np.array([10.0, 10.2, 9.9, 10.1, 9.8])))`, [["center is 10.0", "abs(limits(np.array([10.0, 10.2, 9.9, 10.1, 9.8]))[1] - 10.0) < 1e-9"], ["UCL ≈ 10.665", "abs(limits(np.array([10.0, 10.2, 9.9, 10.1, 9.8]))[2] - (10 + 3 * 0.25 / 1.128)) < 1e-9"], ["limits are symmetric", "(lambda r: abs((r[2] - r[1]) - (r[1] - r[0])) < 1e-9)(limits(np.array([5.0, 6, 5.5, 7, 6])))"]], ["np.abs(np.diff(x)).mean() / 1.128"]),
      num("USL = 10.6, LSL = 9.4, mean = 10.2, sigma = 0.1. What is Cpk? (2 decimals)", 1.33, 0.01, "min(0.4, 0.8) / 0.3.", "Use the nearer limit.")],
    xfer: "Chart a daily metric from your work and mark any point beyond 3 sigma." });

  C({ id: "pr-doe", m: "x08", t: "Designed experiments: main effects and interaction", goal: "compute main effects and an interaction from a 2 × 2 factorial experiment.", min: 8,
    pre: ["Why change two factors together in a planned grid instead of one at a time?", ["Only a grid reveals whether one factor's effect depends on the other", "It needs fewer runs always", "It avoids randomization", "One at a time is never valid"], 0, "An interaction is invisible when you vary one factor while holding the other fixed at a single level."],
    idea: "A **factorial design** runs every combination of factor levels. With two factors at two levels (low −, high +) that is four combinations.\n**Main effect** of A = average response at A high − average at A low.\n**Interaction** AB = half the difference between A's effect at B high and A's effect at B low. Non-zero means 'it depends'.\n**Randomize** run order so drift does not masquerade as an effect, and **replicate** to estimate noise.\nExperiments support causal claims; historical data usually cannot.",
    trace: "temp  speed  yield\n -      -      60\n +      -      72\n -      +      54\n +      +      90\nmain effect temp  = (72 + 90)/2 - (60 + 54)/2 = 81 - 57 = 24\nmain effect speed = (54 + 90)/2 - (60 + 72)/2 = 72 - 66 = 6\ntemp effect at speed -: 12     at speed +: 36     interaction = (36 - 12)/2 = 12",
    code: `import numpy as np
A = np.array([-1, 1, -1, 1])       # temperature
B = np.array([-1, -1, 1, 1])       # speed
y = np.array([60, 72, 54, 90])
main_A = y[A == 1].mean() - y[A == -1].mean()
main_B = y[B == 1].mean() - y[B == -1].mean()
inter = y[A * B == 1].mean() - y[A * B == -1].mean()
print(main_A, main_B, inter)`,
    lines: [["y[A == 1].mean() - y[A == -1].mean()", "main effect: high average minus low average"], ["A * B", "the interaction column: +1 when both factors are at the same level"]],
    ex: [code("Write effects(A, B, y) returning (main_A, main_B, interaction) for coded ±1 arrays, using the same definitions as the sample.", `import numpy as np

def effects(A, B, y):
    ...

A = np.array([-1, 1, -1, 1]); B = np.array([-1, -1, 1, 1])
print(effects(A, B, np.array([20, 30, 25, 35])))`, `import numpy as np

def effects(A, B, y):
    main_a = y[A == 1].mean() - y[A == -1].mean()
    main_b = y[B == 1].mean() - y[B == -1].mean()
    inter = y[A * B == 1].mean() - y[A * B == -1].mean()
    return main_a, main_b, inter

A = np.array([-1, 1, -1, 1]); B = np.array([-1, -1, 1, 1])
print(effects(A, B, np.array([20, 30, 25, 35])))`, [["additive data: effects 10, 5, 0", "tuple(float(v) for v in effects(A, B, np.array([20, 30, 25, 35]))) == (10.0, 5.0, 0.0)"], ["interaction data: 24, 6, 12", "tuple(float(v) for v in effects(A, B, np.array([60, 72, 54, 90]))) == (24.0, 6.0, 12.0)"]], ["Select with masks: y[A == 1].mean()", "The interaction uses the product A * B."]),
      mc("Run order in an experiment should be randomized because:", ["time-related drift would otherwise be confused with a factor's effect", "it is faster", "it reduces the number of runs", "software requires it"], 0, "If all 'high' runs happen in the afternoon, tool wear or temperature drift is mixed into the effect.", "What else changes over time?")],
    xfer: "Design a 2 × 2 experiment for a process you know: factors, levels, response and run order." });

  /* ---------- exploration and charts ---------- */
  C({ id: "ed-audit", m: "m09", t: "A data-quality audit", goal: "run a repeatable first audit of any table.", min: 8,
    pre: ["What should you check before any chart or model?", ["Shape, types, missing values, duplicates and impossible values", "Model accuracy", "Feature importance", "Hyperparameters"], 0, "Everything downstream inherits data problems. An audit takes minutes and prevents days of confusion."],
    idea: "A first audit asks the same questions of every table:\n1 **Size and grain**: rows, columns, and what one row is.\n2 **Types**: are numbers numeric and dates dates?\n3 **Missing**: how many per column, and in what form (NaN, 0, −1, 'n/a')?\n4 **Duplicates**: exact repeats and repeated keys.\n5 **Ranges and codes**: impossible values, undocumented categories.\n6 **Target**: its balance, and anything that leaks it.\nWrite the findings down with counts. They become the limitations section of your report.",
    code: `import pandas as pd, numpy as np
df = pd.DataFrame({"id": [1, 2, 2, 4, 5], "age": [34, 29, 29, -1, 51], "edu": [1, 2, 2, 0, 6],
                   "limit": [50000, 120000, 120000, 80000, np.nan], "default": [0, 1, 1, 0, 0]})
audit = pd.DataFrame({"dtype": df.dtypes.astype(str), "missing": df.isna().sum(), "unique": df.nunique(), "min": df.min(), "max": df.max()})
print(audit)
print("duplicate ids:", int(df["id"].duplicated().sum()), "| target rate:", df["default"].mean())
print("undocumented edu codes:", int((~df["edu"].isin([1, 2, 3, 4])).sum()))`,
    lines: [["pd.DataFrame({...})", "one row per column with its type, missing count, distinct count and range"], ["~df[\"edu\"].isin([1, 2, 3, 4])", "rows whose code is not in the documented list"]],
    ex: [code("Write audit(df, key, valid) returning a dict with: rows, duplicate_keys (repeats of column key), missing_cells (total NaN), and bad_codes (for each column name in the dict valid, the count of non-missing values not in its allowed list, summed).", `import pandas as pd, numpy as np

def audit(df, key, valid):
    ...

df = pd.DataFrame({"id": [1, 2, 2, 4], "sex": [1, 2, 2, 3], "edu": [1, 0, 0, np.nan]})
print(audit(df, "id", {"sex": [1, 2], "edu": [1, 2, 3, 4]}))`, `import pandas as pd, numpy as np

def audit(df, key, valid):
    bad = 0
    for col, allowed in valid.items():
        s = df[col].dropna()
        bad += int((~s.isin(allowed)).sum())
    return {"rows": len(df), "duplicate_keys": int(df[key].duplicated().sum()),
            "missing_cells": int(df.isna().sum().sum()), "bad_codes": bad}

df = pd.DataFrame({"id": [1, 2, 2, 4], "sex": [1, 2, 2, 3], "edu": [1, 0, 0, np.nan]})
print(audit(df, "id", {"sex": [1, 2], "edu": [1, 2, 3, 4]}))`, [["rows 4, duplicate_keys 1", "(lambda r: r['rows'] == 4 and r['duplicate_keys'] == 1)(audit(df, 'id', {'sex': [1, 2], 'edu': [1, 2, 3, 4]}))"], ["missing_cells 1", "audit(df, 'id', {})['missing_cells'] == 1"], ["bad_codes 3 (one sex, two edu; NaN not counted)", "audit(df, 'id', {'sex': [1, 2], 'edu': [1, 2, 3, 4]})['bad_codes'] == 3"]], ["df[key].duplicated().sum()", "For each column: s = df[col].dropna(); (~s.isin(allowed)).sum()"]),
      mc("Your credit data contains 35 exact duplicate rows after dropping ID. The honest action is:", ["Report the count and state your choice (keep or drop) with the reason", "Delete silently", "Ignore", "Duplicate them again for balance"], 0, "Two customers can share values, so they may be real. What matters is that the decision is visible.", "Reproducibility needs the decision written down.")],
    xfer: "Run this audit on your credit dataset and compare with the verified counts in project lesson 3." });

  C({ id: "ed-plots", m: "m10", t: "Choosing the right chart", goal: "match a question to a chart type and avoid misleading displays.", min: 7,
    pre: ["You want to see the shape of one numeric column (cycle times). Which chart?", ["Histogram", "Pie chart", "Line chart", "Scatter plot"], 0, "A histogram shows where values pile up, how spread they are and whether there are tails or several peaks."],
    idea: "Pick the chart from the question:\n**Distribution of one number** → histogram or box plot.\n**Number by category** → bar chart (totals or means) or box plots (spread).\n**Two numbers** → scatter plot.\n**Over time** → line chart, time on the x-axis.\n**Share of a whole** → bar chart sorted by size (pies are hard to compare).\nRules: label axes with units; start bar axes at zero; one message per chart; sort categories by value; show the baseline or target line when there is one.",
    code: `import numpy as np
rng = np.random.default_rng(0)
cycle = np.concatenate([rng.normal(42, 3, 180), rng.normal(60, 4, 20)])     # two populations
counts, edges = np.histogram(cycle, bins=8)
for c, lo, hi in zip(counts, edges[:-1], edges[1:]):
    print(f"{lo:5.1f}-{hi:5.1f} | {'#' * (c // 3)} {c}")`,
    lines: [["np.histogram(cycle, bins=8)", "counts per bin and the bin edges: the numbers behind a histogram"], ["'#' * (c // 3)", "a text bar: the same picture without a plotting window"]],
    ex: [mat("Match each question to the best chart.", [["How are cycle times distributed?", "histogram"], ["Does scrap rise with line speed?", "scatter plot"], ["How did weekly output change this year?", "line chart"], ["Which defect type is most common?", "sorted bar chart"]], "Distribution, relationship, trend, comparison."),
      code("Write pareto(counts) for a dict of defect type → count. Return a list of (type, count, cumulative_percent) sorted from most to least frequent, with cumulative_percent rounded to 1 decimal.", `def pareto(counts):
    ...

print(pareto({"scratch": 30, "dent": 50, "stain": 15, "crack": 5}))`, `def pareto(counts):
    total = sum(counts.values())
    rows, running = [], 0
    for name, c in sorted(counts.items(), key=lambda kv: kv[1], reverse=True):
        running += c
        rows.append((name, c, round(100 * running / total, 1)))
    return rows

print(pareto({"scratch": 30, "dent": 50, "stain": 15, "crack": 5}))`, [["dent first with 50.0%", "pareto({'scratch': 30, 'dent': 50, 'stain': 15, 'crack': 5})[0] == ('dent', 50, 50.0)"], ["last cumulative value is 100.0", "pareto({'a': 1, 'b': 3})[-1] == ('a', 1, 100.0)"], ["second row is scratch at 80.0%", "pareto({'scratch': 30, 'dent': 50, 'stain': 15, 'crack': 5})[1] == ('scratch', 30, 80.0)"]], ["Sort items by count, descending.", "Keep a running total and divide by the grand total."])],
    xfer: "Redraw one chart from your credit notebook so that it has labeled axes with units and a single message in the title." });

  /* ---------- math for ML ---------- */
  C({ id: "ma-vec", m: "m13", t: "Vectors, dot products and distance", goal: "compute a dot product, a norm and a distance, and say what each means for a model.", min: 8,
    pre: ["A linear model's score is w1·x1 + w2·x2 + w3·x3. In vector language this is:", ["the dot product of w and x", "the distance between w and x", "the norm of x", "the cross product"], 0, "Multiply matching entries and add. Every linear model and every neuron starts with a dot product."],
    idea: "A **vector** is a list of numbers: one row of features, or a model's weights.\n**Dot product** w·x = Σ wᵢxᵢ: a weighted sum, the core of linear models.\n**Norm** ‖x‖ = √(Σ xᵢ²): a vector's length.\n**Euclidean distance** between a and b = ‖a − b‖: straight-line distance; used by k-nearest neighbors and k-means.\n**Cosine similarity** = a·b / (‖a‖‖b‖): compares direction, ignoring length; used for text.\nDistance is dominated by features with large numbers, which is why you scale first.",
    trace: "w = [0.5, -1, 2]    x = [4, 3, 1]\nw·x = 0.5×4 + (-1)×3 + 2×1 = 2 - 3 + 2 = 1\n\na = [1, 2]   b = [4, 6]\na - b = [-3, -4]    distance = sqrt(9 + 16) = 5",
    code: `import numpy as np
w, x = np.array([0.5, -1, 2]), np.array([4, 3, 1])
print(w @ x, np.dot(w, x))
a, b = np.array([1, 2]), np.array([4, 6])
print(np.linalg.norm(a - b), np.sqrt(((a - b) ** 2).sum()))
print((a @ b) / (np.linalg.norm(a) * np.linalg.norm(b)))`,
    lines: [["w @ x", "the dot product operator"], ["np.linalg.norm(a - b)", "Euclidean distance"]],
    ex: [num("w = [2, −1, 3], x = [4, 5, 1]. What is w·x?", 6, 0, "8 − 5 + 3.", "Multiply pairwise and add.", "dot"),
      code("Write nearest(X, q) returning the row position in 2-D array X closest to vector q by Euclidean distance. No loops: use broadcasting.", `import numpy as np

def nearest(X, q):
    ...

X = np.array([[1.0, 2], [4, 6], [0, 0], [5, 5]])
print(nearest(X, np.array([4.5, 5.4])))`, `import numpy as np

def nearest(X, q):
    d = np.sqrt(((X - q) ** 2).sum(axis=1))
    return int(d.argmin())

X = np.array([[1.0, 2], [4, 6], [0, 0], [5, 5]])
print(nearest(X, np.array([4.5, 5.4])))`, [["nearest to (4.5, 5.4) is row 3", "nearest(X, np.array([4.5, 5.4])) == 3"], ["nearest to (0.2, 0.1) is row 2", "nearest(X, np.array([0.2, 0.1])) == 2"], ["no loop", "'for ' not in _src"]], ["X - q broadcasts q across the rows.", "Sum squares along axis=1, then argmin."])],
    xfer: "Compute the distance between two customers before and after scaling LIMIT_BAL and AGE. Which feature dominated?" });

  C({ id: "ma-mat", m: "m13", t: "Matrices and matrix multiplication", goal: "multiply a matrix by a vector and check shapes before you compute.", min: 7,
    pre: ["X has shape (100, 3) and w has shape (3,). What is the shape of X @ w?", ["(100,)", "(3,)", "(100, 3)", "It fails"], 0, "Each of the 100 rows is dotted with w, giving 100 predictions."],
    idea: "A **matrix** is a table of numbers; a dataset X is one (rows = observations, columns = features).\n**X @ w** takes the dot product of every row with w: all predictions of a linear model in one step.\nShape rule: `(n, k) @ (k, m) → (n, m)`. The inner sizes must match.\n**Transpose** `X.T` swaps rows and columns. `X.T @ X` (k × k) summarizes how features move together and appears in least squares and PCA.",
    trace: "X = [[1, 2],      w = [3, 1]\n     [0, 4],\n     [5, 1]]\nrow 1: 1×3 + 2×1 = 5\nrow 2: 0×3 + 4×1 = 4\nrow 3: 5×3 + 1×1 = 16\nX @ w = [5, 4, 16]       shapes (3, 2) @ (2,) -> (3,)",
    code: `import numpy as np
X = np.array([[1, 2], [0, 4], [5, 1]])
w = np.array([3, 1])
print(X @ w, X.shape, w.shape)
print(X.T.shape, (X.T @ X))`,
    ex: [code("Write predict(X, w, b) returning X @ w + b, and mse(y, yhat) returning the mean squared error.", `import numpy as np

def predict(X, w, b):
    ...

def mse(y, yhat):
    ...

X = np.array([[1.0, 2], [0, 4], [5, 1]])
print(predict(X, np.array([3.0, 1]), 2), mse(np.array([1, 2, 3]), np.array([1, 2, 5])))`, `import numpy as np

def predict(X, w, b):
    return X @ w + b

def mse(y, yhat):
    return float(((y - yhat) ** 2).mean())

X = np.array([[1.0, 2], [0, 4], [5, 1]])
print(predict(X, np.array([3.0, 1]), 2), mse(np.array([1, 2, 3]), np.array([1, 2, 5])))`, [["predictions are [7, 6, 18]", "list(predict(X, np.array([3.0, 1]), 2)) == [7, 6, 18]"], ["mse([1,2,3],[1,2,5]) is 4/3", "abs(mse(np.array([1, 2, 3]), np.array([1, 2, 5])) - 4/3) < 1e-12"]], ["X @ w + b", "((y - yhat) ** 2).mean()"]),
      mc("A has shape (4, 3) and B has shape (4, 3). Which product is valid?", ["A.T @ B", "A @ B", "Neither", "Both"], 0, "(3, 4) @ (4, 3) works: inner sizes match. (4, 3) @ (4, 3) does not.", "Inner sizes must be equal.")],
    xfer: "Compute predictions for the first five rows of your data from a fitted LinearRegression's coef_ and intercept_ by hand." });

  C({ id: "ma-loss", m: "m13", t: "Loss functions", goal: "compute squared error, absolute error and log loss and say what each punishes.", min: 8,
    pre: ["A classifier says 0.99 probability of 'good' for a part that is actually defective. Which loss punishes this most?", ["Log loss", "Accuracy", "Absolute error", "They are equal"], 0, "Log loss grows without limit as a confident prediction turns out wrong. It rewards honest probabilities."],
    idea: "A **loss function** scores how wrong predictions are; training means choosing parameters that make it small.\n**MSE** (mean squared error): squares errors, so large misses dominate; its minimizer is the mean.\n**MAE** (mean absolute error): linear in the miss; its minimizer is the median; robust to outliers.\n**Log loss** (cross-entropy) for probabilities: −[y·ln(p) + (1 − y)·ln(1 − p)], averaged. Confident and wrong is punished severely.\nThe loss encodes what you care about. Change the loss and the 'best' model changes.",
    trace: "true y = 1\np = 0.9   loss = -ln(0.9)  = 0.105\np = 0.5   loss = -ln(0.5)  = 0.693\np = 0.01  loss = -ln(0.01) = 4.605     confident and wrong\n\nerrors 1, 1, 10:   MAE = 4.0    MSE = 34.0    (the 10 dominates MSE)",
    code: `import numpy as np
y = np.array([1, 0, 1, 1]); p = np.array([0.9, 0.2, 0.6, 0.01])
ll = -(y * np.log(p) + (1 - y) * np.log(1 - p))
print(ll.round(3), ll.mean().round(3))
err = np.array([1, 1, 10])
print(np.abs(err).mean(), (err ** 2).mean())`,
    lines: [["y * np.log(p) + (1 - y) * np.log(1 - p)", "picks ln(p) when y = 1 and ln(1 − p) when y = 0"]],
    ex: [code("Write log_loss(y, p) returning mean log loss. Clip p to the range [1e-15, 1 − 1e-15] first so that 0 and 1 do not give infinity.", `import numpy as np

def log_loss(y, p):
    ...

print(log_loss(np.array([1, 0]), np.array([0.9, 0.2])))`, `import numpy as np

def log_loss(y, p):
    p = np.clip(p, 1e-15, 1 - 1e-15)
    return float(-(y * np.log(p) + (1 - y) * np.log(1 - p)).mean())

print(log_loss(np.array([1, 0]), np.array([0.9, 0.2])))`, [["matches the formula on a small case", "abs(log_loss(np.array([1, 0]), np.array([0.9, 0.2])) - (-(np.log(0.9) + np.log(0.8)) / 2)) < 1e-12"], ["p = 0.5 everywhere gives ln 2", "abs(log_loss(np.array([1, 0, 1]), np.array([0.5, 0.5, 0.5])) - np.log(2)) < 1e-12"], ["a prediction of exactly 0 for a positive is finite", "np.isfinite(log_loss(np.array([1]), np.array([0.0])))"]], ["np.clip(p, 1e-15, 1 - 1e-15)", "-(y * np.log(p) + (1 - y) * np.log(1 - p)).mean()"]),
      mc("Your data has a few huge errors caused by sensor glitches. Which loss is least distorted by them?", ["MAE", "MSE", "RMSE", "R²"], 0, "Squared losses let a handful of extreme points dominate.", "Which one does not square?")],
    xfer: "Compute the log loss of always predicting the 22.1% base rate on your credit test set. That is the number to beat." });

  C({ id: "ma-grad", m: "m13", t: "Derivatives and gradient descent", goal: "take one gradient-descent step by hand and explain the learning rate.", min: 9,
    pre: ["You stand on a foggy hillside and want the valley. The sensible move:", ["feel the slope and step downhill", "jump randomly", "walk uphill", "stand still"], 0, "That is gradient descent: measure the slope where you are, take a step against it, repeat."],
    idea: "The **derivative** is the slope of a function: how much the output changes per small change in the input. A **gradient** is the vector of slopes, one per parameter.\n**Gradient descent**: new w = w − learning rate × gradient. The gradient points uphill, so you subtract.\n**Learning rate** too small → slow; too large → overshoot and diverge.\nFor loss L(w) = (w − 3)², the derivative is 2(w − 3): zero at w = 3, the minimum.\nNeural networks, logistic regression and boosting are all trained by variants of this loop.",
    trace: "L(w) = (w - 3)^2      dL/dw = 2(w - 3)      learning rate 0.25\nw = 0    grad = -6    w = 0 - 0.25×(-6) = 1.5\nw = 1.5  grad = -3    w = 1.5 + 0.75    = 2.25\nw = 2.25 grad = -1.5  w = 2.625   ...   -> 3\n\nlearning rate 1.1:  w = 0 -> 6.6 -> -1.32 -> 8.18 ...  diverges",
    code: `def grad(w): return 2 * (w - 3)
for lr in (0.25, 1.1):
    w, path = 0.0, []
    for _ in range(5):
        w = w - lr * grad(w)
        path.append(round(w, 3))
    print(lr, path)`,
    lines: [["w = w - lr * grad(w)", "the whole algorithm: step against the slope"]],
    ex: [num("w = 4, gradient = 6, learning rate = 0.1. What is w after one step?", 3.4, 0.001, "4 − 0.1 × 6.", "w − learning rate × gradient.", "gd"),
      code("Fit y ≈ w·x by gradient descent on mean squared error. Complete fit(x, y, lr, steps): start at w = 0; the gradient of MSE with respect to w is −2 × mean(x × (y − w·x)).", `import numpy as np

def fit(x, y, lr=0.01, steps=200):
    w = 0.0
    for _ in range(steps):
        ...
    return w

x = np.array([1.0, 2, 3, 4]); y = np.array([2.1, 3.9, 6.2, 7.8])
print(fit(x, y))`, `import numpy as np

def fit(x, y, lr=0.01, steps=200):
    w = 0.0
    for _ in range(steps):
        g = -2 * np.mean(x * (y - w * x))
        w = w - lr * g
    return w

x = np.array([1.0, 2, 3, 4]); y = np.array([2.1, 3.9, 6.2, 7.8])
print(fit(x, y))`, [["w converges to the least-squares slope", "abs(fit(x, y) - (x @ y) / (x @ x)) < 1e-4"], ["zero steps returns 0", "fit(x, y, steps=0) == 0"], ["one step from 0 with lr 0.01 moves to 0.02 × mean(x·y)", "abs(fit(x, y, 0.01, 1) - 0.02 * np.mean(x * y)) < 1e-12"]], ["g = -2 * np.mean(x * (y - w * x))", "w = w - lr * g"])],
    xfer: "Rerun fit with lr = 0.2 and explain what you see." });

  /* ---------- ML foundations and preprocessing ---------- */
  C({ id: "ml-task", m: "m11", t: "Learning from data: train, predict, generalize", goal: "explain fit and predict, and why performance must be measured on unseen data.", min: 7,
    pre: ["A model scores 100% on the data it was trained on. What do you know about its quality?", ["Almost nothing: it may have memorized", "It is perfect", "It is underfitting", "It will score 100% on new data"], 0, "A lookup table scores 100% on its own rows. Only unseen data shows whether patterns were learned."],
    idea: "**Supervised learning**: learn a rule from examples that have known answers, then apply it to new cases.\n`model.fit(X_train, y_train)` learns; `model.predict(X_new)` applies.\n**Generalization** is the goal: doing well on data the model has never seen. So you hold some data back.\n**Overfitting**: learning noise and quirks of the training rows (train score high, test score lower). **Underfitting**: too simple to capture the pattern (both scores low).",
    code: `from sklearn.datasets import make_classification
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier

X, y = make_classification(n_samples=600, n_features=8, n_informative=3, flip_y=0.15, random_state=0)
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.25, stratify=y, random_state=0)
for depth in (1, 4, None):
    m = DecisionTreeClassifier(max_depth=depth, random_state=0).fit(X_tr, y_tr)
    print(depth, round(m.score(X_tr, y_tr), 3), round(m.score(X_te, y_te), 3))`,
    lines: [["train_test_split(..., stratify=y, random_state=0)", "hold back 25%; keep the class mix equal; make it repeatable"], [".fit(X_tr, y_tr)", "learn from training rows only"], ["m.score(X_te, y_te)", "accuracy on rows the model never saw"]],
    ex: [code("Split X, y into 80% train and 20% test (stratified, random_state=1). Fit a DecisionTreeClassifier(max_depth=3, random_state=0) on the training part. Store its train and test accuracy in train_acc and test_acc.", `from sklearn.datasets import make_classification
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier

X, y = make_classification(n_samples=500, n_features=6, n_informative=3, random_state=0)
# your code

print(train_acc, test_acc)`, `from sklearn.datasets import make_classification
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier

X, y = make_classification(n_samples=500, n_features=6, n_informative=3, random_state=0)
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.2, stratify=y, random_state=1)
model = DecisionTreeClassifier(max_depth=3, random_state=0).fit(X_tr, y_tr)
train_acc = model.score(X_tr, y_tr)
test_acc = model.score(X_te, y_te)
print(train_acc, test_acc)`, [["the test set has 100 rows", "len(X_te) == 100 and len(X_tr) == 400"], ["the model was fitted on the training rows", "model.tree_.n_node_samples[0] == 400"], ["train_acc and test_acc match the model", "abs(train_acc - model.score(X_tr, y_tr)) < 1e-12 and abs(test_acc - model.score(X_te, y_te)) < 1e-12"]], ["train_test_split(X, y, test_size=0.2, stratify=y, random_state=1)", "Name the pieces X_tr, X_te, y_tr, y_te and the model model."]),
      mat("Match the pattern to the diagnosis.", [["train 0.99, test 0.71", "overfitting"], ["train 0.62, test 0.61", "underfitting"], ["train 0.86, test 0.84", "reasonable fit"], ["test above train by a lot", "suspect a leak or a lucky split"]])],
    xfer: "In your credit project: which number is the training score and which is the test score? What is the gap?" });

  C({ id: "ml-base", m: "m11", t: "Baselines", goal: "build a dummy baseline and judge a model against it.", min: 6,
    pre: ["On data with 22% defaults, a model has 81.6% accuracy. What must you compare it with?", ["77.9%: always predicting 'no default'", "50%", "0%", "100%"], 0, "Those are the verified numbers from your own project: 0.8157 against a dummy 0.7788. The lift is 3.7 points."],
    idea: "A **baseline** is the simplest possible predictor. A model is only as good as its margin over it.\nClassification: predict the most frequent class (`DummyClassifier(strategy='most_frequent')`) or the base rate as a probability (`strategy='prior'`).\nRegression: predict the training mean or median (`DummyRegressor`).\nForecasting: predict the last value or the same period last season.\nBaselines also catch bugs: a model that cannot beat one usually has a pipeline error.",
    code: `from sklearn.datasets import make_classification
from sklearn.dummy import DummyClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, roc_auc_score

X, y = make_classification(n_samples=2000, weights=[0.78], n_informative=4, random_state=0)
X_tr, X_te, y_tr, y_te = train_test_split(X, y, stratify=y, random_state=0)
for name, m in [("dummy", DummyClassifier(strategy="prior")), ("logistic", LogisticRegression(max_iter=1000))]:
    m.fit(X_tr, y_tr)
    print(name, round(accuracy_score(y_te, m.predict(X_te)), 3), round(roc_auc_score(y_te, m.predict_proba(X_te)[:, 1]), 3))`,
    lines: [["DummyClassifier(strategy=\"prior\")", "predicts the majority class and the training base rate as probability"], ["roc_auc_score(...)", "0.5 for the dummy: no ranking ability at all"]],
    ex: [num("12% of units fail inspection. What accuracy (percent) does 'always predict pass' reach?", 88, 0.05, "100 − 12.", "It is right on every passing unit.", "baseline"),
      code("Compute baseline_mae: the mean absolute error on y_te of always predicting the median of y_tr. Then model_mae for the fitted LinearRegression, and lift = baseline_mae − model_mae.", `import numpy as np
from sklearn.datasets import make_regression
from sklearn.linear_model import LinearRegression
from sklearn.model_selection import train_test_split

X, y = make_regression(n_samples=400, n_features=5, noise=20, random_state=0)
X_tr, X_te, y_tr, y_te = train_test_split(X, y, random_state=0)
model = LinearRegression().fit(X_tr, y_tr)
baseline_mae = ...
model_mae = ...
lift = ...
print(baseline_mae, model_mae, lift)`, `import numpy as np
from sklearn.datasets import make_regression
from sklearn.linear_model import LinearRegression
from sklearn.model_selection import train_test_split

X, y = make_regression(n_samples=400, n_features=5, noise=20, random_state=0)
X_tr, X_te, y_tr, y_te = train_test_split(X, y, random_state=0)
model = LinearRegression().fit(X_tr, y_tr)
baseline_mae = np.abs(y_te - np.median(y_tr)).mean()
model_mae = np.abs(y_te - model.predict(X_te)).mean()
lift = baseline_mae - model_mae
print(baseline_mae, model_mae, lift)`, [["the baseline uses the TRAINING median", "abs(baseline_mae - np.abs(y_te - np.median(y_tr)).mean()) < 1e-9"], ["model_mae is the model's test MAE", "abs(model_mae - np.abs(y_te - model.predict(X_te)).mean()) < 1e-9"], ["lift is positive", "lift > 0 and abs(lift - (baseline_mae - model_mae)) < 1e-12"]], ["np.median(y_tr), not y_te: the baseline must not see test answers.", "np.abs(y_te - prediction).mean()"])],
    xfer: "State your credit model's lift over the dummy in accuracy and in AUC." });

  C({ id: "pp-split", m: "m12", t: "Train, validation and test", goal: "assign each dataset split its one job and keep the test set untouched.", min: 7,
    pre: ["You try 50 settings and keep the one with the best TEST score. That test score is now:", ["optimistic: it was used to choose", "an honest estimate", "pessimistic", "irrelevant"], 0, "Choosing by a score makes that score biased upward. The test set must judge once, after all choices are made."],
    idea: "Three jobs, three sets:\n**Training** set → fit the model.\n**Validation** set (or cross-validation folds inside training) → choose between models and settings.\n**Test** set → one final, honest estimate. Touch it once.\n**Stratify** classification splits so each part keeps the class mix. Split **by group** when rows of one machine or customer are related, and **by time** when predicting the future.\nAny decision made with test data in view, including which features to keep, contaminates it.",
    trace: "30,000 rows\n  -> 24,000 train  ----  5-fold cross-validation chooses settings\n  ->  6,000 test   ----  opened once at the end\n\nstratify: 22.1% positives overall -> 22.1% in train and 22.1% in test",
    code: `import numpy as np
from sklearn.model_selection import train_test_split
y = np.array([0] * 780 + [1] * 220)
X = np.arange(1000).reshape(-1, 1)
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.2, stratify=y, random_state=42)
print(len(X_tr), len(X_te), y_tr.mean(), y_te.mean())
print(len(set(X_tr.ravel()) & set(X_te.ravel())))        # overlap must be 0`,
    lines: [["stratify=y", "keep the class proportion identical in both parts"], ["set(...) & set(...)", "a leak check: no row may be in both parts"]],
    ex: [code("Split X, y three ways: 60% train, 20% validation, 20% test, stratified, using random_state=0 for both calls. First split off the test set, then split the rest.", `import numpy as np
from sklearn.model_selection import train_test_split
y = np.array([0] * 400 + [1] * 100)
X = np.arange(500).reshape(-1, 1)
# two calls to train_test_split

print(len(X_tr), len(X_va), len(X_te))`, `import numpy as np
from sklearn.model_selection import train_test_split
y = np.array([0] * 400 + [1] * 100)
X = np.arange(500).reshape(-1, 1)
X_rest, X_te, y_rest, y_te = train_test_split(X, y, test_size=0.2, stratify=y, random_state=0)
X_tr, X_va, y_tr, y_va = train_test_split(X_rest, y_rest, test_size=0.25, stratify=y_rest, random_state=0)
print(len(X_tr), len(X_va), len(X_te))`, [["sizes are 300, 100, 100", "(len(X_tr), len(X_va), len(X_te)) == (300, 100, 100)"], ["each part has 20% positives", "y_tr.mean() == 0.2 and y_va.mean() == 0.2 and y_te.mean() == 0.2"], ["no row appears in two parts", "len(set(X_tr.ravel()) | set(X_va.ravel()) | set(X_te.ravel())) == 500"]], ["First: test_size=0.2.", "Second: 0.25 of the remaining 80% is 20% of the total."]),
      mc("Sensor readings come from 40 machines, hundreds of rows each. A random row split will:", ["put the same machine in train and test, inflating the score", "be perfectly fair", "underestimate performance", "fail to run"], 0, "Rows from one machine resemble each other. Use GroupShuffleSplit or GroupKFold by machine.", "What does the model need to generalize to?")],
    xfer: "In your project, which set chose the hyperparameters and which set produced the final 0.7745?" });

  C({ id: "pp-scale", m: "m12", t: "Scaling without leakage", goal: "standardize features using training statistics only.", min: 8,
    pre: ["You call scaler.fit(X) on ALL rows and then split. What leaked?", ["The test rows' mean and SD entered the training features", "Nothing", "The labels", "The row order"], 0, "Test information shaped the transformation. It is a small leak here, and the same habit causes large ones with imputation, encoding and feature selection."],
    idea: "**Standardizing** gives each feature mean 0 and SD 1: z = (x − mean) / SD. **Min–max scaling** maps to 0–1.\nNeeded by models that use distances or gradients (k-NN, SVM, regularized linear models, neural networks, PCA, k-means). Not needed by trees.\nThe rule: **fit on training rows, transform both**. `scaler.fit(X_train)` learns mean and SD; `scaler.transform(X_test)` reuses them. Test features will not have exactly mean 0, and that is correct.",
    trace: "train: 10, 20, 30      mean 20, SD 8.165\ntest:  40\n\nright:  z(40) = (40 - 20) / 8.165 = 2.449      (training statistics)\nwrong:  fit on all four -> mean 25, SD 11.18 -> z(40) = 1.342   (test value shaped its own scale)",
    code: `import numpy as np
from sklearn.preprocessing import StandardScaler
X_tr = np.array([[10.0], [20.0], [30.0]]); X_te = np.array([[40.0]])
sc = StandardScaler().fit(X_tr)
print(sc.mean_, sc.scale_.round(3))
print(sc.transform(X_tr).ravel().round(3), sc.transform(X_te).ravel().round(3))`,
    lines: [["StandardScaler().fit(X_tr)", "learn mean_ and scale_ from training rows"], ["sc.transform(X_te)", "apply the same numbers to test rows"]],
    ex: [bug("This preprocessing leaks: the scaler sees the test rows. Fix it so that the scaler is fitted on training rows only.", `import numpy as np
from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import train_test_split
rng = np.random.default_rng(0)
X = rng.normal(100, 20, (200, 3)); y = (X[:, 0] > 100).astype(int)
scaler = StandardScaler().fit(X)
X_scaled = scaler.transform(X)
X_tr, X_te, y_tr, y_te = train_test_split(X_scaled, y, random_state=0)
print(X_tr.mean(axis=0).round(3))`, `import numpy as np
from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import train_test_split
rng = np.random.default_rng(0)
X = rng.normal(100, 20, (200, 3)); y = (X[:, 0] > 100).astype(int)
X_tr_raw, X_te_raw, y_tr, y_te = train_test_split(X, y, random_state=0)
scaler = StandardScaler().fit(X_tr_raw)
X_tr = scaler.transform(X_tr_raw)
X_te = scaler.transform(X_te_raw)
print(X_tr.mean(axis=0).round(3))`, [["the scaler was fitted on 150 training rows", "scaler.n_samples_seen_ == 150"], ["scaled training features have mean 0", "np.allclose(X_tr.mean(axis=0), 0)"], ["X_te has 50 rows, scaled with the training statistics", "X_te.shape == (50, 3) and not np.allclose(X_te.mean(axis=0), 0)"]], ["Split first.", "scaler.fit on the training part; transform both parts."]),
      mc("Which model does NOT need feature scaling?", ["Random forest", "k-nearest neighbors", "Support vector machine", "Ridge regression"], 0, "Trees split one feature at a time on thresholds, so the scale of a feature does not matter.", "Which one never computes a distance or a penalty on coefficients?")],
    xfer: "List the steps in your credit pipeline that learn something from data. Each must be fitted on training rows only." });

  C({ id: "pp-encode", m: "m12", t: "Encoding categories", goal: "one-hot encode nominal features, order-encode ordinal ones and handle unseen categories.", min: 8,
    pre: ["Material is coded steel = 1, aluminium = 2, plastic = 3 and fed to a linear model. What does the model assume?", ["Plastic is 'three times' steel on a number line", "Nothing special", "They are unordered", "Steel is missing"], 0, "Integer codes impose an order and equal spacing that do not exist. One-hot encoding avoids this."],
    idea: "Models need numbers. How you convert categories matters:\n**One-hot**: one 0/1 column per category; no false order. `drop='first'` removes one redundant column for linear models.\n**Ordinal**: integer codes in a meaningful order (low < medium < high).\n**High-cardinality** categories (hundreds of machine IDs): group rare levels into 'other', or use target encoding fitted inside cross-validation.\n`handle_unknown='ignore'` makes the encoder output all zeros for a category it never saw in training instead of crashing.",
    trace: "material    steel  aluminium  plastic        (one-hot)\nsteel          1       0         0\nplastic        0       0         1\nnew: 'brass'   0       0         0      <- handle_unknown='ignore'\n\ncolumns after one-hot with drop='first': levels - 1 per feature",
    code: `import pandas as pd
from sklearn.preprocessing import OneHotEncoder, OrdinalEncoder
train = pd.DataFrame({"material": ["steel", "plastic", "aluminium", "steel"], "grade": ["low", "high", "medium", "low"]})
new = pd.DataFrame({"material": ["brass"], "grade": ["high"]})
oh = OneHotEncoder(handle_unknown="ignore", sparse_output=False).fit(train[["material"]])
print(oh.get_feature_names_out(), oh.transform(new[["material"]]))
oe = OrdinalEncoder(categories=[["low", "medium", "high"]]).fit(train[["grade"]])
print(oe.transform(train[["grade"]]).ravel())`,
    lines: [["OneHotEncoder(handle_unknown=\"ignore\", sparse_output=False)", "unseen categories become all zeros; return a normal array"], ["OrdinalEncoder(categories=[[\"low\", \"medium\", \"high\"]])", "state the order yourself; alphabetical order would be wrong"]],
    ex: [num("5 numeric columns plus three categorical features with 2, 7 and 4 levels, one-hot encoded with drop='first'. How many columns go into the model?", 15, 0, "5 + 1 + 6 + 3.", "Each category contributes (levels − 1).", "onehot"),
      code("Fit a OneHotEncoder on train[['shift']] so that unseen categories are ignored and the output is a dense array. Store the fitted encoder in enc and the encoded new rows in Z.", `import pandas as pd
from sklearn.preprocessing import OneHotEncoder
train = pd.DataFrame({"shift": ["day", "night", "day", "evening"]})
new = pd.DataFrame({"shift": ["night", "weekend"]})
enc = ...
Z = ...
print(enc.get_feature_names_out(), Z)`, `import pandas as pd
from sklearn.preprocessing import OneHotEncoder
train = pd.DataFrame({"shift": ["day", "night", "day", "evening"]})
new = pd.DataFrame({"shift": ["night", "weekend"]})
enc = OneHotEncoder(handle_unknown="ignore", sparse_output=False).fit(train[["shift"]])
Z = enc.transform(new[["shift"]])
print(enc.get_feature_names_out(), Z)`, [["three output columns", "Z.shape == (2, 3)"], ["'night' is encoded as 0, 0, 1", "list(Z[0]) == [0, 0, 1]"], ["the unseen 'weekend' is all zeros", "list(Z[1]) == [0, 0, 0]"]], ["OneHotEncoder(handle_unknown=\"ignore\", sparse_output=False).fit(train[[\"shift\"]])", "enc.transform(new[[\"shift\"]])"])],
    xfer: "In your credit data, which of SEX, EDUCATION, MARRIAGE and PAY_0 are nominal and which ordinal?" });

  C({ id: "pp-pipe", m: "m12", t: "Pipeline and ColumnTransformer", goal: "bundle preprocessing and model into one object that cannot leak.", min: 9,
    pre: ["Why put the scaler inside a Pipeline instead of scaling the table first?", ["So that in each cross-validation fold it is refitted on that fold's training part only", "It runs faster", "It needs less memory", "Pipelines are required by scikit-learn"], 0, "Cross-validation refits the whole pipeline per fold. Preprocessing done outside has already seen every fold."],
    idea: "A **Pipeline** chains steps: each step's `fit` sees only the data passed to the pipeline's `fit`, then `predict` replays the same transformations.\nA **ColumnTransformer** sends different columns to different preprocessing (scale the numeric ones, one-hot the categorical ones).\nBenefits: no leakage in cross-validation, one object to save and deploy, and settings addressable for tuning as `step__parameter`.",
    code: `import numpy as np, pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_val_score

rng = np.random.default_rng(0); n = 400
df = pd.DataFrame({"temp": rng.normal(210, 8, n), "speed": rng.normal(32, 3, n), "material": rng.choice(["steel", "alu", "plastic"], n)})
df.loc[rng.choice(n, 30, replace=False), "temp"] = np.nan
y = ((df["temp"].fillna(210) > 214) | (df["material"] == "plastic")).astype(int)

num = Pipeline([("impute", SimpleImputer(strategy="median")), ("scale", StandardScaler())])
pre = ColumnTransformer([("num", num, ["temp", "speed"]), ("cat", OneHotEncoder(handle_unknown="ignore"), ["material"])])
model = Pipeline([("pre", pre), ("clf", LogisticRegression(max_iter=1000))])
print(cross_val_score(model, df, y, cv=5, scoring="roc_auc").mean().round(3))`,
    lines: [["Pipeline([(\"impute\", ...), (\"scale\", ...)])", "numeric columns: fill gaps with the median, then standardize"], ["ColumnTransformer([...])", "route columns to the right preprocessing"], ["cross_val_score(model, df, y, cv=5, ...)", "the entire pipeline is refitted in each fold"]],
    ex: [code("Build pipe: a Pipeline with steps named 'scale' (StandardScaler) and 'knn' (KNeighborsClassifier with n_neighbors=5). Compute cv_auc: its mean 5-fold cross-validated ROC AUC on X_tr, y_tr. Then fit it on the training data and store the test AUC in test_auc.", `from sklearn.datasets import make_classification
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.neighbors import KNeighborsClassifier
from sklearn.metrics import roc_auc_score

X, y = make_classification(n_samples=500, n_features=6, n_informative=3, random_state=0)
X[:, 0] *= 1000        # one feature on a huge scale
X_tr, X_te, y_tr, y_te = train_test_split(X, y, stratify=y, random_state=0)
pipe = ...
cv_auc = ...
test_auc = ...
print(cv_auc, test_auc)`, `from sklearn.datasets import make_classification
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.neighbors import KNeighborsClassifier
from sklearn.metrics import roc_auc_score

X, y = make_classification(n_samples=500, n_features=6, n_informative=3, random_state=0)
X[:, 0] *= 1000        # one feature on a huge scale
X_tr, X_te, y_tr, y_te = train_test_split(X, y, stratify=y, random_state=0)
pipe = Pipeline([("scale", StandardScaler()), ("knn", KNeighborsClassifier(n_neighbors=5))])
cv_auc = cross_val_score(pipe, X_tr, y_tr, cv=5, scoring="roc_auc").mean()
pipe.fit(X_tr, y_tr)
test_auc = roc_auc_score(y_te, pipe.predict_proba(X_te)[:, 1])
print(cv_auc, test_auc)`, [["pipe has steps scale and knn", "list(pipe.named_steps) == ['scale', 'knn']"], ["the scaler inside was fitted on the training rows only", "pipe.named_steps['scale'].n_samples_seen_ == len(X_tr)"], ["cv_auc is a sensible score", "0.7 < cv_auc <= 1"], ["test_auc matches the fitted pipeline", "abs(test_auc - roc_auc_score(y_te, pipe.predict_proba(X_te)[:, 1])) < 1e-12"]], ["Pipeline([(\"scale\", StandardScaler()), (\"knn\", KNeighborsClassifier(n_neighbors=5))])", "cross_val_score(pipe, X_tr, y_tr, cv=5, scoring=\"roc_auc\").mean()"]),
      mc("In a grid search over a pipeline, how do you address the number of neighbors of the step named 'knn'?", ["knn__n_neighbors", "knn.n_neighbors", "n_neighbors", "pipe[knn]"], 0, "Step name, two underscores, parameter name.", "Two underscores.")],
    xfer: "Rewrite your credit preprocessing as a ColumnTransformer inside a Pipeline and confirm cross-validated AUC is unchanged." });
})();
