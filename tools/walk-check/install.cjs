// 📲 앱으로 설치: 크롬이 '설치 가능'으로 보는지(매니페스트·아이콘·서비스 워커), 기기별 안내, 인터넷 끊겨도 열리는지
const { chromium, devices } = require('playwright');
const out = process.argv[2] || '.';
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const W = (p) => p.waitForFunction(() => window.__install && window.__dbg && window.__dbg.furn, null, { timeout: 500000, polling: 2000 });
  const init = () => { localStorage.setItem('mdc_name', '혜연'); localStorage.setItem('mdc_gender', 'f'); localStorage.setItem('mdc_bgm_off', '1'); };
  // 1) 안드로이드 크롬
  const ctx = await b.newContext({ ...devices['Pixel 7'] });
  const p = await ctx.newPage(); p.on('pageerror', (e) => console.log('PAGEERROR', e.message)); await p.addInitScript(init);
  await p.goto('http://127.0.0.1:8008/index.html?net=local&intro=1', { waitUntil: 'domcontentloaded' }); await W(p);
  await p.waitForFunction(() => navigator.serviceWorker.controller || navigator.serviceWorker.ready, null, { timeout: 60000 });
  await p.waitForTimeout(3000);
  const cdp = await ctx.newCDPSession(p);
  const man = await cdp.send('Page.getAppManifest');
  console.log('매니페스트 오류:', JSON.stringify(man.errors), '| 이름:', JSON.parse(man.data || '{}').name);
  console.log('설치 가능 막는 문제:', JSON.stringify((await cdp.send('Page.getInstallabilityErrors')).installabilityErrors));
  console.log('서비스 워커:', await p.evaluate(async () => { const r = await navigator.serviceWorker.getRegistration(); return r && r.active && r.active.scriptURL; }));
  console.log('설치 단추 보임:', await p.evaluate(() => !document.getElementById('installBtn').hidden));
  await p.evaluate(() => window.__install.Install.ev = null);
  await p.evaluate(() => window.__install.open()); await p.waitForTimeout(800);
  console.log('안드로이드 안내:', await p.evaluate(() => document.getElementById('ihBody').innerText.replace(/\n/g, ' / ')));
  await p.screenshot({ path: `${out}/install-android.png` });
  // 인터넷 끊김: 한 번 받아 둔 화면이 열리는지
  await p.reload({ waitUntil: 'domcontentloaded' }); await W(p); console.log('다시 열기(앱 준비 뒤):', await p.evaluate(() => [document.title, !!navigator.serviceWorker.controller]));
  await ctx.setOffline(true); await p.reload({ waitUntil: 'domcontentloaded' }).catch((e) => console.log('끊김 새로고침 실패', e.message));
  await p.waitForTimeout(3000); console.log('인터넷 끊겨도 첫 화면:', await p.evaluate(() => document.title).catch(() => '실패'));
  await ctx.setOffline(false); await ctx.close();
  // 2) 아이폰 사파리 흉내 + 3) 카카오톡 안 브라우저
  for (const [tag, ua] of [['iphone', devices['iPhone 13'].userAgent], ['kakao', devices['Pixel 7'].userAgent + ' KAKAOTALK 10.4.5']]) {
    const c = await b.newContext({ ...(tag === 'iphone' ? devices['iPhone 13'] : devices['Pixel 7']), userAgent: ua, defaultBrowserType: undefined });
    const q = await c.newPage(); await q.addInitScript(init);
    await q.goto('http://127.0.0.1:8008/index.html?net=local&intro=1', { waitUntil: 'domcontentloaded' }); await W(q); await q.waitForTimeout(2500);
    console.log(tag, '설치 단추 보임:', await q.evaluate(() => !document.getElementById('installBtn').hidden));
    await q.click('#installBtn'); await q.waitForTimeout(800);
    console.log(tag, '안내:', await q.evaluate(() => document.getElementById('ihBody').innerText.replace(/\n/g, ' / ')), '| 단추:', await q.evaluate(() => { const g = document.getElementById('ihGo'); return g.hidden ? '-' : g.textContent; }));
    if (tag === 'iphone') { await q.click('#ihClose'); await q.waitForTimeout(600); await q.screenshot({ path: `${out}/install-intro-iphone.png` }); await q.click('#installBtn'); await q.waitForTimeout(800); }
    await q.screenshot({ path: `${out}/install-${tag}.png` }); await c.close();
  }
  await b.close();
})();
