// 12-14: 4층 옥상 정원에서 기도하면 하늘 십자가가 보이는지 (지붕 밑이면 실내처럼 천장 쪽)
const { chromium, devices } = require('playwright');
(async () => {
  const out = process.argv[2];
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await (await b.newContext({ ...devices['Pixel 7'] })).newPage();
  p.on('pageerror', (e) => console.log('PAGEERROR', e.message));
  await p.addInitScript(() => { localStorage.setItem('mdc_name', '혜연'); localStorage.setItem('mdc_gender', 'f'); localStorage.setItem('mdc_bgm_off', '1'); });
  await p.goto('http://127.0.0.1:8008/index.html?net=local&time=day', { waitUntil: 'domcontentloaded', timeout: 120000 });
  await p.waitForFunction(() => window.__dbg && window.__dbg.furn && window.__pfx, null, { timeout: 400000, polling: 2000 });
  for (const [n, step] of [['f4', 'step7'], ['f2', 'step6'], ['f3', 'step5']]) {
    await p.evaluate((s) => window.__dbg.goTo(s), step); await p.waitForTimeout(2500);
    await p.evaluate(() => { window.__pfx.speed = 0.15; window.__dbg.prayLaunch(); });
    console.log(n, '실내?', await p.evaluate(() => [!!window.__pfx.list[0].indoor, (window.__pfx.list[0].roofs || []).map((m) => m.name)]));
    if (n === 'f4') for (const k of [0.45, 0.9, 1.8]) { await p.waitForFunction((k) => { const f = window.__pfx.list[0]; return f && (k < 1 ? f.t > f.dur * k : f.hit && f.after > k - 1); }, k, { timeout: 60000, polling: 30 }); await p.screenshot({ path: `${out}/pray-f4-${k}.png` }); }
    await p.evaluate(() => { window.__pfx.speed = 3; }); await p.waitForFunction(() => !window.__pfx.list.length, null, { timeout: 60000 });
    await p.evaluate(() => { window.__pfx.speed = 0; }); if (n === 'f4') { const r = await p.evaluate(() => window.__pfx.list.length === 0 && window.__dbg.scene.children.filter((m) => m.isMesh && m.userData.pfxOwnMat)); await p.waitForFunction(() => !window.__pfx.roofs, null, { timeout: 60000 }); console.log('지붕 되돌림:', await p.evaluate(() => window.__dbg.scene.children.filter((m) => m.isMesh && m.userData.pfxOwnMat).map((m) => [m.material.opacity, m.material.transparent]))); await p.screenshot({ path: `${out}/pray-f4-after.png` }); }
  }
  await b.close();
})();
