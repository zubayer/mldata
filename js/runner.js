/* Code running and editing: Python (Pyodide in a Web Worker), SQL (sql.js), syntax highlighting, editor and workspace. */
"use strict";
(function () {
  const D = window.MLDATA, h = (...a) => D.h(...a);
  D.PYODIDE_VERSION = "314.0.8";
  const PY_URL = () => window.MLDATA_PYODIDE || ("https://cdn.jsdelivr.net/pyodide/v" + D.PYODIDE_VERSION + "/full/");
  /* packages the runtime can load, by import name */
  const PKG = { numpy: "numpy", pandas: "pandas", scipy: "scipy", sklearn: "scikit-learn", statsmodels: "statsmodels", matplotlib: "matplotlib", xgboost: "xgboost", lightgbm: "lightgbm" };
  const STD = "io sys math json re random statistics collections itertools functools pathlib datetime time sqlite3 csv pickle warnings string operator typing dataclasses tempfile os copy textwrap unittest decimal fractions heapq bisect enum abc numbers pprint".split(" ");
  D.pyNeeds = code => { const mods = new Set(); (code.match(/^\s*(?:import|from)\s+([A-Za-z_][\w]*)/gm) || []).forEach(l => mods.add(l.trim().split(/\s+/)[1].split(".")[0])); (code.match(/__import__\(['"]([A-Za-z_]\w*)/g) || []).forEach(l => mods.add(l.replace(/__import__\(['"]/, ""))); const pk = [], missing = []; mods.forEach(m => { if (PKG[m]) pk.push(PKG[m]); else if (!STD.includes(m)) missing.push(m); }); return { pk, missing }; };

  /* ---------- Python ---------- */
  let worker = null, busy = null;
  function kill() { if (worker) { worker.terminate(); worker = null; } }
  D.py = {
    run(job, onStatus) { // job: {code, tests, packages}; resolves {out, err, tests} | {fail} | {cancelled} | {timeout}
      if (busy) return Promise.resolve({ fail: "Another run is still in progress. Cancel it first." });
      return new Promise(resolve => {
        let timer = null; const done = r => { clearTimeout(timer); busy = null; resolve(r); };
        try { if (!worker) worker = new Worker("js/pyworker.js", { type: "module" }); } catch (e) { return done({ fail: "This browser blocked the Python worker (" + e.message + ")." }); }
        busy = { cancel: () => { kill(); done({ cancelled: true }); } };
        worker.onmessage = ev => { const m = ev.data;
          if (m.type === "status") onStatus && onStatus(m.text);
          else if (m.type === "running") { onStatus && onStatus("Running…"); timer = setTimeout(() => { kill(); done({ timeout: true }); }, (job.limit || 30) * 1000); }
          else if (m.type === "result") done(m.data);
          else if (m.type === "fail") { kill(); done({ fail: m.error }); } };
        worker.onerror = ev => { kill(); done({ fail: (ev && ev.message) || "The Python runtime could not be downloaded." }); };
        worker.postMessage({ url: PY_URL(), alt: window.MLDATA_PYODIDE ? null : "https://cdn.jsdelivr.net/npm/pyodide@" + D.PYODIDE_VERSION + "/", code: job.code, tests: job.tests || [], packages: job.packages || [] });
      });
    },
    cancel() { if (busy) busy.cancel(); }
  };

  /* ---------- SQL ---------- */
  let sqlReady = null;
  function sqlInit() { return sqlReady || (sqlReady = new Promise((res, rej) => { const s = document.createElement("script"); s.src = "js/vendor/sql-wasm.js"; s.onload = () => window.initSqlJs({ locateFile: f => "js/vendor/" + f }).then(res, rej); s.onerror = () => rej(new Error("The SQL engine file could not be loaded.")); document.head.appendChild(s); })).catch(e => { sqlReady = null; throw e; }); }
  function query(SQL, setup, q) { const db = new SQL.Database(); try { db.run(setup); const r = db.exec(q); const last = r[r.length - 1]; return last ? { cols: last.columns, rows: last.values } : { cols: [], rows: [] }; } finally { db.close(); } }
  const norm = (res, ordered) => { const rows = res.rows.map(r => JSON.stringify(r.map(v => typeof v === "number" ? Math.round(v * 1e6) / 1e6 : v))); if (!ordered) rows.sort(); return res.cols.length + "|" + rows.join("\n"); };
  D.sqlRun = async function (fx, q, sol, ordered) { // returns {res, err, tests}
    const SQL = await sqlInit(); let res;
    try { res = query(SQL, fx.a, q); } catch (e) { return { err: e.message }; }
    if (!sol) return { res };
    const tests = [];
    const why = (a, b) => { if (a.cols.length !== b.cols.length) return "your result has " + a.cols.length + " column" + (a.cols.length === 1 ? "" : "s") + ", the expected result has " + b.cols.length; if (a.rows.length !== b.rows.length) return "your result has " + a.rows.length + " row" + (a.rows.length === 1 ? "" : "s") + ", the expected result has " + b.rows.length + (a.rows.length > b.rows.length ? ": check WHERE, JOIN keys or GROUP BY" : ": check WHERE or the join type"); if (ordered && norm(a, false) === norm(b, false)) return "the right rows in the wrong order: check ORDER BY and its direction"; return "same shape, but some values differ: check the calculation, the column you aggregate and rounding"; };
    const cmp = (name, setup) => { try { const mine = query(SQL, setup, q), ref = query(SQL, setup, sol), ok = norm(mine, ordered) === norm(ref, ordered); tests.push({ d: name, ok, msg: ok ? "" : why(mine, ref) }); } catch (e) { tests.push({ d: name, ok: false, msg: e.message }); } };
    cmp("Returns the expected rows on the table you can see" + (ordered ? ", in the right order" : ""), fx.a); cmp("Still correct on a second, hidden set of rows", fx.b);
    return { res, tests };
  };

  /* ---------- highlighting ---------- */
  const PYK = "def return if elif else for while in not and or import from as class try except finally raise with lambda pass break continue None True False assert is yield global del", PYB = "print len range sum min max sorted enumerate zip round abs int float str list dict set tuple type isinstance open bool any all map filter";
  const SQK = "select from where group by having order limit join left inner outer on as and or not null is in distinct with over partition rows between preceding current row desc asc case when then else end union create table insert into values count sum avg min max lag rank row_number round";
  const RX = { py: new RegExp("(#[^\\n]*)|(\"\"\"[\\s\\S]*?\"\"\"|'''[\\s\\S]*?'''|[fFrR]?\"(?:\\\\.|[^\"\\\\\\n])*\"|[fFrR]?'(?:\\\\.|[^'\\\\\\n])*')|\\b(\\d+\\.?\\d*(?:[eE][+-]?\\d+)?)\\b|\\b(" + PYK.split(" ").join("|") + ")\\b|\\b(" + PYB.split(" ").join("|") + ")\\b", "g"),
    sql: new RegExp("(--[^\\n]*)|('(?:''|[^'])*')|\\b(\\d+\\.?\\d*)\\b|\\b(" + SQK.split(" ").join("|") + ")\\b|(\\*)", "gi") };
  const CLS = ["", "tk-c", "tk-s", "tk-n", "tk-k", "tk-b"];
  D.highlight = function (pre, code, lang) { pre.textContent = ""; const rx = RX[lang === "sql" ? "sql" : "py"]; rx.lastIndex = 0; let i = 0, m;
    while ((m = rx.exec(code))) { if (m.index > i) pre.appendChild(document.createTextNode(code.slice(i, m.index))); let g = 1; while (g < 6 && m[g] === undefined) g++; const s = document.createElement("span"); s.className = CLS[g] || ""; s.textContent = m[0]; pre.appendChild(s); i = m.index + m[0].length; if (!m[0].length) rx.lastIndex++; }
    if (i < code.length) pre.appendChild(document.createTextNode(code.slice(i))); pre.appendChild(document.createTextNode("\n")); };
  D.codeView = (code, lang) => { const pre = h("pre", { class: "code" }); D.highlight(pre, code, lang); return pre; };

  /* ---------- editor: a textarea over a highlighted copy ---------- */
  let uid = 0;
  D.editor = function (code, lang, label, onInput) {
    const pre = h("pre", { class: "ed-hl", "aria-hidden": "true" }), ta = h("textarea", { class: "ed-ta", id: "ed" + (++uid), spellcheck: "false", autocapitalize: "off", autocomplete: "off", autocorrect: "off", "aria-label": label || "Code editor" });
    const box = h("div", { class: "ed" }, [pre, ta]);
    const fit = () => { const n = Math.min(Math.max(ta.value.split("\n").length + 1, 5), 26); box.style.height = (n * 1.5 + 1.4) + "em"; };
    const paint = () => { D.highlight(pre, ta.value, lang); pre.scrollTop = ta.scrollTop; pre.scrollLeft = ta.scrollLeft; };
    ta.value = code; fit(); paint();
    ta.addEventListener("input", () => { paint(); fit(); onInput && onInput(ta.value); });
    ta.addEventListener("scroll", () => { pre.scrollTop = ta.scrollTop; pre.scrollLeft = ta.scrollLeft; });
    let esc = false;
    ta.addEventListener("keydown", e => { if (e.key === "Escape") { esc = true; return; } if (e.key === "Tab" && !esc && !e.shiftKey && !e.ctrlKey && !e.metaKey) { e.preventDefault(); const s = ta.selectionStart; ta.setRangeText("    ", s, ta.selectionEnd, "end"); ta.dispatchEvent(new Event("input")); } esc = false; });
    return { el: box, get: () => ta.value, set: v => { ta.value = v; fit(); paint(); onInput && onInput(v); }, ta };
  };

  /* ---------- workspace: editor + run + console (+ tests) ---------- */
  function resultTable(res) { if (!res.cols.length) return h("p", { class: "small muted", text: "The query returned no rows." }); return h("div", { class: "scroll" }, [D.tableEl(res.cols, res.rows.slice(0, 50).map(r => r.map(v => v === null ? "NULL" : v)))]); }
  D.workspace = function (o) { // o: {lang, code, tests, pk, fx, sol, ordered, draftKey, onCheck(pass, attempted), label}
    const S = D._test.state(), drafts = S.drafts || (S.drafts = {});
    const start = o.draftKey && drafts[o.draftKey] != null ? drafts[o.draftKey] : o.code;
    let saveT = null; const keep = v => { if (v === o.code) delete drafts[o.draftKey]; else drafts[o.draftKey] = v.slice(0, 20000); };
    const ed = D.editor(start, o.lang, o.label, v => { if (!o.draftKey) return; keep(v); clearTimeout(saveT); saveT = setTimeout(D.saveState, 600); });
    window.addEventListener("pagehide", () => { if (saveT) { clearTimeout(saveT); saveT = null; D.saveState(); } });
    const con = h("div", { class: "console", "aria-live": "polite" }), status = h("span", { class: "small muted", role: "status" });
    const needs = o.lang === "py" ? D.pyNeeds(o.code + "\n" + (o.sol || "")) : { pk: [], missing: [] }, pk = o.pk || needs.pk, blocked = needs.missing;
    const say = (cls, text) => con.appendChild(h("div", { class: cls, text }));
    const showTests = ts => { if (!ts || !ts.length) return true; const ul = h("ul", { class: "tests" }); ts.forEach(t => ul.appendChild(h("li", { class: t.ok ? "ok" : "no" }, [(t.ok ? "✓ " : "✗ ") + t.d + (t.msg ? " (" + t.msg + ")" : "")]))); con.appendChild(ul); return ts.every(t => t.ok); };
    async function go(check) {
      con.textContent = ""; const code = ed.get();
      if (check && o.requireEdit && code.trim() === String(o.code).trim()) { say("warn", "This is still the starter code. Write your answer in the editor first, then press Check my answer. Use Run any time to try things out."); return; }
      if (o.lang === "sql") { status.textContent = "Running…"; let r; try { r = await D.sqlRun(o.fx, code, check ? o.sol : null, o.ordered); } catch (e) { status.textContent = ""; say("err", e.message + " The check cannot run; your work is not marked."); return; }
        status.textContent = ""; if (r.err) { say("err", "SQL error: " + r.err); if (check) o.onCheck && o.onCheck(false, true, { kind: "sqlerr", msg: r.err }); return; } con.appendChild(resultTable(r.res)); if (check) { const pass = showTests(r.tests); o.onCheck && o.onCheck(pass, true, { kind: "logic", failed: r.tests.filter(t => !t.ok).length, total: r.tests.length }); } return; }
      run.disabled = chk.disabled = true; cancel.hidden = false;
      const now = D.pyNeeds(code + "\n" + (check ? (o.tests || []).map(t => t[1]).join("\n") : ""));      // packages needed by what is in the editor right now, and by the checks
      if (now.missing.length) { con.textContent = ""; con.appendChild(h("p", { class: "warn", text: "Your code imports " + now.missing.join(", ") + ", which the in-browser Python does not include. Remove that import, or copy the code into Colab or Jupyter." })); status.textContent = ""; run.disabled = chk.disabled = false; cancel.hidden = true; return; }
      const r = await D.py.run({ code, tests: check ? o.tests : [], packages: [...new Set(pk.concat(now.pk))] }, t => { status.textContent = t; });
      run.disabled = chk.disabled = false; cancel.hidden = true; status.textContent = "";
      if (r.cancelled) return say("warn", "Cancelled. Nothing was checked.");
      if (r.timeout) { say("err", "Stopped after 30 seconds. Look for a loop that never ends, then run again."); if (check) o.onCheck && o.onCheck(false, true, { kind: "timeout" }); return; }
      if (r.fail) { say("err", "Python could not start here: " + r.fail); say("warn", "Your work is not marked. You can still copy the code into Google Colab or Jupyter and use the expected results listed above to check it yourself."); return; }
      if (r.out) con.appendChild(h("pre", { class: "out-pre", text: r.out }));
      if (r.err) { say("err", r.err.type + (r.err.line ? " on line " + r.err.line : "") + ": " + r.err.msg); if (check) o.onCheck && o.onCheck(false, true, { kind: /SyntaxError|IndentationError|TabError/.test(r.err.type) ? "syntax" : "runtime", type: r.err.type, line: r.err.line, msg: r.err.msg }); return; }
      if (!r.out && !check) say("small muted", "Ran with no error and printed nothing. Use print(...) to see a value.");
      if (check) { const pass = showTests(r.tests); o.onCheck && o.onCheck(pass, true, { kind: "logic", failed: (r.tests || []).filter(t => !t.ok).length, total: (r.tests || []).length, errs: (r.tests || []).filter(t => t.msg).map(t => t.msg) }); }
    }
    const run = h("button", { class: "btn ghost sm", type: "button", text: "Run", onclick: () => go(false) }), chk = h("button", { class: "btn sm", type: "button", text: "Check my answer", hidden: !(o.tests && o.tests.length) && !o.sol, onclick: () => go(true) });
    const cancel = h("button", { class: "btn ghost sm", type: "button", text: "Cancel", hidden: true, onclick: () => D.py.cancel() });
    const reset = h("button", { class: "btn ghost sm", type: "button", text: "Reset code", onclick: () => { ed.set(o.code); con.textContent = ""; } });
    const copy = h("button", { class: "btn ghost sm", type: "button", text: "Copy", onclick: async () => { try { await navigator.clipboard.writeText(ed.get()); status.textContent = "Copied."; } catch (e) { status.textContent = "Copy is blocked here; select the code by hand."; } } });
    const note = blocked.length ? h("p", { class: "fb hint", text: "This sample imports " + blocked.join(", ") + ", which the in-browser Python does not include. Copy it into Google Colab or Jupyter to run it." })
      : o.lang === "py" ? h("p", { class: "small muted", text: "Runs in your browser. The first run downloads Python" + (pk.length ? " and " + pk.join(", ") + " (this can take a minute on a phone)" : " (about 10 MB)") + "; nothing is uploaded. Tab indents; press Esc then Tab to leave the editor." }) : h("p", { class: "small muted", text: "Runs in your browser on a small practice database." });
    if (blocked.length) { run.hidden = true; chk.hidden = true; }
    const el = h("div", { class: "ws" }, [ed.el, h("div", { class: "row" }, [run, chk, cancel, reset, copy, status]), note, con]);
    return { el, editor: ed, canRun: !blocked.length };
  };
})();
