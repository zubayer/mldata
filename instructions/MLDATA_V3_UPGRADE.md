# MLDATA V3 — From Interactive Reference to Mastery-Based Learning Platform

Target repository: https://github.com/zubayer/mldata  
Observed live deployment: https://mldata-red.vercel.app/  
Implementation directive — continue the existing project; do not create a separate app.

## 1. Mission and baseline

Build an original, accessible, practical learning platform for mastering data science and machine learning from zero. Teach me to independently read, write, debug, interpret, evaluate, compare and improve real Python/SQL/data/ML workflows. My original credit-default project is one case study, not the entire curriculum. Retain broad academic and industrial engineering coverage.

The V2 inspection on December 18, 2026 found 39 academy lessons (31 core modules and eight advanced lessons), 16 credit-default lessons, 86 model/method pages, 17 labs, 196 auto-checked questions, nine synthetic cases, 128 glossary terms and 194 topic mappings. The main branch was at the merge commit 19bfece. The README reports 141 code samples executed and 177 routes rendered. Independently sampled live features: a Python numeric question returned correct feedback and retained its practiced status after reload; a logistic-sigmoid lab changed its confusion counts and log-loss when the weight changed; the XGBoost page and predictive maintenance case rendered. These are sampled observations, not an exhaustive audit.

The V2 implementation is a valuable foundation; its limitations are compact lessons, limited active coding, mostly MCQ/numeric grading, synthetic case studies implemented as scripts, no full neural network training for several advanced architectures, and browser-only progress. Do not hide these limitations or introduce arbitrary progress claims.

Read existing instructions and V2 requirements, inspect the latest main branch, verify the currently deployed site, and perform actual implementation. Preserve all working routes, original project evidence, 16 project lessons, 39 academy lessons, model catalog, labs, practice, glossary and local progress. Maintain backward links and safe progress migration. No queued or empty placeholders; do not stop at a mockup.

## 2. Benchmark learning patterns, not proprietary interfaces

Build original functionality inspired by:
- DataCamp: short explanations followed by real in-browser coding, instant feedback, structured skill tracks, guided and independent notebook projects, assessment and practice. https://www.datacamp.com/interactive-learning and https://www.datacamp.com/tracks/skill
- Mimo: focused, mobile-friendly micro-lessons, quick challenges, clear feedback and learning continuity. https://mimo.org/mimo-coding-app
- SoloLearn: small guided steps, embedded checks, daily practical learning. https://www.sololearn.com/en/
- Kaggle Learn: tutorials paired with executable exercises, progression from foundations to independent models. https://www.kaggle.com/learn/intro-to-machine-learning
- Google ML Crash Course: purpose-built interactive visualizations, programming exercises, modular topics and quizzes. https://developers.google.com/machine-learning/crash-course/exercises

Do not copy branded screens, text, graphics, question banks, proprietary assets or exact interface layouts. Use these pedagogical patterns to develop an original engineering-focused learning experience.

## 3. Highest priority: atomic curriculum, deep fundamentals

Organize the academy into tracks, courses, modules, short concept lessons and independent checkpoints. Preserve current module IDs and use child lessons rather than discarding old content. Distinguish a reference page from a lesson that teaches a skill. Replace the “read a few paragraphs, copy a sample, answer two questions” pattern with explicit progression.

Create comprehensive atomic lessons with meaningful exercises for these fundamentals:

1. **Data literacy and lifecycle:** observation, feature/target, categorical/numeric/ordinal/time data, measurement and units, data provenance, problem framing, descriptive/predictive/prescriptive analytics, classification vs regression vs clustering, business decision, success criteria.
2. **Python:** expressions, variables, types, operators, truth values, string operations, conditionals, loops, list/tuple/dict/set, slicing, comprehensions, functions, scope, return values, modules/imports, exceptions, classes/objects, methods, paths/files, environments, debugging, testing, writing readable code. Separate concepts into small challenges, not two overloaded lessons. Cover actual meaningful keywords, syntax and objects with examples rather than dumping every language feature together.
3. **NumPy and pandas:** arrays, shapes, dimensions, dtype, indexing, slicing, axes, broadcasting, masks, vectorization, random seeds; DataFrame/Series, loc/iloc, filtering, groupby, aggregation, joins, missing data, duplicates, reshape, dates, value_counts, apply versus vectorization, input/output.
4. **SQL and data engineering:** SELECT, WHERE, ORDER BY, NULL, GROUP BY/HAVING, JOIN types, subqueries, CTEs, window functions, keys, relational data model, ETL, API and file formats, quality checks.
5. **Statistics and probability:** center/spread, distributions and sampling, variance and standard deviation, conditional probability, Bayes, correlation and covariance, confidence intervals, hypothesis tests, effect size, ANOVA, DOE, SPC, uncertainty, association versus causation.
6. **Math for ML:** vectors/matrices/dot product, distances, linear algebra intuitions, functions, logits/sigmoid, objective/loss, derivatives and gradients, gradient descent and learning rate, regularization.
7. **Data cleaning and EDA:** data types, missingness, outliers, duplicates, distributions, visual choice, data dictionary, feature engineering/selection, encoding, scaling, imputation, Pipeline/ColumnTransformer, leakage checks.
8. **ML lifecycle and evaluation:** naive and dummy baselines, train/validation/test, random/stratified/group/time splits, fit/transform/predict/predict_proba, cross-validation, metrics, confusion matrix, threshold, ROC/PR, calibration, class imbalance, cost-sensitive decisions, learning curves, overfitting, tuning, reproducibility and uncertainty.
9. **Major established model families:** classical regression/classification, tree models, ensembles, clustering, dimensionality reduction, anomaly detection, time series, deep learning, NLP, computer vision, and specialized ML. Keep all 86 existing pages, and ensure each major family has a real taught course with multiple practice steps, not just a dictionary entry. Revisit appropriate metrics, assumptions, hyperparameters and preprocessing for every family.
10. **Deployment and professional application:** tests, experiment tracking, packaging, versioning, drift/monitoring, safe inference, interpretability and responsible AI. Apply skills to engineering and industrial settings.

Introduce foundation-level concepts before advanced architecture. Broader taxonomy is extensible; never claim to include every algorithm ever invented. Use a curriculum coverage matrix that tracks concept ID, prerequisite, lesson, worked example, assessment, lab (where meaningful), source and verified practice. Suggested initial sizing: 100–150 focused micro-lessons across the 39 existing academy topics, but prioritize substantive quality and complete coverage over arbitrary counts.

## 4. Rebuild the actual learning flow

Design each concept as a short active sequence:
1. Challenge/question before teaching.
2. Plain-English mental model and an engineering example.
3. Small visual, worked calculation or data trace.
4. Syntax-highlighted code, precise line-by-line/symbol explanation, input/output and type/shape.
5. Predict output or complete missing code.
6. Run or check the exercise; show interpretable result.
7. Targeted feedback and progressive hints; reveal solution after an attempt or explicit request.
8. Independent transfer or debugging task.
9. Mastery evidence and next recommendation.

Offer a concise 5–12 minute mode plus deeper theory, worked examples and references on demand. Do not show all answers before the learner attempts a question. Make learning goals observable (write, interpret, debug, compare). Keep all lessons accessible, even out of sequence. For model families include a step from first-principles miniature calculation to library API and a distinct “when not to use” case.

## 5. Real coding playground and exercise engine

This is the most important product upgrade. The existing app states that Python cannot run in the page; model and lesson code is only copyable. Implement actual in-browser Python for supported exercises if feasible using a lazily loaded, isolated WebAssembly/Python runtime or another verified free/local-first option. Verify official documentation and package compatibility before adopting a runtime. Basic Python and supported numerical exercises can be the first delivery; large packages, GPU training, or unsupported exercises must use reproducible downloadable Jupyter/Colab notebooks. Do not fake execution. SQL can use a local/sandboxed SQL engine with small datasets.

Provide original responsive challenge workspace: objective, starter code, editable editor, run, output/error console, expected behavior, test action, hints, reset, solution, and explanation. In desktop split the work and explanation where useful; on mobile step or tab between them, preserving code. Support syntax highlighting, copy, keyboard input, accessibility, state persistence for drafts, timeout/cancel/reset, and honest runtime constraints.

Use constrained, sandboxed execution, worker time/resource limits where available, no arbitrary server shell or unsafe eval, no secrets, and safe handling of learner inputs/output. Never upload private learner data or source files by default. If an execution environment is unavailable, preserve meaningful deterministic exercises and give a real external execution path rather than a fake run button.

Add multiple exercise types: fill-in-code, bug repair, select/output prediction, numeric calculation with tolerance, ordering, matching with keyboard-accessible alternative, chart interpretation, SQL query, parameter experiment, independent coding tests, and project checkpoints. Assess output/invariants rather than exact source text when valid. Use unseen test fixtures; don't grade arbitrary prose or arbitrary code as correct without valid checks. Provide actionable feedback. Keep question bank variants, difficulty, misconceptions and source links. Reassess with new questions, not just re-answering memorized ones.

## 6. Improve model pages into an algorithm laboratory

Make each major model page a learning unit or link it to a full course:
- Problem and data requirements, assumptions, intuitive walkthrough.
- Micro dataset, step-by-step training/inference or mathematically correct visual.
- Model math/loss, learned parameters and user hyperparameters.
- Associated Python API, code explained line by line, preprocessing, fit and predict.
- Baseline, train-only tuning/validation, held-out evaluation where appropriate, metrics and chart interpretation.
- Comparison with relevant alternatives, speed/interpretability/generalization considerations.
- Interactive parameter experiment and meaningful check/challenge.
- Real engineering use, limitation and transfer question.

Strengthen shared model-comparison demonstrations: compare fair models using fixed splits and a real dummy baseline; report relevant metrics (not accuracy or AUC alone). The sampled XGBoost page tells learners to consider a dummy baseline but the code prints only XGBoost test ROC AUC. Teach the actual comparison in code. The credit inspector comparison extensions are educational, not new original-project results or independent model-selection evidence. Never tune thresholds or hyperparameters on the final test set.

Add or enhance meaningful labs: interactive gradient descent, regression and residuals, Q-Q/distribution, probability/Bayes, NumPy/pandas and SQL operations, feature scaling, encoding, validation/leakage, trees/ensembles, calibration, ROC/PR threshold, feature importance, clustering/PCA, time-series forecasting, neural network training, image filters, text embeddings. Add legible numeric axes, units, legends, hover/readout, table alternatives; live explanations must correspond exactly to chart changes. Current logistic lab graph communicates its shape but lacks explicit numerical axis labels/ticks. Fix this pattern across labs. Use deliberate guided challenges, compare/restore controls, and appropriate validation.

## 7. Real-world Project Studio

Retain all nine existing synthetic cases and credit default. Add properly licensed, documented publicly available datasets where practicable. For industrial roles prioritize public machining, quality, predictive maintenance, regression, forecasting, sensor/anomaly and image-quality examples. Verify provenance, license, schema, download and reproducibility. Use clearly labeled synthetic sets only as teaching examples or fallback; don't treat them as real field outcomes.

Convert case-study scripts into downloadable, executable notebooks with guided and independent modes: problem, data dictionary, import/load, checks, EDA, split, pipeline, baseline, model comparison, validation, error analysis, interpretation, practical recommendation, limitation and README. Include starter notebooks, reference solutions, checkpoints, reproducibility instructions and portfolio-ready deliverables. Create self-contained optional CSVs or verified download instructions; avoid redistributing data without appropriate rights.

For the predictive maintenance case distinguish validation threshold optimization from independent test performance and lead-time/inspection-capacity constraints. Ensure cost assumptions and operational claims remain labeled. Include project-level tests, notebook execution status and interview rubric.

Add real lightweight train/test examples for CNN, sequence model, embeddings and other major advanced topics when available; use bounded compute or external notebooks, distinguish actual training from mechanistic demonstrations. Do not claim full Transformer/GAN/diffusion training unless it was performed and feasible. Do not require paid APIs/GPU for foundational learning.

## 8. UX: original, pleasant, mobile-first learning product

Design an intentional interface with an attractive but calm original identity, not an indistinguishable copy of DataCamp, Mimo or Sololearn. Home should prioritize Continue learning, recommended next concept, active skill track, useful progress evidence, and a daily quick challenge. Provide course map with completion by concept, prerequisites (advisory), searchable topic and model catalog, and clear navigation between Academy, Projects, Models, Labs, Practice, Glossary, Progress.

Use consistent cards only where helpful, typography, spacing, readable code, meaningful labeled diagrams and responsive layouts. Replace long undifferentiated pages with a focused lesson player, progressive disclosure and stepwise feedback. On larger screens, use available space for code, chart, results and contextual explanations; avoid wasting most of the viewport. On mobile, use touch-friendly controls and clear next actions, with no horizontal overflow except intentional code panes. Use accessible chart labels, contrast, keyboard navigation, visible focus, reduced motion, responsive tables and error/loading/empty states. Avoid vanity badges, filler statistics and visual clutter.

Suggested tracks: Python/data foundations; practical statistics and EDA; supervised ML; unsupervised and anomaly detection; forecasting; deep learning/AI; industrial analytics; portfolio/career track. Keep course/project navigation interoperable. Include “Why this matters on the factory floor” and first-principles interview explanations throughout.

## 9. Skill mastery, review and progress

Separate opening a lesson from demonstrated mastery. The existing two correct first-try quiz answers are useful evidence but insufficient to certify real coding competence. Require varied assessment across comprehension, code, interpretation and transfer where applicable. Distinguish introduced, practiced, independently demonstrated and retained. Offer short spaced-retrieval reviews using alternate items; weak-topic recommendations, daily goal and optional progress indicators should motivate without falsely certifying skills.

Preserve local progress and code drafts; test reload, separate lessons, reset confirmation, export/import, schema migration and failure states. Provide backup/export, local-first offline capability where practicable, and clearly explain device-local limits. Optional cross-device sync/PWA/accounts only after core learning functionality is excellent and user asks; check cost/security and do not create new paid dependencies.

## 10. Implementation priorities and acceptance criteria

Implement in incremental batches while retaining all current usable content. Do not stop after initial sample lesson or design mockup. Priority order:
P0 — audit content correctness; hierarchical curriculum; micro-learning lesson player; real Python/SQL practice for supported foundational workflows; meaningful feedback and test status; progress migration.
P1 — deeper individual concept and model units; high-quality labs; diversified questions; guided/independent real-data notebooks; fair evaluation examples.
P2 — adaptive review, diagnostic skill assessment, model navigator, engineering-focused project and interview exercises, polished accessible interface.
P3 — optional offline/PWA and sync if justified, analytics instrumentation with privacy, performance refinements and future advanced expansion.

Definition of done:
- No existing core content removed or broken; all previous routes remain accessible or redirect appropriately.
- Atomic concept coverage matrix proves that fundamental skills have actual instruction and exercises; no gap hidden by a broad heading.
- Every major core track supports substantial active practice; code execution status is truthful, tested, and clear.
- Quiz and coding tests demonstrate correct/incorrect feedback, hints, failed execution, retries, local save/reload, import/export and migration.
- Each major ML family provides a genuine example with appropriate evaluation; visual labs have labeled axes and valid numerical behavior.
- At least the highest-priority engineering projects have executable notebooks with guided and independent checkpoints; all nine current case scripts remain usable.
- Independent test, model-selection and privacy safeguards; outputs accurately marked synthetic, historical, or newly executed.
- Representative mobile and desktop walkthroughs and keyboard accessibility checks; every promised route and control tested; no misleading placeholders.
- README and coverage/test reports record actual counts, run commands, tested/untested features, real limitations and next work. Record which features are sample-tested versus exhaustively tested.
- Use static/free-friendly architecture where possible. Do not publish private assets, introduce paid dependencies, or deploy unrelated services without permission.

If technical limits prevent finishing every phase in one session, persist actual working changes, state exact completed and blocked work, and provide a concrete continuation command. Do not mark partial implementation as complete. Keep the goal instructional depth and independent demonstrated competence, not page count or decorative UI.

Start now with the latest repository inspection and P0 implementation, then continue through the remaining priorities. Preserve working features and commit changes only within the user's authorized repository workflow.
