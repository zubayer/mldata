/* V4 guides: a picture of the data for every model ("Picture it"), the find → decide → next chain on model,
   module and concept pages, and the filterable, comparable model library. Pictures are inline SVG drawn from
   small seeded demo data: they teach the shape of the idea, not measured results. */
"use strict";
(function () {
  const D = window.MLDATA, h = (...a) => D.h(...a), NS = "http://www.w3.org/2000/svg";
  /* ---------- tiny SVG kit ---------- */
  function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const gauss = r => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
  function el(tag, at, kids) { const e = document.createElementNS(NS, tag); for (const k in at || {}) e.setAttribute(k, at[k]); (kids || []).forEach(c => c && e.appendChild(c)); return e; }
  const W = 320, H = 200, P = { l: 34, r: 10, t: 10, b: 30 };
  function chart(xl, yl, xr, yr, noAxes) {
    const g = el("g"), sx = v => P.l + (v - xr[0]) / (xr[1] - xr[0]) * (W - P.l - P.r), sy = v => H - P.b - (v - yr[0]) / (yr[1] - yr[0]) * (H - P.t - P.b);
    if (!noAxes) {
      g.appendChild(el("line", { x1: P.l, y1: H - P.b, x2: W - P.r, y2: H - P.b, class: "ax" })); g.appendChild(el("line", { x1: P.l, y1: P.t, x2: P.l, y2: H - P.b, class: "ax" }));
      const t1 = el("text", { x: (P.l + W - P.r) / 2, y: H - 6, class: "axl", "text-anchor": "middle" }); t1.textContent = xl; g.appendChild(t1);
      const t2 = el("text", { x: 10, y: (P.t + H - P.b) / 2, class: "axl", "text-anchor": "middle", transform: "rotate(-90 10 " + (P.t + H - P.b) / 2 + ")" }); t2.textContent = yl; g.appendChild(t2);
    }
    return { g, sx, sy, dot: (x, y, c, r) => g.appendChild(el("circle", { cx: sx(x), cy: sy(y), r: r || 3.2, class: c || "pa" })), path: (pts, c) => g.appendChild(el("path", { d: pts.map((p, i) => (i ? "L" : "M") + sx(p[0]).toFixed(1) + " " + sy(p[1]).toFixed(1)).join(" "), class: c || "ln" })), text: (x, y, s, c, anchor) => { const t = el("text", { x: sx(x), y: sy(y), class: c || "lbl", "text-anchor": anchor || "start" }); t.textContent = s; g.appendChild(t); }, rect: (x0, y0, x1, y1, c) => g.appendChild(el("rect", { x: Math.min(sx(x0), sx(x1)), y: Math.min(sy(y0), sy(y1)), width: Math.abs(sx(x1) - sx(x0)), height: Math.abs(sy(y1) - sy(y0)), class: c || "box" })) };
  }
  const range = (a, b, n) => Array.from({ length: n }, (_, i) => a + (b - a) * i / (n - 1));
  /* two-class blobs */
  function blobs(r, n, sep) { const pts = []; for (let i = 0; i < n; i++) { const c = i % 2; pts.push([c ? 6 + gauss(r) * 1.3 : 4 - sep + gauss(r) * 1.3, c ? 6 + gauss(r) * 1.3 : 4 - sep + gauss(r) * 1.3, c]); } return pts; }
  const PICS = {
    line: c => { const r = rng(1); const f = x => 2 + 0.7 * x; range(0.5, 9.5, 24).forEach(x => c.dot(x, f(x) + gauss(r) * 0.8)); c.path([[0, f(0)], [10, f(10)]]); c.text(6.2, 3, "residual = gap to the line", "lbl"); },
    curve: c => { const r = rng(2); const f = x => 1 + 1.8 * x - 0.16 * x * x; range(0.3, 9.7, 26).forEach(x => c.dot(x, f(x) + gauss(r) * 0.6)); c.path(range(0, 10, 40).map(x => [x, f(x)])); c.path(range(0.3, 9.7, 60).map(x => [x, f(x) + Math.sin(x * 4) * 0.9]), "ln2"); c.text(0.5, 7.4, "teal: degree 2   dashed: too wiggly", "lbl"); },
    shrink: c => { const co = [3.2, -2.4, 1.6, 0.9, -0.5, 0.3], a = [1, 0.55, 0.15]; co.forEach((v, i) => a.forEach((s, j) => { const x = i * 1.6 + j * 0.45 + 0.4, y = v * s; c.rect(x, 0, x + 0.38, y, ["bar1", "bar2", "bar3"][j]); })); c.path([[0, 0], [10, 0]], "ax"); c.text(0.3, 3.6, "dark → light: stronger penalty, smaller coefficients", "lbl"); },
    counts: c => { const r = rng(3); range(0.5, 9.5, 30).forEach(x => { const lam = Math.exp(0.2 + 0.2 * x); let k = 0, p = Math.exp(-lam), s = p, u = r(); while (u > s && k < 30) { k++; p *= lam / k; s += p; } c.dot(x, k); }); c.path(range(0, 10, 40).map(x => [x, Math.exp(0.2 + 0.2 * x)])); },
    neighbors: c => { const r = rng(4), pts = blobs(r, 40, 0.6); pts.forEach(p => c.dot(p[0], p[1], p[2] ? "pb" : "pa")); const q = [5.1, 5]; const d = pts.map(p => [Math.hypot(p[0] - q[0], p[1] - q[1]), p]).sort((a, b) => a[0] - b[0]).slice(0, 5); d.forEach(x => c.path([q, [x[1][0], x[1][1]]], "ln3")); c.dot(q[0], q[1], "pq", 5); c.text(5.4, 9.2, "new point: vote of its 5 nearest", "lbl"); },
    steps: c => { const r = rng(5); const f = x => 2 + 6 / (1 + Math.exp(-(x - 5) * 1.5)); range(0.3, 9.7, 30).forEach(x => c.dot(x, f(x) + gauss(r) * 0.6)); c.path([[0, 2.2], [3.1, 2.2], [3.1, 3.6], [5, 3.6], [5, 6.4], [6.8, 6.4], [6.8, 7.8], [10, 7.8]]); c.text(0.3, 9, "each step = one leaf's average", "lbl"); },
    forest: c => { const r = rng(6); const f = x => 2 + 6 / (1 + Math.exp(-(x - 5) * 1.5)); for (let k = 0; k < 5; k++) { const cut = 4 + r() * 2, lo = 2.6 + r(), hi = 7.2 + r(); c.path([[0, lo], [cut, lo], [cut, hi], [10, hi]], "ln3"); } c.path(range(0, 10, 50).map(x => [x, f(x)])); c.text(0.3, 9, "thin: single trees   teal: their average", "lbl"); },
    boost: c => { const f = x => 2 + 6 / (1 + Math.exp(-(x - 5) * 1.5)); [0, 0.45, 0.75, 0.92].forEach((a, i) => c.path(range(0, 10, 50).map(x => [x, 5 * (1 - a) + f(x) * a]), i === 3 ? "ln" : "ln3")); c.text(0.3, 9.2, "flat start, each tree corrects the rest", "lbl"); },
    tube: c => { const r = rng(7); const f = x => 5 + 2 * Math.sin(x / 1.6); range(0.3, 9.7, 30).forEach(x => { const y = f(x) + gauss(r) * 0.7; c.dot(x, y, Math.abs(y - f(x)) > 0.8 ? "pb" : "pa"); }); c.path(range(0, 10, 50).map(x => [x, f(x)])); c.path(range(0, 10, 50).map(x => [x, f(x) + 0.8]), "ln2"); c.path(range(0, 10, 50).map(x => [x, f(x) - 0.8]), "ln2"); c.text(0.3, 9.3, "red points outside the tube pull the curve", "lbl"); },
    robust: c => { const r = rng(8); range(0.5, 9.5, 20).forEach(x => c.dot(x, 1 + 0.6 * x + gauss(r) * 0.4)); [[8, 1], [8.8, 0.6], [9.4, 1.2]].forEach(p => c.dot(p[0], p[1], "pb")); c.path([[0, 1], [10, 7]]); c.path([[0, 1.9], [10, 5.2]], "ln2"); c.text(0.3, 9, "teal: robust fit   dashed: pulled by red glitches", "lbl"); },
    bands: c => { const r = rng(9); range(0.3, 9.7, 40).forEach(x => c.dot(x, 4 + 0.2 * x + gauss(r) * (0.3 + 0.25 * x))); [[-1.28, "ln2"], [0, "ln"], [1.28, "ln2"]].forEach(q => c.path(range(0, 10, 30).map(x => [x, 4 + 0.2 * x + q[0] * (0.3 + 0.25 * x)]), q[1])); c.text(0.3, 9.3, "lines: 10th, 50th, 90th percentile", "lbl"); },
    sigmoid: c => { const r = rng(10); range(0.2, 9.8, 34).forEach(x => { const p = 1 / (1 + Math.exp(-(x - 5) * 1.2)); c.dot(x, r() < p ? 1 : 0, r() < p ? "pb" : "pa"); }); c.path(range(0, 10, 50).map(x => [x, 1 / (1 + Math.exp(-(x - 5) * 1.2))])); c.path([[0, 0.5], [10, 0.5]], "ln2"); c.text(0.2, 0.56, "threshold 0.5 (move it by cost)", "lbl"); },
    blobs: c => { const r = rng(11), pts = blobs(r, 50, 0.4); pts.forEach(p => c.dot(p[0], p[1], p[2] ? "pb" : "pa")); c.g.appendChild(el("ellipse", { cx: c.sx(3.6), cy: c.sy(3.6), rx: 44, ry: 32, class: "ell" })); c.g.appendChild(el("ellipse", { cx: c.sx(6), cy: c.sy(6), rx: 44, ry: 32, class: "ell" })); c.path([[1, 9.4], [9.4, 1]], "ln"); },
    textbars: c => { const w = [["bearing", 7.5], ["noise", 6], ["vibration", 5.2], ["replaced", 3.4], ["the", 1], ["and", 0.8]]; w.forEach((x, i) => { c.rect(0, 9 - i * 1.5, x[1], 8.1 - i * 1.5, i < 4 ? "bar1" : "bar3"); c.text(x[1] + 0.2, 8.3 - i * 1.5, x[0], "lbl"); }); },
    tree: c => { const r = rng(12); for (let i = 0; i < 60; i++) { const x = r() * 10, y = r() * 10, cl = (x > 5 && y > 4) || (x < 2.5 && y > 7.5); c.dot(x, y, cl ? "pb" : "pa", 2.8); } c.path([[5, 0], [5, 10]]); c.path([[5, 4], [10, 4]]); c.path([[0, 7.5], [5, 7.5]], "ln2"); c.text(5.2, 9.3, "x > 5 and y > 4 → red", "lbl"); },
    margin: c => { const r = rng(13), pts = blobs(r, 40, 1.4); pts.forEach(p => c.dot(p[0], p[1], p[2] ? "pb" : "pa")); c.path([[0.5, 9.5], [9.5, 0.5]]); c.path([[0, 8.4], [8.4, 0]], "ln2"); c.path([[1.6, 10], [10, 1.6]], "ln2"); c.text(0.3, 0.6, "dashed: edges of the widest empty street", "lbl"); },
    regions: c => { const r = rng(14); const cs = [[2.5, 2.5, "pa"], [7.5, 3, "pb"], [5, 7.5, "pc"]]; cs.forEach(k => { for (let i = 0; i < 15; i++) c.dot(k[0] + gauss(r) * 1.1, k[1] + gauss(r) * 1.1, k[2]); }); c.path([[5, 0], [5, 5]]); c.path([[5, 5], [0, 7]]); c.path([[5, 5], [10, 7]]); },
    votes: c => { const r = rng(15), pts = blobs(r, 40, 0.5); pts.forEach(p => c.dot(p[0], p[1], p[2] ? "pb" : "pa")); c.path([[0.5, 9.5], [9.5, 0.5]], "ln3"); c.path([[5, 0], [5, 10]], "ln3"); c.path([[0, 5], [10, 5]], "ln3"); c.path([[0.5, 8.6], [3.4, 5.6], [5, 5], [6.4, 3.4], [9, 0.6]]); c.text(0.3, 9.4, "thin: 3 models   teal: majority vote", "lbl"); },
    clusters: c => { const r = rng(16); const cs = [[2.5, 3, "pa"], [7.2, 2.8, "pb"], [5, 7.6, "pc"]]; cs.forEach(k => { for (let i = 0; i < 16; i++) c.dot(k[0] + gauss(r) * 0.9, k[1] + gauss(r) * 0.9, k[2]); c.dot(k[0], k[1], "pq", 5.5); }); c.text(0.3, 9.4, "big dots: cluster centres", "lbl"); },
    dendrogram: c => { const xs = [1, 2, 3.5, 4.5, 6.5, 7.5, 8.8]; xs.forEach(x => c.path([[x, 0], [x, 1]], "ln3")); const j = (a, b, y0a, y0b, y) => { c.path([[a, y0a], [a, y], [b, y], [b, y0b]]); return (a + b) / 2; }; const a = j(1, 2, 1, 1, 2), b = j(3.5, 4.5, 1, 1, 2.5), d = j(6.5, 7.5, 1, 1, 1.8), e = j(d, 8.8, 1.8, 1, 3.2), f = j(a, b, 2, 2.5, 4.2); j(f, e, 4.2, 3.2, 8.5); c.path([[0, 5.5], [10, 5.5]], "ln2"); c.text(0.2, 5.8, "cut here → 2 clusters", "lbl"); },
    dbscan: c => { const r = rng(17); for (let i = 0; i < 30; i++) { const t = r() * Math.PI; c.dot(3 + 2.4 * Math.cos(t) + gauss(r) * 0.25, 4 + 2.4 * Math.sin(t) + gauss(r) * 0.25, "pa"); } for (let i = 0; i < 18; i++) c.dot(7.6 + gauss(r) * 0.5, 2.6 + gauss(r) * 0.5, "pb"); [[8.8, 8.6], [1, 9], [9.4, 6]].forEach(p => c.dot(p[0], p[1], "pn")); c.text(5.5, 9.4, "grey: noise points", "lbl"); },
    ellipses: c => { const r = rng(18); for (let i = 0; i < 40; i++) { const k = i % 2; const a = gauss(r), b = gauss(r); c.dot(k ? 6.5 + a * 1.4 + b * 0.6 : 3.4 + a * 0.6, k ? 5.5 + a * 1.2 - b * 0.3 : 4 + b * 1.5, k ? "pb" : "pa"); } c.g.appendChild(el("ellipse", { cx: c.sx(3.4), cy: c.sy(4), rx: 20, ry: 46, class: "ell" })); c.g.appendChild(el("ellipse", { cx: c.sx(6.5), cy: c.sy(5.5), rx: 50, ry: 22, class: "ell", transform: "rotate(-35 " + c.sx(6.5) + " " + c.sy(5.5) + ")" })); },
    rings: c => { const r = rng(19); for (let i = 0; i < 46; i++) { const t = r() * 2 * Math.PI, k = i % 2, rad = k ? 4 : 1.6; c.dot(5 + rad * Math.cos(t) + gauss(r) * 0.2, 5 + rad * Math.sin(t) + gauss(r) * 0.2, k ? "pb" : "pa"); } },
    projection: c => { const r = rng(20); for (let i = 0; i < 40; i++) { const a = gauss(r) * 2.2, b = gauss(r) * 0.6; c.dot(5 + a * 0.8 - b * 0.6, 5 + a * 0.6 + b * 0.8, "pa"); } c.path([[1, 2], [9, 8]]); c.path([[6.2, 3.4], [3.8, 6.6]], "ln2"); c.text(6.4, 2.4, "PC1: most spread", "lbl"); c.text(1.2, 7.2, "PC2", "lbl"); },
    embedding: c => { const r = rng(21); [["pump", 2.5, 7.5, "pa"], ["bearing", 3.2, 6.4, "pa"], ["motor", 2, 6.2, "pa"], ["invoice", 7.6, 2.5, "pb"], ["payment", 8.2, 3.4, "pb"], ["supplier", 6.8, 3.6, "pb"]].forEach(p => { c.dot(p[1], p[2], p[3], 4); c.text(p[1] + 0.25, p[2] + 0.25, p[0], "lbl"); }); for (let i = 0; i < 10; i++) c.dot(r() * 10, r() * 10, "pn", 2); c.text(0.2, 0.4, "near = similar meaning; far-apart distances mean little", "lbl"); },
    fences: c => { const r = rng(22); const v = Array.from({ length: 200 }, () => 5 + gauss(r) * 1.2).concat([9.6, 0.4]); const bins = Array(20).fill(0); v.forEach(x => bins[Math.max(0, Math.min(19, Math.floor(x * 2)))]++); bins.forEach((n, i) => c.rect(i * 0.5, 0, i * 0.5 + 0.45, n / 3.5, "bar3")); c.path([[1.4, 0], [1.4, 10]], "ln2"); c.path([[8.6, 0], [8.6, 10]], "ln2"); c.text(8.7, 9, "fence", "lbl"); c.text(0.1, 9, "fence", "lbl"); },
    anomaly: c => { const r = rng(23); for (let i = 0; i < 50; i++) c.dot(5 + gauss(r) * 1.2, 5 + gauss(r) * 1.2, "pa"); [[9.2, 1.4], [1, 9], [8.8, 8.8]].forEach(p => c.dot(p[0], p[1], "pb", 4.5)); c.path([[7.5, 0], [7.5, 10]], "ln3"); c.text(7.7, 5, "1 cut isolates it", "lbl"); },
    series: c => { const r = rng(24); const y = []; let v = 5; for (let t = 0; t < 40; t++) { v = 0.8 * v + 1 + gauss(r) * 0.6; y.push([t / 4, v]); } c.path(y, "ln3"); const last = y[y.length - 1][1]; c.path([[9.75, last], [10, last]], "ln"); c.path(y.slice(-1).concat([[10, last]]), "ln2"); c.text(0.2, 9.3, "history; forecast continues from the last values", "lbl"); },
    seasonal: c => { const r = rng(25); const f = t => 4 + 0.25 * t + 1.6 * Math.sin(t * 2 * Math.PI / 2.5); const hist = range(0, 7.5, 60).map(t => [t, f(t) + gauss(r) * 0.3]); c.path(hist, "ln3"); c.path(range(7.5, 10, 20).map(t => [t, f(t)]), "ln"); c.path([[7.5, 0], [7.5, 10]], "ln2"); c.text(7.6, 0.4, "forecast →", "lbl"); },
    lags: c => { const rows = [["day", "y", "lag1", "lag7"], ["Mon", "52", "48", "50"], ["Tue", "55", "52", "53"], ["Wed", "49", "55", "51"]]; rows.forEach((row, i) => row.forEach((s, j) => { c.text(0.4 + j * 2.4, 9 - i * 2, s, i ? "lbl" : "lblb"); })); c.text(0.4, 0.6, "a series becomes a table of past values", "lbl"); },
    network: c => { const L = [[1.5, [2, 5, 8]], [5, [1.5, 4, 6.5, 9]], [8.5, [3.5, 6.5]]]; for (let k = 0; k < L.length - 1; k++) L[k][1].forEach(a => L[k + 1][1].forEach(b => c.path([[L[k][0], a], [L[k + 1][0], b]], "ln3"))); L.forEach(l => l[1].forEach(y => c.dot(l[0], y, "pq", 6))); c.text(0.6, 0.3, "inputs → hidden layer → outputs", "lbl"); },
    image: c => { const r = rng(26); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const v = (Math.abs(i - j) < 1 ? 0.9 : 0.2) + r() * 0.1; c.g.appendChild(el("rect", { x: c.sx(1 + i), y: c.sy(9 - j), width: 22, height: 19, class: "px", style: "opacity:" + v.toFixed(2) })); } c.rect(3, 6, 6, 3, "filt"); c.text(6.2, 6.3, "3×3 filter slides", "lbl"); },
    attention: c => { const w = ["the", "pump", "was", "loud"], A = [[.6, .2, .1, .1], [.1, .5, .1, .3], [.1, .3, .4, .2], [.05, .55, .1, .3]]; w.forEach((s, i) => { c.text(0.2, 8.6 - i * 2, s, "lbl"); c.text(2.6 + i * 1.9, 9.6, s, "lbl"); A[i].forEach((v, j) => c.g.appendChild(el("rect", { x: c.sx(2.4 + j * 1.9), y: c.sy(9.2 - i * 2), width: 50, height: 34, class: "att", style: "opacity:" + (0.15 + v).toFixed(2) }))); }); },
    recmatrix: c => { const r = rng(27); for (let i = 0; i < 6; i++) for (let j = 0; j < 8; j++) { const has = r() < 0.4; c.rect(1 + j, 9 - i * 1.4, 1.9 + j, 8 - i * 1.4, has ? "bar1" : "cell"); if (!has && r() < 0.2) c.text(1.3 + j, 8.3 - i * 1.4, "?", "lblb"); } c.text(1, 0.4, "rows: users  columns: items  ?: predict", "lbl"); },
    graph: c => { const N = [[2, 8], [4, 6], [2, 4], [6, 8], [7, 4], [8.5, 6.5], [5, 2]], E = [[0, 1], [1, 2], [1, 3], [1, 4], [4, 5], [3, 5], [4, 6], [2, 6]]; E.forEach(e => c.path([N[e[0]], N[e[1]]], "ln3")); N.forEach((p, i) => c.dot(p[0], p[1], i === 1 ? "pb" : "pa", 6)); c.text(4.3, 6.6, "hub", "lbl"); },
    posterior: c => { const nrm = (x, m, s) => Math.exp(-0.5 * ((x - m) / s) ** 2); c.path(range(0, 10, 60).map(x => [x, 3 * nrm(x, 4, 2)]), "ln2"); c.path(range(0, 10, 60).map(x => [x, 8 * nrm(x, 5.6, 0.8)])); c.text(0.3, 3.4, "prior", "lbl"); c.text(6.6, 8, "posterior", "lbl"); },
    survival: c => { const pts = [[0, 10], [1.2, 10], [1.2, 9], [2.5, 9], [2.5, 7.8], [3.4, 7.8], [3.4, 6.5], [5, 6.5], [5, 5.6], [6.8, 5.6], [6.8, 4], [8.2, 4], [8.2, 3.1], [10, 3.1]]; c.path(pts); [[4.2, 6.5], [7.5, 4]].forEach(p => c.text(p[0], p[1] + 0.2, "+", "lblb")); c.text(4.5, 9, "+ = still running (censored)", "lbl"); },
    causal: c => { const box = (x, y, s) => { c.rect(x - 1.6, y - 0.8, x + 1.6, y + 0.8, "nodebox"); c.text(x, y - 0.25, s, "lbl", "middle"); }; c.path([[5, 7.2], [2.6, 3.4]], "ln"); c.path([[5, 7.2], [7.4, 3.4]], "ln"); c.path([[3.8, 2.6], [6.2, 2.6]], "ln2"); box(5, 8, "machine age"); box(2.4, 2.6, "new lubricant"); box(7.6, 2.6, "failures"); c.text(5, 1.2, "dashed: the effect you want", "lbl", "middle"); },
    policy: c => { const S = [[1.5, 5, "low stock"], [5, 8, "order"], [5, 2, "wait"], [8.5, 5, "reward"]]; c.path([[1.5, 5], [5, 8]], "ln"); c.path([[1.5, 5], [5, 2]], "ln3"); c.path([[5, 8], [8.5, 5]], "ln"); c.path([[5, 2], [8.5, 5]], "ln3"); S.forEach(s => { c.dot(s[0], s[1], "pq", 6); c.text(s[0], s[1] - 1.1, s[2], "lbl", "middle"); }); }
  };
  const AXES = { line: ["input x (e.g. weight)", "target y"], curve: ["setting", "outcome"], shrink: ["coefficient per input", "size"], counts: ["line speed", "defects"], neighbors: ["feature 1", "feature 2"], steps: ["input", "target"], forest: ["input", "target"], boost: ["input", "prediction"], tube: ["input", "target"], robust: ["input", "target"], bands: ["input", "target"], sigmoid: ["score", "probability"], blobs: ["feature 1", "feature 2"], textbars: ["weight in document", ""], tree: ["feature x", "feature y"], margin: ["feature 1", "feature 2"], regions: ["feature 1", "feature 2"], votes: ["feature 1", "feature 2"], clusters: ["feature 1", "feature 2"], dendrogram: ["items", "merge distance"], dbscan: ["feature 1", "feature 2"], ellipses: ["feature 1", "feature 2"], rings: ["feature 1", "feature 2"], projection: ["sensor A", "sensor B"], embedding: ["dimension 1", "dimension 2"], fences: ["sensor value", "count"], anomaly: ["feature 1", "feature 2"], series: ["time", "value"], seasonal: ["time", "demand"], lags: ["", ""], network: ["", ""], image: ["", ""], attention: ["", ""], recmatrix: ["", ""], graph: ["", ""], posterior: ["value of the quantity", "belief"], survival: ["age", "share still running"], causal: ["", ""], policy: ["", ""] };
  const NOAX = new Set(["lags", "network", "image", "attention", "recmatrix", "graph", "causal", "policy", "textbars"]);
  function picture(kind, label) {
    const f = PICS[kind]; if (!f) return null; const ax = AXES[kind] || ["", ""];
    const c = chart(ax[0], ax[1], [0, 10], kind === "sigmoid" ? [-0.1, 1.1] : kind === "counts" ? [0, 16] : kind === "shrink" ? [-3, 4] : [0, 10], NOAX.has(kind));
    try { f(c); } catch (e) { return null; }
    return el("svg", { viewBox: "0 0 " + W + " " + H, class: "pv", role: "img", "aria-label": label }, [c.g]);
  }
  D.picture = picture;

  /* ---------- data figures for chart-reading questions: {type: hist|box|scatter|line, ...} ---------- */
  function nice(lo, hi, n) { const span = hi - lo || 1, step0 = span / n, mag = Math.pow(10, Math.floor(Math.log10(step0))), step = [1, 2, 2.5, 5, 10].map(m => m * mag).find(s => s >= step0); const a = Math.floor(lo / step) * step, b = Math.ceil(hi / step) * step, out = []; for (let v = a; v <= b + step / 2; v += step) out.push(+v.toFixed(6)); return out; }
  function fig(sp) {
    const all = sp.type === "hist" ? sp.values : sp.type === "box" ? Object.values(sp.groups).flat() : sp.type === "scatter" ? sp.pts.map(p => p[0]) : sp.series.flatMap(s => s.pts.map(p => p[0]));
    let xr, yr, xt, yt;
    if (sp.type === "hist") { xt = nice(Math.min(...all), Math.max(...all), 5); xr = [xt[0], xt[xt.length - 1]]; }
    if (sp.type === "scatter") { xt = nice(Math.min(...all), Math.max(...all), 5); xr = [xt[0], xt[xt.length - 1]]; const ys = sp.pts.map(p => p[1]); yt = nice(Math.min(...ys), Math.max(...ys), 4); yr = [yt[0], yt[yt.length - 1]]; }
    if (sp.type === "line") { xt = nice(Math.min(...all), Math.max(...all), 6); xr = [xt[0], xt[xt.length - 1]]; const ys = sp.series.flatMap(s => s.pts.map(p => p[1])); yt = nice(Math.min(...ys), Math.max(...ys), 4); yr = [yt[0], yt[yt.length - 1]]; }
    let bins = null; if (sp.type === "hist") { const k = sp.bins || 10, w = (xr[1] - xr[0]) / k; bins = Array(k).fill(0); sp.values.forEach(v => { bins[Math.min(k - 1, Math.max(0, Math.floor((v - xr[0]) / w)))]++; }); yt = nice(0, Math.max(...bins), 4); yr = [0, yt[yt.length - 1]]; }
    if (sp.type === "box") { const names = Object.keys(sp.groups); yt = nice(Math.min(...all), Math.max(...all), 4); yr = [yt[0], yt[yt.length - 1]]; xr = [0, names.length]; xt = []; }
    const c = chart(sp.xl || "", sp.yl || "", xr, yr);
    xt.forEach(v => { c.g.appendChild(el("line", { x1: c.sx(v), x2: c.sx(v), y1: H - P.b, y2: H - P.b + 4, class: "ax" })); const t = el("text", { x: c.sx(v), y: H - P.b + 13, class: "axl", "text-anchor": "middle" }); t.textContent = String(v); c.g.appendChild(t); });
    yt.forEach(v => { c.g.appendChild(el("line", { x1: P.l - 4, x2: P.l, y1: c.sy(v), y2: c.sy(v), class: "ax" })); const t = el("text", { x: P.l - 6, y: c.sy(v) + 3, class: "axl", "text-anchor": "end" }); t.textContent = String(v); c.g.appendChild(t); });
    if (bins) { const w = (xr[1] - xr[0]) / bins.length; bins.forEach((n, i) => c.rect(xr[0] + i * w + w * 0.05, 0, xr[0] + (i + 1) * w - w * 0.05, n, "bar1")); }
    if (sp.type === "scatter") sp.pts.forEach(p => c.dot(p[0], p[1], p[2] ? "pb" : "pa"));
    if (sp.type === "line") sp.series.forEach((s, i) => c.path(s.pts, i ? "ln2" : "ln"));
    if (sp.type === "box") Object.keys(sp.groups).forEach((nm, i) => { const v = sp.groups[nm].slice().sort((a, b) => a - b), q = p => { const x = (v.length - 1) * p, lo = Math.floor(x); return v[lo] + (v[Math.min(lo + 1, v.length - 1)] - v[lo]) * (x - lo); }; const q1 = q(.25), q3 = q(.75), md = q(.5), iqr = q3 - q1, lo = v.find(x => x >= q1 - 1.5 * iqr), hi = v.slice().reverse().find(x => x <= q3 + 1.5 * iqr), cx = i + 0.5;
      c.path([[cx, lo], [cx, q1]], "ln3"); c.path([[cx, q3], [cx, hi]], "ln3"); c.rect(cx - 0.25, q1, cx + 0.25, q3, "box"); c.path([[cx - 0.25, md], [cx + 0.25, md]]); v.filter(x => x < lo || x > hi).forEach(x => c.dot(cx, x, "pb", 3)); const t = el("text", { x: c.sx(cx), y: H - P.b + 13, class: "axl", "text-anchor": "middle" }); t.textContent = nm; c.g.appendChild(t); });
    if (sp.note) c.text(xr[0] + (xr[1] - xr[0]) * 0.02, yr[1] - (yr[1] - yr[0]) * 0.02, sp.note, "lbl");
    return h("figure", { class: "pic fig" }, [el("svg", { viewBox: "0 0 " + W + " " + H, class: "pv", role: "img", "aria-label": sp.alt || sp.title || "chart" }, [c.g]), sp.title ? h("figcaption", { class: "small muted", text: sp.title }) : null]);
  }
  D.fig = fig;

  /* ---------- the chain block ---------- */
  function chain(o, title) {
    if (!o) return null;
    return h("div", { class: "chain", role: "group", "aria-label": title || "Use it on the job" }, [
      h("div", { class: "ch" }, [h("span", { class: "ch-k", text: "It helps you find" }), h("p", { text: o.find })]),
      h("div", { class: "ch" }, [h("span", { class: "ch-k", text: "So you can decide" }), h("p", { text: o.decide })]),
      h("div", { class: "ch" }, [h("span", { class: "ch-k", text: "What to do next" }), h("p", { text: o.next })])]);
  }
  D.chain = chain;
  D.ucFor = c => c.uc || D.usecases[c.m] || null;
  D.ucBlock = c => { const u = D.ucFor(c); if (!u) return null; return h("div", { class: "panel uc" }, [h("h3", { text: "Use it on the job" }), u.s ? h("p", { class: "small" }, [h("b", { text: "Scenario: " }), u.s]) : null, chain(u)]); };
  const LVL = ["", "Starter", "Core", "Intermediate", "Advanced"], INT = ["", "Hard to explain", "Partly explainable", "Easy to explain"];
  const badges = g => h("div", { class: "row" }, [D.chip(LVL[g.diff] || ""), D.chip(INT[g.interp] || ""), D.chip("training cost: " + g.cost), D.chip("data: " + g.data.join(", "))]);
  function picturePanel(m) {
    const g = D.guides[m.id]; if (!g) return null;
    return h("div", { class: "panel picture" }, [h("h3", { text: "Picture it" }), h("div", { class: "pic-grid" }, [
      h("figure", { class: "pic" }, [picture(g.pic, "Diagram: " + m.n), h("figcaption", { class: "small muted", text: "Illustration on seeded demo data. It shows the shape of the idea, not a measured result." })]),
      h("div", { class: "stack" }, [h("p", { text: g.an }), badges(g)])]), chain(g, "What " + m.n + " is for")]);
  }

  /* ---------- model library: filter, compare ---------- */
  const TASK = m => /^Regression/.test(m.task) ? "Predict a number" : /^Classification/.test(m.task) ? "Predict a category" : /groups/.test(m.task) ? "Find groups" : /compress/.test(m.task) ? "Compress or visualize" : /unusual/.test(m.task) ? "Find anomalies" : /Forecast/.test(m.task) ? "Forecast" : /Combining/.test(m.task) ? "Combine models" : m.fam === "NLP" ? "Text" : m.fam === "Computer vision" ? "Images" : m.fam === "Deep learning" ? "Neural networks" : "Specialized";
  const cmpSel = []; let cmpBox = null;
  function compareTable() {
    if (!cmpBox) return; cmpBox.textContent = ""; if (!cmpSel.length) { cmpBox.appendChild(h("p", { class: "small muted", text: "Tick Compare on up to three models to see them side by side." })); return; }
    const ms = cmpSel.map(id => D.models.find(m => m.id === id)), g = id => D.guides[id] || {};
    const rows = [["Task", m => TASK(m)], ["Picture", m => g(m.id).an], ["Finds", m => g(m.id).find], ["Decision", m => g(m.id).decide], ["Next step", m => g(m.id).next], ["Data it needs", m => m.data], ["Explainability", m => INT[g(m.id).interp]], ["Level", m => LVL[g(m.id).diff]], ["Training cost", m => g(m.id).cost], ["Strengths", m => m.pro], ["Limits", m => m.con], ["Use when", m => m.use], ["Avoid when", m => m.avoid]];
    cmpBox.appendChild(h("div", { class: "row between" }, [h("h3", { text: "Comparing " + ms.length + " model" + (ms.length > 1 ? "s" : "") }), h("button", { class: "btn ghost sm", type: "button", text: "Clear comparison", onclick: () => { cmpSel.length = 0; document.querySelectorAll(".cmp-tick").forEach(x => { x.checked = false; }); compareTable(); } })]));
    cmpBox.appendChild(h("div", { class: "scroll" }, [h("table", { class: "cmp" }, [h("thead", null, [h("tr", null, [h("th", { text: "" })].concat(ms.map(m => h("th", null, [D.link("m-" + m.id, m.n)]))))]), h("tbody", null, rows.map(r => h("tr", null, [h("th", { scope: "row", text: r[0] })].concat(ms.map(m => h("td", { text: String(r[1](m) || "–") }))))))])]));
    cmpBox.appendChild(h("p", { class: "small muted", text: "A comparison of what each method is for. Which one wins on your data is decided by validation on your data, against a baseline." }));
  }
  function library() {
    const S = D._test.state(), keep = (() => { try { return JSON.parse(sessionStorage.getItem("mldata-lib") || "{}"); } catch (e) { return {}; } })();
    const mk = (id, label, opts) => { const s = h("select", { id, "aria-label": label }, opts.map(o => h("option", { value: o[0], text: o[1] }))); if (keep[id]) s.value = keep[id]; return s; };
    const tasks = [...new Set(D.models.map(TASK))], fams = [...new Set(D.models.map(m => m.fam))];
    const q = h("input", { type: "search", id: "lib-q", placeholder: "Search: trees, text, forecast, anomaly…", "aria-label": "Search models", value: keep["lib-q"] || "" });
    const fTask = mk("lib-task", "Task", [["", "Any task"]].concat(tasks.map(t => [t, t]))), fFam = mk("lib-fam", "Family", [["", "Any family"]].concat(fams.map(f => [f, f])));
    const fInt = mk("lib-int", "Explainability", [["", "Any explainability"], ["3", "Easy to explain"], ["2", "Partly explainable"], ["1", "Hard to explain"]]);
    const fData = mk("lib-data", "Data type", [["", "Any data type"], ["tabular", "Tables"], ["time", "Time series"], ["text", "Text"], ["image", "Images"], ["graph", "Networks"]]);
    const fLvl = mk("lib-lvl", "Level", [["", "Any level"], ["1", "Starter"], ["2", "Core"], ["3", "Intermediate"], ["4", "Advanced"]]);
    const out = h("div", { class: "cards" }), count = h("p", { class: "small muted", role: "status" });
    cmpBox = h("div", { class: "panel", id: "cmp" });
    const go = () => {
      const st = { "lib-q": q.value, "lib-task": fTask.value, "lib-fam": fFam.value, "lib-int": fInt.value, "lib-data": fData.value, "lib-lvl": fLvl.value }; try { sessionStorage.setItem("mldata-lib", JSON.stringify(st)); } catch (e) {}
      const w = q.value.trim().toLowerCase(); out.textContent = "";
      const xs = D.models.filter(m => { const g = D.guides[m.id] || {}; return (!fTask.value || TASK(m) === fTask.value) && (!fFam.value || m.fam === fFam.value) && (!fInt.value || String(g.interp) === fInt.value) && (!fData.value || (g.data || []).includes(fData.value)) && (!fLvl.value || String(g.diff) === fLvl.value) && (!w || (m.n + " " + m.fam + " " + m.task + " " + (m.how || "") + " " + (g.an || "") + " " + (g.find || "") + " " + (m.use || "")).toLowerCase().includes(w)); });
      count.textContent = xs.length + " of " + D.models.length + " models match.";
      if (!xs.length) out.appendChild(h("p", { class: "small muted", text: "Nothing matches. Clear a filter or try a shorter word." }));
      xs.forEach(m => { const g = D.guides[m.id] || {}, tick = h("input", { type: "checkbox", class: "cmp-tick", id: "cmp-" + m.id, checked: cmpSel.includes(m.id) });
        tick.addEventListener("change", () => { if (tick.checked) { if (cmpSel.length >= 3) { tick.checked = false; count.textContent = "You can compare up to three models. Untick one first."; return; } cmpSel.push(m.id); } else cmpSel.splice(cmpSel.indexOf(m.id), 1); compareTable(); });
        out.appendChild(h("div", { class: "card" }, [h("div", { class: "row between" }, [D.link("m-" + m.id, m.n, "t"), S.models[m.id] && S.models[m.id].ok ? D.chip("check passed", "ok") : null]), h("span", { class: "meta", text: TASK(m) + " · " + m.fam }), g.find ? h("p", { class: "small" }, [h("b", { text: "Finds: " }), g.find]) : null, h("div", { class: "row small" }, [D.chip(INT[g.interp] || ""), D.chip(LVL[g.diff] || ""), h("label", { class: "cmp-l", for: tick.id }, [tick, " Compare"])])])); });
    };
    [q, fTask, fFam, fInt, fData, fLvl].forEach(x => x.addEventListener("input", go));
    const reset = h("button", { class: "btn ghost sm", type: "button", text: "Clear filters", onclick: () => { q.value = ""; [fTask, fFam, fInt, fData, fLvl].forEach(s => { s.value = ""; }); go(); } });
    go(); compareTable();
    return [h("div", { class: "stack" }, [h("h1", { text: "Model library" }), h("p", { text: D.models.length + " methods. Filter by the job you need done, the data you have and how much explanation your audience needs. Each card says what the model helps you find; each page shows a picture of the idea, a find → decide → next chain, runnable code and a check." }), h("p", { class: "small" }, ["Not sure where to start? ", D.link("navigator", "Answer a few questions in the model navigator"), "."])]),
      h("div", { class: "panel" }, [h("div", { class: "filters" }, [q, fTask, fFam, fData, fInt, fLvl, reset]), count, out]), cmpBox];
  }
  D.V.models = library;

  /* ---------- wire into existing pages ---------- */
  const prev = D.decorate;
  D.decorate = (r, view) => {
    view = (prev && prev(r, view)) || view;
    if (r.startsWith("m-")) { const m = D.models.find(x => x.id === r.slice(2)); const p = m && picturePanel(m); if (p) return [view[0], p].concat(view.slice(1)); }
    if (r.startsWith("l-")) { const L = D.lessons.find(x => x.id === r.slice(2)); if (L) { const u = D.usecases[L.tr === "P" ? "project" : L.id]; if (u) return [view[0], h("div", { class: "panel uc" }, [h("h3", { text: "Use it on the job" }), h("p", { class: "small" }, [h("b", { text: "Scenario: " }), u.s]), chain(u)])].concat(view.slice(1)); } }
    return view;
  };
})();
