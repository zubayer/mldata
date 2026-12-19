/* Interactive labs. Every number shown is computed here from the visible inputs. Demo data is seeded, so results repeat. */
"use strict";
(function () {
  const D = (typeof window !== "undefined" ? window : globalThis).MLDATA, h = (...a) => D.h(...a);
  /* ---------- kit ---------- */
  function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function gauss(r) { return Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r()); }
  const mean = a => a.reduce((s, x) => s + x, 0) / a.length;
  const sd = a => { const m = mean(a); return Math.sqrt(mean(a.map(x => (x - m) * (x - m)))); };
  const quant = (a, q) => { const s = a.slice().sort((x, y) => x - y), p = (s.length - 1) * q, lo = Math.floor(p); return s[lo] + (s[Math.min(lo + 1, s.length - 1)] - s[lo]) * (p - lo); };
  const f = (x, d) => Number(x).toFixed(d == null ? 2 : d);
  function solve(A, b) { // Gaussian elimination with partial pivoting
    const n = b.length, M = A.map((r, i) => r.concat([b[i]]));
    for (let c = 0; c < n; c++) { let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r; [M[c], M[p]] = [M[p], M[c]]; const d = M[c][c] || 1e-12;
      for (let r = 0; r < n; r++) if (r !== c) { const k = M[r][c] / d; for (let j = c; j <= n; j++) M[r][j] -= k * M[c][j]; } }
    return M.map((r, i) => r[n] / (r[i] || 1e-12));
  }
  D.math = { rng, mean, sd, quant, solve };
  let uid = 0;
  function slider(box, label, min, max, step, val, fmt, cb) { const id = "c" + (++uid), o = h("output", { for: id, class: "num", text: fmt(val) }), i = h("input", { type: "range", id, min, max, step, value: val }); i.addEventListener("input", () => { o.textContent = fmt(+i.value); cb(); }); box.appendChild(h("div", { class: "ctl" }, [h("label", { for: id, text: label }), i, o])); return () => +i.value; }
  function select(box, label, opts, cb) { const id = "c" + (++uid), s = h("select", { id }, opts.map(o => h("option", { value: o[0], text: o[1] }))); s.addEventListener("change", cb); box.appendChild(h("div", { class: "ctl" }, [h("label", { for: id, text: label }), s, h("span")])); return () => s.value; }
  function canvas(box, w, hh, alt) { const c = h("canvas", { width: w * 2, height: hh * 2, role: "img", "aria-label": alt }); box.appendChild(c); const x = c.getContext("2d"); x.scale(2, 2); return x; }
  const css = v => (typeof getComputedStyle === "function" ? getComputedStyle(document.documentElement).getPropertyValue(v).trim() : "") || "#888";
  function lab(id, title, family, ask, build, real) { D.labs[id] = { title, family, ask, real: !!real, make(box) { const run = () => { box.textContent = ""; build(box); box.appendChild(h("div", null, [h("button", { class: "btn ghost sm", type: "button", text: "Reset lab", onclick: run })])); }; run(); } }; }
  const out = box => { const o = h("div", { class: "out", "aria-live": "polite" }); box.appendChild(o); return o; };
  const W = 360, H = 260;
  function frame(x, xs, ys, xl, yl) { const pad = 26, sx = v => pad + (v - xs[0]) / (xs[1] - xs[0]) * (W - 2 * pad), sy = v => H - pad - (v - ys[0]) / (ys[1] - ys[0]) * (H - 2 * pad); x.clearRect(0, 0, W, H); x.strokeStyle = css("--line"); x.lineWidth = 1; x.strokeRect(pad, pad, W - 2 * pad, H - 2 * pad); x.fillStyle = css("--muted"); x.font = "10px sans-serif";
    /* five numbered ticks on each axis, with optional axis titles (xl, yl) */
    const dec = r => { const st = Math.abs(r[1] - r[0]) / 4; return st >= 10 ? 0 : st >= 1 ? 1 : 2; };
    for (let i = 0; i <= 4; i++) { const vx = xs[0] + (xs[1] - xs[0]) * i / 4, vy = ys[0] + (ys[1] - ys[0]) * i / 4, px = sx(vx), py = sy(vy);
      x.beginPath(); x.moveTo(px, H - pad); x.lineTo(px, H - pad + 4); x.moveTo(pad - 4, py); x.lineTo(pad, py); x.stroke();
      x.textAlign = i === 0 ? "left" : i === 4 ? "right" : "center"; x.fillText(f(vx, dec(xs)), px, H - pad + 14);
      x.textAlign = "left"; x.fillText(f(vy, dec(ys)), 1, Math.min(H - pad, Math.max(pad + 8, py + 3))); }
    if (xl) { x.textAlign = "right"; x.fillText(xl, W - pad, H - 1); } if (yl) { x.textAlign = "left"; x.fillText(yl, pad + 4, pad - 6); } x.textAlign = "left";
    return { sx, sy }; }
  /* numbered ticks for labs that draw their own axes: xt / yt are arrays of values; sx / sy map values to pixels */
  function ticks(x, sx, sy, xt, yt, x0, y0, xl, yl) { x.save(); x.strokeStyle = css("--line"); x.fillStyle = css("--muted"); x.font = "10px sans-serif"; x.lineWidth = 1;
    xt.forEach(v => { x.beginPath(); x.moveTo(sx(v), y0); x.lineTo(sx(v), y0 + 4); x.stroke(); x.textAlign = "center"; x.fillText(String(v), sx(v), y0 + 14); });
    yt.forEach(v => { x.beginPath(); x.moveTo(x0 - 4, sy(v)); x.lineTo(x0, sy(v)); x.stroke(); x.textAlign = "right"; x.fillText(String(v), x0 - 5, sy(v) + 3); });
    x.textAlign = "right"; if (xl) x.fillText(xl, sx(xt[xt.length - 1]), y0 + 26); x.textAlign = "left"; if (yl) x.fillText(yl, x0 + 4, sy(yt[yt.length - 1]) - 4); x.restore(); }
  const dot = (x, px, py, col, r, hollow) => { x.beginPath(); x.arc(px, py, r || 3, 0, 7); if (hollow) { x.strokeStyle = col; x.lineWidth = 1.5; x.stroke(); } else { x.fillStyle = col; x.fill(); } };

  /* ---------- 1. NumPy axis ---------- */
  lab("numpy", "NumPy axis inspector", "Python and data", "Predict the shape before you switch axis. Which axis disappears?", box => {
    const A = [[12, 15, 11, 14], [20, 18, 22, 19], [9, 10, 8, 12]], o = out(box);
    const op = select(box, "Operation", [["sum", "sum"], ["mean", "mean"], ["max", "max"]], go), ax = select(box, "axis", [["none", "None (whole array)"], ["0", "0 (down the rows)"], ["1", "1 (across the columns)"]], go);
    function go() { const fn = { sum: a => a.reduce((s, v) => s + v, 0), mean, max: a => Math.max(...a) }[op()]; let res, shape;
      if (ax() === "none") { res = f(fn(A.flat()), 2); shape = "()"; } else if (ax() === "0") { res = "[" + A[0].map((_, j) => f(fn(A.map(r => r[j])), 2)).join(", ") + "]"; shape = "(4,)"; } else { res = "[" + A.map(r => f(fn(r), 2)).join(", ") + "]"; shape = "(3,)"; }
      o.textContent = "A = 3 machines x 4 hourly readings, shape (3, 4)\n" + A.map(r => "  [" + r.join(", ") + "]").join("\n") + "\n\nA." + op() + "(axis=" + (ax() === "none" ? "None" : ax()) + ") = " + res + "\nresult shape: " + shape + "\n" + (ax() === "0" ? "axis=0 collapses the 3 rows: one number per hour." : ax() === "1" ? "axis=1 collapses the 4 columns: one number per machine." : "No axis: every value collapses into one number."); }
    go();
  });
  /* ---------- 2. table ---------- */
  lab("table", "Table inspector: filter, group, sort", "Python and data", "Before each click, say how many rows the result will have.", box => {
    const cols = ["machine", "shift", "temp_C", "defects"], R = [["A", "day", 68, 2], ["A", "night", 74, 5], ["B", "day", 71, 3], ["B", "night", 79, 9], ["C", "day", 66, 1], ["C", "night", 70, 2], ["A", "day", 72, 4], ["B", "day", 69, 2]];
    const o = out(box), tb = h("div", { class: "scroll" }); const pick = select(box, "Operation", [["all", "show all rows"], ["filter", "filter temp_C > 70"], ["gm", "group by machine: mean defects"], ["gs", "group by shift: sum defects"], ["sort", "sort by defects, descending"]], go); box.appendChild(tb);
    function go() { let code, head = cols, rows = R; const k = pick();
      if (k === "filter") { rows = R.filter(r => r[2] > 70); code = "df[df['temp_C'] > 70]"; }
      else if (k === "gm" || k === "gs") { const key = k === "gm" ? 0 : 1, g = {}; R.forEach(r => (g[r[key]] = g[r[key]] || []).push(r[3])); head = [cols[key], k === "gm" ? "mean defects" : "sum defects"]; rows = Object.keys(g).map(x => [x, k === "gm" ? f(mean(g[x]), 2) : g[x].reduce((s, v) => s + v, 0)]); code = "df.groupby('" + cols[key] + "')['defects']." + (k === "gm" ? "mean()" : "sum()"); }
      else if (k === "sort") { rows = R.slice().sort((a, b) => b[3] - a[3]); code = "df.sort_values('defects', ascending=False)"; } else code = "df";
      o.textContent = code + "\nresult: " + rows.length + " rows x " + head.length + " columns"; tb.textContent = ""; tb.appendChild(D.tableEl(head, rows)); }
    go();
  });
  /* ---------- 3. scaling ---------- */
  lab("scale", "Feature scaling inspector", "Preprocessing", "Switch the outlier on and off. Which method changes least for the ordinary rows?", box => {
    const o = out(box), inc = select(box, "Cycle time 90 s outlier", [["y", "included"], ["n", "removed"]], go), tb = h("div", { class: "scroll" }); box.appendChild(tb);
    function go() { const x = [12, 15, 14, 13, 16, 15].concat(inc() === "y" ? [90] : []), m = mean(x), s = sd(x), mn = Math.min(...x), mx = Math.max(...x), med = quant(x, .5), iqr = quant(x, .75) - quant(x, .25);
      tb.textContent = ""; tb.appendChild(D.tableEl(["raw (s)", "standard (x-mean)/sd", "min-max", "robust (x-median)/IQR"], x.map(v => [v, f((v - m) / s), f((v - mn) / (mx - mn)), f((v - med) / iqr)])));
      o.textContent = "learned from this column: mean " + f(m) + ", sd " + f(s) + ", min " + mn + ", max " + mx + ", median " + f(med) + ", IQR " + f(iqr) + "\nThese numbers are what fit() stores. transform() reuses them on new data."; }
    go();
  });
  /* ---------- 4. polynomial / bias-variance ---------- */
  lab("poly", "Polynomial complexity and the train/test gap", "Regression and validation", "Raise the degree one step at a time. At which degree does test error turn back up?", box => {
    const x = canvas(box, W, H, "Scatter of training and test points with the fitted polynomial curve"), o = out(box);
    const deg = slider(box, "Polynomial degree", 1, 10, 1, 1, v => v, go), noise = slider(box, "Noise (sd)", 0, 1, .05, .3, v => f(v), go), n = slider(box, "Training points", 8, 60, 1, 14, v => v, go);
    const truth = t => Math.sin(2.5 * t) + .5 * t;
    function go() { const r = rng(7), tr = [], te = []; for (let i = 0; i < n(); i++) { const t = r() * 2 - 1; tr.push([t, truth(t) + noise() * gauss(r)]); } const r2 = rng(99); for (let i = 0; i < 80; i++) { const t = r2() * 2 - 1; te.push([t, truth(t) + noise() * gauss(r2)]); }
      const d = deg(), feats = t => Array.from({ length: d + 1 }, (_, k) => Math.pow(t, k)), X = tr.map(p => feats(p[0]));
      const A = Array.from({ length: d + 1 }, (_, i) => Array.from({ length: d + 1 }, (_, j) => X.reduce((s, row) => s + row[i] * row[j], 0) + (i === j ? 1e-8 : 0))), b = Array.from({ length: d + 1 }, (_, i) => X.reduce((s, row, k) => s + row[i] * tr[k][1], 0)), w = solve(A, b);
      const pred = t => feats(t).reduce((s, v, k) => s + v * w[k], 0), rmse = pts => Math.sqrt(mean(pts.map(p => Math.pow(p[1] - pred(p[0]), 2))));
      const F = frame(x, [-1, 1], [-2.2, 2.2], "x", "y"); te.forEach(p => dot(x, F.sx(p[0]), F.sy(p[1]), css("--line"), 2)); tr.forEach(p => dot(x, F.sx(p[0]), F.sy(p[1]), css("--no"), 3.5));
      x.strokeStyle = css("--yes"); x.lineWidth = 2; x.beginPath(); for (let i = 0; i <= 120; i++) { const t = -1 + i / 60, y = Math.max(-2.2, Math.min(2.2, pred(t))); i ? x.lineTo(F.sx(t), F.sy(y)) : x.moveTo(F.sx(t), F.sy(y)); } x.stroke();
      o.textContent = "blue = training points, grey = 80 unseen test points, red = fitted curve\ntrain RMSE " + f(rmse(tr), 3) + "   test RMSE " + f(rmse(te), 3) + "\n" + (rmse(te) > rmse(tr) * 1.8 ? "Test error is far above training error: the curve is fitting noise (overfitting)." : d <= 1 ? "A straight line misses the bend: both errors stay high (underfitting)." : "Training and test error are close: this complexity generalizes."); }
    go();
  });
  /* ---------- 5. shrinkage ---------- */
  lab("shrink", "Ridge and lasso coefficient explorer", "Regression", "Find the lasso strength at which the first coefficient becomes exactly zero. Does ridge ever reach zero?", box => {
    const r = rng(3), n = 60, names = ["speed", "speed_copy", "temp", "humidity", "operator_id"], X = [], y = [];
    for (let i = 0; i < n; i++) { const s = gauss(r), row = [s, s + .15 * gauss(r), gauss(r), gauss(r), gauss(r)]; X.push(row); y.push(3 * s + 1.5 * row[2] + .8 * gauss(r)); }
    const p = 5; for (let j = 0; j < p; j++) { const c = X.map(v => v[j]), m = mean(c), s = sd(c); X.forEach(v => v[j] = (v[j] - m) / s); } const ym = mean(y), yc = y.map(v => v - ym);
    const o = out(box), bars = h("div"); const kind = select(box, "Penalty", [["l2", "ridge (L2)"], ["l1", "lasso (L1)"]], go), lam = slider(box, "Strength (alpha)", 0, 3, .02, 0, v => f(v), go); box.appendChild(bars);
    function go() { const a = lam(); let w;
      if (kind() === "l2") { const A = Array.from({ length: p }, (_, i) => Array.from({ length: p }, (_, j) => X.reduce((s, v) => s + v[i] * v[j], 0) / n + (i === j ? a + 1e-9 : 0))), b = Array.from({ length: p }, (_, i) => X.reduce((s, v, k) => s + v[i] * yc[k], 0) / n); w = solve(A, b); }
      else { w = new Array(p).fill(0); for (let it = 0; it < 300; it++) for (let j = 0; j < p; j++) { let rho = 0; for (let i = 0; i < n; i++) { let pr = 0; for (let k = 0; k < p; k++) if (k !== j) pr += X[i][k] * w[k]; rho += X[i][j] * (yc[i] - pr); } rho /= n; w[j] = Math.sign(rho) * Math.max(Math.abs(rho) - a, 0); } }
      bars.textContent = ""; const mx = 3.2; names.forEach((nm, j) => bars.appendChild(h("div", { class: "bar" }, [h("div", { class: "lab" }, [h("span", { text: nm }), h("span", { class: "num", text: f(w[j], 3) })]), h("div", { class: "track" }, [h("div", { class: "fill", style: "width:" + Math.min(100, 100 * Math.abs(w[j]) / mx) + "%" })])])));
      o.textContent = "true recipe: y = 3*speed + 1.5*temp + noise. speed_copy is a near-duplicate of speed.\nexact zeros: " + w.filter(v => v === 0).length + " of 5\n" + (kind() === "l2" ? "Ridge shares weight between the two speed columns and shrinks everything smoothly; nothing hits exactly 0." : "Lasso keeps one of the twin columns and sets the rest to exactly 0 as alpha grows."); }
    go();
  });
  /* ---------- 6. sigmoid ---------- */
  lab("sigmoid", "Logistic sigmoid and threshold", "Classification", "Set the weight to 0. What does the model predict for every unit, and why?", box => {
    const pts = [[1, 0], [2, 0], [2.5, 0], [3, 0], [3.5, 1], [4, 0], [4.5, 1], [5, 1], [6, 1], [7, 1]], x = canvas(box, W, 220, "Sigmoid curve of predicted failure probability against vibration"), o = out(box);
    const w = slider(box, "Weight w", -1, 4, .1, 1.5, v => f(v, 1), go), b = slider(box, "Intercept b", -12, 4, .1, -6, v => f(v, 1), go), t = slider(box, "Threshold", .05, .95, .05, .5, v => f(v), go);
    function go() { const pr = v => 1 / (1 + Math.exp(-(w() * v + b()))); x.clearRect(0, 0, W, 220); const sx = v => 34 + v / 8 * (W - 50), sy = p => 180 - p * 160; ticks(x, sx, sy, [0, 2, 4, 6, 8], [0, 0.25, 0.5, 0.75, 1], 34, 180, "vibration (mm/s)", "p(fail)");
      x.strokeStyle = css("--line"); x.beginPath(); x.moveTo(34, sy(t())); x.lineTo(W - 16, sy(t())); x.stroke(); x.strokeStyle = css("--accent"); x.lineWidth = 2; x.beginPath(); for (let i = 0; i <= 80; i++) { const v = i / 10; i ? x.lineTo(sx(v), sy(pr(v))) : x.moveTo(sx(v), sy(pr(v))); } x.stroke();
      let tp = 0, fp = 0, fn = 0, tn = 0, ll = 0; pts.forEach(p => { const q = pr(p[0]), hat = q >= t() ? 1 : 0; dot(x, sx(p[0]), sy(p[1]), p[1] ? css("--yes") : css("--no"), 4, hat !== p[1]); p[1] ? (hat ? tp++ : fn++) : (hat ? fp++ : tn++); ll -= p[1] ? Math.log(Math.max(q, 1e-9)) : Math.log(Math.max(1 - q, 1e-9)); });
      o.textContent = "p(fail) = 1 / (1 + e^-(w*vibration + b)); red = failed, blue = ran fine, hollow = misclassified\nTP " + tp + "  FP " + fp + "  FN " + fn + "  TN " + tn + "   log-loss " + f(ll / 10, 3) + "\nA vibration of " + (w() ? f(-b() / w(), 2) : "(none)") + " mm/s gives p = 0.5. Each +1 mm/s multiplies the odds by e^w = " + f(Math.exp(w()), 2) + "."; }
    go();
  });
  /* ---------- 7. threshold on real credit data ---------- */
  lab("threshold", "Threshold and cost on your credit model", "Model evaluation", "Set a missed defaulter to cost 5 times a false alarm. Which threshold has the lowest total cost?", box => {
    const sw = (D.credit || {}).sweep; if (!sw) { box.appendChild(h("p", { class: "fb bad", text: "data/credit.js is not loaded." })); return; }
    const x = canvas(box, W, 236, "Precision and recall against threshold for the random forest, out-of-fold on the training set"), o = out(box);
    const ti = slider(box, "Threshold", 0, sw.length - 1, 1, 9, v => f(sw[v].t), go), cfn = slider(box, "Cost of a missed defaulter", 1, 20, 1, 5, v => v + " units", go), cfp = slider(box, "Cost of a false alarm", 1, 20, 1, 1, v => v + " units", go);
    function go() { const s = sw[ti()], P = s.tp + s.fp ? s.tp / (s.tp + s.fp) : NaN, Rc = s.tp / (s.tp + s.fn), cost = q => q.fn * cfn() + q.fp * cfp(), best = sw.reduce((a, q) => cost(q) < cost(a) ? q : a);
      x.clearRect(0, 0, W, 236); const sx = t => 34 + t * (W - 50), sy = v => 200 - v * 180; x.strokeStyle = css("--line"); x.strokeRect(34, 20, W - 50, 180); ticks(x, sx, sy, [0, 0.2, 0.4, 0.6, 0.8, 1], [0, 0.25, 0.5, 0.75, 1], 34, 200, "threshold", "");
      [["--yes", q => q.tp / (q.tp + q.fn)], ["--no", q => q.tp + q.fp ? q.tp / (q.tp + q.fp) : 1]].forEach(([c, fn]) => { x.strokeStyle = css(c); x.lineWidth = 2; x.beginPath(); sw.forEach((q, i) => i ? x.lineTo(sx(q.t), sy(fn(q))) : x.moveTo(sx(q.t), sy(fn(q)))); x.stroke(); });
      x.strokeStyle = css("--ink"); x.lineWidth = 1; x.beginPath(); x.moveTo(sx(s.t), 20); x.lineTo(sx(s.t), 200); x.stroke(); x.fillStyle = css("--muted"); x.font = "10px sans-serif"; x.fillText("red = recall, blue = precision (share, 0 to 1)", 38, 14);
      o.textContent = "24,000 training clients, out-of-fold predictions (the test set is untouched)\nTP " + s.tp + "  FP " + s.fp + "  FN " + s.fn + "  TN " + s.tn + "\nprecision " + f(P, 3) + "  recall " + f(Rc, 3) + "  accuracy " + f((s.tp + s.tn) / 24000, 3) + "\ntotal cost at this threshold: " + cost(s).toLocaleString() + " units\nlowest-cost threshold for these costs: " + f(best.t) + " (" + cost(best).toLocaleString() + " units)\nThe cost figures are your assumption, not data from the bank."; }
    go();
  }, true);
  /* ---------- 8. classifier boundaries ---------- */
  lab("boundary", "Classifier decision boundaries", "Classification", "Compare k = 1 with k = 15, then a tree of depth 1 with depth 8. Watch training accuracy against holdout accuracy.", box => {
    const mk = (seed, n) => { const r = rng(seed), P = []; for (let i = 0; i < n; i++) { const c = i % 2, a = r() * Math.PI; P.push([c ? 1 - Math.cos(a) + .25 * gauss(r) : Math.cos(a) + .25 * gauss(r), c ? .5 - Math.sin(a) + .25 * gauss(r) : Math.sin(a) + .25 * gauss(r), c]); } return P; }, tr = mk(11, 90), te = mk(12, 200);
    const x = canvas(box, W, H, "Two-class scatter with shaded predicted regions"), o = out(box);
    const algo = select(box, "Model", [["knn", "k-nearest neighbors"], ["tree", "decision tree"], ["forest", "random forest (25 trees)"], ["logit", "logistic regression"], ["svm", "linear SVM"]], go), k = slider(box, "k (neighbors)", 1, 25, 2, 1, v => v, go), depth = slider(box, "Tree depth", 1, 8, 1, 3, v => v, go), C = slider(box, "SVM C (log10)", -2, 2, .5, 0, v => "10^" + v, go);
    const gini = g => { if (!g.length) return 0; const p = g.filter(q => q[2]).length / g.length; return 2 * p * (1 - p); };
    function grow(pts, d, r) { const p1 = pts.filter(q => q[2]).length / (pts.length || 1); if (d === 0 || pts.length < 4 || p1 === 0 || p1 === 1) return { leaf: p1 >= .5 ? 1 : 0 }; let best = null; const feats = r ? [r() < .5 ? 0 : 1] : [0, 1];
      feats.forEach(j => { const vs = pts.map(q => q[j]).sort((a, b) => a - b); for (let i = 1; i < vs.length; i++) { const t = (vs[i] + vs[i - 1]) / 2, L = pts.filter(q => q[j] <= t), R = pts.filter(q => q[j] > t), s = (L.length * gini(L) + R.length * gini(R)) / pts.length; if (!best || s < best.s) best = { s, j, t, L, R }; } });
      if (!best || !best.L.length || !best.R.length) return { leaf: p1 >= .5 ? 1 : 0 }; return { j: best.j, t: best.t, l: grow(best.L, d - 1, r), r: grow(best.R, d - 1, r) }; }
    const walk = (n, q) => n.leaf !== undefined ? n.leaf : walk(q[n.j] <= n.t ? n.l : n.r, q);
    function linear(hinge, c) { let w = [0, 0], b = 0; for (let it = 0; it < 600; it++) { let g = [0, 0], gb = 0; tr.forEach(q => { const y = q[2] ? 1 : -1, z = w[0] * q[0] + w[1] * q[1] + b; if (hinge) { if (y * z < 1) { g[0] -= c * y * q[0]; g[1] -= c * y * q[1]; gb -= c * y; } } else { const e = 1 / (1 + Math.exp(-z)) - q[2]; g[0] += e * q[0]; g[1] += e * q[1]; gb += e; } }); const lr = .5 / tr.length / (hinge ? Math.max(1, c) : 1); w = [w[0] - lr * (g[0] + (hinge ? w[0] : 0)), w[1] - lr * (g[1] + (hinge ? w[1] : 0))]; b -= lr * gb; } return q => w[0] * q[0] + w[1] * q[1] + b >= 0 ? 1 : 0; }
    function go() { let pred; const a = algo();
      if (a === "knn") pred = q => { const d = tr.map(p => [Math.hypot(p[0] - q[0], p[1] - q[1]), p[2]]).sort((u, v) => u[0] - v[0]).slice(0, k()); return d.filter(v => v[1]).length * 2 > d.length ? 1 : 0; };
      else if (a === "tree") { const t = grow(tr, depth()); pred = q => walk(t, q); }
      else if (a === "forest") { const r = rng(5), ts = []; for (let i = 0; i < 25; i++) ts.push(grow(tr.map(() => tr[Math.floor(r() * tr.length)]), depth(), r)); pred = q => ts.filter(t => walk(t, q)).length * 2 > ts.length ? 1 : 0; }
      else pred = linear(a === "svm", Math.pow(10, C()));
      const F = frame(x, [-1.8, 2.8], [-1.4, 1.9], "feature 1", "feature 2"), g = 46; for (let i = 0; i < g; i++) for (let j = 0; j < g; j++) { const px = -1.8 + 4.6 * (i + .5) / g, py = -1.4 + 3.3 * (j + .5) / g; x.globalAlpha = .16; x.fillStyle = pred([px, py]) ? css("--yes") : css("--no"); x.fillRect(F.sx(px) - 3.6, F.sy(py) - 2.4, 7.2, 4.8); } x.globalAlpha = 1;
      tr.forEach(q => dot(x, F.sx(q[0]), F.sy(q[1]), q[2] ? css("--yes") : css("--no"), 3));
      const acc = P => P.filter(q => pred(q) === q[2]).length / P.length; o.textContent = "90 training points shown; 200 holdout points scored but not drawn\ntraining accuracy " + f(acc(tr), 3) + "   holdout accuracy " + f(acc(te), 3) + "\nactive setting: " + (a === "knn" ? "k = " + k() : a === "tree" || a === "forest" ? "depth = " + depth() : a === "svm" ? "C = " + f(Math.pow(10, C()), 2) : "none") + (acc(tr) - acc(te) > .08 ? "\nThe gap between the two is the model memorizing training points." : ""); }
    go();
  });
  /* ---------- 9. split / leakage ---------- */
  lab("split", "Split strategy and leakage", "Model evaluation", "Your goal is to predict for a machine you have never seen. Which split gives an honest test?", box => {
    const rows = []; "ABCDEF".split("").forEach(m => { for (let t = 0; t < 4; t++) rows.push({ m, t }); }); const g = h("div", { class: "cellgrid", style: "grid-template-columns:repeat(8,1fr);max-width:340px" }), o = out(box);
    const how = select(box, "Split", [["rand", "random rows"], ["group", "by machine (group split)"], ["time", "by time (last readings are test)"]], go); box.appendChild(g);
    function go() { const r = rng(4), k = how(); let test; if (k === "rand") { const idx = rows.map((_, i) => i).sort(() => r() - .5).slice(0, 6); test = i => idx.includes(i); } else if (k === "group") test = i => rows[i].m === "E" || rows[i].m === "F"; else test = i => rows[i].t === 3;
      g.textContent = ""; rows.forEach((q, i) => g.appendChild(h("i", { style: "background:" + (test(i) ? css("--yes") : css("--no")) + ";color:#fff;font-style:normal;font-size:.7rem;display:flex;align-items:center;justify-content:center", text: q.m + (q.t + 1) })));
      const tm = new Set(rows.filter((_, i) => test(i)).map(q => q.m)), trm = new Set(rows.filter((_, i) => !test(i)).map(q => q.m)), both = [...tm].filter(m => trm.has(m)).length, fut = rows.filter((q, i) => test(i) && rows.some((p, j) => !test(j) && p.m === q.m && p.t > q.t)).length;
      o.textContent = "24 readings: 6 machines (A-F) x 4 time steps. red = test, blue = train\nmachines in BOTH train and test: " + both + "\ntest readings that are older than a training reading from the same machine: " + fut + "\n" + (k === "rand" ? "Random rows leak twice: the model has seen each test machine, and sometimes its future." : k === "group" ? "Whole machines are held out: the honest test for 'new machine' questions." : "Only the past trains: the honest test for 'next reading of known machines' questions."); }
    go();
  });
  /* ---------- 10. clustering ---------- */
  lab("cluster", "K-means and DBSCAN", "Unsupervised", "Run k-means with k = 2 on the moons. Then switch to DBSCAN. Why does one follow the shapes?", box => {
    const x = canvas(box, W, H, "Scatter of points colored by assigned cluster"), o = out(box), pal = ["--no", "--yes", "--good", "--warn", "--accent", "--muted"];
    const shape = select(box, "Data", [["blobs", "three blobs"], ["moons", "two moons"]], go), algo = select(box, "Method", [["km", "k-means"], ["db", "DBSCAN"]], go), k = slider(box, "k (k-means)", 1, 6, 1, 3, v => v, go), eps = slider(box, "eps (DBSCAN)", .1, 1, .05, .3, v => f(v), go), mp = slider(box, "min_samples", 2, 10, 1, 4, v => v, go);
    function go() { const r = rng(21), P = []; if (shape() === "blobs") [[0, 0], [2.2, .3], [1, 1.8]].forEach(c => { for (let i = 0; i < 40; i++) P.push([c[0] + .35 * gauss(r), c[1] + .35 * gauss(r)]); }); else for (let i = 0; i < 120; i++) { const c = i % 2, a = r() * Math.PI; P.push([c ? 1 - Math.cos(a) + .08 * gauss(r) : Math.cos(a) + .08 * gauss(r), c ? .5 - Math.sin(a) + .08 * gauss(r) : Math.sin(a) + .08 * gauss(r)]); }
      let lab, msg; if (algo() === "km") { const rr = rng(2); let C = Array.from({ length: k() }, () => P[Math.floor(rr() * P.length)].slice()); for (let it = 0; it < 30; it++) { lab = P.map(p => { let b = 0, bd = 1e9; C.forEach((c, i) => { const d = (p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2; if (d < bd) { bd = d; b = i; } }); return b; }); C = C.map((c, i) => { const m = P.filter((_, j) => lab[j] === i); return m.length ? [mean(m.map(q => q[0])), mean(m.map(q => q[1]))] : c; }); }
        const inertia = P.reduce((s, p, i) => s + (p[0] - C[lab[i]][0]) ** 2 + (p[1] - C[lab[i]][1]) ** 2, 0); msg = "k-means, k = " + k() + ": inertia (sum of squared distances to centers) = " + f(inertia, 2) + "\nInertia always falls as k grows, so it cannot choose k on its own."; }
      else { lab = new Array(P.length).fill(-2); let c = -1; const nb = i => P.map((q, j) => j).filter(j => Math.hypot(P[i][0] - P[j][0], P[i][1] - P[j][1]) <= eps()); for (let i = 0; i < P.length; i++) { if (lab[i] !== -2) continue; const N = nb(i); if (N.length < mp()) { lab[i] = -1; continue; } c++; lab[i] = c; const Q = N.slice(); while (Q.length) { const j = Q.pop(); if (lab[j] === -1) lab[j] = c; if (lab[j] !== -2) continue; lab[j] = c; const M = nb(j); if (M.length >= mp()) Q.push(...M); } }
        msg = "DBSCAN: " + (c + 1) + " clusters, " + lab.filter(v => v === -1).length + " points labeled noise (hollow)\nIt joins points that have at least min_samples neighbors within eps."; }
      const F = frame(x, [-1.6, 3.2], [-1.2, 2.8], "feature 1", "feature 2"); P.forEach((p, i) => dot(x, F.sx(p[0]), F.sy(p[1]), lab[i] < 0 ? css("--muted") : css(pal[lab[i] % 6]), 3, lab[i] < 0)); o.textContent = msg; }
    go();
  });
  /* ---------- 11. PCA ---------- */
  lab("pca", "PCA: direction of most variance", "Dimensionality reduction", "Raise the correlation toward 1. What happens to the share of variance on the first component, and why?", box => {
    const x = canvas(box, W, H, "Scatter of two correlated sensors with the first principal axis drawn"), o = out(box), rho = slider(box, "Correlation between sensors", 0, .98, .02, .8, v => f(v), go);
    function go() { const r = rng(8), P = []; for (let i = 0; i < 80; i++) { const a = gauss(r), b = gauss(r); P.push([a, rho() * a + Math.sqrt(1 - rho() * rho()) * b]); }
      const mx = mean(P.map(p => p[0])), my = mean(P.map(p => p[1])), a = mean(P.map(p => (p[0] - mx) ** 2)), d = mean(P.map(p => (p[1] - my) ** 2)), b = mean(P.map(p => (p[0] - mx) * (p[1] - my))), tr = a + d, det = a * d - b * b, l1 = tr / 2 + Math.sqrt(tr * tr / 4 - det), l2 = tr - l1, v = Math.abs(b) > 1e-9 ? [l1 - d, b] : [1, 0], nrm = Math.hypot(v[0], v[1]), u = [v[0] / nrm, v[1] / nrm];
      const F = frame(x, [-3, 3], [-3, 3], "sensor 1 (standardized)", "sensor 2"); P.forEach(p => dot(x, F.sx(p[0]), F.sy(p[1]), css("--no"), 2.5)); x.strokeStyle = css("--yes"); x.lineWidth = 2; x.beginPath(); x.moveTo(F.sx(mx - 2.6 * u[0]), F.sy(my - 2.6 * u[1])); x.lineTo(F.sx(mx + 2.6 * u[0]), F.sy(my + 2.6 * u[1])); x.stroke();
      o.textContent = "covariance matrix [[" + f(a) + ", " + f(b) + "], [" + f(b) + ", " + f(d) + "]]\neigenvalues " + f(l1) + " and " + f(l2) + "\nPC1 direction (" + f(u[0]) + ", " + f(u[1]) + ") holds " + f(100 * l1 / (l1 + l2), 1) + "% of the variance\nKeeping only PC1 throws away " + f(100 * l2 / (l1 + l2), 1) + "% (the reconstruction error)."; }
    go();
  });
  /* ---------- 12. anomaly ---------- */
  lab("anomaly", "Anomaly threshold on a sensor trace", "Anomaly detection", "Lower the threshold until all three injected faults are caught. How many false alarms did that cost?", box => {
    const r = rng(31), y = []; for (let i = 0; i < 80; i++) y.push(50 + 2 * Math.sin(i / 6) + 1.2 * gauss(r)); const inj = [22, 47, 68]; y[22] += 7; y[47] -= 6; y[68] += 5;
    const x = canvas(box, W, 200, "Sensor trace with flagged points"), o = out(box), how = select(box, "Rule", [["z", "z-score: |x - mean| > k * sd"], ["iqr", "IQR fence: beyond k * IQR from the quartiles"]], go), k = slider(box, "k", 1, 4, .1, 3, v => f(v, 1), go);
    function go() { const m = mean(y), s = sd(y), q1 = quant(y, .25), q3 = quant(y, .75), flag = y.map(v => how() === "z" ? Math.abs(v - m) > k() * s : v < q1 - k() * (q3 - q1) || v > q3 + k() * (q3 - q1));
      x.clearRect(0, 0, W, 200); const sx = i => 34 + i / 79 * (W - 46), sy = v => 172 - (v - 40) / 20 * 160; ticks(x, sx, sy, [0, 20, 40, 60, 79], [40, 45, 50, 55, 60], 34, 172, "reading number", "sensor value"); x.strokeStyle = css("--line"); x.beginPath(); y.forEach((v, i) => i ? x.lineTo(sx(i), sy(v)) : x.moveTo(sx(i), sy(v))); x.stroke(); y.forEach((v, i) => dot(x, sx(i), sy(v), flag[i] ? css("--yes") : css("--no"), flag[i] ? 4 : 2));
      const caught = inj.filter(i => flag[i]).length, fa = flag.filter((v, i) => v && !inj.includes(i)).length; o.textContent = "80 temperature readings (deg C); 3 faults were injected at positions 22, 47, 68\nflagged " + flag.filter(Boolean).length + " | injected faults caught " + caught + " of 3 | false alarms " + fa + "\nA lower k catches more faults and raises more false alarms. The right k depends on what each costs."; }
    go();
  });
  /* ---------- 13. forecasting ---------- */
  lab("forecast", "Forecast methods and walk-forward backtest", "Time series", "Which method beats seasonal-naive on this series? If none does, what does that tell you?", box => {
    const r = rng(17), y = []; for (let t = 0; t < 60; t++) y.push(200 + 1.5 * t + 30 * Math.sin(2 * Math.PI * t / 12) + 8 * gauss(r));
    const x = canvas(box, W, 220, "Monthly demand with one-step-ahead forecasts over the last 12 months"), o = out(box), m = select(box, "Method", [["naive", "naive (last month)"], ["snaive", "seasonal-naive (same month last year)"], ["ma", "moving average"], ["ses", "simple exponential smoothing"]], go), w = slider(box, "Moving-average window", 2, 12, 1, 3, v => v + " mo", go), al = slider(box, "Smoothing alpha", .05, 1, .05, .3, v => f(v), go);
    function fc(t, k) { const hst = y.slice(0, t); if (k === "naive") return hst[t - 1]; if (k === "snaive") return hst[t - 12]; if (k === "ma") return mean(hst.slice(-w())); let l = hst[0]; for (let i = 1; i < t; i++) l = al() * hst[i] + (1 - al()) * l; return l; }
    function go() { const T = []; for (let t = 48; t < 60; t++) T.push(t); const P = T.map(t => fc(t, m())), mae = k => mean(T.map(t => Math.abs(y[t] - fc(t, k))));
      x.clearRect(0, 0, W, 220); const sx = t => 38 + t / 59 * (W - 50), sy = v => 192 - (v - 150) / 200 * 180; ticks(x, sx, sy, [0, 12, 24, 36, 48, 59], [150, 200, 250, 300, 350], 38, 192, "month", "units"); x.strokeStyle = css("--no"); x.lineWidth = 1.5; x.beginPath(); y.forEach((v, t) => t ? x.lineTo(sx(t), sy(v)) : x.moveTo(sx(t), sy(v))); x.stroke(); T.forEach((t, i) => dot(x, sx(t), sy(P[i]), css("--yes"), 3.5));
      o.textContent = "60 months of demand (units). Each red dot is a forecast made using only earlier months.\nwalk-forward MAE over the last 12 months:\n  this method      " + f(mae(m()), 1) + " units\n  naive            " + f(mae("naive"), 1) + "\n  seasonal-naive   " + f(mae("snaive"), 1) + "\nA model earns its place only by beating the seasonal-naive line."; }
    go();
  });
  /* ---------- 14. neural network ---------- */
  lab("nn", "Tiny neural network: forward pass and one gradient step", "Deep learning", "Press the step button ten times. Does the loss fall every time? Switch activation and repeat.", box => {
    let W1, b1, W2, b2; const init = () => { W1 = [[.5, -.6], [.3, .8]]; b1 = [.1, -.1]; W2 = [.7, -.4]; b2 = 0; }; init(); const o = out(box);
    const x1 = slider(box, "Input x1 (temp, scaled)", -2, 2, .1, 1, v => f(v, 1), go), x2 = slider(box, "Input x2 (vibration, scaled)", -2, 2, .1, .5, v => f(v, 1), go), act = select(box, "Hidden activation", [["relu", "ReLU"], ["tanh", "tanh"], ["sig", "sigmoid"]], () => { init(); go(); }), tgt = select(box, "True label", [["1", "1 (failed)"], ["0", "0 (ran fine)"]], go);
    const A = { relu: [z => Math.max(0, z), z => z > 0 ? 1 : 0], tanh: [Math.tanh, z => 1 - Math.tanh(z) ** 2], sig: [z => 1 / (1 + Math.exp(-z)), z => { const s = 1 / (1 + Math.exp(-z)); return s * (1 - s); }] };
    function fwd() { const X = [x1(), x2()], z = W1.map((w, i) => w[0] * X[0] + w[1] * X[1] + b1[i]), a = z.map(A[act()][0]), zo = W2[0] * a[0] + W2[1] * a[1] + b2, p = 1 / (1 + Math.exp(-zo)), y = +tgt(); return { X, z, a, zo, p, y, loss: -(y * Math.log(p) + (1 - y) * Math.log(1 - p)) }; }
    box.appendChild(h("div", null, [h("button", { class: "btn sm", type: "button", text: "Take one gradient step (learning rate 0.5)", onclick: () => { const s = fwd(), d = s.p - s.y, da = [d * W2[0], d * W2[1]], dz = da.map((v, i) => v * A[act()][1](s.z[i])); W2 = W2.map((w, i) => w - .5 * d * s.a[i]); b2 -= .5 * d; W1 = W1.map((w, i) => [w[0] - .5 * dz[i] * s.X[0], w[1] - .5 * dz[i] * s.X[1]]); b1 = b1.map((b, i) => b - .5 * dz[i]); go(); } })]));
    function go() { const s = fwd(); o.textContent = "2 inputs -> 2 hidden units -> 1 output\nhidden z = W1*x + b1 = [" + s.z.map(v => f(v, 3)).join(", ") + "]\nhidden a = " + act() + "(z)  = [" + s.a.map(v => f(v, 3)).join(", ") + "]\noutput z = " + f(s.zo, 3) + "  ->  p(fail) = sigmoid = " + f(s.p, 3) + "\nlog-loss against label " + s.y + " = " + f(s.loss, 4) + "\nweights now: W1 = " + JSON.stringify(W1.map(r => r.map(v => +f(v, 2)))) + ", W2 = " + JSON.stringify(W2.map(v => +f(v, 2))); }
    go();
  });
  /* ---------- 15. TF-IDF ---------- */
  lab("tfidf", "TF-IDF and cosine similarity", "NLP", "Why does 'the' get a low weight in every note while 'bearing' gets a high one?", box => {
    const docs = ["the bearing on the conveyor motor is noisy and hot", "replaced the worn bearing and greased the motor shaft", "the label printer jams and the labels are misaligned", "printer ribbon replaced and label alignment calibrated", "hydraulic press leaks oil at the seal", "replaced the hydraulic seal and topped up the oil"], tok = docs.map(d => d.split(" ")), vocab = Array.from(new Set(tok.flat())), N = docs.length;
    const idf = {}; vocab.forEach(w => idf[w] = Math.log((1 + N) / (1 + tok.filter(t => t.includes(w)).length)) + 1);
    const vec = t => { const v = {}; t.forEach(w => v[w] = (v[w] || 0) + 1); let n = 0; Object.keys(v).forEach(w => { v[w] *= idf[w]; n += v[w] * v[w]; }); n = Math.sqrt(n); Object.keys(v).forEach(w => v[w] /= n); return v; }, V = tok.map(vec), cos = (a, b) => Object.keys(a).reduce((s, w) => s + a[w] * (b[w] || 0), 0);
    const o = out(box), pick = select(box, "Maintenance note", docs.map((d, i) => [i, (i + 1) + ". " + d]), go);
    function go() { const i = +pick(), top = Object.entries(V[i]).sort((a, b) => b[1] - a[1]).slice(0, 5), sim = V.map((v, j) => [j, cos(V[i], v)]).filter(s => s[0] !== i).sort((a, b) => b[1] - a[1]);
      o.textContent = "note " + (i + 1) + ": \"" + docs[i] + "\"\n\nhighest TF-IDF terms: " + top.map(t => t[0] + " " + f(t[1])).join(", ") + "\nweight of 'the': " + f(V[i].the || 0) + " (appears in " + tok.filter(t => t.includes("the")).length + " of 6 notes)\n\nmost similar notes by cosine similarity:\n" + sim.slice(0, 3).map(s => "  " + f(s[1]) + "  note " + (s[0] + 1) + ": " + docs[s[0]]).join("\n") + "\n\nidf(w) = ln((1 + 6) / (1 + notes containing w)) + 1, vectors scaled to length 1 (scikit-learn's default)."; }
    go();
  });
  /* ---------- 16. convolution ---------- */
  lab("conv", "Image filters: convolution on pixels", "Computer vision", "Which filter makes the scratch stand out most? Which hides it?", box => {
    const n = 12, img = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (j < 6 ? 60 : 180) + ((i === j + 2 || i === j + 3) && j > 1 && j < 9 ? 70 : 0)));
    const K = { edge_v: [[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]], edge_h: [[-1, -2, -1], [0, 0, 0], [1, 2, 1]], blur: [[1, 1, 1], [1, 1, 1], [1, 1, 1]].map(r => r.map(v => v / 9)), sharpen: [[0, -1, 0], [-1, 5, -1], [0, -1, 0]] };
    const g1 = h("div", { class: "cellgrid", style: "grid-template-columns:repeat(12,1fr);max-width:150px" }), g2 = h("div", { class: "cellgrid", style: "grid-template-columns:repeat(10,1fr);max-width:150px" }), o = out(box), pick = select(box, "3x3 filter", [["edge_v", "vertical edges (Sobel x)"], ["edge_h", "horizontal edges (Sobel y)"], ["blur", "blur (mean)"], ["sharpen", "sharpen"]], go);
    box.appendChild(h("div", { class: "row" }, [h("div", null, [h("p", { class: "small muted", text: "input 12x12" }), g1]), h("div", null, [h("p", { class: "small muted", text: "output 10x10" }), g2])]));
    const paint = (g, M) => { g.textContent = ""; const fl = M.flat().map(Math.abs), mx = Math.max(...fl) || 1; M.flat().forEach(v => { const c = Math.round(255 * Math.abs(v) / mx); g.appendChild(h("i", { style: "background:rgb(" + c + "," + c + "," + c + ")" })); }); };
    function go() { const k = K[pick()], O = Array.from({ length: n - 2 }, (_, i) => Array.from({ length: n - 2 }, (_, j) => { let s = 0; for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) s += img[i + a][j + b] * k[a][b]; return s; })); paint(g1, img); paint(g2, O);
      o.textContent = "A grey part (left dark, right bright) with a diagonal scratch.\nkernel:\n" + k.map(r => "  [" + r.map(v => f(v, 2)).join(", ") + "]").join("\n") + "\nEach output pixel = sum of (3x3 patch x kernel). Output shows |value|, brightest = " + f(Math.max(...O.flat().map(Math.abs)), 0) + ".\nA CNN learns kernels like these from labeled images instead of having them typed in."; }
    go();
  });
  /* ---------- 17. navigator ---------- */
  D.navIds = ["logreg", "tree", "rf", "histgb", "knn", "svm-linear", "ridge", "lasso", "rf-reg", "gbr", "quantile", "ets", "sarima", "tree-fc", "exog-fc", "kmeans", "gmm", "dbscan", "hier", "iqr-z", "iforest", "lof", "tfidf", "text-clf", "embeddings", "llm-rag", "img-clf", "transfer", "cnn", "ae-anomaly", "segmentation"];
  D.labs.navigator = { title: "Model selection navigator", family: "Model selection", make(box) {
    const o = h("div", { class: "stack", "aria-live": "polite" });
    const task = select(box, "Task", [["clf", "predict a category"], ["reg", "predict a number"], ["fc", "forecast over time"], ["clu", "find groups, no labels"], ["ano", "find rare unusual cases"], ["txt", "classify or search text"], ["img", "classify or inspect images"]], go), lab = select(box, "Labels", [["yes", "plenty of labeled examples"], ["few", "only a few labels"], ["no", "no labels"]], go), n = select(box, "Rows", [["s", "under 1,000"], ["m", "1,000 to 100,000"], ["l", "over 100,000"]], go), imb = select(box, "Rare positive class", [["n", "no"], ["y", "yes (under about 10%)"]], go), interp = select(box, "Must explain each prediction", [["n", "no"], ["y", "yes"]], go), lat = select(box, "Prediction speed", [["b", "batch is fine"], ["f", "milliseconds, small device"]], go);
    box.appendChild(o);
    function go() { const t = task(), R = { c: [], base: "", prep: "", split: "", met: "", lim: [] }, add = (id, why) => R.c.push([id, why]);
      if (t === "clf") { R.base = "DummyClassifier (most frequent class), then logistic regression."; add("logreg", "fast, coefficients readable, strong first model"); if (interp() === "y") add("tree", "rules a person can follow; keep it shallow"); else { add("rf", "handles interactions with little tuning"); add("histgb", "usually the best accuracy on tables" + (n() === "l" ? ", and built for large data" : "")); } if (n() === "s") add("knn", "works on small data once features are scaled"); if (lat() === "f") add("svm-linear", "tiny model, one dot product per prediction"); R.prep = "Impute; scale for linear, kNN and SVM models; one-hot encode categories; all inside a Pipeline."; R.split = "Stratified holdout plus stratified k-fold. Use a group split if rows share a machine, customer or batch."; R.met = imb() === "y" ? "Precision, recall and PR AUC; choose the threshold from costs. Not accuracy." : "ROC AUC and log-loss; accuracy only next to the dummy score."; if (imb() === "y") R.lim.push("Try class_weight='balanced' before resampling; resample only inside training folds."); }
      else if (t === "reg") { R.base = "DummyRegressor (mean or median)."; add("ridge", "stable linear start, handles correlated inputs"); if (interp() === "y") add("lasso", "drops weak inputs so the model is short enough to read"); else { add("rf-reg", "nonlinear effects without tuning"); add("gbr", "usually lowest error on tables"); } add("quantile", "when you need a range (P10 to P90), not one number"); R.prep = "Impute, scale for linear models, consider log of skewed targets."; R.split = "Holdout plus k-fold; group or time split if rows are related."; R.met = "MAE in the target's units, RMSE if big misses hurt more; always next to the baseline."; R.lim.push("Trees cannot predict beyond the range they saw; linear models can, for better or worse."); }
      else if (t === "fc") { R.base = "Seasonal-naive (same period last cycle)."; add("ets", "trend and season with few data points"); add("sarima", "when autocorrelation structure matters and the series is long enough"); if (n() !== "s") add("tree-fc", "many series or outside drivers such as price and promotions"); add("exog-fc", "when known future inputs exist"); R.prep = "Build lag and calendar features using past values only."; R.split = "Walk-forward (expanding window). Never shuffle time."; R.met = "MAE or MASE per horizon, against seasonal-naive."; R.lim.push("Forecast error grows with horizon; report it per horizon."); }
      else if (t === "clu") { R.base = "One group (no segmentation) and a simple business rule."; add("kmeans", "round, similar-size groups; fast"); add("gmm", "overlapping groups with a probability for each"); add("dbscan", "odd shapes and noise points"); add("hier", "small data and a tree of groups to show people"); R.prep = "Scale features. Reduce with PCA if there are many."; R.split = "No labels to hold out; check stability by re-running on resamples."; R.met = "Silhouette plus whether a domain expert can name each group."; R.lim.push("Clusters are a description, not ground truth."); }
      else if (t === "ano") { R.base = "IQR or z-score limits per sensor."; add("iqr-z", "transparent and often enough"); add("iforest", "many features, no labels"); add("lof", "anomalies that are only odd relative to their neighbors"); if (lab() !== "no") add("histgb", "if you have even a few hundred labeled faults, supervised wins"); R.prep = "Scale; remove known bad periods from the training window."; R.split = "Time-ordered; judge on later data with whatever labels exist."; R.met = "Precision at the number of alerts the team can handle, and faults caught."; R.lim.push("Unusual is not the same as faulty; someone must review alerts."); }
      else if (t === "txt") { R.base = "Keyword rules or most-frequent class."; add("tfidf", "strong, cheap features for short technical text"); add("text-clf", "TF-IDF plus logistic regression or linear SVM"); add("embeddings", "when wording varies or labels are few"); if (lab() === "few" || lab() === "no") add("llm-rag", "zero-shot labeling or search over documents; check outputs by hand"); R.prep = "Lowercase, keep part numbers and codes, n-grams (1, 2)."; R.split = "Stratified; group by author or asset if they repeat."; R.met = "Macro-F1 across categories; confusion matrix by category."; R.lim.push("Text models learn the writers' habits; retest when forms or staff change."); }
      else { R.base = "A threshold on a hand-made feature (mean brightness, edge count)."; add("img-clf", "pixels to class"); add("transfer", "the practical route with hundreds, not millions, of images"); add("cnn", "what the pretrained network is made of"); add("ae-anomaly", "when you have good parts only and almost no defect images"); add("segmentation", "when you need the defect's location and size"); R.prep = "Fixed lighting and framing matter more than the model. Resize and normalize; augment training images only."; R.split = "Split by part or batch, not by image, so near-duplicates do not cross."; R.met = "Recall on defects at a fixed false-reject rate."; R.lim.push("Performance drops when camera, lighting or product changes."); }
      if (lab() === "no" && (t === "clf" || t === "reg")) R.lim.unshift("With no labels you cannot train or score this task. Label a few hundred rows first, or reframe as clustering or anomaly detection.");
      if (lab() === "few" && t !== "clu") R.lim.push("With few labels prefer simple models and see the semi-supervised page.");
      if (n() === "s") R.lim.push("Under 1,000 rows: keep models simple, use repeated cross-validation, expect wide uncertainty.");
      if (interp() === "y") R.lim.push("If each prediction must be explained, weigh a small accuracy loss against a model people can read.");
      o.textContent = ""; o.appendChild(h("p", null, [h("b", { text: "Candidates to try, in order" })])); R.c.forEach(c => { const m = D.models.find(x => x.id === c[0]); o.appendChild(h("div", { class: "item" }, [h("a", { href: "#m-" + c[0], class: "t", text: m ? m.n : c[0] }), h("span", { class: "meta", text: c[1] })])); });
      o.appendChild(h("dl", { class: "kv" }, [["Baseline first", R.base], ["Preprocessing", R.prep], ["Split", R.split], ["Metrics", R.met]].flatMap(r => [h("dt", { text: r[0] }), h("dd", { text: r[1] })]))); o.appendChild(h("ul", { class: "tight" }, R.lim.map(l => h("li", { text: l })))); }

    go(); } };
  D.labKit = { lab, slider, select, canvas, ticks, frame, out, css, rng, gauss, f, dot, mean, sd, quant, W, H };
})();
