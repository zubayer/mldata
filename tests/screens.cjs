/* Screenshots of key routes at phone, tablet and desktop widths. Usage: BASE=http://localhost:8000/ OUT=dir node tests/screens.cjs */
const { chromium } = require(process.env.PW || 'playwright');
const BASE = process.env.BASE || 'http://localhost:8000/', OUT = process.env.OUT || '/tmp/shots';
const routes = (process.env.ROUTES || 'home,academy,models,m-rf,k-py-vars,labs').split(',');
const widths = (process.env.WIDTHS || '390,768,1024,1440').split(',').map(Number);
(async () => {
  require('fs').mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch();
  for (const w of widths) {
    const p = await b.newPage({ viewport: { width: w, height: w < 600 ? 844 : 900 }, deviceScaleFactor: 1 });
    for (const r of routes) {
      await p.goto(BASE + 'index.html#' + r); await p.waitForTimeout(500);
      const over = await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
      await p.screenshot({ path: `${OUT}/${r}-${w}.png`, fullPage: false });
      console.log(w, r, over ? 'HORIZONTAL OVERFLOW' : 'ok');
    }
    await p.close();
  }
  await b.close();
})();
