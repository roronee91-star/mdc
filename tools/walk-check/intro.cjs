// 시작 화면(인트로): 처음 온 분(이름 없음) → 교회 건물 도는 화면 + 카드 → 이름·여자 고르고 '교회 들어가기' → 캐릭터 뒤로 날아 내려감
const { chromium, devices } = require('playwright');
(async () => {
  const out = process.argv[2];
  const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
  for (const [tag, opt] of [['pc', { viewport: { width: 1100, height: 680 } }], ['phone', { ...devices['Pixel 7'] }]]) {
    const ctx = await b.newContext(opt); const p = await ctx.newPage(); p.on('pageerror', (e) => console.log(tag, 'PAGEERROR', e.message));
    await p.addInitScript(() => { localStorage.setItem('mdc_bgm_off', '1'); });
    await p.goto('http://127.0.0.1:8008/index.html?net=local&intro=1&time=day', { waitUntil: 'domcontentloaded', timeout: 120000 });
    await p.waitForFunction(() => window.__dbg && window.__dbg.furn, null, { timeout: 400000, polling: 2000 });
    await p.waitForTimeout(5000); await p.screenshot({ path: `${out}/intro-${tag}.png` });
    console.log(tag, '이름 칸 비었는지·모달 안 뜸:', await p.evaluate(() => [document.getElementById('introName').value, document.getElementById('nameModal').hidden, window.__out.on]));
    await p.click('#introGo'); console.log(tag, '빈 이름 경고:', await p.textContent('#introWarn'));
    await p.fill('#introName', '혜연'); await p.click('.intro-g button[data-g="f"]'); await p.click('#introGo'); console.log(tag, '부서 안 고름 경고:', await p.textContent('#introWarn')); await p.click('.intro-d button[data-d="youth"]'); await p.click('#introGo');
    await p.waitForTimeout(700); await p.screenshot({ path: `${out}/intro-${tag}-fly.png` });
    await p.waitForFunction(() => !window.__intro.flying, null, { timeout: 60000 }); await p.waitForTimeout(1500);
    await p.screenshot({ path: `${out}/intro-${tag}-in.png` });
    console.log(tag, '들어간 뒤:', await p.evaluate(() => [localStorage.getItem('mdc_name'), localStorage.getItem('mdc_gender'), window.__out.on, document.body.className, window.__dbg.camera.position.distanceTo(window.__dbg.character.position).toFixed(1)]));
    await ctx.close();
  }
  await b.close();
})();
