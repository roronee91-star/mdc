// 🪑 앉기 단추(의자 가까이 → 앉기 → 일어나기) + 🙋 셀프 출석 (가짜 출석부 있음/없음)
const { chromium } = require('playwright');
(async () => {
  const out = process.argv[2];
  const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
  for (const cloud of [true, false]) {
    const ctx = await b.newContext({ viewport: { width: 900, height: 640 } });
    const rows = [{ name: '철수', created_at: '2026-12-13T01:00:00Z' }]; let rpc = null;
    await ctx.route(/supabase\.co\/rest\/v1\/attendance/, (r) => cloud ? r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(rows) }) : r.fulfill({ status: 404, body: '{"message":"relation does not exist"}' }));
    await ctx.route(/supabase\.co\/rest\/v1\/rpc\/check_in/, (r) => { rpc = r.request().postDataJSON(); if (!cloud) return r.fulfill({ status: 404, body: '{}' }); rows.push({ name: rpc.p_name, created_at: 'x' }); r.fulfill({ status: 200, contentType: 'application/json', body: String(rows.length) }); });
    await ctx.route(/supabase\.co\/rest\/v1\/prayers/, (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '[]' }));
    const p = await ctx.newPage(); p.on('pageerror', (e) => console.log('PAGEERROR', e.message));
    await p.addInitScript(() => { localStorage.setItem('mdc_name', '혜연'); localStorage.setItem('mdc_gender', 'f'); localStorage.setItem('mdc_bgm_off', '1'); });
    await p.goto('http://127.0.0.1:8008/index.html?net=local&time=day', { waitUntil: 'domcontentloaded', timeout: 120000 });
    await p.waitForFunction(() => window.__dbg && window.__dbg.furn, null, { timeout: 400000, polling: 2000 });
    if (cloud) {
      await p.evaluate(() => window.__dbg.goTo('step6')); await p.waitForTimeout(1500);
      console.log('2층 처음:', JSON.stringify(await p.evaluate(() => window.__dbg.sitBtn())));
      const st = await p.evaluate(() => { const c = window.__dbg.character.position; const s = window.__dbg.seatsHere().sort((a, b) => Math.hypot(a.x - c.x, a.z - c.z) - Math.hypot(b.x - c.x, b.z - c.z))[0]; return [s.x, s.z, s.kind]; });
      await p.evaluate(([x, z]) => { const c = window.__dbg.character; c.position.x = x + 1.2; c.position.z = z + 0.6; }, st); await p.waitForTimeout(800);
      console.log('의자 옆(', st.join(','), '):', JSON.stringify(await p.evaluate(() => window.__dbg.sitBtn())));
      await p.click('#btnSit'); await p.waitForTimeout(5000);
      console.log('앉기 누른 뒤:', JSON.stringify(await p.evaluate(() => window.__dbg.sitBtn()))); await p.screenshot({ path: `${out}/sit.png` });
      await p.click('#btnSit'); await p.waitForTimeout(1200);
      console.log('일어나기 누른 뒤:', JSON.stringify(await p.evaluate(() => window.__dbg.sitBtn())));
    }
    console.log(cloud ? '[출석부 있음]' : '[출석부 없음]', '단추:', await p.textContent('#attendBtn'), await p.getAttribute('#attendBtn', 'class'));
    await p.click('#attendBtn'); await p.waitForTimeout(800); if (cloud) await p.screenshot({ path: `${out}/attend-before.png` });
    await p.click('#attendGo'); await p.waitForTimeout(1500);
    console.log('  누른 뒤:', JSON.stringify(rpc), '|', (await p.textContent('#attendMsg')).trim(), '|', await p.textContent('#attendCount'), await p.textContent('#attendList'), '| 이번달', await p.textContent('#attendMonth'), '연속', await p.textContent('#attendStreak'), '| 단추', await p.textContent('#attendBtn'));
    await p.screenshot({ path: `${out}/attend-${cloud ? 'cloud' : 'local'}.png` });
    await ctx.close();
  }
  await b.close();
})();
