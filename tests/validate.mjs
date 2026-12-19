// Content validation. Run: node tests/validate.mjs   (exits non-zero on any failure)
import fs from "node:fs"; import vm from "node:vm"; import path from "node:path"; import { fileURLToPath } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const scripts = [...html.matchAll(/<script src="([^"]+)"/g)].map(m => m[1]).filter(s => !["js/app.js", "js/runner.js", "js/learn.js", "data/code-status.js"].includes(s));
for (const s of scripts) { if (!fs.existsSync(path.join(root, s))) { console.error("MISSING SCRIPT", s); process.exit(1); } vm.runInThisContext(fs.readFileSync(path.join(root, s), "utf8"), { filename: s }); }
const D = globalThis.MLDATA; let fails = 0; const bad = (m) => { fails++; console.error("FAIL", m); };
const ids = new Set(); const uniq = (kind, id) => { const k = kind + ":" + id; if (ids.has(k)) bad("duplicate id " + k); ids.add(k); if (!/^[a-z0-9-]+$/.test(id)) bad("bad id " + k); };
const L = new Map(D.lessons.map(l => [l.id, l])), M = new Map(D.models.map(m => [m.id, m])), C = new Map(D.cases.map(c => [c.id, c]));
const full = (o, keys, tag, min = 2) => keys.forEach(k => { const v = o[k]; if (v == null || (typeof v === "string" && v.trim().length < min) || (Array.isArray(v) && !v.length)) bad(tag + " missing/short field " + k); });
const quizOk = (q, tag) => { if (!q.q || !q.w) bad(tag + " quiz lacks text or explanation"); if (q.o) { if (!(q.a >= 0 && q.a < q.o.length) || q.o.length < 3) bad(tag + " bad options"); if (new Set(q.o).size !== q.o.length) bad(tag + " duplicate options"); } else if (typeof q.n !== "number") bad(tag + " numeric quiz lacks n"); };
const snippets = {};
D.lessons.forEach(l => { uniq("l", l.id); const t = "lesson " + l.id;
  full(l, ["t", "fam", "mod", "pit", "iq"], t); full(l, ["obj", "why", "model", "tech", "code", "ie", "ia", "xfer"], t, 40);
  if (!l.viz || !(l.viz.lab || l.viz.flow || l.viz.table || l.viz.bars)) bad(t + " has no visual"); if (l.viz && l.viz.lab && !D.labs[l.viz.lab]) bad(t + " lab missing " + l.viz.lab);
  if (!(l.quiz && l.quiz.length >= 2)) bad(t + " needs 2+ quiz items"); (l.quiz || []).forEach(q => { quizOk(q, t); if (!q.h) bad(t + " quiz without hint"); });
  (l.pre || []).forEach(p => L.has(p) || bad(t + " unknown prerequisite " + p)); (l.ms || []).forEach(m => M.has(m) || bad(t + " unknown model " + m));
  if (!(l.lvl >= 1 && l.lvl <= 4) || !l.min) bad(t + " level/minutes"); snippets["l:" + l.id] = l.code; });
for (let i = 0; i <= 30; i++) { const mod = "M" + String(i).padStart(2, "0"); if (!D.lessons.some(l => l.tr === "A" && l.mod === mod)) bad("no academy lesson for " + mod); }
if (D.lessons.filter(l => l.tr === "P").length !== 16) bad("project track must have 16 lessons");
D.models.forEach(m => { uniq("m", m.id); const t = "model " + m.id; full(m, ["n", "fam", "task", "data", "hyp", "prep", "loss", "pro", "con", "met", "base", "use", "avoid", "cmp"], t); full(m, ["how"], t, 60);
  if (!m.pq) bad(t + " no practice question"); else quizOk(m.pq, t); (m.ls || []).forEach(l => L.has(l) || bad(t + " unknown lesson " + l)); if (!(m.ls && m.ls.length)) bad(t + " not linked to a lesson");
  const code = m.code || (D.tpl[m.tpl] || "").replace("{IMP}", m.imp).replace("{EST}", m.est); if (!code || code.includes("undefined")) bad(t + " has no code"); snippets["m:" + m.id] = code; });
D.cases.forEach(c => { uniq("c", c.id); const t = "case " + c.id; full(c, ["t", "flow", "fn", "kind", "metric"], t); full(c, ["problem", "data", "choice", "err", "limits", "interp", "rebuild"], t, 60);
  const r = D.caseResults[c.id]; if (!r || !r.rows || !r.rows.length) bad(t + " has no measured results"); (c.ls || []).forEach(l => L.has(l) || bad(t + " unknown lesson " + l)); (c.ms || []).forEach(m => M.has(m) || bad(t + " unknown model " + m)); });
const views = new Set(["home", "academy", "projects", "models", "labs", "practice", "glossary", "progress", "navigator", "coverage"]);
const routeOk = r => views.has(r) || (r.startsWith("lab-") ? !!D.labs[r.slice(4)] : r.startsWith("l-") ? L.has(r.slice(2)) : r.startsWith("m-") ? M.has(r.slice(2)) : r.startsWith("c-") ? C.has(r.slice(2)) : false);
D.cover.forEach(c => routeOk(c[2]) || bad("coverage route does not resolve: " + c.join(" | ")));
D.gloss.forEach(g => { if (!g[0] || !g[1]) bad("glossary entry incomplete"); if (g[2] && !L.has(g[2])) bad("glossary lesson missing " + g[2]); });
(D.navIds || []).forEach(i => M.has(i) || bad("navigator links to unknown model " + i)); if (!D.navIds) bad("navigator ids not registered");
const covered = new Set(D.cover.filter(c => c[2].startsWith("m-")).map(c => c[2].slice(2))); D.models.forEach(m => covered.has(m.id) || bad("model not in coverage map: " + m.id));
// internal links in the two HTML pages
for (const f of ["index.html", "credit-default.html"]) { const t = fs.readFileSync(path.join(root, f), "utf8"); for (const m of t.matchAll(/href="index\.html#([a-z0-9-]+)"/g)) routeOk(m[1]) || bad(f + " links to missing route " + m[1]); if (/Queued|Coming soon/i.test(t)) bad(f + " still contains a queued placeholder"); }
fs.writeFileSync(path.join(root, "tests", "_snippets.json"), JSON.stringify(snippets));
console.log(JSON.stringify({ lessons: D.lessons.length, academy: D.lessons.filter(l => l.tr === "A").length, project: D.lessons.filter(l => l.tr === "P").length, models: D.models.length, cases: D.cases.length, labs: Object.keys(D.labs).length, glossary: D.gloss.length, coverageRows: D.cover.length, quizItems: D.lessons.reduce((s, l) => s + l.quiz.length, 0) + D.models.length, snippets: Object.keys(snippets).length }));
if (fails) { console.error(fails + " validation failure(s)"); process.exit(1); } console.log("content validation passed");

/* ---------- V3: concept lessons, tracks, SQL fixtures, exercise checks, notebooks ---------- */
{
  const D = globalThis.MLDATA, errs = [], E = m => errs.push(m);
  const lessonIds = new Set(D.lessons.map(l => l.id)), modelIds = new Set(D.models.map(m => m.id)), ids = new Set();
  const kinds = { code: 0, bug: 0, sql: 0, mc: 0, num: 0, out: 0, order: 0, match: 0 };
  for (const c of D.concepts) {
    if (ids.has(c.id)) E("duplicate concept id " + c.id); ids.add(c.id);
    if (!lessonIds.has(c.m)) E(c.id + ": parent module " + c.m + " does not exist");
    for (const f of ["t", "goal", "idea", "xfer"]) if (!c[f] || String(c[f]).length < (f === "t" ? 4 : 12)) E(c.id + ": field " + f + " missing or too short");
    if (!Array.isArray(c.pre) || c.pre.length !== 4 || !(c.pre[2] >= 0 && c.pre[2] < c.pre[1].length)) E(c.id + ": pre-question malformed");
    if (!c.ex || c.ex.length < 2) E(c.id + ": needs at least two practice items");
    if (!c.trace && !c.code) E(c.id + ": needs a worked trace or a code sample");
    if (c.lang === "sql" && !D.sqlFx[c.db]) E(c.id + ": SQL fixture missing");
    (c.ms || []).forEach(m => { if (!modelIds.has(m)) E(c.id + ": linked model " + m + " does not exist"); });
    (c.ex || []).concat(c.rev ? [c.rev] : []).forEach((e, i) => {
      if (!(e.k in kinds)) return E(c.id + ":" + i + " unknown kind " + e.k); kinds[e.k]++;
      if (e.k === "code" || e.k === "bug") { if (!e.s || !e.sol || !e.t || !e.t.length || !e.h || !e.h.length) E(c.id + ":" + i + " code item incomplete"); if (e.s.trim() === e.sol.trim()) E(c.id + ":" + i + " starter equals solution"); }
      if (e.k === "sql" && (!D.sqlFx[e.db] || !e.sol || !e.h)) E(c.id + ":" + i + " sql item incomplete");
      if (e.k === "mc" && (!(e.a >= 0 && e.a < e.o.length) || new Set(e.o).size !== e.o.length || !e.w)) E(c.id + ":" + i + " mc item malformed");
      if (e.k === "num" && (typeof e.n !== "number" || typeof e.tol !== "number" || !e.w)) E(c.id + ":" + i + " numeric item malformed");
      if (e.k === "num" && e.g && !D.variants[e.g]) E(c.id + ":" + i + " variant generator " + e.g + " missing");
      if (e.k === "order" && (!e.items || e.items.length < 3)) E(c.id + ":" + i + " order item malformed");
      if (e.k === "match" && (!e.pairs || e.pairs.length < 3 || new Set(e.pairs.map(p => p[1])).size !== e.pairs.length)) E(c.id + ":" + i + " match item needs distinct right-hand sides");
    });
  }
  const seen = new Set();
  for (const t of D.tracks) for (const m of t.mods) { if (!lessonIds.has(m)) E("track " + t.id + ": module " + m + " missing"); if (seen.has(m)) E("module " + m + " is in two tracks"); seen.add(m); }
  for (const l of D.lessons) if (!seen.has(l.id)) E("lesson " + l.id + " is in no track");
  for (const l of D.lessons) if (/^[mx]/.test(l.id) && !D.concepts.some(c => c.m === l.id)) E("module " + l.id + " has no concept lesson");
  let r = 7; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
  for (const [g, fn] of Object.entries(D.variants)) for (let i = 0; i < 40; i++) { const q = fn(rnd); if (!q.q || typeof q.n !== "number" || !isFinite(q.n) || typeof q.tol !== "number") { E("variant " + g + " produced a bad item"); break; } }
  /* exercise-status must cover every checked item and all must have passed */
  const st = vm.runInThisContext("(function(){ const MLDATA = {}; " + fs.readFileSync(path.join(root, "data/exercise-status.js"), "utf8") + "; return MLDATA; })()");
  let need = 0; for (const c of D.concepts) (c.ex || []).concat(c.rev ? [c.rev] : []).forEach((e, i) => { if (["code", "bug", "sql", "out"].includes(e.k)) { need++; const key = c.id + ":" + (c.rev === e ? "rev" : i); if (st.exStatus[key] !== true) E("exercise " + key + " has no passing check recorded (run python tests/run_exercises.py)"); } });
  const nbs = vm.runInThisContext("(function(){ const MLDATA = {}; " + fs.readFileSync(path.join(root, "data/notebooks.js"), "utf8") + "; return MLDATA.notebooks; })()");
  for (const n of nbs) { if (!fs.existsSync(path.join(root, "notebooks", n.file))) E("notebook file missing: " + n.file); if (!n.executed) E("notebook not executed: " + n.file); }
  if (errs.length) { console.error("V3 VALIDATION FAILED\n" + errs.slice(0, 40).join("\n")); process.exit(1); }
  console.log("V3 OK: " + D.concepts.length + " concept lessons in " + D.tracks.length + " tracks; exercises " + JSON.stringify(kinds) + "; " + need + " machine-checked items all passing (" + JSON.stringify(st.exMeta) + "); " + Object.keys(D.variants).length + " review generators; " + nbs.length + " executed notebooks");
}
