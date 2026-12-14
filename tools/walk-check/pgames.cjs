// 🗺️ 땅따먹기 · 🎱 다 같이 미로 (놀이 마당): 길찾기 → 시작 단추 → 두 사람(연습 모드) 같이 땅따먹기 30초 → 결과 → 미로 같이 → 역할 나눔 · 공 움직임 → 나가기
const { chromium, devices } = require('playwright');
(async () => {
  const out = process.argv[2];
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await b.newContext({ ...devices['Pixel 7'] });
  const open = async (name) => {
    const p = await ctx.newPage(); p.on('pageerror', (e) => console.log('PAGEERROR', name, e.message));
    await p.addInitScript((n) => { localStorage.setItem('mdc_name', n); localStorage.setItem('mdc_gender', n === '철수' ? 'm' : 'f'); localStorage.setItem('mdc_bgm_off', '1'); localStorage.setItem('mdc_device', JSON.stringify('dev-' + n)); }, name);
    await p.goto('http://127.0.0.1:8008/index.html?net=local&time=day', { waitUntil: 'domcontentloaded', timeout: 120000 });
    await p.waitForFunction(() => window.__dbg && window.__dbg.furn && window.__pg, null, { timeout: 400000, polling: 2000 });
    await p.waitForTimeout(1500); return p;
  };
  const put = (p, x, z, ry) => p.evaluate(([x, z, ry]) => { const c = window.__dbg.character; c.position.set(x, 0, z); c.rotation.y = ry; }, [x, z, ry]);
  const A = await open('영희');
  console.log('길찾기 꺾임 수:', JSON.stringify(await A.evaluate(() => { const c = window.__dbg.character.position, f = (x, z) => { const r = window.__dbg.findPath(c.clone(), c.clone().set(x, c.y, z)); return r ? r.length : null; }; return { land: f(3.3, -45.8), maze: f(-3.2, -45.8) }; })));
  // 눈싸움장 옆 길로 앞으로 걸어 놀이 마당까지
  await put(A, 3.6, -30, Math.PI); await A.waitForTimeout(300);
  await A.keyboard.down('ArrowUp'); await A.waitForTimeout(8000); await A.keyboard.up('ArrowUp');
  console.log('앞으로 8초 뒤:', await A.evaluate(() => window.__dbg.character.position.toArray().map((v) => +v.toFixed(2))));
  // 놀이 마당 전체
  await put(A, 0.2, -43.6, Math.PI); await A.waitForTimeout(300); await A.evaluate(() => window.__dbg.eye && window.__dbg.eye()); await A.waitForTimeout(1500);
  await A.screenshot({ path: `${out}/pg-yard-phone.png` });
  // 땅따먹기 칸 안 → 시작 단추
  await put(A, 2.6, -46.2, Math.PI); await A.waitForTimeout(1200);
  console.log('혼자 땅 칸 단추:', await A.evaluate(() => [!document.getElementById('pgBtn').hidden, document.getElementById('pgBtn').textContent]));
  await A.screenshot({ path: `${out}/pg-landbtn-phone.png` });
  const B = await open('철수');
  await put(B, 4.0, -46.2, Math.PI); await A.waitForTimeout(4000);
  console.log('둘 다 칸 안 단추:', await A.evaluate(() => document.getElementById('pgBtn').textContent));
  await A.tap('#pgBtn', { force: true }); await A.waitForTimeout(1500);
  console.log('시작 후:', await A.evaluate(() => [window.__pg.land.playing, window.__pg.land.state.phase, document.body.classList.contains('pgame')]), await B.evaluate(() => [window.__pg.land.playing, window.__pg.land.state.phase]));
  await A.screenshot({ path: `${out}/pg-land-count-phone.png` });
  await A.waitForTimeout(3500);
  console.log('B 상태:', await B.evaluate(() => { const p = document.getElementById('landPad'); const r = p.getBoundingClientRect(); return [window.__pg.land.state.phase, p.hidden, p.innerHTML.length, getComputedStyle(p).display, getComputedStyle(p).visibility, r.x|0, r.y|0, r.width|0, r.height|0, document.visibilityState]; }));
  const mash = (p, n) => p.evaluate(async (n) => { for (let i = 0; i < n; i++) { document.getElementById('landBtn').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); await new Promise((r) => setTimeout(r, 90)); } }, n);
  for (let k = 0; k < 2; k++) { await Promise.all([mash(A, 20), mash(B, 7)]); }
  await A.waitForTimeout(800);
  await A.screenshot({ path: `${out}/pg-land-run-phone.png` }); await B.screenshot({ path: `${out}/pg-land-run-b.png` });
  console.log('땅 HUD A:', await A.textContent('#landHud'), '| B:', await B.textContent('#landHud'));
  await A.waitForFunction(() => window.__pg.land.state.phase === 'done', null, { timeout: 120000, polling: 300 });
  await B.waitForFunction(() => window.__pg.land.state.phase === 'done', null, { timeout: 60000, polling: 300 });
  await A.waitForTimeout(800);
  await A.screenshot({ path: `${out}/pg-land-result-phone.png` });
  console.log('결과 A:', await A.textContent('#landRes'), '| B:', await B.textContent('#landRes'));
  await A.evaluate(() => document.getElementById('landOk')?.click()); await B.evaluate(() => document.getElementById('landOk')?.click()); await A.waitForTimeout(800);
  console.log('확인 뒤:', await A.evaluate(() => [window.__pg.land.playing, document.body.classList.contains('pgame')]));
  // 🎱 미로
  await put(A, -3.9, -46.3, Math.PI); await put(B, -2.5, -46.3, Math.PI); await A.waitForTimeout(4000);
  console.log('미로 단추:', await A.evaluate(() => document.getElementById('pgBtn').textContent));
  await A.tap('#pgBtn', { force: true }); await A.waitForTimeout(5000);
  console.log('역할 A:', await A.evaluate(() => [window.__pg.maze.state.phase, JSON.stringify(window.__pg.maze.state.roles)]), '| B 패드:', await B.textContent('#mazePad'));
  const b0 = await A.evaluate(() => ({ ...window.__pg.maze.state.b }));
  // 영희: ⬆ + ⬅ (역할 1|4?) — 각자 오른쪽(➡)/아래(⬇) 누르기: 철수 역할에 맞춰 키 누름
  await B.keyboard.down('ArrowDown'); await B.keyboard.down('ArrowRight'); await A.keyboard.down('ArrowDown'); await A.keyboard.down('ArrowRight');
  await A.waitForTimeout(3000);
  await A.screenshot({ path: `${out}/pg-maze-run-phone.png` }); await B.screenshot({ path: `${out}/pg-maze-run-b.png` });
  await B.keyboard.up('ArrowDown'); await B.keyboard.up('ArrowRight'); await A.keyboard.up('ArrowDown'); await A.keyboard.up('ArrowRight');
  const b1 = await A.evaluate(() => ({ ...window.__pg.maze.state.b })), b1b = await B.evaluate(() => ({ ...window.__pg.maze.state.b }));
  console.log('공 A 처음', b0.x.toFixed(2), b0.z.toFixed(2), '→', b1.x.toFixed(2), b1.z.toFixed(2), '| B 화면 공', b1b.x.toFixed(2), b1b.z.toFixed(2));
  console.log('미로 HUD:', await A.textContent('#mazeHud'));
  // 철수 나가기 → 영희 혼자 4방향
  B.on('dialog', (d) => d.accept()); await B.evaluate(() => document.getElementById('mazeQuit').click()); await A.waitForTimeout(3000);
  console.log('철수 나간 뒤 영희 역할:', await A.textContent('#mazePad'), '| 철수:', await B.evaluate(() => [window.__pg.maze.playing, document.body.classList.contains('pgame')]));
  A.on('dialog', (d) => d.accept()); await A.evaluate(() => document.getElementById('mazeQuit').click()); await A.waitForTimeout(1500);
  console.log('영희 나간 뒤:', await A.evaluate(() => [window.__pg.maze.playing, document.body.classList.contains('pgame'), window.__dbg.character.position.toArray().map((v) => +v.toFixed(2))]));
  await A.screenshot({ path: `${out}/pg-after-phone.png` });
  await b.close();
})();
