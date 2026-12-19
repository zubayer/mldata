/* V3 learning layer: concept player, exercise types, tracks, review, coverage matrix. Content lives in data/concepts-*.js. */
"use strict";
(function () {
  const D = window.MLDATA, h = (...a) => D.h(...a), S = () => D._test.state();
  const cById = id => D.concepts.find(c => c.id === id), lesson = id => D.lessons.find(l => l.id === id);
  const trackOf = m => D.tracks.find(t => t.mods.includes(m));
  const kids = m => D.concepts.filter(c => c.m === m);
  const addDays = (d, n) => { const t = new Date(d + "T12:00:00Z"); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10); };
  const CP = id => { const s = S(); s.concepts = s.concepts || {}; return s.concepts[id] || (s.concepts[id] = { ex: {} }); };
  const GAPS = [2, 5, 12, 30];
  /* ---------- mastery from evidence ---------- */
  function cState(id) {
    const c = cById(id), p = (S().concepts || {})[id]; if (!p || !p.opened) return "Unseen";
    const st = c.ex.map((_, i) => p.ex[i]);
    if (!st.some(x => x && x.tries)) return "Introduced";
    if (!st.every(x => x && x.ok)) return "Practiced";
    if (st.some(x => x.aided)) return p.rev && p.rev.n ? "Retained" : "Practiced (solution seen)";
    return p.rev && p.rev.n ? "Retained" : "Demonstrated";
  }
  const isDone = id => { const s = cState(id); return s === "Demonstrated" || s === "Retained"; };
  D.cState = cState;
  function settle(id) { const p = CP(id), s = cState(id); if ((s === "Demonstrated" || s === "Practiced (solution seen)") && !p.done) { p.done = D.today(); p.due = addDays(p.done, GAPS[0]); } D.saveState(); }
  const stateChip = id => { const s = cState(id); return s === "Unseen" ? null : D.chip(s, isDone(id) ? "ok" : ""); };
  const orderAll = () => D.tracks.flatMap(t => t.mods.flatMap(m => kids(m)));
  function nextConcept(after) { const all = orderAll(); const i = after ? all.findIndex(c => c.id === after) : -1; return all.slice(i + 1).find(c => !isDone(c.id)) || all.find(c => !isDone(c.id)); }

  /* ---------- exercise blocks ---------- */
  const KIND = { code: "Write code", bug: "Fix the bug", sql: "Write a query", mc: "Choose", num: "Calculate", out: "Predict the output", order: "Put in order", match: "Match" };
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const normOut = s => String(s).trim().replace(/\r/g, "").split("\n").map(l => l.trim().replace(/\s+/g, " ")).join("\n").replace(/^['"]|['"]$/g, "");
  /* diagnostic feedback from what actually happened: syntax, runtime, logic (failed checks) or SQL error */
  const RT = { NameError: "a name is used before it is assigned, or it is misspelled. Check spelling and that the variable is created above the line that uses it.", TypeError: "two values of incompatible types meet (for example text + number, or calling something that is not a function). Print the values and their type() just before that line.", ValueError: "a function got a value of the right type but an impossible content (for example int('abc')). Check the input you pass.", IndexError: "a position past the end of a list was asked for. Remember indexes start at 0 and the last one is len(x) - 1.", KeyError: "a dictionary key or DataFrame column that does not exist was requested. Check the exact spelling and capital letters.", ZeroDivisionError: "something is divided by zero. Guard the division or check the data that leads there.", AttributeError: "a method or attribute was used on an object that does not have it. Check the type of the object.", ModuleNotFoundError: "an import is not available here. Use only the libraries the task mentions.", AssertionError: "an assert in your own code failed." };
  const SQLE = [[/no such column/i, "a column name does not exist. Open 'Tables in this practice database' and copy the exact name; use table.column after a JOIN."], [/no such table/i, "a table name does not exist. Check the spelling against the tables list."], [/ambiguous column/i, "a column exists in both joined tables. Prefix it with the table name or alias, for example o.id."], [/syntax error/i, "SQL could not read the query. Check commas between columns, the clause order SELECT, FROM, JOIN, WHERE, GROUP BY, HAVING, ORDER BY, and quotes around text."], [/misuse of aggregate|aggregate functions are not allowed/i, "an aggregate (SUM, COUNT, AVG) is used where single rows are expected. Filter groups with HAVING, not WHERE."]];
  D.diagnose = function (info, ex, st, nh) {
    const more = st.tries >= 2 && nh ? " Open the next hint if you are stuck." : nh ? " A hint is available." : "";
    if (!info) return "Compare your answer with the question once more." + more;
    if (info.kind === "syntax") return "Syntax: Python could not read the code" + (info.line ? " (line " + info.line + ")" : "") + ". Check brackets, quotes, colons at the end of if/for/def lines and indentation." + more;
    if (info.kind === "runtime") return "Runtime error" + (info.line ? " on line " + info.line : "") + ": " + (RT[info.type] || info.type + " was raised. Read the message above; it names the problem.") + more;
    if (info.kind === "timeout") return "The code ran for 30 seconds without finishing: a loop probably never ends. Check that the loop condition changes." + more;
    if (info.kind === "sqlerr") { const m = SQLE.find(x => x[0].test(info.msg)); return "SQL error: " + (m ? m[1] : info.msg) + more; }
    if (info.kind === "logic" && info.errs && info.errs.length) { const ty = (info.errs[0].match(/^(\w+Error|\w+Exception)/) || [])[1]; return "Your code ran, but it raised " + (ty || "an error") + " when the checks used it (" + info.errs.length + " of " + info.total + "): " + (RT[ty] || info.errs[0]) + more; }
    if (info.kind === "logic") return "It runs, but " + info.failed + " of " + info.total + " check" + (info.total > 1 ? "s" : "") + " did not pass. The ✗ lines above say which behaviour is wrong" + (ex.k === "sql" ? " and how your result differs." : "; print intermediate values to see where your result departs from it.") + more;
    return "Try again." + more;
  };
  D.gradeEx = function (ex, ans) { // pure grading for the non-code kinds
    if (ex.k === "out") return [].concat(ex.ans).some(a => normOut(a) === normOut(ans));
    if (ex.k === "order") return JSON.stringify(ans) === JSON.stringify(ex.items);
    if (ex.k === "match") return ex.pairs.every((p, i) => ans[i] === p[1]);
    return false;
  };
  function exBlock(ex, store, idx, onChange, name) {
    if ((ex.k === "mc" || ex.k === "num") && ex.fig) { const inner = Object.assign({}, ex); delete inner.fig; return h("div", { class: "stack" }, [h("p", { class: "small muted", text: "Read the chart, then answer." }), D.fig(ex.fig), exBlock(inner, store, idx, onChange, name)]); }
    if (ex.k === "mc" || ex.k === "num") return D.quizBlock(ex, idx, store, ok => { const st = store[idx]; if (st.shown && !st.okBeforeShown) st.aided = st.aided || (st.ok && st.shown); onChange(ok); }, name);
    const st = store[idx] || (store[idx] = { tries: 0, hints: 0, ok: false });
    const fb = h("div", { class: "stack", "aria-live": "polite" }), box = h("div", { class: "stack" });
    const mark = (pass, info) => { st.tries++; if (pass && !st.ok) { st.ok = true; st.first = st.tries === 1 && !st.hints && !st.shown; if (st.shown) st.aided = true; } fb.textContent = ""; fb.appendChild(h("p", { class: "fb " + (pass ? "good" : "bad"), text: pass ? "Correct. " + (ex.w || "") : "Not yet. " + D.diagnose(info, ex, st, hints.length) })); reveal.hidden = st.ok; if (checks) { checks.textContent = ""; checks.appendChild(checkList()); } onChange(pass); };
    const hints = [].concat(ex.h || []); let checks = null, checkList = null;
    const hintBtn = hints.length ? h("button", { class: "btn ghost sm", type: "button", text: "Hint", onclick: () => { const i = Math.min(st.hints, hints.length - 1); st.hints++; fb.appendChild(h("p", { class: "fb hint", text: "Hint " + (i + 1) + " of " + hints.length + ": " + hints[i] })); onChange(null); } }) : null;
    let armed = false; const reveal = h("button", { class: "btn ghost sm", type: "button", text: "Show solution", hidden: st.ok });
    let showSolution = () => {};
    reveal.addEventListener("click", () => { if (!st.tries && !armed) { armed = true; reveal.textContent = "You have not tried yet. Tap again to see it anyway"; return; } st.shown = true; showSolution(); reveal.hidden = true; onChange(null); });
    box.appendChild(h("p", null, [h("b", { text: KIND[ex.k] + ". " }), ex.p || ex.q]));
    if (ex.k === "out") {
      box.appendChild(D.codeView(ex.code, "py")); const inp = h("textarea", { id: name + "-o" + idx, class: "mono", rows: Math.min(5, String([].concat(ex.ans)[0]).split("\n").length + 1), "aria-label": "What this code prints", placeholder: "Type exactly what it prints" });
      box.appendChild(inp); box.appendChild(h("div", { class: "row" }, [h("button", { class: "btn sm", type: "button", text: "Check", onclick: () => { if (!inp.value.trim()) { fb.textContent = ""; fb.appendChild(h("p", { class: "fb hint", text: "Type your prediction first." })); return; } mark(D.gradeEx(ex, inp.value)); } }), hintBtn, reveal]));
      showSolution = () => fb.appendChild(h("div", { class: "fb hint" }, ["It prints:", h("pre", { class: "out-pre", text: [].concat(ex.ans)[0] }), ex.w || ""]));
    } else if (ex.k === "order") {
      let cur = shuffle(ex.items); if (JSON.stringify(cur) === JSON.stringify(ex.items)) cur.reverse(); const list = h("ol", { class: "ordlist" });
      const draw = () => { list.textContent = ""; cur.forEach((it, i) => list.appendChild(h("li", null, [h("span", { text: it }), h("span", { class: "row" }, [h("button", { class: "btn ghost sm", type: "button", "aria-label": "Move up: " + it, text: "▲", disabled: i === 0, onclick: () => { [cur[i - 1], cur[i]] = [cur[i], cur[i - 1]]; draw(); list.children[i - 1].querySelector("button:not([disabled])").focus(); } }), h("button", { class: "btn ghost sm", type: "button", "aria-label": "Move down: " + it, text: "▼", disabled: i === cur.length - 1, onclick: () => { [cur[i + 1], cur[i]] = [cur[i], cur[i + 1]]; draw(); list.children[i + 1].querySelectorAll("button")[1].focus(); } })])]))); };
      draw(); box.appendChild(list); box.appendChild(h("div", { class: "row" }, [h("button", { class: "btn sm", type: "button", text: "Check order", onclick: () => mark(D.gradeEx(ex, cur)) }), hintBtn, reveal]));
      showSolution = () => fb.appendChild(h("p", { class: "fb hint", text: "Order: " + ex.items.map((x, i) => (i + 1) + ". " + x).join("  ") + " " + (ex.w || "") }));
    } else if (ex.k === "match") {
      const rights = shuffle(ex.pairs.map(p => p[1])), sels = ex.pairs.map((p, i) => h("select", { id: name + "-m" + idx + "-" + i, "aria-label": "Match for: " + p[0] }, [h("option", { value: "", text: "choose…" })].concat(rights.map(r => h("option", { value: r, text: r })))));
      box.appendChild(h("div", { class: "matchgrid" }, ex.pairs.flatMap((p, i) => [h("label", { for: sels[i].id, text: p[0] }), sels[i]])));
      box.appendChild(h("div", { class: "row" }, [h("button", { class: "btn sm", type: "button", text: "Check matches", onclick: () => { const a = sels.map(s => s.value); if (a.some(v => !v)) { fb.textContent = ""; fb.appendChild(h("p", { class: "fb hint", text: "Choose a match for every row." })); return; } const wrong = ex.pairs.filter((p, i) => a[i] !== p[1]).length; mark(!wrong); if (wrong) fb.appendChild(h("p", { class: "small", text: wrong + " of " + ex.pairs.length + " rows are not right yet." })); } }), hintBtn, reveal]));
      showSolution = () => fb.appendChild(h("p", { class: "fb hint", text: ex.pairs.map(p => p[0] + " → " + p[1]).join("; ") + ". " + (ex.w || "") }));
    } else { // code, bug, sql
      const isSql = ex.k === "sql", fx = isSql ? D.sqlFx[ex.db] : null;
      if (isSql) box.appendChild(D.details("Tables in this practice database", h("div", { class: "stack" }, [h("p", { class: "small", text: fx.about }), D.codeView(fx.a, "sql")])));
      const want = isSql ? ["Returns the expected rows on the table you can see", "Still correct on a second, hidden set of rows"] : ex.t.map(t => t[0]);
      checkList = () => st.tries || st.ok ? h("div", { class: "small" }, [h("b", { text: "Your code is checked for:" }), h("ul", { class: "tight" }, want.map(w => h("li", { text: w })))]) : h("p", { class: "small" }, [h("b", { text: "How it is checked: " }), isSql ? "your query runs on the table you can see and on a second set of rows you cannot see, and its result is compared with a reference query (any correct query passes, not only one wording)." : "your code runs and " + want.length + " check" + (want.length > 1 ? "s" : "") + " test what it produces" + (want.length > 1 ? ", including different inputs where it applies" : "") + ". The checks are listed after your first attempt, so the expected values are not given away. Any correct approach passes."]);
      checks = h("div"); checks.appendChild(checkList()); box.appendChild(checks);
      const ws = D.workspace({ lang: isSql ? "sql" : "py", code: ex.s, tests: ex.t, fx, sol: ex.sol, ordered: ex.ord, requireEdit: true, draftKey: "x:" + name + ":" + idx, label: KIND[ex.k] + " editor", onCheck: (pass, att, info) => mark(pass, info) });
      box.appendChild(ws.el); box.appendChild(h("div", { class: "row" }, [hintBtn, reveal]));
      if (st.ok) fb.appendChild(h("p", { class: "fb good", text: "You passed this check earlier" + (st.aided ? " after seeing the solution." : ".") }));
      showSolution = () => fb.appendChild(h("div", { class: "fb hint" }, ["One correct solution (yours may differ and still pass):", D.codeView(ex.sol, isSql ? "sql" : "py"), ex.w || ""]));
    }
    if (st.ok && ex.k !== "code" && ex.k !== "bug" && ex.k !== "sql") fb.appendChild(h("p", { class: "fb good", text: "Answered correctly earlier." }));
    box.appendChild(fb); return box;
  }
  D.exBlock = exBlock;

  /* focus mode: hides the side navigation while you work through a lesson (remembered in this browser) */
  const focusOn = () => { try { return localStorage.getItem("mldata-focus") === "1"; } catch (e) { return false; } };
  const applyFocus = () => document.body.classList.toggle("focus-mode", focusOn() && /^#k-/.test(location.hash));
  window.addEventListener("hashchange", applyFocus);
  function focusBtn() { const b = h("button", { type: "button", class: "btn ghost sm", "aria-pressed": focusOn() ? "true" : "false", text: focusOn() ? "Exit focus mode" : "Focus mode" });
    b.addEventListener("click", () => { try { localStorage.setItem("mldata-focus", focusOn() ? "0" : "1"); } catch (e) {} applyFocus(); b.textContent = focusOn() ? "Exit focus mode" : "Focus mode"; b.setAttribute("aria-pressed", focusOn() ? "true" : "false"); }); setTimeout(applyFocus, 0); return b; }
  /* ---------- concept player ---------- */
  function player(id) {
    const c = cById(id); if (!c) return { view: null };
    const p = CP(id), L = lesson(c.m), T = trackOf(c.m); if (!p.opened) p.opened = D.today(); S().lastConcept = id; D.saveState();
    const steps = [];
    if (c.pre) steps.push(["Try first", () => { const fb = h("div", { "aria-live": "polite" }); return h("div", { class: "stack" }, [h("p", { class: "small muted", text: "A question before the teaching. A guess is fine: it is not scored." }), h("p", null, [h("b", { text: c.pre[0] })]), h("div", { class: "opts" }, c.pre[1].map((o, i) => h("button", { class: "opt", type: "button", text: o, onclick: () => { fb.textContent = ""; fb.appendChild(h("p", { class: "fb " + (i === c.pre[2] ? "good" : "hint"), text: (i === c.pre[2] ? "Yes. " : "Not quite: it is “" + c.pre[1][c.pre[2]] + "”. ") + c.pre[3] })); } }))), fb]); }]);
    steps.push(["Idea", () => h("div", { class: "stack" }, [D.rich(c.idea), c.fig ? D.fig(c.fig) : null, c.ie ? h("p", { class: "fb" }, [h("b", { text: "On the factory floor: " }), c.ie]) : null, D.ucBlock ? D.ucBlock(c) : null])]);
    if (c.trace || c.lab) steps.push(["Worked example", () => h("div", { class: "stack" }, [c.trace ? h("pre", { class: "out-pre trace", text: c.trace }) : null, c.lab ? D.labBox(c.lab) : null])]);
    if (c.code) steps.push(["Code", () => h("div", { class: "stack" }, [h("p", { class: "small muted", text: "Read it, predict what it prints, then run it. Change a number and run again." }), D.workspace({ lang: c.lang || "py", code: c.code, fx: c.lang === "sql" ? D.sqlFx[c.db] : null, draftKey: "d:" + id, label: "Example code, editable" }).el, c.lines ? h("dl", { class: "kv lines" }, c.lines.flatMap(n => [h("dt", null, [h("code", { text: n[0] })]), h("dd", { text: n[1] })])) : null])]);
    c.ex.forEach((ex, i) => steps.push(["Practice " + (i + 1), () => exBlock(ex, p.ex, i, () => { settle(id); head(); dots(); }, "k-" + id)]));
    steps.push(["Wrap up", () => { const nx = nextConcept(id), st = cState(id); return h("div", { class: "stack" }, [
      h("p", null, [h("b", { text: "Your evidence: " }), st + ". " + c.ex.map((ex, i) => KIND[ex.k] + (p.ex[i] && p.ex[i].ok ? " ✓" : " –")).join(", ") + "."]),
      st.startsWith("Demonstrated") || st === "Retained" ? h("p", { class: "small", text: "A short review with a different question comes due on " + (p.due || "a later day") + " (Practice tab)." }) : h("p", { class: "small", text: "“Demonstrated” needs every practice step passed without opening the solution. Code steps count only when the checks actually run." }),
      c.avoid ? h("p", { class: "fb" }, [h("b", { text: "When not to use it: " }), c.avoid]) : null,
      D.ucFor && D.ucFor(c) ? h("div", { class: "stack" }, [h("b", { text: "After this lesson, on a real problem:" }), D.chain(D.ucFor(c))]) : null,
      h("p", null, [h("b", { text: "Transfer task (do it on your own): " }), c.xfer]),
      h("p", { class: "small" }, ["Go deeper: ", D.link("l-" + c.m, L.t)].concat((c.ms || []).flatMap(m => [" · ", D.link("m-" + m, (D.models.find(x => x.id === m) || {}).n || m)]))),
      nx && nx.id !== id ? h("p", null, [D.link("k-" + nx.id, "Next: " + nx.t + " →", "btn")]) : null]); }]);
    let at = Math.min(p.step || 0, steps.length - 1);
    const body = h("div", { class: "panel step" }), nav = h("div", { class: "dots", role: "tablist", "aria-label": "Steps" }), status = h("span", { class: "small" }), foot = h("div", { class: "row between player-foot" }), stepLbl = h("p", { class: "steps-label", "aria-live": "polite" });
    const head = () => { status.textContent = "Your state: " + cState(id); };
    const dots = () => { nav.textContent = ""; steps.forEach((s, i) => { const exI = i - (steps.length - 1 - c.ex.length), done = exI >= 0 && exI < c.ex.length && p.ex[exI] && p.ex[exI].ok; nav.appendChild(h("button", { type: "button", role: "tab", class: "dot" + (i === at ? " on" : "") + (done ? " done" : ""), "aria-selected": i === at ? "true" : "false", "aria-label": "Step " + (i + 1) + ": " + s[0], text: String(i + 1), onclick: () => show(i) })); }); };
    const show = i => { at = i; p.step = i; D.saveState(); stepLbl.textContent = "Step " + (i + 1) + " of " + steps.length + ": " + steps[i][0] + (i < steps.length - 1 ? " · next: " + steps[i + 1][0] : ""); body.textContent = ""; body.appendChild(h("h2", { text: (i + 1) + ". " + steps[i][0] })); body.appendChild(steps[i][1]()); dots(); head();
      foot.textContent = ""; foot.appendChild(i > 0 ? h("button", { class: "btn ghost", type: "button", text: "← Back", onclick: () => show(i - 1) }) : h("span")); if (i < steps.length - 1) foot.appendChild(h("button", { class: "btn", type: "button", text: "Next: " + steps[i + 1][0] + " →", onclick: () => { show(i + 1); body.scrollIntoView({ block: "start" }); } })); };
    show(at);
    return { tab: "academy", view: [h("div", { class: "stack" }, [h("p", { class: "small muted" }, [T ? D.link("t-" + T.id, T.t) : "Academy", " › ", D.link("l-" + c.m, L.t)]), h("h1", { text: c.t }), h("p", null, [h("b", { text: "You will be able to: " }), c.goal]), h("div", { class: "row between" }, [h("p", { class: "small muted", text: "About " + (c.min || 8) + " minutes · " + c.ex.map(e => KIND[e.k].toLowerCase()).join(", ") }), focusBtn()]), status]), nav, stepLbl, body, foot] };
  }
  D.routes["k-"] = player;

  /* ---------- tracks and course map ---------- */
  const count = ids => ({ n: ids.length, done: ids.filter(isDone).length, seen: ids.filter(i => cState(i) !== "Unseen").length });
  const meter = (done, n) => h("div", { class: "bar" }, [h("div", { class: "lab" }, [h("span", { text: done + " of " + n + " concepts demonstrated" })]), h("div", { class: "track" }, [h("div", { class: "fill", style: "width:" + (n ? 100 * done / n : 0) + "%" })])]);
  const conceptRow = c => D.listItem("k-" + c.id, c.t, (c.min || 8) + " min · " + c.ex.map(e => KIND[e.k].toLowerCase()).join(", "), stateChip(c.id));
  function trackView(tid) { const T = D.tracks.find(t => t.id === tid); if (!T) return { view: null }; const ids = T.mods.flatMap(m => kids(m).map(c => c.id)), k = count(ids);
    return { tab: "academy", view: [h("div", { class: "stack" }, [h("p", { class: "small muted" }, [D.link("academy", "Academy"), " › track"]), h("h1", { text: T.t }), h("p", { text: T.d }), meter(k.done, k.n)])].concat(T.mods.map(m => { const L = lesson(m), cs = kids(m); return h("div", { class: "panel" }, [h("h3", null, [D.link("l-" + m, L.t)]), h("p", { class: "small muted", text: (L.mod || "") + " · module page with reference notes, lab and module check" + (L.pre && L.pre.length ? " · helps to know first: " + L.pre.join(", ") : "") })].concat(cs.length ? cs.map(conceptRow) : [h("p", { class: "small", text: "This module is taught on its module page." })])); })) }; }
  D.routes["t-"] = trackView;
  function trackCards() { return h("div", { class: "panel" }, [h("h3", { text: "Skill tracks" }), h("p", { class: "small muted", text: "Each track is a path of short concept lessons (5 to 12 minutes) with practice you run and check. Order is advice; everything is open." })].concat(D.tracks.map(T => { const ids = T.mods.flatMap(m => kids(m).map(c => c.id)), k = count(ids); return h("div", { class: "item" }, [h("div", { class: "row" }, [D.link("t-" + T.id, T.t, "t"), D.chip(T.mods.length + " modules · " + k.n + " concepts")]), h("span", { class: "meta", text: T.d }), meter(k.done, k.n)]); }))); }

  /* ---------- review and daily challenge ---------- */
  function reviewItem(c) { const g = c.ex.find(e => e.g && D.variants[e.g]); if (g) return Object.assign({ k: "num" }, D.variants[g.g](Math.random)); if (c.rev) return c.rev; return c.ex.find(e => e.k === "mc" || e.k === "num" || e.k === "out") || c.ex[0]; }
  D.reviewItem = reviewItem;
  const due = () => D.concepts.filter(c => { const p = (S().concepts || {})[c.id]; return p && p.due && p.due <= D.today(); });
  function reviewPanel() { const list = due(), box = h("div", { class: "panel" }, [h("h3", { text: "Reviews due: " + list.length }), h("p", { class: "small muted", text: "Concepts you finished earlier come back after 2, 5, 12 and 30 days with a different question where one exists. A correct answer on a later day marks the concept Retained." })]);
    list.slice(0, 5).forEach((c, k) => { const it = reviewItem(c), tmp = {}; box.appendChild(h("div", { class: "sec" }, [h("p", { class: "small muted" }, ["Review of ", D.link("k-" + c.id, c.t)]), exBlock(it, tmp, 0, ok => { if (ok === null) return; const p = CP(c.id); if (ok) { p.rev = p.rev || { n: 0 }; if (p.done !== D.today()) p.rev.n++; p.rev.last = D.today(); p.due = addDays(D.today(), GAPS[Math.min(p.rev.n, GAPS.length - 1)]); } else p.due = addDays(D.today(), 1); D.saveState(); }, "rv" + k + "-" + c.id)])); });
    if (!list.length) box.appendChild(h("p", { class: "small", text: "Nothing is due today." })); return box; }
  function daily() { const pool = D.concepts.filter(c => c.ex.some(e => e.g && D.variants[e.g]) || c.rev); if (!pool.length) return null; const d = D.today(), n = d.split("-").reduce((a, x) => a * 31 + +x, 7), c = pool[n % pool.length], tmp = {};
    return h("div", { class: "panel" }, [h("h3", { text: "Today's quick challenge" }), h("p", { class: "small muted" }, ["From ", D.link("k-" + c.id, c.t), ". Not scored."]), exBlock(reviewItem(c), tmp, 0, () => {}, "day-" + d)]); }

  /* ---------- coverage matrix and notebooks ---------- */
  D.V.matrix = () => { const rows = orderAll().map((c, i, all) => { const prev = all[i - 1] && all[i - 1].m === c.m ? all[i - 1].t : ((lesson(c.m).pre || []).map(x => (lesson(x) || {}).t).join(", ") || "none"); const st = c.ex.map((e, j) => D.exStatus[c.id + ":" + j]).filter(Boolean);
      return [c.id, c.t, (trackOf(c.m) || {}).t || "", lesson(c.m).mod, prev, c.trace ? "yes" : (c.lab ? "lab" : "in code"), c.ex.map(e => e.k).join(", "), c.lab || "", st.length ? (st.every(s => s.ok) ? "solution passes, starter fails (" + st.length + ")" : "CHECK FAILED") : "auto-graded items only"]; });
    return [h("div", { class: "stack" }, [h("h1", { text: "Concept coverage matrix" }), h("p", { text: rows.length + " concept lessons. “Verified practice” means the reference solution passed the checks and the starter code did not, in the test run recorded in data/exercise-status.js." }), h("p", { class: "small" }, [D.link("coverage", "Topic-to-page coverage report (V2 requirements)")])]), h("div", { class: "panel" }, [h("div", { class: "scroll" }, [D.tableEl(["ID", "Concept", "Track", "Module", "Prerequisite", "Worked example", "Assessment", "Lab", "Verified practice"], rows)])])]; };
  function notebookPanel() { if (!D.notebooks.length) return null; return h("div", { class: "panel" }, [h("h3", { text: "Project notebooks" }), h("p", { class: "small muted", text: "Download and run in Jupyter, or open in Google Colab once this version is on the main branch. “Executed” means every cell ran in the test run; the saved outputs are inside the file." })].concat(D.notebooks.map(n => h("div", { class: "item" }, [h("div", { class: "row" }, [h("span", { class: "t", text: n.title }), D.chip(n.data, n.real ? "exec" : "syn"), D.chip(n.executed ? "executed " + n.when : "written, not executed here", n.executed ? "ok" : "warn")]), h("span", { class: "meta", text: n.about }), h("div", { class: "row small" }, [h("a", { href: "notebooks/" + n.file, download: n.file, text: "Download .ipynb" }), h("a", { href: "https://colab.research.google.com/github/zubayer/mldata/blob/main/notebooks/" + n.file, text: "Open in Colab" })])])))); }

  /* ---------- wiring into existing views ---------- */
  const oldHome = D.V.home, oldPractice = D.V.practice, oldProgress = D.V.progress;
  D.V.home = () => { const last = S().lastConcept && cById(S().lastConcept), nx = nextConcept(last && isDone(last.id) ? last.id : null), T = nx && trackOf(nx.m), all = count(D.concepts.map(c => c.id)), dueN = due().length;
    return [h("div", { class: "stack" }, [h("h1", { text: "Learn data science and machine learning by doing" }), h("p", { text: "Short concept lessons with code you run and check in the browser, then modules, model pages, labs and projects to go deeper. Nothing is locked." })]),
      h("div", { class: "panel hero" }, [h("h3", { text: last ? "Continue learning" : "Start here" }), last && !isDone(last.id) ? h("p", null, [D.link("k-" + last.id, "Resume: " + last.t, "btn")]) : null, nx ? h("p", null, [last && !isDone(last.id) ? "Then: " : "", D.link("k-" + nx.id, (last && !isDone(last.id) ? "" : "Next concept: ") + nx.t, last && !isDone(last.id) ? null : "btn"), T ? h("span", { class: "small muted", text: "  ·  track: " + T.t }) : null]) : h("p", { text: "Every concept is demonstrated. Use Practice for reviews." }),
        h("p", { class: "small" }, [all.done + " of " + all.n + " concepts demonstrated · " + all.seen + " opened" + (dueN ? " · " : ""), dueN ? D.link("practice", dueN + " review" + (dueN > 1 ? "s" : "") + " due") : null])]),
      daily(), trackCards()].concat(oldHome().slice(2)); };
  D.V.practice = () => { const v = oldPractice(); return [v[0], reviewPanel()].concat(v.slice(1)); };
  D.V.progress = () => { const v = oldProgress(), ids = D.concepts.map(c => c.id), by = {}; ids.forEach(i => { const s = cState(i); by[s] = (by[s] || 0) + 1; }); const order = ["Unseen", "Introduced", "Practiced", "Practiced (solution seen)", "Demonstrated", "Retained"], nd = Object.keys(S().drafts || {}).length;
    const panel = h("div", { class: "panel" }, [h("h3", { text: D.concepts.length + " concept lessons" }), D.viz({ bars: order.map(o => [o, by[o] || 0]), max: ids.length }), h("p", { class: "small", text: "Demonstrated = every practice step in the concept passed (including code that ran and passed its checks) without opening the solution. It is evidence on small exercises, not a certificate of job-level skill. Saved code drafts: " + nd + "." }), D.wasMigrated() ? h("p", { class: "fb good", text: "Your earlier progress (version 2) was carried over. The old record is kept as a backup." }) : null, h("p", { class: "small" }, [D.link("matrix", "Open the concept coverage matrix")])]);
    return [v[0], panel].concat(v.slice(1)); };
  D.decorate = (r, view) => {
    if (r === "academy") return [view[0], trackCards(), h("div", { class: "stack" }, [h("h2", { text: "Module reference pages" }), h("p", { class: "small muted", text: "Each module page keeps the full notes, a lab or visual, runnable code and a module check. Concept lessons link back to them." })])].concat(view.slice(1));
    if (r === "projects") { const n = notebookPanel(); return n ? view.concat([n]) : view; }
    if (r.startsWith("l-")) { const cs = kids(r.slice(2)); if (!cs.length) return view; const k = count(cs.map(c => c.id)); return [view[0], h("div", { class: "panel hero" }, [h("h3", { text: "Learn this module step by step" }), meter(k.done, k.n)].concat(cs.map(conceptRow)))].concat(view.slice(1)); }
    if (r.startsWith("m-")) { const cs = D.concepts.filter(c => (c.ms || []).includes(r.slice(2))); if (!cs.length) return view; return view.concat([h("div", { class: "panel" }, [h("h3", { text: "Taught step by step in" })].concat(cs.map(conceptRow)))]); }
    return view; };
  D._learn = { cState, CP, nextConcept, due, addDays, settle, daily, trackCards, count, kids, orderAll, trackOf, isDone, reviewItem, KIND };
})();
