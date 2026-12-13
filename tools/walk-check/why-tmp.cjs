const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
  const p = await (await b.newContext({ viewport: { width: 600, height: 400 } })).newPage();
  await p.addInitScript(() => { localStorage.setItem('mdc_name', '혜연'); localStorage.setItem('mdc_bgm_off', '1'); });
  await p.goto('http://127.0.0.1:8008/index.html?net=local', { waitUntil: 'domcontentloaded', timeout: 120000 });
  await p.waitForFunction(() => window.__dbg && window.__dbg.furn, null, { timeout: 400000, polling: 2000 });
  await p.evaluate(() => window.__dbg.goTo('step4')); await p.waitForTimeout(3000);
  await p.evaluate(() => { const c = window.__dbg.character; c.position.x = -5.87; c.position.z = -4.13; c.rotation.y = -140 * Math.PI / 180; });
  await p.waitForTimeout(500);
  console.log('nav here', JSON.stringify(await p.evaluate(() => window.__dbg.walkWhy(window.__dbg.character.rotation.y))));
  await p.keyboard.down('ArrowUp'); await p.waitForTimeout(2000);
  console.log(JSON.stringify(await p.evaluate(() => [window.__dbg.assist(), window.__dbg.character.position.toArray(), window.__dbg.character.rotation.y * 57.3, window.__dbg.moving])));
  await b.close();
})();
