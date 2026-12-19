/* V4 concept lessons: chart reading, missing data, A/B decisions, distance scaling, DBSCAN, anomaly thresholds,
   lag features, seasonal baselines, tree splits, cost-based thresholds, LEFT JOIN counts and predictive maintenance.
   Every code, bug and SQL item is run by tests/run_exercises.py (reference passes, starter fails).
   Code checks call your function on several inputs, including a seeded fresh case, so a typed-in number cannot pass. */
(function () {
  const D = (typeof window !== "undefined" ? window : globalThis).MLDATA, { C, code, bug, sql, mc, num, out, ord, mat } = D.cx;
  const r = (() => { let a = 7; return () => { a = (a * 16807) % 2147483647; return a / 2147483647; }; })();
  const g = () => { let u = 0; for (let i = 0; i < 6; i++) u += r(); return u - 3; };
  const skew = Array.from({ length: 120 }, () => +(4 + Math.pow(-Math.log(1 - r()), 1.3) * 6).toFixed(1));
  const lineA = Array.from({ length: 30 }, () => +(50 + g() * 2.2).toFixed(1)), lineB = Array.from({ length: 30 }, () => +(52 + g() * 6).toFixed(1)).concat([79]);

  /* ---------- visualization: reading distributions ---------- */
  C({ id: "viz-dist", m: "m10", t: "Reading histograms and box plots", goal: "read centre, spread, skew and outliers from a histogram or box plot, and say what to do about them.", min: 9,
    pre: ["Repair times have a long right tail: most take 5–15 minutes, a few take over an hour. Which is larger?", ["The mean", "The median", "They are equal", "It depends on the sample size only"], 0, "A long right tail pulls the mean up; the median stays with the bulk of the data."],
    idea: "A **histogram** answers 'how are the values spread out?'. Read it in four passes: where is the peak (centre), how wide is it (spread), is one tail longer (skew), and are there isolated bars (outliers or a second group).\nA **box plot** summarises the same thing in five numbers: the box runs from the 25th to the 75th percentile (the IQR), the line inside is the median, whiskers reach the last point within 1.5 × IQR, and dots beyond are flagged outliers.\nUse histograms to see the shape of one column; use box plots to compare the same column across groups (lines, shifts, suppliers).",
    fig: { type: "hist", values: skew, bins: 12, xl: "repair time (minutes)", yl: "repairs", title: "120 repair times: a peak near 8 minutes and a long right tail.", alt: "Right-skewed histogram of repair times" },
    ie: "A maintenance planner who budgets the mean repair time is late half the time on a skewed process; plan with the median for typical jobs and the 90th percentile for capacity.",
    trace: "values: 6, 7, 8, 8, 9, 10, 12, 40\nsorted, n = 8\nQ1 (25th pct) = 7.75   median = 8.5   Q3 (75th pct) = 10.5\nIQR = Q3 − Q1 = 2.75\nupper fence = Q3 + 1.5 × IQR = 14.6   lower fence = Q1 − 1.5 × IQR = 3.6\n40 > 14.6  → flagged as an outlier dot\nmean = 12.5 (pulled up by 40), median = 8.5",
    code: `import numpy as np
times = np.array([6, 7, 8, 8, 9, 10, 12, 40])
q1, med, q3 = np.percentile(times, [25, 50, 75])
iqr = q3 - q1
upper = q3 + 1.5 * iqr
print("median", med, "mean", times.mean())
print("upper fence", round(upper, 2), "outliers", times[times > upper])`,
    lines: [["np.percentile(times, [25, 50, 75])", "the three box-plot numbers in one call"], ["q3 + 1.5 * iqr", "Tukey's fence: points beyond it are drawn as dots"], ["times[times > upper]", "a boolean mask keeps only the flagged values"]],
    ex: [mc("In the histogram of repair times above, which summary best describes a typical repair?", ["The median, because the right tail pulls the mean up", "The mean, because it uses every value", "The maximum, to be safe", "The mode is always best"], 0, "With right skew the median sits in the bulk of the data. Report the mean too if total hours matter, but call out the skew.", "Look at which side has the long tail.", { type: "hist", values: skew, bins: 12, xl: "repair time (minutes)", yl: "repairs", title: "Same data as above." }),
      mc("Two lines fill the same bottle size. Which statement does the box plot support?", ["Line B is far less consistent and has an extreme reading worth investigating", "Line A has a much higher median than B", "Both lines are equally consistent", "Line B has no outliers"], 0, "B's box and whiskers are much wider (more spread) and it has an isolated dot near 79: investigate that reading before averaging.", "Compare the heights of the boxes, then look for dots.", { type: "box", groups: { "Line A": lineA, "Line B": lineB }, yl: "fill (ml above nominal)", title: "Fill level by line, 30+ bottles each." }),
      code("Write outliers(values) that returns a list of the values above Q3 + 1.5 × IQR or below Q1 − 1.5 × IQR, in their original order. Use numpy percentiles.", `import numpy as np

def outliers(values):
    # compute q1, q3 with np.percentile, then the two fences
    return []
`, `import numpy as np

def outliers(values):
    q1, q3 = np.percentile(values, [25, 75])
    iqr = q3 - q1
    lo, hi = q1 - 1.5 * iqr, q3 + 1.5 * iqr
    return [v for v in values if v < lo or v > hi]
`, [["flags one high value in a small sample", "outliers([6, 7, 8, 8, 9, 10, 12, 40]) == [40]"], ["flags low values too", "outliers([-30, 50, 51, 52, 53, 54, 55]) == [-30]"], ["returns an empty list when nothing is extreme", "outliers([1, 2, 3, 4, 5]) == []"], ["keeps the original order on a fresh random sample", "(lambda R: (lambda xs: outliers(xs) == [v for v in xs if v < __import__('numpy').percentile(xs, 25) - 1.5 * (__import__('numpy').percentile(xs, 75) - __import__('numpy').percentile(xs, 25)) or v > __import__('numpy').percentile(xs, 75) + 1.5 * (__import__('numpy').percentile(xs, 75) - __import__('numpy').percentile(xs, 25))])([round(R.gauss(50, 5), 1) for _ in range(40)] + [95.0, 3.0]))(__import__('random').Random(11))"]],
        ["np.percentile(values, [25, 75]) gives q1 and q3 together.", "Fences: lo = q1 - 1.5 * iqr and hi = q3 + 1.5 * iqr.", "Return [v for v in values if v < lo or v > hi]."])],
    rev: mc("A box plot shows a median near the bottom of the box and a long upper whisker. The data are:", ["skewed right", "skewed left", "symmetric", "bimodal for certain"], 0, "Most values are low and a tail stretches up: right skew."),
    avoid: "Do not use box plots for very small groups (under about 10 values) or bimodal data: the box hides two peaks. Show the points or a histogram instead.",
    xfer: "Take a numeric column you know (cycle time, order size). Draw its histogram and a box plot by group. Write two sentences: the typical value and the most important irregularity.",
    uc: { find: "The typical value, the spread, a skew or a second group, and readings that sit far from the rest.", decide: "Which summary to report (median vs mean), which group is inconsistent, and which readings to investigate before modelling.", next: "Investigate flagged points with the people who recorded them, then choose: fix, exclude with a note, or model separately.", s: "A box plot of fill levels by line shows line B has three times the spread of line A and one reading of 79 ml; the nozzle on B is recalibrated before any model is built." } });

  /* ---------- visualization: relationships ---------- */
  const sc = Array.from({ length: 40 }, () => { const x = +(20 + r() * 60).toFixed(1); return [x, +(0.04 * x + 0.8 + g() * 0.35).toFixed(2)]; });
  C({ id: "viz-rel", m: "m10", t: "Scatter plots and line charts: relationships and time", goal: "read direction, strength, shape and outliers in a scatter plot, and trend and seasonality in a line chart.", min: 8,
    pre: ["A scatter plot of ice-cream sales against drownings slopes upward. What is the most likely explanation?", ["A third factor (hot weather) drives both", "Ice cream causes drowning", "Drowning causes ice-cream sales", "The data must be wrong"], 0, "Correlation is not causation: temperature is a confounder that raises both."],
    idea: "A **scatter plot** puts one row per dot with two numeric columns on the axes. Read: direction (up or down), strength (tight band or cloud), shape (straight or curved), and dots that sit apart.\nA **line chart** joins values in time order. Read: level, **trend** (long rise or fall), **seasonality** (a pattern that repeats every week, month or year), and breaks (a step change after an event).\nA chart shows association, not cause. Before claiming 'X drives Y', ask what else changes with X.",
    fig: { type: "scatter", pts: sc, xl: "line speed (parts/min)", yl: "scrap %", title: "40 shifts: scrap rises with speed in a fairly tight straight band.", alt: "Scatter plot with an upward linear trend" },
    trace: "speed  scrap%\n  25    1.8\n  40    2.4\n  55    3.0\n  70    3.6\nslope ≈ (3.6 − 1.8) / (70 − 25) = 0.04 scrap points per extra part/min\nreading: +10 parts/min goes with about +0.4 points of scrap (an association; test it before calling it a cause)",
    code: `import numpy as np
speed = np.array([25, 32, 40, 47, 55, 63, 70])
scrap = np.array([1.8, 2.1, 2.4, 2.7, 3.0, 3.4, 3.6])
r = np.corrcoef(speed, scrap)[0, 1]
slope, intercept = np.polyfit(speed, scrap, 1)
print("correlation", round(r, 3))
print("slope", round(slope, 3), "per part/min")`,
    lines: [["np.corrcoef(a, b)[0, 1]", "Pearson correlation: −1 to 1, how close the dots are to a straight line"], ["np.polyfit(x, y, 1)", "fits a straight line; returns slope then intercept"]],
    ex: [mc("What does this scatter plot of 40 shifts support?", ["Faster lines go with more scrap, roughly linearly; test speed changes before claiming cause", "Speed has no relation to scrap", "Scrap causes the line to speed up", "The relationship is clearly curved"], 0, "The dots rise in a fairly tight straight band. That is an association; a designed test (run the same product at two speeds) is how you check cause.", "Look at direction, then at how tight the band is.", { type: "scatter", pts: sc, xl: "line speed (parts/min)", yl: "scrap %", title: "Same 40 shifts." }),
      mc("Weekly demand over two years shows a peak every December and a slow rise. Which forecasting baseline should you beat first?", ["Seasonal naive: same week last year", "The overall mean of all weeks", "Last week's value only", "A straight line through the data"], 0, "When a yearly pattern dominates, same-week-last-year captures it for free; any model must beat that.", "What repeats?", { type: "line", series: [{ pts: Array.from({ length: 104 }, (_, i) => [i, +(100 + i * 0.4 + 30 * Math.max(0, Math.cos((i - 50) / 52 * 2 * Math.PI)) ** 6 + g() * 4).toFixed(1)]) }], xl: "week", yl: "units", title: "Two years of weekly demand." }),
      code("Write slope_per_unit(x, y) that returns the least-squares slope of y on x (use np.polyfit), rounded to 3 decimals.", `import numpy as np

def slope_per_unit(x, y):
    pass
`, `import numpy as np

def slope_per_unit(x, y):
    slope, intercept = np.polyfit(x, y, 1)
    return round(float(slope), 3)
`, [["gives the slope on the speed and scrap example", "slope_per_unit([25, 32, 40, 47, 55, 63, 70], [1.8, 2.1, 2.4, 2.7, 3.0, 3.4, 3.6]) == 0.041"], ["gives a negative slope when y falls", "slope_per_unit([1, 2, 3, 4], [10, 8, 6, 4]) == -2.0"], ["matches the least-squares slope on fresh seeded data", "(lambda R: (lambda x: (lambda y: slope_per_unit(x, y) == round(float(__import__('numpy').polyfit(x, y, 1)[0]), 3))([3 * v + R.gauss(0, 2) for v in x]))([R.uniform(0, 10) for _ in range(30)]))(__import__('random').Random(5))"]],
        ["np.polyfit(x, y, 1) returns (slope, intercept).", "Convert with float(...) and round(..., 3)."])],
    rev: mc("A line chart of daily output shows a sudden permanent drop after a supplier change. This is best described as:", ["a level shift (structural break)", "seasonality", "random noise", "a trend"], 0, "A one-time step to a new level is a break; models fitted across it mix two regimes."),
    xfer: "Plot output against one input you suspect matters. Write the direction, strength and one alternative explanation (a confounder) you would need to rule out.",
    uc: { find: "Which inputs move with the outcome, how strongly, and repeating patterns over time.", decide: "Which driver to test in a controlled trial, and which baseline a forecast must beat.", next: "Quantify with correlation or a slope, then test the cause with an experiment or a fair comparison.", s: "A scatter of scrap against line speed suggests +0.4 scrap points per 10 parts/min; a two-speed trial on the same product confirms it before the speed limit is changed." } });

  /* ---------- EDA: missing data ---------- */
  C({ id: "ed-missing", m: "m09", t: "Missing data: why it is missing decides the fix", goal: "count missing values, ask why they are missing, and fill them inside groups without hiding the problem.", min: 9, lab: "missing",
    pre: ["A sensor stops logging when the temperature is above its range. If you drop those rows and average the rest, the mean temperature is…", ["too low", "too high", "correct", "unknown, but unbiased"], 0, "The missing values are the hottest ones, so the remaining average is biased low."],
    idea: "First count: how many values are missing in each column, and in which rows. Then ask **why**:\n**At random** (sensor dropouts unrelated to the value): dropping rows or filling with the median costs little.\n**Depends on other columns** (night shift logs less): fill within groups, for example the median per line.\n**Depends on the missing value itself** (sensor saturates when hot): no filling recovers it. Fix the source, or flag it and model the missingness.\nAlways keep a 0/1 'was missing' flag when you fill, so a model (and you) can see where data was invented.",
    ie: "Missing operator names on lots without inspection, or missing temperatures during shutdowns, are information, not noise. Ask the process owner before filling.",
    trace: "line  temp\nL1    71.0\nL1    NaN      <- fill with L1's median 71.5\nL1    72.0\nL2    80.0\nL2    NaN      <- fill with L2's median 81.0, not the overall 74\nL2    82.0\nflag column temp_missing = 0, 1, 0, 0, 1, 0",
    code: `import pandas as pd
df = pd.DataFrame({"line": ["L1", "L1", "L1", "L2", "L2", "L2"],
                   "temp": [71.0, None, 72.0, 80.0, None, 82.0]})
print(df.isna().sum())                       # missing per column
df["temp_missing"] = df["temp"].isna().astype(int)
df["temp"] = df["temp"].fillna(df.groupby("line")["temp"].transform("median"))
print(df)`,
    lines: [["df.isna().sum()", "number of missing values in each column"], ["groupby('line')['temp'].transform('median')", "a column of each row's own line median, same length as df"], ["fillna(...)", "replaces only the missing cells"]],
    ex: [mc("Night-shift lots are twice as likely to have no operator recorded. The missingness is:", ["related to another column (shift)", "completely at random", "caused by the missing value itself", "not worth checking"], 0, "It depends on an observed column (shift), so fill or analyse within shift and keep a flag.", "Does it depend on something you can see?"),
      code("Write fill_by_group(df, col, by) that returns a copy of df where missing values in col are filled with the median of col within each group of by, and adds a column col + '_missing' with 1 where the value was missing and 0 otherwise.", `import pandas as pd

def fill_by_group(df, col, by):
    out = df.copy()
    # add the flag first, then fill with the group median
    return out
`, `import pandas as pd

def fill_by_group(df, col, by):
    out = df.copy()
    out[col + "_missing"] = out[col].isna().astype(int)
    out[col] = out[col].fillna(out.groupby(by)[col].transform("median"))
    return out
`, [["fills each gap with its own group's median", "(lambda d: list(fill_by_group(d, 'temp', 'line')['temp']) == [71.0, 71.5, 72.0, 80.0, 81.0, 82.0])(__import__('pandas').DataFrame({'line': ['L1', 'L1', 'L1', 'L2', 'L2', 'L2'], 'temp': [71.0, None, 72.0, 80.0, None, 82.0]}))"], ["adds a 0/1 flag column", "(lambda d: list(fill_by_group(d, 'temp', 'line')['temp_missing']) == [0, 1, 0, 0, 1, 0])(__import__('pandas').DataFrame({'line': ['L1', 'L1', 'L1', 'L2', 'L2', 'L2'], 'temp': [71.0, None, 72.0, 80.0, None, 82.0]}))"], ["does not change the input DataFrame", "(lambda d: (fill_by_group(d, 'temp', 'line'), int(d['temp'].isna().sum()) == 2 and 'temp_missing' not in d.columns)[1])(__import__('pandas').DataFrame({'line': ['A', 'A', 'B'], 'temp': [1.0, None, None]}))"], ["works for other column names on a fresh table", "(lambda d: fill_by_group(d, 'kg', 'site')['kg'].tolist() == [2.0, 3.0, 4.0, 10.0, 10.0])(__import__('pandas').DataFrame({'site': ['x', 'x', 'x', 'y', 'y'], 'kg': [2.0, None, 4.0, 10.0, None]}))"]],
        ["Make the flag before filling: out[col].isna().astype(int).", "out.groupby(by)[col].transform('median') gives one median per row.", "out[col] = out[col].fillna(that_series)"]),
      mc("After filling 30% of a column with one median, its standard deviation will most likely…", ["shrink, because many identical values were added", "grow", "stay exactly the same", "become zero"], 0, "Filling with a constant piles values at one point and understates the true spread; keep the flag and report how much was filled.", "What happens to spread when many values are identical?")],
    avoid: "Do not fill the target column, and do not compute fill values on the whole dataset before splitting: fit the imputer inside the pipeline on training rows only.",
    xfer: "For a dataset you use, make a table: column, % missing, your best guess at why, and your chosen fix. Mark any column where the reason is 'the value itself'.",
    uc: { find: "Where data is absent and whether the gaps follow a pattern (by shift, line, value range).", decide: "Whether to drop, fill within groups, flag, or fix data collection at the source.", next: "Record the decision in the data-quality log, add the missing flag as a feature, and fit any imputer inside the modelling pipeline.", s: "Temperatures are missing only above 95 °C because the sensor saturates; instead of filling, the plant installs a wider-range sensor and the model uses a 'saturated' flag meanwhile." } });

  /* ---------- statistics: A/B decision ---------- */
  C({ id: "pr-ab", m: "m08", t: "A/B tests: effect size, interval and the decision", goal: "compute the difference between two proportions with a 95% confidence interval and turn it into a go / no-go / collect-more decision.", min: 10, lab: "clt",
    pre: ["A new nozzle shows 3.1% defects on 400 parts versus 4.0% for the old one on 400 parts. Is the new nozzle proven better?", ["Not yet: the difference could be noise at this sample size", "Yes: 3.1 is less than 4.0", "No: it is worse", "Yes, if the p-value is under 0.5"], 0, "With about 12 vs 16 defects, random variation of that size is common. You need an interval."],
    idea: "An **A/B test** randomly assigns units to the current version (A) and the change (B), so other factors balance out.\n**Effect size**: the difference you care about, here p_B − p_A in defect rate.\n**Standard error** of the difference: √(p_A(1−p_A)/n_A + p_B(1−p_B)/n_B).\n**95% interval**: difference ± 1.96 × SE.\nDecision rule: if the whole interval is below 0 (fewer defects), adopt B; if it includes 0, the data cannot tell, so decide whether more parts are worth testing; if it includes only differences too small to matter, stop and keep A.",
    trace: "old A: 16 defects / 400 = 0.0400\nnew B: 12 defects / 400 = 0.0300\ndiff = 0.0300 − 0.0400 = −0.0100\nSE = √(0.04·0.96/400 + 0.03·0.97/400) = √(0.000096 + 0.0000728) = 0.0130\n95% CI = −0.0100 ± 1.96 × 0.0130 = (−0.0355, +0.0155)\nincludes 0 → not proven; to halve the SE you need 4× the parts",
    code: `import math
def diff_ci(x_a, n_a, x_b, n_b, z=1.96):
    pa, pb = x_a / n_a, x_b / n_b
    se = math.sqrt(pa * (1 - pa) / n_a + pb * (1 - pb) / n_b)
    d = pb - pa
    return round(d, 4), round(d - z * se, 4), round(d + z * se, 4)

print(diff_ci(16, 400, 12, 400))     # (diff, low, high)
print(diff_ci(160, 4000, 120, 4000)) # same rates, 10x the parts`,
    lines: [["pb - pa", "effect size: negative means B has fewer defects"], ["math.sqrt(... + ...)", "standard error of a difference adds the two variances"], ["d ± z * se", "the 95% interval when z = 1.96"]],
    ex: [num("With 16/400 defects for A and 12/400 for B, what is the standard error of the difference? (4 decimals)", 0.013, 0.0003, "√(0.04×0.96/400 + 0.03×0.97/400) = 0.0130.", "Add the two variances p(1−p)/n, then take the square root."),
      code("Write decide(x_a, n_a, x_b, n_b) that returns 'adopt B' if the whole 95% interval of p_B − p_A is below 0, 'keep A' if the whole interval is above 0, and 'collect more' if it contains 0. Use z = 1.96.", `import math

def decide(x_a, n_a, x_b, n_b):
    return "collect more"
`, `import math

def decide(x_a, n_a, x_b, n_b):
    pa, pb = x_a / n_a, x_b / n_b
    se = math.sqrt(pa * (1 - pa) / n_a + pb * (1 - pb) / n_b)
    d = pb - pa
    lo, hi = d - 1.96 * se, d + 1.96 * se
    if hi < 0:
        return "adopt B"
    if lo > 0:
        return "keep A"
    return "collect more"
`, [["small test with overlapping rates: collect more", "decide(16, 400, 12, 400) == 'collect more'"], ["large test with a clear improvement: adopt B", "decide(160, 4000, 100, 4000) == 'adopt B'"], ["B clearly worse: keep A", "decide(50, 2000, 110, 2000) == 'keep A'"], ["agrees with the interval rule on fresh seeded counts", "(lambda R: all((lambda xa, xb, n: decide(xa, n, xb, n) == (lambda pa, pb: (lambda se, d: 'adopt B' if d + 1.96 * se < 0 else 'keep A' if d - 1.96 * se > 0 else 'collect more')(__import__('math').sqrt(pa * (1 - pa) / n + pb * (1 - pb) / n), pb - pa))(xa / n, xb / n))(R.randint(20, 120), R.randint(20, 120), 1500) for _ in range(25)))(__import__('random').Random(3))"]],
        ["Compute the difference d = pb − pa and its standard error se.", "lo, hi = d − 1.96·se, d + 1.96·se.", "hi < 0 → 'adopt B'; lo > 0 → 'keep A'; otherwise 'collect more'."]),
      mc("Why must parts be randomly assigned to A and B?", ["So that other factors (material lot, operator, time) are balanced and the difference can be attributed to the change", "To make the sample size larger", "Because the formula needs equal n", "Random assignment is optional if n is large"], 0, "Randomisation breaks the link between the treatment and hidden confounders.", "What else could differ between the two groups?")],
    rev: num("A: 40 defects in 1000. B: 25 in 1000. What is p_B − p_A? (3 decimals, negative means fewer defects for B)", -0.015, 0.0005, "0.025 − 0.040 = −0.015."),
    xfer: "Write the plan for a nozzle trial: unit of randomisation, metric, smallest difference worth acting on, and what you will do for each of the three outcomes.",
    uc: { find: "How big the effect of a change is, and how sure you can be from the data you have.", decide: "Adopt the change, keep the current process, or pay for more test units.", next: "If the interval is wide, compute how many units you need; if adopted, monitor the metric on a control chart.", s: "A new nozzle trial on 400 parts each gives an interval from −3.6 to +1.6 points: inconclusive, so the plant runs 1,600 more parts before buying 20 nozzles." } });

  /* ---------- unsupervised: scaling for distance ---------- */
  C({ id: "un-scale", m: "m24", t: "Distance needs scaling", goal: "see why unscaled columns dominate distances and standardise them before k-means, kNN or DBSCAN.", min: 7,
    pre: ["Machines are described by temperature (60–90 °C) and vibration (0.1–0.9 mm/s). In raw units, which column decides who is 'close'?", ["Temperature, because its numbers are bigger", "Vibration, because it matters more", "Both equally", "Neither"], 0, "Distance adds squared differences, so the column with the largest numeric range dominates regardless of importance."],
    idea: "Clustering and nearest-neighbour methods measure **distance**, usually √(Σ(difference²)). A column measured in thousands swamps one measured in tenths.\n**Standardise**: z = (value − mean) / sd for each column, so every column has mean 0 and sd 1 and contributes on a comparable scale.\nFit the mean and sd on training data only, then apply the same numbers to new rows (inside a Pipeline).\nScaling is a modelling choice: if one feature should matter more, weight it on purpose rather than by accident of units.",
    trace: "machine  temp  vib\nA        70    0.20\nB        71    0.80\nC        80    0.25\nraw distance A–B = √(1² + 0.6²) = 1.17    A–C = √(10² + 0.05²) = 10.0   → A looks like B\ntemp sd ≈ 4.5, vib sd ≈ 0.27 → z-scores\nscaled distance A–B ≈ 2.25   A–C ≈ 2.23   → vibration now counts",
    code: `import numpy as np
X = np.array([[70, 0.20], [71, 0.80], [80, 0.25]])
d = lambda a, b: round(float(np.sqrt(((a - b) ** 2).sum())), 2)
print("raw  A-B", d(X[0], X[1]), " A-C", d(X[0], X[2]))
Z = (X - X.mean(axis=0)) / X.std(axis=0)
print("scaled A-B", d(Z[0], Z[1]), " A-C", d(Z[0], Z[2]))`,
    lines: [["X.mean(axis=0)", "one mean per column"], ["(X - mean) / std", "z-scores: broadcasting applies each column's numbers"]],
    ex: [code("Write standardize(X) that takes a list of rows (lists of numbers) and returns a numpy array where every column has mean 0 and standard deviation 1 (use the population sd, numpy's default).", `import numpy as np

def standardize(X):
    X = np.asarray(X, dtype=float)
    return X
`, `import numpy as np

def standardize(X):
    X = np.asarray(X, dtype=float)
    return (X - X.mean(axis=0)) / X.std(axis=0)
`, [["every column has mean 0", "abs(standardize([[70, 0.2], [71, 0.8], [80, 0.25]]).mean(axis=0)).max() < 1e-9"], ["every column has sd 1", "abs(standardize([[70, 0.2], [71, 0.8], [80, 0.25]]).std(axis=0) - 1).max() < 1e-9"], ["works on a fresh seeded table with three columns", "(lambda R: (lambda X: abs(standardize(X) - (__import__('numpy').array(X) - __import__('numpy').array(X).mean(0)) / __import__('numpy').array(X).std(0)).max() < 1e-9)([[R.uniform(0, 1000), R.uniform(0, 1), R.uniform(-5, 5)] for _ in range(20)]))(__import__('random').Random(9))"]],
        ["Subtract X.mean(axis=0).", "Divide by X.std(axis=0)."]),
      mc("You standardise using the mean and sd of the whole dataset, then split into train and test. What is the problem?", ["Test rows influenced the scaling: a small leak that inflates the test score", "Nothing: scaling has no parameters", "The model can no longer be trained", "Standardised data cannot be split"], 0, "Fit the scaler on training rows only (a Pipeline does this for you).", "Where did the mean and sd come from?")],
    xfer: "Pick two columns with very different units from your data. Compute one distance raw and scaled, and write which column decided the raw result.",
    uc: { find: "Which columns would silently dominate any distance-based method.", decide: "Whether to standardise, use robust scaling, or weight a feature on purpose.", next: "Put the scaler in a Pipeline with the clustering or kNN model, then re-check clusters or neighbours.", s: "Machine clustering on raw units grouped machines only by temperature; after scaling, a group with high vibration at normal temperature appears and gets a bearing inspection." } });

  /* ---------- unsupervised: DBSCAN ---------- */
  C({ id: "un-dbscan", m: "m24", t: "DBSCAN: dense groups and noise points", goal: "explain core, border and noise points and count neighbours within eps by hand.", min: 8, ms: ["dbscan", "hdbscan"], lab: "cluster",
    pre: ["You do not know how many operating modes a compressor has, and some readings are glitches. Which method fits better?", ["DBSCAN, because it finds the number of groups and labels noise", "k-means with k = 3", "Linear regression", "A decision tree"], 0, "DBSCAN does not need k and leaves points in sparse regions unassigned."],
    idea: "DBSCAN grows clusters from dense spots. Two settings: **eps** (a radius) and **min_samples** (how many points within eps make a spot dense).\nA **core point** has at least min_samples points within eps (itself included). Points within eps of a core point join its cluster (border points). Points that are neither are **noise** (label −1).\nChoose eps from the 'k-distance plot': sort each point's distance to its k-th nearest neighbour and look for the knee. Scale features first.",
    trace: "points (1D): 1.0 1.2 1.4 5.0 5.1 9.0   eps = 0.5, min_samples = 3\n1.0: neighbours within 0.5 → 1.0, 1.2, 1.4 → 3 → core\n1.2: 1.0, 1.2, 1.4 → core      1.4: core\n5.0: 5.0, 5.1 → 2 → not core;  5.1: not core; neither is within eps of a core → noise\n9.0: alone → noise\nlabels: 0 0 0 −1 −1 −1",
    code: `import numpy as np
from sklearn.cluster import DBSCAN
X = np.array([[1.0], [1.2], [1.4], [5.0], [5.1], [9.0]])
labels = DBSCAN(eps=0.5, min_samples=3).fit_predict(X)
print(labels)
print("noise points:", int((labels == -1).sum()))`,
    lines: [["DBSCAN(eps=0.5, min_samples=3)", "radius and density threshold"], ["fit_predict(X)", "cluster labels; −1 means noise"]],
    ex: [code("Write core_points(xs, eps, min_samples) for a list of 1-D values. Return the list of values that are core points: at least min_samples values (counting the point itself) lie within distance eps (inclusive).", `def core_points(xs, eps, min_samples):
    return []
`, `def core_points(xs, eps, min_samples):
    return [x for x in xs if sum(1 for y in xs if abs(x - y) <= eps) >= min_samples]
`, [["finds the dense run in the example", "core_points([1.0, 1.2, 1.4, 5.0, 5.1, 9.0], 0.5, 3) == [1.0, 1.2, 1.4]"], ["a pair becomes core when min_samples is 2", "core_points([1.0, 1.2, 1.4, 5.0, 5.1, 9.0], 0.5, 2) == [1.0, 1.2, 1.4, 5.0, 5.1]"], ["matches the definition on a fresh seeded sample", "(lambda R: (lambda xs: core_points(xs, 0.3, 4) == [x for x in xs if sum(1 for y in xs if abs(x - y) <= 0.3) >= 4])([round(R.uniform(0, 6), 2) for _ in range(40)]))(__import__('random').Random(21))"]],
        ["For each x, count the values y with abs(x - y) <= eps.", "Keep x if that count is at least min_samples."]),
      mc("Doubling eps (with min_samples fixed) usually makes…", ["fewer noise points and clusters that merge", "more noise points", "exactly twice as many clusters", "no change"], 0, "A bigger radius makes more points dense and connects neighbouring groups.", "What does a larger radius do to neighbour counts?")],
    xfer: "Scale two sensor columns, run DBSCAN with three eps values, and report the number of clusters and noise share for each. Which eps would you show an engineer and why?",
    uc: { find: "Operating modes of any shape and readings that belong to no mode.", decide: "Which readings to review as possible faults and how many distinct modes to monitor separately.", next: "Pick eps from a k-distance plot, review the noise points with an engineer, then set alerts per mode.", s: "DBSCAN on compressor power and pressure finds three modes (idle, normal, high load) and 14 noise readings; 9 of them line up with a leaking valve." } });

  /* ---------- anomaly: thresholds from capacity ---------- */
  C({ id: "un-thresh", m: "m25", t: "Anomaly scores to alerts: thresholds from capacity", goal: "turn anomaly scores into a fixed number of alerts per day and measure how many were real.", min: 8, ms: ["iforest", "lof"], lab: "anomaly",
    pre: ["An Isolation Forest scores 2,000 batches. The lab can test 20 a day. How should you set the alert threshold?", ["Flag the 20 highest scores", "Flag everything above the average score", "Use the default threshold the library prints", "Flag scores above 0.5"], 0, "With no labels, capacity is the most defensible rule: send the top-k to inspection, then learn from what they find."],
    idea: "Unsupervised detectors give a **score**, not a decision. Turn it into alerts with a rule people can run:\n**Top-k by capacity**: flag the k highest scores per day, where k is what the team can investigate.\n**Fixed threshold from a reference period**: choose the score exceeded by only 1% of known-good data.\nAfter a few weeks, record which alerts were real (**precision at k**) and adjust k or the features.",
    trace: "scores: 0.91 0.40 0.77 0.95 0.30 0.62   capacity k = 2\nsorted descending: 0.95 (batch 4), 0.91 (batch 1), 0.77, ...\nflag batches 4 and 1 → threshold = 0.91\nlab finds batch 4 contaminated, batch 1 fine → precision at 2 = 1/2 = 0.5",
    code: `import numpy as np
scores = np.array([0.91, 0.40, 0.77, 0.95, 0.30, 0.62])
k = 2
top = np.argsort(scores)[::-1][:k]
print("flag batches (0-based):", sorted(top.tolist()))
print("threshold:", scores[top].min())`,
    lines: [["np.argsort(scores)[::-1][:k]", "indexes of the k largest scores"], ["scores[top].min()", "the lowest score that still gets an alert"]],
    ex: [code("Write precision_at_k(scores, is_fault, k): flag the k highest scores and return the share of flagged items whose is_fault value is 1. Ties do not occur in the tests.", `def precision_at_k(scores, is_fault, k):
    return 0.0
`, `def precision_at_k(scores, is_fault, k):
    order = sorted(range(len(scores)), key=lambda i: scores[i], reverse=True)[:k]
    return sum(is_fault[i] for i in order) / k
`, [["two alerts, one real", "precision_at_k([0.91, 0.40, 0.77, 0.95, 0.30, 0.62], [0, 0, 1, 1, 0, 0], 2) == 0.5"], ["three alerts, all real", "precision_at_k([0.9, 0.8, 0.7, 0.1], [1, 1, 1, 0], 3) == 1.0"], ["matches the definition on fresh seeded data", "(lambda R: (lambda s, y: precision_at_k(s, y, 7) == sum(y[i] for i in sorted(range(len(s)), key=lambda i: s[i], reverse=True)[:7]) / 7)([R.random() for _ in range(50)], [R.randint(0, 1) for _ in range(50)]))(__import__('random').Random(8))"]],
        ["Sort the indexes by score, highest first, and keep the first k.", "Sum is_fault at those indexes and divide by k."]),
      mc("Your top-20 alerts have precision 0.15 for a month. What is the most useful next step?", ["Review the false alerts with engineers to find which features mislead the detector", "Raise k to 200", "Stop monitoring", "Report 85% accuracy"], 0, "False alerts show which normal behaviour the detector does not understand (e.g. start-ups); add that context as features or exclusions.", "What would you learn from the wrong alerts?")],
    xfer: "Write the alert rule for a detector at your work: score, k per day, who investigates, and how outcomes are recorded.",
    uc: { find: "The cases most unlike normal operation, ranked.", decide: "Which batches or machines to inspect within the team's capacity.", next: "Record each alert's outcome, track precision at k weekly, and refine features to cut false alerts.", s: "The quality lab can test 20 batches a day; top-20 alerts from an Isolation Forest find 6 contaminated batches in the first week, versus 1 from random sampling." } });

  /* ---------- forecasting: lag and rolling features ---------- */
  C({ id: "ts-lag", m: "m26", t: "Lag and rolling features without peeking", goal: "build lag and rolling-mean features with shift so every feature uses only the past.", min: 9, ms: ["tree-fc"],
    pre: ["To predict today's demand you add a 3-day rolling mean that includes today. What is wrong?", ["It uses today's demand to predict today's demand: leakage", "Nothing, rolling means are always safe", "It is too smooth", "Rolling means only work with ARIMA"], 0, "At forecast time today's value is unknown. Shift by one day first."],
    idea: "Any regression model can forecast if each row holds only what was known **before** the target time.\n**Lag feature**: `y.shift(1)` is yesterday's value on today's row; `shift(7)` is last week's.\n**Rolling feature**: `y.shift(1).rolling(3).mean()` is the mean of the three days before today. Without the shift, today's value leaks in.\nThe first rows have NaN lags: drop them. Then split by time (train on early dates, test on later ones), never randomly.",
    trace: "day  y    lag1  roll3 (shift then mean)\n1    10   NaN   NaN\n2    12   10    NaN\n3    11   12    NaN\n4    15   11    11.0   = mean(10, 12, 11)\n5    14   15    12.67  = mean(12, 11, 15)\nwrong roll3 on day 4 = mean(12, 11, 15) includes day 4's own 15",
    code: `import pandas as pd
y = pd.Series([10, 12, 11, 15, 14, 13, 16], name="demand")
X = pd.DataFrame({"lag1": y.shift(1),
                  "lag2": y.shift(2),
                  "roll3": y.shift(1).rolling(3).mean()})
print(pd.concat([y, X], axis=1))`,
    lines: [["y.shift(1)", "moves values down one row: each row sees the previous day"], ["y.shift(1).rolling(3).mean()", "average of the 3 days before the row, never the row itself"]],
    ex: [bug("This feature builder leaks the current value into roll3. Fix it so roll3 is the mean of the three previous values only.", `import pandas as pd

def make_features(y):
    y = pd.Series(y, dtype=float)
    return pd.DataFrame({"lag1": y.shift(1), "roll3": y.rolling(3).mean()})
`, `import pandas as pd

def make_features(y):
    y = pd.Series(y, dtype=float)
    return pd.DataFrame({"lag1": y.shift(1), "roll3": y.shift(1).rolling(3).mean()})
`, [["roll3 on row 4 is the mean of rows 1 to 3", "round(make_features([10, 12, 11, 15, 14])['roll3'][3], 4) == 11.0"], ["lag1 is unchanged", "make_features([10, 12, 11, 15, 14])['lag1'].tolist()[1:] == [10.0, 12.0, 11.0, 15.0]"], ["no row's roll3 depends on its own value (fresh seeded series)", "(lambda R: (lambda y: (lambda a, b: all((abs(p - q) < 1e-9) or (p != p and q != q) for p, q in zip(a, b)))(make_features(y)['roll3'].tolist(), make_features(y[:-1] + [y[-1] + 1000])['roll3'].tolist()))([R.uniform(0, 50) for _ in range(30)]))(__import__('random').Random(4))"]],
        ["The rolling window must start from the previous row.", "Apply .shift(1) before .rolling(3)."]),
      ord("Put the steps for a leakage-safe forecasting table in order.", ["Sort rows by time", "Create lag and rolling features with shift", "Drop rows with missing lags", "Split by date: earlier rows train, later rows test", "Fit the model on train and evaluate on test"], "Order matters: features need the sorted past; the split must come after features exist but must be by time.")],
    avoid: "Do not use features whose future value you will not know at forecast time (actual temperature next week, future promotions not yet planned).",
    xfer: "For a daily series you know, list three lag or rolling features and, for each, the latest date it uses when you forecast tomorrow.",
    uc: { find: "How recent history (yesterday, last week, the recent average) predicts the next value.", decide: "Which features a forecasting model may safely use, and the horizon they support.", next: "Backtest walk-forward against seasonal naive; keep only features available at forecast time.", s: "A demand model with lag7 and a shifted 28-day rolling mean beats same-week-last-year by 18% MAE in a 12-week backtest, and is adopted for weekly planning." } });

  /* ---------- forecasting: seasonal naive and MASE ---------- */
  C({ id: "ts-snaive", m: "m26", t: "Seasonal naive baseline and MASE", goal: "compute a seasonal naive forecast, its MAE, and a scaled error (MASE) that says whether a model beats it.", min: 8, ms: ["naive-fc"], lab: "forecast",
    pre: ["A model's weekly forecast MAE is 40 units. Is that good?", ["You cannot tell until you compare with a naive baseline on the same weeks", "Yes, 40 is small", "No, it should be 0", "Only if R² is above 0.9"], 0, "Error has no meaning without a reference: 40 is excellent if same-week-last-year scores 80, poor if it scores 25."],
    idea: "**Seasonal naive**: the forecast for time t is the actual value one season earlier, y[t − m] (m = 7 for daily data with a weekly cycle, 52 for weekly data with a yearly cycle).\nIt captures seasonality for free, so it is the honest baseline.\n**MASE** = model MAE / seasonal-naive MAE. Below 1: the model beats the baseline. Above 1: use the baseline.",
    trace: "m = 4, y = 10 20 30 40 | 12 22 29 41\nseasonal naive for t = 5..8: 10 20 30 40\nerrors: |12−10| |22−20| |29−30| |41−40| = 2 2 1 1 → MAE = 1.5\nmodel forecasts 11 21 30 40 → errors 1 1 1 1 → MAE = 1.0\nMASE = 1.0 / 1.5 = 0.67 → the model beats the baseline",
    code: `y = [10, 20, 30, 40, 12, 22, 29, 41]
m = 4
fc = y[:-m]                     # value one season earlier
actual = y[m:]
mae = sum(abs(a - f) for a, f in zip(actual, fc)) / len(actual)
print("seasonal naive forecasts:", fc)
print("MAE:", mae)`,
    lines: [["y[:-m]", "every value except the last season: the forecast for one season later"], ["y[m:]", "the actual values those forecasts are compared with"]],
    ex: [code("Write snaive_mae(y, m) that returns the mean absolute error of the seasonal naive forecast y[t − m] over t = m … len(y) − 1.", `def snaive_mae(y, m):
    return 0.0
`, `def snaive_mae(y, m):
    errs = [abs(y[t] - y[t - m]) for t in range(m, len(y))]
    return sum(errs) / len(errs)
`, [["matches the worked example", "snaive_mae([10, 20, 30, 40, 12, 22, 29, 41], 4) == 1.5"], ["with m = 1 it is the plain naive forecast", "snaive_mae([5, 7, 4, 4], 1) == (2 + 3 + 0) / 3"], ["matches the definition on a fresh seeded series", "(lambda R: (lambda y: abs(snaive_mae(y, 7) - sum(abs(y[t] - y[t - 7]) for t in range(7, len(y))) / (len(y) - 7)) < 1e-9)([R.uniform(50, 150) for _ in range(60)]))(__import__('random').Random(2))"]],
        ["Loop t from m to len(y) − 1.", "Error at t is abs(y[t] − y[t − m]); average them."]),
      num("A model's MAE is 30 and the seasonal naive MAE on the same weeks is 24. What is the MASE? (2 decimals)", 1.25, 0.005, "30 / 24 = 1.25 > 1: the model is worse than copying last season. Keep the baseline or improve the model.", "Divide the model's MAE by the baseline's.")],
    xfer: "Compute seasonal naive MAE for a series you have, with the season length you believe in. Then try the wrong season length and see how much worse it gets.",
    uc: { find: "How much error a free, seasonality-aware forecast already achieves.", decide: "Whether a forecasting model is worth deploying (MASE below 1) or the baseline is good enough.", next: "Report MASE in every backtest table; if a model cannot beat 1, improve features or keep the baseline.", s: "A complex weekly demand model has MASE 1.08 against same-week-last-year; the planners keep the baseline and spend the effort on promotion data instead." } });

  /* ---------- trees: Gini split ---------- */
  C({ id: "tr-gini", m: "m21", t: "How a tree chooses a split: Gini impurity", goal: "compute Gini impurity and the weighted Gini of a split, and find the best threshold on one feature.", min: 9, ms: ["tree"], lab: "split3",
    pre: ["A node holds 10 parts: 5 failed and 5 fine. Another holds 10 parts, all fine. Which node is purer?", ["The all-fine node", "The 5/5 node", "They are equally pure", "Purity depends on the feature"], 0, "A node with one class only is perfectly pure (Gini 0); a 50/50 node is the most mixed (Gini 0.5)."],
    idea: "**Gini impurity** of a node with class shares p₁, p₂, … is 1 − Σ pᵢ². For two classes with share p of failures: 1 − p² − (1 − p)².\nA split sends rows left (x ≤ t) or right (x > t). Its quality is the **weighted Gini**: (n_left × Gini_left + n_right × Gini_right) / n.\nThe tree tries every midpoint between sorted values and keeps the t with the smallest weighted Gini, then repeats inside each side.",
    trace: "vibration: 1 2 3 6 7 8      failed: 0 0 0 1 1 0\ntry t = 4.5: left 1,2,3 → 0/3 failed → Gini 0\n             right 6,7,8 → 2/3 failed → 1 − (2/3)² − (1/3)² = 0.444\nweighted = (3·0 + 3·0.444) / 6 = 0.222\ntry t = 7.5: left 5 rows 2/5 failed → 0.48; right 1 row → 0 → weighted 0.40\nbest so far: t = 4.5",
    code: `def gini(labels):
    if not labels:
        return 0.0
    p = sum(labels) / len(labels)
    return 1 - p ** 2 - (1 - p) ** 2

x = [1, 2, 3, 6, 7, 8]; y = [0, 0, 0, 1, 1, 0]
for t in [2.5, 4.5, 6.5, 7.5]:
    L = [b for a, b in zip(x, y) if a <= t]; R = [b for a, b in zip(x, y) if a > t]
    w = (len(L) * gini(L) + len(R) * gini(R)) / len(y)
    print(t, round(w, 3))`,
    lines: [["1 - p ** 2 - (1 - p) ** 2", "Gini for two classes"], ["(len(L) * gini(L) + len(R) * gini(R)) / len(y)", "weighted by how many rows each side holds"]],
    ex: [num("A node has 3 failed and 1 fine part. What is its Gini impurity? (3 decimals)", 0.375, 0.001, "p = 0.75 → 1 − 0.5625 − 0.0625 = 0.375.", "p = 3/4; compute 1 − p² − (1 − p)²."),
      code("Write best_split(x, y) for one numeric feature x and 0/1 labels y. Try every midpoint between consecutive distinct sorted x values and return the threshold with the lowest weighted Gini (if two tie, return the smaller threshold).", `def best_split(x, y):
    return None
`, `def best_split(x, y):
    def gini(ls):
        if not ls:
            return 0.0
        p = sum(ls) / len(ls)
        return 1 - p ** 2 - (1 - p) ** 2
    xs = sorted(set(x))
    best, best_t = None, None
    for a, b in zip(xs, xs[1:]):
        t = (a + b) / 2
        L = [yy for xx, yy in zip(x, y) if xx <= t]
        R = [yy for xx, yy in zip(x, y) if xx > t]
        w = (len(L) * gini(L) + len(R) * gini(R)) / len(y)
        if best is None or w < best - 1e-12:
            best, best_t = w, t
    return best_t
`, [["finds 4.5 in the worked example", "best_split([1, 2, 3, 6, 7, 8], [0, 0, 0, 1, 1, 0]) == 4.5"], ["works when x is not sorted", "best_split([8, 1, 7, 2, 6, 3], [1, 0, 1, 0, 1, 0]) == 4.5"], ["agrees with an exhaustive search on a fresh seeded sample", "(lambda R: (lambda x, y: (lambda g: best_split(x, y) == min(((a + b) / 2 for a, b in zip(sorted(set(x)), sorted(set(x))[1:])), key=lambda t: (round((sum(1 for v in x if v <= t) * g([q for v, q in zip(x, y) if v <= t]) + sum(1 for v in x if v > t) * g([q for v, q in zip(x, y) if v > t])) / len(y), 12), t)))(lambda ls: 0.0 if not ls else 1 - (sum(ls) / len(ls)) ** 2 - (1 - sum(ls) / len(ls)) ** 2))([round(R.uniform(0, 10), 1) for _ in range(30)], [1 if R.random() < 0.3 else 0 for _ in range(30)]))(__import__('random').Random(17))"]],
        ["Sort the distinct x values and take midpoints between neighbours.", "For each t, split y into left (x ≤ t) and right, and compute the weighted Gini.", "Keep the smallest; use a strict < so the first (smaller) threshold wins ties."])],
    xfer: "Take a small table with one numeric input and a yes/no outcome from your work. Compute the best split by hand for two thresholds, then check with DecisionTreeClassifier(max_depth=1).",
    uc: { find: "The single threshold on one input that best separates good from bad outcomes.", decide: "A simple operating rule (inspect when vibration > 4.5) and which input a tree will use first.", next: "Validate the rule on held-out data, then let a tree or forest combine several such splits.", s: "A depth-1 tree on vibration finds 4.5 mm/s separates failing bearings best; maintenance uses it as an interim alarm while a fuller model is built." } });

  /* ---------- evaluation: cost-based threshold ---------- */
  C({ id: "ev-cost", m: "m23", t: "Choosing a threshold from costs and capacity", goal: "pick the probability threshold that minimises expected cost, optionally within an alert limit.", min: 10, ms: ["logreg", "rf"], lab: "cmcost",
    pre: ["A missed pump failure costs $20,000; an unnecessary inspection costs $500. The default threshold is 0.5. Should the threshold go up or down?", ["Down: accept more false alarms to miss fewer failures", "Up: fewer alarms are always better", "Stay at 0.5", "Thresholds do not affect cost"], 0, "Misses are 40× more expensive, so lowering the threshold to catch more failures usually pays."],
    idea: "A classifier gives a probability; a **threshold** turns it into action. Each threshold gives a confusion matrix, and costs turn it into money:\ncost = FN × cost_FN + FP × cost_FP (+ TP × cost of the intervention, if relevant).\nTry every threshold on **validation** data, keep the cheapest, and report its cost on the test set once.\nIf the team can only handle k alerts, keep only thresholds that produce at most k alerts.\nWith well-calibrated probabilities the cost-optimal threshold is about cost_FP / (cost_FP + cost_FN).",
    trace: "probabilities: 0.9 0.7 0.4 0.3 0.2   actual: 1 0 1 0 0   cost_FN = 10, cost_FP = 1\nt = 0.5 → flag 0.9, 0.7 → TP 1, FP 1, FN 1 → cost 1·10 + 1·1 = 11\nt = 0.35 → flag 0.9, 0.7, 0.4 → TP 2, FP 1, FN 0 → cost 1\nt = 0.25 → flag four → TP 2, FP 2 → cost 2\nbest: t = 0.35",
    code: `p = [0.9, 0.7, 0.4, 0.3, 0.2]; y = [1, 0, 1, 0, 0]
c_fn, c_fp = 10, 1
for t in [0.5, 0.35, 0.25]:
    fn = sum(1 for pi, yi in zip(p, y) if pi < t and yi == 1)
    fp = sum(1 for pi, yi in zip(p, y) if pi >= t and yi == 0)
    print(t, "cost", fn * c_fn + fp * c_fp)`,
    lines: [["pi < t and yi == 1", "a real failure not flagged: false negative"], ["pi >= t and yi == 0", "an alarm on a healthy unit: false positive"]],
    ex: [code("Write best_threshold(p, y, c_fn, c_fp, thresholds) that returns the threshold from the list with the lowest total cost FN·c_fn + FP·c_fp (flag when p ≥ t). If two tie, return the one that appears first in the list.", `def best_threshold(p, y, c_fn, c_fp, thresholds):
    return 0.5
`, `def best_threshold(p, y, c_fn, c_fp, thresholds):
    def cost(t):
        fn = sum(1 for a, b in zip(p, y) if a < t and b == 1)
        fp = sum(1 for a, b in zip(p, y) if a >= t and b == 0)
        return fn * c_fn + fp * c_fp
    best = thresholds[0]
    for t in thresholds[1:]:
        if cost(t) < cost(best):
            best = t
    return best
`, [["picks 0.35 in the worked example", "best_threshold([0.9, 0.7, 0.4, 0.3, 0.2], [1, 0, 1, 0, 0], 10, 1, [0.5, 0.35, 0.25]) == 0.35"], ["picks a high threshold when false alarms are expensive", "best_threshold([0.9, 0.7, 0.4, 0.3, 0.2], [1, 0, 1, 0, 0], 1, 10, [0.5, 0.35, 0.25, 0.8]) == 0.8"], ["matches an exhaustive cost search on fresh seeded data", "(lambda R: (lambda p, y, ts: best_threshold(p, y, 15, 2, ts) == min(ts, key=lambda t: (sum(15 for a, b in zip(p, y) if a < t and b == 1) + sum(2 for a, b in zip(p, y) if a >= t and b == 0), ts.index(t))))([R.random() for _ in range(80)], [R.randint(0, 1) for _ in range(80)], [round(0.05 * i, 2) for i in range(1, 20)]))(__import__('random').Random(12))"]],
        ["Write a helper cost(t) that counts FN and FP for one threshold.", "Loop over thresholds and keep the one with the lowest cost; use < so the first wins ties."]),
      num("With calibrated probabilities, cost_FN = $20,000 and cost_FP = $500, what threshold does the rule cost_FP / (cost_FP + cost_FN) give? (3 decimals)", 0.024, 0.001, "500 / 20,500 = 0.0244: flag any pump with more than about a 2.4% failure probability.", "Plug the costs into cost_FP / (cost_FP + cost_FN)."),
      mc("Where should you choose the threshold?", ["On validation data (or cross-validated predictions), then report test cost once", "On the test set, to get the best number", "On training data predictions", "It does not matter"], 0, "Choosing on the test set makes the reported cost optimistic: the threshold is a tuned setting like any hyperparameter.", "Which data is supposed to stay untouched?")],
    xfer: "For a yes/no decision at work, write down the cost of a miss, the cost of a false alarm and the alert capacity. Compute the rule-of-thumb threshold.",
    uc: { find: "The operating point where the model's mistakes cost the least, given real costs and capacity.", decide: "How many alerts to raise and at what probability, in money terms the business accepts.", next: "Confirm the cost ratio with the owner, fix the threshold on validation data, and track realised cost monthly.", s: "With a miss at $20,000 and an inspection at $500, the threshold drops from 0.5 to 0.08; projected annual cost falls by $310,000 within the team's 30 inspections a week." } });

  /* ---------- SQL: LEFT JOIN and zero counts ---------- */
  C({ id: "sql-left", m: "m27", t: "LEFT JOIN, NULLs and counting zeros", goal: "keep rows with no match using LEFT JOIN and count them correctly as zero.", min: 8, lang: "sql", db: "plant", lab: "sqljoin",
    pre: ["You join lines to lots with an inner JOIN and GROUP BY line. A line that produced nothing this week will…", ["disappear from the result", "show 0", "show NULL", "cause an error"], 0, "An inner join keeps only matching pairs, so a line with no lots has no row to group."],
    idea: "`LEFT JOIN` keeps **every row of the left table**; where the right table has no match, its columns are NULL.\nTo count matches per left row, count a right-table column: `COUNT(o.lot)` skips NULLs and gives 0. `COUNT(*)` counts the NULL row and gives 1, which is wrong.\nSums of no rows are NULL: wrap with `COALESCE(SUM(o.units), 0)` to show 0.\nAfter any join, compare row counts with what you expect; unexpected growth means duplicate keys.",
    trace: "lines: L1, L2, L3        lots: L1 ×4, L2 ×4, L3 ×0\nINNER JOIN → 8 rows (L3 gone)\nLEFT JOIN  → 9 rows (L3 with NULL lot)\nGROUP BY name, COUNT(o.lot) → L1 4, L2 4, L3 0\nCOUNT(*) would give L3 1",
    code: `SELECT l.name,
       COUNT(o.lot)              AS lots,
       COALESCE(SUM(o.units), 0) AS units
FROM lines l
LEFT JOIN lots o ON o.line_id = l.id
GROUP BY l.name
ORDER BY l.name;`,
    lines: [["LEFT JOIN lots o ON o.line_id = l.id", "every line survives, matched to its lots if any"], ["COUNT(o.lot)", "counts only real lots, so a line with none gets 0"], ["COALESCE(x, 0)", "replaces NULL with 0"]],
    ex: [sql("Return every line's name and its number of lots as n, including lines with no lots (n = 0). Order by name.", "plant", `SELECT l.name, COUNT(*) AS n
FROM lines l
JOIN lots o ON o.line_id = l.id
GROUP BY l.name
ORDER BY l.name;`, `SELECT l.name, COUNT(o.lot) AS n
FROM lines l
LEFT JOIN lots o ON o.line_id = l.id
GROUP BY l.name
ORDER BY l.name;`, ["An inner JOIN drops lines without lots. Which join keeps them?", "Use LEFT JOIN, and count a column from lots, not *."], true),
      sql("Return each line's name and total scrap as scrap, showing 0 (not NULL) for lines with no lots. Order by scrap descending, then name.", "plant", `SELECT l.name, SUM(o.scrap) AS scrap
FROM lines l
LEFT JOIN lots o ON o.line_id = l.id
GROUP BY l.name
ORDER BY scrap DESC, l.name;`, `SELECT l.name, COALESCE(SUM(o.scrap), 0) AS scrap
FROM lines l
LEFT JOIN lots o ON o.line_id = l.id
GROUP BY l.name
ORDER BY scrap DESC, l.name;`, ["SUM over no rows is NULL.", "Wrap it: COALESCE(SUM(o.scrap), 0)."], true),
      mc("After joining orders (10,000 rows) to customers, you get 10,450 rows. The most likely cause is…", ["some customer ids appear more than once in the customers table", "LEFT JOIN always adds rows", "NULL values", "the ORDER BY clause"], 0, "Each duplicate key multiplies matching rows. Check uniqueness of the join key before joining.", "When does one order match two customer rows?")],
    xfer: "Write a query on your own data that lists every product with its number of orders last month, including products with none. Check the row count against the product table.",
    uc: { find: "Entities with no activity (idle lines, unsold products, machines without work orders) as well as the active ones.", decide: "Which idle assets to investigate or reallocate, with complete counts in KPI reports.", next: "Check row counts after every join, then load the result into pandas for charts or models.", s: "A LEFT JOIN of machines to work orders shows 6 machines with zero orders in a quarter; two are missing from the CMMS, four are genuinely idle and are moved to another line." } });

  /* ---------- industrial: predictive maintenance framing ---------- */
  C({ id: "ie-pdm", m: "m28", t: "Predictive maintenance: from sensor data to a work order", goal: "frame a predictive maintenance problem end to end and estimate whether it pays.", min: 10, ms: ["gbc", "survival", "iforest"],
    pre: ["You have vibration readings for 60 pumps and 9 recorded failures. What should one row of the training table be?", ["One pump on one day, with features from the days before and a label 'fails within 14 days'", "One pump, with its average vibration", "One sensor reading", "One failure"], 0, "Predictions are made per pump per day, so that is the observation; the label looks forward, the features look back."],
    idea: "Predictive maintenance (PdM) chooses **when** to service each machine from data. Frame it in five decisions:\n1. **Unit and time**: one row = machine × day.\n2. **Label**: fails within the next H days (H = lead time you need to act).\n3. **Features**: only from before that day: lags, rolling means, hours since service.\n4. **Split**: by time or by machine, never random rows.\n5. **Action and cost**: an alert triggers an inspection; compare cost of inspections plus missed failures with your current policy.\nAlternatives: survival models (time to failure), anomaly detection (no failure labels).",
    trace: "current policy: fix on failure, 9 failures/year × $18,000 = $162,000\nmodel at chosen threshold: catches 6 of 9, 40 inspections × $400 = $16,000\nremaining failures 3 × $18,000 = $54,000; prevented failures cost a planned repair 6 × $3,000 = $18,000\nnew total = 16,000 + 54,000 + 18,000 = $88,000 → saves $74,000/year",
    code: `def annual_cost(failures, caught, inspections, c_fail, c_insp, c_planned):
    missed = failures - caught
    return missed * c_fail + caught * c_planned + inspections * c_insp

before = annual_cost(9, 0, 0, 18000, 400, 3000)
after = annual_cost(9, 6, 40, 18000, 400, 3000)
print("before", before, "after", after, "saving", before - after)`,
    lines: [["missed * c_fail", "failures the model did not catch still cost a breakdown"], ["caught * c_planned", "caught ones still need a (cheaper) planned repair"], ["inspections * c_insp", "every alert costs an inspection, real or not"]],
    ex: [ord("Put the PdM project steps in order.", ["Agree the action and lead time with maintenance", "Define one row as machine × day and the label 'fails within H days'", "Build features from the past only", "Split by time or by machine", "Choose the alert threshold from costs and capacity", "Monitor alerts and outcomes after go-live"], "Start from the decision and lead time; they define the label. Monitoring closes the loop."),
      code("Write saving(failures, caught, inspections, c_fail, c_insp, c_planned) that returns the yearly saving of the model policy compared with fixing on failure (where all failures cost c_fail and there are no inspections).", `def saving(failures, caught, inspections, c_fail, c_insp, c_planned):
    return 0
`, `def saving(failures, caught, inspections, c_fail, c_insp, c_planned):
    before = failures * c_fail
    after = (failures - caught) * c_fail + caught * c_planned + inspections * c_insp
    return before - after
`, [["matches the worked example", "saving(9, 6, 40, 18000, 400, 3000) == 74000"], ["is negative when too many inspections are raised", "saving(9, 1, 500, 18000, 400, 3000) < 0"], ["matches the cost formula on fresh seeded inputs", "(lambda R: all((lambda f, c, i: saving(f, c, i, 18000, 400, 3000) == f * 18000 - ((f - c) * 18000 + c * 3000 + i * 400))(R.randint(5, 30), R.randint(0, 5), R.randint(0, 200)) for _ in range(20)))(__import__('random').Random(6))"]],
        ["before = failures × c_fail.", "after = missed × c_fail + caught × c_planned + inspections × c_insp, with missed = failures − caught."]),
      mc("You randomly split machine-days into train and test and get recall 0.95. Why is this suspicious?", ["Days from the same machine and period sit on both sides, so the model recognises the machine, not the warning signs", "Random splits always underestimate", "Recall cannot be that high for any model", "The label is wrong"], 0, "Neighbouring days are nearly identical; split by time or by machine to mimic predicting the future or a new machine.", "What do neighbouring rows from the same pump share?")],
    avoid: "Do not label with information recorded after the failure (repair codes, parts used) or use features that are only filled in when a technician already suspects a problem.",
    xfer: "Sketch a PdM framing for one asset type you know: row, label horizon, three features, split, the action an alert triggers, and the numbers needed for the cost case.",
    uc: { find: "Which machines are likely to fail soon and how much a model-driven policy could save.", decide: "Whether to fund a PdM pilot and at what alert threshold to run it.", next: "Pilot on a few machines with the cost case agreed, log every alert's outcome, and compare realised cost with fix-on-failure.", s: "A pump PdM pilot catches 6 of 9 failures with 40 inspections; realised saving $74,000 per year justifies extending it to the compressors." } });

  /* ---------- connect new labs to existing concept lessons where they have none ---------- */
  const link = (id, labId) => { const c = D.concepts.find(x => x.id === id); if (c && !c.lab && D.labs && (typeof window === "undefined" || D.labs[labId])) c.lab = labId; };
  [["pr-clt", "clt"], ["ma-grad", "gd"], ["tr-split", "split3"], ["ev-cm", "cmcost"], ["sql-join", "sqljoin"], ["ed-audit", "missing"]].forEach(p => link(p[0], p[1]));
})();
