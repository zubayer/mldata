# MLDATA learning studio

A self-contained, static data science and machine learning course site. It started as a study of one project (my IE 5331 credit card default classifier) and now treats that project as the first case study inside a wider curriculum.

Open `index.html` in a browser. No account, build step, server or paid service is needed.

## What is in it (counts checked by `tests/validate.mjs`)

| Section | Content | Count |
|---|---|---|
| Academy | Curriculum modules M00–M30, one lesson each, plus 8 advanced lessons (deep learning ×2, language, vision, specialized methods ×2, explainability, experiments/SPC) | 39 lessons |
| Projects: credit default | Lessons following the original notebook cell by cell; lesson 1 also exists as the original full interactive page (`credit-default.html`) | 16 lessons |
| Projects: case studies | Maintenance, defects, cycle time, demand forecast, pattern discovery, text, images, reliability, DOE | 9 cases |
| Models | One page per method across 11 families | 86 pages |
| Labs | Controls that drive calculations in the browser | 17 labs (incl. the model selection navigator) |
| Practice | 2 checked questions per lesson, 1 per model page, mixed-review mode | 196 questions |
| Glossary | Terms linked to the lesson that teaches them | 128 terms |
| Coverage report | Every topic required by `instructions/MLDATA_V2_UPGRADE.md` mapped to a page | 194 rows |

Every lesson has: objective, prerequisites, why it matters, a mental model, definition and math, a worked example, a visual (an interactive lab, or a table, flow or bar chart), code with notes, two auto-checked questions with hints, pitfalls and alternatives, an industrial example, an interview question with answer points, and a transfer task.

Nothing is locked or queued. Prerequisites are advice; the Home page suggests a next lesson from what you have answered.

## Evidence rules

- **Credit-default numbers** come from `analysis/verified_results.json`, a re-run of the original notebook's pipeline on 17 Dec 2026. They are recorded evidence; they were not re-run again for V2. The threshold lab uses the random forest's out-of-fold predictions on the training set from that file.
- **Inspector menu** on `credit-default.html` (Lesson 1, step 2) lists 25 inspectors: the do-nothing baseline, the six notebook models (from the 17 Dec re-run) and 18 further classifiers trained on the real dataset by `analysis/inspectors.py` on 18 Dec 2026 with the notebook's split and preprocessing. The 18 are untuned, are not part of the original project, and are shown on the test set for demonstration only.
- **Case-study numbers** come from `cases/build_cases.py`, which generates **seeded synthetic data** and writes `data/cases-results.js`. They show method, not real-world performance.
- **Code samples** (141: one per lesson and model page) are run by `tests/run_code.py`; each page shows whether its sample ran and the output it printed. Python does not run inside the page: copy the code into Colab or Jupyter.
- **Lab data** is small and seeded unless the lab is marked "real project data".

## Not verified or not included

- The original notebook, the dataset file, the course assignment, the report and the slides are not in this repository. The assignment, report and slides were not checked against the notebook.
- No convolutional network, Transformer, GAN, VAE or diffusion model is trained here. Those topics have lessons, model pages and NumPy or scikit-learn demonstrations of the mechanism; training them needs PyTorch or TensorFlow.
- Case studies are scripts, not notebooks.
- Lessons are compact (a few hundred words, one code sample, two checked questions), not textbook chapters.
- Auto-grading covers multiple-choice and numeric answers. Transfer tasks, interview answers and code you write are not graded by the site. There is no matching-type question.
- Tested in headless Chrome at phone and desktop widths only. Fonts load from Google Fonts and fall back to system fonts offline.

## Progress

Progress is stored in the browser's local storage on one device (`mldata-v2`). Clearing site data erases it. The Progress page has Export, Import and Reset. States are: Unseen, Introduced (opened), Practiced (attempted), Practiced (all correct with help), Demonstrated (all correct, first try, no hints), Retained (answered correctly in Practice on a later day). Lesson 1 progress from the original page (`ccd-studio-v1`) is left untouched and reported on the Progress page.

## Run and test

```
# view
open index.html                       # or any static server / GitHub Pages (Settings > Pages > main, root)

# validate content: unique ids, required fields, every link and coverage route resolves
node tests/validate.mjs

# run all code samples and refresh the per-page "ran in tests" status   (about 2 minutes)
pip install numpy pandas scipy scikit-learn statsmodels matplotlib seaborn xgboost lightgbm catboost umap-learn
python tests/run_code.py

# rebuild the case-study results
python cases/build_cases.py

# browser tests: every route renders, every lab reacts, quiz grading, save / reload / export / reset / import
google-chrome --headless=new --dump-dom tests/browser.html | grep RESULT      # or open tests/browser.html
```

Last run (18 Dec 2026, Python 3.13, scikit-learn 1.9.1): content validation passed; 141 of 141 code samples ran; 177 of 177 routes rendered; 17 of 17 labs reacted; 0 browser-check failures.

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

## Adding content

- **Lesson:** add an object to a `data/lessons-*.js` file. Required fields: `id, t, tr ('A' or 'P'), mod, fam, lvl, min, pre, obj, why, model, tech, viz, code, quiz (2+ with hints), pit, ie, iq, ia, xfer`.
- **Model page:** add to `MLDATA.addModels(family, [...])` with `id, n, data, how, hyp, prep, loss, pro, con, use, avoid, cmp, pq` and either `code` or `tpl + imp + est`.
- **Your own project:** add an entry to `data/cases.js`, store its measured results under the same id in `data/cases-results.js` (from your own script), and add any project lessons with `tr: 'P'`.
- Add a row to `data/coverage.js`, then run the three tests.
