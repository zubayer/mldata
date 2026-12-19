# MLDATA V4 — Product Experience, Visual Learning & Practical Mastery

## Implementation directive for the project agent

Repository: https://github.com/zubayer/mldata  
Deployed app: https://mldata-red.vercel.app/  
Audit baseline: commit 5be00f1956056d7ff4213266451224ca0b262b42 (V3 Mastery). Re-inspect the current branch and deployed build before editing; do not assume this baseline is still latest.

### Mission

Transform MLDATA from a rich collection of lessons and model references into a coherent, original, premium-quality, beginner-to-practitioner learning product for data science, machine learning and applied AI. Teach me to independently understand, write, debug, visualize, evaluate, explain, and apply code and models to real problems. My academic credit-card-default case is one project, not the boundary of the curriculum. I am an industrial engineering graduate student seeking practical competence, portfolio projects and interview confidence, so use manufacturing, quality, optimization, maintenance, forecasting, operations, and business examples in addition to general data science.

Use the best learning patterns associated with platforms such as DataCamp, Mimo, SoloLearn, Kaggle Learn and Brilliant: short progressive lessons, immediate meaningful feedback, active recall, real code, interactive visual explanations and progressively independent projects. Create a distinctly original interface, wording, course content and brand. Never copy proprietary screens, lesson text or assets.

## 1. Audit first; preserve the strong foundation

The reviewed V3 README reported 114 concepts across eight tracks, 236 new practice items (including 101 write-code, 12 fix-bug and 10 SQL tasks), 39 academy modules, 16 original project lessons, 86 model pages, 17 labs, 4 executed notebooks, 9 synthetic case scripts, 128 glossary entries and 194 V2 coverage mappings. The live Python and SQL examples worked in a desktop Chrome session, and wrong/correct code grading was observed. The repository reports extensive tests; do not misrepresent its reported tests as a fresh V4 run.

Current files include js/app.js, js/learn.js, js/runner.js, js/pyworker.js, js/labs.js, css/app.css, data/tracks.js, data/concepts-*.js, data/notebooks.js, data/exercise-status.js, notebooks/, tools/make_notebooks.py and test scripts. Inspect actual file structure and contracts. Preserve all existing routes, stable IDs, existing learning progress, accessibility, lesson content, runner safeguards, dataset attribution, notebooks, import/export and hosting compatibility. Make meaningful changes in small, testable slices; avoid a gratuitous complete rewrite or framework migration.

Write an inventory and gap matrix with actual counts from the current source, including content, interactions, deployment, tests, unsupported packages and missing source artifacts. The original assignment, notebook, dataset, report and slides were not present in the reviewed repository. Do not fabricate assignment requirements, results or claims of having audited unseen files. Mark them as unavailable and keep the original project taught separately until supplied.

## 2. P0 — Redesign the information architecture and dashboard

The existing desktop home uses a narrow text column with unused space, vertically stacked track links and search far down the page. The academy, track, model and navigator labels can compete for attention. Preserve its good readability and calm visual identity while establishing clear hierarchy.

- Desktop: responsive application shell, compact left navigation (Home, Learn, Model Library, Playground/Labs, Projects, Practice, Progress; glossary via search and More), primary content and contextual review/goal panel only where helpful. Wider workspace for coding, narrow readable prose where appropriate. Use CSS responsive layout, not fixed desktop widths.
- Mobile: bottom navigation with 4–5 primary destinations, accessible More, one-column cards, tap targets, responsive code/result tables and no page-level horizontal overflow. Preserve direct lesson routes and back navigation. Make focused lesson mode available.
- Global search at top, with keyboard access, results by type (concept, model, lab, project, glossary), relevant descriptions, synonyms and direct links. Do not bury search.
- Home: the main action is Continue Learning. Show next recommended lesson, skill track and estimated learning time; use meaningful progress indicators. Give new learners a clear Start Here path and optional diagnostic. Show today's plan, due reviews, course cards and current learning streak only if based on actual user events. No inflated badges, artificial XP or redundant copy.
- Course catalog: group tracks by beginner, intermediate and advanced, with sensible prerequisites, course/module grouping, collapse/expand, concept count, actual state and estimated duration. Show complete vs practiced vs demonstrated separately. Avoid locked learning or giant scrolling lists. Save expansion state locally if useful.
- Model library: searchable/filterable by task, family, prerequisites, difficulty, interpretability and applicable data type. Display comparison rather than an undifferentiated list of 86, and link each model to learning concepts, runnable examples and applicable project. Do not imply all models are suitable for every dataset.
- Use typography, whitespace, consistent icons, purposeful charts, clear focus indicators, semantic navigation and restrained accent color. Use visuals for understanding, not decorative stock photography.
- Do not present placeholder screens or broken buttons. Every visible control must work.

## 3. P0 — Make lessons feel like a real interactive teaching session

Create a consistent lesson player that leverages existing concept data. The current numbered steps are helpful but sparse at desktop width. Implement a clearly labeled step indicator and sticky Previous / Next / Check actions that do not cover content.

For code-heavy steps, use a desktop split workspace: the left side contains concise task instructions, data/example, conceptual explanation and hints; the right side is an editable code editor with line numbers, Run/Reset, output/console and Check Answer. Stack or tab on mobile. Allow resizing or a focus mode if practical. Keyboard shortcuts must not interfere with accessibility or standard typing. Ensure text is selectable, console updates are announced, errors are visible, and draft code survives leaving the lesson and refresh.

Every new or upgraded lesson should include:
1. One clear ability and prerequisite; practical motivation with a concrete data example.
2. Intuition and a mental model, followed by a concise definition/math where applicable.
3. An appropriate visual: data table, diagram, plot, animation or simulation where it adds understanding.
4. Worked example with small realistic numbers; explain the output and common alternative approaches.
5. Runnable, editable code or SQL when suitable. Explain what each import, keyword, argument and important line does and why it is needed. Let the learner predict, run, change and interpret.
6. Progressively independent practice: recall, predict output, write/fix code, interpret a chart, experiment with parameters or transfer the concept to a new business problem. Select formats appropriate to the objective, not identical exercises for every concept.
7. Feedback, misconceptions, graduated hints, a plain-language recap, next concept and useful project link.

Use short readable stages and approximately 5–12 minute concepts, with deeper optional readings. Do not dump lengthy textbook paragraphs into a lesson view. Retain reference/model pages as optional deeper resources.

## 4. P0 — Upgrade the grading and mastery engine

Observed issue: a live arithmetic writing exercise disclosed its expected numeric output before answering and graded the printed number. A learner could potentially hardcode an answer rather than learn the operation. The wrong answer produced generic feedback. Improve learning validity:

- Do not disclose solution values, exact solution code or complete assertions before the first genuine attempt. Explain required behavior and provide representative examples without leaking all answers.
- For applicable code functions, check multiple inputs and edge cases, use deterministic randomized fixtures with a fresh unseen test instance, verify results and relevant behavior, support equivalent valid solutions; don't falsely reject valid approaches. Browser-side tests are visible to determined users; this is a learning tool, not a secure high-stakes examination. Avoid claims of truly secret tests.
- SQL: verify result columns/rows and appropriate order, use more than one small dataset fixture where suitable; major SQL error types should receive actionable feedback. Don't enforce an exact query string if another equivalent query is correct.
- Provide diagnostic feedback based on actual error, failure case, misconception, or partial result. Distinguish syntax, runtime, logical and infrastructure errors. Use 2–3 optional hints with gradual specificity, then show an explained solution after effort; do not punish exploration.
- Add chart interpretation, quantitative/visual reasoning, parameter-experiment tasks and project decision questions. For open-ended explanations/interview answers, offer rubric, exemplars and self-assessment rather than pretend free-form reasoning is automatically scored by a nonexistent AI service.
- Implement transparent mastery states: introduced, practiced, demonstrated by an appropriate challenge, due for review and reviewed. Repetition should measure retention and transfer, not only clicking Next. Preserve existing state with versioned migration; maintain draft, retry and progress history, with user-visible export/import/reset.
- Avoid requiring perfect streaks or unnecessary gamification. Recommend specific weak-topic practice and next steps based on actual attempt data.
- Add milestone assessments and mixed quizzes; increase practice variety in the highest-value or weakly represented areas before adding large quantities of low-value content.

## 5. P1 — Expand underserved concepts, not arbitrary model counts

V3 track inventory: Python/data 49, statistics/math/EDA 16, supervised 26, unsupervised/anomaly 4, forecasting 3, deep learning/AI 10, industrial/deployment 4, portfolio/career 2. These are concept counts, not model-library counts. Foundations are now comparatively strong. Aim toward roughly 160–200 high-quality concepts over time, subject to the actual gap audit, not a mandatory count.

Prioritize the following, mapping to existing lessons and references to avoid duplication:

- Python/data and visualization: plot selection; distributions, histograms, boxplots, scatter plots, line plots, heatmaps and grouped charts; pandas groupby/join/pivot and missingness; data types, vectorization, data leakage, SQL joins/grouping/window functions. Explain and interpret plots, not merely generate them.
- Statistical foundations: probability and sampling, conditional probability and Bayes, distributions, CLT, confidence intervals, hypothesis testing, correlation versus causation, linear algebra and gradient intuition, experimental design and A/B testing.
- Supervised: regression and classification, regularization, linear/logistic regression, trees, Random Forest, bagging, boosting (GBM/XGBoost/LightGBM/CatBoost), SVM, nearest neighbors, naive Bayes, calibration, multiclass/multilabel, metrics, class imbalance, leakage-safe splitting, cross-validation and preprocessing pipelines. Give comparative selection guidance, computational cost, limitations and pitfalls. Do not retrain every reference model on one irrelevant dataset.
- Unsupervised/anomaly: distance and scaling, k-means, hierarchical clustering, DBSCAN, cluster validation, PCA, dimensionality reduction/t-SNE/UMAP concepts, Isolation Forest, novelty detection and anomaly threshold tradeoffs. Include unsupervised caveats and practical examples.
- Forecasting: time index, seasonality, lag/rolling features, autocorrelation intuition, naive/seasonal baselines, moving averages, exponential smoothing, ARIMA concepts, walk-forward backtesting, metrics and uncertainty. Prevent future-information leakage.
- Deep learning/AI: perceptron, activations, forward/backpropagation, optimizers, overfitting, practical neural training via small CPU-friendly Colab notebooks, CNN/image tasks, text preprocessing, TF-IDF, embeddings, sequence models, attention/transformer mental models, transfer learning, responsible generative AI and evaluation. Distinguish illustrative NumPy from actual framework training. Introduce reproducible PyTorch/TensorFlow examples via notebook fallback when browser runtime cannot support them; do not promise local browser package support.
- Applied industrial engineering: predictive maintenance, quality and defects, process anomalies, demand forecasting, inventory, capacity and operational decisions, measurement system and experimental reasoning. Distinguish inference, prediction, simulation, optimization and causation.
- Professional workflow: reproducibility, environment/package management, Git, notebooks vs scripts, data documentation, pipelines, deployment/monitoring, drift, fairness and privacy; communicating results, interview questions and portfolio presentation.

Tag each concept with difficulty, prerequisites, relevant methods, appropriate learning objectives and assessment type. Publish only complete, linked, tested lessons rather than queue cards or empty sections. Include a navigable coming-next roadmap separately if additional work remains.

## 6. P1 — Visual labs and integrated playgrounds

Extend the 17 existing labs only where coverage is missing. Inspect capabilities before implementing. Aim for useful simulations such as:
- Probability distributions and sampling/CLT; interactive sample size or variance.
- Data-cleaning table and missing-data/outlier effect.
- Regression residuals, polynomial overfit, bias–variance and learning curves.
- Gradient descent, learning rate and loss trajectory.
- Decision tree splitting (Gini/entropy) and ensemble voting.
- Confusion matrix, threshold slider tied to precision/recall, ROC/PR, calibration and business cost.
- K-means/DBSCAN/PCA and anomaly detection visual comparisons.
- Seasonal time series, lag and walk-forward forecast evaluation.
- SQL join and grouping visualization.
- Neural layer/convolution/attention visualization where justified.

User can change real parameters and observe calculated results, predict outcomes, complete a graded interpretation and reset the scenario. Show axes, scales, units, legends, sensible defaults, visible numeric values and accessible alternatives. Use simple interactive charts/Canvas/CSS/SVG or existing graph infrastructure as appropriate; diagrams should teach the relationship and avoid needless animation. Make labs discoverable both inside concepts and in a central Playground. Add a model comparison playground for a small common dataset with consistent splits, baselines, metrics and caveats.

## 7. P1 — Build a portfolio-oriented project studio

Retain and clearly distinguish four executed notebooks, simulated data and original academic materials. Convert relevant existing synthetic cases into progressively independent exercises. Add real open dataset projects selectively (verify data access, attribution/licensing and version; provide small reproducible datasets where allowed). Candidate domains include industrial predictive maintenance, process/quality analytics, business demand forecasting, tabular classification, clustering, text analytics and computer vision. Do not label generated data real.

Each project should include problem framing, data dictionary and provenance, question/hypothesis, EDA with interpreted plots, baseline, leakage-safe preprocessing/splitting, model comparisons, metric rationale, results with limitations, business decision, reproducible notebook and README plus portfolio/ interview talking points. Use multiple datasets appropriate to each ML family. Provide guided, semi-guided and independent work, rubric and extension challenge. Include a download link, Colab instructions, package version/environment and expected runtime. Record actual run results; never invent model performance or claim notebook cells executed if they were not.

## 8. P0 — Reliability, performance and repository engineering

Keep existing static hosting on Vercel and localhost compatibility. Do not require new paid services, database credentials, AI APIs or accounts. Local-first progress with versioned JSON export/import is the default; if cloud sync is desirable, make it an optional documented later feature, not an insecure fake login. Do not put secrets, user data or API tokens in repo.

- Test deployed Pyodide and SQL runtime cold/warm loading; clear status/progress, retry, cancel and actionable errors, pinned dependencies and no blocked UI. Verify CDN availability independently from local test assets, use legitimate documented fallback/caching only if permitted by licenses and actual hosting constraints. Don't claim offline operation unless tested.
- Show truthful unsupported-library labels and working notebook fallback. Bound code execution time, handle timeouts and reinitialize worker, isolate state as appropriate, protect rendering against unsafe user-provided HTML, cap output and preserve learner work.
- Make routes stable, test direct hash navigation and reload/back/forward. Check integrity of all concept IDs, references, routes, labs, exercise schemas and progress migrations.
- Maintain a clear separation of curriculum data, renderer, shared UI, code runtime, grading and storage. Keep reusable components simple; add design tokens and consistent component styles.
- Add/maintain content validation and automated test scripts in CI where practical, including route integrity, grading cases (correct, incorrect, alternate solutions, hardcoded/edge), runtime failures, accessibility, mobile layouts and data migration. Use current project tooling; document commands.
- Test ≥390px phone, 768px tablet, 1024px desktop and 1440px desktop; also 320px for essential interactions if practical. Verify keyboard navigation, visible focus, contrast, labels, code editor interaction, screen-reader-friendly results, mobile overflow and readable charts. Real mobile Safari/iPhone and Firefox tests if accessible; otherwise explicitly report not tested.
- Capture fresh before/after screenshots and README architecture/use instructions. Include deployment commit/revision and release evidence. Preserve existing deployment configuration. Don't silently replace the repo or delete source material.

## 9. Execution order and release gates

Implement in this order:
1. Audit current checkout, run baseline tests, identify reusable components, plan migration.
2. Implement a complete new application shell, dashboard, search/catalog and responsive navigation; validate every route.
3. Implement a complete lesson player vertical slice with one Python lesson, one SQL lesson, one visual lesson and one ML lesson; validate actual execution and progress.
4. Apply the interface and grading improvements to the existing curriculum, without breaking or hiding prior lessons. Expand practice with genuine behavioral checks.
5. Add prioritized underserved concepts, appropriate visuals and project notebooks in coherent, tested modules. Integrate concept-lab-model-project links.
6. Run tests, fix issues, verify deployed build when authorized and available, and report actual completion status.

Acceptance criteria:
- All original lesson IDs, project links and content remain accessible unless specifically documented with redirects; existing progress imports without loss.
- Every new lesson has real content and assessments; zero placeholder lesson bodies, "queued" routes, inert menus or fabricated metrics in the release.
- At least four end-to-end sample paths (beginner Python, analytical SQL, visual statistics, applied ML) succeed, including wrong and correct attempts, progress persistence after refresh, review/navigation and responsive layout.
- Browser execution verified against deployed app, not solely a local mock/copy; transparent fallback and failure handling.
- Record actual content counts, tests run/pass/fail/not-run, commit SHA, deployment URL if available, source/dataset limitations and deferred work. Compare against baseline.
- When the environment cannot support a task, deliver the working, verified slices and explicitly identify the missing dependency and next action. Never misrepresent planned work as implemented.
- Create changes in a branch and PR for review if using the repo workflow; do not push to main, merge or deploy without appropriate user authorization. Avoid requiring additional user questions for reversible local design decisions.

Final report format:
1. Short summary of working changes and user-facing impact.
2. Before/after counts, UX changes and screenshots.
3. Tests and actual live validation with failures/limitations.
4. Remaining high-impact items, clearly distinguished from completed.
5. Suggested next learning journey for me (beginner to first independent industrial project).

The primary success criterion is not number of lessons; it is whether I can learn a concept, observe it, practice it, independently write and debug working code, explain the result, choose the correct method for an unfamiliar problem, and show credible project evidence to an employer.
