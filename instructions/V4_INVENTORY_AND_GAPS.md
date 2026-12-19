# MLDATA V4: inventory and gap matrix

Audit of the checkout at commit 5be00f1 (V3 Mastery, main) on 19 Dec 2026, and what V4 on branch `claude/project-thread-mniam7` changed. Counts come from `node tests/validate.mjs` and the files themselves, not from earlier READMEs.

## 1. Inventory

| Item | V3 baseline (measured) | V4 (measured) |
|---|---|---|
| Concept lessons | 114 | 127 |
| Python/data · stats · supervised · unsupervised · forecasting · deep · industrial · portfolio | 49 · 16 · 26 · 4 · 3 · 10 · 4 · 2 | 50 · 20 · 28 · 7 · 5 · 10 · 5 · 2 |
| Practice items (all kinds, incl. review items) | 236 | 272 |
| Write-code / fix-bug / SQL | 101 / 12 / 10 | 112 / 13 / 12 |
| Machine-checked items (reference passes, starter fails) | 135 | 149 |
| Academy module pages / project lessons / case studies | 39 / 16 / 9 | unchanged |
| Model pages | 86 | 86, each with picture, analogy, tags and find → decide → next chain |
| Labs | 16 + navigator | 22 + navigator (6 with graded prediction) |
| Glossary terms | 128 | 178 (each with a decision line), 107 alias sets |
| Use-case chains | 0 | 40 (39 modules + credit project) + 12 concept-specific |
| Executed notebooks | 4 | 4 (unchanged, not re-run) |
| Page code samples | 141 | 141 (unchanged, not re-run) |
| Routes rendered in tests | 300 (legacy test) | 300 (legacy) and 346 per width in `tests/v4.cjs` at 390 and 1440 px |

Not in the repository (unchanged, still unavailable): the original IE 5331 assignment brief, notebook, dataset, report and slides. Nothing in V4 claims to have audited them.

Unsupported in the browser runtime (labelled on the page, Colab fallback): seaborn, catboost, umap-learn, xgboost, lightgbm, PyTorch, TensorFlow.

## 2. Directive coverage

| Directive section | Status | Evidence / what is missing |
|---|---|---|
| 2. Shell, navigation, search, home, catalog, model library | Done | `js/shell.js`, `js/guides.js`; `tests/v4.cjs` checks nav at 390/1440, search grouping, keyboard, synonyms, catalog levels, expansion memory, library filters and comparison |
| 2. Prerequisites shown in catalog | Partial | Track order and module "helps to know first" lines; no prerequisite graph |
| 3. Lesson player (labelled steps, sticky actions, split code view, drafts) | Done | Split view at ≥ 1100 px, step label, sticky footer, focus mode; drafts were already saved |
| 3. Resizable editor | Not done | Editor height is fixed by content |
| 4. No answer leaks before the first attempt | Done | Checks hidden until a real attempt; untouched starter cannot be checked; py-expr now checks the source |
| 4. Multiple inputs and fresh seeded cases | Done for the 12 V4 lessons; existing 78 function exercises already used several inputs | 47 older variable-style beginner items still check fixed values |
| 4. Diagnostic feedback (syntax, runtime, logic, infrastructure, SQL) | Done | `D.diagnose` in `js/learn.js`, SQL differences in `js/runner.js`; browser-tested for NameError, SyntaxError, SQL row differences |
| 4. Chart interpretation, parameter experiments | Partial | Chart-reading questions in the new visualization lessons; predict-first questions in the 6 new labs |
| 4. Milestone assessments | Not done | Mixed practice and spaced review exist; no per-track milestone test |
| 5. Underserved concepts | Partial | +13 lessons in the thinnest areas; target of 160–200 not reached; text, vision and deployment remain thin |
| 6. Labs (CLT, gradient descent, tree split, confusion/ROC/cost, SQL join, missing data) | Done | `js/labs-v4.js`; numbers react to controls (tested) |
| 6. Model comparison playground trained on one dataset | Not done | The library comparison is descriptive; per-model code pages already compare against a dummy baseline |
| 7. Project studio with new real open datasets and notebooks | Not done | No new datasets or notebooks; the 4 executed notebooks and 9 simulated cases are unchanged |
| 8. Runtime tested | Done locally | Pyodide 314.0.8 from the GitHub release served locally, sql.js 1.17.0; production CDN (cdn.jsdelivr.net) was not reachable from the build machine; deployed site not re-tested |
| 8. CI | Added | `.github/workflows/checks.yml` runs `run_exercises.py` and `validate.mjs` on pull requests |
| 8. Accessibility | Checked | axe-core (WCAG 2 A/AA rules) found no violations on 8 key pages; keyboard paths tested; real Safari, Firefox and phones not tested |

## 3. Next highest-value work

1. Project studio: convert the predictive maintenance and demand forecast cases into guided → semi-guided → independent notebooks, with one real open dataset each, executed and recorded.
2. Milestone assessment per track (mixed, timed, no hints) feeding the mastery view.
3. A trained model-comparison playground on one small dataset (logistic, tree, forest, boosting, kNN) with the same split and a baseline.
4. Text, vision and deployment concept lessons (currently 2, 1 and 2).
5. Convert the 47 fixed-value beginner code items to function-style checks with fresh cases.
