# MLDATA V2 — Universal Data Science & Machine Learning Learning Studio
## Corrective master implementation directive

Repository: https://github.com/zubayer/mldata
Mode: ACTUAL IMPLEMENTATION, not a planning or demonstration task.

### 1. Mission correction — read this first
Continue the existing MLDATA project. Do not rebuild or discard functioning work. The current application is a useful prototype, but it is not the intended final learning system. It interprets my credit card default classification notebook as the entire curriculum, whereas that notebook is only the first project/case study.

My goal is an original, self-contained, comprehensive learning platform where I can learn the entire practical data science and machine learning lifecycle from absolute beginner to advanced practitioner, irrespective of which algorithms my original code happened to use. I want to learn, understand, visualize, implement, experiment with, compare, select and explain every major model family and technique, including applications beyond credit classification, especially industrial engineering, manufacturing, quality, maintenance, operations, forecasting and optimization.

Read the eight existing instruction files and repository source. This directive supersedes their earlier “begin with first lesson,” “vertical slice,” and “build one lesson at a time” interpretations for this upgrade. Those phrases described how to start the previous prototype, not permission to stop before the curriculum exists.

You may implement incrementally internally, but I do NOT want a queued curriculum, a list of ideas, another first-lesson prototype, or a system that depends on asking an AI to construct future lessons individually. Build the complete defined core learning content, page templates, exercises and navigation now. A learner must be able to explore any available lesson immediately, even out of order. Adaptive recommendations should select already-created lessons, not wait to generate them.

### 2. Repository-specific starting point and preservation
Inspect the actual latest default branch before changing anything. At the time of review, the README stated:
- Single self-contained `index.html` with project map, evidence, learning path, Lesson 1, practice and progress.
- `analysis/verify.py` and `analysis/verified_results.json` support reproducible evidence from the original credit dataset.
- Instruction pack in `instructions/`.
- Lesson 1 implemented; lessons 2–16 queued. The learning path explicitly says lessons are built when reached.
- Original notebook and dataset are not committed to this repository.
- Progress is described as browser-only in the README.

Preserve existing project map, verified evidence, Lesson 1 labs and exercises, progress export, useful evidence labels, and any existing functionality that works. Keep historical results and source notes intact. Retain original sources and don't change the original project outcomes to reflect hypothetical models.

Validate any claims made by the current app against available sources. Existing rerun outputs are recorded evidence; do not label them independently re-run by this agent unless you actually run them. If the assignment PDF, notebook, report or slides are inaccessible, report them as missing and continue implementing all independent curriculum units using appropriate public datasets or clearly labeled toy examples. Do not block the broader learning system on unavailable assignment documents. Correct README scope and status to reflect what is actually implemented after testing.

### 3. Make three connected learning systems
A. **My Projects Lab** — complete the original 16 project-specific lessons. Keep credit default as one case study and create a reusable project ingestion/map structure for other projects.

B. **Universal Learning Academy** — implement all 31 existing curriculum modules (M00–M30) as real, accessible, complete learning units, expanding complex modules into distinct lessons as needed. Don't mark any as merely planned or make lesson generation conditional on reading order. Use prerequisites, adaptive recommendations and clear difficulty levels, not locks.

C. **Model & Method Explorer** — a searchable, filterable model/method knowledge library with dedicated content for each major method below. Every required technique must belong to a completed lesson or model page with meaningful explanation, code, evaluation and practice. Cross-link it to the academy, labs and relevant project cases.

Avoid duplicating content or inflated lesson counts: a universal lesson may be reused in a project lesson with an explicit project-specific exercise. Define stable IDs, maintainable source content and real coverage mapping. The complete first version must cover all existing 16 project lessons, all M00–M30 modules, and all mandatory methods in this directive. No unimplemented item may be described as available.

### 4. Comprehensive mandatory curriculum coverage
Build a coherent pathway from beginner to advanced. Include dedicated lesson(s) inside each family. The following scope is mandatory; add other established techniques where they fill a meaningful gap. Do not claim to include literally every algorithm in existence; make the taxonomy extensible and cover major established families comprehensively.

| Learning family | Required concepts and model/method coverage |
|---|---|
| Python & computational fundamentals | Python syntax, keywords, variables, types, operators, conditions, loops, functions, collections, comprehensions, OOP basics, exceptions, imports, APIs, notebook kernels, environments, debugging, Git and tests |
| Data manipulation & engineering | NumPy, pandas, SQL (joins, aggregates, windows), CSV/JSON/Excel/Parquet concepts, arrays, vectors, dimensions, groupby, merge, reshape, missingness, duplicate records, ETL/ELT, API ingestion, schema/data validation, data lineage |
| Statistics, probability & experimental design | Descriptive statistics, distributions, conditional probability, Bayes, sampling, confidence intervals, hypothesis tests, ANOVA, correlation, effect size, bootstrap, DOE, regression inference, SPC concepts, prediction vs inference vs causation |
| EDA and visualization | Data dictionaries, histograms, density, boxplots, scatterplots, heatmaps, distributions, grouping, time plots, diagnostic plots, visual literacy and interpretation, Matplotlib, Seaborn, interactive plotting |
| Preprocessing and feature engineering | Imputation, categorical encoding, scaling, normalization, transformations, feature creation, interactions, supervised selection, filter/wrapper/embedded methods, feature extraction, data leakage, ColumnTransformer and Pipeline |
| Regression | Simple and multiple linear regression, polynomial regression, ridge, lasso, elastic net, generalized linear model intuition (Poisson and appropriate count models), kNN regression, tree regression, random forest regression, gradient boosting regression, SVR, robust regression, quantile regression |
| Classification | Logistic regression, kNN, Gaussian and multinomial Naive Bayes, LDA/QDA, decision trees, random forests, Extra Trees, linear/kernel SVM, SGD classifiers, AdaBoost, gradient boosting, histogram gradient boosting, XGBoost, LightGBM, CatBoost, multiclass and multilabel classification |
| Ensemble learning | Bagging, boosting, voting, stacking, blending concepts, OOB validation, variance reduction and fair comparison |
| Unsupervised clustering | K-means, hierarchical clustering, DBSCAN, HDBSCAN concepts, Gaussian mixture models, mean shift, spectral clustering, silhouette and cluster interpretation |
| Dimensionality reduction | PCA, SVD, LDA as supervised projection, ICA concepts, feature selection versus extraction, t-SNE, UMAP and how not to overinterpret embeddings |
| Anomaly detection | Statistical and IQR checks, Isolation Forest, Local Outlier Factor, One-Class SVM, autoencoder-based anomaly detection, anomaly scoring and threshold/risk tradeoffs |
| Time series & forecasting | Trend, seasonality, lags, moving averages, naive/seasonal-naive baselines, smoothing/ETS, ARIMA/SARIMA intuition, feature-based trees/boosting for forecasting, forecasting with exogenous variables, walk-forward validation, uncertainty and forecast errors |
| Model evaluation & experiment design | Dummy baselines, fit/transform, holdout, stratified/group/time split, cross-validation, nested CV concepts, bootstrap, train/CV/test separation, learning/validation curves, bias-variance, hyperparameter tuning, randomized/grid search, Bayesian optimization intuition, ROC/PR, precision/recall/F1, calibration, threshold selection, imbalanced datasets, class weights, training-fold-only resampling/SMOTE, regression and clustering metrics |
| Explainability, responsible AI and decision intelligence | Coefficients, permutation importance, impurity-importance caveats, partial dependence, SHAP and LIME intuition, fairness and subgroup evaluation, uncertainty, costs, privacy, distribution shift, causal versus predictive interpretation, human oversight |
| Deep learning | Perceptron, MLP, activations, loss, gradient descent/backpropagation, optimizers, regularization, dropout, batch normalization, CNNs, RNNs, LSTMs/GRUs, autoencoders, attention/Transformers, neural network training/validation curves, transfer learning (lightweight, not large-scale training) |
| NLP and language AI | Text preprocessing, bag-of-words, TF-IDF, text classification, embeddings, sentiment, sequence models, Transformers and LLM concepts, retrieval/RAG concepts, evaluation and limitations |
| Computer vision | Pixels and image features, basic image preprocessing, classification, CNN transfer learning, object detection and segmentation concepts, defect-inspection use cases |
| Specialized modern ML | Recommender systems (content/collaborative filtering), graph/network ML concepts, Bayesian/probabilistic modeling, survival/reliability analysis, causal inference basics, semi-supervised/self-supervised learning, reinforcement learning basics, generative models (GANs, VAEs, diffusion and LLM concepts) |
| MLOps & data products | Packaging, serialization, dependency and environment management, tests, data/model versioning, experiment tracking, batch and API inference, validation, monitoring/drift, retraining, responsible deployment, rollback, data privacy |
| Industrial engineering applications | Predictive maintenance, defect prediction, process quality, inventory and demand forecasting, production throughput/cycle time, safety analytics, process optimization, logistics, energy, reliability, simulation and operational decision support |

Use classical methods as the core practical emphasis; advanced methods must still have useful lessons, simple runnable examples or mathematically correct bounded simulations where full training is not feasible. Distinguish conceptual demos from model training. Do not fit inappropriate algorithms solely to the credit default dataset. Use the correct data modality and evaluation approach.

### 5. A complete lesson is a functional educational unit
Every lesson, including lessons 2–16 and the broader modules, must include:
1. Clear learning objective, prerequisites and relevance.
2. Plain-English mental model with an engineering or realistic example.
3. Technical definition, math intuition, symbols, assumptions, and a small worked example where meaningful.
4. Realistic sample dataset or actual project evidence, with provenance and labels for simulations.
5. Meaningful Python/SQL code with imports, keywords, parameters, syntax and input/output explained; link repeated concepts to the glossary.
6. Useful visual explanation of the actual process, algorithm, distribution, decision boundary, chart, metric, or transformation.
7. Hands-on exercise (prediction, editing, coding, interpretation, debugging or decision-making).
8. Working hints, answer checking/rubric, feedback and reference solution.
9. Model/technique limitations, tradeoffs, pitfalls, common mistakes and appropriate alternatives.
10. Applied industrial engineering example and interview question.
11. Transfer task or independent mastery checkpoint and working progress state.

Every model encyclopedia entry additionally includes problem type, data requirements, training/inference mental model, essential hyperparameters, preprocessing, loss/objective, strengths, limitations, evaluation metrics, baseline, when to use/not use, comparison and code example. Use lightweight deterministic examples in browser; provide runnable notebooks or copyable code for Python training. Do not fake execution, model outputs, assessment or metrics.

Create actual content files and reusable templates. Do not copy-paste shallow boilerplate across lessons. A model overview card without a meaningful explanation and practice does not count as a completed model page.

### 6. Diverse multi-project laboratory
Keep the original UCI credit default case. Add at least the following substantive case-study pathways, using documented public/licensed datasets or seeded synthetic data when clearly labeled, with reproducible notebooks/code and evaluation:
- Predictive maintenance (rare failure classification, group/time splits, false alarm costs).
- Manufacturing defect classification (classification, confusion matrix, operating tradeoffs).
- Cycle-time or energy prediction (regression, residual analysis, MAE/RMSE).
- Demand/inventory forecasting (chronological validation, seasonal baseline).
- Equipment or production pattern discovery (clustering/PCA/anomaly detection).
- Text analytics for service/quality reports (TF-IDF and classification).
- Image-based quality inspection (small image demo with labels and transfer learning concept).
- Reliability/time-to-failure or survival case (censoring and proper uncertainty).
- Optimization/DOE decision case (distinguish prediction, experimental effects and optimization).

Provide problem, data, workflow, model choice, documented metrics, charts, error analysis, assumptions, limitations, interpretation, code and rebuild task. Use metrics that match each problem, not one generic accuracy comparison. If no appropriate public data are accessible, complete the learning case with an honest small synthetic dataset and record how to replace it later. Do not claim production improvements or real-world model scores without evidence.

### 7. Build an original interactive model laboratory and model selection navigator
Create a working lab or meaningful interactive visual per major family:
- Python/table/NumPy and feature transformation inspectors.
- Regression residuals, polynomial complexity and L1/L2 coefficient explorer.
- Logistic sigmoid, classification boundary, threshold/confusion matrix, ROC/PR.
- kNN distance, SVM margin, decision-tree splits and ensemble intuition.
- Bias-variance, leakage/split visualization and validation curves.
- K-means/DBSCAN clusters, PCA projection and anomaly threshold.
- Time series decomposition/forecast/backtest.
- Neural network forward-pass/activation/loss visualization.
- TF-IDF/text features and embeddings intuition; basic image convolution/pixel filters.
- Operational cost/threshold and engineering model selection.

Controls must alter real calculations or explicitly labeled bounded simulations, have valid ranges, reset, labeled units, outputs and useful interpretation. No fake console, simulated scores represented as actual training, placeholder buttons or decoration masquerading as functionality.

Add a model selection navigator: user chooses task type, label availability, data modality, sample size, imbalance, interpretability, latency and deployment constraints. Return justified candidate families, baseline, preprocessing, split, metrics and limitations. It should guide learning, not assert a universally best algorithm.

### 8. Original product experience and content architecture
Retain existing useful UI and mobile accessibility. Build a scalable data-driven content structure rather than manually extending a giant monolithic HTML file. A static multi-file site or existing compatible stack is acceptable; no unnecessary framework migration.

Separate curriculum manifest, lesson content, model catalog, project cases, exercises, labs, glossary, and progress/render logic; use unique IDs and prerequisite/source links. Make all content discoverable by course, task, model family, data modality, difficulty and search. Include clear Home/Continue, Academy, Projects, Models, Labs, Practice, Glossary and Progress navigation. Use a calm, original professional engineering learning interface, not a clone of existing commercial educational products. Good visuals, legible charts, meaningful spacing, dark/light theme if appropriate, accessible labels, keyboard controls and responsive mobile layouts are more valuable than decorative widgets.

All core lessons must be available without account/payment requirements. Prefer static hosting and free/open-source tools. Provide a minimal dependency installation and execution path. Keep deployment compatible with the existing GitHub project; verify current constraints and docs if changing hosting. Don't introduce paid services or unreliable API integrations unnecessarily.

### 9. Progress and assessment must be real
Persist completed attempts, concept mastery, hints, last lesson, and resume state in browser storage with working reset plus export/import if appropriate. Test reload and navigation; show accurate save status and clear limitations of device-local state. Keep “content available” separate from “learner completed”; all lessons should be available on day one, while mastery evolves with evidence. Preserve or migrate existing progress when feasible; avoid wiping it without permission.

Implement actual quiz scoring, numeric tolerance, matching, interpretation prompts/rubrics and code challenges where execution is supported. Where browser execution is not available, provide expected outputs and an external notebook task, clear unverified status, and independent feedback path. Do not claim automatic grading of arbitrary code or essays if not supported.

### 10. Execution sequence and definition of done
Perform the work, not simply propose it. Use internally manageable batches and checkpoints:
1. Audit latest repo, preserve baseline and map all existing features.
2. Finish the 15 queued original lessons as functional content.
3. Implement every curriculum module M00–M30 (with reusable templates and discrete lessons for complex topics).
4. Populate the model/method catalog and project/lab/exercise content for all required families; map each mandatory topic to the actual available page.
5. Add multiple real or explicitly synthetic project pathways and responsive navigation/search.
6. Ensure progress, answer checking, hints, export/import and persistence are functional.
7. Run tests, resolve broken links, verify numerical examples and data/ML methodology, and update README/docs.

Do not stop after the first phase or ask me to manually request the next lesson. If external tool, time or token limits genuinely prevent completion, make the most concrete persistent implementation progress possible. Report exact completed and blocked coverage, actual remaining files and the next continuation command. Never call partial work “complete.” Do not substitute an empty library, a queued catalog, or a progress roadmap for content.

Completion acceptance criteria:
- 16/16 original project lessons have substantive accessible content; no Queued or Coming Soon placeholders in their required path.
- M00–M30 all have working learning content, exercises and valid links, with broad mandatory model family coverage.
- A coverage report maps every required family/technique to real lesson or model IDs and verified routes, not merely titles.
- All promised core labs respond to controls or clearly explain external execution requirements.
- Quizzes/hints work; progress restores after reload; export and import round trip if implemented; test errors and mobile/desktop views.
- Original project map, evidence and actual metrics preserved; new example metrics have proper provenance; missing assignment/report/notebook assets remain transparently unverified.
- No broken routes, fake execution, false completion, unsupported actual outputs, or private information made public.
- Build/run and content validation tests pass where executable; log remaining limitations precisely.
- README explains real navigation, features, local run, progress limitations and completed curriculum; commit only authorized changes to the appropriate existing repository/branch.

Final delivery report: summarize actual implemented lesson counts, module/model/lab/project coverage, tested navigation, tests and persistence results, exact changed files, explicit unresolved limitations, and how to run. Do not provide another plan instead of the upgraded implementation.

Start implementation now. The goal is a coherent, complete and expandable data science and machine learning education product—not merely a notebook tutorial.
