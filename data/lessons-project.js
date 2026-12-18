/* Project track: 16 lessons that follow the credit-default notebook cell by cell.
   Project numbers come from analysis/verified_results.json (re-run 17 Dec 2026). Code samples use stand-in data so they run anywhere. */
MLDATA.lessons.push(
{id:"p01",t:"One row, one client, and the 22% that sets the bar",tr:"P",src:"cell 5",mod:"M05",fam:"Project: credit default",lvl:1,min:35,pre:[],
 obj:"read a table's shape, explain why the mean of a 0/1 column is a rate, and judge accuracy against the do-nothing baseline.",
 why:"An interviewer's first question about any classifier is whether its accuracy is good. You cannot answer without the share of the majority class.",
 model:"The dataset is a cabinet of 30,000 index cards, one per client, each with 23 filled boxes and one outcome stamp. An inspector who stamps PASS on every unit of a line with 22% defects is right 78% of the time and catches nothing.",
 tech:"`df.shape` is (rows, columns). For a 0/1 column the mean equals the share of ones. If a share p is positive, always predicting negative has accuracy 1 − p and recall 0.\nYour data: p = 6,636 / 30,000 = 0.2212, so the bar is 0.7788.",
 ex:"Ten clients with targets 0 0 1 0 0 0 1 0 0 0: mean = 2/10 = 0.2. Always-no is right on 8 of 10 (0.8) and catches 0 of 2.",
 data:"Your notebook's cell 5 output and the re-run test confusion matrices.",
 viz:{bars:[["Always 'no default' (test accuracy %)",77.88],["Logistic regression",80.88],["Random Forest (final)",81.57]],max:100,note:"6,000 test clients at threshold 0.5. The full interactive version of this lesson, with the line-by-line code explorer and two labs, is on the original studio page (Projects tab, first link)."},
 code:`import numpy as np, pandas as pd

# stand-in with the same default rate as your data
rng = np.random.default_rng(0)
df = pd.DataFrame({"LIMIT_BAL": rng.integers(1, 50, 1000) * 10000,
                   "default": (rng.random(1000) < 0.2212).astype(int)})
print(df.shape)                       # (rows, columns)
rate = df["default"].mean()           # mean of 0/1 = share of ones
lazy = np.zeros(len(df), dtype=int)   # predict "no default" for everyone
print(round(rate, 3), round((lazy == df["default"]).mean(), 3))`,
 notes:[["df.shape","attribute, no parentheses: a (rows, columns) tuple"],["df[\"default\"]","square brackets pick one column (a Series)"],[".mean()","method call: sum divided by count"],["np.zeros(n, dtype=int)","an array of n zeros: the lazy inspector's predictions"]],
 quiz:[{q:"A test set has 6,000 clients and 1,327 defaulted. Accuracy of always predicting 'no default', in percent?",n:77.88,tol:0.1,h:"It is right about everyone who did not default.",w:"(6,000 − 1,327) / 6,000 = 77.88%."},
  {q:"That model's recall for defaulters is:",o:["0%","22.12%","77.88%","100%"],a:0,h:"Recall = defaulters caught / all defaulters.",w:"It never flags anyone, so it catches none."}],
 pit:["Reporting accuracy with no baseline beside it.","Writing `df['default'].mean` without parentheses: it prints the method, not a number.","Reading `header=1` as 'one header row'. It is a position counted from 0."],
 alt:"When classes are unbalanced, lead with recall, precision and PR AUC (lesson p08, p09).",
 ie:"A press line with 3% scrap: a vision system that is '96% accurate' is worse than passing every part (97%). Ask for scrap caught and good parts rejected.",
 iq:"Your model is 82% accurate. Why is that not enough to call it good?",ia:"State the base rate (22% default). Always-no scores 78%. The gain is 3.7 points. At threshold 0.5 it misses 866 of 1,327 defaulters. Whether that is acceptable depends on error costs.",
 xfer:"Open any labeled dataset you have. Compute the majority-class share and write one sentence: 'A model must beat __% accuracy and catch more than 0% of the rare class.'",ms:["logreg","rf"]},

{id:"p02",t:"Imports and the notebook environment",tr:"P",src:"cell 3",mod:"M03",fam:"Project: credit default",lvl:1,min:25,pre:["p01"],
 obj:"say what each import in your first code cell provides and what breaks without it.",
 why:"Your notebook loads 20-plus tools in one cell. If you cannot name what each is for, every later error message is noise.",
 model:"A notebook is a workbench. `import` fetches a toolbox from the shelf; `as` gives it a short nickname; `from … import …` takes single tools out so you can use them by name. The kernel is the workbench's memory: restart it and every tool and variable is gone until cells run again.",
 tech:"Your cell 3 imports: NumPy (`np`, arrays and math), pandas (`pd`, tables), Matplotlib (`plt`) and Seaborn (`sns`) for charts, `warnings`, and from scikit-learn: splitting and cross-validation tools, `ColumnTransformer`, `Pipeline`, `StandardScaler`, `OneHotEncoder`, `SimpleImputer`, `LogisticRegression`, `LinearSVC`, `CalibratedClassifierCV`, `RandomForestClassifier` and 11 metric functions.\n`RANDOM_STATE = 42` then `np.random.seed(42)` fix the random draws so the split and models repeat.",
 ex:"`from sklearn.metrics import roc_auc_score` lets you write `roc_auc_score(y, p)`. With plain `import sklearn` you would write `sklearn.metrics.roc_auc_score(y, p)`.",
 data:"Notebook cell 3, read as text.",
 viz:{table:{head:["Import","Nickname","Used for in your notebook"],rows:[["numpy","np","logspace grid of C values, means and stds of fold scores"],["pandas","pd","the DataFrame, crosstab, describe"],["matplotlib.pyplot","plt","every figure and axis"],["seaborn","sns","heatmaps, boxplots, theme"],["sklearn.pipeline.Pipeline","(none)","chaining preprocessing and model"],["warnings","(none)","filterwarnings('ignore'): hides all warnings"]]},note:"`warnings.filterwarnings('ignore')` also hides convergence warnings you would want to see."},
 code:`import sys, numpy as np, pandas as pd, sklearn
from sklearn.linear_model import LogisticRegression

RANDOM_STATE = 42
rng_a = np.random.default_rng(RANDOM_STATE).random(3)
rng_b = np.random.default_rng(RANDOM_STATE).random(3)
print("same seed, same numbers:", np.allclose(rng_a, rng_b))
print("python", sys.version.split()[0], "| sklearn", sklearn.__version__, "| pandas", pd.__version__)
print(LogisticRegression().get_params()["C"])   # the default the class ships with`,
 notes:[["import x as y","load module x and call it y"],["from a import b","take one name out of a module"],["RANDOM_STATE","a plain variable; capitals signal 'constant' by convention only"],["sklearn.__version__","record versions: results can shift between releases"]],
 quiz:[{q:"You restart the kernel and run only the model-fitting cell. You get NameError: name 'pd' is not defined. Why?",o:["The import cell has not run in this kernel session","pandas is not installed","The file was deleted","pd is a reserved word"],a:0,h:"What does a restart erase?",w:"A restart clears memory. Imports must run again, top to bottom."},
  {q:"What does setting random_state=42 give you?",o:["The same split and model every run","A better model","A faster model","A larger test set"],a:0,h:"Think 'repeatable', not 'better'.",w:"It fixes the pseudo-random sequence. 42 is not special; any fixed number works."}],
 pit:["Running cells out of order, so results depend on hidden state.","Silencing all warnings at the top of the notebook.","Not recording library versions with the results."],
 alt:"A `requirements.txt` or `pip freeze` output makes the environment reproducible outside Colab (lesson m29).",
 ie:"A quality report that cannot be re-run after a software update is an audit finding. Pin versions the way you would pin a gauge's calibration record.",
 iq:"How do you make a notebook's results reproducible?",ia:"Fixed seeds; run top to bottom from a clean kernel; record library versions; keep data loading explicit; no manual edits between cells.",
 xfer:"Restart your Colab runtime, choose Run all on your notebook, and note the first cell that fails or changes its output.",ms:[]},

{id:"p03",t:"Inspecting and recoding a table",tr:"P",src:"cells 6–11",mod:"M09",fam:"Project: credit default",lvl:1,min:30,pre:["p01"],
 obj:"use info, describe, unique, replace and duplicated, and defend each cleaning decision in your notebook.",
 why:"Cell 12 of your notebook says there are no duplicate rows while the output above it prints 35. Cleaning claims must match the output.",
 model:"Before machining a casting you gauge it. `info()` is the parts count and material, `describe()` is the dimension report, `unique()` lists the stamped codes, `duplicated()` finds identical castings.",
 tech:"`df.info()`: 24 integer columns, 30,000 non-null each. `describe()` shows EDUCATION running 0 to 6 and MARRIAGE 0 to 3, though the UCI dictionary defines only 1–4 and 1–3.\nRecode: `df['EDUCATION'].replace({0:4, 5:4, 6:4})` moves 14 + 280 + 51 = 345 rows into 'others'; `MARRIAGE` 0 → 3 moves 54.\nDuplicates: 0 when ID is kept, 35 once ID is dropped. They are different clients with identical values, not copy errors, so keeping them is defensible. Seven test rows equal a training row.",
 ex:"'Others' held 123 clients before the recode and 123 + 345 = 468 after.",
 data:"Re-run counts from analysis/verified_results.json.",
 viz:{bars:[["EDUCATION 1 graduate school",10585],["2 university",14030],["3 high school",4917],["4 others (after recode)",468]],note:"Client counts after recoding. The 'others' group is 1.6% of clients, and 345 of its 468 members came from undocumented codes."},
 code:`import pandas as pd

df = pd.DataFrame({"EDUCATION": [1, 2, 2, 0, 5, 6, 4, 3, 2, 2],
                   "LIMIT_BAL": [20, 50, 50, 30, 80, 10, 40, 20, 50, 50]})
print(sorted(df["EDUCATION"].unique()))
df["EDUCATION"] = df["EDUCATION"].replace({0: 4, 5: 4, 6: 4})
print(df["EDUCATION"].value_counts().sort_index().to_dict())
print("duplicate rows:", df.duplicated().sum())        # rows equal to an earlier row
print(df[df.duplicated(keep=False)])                   # show every member of each duplicate set`,
 notes:[[".replace({old: new})","dictionary of old value → new value; returns a new Series"],[".value_counts()","how many rows carry each value"],[".duplicated()","True for a row identical to an earlier one"],["keep=False","mark all copies, not only the later ones"]],
 quiz:[{q:"After merging codes 0, 5 and 6 into 4, how many clients are in EDUCATION = 4? (Before: 123; code 0: 14, code 5: 280, code 6: 51.)",n:468,tol:0,h:"Add the three moved groups to the original 123.",w:"123 + 14 + 280 + 51 = 468."},
  {q:"With ID kept there are 0 duplicate rows; with ID dropped there are 35. The best reading is:",o:["35 different clients happen to share identical values","The file was loaded twice","35 rows are data-entry errors and must be deleted","duplicated() is broken"],a:0,h:"What made every row unique before?",w:"ID differed, so these are distinct clients. Report the 35 and the choice to keep them."}],
 pit:["Writing the interpretation before looking at the output.","Merging undocumented codes without saying how many rows moved.","Dropping duplicates before deciding whether they are repeated events or real distinct units."],
 alt:"Keep unknown codes as their own category when they are numerous or behave differently.",
 ie:"A defect code '99' that nobody documented may be 'not inspected'. Folding it into 'no defect' would hide skipped inspections.",
 iq:"You found category values not in the data dictionary. What do you do?",ia:"Count them; ask the data owner; compare their target rate to documented groups; choose merge, separate category or drop; record the decision and its size.",
 xfer:"In your notebook, replace the sentence in cell 12 with one that matches the output and states why the 35 rows are kept.",ms:[]},

{id:"p04",t:"Reading your own charts",tr:"P",src:"cells 14–36",mod:"M10",fam:"Project: credit default",lvl:2,min:35,pre:["p03"],
 obj:"compute an IQR fence, read a correlation, and state for each of your charts what it shows and what it cannot.",
 why:"Six figures appear in your notebook. In a review you will be asked what each one licenses you to conclude.",
 model:"A chart answers one question. A histogram answers 'what values occur and how often'; a boxplot 'how do groups differ in center and spread'; a stacked percent bar 'how does the rate change across categories'; a correlation 'do two columns move together in a straight line'.",
 tech:"IQR (interquartile range) = Q3 − Q1. Your cell 14 flags values beyond Q1 − 3·IQR or Q3 + 3·IQR.\nPearson correlation r runs from −1 to 1 and measures straight-line association only. PAY_0 has r = 0.325 with default, the largest.\nTraining-set default rate by PAY_0: −2 → 12.7%, −1 → 16.6%, 0 → 12.8%, 1 → 34.4%, 2 → 69.4%. The rate jumps at 1 and again at 2; it is not a smooth ladder, which is why a single straight-line coefficient understates it.",
 ex:"LIMIT_BAL: Q1 = 50,000, Q3 = 240,000, IQR = 190,000. Upper fence = 240,000 + 3 × 190,000 = 810,000. One client (limit 1,000,000) lies beyond it.",
 data:"Training-set rates from the re-run (24,000 clients). Your notebook drew these charts on all 30,000 rows before splitting.",
 viz:{bars:[["PAY_0 = −2",12.7],["−1 (paid duly)",16.6],["0",12.8],["1 month late",34.4],["2 months late",69.4],["3 months late",76.7]],unit:"%",max:100,note:"Default rate by most recent repayment status, training set. Codes −2 and 0 are not defined in the UCI dictionary."},
 code:`import numpy as np, pandas as pd

rng = np.random.default_rng(1)
late = rng.choice([-1, 0, 1, 2], size=2000, p=[0.2, 0.5, 0.2, 0.1])
default = (rng.random(2000) < np.where(late >= 1, 0.5, 0.13)).astype(int)
df = pd.DataFrame({"PAY_0": late, "default": default})

q1, q3 = df["PAY_0"].quantile([0.25, 0.75])
print("IQR:", q3 - q1)
print("Pearson r:", round(df["PAY_0"].corr(df["default"]), 3))
print((pd.crosstab(df["PAY_0"], df["default"], normalize="index") * 100).round(1))`,
 notes:[[".quantile([0.25, 0.75])","returns Q1 and Q3"],[".corr()","Pearson correlation between two columns"],["pd.crosstab(a, b, normalize='index')","counts by a and b, each row turned into shares that sum to 1"]],
 quiz:[{q:"LIMIT_BAL has Q1 = 50,000 and Q3 = 240,000. What is the upper fence at 3 × IQR?",n:810000,tol:1,h:"IQR = 190,000. Add three of them to Q3.",w:"240,000 + 570,000 = 810,000."},
  {q:"PAY_0 correlates 0.325 with default. Which claim is supported?",o:["Clients with higher PAY_0 default more often in this data","Paying late causes default","PAY_0 explains 32.5% of defaults","Other features are useless"],a:0,h:"Correlation is association, measured linearly.",w:"It shows association. Cause, share explained and usefulness of other features need other evidence."}],
 pit:["Exploring target relationships on all rows before the split, so test rows shape your choices.","Treating integer codes as distances (is −2 'less late' than −1?).","Pie charts for shares: bars compare more accurately."],
 alt:"For non-linear or step-like relations use group rates or Spearman rank correlation instead of Pearson.",
 ie:"Scrap rate by tool age may sit flat for 400 hours and then jump. A correlation near 0.3 would hide a cliff that a grouped bar chart shows.",
 iq:"Walk me through one chart from your project.",ia:"Name the question, axes and units, the data subset, the visible pattern with numbers, one limitation, and the decision it informed.",
 xfer:"Redraw your PAY_0 chart from the training rows only and write a two-sentence caption with numbers.",ms:[]},

{id:"p05",t:"X, y and the stratified split",tr:"P",src:"cells 21, 39",mod:"M12",fam:"Project: credit default",lvl:2,min:25,pre:["p01"],
 obj:"separate features from target, split with stratification, and explain what the test set is for.",
 why:"Every number you report later depends on this one line. A test set that leaks is worse than none because it gives false confidence.",
 model:"Split a batch of parts before you tune the machine: tune on one pile, sign off on the sealed pile. Stratifying means both piles get the same share of defects, so the sealed pile is a fair sample.",
 tech:"`y = df['default']`, `X = df.drop(columns=['default'])`: 23 predictors.\n`train_test_split(X, y, test_size=0.20, stratify=y, random_state=42)` gives 24,000 training rows and 6,000 test rows, both 22.12% default (5,309 and 1,327 defaulters).\nYour notebook treats the six PAY columns as numbers and one-hot encodes SEX, EDUCATION and MARRIAGE.",
 ex:"Without stratifying, a random 6,000-row test set would have 1,327 defaulters on average but could easily land 30 either side. Stratifying pins it at 1,327.",
 data:"Re-run split counts.",
 viz:{lab:"split"},
 code:`from sklearn.datasets import make_classification
from sklearn.model_selection import train_test_split

X, y = make_classification(n_samples=3000, n_features=23, weights=[0.7788], random_state=42)
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.20, stratify=y, random_state=42)
print(X_tr.shape, X_te.shape)
print("default share  train:", round(y_tr.mean(), 4), " test:", round(y_te.mean(), 4))`,
 notes:[["test_size=0.20","one row in five is sealed away"],["stratify=y","keep the class shares equal in both parts"],["X_tr, X_te, y_tr, y_te","four outputs, always in this order"]],
 quiz:[{q:"A stratified 20% test split of 30,000 clients with a 22.12% default rate holds about how many defaulters?",n:1327,tol:1,h:"20% of 30,000, then 22.12% of that.",w:"6,000 × 0.2212 ≈ 1,327."},
  {q:"Which use of the test set is legitimate?",o:["One final evaluation after the model is chosen","Picking the best of six models","Choosing the classification threshold","Deciding which features to drop"],a:0,h:"Any choice made with it makes its score optimistic.",w:"Selection and tuning belong to cross-validation on the training set."}],
 pit:["Scoring every candidate on the test set before choosing (your cells 77–88 do this; disclose it).","Random row splits when rows share a customer, machine or batch.","Fitting scalers or encoders on all data before splitting."],
 alt:"Group splits for repeated units, time splits for forecasting (lesson m19, lab 'split').",
 ie:"If the same machine's readings sit in train and test, the model is graded on recognizing that machine, not on predicting a new one.",
 iq:"Why did you stratify your split?",ia:"22% positives; stratifying keeps the share equal in train and test so metrics are comparable and folds are not short of positives.",
 xfer:"Run the lab above with the 'random rows' option and write down the two leak counts. Then say which option matches a bank scoring brand-new clients.",ms:[]},

{id:"p06",t:"Pipelines and leakage",tr:"P",src:"cell 41",mod:"M12",fam:"Project: credit default",lvl:2,min:35,pre:["p05"],
 obj:"explain fit versus transform, count the columns your preprocessor outputs, and say why the Pipeline prevents leakage.",
 why:"The strongest part of your notebook is here: scaling and encoding sit inside a Pipeline, so each cross-validation fold learns them from its own training rows.",
 model:"`fit` is calibration: measure the training parts and store the mean and spread. `transform` is using the calibrated gauge on any part. Calibrating on parts you will later be tested on is cheating, even if only slightly.",
 tech:"Numeric branch: `SimpleImputer(strategy='median')` then `StandardScaler()` (z = (x − mean) / sd) on 20 columns.\nCategorical branch: `SimpleImputer(strategy='most_frequent')` then `OneHotEncoder(handle_unknown='ignore', drop='first')` on SEX, EDUCATION, MARRIAGE.\n`ColumnTransformer` sends each column list to its branch and glues the results. Output: 20 + (2 − 1) + (4 − 1) + (3 − 1) = 26 columns.\nYour data has no missing values, so the imputers do nothing today; they protect against future gaps.",
 ex:"EDUCATION has levels 1, 2, 3, 4. With `drop='first'` it becomes three 0/1 columns: EDUCATION_2, EDUCATION_3, EDUCATION_4. A client with level 1 is 0, 0, 0.",
 data:"Notebook cell 41; output shape (24000, 26) confirmed in the re-run.",
 viz:{lab:"scale"},
 code:`import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from sklearn.impute import SimpleImputer

X = pd.DataFrame({"LIMIT_BAL": [20000, 50000, 120000, 90000, None, 30000],
                  "AGE": [24, 37, 26, 34, 57, 29], "EDUCATION": [2, 2, 1, 3, 4, 1]})
num = Pipeline([("imputer", SimpleImputer(strategy="median")), ("scaler", StandardScaler())])
cat = Pipeline([("imputer", SimpleImputer(strategy="most_frequent")),
                ("onehot", OneHotEncoder(handle_unknown="ignore", drop="first"))])
prep = ColumnTransformer([("num", num, ["LIMIT_BAL", "AGE"]), ("cat", cat, ["EDUCATION"])])
Z = prep.fit_transform(X.iloc[:4])        # learn from the first four rows only
print(Z.shape, list(prep.get_feature_names_out()))
print(prep.transform(X.iloc[4:]).round(2))  # reuse those learned numbers on new rows`,
 notes:[["Pipeline([(name, step), …])","steps run in order; each gets the previous output"],["ColumnTransformer","different treatment for different column lists"],["fit_transform","learn the statistics and apply them, on training data only"],["drop='first'","omit one level per category to avoid a redundant column"]],
 quiz:[{q:"20 numeric columns plus SEX (2 levels), EDUCATION (4) and MARRIAGE (3), one-hot encoded with drop='first'. How many output columns?",n:26,tol:0,h:"Each category gives (levels − 1) columns.",w:"20 + 1 + 3 + 2 = 26."},
  {q:"You call StandardScaler().fit(X) on all 30,000 rows, then split. What is wrong?",o:["Test rows influenced the mean and sd used in training","Nothing; scaling is harmless","The scaler will crash","The test set becomes too small"],a:0,h:"Which rows should calibration see?",w:"That is preprocessing leakage. Inside a Pipeline, each fold fits the scaler on its training part only."}],
 pit:["Comparing coefficients of one-hot columns (0/1, unscaled) with standardized numeric columns.","`drop='first'` together with `handle_unknown='ignore'`: an unseen level is encoded like the dropped level.","Assuming trees need scaling; they do not, though it does no harm here."],
 alt:"`OrdinalEncoder` for ordered categories; target encoding only inside cross-validation.",
 ie:"Sensor drift: a scaler fitted on January data keeps January's mean. That is correct behavior, and it is how you notice in June that inputs have shifted.",
 iq:"What is data leakage and how did you prevent it?",ia:"Information from outside the training rows reaching the model. Preprocessing inside a Pipeline, refit per fold; split before any fitting; test set used once.",
 xfer:"Add a fourth raw category column to the code above, predict the output column count, then run it.",ms:[]},

{id:"p07",t:"Logistic regression and cross-validation",tr:"P",src:"cells 43–44",mod:"M17",fam:"Project: credit default",lvl:2,min:35,pre:["p06"],
 obj:"explain how logistic regression turns a weighted sum into a probability, and what '5-fold CV ROC AUC 0.7272 ± 0.0115' means.",
 why:"This is your reference model. Four of your six models are versions of it.",
 model:"Each feature gets a weight. Add up weight × value to get a score, then squash the score into 0–1 with an S-curve. Cross-validation is five dress rehearsals: train on four fifths, score on the held-out fifth, rotate.",
 tech:"score z = b + w₁x₁ + … ; probability p = 1 / (1 + e^(−z)). The weights are chosen to minimize log-loss: −[y·ln p + (1 − y)·ln(1 − p)] averaged over clients.\nA coefficient w means: one unit more of x multiplies the odds p/(1 − p) by e^w.\nYour five fold scores: 0.7429, 0.7297, 0.7094, 0.7200, 0.7340. Mean 0.7272, standard deviation 0.0115. CV accuracy 0.8108, F1 0.3641.",
 ex:"PAY_0 has coefficient 0.661 on the standardized scale: one standard deviation more multiplies the odds of default by e^0.661 = 1.94.",
 data:"Fold scores printed in cell 43 and reproduced in the re-run.",
 viz:{lab:"sigmoid"},
 code:`import numpy as np
from sklearn.datasets import make_classification
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import StratifiedKFold, cross_val_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

X, y = make_classification(n_samples=2000, n_features=10, weights=[0.78], random_state=42)
cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
pipe = make_pipeline(StandardScaler(), LogisticRegression(max_iter=2000))
auc = cross_val_score(pipe, X, y, cv=cv, scoring="roc_auc")
print(np.round(auc, 4), "mean", round(auc.mean(), 4), "std", round(auc.std(), 4))
print("odds multiplier for coef 0.661:", round(np.exp(0.661), 2))`,
 notes:[["StratifiedKFold(n_splits=5, shuffle=True)","five folds, each with the same class share"],["cross_val_score(…, scoring='roc_auc')","refits the whole pipeline five times, returns five scores"],["max_iter=2000","how many optimizer steps are allowed before it stops"]],
 quiz:[{q:"Your fold scores are 0.7429, 0.7297, 0.7094, 0.7200 and 0.7340. What is their mean, to four decimals?",n:0.7272,tol:0.0002,h:"Add the five and divide by 5.",w:"3.6360 / 5 = 0.7272."},
  {q:"A coefficient of 0.661 on a standardized feature means one standard deviation more:",o:["multiplies the odds of default by about 1.94","adds 66.1 percentage points to the probability","makes default 66.1% likely","raises the probability by a factor of 1.94"],a:0,h:"Coefficients act on the odds, through e^w.",w:"e^0.661 ≈ 1.94 on the odds, not on the probability."}],
 pit:["Calling this the baseline when no do-nothing model was scored.","Reading ± 0.0115 as a confidence interval; it is the spread of five scores.","Interpreting a coefficient without saying 'holding the other features fixed'."],
 alt:"When classes overlap in curved ways, trees and boosting capture what a straight boundary cannot (p11).",
 ie:"Logistic regression is the standard for 'probability a lot fails inspection' because quality engineers can read which process inputs move the odds.",
 iq:"Explain logistic regression to a plant manager.",ia:"Weighted checklist; total score squashed to a probability; weights learned from past outcomes; each weight says how much one factor shifts the odds; a threshold turns probability into action.",
 xfer:"In the sigmoid lab set w = 0. Explain in two sentences what the model now predicts and how that relates to the base rate.",ms:["logreg"]},

{id:"p08",t:"Confusion matrix and the threshold",tr:"P",src:"cells 86–93",mod:"M18",fam:"Project: credit default",lvl:2,min:40,pre:["p07"],
 obj:"compute precision, recall and F1 from a confusion matrix and choose a threshold from stated costs.",
 why:"Your notebook promises threshold tuning in cell 73 and never does it. At 0.5 the final model misses 866 of 1,327 test defaulters.",
 model:"The model gives each client a score from 0 to 1. The threshold is the alarm setting on a smoke detector: lower it and you catch more fires and more burnt toast.",
 tech:"Rows are actual, columns predicted. TP = defaulters flagged, FN = defaulters missed, FP = good clients flagged, TN = good clients cleared.\nprecision = TP / (TP + FP); recall = TP / (TP + FN); F1 = 2·precision·recall / (precision + recall).\nFinal model on the test set at 0.5: TN 4,433, FP 240, FN 866, TP 461 → precision 0.6576, recall 0.3474, F1 0.4546.\nChoose the threshold on training-fold predictions, never on the test set.",
 ex:"Out-of-fold on the 24,000 training clients at threshold 0.30: TP 2,870, FP 2,365, FN 2,439. Recall = 2,870 / 5,309 = 0.541, precision = 2,870 / 5,235 = 0.548.",
 data:"Out-of-fold Random Forest probabilities on the training set, 19 thresholds, from the re-run. The test set is not used in the lab.",
 viz:{lab:"threshold"},
 code:`from sklearn.metrics import confusion_matrix, precision_score, recall_score, f1_score

# your final model on the 6,000 test clients at threshold 0.5
y_true = [0] * 4673 + [1] * 1327
y_pred = [0] * 4433 + [1] * 240 + [0] * 866 + [1] * 461
print(confusion_matrix(y_true, y_pred, labels=[0, 1]))
print("precision", round(precision_score(y_true, y_pred), 4),
      "recall", round(recall_score(y_true, y_pred), 4),
      "F1", round(f1_score(y_true, y_pred), 4))`,
 notes:[["confusion_matrix(y_true, y_pred, labels=[0, 1])","rows actual, columns predicted, in the label order given"],["precision_score","of those flagged, the share that were truly positive"],["recall_score","of the true positives, the share that were flagged"]],
 quiz:[{q:"At threshold 0.30 (out-of-fold): TP 2,870 and FN 2,439. What is recall, to three decimals?",n:0.541,tol:0.002,h:"TP / (TP + FN).",w:"2,870 / 5,309 = 0.541."},
  {q:"A missed defaulter costs far more than a false alarm. Which way should the threshold move from 0.5?",o:["Down, to flag more clients","Up, to flag fewer clients","It should stay at 0.5","The threshold does not affect errors"],a:0,h:"Which error do you want fewer of?",w:"Lowering it converts misses into catches at the price of more false alarms."}],
 pit:["Tuning the threshold on the test set.","Quoting precision without recall, or the reverse.","Assuming 0.5 is natural; it is only a default."],
 alt:"When scores must be read as probabilities, check calibration before applying cost formulas (m23).",
 ie:"Bearing-failure alerts: a missed failure stops the line for a shift, a false alert costs a 20-minute inspection. That ratio, not accuracy, sets the alarm level.",
 iq:"How would you choose the classification threshold for this model?",ia:"Get error costs or capacity from the business; sweep thresholds on out-of-fold predictions; pick the cost minimum or the recall target; confirm once on the test set; monitor.",
 xfer:"In the lab, set costs 5 : 1 and record the lowest-cost threshold with its precision and recall. Write the sentence that replaces the unfulfilled promise in cell 73.",ms:["rf"]},

{id:"p09",t:"ROC and precision–recall curves",tr:"P",src:"cells 75–84",mod:"M18",fam:"Project: credit default",lvl:2,min:30,pre:["p08"],
 obj:"say what ROC AUC and average precision measure, and why the two can tell different stories on unbalanced data.",
 why:"ROC AUC is your selection metric. You should be able to define 0.7745 in one sentence.",
 model:"Sweep the threshold from 1 down to 0 and record what happens. The ROC curve plots catches (true positive rate) against false alarms (false positive rate). The precision–recall curve plots how pure the alarms are against how many positives are caught.",
 tech:"TPR = recall = TP / (TP + FN). FPR = FP / (FP + TN).\nROC AUC = the probability that a randomly chosen defaulter gets a higher score than a randomly chosen non-defaulter. 0.5 is coin-flipping, 1.0 is perfect ranking.\nAverage precision (AP) summarizes the PR curve; its no-skill level is the positive share (0.2212 here), not 0.5.\nYour test results: Random Forest AUC 0.7745, AP 0.5524; logistic models AUC ≈ 0.710, AP ≈ 0.495.",
 ex:"AUC 0.7745 means: pick one defaulter and one non-defaulter at random; about 77 times in 100 the model scores the defaulter higher.",
 data:"Re-run test metrics; your notebook shows the logistic test values only inside chart legends.",
 viz:{bars:[["Random Forest: test ROC AUC",0.7745],["Logistic (first model): test ROC AUC",0.7101],["Random Forest: test average precision",0.5524],["Logistic: test average precision",0.495],["No-skill AP (positive share)",0.2212],["No-skill ROC AUC",0.5]],max:1,note:"Both metrics against their own no-skill levels."},
 code:`import numpy as np
from sklearn.metrics import roc_auc_score, average_precision_score

rng = np.random.default_rng(0)
y = (rng.random(4000) < 0.22).astype(int)
score = rng.normal(loc=y * 1.0, scale=1.0)        # positives score higher on average
print("ROC AUC:", round(roc_auc_score(y, score), 3))
print("average precision:", round(average_precision_score(y, score), 3), "| no-skill AP:", round(y.mean(), 3))
pos, neg = score[y == 1], score[y == 0]
pairs = (rng.choice(pos, 20000) > rng.choice(neg, 20000)).mean()
print("share of random pairs ranked correctly:", round(pairs, 3))   # matches ROC AUC`,
 notes:[["roc_auc_score(y, score)","needs scores or probabilities, not 0/1 predictions"],["average_precision_score","area under the precision–recall curve"],["rng.choice(pos, 20000)","draw random positives to check the pairwise meaning of AUC"]],
 quiz:[{q:"ROC AUC = 0.7745 means:",o:["A random defaulter outranks a random non-defaulter about 77% of the time","77% of predictions are correct","77% of defaulters are caught","The model is 77% confident"],a:0,h:"It is about ranking pairs.",w:"AUC is a ranking measure and does not depend on a threshold."},
  {q:"On a dataset with 1% positives, a model has ROC AUC 0.95 but average precision 0.30. What does that tell you?",o:["Ranking is good overall, yet most alarms at useful recall are false","The model is broken","AP is always lower, so ignore it","ROC AUC is wrong"],a:0,h:"FPR divides by a huge number of negatives.",w:"A small false positive rate on many negatives still swamps the few positives. PR curves expose that."}],
 pit:["Passing 0/1 predictions to roc_auc_score.","Your cell 25 says AUC is 'invariant to class ratio'; the metric's value is, its practical meaning is not.","Comparing AP to 0.5 instead of to the positive share."],
 alt:"Report recall at a fixed precision, or cost at the chosen threshold, when one operating point matters.",
 ie:"Weld-defect detection at 0.5% defect rate: a ROC curve looks excellent while 9 of 10 rejected welds are good. The PR curve shows it.",
 iq:"Why did you select on ROC AUC, and what are its limits?",ia:"Threshold-free ranking quality; comparable across models; but insensitive to class imbalance costs and says nothing about calibration or the operating point. Pair with PR and a cost view.",
 xfer:"Compute both no-skill levels for a dataset with 3% positives and explain which curve you would show a manager.",ms:[]},

{id:"p10",t:"L1, L2 and the one-standard-error rule",tr:"P",src:"cells 46–60",mod:"M16",fam:"Project: credit default",lvl:3,min:40,pre:["p07"],
 obj:"explain what C controls, why lasso produces zeros, and compute a one-standard-error threshold correctly.",
 why:"Cell 49 quotes numbers (0.76, 0.75, C = 1) that your run never produced. The real ones are below, and you should be able to derive them.",
 model:"Regularization is a budget on the weights. L2 (ridge) taxes large weights, so all shrink a little. L1 (lasso) taxes every unit of weight equally, so weak features are cut to exactly zero.",
 tech:"In scikit-learn, `C` is the inverse of the penalty strength: small C = strong penalty.\nYour sweep of 11 values from 0.001 to 100: both penalties peak at C = 3.1623 with CV AUC 0.7272, and the curve is flat from about C = 0.1 upward.\nOne-standard-error rule: SE = std / √k. Here 0.0116 / √5 = 0.0052. Threshold = 0.7272 − 0.0052 = 0.7221. Choose the simplest setting whose mean score is at least that: for L1 it is C = 0.01 (mean 0.7238), which keeps 15 of 26 columns.\nAt C = 3.16 lasso keeps 25 of 26, so 'lasso selection' removed one column (PAY_5).",
 ex:"L1 mean CV AUC by C: 0.001 → 0.6968, 0.0032 → 0.7211, 0.01 → 0.7238, 0.032 → 0.7247, 0.1 → 0.7267, ≥ 0.32 → 0.7272. First value ≥ 0.7221 is C = 0.01.",
 data:"Sweep means from the re-run; they match the notebook's printed best values.",
 viz:{lab:"shrink"},
 code:`import numpy as np
from sklearn.datasets import make_classification
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import StratifiedKFold, cross_val_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

X, y = make_classification(n_samples=1500, n_features=20, n_informative=5, random_state=42)
cv = StratifiedKFold(5, shuffle=True, random_state=42)
C_grid = np.logspace(-3, 2, 6)
S = np.array([cross_val_score(make_pipeline(StandardScaler(),
      LogisticRegression(penalty="l1", C=C, solver="liblinear")), X, y, cv=cv, scoring="roc_auc") for C in C_grid])
mean, se = S.mean(axis=1), S.std(axis=1) / np.sqrt(5)
best = mean.argmax(); thr = mean[best] - se[best]
print("best C:", C_grid[best], "| 1-SE threshold:", round(thr, 4))
print("simplest C within 1 SE:", C_grid[np.where(mean >= thr)[0][0]])   # computed, not typed in`,
 notes:[["np.logspace(-3, 2, 6)","6 values evenly spaced in powers of ten from 0.001 to 100"],["penalty='l1', solver='liblinear'","lasso needs a solver that supports L1"],["S.std(axis=1) / np.sqrt(5)","standard error of the mean of 5 folds"],["np.where(mean >= thr)[0][0]","first (smallest C) position that meets the threshold"]],
 quiz:[{q:"Best mean CV AUC is 0.7272 with a fold standard deviation of 0.0116 over 5 folds. What is the one-standard-error threshold, to three decimals?",n:0.722,tol:0.0006,h:"SE = 0.0116 / √5 ≈ 0.0052. Subtract it from the best mean.",w:"0.7272 − 0.0052 = 0.7220 (0.7221 with unrounded inputs)."},
  {q:"In scikit-learn's LogisticRegression, making C smaller:",o:["strengthens the penalty and shrinks coefficients","weakens the penalty","adds more features","changes the threshold"],a:0,h:"C is the inverse of penalty strength.",w:"Small C = heavy regularization. With L1 it sets more coefficients to zero."}],
 pit:["Typing the 1-SE choice in by hand (`C_1se = 0.01`) instead of computing it.","Using the fold standard deviation where the standard error belongs.","Ranking EDUCATION_4's coefficient (−1.16, an unscaled 0/1 column for 386 training clients) against standardized columns."],
 alt:"Elastic net mixes both penalties and behaves better than lasso when features come in correlated groups, like your six BILL_AMT columns.",
 ie:"With 40 correlated process sensors, lasso picks one from each correlated cluster somewhat arbitrarily. Do not read the survivors as 'the causes'.",
 iq:"What is the difference between L1 and L2 regularization?",ia:"Both shrink weights to reduce variance. L2 shrinks smoothly and shares weight among correlated features; L1 yields exact zeros, so it selects; choose strength by cross-validation; scale features first.",
 xfer:"Rewrite cell 49's note using the correct numbers, and replace `C_1se = 0.01` with code that computes it.",ms:["ridge","lasso","enet","logreg"]},

{id:"p11",t:"SVM, Random Forest and overfitting",tr:"P",src:"cells 63–65",mod:"M21",fam:"Project: credit default",lvl:3,min:40,pre:["p07"],
 obj:"describe how a linear SVM and a random forest decide, read a grid-search table, and spot overfitting in it.",
 why:"The forest won. You should know why, and what the grid search shows about memorizing.",
 model:"A linear SVM draws the straight boundary with the widest clear margin between classes. A decision tree asks yes/no questions in sequence. A random forest is a committee of trees, each trained on a different resample of clients and allowed to look at only some features per question; the committee votes.",
 tech:"Your SVM: `LinearSVC(C=1.0)` wrapped in `CalibratedClassifierCV` to get probabilities; CV AUC 0.7241. It is linear, though the notebook's heading calls the pair 'nonlinear', and its C was not tuned.\nYour forest grid: n_estimators {200, 400} × max_depth {None, 10} × min_samples_leaf {1, 5} = 8 settings × 5 folds. Best: depth 10, leaf 5, 200 trees, CV AUC 0.7826.\nOverfitting evidence from the same grid: unlimited depth with leaf 1 scores 0.99999 on its own training folds and 0.768 on held-out folds.",
 ex:"Depth 10, leaf 5: training-fold AUC 0.857, held-out 0.7826. Limiting depth gave up fake training performance and gained real held-out performance.",
 data:"Grid-search results from the re-run; best setting and score match the notebook.",
 viz:{bars:[["depth None, leaf 1: training folds",0.99999],["depth None, leaf 1: held-out folds",0.7682],["depth 10, leaf 5: training folds",0.857],["depth 10, leaf 5: held-out folds",0.7826]],max:1,note:"ROC AUC, 200 trees. The first pair is what memorizing looks like."},
 code:`from sklearn.datasets import make_classification
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import GridSearchCV, StratifiedKFold

X, y = make_classification(n_samples=1200, n_features=15, n_informative=5, flip_y=0.1, random_state=42)
grid = {"max_depth": [None, 4], "min_samples_leaf": [1, 10]}
search = GridSearchCV(RandomForestClassifier(n_estimators=60, random_state=42), grid,
                      cv=StratifiedKFold(5, shuffle=True, random_state=42),
                      scoring="roc_auc", return_train_score=True).fit(X, y)
for p, tr, te in zip(search.cv_results_["params"], search.cv_results_["mean_train_score"], search.cv_results_["mean_test_score"]):
    print(p, "train", round(tr, 3), "held-out", round(te, 3))
print("best:", search.best_params_)`,
 notes:[["GridSearchCV(model, grid, cv=…)","tries every combination, scores each by cross-validation"],["return_train_score=True","also record the score on the folds the model trained on"],["max_depth, min_samples_leaf","the two brakes on tree growth"],["n_estimators","number of trees; more is steadier, slower, never worse on average"]],
 quiz:[{q:"A forest scores 0.99999 AUC on its training folds and 0.768 on held-out folds. This is:",o:["overfitting: it memorized the training clients","underfitting","data leakage","a perfect model"],a:0,h:"Compare the two numbers.",w:"A large train-versus-held-out gap means the model learned noise specific to the training rows."},
  {q:"Your grid has 2 × 2 × 2 settings and 5 folds. How many model fits does the search run before the final refit?",n:40,tol:0,h:"Settings × folds.",w:"8 × 5 = 40."}],
 pit:["Tuning one model and not the other, then comparing them.","Reading training AUC 0.8497 against test 0.7745 as a 'small gap' (cell 101). Compare CV 0.7826 with test 0.7745 instead.","Believing more trees cause overfitting; depth and leaf size do."],
 alt:"Histogram gradient boosting usually beats a forest on tabular data for similar effort.",
 ie:"A forest predicting scrap from 60 process settings works well with no scaling and mixed units, which is why it is a common first nonlinear model on plant data.",
 iq:"Why did the random forest beat logistic regression here?",ia:"Nonlinear steps (PAY_0 jumps at 1 and 2) and interactions that a linear boundary misses; averaging many decorrelated trees cuts variance; evidence is CV AUC 0.7826 against 0.7272 on the same folds.",
 xfer:"In the boundary lab compare a tree at depth 1 and depth 8, then the forest at depth 8. Record training and holdout accuracy for each and explain the pattern.",ms:["svm-linear","tree","rf","bagging"]},

{id:"p12",t:"Honest model selection",tr:"P",src:"cells 67–100",mod:"M19",fam:"Project: credit default",lvl:3,min:35,pre:["p09","p11"],
 obj:"separate training, cross-validation and test evidence, and state which one supports which claim.",
 why:"Three findings in the evidence list are about this: test set viewed early, training-set comparison tables, and the 'small gap' claim.",
 model:"Three piles of evidence. Training scores say how well the model fits what it studied. Cross-validation scores say how well it should do on new clients and are used to choose. The test score is the sealed audit, opened once.",
 tech:"Selection in your notebook: highest mean CV AUC (Random Forest 0.7826 ± 0.0033). No other model falls inside one standard deviation, so the 1-SE rule does not change the choice.\nAudit: CV 0.7826 against test 0.7745, a gap of 0.008. That is the generalization check.\nWhat to disclose: cells 77, 82, 84 and 88 score all six models on the test set before cell 91 selects. The choice used CV, so the test AUC is not tuned, but it is no longer a single sealed look.\nThe comparison table in cell 67 and the charts after it rank models on training-set metrics, which flatter the forest (training AUC 0.8497).",
 ex:"Claim: 'the model generalizes'. Evidence that supports it: CV 0.7826 ≈ test 0.7745. Evidence that does not: train 0.8497 against test 0.7745.",
 data:"All figures printed in the notebook and reproduced in the re-run.",
 viz:{table:{head:["Model","CV AUC","Train AUC","Test AUC"],rows:[["Random Forest","0.7826","0.8497","0.7745"],["Logistic, Lasso-selected","0.7274","0.7296","0.7100"],["Logistic L1","0.7272","0.7296","0.7099"],["Logistic L2","0.7272","0.7297","0.7101"],["Logistic (first)","0.7272","0.7296","0.7101"],["Linear SVM","0.7241","0.7263","0.7066"]]},note:"Choose with the CV column. Report the test column once. The train column diagnoses overfitting only."},
 code:`from sklearn.datasets import make_classification
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score
from sklearn.model_selection import StratifiedKFold, cross_val_score, train_test_split

X, y = make_classification(n_samples=2500, n_features=15, n_informative=6, random_state=1)
X_tr, X_te, y_tr, y_te = train_test_split(X, y, stratify=y, random_state=1)
cv = StratifiedKFold(5, shuffle=True, random_state=1)           # the SAME folds for every model
models = {"logistic": LogisticRegression(max_iter=1000), "forest": RandomForestClassifier(100, max_depth=8, random_state=1)}
cv_auc = {k: cross_val_score(m, X_tr, y_tr, cv=cv, scoring="roc_auc").mean() for k, m in models.items()}
winner = max(cv_auc, key=cv_auc.get)                             # choose on CV only
final = models[winner].fit(X_tr, y_tr)
print({k: round(v, 4) for k, v in cv_auc.items()}, "->", winner)
print("test AUC, looked at once:", round(roc_auc_score(y_te, final.predict_proba(X_te)[:, 1]), 4))`,
 notes:[["cv = StratifiedKFold(…)","one splitter object reused, so every model sees identical folds"],["max(cv_auc, key=cv_auc.get)","the name with the highest CV score"],["final.predict_proba(X_te)[:, 1]","probability of class 1 for each test row"]],
 quiz:[{q:"Which pair of numbers is the right generalization check for your final model?",o:["CV AUC 0.7826 and test AUC 0.7745","Train AUC 0.8497 and test AUC 0.7745","Train accuracy and CV AUC","Test accuracy and test AUC"],a:0,h:"Which estimate was made without the model seeing those rows?",w:"CV and test are both out-of-sample. Training AUC is in-sample and always higher."},
  {q:"You compared six models on the test set and then reported the best one's test score. That score is:",o:["optimistically biased, because the test set helped choose","unbiased","pessimistic","unrelated to the choice"],a:0,h:"Picking the maximum of several noisy numbers.",w:"Selecting on the test set turns it into a validation set. Your notebook chose on CV, which is why disclosure, not retraction, is the fix."}],
 pit:["Model comparison tables built from training metrics.","Different folds or seeds per model.","Reporting the winner's test score without saying how many models saw the test set."],
 alt:"Nested cross-validation when you need an unbiased estimate and have no spare test set.",
 ie:"Supplier qualification: you would not let a supplier pick which five parts from the lot get measured after seeing all the measurements.",
 iq:"How did you make sure your model comparison was fair?",ia:"Same training data, same folds, same metric; preprocessing inside the pipeline; comparable tuning effort; selection on CV; test once; disclose deviations.",
 xfer:"Rewrite the heading and first sentence of your section 10 so it says which split each table uses.",ms:["rf","logreg"]},

{id:"p13",t:"Interpretation, fairness and limits",tr:"P",src:"cells 103–104",mod:"M23",fam:"Project: credit default",lvl:3,min:35,pre:["p12"],
 obj:"read feature importances with their caveats and state what your project can and cannot claim about fairness and use.",
 why:"Key finding 4 says the model 'is not relying on demographic shortcuts' and calls that reassuring for fairness. No subgroup result was computed.",
 model:"Impurity importance is a tally of how much each feature helped the trees split. It says the model used a feature, not why outcomes happen, and it splits credit arbitrarily among correlated features.",
 tech:"Forest impurity importances: PAY_0 0.279, PAY_2 0.108, PAY_3 0.067, PAY_4 0.052, PAY_5 0.048, PAY_AMT1 0.038, LIMIT_BAL 0.038. They sum to 1 across all 26 columns.\nCaveats: biased toward features with many distinct values; correlated features share and dilute importance; computed on training data. Permutation importance on held-out data is the standard cross-check.\nFairness is a measurement: compare recall, false positive rate and calibration across groups (SEX, AGE bands, EDUCATION). Low importance of a group column does not show equal error rates, and other columns can act as proxies.\nLimits: Taiwan, 2005, one lender; an educational classifier, not a lending system.",
 ex:"Lasso ranks EDUCATION_4 first (−1.16) while the forest ranks every demographic column low. The two 'importance' lists disagree because they measure different things on different scales.",
 data:"Notebook cell 103 output, reproduced.",
 viz:{bars:[["PAY_0",0.279],["PAY_2",0.108],["PAY_3",0.067],["PAY_4",0.052],["PAY_5",0.048],["PAY_AMT1",0.038],["LIMIT_BAL",0.038]],note:"Random Forest impurity importance (share of total split gain), training data."},
 code:`import numpy as np, pandas as pd
from sklearn.datasets import make_classification
from sklearn.ensemble import RandomForestClassifier
from sklearn.inspection import permutation_importance
from sklearn.metrics import recall_score
from sklearn.model_selection import train_test_split

X, y = make_classification(n_samples=3000, n_features=6, n_informative=3, random_state=0)
group = np.random.default_rng(0).integers(0, 2, len(y))          # a stand-in group label, not a model input
X_tr, X_te, y_tr, y_te, g_tr, g_te = train_test_split(X, y, group, stratify=y, random_state=0)
rf = RandomForestClassifier(100, random_state=0).fit(X_tr, y_tr)
perm = permutation_importance(rf, X_te, y_te, scoring="roc_auc", n_repeats=5, random_state=0)
print(pd.DataFrame({"impurity": rf.feature_importances_.round(3), "permutation": perm.importances_mean.round(3)}))
pred = rf.predict(X_te)
for g in (0, 1):
    print("group", g, "recall:", round(recall_score(y_te[g_te == g], pred[g_te == g]), 3))`,
 notes:[["feature_importances_","impurity-based, from training; trailing underscore = learned during fit"],["permutation_importance","shuffle one column on held-out data and measure the score drop"],["y_te[g_te == g]","boolean mask: rows of one group only"]],
 quiz:[{q:"A feature has low forest importance. What follows?",o:["The model's splits used it little; nothing about fairness or causation","The feature has no relation to default","The model treats all groups equally","The feature should be deleted"],a:0,h:"What does the tally count?",w:"Importance describes model usage. Group error rates must be measured directly."},
  {q:"Which check would actually support a fairness statement?",o:["Recall and false positive rate computed separately for each group","Dropping the SEX column","A high overall AUC","Feature importance for SEX near zero"],a:0,h:"Fairness claims are about outcomes per group.",w:"Per-group error rates and calibration are the evidence. Dropping a column leaves proxies in place."}],
 pit:["Causal language ('late payment causes default') from a predictive model.","Fairness by omission.","Presenting a class project as ready for lending decisions."],
 alt:"Partial dependence and SHAP show direction and size of effects per feature (lesson x07).",
 ie:"A scrap model that leans on 'shift' may be picking up a night-shift material lot, not the crew. Check before anyone is blamed.",
 iq:"What are the limitations of your model?",ia:"Old single-lender data; recall 35% at default threshold; no cost-based threshold; importance is not causation; no subgroup audit; no calibration check; test set viewed early; not validated for deployment.",
 xfer:"Compute recall by SEX and by three AGE bands on your test predictions and replace finding 4 with what the numbers show.",ms:["rf"]},

{id:"p14",t:"Rebuild from a blank notebook",tr:"P",src:"whole notebook",mod:"M30",fam:"Project: credit default",lvl:3,min:90,pre:["p06","p08","p12"],
 obj:"recreate the project in nine checkpoints with checks that fail when a step is wrong.",
 why:"Being able to rebuild it without the original open is the difference between having a notebook and having the skill.",
 model:"Rebuild like a first-article inspection: each station has a go/no-go check before the part moves on.",
 tech:"Checkpoints and their checks on your real data:\n1 Load: shape (30000, 24), default rate 0.2212.\n2 Recode: EDUCATION values {1,2,3,4}, 468 in level 4; MARRIAGE {1,2,3}.\n3 Split: 24,000 / 6,000, both 22.12% default.\n4 Dummy baseline: accuracy 0.7788, recall 0.\n5 Preprocessor inside a Pipeline: output 26 columns.\n6 Logistic CV AUC ≈ 0.727.\n7 Forest grid search: best CV AUC ≈ 0.783.\n8 Threshold chosen from out-of-fold predictions and stated costs.\n9 One test evaluation: AUC ≈ 0.7745, plus per-group recall.\nRule: write each step first without looking, then compare.",
 ex:"If checkpoint 5 prints 27 columns, you forgot `drop='first'` on one category or included the target.",
 data:"Expected values are from the re-run of your notebook.",
 viz:{flow:["1 Load → shape, rate","2 Recode → value sets","3 Split → sizes, shares","4 Dummy baseline → 0.7788","5 Pipeline → 26 columns","6 Logistic, 5-fold CV","7 Forest grid search","8 Threshold from costs (training folds)","9 Test once, per-group recall"],note:"Steps 4, 8 and the group check in 9 are improvements on the original; the rest reproduce it."},
 code:`# Skeleton with checks. Stand-in data keeps it runnable here; swap in your CSV for the real values listed above.
import numpy as np
from sklearn.datasets import make_classification
from sklearn.dummy import DummyClassifier
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import StratifiedKFold, cross_val_score, cross_val_predict, train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression

X, y = make_classification(n_samples=3000, n_features=23, n_informative=6, weights=[0.7788], random_state=42)
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.2, stratify=y, random_state=42)
assert abs(y_tr.mean() - y_te.mean()) < 0.005, "split is not stratified"
cv = StratifiedKFold(5, shuffle=True, random_state=42)
dummy = cross_val_score(DummyClassifier(strategy="most_frequent"), X_tr, y_tr, cv=cv).mean()
assert abs(dummy - (1 - y_tr.mean())) < 0.01, "dummy accuracy should equal the majority share"
logit = cross_val_score(make_pipeline(StandardScaler(), LogisticRegression(max_iter=2000)), X_tr, y_tr, cv=cv, scoring="roc_auc").mean()
rf = RandomForestClassifier(100, max_depth=10, min_samples_leaf=5, random_state=42)
oof = cross_val_predict(rf, X_tr, y_tr, cv=cv, method="predict_proba")[:, 1]   # for threshold choice, no test data
cost = {t: 5 * ((oof < t) & (y_tr == 1)).sum() + ((oof >= t) & (y_tr == 0)).sum() for t in np.arange(0.1, 0.9, 0.1)}
best_t = min(cost, key=cost.get)
print("dummy acc", round(dummy, 4), "| logistic CV AUC", round(logit, 4), "| threshold at 5:1 costs", round(best_t, 1))`,
 notes:[["assert condition, message","stops with the message when the condition is False"],["cross_val_predict(…, method='predict_proba')","out-of-fold probability for every training row"],["DummyClassifier(strategy='most_frequent')","the do-nothing baseline as a real estimator"]],
 quiz:[{q:"Your rebuilt preprocessor outputs 27 columns instead of 26. The most likely cause:",o:["A one-hot encoder without drop='first', or the target left in X","Too many trees","A wrong random seed","The test set is too large"],a:0,h:"26 = 20 + 1 + 3 + 2.",w:"One extra column means one category kept all its levels or an extra input slipped in."},
  {q:"Where do the probabilities used to choose the threshold come from?",o:["Out-of-fold predictions on the training set","The test set","Predictions on the same rows the model was fitted to","Random numbers"],a:0,h:"The test set is opened once, at the end.",w:"cross_val_predict gives each training row a prediction from a model that did not see it."}],
 pit:["Copying cells from the old notebook instead of writing them.","Skipping the checks because the output 'looks right'.","Changing two things between runs."],
 alt:"If you get stuck on a checkpoint, the matching lesson (p01–p13) is the hint.",
 ie:"The same nine stations fit a scrap classifier or a failure predictor; only the data loading and the cost ratio change.",
 iq:"If you rebuilt this project today, what would you do differently?",ia:"Dummy baseline; EDA after the split; equal tuning; compute 1-SE; threshold from costs on out-of-fold predictions; single test look; subgroup and calibration checks; try gradient boosting.",
 xfer:"Do the rebuild on your CSV. Paste the nine check outputs to Claude for review.",ms:["rf","logreg"]},

{id:"p15",t:"Transfer: predicting equipment failure",tr:"P",src:"beyond the notebook",mod:"M28",fam:"Project: credit default",lvl:3,min:45,pre:["p08","p12"],
 obj:"carry the credit-default method to a maintenance problem and name the three things that must change.",
 why:"An industrial engineering interviewer cares less about credit cards than about whether you can move the method to their plant.",
 model:"Same skeleton, different physics. Clients become machine-days, default becomes failure within the next 7 days, a missed defaulter becomes an unplanned stop.",
 tech:"What carries over: baseline first, pipeline, cross-validation, precision and recall, threshold from costs.\nWhat changes:\n1 Rarity: failures are often 1–5% of rows, so accuracy is useless and PR metrics lead.\n2 Grouping and time: many rows per machine, ordered in time. Split by machine (new-machine question) or by date (future question), never by random row.\n3 Label definition: 'fails within N days' is a design choice, and features must use only information available at prediction time.\nThe maintenance case study does all three on seeded synthetic data and shows how much a random split inflates the score.",
 ex:"At 4% failure rate the do-nothing accuracy is 96%. A model at 95% accuracy can still be valuable if it catches 60% of failures with tolerable false alarms.",
 data:"See the predictive-maintenance case study for measured numbers (synthetic).",
 viz:{table:{head:["","Credit default (yours)","Predictive maintenance"],rows:[["Unit","one client","one machine-day"],["Positive share","22%","about 4%"],["Split","stratified random","by machine or by date"],["Lead metric","ROC AUC","PR AUC, recall at alert budget"],["Missed positive costs","a loan loss","an unplanned stop"],["False alarm costs","a declined good client","an unnecessary inspection"]]},note:"Open the case study from the Projects tab for the worked version."},
 code:`import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import GroupKFold, StratifiedKFold, cross_val_score

rng = np.random.default_rng(0)
machine = np.repeat(np.arange(40), 50)                       # 40 machines x 50 days
quirk = rng.normal(0, 1, 40)[machine]                        # each machine's own signature
X = np.column_stack([quirk + rng.normal(0, 0.1, 2000), rng.normal(0, 1, 2000)])
y = (rng.random(2000) < 1 / (1 + np.exp(-(1.5 * quirk - 3.5)))).astype(int)   # failure risk depends on the machine
rf = RandomForestClassifier(100, random_state=0)
rand = cross_val_score(rf, X, y, cv=StratifiedKFold(5, shuffle=True, random_state=0), scoring="average_precision").mean()
grp = cross_val_score(rf, X, y, cv=GroupKFold(5), groups=machine, scoring="average_precision").mean()
print("failure share:", round(y.mean(), 3))
print("PR AUC, random rows:", round(rand, 3), "| PR AUC, whole machines held out:", round(grp, 3))`,
 notes:[["np.repeat(np.arange(40), 50)","machine id for each of 2,000 rows"],["GroupKFold(5)","all rows of a machine stay on the same side of the split"],["groups=machine","tells the splitter which rows belong together"],["scoring='average_precision'","PR AUC, the right lead metric for rare events"]],
 quiz:[{q:"Failures are 4% of machine-days. What accuracy does 'never predict failure' get, in percent?",n:96,tol:0.01,h:"1 − p.",w:"100 − 4 = 96%."},
  {q:"You want to know how the model will do on a machine installed next month. Which split?",o:["Hold out whole machines (group split)","Random rows","Stratified random rows","No split; use training accuracy"],a:0,h:"The test must contain machines the model has never seen.",w:"A group split mimics the deployment question. Random rows let the model recognize each machine."}],
 pit:["Random row splits on repeated units.","Features that include information from after the prediction time.","Reporting accuracy on rare-event data."],
 alt:"When time-to-failure matters more than yes/no, use survival methods (reliability case study).",
 ie:"This lesson is the industrial example: alerts feed a maintenance planner with capacity for a fixed number of inspections per week, which sets the threshold.",
 iq:"How would you apply what you did on credit default to predictive maintenance?",ia:"Define unit, label window and prediction time; do-nothing baseline; group or time split; PR metrics; threshold from stop cost against inspection cost and crew capacity; monitor drift.",
 xfer:"Run the code, then change the number of machines to 8 and explain what happens to the gap between the two scores.",ms:["rf","histgb"]},

{id:"p16",t:"Interview and portfolio evidence",tr:"P",src:"whole project",mod:"M30",fam:"Project: credit default",lvl:2,min:40,pre:["p12","p13"],
 obj:"explain the project in 30 seconds and in 2 minutes, and write resume lines that every number in your notebook supports.",
 why:"A project you cannot explain under follow-up questions counts against you. One you can explain, with its limits, counts for you.",
 model:"Structure every answer as problem → data → method → result with its baseline → limit → next step.",
 tech:"Verified facts you may state: 30,000 clients, 23 predictors, 22.12% default; stratified 80/20 split; six models compared on the same 5 folds; Random Forest selected by CV ROC AUC 0.7826; test ROC AUC 0.7745; test accuracy 81.57% against a 77.88% do-nothing baseline; recall 34.74% and precision 65.76% at threshold 0.5; preprocessing in a scikit-learn Pipeline.\nState honestly if asked: you relied on AI assistance for parts of the original and have since rebuilt it yourself (true once you finish p14); the test set was viewed before selection; no cost-based threshold or subgroup audit in the original.\nDo not state: 'reduced defaults by X%', 'production model', 'fair across groups', or any number not printed by the notebook.",
 ex:"30 seconds: 'I built a classifier to predict next-month credit card default on 30,000 clients where 22% default. I compared logistic regression variants, a linear SVM and a random forest on the same cross-validation folds. The forest won with a test ROC AUC of 0.77. Accuracy was 82% against a 78% do-nothing baseline, and at the default threshold it caught about a third of defaulters, so the next step is a cost-based threshold.'",
 data:"All figures from the notebook, confirmed by the re-run.",
 viz:{table:{head:["Resume line","Supported by"],rows:[["Built and compared 6 classifiers (logistic L1/L2, linear SVM, random forest) on 30,000-client UCI credit data using scikit-learn Pipelines and 5-fold stratified CV","cells 41–67"],["Selected a random forest by CV ROC AUC (0.78); test ROC AUC 0.77, 3.7 points above the majority-class accuracy baseline","cells 91–93 + re-run baseline"],["Identified repayment status as the dominant predictor via lasso coefficients and forest importances","cells 54, 103"]]},note:"Each line can be defended line by line from the notebook."},
 code:`facts = {"clients": 30000, "default_rate": 0.2212, "cv_auc": 0.7826, "test_auc": 0.7745,
         "test_acc": 0.8157, "baseline_acc": 0.7788, "recall": 0.3474, "precision": 0.6576}
gain = facts["test_acc"] - facts["baseline_acc"]
missed = round(1327 * (1 - facts["recall"]))
print(f"accuracy gain over doing nothing: {gain * 100:.1f} points")
print(f"defaulters missed at threshold 0.5: {missed} of 1327")
print(f"CV-to-test gap: {facts['cv_auc'] - facts['test_auc']:.4f}")`,
 notes:[["f\"…{value:.1f}…\"","f-string: compute and format inside the braces"],["facts[\"key\"]","dictionary lookup by name"]],
 quiz:[{q:"Which resume line is supported by your notebook?",o:["Test ROC AUC 0.77 with a random forest selected by 5-fold cross-validation","Reduced loan losses by 23%","Deployed a production credit-risk model","Achieved 85% recall on defaulters"],a:0,h:"Only numbers the notebook printed.",w:"The others claim business impact, deployment, or a recall the model did not reach (34.74% at 0.5)."},
  {q:"An interviewer asks 'what was your baseline?'. The strongest answer:",o:["Majority-class accuracy of 77.88%, which I added on review; the original compared only against logistic regression","Logistic regression","We did not need one","Random guessing at 50%"],a:0,h:"Honest and specific beats defensive.",w:"It shows you know what a baseline is, what the original lacked, and that you fixed it."}],
 pit:["Rounding 0.7745 up to '0.8'.","Claiming impact the data cannot show.","Hiding known weaknesses; naming them yourself is stronger."],
 alt:"Add one industrial case from the Projects tab to the same portfolio so the method is shown twice.",
 ie:"For manufacturing roles, follow the credit story with: 'the same pipeline on a failure dataset needs a group split and a cost-based alert level' (p15).",
 iq:"Tell me about a data project you are proud of.",ia:"Problem and stakes; data size and imbalance; method with fair comparison; result against baseline; one limitation you found yourself; what you rebuilt or would change.",
 xfer:"Record yourself giving the 30-second and 2-minute versions. Paste the 2-minute transcript to Claude for scoring on accuracy, structure and evidence.",ms:[]}
);
