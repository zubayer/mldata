# Technical Architecture & Implementation Roadmap

Use this reference when asked to build an interactive learning studio, artifact, website, or extend an existing repository. This is an adaptable proposal, not a claim that the project is already implemented.

## 1. Engineering principles
Audit the existing project/repository first. Preserve working routes, notebooks, data, functionality, and deployment. Prefer minimal changes, portable formats, transparent computation, clear separation of original source and learning content, local-first prototypes, and free/open-source tooling where suitable. Verify current official documentation and any changing service quotas before selecting a hosted stack. Do not assume paid services or create accounts without authorization.

Build an original interface guided by `DESIGN_SYSTEM.md`. Only represent features as working after testing or explicitly label them unverified.

## 2. Architecture choices
Choose based on the actual project, available environment, requirements and user's preference.

| Option | Best for | Strengths | Constraints |
|---|---|---|---|
| ChatGPT Project + Markdown + notebooks | Teaching and project analysis without a web app | Minimal setup; existing artifacts; flexible mentorship | Progress may need manual persistence; actual execution depends on environment |
| Static web (HTML/CSS/JS or existing framework) | Lessons, precomputed examples, deterministic interactive charts, practice | Deployable static sites; low complexity; portable | No unrestricted Python runtime/back end; secure data/storage limitations |
| React/Vite or other existing stack | More complex original learning UI | Components, state, routes, reusable content | Build setup; bundle size; execution still separate |
| Jupyter/Colab notebook | Actual Python experiments and reproducible workflow | Authentic coding; common ML libraries | Environment/runtime limits; no integrated persistent dashboard by default |
| Streamlit or comparable Python app | Python-centric interactive labs and dashboards | Fast integration with ML and data code | Requires a Python runtime and appropriate hosting |
| App + authenticated backend | Multi-device, multi-user, synchronized progress | Persistent accounts, controlled data and APIs | Security, deployment, cost and maintenance complexity |

Do not force a new stack onto an existing app. Start with a complete local or static project learning loop before adding accounts/cloud services unless the user explicitly requires them. For hosting/database choices, check real limits and deployment instructions at time of use.

## 3. Suggested repository organization (adapt; do not impose)
```text
project-root/
  AGENTS.md
  LEARNING_MASTER_PLAN.md
  PROJECT_ANALYSIS.md
  CURRICULUM.md
  LESSON_TEMPLATE.md
  DESIGN_SYSTEM.md
  TECHNICAL_ARCHITECTURE.md
  PROGRESS.md
  existing-project/            # retain actual sources where they already live
  learning/
    projects/                  # source manifests and validated learning mappings
    concepts/                  # structured concept definitions and examples
    lessons/                   # ordered lesson data
    exercises/                 # prompts, rubrics, test fixtures
    labs/                      # interactive educational examples
    assets/                    # verified permitted charts and visual content
  src/                         # existing or new app code
  tests/
  README.md
  .gitignore
```

Keep personal progress private or excluded from public repos unless intentionally publishing. Never commit secrets, proprietary data, or private notebooks without authorization/lawful permission. Use sample/sanitized data for public demos.

## 4. Structured content model
Keep content decoupled from UI and source data. Stable IDs make progress and cross-links robust. Example schema only (choose JSON, YAML, Markdown front matter or another consistent format; validate it):
```json
{
  "id": "classification-confusion-matrix",
  "title": "Explain a confusion matrix",
  "moduleId": "M18",
  "prerequisiteIds": ["ml-classification-basics"],
  "sourceLocators": [],
  "evidenceStatus": "illustrative",
  "objective": "Compute and interpret all four cells",
  "estimatedMinutes": 20,
  "sections": [
    {
      "type": "mental-model",
      "text": "Compare actual labels with predicted labels."
    },
    {
      "type": "lab",
      "labId": "threshold-lab"
    },
    {
      "type": "exercise",
      "exerciseId": "compute-recall"
    }
  ],
  "masteryCriteria": ["correct computation", "correct interpretation"]
}
```
Concept records: ID, short definition, prerequisites, notation, import/API, input/output types, examples, misconception, project locators, related concept IDs. Project records: ID, title, source metadata, data provenance, stages, code references, run/verification status, verified outputs, learning map, gaps. Exercise records: ID, prompt, type, starter input, validation strategy, hints, answer/rubric, test cases, difficulty and concept mapping. Lab records: inputs, units, default, ranges, calculation, chart/table output, evidence label and accessibility description.

Ensure valid references, unique IDs, safe source links, coherent progression and supported component types. Missing content should show a useful fallback, not crash.

## 5. Execution and computation
Define execution modes explicitly and expose status.
- **Read-only source inspection:** explain actual code and existing outputs; do not imply rerun.
- **Deterministic interactive simulation:** JavaScript or Python implementation of a small, known math procedure; label example data.
- **External execution:** provide downloadable or copyable notebook/code with environment instructions.
- **Sandboxed runtime:** only if technically available and safely configured, allow approved code execution with memory/time limits, isolated state, restricted file/network access, input validation and controlled package availability.
- **Backend inference:** authenticated/validated service using a versioned trained pipeline and permitted data; distinguish a demo from production.

Never pass arbitrary learner input into unsafe eval, shell commands, or unrestricted server execution. Prefer deterministic educational exercises with bounded inputs. Document actual supported libraries and execution limitations. Do not present prerendered code/output as genuine runtime execution. Handle errors, reset, timeouts and invalid values.

## 6. Data and evidence
Inspect actual dataset metadata and access requirements. Do not upload sensitive original datasets into public assets. Use data samples only with permission and appropriate de-identification. Keep a data-source manifest: source/provenance, version/date, license or use restrictions, schema, transform history, whether sample is synthetic/sanitized and verification state.

For numerical outputs preserve metric definition, units, split, sample or fold count where known, model configuration, source locator, and execution state. Keep train/validation/test distinction. Avoid leakage in preprocessing, feature selection, threshold selection and tuning. Use versioned artifacts when reproducibility is important.

## 7. Progress persistence
Default to local-only where suitable and clearly explain limitations. Browser storage may be sufficient for a private static learning prototype but can be cleared, is device/browser-specific, and is not secure storage for sensitive information. Offer export/import JSON or Markdown, with schema version and validation. A ChatGPT Project might use manual progress updates; do not promise automatic storage solely because a file exists.

Suggested progress record:
```json
{
  "schemaVersion": 1,
  "conceptId": "classification-confusion-matrix",
  "state": "practiced",
  "evidence": [],
  "attemptCount": 1,
  "lastPracticedAt": null,
  "reviewDueAt": null,
  "misconceptions": [],
  "nextExerciseId": "compute-recall"
}
```
Use evidence-based state transitions, timestamps only when known, and migrate schema safely. Provide reset/export/import and explicit user confirmation for destructive clearing. If multi-device syncing is requested, design authentication, user-owned records, authorization and privacy controls, environment variables, migrations, and backups before enabling. Do not store credentials in client code.

## 8. Assessment engine
Start with supported types: single/multiple choice, numeric tolerance, structured code output/type/shape prediction, matching, short interpretation, code tasks with unit/invariant checks where execution is available. Separate authoring data and answer display; do not reveal answers before attempt unless requested. Validate numeric tolerances, multiple selections, equivalent valid implementations, and input errors. For semantic judgment use explicit rubric; do not pretend exact match can grade all explanations.

Store attempt evidence (concept, task, result, hints used, rubric dimensions, timestamp if known). Avoid collecting irrelevant personal information. Failed attempts trigger helpful misconception-specific feedback, a small review, and retry. State advancement requires evidence, not clicking “complete.”

## 9. Reproducibility and source integration
For real notebooks, record Python/library version, data availability, seed, run order, file paths and outputs. Use pipelines for transformations/models where appropriate; test for data leakage and consistent splits. Run from a clean kernel if execution is available; otherwise label static review. Document how to reproduce minimal examples. Preserve originals when creating a companion teaching notebook.

Avoid changing assignment-required layout, dataset or model configuration unknowingly. Ensure a meaningful README with setup, run command, architecture, evidence status, limitations, and user next steps. Do not claim hosted deployment unless verified at its actual URL.

## 10. Phased development plan
**Phase 0: Audit.** Inventory repo/source, run existing app/notebook if possible, find constraints, list risks. Acceptance: source map, prioritized backlog, no changes yet.

**Phase 1: Vertical slice.** One real project overview, one source-grounded lesson, one code trace, one functioning lab, one exercise with feedback, one progress state. Acceptance: can navigate full loop on desktop/mobile and all essential actions work.

**Phase 2: Curriculum expansion.** Ingest actual concepts across stages, add prerequisites, lessons, glossary, validated examples, source navigation. Acceptance: coverage map with missing/verified status, no ungrounded outputs.

**Phase 3: Practice and assessment.** Add exercise types, hints, independent rebuild checkpoints, review suggestions, rubrics and progress export. Acceptance: good/bad answer test cases, persistence/reset behavior tested.

**Phase 4: Visual and professional depth.** Add useful visualization labs, industrial transfer cases, interview mode, project report/README guidance, accessibility improvements. Acceptance: mathematical correctness, meaningful comparisons, source-aligned charts.

**Phase 5: Optional deployment and persistence.** Choose requested host/database, check current plans and docs, environment variables, authentication/security and static/server build. Acceptance: verified deployment and documented limits; no public sensitive data or secrets.

Do not expand scope simply because many features are listed. Reprioritize based on learner value, complexity and verified implementation.

## 11. Testing and quality assurance
Perform tests appropriate to actual stack:
- Content: unique IDs, prerequisite references, links, source/evidence labels, no missing required fields, figures aligned with captions.
- Numerics: confusion matrix counts, precision/recall edge cases, deterministic mini-data, regression/residual formulas, scaling and split invariants.
- UI: keyboard, mobile/wide layouts, chart controls and reset, feedback, empty/error/loading states, accessibility checks, sensible navigation.
- Progress: save/load roundtrip, import validation, schema migration, reset confirmation, no false mastery.
- ML: clean-run reproducibility; correct train-only preprocessing and validation; consistent metric/split provenance; check untouched test policy and limitations.
- Security/privacy: secret scanning, input validation, restrictive execution, authorization and safe data assets.
- Regression: existing functionality remains intact, no broken routes/links, no console errors in tested flows.

Document test command, environment, outcomes and unresolved issues. Clearly distinguish checked vs unchecked. Do not invent test success or production readiness.

## 12. Handoff
At completion, state exact changes and filenames/routes, run instructions, working features verified, limitations, source assumptions, and next phase. If no repo or source is accessible, deliver a plan and focused next requirement rather than falsely claiming a build. Ask before deploying, making paid expenditures, connecting external accounts, publishing private information, or making irreversible changes.
