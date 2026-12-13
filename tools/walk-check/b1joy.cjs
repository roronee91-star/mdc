// 본당 조이스틱: 실제 손가락처럼 조이스틱을 밀어 걸어 보며 자리·막힘·화면 기록
const { chromium, devices } = require('playwright');
(async () => {
  const out = process.argv[2];
  const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
  const ctx = await b.newContext({ ...devices['Pixel 7'] }); const p = await ctx.newPage(); p.on('pageerror', (e) => console.log('PAGEERROR', e.message));
  await p.addInitScript(() => { localStorage.setItem('mdc_name', '혜연'); localStorage.setItem('mdc_gender', 'f'); localStorage.setItem('mdc_bgm_off', '1'); });
  await p.goto('http://127.0.0.1:8008/index.html?net=local&room=joy', { waitUntil: 'domcontentloaded', timeout: 120000 });
  await p.waitForFunction(() => window.__dbg && window.__dbg.furn, null, { timeout: 400000, polling: 2000 }); await p.waitForTimeout(2000);
  await p.evaluate(() => window.__dbg.goTo('step4')); await p.waitForTimeout(4000);
  await p.screenshot({ path: `${out}/b1joy-0.png` });
  const r = await p.locator('#joy').boundingBox(); const cx = r.x + r.width / 2, cy = r.y + r.height / 2;
  const pos = () => p.evaluate(() => { const c = window.__dbg.character; return [+c.position.x.toFixed(2), +c.position.z.toFixed(2), Math.round(c.rotation.y * 57.3)]; });
  const push = async (dx, dy, ms, label) => { await p.mouse.move(cx, cy); await p.mouse.down(); await p.mouse.move(cx + dx, cy + dy, { steps: 3 });
    const tr = []; for (let t = 0; t < ms; t += 400) { await p.waitForTimeout(400); tr.push((await pos()).join(',')); } tr.push('fps' + await p.evaluate(() => new Promise((r) => { let n = 0; const t0 = performance.now(); const f = () => { n++; if (performance.now() - t0 < 1000) requestAnimationFrame(f); else r(n); }; requestAnimationFrame(f); }))); await p.mouse.up(); await p.waitForTimeout(300);
    console.log(label, tr.join(' | ')); };
  console.log('시작', (await pos()).join(','));
  await push(0, -55, 4000, '앞으로 4초:');
  await p.screenshot({ path: `${out}/b1joy-1.png` });
  await push(50, 0, 1200, '오른쪽 돌기:');
  await push(0, -55, 3000, '앞으로 3초:');
  await p.screenshot({ path: `${out}/b1joy-2.png` });
  await push(-50, 0, 2000, '왼쪽 돌기:');
  await push(0, -55, 3000, '앞으로 3초:');
  await push(0, 55, 3000, '아래(뒤돌기) 3초:');
  await p.screenshot({ path: `${out}/b1joy-3.png` });
  await b.close();
})();
