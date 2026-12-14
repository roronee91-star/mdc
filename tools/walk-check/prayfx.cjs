// 🙏 기도제목 → 빛 → 십자가: 1층(바깥 탑)·지하 본당·2층 소예배실·3층(십자가 없음 → 빛 십자가)에서 차례로 찍기 + 실제 창에서 올리기
const { chromium, devices } = require('playwright');
(async () => {
  const out = process.argv[2], phone = process.argv[3] === 'phone';
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await (await b.newContext(phone ? { ...devices['Pixel 7'] } : { viewport: { width: 1000, height: 680 } })).newPage();
  p.on('pageerror', (e) => console.log('PAGEERROR', e.message)); p.on('dialog', (d) => { console.log('알림창:', d.message()); d.dismiss(); });
  await p.addInitScript(() => { localStorage.setItem('mdc_name', '혜연'); localStorage.setItem('mdc_gender', 'f'); localStorage.setItem('mdc_bgm_off', '1'); });
  await p.goto('http://127.0.0.1:8008/index.html?net=local&time=day', { waitUntil: 'domcontentloaded', timeout: 120000 });
  await p.waitForFunction(() => window.__dbg && window.__dbg.furn && window.__pfx, null, { timeout: 400000, polling: 2000 });
  await p.waitForTimeout(1500);
  const f_wait = () => 0;
  const tag = phone ? 'phone' : 'pc';
  const shotRun = async (name, prep) => {
    if (prep) { await p.evaluate(prep); await p.waitForTimeout(2500); }
    // 실제 기도제목 창으로 올리기
    await p.click('#prayerBtn'); await p.waitForTimeout(400);
    await p.click('[data-tab="write"]'); await p.waitForTimeout(300);
    await p.fill('#ppText', '어머니 건강이 회복되도록 기도해 주세요. 수술이 잘 끝나고 빨리 일어나시길 바랍니다.');
    await p.click('#ppSubmit');
        await p.screenshot({ path: `${out}/pray-${name}-1card-${tag}.png` });
        await p.screenshot({ path: `${out}/pray-${name}-2melt-${tag}.png` });
    await p.waitForFunction(() => window.__pfx.list.length > 0, null, { timeout: 5000, polling: 50 });
    const info = await p.evaluate(() => { const f = window.__pfx.list[0]; return { real: !f.cross, sky: !!f.sky, to: f.to.toArray().map((v) => +v.toFixed(2)), dur: +f.dur.toFixed(2) }; });
    await p.waitForFunction(() => window.__pfx.list.length && window.__pfx.list[0].t > window.__pfx.list[0].dur * (window.__pfx.list[0].indoor ? 0.3 : 0.55), null, { timeout: 8000, polling: 30 }); await p.screenshot({ path: `${out}/pray-${name}-3fly-${tag}.png` });
    await p.waitForFunction(() => window.__pfx.list.length && window.__pfx.list[0].hit, null, { timeout: 8000, polling: 50 });
    await p.waitForFunction(() => window.__pfx.list.length && window.__pfx.list[0].after > 0.5, null, { timeout: 8000, polling: 30 }); await p.waitForTimeout(f_wait(name)); await p.screenshot({ path: `${out}/pray-${name}-4ting-${tag}.png` });
    await p.waitForFunction(() => window.__pfx.list.length === 0, null, { timeout: 10000, polling: 200 });
    console.log(name, JSON.stringify(info), '| 창 닫힘:', await p.evaluate(() => document.getElementById('prayerPanel') ? document.getElementById('prayerPanel').hidden : 'n/a'));
  };
  await shotRun('f1');
  await shotRun('f1back', () => { const c = window.__dbg.character; c.position.set(0.5, 0, -44); c.rotation.y = 0; window.__dbg.eye && window.__dbg.eye(); });
  await shotRun('b1', () => window.__dbg.goTo('step4'));
  await shotRun('f2', () => window.__dbg.goTo('step6'));
  await shotRun('f2in', () => { const c = window.__dbg.character; c.position.set(-8.2, c.position.y, -11.2); c.rotation.y = Math.PI; window.__dbg.eye && window.__dbg.eye(); });
  await shotRun('f3', () => window.__dbg.goTo('step5'));
  await b.close();
})();
