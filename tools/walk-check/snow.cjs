// ⛄ 눈싸움장: 길찾기로 갈 수 있나 → 들어가면 점수판·❄ 단추 → 두 사람(연습 모드)이 서로 던져 맞히기 → 맞은 쪽 눈 범벅
const { chromium, devices } = require('playwright');
(async () => {
  const out = process.argv[2];
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await b.newContext({ ...devices['Pixel 7'] });   // 연습 모드는 같은 브라우저 안에서만 서로 보임
  const open = async (name) => {
    const p = await ctx.newPage(); p.on('pageerror', (e) => console.log('PAGEERROR', name, e.message));
    await p.addInitScript((n) => { localStorage.setItem('mdc_name', n); localStorage.setItem('mdc_gender', n === '철수' ? 'm' : 'f'); localStorage.setItem('mdc_bgm_off', '1'); localStorage.setItem('mdc_device', 'dev-' + n); }, name);
    await p.goto('http://127.0.0.1:8008/index.html?net=local&time=day', { waitUntil: 'domcontentloaded', timeout: 120000 });
    await p.waitForFunction(() => window.__dbg && window.__dbg.furn && window.__snow && window.__snow.fx, null, { timeout: 400000, polling: 2000 });
    await p.waitForTimeout(1500); return p;
  };
  const A = await open('영희');
  const paths = await A.evaluate(() => { const c = window.__dbg.character.position, f = (x, z) => { const r = window.__dbg.findPath(c.clone(), c.clone().set(x, c.y, z)); return r ? r.length : null; };
    return { kick: f(6.3, -35), gate: f(-2.5, -30.6), inside: f(-2.5, -36.5) }; });
  console.log('처음 자리에서 길찾기 꺾임 수:', JSON.stringify(paths));
  // 교회 오른쪽에서 조이스틱 '앞으로'만으로 뒤 광장까지 (둔덕에 막히지 않나)
  await A.evaluate(() => { const c = window.__dbg.character; c.position.set(3, 0, -12); c.rotation.y = Math.PI; }); await A.waitForTimeout(300);
  await A.keyboard.down('ArrowUp'); await A.waitForTimeout(6000); await A.keyboard.up('ArrowUp'); await A.waitForTimeout(300);
  console.log('교회 오른쪽에서 앞으로 6초 뒤 자리:', await A.evaluate(() => window.__dbg.character.position.toArray().map((v) => +v.toFixed(2))));
  await A.evaluate(() => { const c = window.__dbg.character; c.position.set(3, 0, -15); c.rotation.y = Math.PI; }); await A.waitForTimeout(300); await A.evaluate(() => window.__dbg.eye && window.__dbg.eye()); await A.waitForTimeout(1500);
  await A.screenshot({ path: `${out}/snow-path-phone.png` });
  // 길 안내 표지판
  await A.evaluate(() => { const c = window.__dbg.character; c.position.set(5.2, 0, 2); c.rotation.y = Math.PI; }); await A.waitForTimeout(300); await A.evaluate(() => window.__dbg.eye && window.__dbg.eye()); await A.waitForTimeout(1500);
  await A.screenshot({ path: `${out}/snow-sign-phone.png` });
  // 문 앞에서 바라보기
  await A.evaluate(() => { const c = window.__dbg.character; c.position.set(-0.5, 0, -26.5); c.rotation.y = Math.PI + 0.25; }); await A.waitForTimeout(300); await A.evaluate(() => window.__dbg.eye && window.__dbg.eye()); await A.waitForTimeout(1500);
  await A.screenshot({ path: `${out}/snow-gate-phone.png` });
  // 문으로 걸어 들어가기 (조이스틱 위)
  await A.evaluate(() => { const c = window.__dbg.character; c.position.set(-2.5, 0, -29.5); c.rotation.y = Math.PI; });
  await A.waitForTimeout(500);
  await A.evaluate(() => { window.__dbg.keyDown && window.__dbg.keyDown('ArrowUp'); });
  await A.keyboard.down('ArrowUp'); await A.waitForTimeout(3500); await A.keyboard.up('ArrowUp'); await A.waitForTimeout(500);
  console.log('걸어 들어간 뒤:', await A.evaluate(() => [window.__dbg.character.position.toArray().map((v) => +v.toFixed(2)), window.__snow.inField, document.body.classList.contains('snowing')]), '| 점수판:', await A.textContent('#snowHud'));
  // 울타리 막힘: 왼쪽으로 계속 걷기
  await A.evaluate(() => { const c = window.__dbg.character; c.position.set(-6.5, 0, -33); c.rotation.y = -Math.PI / 2; }); await A.waitForTimeout(300);
  await A.keyboard.down('ArrowUp'); await A.waitForTimeout(2500); await A.keyboard.up('ArrowUp');
  console.log('울타리 쪽으로 걸은 뒤 x:', await A.evaluate(() => +window.__dbg.character.position.x.toFixed(2)), '(울타리 -7.6)');
  const B = await open('철수');
  // 영희 (-2.5,-33) 북쪽을 봄, 철수 (-2.5,-39.5)... 사이에 눈 벽(-2.5,-38.2)이 있으니 철수는 (-4,-37)
  await A.evaluate(() => { const c = window.__dbg.character; c.position.set(-3.5, 0, -32.6); c.rotation.y = Math.PI; });
  await B.evaluate(() => { const c = window.__dbg.character; c.position.set(-3.8, 0, -37.0); c.rotation.y = 0; });
  await A.waitForTimeout(4000);
  console.log('서로 보임:', await A.evaluate(() => document.getElementById('onlineCount').textContent), await A.evaluate(() => { const r = [...(window.__remotes || new Map()).values()][0]; return r && [r.group.visible, r.group.position.toArray().map((v) => +v.toFixed(1))]; }));
  for (let i = 0; i < 4; i++) {
    await A.tap('#snowBtn'); await A.waitForTimeout(300);
    if (i === 0) await A.screenshot({ path: `${out}/snow-throw-phone.png` });
    await A.waitForTimeout(900);
  }
  await B.waitForTimeout(400);
  await B.screenshot({ path: `${out}/snow-hit-b.png` });
  console.log('영희 점수:', await A.textContent('#snowHud'), '| 철수 점수:', await B.textContent('#snowHud'));
  // 철수가 F 키로 되던지기
  await B.evaluate(() => { window.__dbg.character.rotation.y = 0; });
  for (let i = 0; i < 3; i++) { await B.keyboard.press('KeyF'); await B.waitForTimeout(1100); }
  await A.waitForTimeout(300);
  await A.screenshot({ path: `${out}/snow-gothit-phone.png` });
  console.log('철수 점수:', await B.textContent('#snowHud'), '| 영희 점수:', await A.textContent('#snowHud'));
  // 눈사람 과녁
  await B.evaluate(() => { const c = window.__dbg.character, t = window.__snow.targets[2]; c.position.set(t.m.position.x, 0, -34); c.rotation.y = Math.PI; });
  for (let i = 0; i < 3; i++) { await B.keyboard.press('KeyF'); await B.waitForTimeout(800); }
  console.log('철수 눈사람 맞힘:', await B.evaluate(() => window.__snow.tgt));
  await B.screenshot({ path: `${out}/snow-target-b.png` });
  // 나가면 단추·점수판 사라짐
  await A.evaluate(() => { const c = window.__dbg.character; c.position.set(-2.5, 0, -28); }); await A.waitForTimeout(800);
  console.log('나간 뒤:', await A.evaluate(() => [window.__snow.inField, document.body.classList.contains('snowing'), document.getElementById('snowHud').hidden]));
  await b.close();
})();
