"""Re-execution of the saved notebook's pipeline (same code choices), plus read-only diagnostics.
Does not modify the original notebook or dataset. Usage: python -I verify.py <csv> <out.json>"""
import sys, json, time, warnings
import numpy as np, pandas as pd, sklearn
from sklearn.model_selection import train_test_split, StratifiedKFold, cross_val_score, GridSearchCV, cross_validate, cross_val_predict
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.svm import LinearSVC
from sklearn.calibration import CalibratedClassifierCV
from sklearn.ensemble import RandomForestClassifier
from sklearn.dummy import DummyClassifier
from sklearn.metrics import (roc_auc_score, accuracy_score, precision_score, recall_score, f1_score,
                             confusion_matrix, average_precision_score)
warnings.filterwarnings('ignore')
RS = 42
np.random.seed(RS)
R = {"versions": {"python": sys.version.split()[0], "sklearn": sklearn.__version__, "pandas": pd.__version__, "numpy": np.__version__}}
t0 = time.time()

raw = pd.read_csv(sys.argv[1], header=1)
raw.columns = raw.columns.str.strip()
R["raw_shape"] = list(raw.shape)
R["raw_dup_with_id"] = int(raw.duplicated().sum())
df = raw.drop(columns=['ID']).rename(columns={'default payment next month': 'default'})
R["shape"] = list(df.shape)
R["default_rate"] = float(df['default'].mean())
R["class_counts"] = {str(k): int(v) for k, v in df['default'].value_counts().sort_index().items()}
R["missing_total"] = int(df.isnull().sum().sum())
R["dup_before_recode"] = int(df.duplicated().sum())
R["education_raw_counts"] = {str(k): int(v) for k, v in df['EDUCATION'].value_counts().sort_index().items()}
R["marriage_raw_counts"] = {str(k): int(v) for k, v in df['MARRIAGE'].value_counts().sort_index().items()}
R["pay0_counts"] = {str(k): int(v) for k, v in df['PAY_0'].value_counts().sort_index().items()}
R["head12"] = df.head(12)[['LIMIT_BAL', 'SEX', 'EDUCATION', 'MARRIAGE', 'AGE', 'PAY_0', 'BILL_AMT1', 'PAY_AMT1', 'default']].to_dict(orient='records')
R["describe"] = {c: {k: float(v) for k, v in df[c].describe().items()} for c in ['LIMIT_BAL', 'AGE', 'PAY_0', 'BILL_AMT1', 'PAY_AMT1']}

df['EDUCATION'] = df['EDUCATION'].replace({0: 4, 5: 4, 6: 4})
df['MARRIAGE'] = df['MARRIAGE'].replace({0: 3})
R["dup_after_recode"] = int(df.duplicated().sum())
R["dup_default_rate"] = float(df[df.duplicated(keep=False)]['default'].mean())
R["education_recoded_counts"] = {str(k): int(v) for k, v in df['EDUCATION'].value_counts().sort_index().items()}
R["top_corr"] = {k: float(v) for k, v in df.corr()['default'].drop('default').abs().sort_values(ascending=False).head(10).items()}

y = df['default'].astype(int); X = df.drop(columns=['default'])
numeric_features = ['LIMIT_BAL', 'AGE'] + [f'BILL_AMT{i}' for i in range(1, 7)] + [f'PAY_AMT{i}' for i in range(1, 7)]
ordinal_features = ['PAY_0', 'PAY_2', 'PAY_3', 'PAY_4', 'PAY_5', 'PAY_6']
categorical_features = ['SEX', 'EDUCATION', 'MARRIAGE']
numeric_like = numeric_features + ordinal_features

X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.20, stratify=y, random_state=RS)
R["split"] = {"train_n": int(len(X_train)), "test_n": int(len(X_test)), "train_rate": float(y_train.mean()), "test_rate": float(y_test.mean()),
              "train_pos": int(y_train.sum()), "test_pos": int(y_test.sum())}
# identical feature+label rows appearing on both sides of the split
tr = pd.concat([X_train, y_train], axis=1); te = pd.concat([X_test, y_test], axis=1)
R["test_rows_identical_to_a_train_row"] = int(te.merge(tr.drop_duplicates(), how='inner', on=list(tr.columns)).shape[0])
# training-only PAY_0 default rates
g = tr.groupby('PAY_0')['default'].agg(['size', 'mean'])
R["pay0_train"] = {str(k): {"n": int(r['size']), "rate": float(r['mean'])} for k, r in g.iterrows()}

numeric_pipeline = Pipeline([('imputer', SimpleImputer(strategy='median')), ('scaler', StandardScaler())])
categorical_pipeline = Pipeline([('imputer', SimpleImputer(strategy='most_frequent')), ('onehot', OneHotEncoder(handle_unknown='ignore', drop='first'))])
preprocessor = ColumnTransformer([('num', numeric_pipeline, numeric_like), ('cat', categorical_pipeline, categorical_features)])
preprocessor.fit(X_train)
R["prep_out_shape"] = list(preprocessor.transform(X_train).shape)

cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=RS)
# not in the original: a true no-skill baseline, for the lesson
dummy = cross_validate(DummyClassifier(strategy='most_frequent'), X_train, y_train, cv=cv, scoring={'roc_auc': 'roc_auc', 'accuracy': 'accuracy', 'f1': 'f1', 'recall': 'recall'})
R["dummy_cv"] = {k[5:]: float(v.mean()) for k, v in dummy.items() if k.startswith('test_')}

baseline_pipe = Pipeline([('prep', preprocessor), ('model', LogisticRegression(max_iter=2000, solver='lbfgs'))])
bcv = cross_validate(baseline_pipe, X_train, y_train, cv=cv, scoring={'roc_auc': 'roc_auc', 'accuracy': 'accuracy', 'f1': 'f1'}, n_jobs=-1)
baseline_auc = bcv['test_roc_auc']
R["baseline_cv"] = {m: {"folds": [float(x) for x in bcv[f'test_{m}']], "mean": float(bcv[f'test_{m}'].mean()), "std": float(bcv[f'test_{m}'].std())} for m in ['roc_auc', 'accuracy', 'f1']}
print("baseline done", time.time() - t0, flush=True)

C_grid = np.logspace(-3, 2, 11)
def sweep(penalty, solver):
    out = []
    for C in C_grid:
        pipe = Pipeline([('prep', preprocessor), ('model', LogisticRegression(penalty=penalty, C=C, solver=solver, max_iter=3000))])
        out.append(cross_val_score(pipe, X_train, y_train, cv=cv, scoring='roc_auc', n_jobs=-1))
    return np.array(out)
l2_scores = sweep('l2', 'lbfgs'); l1_scores = sweep('l1', 'liblinear')
l2_mean, l2_std = l2_scores.mean(axis=1), l2_scores.std(axis=1)
l1_mean, l1_std = l1_scores.mean(axis=1), l1_scores.std(axis=1)
best_C_l2 = C_grid[l2_mean.argmax()]; best_C_l1 = C_grid[l1_mean.argmax()]
def one_se(mean, std):
    i = mean.argmax(); se = std[i] / np.sqrt(5); thr = mean[i] - se
    ok = [j for j in range(len(mean)) if mean[j] >= thr]
    return {"best_C": float(C_grid[i]), "best_mean": float(mean[i]), "std_at_best": float(std[i]), "se_at_best": float(se), "threshold": float(thr), "smallest_C_within_1se": float(C_grid[min(ok)])}
R["C_grid"] = [float(c) for c in C_grid]
R["l2"] = {"mean": [float(x) for x in l2_mean], "std": [float(x) for x in l2_std], **one_se(l2_mean, l2_std)}
R["l1"] = {"mean": [float(x) for x in l1_mean], "std": [float(x) for x in l1_std], **one_se(l1_mean, l1_std)}
print("sweeps done", time.time() - t0, flush=True)

l1_001 = Pipeline([("preprocess", preprocessor), ("clf", LogisticRegression(penalty="l1", C=0.01, solver="liblinear", max_iter=3000, random_state=42))]).fit(X_train, y_train)
R["l1_C0.01_nonzero"] = int((l1_001.named_steps['clf'].coef_[0] != 0).sum())

ridge_pipe = Pipeline([('prep', preprocessor), ('model', LogisticRegression(penalty='l2', C=best_C_l2, solver='lbfgs', max_iter=3000))]).fit(X_train, y_train)
lasso_pipe = Pipeline([('prep', preprocessor), ('model', LogisticRegression(penalty='l1', C=best_C_l1, solver='liblinear', max_iter=3000))]).fit(X_train, y_train)
ohe = lasso_pipe.named_steps['prep'].named_transformers_['cat'].named_steps['onehot']
names = numeric_like + ohe.get_feature_names_out(categorical_features).tolist()
coefs = lasso_pipe.named_steps['model'].coef_.ravel()
cd = pd.DataFrame({'feature': names, 'coef': coefs}); cd['abs'] = cd['coef'].abs(); cd = cd.sort_values('abs', ascending=False)
R["lasso_coefs"] = [{"feature": f, "coef": float(c)} for f, c in zip(cd['feature'], cd['coef'])]
R["lasso_nonzero"] = int((coefs != 0).sum())
R["education4_train_n"] = int((X_train['EDUCATION'] == 4).sum())
R["education4_train_rate"] = float(y_train[X_train['EDUCATION'] == 4].mean())
selected = cd.loc[cd['coef'] != 0, 'feature'].tolist()
def base_col(n):
    for c in categorical_features:
        if n.startswith(c + '_'): return c
    return n
sel_raw = sorted({base_col(f) for f in selected})
sel_num = [c for c in sel_raw if c in numeric_like]; sel_cat = [c for c in sel_raw if c in categorical_features]
reduced = Pipeline([('prep', ColumnTransformer([('num', numeric_pipeline, sel_num), ('cat', categorical_pipeline, sel_cat)])), ('model', LogisticRegression(max_iter=3000, solver='lbfgs'))])
reduced_auc = cross_val_score(reduced, X_train, y_train, cv=cv, scoring='roc_auc', n_jobs=-1); reduced.fit(X_train, y_train)

svm_pipe = Pipeline([('prep', preprocessor), ('model', CalibratedClassifierCV(LinearSVC(C=1.0, max_iter=5000, dual=False), method='sigmoid', cv=3))])
svm_auc = cross_val_score(svm_pipe, X_train, y_train, cv=cv, scoring='roc_auc', n_jobs=-1); svm_pipe.fit(X_train, y_train)
print("svm done", time.time() - t0, flush=True)

rf_pipe = Pipeline([('prep', preprocessor), ('model', RandomForestClassifier(random_state=RS, n_jobs=-1))])
rf_grid = {'model__n_estimators': [200, 400], 'model__max_depth': [None, 10], 'model__min_samples_leaf': [1, 5]}
rf_search = GridSearchCV(rf_pipe, rf_grid, cv=cv, scoring='roc_auc', n_jobs=1, return_train_score=True)
rf_search.fit(X_train, y_train)
rf_best = rf_search.best_estimator_
res = rf_search.cv_results_
R["rf_grid"] = [{"params": {k.replace('model__', ''): v for k, v in p.items()}, "cv_mean": float(m), "cv_std": float(s), "train_mean": float(t)}
                for p, m, s, t in zip(res['params'], res['mean_test_score'], res['std_test_score'], res['mean_train_score'])]
R["rf_best_params"] = {k.replace('model__', ''): v for k, v in rf_search.best_params_.items()}
R["rf_best_cv"] = float(rf_search.best_score_)
bi = rf_search.best_index_
rf_folds = np.array([res[f'split{i}_test_score'][bi] for i in range(5)])
print("rf done", time.time() - t0, flush=True)

models = {'Logistic (baseline)': baseline_pipe.fit(X_train, y_train), 'Logistic L2 (Ridge)': ridge_pipe, 'Logistic L1 (Lasso)': lasso_pipe,
          'Logistic (Lasso-selected)': reduced, 'Linear SVM': svm_pipe, 'Random Forest': rf_best}
cv_aucs = {'Logistic (baseline)': baseline_auc, 'Logistic L2 (Ridge)': l2_scores[l2_mean.argmax()], 'Logistic L1 (Lasso)': l1_scores[l1_mean.argmax()],
           'Logistic (Lasso-selected)': reduced_auc, 'Linear SVM': svm_auc, 'Random Forest': rf_folds}
rows = []
for name, m in models.items():
    ptr = m.predict_proba(X_train)[:, 1]; pte = m.predict_proba(X_test)[:, 1]
    pr = (ptr >= 0.5).astype(int); pe = (pte >= 0.5).astype(int)
    tn, fp, fn, tp = confusion_matrix(y_test, pe).ravel()
    rows.append({"model": name, "cv_auc_mean": float(cv_aucs[name].mean()), "cv_auc_std": float(cv_aucs[name].std()),
                 "train": {"auc": float(roc_auc_score(y_train, ptr)), "acc": float(accuracy_score(y_train, pr)), "prec": float(precision_score(y_train, pr)), "rec": float(recall_score(y_train, pr)), "f1": float(f1_score(y_train, pr)), "ap": float(average_precision_score(y_train, ptr))},
                 "test": {"auc": float(roc_auc_score(y_test, pte)), "acc": float(accuracy_score(y_test, pe)), "prec": float(precision_score(y_test, pe)), "rec": float(recall_score(y_test, pe)), "f1": float(f1_score(y_test, pe)), "ap": float(average_precision_score(y_test, pte)),
                          "tn": int(tn), "fp": int(fp), "fn": int(fn), "tp": int(tp)}})
R["models"] = rows
imp = rf_best.named_steps['model'].feature_importances_
R["rf_importance"] = [{"feature": f, "importance": float(v)} for f, v in sorted(zip(names, imp), key=lambda x: -x[1])[:15]]

# for a later threshold lesson: out-of-fold RF probabilities on the TRAINING set only (test stays untouched)
oof = cross_val_predict(rf_best, X_train, y_train, cv=cv, method='predict_proba')[:, 1]
R["rf_oof_auc"] = float(roc_auc_score(y_train, oof))
sw = []
for t in np.round(np.arange(0.05, 0.96, 0.05), 2):
    p = (oof >= t).astype(int); tn, fp, fn, tp = confusion_matrix(y_train, p).ravel()
    sw.append({"t": float(t), "tn": int(tn), "fp": int(fp), "fn": int(fn), "tp": int(tp)})
R["rf_oof_threshold_sweep"] = sw
R["seconds"] = time.time() - t0
json.dump(R, open(sys.argv[2], 'w'), indent=1)
print("ALL DONE", R["seconds"])
