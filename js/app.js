/* MLDATA V2 app: routing, rendering, quizzes, progress. Content lives in data/*.js; labs in js/labs.js. */
"use strict";
(function () {
  const D = window.MLDATA, $ = id => document.getElementById(id);
  const KEY = "mldata-v3", OLD_KEY = "mldata-v2";
  const fresh = () => ({ v: 3, lessons: {}, models: {}, practice: { n: 0, ok: 0, days: {} }, last: null, concepts: {}, drafts: {}, lastConcept: null });
  /* v2 -> v3: same lesson and model records, plus concepts and code drafts. The v2 record is left in place as a backup. */
  const upgrade = s => (s && typeof s === "object" && typeof s.lessons === "object" && (s.v === 2 || s.v === 3)) ? Object.assign(fresh(), s, { v: 3 }) : null;
  /* ---------- tiny DOM helpers ---------- */
  function h(tag, attrs, kids) {
    const e = document.createElement(tag);
    if (attrs) for (const k in attrs) { const v = attrs[k]; if (v == null || v === false) continue; if (k === "class") e.className = v; else if (k === "text") e.textContent = v; else if (k.startsWith("on")) e.addEventListener(k.slice(2), v); else e.setAttribute(k, v === true ? "" : v); }
    (kids || []).forEach(c => { if (c != null) e.appendChild(typeof c === "string" ? document.createTextNode(c) : c); });
    return e;
  }
  /* text with `code` spans and blank-line paragraphs */
  function rich(text, cls) {
    const box = h("div", { class: "stack" + (cls ? " " + cls : "") });
    String(text || "").split("\n").forEach(par => { if (!par.trim()) return; const p = h("p"); par.split("`").forEach((s, i) => { if (i % 2) return p.appendChild(h("code", { text: s })); s.split("**").forEach((t, j) => { if (t) p.appendChild(j % 2 ? h("strong", { text: t }) : document.createTextNode(t)); }); }); box.appendChild(p); });
    return box;
  }
  const sec = (title, kids) => h("div", { class: "sec" }, [h("h3", { text: title })].concat(kids));
  const chip = (t, c) => h("span", { class: "chip " + (c || ""), text: t });
  const link = (route, text, cls) => h("a", { href: "#" + route, class: cls || null, text });
  const LV = ["", "Starter", "Core", "Intermediate", "Advanced"];
  const byId = (arr, id) => arr.find(x => x.id === id);
  const lesson = id => byId(D.lessons, id), model = id => byId(D.models, id), kase = id => byId(D.cases, id);

  /* ---------- progress ---------- */
  let S = fresh(), saveOk = true, migrated = false;
  function load() { try { let s = upgrade(JSON.parse(localStorage.getItem(KEY) || "null")); if (!s) { s = upgrade(JSON.parse(localStorage.getItem(OLD_KEY) || "null")); if (s) migrated = true; } if (s) { S = s; if (migrated) localStorage.setItem(KEY, JSON.stringify(S)); } } catch (e) { saveOk = false; } }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); saveOk = true; } catch (e) { saveOk = false; } const n = $("save-state"); if (n) n.textContent = saveOk ? "Saved in this browser" : "Not saved: storage is blocked"; }
  const today = () => new Date().toISOString().slice(0, 10);
  function LP(id) { return S.lessons[id] || (S.lessons[id] = { q: {} }); }
  function mastery(id) {
    const L = lesson(id), p = S.lessons[id]; if (!p || !p.opened) return "Unseen";
    const qs = L.quiz || [], st = qs.map((_, i) => p.q[i]);
    if (!st.some(x => x && x.tries)) return "Introduced";
    if (!st.every(x => x && x.ok)) return "Practiced";
    const unaided = st.every(x => x.first);
    if (p.review && p.review !== p.doneDay) return "Retained";
    return unaided ? "Demonstrated" : "Practiced (all correct with help)";
  }
  /* ---------- quiz engine ---------- */
  function gradeQ(q, ans) { // pure
    if (q.o) return { ok: ans === q.a };
    const v = parseFloat(String(ans).replace(/[%,\s]/g, "")); if (isNaN(v)) return { ok: null };
    return { ok: Math.abs(v - q.n) <= (q.tol == null ? 1e-9 : q.tol) };
  }
  D.gradeQ = gradeQ;
  function quizBlock(q, idx, store, onChange, name) {
    const st = store[idx] || (store[idx] = { tries: 0, hints: 0, ok: false });
    const box = h("div", { class: "stack" }), fb = h("div", { class: "stack", "aria-live": "polite" });
    const pid = name + "-p" + idx; box.appendChild(h("p", { id: pid }, [h("b", { text: "Q" + (idx + 1) + ". " }), q.q]));
    let input;
    if (q.o) { const order = q.o.map((_, i) => i); for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
      input = h("div", { class: "opts", role: "radiogroup", "aria-labelledby": pid }, order.map(i => h("label", { class: "opt" }, [h("input", { type: "radio", name: name + "-" + idx, value: i, id: name + "-" + idx + "-" + i }), h("span", { text: q.o[i] })]))); }
    else input = h("input", { type: "text", inputmode: "decimal", id: name + "-in" + idx, "aria-labelledby": pid, style: "width:9em" });
    box.appendChild(input);
    const show = h("button", { class: "btn ghost sm", type: "button", text: "Show answer", hidden: !(st.tries >= 2 && !st.ok) });
    const answerText = () => (q.o ? q.o[q.a] : String(q.n)) + ". " + q.w;
    box.appendChild(h("div", { class: "row" }, [
      h("button", { class: "btn sm", type: "button", text: "Check", onclick: () => {
        let ans; if (q.o) { const r = input.querySelector("input:checked"); if (!r) { fb.textContent = ""; fb.appendChild(h("p", { class: "fb hint", text: "Choose an option first." })); return; } ans = +r.value; } else ans = input.value;
        const g = gradeQ(q, ans); fb.textContent = "";
        if (g.ok === null) { fb.appendChild(h("p", { class: "fb hint", text: "Type a number." })); return; }
        st.tries++;
        if (g.ok) { if (!st.ok) { st.ok = true; st.first = st.tries === 1 && !st.hints && !st.shown; } fb.appendChild(h("p", { class: "fb good", text: "Correct. " + q.w })); show.hidden = true; }
        else { fb.appendChild(h("p", { class: "fb bad", text: "Not yet. " + (q.h ? "Use the hint, then try again." : "Try again.") })); if (st.tries >= 2) show.hidden = false; }
        onChange(g.ok);
      } }),
      q.h ? h("button", { class: "btn ghost sm", type: "button", text: "Hint", onclick: () => { st.hints++; fb.appendChild(h("p", { class: "fb hint", text: "Hint: " + q.h })); onChange(null); } }) : null,
      show]));
    show.addEventListener("click", () => { st.shown = true; fb.appendChild(h("p", { class: "fb hint", text: "Answer: " + answerText() })); show.hidden = true; onChange(null); });
    if (st.ok) fb.appendChild(h("p", { class: "fb good", text: "Answered correctly earlier" + (st.first ? ", first try, unaided." : ".") }));
    box.appendChild(fb); return box;
  }
  /* ---------- visuals ---------- */
  function viz(v) {
    if (!v) return null;
    if (v.lab) return labBox(v.lab);
    if (v.flow) { const f = h("div", { class: "flow", role: "list" }); v.flow.forEach((s, i) => { if (i) f.appendChild(h("span", { class: "ar", "aria-hidden": "true", text: "↓" })); f.appendChild(h("div", { class: "st", role: "listitem", text: s })); }); return h("div", { class: "stack" }, [f, v.note ? h("p", { class: "small muted", text: v.note }) : null]); }
    if (v.table) return h("div", { class: "stack" }, [h("div", { class: "scroll" }, [tableEl(v.table.head, v.table.rows)]), v.note ? h("p", { class: "small muted", text: v.note }) : null]);
    if (v.bars) { const mx = Math.max.apply(null, v.bars.map(b => Math.abs(b[1]))) || 1; return h("div", { class: "stack" }, [h("div", { class: "bars" }, v.bars.map(b => h("div", { class: "bar" }, [h("div", { class: "lab" }, [h("span", { text: b[0] }), h("span", { class: "num", text: b[1] + (v.unit || "") })]), h("div", { class: "track" }, [h("div", { class: "fill", style: "width:" + (100 * Math.abs(b[1]) / (v.max || mx)).toFixed(1) + "%" })])]))), v.note ? h("p", { class: "small muted", text: v.note }) : null]); }
    return null;
  }
  function tableEl(head, rows) { return h("table", null, [h("thead", null, [h("tr", null, head.map(x => h("th", { text: x })))]), h("tbody", null, rows.map(r => h("tr", null, r.map(c => h("td", { text: String(c) })))))]); }
  function labBox(id) { const L = D.labs[id]; if (!L) return h("p", { class: "fb bad", text: "Lab " + id + " is missing." }); const box = h("div", { class: "lab-ui" }); try { L.make(box); } catch (e) { box.appendChild(h("p", { class: "fb bad", text: "This lab failed to start: " + e.message })); }
    let pred = null; if (L.predict) { const rec = (S.labs = S.labs || {}), st = rec[id] || (rec[id] = { q: {} }); pred = h("div", { class: "panel predict" }, [h("p", { class: "small" }, [h("b", { text: "Predict first. " }), "Commit to an answer before you touch the controls, then use the lab to check it."]), quizBlock(L.predict, 0, st.q, ok => { if (ok) st.ok = true; save(); }, "lp-" + id)]); }
    return h("div", { class: "stack" }, [h("p", { class: "small" }, [h("b", { text: "Lab: " + L.title + " " }), chip(L.real ? "real project data" : "computed live on seeded demo data", L.real ? "exec" : "syn")]), pred, box, L.read ? h("p", { class: "fb" }, [h("b", { text: "How to read it: " }), L.read]) : null]); }
  function codeBlock(code, id) {
    const st = D.codeStatus[id], ws = D.workspace({ lang: "py", code, draftKey: "s:" + id, label: "Code sample, editable" });
    return h("div", { class: "stack" }, [ws.el, h("div", { class: "row" }, [st && st.ok ? chip("reference run passed in tests", "ok") : chip(st ? "not verified: " + st.why : "not run in tests", "warn")]),
      st && st.out ? details("Output from the reference run (" + st.env + ")", h("div", { class: "out", text: st.out })) : null]);
  }
  function modelCode(m) { if (m.code) return m.code; const t = D.tpl[m.tpl]; return t ? t.replace("{IMP}", m.imp).replace("{EST}", m.est) : ""; }
  D.modelCode = modelCode;

  /* ---------- views ---------- */
  const V = {};
  function listItem(route, title, meta, right) { return h("div", { class: "item" }, [h("div", { class: "row" }, [link(route, title, "t"), right || null]), meta ? h("span", { class: "meta", text: meta }) : null]); }
  function stateChip(id) { const m = mastery(id); return m === "Unseen" ? null : chip(m, m.startsWith("Demon") || m === "Retained" ? "ok" : ""); }
  function recommend() { // first available lesson whose prerequisites are at least practiced and which is not yet all-correct
    const done = id => { const m = mastery(id); return m.startsWith("Demon") || m === "Retained" || m.startsWith("Practiced (all"); };
    return D.lessons.filter(L => L.tr === "A").find(L => !done(L.id) && (L.pre || []).every(p => mastery(p) !== "Unseen")) || D.lessons.find(L => !done(L.id));
  }
  V.home = () => {
    const A = D.lessons.filter(l => l.tr === "A").length, P = D.lessons.filter(l => l.tr === "P").length, rec = recommend(), last = S.last && lesson(S.last);
    return [h("div", { class: "stack" }, [h("h1", { text: "Data science and machine learning studio" }), h("p", { text: "Every lesson, model page, lab and case study listed here is built and open. Nothing is locked; prerequisites are advice." })]),
      h("div", { class: "panel", style: "border-left:4px solid var(--accent)" }, [h("h3", { text: last ? "Continue" : "Start here" }),
        last ? h("p", null, ["Last opened: ", link("l-" + last.id, last.t)]) : null,
        rec ? h("p", null, ["Suggested next: ", link("l-" + rec.id, rec.t), " ", chip(LV[rec.lvl])]) : h("p", { text: "Every lesson is answered. Use Practice for mixed review." })]),
      h("div", { class: "grid2" }, [
        tile("academy", A, "academy lessons (modules M00–M30 plus 8 advanced)"), tile("projects", P + " + " + D.cases.length, "credit-default lessons + case studies"),
        tile("models", D.models.length, "model and method pages"), tile("labs", Object.keys(D.labs).length, "interactive labs"),
        tile("navigator", "Pick", "a model family for your problem"), tile("practice", "Mixed", "review questions from every lesson"),
        tile("glossary", D.gloss.length, "glossary terms"), tile("coverage", D.cover.length, "required topics mapped to pages")]),
      h("div", { class: "panel" }, [h("h3", { text: "Search everything" }), h("input", { type: "search", id: "q", placeholder: "Try: ridge, leakage, TF-IDF, walk-forward", "aria-label": "Search lessons, models, cases and glossary", oninput: e => searchInto(e.target.value, $("q-out")) }), h("div", { id: "q-out" })])];
  };
  function tile(route, big, small) { return h("a", { class: "tile", href: "#" + route }, [h("b", { text: String(big) }), h("span", { class: "small", text: small })]); }
  function searchInto(q, out) {
    out.textContent = ""; q = q.trim().toLowerCase(); if (q.length < 2) return;
    const hit = (s) => String(s || "").toLowerCase().includes(q), res = [];
    D.lessons.forEach(l => { if (hit(l.t) || hit(l.obj) || hit(l.fam) || hit(l.tech)) res.push(["l-" + l.id, l.t, "Lesson · " + l.fam]); });
    D.concepts.forEach(c => { if (hit(c.t) || hit(c.goal)) res.push(["k-" + c.id, c.t, "Concept lesson"]); });
    D.models.forEach(m => { if (hit(m.n) || hit(m.fam) || hit(m.how)) res.push(["m-" + m.id, m.n, "Model · " + m.fam]); });
    D.cases.forEach(c => { if (hit(c.t) || hit(c.problem)) res.push(["c-" + c.id, c.t, "Case study"]); });
    Object.keys(D.labs).forEach(k => { if (hit(D.labs[k].title)) res.push(["lab-" + k, D.labs[k].title, "Lab"]); });
    D.gloss.forEach(g => { if (hit(g[0])) res.push(["glossary", g[0], "Glossary: " + g[1]]); });
    if (!res.length) { out.appendChild(h("p", { class: "small muted", text: "No match. Try a shorter word." })); return; }
    res.slice(0, 30).forEach(r => out.appendChild(listItem(r[0], r[1], r[2])));
  }
  function filterBar(items, keyFn, render, extra) {
    const fams = Array.from(new Set(items.map(keyFn))), sel = h("select", { id: "f-fam", "aria-label": "Filter by family" }, [h("option", { value: "", text: "All families (" + items.length + ")" })].concat(fams.map(f => h("option", { value: f, text: f }))));
    const lv = extra ? h("select", { id: "f-lvl", "aria-label": "Filter by level" }, [h("option", { value: "", text: "All levels" })].concat([1, 2, 3, 4].map(i => h("option", { value: i, text: LV[i] })))) : null;
    const q = h("input", { type: "search", id: "f-q", placeholder: "Filter by word", "aria-label": "Filter by word" }), out = h("div");
    const go = () => { out.textContent = ""; const w = q.value.trim().toLowerCase(); const xs = items.filter(x => (!sel.value || keyFn(x) === sel.value) && (!lv || !lv.value || x.lvl === +lv.value) && (!w || JSON.stringify(x).toLowerCase().includes(w))); if (!xs.length) out.appendChild(h("p", { class: "small muted", text: "Nothing matches these filters." })); xs.forEach(x => out.appendChild(render(x))); };
    [sel, lv, q].forEach(e => e && e.addEventListener("input", go)); go();
    return h("div", { class: "panel" }, [h("div", { class: "row" }, [sel, lv, q]), out]);
  }
  const lessonRow = l => listItem("l-" + l.id, l.t, (l.mod || "") + " · " + l.fam + " · " + LV[l.lvl] + " · " + l.min + " min" + (l.pre && l.pre.length ? " · after " + l.pre.join(", ") : ""), stateChip(l.id));
  V.academy = () => [h("div", { class: "stack" }, [h("h1", { text: "Universal academy" }), h("p", { text: "Modules M00 to M30 from the curriculum, plus eight advanced lessons (deep learning, language, vision, specialized methods, explainability, experiments). Each has a mental model, math, code, a visual or lab, checked questions, pitfalls, an industrial example and a transfer task." })]), filterBar(D.lessons.filter(l => l.tr === "A"), l => l.fam, lessonRow, true)];
  V.projects = () => [h("div", { class: "stack" }, [h("h1", { text: "My projects lab" }), h("p", { text: "Your credit-default notebook is the first case. Its 16 lessons follow the notebook's cells. The other nine cases use seeded synthetic data, built and scored by cases/build_cases.py." })]),
    h("div", { class: "panel" }, [h("h3", { text: "Credit card default (your IE 5331 project)" }), h("p", { class: "small" }, [h("a", { href: "credit-default.html", text: "Open the project map, re-run evidence and the full interactive Lesson 1" }), " (the original studio page, kept as it was)."])].concat(D.lessons.filter(l => l.tr === "P").map(lessonRow))),
    h("div", { class: "panel" }, [h("h3", { text: "Case studies" })].concat(D.cases.map(c => listItem("c-" + c.id, c.t, c.kind + " · " + c.metric))).concat([h("p", { class: "small muted", text: "To add your own project: copy one entry in data/cases.js, give it a new id, and add its lessons to data/lessons-project.js with tr:'P'. The README has the field list." })]))];
  V.models = () => [h("div", { class: "stack" }, [h("h1", { text: "Model and method explorer" }), h("p", { text: "One page per method: what it needs, how it learns, the settings that matter, when to use it and when not to, runnable code and a check question." })]),
    filterBar(D.models, m => m.fam, m => listItem("m-" + m.id, m.n, m.fam + " · " + m.task, S.models[m.id] && S.models[m.id].ok ? chip("check passed", "ok") : null))];
  V.labs = () => [h("div", { class: "stack" }, [h("h1", { text: "Labs" }), h("p", { text: "Every control changes a real calculation done in your browser. Data is small and seeded unless marked as real project data." })]),
    h("div", { class: "panel" }, Object.keys(D.labs).map(k => listItem("lab-" + k, D.labs[k].title, D.labs[k].family + (D.labs[k].real ? " · real project data" : " · seeded demo data"))))];
  V.glossary = () => { const out = h("div"), q = h("input", { type: "search", id: "g-q", placeholder: "Find a term", "aria-label": "Find a glossary term" });
    const go = () => { out.textContent = ""; const w = q.value.trim().toLowerCase(); D.gloss.filter(g => !w || (g[0] + g[1]).toLowerCase().includes(w)).forEach(g => out.appendChild(h("div", { class: "item" }, [h("span", { class: "t", text: g[0] }), h("span", { text: g[1] }), g[2] ? h("span", { class: "meta" }, ["Taught in ", link("l-" + g[2], (lesson(g[2]) || {}).t || g[2])]) : null]))); };
    q.addEventListener("input", go); go(); return [h("h1", { text: "Glossary" }), h("div", { class: "panel" }, [q, out])]; };
  V.coverage = () => { const fams = Array.from(new Set(D.cover.map(c => c[0])));
    return [h("div", { class: "stack" }, [h("h1", { text: "Coverage report" }), h("p", { text: "Every topic the V2 directive requires, with the page that teaches it. tests/validate.mjs fails if any link here points to a page that does not exist." })])].concat(fams.map(f => h("div", { class: "panel" }, [h("h3", { text: f })].concat(D.cover.filter(c => c[0] === f).map(c => h("div", { class: "item" }, [h("div", { class: "row" }, [h("span", { text: c[1] + " → " }), link(c[2], routeTitle(c[2]))])])))))); };
  function routeTitle(r) { const i = r.indexOf("-"), k = r.slice(0, i), id = r.slice(i + 1); return k === "l" ? (lesson(id) || {}).t : k === "m" ? (model(id) || {}).n : k === "c" ? (kase(id) || {}).t : k === "lab" ? (D.labs[id] || {}).title : r; }
  D.routeExists = r => !!routeTitle(r) || !!V[r];

  V.lesson = id => {
    const L = lesson(id); if (!L) return notFound();
    const p = LP(id); if (!p.opened) p.opened = today(); S.last = id; save();
    const status = h("span", { class: "small", id: "l-status" });
    const upd = () => { status.textContent = "Your state: " + mastery(id); };
    const onQ = () => { if ((L.quiz || []).every((_, i) => p.q[i] && p.q[i].ok) && !p.doneDay) p.doneDay = today(); save(); upd(); };
    const idx = D.lessons.filter(x => x.tr === L.tr), pos = idx.indexOf(L), prev = idx[pos - 1], next = idx[pos + 1];
    const kids = [h("div", { class: "stack" }, [h("p", { class: "small muted", text: (L.tr === "P" ? "Credit-default project · " + (L.src || "") : "Academy · " + L.mod) + " · " + L.fam + " · " + LV[L.lvl] + " · about " + L.min + " min" }), h("h1", { text: L.t }),
      h("p", null, [h("b", { text: "By the end you can: " }), L.obj]),
      L.pre && L.pre.length ? h("p", { class: "small" }, ["Helps to know first: "].concat(L.pre.flatMap((x, i) => [i ? ", " : "", link("l-" + x, (lesson(x) || {}).t || x)]))) : null, status]),
    h("div", { class: "panel" }, [
      sec("Why it matters", [rich(L.why)]), sec("Mental model", [rich(L.model)]), sec("Definition and math", [rich(L.tech)]),
      L.ex ? sec("Worked example", [rich(L.ex)]) : null,
      sec("See it", [viz(L.viz), L.data ? h("p", { class: "small muted", text: "Data: " + L.data }) : null]),
      sec("Code", [codeBlock(L.code, "l:" + id), L.notes ? h("dl", { class: "kv" }, L.notes.flatMap(n => [h("dt", null, [h("code", { text: n[0] })]), h("dd", { text: n[1] })])) : null]),
      sec("Check yourself", (L.quiz || []).map((q, i) => quizBlock(q, i, p.q, onQ, "q-" + id))),
      sec("Pitfalls and alternatives", [h("ul", { class: "tight" }, (L.pit || []).map(x => h("li", { text: x }))), L.alt ? rich(L.alt) : null]),
      sec("On the factory floor", [rich(L.ie)]),
      sec("Interview question", [h("p", null, [h("b", { text: L.iq })]), details("Points a strong answer covers", rich(L.ia))]),
      sec("Transfer task", [rich(L.xfer), h("p", { class: "small muted", text: "This task is not auto-graded. Do it in a notebook and compare against the rubric, or paste your work to Claude for feedback." })]),
      L.ms && L.ms.length ? sec("Related model pages", [h("p", null, L.ms.flatMap((m, i) => [i ? " · " : "", link("m-" + m, (model(m) || {}).n || m)]))]) : null]),
    h("div", { class: "row" }, [prev ? link("l-" + prev.id, "← " + prev.t, "btn ghost sm") : null, next ? link("l-" + next.id, next.t + " →", "btn ghost sm") : null])];
    setTimeout(upd, 0); return kids;
  };
  function details(sum, body) { const d = h("details", null, [h("summary", { text: sum }), body]); return d; }
  V.model = id => {
    const m = model(id); if (!m) return notFound(); const st = S.models[id] || (S.models[id] = {}), store = st.q || (st.q = {});
    const row = (k, v) => v ? [h("dt", { text: k }), h("dd", null, [rich(v)])] : [];
    return [h("div", { class: "stack" }, [h("p", { class: "small muted", text: "Model page · " + m.fam }), h("h1", { text: m.n }), h("p", null, [chip(m.task)])]),
      h("div", { class: "panel" }, [
        sec("How it learns and predicts", [rich(m.how)]),
        sec("Fact sheet", [h("dl", { class: "kv" }, [].concat(row("Problem type", m.task), row("Data it needs", m.data), row("Objective / loss", m.loss), row("Key settings", m.hyp), row("Preprocessing", m.prep), row("Judge it with", m.met), row("Baseline to beat", m.base), row("Strengths", m.pro), row("Limits", m.con), row("Use when", m.use), row("Avoid when", m.avoid), row("Compared with", m.cmp)))]),
        sec("Code", [codeBlock(modelCode(m), "m:" + id)]),
        sec("Check yourself", [quizBlock(m.pq, 0, store, ok => { if (ok) st.ok = true; save(); }, "mq-" + id)]),
        sec("Learn it in context", [h("p", null, (m.ls || []).flatMap((l, i) => [i ? " · " : "", link("l-" + l, (lesson(l) || {}).t || l)]))])])];
  };
  V.case = id => {
    const c = kase(id); if (!c) return notFound(); const R = D.caseResults[id];
    return [h("div", { class: "stack" }, [h("p", { class: "small muted", text: "Case study · " + c.kind }), h("h1", { text: c.t }), h("p", null, [chip("seeded synthetic data", "syn"), " ", chip(R ? "metrics computed by cases/build_cases.py" : "results missing", R ? "exec" : "warn")])]),
      h("div", { class: "panel" }, [
        sec("Problem and decision", [rich(c.problem)]), sec("Data", [rich(c.data)]),
        sec("Workflow", [viz({ flow: c.flow })]), sec("Model choice", [rich(c.choice)]),
        sec("Measured results", R ? [h("div", { class: "scroll" }, [tableEl(R.head, R.rows)]), R.bars ? viz({ bars: R.bars, unit: R.unit || "", note: R.barNote }) : null, h("p", { class: "small muted", text: R.note })] : [h("p", { class: "fb bad", text: "Run python cases/build_cases.py to create the results." })]),
        sec("Error analysis", [rich(c.err)]), sec("Assumptions and limits", [rich(c.limits)]), sec("What to tell the plant manager", [rich(c.interp)]),
        sec("Code", [h("p", { class: "small" }, ["Function ", h("code", { text: c.fn + "()" }), " in ", h("code", { text: "cases/build_cases.py" }), ". Run the whole file with ", h("code", { text: "python cases/build_cases.py" }), "; it rewrites data/cases-results.js."])]),
        sec("Rebuild task", [rich(c.rebuild)]),
        sec("Lessons and models used", [h("p", null, (c.ls || []).flatMap((l, i) => [i ? " · " : "", link("l-" + l, (lesson(l) || {}).t || l)]).concat((c.ms || []).flatMap(m => [" · ", link("m-" + m, (model(m) || {}).n || m)])))])])];
  };
  V.lab = id => D.labs[id] ? [h("h1", { text: D.labs[id].title }), h("div", { class: "panel" }, [labBox(id), D.labs[id].ask ? h("p", { class: "small" }, [h("b", { text: "Try this: " }), D.labs[id].ask]) : null])] : notFound();
  V.practice = () => {
    const fams = Array.from(new Set(D.lessons.map(l => l.fam))), sel = h("select", { id: "p-fam", "aria-label": "Topic" }, [h("option", { value: "", text: "All topics" })].concat(fams.map(f => h("option", { value: f, text: f }))));
    const out = h("div", { class: "stack" }), score = h("p", { class: "small", id: "p-score" });
    const upd = () => { score.textContent = "Practice so far: " + S.practice.ok + " correct checks out of " + S.practice.n + "."; };
    const deal = () => { out.textContent = ""; const pool = []; D.lessons.forEach(l => { if (!sel.value || l.fam === sel.value) (l.quiz || []).forEach((q, i) => pool.push([l, q, i])); });
      for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
      pool.slice(0, 5).forEach((x, k) => { const tmp = {}; out.appendChild(h("div", { class: "panel" }, [h("p", { class: "small muted" }, ["From ", link("l-" + x[0].id, x[0].t)]), quizBlock(x[1], 0, tmp, ok => { if (ok === null) return; S.practice.n++; if (ok) { S.practice.ok++; const p = LP(x[0].id); if (p.doneDay && p.doneDay !== today()) p.review = today(); } save(); upd(); }, "pr" + k + "-" + Date.now())])); }); };
    sel.addEventListener("change", deal); deal(); upd();
    return [h("div", { class: "stack" }, [h("h1", { text: "Mixed practice" }), h("p", { text: "Five questions drawn at random from the lessons. Answering a lesson's question correctly here on a later day than you finished the lesson marks it Retained." })]), h("div", { class: "row" }, [sel, h("button", { class: "btn sm", type: "button", text: "Deal five more", onclick: deal })]), score, out];
  };
  V.progress = () => {
    const counts = {}; D.lessons.forEach(l => { const m = mastery(l.id); counts[m] = (counts[m] || 0) + 1; });
    const order = ["Unseen", "Introduced", "Practiced", "Practiced (all correct with help)", "Demonstrated", "Retained"];
    const ta = h("textarea", { id: "io", class: "mono", "aria-label": "Progress data", placeholder: "Exported progress appears here. To import, paste exported text and press Import." }), note = h("p", { class: "small", "aria-live": "polite" });
    let armed = false; const resetBtn = h("button", { class: "btn ghost sm", type: "button", text: "Reset all progress" });
    resetBtn.addEventListener("click", () => { if (!armed) { armed = true; resetBtn.textContent = "Tap again to erase everything"; note.textContent = "Export first if you want a copy."; return; } S = fresh(); save(); render(); });
    let v1 = null; try { v1 = JSON.parse(localStorage.getItem("ccd-studio-v1") || "null"); } catch (e) {}
    const v1n = v1 && v1.attempts ? Object.keys(v1.attempts).filter(k => /^q\d/.test(k) && v1.attempts[k].correct).length : 0;
    const started = D.lessons.filter(l => mastery(l.id) !== "Unseen");
    return [h("div", { class: "stack" }, [h("h1", { text: "Progress" }), h("p", { text: "States come from what you answered. Opening a lesson is only “Introduced”. “Demonstrated” means every question right on the first try with no hint. “Retained” needs a correct answer in Practice on a later day." }), h("p", { class: "small", id: "save-state", text: saveOk ? "Saved in this browser" : "Not saved: storage is blocked" }), h("p", { class: "small muted", text: "Progress lives in this browser on this device only. Clearing site data erases it. Use Export to keep a copy or move it." })]),
      h("div", { class: "panel" }, [h("h3", { text: D.lessons.length + " lessons available" }), viz({ bars: order.map(o => [o, counts[o] || 0]), max: D.lessons.length }), h("p", { class: "small" }, ["Model checks passed: " + Object.keys(S.models).filter(k => S.models[k].ok).length + " of " + D.models.length + ". Practice: " + S.practice.ok + " of " + S.practice.n + " checks correct."]),
        v1 ? h("p", { class: "small" }, ["Found your earlier Lesson 1 work from the original studio page in this browser: " + v1n + " of 8 questions correct. It is kept as it was; ", h("a", { href: "credit-default.html#progress", text: "open it there" }), "."]) : null]),
      h("div", { class: "panel" }, [h("h3", { text: "Lessons you have started" })].concat(started.length ? started.map(lessonRow) : [h("p", { class: "small muted", text: "None yet." })])),
      h("div", { class: "panel" }, [h("h3", { text: "Export, import, reset" }), h("div", { class: "row" }, [
        h("button", { class: "btn sm", type: "button", text: "Export", onclick: () => { ta.value = JSON.stringify(S); ta.focus(); ta.select(); note.textContent = "Exported below. Copy and keep it."; } }),
        h("button", { class: "btn ghost sm", type: "button", text: "Import", onclick: () => { try { const s = upgrade(JSON.parse(ta.value)); if (!s) throw new Error("not MLDATA progress (version 2 or 3)"); S = s; save(); note.textContent = "Imported " + Object.keys(S.lessons).length + " lesson records."; setTimeout(render, 600); } catch (e) { note.textContent = "Import failed: " + e.message + ". Paste the full exported text."; } } }), resetBtn]), ta, note])];
  };
  V.navigator = () => { const box = h("div", { class: "lab-ui" }); D.labs.navigator.make(box); return [h("div", { class: "stack" }, [h("h1", { text: "Model selection navigator" }), h("p", { text: "Describe the problem. You get candidate families, a baseline, preprocessing, a split and metrics, each with the reason. It narrows what to try; validation on your data decides." })]), h("div", { class: "panel" }, [box])]; };
  function notFound() { return [h("h1", { text: "Page not found" }), h("p", null, ["That link does not match any page. ", link("home", "Go to the start page"), "."])]; }

  /* ---------- router ---------- */
  const TABS = ["home", "academy", "projects", "models", "labs", "practice", "glossary", "progress"];
  function render() {
    let r = (location.hash || "#home").slice(1), view, tab = r;
    if (r.startsWith("l-")) { view = V.lesson(r.slice(2)); const L = lesson(r.slice(2)); tab = L && L.tr === "P" ? "projects" : "academy"; }
    else if (r.startsWith("m-")) { view = V.model(r.slice(2)); tab = "models"; }
    else if (r.startsWith("c-")) { view = V.case(r.slice(2)); tab = "projects"; }
    else if (r.startsWith("lab-")) { view = V.lab(r.slice(4)); tab = "labs"; }
    else { const pre = Object.keys(D.routes).find(k => r.startsWith(k)); if (pre) { const o = D.routes[pre](r.slice(pre.length)); view = o.view || notFound(); tab = o.tab; } else view = (V[r] || notFound)(); }
    if (D.decorate) view = D.decorate(r, view) || view;
    const m = $("main"); m.textContent = ""; m.className = (D.wideRoute ? D.wideRoute(r) : r.startsWith("k-")) ? "wide" : ""; if (D.py) D.py.cancel(); view.forEach(n => n && m.appendChild(n));
    document.querySelectorAll(".tabs a").forEach(a => a.getAttribute("href") === "#" + tab ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
    window.scrollTo(0, 0);
  }
  D.start = function () {
    load();
    $("tabs").append(...TABS.map(t => h("a", { href: "#" + t, text: t === "home" ? "Home" : t === "projects" ? "Projects" : t[0].toUpperCase() + t.slice(1) })));
    window.addEventListener("hashchange", render); render();
  };
  D._test = { mastery, state: () => S, load };
  D.render = render;
  D.h = h; D.tableEl = tableEl; D.routes = D.routes || {}; D.V = V; D.quizBlock = quizBlock; D.viz = viz; D.labBox = labBox; D.sec = sec; D.rich = rich; D.link = link; D.chip = chip; D.listItem = listItem; D.saveState = save; D.lessonMastery = mastery; D.today = today; D.notFound = notFound; D.LV = LV; D.wasMigrated = () => migrated; D.details = details; D.setState = v => { S = v; };
})();
