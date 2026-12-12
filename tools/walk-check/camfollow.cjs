// 쉬운 조작: 좌우=몸 돌리기, 위=앞으로, 아래=뒤돌아 걷기. 카메라가 늘 등 뒤에 있는지 (각도 0 근처)
const { chromium } = require('playwright');
(async () => {
  const out = process.argv[2] || '.';
  const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
  const p = await (await b.newContext({ viewport: { width: 900, height: 640 } })).newPage(); p.on('pageerror', (e) => console.log('PAGEERROR', e.message));
  await p.addInitScript(() => { localStorage.setItem('mdc_name', '혜연'); localStorage.setItem('mdc_gender', 'f'); localStorage.setItem('mdc_bgm_off', '1'); });
  await p.goto('http://127.0.0.1:8008/index.html?net=local&room=cam', { waitUntil: 'domcontentloaded', timeout: 120000 });
  await p.waitForFunction(() => window.__dbg && window.__dbg.furn, null, { timeout: 400000, polling: 2000 }); await p.waitForTimeout(3000);
  await p.evaluate(() => window.__dbg.goTo('step4')); await p.waitForTimeout(5000);
  const ang = () => p.evaluate(() => { const d = window.__dbg, c = d.character, cam = d.camera, t = d.controls.target; const cy = Math.atan2(t.x - cam.position.x, t.z - cam.position.z); let a = c.rotation.y - cy; a = Math.atan2(Math.sin(a), Math.cos(a)); return [+(a * 180 / Math.PI).toFixed(0), c.position.toArray().map((v) => +v.toFixed(2))]; });
  console.log('시작 (캐릭터-카메라 각도, 위치):', JSON.stringify(await ang()));
  await p.screenshot({ path: out + '/cam0.png', timeout: 120000 });
  for (const [key, ms, name] of [['ArrowRight', 3000, '오른쪽으로 돌기'], ['ArrowUp', 3000, '앞으로'], ['ArrowDown', 3000, '뒤돌기']]) {
    await p.keyboard.down(key); await p.waitForTimeout(ms / 2); console.log(name, '걷는 중:', JSON.stringify(await ang())); await p.waitForTimeout(ms / 2); console.log(name, '끝:', JSON.stringify(await ang()));
    if (name === '오른쪽으로 돌기') await p.screenshot({ path: out + '/cam1.png', timeout: 120000 });
    await p.keyboard.up(key); await p.waitForTimeout(800);
  }
  await b.close();
})();
