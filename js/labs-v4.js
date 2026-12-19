/* V4 labs: sampling and the CLT, gradient descent, tree splits, confusion-matrix cost, SQL joins, missing data.
   Each lab computes every number from its controls on small seeded data, and opens with a graded "predict first"
   question (rendered by labBox in js/app.js). */
"use strict";
(function () {
  const D = (typeof window !== "undefined" ? window : globalThis).MLDATA, h = (...a) => D.h(...a);
  const { lab, slider, select, canvas, ticks, out, css, rng, gauss, f, dot, mean, sd, W } = D.labKit;
  const line = (x, pts, col, w, dash) => { x.save(); x.strokeStyle = col; x.lineWidth = w || 2; if (dash) x.setLineDash(dash); x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.stroke(); x.restore(); };
  const label = (x, s, px, py, col, align) => { x.save(); x.fillStyle = col || css("--muted"); x.font = "10px sans-serif"; x.textAlign = align || "left"; x.fillText(s, px, py); x.restore(); };
  const extra = (id, o) => Object.assign(D.labs[id], o);

  /* ---------- 1. sampling distribution and the CLT ---------- */
  lab("clt", "Sampling and the central limit theorem", "Statistics", "Pick the skewed population and n = 1, then n = 30. What happens to the shape and the spread of the sample means?", box => {
    const x = canvas(box, W, 230, "Histogram of 400 sample means with the normal curve the CLT predicts"), o = out(box);
    const pop = select(box, "Population", [["exp", "Skewed: repair times (exponential, mean 10 min)"], ["uni", "Flat: uniform 0 to 20"], ["bi", "Two machines: bimodal around 5 and 15"]], go);
    const n = slider(box, "Sample size n", 1, 50, 1, 4, v => v, go), seed = slider(box, "Random seed", 1, 9, 1, 1, v => v, go);
    const draw = (r, kind) => kind === "exp" ? -10 * Math.log(1 - r()) : kind === "uni" ? 20 * r() : (r() < 0.5 ? 5 : 15) + gauss(r) * 1.5;
    const truth = { exp: [10, 10], uni: [10, 20 / Math.sqrt(12)], bi: [10, Math.sqrt(25 + 2.25)] };
    function go() {
      const r = rng(100 + seed()), k = pop(), N = n(), means = []; for (let s = 0; s < 400; s++) { let t = 0; for (let i = 0; i < N; i++) t += draw(r, k); means.push(t / N); }
      const [mu, sig] = truth[k], se = sig / Math.sqrt(N), lo = 0, hi = 30, bins = 30, cnt = Array(bins).fill(0); means.forEach(m => { const b = Math.floor((m - lo) / (hi - lo) * bins); if (b >= 0 && b < bins) cnt[b]++; });
      const ymax = Math.max(...cnt, 1); x.clearRect(0, 0, W, 230); const sx = v => 34 + (v - lo) / (hi - lo) * (W - 50), sy = c => 196 - c / ymax * 170;
      ticks(x, sx, sy, [0, 5, 10, 15, 20, 25, 30], [0, Math.round(ymax / 2), ymax], 34, 196, "sample mean (minutes)", "count");
      cnt.forEach((c, i) => { x.fillStyle = css("--accent"); x.globalAlpha = .55; x.fillRect(sx(lo + i * (hi - lo) / bins) + 1, sy(c), (W - 50) / bins - 2, 196 - sy(c)); x.globalAlpha = 1; });
      const pdf = v => Math.exp(-0.5 * ((v - mu) / se) ** 2) / (se * Math.sqrt(2 * Math.PI)) * 400 * (hi - lo) / bins; line(x, Array.from({ length: 121 }, (_, i) => { const v = lo + i / 4; return [sx(v), sy(Math.min(pdf(v), ymax * 1.05))]; }), css("--yes"), 1.6);
      label(x, "bars: 400 sample means   red: normal curve predicted by the CLT", 38, 14);
      const m = mean(means), s = sd(means);
      o.textContent = "population mean " + f(mu, 2) + ", population sd " + f(sig, 2) + "\nmean of the 400 sample means " + f(m, 2) + "\nsd of the sample means (standard error): observed " + f(s, 2) + ", theory sd/√n = " + f(se, 2) + "\n" + (N === 1 ? "n = 1: the means are just single values, so the histogram has the population's shape." : N < 10 && k !== "uni" ? "Still some skew or bumps: n is small." : "Close to a bell shape, centred on the population mean.");
    }
    go();
  });
  extra("clt", { predict: { q: "You average n repair times per sample. If n goes from 4 to 16, the spread (standard deviation) of the sample means will…", o: ["roughly halve", "roughly quarter", "stay the same", "double"], a: 0, w: "The standard error is sd/√n. Four times the data gives √4 = 2 times smaller spread.", h: null }, read: "Each bar counts how many of 400 samples had a mean in that range. The narrower the bars cluster, the more precisely one sample's mean estimates the true mean. This is why a confidence interval shrinks with √n." });

  /* ---------- 2. gradient descent ---------- */
  lab("gd", "Gradient descent and the learning rate", "Optimisation", "Try learning rate 0.1, then 0.9, then 1.05. Which one converges fastest, which oscillates, which blows up?", box => {
    const x = canvas(box, W, 230, "Loss curve with the path of gradient descent steps"), o = out(box);
    const lr = slider(box, "Learning rate", 0.02, 1.1, 0.01, 0.1, v => f(v), go), steps = slider(box, "Steps", 1, 40, 1, 12, v => v, go), w0 = slider(box, "Start at w", -4, 8, 0.5, -3, v => f(v, 1), go);
    const Lf = w => (w - 2) ** 2 + 1, dL = w => 2 * (w - 2);
    function go() {
      x.clearRect(0, 0, W, 230); const sx = w => 34 + (w + 5) / 14 * (W - 50), sy = l => 196 - Math.min(l, 60) / 60 * 170;
      ticks(x, sx, sy, [-4, -2, 0, 2, 4, 6, 8], [0, 20, 40, 60], 34, 196, "parameter w", "loss");
      line(x, Array.from({ length: 141 }, (_, i) => { const w = -5 + i / 10; return [sx(w), sy(Lf(w))]; }), css("--line"), 2);
      let w = w0(); const path = [w]; for (let i = 0; i < steps(); i++) { w = w - lr() * dL(w); path.push(w); if (Math.abs(w) > 1e6) break; }
      line(x, path.map(v => [sx(Math.max(-5, Math.min(9, v))), sy(Lf(v))]), css("--accent"), 1.2, [3, 3]);
      path.forEach((v, i) => dot(x, sx(Math.max(-5, Math.min(9, v))), sy(Lf(v)), i === path.length - 1 ? css("--yes") : css("--accent"), i === path.length - 1 ? 5 : 3));
      label(x, "grey: loss (w − 2)² + 1   dots: each step   red: where it ended", 38, 14);
      const end = path[path.length - 1], state = !isFinite(end) || Math.abs(end - 2) > Math.abs(w0() - 2) + 1e-9 ? "diverging: each step overshoots further" : Math.abs(end - 2) < 0.01 ? "converged to the minimum at w = 2" : lr() > 0.5 ? "zig-zagging across the valley, slowly closing in" : "moving toward the minimum; more steps needed";
      o.textContent = "update: w ← w − learning_rate × gradient, gradient = 2(w − 2)\nafter " + (path.length - 1) + " steps: w = " + (isFinite(end) ? f(end, 4) : "∞") + ", loss = " + (isFinite(end) ? f(Lf(end), 4) : "∞") + " (minimum is 1 at w = 2)\n" + state + "\nFor this curve any learning rate above 1.0 diverges and 0.5 jumps straight to the minimum.";
    }
    go();
  });
  extra("gd", { predict: { q: "On a bowl-shaped loss, the learning rate is set too high (above the stable limit). What happens to the loss over the steps?", o: ["It grows: each step overshoots further", "It falls faster than with a small rate", "It stays exactly the same", "It falls, just more slowly"], a: 0, w: "Each step jumps past the minimum by more than it started, so the parameter and the loss run away. That is why you lower the learning rate when training loss explodes.", h: null }, read: "The grey curve is the loss for every value of the parameter. Each dot is one update. Small steps crawl, medium steps converge fast, steps that are too large bounce and then fly off." });

  /* ---------- 3. decision tree split ---------- */
  lab("split3", "Decision tree split: Gini and entropy", "Classification", "Move the threshold until the weighted Gini is as small as possible. Does entropy pick the same place?", box => {
    const r = rng(31), P = []; for (let i = 0; i < 24; i++) { const v = +(r() * 10).toFixed(1), p = 1 / (1 + Math.exp(-(v - 6.2) * 1.4)); P.push([v, r() < p ? 1 : 0]); }
    P.sort((a, b) => a[0] - b[0]);
    const x = canvas(box, W, 200, "Points on a vibration axis coloured by failure, with the split threshold"), o = out(box);
    const t = slider(box, "Split at vibration", 0.5, 9.5, 0.1, 3, v => f(v, 1) + " mm/s", go);
    const gini = g => { if (!g.length) return 0; const p = g.filter(q => q[1]).length / g.length; return 1 - p * p - (1 - p) * (1 - p); };
    const ent = g => { if (!g.length) return 0; const p = g.filter(q => q[1]).length / g.length; return [p, 1 - p].reduce((a, q) => a - (q ? q * Math.log2(q) : 0), 0); };
    const score = (fn, th) => { const L = P.filter(p => p[0] <= th), R = P.filter(p => p[0] > th); return (L.length * fn(L) + R.length * fn(R)) / P.length; };
    const cands = [...new Set(P.map(p => p[0]))].map((v, i, a) => i ? (v + a[i - 1]) / 2 : null).filter(v => v != null);
    const best = fn => cands.reduce((b, c) => score(fn, c) < score(fn, b) ? c : b, cands[0]);
    function go() {
      x.clearRect(0, 0, W, 200); const sx = v => 34 + v / 10 * (W - 50); ticks(x, sx, v => v, [0, 2, 4, 6, 8, 10], [], 34, 150, "vibration (mm/s)", "");
      P.forEach((p, i) => dot(x, sx(p[0]), 130 - (i % 3) * 14 - p[1] * 50, p[1] ? css("--yes") : css("--no"), 4.5));
      line(x, [[sx(t()), 20], [sx(t()), 150]], css("--ink"), 1.5, [4, 3]); label(x, "left", sx(t()) - 6, 30, null, "right"); label(x, "right", sx(t()) + 6, 30);
      label(x, "red: failed within 30 days   blue: ran fine", 38, 14);
      const L = P.filter(p => p[0] <= t()), R = P.filter(p => p[0] > t()), cnt = g => g.filter(q => q[1]).length + " failed / " + g.length;
      const g0 = gini(P), gw = score(gini, t());
      o.textContent = "left  (≤ " + f(t(), 1) + "): " + cnt(L) + "   Gini " + f(gini(L), 3) + "   entropy " + f(ent(L), 3) + "\nright (> " + f(t(), 1) + "): " + cnt(R) + "   Gini " + f(gini(R), 3) + "   entropy " + f(ent(R), 3) +
        "\nweighted Gini " + f(gw, 3) + " (before the split " + f(g0, 3) + ", reduction " + f(g0 - gw, 3) + ")\ninformation gain (entropy) " + f(ent(P) - score(ent, t()), 3) + "\nbest threshold by Gini: " + f(best(gini), 2) + " · by entropy: " + f(best(ent), 2) + "  (the tree tries every midpoint and keeps the best)";
    }
    go();
  });
  extra("split3", { predict: { q: "A split leaves one side with 6 failed and 6 fine parts. What is the Gini impurity of that side?", o: ["0.5", "0", "1", "0.25"], a: 0, w: "With p = 0.5, Gini = 1 − 0.5² − 0.5² = 0.5, the most mixed a two-class node can be. A pure node has Gini 0.", h: null }, read: "A tree asks 'is vibration above t?' and keeps the t that makes the two sides purest. Weighted Gini is the average impurity of both sides, weighted by how many points each holds." });

  /* ---------- 4. confusion matrix, ROC and cost ---------- */
  lab("cmcost", "Confusion matrix, ROC and business cost", "Model evaluation", "Set a missed failure to 20 and a false alarm to 1. Find the threshold with the lowest cost, then add a limit of 30 inspections.", box => {
    const r = rng(41), U = []; for (let i = 0; i < 400; i++) { const y = r() < 0.1 ? 1 : 0, s = 1 / (1 + Math.exp(-(y ? 1.1 : -1.4) - gauss(r) * 1.3)); U.push([s, y]); }
    const x = canvas(box, W, 240, "ROC curve with the current threshold marked, and a confusion matrix"), grid = h("div", { class: "cm-grid", role: "table", "aria-label": "Confusion matrix" }); box.appendChild(grid); const o = out(box);
    const t = slider(box, "Threshold", 0.02, 0.98, 0.01, 0.5, v => f(v), go), cfn = slider(box, "Cost of a missed failure", 1, 50, 1, 20, v => v, go), cfp = slider(box, "Cost of a false alarm", 1, 10, 1, 1, v => v, go), cap = slider(box, "Inspection capacity (alerts)", 5, 400, 5, 400, v => v === 400 ? "no limit" : v, go);
    const at = th => { let tp = 0, fp = 0, fn = 0, tn = 0; U.forEach(([s, y]) => s >= th ? (y ? tp++ : fp++) : (y ? fn++ : tn++)); return { tp, fp, fn, tn }; };
    const ths = Array.from({ length: 97 }, (_, i) => 0.02 + i * 0.01), roc = ths.map(th => { const q = at(th); return [q.fp / (q.fp + q.tn), q.tp / (q.tp + q.fn)]; });
    const auc = (() => { const pts = [[1, 1]].concat(roc).concat([[0, 0]]); let a = 0; for (let i = 1; i < pts.length; i++) a += (pts[i - 1][0] - pts[i][0]) * (pts[i - 1][1] + pts[i][1]) / 2; return a; })();
    function go() {
      const q = at(t()), cost = c => c.fn * cfn() + c.fp * cfp(), ok = c => c.tp + c.fp <= cap(), feas = ths.filter(th => ok(at(th))), best = feas.reduce((b, th) => cost(at(th)) < cost(at(b)) ? th : b, feas[feas.length - 1] || 0.98);
      x.clearRect(0, 0, W, 240); const sx = v => 40 + v * 170, sy = v => 206 - v * 170; ticks(x, sx, sy, [0, 0.5, 1], [0, 0.5, 1], 40, 206, "false positive rate", "recall");
      x.strokeStyle = css("--line"); x.strokeRect(40, 36, 170, 170); line(x, [[sx(0), sy(0)], [sx(1), sy(1)]], css("--line"), 1, [3, 3]); line(x, [[sx(1), sy(1)]].concat(roc.map(p => [sx(p[0]), sy(p[1])])).concat([[sx(0), sy(0)]]), css("--accent"), 2);
      const P = [q.fp / (q.fp + q.tn), q.tp / (q.tp + q.fn)]; dot(x, sx(P[0]), sy(P[1]), css("--yes"), 5); const B = at(best); dot(x, sx(B.fp / (B.fp + B.tn)), sy(B.tp / (B.tp + B.fn)), css("--good"), 5, true);
      label(x, "ROC curve, AUC " + f(auc, 3), 222, 44); label(x, "red: your threshold", 222, 60); label(x, "green ring: lowest cost", 222, 76); label(x, "dashed: random guessing", 222, 92);
      grid.textContent = ""; const cell = (s, cls) => h("div", { class: "cm-c " + (cls || ""), role: "cell", text: s });
      [["", "predicted fail", "predicted fine"], ["actual fail", q.tp + " TP", q.fn + " FN (missed)"], ["actual fine", q.fp + " FP (false alarm)", q.tn + " TN"]].forEach((row, i) => grid.appendChild(h("div", { role: "row", class: "cm-r" }, row.map((c, j) => cell(c, i && j ? (i === j ? "ok" : "bad") : "head")))));
      const alerts = q.tp + q.fp;
      o.textContent = "400 pumps, 10% fail. Scores come from a seeded demo model.\nprecision " + f(q.tp / Math.max(1, alerts), 3) + " · recall " + f(q.tp / Math.max(1, q.tp + q.fn), 3) + " · false positive rate " + f(q.fp / Math.max(1, q.fp + q.tn), 3) + " · alerts " + alerts + (alerts > cap() ? "  (over capacity!)" : "") +
        "\ncost at this threshold: " + cost(q) + " = " + q.fn + " missed × " + cfn() + " + " + q.fp + " false alarms × " + cfp() + "\nlowest-cost threshold" + (cap() < 400 ? " within capacity" : "") + ": " + f(best) + " (cost " + cost(B) + ", " + (B.tp + B.fp) + " alerts)\nDecision: inspect every pump scored at or above " + f(best) + ". Next: confirm the cost ratio with maintenance, then re-check it on new months.";
    }
    go();
  });
  extra("cmcost", { predict: { q: "A missed pump failure costs 20 times a false alarm. Compared with the default 0.5, the cheapest threshold is most likely…", o: ["lower than 0.5", "higher than 0.5", "exactly 0.5", "it cannot be known from costs"], a: 0, w: "Misses are expensive, so you accept more false alarms to catch more failures: the threshold moves down.", h: null }, read: "Each threshold is one point on the ROC curve and one confusion matrix. The curve shows what is possible; the costs and the inspection capacity decide which point you should operate at." });

  /* ---------- 5. SQL join and group by ---------- */
  lab("sqljoin", "SQL joins and GROUP BY, row by row", "SQL", "Switch between INNER and LEFT JOIN. Which machine disappears, and why does its count become 0 instead of missing after GROUP BY?", box => {
    const M = [["M1", "press"], ["M2", "lathe"], ["M3", "press"], ["M4", "mill"]], WO = [[101, "M1", 30], [102, "M1", 45], [103, "M2", 20], [104, "M3", 60], [105, "M3", 15], [106, "M9", 25]];
    const tbl = (head, rows, cls) => h("div", { class: "scroll" }, [h("table", { class: "mini " + (cls || "") }, [h("thead", null, [h("tr", null, head.map(c => h("th", { text: c })))]), h("tbody", null, rows.map(r => h("tr", { class: r._cls || "" }, r.map(c => h("td", { text: c === null ? "NULL" : String(c) })))))])]);
    box.appendChild(h("div", { class: "two" }, [h("div", null, [h("p", { class: "small", text: "machines" }), tbl(["id", "type"], M)]), h("div", null, [h("p", { class: "small", text: "work_orders" }), tbl(["wo", "machine_id", "minutes"], WO)])]));
    const kind = select(box, "Join", [["inner", "INNER JOIN"], ["left", "LEFT JOIN (keep every machine)"]], go), grp = select(box, "Then", [["none", "show joined rows"], ["group", "GROUP BY machine: count and total minutes"]], go);
    const sqlBox = h("pre", { class: "code small" }), res = h("div"), o = out(box); box.appendChild(sqlBox); box.appendChild(res); box.appendChild(o);
    function go() {
      const left = kind() === "left", rows = []; M.forEach(m => { const ws = WO.filter(w => w[1] === m[0]); if (ws.length) ws.forEach(w => rows.push([m[0], m[1], w[0], w[2]])); else if (left) { const r = [m[0], m[1], null, null]; r._cls = "nullrow"; rows.push(r); } });
      const J = (left ? "LEFT JOIN" : "JOIN");
      if (grp() === "none") { sqlBox.textContent = "SELECT m.id, m.type, w.wo, w.minutes\nFROM machines m\n" + J + " work_orders w ON w.machine_id = m.id;"; res.textContent = ""; res.appendChild(tbl(["id", "type", "wo", "minutes"], rows));
        o.textContent = rows.length + " rows. " + (left ? "M4 has no work orders, so LEFT JOIN keeps it with NULLs (highlighted)." : "INNER JOIN keeps only machines with a matching work order: M4 is gone.") + "\nWork order 106 points at M9, which is not in machines: no join keeps it from this side (an orphan to report to the data owner)."; }
      else { const g = M.map(m => { const rs = rows.filter(r => r[0] === m[0]); if (!rs.length) return null; const real = rs.filter(r => r[2] !== null); return [m[0], real.length, real.length ? real.reduce((a, r) => a + r[3], 0) : null]; }).filter(Boolean);
        sqlBox.textContent = "SELECT m.id, COUNT(w.wo) AS orders, SUM(w.minutes) AS minutes\nFROM machines m\n" + J + " work_orders w ON w.machine_id = m.id\nGROUP BY m.id;"; res.textContent = ""; res.appendChild(tbl(["id", "orders", "minutes"], g));
        o.textContent = g.length + " groups. COUNT(w.wo) counts only non-NULL work orders, so " + (left ? "M4 shows 0 orders and NULL minutes (use COALESCE(SUM(...), 0) for 0)." : "every remaining machine has at least one order.") + "\nCOUNT(*) would count the NULL row and wrongly give M4 one order."; }
    }
    go();
  });
  extra("sqljoin", { predict: { q: "machines has 4 rows; M4 has no work orders and the other machines have 5 orders between them. How many rows does machines LEFT JOIN work_orders return?", n: 6, tol: 0, w: "5 matched rows plus one row for M4 with NULLs: LEFT JOIN keeps every row of the left table.", h: null }, read: "Highlighted rows are left-table rows with no match. Watching row counts after a join is the quickest check for lost or duplicated records." });

  /* ---------- 6. missing data and outliers ---------- */
  lab("missing", "Missing data and outliers: what they do to your numbers", "Data quality", "Set 30% missing with 'high readings go missing'. Compare the mean after dropping rows with the true mean.", box => {
    const r0 = rng(51), TRUE = Array.from({ length: 60 }, () => 70 + gauss(r0) * 6);
    const x = canvas(box, W, 200, "Readings with missing ones hollow and the estimated mean lines"), o = out(box);
    const pm = slider(box, "Share missing", 0, 0.6, 0.05, 0.3, v => Math.round(v * 100) + "%", go), mech = select(box, "Why values are missing", [["mcar", "At random (sensor dropouts)"], ["mnar", "High readings go missing (sensor saturates)"]], go);
    const fix = select(box, "Then", [["drop", "drop missing rows"], ["mean", "fill with the mean"], ["median", "fill with the median"]], go), glitch = select(box, "Outlier", [["no", "no glitch"], ["yes", "one glitch reading of 700"]], go);
    function go() {
      const r = rng(52), data = TRUE.slice(); if (glitch() === "yes") data[7] = 700;
      const order = data.map((v, i) => [v, i]).sort((a, b) => b[0] - a[0]).map(p => p[1]), miss = new Set();
      const k = Math.round(pm() * data.length); if (mech() === "mnar") order.filter(i => i !== 7).slice(0, k).forEach(i => miss.add(i)); else { while (miss.size < k) { const i = Math.floor(r() * data.length); if (i !== 7) miss.add(i); } }
      const kept = data.filter((_, i) => !miss.has(i)), med = a => { const s = a.slice().sort((p, q) => p - q), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
      const fill = fix() === "mean" ? mean(kept) : fix() === "median" ? med(kept) : null, used = fill === null ? kept : data.map((v, i) => miss.has(i) ? fill : v);
      const trueMean = mean(TRUE), est = mean(used), estMed = med(used);
      x.clearRect(0, 0, W, 200); const sx = i => 34 + i / 59 * (W - 50), sy = v => 170 - (Math.min(v, 100) - 50) / 50 * 150; ticks(x, sx, sy, [0, 20, 40, 59], [50, 75, 100], 34, 170, "reading number", "°C");
      data.forEach((v, i) => dot(x, sx(i), sy(v), miss.has(i) ? css("--muted") : v > 100 ? css("--yes") : css("--accent"), 3.2, miss.has(i)));
      line(x, [[34, sy(trueMean)], [W - 16, sy(trueMean)]], css("--good"), 1.5); line(x, [[34, sy(est)], [W - 16, sy(est)]], css("--yes"), 1.5, [5, 3]);
      label(x, "green: true mean   red dashed: your estimate   hollow: missing" + (glitch() === "yes" ? "   (glitch drawn at the top edge)" : ""), 38, 12);
      o.textContent = "true mean of the 60 real readings: " + f(trueMean, 2) + " °C\nyour mean: " + f(est, 2) + " (error " + (est - trueMean >= 0 ? "+" : "") + f(est - trueMean, 2) + ")   your median: " + f(estMed, 2) + "\nrows used: " + used.length + " of 60" + (fill !== null ? " (" + miss.size + " filled with " + f(fill, 1) + ")" : "") + "\nsd of used values: " + f(sd(used), 2) + " (true " + f(sd(TRUE), 2) + ")" +
        (mech() === "mnar" && pm() > 0 ? "\nMissing not at random biases every method here: no fill recovers values the sensor never recorded. Fix the sensor or model the missingness." : "") + (glitch() === "yes" ? "\nThe glitch drags the mean but barely moves the median: report medians or fix the glitch before averaging." : "") + (fill !== null && pm() > 0 ? "\nFilling with one value shrinks the spread (sd) artificially." : "");
    }
    go();
  });
  extra("missing", { predict: { q: "A temperature sensor stops recording whenever the reading is very high. If you drop the missing rows and average the rest, your mean will be…", o: ["too low", "too high", "unbiased", "exactly the median"], a: 0, w: "The values that vanish are the high ones, so the remaining average is pulled down. Filling with the mean of what is left inherits the same bias.", h: null }, read: "Hollow dots are readings you never got. The gap between the green and red lines is the error that the missing-data mechanism and your choice of fix create." });
})();
