# MLDATA learning studio

A self-contained, static data science and machine learning course site. It started as a study of one project (my IE 5331 credit card default classifier) and now treats that project as the first case study inside a wider curriculum. Version 3 adds step-by-step concept lessons with Python and SQL that run and are checked in the browser.

No account, build step or paid service is needed. Host the folder on any static host (it is deployed on Vercel), or run a local web server.

## What is in it (counts checked by `tests/validate.mjs`)

| Section | Content | Count |
|---|---|---|
| **Concept lessons (V3)** | Short lessons (5–12 minutes) in 8 skill tracks. Each one: a question to try first, the idea, a worked trace, code with line notes, practice you run and check, a transfer task | 114 lessons, 236 practice items |
| **Runnable code (V3)** | Python runs in the page (Pyodide, in a worker with a 30-second limit and Cancel); SQL runs in the page (sql.js / SQLite) on a visible and a hidden practice database | 101 write-code, 12 fix-the-bug, 10 SQL exercises; every lesson and model code sample has a Run button |
| **Notebooks (V3)** | Guided part plus independent rebuild with self-checks; open in Colab or download | 4 executed notebooks (3 on real public data) |
| Academy | Curriculum modules M00–M30 plus 8 advanced lessons. Each now lists its concept lessons under "Learn this module step by step" | 39 lessons |
| Projects: credit default | Lessons following the original notebook; lesson 1 also exists as `credit-default.html` | 16 lessons |
| Projects: case studies | Maintenance, defects, cycle time, demand forecast, pattern discovery, text, images, reliability, DOE (simulated data) | 9 cases |
| Models | One page per method across 11 families; code compares against a dummy baseline with cross-validation and several metrics | 86 pages |
| Labs | Controls that drive calculations in the browser; charts now have numbered axes | 17 labs |
| Practice | Mixed review, plus spaced review of concepts you have demonstrated (2, 5, 12, 30 days) with different numbers each time | 196 lesson questions + 20 question generators |
| Glossary | Terms linked to the lesson that teaches them | 128 terms |
| Coverage | V2 requirement map (194 rows) and a concept matrix: concept, parent module, practice types, verified-practice status | 2 reports |

Nothing is locked. Home shows Continue learning, the next concept, the tracks and a daily quick challenge.

### The eight tracks

Python and data foundations (49 concept lessons) · Practical statistics, math and exploration (16) · Supervised machine learning (26) · Unsupervised learning and anomaly detection (4) · Forecasting (3) · Deep learning and AI (10) · Industrial analytics and deployment (4) · Portfolio and career (2, plus the 16 project lessons).

### How practice is graded

- **Write code / fix the bug:** your code runs in the browser and is checked by assertions on its results (several inputs, not the printed text). The checks are listed before you start. Hints open one at a time. The solution opens after an attempt, or on a second tap if you have not tried; a pass after opening it is recorded as "solution seen".
- **SQL:** your query's result is compared with a reference query on the database you can see and on a second one you cannot, so hard-coded answers fail.
- **Other kinds:** multiple choice, numeric with tolerance, predict the output, put in order, match pairs (all keyboard-operable).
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
- First Run downloads about 10 MB (core) and more for pandas / scikit-learn. It needs a network connection once per session; the rest of the site works offline. Safari, Firefox and real phones were not tested; only headless Chrome at 390 px and 1280 px.
- In-browser Python has no PyTorch or TensorFlow. Deep-learning concept lessons compute forward passes, backpropagation, convolution and attention in NumPy; no CNN or Transformer is trained here.
- The original notebook, dataset, assignment, report and slides are not in this repository.
- The nine case studies are still scripts with result tables, not notebooks. Only four notebooks exist. No dataset is downloaded from UCI or Kaggle (those hosts were blocked on the build machine); real data comes from what ships with scikit-learn and statsmodels.
- 114 concept lessons is the low end of the 100–150 suggested. Thin areas: forecasting (3), unsupervised (4), text (2), vision (1), visualization (1), deployment (2). Each still has its full module lesson and model pages.
- No chart-interpretation or parameter-experiment exercise type; labs are not graded. Open-ended transfer tasks and interview answers are not graded.
- Mastery is evidence from this site's checks on one device, not a certificate. "Retained" needs a correct review on a later day.
- Labs: numbered axes were added to the eight charted labs; no new labs were added in V3.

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

# browser: every route and lab, quiz grading, save / reload / export / reset / import
google-chrome --headless=new --dump-dom tests/browser.html | grep RESULT

# browser, real runtimes (needs: npm i puppeteer-core, and a Pyodide full/ folder or the CDN)
BASE=http://localhost:8000/ PY=<pyodide full/ url> node tests/ui.cjs      # lesson player end to end
open "http://localhost:8000/tests/runtime.html?py=<pyodide full/ url>"    # every exercise in Pyodide and sql.js
```

Last run, 18 Dec 2026 (Python 3.13.18, scikit-learn 1.9.1, SQLite 3.53.1, Pyodide 314.0.8 local copy, sql.js 1.17.0, headless Chrome):
content validation passed; 113 of 113 Python and 10 of 10 SQL exercises verified in CPython/SQLite, and again inside the browser in Pyodide and sql.js; 12 stated outputs match; 141 of 141 page samples ran; 4 of 4 notebooks executed; 300 of 300 routes rendered; 17 of 17 labs reacted; player test 18 of 18 (migration, drafts, hints, solution gate, timeout, SQL, ordering, matching, no sideways scroll at 390 px).

Continue the work with: "Continue MLDATA V3 on branch main: convert the nine case studies to notebooks with tools/make_notebooks.py, add concept lessons for forecasting, unsupervised, text, vision and visualization, and add graded chart-interpretation items."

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

V3 additions: `js/runner.js` (Python and SQL runners, editor), `js/pyworker.js` (Pyodide worker), `js/learn.js` (lesson player, tracks, review, matrix), `js/vendor/` (sql.js 1.17.0, MIT), `data/tracks.js` (tracks, SQL practice databases, review generators), `data/concepts-1..5.js`, `data/exercise-status.js` and `data/notebooks.js` (generated), `notebooks/`, `tools/make_notebooks.py`, `tests/run_exercises.py`, `tests/ui.cjs`, `tests/runtime.html`, `instructions/MLDATA_V3_UPGRADE.md`.

## Adding content

- **Lesson:** add an object to a `data/lessons-*.js` file. Required fields: `id, t, tr ('A' or 'P'), mod, fam, lvl, min, pre, obj, why, model, tech, viz, code, quiz (2+ with hints), pit, ie, iq, ia, xfer`.
- **Model page:** add to `MLDATA.addModels(family, [...])` with `id, n, data, how, hyp, prep, loss, pro, con, use, avoid, cmp, pq` and either `code` or `tpl + imp + est`.
- **Your own project:** add an entry to `data/cases.js`, store its measured results under the same id in `data/cases-results.js` (from your own script), and add any project lessons with `tr: 'P'`.
- Add a row to `data/coverage.js`, then run the three tests.
