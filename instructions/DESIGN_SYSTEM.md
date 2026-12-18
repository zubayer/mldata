# Original Learning Studio UX and Visualization Design System

Design an original educational environment for project-based data science and machine learning. Learn from interactive coding education patterns (short lessons, immediate practice, progress, interactive examples) without cloning existing products, layouts, brands or assets.

## 1. Product principles
- **Project first:** make the actual project workflow central, not a disconnected catalog.
- **Understanding over volume:** one clear cognitive task at a time, with optional depth on demand.
- **Visible cause and effect:** when a learner changes a parameter, show how input, transformation and output change.
- **Learn by doing:** every lesson leads to a check, experiment, code task, interpretation or reconstruction.
- **Trustworthy evidence:** label actual project output, illustrative data, saved/unverified output and executed result.
- **Professional relevance:** connect concepts to industrial engineering problems and interview skills.
- **Accessibility and calm:** prioritize clear typography, whitespace, labeled controls, contrast, mobile ergonomics and meaningful feedback.
- **Progress from evidence:** avoid vanity streaks, arbitrary gamification, decorative numbers and badges. Show what is mastered and what remains.

## 2. Information architecture
Build the smallest coherent experience with accessible navigation. Do not add a screen before it has usable content and a clear interaction.

| Area | Purpose | Essential actions |
|---|---|---|
| Project overview | See the complete pipeline, sources, statuses and next step | Select stage; inspect evidence; resume lesson |
| Learning path | Understand prerequisites, module order and mastery | Open lesson; filter by readiness; review gaps |
| Interactive lesson | Learn a concept in context | Explore visual; predict; attempt; hint; inspect feedback |
| Code explorer | Understand actual notebook/script | Select code block; inspect line/parameter; see object trace |
| Visual lab | Change meaningful inputs and see consequences | Modify parameter; compare; reset; explain output |
| Practice & assessment | Develop independent skills | Solve; submit; receive feedback; revisit misconceptions |
| Rebuild challenge | Recreate project from blank notebook | Complete checkpoints; validate; explain choices |
| Progress/review | Track evidence and next actions | Review concept; export progress; resume |
| Reference/glossary | Look up imports, operators, formulas and metrics | Search; navigate to concept and source |

For a minimal implementation, prioritize project map → one lesson → one interactive lab → one assessed task → progress/resume. Extend after the loop works. Include a source evidence link or locator where available.

## 3. Desktop and mobile layout
Desktop: restrained left navigation (modules/project stages), main lesson reading area, optional contextual code or inspector panel. Use split panes only when useful; provide stacked view and resizable panels if practical. Keep prose measure comfortable (roughly 60–80 characters per line where possible), diagrams large enough to interpret, and code horizontally scrollable without clipping. Make keyboard focus order follow visual reading order.

Mobile: content-first single column, compact top context or navigation drawer, project map collapsible, responsive diagrams, code with independent scroll, tap-friendly controls, answer feedback near the response. Sticky next/submit actions should not cover content or keyboard. Avoid forcing landscape mode. At all widths, provide meaningful empty, loading, error, and offline states.

## 4. Visual language
Use a distinctive but restrained clean interface. Suggested palette (adapt to current repo and contrast checks):
- Neutral surface: near-white or warm light gray in light mode; deep slate in dark mode.
- Primary action: strong accessible indigo/blue or teal chosen to distinguish interaction from static information.
- Success/error/warning/info colors paired with icons and labels, never color alone.
- Charts: a consistent colorblind-conscious series palette, with solid/dashed/marker patterns as needed.
- Typography: readable contemporary sans-serif and monospaced code. Use size/weight hierarchy; preserve generous line height.
- Spacing: 4/8-point rhythm, consistent gutters, modest corner radius, clear grouping. Avoid excessive shadows, nested card boxes and filler labels.
- Icons: use familiar actions with accessible text or labels.
- Prefer meaningful images/diagrams only where they clarify an engineering concept; avoid stock-photo decoration in lessons. Do not reproduce proprietary assets.

## 5. Component behaviors
### Project-stage map
Display ordered pipeline nodes, verified project source locators, dependencies, and meaningful status. Selecting a stage opens its lesson list and input-output map. Show incomplete stages honestly rather than inventing completion.

### Lesson header
Concise title, immediate objective, prerequisite link if necessary, evidence status and short step sequence. No redundant headings that restate the title. Offer optional deeper theory, code details and practical interpretation.

### Code explorer
Display actual source with syntax highlighting, stable block/line references, copy action, selected relevant line, explanation, type/shape, source, and example. Respect large snippets; use folded regions if practical. Clearly distinguish editable sandbox code from read-only original code.

### Lab control panel
Label the purpose, meaningful input, valid range, units, default and reset. Put important output next to the control or chart. Update results consistently. Show invalid input, missing data or computational error as actionable feedback. Do not simulate a backend or say code ran when only a precomputed illustration changed.

### Exercise/quiz
Question, required input, submit action, validation, feedback and optional hint. Support keyboard interaction and screen reader labels. Offer retry without losing progress. For open responses, use a rubric and distinguish semantic evaluation from exact string matching. Never silently accept incorrect answers.

### Progress
Show concepts grouped by module with evidence-based states: unseen, introduced, practiced, independently demonstrated, retained/transferred. Include last evidence, review suggestion and next task. Do not equate reading completion with mastery.

## 6. Visualization laboratory catalog
Only implement labs that clearly teach concepts or help interpret a real project.

| Lab | Controls | Visuals / outputs | Core learner challenge |
|---|---|---|---|
| DataFrame explorer | Filter, selected columns, groupby aggregation | Source and result tables, shape | Predict row count/shape |
| Array axes | Axis and operation | Array cells, aggregation result | Explain axis and output |
| Distribution explorer | Bin count, selected variable, simulated outlier | Histogram, boxplot, summary | Explain influence on center/spread |
| Missing-data lab | Missingness pattern, strategy | Before/after table and distribution | Choose strategy and avoid misleading deletion |
| Scaling lab | Scaling method, feature selection | Comparison before/after | Explain distance-sensitive models |
| Regression lab | Intercept/slope or complexity, noise and split | Fit line, residuals, train/test error | Connect coefficients and generalization |
| Regularization lab | Penalty strength and type | Coefficient paths, validation error | Differentiate L1 and L2 |
| Classification threshold | Threshold, dataset scenario | Matrix, precision/recall and cost | Choose decision on validation |
| ROC/PR lab | Class score distribution, threshold | Curves and selected operating point | Explain imbalance and metric interpretation |
| Bias-variance lab | Model complexity, noise, sample size | Train/validation learning curves | Diagnose overfit/underfit |
| Tree/forest lab | Depth, sample/feature settings | Tree and decision regions | Explain splits and ensemble intuition |
| kNN/SVM lab | k, C or kernel in supported examples | Points and decision boundaries | Compare geometry and scale |
| k-means lab | k, initialization, feature scale | Centroids, groups and objective | Explain instability and cluster meaning |
| PCA lab | Directions and number of components | Projection and variance explained | Explain information loss |
| Validation lab | Random vs group or time strategy | Train/validation partitions and leakage flag | Choose valid split |
| Forecast lab | Horizon, window, seasonal baseline | Time series + forecast/backtest error | Avoid future data and compare baseline |

Use mathematically correct calculations and validated example points. For actual project models, show real outputs only after verifying the data and implementation. Label simulation/demo data prominently and define parameters. Controls may be limited to simplified examples when true computation is impractical.

## 7. Visualization quality checklist
- State the question; axes, units, legends and group definitions are legible.
- Choose plot type to match data (distribution, relationship, time, proportion, confusion matrix).
- Do not truncate bar axes in misleading ways or distort comparisons.
- Distinguish training, validation and test curves and selected thresholds.
- Explain uncertainty or absence of uncertainty; no causal implication from correlation.
- Use readable tooltips plus static labels/table alternative for important values.
- Keep controls accessible, chart legible in mobile, and color use redundant with text/shape.
- Chart and caption show the same data/detail. Do not show fabricated results for style.

## 8. Feedback language and microcopy
Use clear, supportive, specific feedback:
- Incorrect: “Your split includes the same equipment in training and test. Try splitting by equipment ID so the evaluation matches unseen machines.”
- Correct: “You computed recall correctly: TP divided by all actual positive cases. Explain why this matters for missed defects.”
- Empty: “Add a notebook or dataset to map your actual project. You can start the sample lab meanwhile.”
- Error: “This input contains a string in a numeric column. Check its dtype before applying the model.”

Avoid vague praise, endless instructions, filler badges, artificial urgencies or claims that the learner is job-ready without evidence. Ask one purposeful follow-up.

## 9. Accessibility, responsiveness, and acceptance tests
- Keyboard navigation and visible focus; accessible names; semantic headings and controls.
- Text contrast and chart contrast, non-color encodings, adjustable/legible sizes.
- Responsive layouts tested at narrow and wide viewports; no unintended horizontal scrolling outside code/table regions.
- Error messages and validation near affected inputs; loading indicators and retry.
- Charts support meaningful labels and a textual/table alternative.
- Saved progress is restored accurately if persistence exists; otherwise explain limitations.
- No fake buttons, links, placeholders, code executions, progress, or project metrics.
- Each primary screen contains a coherent next action. Test longest title, code block, table labels and feedback across viewports.
