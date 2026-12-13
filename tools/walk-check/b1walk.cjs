// 본당 조이스틱(앞으로 누르고 있기)으로 여러 자리·방향에서 걸어 보기: 몇 m 갔나, 강단 쪽으로 얼마나 다가갔나
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
  const p = await (await b.newContext({ viewport: { width: 600, height: 400 } })).newPage(); p.on('pageerror', (e) => console.log('PAGEERROR', e.message));
  await p.addInitScript(() => { localStorage.setItem('mdc_name', '혜연'); localStorage.setItem('mdc_bgm_off', '1'); });
  await p.goto('http://127.0.0.1:8008/index.html?net=local', { waitUntil: 'domcontentloaded', timeout: 120000 });
  await p.waitForFunction(() => window.__dbg && window.__dbg.furn, null, { timeout: 400000, polling: 2000 });
  await p.evaluate(() => window.__dbg.goTo('step4')); await p.waitForTimeout(3000);
  const P = [-12.5, -16.5];   // 강단 앞
  const cases = [[-4.9, -3.3, -153 * Math.PI / 180], [-4.9, -3.3, -140 * Math.PI / 180], [-4.9, -3.3, -168 * Math.PI / 180], [-4.6, -3.2, -150 * Math.PI / 180], [-0.93, -3.1, null], [-2.4, -4.9, null]];
  for (const [x, z, r] of cases) {
    const res = await p.evaluate(async ([x, z, r, P]) => { const c = window.__dbg.character; c.position.x = x; c.position.z = z; c.rotation.y = r === null ? Math.atan2(P[0] - x, P[1] - z) : r;
      await new Promise((ok) => setTimeout(ok, 400));
      window.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowUp' })); let fr = 0, path = 0, last = c.position.clone(), d0 = Math.hypot(P[0] - x, P[1] - z);
      await new Promise((ok) => { const f = () => { fr++; path += c.position.distanceTo(last); last.copy(c.position); if (fr < 120) requestAnimationFrame(f); else ok(); }; requestAnimationFrame(f); });
      window.dispatchEvent(new KeyboardEvent('keyup', { code: 'ArrowUp' }));
      return [+path.toFixed(2), +(d0 - Math.hypot(P[0] - c.position.x, P[1] - c.position.z)).toFixed(2), +c.position.x.toFixed(2), +c.position.z.toFixed(2), fr]; }, [x, z, r, P]);
    console.log('자리', x, z, '→ 걸은 거리', res[0], 'm, 강단에 다가간 거리', res[1], 'm, 끝', res[2], res[3]);
  }
  await b.close();
})();
