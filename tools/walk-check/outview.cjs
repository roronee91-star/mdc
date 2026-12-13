// 🏢 외관 단추: 바깥 모습이 보이는지, 돌아가기 누르면 있던 자리(다른 층 포함)로 돌아오는지
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
  const ctx = await b.newContext({ viewport: { width: 900, height: 640 } });
  const p = await ctx.newPage(); p.on('pageerror', (e) => console.log('PAGEERROR', e.message));
  await p.addInitScript(() => { localStorage.setItem('mdc_name', '혜연'); localStorage.setItem('mdc_gender', 'f'); localStorage.setItem('mdc_bgm_off', '1'); });
  await p.goto('http://127.0.0.1:8008/index.html?net=local', { waitUntil: 'domcontentloaded', timeout: 120000 });
  await p.waitForFunction(() => window.__dbg && window.__dbg.furn, null, { timeout: 400000, polling: 2000 });
  await p.evaluate(() => window.__dbg.goTo('step6')); await p.waitForTimeout(3000);
  const where = () => p.evaluate(() => [document.getElementById('currentAreaText').textContent, window.__dbg.character.position.toArray().map((v) => +v.toFixed(2))]);
  console.log('전:', JSON.stringify(await where()));
  await p.click('#outBtn'); await p.waitForTimeout(4000);
  await p.screenshot({ path: process.argv[2] + '/out1.png' });
  await p.waitForTimeout(12000); await p.screenshot({ path: process.argv[2] + '/out2.png' });
  console.log('외관 중:', await p.evaluate(() => [window.__out.on, window.__dbg.camera.position.toArray().map((v) => +v.toFixed(1))]));
  await p.click('#outBack'); await p.waitForTimeout(3000);
  console.log('후:', JSON.stringify(await where()), await p.evaluate(() => window.__out.on));
  await p.screenshot({ path: process.argv[2] + '/out3.png' });
  await b.close();
})();
