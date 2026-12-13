// 다니는 차: 움직이는지, 횡단보도에 사람이 서면 멈추는지, 도로 모습(낮·밤)
const { chromium } = require('playwright');
(async () => {
  const out = process.argv[2];
  const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
  for (const t of ['day', 'night']) {
    const p = await (await b.newContext({ viewport: { width: 1100, height: 680 } })).newPage(); p.on('pageerror', (e) => console.log(t, 'PAGEERROR', e.message));
    p.on('console', (m) => { if (/실패|Error/.test(m.text()) && !/기도제목/.test(m.text())) console.log(t, m.text()); });
    await p.addInitScript(() => { localStorage.setItem('mdc_name', '혜연'); localStorage.setItem('mdc_gender', 'f'); localStorage.setItem('mdc_bgm_off', '1'); });
    await p.goto('http://127.0.0.1:8008/index.html?net=local&time=' + t, { waitUntil: 'domcontentloaded', timeout: 120000 });
    await p.waitForFunction(() => window.__dbg && window.__dbg.furn, null, { timeout: 400000, polling: 2000 });
    const cars = () => p.evaluate(() => { const r = []; window.__dbg.scene.traverse((o) => { if (o.name === 'MOVING_CAR') r.push(o.position.toArray().map((v) => +v.toFixed(1)).filter((_, i) => i !== 1)); }); return r; });
    const a = await cars(); await p.waitForTimeout(3000); const b2 = await cars();
    console.log(t, '차 수', a.length, '3초 동안 움직인 거리:', a.map((q, i) => Math.hypot(q[0] - b2[i][0], q[1] - b2[i][1]).toFixed(1)).join(' '));
    if (t === 'day') {   // 횡단보도 한가운데에 서서 10초: 횡단보도(x -4.6~1.6) 안에 들어온 차가 없어야 함
      await p.evaluate(() => { const c = window.__dbg.character; c.position.set(-1.5, c.position.y, 14); });
      let inside = 0; for (let k = 0; k < 20; k++) { const q = await cars(); inside += q.filter(([x, z]) => x > -4.6 && x < 1.6 && z > 6.5 && z < 21.5).length; await p.waitForTimeout(500); }
      const near = (await cars()).filter(([x, z]) => z > 6.5 && z < 21.5 && Math.abs(x + 1.5) < 16).map((q) => q.join(','));
      console.log('사람이 횡단보도에 있을 때 횡단보도 안 차(0이어야):', inside, ' 앞에서 기다리는 차:', near.join(' | '));
      await p.evaluate(() => { const c = window.__dbg.character; c.position.set(-1.5, c.position.y, 7.5); });
    }
    await p.evaluate(() => window.__dbg.setCam([-14, 6, 34], [4, 0, 12])); await p.waitForTimeout(800); await p.screenshot({ path: `${out}/traffic-${t}-a.png` });
    await p.evaluate(() => window.__out.open()); await p.evaluate(() => { const c = window.__dbg.camera; c.position.set(-60, 45, 110); }); await p.waitForTimeout(1500); await p.screenshot({ path: `${out}/traffic-${t}-b.png` });
  }
  await b.close();
})();
