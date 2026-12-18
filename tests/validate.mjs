// Content validation. Run: node tests/validate.mjs   (exits non-zero on any failure)
import fs from "node:fs"; import vm from "node:vm"; import path from "node:path"; import { fileURLToPath } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const scripts = [...html.matchAll(/<script src="([^"]+)"/g)].map(m => m[1]).filter(s => s !== "js/app.js" && s !== "data/code-status.js");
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
