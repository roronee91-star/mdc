// 위쪽 단추 줄: 컴퓨터·휴대폰에서 글씨가 두 줄로 꺾이지 않는지
const { chromium, devices } = require('playwright');
(async () => {
  const out = process.argv[2];
  const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
  for (const [tag, opt] of [['pc', { viewport: { width: 1100, height: 680 } }], ['pc900', { viewport: { width: 900, height: 640 } }], ['phone', { ...devices['Pixel 7'] }], ['small', { ...devices['iPhone SE'] }]]) {
    const ctx = await b.newContext(opt); const p = await ctx.newPage();
    await p.addInitScript(() => { localStorage.setItem('mdc_name', '김혜연권사'); localStorage.setItem('mdc_gender', 'f'); localStorage.setItem('mdc_bgm_off', '1'); });
    await p.goto('http://127.0.0.1:8008/index.html?net=local&time=day', { waitUntil: 'domcontentloaded', timeout: 120000 });
    await p.waitForFunction(() => window.__dbg && window.__dbg.furn, null, { timeout: 400000, polling: 2000 }); await p.waitForTimeout(1500);
    console.log(tag, await p.evaluate(() => { const r = [...document.querySelectorAll('.bgm-btn span')].map((sp) => sp.textContent + ':' + Math.round(sp.getBoundingClientRect().height));
      const h = document.querySelector('.header-bar').getBoundingClientRect(); return r.join(' ') + ' | 머리줄 높이 ' + Math.round(h.height) + ' 너비 ' + Math.round(h.width) + '/' + innerWidth; }));
    await p.screenshot({ path: `${out}/header-${tag}.png`, clip: { x: 0, y: 0, width: Math.min(1100, p.viewportSize().width), height: 200 } });
    await ctx.close();
  }
  await b.close();
})();
