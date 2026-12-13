// 교회 주변 동네: 낮·밤 외관, 횡단보도에서 뒤돌아 본 길 건너 상가·아파트
const { chromium } = require('playwright');
(async () => {
  const out = process.argv[2];
  const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
  for (const t of ['day', 'night']) {
    const p = await (await b.newContext({ viewport: { width: 1100, height: 680 } })).newPage(); p.on('pageerror', (e) => console.log(t, 'PAGEERROR', e.message));
    p.on('console', (m) => { if (/실패/.test(m.text())) console.log(t, m.text()); });
    await p.addInitScript(() => { localStorage.setItem('mdc_name', '혜연'); localStorage.setItem('mdc_gender', 'f'); localStorage.setItem('mdc_bgm_off', '1'); });
    await p.goto('http://127.0.0.1:8008/index.html?net=local&time=' + t, { waitUntil: 'domcontentloaded', timeout: 120000 });
    await p.waitForFunction(() => window.__dbg && window.__dbg.furn, null, { timeout: 400000, polling: 2000 });
    await p.evaluate(() => window.__out.open()); await p.waitForTimeout(3000); await p.screenshot({ path: `${out}/city-${t}-a.png` });
    await p.evaluate(() => { const c = window.__dbg.camera, T = window.__dbg.controls.target; c.position.set(T.x + 10, 18, T.z + 36); }); await p.waitForTimeout(800); await p.screenshot({ path: `${out}/city-${t}-b.png` });
    await p.evaluate(() => window.__out.close()); await p.waitForTimeout(1500);
    await p.evaluate(() => window.__dbg.setCam([-1.5, 2.2, 3.5], [-1.5, 3, 30])); await p.waitForTimeout(800); await p.screenshot({ path: `${out}/city-${t}-c.png` });
    console.log(t, 'ok', await p.evaluate(() => window.__dbg.scene.getObjectByName('CITY').children.length));
  }
  await b.close();
})();
