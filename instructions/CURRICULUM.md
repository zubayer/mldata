# Connected Curriculum — Data Science, ML & Industrial Analytics

This is the baseline pathway. Reorder by verified project dependencies and assessed learner knowledge; do not skip foundations silently. Teach from real code and data first, using labeled demonstrations for missing pieces. Each module is not “completed” until the learner demonstrates the listed skill.

## Core path

| ID | Module and concepts | Practice deliverable | Mastery evidence |
|---|---|---|---|
| M00 | Project orientation, lifecycle, problem/decision, sources, variables, target | One end-to-end project map | Explain why each stage exists and what comes next |
| M01 | Python 1: variables, types, operators, comments, indentation, print, strings, boolean logic | Tiny engineering calculation script | Predict values/types and explain every line |
| M02 | Python 2: collections, indexes/slices, loops, conditionals, comprehensions, functions, scope, return, exceptions | Clean or aggregate a small list of readings | Implement independently and debug a mistake |
| M03 | Environments: Jupyter/Colab, cells, imports, modules, paths, pip, Git, reproducibility | Run a clean notebook with imports and relative paths | Explain kernel state, package, alias, dependencies |
| M04 | NumPy: ndarray, dtype, shape, axis, vectorization, slicing, broadcasting, masks, random seeds | Calculate per-machine means and deviation using arrays | Trace dimensions and demonstrate vectorization |
| M05 | pandas 1: Series/DataFrame, inspect, select, loc/iloc, filter, sort, missing, datatype | Load, profile and filter a real project dataset | Explain rows/columns, dtypes, masks, index |
| M06 | pandas 2: groupby, aggregation, merge, joins, reshaping, dates, duplicates | Create a production/defect summary table | Verify row counts and avoid join multiplication |
| M07 | Descriptive statistics and distributions: center, spread, IQR, variance/SD, percentiles, outliers, correlation | Calculate and compare distributions | Interpret statistics with units and limitations |
| M08 | Probability/inference: conditional probability, Bayes, expected value, distributions, sampling, confidence intervals, tests, effect sizes | Interpret a failure/inspection experiment | Distinguish significance, practical effect, prediction |
| M09 | Data quality/EDA: schema, missingness, duplicates, bias, leakage, plots, data dictionary | Build a documented training-data EDA | Explain different quality decisions and chart choices |
| M10 | Visualization: Matplotlib/Seaborn, plot grammar, distributions, relationships, aggregation, legends and scales | Recreate and annotate three relevant plots | Choose plots and interpret axes/pattern/limitations |
| M11 | ML foundations: X/y, supervised/unsupervised, estimator, fit/predict, parameters, baseline, loss and generalization | Select a baseline and task-appropriate metric | Distinguish fit, prediction, training and test |
| M12 | Split and preprocessing: holdout/stratify/group/time, train-only fit, impute, encode, scale, transform, Pipeline, ColumnTransformer | Build a leak-resistant preprocessing pipeline | Identify leakage and prove train-only fitting |
| M13 | Math for ML: vectors/matrices, distances, optimization, gradients, loss and regularization intuition | Compute a prediction/residual and simple gradient | Connect math to a model operation |
| M14 | Linear and multiple regression, RSS, MSE/RMSE/MAE, R², residuals, assumptions, polynomial/interactions | Predict cycle time with baseline and regression | Calculate metric and interpret coefficient/residual |
| M15 | Model selection: forward/backward selection, Cp/AIC/BIC, adjusted R², CV, bootstrap, multicollinearity | Compare legitimate alternatives on consistent splits | Explain when selection criterion is appropriate |
| M16 | Regularization: ridge/L2, lasso/L1, elastic net, scaling, coefficients, penalty strength | Compare coefficient paths and validation evidence | Explain shrinkage vs sparsity, bias/variance |
| M17 | Logistic regression: score, sigmoid, log-odds, likelihood/log-loss, parameters, threshold | Fit binary classifier and inspect scores/probabilities | Explain probability and effect of threshold |
| M18 | Classification metrics: TP/FP/FN/TN, precision, recall, specificity, F1, balanced accuracy, ROC-AUC, PR, calibration | Compute confusion matrix and decision tradeoff | Choose metric/threshold based on operating cost |
| M19 | Model validation: K-fold/stratified/group/time CV; grid/random search; train-validation curves; bias-variance; final test | Build fair, nested preprocessing and tuning comparison | Select a model without using test to tune |
| M20 | kNN and SVM: distance, k, margin, support vectors, C, kernel, scaling | Visualize a decision boundary and compare validation | Explain hyperparameters and tradeoffs |
| M21 | Trees and forests: split, impurity, depth, pruning, bootstrapping, feature subsampling, ensembles, importance | Trace tiny tree and compare RF | Explain ensemble variance and importance caveat |
| M22 | Boosting and neural-network introduction: sequential learners, learning rate, neurons, activation, gradient/backprop intuition | Run small model only if useful | Describe why complexity may hurt/benefit |
| M23 | Imbalance and thresholding: class weights, resampling inside training, PR, calibration, subgroup and costs | Analyze failure/default classifier errors | Demonstrate threshold choice on validation |
| M24 | Unsupervised learning: k-means, distance, hierarchical/DBSCAN, silhouette, clustering caveats | Segment a small industrial dataset | Interpret groups without pretending labels are ground truth |
| M25 | PCA and anomalies: components, loadings, explained variance, standardization, reconstruction, thresholds | Reduce sensor feature dimension and interpret | Explain tradeoff and anomaly limitations |
| M26 | Time series: trend, seasonality, lags, forecast horizon, naive baselines, walk-forward CV, forecast errors | Forecast production/demand using chronological splits | Avoid temporal leakage and compare baseline |
| M27 | SQL and data workflows: SELECT, WHERE, GROUP BY, JOIN, keys, ETL, data quality, APIs | Query and join a mock production database | Produce correct aggregates and explain key integrity |
| M28 | Industrial applications: predictive maintenance, quality/SPC, forecast, safety, process improvement, inventory | Solve one transfer case with chosen metric | Justify model and operational decision |
| M29 | Reproducibility and deployment: dependencies, seeds, serialized pipelines, validation, APIs, privacy, drift and monitoring | Package reproducible demo with limitations | Explain what is and is not production-ready |
| M30 | Capstone: independent rebuild, report, README, visuals, interpretation and transfer | Rebuild existing project from blank notebook | Pass full review and explain to hiring manager |

## Prerequisite dependency map
- M00 introduces the project before technical details; M01–M06 establish tools.
- M07–M10 establish evidence literacy; revisit as necessary.
- M11–M13 prepare model reasoning and validation.
- M14–M16 develop regression/model selection/regularization.
- M17–M23 develop classification, validation and decision tradeoffs.
- M24–M26 broaden tasks; do not require advanced models before clustering or forecasting if not needed.
- M27 supports data access and integration throughout, and can begin after M05.
- M28–M30 integrate methods with professional outputs. Introduce industrial examples and reproducibility from M00.
- Teach splitting/leakage early even if formal validation and CV are revisited later.

## Suggested first sequence for a source classification notebook
1. Inspect actual source and build a project map.
2. Understand imports, environment and dataset structure.
3. Trace X, y, labels, units and class balance.
4. Learn missing values, data quality, EDA and graph interpretation.
5. Learn split strategy and preprocessing with miniature examples.
6. Understand a dummy baseline and logistic regression.
7. Learn the metric definitions with a hand-calculated confusion matrix.
8. Learn CV, L1/L2, selection and tuning, then other verified candidate models.
9. Compare valid plots, metrics, error cases and limitations.
10. Rebuild each stage without copying; transfer to an engineering case.

If project assignment rules specify order, preserve the deliverable order while using prerequisite side lessons.

## Practice library by skill
- **Syntax:** predict expression output, name each argument, fix indentation/shape/type.
- **Data handling:** write filters, aggregate by group, preserve source keys, check merge and missingness.
- **Statistics:** calculate mean/SD/correlation on tiny data; explain uncertainty and causal caveats.
- **Visualization:** choose plot, fix labels/units, interpret trend or residual, explain what cannot be concluded.
- **ML:** design split, write Pipeline, compare baseline and model; explain parameters, CV and metrics.
- **Debug:** isolate error, inspect input/type/shape, form hypothesis, fix, test.
- **Transfer:** choose evaluation for new defect/failure/demand case; explain cost and deployment caveats.
- **Interview:** explain project in 30 seconds, 2 minutes, and deep technical follow-up.
- **Capstone:** recreate blank notebook, validate top-to-bottom, document assumptions/results.

## Learning cadence options
Use actual available time and avoid rigid scheduling. For a short 15-minute session: recall, one concept, one exercise, feedback and next action. For 30–45 minutes: recall, visual and code explanation, lab, transfer, mastery check. For a 60–90 minute project session: rebuild a meaningful stage, debug, test, interpret, document and reflect. Do not assume a session happened or set external reminders without a request.

## Mastery rule
A module becomes independently demonstrated only when I correctly complete a task without receiving the full answer prematurely and explain why it works. Retained/transferred needs later retrieval or a new scenario. Record evidence and revisit gaps in `PROGRESS.md`. Adapt to proficiency rather than forcing repetitive or overly easy content.
