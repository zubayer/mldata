# MLDATA learning studio

A self-contained, static data science and machine learning course site. It started as a study of one project (my IE 5331 credit card default classifier) and now treats that project as the first case study inside a wider curriculum. Version 3 adds step-by-step concept lessons with Python and SQL that run and are checked in the browser.

**Version 4** (this branch) reworks the product experience: an application shell with side navigation on desktop and a bottom bar on phones, a global search, a dashboard home, a course catalog by level, a filterable model library with side-by-side comparison, a picture of the data and a "finds → decides → next" chain for every model, hover/tap explanations for 178 terms everywhere in the lessons, six new labs that ask you to predict first, twelve new concept lessons in thin areas, and stricter, more helpful grading. See "V4 changes" below.

No account, build step or paid service is needed. Host the folder on any static host (it is deployed on Vercel), or run a local web server.

## V4 changes (19 Dec 2026)

| Area | Before (V3, commit 5be00f1) | After (V4) |
|---|---|---|
| Navigation | Top tab row, search at the bottom of Home | Side navigation (≥ 900 px), bottom bar with More (phones), global search at the top (`/` or Ctrl+K), results grouped by type with synonyms (rf, xgb, ts, viz…) |
| Home | Start here, daily challenge, track list, tiles | Continue / Start here with the next 4 concepts and hours left in the track, Today (reviews due, next concept, a lab), evidence counts (demonstrated / practiced / introduced / not started), courses by level, daily challenge. Activity days come only from real saves in this browser |
| Catalog | Track list | Beginner / Intermediate / Advanced, each course card shows demonstrated, practiced, opened and not started separately, estimated hours, and expands to every concept with its state (expansion is remembered) |
| Diagnostic | none | Optional 8-question "Where should I start?" (one per track); suggests a track, changes no progress |
| Model library | One filter list of 86 | Filters by task, family, data type, explainability, level, plus word search; tick up to 3 models for a comparison table (finds, decision, next step, data, strengths, limits, use/avoid) |
| Model pages | Fact sheet, code, check | Plus "Picture it": an SVG drawing of the idea on seeded demo data (39 picture kinds, all 86 models), a plain graph/data analogy, badges (level, explainability, training cost, data type) and a find → decide → next chain |
| Use cases | Industrial example per lesson | A find → decide → next chain plus a worked scenario for every module (39) and the credit project, shown on module pages, inside each concept's Idea step and in its Wrap-up |
| Keyword explanations | Glossary page only | First mention of any of 178 terms (107 alias sets) in lesson text becomes a dotted button: hover, keyboard focus or tap shows the definition, "Use it to decide…", and links to the concept lesson, module and model page. Bottom sheet on phones, Esc closes, can be turned off under More |
| Lesson player | Numbered dots | Labelled step indicator ("Step 5 of 8: Practice 1 · next: Practice 2"), sticky Back/Next bar, split view on wide screens (instructions left, editor and console right), `**bold**` rendered |
| Grading | Checks (with expected values) listed before you start; generic "Not yet" | Checks shown only after the first real attempt; pressing Check on untouched starter code is refused and not counted; feedback names syntax, runtime (per error type), timeout, failed checks, errors raised inside your function, and SQL problems (unknown column, ambiguous column, row/column count differences, wrong order). The one exercise that could be passed by printing a typed-in number (py-expr) now also checks the source |
| Labs | 16 labs + navigator | 22 labs + navigator. New: sampling and the CLT, gradient descent, tree split (Gini/entropy), confusion matrix + ROC + cost + capacity, SQL joins row by row, missing data and outliers. Each new lab opens with a graded "predict first" question (saved in progress) and a "how to read it" note. Labs are grouped in a Playground and linked from concept lessons |
| Concept lessons | 114 (Python/data 49, stats 16, supervised 26, unsupervised 4, forecasting 3, deep 10, industrial 4, portfolio 2) | 127 (50, 20, 28, 7, 5, 10, 5, 2). New: reading histograms and box plots, scatter and line charts, missing data, A/B decisions, distance scaling, DBSCAN, anomaly alerts from capacity, lag features without leakage, seasonal naive and MASE, Gini splits, cost-based thresholds, LEFT JOIN zero counts, predictive maintenance framing |
| Practice items | 236 (101 code, 12 bug, 10 SQL) | 272 (112 code, 13 bug, 12 SQL, 69 choice of which several read a real chart, 31 numeric). Every new code item calls your function on several inputs plus a seeded fresh case, so a typed-in answer cannot pass |
| Glossary | 128 terms | 178 terms, each with a "use it to decide" line |
| Phone layout | – | Fixed sideways scrolling on the projects page, three module pages and four case pages at 390 px |

Progress format is unchanged (`mldata-v3`, version 3). V4 adds two optional fields, `act` (dates with activity) and `labs` (lab predictions); older exports import as before. Keyword on/off and catalog expansion are stored separately (`mldata-kw`, `mldata-open`).

## What is in it (counts checked by `tests/validate.mjs`)

| Section | Content | Count |
|---|---|---|
| **Concept lessons (V3, extended in V4)** | Short lessons (5–12 minutes) in 8 skill tracks. Each one: a question to try first, the idea, a use-case chain, a worked trace or lab, code with line notes, practice you run and check, a transfer task | 127 lessons, 272 practice items |
| **Runnable code (V3)** | Python runs in the page (Pyodide, in a worker with a 30-second limit and Cancel); SQL runs in the page (sql.js / SQLite) on a visible and a hidden practice database | 112 write-code, 13 fix-the-bug, 12 SQL exercises; every lesson and model code sample has a Run button |
| **Notebooks (V3)** | Guided part plus independent rebuild with self-checks; open in Colab or download | 4 executed notebooks (3 on real public data) |
| Academy | Curriculum modules M00–M30 plus 8 advanced lessons. Each now lists its concept lessons under "Learn this module step by step" | 39 lessons |
| Projects: credit default | Lessons following the original notebook; lesson 1 also exists as `credit-default.html` | 16 lessons |
| Projects: case studies | Maintenance, defects, cycle time, demand forecast, pattern discovery, text, images, reliability, DOE (simulated data) | 9 cases |
| Models | One page per method across 11 families; picture of the idea, find → decide → next chain, code that compares against a dummy baseline with cross-validation and several metrics | 86 pages |
| Labs | Controls that drive calculations in the browser; charts have numbered axes; the 6 V4 labs start with a graded prediction | 22 labs + the model navigator |
| Practice | Mixed review, plus spaced review of concepts you have demonstrated (2, 5, 12, 30 days) with different numbers each time | 196 lesson questions + 20 question generators |
| Glossary | Terms linked to the lesson that teaches them, each with a "use it to decide" line; shown on hover/tap in lessons | 178 terms |
| Coverage | V2 requirement map (194 rows) and a concept matrix: concept, parent module, practice types, verified-practice status | 2 reports |

Nothing is locked. Home shows Continue learning, the next concepts, today's plan, your evidence counts, the courses by level and a daily quick challenge.

### The eight tracks

Python and data foundations (50 concept lessons) · Practical statistics, math and exploration (20) · Supervised machine learning (28) · Unsupervised learning and anomaly detection (7) · Forecasting (5) · Deep learning and AI (10) · Industrial analytics and deployment (5) · Portfolio and career (2, plus the 16 project lessons).

### How practice is graded

- **Write code / fix the bug:** your code runs in the browser and is checked by assertions on its results (several inputs, not the printed text; V4 items add a seeded fresh case). The checks are listed after your first real attempt, so expected values are not given away; checking untouched starter code is refused. Feedback names the kind of problem (syntax, runtime error type, failed checks, error inside your function, timeout). Hints open one at a time. The solution opens after an attempt, or on a second tap if you have not tried; a pass after opening it is recorded as "solution seen".
- **SQL:** your query's result is compared with a reference query on the database you can see and on a second one you cannot, so hard-coded answers fail and any equivalent query passes. A mismatch says how it differs (column count, row count, order, values); common SQL errors get a specific explanation.
- **Other kinds:** multiple choice (some read a real chart), numeric with tolerance, predict the output, put in order, match pairs (all keyboard-operable). Labs added in V4 start with a graded prediction.
- If the Python runtime cannot load, the page says so and does **not** mark the step. Nothing is simulated.

## Evidence rules

- **Credit-default numbers** come from `analysis/verified_results.json`, a re-run of the original notebook's pipeline on 17 Dec 2026. They were not re-run for V2 or V3.
- **Inspector menu** on `credit-default.html`: 25 inspectors; 18 of them are untuned classifiers trained by `analysis/inspectors.py` on 18 Dec 2026 and are for comparison only, not part of the original project.
- **Case-study numbers** come from `cases/build_cases.py` (seeded simulated data). They show method, not real-world performance. V3 change: the maintenance case now chooses its alert threshold on validation machines and reports once on 12 machines never used, plus a 2-checks-a-day capacity rule; its table changed accordingly. The other eight cases are unchanged.
- **Exercises:** `tests/run_exercises.py` runs every code, bug and SQL exercise in CPython / SQLite: the reference solution must pass every check and the starter must not; stated outputs of predict-the-output items must match. Results are in `data/exercise-status.js`.
- **Code samples** on lesson and model pages (141) are run by `tests/run_code.py`. Samples that import seaborn, catboost or umap-learn cannot run in the browser (those packages are not in Pyodide); the page says so and points to Colab.
- **Notebooks** are built and executed by `tools/make_notebooks.py`. Real data: Breast Cancer Wisconsin Diagnostic and Diabetes (bundled with scikit-learn), Mauna Loa CO2 (bundled with statsmodels). The maintenance notebook is simulated and says so.

## Not verified or not included

- **The Python runtime address was not reachable from the build machine.** Tests ran against a local copy of Pyodide 314.0.8. The site loads it from `https://cdn.jsdelivr.net/pyodide/v314.0.8/full/` and, if that fails, from the npm mirror (core Python only). After deploying, open any concept lesson and press Run. If it reports that Python could not be downloaded, set `window.MLDATA_PYODIDE = "<address of a Pyodide full/ folder>/"` in `index.html` before the other scripts, or host the folder yourself.
- First Run downloads about 10 MB (core) and more for pandas / scikit-learn. It needs a network connection once per session; the rest of the site works offline. Safari, Firefox and real phones were not tested; only headless Chromium at 320, 390, 768, 1024 and 1440 px.
- In-browser Python has no PyTorch or TensorFlow. Deep-learning concept lessons compute forward passes, backpropagation, convolution and attention in NumPy; no CNN or Transformer is trained here.
- The original notebook, dataset, assignment, report and slides are not in this repository.
- The nine case studies are still scripts with result tables, not notebooks. Only four notebooks exist. No dataset is downloaded from UCI or Kaggle (those hosts were blocked on the build machine); real data comes from what ships with scikit-learn and statsmodels.
- 127 concept lessons. Still thin: text (2), vision (1), deployment (2), deep learning (10, NumPy only), portfolio (2). Each still has its full module lesson and model pages. See `instructions/V4_INVENTORY_AND_GAPS.md`.
- Chart-reading questions exist for the new visualization lessons only; parameter experiments are the 6 V4 labs' predict-first questions (the 16 older labs are not graded). Open-ended transfer tasks and interview answers are not graded. 47 older beginner code items check variable values on fixed inputs, so a typed-in value could still pass them.
- Mastery is evidence from this site's checks on one device, not a certificate. "Retained" needs a correct review on a later day.
- Labs: V4 added 6 labs; the older 16 are unchanged apart from layout.
- Keyword explanations mark the first mention of each term per block of text; they are generated from the glossary, so a word used in a different sense (for example "yield" as a verb) can be marked.

## Progress

Stored in the browser's local storage on one device (`mldata-v3`). An existing `mldata-v2` record is converted on first load and left in place as a backup; lesson and model progress carry over. Export, Import (accepts V2 and V3 files) and Reset are on the Progress page. Code drafts are saved per exercise. Concept states: Unseen, Introduced, Practiced, Practiced (solution seen), Demonstrated, Retained.

## Run and test

```
# view (a web server is needed for the in-browser Python worker; opening the file directly still shows everything else)
python -m http.server 8000            # then http://localhost:8000/

node tests/validate.mjs               # content, links, concept lessons, tracks, exercise status, notebooks
python tests/run_exercises.py         # every exercise in CPython + SQLite  (about 1 minute)
python tests/run_code.py              # the 141 page samples                 (about 5 minutes)
python cases/build_cases.py           # case-study tables
python tools/make_notebooks.py        # build and execute the notebooks

# V4 browser suite (Playwright, preinstalled Chromium): shell, search, keywords, library, catalog, diagnostic,
# labs, four learning paths with real Pyodide and sql.js, every route at 390 and 1440 px
BASE=http://localhost:8765/mldata/ PY=<pyodide full/ url> node tests/v4.cjs
BASE=http://localhost:8000/ OUT=shots node tests/screens.cjs        # screenshots at 390/768/1024/1440

# browser: every route and lab, quiz grading, save / reload / export / reset / import
google-chrome --headless=new --dump-dom tests/browser.html | grep RESULT

# browser, real runtimes (needs: npm i puppeteer-core, and a Pyodide full/ folder or the CDN)
BASE=http://localhost:8000/ PY=<pyodide full/ url> node tests/ui.cjs      # lesson player end to end
open "http://localhost:8000/tests/runtime.html?py=<pyodide full/ url>"    # every exercise in Pyodide and sql.js
```

Last run, 18 Dec 2026 (Python 3.13.18, scikit-learn 1.9.1, SQLite 3.53.1, Pyodide 314.0.8 local copy, sql.js 1.17.0, headless Chrome):
content validation passed; 113 of 113 Python and 10 of 10 SQL exercises verified in CPython/SQLite, and again inside the browser in Pyodide and sql.js; 12 stated outputs match; 141 of 141 page samples ran; 4 of 4 notebooks executed; 300 of 300 routes rendered; 17 of 17 labs reacted; player test 18 of 18 (migration, drafts, hints, solution gate, timeout, SQL, ordering, matching, no sideways scroll at 390 px).

Last run, 19 Dec 2026 (V4; Python 3.13.18 with scikit-learn 1.10.0, Pyodide 314.0.8 from the GitHub release served locally, sql.js 1.17.0, Chromium via Playwright): content validation passed (V3 + V4 checks); 125 of 125 Python and 12 of 12 SQL exercises verified in CPython/SQLite and again in Pyodide/sql.js (reference passes, starter fails); 133 samples and stated outputs ran; player test 21 of 21; V4 suite 54 of 54; legacy browser test 300 of 300 routes. `tests/run_code.py` (the 141 page samples) and `tools/make_notebooks.py` were not re-run because no sample or notebook changed. The deployed site was not re-tested against this branch (not deployed).

Continue the work (V3 note, kept) with: "Continue MLDATA V3 on branch main: convert the nine case studies to notebooks with tools/make_notebooks.py, add concept lessons for forecasting, unsupervised, text, vision and visualization, and add graded chart-interpretation items."

## Layout

```
index.html              app shell
credit-default.html     original studio page: project map, evidence, full Lesson 1 (kept; its lesson list now links here)
css/app.css
js/core.js              registry and code templates
js/app.js               routing, rendering, quiz engine, progress, search
js/labs.js              17 labs and the navigator
data/lessons-project.js     p01–p16
data/lessons-academy-1..3.js  m00–m30, x01–x08
data/models-1..3.js         86 model pages
data/cases.js               case text      data/cases-results.js  (generated)
data/credit.js              (generated from analysis/verified_results.json)
data/glossary.js  data/coverage.js  data/code-status.js (generated)
cases/build_cases.py    builds and scores the 9 synthetic cases
analysis/               verification of the credit-default notebook; inspectors.py builds data/inspectors.js
tests/                  validate.mjs, run_code.py, browser.html
instructions/           the instruction pack, including the V2 directive
```

V4 additions: `js/shell.js` (navigation, search, home, catalog, playground, diagnostic), `js/guides.js` (model pictures, chart figures for questions, find → decide → next chains, model library), `js/keywords.js` (hover/tap explanations), `js/labs-v4.js` (6 labs), `css/v4.css`, `data/model-guides.js`, `data/usecases.js`, `data/glossary-v4.js`, `data/concepts-6.js`, `tests/v4.cjs`, `tests/screens.cjs`, `tests/screens-v4.cjs`, `instructions/MLDATA_V4_PRODUCT_EXPERIENCE_AND_MASTERY.md`, `instructions/V4_INVENTORY_AND_GAPS.md`.

V3 additions: `js/runner.js` (Python and SQL runners, editor), `js/pyworker.js` (Pyodide worker), `js/learn.js` (lesson player, tracks, review, matrix), `js/vendor/` (sql.js 1.17.0, MIT), `data/tracks.js` (tracks, SQL practice databases, review generators), `data/concepts-1..5.js`, `data/exercise-status.js` and `data/notebooks.js` (generated), `notebooks/`, `tools/make_notebooks.py`, `tests/run_exercises.py`, `tests/ui.cjs`, `tests/runtime.html`, `instructions/MLDATA_V3_UPGRADE.md`.

## Adding content

- **Lesson:** add an object to a `data/lessons-*.js` file. Required fields: `id, t, tr ('A' or 'P'), mod, fam, lvl, min, pre, obj, why, model, tech, viz, code, quiz (2+ with hints), pit, ie, iq, ia, xfer`.
- **Model page:** add to `MLDATA.addModels(family, [...])` with `id, n, data, how, hyp, prep, loss, pro, con, use, avoid, cmp, pq` and either `code` or `tpl + imp + est`.
- **Your own project:** add an entry to `data/cases.js`, store its measured results under the same id in `data/cases-results.js` (from your own script), and add any project lessons with `tr: 'P'`.
- Add a row to `data/coverage.js`, then run the three tests.
