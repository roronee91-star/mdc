const { chromium, devices } = require('playwright');
(async () => {
  const out = process.argv[2];
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await (await b.newContext({ ...devices['Pixel 7'] })).newPage();
  p.on('pageerror', (e) => console.log('PAGEERROR', e.message));
  await p.addInitScript(() => { localStorage.setItem('mdc_name', '혜연'); localStorage.setItem('mdc_gender', 'f'); localStorage.setItem('mdc_bgm_off', '1'); });
  await p.goto('http://127.0.0.1:8008/index.html?net=local&time=day', { waitUntil: 'domcontentloaded', timeout: 120000 });
  await p.waitForFunction(() => window.__dbg && window.__dbg.furn && window.__pfx, null, { timeout: 400000, polling: 2000 });
  for (const [n, step] of [['f1', null], ['f1back', 'back'], ['f3', 'step5']]) {
    if (step === 'back') await p.evaluate(() => { const c = window.__dbg.character; c.position.set(0.5, 0, -44); c.rotation.y = 0; window.__dbg.eye && window.__dbg.eye(); }); else if (step) await p.evaluate((s) => window.__dbg.goTo(s), step); await p.waitForTimeout(3000);
    await p.evaluate(() => { window.__pfx.speed = 0.15; window.__dbg.prayLaunch(); });
    for (const k of [0.45, 0.9, 1.8]) { await p.waitForFunction((k) => { const f = window.__pfx.list[0]; return f && (k < 1 ? f.t > f.dur * k : f.hit && f.after > k - 1); }, k, { timeout: 60000, polling: 30 }); await p.screenshot({ path: `${out}/pray-${n}-sky${Math.round(k * 100)}-phone.png` }); }
    await p.evaluate(() => { window.__pfx.speed = 0; window.__pfx.speed = 3; }); await p.waitForFunction(() => !window.__pfx.list.length, null, { timeout: 30000 });
    await p.evaluate(() => { window.__pfx.speed = 0; });
  }
  await b.close();
})();
