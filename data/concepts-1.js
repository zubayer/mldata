/* Concept lessons 1: data literacy (m00) and Python (m01–m03). Every code exercise is checked by tests/run_exercises.py. */
(function () {
  const { C, code, bug, mc, num, out, ord, mat } = MLDATA.cx;

  /* ---------- data literacy ---------- */
  C({ id: "dl-obs", m: "m00", t: "Observations, features and the target", goal: "name the unit of observation, the features and the target of a dataset.", min: 6,
    pre: ["A table has one row per production lot with columns temp, speed, operator and scrapped (yes/no). You want to predict scrapped. What is 'scrapped' called?", ["The target", "A feature", "The observation", "The index"], 0, "The column you predict is the target (also called label or y). The other columns are features."],
    idea: "A dataset is a stack of record cards. One card = one **observation** (also: row, unit, example). Each box on the card is a **feature** (input column). The box you want to predict is the **target**.\nBefore any modeling, say out loud: 'one row is one ___'. If you cannot, the table is not ready.",
    ie: "For scrap prediction one row could be a part, a lot or a shift. The choice changes the row count, the features you can use and what a prediction means.",
    trace: "lot  temp_C  speed  operator  scrapped\n101   212     30      Ana        0      <- one observation\n102   219     34      Ben        1\n\nobservation = one lot      features = temp_C, speed, operator      target = scrapped\nX = the feature columns (2 rows x 3 columns)      y = the target column (2 values)",
    ex: [mat("Match each item to its role for the task 'predict cycle time of a job'.", [["one machining job", "observation"], ["part weight in grams", "feature"], ["measured cycle time", "target"], ["job number", "identifier (not a feature)"]], "An ID labels a row; it carries no information the model should learn from."),
      mc("A dataset has 60 machines with 120 daily readings each. For 'will this machine fail tomorrow?', one observation is:", ["one machine-day", "one machine", "one sensor", "the whole plant"], 0, "Each prediction is made for one machine on one day, so that is the row.", "What do you make one prediction for?")],
    rev: mc("Which column must never be used as a feature when predicting 'defective'?", ["A repair ticket number that exists only after a defect is found", "Oven temperature", "Line speed", "Shift"], 0, "It is known only after the outcome: that is target leakage."),
    xfer: "Take any spreadsheet you have used at work. Write: one row is one ___; the target would be ___; three features are ___." });

  C({ id: "dl-types", m: "m00", t: "Kinds of data and units", goal: "classify a column as numeric, categorical, ordinal or time, and say why it matters.", min: 6,
    pre: ["Shift is stored as 1, 2, 3 (day, evening, night). Is the average shift, 2.0, meaningful?", ["No: the numbers are labels", "Yes: it is the middle shift", "Yes, if there are equal rows per shift", "Only for night shift"], 0, "The digits are category codes. Arithmetic on labels is meaningless, and a model may wrongly treat 3 as 'three times' 1."],
    idea: "**Numeric**: a measured amount; arithmetic makes sense (temperature, weight, count).\n**Categorical**: a label with no order (machine ID, material, operator).\n**Ordinal**: labels with an order but uneven gaps (defect grade A/B/C, small/medium/large).\n**Time**: a timestamp; order matters and the future must not leak into the past.\nEvery numeric column also has a **unit**. 70 could be °C or °F; a model cannot tell, you must.",
    trace: "column        example      kind          what a model needs\ntemp_C        212.5        numeric       scaling for some models\nmaterial      'steel'      categorical   one-hot encoding\ngrade         'B'          ordinal       ordered codes (A=0, B=1, C=2)\nstarted_at    2026-03-01   time          split by date, build lags\nline_id       3            categorical   NOT numeric although it is a number",
    ex: [mat("Classify each column.", [["cycle time in seconds", "numeric"], ["supplier name", "categorical"], ["severity: low / medium / high", "ordinal"], ["inspection timestamp", "time"]], "Ask: does arithmetic make sense? Is there an order?"),
      mc("ZIP code is stored as the integer 79415. For modeling it is best treated as:", ["categorical", "numeric", "ordinal", "time"], 0, "It is a label. 79415 is not 'more' than 10001.", "Would the average ZIP code mean anything?")],
    xfer: "List five columns from a dataset you know with their kind and unit. Mark any that are numbers but really categories." });

  C({ id: "dl-frame", m: "m00", t: "Framing: which kind of problem is this?", goal: "tell descriptive, predictive and prescriptive questions apart and pick classification, regression or clustering.", min: 7,
    pre: ["'How many minutes will this job take?' is which kind of task?", ["Regression", "Classification", "Clustering", "Description"], 0, "The answer is a number, so it is regression. A yes/no or category answer is classification."],
    idea: "Three kinds of question:\n**Descriptive**: what happened? (scrap rate last month)\n**Predictive**: what will happen? (will this lot be scrapped?)\n**Prescriptive**: what should we do? (which oven setting minimizes scrap?)\nPredictive tasks split by the answer's type: a **category** → classification; a **number** → regression. With **no labels**, grouping similar rows is clustering.\nA prediction is useful only if it feeds a decision someone can act on.",
    trace: "question                                         kind           task\nWhat was OEE by line last week?                  descriptive    aggregation, no model\nWill this bearing fail within 7 days?            predictive     classification\nHow many units will we ship next month?          predictive     regression / forecasting\nWhich machines behave alike?                     descriptive    clustering (no labels)\nWhich speed setting maximizes yield?             prescriptive   experiment + optimization",
    ex: [mat("Match each question to its task.", [["Is this weld defective?", "classification"], ["What will energy use be tomorrow (kWh)?", "regression"], ["Group customers by ordering pattern, no labels", "clustering"], ["What was the average downtime per stop in May?", "description"]]),
      mc("A manager asks 'what temperature should we run at?'. A model trained on historical data predicts scrap well. What is still missing?", ["Evidence of what happens when temperature is changed on purpose", "A bigger model", "More decimal places", "Nothing"], 0, "Prediction describes what tends to happen. Choosing a setting is prescriptive and needs an experiment or causal reasoning.", "Predicting is not the same as intervening.")],
    xfer: "Write one descriptive, one predictive and one prescriptive question about a process you know." });

  C({ id: "dl-success", m: "m00", t: "Decisions, success criteria and provenance", goal: "state the decision a model supports, the bar it must beat and where the data came from.", min: 7,
    pre: ["A defect model is 96% accurate on a line with 3% defects. Is that good?", ["No: passing everything already scores 97%", "Yes: 96% is high", "Yes, if the model is complex", "Cannot be known"], 0, "The do-nothing baseline is 97%. A success criterion must be stated against a baseline and in terms of the decision."],
    idea: "Write four lines before touching data:\n1 **Decision**: what will someone do differently because of the prediction?\n2 **Errors and costs**: what does each kind of mistake cost?\n3 **Success criterion**: a measurable bar, compared with a baseline (for example 'catch at least 60% of failures with at most 10 inspections a week').\n4 **Provenance**: who recorded the data, when, how, and what is missing?",
    code: `defect_rate = 0.03
baseline_accuracy = 1 - defect_rate          # pass everything
model_accuracy = 0.96
print("baseline:", baseline_accuracy, "| model:", model_accuracy)
print("model beats baseline:", model_accuracy > baseline_accuracy)`,
    lines: [["1 - defect_rate", "accuracy of doing nothing: right on every good part"], ["model_accuracy > baseline_accuracy", "a comparison; the result is True or False"]],
    ex: [num("5% of parts are defective. What accuracy (percent) does 'pass everything' get?", 95, 0.01, "100 − 5.", "It is right about every good part.", "baseline"),
      ord("Put the planning steps in order.", ["Name the decision the prediction supports", "Write what each error costs", "Set a success bar against a baseline", "Collect and audit the data", "Build a model"], "The model comes last. Most failed projects skipped the first two lines.")],
    xfer: "For a problem you know, write the four lines: decision, error costs, success criterion, provenance." });

  /* ---------- Python: values and control ---------- */
  C({ id: "py-expr", m: "m01", t: "Expressions and print", goal: "write arithmetic expressions and predict what print shows.", min: 6,
    pre: ["What does print(2 + 3 * 4) show?", ["14", "20", "2 + 3 * 4", "An error"], 0, "Multiplication happens before addition, as in school math: 3 * 4 = 12, then + 2."],
    idea: "An **expression** is anything Python can work out to a value: `2 + 3 * 4`, `480 / 8`.\n`print(...)` shows a value on the screen. Python reads one line at a time, top to bottom.\nOperators: `+ - * /`, and `**` for power. Brackets `( )` go first, then `**`, then `* /`, then `+ -`.\n`#` starts a comment: a note for people that Python ignores.",
    trace: "print(2 + 3 * 4)\n      3 * 4  -> 12          multiplication first\n      2 + 12 -> 14\nshows: 14\n\nprint((2 + 3) * 4)   brackets first -> 5 * 4 -> 20",
    code: `print(2 + 3 * 4)
print((2 + 3) * 4)
print(480 / 8)        # division always gives a decimal number
print(2 ** 10)        # power
print("units:", 480)  # text in quotes, then a value`,
    lines: [["print(a, b)", "shows several values on one line, separated by a space"], ["480 / 8", "gives 60.0, not 60: / always produces a decimal number"], ["# ...", "comment: ignored by Python"]],
    ex: [out("Predict what this prints.", `print(10 - 2 * 3)
print((10 - 2) * 3)`, "4\n24", "2 * 3 is done first in line one; brackets force 10 − 2 first in line two.", "Multiplication before subtraction."),
      code("A line made 480 parts in 8 hours and 451 were good. Print the good parts per hour.", `# write one print(...) line below
`, `print(451 / 8)`, [["prints 56.375", "'56.375' in _out"], ["computes it from 451 and 8 with division, not by typing the result", "'/' in _src and '56.375' not in _src and '451' in _src"]], ["Divide good parts by hours.", "print(451 / 8)"])],
    xfer: "Print the number of seconds in a 7.5-hour shift using one expression." });

  C({ id: "py-vars", m: "m01", t: "Variables and assignment", goal: "store values in variables, update them and avoid the = versus == mix-up.", min: 7,
    pre: ["After x = 5 and then x = x + 1, what is x?", ["6", "5", "An error: x cannot equal x + 1", "x + 1"], 0, "= means 'store'. Python computes the right side (5 + 1) first, then stores 6 under the name x."],
    idea: "A **variable** is a name tag tied to a value: `units = 480`.\n`=` is **assignment**: work out the right side, then tie the name on the left to it. It is not a claim that two things are equal.\nNames: letters, digits and underscores, not starting with a digit. Use names that say what the value is: `scrap_count`, not `x`.\nA name must be assigned before it is used, or Python raises `NameError`.",
    trace: "units = 480          units -> 480\ngood = 451           good  -> 451\nscrap = units - good scrap -> 29       (480 - 451 worked out first)\nunits = units + 20   units -> 500      (old value used, then replaced)\nscrap                still 29: it was computed earlier and does not update itself",
    code: `units = 480
good = 451
scrap = units - good
print(scrap)
units = units + 20     # update: right side first
print(units, scrap)    # scrap did not change`,
    lines: [["units = 480", "tie the name units to the value 480"], ["scrap = units - good", "compute 29 now and store it; later changes to units do not affect it"], ["units = units + 20", "read the old value, add 20, store the result under the same name"]],
    ex: [out("Predict the output.", `a = 3
b = a * 2
a = 10
print(a, b)`, "10 6", "b was computed when a was 3. Changing a later does not change b.", "Work through it line by line, writing each name's value."),
      code("Store 480 in units and 29 in scrap. Compute good (units minus scrap) and yield_rate (good divided by units).", `units = 480
scrap = 29
good = ...
yield_rate = ...
print(good, yield_rate)`, `units = 480
scrap = 29
good = units - scrap
yield_rate = good / units
print(good, yield_rate)`, [["good is 451", "good == 451"], ["yield_rate is about 0.9396", "abs(yield_rate - 451/480) < 1e-9"]], ["good = units - scrap", "yield_rate = good / units"])],
    xfer: "Write five lines that compute OEE = availability × performance × quality from three variables you choose." });

  C({ id: "py-types", m: "m01", t: "Types: int, float, str, bool, None", goal: "identify a value's type and convert between types.", min: 7,
    pre: ["What does '7' + '2' give in Python?", ["'72'", "9", "An error", "'9'"], 0, "Both are text (strings), so + joins them. To add, convert first: int('7') + int('2')."],
    idea: "Every value has a **type**:\n`int` whole number (480) · `float` decimal number (0.94) · `str` text in quotes ('L1') · `bool` True or False · `None` 'no value'.\n`type(x)` tells you the type. Convert with `int('7')`, `float('2.5')`, `str(480)`.\nMost beginner errors are type errors: text read from a file looks like a number but is a `str`.",
    trace: "value        type     note\n480          int\n480 / 8      float    60.0  (division always gives float)\n'480'        str      text; '480' + 1 is a TypeError\nint('480')   int      480, now arithmetic works\n451 > 400    bool     True\nNone         NoneType 'nothing here'",
    code: `reading = "71.5"                 # text, as it arrives from a file
print(type(reading))
value = float(reading)           # convert to a number
print(value + 1, type(value))
print(type(480), type(480 / 8), type(480 > 400), type(None))`,
    lines: [["type(x)", "returns the type of x"], ["float(\"71.5\")", "converts text to a decimal number; fails with ValueError if the text is not a number"]],
    ex: [mc("What is the type of the expression 10 / 2?", ["float", "int", "str", "bool"], 0, "/ always returns a float: 5.0.", "Run type(10 / 2)."),
      bug("This code should add the two readings (the answer is 140.5) but crashes or gives the wrong result. Fix it.", `a = "70.5"
b = "70"
total = a + b
print(total)`, `a = "70.5"
b = "70"
total = float(a) + float(b)
print(total)`, [["total is the number 140.5", "total == 140.5"], ["total is a float", "isinstance(total, float)"]], ["a and b are text. What does + do to text?", "Convert each with float(...) before adding."])],
    xfer: "Ask: what are type(3), type(3.0), type('3'), type(3 == 3.0)? Predict, then run." });

  C({ id: "py-ops", m: "m01", t: "Division three ways: /, // and %", goal: "use true division, floor division and remainder in real calculations.", min: 6,
    pre: ["130 parts are packed 12 to a box. Which expression gives the number of FULL boxes?", ["130 // 12", "130 / 12", "130 % 12", "130 * 12"], 0, "// is floor division: it drops the remainder and gives 10. % gives the remainder, 10 parts left over."],
    idea: "`/` true division → decimal result (130 / 12 = 10.83…).\n`//` floor division → whole part only (10).\n`%` modulo → the remainder (10).\nThey fit together: `(a // b) * b + (a % b) == a`.\n`%` is also how you test 'every Nth': `i % 5 == 0` is True for 0, 5, 10, …",
    trace: "130 / 12   -> 10.8333...\n130 // 12  -> 10          full boxes\n130 % 12   -> 10          parts left over      check: 10*12 + 10 = 130\n\n7500 seconds -> hours and minutes\n7500 // 3600 -> 2 hours ;  7500 % 3600 -> 300 s ;  300 // 60 -> 5 minutes",
    code: `parts, per_box = 130, 12
print(parts / per_box, parts // per_box, parts % per_box)
seconds = 7500
hours = seconds // 3600
minutes = (seconds % 3600) // 60
print(hours, "h", minutes, "min")`,
    lines: [["a, b = 130, 12", "assign two names in one line"], ["(seconds % 3600) // 60", "seconds left after whole hours, converted to whole minutes"]],
    ex: [num("What does 47 // 5 + 47 % 5 evaluate to?", 11, 0, "9 + 2.", "// drops the remainder; % is the remainder.", "floor"),
      code("downtime_s holds a downtime in seconds. Compute whole minutes (minutes) and leftover seconds (seconds).", `downtime_s = 1000
minutes = ...
seconds = ...
print(minutes, seconds)`, `downtime_s = 1000
minutes = downtime_s // 60
seconds = downtime_s % 60
print(minutes, seconds)`, [["minutes is 16", "minutes == 16"], ["seconds is 40", "seconds == 40"]], ["Whole minutes: floor-divide by 60.", "Leftover: the remainder after dividing by 60."])],
    xfer: "Given a count of parts and a pallet size, print full pallets and loose parts." });

  C({ id: "py-bool", m: "m01", t: "Comparisons and truth values", goal: "build conditions with comparisons, and / or / not, and predict True or False.", min: 7,
    pre: ["temp = 75. What is temp > 70 and temp < 80?", ["True", "False", "75", "An error"], 0, "Both comparisons are True, and `and` needs both."],
    idea: "A comparison (`== != < <= > >=`) produces a `bool`: True or False.\n`and` → True only if both sides are True. `or` → True if at least one is. `not` flips.\n`==` asks 'are these equal?'. A single `=` stores a value.\nValues also have a truth value when used as a condition: `0`, `0.0`, `''`, `[]` and `None` count as False; everything else counts as True.",
    trace: "temp = 75, pressure = 4.2\ntemp > 70                      True\npressure >= 5                  False\ntemp > 70 and pressure >= 5    False   (and needs both)\ntemp > 70 or pressure >= 5     True    (or needs one)\nnot temp > 70                  False\n70 < temp < 80                 True    (chained comparison)",
    code: `temp, pressure = 75, 4.2
in_spec = 70 < temp < 80 and pressure >= 4
print(in_spec)
print(temp == 75, temp != 75, not in_spec)
print(bool(0), bool(""), bool([]), bool(3), bool("no"))`,
    lines: [["70 < temp < 80", "chained comparison: both must hold"], ["bool(x)", "the truth value Python gives x in a condition"]],
    ex: [out("Predict the output.", `x = 12
print(x > 10 and x % 2 == 0)
print(x < 10 or x == 12)
print(not (x > 10))`, "True\nTrue\nFalse", "12 > 10 and even; 12 == 12; not True.", "Evaluate each comparison first, then combine."),
      code("Set alarm to True when temp is above 80 OR pressure is below 3.5; otherwise False. It must work for any values.", `temp = 78
pressure = 3.2
alarm = ...
print(alarm)`, `temp = 78
pressure = 3.2
alarm = temp > 80 or pressure < 3.5
print(alarm)`, [["alarm is True for temp 78, pressure 3.2", "alarm is True"], ["the rule is written as a comparison, not typed in as True", "'or' in _src and '<' in _src and '>' in _src"]], ["Write two comparisons joined by or.", "alarm = temp > 80 or pressure < 3.5"])],
    rev: mc("Which value counts as False in a condition?", ["[] (an empty list)", "'0' (text)", "-1", "[0]"], 0, "Empty containers, 0, '' and None are falsy. '0' is non-empty text, so it is truthy."),
    xfer: "Write a condition that is True only on weekdays (day 0–4) during the day shift (hour 6–13)." });

  C({ id: "py-str", m: "m01", t: "Strings and f-strings", goal: "slice, clean and format text.", min: 8,
    pre: ["s = 'LOT-0425'. What is s[-4:]?", ["'0425'", "'LOT-'", "'5'", "'-042'"], 0, "Negative positions count from the end. -4: means 'from the fourth-last character to the end'."],
    idea: "A **string** is text in quotes. Characters are numbered from 0; `s[0]` is the first, `s[-1]` the last, `s[a:b]` a slice from a up to but not including b.\nUseful methods: `.strip()` removes spaces at the ends, `.lower()`, `.upper()`, `.replace(old, new)`, `.split('-')` cuts into a list, `'-'.join(list)` glues back.\nAn **f-string** builds text from values: `f\"yield {rate:.1%}\"`. Inside the braces, `:.2f` means two decimals, `:.1%` a percentage with one decimal.",
    trace: "s = ' Lot-0425 '\ns.strip()                 'Lot-0425'\ns.strip().upper()         'LOT-0425'\ns.strip().split('-')      ['Lot', '0425']\ns.strip().split('-')[1]   '0425'\nint('0425')               425\nf\"{0.93958:.1%}\"          '94.0%'\nf\"{56.375:.2f} per hour\"  '56.38 per hour'",
    code: `raw = "  Lot-0425 "
clean = raw.strip().upper()
prefix, number = clean.split("-")
print(clean, prefix, int(number))
rate = 451 / 480
print(f"Yield {rate:.1%} on {clean} ({rate:.4f})")`,
    lines: [["raw.strip().upper()", "methods chain left to right: strip first, then upper"], ["prefix, number = clean.split(\"-\")", "split gives a list of two pieces; each gets a name"], ["{rate:.1%}", "format as a percentage with 1 decimal"]],
    ex: [out("Predict the output.", `code = "press-07-B"
parts = code.split("-")
print(parts[1], len(parts), code.upper()[:5])`, "07 3 PRESS", "split gives ['press', '07', 'B']; [:5] keeps the first five characters.", "Positions start at 0; the slice end is excluded."),
      code("Write label so that it reads exactly: L3: 94.0% yield (451/480). Build it from the variables with an f-string.", `line, good, units = "L3", 451, 480
label = ...
print(label)`, `line, good, units = "L3", 451, 480
label = f"{line}: {good / units:.1%} yield ({good}/{units})"
print(label)`, [["label is exactly 'L3: 94.0% yield (451/480)'", "label == 'L3: 94.0% yield (451/480)'"]], ["Start with f\"...\" and put each variable in braces.", "The percentage is {good / units:.1%}."])],
    xfer: "Given 'TEMP=71.5C', extract 71.5 as a float using string methods." });

  C({ id: "py-if", m: "m01", t: "if, elif, else", goal: "branch code on conditions and read indentation correctly.", min: 7,
    pre: ["In an if / elif / else chain, how many branches run?", ["Exactly one", "All that are True", "At least two", "None"], 0, "Python checks from the top and runs the first branch whose condition is True, then skips the rest."],
    idea: "`if condition:` runs the indented block only when the condition is True.\n`elif` (else-if) is checked only if everything above was False. `else` catches whatever is left.\n**Indentation is the syntax**: the lines indented under `if` are the block. Four spaces is the convention. The colon `:` ends the condition line.",
    trace: "temp = 83\nif temp > 90:        83 > 90  False  -> skip\n    status = 'stop'\nelif temp > 80:      83 > 80  True   -> run this block, skip the rest\n    status = 'warn'\nelse:\n    status = 'ok'\nstatus -> 'warn'",
    code: `temp = 83
if temp > 90:
    status = "stop"
elif temp > 80:
    status = "warn"
else:
    status = "ok"
print(status)`,
    lines: [["if temp > 90:", "condition, then a colon; the block is the indented lines below"], ["elif temp > 80:", "checked only when the if above was False"], ["else:", "runs when nothing above matched"]],
    ex: [bug("Grades should be: A for scrap under 1%, B for under 3%, otherwise C. This code gives A or B the wrong way round for some values. Fix the logic.", `scrap_pct = 0.5
if scrap_pct < 3:
    grade = "B"
elif scrap_pct < 1:
    grade = "A"
else:
    grade = "C"
print(grade)`, `scrap_pct = 0.5
if scrap_pct < 1:
    grade = "A"
elif scrap_pct < 3:
    grade = "B"
else:
    grade = "C"
print(grade)`, [["0.5% scrap gives grade A", "grade == 'A'"]], ["Only the first True branch runs. Which condition is checked first?", "Test the strictest condition (< 1) first."]),
      code("Set action to 'inspect' when risk is 0.3 or more, 'monitor' when it is at least 0.1 but below 0.3, otherwise 'none'.", `risk = 0.12
action = ...
print(action)`, `risk = 0.12
if risk >= 0.3:
    action = "inspect"
elif risk >= 0.1:
    action = "monitor"
else:
    action = "none"
print(action)`, [["risk 0.12 gives 'monitor'", "action == 'monitor'"]], ["Use if / elif / else with the highest cut-off first.", "if risk >= 0.3: … elif risk >= 0.1: … else: …"])],
    xfer: "Write a branch that prints 'day', 'evening' or 'night' from an hour 0–23." });

  /* ---------- Python: collections, loops, functions ---------- */
  C({ id: "py-list", m: "m02", t: "Lists", goal: "create, index, change and measure a list.", min: 7,
    pre: ["x = [10, 20, 30]. What is x[1]?", ["20", "10", "30", "An error"], 0, "Positions start at 0, so x[1] is the second item."],
    idea: "A **list** is an ordered, changeable row of values in square brackets: `[71, 68, 90]`.\n`x[0]` first item, `x[-1]` last. `len(x)` length. `x.append(v)` adds to the end. `x[1] = 5` replaces an item. `v in x` asks whether v is present.\n`sum(x)`, `min(x)`, `max(x)`, `sorted(x)` work on lists of numbers.\nTwo names can point at the **same** list: `b = a` does not copy. Use `a.copy()` for a separate list.",
    trace: "readings = [71, 68, 90]\nreadings[0]            71\nreadings[-1]           90\nlen(readings)          3\nreadings.append(69)    [71, 68, 90, 69]\nreadings[1] = 70       [71, 70, 90, 69]\nsum(readings)/len(readings)   75.0\n90 in readings         True",
    code: `readings = [71, 68, 90]
readings.append(69)
readings[1] = 70
print(readings, len(readings), max(readings))
print(sum(readings) / len(readings))
a = [1, 2]
b = a            # same list, second name
b.append(3)
print(a)         # a changed too`,
    lines: [["readings.append(69)", "a method that changes the list in place"], ["b = a", "b is another name for the same list, not a copy"]],
    ex: [out("Predict the output.", `x = [4, 8, 15]
x.append(16)
x[0] = x[0] + x[-1]
print(x, len(x))`, "[20, 8, 15, 16] 4", "After append the last item is 16; x[0] becomes 4 + 16.", "x[-1] is the last item after the append."),
      code("downtimes holds minutes per stop. Compute total, longest and average (total divided by the number of stops).", `downtimes = [12, 45, 7, 30, 6]
total = ...
longest = ...
average = ...
print(total, longest, average)`, `downtimes = [12, 45, 7, 30, 6]
total = sum(downtimes)
longest = max(downtimes)
average = total / len(downtimes)
print(total, longest, average)`, [["total is 100", "total == 100"], ["longest is 45", "longest == 45"], ["average is 20.0", "average == 20"]], ["Use sum(...), max(...) and len(...)."])],
    xfer: "Make a list of five cycle times, append a sixth, and print the range (max − min)." });

  C({ id: "py-slice", m: "m02", t: "Indexing and slicing", goal: "take parts of a list with [start:stop:step].", min: 6,
    pre: ["x = [0, 1, 2, 3, 4, 5]. How many items are in x[1:4]?", ["3", "4", "2", "5"], 0, "Start is included, stop is excluded: positions 1, 2, 3."],
    idea: "`x[start:stop]` takes items from position start up to **but not including** stop. Leave a side empty for 'from the beginning' or 'to the end'.\n`x[:3]` first three · `x[-3:]` last three · `x[::2]` every second · `x[::-1]` reversed.\nA slice makes a new list; the original is unchanged. The same rules work on strings and, later, NumPy arrays and pandas.",
    trace: "x = [10, 20, 30, 40, 50, 60]\n     0   1   2   3   4   5     positions\n    -6  -5  -4  -3  -2  -1     from the end\nx[1:4]   [20, 30, 40]\nx[:2]    [10, 20]\nx[-2:]   [50, 60]\nx[::2]   [10, 30, 50]",
    code: `x = [10, 20, 30, 40, 50, 60]
print(x[1:4], x[:2], x[-2:])
print(x[::2], x[::-1])
train, test = x[:4], x[4:]      # a simple ordered split
print(train, test)`,
    lines: [["x[:4], x[4:]", "everything before position 4, and everything from 4 on: no overlap, nothing lost"]],
    ex: [num("x has 9 items. How many items does x[2:7] return?", 5, 0, "7 − 2.", "Stop minus start.", "idx"),
      code("readings is in time order. Put the last 3 readings in recent and all earlier ones in history. It must work for a list of any length.", `readings = [70, 71, 69, 74, 78, 81, 85]
history = ...
recent = ...
print(history, recent)`, `readings = [70, 71, 69, 74, 78, 81, 85]
history = readings[:-3]
recent = readings[-3:]
print(history, recent)`, [["recent is [78, 81, 85]", "recent == [78, 81, 85]"], ["history is the first four", "history == [70, 71, 69, 74]"], ["uses slicing from the end, so any length works", "history + recent == readings and len(recent) == 3"]], ["Negative positions count from the end.", "readings[-3:] and readings[:-3]"])],
    xfer: "Split a list of 10 numbers into the first 80% and the last 20% using len and a slice." });

  C({ id: "py-loop", m: "m02", t: "for loops and the accumulator pattern", goal: "repeat work over a list and build up a total, a count or a new list.", min: 8,
    pre: ["How many times does the body of `for r in [5, 9, 2]:` run?", ["3", "2", "5", "16"], 0, "Once per item. r is 5, then 9, then 2."],
    idea: "`for item in collection:` runs the indented block once per item, with `item` set to each in turn.\n`range(n)` gives 0, 1, …, n−1 when you need to count.\n**Accumulator pattern**: set a variable before the loop, update it inside. Start a total at 0, a count at 0, a list at `[]`.\n`enumerate(x)` gives (position, item) pairs.",
    trace: "readings = [71, 68, 90]\ntotal = 0\nloop 1: r = 71   total = 0 + 71   = 71\nloop 2: r = 68   total = 71 + 68  = 139\nloop 3: r = 90   total = 139 + 90 = 229\nafter the loop: total = 229",
    code: `readings = [71, 68, 90, 69, 74]
total = 0
high = []
for r in readings:
    total = total + r
    if r > 70:
        high.append(r)
print(total, high)
for i, r in enumerate(readings):
    if r == max(readings):
        print("peak at position", i)`,
    lines: [["total = 0", "the accumulator starts before the loop"], ["for r in readings:", "r takes each value in turn; the indented lines are the body"], ["enumerate(readings)", "gives position and value together"]],
    ex: [out("Predict the output.", `count = 0
for d in [12, 45, 7, 30]:
    if d >= 30:
        count = count + 1
print(count)`, "2", "45 and 30 pass the test.", "Check each item against d >= 30."),
      code("Without using sum(), loop over scrap and build total_scrap. Also build bad_lots: the positions (0, 1, 2 …) where scrap is above 20.", `scrap = [12, 30, 9, 26, 5]
total_scrap = 0
bad_lots = []
# your loop here

print(total_scrap, bad_lots)`, `scrap = [12, 30, 9, 26, 5]
total_scrap = 0
bad_lots = []
for i, s in enumerate(scrap):
    total_scrap = total_scrap + s
    if s > 20:
        bad_lots.append(i)
print(total_scrap, bad_lots)`, [["total_scrap is 82", "total_scrap == 82"], ["bad_lots is [1, 3]", "bad_lots == [1, 3]"]], ["Use for i, s in enumerate(scrap):", "Inside: add s to the total; if s > 20, append i."])],
    xfer: "Loop over a list of temperatures and print the first position where the reading exceeds 80." });

  C({ id: "py-while", m: "m02", t: "while loops, break and continue", goal: "loop until a condition changes and avoid infinite loops.", min: 6,
    pre: ["What makes a while loop stop?", ["Its condition becomes False (or a break runs)", "It runs 100 times", "It reaches the last list item", "Nothing; it must be cancelled"], 0, "The condition is rechecked before every pass. Something in the body must eventually make it False."],
    idea: "`while condition:` repeats as long as the condition is True. Use it when you do not know the number of passes in advance.\n`break` leaves the loop at once. `continue` skips to the next pass.\nIf nothing in the body changes the condition, the loop never ends. In this studio a run is stopped after 30 seconds.",
    trace: "stock = 50, demand = 18 per day\nday 0: stock 50 >= 18 -> ship, stock 32, days 1\nday 1: stock 32 >= 18 -> ship, stock 14, days 2\nday 2: stock 14 >= 18 False -> loop ends\ndays of cover = 2",
    code: `stock, demand = 50, 18
days = 0
while stock >= demand:
    stock = stock - demand
    days = days + 1
print(days, stock)
for r in [70, 71, 95, 72]:
    if r > 90:
        print("stop: reading", r)
        break`,
    lines: [["while stock >= demand:", "checked before every pass"], ["stock = stock - demand", "this line is what eventually ends the loop"], ["break", "leave the nearest loop immediately"]],
    ex: [bug("This should count how many times 1000 can be halved before it drops below 10, but it never ends. Fix it.", `x = 1000
steps = 0
while x >= 10:
    steps = steps + 1
print(steps)`, `x = 1000
steps = 0
while x >= 10:
    x = x / 2
    steps = steps + 1
print(steps)`, [["steps is 7", "steps == 7"]], ["Does anything inside the loop change x?", "Add x = x / 2 inside the loop."]),
      mc("What does `continue` do inside a loop?", ["Skips the rest of this pass and starts the next one", "Ends the loop", "Ends the program", "Repeats the same pass"], 0, "break ends the loop; continue only skips ahead.", "Compare with break.")],
    xfer: "A tool wears 0.8% per job. Count the jobs until remaining life (starting at 100%) falls below 20%." });

  C({ id: "py-tupset", m: "m02", t: "Tuples and sets", goal: "use a tuple for a fixed group and a set for unique values.", min: 6,
    pre: ["You have a list of operator names with repeats and want each name once. Which tool fits?", ["set(names)", "tuple(names)", "names[::2]", "len(names)"], 0, "A set keeps each value once."],
    idea: "A **tuple** `(30000, 24)` is like a list that cannot be changed. Functions often return several values as a tuple, and you can unpack it: `rows, cols = shape`.\nA **set** `{'Ana', 'Ben'}` holds unique values with no order. `set(list)` removes duplicates; `a & b` is what both share; `a - b` is what only a has; `x in s` is fast.",
    trace: "shape = (30000, 24)\nrows, cols = shape           rows 30000, cols 24\n\nops = ['Ana', 'Ben', 'Ana', 'Cy']\nset(ops)                     {'Ana', 'Ben', 'Cy'}     3 unique\ntrain = {'A', 'B', 'C'};  test = {'C', 'D'}\ntrain & test                 {'C'}      machines in both: a leak check",
    code: `shape = (30000, 24)
rows, cols = shape
print(rows, cols)
ops = ["Ana", "Ben", "Ana", "Cy"]
print(len(ops), len(set(ops)), sorted(set(ops)))
train, test = {"A", "B", "C"}, {"C", "D"}
print(train & test, test - train)`,
    lines: [["rows, cols = shape", "unpacking: one name per item"], ["train & test", "intersection: items in both sets"]],
    ex: [code("train_machines and test_machines are lists of machine IDs. Set overlap to the set of IDs that appear in both, and n_unique to the number of distinct IDs overall.", `train_machines = ["M1", "M2", "M3", "M2", "M4"]
test_machines = ["M4", "M5", "M1", "M5"]
overlap = ...
n_unique = ...
print(overlap, n_unique)`, `train_machines = ["M1", "M2", "M3", "M2", "M4"]
test_machines = ["M4", "M5", "M1", "M5"]
overlap = set(train_machines) & set(test_machines)
n_unique = len(set(train_machines) | set(test_machines))
print(overlap, n_unique)`, [["overlap is {'M1', 'M4'}", "overlap == {'M1', 'M4'}"], ["n_unique is 5", "n_unique == 5"]], ["Turn each list into a set first.", "& gives the intersection, | the union."]),
      mc("t = (1, 2, 3). What happens on t[0] = 9?", ["TypeError: tuples cannot be changed", "t becomes (9, 2, 3)", "Nothing", "t becomes [9, 2, 3]"], 0, "Tuples are immutable. Use a list when values must change.", "Tuples are fixed.")],
    xfer: "Given two lists of part numbers, print those ordered this month but not last month." });

  C({ id: "py-dict", m: "m02", t: "Dictionaries", goal: "store and look up values by key, and count with a dictionary.", min: 8,
    pre: ["d = {'L1': 12, 'L2': 30}. What is d['L2']?", ["30", "12", "'L2'", "1"], 0, "A dictionary looks values up by key, not by position."],
    idea: "A **dictionary** maps **keys** to **values**: `{'L1': 12, 'L2': 30}`.\n`d[key]` reads (KeyError if missing); `d[key] = v` adds or replaces; `d.get(key, default)` reads safely; `key in d` tests.\nLoop with `for key, value in d.items():`.\n**Counting pattern**: `counts[k] = counts.get(k, 0) + 1`.\nDictionaries are how Python holds settings, results and parameter grids.",
    trace: "counts = {}\nshift 'day'   -> counts.get('day', 0) is 0   -> counts = {'day': 1}\nshift 'night' -> counts.get('night', 0) is 0 -> {'day': 1, 'night': 1}\nshift 'day'   -> counts.get('day', 0) is 1   -> {'day': 2, 'night': 1}",
    code: `scrap = {"L1": 12, "L2": 30}
scrap["L3"] = 9
print(scrap["L2"], scrap.get("L9", 0), "L1" in scrap)
for line, n in scrap.items():
    print(line, n)
counts = {}
for shift in ["day", "night", "day", "day"]:
    counts[shift] = counts.get(shift, 0) + 1
print(counts)`,
    lines: [["scrap.get(\"L9\", 0)", "value for the key, or 0 when the key is missing"], ["for line, n in scrap.items():", "loop over key–value pairs"], ["counts.get(shift, 0) + 1", "current count (0 the first time) plus one"]],
    ex: [code("stops is a list of (reason, minutes) pairs. Build minutes_by_reason: a dictionary with the total minutes for each reason.", `stops = [("jam", 12), ("changeover", 45), ("jam", 7), ("no material", 30), ("jam", 6)]
minutes_by_reason = {}
# your loop here

print(minutes_by_reason)`, `stops = [("jam", 12), ("changeover", 45), ("jam", 7), ("no material", 30), ("jam", 6)]
minutes_by_reason = {}
for reason, minutes in stops:
    minutes_by_reason[reason] = minutes_by_reason.get(reason, 0) + minutes
print(minutes_by_reason)`, [["jam totals 25", "minutes_by_reason.get('jam') == 25"], ["three reasons", "len(minutes_by_reason) == 3"], ["changeover totals 45", "minutes_by_reason['changeover'] == 45"]], ["Unpack each pair: for reason, minutes in stops:", "Use .get(reason, 0) + minutes."]),
      out("Predict the output.", `d = {"a": 1}
d["b"] = d["a"] + 1
d["a"] = 10
print(d, len(d))`, "{'a': 10, 'b': 2} 2", "b was computed from the old a; then a was replaced.", "Keys are unique; assigning again replaces the value.")],
    xfer: "From a list of defect codes, build a dictionary of counts and print the most frequent code." });

  C({ id: "py-comp", m: "m02", t: "List comprehensions", goal: "transform and filter a list in one readable line.", min: 6,
    pre: ["What does [r * 2 for r in [1, 2, 3]] produce?", ["[2, 4, 6]", "[1, 2, 3, 1, 2, 3]", "12", "[[2], [4], [6]]"], 0, "It builds a new list by applying r * 2 to each item."],
    idea: "A **comprehension** is a loop that builds a list, written inside the brackets:\n`[expression for item in collection if condition]`\nRead it right to left: take each item, keep it if the condition holds, compute the expression.\nIt replaces the 'empty list, loop, append' pattern. Use a normal loop when the body needs several steps.",
    trace: "temps_f = [158, 176, 194]\n[(t - 32) * 5 / 9 for t in temps_f]\n   t = 158 -> 70.0\n   t = 176 -> 80.0\n   t = 194 -> 90.0\nresult [70.0, 80.0, 90.0]\n\n[t for t in temps_f if t > 160]   -> [176, 194]",
    code: `temps_f = [158, 176, 194]
temps_c = [(t - 32) * 5 / 9 for t in temps_f]
hot = [t for t in temps_c if t > 75]
print(temps_c, hot)
names = ["  l1 ", "L2", " l3"]
print([n.strip().upper() for n in names])`,
    lines: [["[expr for t in temps_f]", "new list: expr computed for every t"], ["... if t > 75]", "keep only items that pass the test"]],
    ex: [code("Using one comprehension each: rates = scrap divided by 500 for every lot; flagged = the scrap values above 20.", `scrap = [12, 30, 9, 26, 5]
rates = ...
flagged = ...
print(rates, flagged)`, `scrap = [12, 30, 9, 26, 5]
rates = [s / 500 for s in scrap]
flagged = [s for s in scrap if s > 20]
print(rates, flagged)`, [["rates has five values starting 0.024", "len(rates) == 5 and abs(rates[0] - 0.024) < 1e-9"], ["flagged is [30, 26]", "flagged == [30, 26]"]], ["[s / 500 for s in scrap]", "[s for s in scrap if s > 20]"]),
      out("Predict the output.", `print([x * x for x in range(5) if x % 2 == 0])`, "[0, 4, 16]", "range(5) is 0–4; the even ones are 0, 2, 4.", "range(5) starts at 0.")],
    xfer: "Turn a list of 'L1:12' strings into a list of integers using split inside a comprehension." });

  C({ id: "py-func", m: "m02", t: "Functions", goal: "define a function with parameters, a default and a return value, and call it.", min: 9,
    pre: ["A function computes a value and prints it but has no return. What does result = f(3) store?", ["None", "The printed value", "3", "An error"], 0, "print shows a value to a person. return hands a value back to the code that called. Without return, a function gives None."],
    idea: "A **function** is a named, reusable recipe: inputs in, one result out.\n`def name(param1, param2=default):` starts it; the indented body does the work; `return value` hands the result back and ends the function.\n**Call** it with `name(arg1, arg2)`. Arguments can be given by position or by name (`limit=80`).\nWrite a function whenever you would copy and paste code. Give it a name that says what it returns.",
    trace: "def scrap_rate(scrapped, total):\n    return scrapped / total\n\nscrap_rate(12, 500)\n   scrapped = 12, total = 500\n   return 12 / 500 -> 0.024\nthe call is replaced by 0.024, so  x = scrap_rate(12, 500)  stores 0.024",
    code: `def scrap_rate(scrapped, total):
    """Share of units scrapped."""
    return scrapped / total

def over_limit(values, limit=70):
    return [v for v in values if v > limit]

print(scrap_rate(12, 500))
print(over_limit([71, 68, 90]), over_limit([71, 68, 90], limit=80))`,
    lines: [["def scrap_rate(scrapped, total):", "define a function with two parameters"], ["return scrapped / total", "hand the result back to the caller"], ["limit=70", "a default: used when the caller does not give limit"]],
    ex: [code("Write oee(availability, performance, quality) that returns the product of the three. It will be tested with other numbers.", `def oee(availability, performance, quality):
    ...

print(oee(0.9, 0.95, 0.98))`, `def oee(availability, performance, quality):
    return availability * performance * quality

print(oee(0.9, 0.95, 0.98))`, [["oee(0.9, 0.95, 0.98) is about 0.8379", "abs(oee(0.9, 0.95, 0.98) - 0.8379) < 1e-9"], ["oee(1, 0.5, 0.5) is 0.25", "oee(1, 0.5, 0.5) == 0.25"], ["it returns a number, not None", "oee(1, 1, 1) is not None"]], ["Multiply the three parameters.", "Do not forget the word return."]),
      bug("first_pass_yield should return good / total, but every call gives None. Fix it.", `def first_pass_yield(good, total):
    result = good / total
    print(result)

y = first_pass_yield(451, 480)
print("stored:", y)`, `def first_pass_yield(good, total):
    result = good / total
    return result

y = first_pass_yield(451, 480)
print("stored:", y)`, [["y is about 0.9396", "abs(y - 451/480) < 1e-9"], ["works for other inputs", "first_pass_yield(1, 4) == 0.25"]], ["print shows; it does not hand a value back.", "Replace print(result) with return result."])],
    xfer: "Write takt_time(available_seconds, demand_units) and call it for a 7.5-hour shift and 900 units." });

  C({ id: "py-scope", m: "m02", t: "Scope: where a name lives", goal: "explain local and global names and why functions should take inputs and return outputs.", min: 6,
    pre: ["A variable created inside a function is visible:", ["only inside that function", "everywhere in the file", "only before the function", "in all other functions"], 0, "Names made inside a function are local. They vanish when the function returns."],
    idea: "Names created inside a function are **local**: they exist only during that call. Names created at the top level are **global**.\nA function can read a global name, but relying on that makes it fragile: its result changes when some far-away line changes.\nRule: everything a function needs comes in through its **parameters**; everything it produces goes out through **return**.",
    trace: "limit = 70                       global\ndef count_high(values, limit):   'limit' here is a parameter: local\n    n = 0                        local\n    for v in values: ...\n    return n\ncount_high([71, 90], 80) -> 1   (uses limit = 80, not the global 70)\nprint(n)  -> NameError: n is local to the function",
    code: `limit = 70
def count_high(values, limit):
    n = 0
    for v in values:
        if v > limit:
            n = n + 1
    return n

print(count_high([71, 90, 65], limit), count_high([71, 90, 65], 80))
print(limit)        # the global is untouched`,
    lines: [["def count_high(values, limit):", "limit here is a parameter; it hides the global with the same name"], ["n = 0", "local: exists only while the function runs"]],
    ex: [bug("total_downtime should work for ANY list passed in, but it ignores its argument and always uses the global list. Fix it.", `stops = [12, 45, 7]
def total_downtime(values):
    total = 0
    for s in stops:
        total = total + s
    return total

print(total_downtime([1, 2, 3]))`, `stops = [12, 45, 7]
def total_downtime(values):
    total = 0
    for s in values:
        total = total + s
    return total

print(total_downtime([1, 2, 3]))`, [["total_downtime([1, 2, 3]) is 6", "total_downtime([1, 2, 3]) == 6"], ["total_downtime([]) is 0", "total_downtime([]) == 0"]], ["Which list does the loop walk over?", "Loop over the parameter values, not the global stops."]),
      out("Predict the output.", `x = 5
def f(x):
    x = x + 1
    return x
y = f(x)
print(x, y)`, "5 6", "Inside f, x is a separate local name. The global x stays 5.", "The function works on its own copy of the name.")],
    xfer: "Rewrite any script of yours so that no function reads a global variable." });

  C({ id: "py-except", m: "m02", t: "Errors and exceptions", goal: "read an error message, handle an expected failure with try / except, and raise your own.", min: 7,
    pre: ["float('n/a') raises which error?", ["ValueError", "TypeError", "NameError", "KeyError"], 0, "The type (str) is acceptable to float(), but this particular value cannot be converted: ValueError."],
    idea: "When Python cannot continue it **raises an exception** and stops. The last line of the message names the type and the reason; read that line first.\nCommon types: `NameError` (unknown name), `TypeError` (wrong kind of value), `ValueError` (right kind, bad value), `KeyError` (missing dict key), `IndexError` (position out of range), `ZeroDivisionError`.\n`try:` … `except ValueError:` runs the fallback only for that error. Catch the specific type you expect; a bare `except:` hides typos.\n`raise ValueError('message')` signals a problem to whoever called your function.",
    trace: "readings = ['71.5', 'n/a', '69']\n'71.5' -> float ok  -> 71.5\n'n/a'  -> float raises ValueError -> except branch -> skip, count 1 bad\n'69'   -> float ok  -> 69.0\nclean = [71.5, 69.0], bad = 1",
    code: `raw = ["71.5", "n/a", "69"]
clean, bad = [], 0
for r in raw:
    try:
        clean.append(float(r))
    except ValueError:
        bad = bad + 1
print(clean, bad)

def scrap_rate(scrapped, total):
    if total <= 0:
        raise ValueError("total must be positive")
    return scrapped / total`,
    lines: [["try:", "run the risky line"], ["except ValueError:", "only if a ValueError happens, run this block instead of crashing"], ["raise ValueError(\"...\")", "stop and report a problem on purpose"]],
    ex: [code("Write safe_rate(scrapped, total): return scrapped / total, but return None when total is 0 (use try / except ZeroDivisionError).", `def safe_rate(scrapped, total):
    ...

print(safe_rate(5, 100), safe_rate(5, 0))`, `def safe_rate(scrapped, total):
    try:
        return scrapped / total
    except ZeroDivisionError:
        return None

print(safe_rate(5, 100), safe_rate(5, 0))`, [["safe_rate(5, 100) is 0.05", "safe_rate(5, 100) == 0.05"], ["safe_rate(5, 0) is None, with no crash", "safe_rate(5, 0) is None"]], ["Put the division inside try:.", "except ZeroDivisionError: return None"]),
      mat("Match each line to the error it raises.", [["print(total) before total exists", "NameError"], ["'7' + 2", "TypeError"], ["[1, 2][5]", "IndexError"], ["{'a': 1}['b']", "KeyError"]], "The error type tells you what kind of mistake to look for.")],
    xfer: "Write parse_reading(text) that returns a float or None, and test it on '71.5', '' and 'n/a'." });

  C({ id: "py-class", m: "m02", t: "Objects, methods and a first class", goal: "explain what model.fit(X) means and write a small class.", min: 8,
    pre: ["In scaler.fit(X), what is fit?", ["A method: a function that belongs to the object scaler", "A variable", "A module", "A keyword"], 0, "object.method(args) calls a function attached to that object, which can use and change the object's stored data."],
    idea: "An **object** bundles data with the functions that work on it. A **class** is the blueprint; calling it makes an object (an instance).\n`obj.attribute` reads stored data (no brackets). `obj.method(...)` calls a function attached to the object (brackets).\nInside a class, `__init__` sets up a new object and `self` is the object itself.\nscikit-learn follows this pattern: `fit` learns and stores values on the object (names ending in `_`), then `transform` or `predict` uses them.",
    trace: "s = MeanScaler()          new object, s.mean_ is None\ns.fit([10, 20, 30])       stores s.mean_ = 20\ns.transform([10, 25])     uses the stored 20 -> [-10, 5]\n\nthe mean came from the fit data; transform only reuses it",
    code: `class MeanScaler:
    def __init__(self):
        self.mean_ = None                 # nothing learned yet
    def fit(self, values):
        self.mean_ = sum(values) / len(values)
        return self
    def transform(self, values):
        return [v - self.mean_ for v in values]

s = MeanScaler().fit([10, 20, 30])
print(s.mean_, s.transform([10, 25]))`,
    lines: [["class MeanScaler:", "the blueprint"], ["def __init__(self):", "runs when an object is created"], ["self.mean_ = ...", "store data on this object"], ["return self", "lets you chain: MeanScaler().fit(...)"]],
    ex: [code("Complete Counter: add(item) counts an item, and most_common() returns the item counted most often.", `class Counter:
    def __init__(self):
        self.counts = {}
    def add(self, item):
        ...
    def most_common(self):
        ...

c = Counter()
for code in ["jam", "leak", "jam"]:
    c.add(code)
print(c.most_common())`, `class Counter:
    def __init__(self):
        self.counts = {}
    def add(self, item):
        self.counts[item] = self.counts.get(item, 0) + 1
    def most_common(self):
        return max(self.counts, key=self.counts.get)

c = Counter()
for code in ["jam", "leak", "jam"]:
    c.add(code)
print(c.most_common())`, [["most common is 'jam'", "c.most_common() == 'jam'"], ["a fresh Counter works on other data", "(lambda k: (k.add('x'), k.add('y'), k.add('y'), k.most_common())[-1])(Counter()) == 'y'"]], ["add: self.counts[item] = self.counts.get(item, 0) + 1", "most_common: max(self.counts, key=self.counts.get)"]),
      mc("Why must a scaler's fit be called on training data only?", ["fit stores statistics on the object; test rows must not influence them", "fit is slow", "transform cannot run twice", "Classes cannot hold test data"], 0, "Whatever fit stores is 'learned'. Learning from test rows is leakage.", "What does fit keep on the object?")],
    xfer: "Add a fit_transform method to MeanScaler and use it." });

  /* ---------- Python: working practice ---------- */
  C({ id: "py-import", m: "m03", t: "Modules and imports", goal: "import a module three ways and find what a name belongs to.", min: 6,
    pre: ["After `import math`, how do you call the square root function?", ["math.sqrt(16)", "sqrt(16)", "math(sqrt, 16)", "import sqrt(16)"], 0, "A plain import gives you the module name; its contents are reached with a dot."],
    idea: "A **module** is a file of ready-made code. `import math` loads it; use `math.sqrt`.\n`import numpy as np` loads it under a short nickname.\n`from statistics import mean, median` takes single names out so you can use them directly.\nThree layers: **built-ins** need no import (`len`, `sum`); the **standard library** ships with Python (`math`, `json`, `statistics`); **third-party** packages must be installed first (`numpy`, `pandas`, `sklearn`).",
    code: `import math
import statistics as st
from statistics import median

cycle = [12, 15, 14, 13, 90]
print(math.sqrt(16), math.pi)
print(st.mean(cycle), median(cycle))`,
    lines: [["import statistics as st", "load the module under the nickname st"], ["from statistics import median", "take one name out of the module"], ["math.pi", "an attribute: no brackets"]],
    ex: [code("Import what you need from the statistics module, then set center to the median of times and spread to their standard deviation (statistics.stdev).", `times = [12, 15, 14, 13, 16, 15]
center = ...
spread = ...
print(center, spread)`, `import statistics
times = [12, 15, 14, 13, 16, 15]
center = statistics.median(times)
spread = statistics.stdev(times)
print(center, spread)`, [["center is 14.5", "center == 14.5"], ["spread is about 1.47", "abs(spread - 1.4719601443879744) < 1e-6"]], ["import statistics", "statistics.median(times), statistics.stdev(times)"]),
      mat("Which layer does each belong to?", [["len", "built-in, no import"], ["json", "standard library"], ["pandas", "third-party, must be installed"], ["math", "standard library "]], "Knowing the layer tells you whether a ModuleNotFoundError means 'install it' or 'typo'.")],
    xfer: "Find out what `from sklearn.model_selection import train_test_split` gives you by reading its help text in a notebook." });

  C({ id: "py-files", m: "m03", t: "Reading data from text: CSV and JSON", goal: "parse CSV lines and JSON text into Python values.", min: 8,
    pre: ["A CSV line is '101,L1,12'. After line.split(','), what type is the last piece?", ["str ('12')", "int (12)", "float", "list"], 0, "Everything read from a text file is text until you convert it."],
    idea: "Data arrives as text. **CSV** (comma-separated values) is one row per line, the first line usually column names. **JSON** is nested dictionaries and lists written as text, which is what web APIs return.\n`csv.DictReader(file)` gives one dictionary per row. `json.loads(text)` turns JSON text into dicts and lists.\n`io.StringIO(text)` lets you treat a string as a file, which is how these exercises supply data. On disk you would write `open(path)` and build paths with `pathlib.Path`.",
    trace: "text:  lot,line,scrap\n       101,L1,12\n       102,L2,30\nDictReader -> {'lot': '101', 'line': 'L1', 'scrap': '12'}     all values are str\n              {'lot': '102', 'line': 'L2', 'scrap': '30'}\nint(row['scrap']) -> 12",
    code: `import csv, io, json

text = """lot,line,scrap
101,L1,12
102,L2,30"""
rows = list(csv.DictReader(io.StringIO(text)))
print(rows[0], len(rows))
print(sum(int(r["scrap"]) for r in rows))

api = '{"machine": "A7", "readings": [71.2, 68.4]}'
data = json.loads(api)
print(data["machine"], max(data["readings"]))`,
    lines: [["io.StringIO(text)", "wrap a string so it can be read like a file"], ["csv.DictReader(...)", "each row becomes a dict keyed by the header names"], ["json.loads(api)", "JSON text → Python dict"]],
    ex: [code("Parse the CSV text and set total_units to the sum of the units column and lines to the sorted list of distinct line names.", `import csv, io
text = """lot,line,units
1,L2,500
2,L1,480
3,L2,510"""
total_units = ...
lines = ...
print(total_units, lines)`, `import csv, io
text = """lot,line,units
1,L2,500
2,L1,480
3,L2,510"""
rows = list(csv.DictReader(io.StringIO(text)))
total_units = sum(int(r["units"]) for r in rows)
lines = sorted(set(r["line"] for r in rows))
print(total_units, lines)`, [["total_units is 1490", "total_units == 1490"], ["lines is ['L1', 'L2']", "lines == ['L1', 'L2']"]], ["rows = list(csv.DictReader(io.StringIO(text)))", "Convert units with int(...) before summing; use set for distinct lines."]),
      mc("Which format keeps column types and compresses well for large tables?", ["Parquet", "CSV", "JSON", "TXT"], 0, "Parquet is a typed, columnar file format. CSV and JSON store everything as text.", "Which one is not plain text?")],
    xfer: "Write a JSON string describing one machine with a list of three readings and compute their mean after json.loads." });

  C({ id: "py-debug", m: "m03", t: "Debugging: read the traceback", goal: "locate a bug from an error message and fix it systematically.", min: 8,
    pre: ["Which line of a traceback do you read first?", ["The last line: error type and message", "The first line", "The longest line", "None; rerun the code"], 0, "The last line says what went wrong. The lines above say where, ending with your own code."],
    idea: "A method that works every time:\n1 Read the **last line**: error type and message.\n2 Find the **line number** in your code.\n3 Print the values and types involved just before that line.\n4 Form one guess, change one thing, run again.\nWhen there is no error but the answer is wrong, print intermediate values and compare with a hand calculation on a tiny input.",
    trace: "Traceback (most recent call last):\n  File \"<your code>\", line 4, in <module>\n    rate = scrap / units\nTypeError: unsupported operand type(s) for /: 'str' and 'int'\n\nlast line -> a str is being divided by an int\nline 4    -> scrap or units is text\nfix       -> convert with int(...) where the value is read",
    code: `row = {"units": "500", "scrap": "12"}     # values arrive as text
units = int(row["units"])
scrap = int(row["scrap"])
print(type(units), type(scrap))            # check before computing
print(scrap / units)`,
    lines: [["print(type(units), type(scrap))", "the cheapest debugging tool: look at what you actually have"]],
    ex: [bug("This should print the average of the numeric readings (71.0). It has two bugs. Fix both.", `readings = ["70", "72", "71"]
total = 0
for r in readings:
    total = total + r
average = total / len(reading)
print(average)`, `readings = ["70", "72", "71"]
total = 0
for r in readings:
    total = total + float(r)
average = total / len(readings)
print(average)`, [["average is 71.0", "average == 71.0"]], ["Run it and read the last line of the error.", "The readings are text: convert with float(r).", "After that fix, a NameError appears: check the spelling of the list's name."]),
      bug("mean_above should return the mean of the values above the limit. It runs without error but returns the wrong number. Find the logic bug.", `def mean_above(values, limit):
    kept = [v for v in values if v > limit]
    return sum(kept) / len(values)

print(mean_above([10, 20, 30, 40], 15))`, `def mean_above(values, limit):
    kept = [v for v in values if v > limit]
    return sum(kept) / len(kept)

print(mean_above([10, 20, 30, 40], 15))`, [["mean_above([10, 20, 30, 40], 15) is 30", "mean_above([10, 20, 30, 40], 15) == 30"], ["mean_above([1, 9], 5) is 9", "mean_above([1, 9], 5) == 9"]], ["Work it by hand: which values are kept, and how many are there?", "Divide by the number of kept values."])],
    xfer: "Take a script that fails, and write down the four steps you used to fix it." });

  C({ id: "py-test", m: "m03", t: "assert and small tests", goal: "write checks that fail loudly when code is wrong.", min: 7,
    pre: ["What does `assert 2 + 2 == 5` do?", ["Raises AssertionError", "Prints False", "Nothing", "Returns None quietly"], 0, "assert stops the program when its condition is False. When True, it does nothing."],
    idea: "`assert condition, 'message'` is a tripwire: silent when the condition holds, an error when it does not.\nA **test** is a function that calls your code with known inputs and asserts the known answers. Test ordinary cases, edge cases (empty, zero) and error cases.\nFloats are not exact: compare with a tolerance, `abs(a - b) < 1e-9` or `math.isclose(a, b)`.\nEvery practice step in this studio is graded by tests like these.",
    code: `import math

def scrap_rate(scrapped, total):
    if total <= 0:
        raise ValueError("total must be positive")
    return scrapped / total

def test_scrap_rate():
    assert scrap_rate(0, 10) == 0
    assert math.isclose(scrap_rate(3, 120), 0.025)
    try:
        scrap_rate(1, 0)
        assert False, "expected ValueError"
    except ValueError:
        pass

test_scrap_rate()
print("all tests passed")
print(0.1 + 0.2 == 0.3, math.isclose(0.1 + 0.2, 0.3))`,
    lines: [["assert cond, \"message\"", "fail with the message when cond is False"], ["math.isclose(a, b)", "compare floats with a tolerance"], ["def test_...():", "tools such as pytest find and run functions named this way"]],
    ex: [code("percent_change(old, new) is given. Write test_percent_change() with at least three asserts: a rise (100 → 110 is 10.0), a fall (200 → 150 is −25.0) and no change. The checks call your test against a correct and a broken version of the function.", `def percent_change(old, new):
    return (new - old) / old * 100

def test_percent_change():
    ...

test_percent_change()
print("tests ran")`, `def percent_change(old, new):
    return (new - old) / old * 100

def test_percent_change():
    assert abs(percent_change(100, 110) - 10.0) < 1e-9
    assert abs(percent_change(200, 150) + 25.0) < 1e-9
    assert percent_change(50, 50) == 0

test_percent_change()
print("tests ran")`, [["your test passes on the correct function", "test_percent_change() is None"], ["it has at least three asserts", "_src.count('assert ') >= 3"], ["your test catches a broken version (one that forgets × 100)", "globals().update(percent_change=lambda o, n: (n - o) / o) or _fails(test_percent_change)"]], ["assert abs(percent_change(100, 110) - 10.0) < 1e-9", "Add one assert per case."]),
      mc("Why is `assert 0.1 + 0.2 == 0.3` a bad test?", ["Floating-point sums are not exact; compare with a tolerance", "assert cannot compare numbers", "0.3 is not a float", "It always passes"], 0, "0.1 + 0.2 is 0.30000000000000004. Use math.isclose.", "Print 0.1 + 0.2.")],
    xfer: "Write three asserts for a function of your own, including one edge case." });

  C({ id: "py-style", m: "m03", t: "Readable code", goal: "rewrite code so that names, constants and structure explain themselves.", min: 6,
    pre: ["Which name is best for the number of scrapped units?", ["scrap_count", "x", "data2", "sc"], 0, "A name should say what the value is. Code is read far more often than it is written."],
    idea: "Readable code is debugging you do not have to do later.\n**Names** say what a value is (`scrap_rate`, not `r`). **Constants** get a name in capitals instead of a bare number (`LIMIT_C = 80`). **Functions** do one thing and are named for what they return. **Comments** say why, not what.\nNo duplicated blocks: if you copy and paste, make a function.",
    trace: "before:  if t > 80 and p < 3.5: a = 1\n\nafter:   MAX_TEMP_C = 80\n         MIN_PRESSURE_BAR = 3.5\n         overheated = temp_c > MAX_TEMP_C\n         low_pressure = pressure_bar < MIN_PRESSURE_BAR\n         alarm = overheated and low_pressure",
    code: `MAX_TEMP_C = 80
MIN_PRESSURE_BAR = 3.5

def needs_alarm(temp_c, pressure_bar):
    """True when the press is both overheated and under-pressured."""
    overheated = temp_c > MAX_TEMP_C
    low_pressure = pressure_bar < MIN_PRESSURE_BAR
    return overheated and low_pressure

print(needs_alarm(85, 3.2), needs_alarm(85, 4.0))`,
    lines: [["MAX_TEMP_C = 80", "a named constant: change it in one place"], ["\"\"\"...\"\"\"", "a docstring: shown by help()"]],
    ex: [code("Refactor: the same calculation is pasted three times. Write yield_pct(good, total) that returns the percentage rounded to 1 decimal, then use it to build the list yields for the three lines.", `l1 = round(451 / 480 * 100, 1)
l2 = round(505 / 520 * 100, 1)
l3 = round(300 / 400 * 100, 1)
yields = [l1, l2, l3]
print(yields)`, `def yield_pct(good, total):
    return round(good / total * 100, 1)

pairs = [(451, 480), (505, 520), (300, 400)]
yields = [yield_pct(g, t) for g, t in pairs]
print(yields)`, [["yields is [94.0, 97.1, 75.0]", "yields == [94.0, 97.1, 75.0]"], ["a function yield_pct exists and works on new numbers", "yield_pct(1, 3) == 33.3"]], ["def yield_pct(good, total): return round(good / total * 100, 1)", "Call it once per line."]),
      mc("Which comment is most useful?", ["# 80 °C is the supplier's stated limit for this seal", "# set limit to 80", "# this is a variable", "# code below"], 0, "Good comments record why, which the code cannot say.", "Which one tells you something the code does not?")],
    xfer: "Rename every one-letter variable in an old script of yours and extract one repeated block into a function." });

  C({ id: "py-env", m: "m03", t: "Kernels, environments and run order", goal: "explain hidden notebook state and keep results reproducible.", min: 6,
    pre: ["You delete a cell that defined df, yet later cells still work. Why?", ["The kernel still holds df in memory", "Notebooks save variables in the file", "pandas recreated it", "Deleted cells still run"], 0, "Variables live in the running kernel, not in the notebook file. Restart, and they are gone."],
    idea: "The **kernel** is the running Python process that remembers every variable. Cells are instructions you send it, in whatever order you click.\nSo a notebook can show results that its current cells could not reproduce. The cure: **Restart and Run All** before trusting or sharing anything.\nAn **environment** is the set of installed packages and their versions. Record it (`pip freeze > requirements.txt`) with your results, because numbers can change between versions.\nFix **random seeds** so that splits and models repeat.",
    trace: "cell 1:  df = load()            run once\ncell 2:  df = df[df.age > 30]   run twice by accident? no change. But:\ncell 3:  df['x'] = df['x'] * 2  run twice -> x is now 4 times the original\n\nthe notebook file shows cell 3 once; the kernel's df says otherwise\nRestart and Run All: every cell exactly once, top to bottom -> the state matches the file",
    ex: [ord("Put the steps for a reproducible result in order.", ["Create an environment and install packages", "Record package versions", "Set random seeds in the code", "Restart the kernel and Run All", "Save the notebook with its outputs"], "A result you cannot regenerate from a clean start is not yet a result."),
      mc("A colleague gets a different train/test split from the same notebook. The most likely cause:", ["No fixed random_state", "A different monitor", "pandas is broken", "The file is too large"], 0, "Without a seed, each run draws a different random split.", "What controls randomness?"),
      out("In a fresh Python session, what does this print?", `import random
random.seed(42)
a = random.random()
random.seed(42)
b = random.random()
print(a == b)`, "True", "The same seed restarts the same sequence of 'random' numbers.", "A seed makes randomness repeatable.")],
    xfer: "Open your credit-default notebook in Colab, choose Restart and Run All, and note the first cell whose output changes or fails." });
})();
