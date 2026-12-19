/* V4 application shell: side navigation (desktop), bottom navigation (phone), global search with keyboard access,
   the dashboard home, the course catalog grouped by level, the playground and a short optional diagnostic.
   Routes and stored progress are unchanged; this file only re-presents existing views and adds new ones. */
"use strict";
(function () {
  const D = window.MLDATA, h = (...a) => D.h(...a), $ = id => document.getElementById(id);
  const S = () => D._test.state(), L = () => D._learn;
  const ICON = { home: "M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z", academy: "M2 8l10-5 10 5-10 5zM6 10v5c3 3 9 3 12 0v-5", models: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z", labs: "M9 3h6M10 3v6l-5 10a1 1 0 0 0 1 1.5h12a1 1 0 0 0 1-1.5L14 9V3", projects: "M3 7h18v13H3zM8 7V4h8v3", practice: "M4 12l5 5L20 6", progress: "M4 20V10M10 20V4M16 20v-7M22 20H2", more: "M5 12h.01M12 12h.01M19 12h.01", glossary: "M4 4h12a4 4 0 0 1 4 4v12H8a4 4 0 0 1-4-4z" };
  const icon = k => { const s = document.createElementNS("http://www.w3.org/2000/svg", "svg"); s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("aria-hidden", "true"); s.setAttribute("class", "ic"); const p = document.createElementNS("http://www.w3.org/2000/svg", "path"); p.setAttribute("d", ICON[k] || ICON.more); s.appendChild(p); return s; };
  const NAV = [["home", "Home"], ["academy", "Learn"], ["models", "Model library"], ["labs", "Playground"], ["projects", "Projects"], ["practice", "Practice"], ["progress", "Progress"]];
  const MORE = [["glossary", "Glossary"], ["navigator", "Model navigator"], ["diagnostic", "Where should I start?"], ["matrix", "Concept matrix"], ["coverage", "Coverage report"]];
  const BOTTOM = [["home", "Home"], ["academy", "Learn"], ["practice", "Practice"], ["models", "Models"]];
  D.wideRoute = r => r.startsWith("k-") || r === "models" || r === "labs" || r === "home" || r === "academy" || r.startsWith("lab-") || r === "projects";

  /* ---------- activity log: days on which you opened or practised something (real events only) ---------- */
  const save0 = D.saveState; D.saveState = function () { const s = S(); s.act = s.act || {}; const d = D.today(); s.act[d] = (s.act[d] || 0) + 1; return save0.apply(this, arguments); };
  const activeDays = n => { const s = S().act || {}; let k = 0; for (let i = 0; i < n; i++) { const t = new Date(); t.setDate(t.getDate() - i); if (s[t.toISOString().slice(0, 10)]) k++; } return k; };

  /* ---------- global search ---------- */
  const SYN = { rf: "random forest", xgb: "xgboost", gbm: "boosting", nn: "neural", dl: "deep learning", svm: "support vector", knn: "nearest", nlp: "text", cv: "cross-validation", lr: "logistic regression", pca: "principal component", eda: "exploratory", viz: "chart", plot: "chart", graph: "chart", sql: "SQL", join: "join", ts: "forecast", "time series": "forecast", anomaly: "anomaly", outlier: "anomaly", cluster: "cluster", segment: "cluster", defect: "defect", maintenance: "maintenance", ab: "A/B", "a/b": "experiment", llm: "language model" };
  function searchAll(q) {
    q = q.trim().toLowerCase(); if (q.length < 2) return [];
    const terms = [q].concat(SYN[q] ? [SYN[q].toLowerCase()] : []), hit = s => { s = String(s || "").toLowerCase(); return terms.some(t => s.includes(t)); }, score = s => String(s || "").toLowerCase().startsWith(q) ? 0 : 1;
    const G = { "Concept lessons": [], "Models": [], "Modules": [], "Labs": [], "Projects": [], "Glossary": [] };
    D.concepts.forEach(c => { if (hit(c.t) || hit(c.goal) || hit(c.idea)) G["Concept lessons"].push(["k-" + c.id, c.t, (c.min || 8) + " min · " + c.goal, score(c.t) + (hit(c.t) ? 0 : 2)]); });
    D.models.forEach(m => { const g = (D.guides || {})[m.id] || {}; if (hit(m.n) || hit(m.fam) || hit(m.how) || hit(g.find) || hit(m.use)) G["Models"].push(["m-" + m.id, m.n, m.fam + (g.find ? " · finds: " + g.find : ""), score(m.n) + (hit(m.n) ? 0 : 2)]); });
    D.lessons.forEach(l => { if (hit(l.t) || hit(l.obj) || hit(l.tech)) G[l.tr === "P" ? "Projects" : "Modules"].push(["l-" + l.id, l.t, (l.mod || "Credit-default project") + " · " + l.obj, score(l.t) + (hit(l.t) ? 0 : 2)]); });
    D.cases.forEach(c => { if (hit(c.t) || hit(c.problem)) G["Projects"].push(["c-" + c.id, c.t, "Case study · " + c.kind, score(c.t)]); });
    Object.keys(D.labs).forEach(k => { const b = D.labs[k]; if (hit(b.title) || hit(b.family) || hit(b.ask)) G["Labs"].push(["lab-" + k, b.title, b.family, score(b.title)]); });
    D.gloss.forEach(g => { if (hit(g[0]) || (q.length > 3 && hit(g[1]))) G["Glossary"].push(["g:" + g[0], g[0], g[1], score(g[0]) + (hit(g[0]) ? 0 : 2)]); });
    return Object.keys(G).filter(k => G[k].length).map(k => [k, G[k].sort((a, b) => a[3] - b[3]).slice(0, k === "Glossary" ? 4 : 6), G[k].length]);
  }
  D.searchAll = searchAll;
  function searchBox() {
    const inp = h("input", { type: "search", id: "gq", class: "gq", placeholder: "Search lessons, models, labs, terms", "aria-label": "Search everything", role: "combobox", "aria-expanded": "false", "aria-controls": "gq-list", "aria-autocomplete": "list", autocomplete: "off" });
    const list = h("div", { id: "gq-list", class: "search-pop", role: "listbox", "aria-label": "Search results", hidden: true }), live = h("span", { class: "sr-only", "aria-live": "polite" });
    let opts = [], at = -1;
    const close = () => { list.hidden = true; inp.setAttribute("aria-expanded", "false"); inp.removeAttribute("aria-activedescendant"); at = -1; };
    const open = r => { if (r.startsWith("g:")) { location.hash = "#glossary"; setTimeout(() => { const g = $("g-q"); if (g) { g.value = r.slice(2); g.dispatchEvent(new Event("input")); } }, 60); } else location.hash = "#" + r; close(); inp.value = ""; inp.blur(); };
    const mark = () => opts.forEach((o, i) => { o.setAttribute("aria-selected", i === at ? "true" : "false"); if (i === at) { inp.setAttribute("aria-activedescendant", o.id); o.scrollIntoView({ block: "nearest" }); } });
    const draw = () => { list.textContent = ""; opts = []; at = -1; const res = searchAll(inp.value); let n = 0;
      if (inp.value.trim().length < 2) { close(); return; }
      if (!res.length) list.appendChild(h("p", { class: "small muted pad", text: "No match. Try a shorter word or a synonym (for example: tree, forecast, leakage)." }));
      res.forEach(([grp, items, total]) => { list.appendChild(h("div", { class: "sg", role: "presentation", text: grp + (total > items.length ? " (" + items.length + " of " + total + ")" : "") }));
        items.forEach(it => { const o = h("div", { class: "so", role: "option", id: "gq-o" + (n++), "aria-selected": "false" }, [h("b", { text: it[1] }), h("span", { class: "small muted", text: String(it[2]).slice(0, 110) })]); o.addEventListener("mousedown", e => { e.preventDefault(); open(it[0]); }); o.dataset.r = it[0]; opts.push(o); list.appendChild(o); }); });
      list.hidden = false; inp.setAttribute("aria-expanded", "true"); live.textContent = opts.length + " results"; };
    inp.addEventListener("input", draw); inp.addEventListener("focus", () => { if (inp.value.trim().length >= 2) draw(); }); inp.addEventListener("blur", () => setTimeout(close, 120));
    inp.addEventListener("keydown", e => { if (e.key === "ArrowDown" && opts.length) { at = (at + 1) % opts.length; mark(); e.preventDefault(); } else if (e.key === "ArrowUp" && opts.length) { at = (at - 1 + opts.length) % opts.length; mark(); e.preventDefault(); } else if (e.key === "Enter") { const o = opts[at >= 0 ? at : 0]; if (o) { open(o.dataset.r); e.preventDefault(); } } else if (e.key === "Escape") { close(); inp.blur(); } });
    document.addEventListener("keydown", e => { const t = e.target, typing = t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable); if (!typing && (e.key === "/" || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k"))) { e.preventDefault(); inp.focus(); } });
    return h("div", { class: "gsearch" }, [inp, h("kbd", { class: "hint-k", "aria-hidden": "true", text: "/" }), list, live]);
  }

  /* ---------- navigation ---------- */
  function moreMenu(id, cls) {
    const btn = h("button", { type: "button", class: "nav-more " + (cls || ""), "aria-expanded": "false", "aria-controls": id }, [icon("more"), h("span", { text: "More" })]);
    const kw = h("button", { type: "button", class: "mi", text: (D.kwEnabled() ? "Turn off" : "Turn on") + " keyword explanations" });
    kw.addEventListener("click", () => { D.kwToggle(!D.kwEnabled()); kw.textContent = (D.kwEnabled() ? "Turn off" : "Turn on") + " keyword explanations"; });
    const menu = h("div", { id, class: "menu", hidden: true }, (cls === "bottom" ? NAV.filter(n => !BOTTOM.some(b => b[0] === n[0])) : []).concat(MORE).map(m => h("a", { href: "#" + m[0], class: "mi", text: m[1] })).concat([kw]));
    const set = v => { menu.hidden = !v; btn.setAttribute("aria-expanded", v ? "true" : "false"); };
    btn.addEventListener("click", e => { e.stopPropagation(); set(menu.hidden); if (!menu.hidden) { const f = menu.querySelector("a,button"); if (f) f.focus(); } });
    menu.addEventListener("click", e => { if (e.target.closest("a")) set(false); });
    document.addEventListener("click", e => { if (!menu.hidden && !menu.contains(e.target) && e.target !== btn) set(false); });
    menu.addEventListener("keydown", e => { if (e.key === "Escape") { set(false); btn.focus(); } });
    window.addEventListener("hashchange", () => set(false));
    return h("div", { class: "more-wrap" }, [btn, menu]);
  }
  const start0 = D.start;
  D.start = function () {
    start0();
    const side = $("tabs"); side.textContent = ""; side.className = "tabs side";
    side.append(...NAV.map(n => h("a", { href: "#" + n[0] }, [icon(n[0]), h("span", { text: n[1] })])), moreMenu("more-side", "side"));
    const bot = $("bnav"); if (bot) { bot.className = "tabs bottom"; bot.append(...BOTTOM.map(n => h("a", { href: "#" + n[0] }, [icon(n[0]), h("span", { text: n[1] })])), moreMenu("more-bottom", "bottom")); }
    const sl = $("search-slot"); if (sl) sl.appendChild(searchBox());
    D.render();
  };

  /* ---------- home dashboard ---------- */
  const minutes = cs => cs.reduce((a, c) => a + (c.min || 8), 0);
  D.V.home = () => {
    const l = L(), s = S(), last = s.lastConcept && D.concepts.find(c => c.id === s.lastConcept), resume = last && !l.isDone(last.id) ? last : null;
    const nx = l.nextConcept(last && l.isDone(last.id) ? last.id : null), T = nx && l.trackOf(nx.m), all = l.count(D.concepts.map(c => c.id)), dueN = l.due().length;
    const practiced = D.concepts.filter(c => /^Practiced/.test(l.cState(c.id))).length, introduced = D.concepts.filter(c => l.cState(c.id) === "Introduced").length;
    const isNew = !Object.keys(s.concepts || {}).length && !Object.keys(s.lessons || {}).length;
    const target = resume || nx; const tIds = T ? T.mods.flatMap(m => l.kids(m).map(c => c.id)) : [], tk = l.count(tIds), tLeft = T ? minutes(T.mods.flatMap(m => l.kids(m)).filter(c => !l.isDone(c.id))) : 0;
    const hero = h("section", { class: "panel hero dash" }, [
      h("p", { class: "eyebrow", text: resume ? "Continue learning" : isNew ? "Start here" : "Next up" }),
      target ? h("h2", { text: target.t }) : h("h2", { text: "Every concept is demonstrated" }),
      target ? h("p", { class: "muted", text: "You will be able to " + target.goal + " About " + (target.min || 8) + " minutes." }) : null,
      target ? h("div", { class: "row" }, [D.link("k-" + target.id, resume ? "Resume lesson" : "Start lesson", "btn"), isNew ? D.link("diagnostic", "Not sure? Take the 3-minute check", "btn ghost") : null, resume && nx && nx.id !== resume.id ? h("span", { class: "small muted" }, ["Then: ", D.link("k-" + nx.id, nx.t)]) : null]) : null,
      (() => { if (!T) return null; const all2 = T.mods.flatMap(m => l.kids(m)), i0 = target ? all2.findIndex(c => c.id === target.id) : -1, up = all2.slice(i0 + 1).filter(c => !l.isDone(c.id)).slice(0, 4); return up.length ? h("div", { class: "stack" }, [h("p", { class: "small muted", text: "Coming up in this track" }), h("ol", { class: "upnext" }, up.map(c => h("li", null, [D.link("k-" + c.id, c.t), h("span", { class: "small muted", text: " · " + (c.min || 8) + " min" })])))]) : null; })(),
      T ? h("div", { class: "stack" }, [h("p", { class: "small" }, [h("b", { text: "Track: " }), D.link("t-" + T.id, T.t), " · " + tk.done + " of " + tk.n + " demonstrated · about " + Math.round(tLeft / 6) / 10 + " h left"]), h("div", { class: "meter", role: "img", "aria-label": tk.done + " of " + tk.n + " concepts demonstrated in this track" }, [h("i", { style: "width:" + (tk.n ? 100 * tk.done / tk.n : 0) + "%" })])]) : null]);
    const plan = h("section", { class: "panel" }, [h("h3", { text: "Today" }), h("ul", { class: "plan" }, [
      h("li", null, [dueN ? D.link("practice", dueN + " review" + (dueN > 1 ? "s" : "") + " due") : h("span", { text: "No reviews due" }), h("span", { class: "small muted", text: " · spaced at 2, 5, 12, 30 days" })]),
      target ? h("li", null, ["One new concept: ", D.link("k-" + target.id, target.t)]) : null,
      h("li", null, ["One lab to play with: ", D.link("lab-" + (target && target.lab && D.labs[target.lab] ? target.lab : "clt"), (D.labs[target && target.lab && D.labs[target.lab] ? target.lab : "clt"] || {}).title || "Playground")])]),
      h("p", { class: "small muted", text: "Days with activity in the last 7: " + activeDays(7) + ". Counted from what you open and answer in this browser." })]);
    const stats = h("section", { class: "panel" }, [h("h3", { text: "Your evidence so far" }), h("div", { class: "kpis" }, [
      kpi(all.done, "demonstrated", "every practice step passed without the solution"), kpi(practiced, "practiced", "attempted, not all passed yet"), kpi(introduced, "introduced", "opened only"), kpi(D.concepts.length - all.seen, "not started", "of " + D.concepts.length + " concepts")]),
      h("p", { class: "small" }, [D.link("progress", "Open progress, export or import")])]);
    const daily = L().daily ? L().daily() : null;
    return [h("div", { class: "stack" }, [h("h1", { text: "Learn data science and machine learning by doing" }), h("p", { class: "muted", text: "Short lessons, code you run and check in the browser, labs you can move, and projects you can show. Hover or tap any underlined term for a plain explanation and what it helps you decide." })]),
      h("div", { class: "dash-grid" }, [hero, plan, stats]), levelsPanel(true), daily];
  };
  const kpi = (n, k, d) => h("div", { class: "kpi" }, [h("b", { text: String(n) }), h("span", { text: k }), h("span", { class: "small muted", text: d })]);

  /* ---------- course catalog ---------- */
  const LEVELS = [["Beginner", ["foundations", "stats"], "Python, data handling, statistics and charts."], ["Intermediate", ["supervised", "unsupervised", "forecasting"], "Models for prediction, grouping, anomalies and forecasts, evaluated honestly."], ["Advanced", ["deep", "industrial", "portfolio"], "Neural networks, text and images, deployment, and your portfolio."]];
  const openState = () => { try { return JSON.parse(localStorage.getItem("mldata-open") || "{}"); } catch (e) { return {}; } };
  function courseCard(T, compact, st) {
    const l = L(), cs = T.mods.flatMap(m => l.kids(m)), k = l.count(cs.map(c => c.id)), pr = cs.filter(c => /^Practiced/.test(l.cState(c.id))).length, mins = minutes(cs);
    const body = h("div", { class: "stack" }, T.mods.map(m => { const ML = D.lessons.find(x => x.id === m), kc = l.kids(m);
      return h("div", { class: "mod" }, [h("div", { class: "row between" }, [D.link("l-" + m, ML ? ML.t : m, "t"), h("span", { class: "small muted", text: kc.length ? kc.length + " concepts" : "module page" })]),
        kc.length ? h("ul", { class: "clist" }, kc.map(c => h("li", null, [D.link("k-" + c.id, c.t), " ", h("span", { class: "st st-" + l.cState(c.id).split(" ")[0].toLowerCase(), text: l.cState(c.id) })]))) : null]); }));
    const det = h("details", { class: "course", open: compact ? false : !!st[T.id] }, [h("summary", null, [h("span", { class: "ct", text: T.t }), h("span", { class: "small muted", text: cs.length + " concepts · about " + Math.round(mins / 6) / 10 + " h" })]), body]);
    det.addEventListener("toggle", () => { const s2 = openState(); s2[T.id] = det.open; try { localStorage.setItem("mldata-open", JSON.stringify(s2)); } catch (e) {} });
    const pct = x => (k.n ? 100 * x / k.n : 0) + "%";
    return h("div", { class: "card course-card" }, [h("p", { class: "small", text: T.d }),
      h("div", { class: "meter", role: "img", "aria-label": k.done + " of " + k.n + " demonstrated, " + pr + " practiced" }, [h("i", { style: "width:" + pct(k.done) }), h("i", { class: "pr", style: "width:" + pct(pr) })]),
      h("p", { class: "small muted", text: k.done + " demonstrated · " + pr + " practiced · " + Math.max(0, k.seen - k.done - pr) + " opened · " + (k.n - k.seen) + " not started" }), det, D.link("t-" + T.id, "Open track page →", "small")]);
  }
  function levelsPanel(compact) {
    const st = openState();
    return h("section", { class: "stack" }, [h("h2", { text: compact ? "Courses" : "All courses by level" })].concat(LEVELS.map(([lv, ids, d]) =>
      h("div", { class: "level" }, [h("div", { class: "row between" }, [h("h3", { text: lv }), h("span", { class: "small muted", text: d })]),
        h("div", { class: "course-grid" }, ids.map(id => D.tracks.find(t => t.id === id)).filter(Boolean).map(T => courseCard(T, compact, st)))]))));
  }
  const prev = D.decorate;
  const academy0 = D.V.academy;
  D.decorate = (r, view) => {
    if (r === "academy") { const ref = academy0(); return [h("div", { class: "stack" }, [h("h1", { text: "Learn" }), h("p", { class: "muted", text: "Courses grouped by level. Each concept lesson is 5 to 12 minutes with practice you run and check. Prerequisites are advice; nothing is locked. Expand a course to see every concept and your state in it." }), h("p", { class: "small" }, ["New here? ", D.link("diagnostic", "Take the 3-minute check"), " to find a starting point."])]), levelsPanel(false), h("div", { class: "stack" }, [h("h2", { text: "Module reference pages" }), h("p", { class: "small muted", text: "The long-form notes for each module, with a lab, runnable code and a module check." })])].concat(ref.slice(1)); }
    return (prev && prev(r, view)) || view;
  };

  /* ---------- playground ---------- */
  const LAB_GROUPS = [["Statistics and data", ["clt", "missing", "table", "numpy", "scale"]], ["Regression and optimisation", ["gd", "poly", "shrink"]], ["Classification and evaluation", ["sigmoid", "split3", "cmcost", "boundary", "threshold", "split"]], ["Unsupervised and anomalies", ["cluster", "pca", "anomaly"]], ["Forecasting", ["forecast"]], ["SQL", ["sqljoin"]], ["Deep learning and AI", ["nn", "conv", "tfidf"]]];
  D.V.labs = () => {
    const seen = new Set(); const groups = LAB_GROUPS.map(([g, ids]) => [g, ids.filter(i => D.labs[i] && !seen.has(i) && seen.add(i))]);
    const rest = Object.keys(D.labs).filter(k => !seen.has(k) && k !== "navigator"); if (rest.length) groups.push(["More labs", rest]);
    return [h("div", { class: "stack" }, [h("h1", { text: "Playground" }), h("p", { class: "muted", text: Object.keys(D.labs).length - 1 + " labs. Every control changes a real calculation in your browser on small seeded data. Labs marked “Predict first” ask you to commit to a guess, then check it against the numbers." })])].concat(groups.filter(g => g[1].length).map(([g, ids]) => h("section", { class: "stack" }, [h("h2", { text: g }), h("div", { class: "cards" }, ids.map(k => { const b = D.labs[k]; return h("div", { class: "card" }, [D.link("lab-" + k, b.title, "t"), h("span", { class: "meta", text: b.family + (b.real ? " · real project data" : " · seeded demo data") }), b.ask ? h("p", { class: "small", text: b.ask }) : null, b.predict ? D.chip("Predict first", "ok") : null]); }))])));
  };

  /* ---------- optional diagnostic ---------- */
  D.V.diagnostic = () => {
    const l = L(), picks = D.tracks.map(T => { const c = T.mods.flatMap(m => l.kids(m)).find(c => (c.rev && c.rev.k === "mc") || c.ex.some(e => e.k === "mc")); return c ? [T, c, c.rev && c.rev.k === "mc" ? c.rev : c.ex.find(e => e.k === "mc")] : null; }).filter(Boolean);
    const res = {}, out = h("div", { class: "stack", "aria-live": "polite" });
    const verdict = () => { out.textContent = ""; const done = Object.keys(res).length; if (done < picks.length) { out.appendChild(h("p", { class: "small muted", text: done + " of " + picks.length + " answered." })); return; }
      const weak = picks.filter(p => !res[p[0].id]); const first = weak[0] || null;
      out.appendChild(h("div", { class: "panel hero" }, [h("h3", { text: first ? "Suggested start: " + first[0].t : "You answered every question correctly" }), h("p", { text: first ? "You missed the question from this track, so its first concepts are the best place to begin. Tracks you answered correctly can be skimmed: open a concept and jump to its practice steps." : "Pick the track you need for your next project, or go to the Advanced level." }), first ? D.link("t-" + first[0].id, "Open " + first[0].t, "btn") : D.link("academy", "Open the catalog", "btn"), weak.length > 1 ? h("p", { class: "small", text: "Also worth a look: " + weak.slice(1).map(w => w[0].t).join(", ") + "." }) : null, h("p", { class: "small muted", text: "One question per track is a rough guide, not a test score. Nothing here is saved to your progress." })])); };
    return [h("div", { class: "stack" }, [h("h1", { text: "Where should I start?" }), h("p", { class: "muted", text: "One question from each of the " + picks.length + " tracks. Answer without hints; the result suggests where to begin. It does not change your progress." })])].concat(picks.map(([T, c, q], i) => h("div", { class: "panel" }, [h("p", { class: "small muted", text: "Question " + (i + 1) + " · " + T.t }), D.quizBlock(Object.assign({}, q, { h: null }), 0, {}, ok => { if (ok === null) return; if (!(T.id in res)) res[T.id] = !!ok; verdict(); }, "dg" + i)]))).concat([out, (setTimeout(verdict, 0), null)]);
  };
})();
