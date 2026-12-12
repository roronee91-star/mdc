// 조이스틱(방향키)으로 책상을 못 지나가는지 + 스페이스바 점프
const { chromium } = require('playwright');
(async () => {
  const out = process.argv[2] || '.';
  const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
  const p = await (await b.newContext({ viewport: { width: 900, height: 640 } })).newPage(); p.on('pageerror', (e) => console.log('PAGEERROR', e.message));
  await p.addInitScript(() => { localStorage.setItem('mdc_name', '혜연'); localStorage.setItem('mdc_gender', 'f'); localStorage.setItem('mdc_bgm_off', '1'); });
  await p.goto('http://127.0.0.1:8008/index.html?net=local&room=desk', { waitUntil: 'domcontentloaded', timeout: 120000 });
  await p.waitForFunction(() => window.__dbg && window.__dbg.furn, null, { timeout: 400000, polling: 2000 }); await p.waitForTimeout(2500);
  await p.evaluate(() => window.__dbg.goTo('step6')); await p.waitForTimeout(4000);
  // 2층 사무실: 책상(x -9.15~-12.15, z -7.85~-6.35) 앞에서 북쪽(-z)으로 걷기
  await p.evaluate(() => { const c = window.__dbg.character; c.position.set(-9.2, 3.65, -5.2); c.rotation.y = Math.PI; window.__dbg.goTo; });
  await p.waitForTimeout(500);
  await p.keyboard.down('ArrowUp'); await p.waitForTimeout(4000); await p.keyboard.up('ArrowUp');
  const at = await p.evaluate(() => window.__dbg.character.position.toArray().map((v) => +v.toFixed(2)));
  console.log('책상 앞으로 4초 걸은 뒤 위치:', JSON.stringify(at), at[2] > -6.4 ? '→ 책상 앞에서 멈춤 ✓' : '→ 책상을 지나감 ✗');
  await p.screenshot({ path: out + '/desk.png', timeout: 120000 });
  await p.keyboard.press('Space'); const hs = [];
  for (let i = 0; i < 8; i++) { hs.push(await p.evaluate(() => +window.__jumpY().toFixed(2))); await p.waitForTimeout(90); }
  console.log('점프 높이 변화:', hs.join(' '));
  await b.close();
})();
