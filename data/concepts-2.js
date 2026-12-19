/* Concept lessons 2: NumPy (m04), pandas (m05, m06), SQL and data engineering (m27). */
(function () {
  const { C, code, bug, sql, mc, num, out, ord, mat } = MLDATA.cx;

  /* ---------- NumPy ---------- */
  C({ id: "np-array", m: "m04", t: "Arrays, shape and dtype", goal: "create a NumPy array and read its shape, dimensions and data type.", min: 7,
    pre: ["A table of 300 parts with 4 measurements each is stored as a NumPy array. What is its shape?", ["(300, 4)", "(4, 300)", "1200", "(300,)"], 0, "Shape is (rows, columns): one row per observation, one column per feature. This is the layout every scikit-learn model expects."],
    idea: "A NumPy **array** is a grid of values that all share one type, stored compactly so that math runs on the whole grid at once.\n`a.shape` is its size along each axis, `a.ndim` the number of axes, `a.dtype` the element type.\n1 axis = a vector `(n,)`; 2 axes = a matrix `(rows, columns)`.\nMake arrays with `np.array(list)`, `np.zeros`, `np.ones`, `np.arange(start, stop, step)`, `np.linspace(start, stop, count)`.",
    trace: "np.array([[71, 68, 90],\n          [69, 74, 70]])\nshape (2, 3)     2 rows, 3 columns\nndim  2\ndtype int64      every element is an integer\nsize  6\n\nnp.array([71, 68.5, 90]).dtype -> float64   (one decimal makes them all floats)",
    code: `import numpy as np
X = np.array([[71, 68, 90], [69, 74, 70]])
print(X.shape, X.ndim, X.dtype, X.size)
print(np.zeros((2, 3)))
print(np.arange(0, 10, 2), np.linspace(0, 1, 5))`,
    lines: [["import numpy as np", "the universal nickname"], ["X.shape", "an attribute (no brackets): a tuple of sizes"], ["np.linspace(0, 1, 5)", "5 evenly spaced values from 0 to 1 inclusive"]],
    ex: [code("Build a 2-D array X from the three sensor rows below, then set n_rows and n_cols from its shape.", `import numpy as np
rows = [[212, 30, 4.1], [219, 34, 3.9], [208, 29, 4.4]]
X = ...
n_rows, n_cols = ...
print(X.dtype, n_rows, n_cols)`, `import numpy as np
rows = [[212, 30, 4.1], [219, 34, 3.9], [208, 29, 4.4]]
X = np.array(rows)
n_rows, n_cols = X.shape
print(X.dtype, n_rows, n_cols)`, [["X is a NumPy array of shape (3, 3)", "type(X).__name__ == 'ndarray' and X.shape == (3, 3)"], ["n_rows and n_cols are 3 and 3", "(n_rows, n_cols) == (3, 3)"], ["dtype is float", "X.dtype.kind == 'f'"]], ["np.array(rows)", "X.shape is a tuple you can unpack."]),
      mc("y has shape (500,). X has shape (500, 1). How do they differ?", ["y is a 1-D vector; X is a 2-D table with one column", "They are identical", "X has 500 columns", "y has one row"], 0, "scikit-learn wants X as 2-D even with a single feature, and y as 1-D.", "Count the axes.")],
    xfer: "Create np.arange(12), reshape it to (3, 4) and to (4, 3), and print each shape." });

  C({ id: "np-vec", m: "m04", t: "Vectorized math", goal: "replace a Python loop with whole-array arithmetic.", min: 6,
    pre: ["a = np.array([1, 2, 3]). What is a * 2?", ["array([2, 4, 6])", "array([1, 2, 3, 1, 2, 3])", "An error", "12"], 0, "Arithmetic on an array is applied to every element. A Python list would be repeated instead."],
    idea: "**Vectorizing** means writing the operation once for the whole array: `good / units` divides element by element.\nIt is shorter, harder to get wrong and typically 10–100× faster than a loop, because the loop runs in compiled code.\nOperators (`+ - * / **`) and functions (`np.sqrt`, `np.log`, `np.exp`, `np.abs`) all work element-wise on arrays of the same shape.",
    trace: "units = [500, 480, 510]\nscrap = [ 12,  30,   9]\nscrap / units        -> [0.024, 0.0625, 0.0176]     element by element\n(scrap / units) * 100 -> [2.4, 6.25, 1.76]\nunits - scrap        -> [488, 450, 501]",
    code: `import numpy as np
units = np.array([500, 480, 510])
scrap = np.array([12, 30, 9])
rate = scrap / units
print(rate.round(4), (units - scrap))
print(np.sqrt(units).round(1), np.log(units).round(2))`,
    lines: [["scrap / units", "element-wise division; no loop"], ["rate.round(4)", "arrays have methods too"]],
    ex: [code("Convert temps_f to Celsius in one vectorized line: (F − 32) × 5 / 9. No loop, no comprehension.", `import numpy as np
temps_f = np.array([158.0, 176.0, 194.0, 212.0])
temps_c = ...
print(temps_c)`, `import numpy as np
temps_f = np.array([158.0, 176.0, 194.0, 212.0])
temps_c = (temps_f - 32) * 5 / 9
print(temps_c)`, [["temps_c is [70, 80, 90, 100]", "np.allclose(temps_c, [70, 80, 90, 100])"], ["no loop was used", "'for ' not in _src"]], ["Write the formula with the array in place of one number."]),
      out("Predict the output.", `import numpy as np
a = np.array([1, 2, 3])
b = np.array([10, 20, 30])
print(a + b, a * b, [1, 2, 3] + [10, 20, 30])`, "[11 22 33] [10 40 90] [1, 2, 3, 10, 20, 30]", "Arrays add element-wise; lists join.", "The last one is two plain lists.")],
    xfer: "Compute OEE for five shifts from three arrays (availability, performance, quality) in one line." });

  C({ id: "np-agg", m: "m04", t: "Aggregations and the axis argument", goal: "summarize an array overall, per column and per row.", min: 7,
    pre: ["X has shape (100, 4). What is the shape of X.mean(axis=0)?", ["(4,)", "(100,)", "(100, 4)", "()"], 0, "axis=0 collapses the rows, leaving one value per column: 4 feature means."],
    idea: "`a.sum()`, `a.mean()`, `a.std()`, `a.min()`, `a.max()` summarize the whole array.\nThe **axis** argument names the axis that is **collapsed**: `axis=0` runs down the rows and returns one value per column; `axis=1` runs across the columns and returns one value per row.\n`argmax` / `argmin` return the position of the largest / smallest value.",
    trace: "X = [[1, 2, 3],\n     [4, 5, 6]]          shape (2, 3)\nX.sum()        21\nX.sum(axis=0)  [5, 7, 9]    one per column (rows collapsed)\nX.sum(axis=1)  [6, 15]      one per row (columns collapsed)\nX.argmax()     5            position in the flattened array",
    code: `import numpy as np
X = np.array([[1, 2, 3], [4, 5, 6]])
print(X.sum(), X.sum(axis=0), X.sum(axis=1))
print(X.mean(axis=0), X.std(axis=0))
scrap = np.array([12, 30, 9, 26])
print(scrap.argmax(), scrap.max())`,
    lines: [["X.sum(axis=0)", "collapse axis 0 (rows): column totals"], ["scrap.argmax()", "position of the largest value"]],
    ex: [code("X holds scrap counts: one row per day, one column per line. Compute per_line (total per column), per_day (total per row) and worst_line (the column position with the highest total).", `import numpy as np
X = np.array([[12, 15, 4], [30, 8, 6], [9, 21, 5], [26, 5, 3]])
per_line = ...
per_day = ...
worst_line = ...
print(per_line, per_day, worst_line)`, `import numpy as np
X = np.array([[12, 15, 4], [30, 8, 6], [9, 21, 5], [26, 5, 3]])
per_line = X.sum(axis=0)
per_day = X.sum(axis=1)
worst_line = per_line.argmax()
print(per_line, per_day, worst_line)`, [["per_line is [77, 49, 18]", "list(per_line) == [77, 49, 18]"], ["per_day is [31, 44, 35, 34]", "list(per_day) == [31, 44, 35, 34]"], ["worst_line is 0", "int(worst_line) == 0"]], ["axis=0 gives one value per column.", "argmax on per_line."]),
      num("X has shape (250, 6). How many numbers does X.mean(axis=1) return?", 250, 0, "axis=1 collapses the 6 columns: one mean per row.", "Which axis disappears?")],
    xfer: "Standardize a (4, 3) array by subtracting column means and dividing by column standard deviations." });

  C({ id: "np-mask", m: "m04", t: "Boolean masks", goal: "select and count elements with a condition.", min: 7,
    pre: ["a = np.array([71, 68, 90]). What is (a > 70).sum()?", ["2", "161", "[True, False, True]", "3"], 0, "a > 70 gives [True, False, True]. True counts as 1, so the sum is the number of matches."],
    idea: "A comparison on an array gives an array of True/False, called a **mask**.\n`a[mask]` keeps only the elements where the mask is True.\n`mask.sum()` counts matches; `mask.mean()` is the share that match.\nCombine masks with `&` (and), `|` (or), `~` (not), each side in brackets. `np.where(mask, a, b)` picks from a or b element by element.",
    trace: "temp = [71, 68, 90, 75]\nmask = temp > 70          [True, False, True, True]\ntemp[mask]                [71, 90, 75]\nmask.sum()                3\nmask.mean()               0.75\n(temp > 70) & (temp < 80) [True, False, False, True]",
    code: `import numpy as np
temp = np.array([71, 68, 90, 75])
mask = temp > 70
print(mask, temp[mask], mask.sum(), mask.mean())
print(temp[(temp > 70) & (temp < 80)])
print(np.where(temp > 80, "hot", "ok"))`,
    lines: [["temp[mask]", "keep elements where mask is True"], ["(temp > 70) & (temp < 80)", "element-wise and; brackets are required"], ["np.where(cond, a, b)", "a where cond is True, otherwise b"]],
    ex: [code("y_true and y_pred are 0/1 arrays. Using masks, compute tp (both 1), fn (true 1, predicted 0) and recall = tp / (tp + fn).", `import numpy as np
y_true = np.array([1, 0, 1, 1, 0, 0, 1, 0])
y_pred = np.array([1, 0, 0, 1, 1, 0, 0, 0])
tp = ...
fn = ...
recall = ...
print(tp, fn, recall)`, `import numpy as np
y_true = np.array([1, 0, 1, 1, 0, 0, 1, 0])
y_pred = np.array([1, 0, 0, 1, 1, 0, 0, 0])
tp = ((y_true == 1) & (y_pred == 1)).sum()
fn = ((y_true == 1) & (y_pred == 0)).sum()
recall = tp / (tp + fn)
print(tp, fn, recall)`, [["tp is 2", "int(tp) == 2"], ["fn is 2", "int(fn) == 2"], ["recall is 0.5", "float(recall) == 0.5"]], ["Build a mask with (y_true == 1) & (y_pred == 1), then .sum()."]),
      bug("This should keep readings between 70 and 80 but raises an error. Fix it.", `import numpy as np
temp = np.array([71, 68, 90, 75])
ok = temp[temp > 70 and temp < 80]
print(ok)`, `import numpy as np
temp = np.array([71, 68, 90, 75])
ok = temp[(temp > 70) & (temp < 80)]
print(ok)`, [["ok is [71, 75]", "list(ok) == [71, 75]"]], ["'and' works on single True/False values, not arrays.", "Use & and put each comparison in brackets."])],
    xfer: "Given an array of cycle times, compute the share of jobs slower than the mean plus two standard deviations." });

  C({ id: "np-bcast", m: "m04", t: "Broadcasting", goal: "predict how arrays of different shapes combine.", min: 7,
    pre: ["X has shape (100, 3) and m has shape (3,). Does X - m work?", ["Yes: m is subtracted from every row", "No: shapes differ", "Only if m is reshaped to (100, 3) by hand", "It subtracts m from the first row only"], 0, "NumPy stretches the smaller array along the missing axis. This is broadcasting."],
    idea: "**Broadcasting** lets arrays of different shapes combine without copying. Compare shapes from the right: two sizes are compatible when they are equal or one of them is 1 (or missing).\n`(100, 3) − (3,)` → the row of 3 is reused for all 100 rows: subtract each column's mean.\n`(100, 3) − (100,)` fails. Use `keepdims=True` or `[:, None]` to get shape `(100, 1)`.",
    trace: "X shape (2, 3)      mean(axis=0) shape (3,)\n[[1, 2, 3],    -    [2.5, 3.5, 4.5]    ->  [[-1.5, -1.5, -1.5],\n [4, 5, 6]]                                 [ 1.5,  1.5,  1.5]]\n\nrow sums shape (2,)  ->  X / sums  fails:  (2, 3) vs (2,)\nrow sums keepdims shape (2, 1)  ->  X / sums works: each row divided by its own total",
    code: `import numpy as np
X = np.array([[1.0, 2, 3], [4, 5, 6]])
centered = X - X.mean(axis=0)
print(centered)
shares = X / X.sum(axis=1, keepdims=True)
print(shares.round(3), shares.sum(axis=1))`,
    lines: [["X - X.mean(axis=0)", "(2, 3) minus (3,): the means are reused for every row"], ["keepdims=True", "keeps the collapsed axis as size 1 so shapes line up: (2, 1)"]],
    ex: [code("Standardize X column by column: subtract each column's mean and divide by its standard deviation. Store the result in Z.", `import numpy as np
X = np.array([[200.0, 30, 4.0], [220, 34, 3.8], [210, 29, 4.4], [230, 31, 4.2]])
Z = ...
print(Z.round(2))`, `import numpy as np
X = np.array([[200.0, 30, 4.0], [220, 34, 3.8], [210, 29, 4.4], [230, 31, 4.2]])
Z = (X - X.mean(axis=0)) / X.std(axis=0)
print(Z.round(2))`, [["Z has the same shape as X", "Z.shape == X.shape"], ["every column of Z has mean 0", "np.allclose(Z.mean(axis=0), 0)"], ["every column of Z has standard deviation 1", "np.allclose(Z.std(axis=0), 1)"]], ["Use axis=0 for both the mean and the std."]),
      mc("Which pair of shapes cannot be broadcast together?", ["(4, 3) and (4,)", "(4, 3) and (3,)", "(4, 3) and (4, 1)", "(4, 3) and (1, 3)"], 0, "Aligned from the right: 3 versus 4 are neither equal nor 1.", "Compare the last sizes first.")],
    xfer: "Turn a (days × lines) count table into each line's share of its day's total." });

  C({ id: "np-rng", m: "m04", t: "Random numbers and seeds", goal: "generate reproducible random data and samples.", min: 6,
    pre: ["Why give a random generator a seed?", ["So the same 'random' numbers come back on every run", "To make numbers more random", "To make it faster", "It is required"], 0, "A seed fixes the starting point of the sequence, which makes results reproducible."],
    idea: "`rng = np.random.default_rng(0)` creates a generator with seed 0.\n`rng.normal(mean, sd, size)` bell-shaped values · `rng.uniform(lo, hi, size)` flat · `rng.integers(lo, hi, size)` whole numbers · `rng.choice(a, size, replace=False)` a sample · `rng.permutation(n)` a shuffled order.\nSimulated data with a known truth is how you test whether a method can recover it. In scikit-learn the same role is played by `random_state=`.",
    code: `import numpy as np
rng = np.random.default_rng(0)
x = rng.normal(50, 2, 1000)
print(x.mean().round(2), x.std().round(2))
idx = rng.permutation(10)
print(idx, idx[:8], idx[8:])           # a shuffled 80/20 split
print(np.random.default_rng(0).normal(50, 2, 3) == np.random.default_rng(0).normal(50, 2, 3))`,
    lines: [["np.random.default_rng(0)", "a generator with a fixed seed"], ["rng.permutation(10)", "0–9 in shuffled order: positions for a random split"]],
    ex: [code("With seed 42, draw 500 shaft diameters from a normal distribution with mean 25.0 and standard deviation 0.05. Set share_out to the share outside the 24.9–25.1 specification.", `import numpy as np
rng = ...
d = ...
share_out = ...
print(round(float(share_out), 3))`, `import numpy as np
rng = np.random.default_rng(42)
d = rng.normal(25.0, 0.05, 500)
share_out = ((d < 24.9) | (d > 25.1)).mean()
print(round(float(share_out), 3))`, [["d has 500 values near 25", "len(d) == 500 and abs(d.mean() - 25) < 0.02"], ["seed 42 was used (results repeat)", "np.allclose(d, np.random.default_rng(42).normal(25.0, 0.05, 500))"], ["share_out matches the data", "abs(float(share_out) - float(((d < 24.9) | (d > 25.1)).mean())) < 1e-12"]], ["rng = np.random.default_rng(42)", "Combine two masks with | and take .mean()."]),
      mc("About what share of a normal distribution lies within 2 standard deviations of the mean?", ["95%", "68%", "50%", "99.7%"], 0, "68% within 1, about 95% within 2, 99.7% within 3.", "The 68–95–99.7 rule.")],
    xfer: "Simulate 10,000 dice-pair rolls and estimate the probability that the sum is 7." });

  /* ---------- pandas ---------- */
  C({ id: "pd-frame", m: "m05", t: "Series and DataFrame", goal: "build a DataFrame and read its shape, columns and types.", min: 7,
    pre: ["In pandas, a single column of a table is called a:", ["Series", "DataFrame", "Index", "Array"], 0, "A DataFrame is a table; each column is a Series; row labels form the Index."],
    idea: "A **DataFrame** is a table with named columns; a **Series** is one column; the **Index** labels the rows.\nFirst look at any table: `df.shape`, `df.head()`, `df.dtypes`, `df.info()`, `df.describe()`.\nSelect one column with `df['col']` (a Series) or several with `df[['a', 'b']]` (a DataFrame).",
    trace: "   lot line  units  scrap\n0  101   L1    500     12      <- index 0\n1  102   L1    480     30\n2  103   L2    495     15\nshape (3, 4)     dtypes: lot int64, line object/str, units int64, scrap int64\ndf['scrap']      a Series: 12, 30, 15\ndf[['line', 'scrap']]   a DataFrame with two columns",
    code: `import pandas as pd
df = pd.DataFrame({"lot": [101, 102, 103], "line": ["L1", "L1", "L2"],
                   "units": [500, 480, 495], "scrap": [12, 30, 15]})
print(df.shape, list(df.columns))
print(df.dtypes)
print(df["scrap"].mean(), df[["line", "scrap"]].head(2))
print(df.describe().round(1))`,
    lines: [["pd.DataFrame({...})", "a dict of column name → list of values"], ["df[\"scrap\"]", "one column, as a Series"], ["df.describe()", "count, mean, std, min, quartiles and max of numeric columns"]],
    ex: [code("Build a DataFrame df with columns machine (A, B, C), hours (120, 300, 80) and failures (1, 4, 0). Then set total_failures to the sum of the failures column.", `import pandas as pd
df = ...
total_failures = ...
print(df, total_failures)`, `import pandas as pd
df = pd.DataFrame({"machine": ["A", "B", "C"], "hours": [120, 300, 80], "failures": [1, 4, 0]})
total_failures = df["failures"].sum()
print(df, total_failures)`, [["df has 3 rows and the three columns", "df.shape == (3, 3) and list(df.columns) == ['machine', 'hours', 'failures']"], ["total_failures is 5", "int(total_failures) == 5"]], ["pd.DataFrame({\"machine\": [...], ...})", "df[\"failures\"].sum()"]),
      mc("df[['units']] (double brackets) returns:", ["a DataFrame with one column", "a Series", "a list", "an error"], 0, "A list of column names always gives a DataFrame, even with one name.", "Single brackets give a Series.")],
    xfer: "Load any CSV you have with pd.read_csv and write down its shape, dtypes and three surprises from describe()." });

  C({ id: "pd-select", m: "m05", t: "Selecting rows: filters, loc and iloc", goal: "filter rows by condition and select by label or position.", min: 8,
    pre: ["df[df['scrap'] > 20] returns:", ["the rows where scrap is above 20", "the scrap column", "True or False", "the first 20 rows"], 0, "The comparison makes a True/False mask per row; indexing with it keeps the True rows."],
    idea: "**Filter**: `df[df['scrap'] > 20]`. Combine with `&` and `|`, each condition in brackets. `df['line'].isin(['L1', 'L3'])` tests membership.\n**loc** selects by label: `df.loc[row_condition, ['col1', 'col2']]`.\n**iloc** selects by position: `df.iloc[0:5, 0:2]`.\nTo change values, use one `loc` call: `df.loc[mask, 'col'] = value`. Chaining two brackets may change a temporary copy.",
    trace: "df[df['scrap'] > 20]                       rows 102\ndf[(df['line'] == 'L1') & (df['scrap'] < 20)]   row 101\ndf.loc[df['scrap'] > 20, ['lot', 'scrap']]  lot 102, scrap 30\ndf.iloc[0]                                  the first row, by position",
    code: `import pandas as pd
df = pd.DataFrame({"lot": [101, 102, 103, 104], "line": ["L1", "L1", "L2", "L2"],
                   "units": [500, 480, 495, 505], "scrap": [12, 30, 15, 8]})
print(df[df["scrap"] > 20])
print(df[(df["line"] == "L2") & (df["scrap"] < 10)])
print(df.loc[df["scrap"] >= 15, ["lot", "scrap"]])
print(df.iloc[0:2, 0:2])`,
    lines: [["df[df[\"scrap\"] > 20]", "boolean filter"], ["df.loc[rows, cols]", "rows by condition or label, columns by name"], ["df.iloc[0:2, 0:2]", "first two rows and first two columns, by position"]],
    ex: [code("From df, set high to the rows on line L1 with scrap of 20 or more, and lots to the list of their lot numbers.", `import pandas as pd
df = pd.DataFrame({"lot": [101, 102, 103, 104, 105], "line": ["L1", "L1", "L2", "L2", "L1"],
                   "scrap": [12, 30, 25, 8, 20]})
high = ...
lots = ...
print(high, lots)`, `import pandas as pd
df = pd.DataFrame({"lot": [101, 102, 103, 104, 105], "line": ["L1", "L1", "L2", "L2", "L1"],
                   "scrap": [12, 30, 25, 8, 20]})
high = df[(df["line"] == "L1") & (df["scrap"] >= 20)]
lots = high["lot"].tolist()
print(high, lots)`, [["high has 2 rows", "len(high) == 2"], ["lots is [102, 105]", "list(lots) == [102, 105]"]], ["Two conditions joined by &, each in brackets.", ".tolist() turns a Series into a list."]),
      bug("The code should set status to 'review' for lots with scrap above 20, and leave the others as 'ok'. It sets every row. Fix it with one loc call.", `import pandas as pd
df = pd.DataFrame({"lot": [1, 2, 3], "scrap": [12, 30, 25]})
df["status"] = "ok"
df["status"] = "review"
print(df)`, `import pandas as pd
df = pd.DataFrame({"lot": [1, 2, 3], "scrap": [12, 30, 25]})
df["status"] = "ok"
df.loc[df["scrap"] > 20, "status"] = "review"
print(df)`, [["status is ok, review, review", "df['status'].tolist() == ['ok', 'review', 'review']"]], ["df.loc[mask, \"status\"] = \"review\""])],
    xfer: "From any table, select the top 5 rows by one column using sort_values and head." });

  C({ id: "pd-cols", m: "m05", t: "New columns, sorting and counting", goal: "derive columns, sort rows and count categories.", min: 7,
    pre: ["df['rate'] = df['scrap'] / df['units'] does what?", ["Adds a column computed row by row", "Changes scrap", "Returns one number", "Fails without a loop"], 0, "Column arithmetic is vectorized: each row's scrap is divided by its own units."],
    idea: "Create a column by assigning to a new name: `df['rate'] = df['scrap'] / df['units']`.\n`df.sort_values('rate', ascending=False)` orders rows. `df['line'].value_counts()` counts each category; add `normalize=True` for shares.\n`df['col'].nunique()` counts distinct values; `df.rename(columns={...})` renames; `df.drop(columns=[...])` removes.\nMost methods return a new table, so assign the result or chain the calls.",
    code: `import pandas as pd
df = pd.DataFrame({"lot": [101, 102, 103, 104], "line": ["L1", "L1", "L2", "L2"],
                   "units": [500, 480, 495, 505], "scrap": [12, 30, 15, 8]})
df["rate"] = df["scrap"] / df["units"]
df["flag"] = df["rate"] > 0.03
print(df.sort_values("rate", ascending=False).head(2))
print(df["line"].value_counts())
print(df["flag"].mean())`,
    lines: [["df[\"rate\"] = ...", "new column from existing ones"], ["sort_values(\"rate\", ascending=False)", "largest first"], ["value_counts()", "rows per category, most common first"]],
    ex: [code("Add a column yield_pct = (units − scrap) / units × 100. Then set worst_lot to the lot number with the lowest yield.", `import pandas as pd
df = pd.DataFrame({"lot": [101, 102, 103, 104], "units": [500, 480, 495, 505], "scrap": [12, 30, 15, 8]})
df["yield_pct"] = ...
worst_lot = ...
print(df, worst_lot)`, `import pandas as pd
df = pd.DataFrame({"lot": [101, 102, 103, 104], "units": [500, 480, 495, 505], "scrap": [12, 30, 15, 8]})
df["yield_pct"] = (df["units"] - df["scrap"]) / df["units"] * 100
worst_lot = df.sort_values("yield_pct").iloc[0]["lot"]
print(df, worst_lot)`, [["yield_pct for lot 101 is 97.6", "abs(df.loc[df['lot'] == 101, 'yield_pct'].iloc[0] - 97.6) < 1e-9"], ["worst_lot is 102", "int(worst_lot) == 102"]], ["Sort by yield_pct and take the first row.", "Or use df.loc[df[\"yield_pct\"].idxmin(), \"lot\"]."]),
      out("Predict the output.", `import pandas as pd
s = pd.Series(["day", "night", "day", "day"])
print(s.value_counts()["day"], s.nunique())`, "3 2", "day appears three times; there are two distinct values.", "value_counts counts each label.")],
    xfer: "Add a pass/fail column to a table of measurements using a specification limit." });

  C({ id: "pd-group", m: "m05", t: "groupby: split, apply, combine", goal: "summarize a table per group with one or several statistics.", min: 9,
    pre: ["To get average scrap per line, pandas must first:", ["split the rows into one group per line", "sort by scrap", "delete duplicates", "convert to NumPy"], 0, "Group-by works in three moves: split rows into groups, apply a summary to each, combine the answers."],
    idea: "`df.groupby('line')['scrap'].mean()` reads: split by line, take the scrap column, average each group.\nSeveral statistics at once with **named aggregation**:\n`df.groupby('line').agg(lots=('lot', 'count'), scrap=('scrap', 'sum'))`.\nGroup by two columns with a list. `.reset_index()` turns the group labels back into ordinary columns.\nTo compare groups fairly, compute rates from summed parts (total scrap / total units), not the mean of row rates.",
    trace: "rows:  L1 12 | L1 30 | L2 15 | L2 8 | L1 9\nsplit: L1 -> [12, 30, 9]     L2 -> [15, 8]\napply: mean  -> 17.0         mean -> 11.5\ncombine:   line\n           L1    17.0\n           L2    11.5",
    code: `import pandas as pd
df = pd.DataFrame({"lot": range(101, 106), "line": ["L1", "L1", "L2", "L2", "L1"],
                   "units": [500, 480, 495, 505, 510], "scrap": [12, 30, 15, 8, 9]})
print(df.groupby("line")["scrap"].mean())
g = df.groupby("line").agg(lots=("lot", "count"), units=("units", "sum"), scrap=("scrap", "sum")).reset_index()
g["rate"] = g["scrap"] / g["units"]
print(g)`,
    lines: [["df.groupby(\"line\")[\"scrap\"].mean()", "split by line → pick scrap → average"], ["lots=(\"lot\", \"count\")", "new column name = (source column, statistic)"], ["g[\"scrap\"] / g[\"units\"]", "a rate from totals: weighted correctly"]],
    ex: [code("Build summary with one row per operator and columns lots (number of lots), scrap (total scrap) and units (total units), then add rate = scrap / units. Set worst to the operator with the highest rate.", `import pandas as pd
df = pd.DataFrame({"operator": ["Ana", "Ben", "Ana", "Cy", "Ben", "Cy"],
                   "units": [500, 480, 495, 505, 520, 500], "scrap": [12, 30, 15, 8, 26, 5]})
summary = ...
worst = ...
print(summary, worst)`, `import pandas as pd
df = pd.DataFrame({"operator": ["Ana", "Ben", "Ana", "Cy", "Ben", "Cy"],
                   "units": [500, 480, 495, 505, 520, 500], "scrap": [12, 30, 15, 8, 26, 5]})
summary = df.groupby("operator").agg(lots=("units", "count"), scrap=("scrap", "sum"), units=("units", "sum")).reset_index()
summary["rate"] = summary["scrap"] / summary["units"]
worst = summary.sort_values("rate", ascending=False).iloc[0]["operator"]
print(summary, worst)`, [["summary has 3 rows", "len(summary) == 3"], ["Ben has 56 scrap in 1000 units", "(lambda r: int(r['scrap']) == 56 and int(r['units']) == 1000)(summary.set_index('operator').loc['Ben'] if 'operator' in summary.columns else summary.loc['Ben'])"], ["a rate column exists", "'rate' in summary.columns"], ["worst is Ben", "worst == 'Ben'"]], ["groupby(\"operator\").agg(lots=(\"units\", \"count\"), ...)", "Add .reset_index(), then compute rate and sort."]),
      mc("Line A: 1 of 10 scrapped (10%). Line A second lot: 10 of 1000 (1%). What is line A's overall scrap rate?", ["11 / 1010 ≈ 1.1%", "5.5%", "10%", "1%"], 0, "Add the parts, then divide. Averaging the two percentages ignores lot size.", "Total scrap over total units.")],
    xfer: "On any table with a category and a number, report count, mean and max per category." });

  C({ id: "pd-na", m: "m06", t: "Missing values", goal: "find, count and handle missing values on purpose.", min: 8,
    pre: ["A temperature column has 5% missing values. What is the first thing to do?", ["Find out why they are missing", "Fill with 0", "Drop the column", "Fill with the mean"], 0, "The reason decides the remedy. A sensor that drops out when it overheats is missing for a reason that matters."],
    idea: "pandas marks missing values as `NaN` (or `<NA>`). `df.isna().sum()` counts them per column; `df.isna().mean()` gives shares.\nOptions: **drop** rows (`dropna(subset=[...])`) when few and random; **fill** (`fillna(value)`) with a median or a constant; add a **flag column** so the model can use the fact that a value was missing.\nNaN is contagious in arithmetic, and pandas statistics skip it by default.\nIn modeling, the fill value must be learned from training rows only (`SimpleImputer` inside a Pipeline).",
    trace: "temp: [71.0, NaN, 69.0, NaN, 75.0]\nisna().sum()      2\nmean()            71.67   (skips NaN: (71 + 69 + 75) / 3)\nmedian()          71.0\nfillna(median)    [71, 71, 69, 71, 75]\nwas_missing       [0, 1, 0, 1, 0]      keep the information",
    code: `import pandas as pd, numpy as np
df = pd.DataFrame({"temp": [71.0, np.nan, 69.0, np.nan, 75.0], "line": ["L1", "L2", None, "L1", "L2"]})
print(df.isna().sum())
df["temp_missing"] = df["temp"].isna().astype(int)
df["temp"] = df["temp"].fillna(df["temp"].median())
df["line"] = df["line"].fillna("unknown")
print(df)`,
    lines: [["df.isna().sum()", "missing count per column"], ["df[\"temp\"].isna().astype(int)", "a 0/1 flag recording that the value was missing"], ["fillna(df[\"temp\"].median())", "replace NaN with the median of the known values"]],
    ex: [code("For the pressure column: store the number missing in n_missing, add a 0/1 column pressure_missing, then fill the gaps with the median of the known values.", `import pandas as pd, numpy as np
df = pd.DataFrame({"pressure": [4.1, np.nan, 3.9, 4.4, np.nan, 4.0]})
n_missing = ...
# add the flag column, then fill

print(df, n_missing)`, `import pandas as pd, numpy as np
df = pd.DataFrame({"pressure": [4.1, np.nan, 3.9, 4.4, np.nan, 4.0]})
n_missing = df["pressure"].isna().sum()
df["pressure_missing"] = df["pressure"].isna().astype(int)
df["pressure"] = df["pressure"].fillna(df["pressure"].median())
print(df, n_missing)`, [["n_missing is 2", "int(n_missing) == 2"], ["the flag marks rows 1 and 4", "df['pressure_missing'].tolist() == [0, 1, 0, 0, 1, 0]"], ["no missing values remain", "int(df['pressure'].isna().sum()) == 0"], ["gaps were filled with 4.05", "abs(df['pressure'].iloc[1] - 4.05) < 1e-9"]], ["Create the flag before filling, or the information is gone.", "fillna(df[\"pressure\"].median())"]),
      mc("In the credit dataset, EDUCATION contains codes 0, 5 and 6 that the documentation does not define. These are best described as:", ["disguised missing values", "outliers to delete", "valid new categories for sure", "typos to convert to 1"], 0, "Undocumented codes are missing information in disguise. Group them as 'other/unknown' rather than guessing.", "They are not NaN, but they carry no defined meaning.")],
    xfer: "On your credit dataset, count the rows with EDUCATION in (0, 5, 6) and MARRIAGE == 0." });

  C({ id: "pd-clean", m: "m06", t: "Duplicates, text cleanup and types", goal: "remove duplicate rows, standardize labels and fix column types.", min: 8,
    pre: ["A column of numbers has dtype 'object' (text). The most likely cause:", ["At least one cell contains non-numeric text", "The numbers are too large", "pandas chose randomly", "The file was sorted"], 0, "One stray value such as 'n/a' or '71,5' turns the whole column into text."],
    idea: "Three cleanups that come before any analysis:\n**Duplicates**: `df.duplicated().sum()` counts repeats; `drop_duplicates()` removes them. Check with a key (`subset=['lot']`).\n**Labels**: `'L1'`, `' l1'` and `'L1 '` are three categories to a computer. Standardize with `.str.strip().str.upper()`.\n**Types**: `pd.to_numeric(col, errors='coerce')` turns bad cells into NaN so they can be counted; `pd.to_datetime(col)` parses dates; `.astype('category')` marks labels.\nRecord every cleaning step and how many rows it changed.",
    trace: "line   raw 'L1', ' l1', 'L1 ', 'L2'   -> 3 'different' labels for L1\n       .str.strip().str.upper()       -> 'L1', 'L1', 'L1', 'L2'\ntemp   raw '71.5', 'n/a', '69'        dtype object\n       pd.to_numeric(errors='coerce') -> 71.5, NaN, 69.0   dtype float64",
    code: `import pandas as pd
df = pd.DataFrame({"lot": [101, 102, 102, 103], "line": ["L1", " l1", " l1", "L2 "],
                   "temp": ["71.5", "n/a", "n/a", "69"], "day": ["2026-03-01", "2026-03-02", "2026-03-02", "2026-03-03"]})
print(df.duplicated().sum())
df = df.drop_duplicates().copy()
df["line"] = df["line"].str.strip().str.upper()
df["temp"] = pd.to_numeric(df["temp"], errors="coerce")
df["day"] = pd.to_datetime(df["day"])
print(df, df.dtypes, sep="\\n")`,
    lines: [["df.duplicated().sum()", "rows that repeat an earlier row exactly"], [".str.strip().str.upper()", "string methods applied to every cell"], ["errors=\"coerce\"", "unparseable cells become NaN instead of raising an error"]],
    ex: [code("Clean df: drop exact duplicate rows, make machine labels upper-case with no surrounding spaces, and convert hours to numbers (bad cells become NaN). Set n_machines to the number of distinct machines afterwards.", `import pandas as pd
df = pd.DataFrame({"machine": ["a7", "A7 ", " b2", "B2", "a7"], "hours": ["120", "95", "n/a", "88", "120"]})
# your cleaning steps

n_machines = ...
print(df, n_machines)`, `import pandas as pd
df = pd.DataFrame({"machine": ["a7", "A7 ", " b2", "B2", "a7"], "hours": ["120", "95", "n/a", "88", "120"]})
df = df.drop_duplicates().copy()
df["machine"] = df["machine"].str.strip().str.upper()
df["hours"] = pd.to_numeric(df["hours"], errors="coerce")
n_machines = df["machine"].nunique()
print(df, n_machines)`, [["4 rows remain", "len(df) == 4"], ["n_machines is 2", "int(n_machines) == 2"], ["hours is numeric with one missing value", "df['hours'].dtype.kind == 'f' and int(df['hours'].isna().sum()) == 1"]], ["drop_duplicates() first.", ".str.strip().str.upper() and pd.to_numeric(..., errors=\"coerce\")"]),
      ord("Order these cleaning steps sensibly.", ["Look at shape, dtypes and a sample of rows", "Standardize labels and fix types", "Check and remove true duplicates", "Count and handle missing values", "Record what changed and how many rows"], "Types and labels first, because duplicates and missing values are only visible once ' l1' and 'L1' are the same thing.")],
    xfer: "Write a clean(df) function for a messy file of yours that prints the row count after each step." });

  C({ id: "pd-merge", m: "m06", t: "Joining tables", goal: "merge two tables on a key, choose the join type and verify the row count.", min: 9,
    pre: ["orders has 1,000 rows. After merging with a customer table the result has 1,300 rows. What happened?", ["The key is duplicated in the customer table", "pandas added summary rows", "300 orders were new", "Nothing unusual"], 0, "A key that repeats on the 'one' side multiplies rows. Always compare row counts before and after a merge."],
    idea: "`left.merge(right, on='key', how='left')` attaches the right table's columns to matching left rows.\n**how**: `inner` keeps only keys in both; `left` keeps every left row (unmatched get NaN); `outer` keeps everything.\nBefore joining, know the relationship: one row per key on the right (many-to-one) keeps the left row count. Enforce it with `validate='many_to_one'`.\n`indicator=True` adds a `_merge` column showing which rows matched.",
    trace: "lots:  lot line_id        lines: id name\n       101   1                   1  L1\n       102   2                   2  L2\n       103   9                   3  L3\n\ninner -> 101 L1, 102 L2                       (lot 103 lost, line 3 lost)\nleft  -> 101 L1, 102 L2, 103 NaN              (all lots kept)",
    code: `import pandas as pd
lots = pd.DataFrame({"lot": [101, 102, 103], "line_id": [1, 2, 9], "scrap": [12, 30, 15]})
lines = pd.DataFrame({"line_id": [1, 2, 3], "name": ["L1", "L2", "L3"]})
inner = lots.merge(lines, on="line_id", how="inner")
left = lots.merge(lines, on="line_id", how="left", validate="many_to_one", indicator=True)
print(len(lots), len(inner), len(left))
print(left)`,
    lines: [["how=\"left\"", "keep every row of the left table"], ["validate=\"many_to_one\"", "raise an error if line_id repeats in the right table"], ["indicator=True", "adds _merge: both, left_only or right_only"]],
    ex: [code("Left-join lots to machines on machine_id so that no lot is lost. Set n_unmatched to the number of lots with no matching machine, and by_area to total scrap per area (a Series indexed by area).", `import pandas as pd
lots = pd.DataFrame({"lot": [1, 2, 3, 4, 5], "machine_id": ["A", "B", "A", "Z", "C"], "scrap": [12, 30, 9, 4, 20]})
machines = pd.DataFrame({"machine_id": ["A", "B", "C"], "area": ["press", "press", "paint"]})
merged = ...
n_unmatched = ...
by_area = ...
print(merged, n_unmatched, by_area)`, `import pandas as pd
lots = pd.DataFrame({"lot": [1, 2, 3, 4, 5], "machine_id": ["A", "B", "A", "Z", "C"], "scrap": [12, 30, 9, 4, 20]})
machines = pd.DataFrame({"machine_id": ["A", "B", "C"], "area": ["press", "press", "paint"]})
merged = lots.merge(machines, on="machine_id", how="left")
n_unmatched = merged["area"].isna().sum()
by_area = merged.groupby("area")["scrap"].sum()
print(merged, n_unmatched, by_area)`, [["merged keeps all 5 lots", "len(merged) == 5"], ["n_unmatched is 1", "int(n_unmatched) == 1"], ["press totals 51 and paint 20", "int(by_area['press']) == 51 and int(by_area['paint']) == 20"]], ["lots.merge(machines, on=\"machine_id\", how=\"left\")", "Unmatched rows have NaN in area."]),
      mc("Which check catches an accidental row explosion in a merge?", ["Compare len(left) with len(result)", "Sort the result", "Call describe()", "Reset the index"], 0, "For a many-to-one left join the two lengths must be equal.", "What should not change?")],
    xfer: "Join two tables of your own and write the before/after row counts in a comment." });

  C({ id: "pd-reshape", m: "m06", t: "Reshaping: wide, long and pivot tables", goal: "move between wide and long layouts and build a pivot table.", min: 7,
    pre: ["A table has one row per machine and one column per month (jan, feb, mar). This layout is called:", ["wide", "long", "tidy", "normalized"], 0, "Wide: values of one variable spread across columns. Long (tidy): one row per machine-month with a 'month' column."],
    idea: "**Long (tidy)**: each row is one observation; each column one variable. Most tools (groupby, plotting, models) want this.\n**Wide**: easier for people to read.\n`df.melt(id_vars=..., var_name=..., value_name=...)` goes wide → long.\n`df.pivot_table(index=..., columns=..., values=..., aggfunc=...)` goes long → wide and aggregates on the way.",
    trace: "wide:  machine  jan  feb          long:  machine month scrap\n       A         12   30                 A       jan   12\n       B         15    8                 A       feb   30\n                                         B       jan   15\n                                         B       feb    8",
    code: `import pandas as pd
wide = pd.DataFrame({"machine": ["A", "B"], "jan": [12, 15], "feb": [30, 8]})
long = wide.melt(id_vars="machine", var_name="month", value_name="scrap")
print(long)
back = long.pivot_table(index="machine", columns="month", values="scrap", aggfunc="sum")
print(back)`,
    lines: [["melt(id_vars=\"machine\", ...)", "keep machine; stack the other columns into month and scrap"], ["pivot_table(index, columns, values, aggfunc)", "rows × columns grid of an aggregated value"]],
    ex: [code("Build table: a pivot with one row per line, one column per shift, and the mean scrap in each cell.", `import pandas as pd
df = pd.DataFrame({"line": ["L1", "L1", "L2", "L2", "L1", "L2"], "shift": ["day", "night", "day", "night", "day", "night"],
                   "scrap": [10, 30, 14, 8, 20, 12]})
table = ...
print(table)`, `import pandas as pd
df = pd.DataFrame({"line": ["L1", "L1", "L2", "L2", "L1", "L2"], "shift": ["day", "night", "day", "night", "day", "night"],
                   "scrap": [10, 30, 14, 8, 20, 12]})
table = df.pivot_table(index="line", columns="shift", values="scrap", aggfunc="mean")
print(table)`, [["table is 2 × 2", "table.shape == (2, 2)"], ["L1 day mean is 15", "table.loc['L1', 'day'] == 15"], ["L2 night mean is 10", "table.loc['L2', 'night'] == 10"]], ["index=\"line\", columns=\"shift\", values=\"scrap\", aggfunc=\"mean\""]),
      mc("Which layout does groupby('month') need?", ["Long: a month column", "Wide: one column per month", "Either", "Neither"], 0, "You can only group by something that is a column.", "What must exist as a column?")],
    xfer: "Melt a wide monthly table of yours and compute a per-month mean with groupby." });

  C({ id: "pd-time", m: "m06", t: "Dates and time series in pandas", goal: "parse dates, extract parts, resample and shift.", min: 8,
    pre: ["To use yesterday's value as a feature for today, which operation do you need?", ["shift(1)", "sort_values", "dropna", "sum"], 0, "shift(1) moves every value down one row, so each row sees the previous period's value."],
    idea: "`pd.to_datetime(col)` gives real dates. The `.dt` accessor extracts parts: `.dt.dayofweek`, `.dt.month`, `.dt.hour`.\nWith dates as the index: `resample('W').sum()` aggregates to weeks; `rolling(7).mean()` is a moving average; `shift(1)` is the previous row (a **lag**); `diff()` is the change.\nFeatures for time t may only use information from before t. `shift` before `rolling` guarantees that.",
    trace: "day   units   shift(1)   rolling(3).mean() of shifted\nMon    100      NaN         NaN\nTue    120      100         NaN\nWed    110      120         NaN\nThu    130      110         110.0    <- mean of Mon, Tue, Wed: all in the past\nFri    125      130         120.0",
    code: `import pandas as pd
s = pd.Series([100, 120, 110, 130, 125, 90, 95, 105],
              index=pd.date_range("2026-03-02", periods=8, freq="D"), name="units")
df = s.to_frame()
df["dow"] = df.index.dayofweek            # Monday = 0
df["lag1"] = df["units"].shift(1)
df["past3_mean"] = df["units"].shift(1).rolling(3).mean()
print(df)
print(s.resample("W").sum())`,
    lines: [["pd.date_range(start, periods=8, freq=\"D\")", "eight consecutive days"], ["shift(1)", "previous row's value"], ["shift(1).rolling(3).mean()", "mean of the three days before today: no leakage"]],
    ex: [code("demand is a daily Series. Add columns lag7 (the value seven days earlier) and weekend (1 on Saturday or Sunday, else 0) to df.", `import pandas as pd
demand = pd.Series(range(100, 114), index=pd.date_range("2026-03-02", periods=14, freq="D"), name="demand")
df = demand.to_frame()
df["lag7"] = ...
df["weekend"] = ...
print(df)`, `import pandas as pd
demand = pd.Series(range(100, 114), index=pd.date_range("2026-03-02", periods=14, freq="D"), name="demand")
df = demand.to_frame()
df["lag7"] = df["demand"].shift(7)
df["weekend"] = (df.index.dayofweek >= 5).astype(int)
print(df)`, [["lag7 is missing for the first 7 days", "int(df['lag7'].isna().sum()) == 7"], ["lag7 on day 8 equals demand on day 1", "df['lag7'].iloc[7] == 100"], ["4 weekend days are flagged", "int(df['weekend'].sum()) == 4"]], ["shift(7)", "dayofweek is 5 for Saturday and 6 for Sunday."]),
      bug("past_mean should be the average of the three previous days, but it includes today's value (leakage). Fix it.", `import pandas as pd
s = pd.Series([10, 20, 30, 40, 50])
past_mean = s.rolling(3).mean()
print(past_mean.tolist())`, `import pandas as pd
s = pd.Series([10, 20, 30, 40, 50])
past_mean = s.shift(1).rolling(3).mean()
print(past_mean.tolist())`, [["the value at position 3 is 20 (mean of 10, 20, 30)", "past_mean.iloc[3] == 20"], ["the value at position 4 is 30", "past_mean.iloc[4] == 30"]], ["rolling(3) at row t includes row t.", "Shift by one first."])],
    xfer: "Add lag-1, lag-7 and a 7-day past mean to a daily series of your own." });

  /* ---------- SQL ---------- */
  C({ id: "sql-select", m: "m27", lang: "sql", db: "plant", t: "SELECT, WHERE and ORDER BY", goal: "write a query that picks columns, filters rows and sorts the result.", min: 8,
    pre: ["Which clause filters rows in SQL?", ["WHERE", "SELECT", "ORDER BY", "FROM"], 0, "SELECT chooses columns, FROM names the table, WHERE keeps rows that pass a condition, ORDER BY sorts."],
    idea: "SQL (Structured Query Language) describes the result you want; the database works out how to get it.\n`SELECT columns FROM table WHERE condition ORDER BY column DESC LIMIT n;`\nText goes in single quotes. `=` tests equality (one sign). `AND`, `OR`, `NOT`, `IN (...)`, `BETWEEN a AND b`, `LIKE 'L%'` build conditions.\nYou can compute in SELECT and name the result with `AS`.\nThe queries here run in a real SQLite engine inside your browser.",
    trace: "lots:  lot  line_id  units  scrap\n       101     1      500    12\n       102     1      480    30\n       105     2      505     8\n\nSELECT lot, scrap FROM lots WHERE scrap > 10 ORDER BY scrap DESC;\n  WHERE keeps 101, 102   ->   ORDER BY puts 102 (30) first\n  lot  scrap\n  102    30\n  101    12",
    code: `SELECT lot, units, scrap,
       ROUND(100.0 * scrap / units, 2) AS scrap_pct
FROM lots
WHERE scrap > 10 AND line_id = 1
ORDER BY scrap_pct DESC;`,
    lines: [["SELECT lot, units, scrap", "the columns to return"], ["100.0 * scrap / units", "100.0 forces decimal division; integer / integer would drop the fraction"], ["AS scrap_pct", "names the computed column"], ["WHERE ... AND ...", "keep rows that meet both conditions"], ["ORDER BY scrap_pct DESC", "largest first"]],
    ex: [sql("Return lot, day and scrap for lots with more than 20 scrapped units, highest scrap first.", "plant", `SELECT lot
FROM lots;`, `SELECT lot, day, scrap FROM lots WHERE scrap > 20 ORDER BY scrap DESC;`, ["Add the three column names after SELECT.", "WHERE scrap > 20", "ORDER BY scrap DESC"], true),
      sql("Return lot and a column named yield_pct = 100.0 × (units − scrap) / units, rounded to 1 decimal, for line 2 only.", "plant", `SELECT lot
FROM lots
WHERE line_id = 2;`, `SELECT lot, ROUND(100.0 * (units - scrap) / units, 1) AS yield_pct FROM lots WHERE line_id = 2;`, ["Compute inside SELECT and name it with AS yield_pct.", "ROUND(expression, 1)"])],
    xfer: "Write a query for lots made on or after the second day in the table, sorted by day then lot." });

  C({ id: "sql-agg", m: "m27", lang: "sql", db: "plant", t: "Aggregates, GROUP BY and HAVING", goal: "summarize rows per group and filter the groups.", min: 9,
    pre: ["You need total scrap per line, but only for lines whose total exceeds 50. Which clause filters on the total?", ["HAVING", "WHERE", "ORDER BY", "LIMIT"], 0, "WHERE filters rows before grouping. HAVING filters groups after aggregation."],
    idea: "Aggregate functions collapse many rows into one value: `COUNT(*)`, `SUM(x)`, `AVG(x)`, `MIN(x)`, `MAX(x)`.\n`GROUP BY col` produces one result row per distinct value of col.\nEvery column in SELECT must be either in GROUP BY or inside an aggregate.\nOrder of evaluation: FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY.\n`COUNT(col)` skips NULLs; `COUNT(*)` counts rows.",
    code: `SELECT line_id,
       COUNT(*) AS lots,
       SUM(scrap) AS scrap,
       ROUND(100.0 * SUM(scrap) / SUM(units), 2) AS scrap_pct
FROM lots
GROUP BY line_id
HAVING COUNT(*) >= 2
ORDER BY scrap_pct DESC;`,
    lines: [["COUNT(*) AS lots", "rows in each group"], ["SUM(scrap) / SUM(units)", "a rate from totals, weighted correctly"], ["GROUP BY line_id", "one output row per line"], ["HAVING COUNT(*) >= 2", "keep only groups with at least two lots"]],
    ex: [sql("For each line_id return the number of lots (as lots) and the total units (as units).", "plant", `SELECT line_id
FROM lots;`, `SELECT line_id, COUNT(*) AS lots, SUM(units) AS units FROM lots GROUP BY line_id;`, ["Add COUNT(*) AS lots and SUM(units) AS units.", "GROUP BY line_id"]),
      sql("Return the operators (operator, and total scrap as scrap) whose total scrap is above 30. Ignore lots with no operator recorded.", "plant", `SELECT operator, SUM(scrap) AS scrap
FROM lots
GROUP BY operator;`, `SELECT operator, SUM(scrap) AS scrap FROM lots WHERE operator IS NOT NULL GROUP BY operator HAVING SUM(scrap) > 30;`, ["Rows with no operator: WHERE operator IS NOT NULL (before GROUP BY).", "Filter on the total with HAVING SUM(scrap) > 30."]),
      mc("How does COUNT(operator) differ from COUNT(*)?", ["COUNT(operator) skips rows where operator is NULL", "They are always equal", "COUNT(*) skips NULLs", "COUNT(operator) counts distinct values"], 0, "Aggregates over a column ignore NULL. COUNT(*) counts every row.", "NULL means 'no value'.")],
    xfer: "Write a query returning, per day, the number of lots and the worst single-lot scrap." });

  C({ id: "sql-join", m: "m27", lang: "sql", db: "plant", t: "JOIN: combining tables", goal: "join two tables on a key and choose between INNER and LEFT.", min: 9,
    pre: ["lines has a line with no lots yet. Which join keeps that line in the result (starting FROM lines)?", ["LEFT JOIN", "INNER JOIN", "Neither", "Both"], 0, "A LEFT JOIN keeps every row of the left table and fills missing matches with NULL. An INNER JOIN keeps matches only."],
    idea: "A relational database stores each fact once and links tables with **keys**: `lots.line_id` refers to `lines.id`.\n`FROM lots JOIN lines ON lots.line_id = lines.id` pairs each lot with its line.\n**INNER JOIN** returns matching pairs only. **LEFT JOIN** returns every left row, with NULLs where nothing matches.\nUse short aliases (`lots AS t`) and prefix columns with them.\nCount rows before and after: a join on a non-unique key multiplies rows.",
    trace: "lines: 1 L1, 2 L2, 3 L3          lots: line 1 ×4, line 2 ×4, line 3 ×0\n\nINNER JOIN -> 8 rows (L3 absent)\nLEFT JOIN from lines -> 9 rows: 8 matches + (L3, NULL)\nCOUNT(t.lot) for L3 -> 0      COUNT(*) for L3 -> 1 (the NULL row)",
    code: `SELECT l.name, l.area,
       COUNT(t.lot) AS lots,
       SUM(t.scrap) AS scrap
FROM lines AS l
LEFT JOIN lots AS t ON t.line_id = l.id
GROUP BY l.id, l.name, l.area
ORDER BY l.name;`,
    lines: [["FROM lines AS l", "the left table, with alias l"], ["LEFT JOIN lots AS t ON t.line_id = l.id", "attach each line's lots; lines with none are kept"], ["COUNT(t.lot)", "counts real lots; 0 for a line with none"]],
    ex: [sql("Return each lot with its line name: columns lot, name, scrap. Only lots that have a matching line.", "plant", `SELECT lot, scrap
FROM lots;`, `SELECT t.lot, l.name, t.scrap FROM lots AS t JOIN lines AS l ON t.line_id = l.id;`, ["JOIN lines ON lots.line_id = lines.id", "Select lot, name, scrap."]),
      sql("Return every line's name with its number of lots as lots, including lines that have none (they must show 0).", "plant", `SELECT l.name, COUNT(*) AS lots
FROM lines AS l
JOIN lots AS t ON t.line_id = l.id
GROUP BY l.name;`, `SELECT l.name, COUNT(t.lot) AS lots FROM lines AS l LEFT JOIN lots AS t ON t.line_id = l.id GROUP BY l.name;`, ["An inner JOIN drops lines without lots: use LEFT JOIN.", "COUNT(*) counts the NULL row as 1; count a lots column instead."])],
    xfer: "Write a query returning total scrap per area (press, paint, …)." });

  C({ id: "sql-case", m: "m27", lang: "sql", db: "plant", t: "CASE, NULL and conditional counts", goal: "create categories with CASE, handle NULL and count conditionally.", min: 8,
    pre: ["In SQL, what does `operator = NULL` evaluate to?", ["Unknown, so the row is never returned", "True for empty cells", "False for all rows and True for empty ones", "An error"], 0, "NULL means 'unknown', and comparing with unknown gives unknown. Use IS NULL / IS NOT NULL."],
    idea: "`CASE WHEN condition THEN value … ELSE value END` is SQL's if / elif / else. It builds labels and flags.\n**Conditional aggregation** counts or sums only some rows: `SUM(CASE WHEN scrap > 20 THEN 1 ELSE 0 END)`.\n`NULL` is 'no value'. Test with `IS NULL`. `COALESCE(a, b)` returns the first non-NULL value, which is how you fill gaps.",
    code: `SELECT lot,
       COALESCE(operator, 'unknown') AS operator,
       CASE WHEN 100.0 * scrap / units >= 5 THEN 'high'
            WHEN 100.0 * scrap / units >= 2 THEN 'medium'
            ELSE 'low' END AS scrap_level
FROM lots
ORDER BY lot;`,
    lines: [["COALESCE(operator, 'unknown')", "replace NULL with a label"], ["CASE WHEN ... THEN ... ELSE ... END", "first matching branch wins"]],
    ex: [sql("Per line_id, return the number of lots as lots and the number with scrap above 20 as bad_lots.", "plant", `SELECT line_id, COUNT(*) AS lots
FROM lots
GROUP BY line_id;`, `SELECT line_id, COUNT(*) AS lots, SUM(CASE WHEN scrap > 20 THEN 1 ELSE 0 END) AS bad_lots FROM lots GROUP BY line_id;`, ["SUM(CASE WHEN scrap > 20 THEN 1 ELSE 0 END) AS bad_lots"]),
      sql("Return the lots (column lot only) where no operator was recorded.", "plant", `SELECT lot
FROM lots
WHERE operator = NULL;`, `SELECT lot FROM lots WHERE operator IS NULL;`, ["= NULL never matches.", "WHERE operator IS NULL"])],
    xfer: "Write a query that labels each lot 'big' (units ≥ 500) or 'small' and counts each label." });

  C({ id: "sql-window", m: "m27", lang: "sql", db: "plant", t: "CTEs and window functions", goal: "name a sub-result with WITH and compute per-row values over a group.", min: 10,
    pre: ["You want each lot's scrap next to its line's average scrap, keeping every lot row. GROUP BY alone cannot do this because:", ["it collapses the rows", "it is too slow", "averages need a join", "SQL cannot average"], 0, "GROUP BY returns one row per group. A window function computes over a group while keeping every row."],
    idea: "A **CTE** (common table expression) names an intermediate result: `WITH daily AS (SELECT …) SELECT … FROM daily`. It makes long queries readable in steps.\nA **window function** adds a per-row value computed over related rows: `AVG(scrap) OVER (PARTITION BY line_id)`.\n`PARTITION BY` defines the group; `ORDER BY` inside OVER defines sequence.\n`ROW_NUMBER()`, `RANK()` number rows; `LAG(x)` reads the previous row; `SUM(x) OVER (… ORDER BY day)` is a running total.",
    trace: "lot  line  day  scrap   LAG(scrap) OVER (PARTITION BY line ORDER BY day)   running SUM\n101   1     1    12        NULL                                              12\n102   1     2    30        12                                                42\n103   1     3     9        30                                                51\n104   2     1    15        NULL   <- new partition restarts                  15",
    code: `WITH r AS (
  SELECT lot, line_id, day, scrap,
         LAG(scrap) OVER (PARTITION BY line_id ORDER BY day) AS prev_scrap,
         ROW_NUMBER() OVER (PARTITION BY line_id ORDER BY scrap DESC) AS worst_rank
  FROM lots
)
SELECT lot, line_id, day, scrap, prev_scrap
FROM r
WHERE worst_rank = 1;`,
    lines: [["WITH r AS ( ... )", "name the inner result r"], ["LAG(scrap) OVER (PARTITION BY line_id ORDER BY day)", "the previous day's scrap on the same line"], ["ROW_NUMBER() OVER (... ORDER BY scrap DESC)", "1 for the worst lot on each line"], ["WHERE worst_rank = 1", "window results can be filtered only in an outer query"]],
    ex: [sql("Return lot, line_id, scrap and line_avg: the average scrap of that lot's line, on every lot row.", "plant", `SELECT lot, line_id, scrap
FROM lots;`, `SELECT lot, line_id, scrap, AVG(scrap) OVER (PARTITION BY line_id) AS line_avg FROM lots;`, ["AVG(scrap) OVER (PARTITION BY line_id) AS line_avg"]),
      sql("For each line, return the single lot with the most units: columns line_id, lot, units. Use ROW_NUMBER in a CTE.", "plant", `WITH r AS (
  SELECT lot, line_id, units
  FROM lots
)
SELECT line_id, lot, units FROM r;`, `WITH r AS (SELECT lot, line_id, units, ROW_NUMBER() OVER (PARTITION BY line_id ORDER BY units DESC) AS rn FROM lots) SELECT line_id, lot, units FROM r WHERE rn = 1;`, ["Add ROW_NUMBER() OVER (PARTITION BY line_id ORDER BY units DESC) AS rn inside the CTE.", "Filter WHERE rn = 1 in the outer query."])],
    xfer: "Write a query giving each line's running total of scrap by day." });

  C({ id: "de-pipeline", m: "m27", t: "Pipelines, validation and leakage across tables", goal: "describe extract-transform-load, validate data and keep future information out of features.", min: 8,
    pre: ["A feature table is built by joining ALL maintenance records to each machine-day, including repairs made after that day. What is wrong?", ["Future information leaks into past rows", "The join is too slow", "Nothing", "There are too many columns"], 0, "A feature for day t may only use records dated before t. Joining everything is the most common leakage in industrial data."],
    idea: "A **data pipeline** moves data in steps: **extract** from sources, **transform** (clean, join, aggregate), **load** into a table for analysis. ELT loads first and transforms inside the warehouse.\n**Validate at every boundary**: schema (columns and types), ranges, uniqueness of keys, row counts, freshness. Fail loudly.\n**Point-in-time correctness**: when building features for time t, join only rows with timestamp < t.\n**Version** data and code together so a result can be reproduced.",
    code: `import pandas as pd
df = pd.DataFrame({"lot": [1, 2, 2, 4], "units": [500, -5, 480, 510], "day": ["2026-03-01", "2026-03-02", "2026-03-02", None]})

def validate(df):
    problems = []
    if df["lot"].duplicated().any(): problems.append("duplicate lot ids")
    if (df["units"] <= 0).any(): problems.append("non-positive units")
    if df["day"].isna().any(): problems.append("missing day")
    return problems

print(validate(df))`,
    lines: [["df[\"lot\"].duplicated().any()", "is the key repeated?"], ["problems.append(...)", "collect every problem instead of stopping at the first"]],
    ex: [code("Write check(df) that returns a list of problem names: 'bad_rate' if any scrap is greater than its units, 'negative' if any scrap is below 0, 'dup_key' if any lot repeats. Return an empty list for clean data.", `import pandas as pd

def check(df):
    problems = []
    ...
    return problems

print(check(pd.DataFrame({"lot": [1, 1], "units": [100, 100], "scrap": [5, 120]})))`, `import pandas as pd

def check(df):
    problems = []
    if (df["scrap"] > df["units"]).any(): problems.append("bad_rate")
    if (df["scrap"] < 0).any(): problems.append("negative")
    if df["lot"].duplicated().any(): problems.append("dup_key")
    return problems

print(check(pd.DataFrame({"lot": [1, 1], "units": [100, 100], "scrap": [5, 120]})))`, [["clean data gives []", "check(pd.DataFrame({'lot': [1, 2], 'units': [10, 10], 'scrap': [1, 0]})) == []"], ["scrap above units is caught", "'bad_rate' in check(pd.DataFrame({'lot': [1, 2], 'units': [10, 10], 'scrap': [11, 0]}))"], ["negative scrap is caught", "'negative' in check(pd.DataFrame({'lot': [1, 2], 'units': [10, 10], 'scrap': [-1, 0]}))"], ["duplicate lots are caught", "check(pd.DataFrame({'lot': [3, 3], 'units': [10, 10], 'scrap': [1, 0]})) == ['dup_key']"]], ["(df[\"scrap\"] > df[\"units\"]).any()", "df[\"lot\"].duplicated().any()"]),
      ord("Order the stages of a batch pipeline.", ["Extract raw data from the source systems", "Validate schema, keys and ranges", "Clean and join into an analysis table", "Build features using only past information", "Load the table and record its version"], "Validation comes before transformation so bad inputs stop early.")],
    xfer: "List five validation rules for a dataset you know, and what should happen when each fails." });
})();
