const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
  const ctx = await b.newContext({ ...devices['Pixel 7'] }); const p = await ctx.newPage(); p.on('pageerror', (e) => console.log('PAGEERROR', e.message));
  await p.addInitScript(() => { localStorage.setItem('mdc_name', '혜연'); localStorage.setItem('mdc_gender', 'f'); localStorage.setItem('mdc_bgm_off', '1'); });
  await p.goto('http://127.0.0.1:8008/index.html?net=local&room=joy', { waitUntil: 'domcontentloaded', timeout: 120000 });
  await p.waitForFunction(() => window.__dbg && window.__dbg.furn, null, { timeout: 400000, polling: 2000 }); await p.waitForTimeout(3000);
  await p.evaluate(() => window.__dbg.goTo('step4')); await p.waitForTimeout(5000);
  // 조이스틱 오른쪽으로 밀기 (실제 손가락처럼)
  const r = await p.locator('#joy').boundingBox(); const cx = r.x + r.width / 2, cy = r.y + r.height / 2;
  const y0 = await p.evaluate(() => window.__dbg.character.rotation.y);
  await p.mouse.move(cx, cy); await p.mouse.down(); await p.mouse.move(cx + 50, cy, { steps: 3 }); await p.waitForTimeout(2000);
  const y1 = await p.evaluate(() => window.__dbg.character.rotation.y); await p.mouse.up();
  await p.mouse.move(cx, cy); await p.mouse.down(); await p.mouse.move(cx, cy - 50, { steps: 3 }); await p.waitForTimeout(1500);
  const pos = await p.evaluate(() => window.__dbg.character.position.toArray().map((v) => +v.toFixed(2)));
  await p.screenshot({ path: process.argv[2], timeout: 120000 }); await p.mouse.up();
  console.log('돌기', (y0 * 57.3).toFixed(0), '→', (y1 * 57.3).toFixed(0), '앞으로 뒤 위치', JSON.stringify(pos));
  await b.close();
})();
