const { chromium } = require('playwright');
(async () => {
  const out = process.argv[2], time = process.argv[3];
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  p.on('pageerror', (e) => console.log('PAGEERROR', e.message));
  await p.addInitScript(() => { localStorage.setItem('mdc_name', '혜연'); localStorage.setItem('mdc_gender', 'f'); localStorage.setItem('mdc_bgm_off', '1'); });
  await p.goto('http://127.0.0.1:8008/index.html?net=local&time=' + time, { waitUntil: 'domcontentloaded', timeout: 120000 });
  await p.waitForFunction(() => window.__dbg && window.__dbg.furn && window.__snow && window.__snow.fx && window.__pg, null, { timeout: 400000, polling: 2000 });
  await p.waitForTimeout(1500);
  // 돌길 위 (예전 불빛 자리 근처)에서 북쪽을 봄
  await p.evaluate(() => { const c = window.__dbg.character; c.position.set(3, 0, -19.5); c.rotation.y = Math.PI; window.__dbg.eye && window.__dbg.eye(); });
  await p.waitForTimeout(2500);
  await p.screenshot({ path: `${out}/yard-path-${time}.png` });
  // 놀이광장 단추
  await p.evaluate(() => document.getElementById('stepPlay').click());
  await p.waitForTimeout(3500);
  console.log('놀이광장 단추 뒤:', await p.evaluate(() => [window.__dbg.character.position.toArray().map((v) => +v.toFixed(1)), document.getElementById('currentAreaText').textContent, document.getElementById('stepPlay').classList.contains('active')]));
  await p.screenshot({ path: `${out}/yard-tab-${time}.png` });
  await b.close();
})();
