/* Screenshots of V4 interactions (code step split view, keyword card, search, comparison). Usage: BASE=... OUT=dir node tests/screens-v4.cjs */
const { chromium } = require(process.env.PW || 'playwright');
const BASE = process.env.BASE || 'http://localhost:8000/', OUT = process.env.OUT || '/tmp/shots';
(async () => { const b = await chromium.launch();
  for (const w of [1440, 390]) { const p = await b.newPage({ viewport: { width: w, height: w < 600 ? 844 : 900 } });
    await p.goto(BASE + 'index.html#k-ev-cost'); await p.waitForTimeout(400); await p.evaluate(() => document.querySelectorAll('.dot')[4].click()); await p.waitForTimeout(300);
    await p.screenshot({ path: `${OUT}/code-step-${w}.png` });
    await p.goto(BASE + 'index.html#k-ev-cm'); await p.waitForTimeout(300); await p.evaluate(() => document.querySelectorAll('.dot')[1].click()); await p.waitForTimeout(300);
    await p.evaluate(() => { const k = [...document.querySelectorAll('main button.kw')].find(x => /recall|precision|threshold/i.test(x.textContent)) || document.querySelector('main button.kw'); k.scrollIntoView({ block: 'center' }); k.click(); }); await p.waitForTimeout(200);
    await p.screenshot({ path: `${OUT}/keyword-card-${w}.png` });
    await p.goto(BASE + 'index.html#home'); await p.waitForTimeout(300); await p.fill('#gq', 'forecast'); await p.waitForTimeout(200); await p.screenshot({ path: `${OUT}/search-${w}.png` });
    await p.goto(BASE + 'index.html#models'); await p.waitForTimeout(300); await p.evaluate(() => { const t = [...document.querySelectorAll('.cmp-tick')]; t[0].click(); t[13].click(); t[21].click(); document.getElementById('cmp').scrollIntoView(); }); await p.waitForTimeout(200); await p.screenshot({ path: `${OUT}/compare-${w}.png` });
    await p.close(); }
  await b.close(); })();
