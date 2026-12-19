/* V4 end-to-end checks in headless Chromium (Playwright), with real Python (Pyodide) and SQL (sql.js).
   Usage: BASE=http://localhost:8765/mldata/ PY=http://localhost:8765/pyodide/ node tests/v4.cjs
   (PY = a Pyodide "full" folder; leave unset to use the production CDN address.) Prints PASS/FAIL lines and RESULT. */
const { chromium } = require(process.env.PW || 'playwright');
const BASE = process.env.BASE || 'http://localhost:8000/', PY = process.env.PY || '';
const log = [], T = (ok, m) => log.push((ok ? 'PASS ' : 'FAIL ') + m), wait = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
  if (PY) await ctx.addInitScript(u => { window.MLDATA_PYODIDE = u; }, PY);
  const p = await ctx.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
  const go = async (hash, step) => { await p.evaluate(h => { location.hash = '#' + h; }, hash); await wait(150); if (step != null) { await p.evaluate(i => document.querySelectorAll('.dot')[i].click(), step); await wait(150); } };
  const text = () => p.evaluate(() => document.querySelector('main').textContent);
  const waitFor = async (re, ms) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (new RegExp(re).test(await text())) return true; await wait(250); } return false; };
  const click = re => p.evaluate(src => { const x = [...document.querySelectorAll('main button')].find(e => new RegExp(src).test(e.textContent) && !e.disabled && e.offsetParent); if (x) x.click(); return !!x; }, re);
  const type = code => p.evaluate(c => { const ta = document.querySelector('.step .ed-ta'); ta.value = c; ta.dispatchEvent(new Event('input', { bubbles: true })); }, code);
  const passed = async ms => { const t0 = Date.now(); while (Date.now() - t0 < ms) { const r = await p.evaluate(() => { const li = [...document.querySelectorAll('.step .tests li')]; return li.length ? li.every(x => x.classList.contains('ok')) : null; }); if (r === true) return true; await wait(250); } return false; };
  const stepOf = (id, exIndex) => p.evaluate(([id, i]) => { const c = MLDATA.concepts.find(c => c.id === id); return 1 + 1 + (c.trace || c.lab ? 1 : 0) + (c.code ? 1 : 0) + i; }, [id, exIndex]);
  const chooseMc = async (optText) => { await p.evaluate(t => { const l = [...document.querySelectorAll('.step label.opt')].find(x => x.textContent.trim() === t); l.querySelector('input').click(); }, optText); await click('^Check$'); await wait(120); };
  const state = id => p.evaluate(i => MLDATA.cState(i), id);

  await p.goto(BASE + 'index.html#home'); await p.evaluate(() => localStorage.clear()); await p.reload(); await wait(400);

  /* ---------- shell and navigation ---------- */
  T(await p.isVisible('nav.tabs.side') && !(await p.isVisible('nav.tabs.bottom')), 'desktop (1440 px): side navigation shown, bottom bar hidden');
  const navOk = await p.evaluate(() => [...document.querySelectorAll('nav.side a')].map(a => a.getAttribute('href')));
  T(['#home', '#academy', '#models', '#labs', '#projects', '#practice', '#progress'].every(h => navOk.includes(h)), 'side navigation has Home, Learn, Model library, Playground, Projects, Practice, Progress');
  await go('models'); T(await p.evaluate(() => document.querySelector('nav.side a[href="#models"]').getAttribute('aria-current') === 'page'), 'current section is marked with aria-current');
  await p.click('nav.side .nav-more'); T(await p.isVisible('#more-side'), 'More menu opens'); await p.keyboard.press('Escape'); T(!(await p.isVisible('#more-side')), 'Escape closes the More menu');

  /* ---------- global search ---------- */
  await p.keyboard.press('/'); T(await p.evaluate(() => document.activeElement.id === 'gq'), '"/" focuses the global search');
  await p.keyboard.type('forest'); await wait(150);
  const groups = await p.evaluate(() => [...document.querySelectorAll('#gq-list .sg')].map(x => x.textContent));
  T(groups.some(g => /Models/.test(g)) && groups.some(g => /Concept lessons|Modules/.test(g)), 'search results are grouped by type: ' + groups.join(' | '));
  await p.keyboard.press('ArrowDown'); await p.keyboard.press('Enter'); await wait(250);
  T(/^#(k|m|l|lab|c)-/.test(await p.evaluate(() => location.hash)), 'arrow keys and Enter open a search result: ' + await p.evaluate(() => location.hash));
  await p.fill('#gq', 'rf'); await wait(120); T(await p.evaluate(() => [...document.querySelectorAll('#gq-list .so b')].some(b => /Random forest/i.test(b.textContent))), 'synonym search: "rf" finds random forest');
  await p.keyboard.press('Escape');

  /* ---------- keyword explanations ---------- */
  await go('k-ev-cm', 1); const nkw = await p.evaluate(() => document.querySelectorAll('main button.kw').length);
  T(nkw >= 3, 'keywords are marked in lesson text (' + nkw + ' on the confusion-matrix idea step)');
  T(await p.evaluate(() => !document.querySelector('main pre button.kw, main code button.kw, main .ed button.kw, main a button.kw, main h1 button.kw')), 'no keyword buttons inside code, editors, links or the page title');
  await p.evaluate(() => document.querySelector('main button.kw').click()); await wait(120);
  const pop = await p.evaluate(() => { const d = document.getElementById('kw-pop'); return { shown: !d.hidden, text: d.textContent, links: [...d.querySelectorAll('a')].map(a => a.getAttribute('href')) }; });
  T(pop.shown && /Use it to decide/.test(pop.text) && pop.links.length >= 1, 'tapping a keyword opens its explanation with a decision line and links: ' + pop.text.slice(0, 90));
  await p.keyboard.press('Escape'); T(await p.evaluate(() => document.getElementById('kw-pop').hidden && document.activeElement.classList.contains('kw')), 'Escape closes the explanation and returns focus to the keyword');
  await p.evaluate(() => { document.activeElement.blur(); document.querySelector('main button.kw').focus(); }); await wait(80); T(await p.evaluate(() => !document.getElementById('kw-pop').hidden), 'keyboard focus on a keyword opens its explanation');
  await p.mouse.click(5, 880); await wait(80);
  const kb = await p.evaluate(() => document.querySelector('main button.kw')).catch(() => null); const box = await p.locator('main button.kw').first().boundingBox();
  await p.mouse.move(box.x + 3, box.y + 3); await wait(450); T(await p.evaluate(() => !document.getElementById('kw-pop').hidden), 'mouse hover on a keyword opens its explanation');
  await p.mouse.move(5, 880); await wait(500);

  /* ---------- model pages and library ---------- */
  await go('m-kmeans'); T(await p.evaluate(() => !!document.querySelector('.picture svg.pv circle') && /It helps you find/i.test(document.querySelector('.picture').textContent)), 'model page shows a picture of the data and the find → decide → next chain');
  const missingPics = await p.evaluate(() => MLDATA.models.filter(m => !MLDATA.picture(MLDATA.guides[m.id].pic, 'x')).map(m => m.id)); T(!missingPics.length, 'every one of the ' + await p.evaluate(() => MLDATA.models.length) + ' models draws a picture' + (missingPics.length ? ': missing ' + missingPics.join(',') : ''));
  await go('models'); const n0 = await p.evaluate(() => document.querySelectorAll('.cards .card').length);
  await p.selectOption('#lib-data', 'text'); await wait(120); const n1 = await p.evaluate(() => document.querySelectorAll('.cards .card').length);
  T(n0 === 86 && n1 > 0 && n1 < n0, 'model library filters by data type (86 → ' + n1 + ' for text)');
  await p.selectOption('#lib-data', ''); await p.selectOption('#lib-int', '3'); await wait(100);
  await p.evaluate(() => { const t = [...document.querySelectorAll('.cmp-tick')]; t[0].click(); t[1].click(); }); await wait(100);
  T(await p.evaluate(() => document.querySelectorAll('#cmp table.cmp thead th').length === 3 && /Decision/.test(document.querySelector('#cmp').textContent)), 'ticking two models shows a side-by-side comparison');

  /* ---------- catalog, home, diagnostic ---------- */
  await go('academy'); T(await p.evaluate(() => ['Beginner', 'Intermediate', 'Advanced'].every(l => [...document.querySelectorAll('.level h3')].some(h => h.textContent === l))), 'catalog groups courses by Beginner, Intermediate, Advanced');
  await p.evaluate(() => document.querySelector('details.course summary').click()); await wait(80); await p.reload(); await wait(400); await go('academy');
  T(await p.evaluate(() => document.querySelector('details.course').open), 'course expansion state is kept after reload');
  await go('diagnostic'); const nq = await p.evaluate(() => document.querySelectorAll('main .panel .opts').length);
  for (let i = 0; i < nq; i++) { await p.evaluate(i => { const pn = document.querySelectorAll('main .panel')[i]; pn.querySelector('label.opt input').click(); [...pn.querySelectorAll('button')].find(x => x.textContent === 'Check').click(); }, i); await wait(40); }
  T(nq === 8 && await waitFor('Suggested start|You answered every question', 2000), 'diagnostic: one question per track (' + nq + ') and a suggested starting track');

  /* ---------- labs with predict-first ---------- */
  for (const id of ['clt', 'gd', 'split3', 'cmcost', 'sqljoin', 'missing']) {
    await go('lab-' + id); const before = await p.evaluate(() => document.querySelector('.lab-ui .out').textContent);
    await p.evaluate(() => { const r = document.querySelector('.lab-ui input[type=range]'); if (r) r.value = String((+r.min + +r.max) / 2 + (+r.step || 0)); if (r) r.dispatchEvent(new Event('input')); const s = document.querySelector('.lab-ui select'); if (s && s.options.length > 1) { s.selectedIndex = 1; s.dispatchEvent(new Event('change')); } });
    const after = await p.evaluate(() => document.querySelector('.lab-ui .out').textContent);
    T(before !== after && await p.evaluate(() => !!document.querySelector('.panel.predict')), 'lab ' + id + ': has a predict-first question and its numbers react to the controls');
  }
  await go('lab-cmcost'); await p.evaluate(() => { const l = [...document.querySelectorAll('.predict label.opt')].find(x => /lower than 0.5/.test(x.textContent)); l.querySelector('input').click(); [...document.querySelectorAll('.predict button')].find(x => x.textContent === 'Check').click(); }); await wait(100);
  T(await p.evaluate(() => MLDATA._test.state().labs.cmcost.ok === true), 'a correct lab prediction is saved in progress');

  /* ---------- four sample learning paths with real runtimes ---------- */
  // 1. beginner Python: a hard-coded answer no longer passes
  let st = await stepOf('py-expr', 1); await go('k-py-expr', st);
  await type('print(56.375)'); await click('Check my answer');
  T(await waitFor('Not yet\\.', 150000) && await p.evaluate(() => [...document.querySelectorAll('.step .tests li')].some(li => li.classList.contains('no'))), 'Python path: typing the printed number instead of computing it does not pass');
  await type('print(451 / 8)'); await click('Check my answer'); T(await passed(60000), 'Python path: the computed answer passes in Pyodide');
  // 2. analytical SQL
  st = await stepOf('sql-left', 0); await go('k-sql-left', st);
  await type('SELECT l.name, COUNT(o.lot) AS n FROM lines l JOIN lots o ON o.line_id = l.id GROUP BY l.name ORDER BY l.name;'); await click('Check my answer');
  T(await waitFor('Not yet', 20000) && /row/.test(await text()), 'SQL path: an inner join loses the empty line and the feedback names the row difference');
  await type('SELECT l.name, COUNT(o.lot) AS n FROM lines AS l LEFT OUTER JOIN lots AS o ON l.id = o.line_id GROUP BY l.name ORDER BY 1;'); await click('Check my answer');
  T(await passed(20000), 'SQL path: a differently worded correct query passes (visible and hidden data)');
  // 3. visual statistics: chart reading + code
  st = await stepOf('viz-dist', 0); await go('k-viz-dist', st);
  T(await p.evaluate(() => !!document.querySelector('.step figure svg.pv rect')), 'statistics path: the chart-reading question shows a real histogram');
  await chooseMc('The maximum, to be safe'); T(/Not yet/.test(await text()), 'statistics path: a wrong chart reading is marked wrong');
  await chooseMc('The median, because the right tail pulls the mean up'); T(/Correct/.test(await text()), 'statistics path: the right chart reading is accepted');
  st = await stepOf('viz-dist', 2); await go('k-viz-dist', st);
  await type('import numpy as np\ndef outliers(values):\n    return [40]\n'); await click('Check my answer');
  T(await waitFor('Not yet\\.', 120000), 'statistics path: a hard-coded list fails the other inputs and the seeded fresh case');
  const sol = await p.evaluate(() => MLDATA.concepts.find(c => c.id === 'viz-dist').ex[2].sol); await type(sol); await click('Check my answer'); T(await passed(90000), 'statistics path: a general solution passes every check in Pyodide');
  // 4. applied ML: cost threshold
  st = await stepOf('ev-cost', 0); await go('k-ev-cost', st);
  await type('def best_threshold(p, y, c_fn, c_fp, thresholds):\n    return 0.35\n'); await click('Check my answer');
  T(await waitFor('Not yet\\.', 120000), 'ML path: returning the example answer fails on other costs and fresh data');
  await type('def best_threshold(p, y, c_fn, c_fp, thresholds):\n    def cost(t):\n        return sum(c_fn for a, b in zip(p, y) if a < t and b) + sum(c_fp for a, b in zip(p, y) if a >= t and not b)\n    return min(thresholds, key=lambda t: (cost(t), thresholds.index(t)))\n');
  await click('Check my answer'); T(await passed(90000), 'ML path: an alternative correct implementation (min with a key) passes');
  // runtime error diagnostics
  await type('def best_threshold(p, y, c_fn, c_fp, thresholds):\n    return undefined_name\n'); await click('Check my answer');
  T(await waitFor('raised NameError.*name is used before it is assigned', 60000), 'a NameError gets a specific explanation, not a generic "try again"');
  await type('def best_threshold(p, y\n'); await click('Check my answer'); T(await waitFor('Syntax: Python could not read the code', 60000), 'a syntax error is reported as a syntax problem');
  // persistence after refresh
  await p.reload(); await wait(500);
  const s4 = await p.evaluate(() => ['py-expr', 'sql-left', 'viz-dist', 'ev-cost'].map(i => MLDATA.cState(i)));
  T(s4.every(s => /Practiced|Demonstrated/.test(s)), 'progress for all four paths survives a reload: ' + s4.join(', '));
  await go('home'); T(/Continue learning|Next up/.test(await text()) && await p.evaluate(() => !!document.querySelector('.kpis')), 'home shows Continue learning and evidence counts after work');
  await go('progress'); const exp = await p.evaluate(() => { [...document.querySelectorAll('main button')].find(b => b.textContent === 'Export').click(); return document.querySelector('#io').value; });
  T(/"v":3/.test(exp) && /"act"/.test(exp) && /"labs"/.test(exp), 'export contains version 3 progress with the new activity and lab records');

  /* ---------- every route at phone and desktop width ---------- */
  const routes = await p.evaluate(() => ['home', 'academy', 'models', 'labs', 'projects', 'practice', 'progress', 'glossary', 'navigator', 'diagnostic', 'matrix', 'coverage'].concat(MLDATA.concepts.map(c => 'k-' + c.id), MLDATA.models.map(m => 'm-' + m.id), MLDATA.lessons.map(l => 'l-' + l.id), MLDATA.cases.map(c => 'c-' + c.id), Object.keys(MLDATA.labs).filter(k => k !== 'navigator').map(k => 'lab-' + k), MLDATA.tracks.map(t => 't-' + t.id)));
  for (const w of [390, 1440]) {
    await p.setViewportSize({ width: w, height: w < 600 ? 844 : 900 }); let bad = [], over = [];
    for (const r of routes) { await p.evaluate(h => { location.hash = '#' + h; }, r); await wait(30);
      const o = await p.evaluate(() => ({ nf: /Page not found/.test((document.querySelector('main h1') || {}).textContent || ''), ov: document.documentElement.scrollWidth - document.documentElement.clientWidth }));
      if (o.nf) bad.push(r); if (o.ov > 1) over.push(r + '(' + o.ov + ')'); }
    T(!bad.length, w + ' px: all ' + routes.length + ' routes render' + (bad.length ? '; not found: ' + bad.join(',') : ''));
    T(!over.length, w + ' px: no sideways page scroll on any route' + (over.length ? ': ' + over.slice(0, 8).join(', ') : ''));
  }
  await p.setViewportSize({ width: 390, height: 844 }); await go('home');
  T(await p.isVisible('nav.tabs.bottom') && !(await p.isVisible('nav.tabs.side')), 'phone (390 px): bottom navigation shown, side navigation hidden');
  const tgt = await p.evaluate(() => [...document.querySelectorAll('nav.bottom > a, nav.bottom .nav-more')].map(e => e.getBoundingClientRect().height)); T(tgt.every(hh => hh >= 44), 'bottom navigation tap targets are at least 44 px tall');
  await go('k-ev-cm', 1); await p.evaluate(() => document.querySelector('main button.kw').click()); await wait(100);
  T(await p.evaluate(() => document.getElementById('kw-pop').classList.contains('sheet')), 'on a phone the keyword explanation opens as a bottom sheet');
  await p.keyboard.press('Escape');
  await p.setViewportSize({ width: 320, height: 640 }); await go('k-viz-dist', 2); T(await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth <= 1), '320 px: a chart question fits without sideways scroll');
  T(!errs.length, 'no uncaught page errors' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  console.log(log.join('\n')); console.log('RESULT ' + log.filter(l => l.startsWith('FAIL')).length + ' failures of ' + log.length);
  await b.close(); process.exit(log.some(l => l.startsWith('FAIL')) ? 1 : 0);
})().catch(e => { console.log(log.join('\n')); console.log('CRASH', e.stack); process.exit(1); });
