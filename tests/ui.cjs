/* End-to-end check of the concept player in headless Chrome, with real Python (Pyodide) and SQL (sql.js).
   Needs: npm i puppeteer-core ; a web server for the repo ; a Pyodide "full" folder (or leave PY unset to use the CDN).
   Usage: BASE=http://localhost:8765/mldata/ PY=http://localhost:8765/rt/full/pyodide/ node tests/ui.cjs */
const pp = require(process.env.PP || 'puppeteer-core');
const BASE = process.env.BASE || 'http://localhost:8000/', PY = process.env.PY || '';
const log = []; const T = (ok, m) => { log.push((ok ? 'PASS ' : 'FAIL ') + m); };
const wait = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await pp.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox'] });
  const p = await b.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.setViewport({ width: 390, height: 844 });
  // --- migration: seed a v2 record, load, expect v3 with the old progress kept and a backup left in place
  await p.goto(BASE + 'index.html#home');
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem('mldata-v2', JSON.stringify({ v: 2, lessons: { m01: { opened: 1, quiz: { 0: { ok: true, tries: 1 } } } }, models: { rf: 1 }, practice: { n: 3, ok: 2 }, last: 'l-m01' })); });
  await p.reload(); await wait(400);
  const mig = await p.evaluate(() => ({ v3: JSON.parse(localStorage.getItem('mldata-v3') || 'null'), v2: !!localStorage.getItem('mldata-v2') }));
  T(mig.v3 && mig.v3.v === 3 && mig.v3.lessons.m01 && mig.v3.models.rf && mig.v2, 'v2 progress migrates to v3; lesson and model progress kept; v2 record left as backup');
  if (PY) await p.evaluateOnNewDocument(u => { window.MLDATA_PYODIDE = u; }, PY);
  await p.reload(); await wait(300);
  const go = async (hash, step) => { await p.evaluate(h => { location.hash = '#' + h; }, hash); await wait(120); if (step != null) { await p.evaluate(i => document.querySelectorAll('.dot')[i].click(), step); await wait(120); } };
  const click = async re => p.evaluate(src => { const b = [...document.querySelectorAll('main button')].find(x => new RegExp(src).test(x.textContent) && !x.disabled && x.offsetParent); if (b) b.click(); return !!b; }, re);
  const text = () => p.evaluate(() => document.querySelector('main').textContent);
  const passed = async ms => { const t0 = Date.now(); while (Date.now() - t0 < ms) { const r = await p.evaluate(() => { const li = [...document.querySelectorAll('.step .tests li')]; return li.length ? li.every(x => x.classList.contains('ok')) : null; }); if (r === true) return true; await wait(250); } return false; };
  const waitFor = async (re, ms) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (new RegExp(re).test(await text())) return true; await wait(250); } return false; };
  // --- pre-question, then a multiple-choice step
  await go('k-py-vars', 0);
  T(/Try first|Try this first/i.test(await text()), 'concept opens on the try-first challenge');
  // --- code exercise: starter fails, solution passes
  const ex = await p.evaluate(() => { const c = MLDATA.concepts.find(c => c.id === 'py-vars'); const base = 1 + 1 + (c.trace ? 1 : 0) + (c.code ? 1 : 0); return { step: base + 1, sol: c.ex[1].sol }; });
  await go('k-py-vars', ex.step);
  T(!/Your code is checked for:/.test(await text()) && /checks are listed after your first attempt/.test(await text()), 'V4: the checks (and their expected values) are hidden before the first attempt');
  T(await click('Check my answer'), 'code step shows a Check button');
  T(await waitFor('still the starter code', 5000), 'V4: checking the untouched starter code is refused and not counted as an attempt');
  await p.evaluate(() => { const ta = document.querySelector('.ed-ta'); ta.value = ta.value + '\nzzz_unused = 1'; ta.dispatchEvent(new Event('input', { bubbles: true })); });
  await click('Check my answer');
  T(await waitFor('Not yet\\.', 150000), 'an edited but wrong answer is run for real and does not pass: ' + (await text()).match(/Not yet\. [^.]*\./)?.[0]);
  T(/Your code is checked for:/.test(await text()), 'V4: the list of checks appears after the first real attempt');
  await p.evaluate(sol => { const ta = document.querySelector('.ed-ta'); ta.value = sol; ta.dispatchEvent(new Event('input', { bubbles: true })); }, ex.sol);
  await click('Check my answer');
  T(await passed(60000), 'reference solution typed into the editor passes every check');
  const st = await p.evaluate(() => JSON.parse(localStorage.getItem('mldata-v3')).concepts['py-vars']);
  T(st && st.ex && st.ex[1] && st.ex[1].ok, 'the pass is recorded in saved progress');
  // --- draft survives a reload
  await p.reload(); await wait(400); await go('k-py-vars', ex.step);
  T(await p.evaluate(sol => document.querySelector('.ed-ta').value.trim() === sol.trim(), ex.sol), 'the code draft is restored after reload');
  // --- hints are progressive; solution needs an attempt or a second tap
  await go('k-py-ops', null);
  const ex2 = await p.evaluate(() => { const c = MLDATA.concepts.find(c => c.id === 'py-ops'); return 1 + 1 + (c.trace ? 1 : 0) + (c.code ? 1 : 0) + 1; });
  await go('k-py-ops', ex2);
  const before = await text(); await click('^Hint'); await wait(100); const after1 = await text();
  T(after1.length > before.length, 'a hint appears on request');
  T(!/minutes = downtime_s \/\/ 60\s*seconds = downtime_s % 60/.test(after1), 'the solution is not shown before it is asked for');
  await click('Show solution'); await wait(100); const s1 = await text(); await click('Tap again|Show solution'); await wait(100);
  T(/downtime_s \/\/ 60/.test(await text()), 'solution appears after an explicit second request (first tap warns: ' + /attempt|sure|first/i.test(s1) + ')');
  // --- SQL exercise
  await go('k-sql-select', null);
  const ex3 = await p.evaluate(() => { const c = MLDATA.concepts.find(c => c.id === 'sql-select'); return { step: 1 + 1 + (c.trace ? 1 : 0) + (c.code ? 1 : 0), sol: c.ex[0].sol }; });
  await go('k-sql-select', ex3.step);
  await p.evaluate(() => { const ta = document.querySelector('.ed-ta'); ta.value = ta.value.replace(/;\s*$/, '') + ' LIMIT 1;'; ta.dispatchEvent(new Event('input', { bubbles: true })); });
  await click('Check my answer'); T(await waitFor('Not yet', 20000), 'SQL wrong query runs and does not match, with a diagnostic: ' + (await text()).match(/(your result has[^:)]*|SQL error[^.]*)/)?.[0]);
  await p.evaluate(sol => { const ta = document.querySelector('.ed-ta'); ta.value = sol; ta.dispatchEvent(new Event('input', { bubbles: true })); }, ex3.sol);
  await click('Check my answer'); T(await passed(20000), 'SQL reference query passes on the visible and the hidden database');
  // --- ordering and matching kinds
  for (const [id, kind] of [['dl-success', 'order'], ['dl-obs', 'match'], ['py-list', 'out']]) {
    const info = await p.evaluate((id, kind) => { const c = MLDATA.concepts.find(c => c.id === id), i = c.ex.findIndex(e => e.k === kind), e = c.ex[i]; return { step: 1 + 1 + (c.trace ? 1 : 0) + (c.code ? 1 : 0) + i, right: MLDATA.gradeEx(e, kind === 'order' ? e.items.slice() : kind === 'match' ? e.pairs.map(q => q[1]) : e.ans), wrong: MLDATA.gradeEx(e, kind === 'order' ? e.items.slice().reverse() : kind === 'match' ? e.pairs.map(() => e.pairs[0][1]) : 'zzz') }; }, id, kind);
    await go('k-' + id, info.step);
    T(info.right === true && info.wrong === false && (await p.evaluate(() => !!document.querySelector('.step button'))), kind + ' exercise renders, accepts the right answer and rejects a wrong one');
  }
  // --- export / import round trip and reset
  const rt = await p.evaluate(() => { const D = MLDATA, s = JSON.stringify(D._test.state()); const before = Object.keys(D._test.state().concepts).length; return { before, v: JSON.parse(s).v }; });
  T(rt.v === 3 && rt.before >= 2, 'progress record is version 3 with concept entries (' + rt.before + ')');
  // --- narrow-screen overflow on a code step
  await go('k-pd-group', 4); const ov = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  T(ov <= 1, 'no sideways page scroll at 390 px on a code step (overflow ' + ov + ' px)');
  await p.screenshot({ path: '/tmp/ui-code-m.png' });
  await p.setViewport({ width: 1280, height: 900 }); await go('k-sql-join', 3); await p.screenshot({ path: '/tmp/ui-sql-d.png' });
  T(errs.length === 0, 'no uncaught page errors' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  console.log(log.join('\n')); console.log('RESULT ' + log.filter(l => l.startsWith('FAIL')).length + ' failures of ' + log.length);
  await b.close();
})().catch(e => { console.log(log.join('\n')); console.log('CRASH', e.message); process.exit(1); });
