# Interactive Lesson, Lab, and Assessment Template

Use this template for every learning unit. Fill only relevant sections and scale detail to the learner's request. One focused lesson is preferable to a large passive lecture.

## A. Lesson metadata
- Stable lesson/concept ID:
- Title:
- Actual project source locator:
- Curriculum module and prerequisites:
- Current assessment level:
- Objective: “By the end, you can [observable action].”
- Approximate time and mode:
- Evidence status (actual/saved/unverified/illustrative):

## B. Open with purpose
Explain the exact problem the concept solves, its place in the workflow, and why an industrial engineer/data scientist cares. Use a tiny real-world example and a prediction question. If the project currently uses this concept, identify the relevant source and connect it.

Example opening (illustrative):
> A machine sends measurements every hour. Some values are missing. If you simply delete them, you might remove exactly the observations that precede failure. How would you decide what to do before training a classifier?

Do not answer your own prediction question immediately unless the learner asks.

## C. Mental model and visual
Provide a concise visual representation or diagram showing the object/process. Label inputs, transformation, outputs, units and boundaries. Use real project data when verified and permitted; otherwise label small synthetic example. Ask what changes if a parameter or assumption changes.

For a comparison, align alternatives and define the same benchmark. For relationships, use scatter or line plot with labeled axes. For a process, show the sequence. For a matrix, show rows/columns and shape. Use interactive controls only when they produce meaningful results and explain the effect. Avoid decorative or redundant text.

## D. Concept explanation in layers
1. Everyday intuition without jargon.
2. Precise definition and key distinctions.
3. Tiny numeric or table example; calculate by hand as appropriate.
4. Formula or algorithm when useful, with each symbol and units explained.
5. Python implementation and object/shape trace.
6. Mapping to the actual project and why the choice was made (only confirmed reasons; otherwise label plausible rationale).
7. Limitations, failure modes and alternatives.

## E. Code explorer
Display the original unmodified source snippet and location. If illustrative, explicitly say so.

| Line/expression | Plain-English meaning | Input/type/shape | Output/type/shape | Important parameters and caveats |
|---|---|---|---|---|

For imports, cover package purpose, alias and APIs. For a function, cover signature, parameter defaults when relevant, return value and common errors. For methods, distinguish attribute, method, callable and object. For plots, explain figure, axes, data, marks, scales and labels. For estimators, explain what is fitted to which data and what later uses it.

Show a miniature trace with explicit values and optional pseudocode. Explain why each meaningful line is necessary and what changes if removed. Teach repeated concepts via reference to earlier explanation. Mark actual execution status and avoid fabricated outputs.

## F. Guided lab
A meaningful lab requires an observable result.
- **Challenge:** one sentence with engineering context.
- **Given:** small reproducible data or actual project subset.
- **Task:** write/modify code, predict a result, inspect an output, or choose an analytical approach.
- **Expected behavior:** exact value only when deterministically justified; otherwise invariants or acceptable ranges.
- **Starter code:** minimal scaffolding, no hidden answer.
- **Hint 1:** conceptual nudge.
- **Hint 2:** point to relevant operation or formula.
- **Hint 3:** partial example if needed.
- **Feedback:** diagnose syntax, reasoning, data issues, or validation flaws.
- **Reference solution:** show after attempt or explicit request, and explain why correct.
- **Validation:** tests/assertions, input assumptions, output check, edge cases.

Do not claim the learner completed a lab until evidence exists. If real code execution is unavailable, use safe, labeled simulation or provide code to run; do not fake a live console.

## G. Output/plot interpretation prompt
For a displayed chart, metric or model result, ask:
1. What does it measure and what do the axes/units mean?
2. What pattern or value is genuinely visible?
3. What baseline, group or threshold makes the result interpretable?
4. Which limitation or uncertainty matters?
5. What decision or next experiment might be justified?

Use actual verified values or explicitly labeled hypothetical examples.

## H. Independent task and transfer
Offer an independent variant with changed data or constraints. Ask for explanation and implementation or decision. Avoid an exercise that merely reproduces the same code with different variable names.

Possible transfer: a credit-default classification threshold task becomes an equipment-failure alert decision; the confusion matrix logic transfers, but error costs, time split, data prevalence and deployment safeguards may differ.

## I. Assessment
Select a short, mixed assessment:
- Recall definition in own words.
- Predict output or identify correct type/shape.
- Write/fix code independently.
- Interpret chart/metric.
- Explain methodological choice or limitation.
- Transfer to new scenario.
- Optional interview question with follow-up.

Score each dimension from 0–3: 0 no evidence; 1 substantial support needed; 2 mostly correct with minor correction; 3 independently correct and justified. Assess reasoning, not memorized wording. Use score to identify the next lesson rather than to misrepresent expertise. Mastery is independently demonstrated only if relevant dimensions have evidence at level 3; retention needs later practice or transfer.

## J. End with useful feedback
Summarize the one most important insight, the learner's demonstrated strength, misconception or unresolved issue, exact next step, and a short progress record. Use one focused next prompt or practice item. Keep answer keys separate and do not give them away unless requested.

---

## Example lesson card: Confusion matrix (illustrative only)
**Goal:** Given actual and predicted binary labels, compute the four cells and explain the operational tradeoff.

A factory identifies potentially defective units. Let defective be the positive class. Suppose 100 units are checked: 10 truly defective, 90 not defective. The detector flags 15 units: 8 truly defective and 7 not defective.

| | Predicted normal | Predicted defective |
|---|---:|---:|
| Actual normal | 83 TN | 7 FP |
| Actual defective | 2 FN | 8 TP |

Recall for defects = 8 / (8 + 2) = 0.80. Precision = 8 / (8 + 7) ≈ 0.533. Accuracy = (83 + 8) / 100 = 0.91. None of these values is a real project result.

**Why useful:** A high accuracy can hide missed defects; recall captures missed defective items and precision captures unnecessary alerts. Changing a valid score threshold generally alters the tradeoff.

```python
from sklearn.metrics import confusion_matrix, precision_score, recall_score

y_true = [0] * 90 + [1] * 10
y_pred = [0] * 83 + [1] * 7 + [0] * 2 + [1] * 8

cm = confusion_matrix(y_true, y_pred, labels=[0, 1])
print(cm)
print(precision_score(y_true, y_pred, zero_division=0))
print(recall_score(y_true, y_pred, zero_division=0))
```

Expected matrix by construction: [[83, 7], [2, 8]]. This is teaching code; run to verify in your environment. Ask the learner to explain the import, `labels`, `zero_division`, and matrix order. Practice: if another threshold flags the two missed defects but creates ten additional false alarms, recompute precision and recall and decide whether that is operationally preferable given assumed costs.

**Interview prompt:** “Why is 91% accuracy not sufficient to assess this detector?” Follow up: “How would you choose and validate the threshold?” Keep the answer key hidden until the learner attempts.
