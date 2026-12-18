/* Academy part 1: M00–M10 (orientation, Python, environment, NumPy, pandas, statistics, EDA, visualization). */
MLDATA.lessons.push(
{id:"m00",t:"The data science project lifecycle",tr:"A",mod:"M00",fam:"Foundations",lvl:1,min:20,pre:[],
 obj:"name the stages of a data project in order and say what each hands to the next.",
 why:"Most failed projects fail at stage one (the wrong question) or stage four (a leaky split), not at the algorithm.",
 model:"A data project is a production line. Raw material (data) is received and inspected, a sealed sample is set aside for final audit, the rest is machined (preprocessed), a fixture (model) is tuned on it, and only then is the sealed sample measured.",
 tech:"Stages: 1 problem and decision, 2 data and its provenance, 3 inspection, 4 split, 5 exploration on training data, 6 preprocessing, 7 baseline, 8 models, 9 validation and selection, 10 one test evaluation, 11 interpretation and limits, 12 communication or deployment and monitoring.\nTask types: supervised (labels: classification for categories, regression for numbers), unsupervised (no labels: clustering, dimensionality reduction, anomaly detection), forecasting (time-ordered).",
 ex:"'Which lots will fail final inspection?' → unit: lot; label: fail yes/no; decision: extra inspection; error costs: escaped defect against wasted inspection; baseline: inspect none.",
 viz:{flow:["Problem and decision","Data and provenance","Inspect","Split (seal the test set)","Explore training data","Preprocess (fit on training only)","Baseline","Models","Validate and select","Test once","Interpret, state limits","Communicate, deploy, monitor"]},
 code:`stages = ["problem", "data", "inspect", "split", "explore", "preprocess",
          "baseline", "model", "validate", "test", "interpret", "communicate"]
for i, s in enumerate(stages, start=1):
    note = "  <- test set sealed from here" if s == "split" else ""
    print(f"{i:>2}. {s}{note}")
print("stages after the split:", len(stages) - stages.index("split") - 1)`,
 notes:[["enumerate(x, start=1)","yields (position, item) pairs, counting from 1"],["f\"{i:>2}\"","right-align the number in 2 characters"],["x if cond else y","pick one of two values in a single line"]],
 quiz:[{q:"Why is the split placed before exploration?",o:["So patterns in the test rows cannot shape modeling choices","It makes training faster","Charts need fewer rows","It is only a convention"],a:0,h:"What is the test set for?",w:"Anything you decide after looking at test rows makes the final score optimistic."},
  {q:"'Group machines by vibration signature, no failure labels available' is which task type?",o:["Unsupervised clustering","Classification","Regression","Forecasting"],a:0,h:"No labels.",w:"Without labels you describe structure; you do not predict a known answer."}],
 pit:["Starting with an algorithm instead of a decision.","No baseline.","Treating a classroom result as deployment-ready."],
 alt:"For process improvement work, the lifecycle maps onto DMAIC: Define, Measure, Analyze (stages 1–5), Improve (model and act), Control (monitor).",
 ie:"Before modeling scrap, write the decision: 'hold a lot for 100% inspection when predicted scrap risk exceeds X'. That sentence determines label, metric and threshold.",
 iq:"Walk me through how you approach a new prediction problem.",ia:"Decision and cost of errors; unit and label; data audit; split strategy matched to deployment; baseline; simple model first; validation; limits; monitoring.",
 xfer:"Pick a process you know from past work. Write its unit of observation, label, decision, two error costs and do-nothing baseline.",ms:[]},

{id:"m01",t:"Python 1: values, types and operators",tr:"A",mod:"M01",fam:"Python",lvl:1,min:30,pre:[],
 obj:"predict the value and type of simple expressions and explain assignment versus comparison.",
 why:"Every pandas or scikit-learn line is built from these pieces. Most beginner errors are type errors.",
 model:"A variable is a label tied to a value, like a tag on a bin. `=` ties the tag. `==` asks whether two bins hold equal things and answers True or False.",
 tech:"Types: `int` (7), `float` (7.5), `str` ('7'), `bool` (True/False), `None` (nothing).\nOperators: `+ - * /` (true division, always float), `//` (floor division), `%` (remainder), `**` (power). Comparison: `== != < <= > >=`. Logic: `and`, `or`, `not`.\nPrecedence: `**`, then `* / // %`, then `+ -`, then comparisons, then `not`, `and`, `or`.\nf-strings: `f\"{x:.2f}\"` inserts x with 2 decimals. Indentation defines blocks; `#` starts a comment.",
 ex:"`units = 480; good = 451` → `good / units` is 0.9395…, `units // 7` is 68, `units % 7` is 4, `good == units` is False, `type(good / units)` is float.",
 viz:{table:{head:["Expression","Value","Type"],rows:[["7 / 2","3.5","float"],["7 // 2","3","int"],["7 % 2","1","int"],["2 ** 3","8","int"],["'7' + '2'","'72'","str"],["7 == 7.0","True","bool"],["not (3 > 2 and 1 > 2)","True","bool"]]},note:"Predict each row before reading the answer."},
 code:`units, good = 480, 451
yield_rate = good / units
print(type(units), type(yield_rate), type("451"), type(good == units))
print(f"yield {yield_rate:.1%}, scrap {units - good} units")
print(7 // 2, 7 % 2, 2 ** 3, "7" + "2", 7 == 7.0)
takt_ok = yield_rate > 0.9 and units >= 400      # both must be True
print("target met:", takt_ok)`,
 notes:[["a, b = 1, 2","assign two names at once"],["type(x)","ask what kind of value x is"],["{x:.1%}","format as a percentage with 1 decimal"],["and","True only when both sides are True"]],
 quiz:[{q:"What does 17 // 5 + 17 % 5 evaluate to?",n:5,tol:0,h:"Floor division gives 3; the remainder is 2.",w:"3 + 2 = 5."},
  {q:"`x = 5` followed by `x == 6` gives:",o:["False, and x is still 5","x becomes 6","An error","True"],a:0,h:"One equals sign assigns, two compare.",w:"`==` only asks a question."}],
 pit:["`'7' + 2` raises TypeError: text and number do not add.","Using `=` inside a condition.","Floating-point surprises: `0.1 + 0.2 == 0.3` is False; compare with a tolerance."],
 alt:"For exact decimal money arithmetic use the `decimal` module; for data work floats are standard.",
 ie:"OEE (overall equipment effectiveness) = availability × performance × quality: three float multiplications, each a ratio you compute with `/`.",
 iq:"What is the difference between `/` and `//` in Python?",ia:"`/` is true division returning a float; `//` floors to the integer below; with negatives it floors toward minus infinity; `%` gives the matching remainder.",
 xfer:"Write six lines that compute first-pass yield, scrap count and whether yield beats a target, for numbers you choose. Predict every printed value before running.",ms:[]},

{id:"m02",t:"Python 2: collections, loops, functions and errors",tr:"A",mod:"M02",fam:"Python",lvl:1,min:45,pre:["m01"],
 obj:"choose between list, tuple, dict and set; write a loop, a comprehension and a function with a return value; read a traceback.",
 why:"Lists and dicts are how you hold column names, parameter grids and results. Functions are how you stop repeating yourself.",
 model:"A list is a numbered rack. A dict is a labeled drawer cabinet. A tuple is a sealed rack. A set is a bag with no duplicates. A function is a fixture: put inputs in, get one result out with `return`.",
 tech:"Indexing starts at 0; `x[-1]` is the last item; slice `x[1:3]` takes positions 1 and 2 (end excluded).\n`for item in items:` repeats a block. `if / elif / else` branches. Comprehension: `[f(v) for v in items if cond]`.\n`def name(a, b=2): return a * b` defines a function; `b=2` is a default; call by position or keyword. Names created inside a function are local.\n`print` shows a value; `return` hands it back to the caller. A function without `return` gives `None`.\n`try: … except ValueError as e: …` handles an expected failure. Lists and dicts are mutable; `b = a` makes a second name for the same list, `a.copy()` makes a new one.\nA class bundles data with functions (methods): `model.fit(X)` calls the method `fit` that belongs to the object `model`.",
 ex:"readings = [71, 68, 90, 69] → `[r for r in readings if r > 70]` is [71, 90]; `{'A': 2, 'B': 5}['B']` is 5; `readings[1:3]` is [68, 90].",
 viz:{table:{head:["Type","Written as","Ordered","Changeable","Typical use here"],rows:[["list","[1, 2, 3]","yes","yes","column names, scores"],["tuple","(30000, 24)","yes","no","shape, fixed pairs"],["dict","{'C': 1.0}","by key","yes","parameter grids, results"],["set","{1, 2}","no","yes","unique values"]]}},
 code:`readings = [71.2, 68.4, 90.1, 69.9, 74.3]

def over_limit(values, limit=70.0):
    """Return the readings above the limit."""
    return [v for v in values if v > limit]

high = over_limit(readings)
print(high, len(high), readings[-1], readings[1:3])
counts = {}
for shift in ["day", "night", "day", "day"]:
    counts[shift] = counts.get(shift, 0) + 1     # accumulator pattern
print(counts)
try:
    float("n/a")
except ValueError as err:
    print("could not convert:", err)
a = [1, 2]; b = a; b.append(3); print(a)       # same list under two names`,
 notes:[["def f(x, limit=70.0):","define a function; limit has a default"],["return","hand the result back; the function stops here"],["counts.get(k, 0)","value for k, or 0 if k is not there yet"],["try / except","run the risky line; on that error, run the handler instead of crashing"]],
 quiz:[{q:"x = [10, 20, 30, 40]. What is x[1:3]?",o:["[20, 30]","[10, 20, 30]","[20, 30, 40]","[10, 20]"],a:0,h:"Start is included, end is excluded, counting from 0.",w:"Positions 1 and 2."},
  {q:"A function computes a value and prints it but has no return statement. `result = f(3)` makes result equal to:",o:["None","the printed value","3","an error"],a:0,h:"print shows; return gives back.",w:"Without return a function returns None, a common source of 'NoneType' errors."}],
 pit:["Changing a list through a second name by accident.","Off-by-one errors with slices.","A bare `except:` that hides every error, including typos."],
 alt:"When a loop does arithmetic on every element, a NumPy array does it faster and in one line (m04).",
 ie:"A dict of {machine: [downtime minutes]} and a loop that sums each list is a complete Pareto analysis in eight lines.",
 iq:"What is the difference between a list and a tuple, and when would you use a dict?",ia:"List mutable, tuple immutable; both ordered. Dict maps keys to values for lookup by name. Mutability matters for function arguments and for use as dict keys.",
 xfer:"Write `oee(availability, performance, quality)` that returns the product and raises ValueError when any input is outside 0–1. Test it with one good and one bad call.",ms:[]},

{id:"m03",t:"Environments, imports, notebooks, Git and tests",tr:"A",mod:"M03",fam:"Python",lvl:1,min:35,pre:["m02"],
 obj:"explain kernel state, install and import a package, call an API, and make a first commit and a first test.",
 why:"'It works on my machine' and 'it worked yesterday' are environment problems, not modeling problems.",
 model:"The kernel is the running engine that remembers every variable. Cells are instructions you send it, in whatever order you click. A virtual environment is a separate toolbox per project so upgrades in one do not break another.",
 tech:"`pip install pandas` installs; `import pandas as pd` loads. Built-ins (`len`, `print`, `open`) need no import; standard library (`json`, `math`, `pathlib`) ships with Python; third-party (`numpy`, `sklearn`) must be installed.\nNotebook rule: Restart and Run All before trusting any result.\nPaths: prefer relative paths (`data/file.csv`) from the project folder.\nAPI: a URL that returns data, usually JSON, which `json.loads` turns into dicts and lists.\nGit: `git init`, `git add file`, `git commit -m \"message\"` records a snapshot; `git log` lists them; `.gitignore` keeps data and secrets out.\nTest: a function whose name starts with `test_` containing `assert` statements, run with `pytest`.\nDebugging: read the last line of the traceback first, then the line number.",
 ex:"A traceback ending `KeyError: 'defualt'` at line 12 says: line 12 asked for a column name that does not exist (a typo).",
 viz:{flow:["Create environment: python -m venv .venv","Install: pip install pandas scikit-learn","Record: pip freeze > requirements.txt","Write code and tests","Restart kernel, Run All","git add, git commit"],note:"In Colab the environment is created for you; record versions with pip freeze anyway."},
 code:`import json, math, sys
from pathlib import Path

payload = '{"machine": "A7", "readings": [71.2, 68.4, 90.1]}'    # what an API response body looks like
data = json.loads(payload)
print(data["machine"], max(data["readings"]))

def scrap_rate(scrapped, total):
    if total <= 0:
        raise ValueError("total must be positive")
    return scrapped / total

def test_scrap_rate():
    assert math.isclose(scrap_rate(3, 120), 0.025)
test_scrap_rate(); print("test passed")
print(Path("data") / "file.csv", "| python", sys.version.split()[0])`,
 notes:[["json.loads(text)","turn JSON text into Python dicts and lists"],["raise ValueError(…)","signal a problem to the caller on purpose"],["assert","fails loudly when the condition is False"],["Path('data') / 'file.csv'","build a path that works on any operating system"]],
 quiz:[{q:"You delete a cell that defined `df`, but later cells still run. Why?",o:["The kernel still holds df in memory until it restarts","Notebooks save variables in the file","pandas recreated it","Deleted cells still run"],a:0,h:"Where do variables live?",w:"State lives in the kernel. Restart and Run All exposes the hidden dependency."},
  {q:"Which file should normally be listed in .gitignore?",o:["A file of API keys","The README","Your source code","requirements.txt"],a:0,h:"What must never be published?",w:"Secrets and large or private data stay out of the repository."}],
 pit:["Installing into one environment and running another.","Absolute paths that exist only on your laptop.","Committing data files or credentials."],
 alt:"Conda or uv instead of venv; the idea of one isolated environment per project is the same.",
 ie:"Plant IT will ask for exact package versions before a script touches a production historian. `requirements.txt` is that list.",
 iq:"A colleague cannot reproduce your notebook's results. What do you check?",ia:"Run order from a clean kernel; library versions; random seeds; data file version and path; hidden manual steps.",
 xfer:"In a new folder: write the function and test above in two files, run pytest, and make one Git commit. Note each command you used.",ms:[]},

{id:"m04",t:"NumPy: arrays, shape, axis and vectorization",tr:"A",mod:"M04",fam:"Data manipulation",lvl:1,min:35,pre:["m02"],
 obj:"trace an array's shape through slicing and aggregation, and replace a loop with a vectorized expression.",
 why:"pandas columns and scikit-learn inputs are NumPy arrays underneath. Shape errors are the most common fit-time failure.",
 model:"An array is a block of same-type numbers on a grid. `shape` gives the grid's size per dimension. An aggregation along an axis crushes the block flat in that direction.",
 tech:"A vector is 1-D, shape (n,). A matrix is 2-D, shape (rows, columns). `dtype` is the element type.\n`a.sum(axis=0)` collapses rows (one result per column); `axis=1` collapses columns (one per row).\nVectorization: `a * 2` multiplies every element without a Python loop.\nBroadcasting: shapes (3, 4) and (4,) combine because trailing dimensions match; the smaller is stretched.\nBoolean mask: `a[a > 70]` keeps elements where the condition is True.\nRandom: `rng = np.random.default_rng(42)` gives repeatable draws. `np.nan` marks missing; use `np.nanmean`.",
 ex:"A (3 machines × 4 hours). `A.mean(axis=1)` → 3 numbers (per machine). `A - A.mean(axis=0)` subtracts each hour's mean from its column by broadcasting.",
 viz:{lab:"numpy"},
 code:`import numpy as np

A = np.array([[12, 15, 11, 14], [20, 18, 22, 19], [9, 10, 8, 12]], dtype=float)
print(A.shape, A.dtype, A.ndim)
print("per machine:", A.mean(axis=1), "| per hour:", A.mean(axis=0))
centered = A - A.mean(axis=0)                 # broadcasting (3,4) - (4,)
print(centered.round(1)[0])
print("readings above 14:", A[A > 14])        # boolean mask
rng = np.random.default_rng(42)
print(rng.normal(loc=50, scale=2, size=3).round(2))
print(np.nanmean(np.array([1.0, np.nan, 3.0])))`,
 notes:[["np.array([...], dtype=float)","build an array; all elements share one type"],["axis=0 / axis=1","the dimension that is collapsed"],["A[A > 14]","mask: keep where True; result is 1-D"],["default_rng(42)","seeded random generator"]],
 quiz:[{q:"A has shape (3, 4). What is the shape of A.sum(axis=0)?",o:["(4,)","(3,)","(3, 4)","()"],a:0,h:"axis=0 is the one that disappears.",w:"Rows collapse, leaving one value per column."},
  {q:"A = np.array([2, 4, 6]). What is (A * 2 + 1).sum()?",n:27,tol:0,h:"Apply the arithmetic to each element first.",w:"[5, 9, 13] sums to 27."}],
 pit:["Confusing shape (n,) with (n, 1); scikit-learn wants X as 2-D.","Integer arrays silently truncating floats you assign into them.","A slice is a view: editing it edits the original."],
 alt:"For labeled columns and mixed types use pandas; for very large arrays, chunked or GPU libraries.",
 ie:"Sensor matrix (time × channel): `axis=0` statistics per channel are what a scaler learns; `axis=1` gives a per-timestamp summary.",
 iq:"What is broadcasting?",ia:"Rules letting arrays of different shapes combine: align from the last dimension; sizes must match or be 1; the size-1 dimension is stretched without copying.",
 xfer:"Build a 5 × 3 array of your own numbers, standardize each column with one broadcast expression, and verify the column means are 0.",ms:[]},

{id:"m05",t:"pandas 1: DataFrames, selection and filtering",tr:"A",mod:"M05",fam:"Data manipulation",lvl:1,min:40,pre:["m04"],
 obj:"load a file, inspect it, select rows and columns with loc and iloc, filter with a mask, and handle missing values.",
 why:"Roughly the first half of any analysis is this.",
 model:"A DataFrame is a spreadsheet with named columns and an index down the side. A Series is one column. A filter asks every row a yes/no question and keeps the yeses.",
 tech:"Read: `pd.read_csv`, `read_excel`, `read_json`, `read_parquet` (columnar, typed, compact).\nInspect: `df.shape`, `df.head()`, `df.dtypes`, `df.info()`, `df.describe()`.\nSelect: `df['col']` (Series), `df[['a', 'b']]` (DataFrame), `df.loc[rows, cols]` by label or mask, `df.iloc[i, j]` by position.\nFilter: `df[df['temp'] > 70]`; combine with `&` and `|`, each condition in parentheses.\nMissing: `df.isna().sum()`, `dropna()`, `fillna(value)`. Sort: `sort_values('col')`. New column: `df['rate'] = df['bad'] / df['n']`.",
 ex:"8 rows, filter `temp_C > 70` keeps 4. `df.loc[df['machine'] == 'B', 'defects'].mean()` averages defects over B's rows only.",
 viz:{lab:"table"},
 code:`import pandas as pd, numpy as np

df = pd.DataFrame({"machine": ["A", "A", "B", "B", "C", "C"],
                   "temp_C": [68, 74, 71, np.nan, 66, 70],
                   "defects": [2, 5, 3, 9, 1, 2]})
print(df.shape, df.dtypes.to_dict())
print(df.isna().sum().to_dict())
hot = df[(df["temp_C"] > 69) & (df["defects"] >= 3)]      # two conditions, each in parentheses
print(hot)
print(df.loc[df["machine"] == "B", "defects"].mean())    # rows by mask, column by label
print(df.iloc[0, 1])                                     # first row, second column, by position
df["temp_C"] = df["temp_C"].fillna(df["temp_C"].median())
print(df.sort_values("defects", ascending=False).head(2))`,
 notes:[["df[mask]","keep rows where mask is True"],["&  |","element-wise and / or; never the words `and` / `or` on Series"],[".loc[rows, cols]","label-based selection"],[".iloc[i, j]","position-based selection"],[".fillna(v)","replace missing values with v"]],
 quiz:[{q:"Which expression correctly keeps rows where temp > 70 and defects > 3?",o:["df[(df['temp'] > 70) & (df['defects'] > 3)]","df[df['temp'] > 70 and df['defects'] > 3]","df[df['temp'] > 70 & df['defects'] > 3]","df.loc['temp' > 70]"],a:0,h:"Parentheses around each condition, and the symbol &.",w:"`and` fails on Series; without parentheses `&` binds before `>`."},
  {q:"df has 6 rows; column temp_C has one NaN. How many rows does df.dropna() return?",n:5,tol:0,h:"dropna removes rows containing any missing value.",w:"6 − 1 = 5."}],
 pit:["Chained indexing (`df[df.a > 1]['b'] = 0`) that silently edits a copy; use `.loc`.","Filling missing values with a statistic computed on all rows before splitting.","Reading numbers stored as text; check `dtypes`."],
 alt:"SQL does the same selection and filtering inside a database (m27); Polars is a faster DataFrame library with similar ideas.",
 ie:"Filtering a downtime log to `reason == 'changeover'` and `duration > 30` is a SMED (single-minute exchange of die) starting point.",
 iq:"What is the difference between loc and iloc?",ia:"loc selects by index labels and boolean masks, end-inclusive on label slices; iloc by integer position, end-exclusive. Use loc for assignments to avoid copy issues.",
 xfer:"Load any CSV you have. Report its shape, missing counts per column, and the result of one two-condition filter with the row count you predicted beforehand.",ms:[]},

{id:"m06",t:"pandas 2: groupby, merge, reshape, dates and data flows",tr:"A",mod:"M06",fam:"Data manipulation",lvl:2,min:45,pre:["m05"],
 obj:"aggregate by group, join two tables without multiplying rows, reshape long to wide, work with dates, and validate a table before use.",
 why:"Real data arrives as several tables. A wrong join silently doubles your rows and your defect counts.",
 model:"groupby is split–apply–combine: sort parts into bins by a key, measure each bin, stack the results. A merge matches rows from two tables on a key, like looking up a part number in a price list.",
 tech:"`df.groupby('line')['scrap'].agg(['sum', 'mean'])`.\n`left.merge(right, on='lot', how='left', validate='many_to_one')`: `how` is left, right, inner or outer; `validate` raises if the key relationship is not what you claim.\nReshape: `pivot_table(index, columns, values, aggfunc)` long → wide; `melt` wide → long.\nDates: `pd.to_datetime`, `.dt.dayofweek`, `resample('W').sum()`.\nDuplicates: `df.duplicated(subset=['lot'])`.\nETL (extract, transform, load) transforms before storing; ELT loads raw first and transforms in the warehouse. Schema validation = checking column names, types and ranges on arrival. Data lineage = a record of which source and which steps produced each table.",
 ex:"Orders (5 rows) merged to a customer table where one customer appears twice gives 6 rows, not 5. `validate='many_to_one'` would have raised instead.",
 viz:{flow:["orders: 5 rows, key = customer","customers: should be 1 row per customer","merge on customer, how='left'","check: len(result) == len(orders)","if not equal: the right table has duplicate keys"],note:"Row count before and after is the cheapest join test there is."},
 code:`import pandas as pd

prod = pd.DataFrame({"lot": [1, 2, 3, 4], "line": ["L1", "L1", "L2", "L2"], "units": [500, 480, 510, 495],
                     "date": pd.to_datetime(["2026-03-02", "2026-03-03", "2026-03-09", "2026-03-10"])})
qc = pd.DataFrame({"lot": [1, 2, 3, 4], "scrap": [12, 30, 8, 15]})
df = prod.merge(qc, on="lot", how="left", validate="one_to_one")
assert len(df) == len(prod)                                   # the join did not multiply rows
df["scrap_rate"] = df["scrap"] / df["units"]
print(df.groupby("line")["scrap_rate"].agg(["mean", "max"]).round(3))
print(df.set_index("date")["scrap"].resample("W").sum())
print(df.pivot_table(index="line", values="scrap", aggfunc="sum"))
# minimal schema check on arrival
assert set(["lot", "units", "scrap"]) <= set(df.columns) and (df["units"] > 0).all()`,
 notes:[[".groupby(key)[col].agg([...])","split by key, compute several statistics per group"],["how='left'","keep every row of the left table"],["validate='one_to_one'","raise if keys repeat on either side"],[".resample('W')","group a datetime index into weeks"]],
 quiz:[{q:"Left table has 100 rows. After a left merge the result has 130 rows. What happened?",o:["The right table has repeated keys, so some left rows matched more than once","The merge dropped rows","how='left' adds rows by design","The left table had missing values"],a:0,h:"A left join keeps left rows; what can add rows?",w:"Each extra match duplicates the left row. Deduplicate or aggregate the right table first."},
  {q:"Scrap by line: L1 has lots with scrap 12 and 30; L2 has 8 and 15. What is groupby('line')['scrap'].sum() for L1?",n:42,tol:0,h:"Add L1's two lots.",w:"12 + 30 = 42."}],
 pit:["Averaging rates across groups of unequal size instead of dividing total scrap by total units.","Timezone-naive timestamps from two systems.","No record of which extract a table came from."],
 alt:"Do heavy joins and aggregations in SQL where the data lives (m27) and bring back the summary.",
 ie:"Joining the MES (manufacturing execution system) production table to the quality table on lot number is the standard first step of any yield analysis.",
 iq:"How do you verify a join is correct?",ia:"Know the key cardinality; row counts before and after; validate argument; check unmatched keys with an indicator; spot-check a few rows by hand.",
 xfer:"Make two small tables with a deliberately duplicated key, merge them, show the row inflation, then fix it two ways (deduplicate, aggregate).",ms:[]},

{id:"m07",t:"Descriptive statistics and distributions",tr:"A",mod:"M07",fam:"Statistics",lvl:1,min:35,pre:["m04"],
 obj:"compute and interpret mean, median, standard deviation, percentiles, IQR and correlation, with units.",
 why:"Summary numbers are how you describe a process before and after a change. Choosing the wrong one misleads.",
 model:"The mean is the balance point; one extreme value drags it. The median is the middle part on the conveyor; extremes do not move it. Standard deviation is the typical distance from the mean.",
 tech:"mean = Σx / n. variance = Σ(x − mean)² / (n − 1) for a sample; standard deviation (SD) = √variance, in the data's units.\nPercentile p: value below which p% of data fall. Q1 = 25th, Q3 = 75th, IQR = Q3 − Q1.\nSkew: a long right tail pulls the mean above the median.\nCovariance measures joint movement in mixed units; Pearson correlation r = covariance / (SD_x · SD_y), unitless, −1 to 1, straight-line only.\nA contingency table counts combinations of two categorical variables.\nNormal distribution: about 68% within 1 SD, 95% within 2, 99.7% within 3.",
 ex:"Cycle times (s): 12, 15, 14, 13, 16, 15, 90. Mean = 25.0, median = 15. Remove the 90: mean = 14.2, median = 14.5. The median barely moved.",
 viz:{bars:[["mean with outlier (s)",25],["median with outlier",15],["mean without outlier",14.17],["median without outlier",14.5]],max:30,note:"One 90-second cycle among seven shifts the mean by 10.8 s and the median by 0.5 s."},
 code:`import numpy as np, pandas as pd

x = pd.Series([12, 15, 14, 13, 16, 15, 90], name="cycle_s")
print("mean", round(x.mean(), 2), "| median", x.median(), "| sd", round(x.std(), 2))
q1, q3 = x.quantile([0.25, 0.75])
print("Q1", q1, "Q3", q3, "IQR", q3 - q1, "| skew", round(x.skew(), 2))
rng = np.random.default_rng(0)
temp = rng.normal(70, 3, 200)
defects = 0.5 * temp + rng.normal(0, 3, 200)
print("Pearson r:", round(np.corrcoef(temp, defects)[0, 1], 3))
print(pd.crosstab(pd.Series(["day", "night", "day", "night"]), pd.Series(["ok", "bad", "ok", "ok"])))`,
 notes:[[".std()","sample standard deviation (divides by n − 1)"],[".quantile(q)","value at fraction q of the sorted data"],["np.corrcoef(a, b)[0, 1]","Pearson correlation between a and b"],["pd.crosstab","contingency table of counts"]],
 quiz:[{q:"Data: 4, 6, 8, 10, 72. What is the median?",n:8,tol:0,h:"Sort and take the middle.",w:"The third of five sorted values is 8. The mean is 20."},
  {q:"Downtime per stop is strongly right-skewed. Which summary best describes a typical stop?",o:["Median","Mean","Maximum","Standard deviation"],a:0,h:"Which one ignores the long tail?",w:"The median is robust to a few very long stops; report the mean too if total downtime matters."}],
 pit:["Reporting a mean for skewed data without the median.","Reading r = 0 as 'no relationship'; it means no straight-line relationship.","Dropping units from a standard deviation."],
 alt:"Robust spread: IQR or MAD (median absolute deviation). Rank association: Spearman correlation.",
 ie:"Process capability Cp = (USL − LSL) / (6 · SD), where USL and LSL are the upper and lower specification limits. It is only as good as the SD estimate behind it.",
 iq:"When would you report the median instead of the mean?",ia:"Skewed data or outliers; when 'typical' matters more than total; mention both and the IQR; note that totals and costs still depend on the mean.",
 xfer:"Take 20 numbers from any process you know (or invent them), add one extreme value, and report how mean, median, SD and IQR each change.",ms:[]},

{id:"m08",t:"Probability and statistical inference",tr:"A",mod:"M08",fam:"Statistics",lvl:2,min:45,pre:["m07"],
 obj:"apply conditional probability and Bayes' rule, and interpret a confidence interval, a p-value and an effect size correctly.",
 why:"'The new setting reduced scrap' is an inference claim. You need to know how strong the evidence is and how big the effect is.",
 model:"Conditional probability narrows the crowd: of the parts flagged, what share are bad? A confidence interval is a net thrown by a procedure that catches the true value 95% of the times you use it. A p-value says how surprising your data would be if nothing had changed.",
 tech:"P(A | B) = P(A and B) / P(B). Bayes: P(bad | flagged) = P(flagged | bad) · P(bad) / P(flagged).\nExpected value = Σ value × probability.\nBinomial: count of successes in n independent trials. Normal: bell curve from many small additive effects.\nStandard error of a mean = SD / √n. 95% confidence interval ≈ mean ± 1.96 · SE.\nHypothesis test: assume no difference (null), compute how extreme the observed statistic is. p < 0.05 is a convention, not proof.\nEffect size (Cohen's d = difference / pooled SD) says how big; p says how detectable. Bootstrap: resample your data with replacement many times to get an interval without formulas.\nPrediction answers 'what will happen', inference 'what is the relationship', causation 'what happens if I intervene'.",
 ex:"2% of parts are bad. The test flags 90% of bad parts and 5% of good ones. P(flagged) = 0.02·0.9 + 0.98·0.05 = 0.067. P(bad | flagged) = 0.018 / 0.067 = 0.269. Three of four flags are false alarms.",
 viz:{bars:[["P(bad) before the test",2],["P(flagged)",6.7],["P(bad | flagged)",26.9],["P(bad | not flagged)",0.21]],unit:"%",max:100,note:"Illustrative inspection numbers from the worked example."},
 code:`import numpy as np
from scipy import stats

p_bad, sens, fpr = 0.02, 0.90, 0.05
p_flag = p_bad * sens + (1 - p_bad) * fpr
print("P(bad | flagged):", round(p_bad * sens / p_flag, 3))

rng = np.random.default_rng(1)
old = rng.normal(15.0, 1.2, 40)      # cycle time before, seconds
new = rng.normal(14.4, 1.2, 40)      # after the change
t, p = stats.ttest_ind(old, new)
d = (old.mean() - new.mean()) / np.sqrt((old.var(ddof=1) + new.var(ddof=1)) / 2)
print("difference:", round(old.mean() - new.mean(), 2), "s | p-value:", round(p, 4), "| Cohen d:", round(d, 2))
boot = [rng.choice(old, 40).mean() - rng.choice(new, 40).mean() for _ in range(2000)]
print("95% bootstrap interval for the difference:", np.percentile(boot, [2.5, 97.5]).round(2))`,
 notes:[["stats.ttest_ind(a, b)","two-sample t-test: returns statistic and p-value"],["var(ddof=1)","sample variance, dividing by n − 1"],["rng.choice(x, 40)","resample 40 values with replacement"],["np.percentile(b, [2.5, 97.5])","the middle 95% of the bootstrap results"]],
 quiz:[{q:"1% of units are defective. A test catches 80% of defectives and falsely flags 10% of good units. Of flagged units, what percent are defective? (one decimal)",n:7.5,tol:0.1,h:"P(flag) = 0.01·0.8 + 0.99·0.10.",w:"0.008 / 0.107 = 7.5%."},
  {q:"A 95% confidence interval for mean cycle time is 14.1 to 14.9 s. Which statement is correct?",o:["The procedure that produced it captures the true mean in 95% of repeated samples","95% of cycles fall between 14.1 and 14.9 s","There is a 95% probability the sample mean is in the interval","The true mean changes 5% of the time"],a:0,h:"The interval is about the mean, and the 95% is about the method.",w:"It is a statement about the procedure's coverage, not about individual cycles."}],
 pit:["Reading p < 0.05 as 'the effect is large' or 'the null is false'.","Ignoring base rates (the 2% in the example).","Testing many things and reporting only the significant one."],
 alt:"Bayesian estimation gives a direct probability statement about the parameter, at the price of choosing a prior (lesson x05).",
 ie:"A gauge R&R (repeatability and reproducibility) study and a before/after kaizen comparison are both inference problems: is the difference real, and is it big enough to matter?",
 iq:"What is a p-value?",ia:"Probability of data at least this extreme if the null hypothesis were true; not the probability the null is true; depends on sample size; pair with effect size and interval.",
 xfer:"Rerun the code with n = 400 per group and a true difference of 0.1 s. Report p and d, and explain why 'significant' and 'important' differ.",ms:[]},

{id:"m09",t:"Data quality and exploratory analysis",tr:"A",mod:"M09",fam:"EDA and visualization",lvl:2,min:40,pre:["m05","m07"],
 obj:"audit a dataset with a checklist and tie each finding to a decision.",
 why:"A model trained on a mislabeled or leaky column produces confident nonsense. The audit is where you catch it.",
 model:"Incoming inspection for data: count it, check the paperwork (data dictionary), measure a sample, quarantine what looks wrong, and write down what you accepted and why.",
 tech:"Checklist: unit of observation and key; target definition and time window; each column's type, unit and meaning; availability at prediction time; missingness per column and whether it is random; duplicates and what they mean; impossible values; outliers (error or real?); class balance; group and time structure; columns that leak the answer.\nMissingness types: completely at random, dependent on other observed columns, or dependent on the missing value itself.\nSampling bias: who or what is absent from the data?\nDo exploratory analysis on the training portion once the split exists. Exploration generates hypotheses; it does not confirm them.",
 ex:"A column 'repair_ticket_id' filled only for machines that later failed predicts failure perfectly and is useless: it does not exist at prediction time. That is target leakage.",
 viz:{table:{head:["Finding","Question to ask","Decision it changes"],rows:[["7% missing in one sensor","Is it missing when the machine is off?","impute, flag, or model 'off' explicitly"],["35 duplicate rows","Same event twice, or distinct units?","deduplicate or keep"],["Value 9999","Error code or real?","recode to missing"],["Column known only after the outcome","Available at prediction time?","drop (leakage)"],["3% positives","What does do-nothing score?","metric and split choice"]]}},
 code:`import numpy as np, pandas as pd

rng = np.random.default_rng(3)
n = 500
df = pd.DataFrame({"machine": rng.integers(1, 21, n), "temp_C": rng.normal(70, 4, n),
                   "pressure": rng.normal(5, 0.5, n), "failed": (rng.random(n) < 0.04).astype(int)})
df.loc[rng.choice(n, 35, replace=False), "pressure"] = np.nan
df.loc[5, "temp_C"] = 9999                                   # an error code hiding as a reading
df["repair_ticket"] = np.where(df["failed"] == 1, 1, np.nan)  # exists only after failure: leakage
audit = pd.DataFrame({"dtype": df.dtypes.astype(str), "missing_%": (df.isna().mean() * 100).round(1),
                      "unique": df.nunique(), "min": df.min(numeric_only=True), "max": df.max(numeric_only=True)})
print(audit)
print("positives:", df["failed"].mean(), "| rows per machine:", round(n / df["machine"].nunique(), 1))
print("leak check, corr with target:", df[["temp_C", "pressure"]].corrwith(df["failed"]).round(2).to_dict())`,
 notes:[["df.isna().mean()","share missing per column"],["df.nunique()","distinct values per column"],["np.where(cond, a, b)","a where cond is True, else b"],[".corrwith(target)","correlation of each column with the target; near ±1 is a leak warning"]],
 quiz:[{q:"A feature is recorded two days after the event you are predicting. You should:",o:["Exclude it: it is not available at prediction time","Keep it: it is highly predictive","Impute it","Scale it"],a:0,h:"Could the model have this value when it must decide?",w:"That is target leakage. The model would look excellent in testing and fail in use."},
  {q:"A sensor reads exactly 9999 in 12 rows. Best first action:",o:["Find out what 9999 means; likely recode to missing","Delete the 12 rows","Keep as is; outliers are informative","Clip to the 99th percentile"],a:0,h:"Is it a measurement?",w:"Sentinel codes are not readings. Ask, then recode, and consider a 'was missing' flag."}],
 pit:["Deleting outliers because they are inconvenient.","Exploring on all rows including the test set.","No written record of cleaning decisions."],
 alt:"Automated profiling (ydata-profiling) and validation libraries (pandera, Great Expectations) run the checklist on every new batch.",
 ie:"Historian data often carries the last good value forward during outages. A flat line is a data quality finding, not a stable process.",
 iq:"How do you check a dataset for leakage?",ia:"Timeline of when each column is known; suspiciously strong single features; IDs and post-event fields; duplicates across splits; preprocessing fitted on all data; too-good results as a trigger.",
 xfer:"Run the audit table on a dataset of yours and list three findings with the decision each one changes.",ms:[]},

{id:"m10",t:"Visualization with Matplotlib and Seaborn",tr:"A",mod:"M10",fam:"EDA and visualization",lvl:2,min:40,pre:["m07"],
 obj:"choose the chart that fits a question, build it with figure and axes, and state what it does and does not show.",
 why:"A chart is an argument. Reviewers will test whether your claim follows from what is drawn.",
 model:"Every chart maps data to marks: position, length, color. Position and length are read accurately; area, angle and color intensity are read poorly. Pick the mark that makes your comparison easy.",
 tech:"Question → chart: distribution of one number → histogram or density (KDE); number by group → boxplot; two numbers → scatterplot; counts or rates by category → bar; over time → line; many pairwise correlations → heatmap; model residuals against fitted values → residual plot.\nMatplotlib: `fig, ax = plt.subplots()` creates a figure (the page) and axes (one plot). `ax.hist`, `ax.scatter`, `ax.plot`, `ax.bar`, then `ax.set_xlabel`, `set_ylabel`, `set_title`.\nSeaborn draws statistical plots from a DataFrame: `sns.boxplot(data=df, x='line', y='cycle_s', ax=ax)`.\nRules: label axes with units; start bar axes at zero; same scale when comparing panels; state n. Interactive plotting (Plotly) adds hover and zoom for exploration.",
 ex:"To show that night shift has more variable cycle time, a boxplot by shift beats two means: it shows median, spread and outliers at once.",
 viz:{table:{head:["Question","Chart","Watch for"],rows:[["How are cycle times distributed?","histogram / KDE","bin width changes the story"],["Do lines differ?","boxplot by line","unequal n per group"],["Does temperature relate to defects?","scatterplot","overplotting; correlation is not cause"],["How did scrap move over weeks?","line","aggregation hides spikes"],["Which features move together?","correlation heatmap","linear only"],["Did the regression miss structure?","residual plot","curves or funnels"]]}},
 code:`import matplotlib
matplotlib.use("Agg")                      # draw without a screen; remove this line in a notebook
import matplotlib.pyplot as plt, numpy as np, pandas as pd, seaborn as sns

rng = np.random.default_rng(0)
df = pd.DataFrame({"shift": np.repeat(["day", "night"], 100),
                   "cycle_s": np.r_[rng.normal(15, 1.0, 100), rng.normal(15.3, 2.2, 100)]})
fig, axes = plt.subplots(1, 2, figsize=(9, 3.5))
axes[0].hist(df["cycle_s"], bins=25); axes[0].set_xlabel("cycle time (s)"); axes[0].set_ylabel("count")
sns.boxplot(data=df, x="shift", y="cycle_s", ax=axes[1]); axes[1].set_ylabel("cycle time (s)")
fig.suptitle("Cycle time, n = 200"); fig.tight_layout(); fig.savefig("cycle.png", dpi=80)
print(df.groupby("shift")["cycle_s"].agg(["median", "std"]).round(2))`,
 notes:[["plt.subplots(1, 2)","one figure with two axes side by side"],["ax.hist(x, bins=25)","histogram with 25 bins"],["sns.boxplot(data=, x=, y=, ax=)","draw onto a specific axes"],["fig.savefig","write the figure to a file"]],
 quiz:[{q:"You want to compare the spread of cycle time across four lines. Best chart:",o:["Boxplot by line","Pie chart","Single histogram of all lines","Line chart"],a:0,h:"Which chart shows center, spread and outliers per group?",w:"Side-by-side boxplots put four distributions on one scale."},
  {q:"A bar chart of yield starts its y-axis at 90% and shows line B's bar twice as tall as line A's (92% vs 91%). The problem:",o:["A truncated axis exaggerates a one-point difference","Bars should be pies","Yield cannot be charted","Nothing"],a:0,h:"Bar length encodes the value.",w:"Bars must start at zero, or use points on a clearly labeled zoomed axis."}],
 pit:["Unlabeled axes and missing units.","Dual y-axes that invite false correlation.","Too many colors; color should encode one thing."],
 alt:"For control charts over time see lesson x08; for dashboards, Plotly or Power BI.",
 ie:"A Pareto chart (bars sorted by downtime, cumulative line) is the standard picture for 'where do we start'.",
 iq:"How do you decide which chart to use?",ia:"Start from the question and variable types; choose the mark read most accurately; keep scales honest; annotate n and units; say what the chart cannot show.",
 xfer:"Recreate one chart from a past report of yours with labeled axes, units, n in the title and a one-sentence caption stating the finding and one limit.",ms:[]}
);
