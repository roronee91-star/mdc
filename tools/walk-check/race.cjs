// 🛴 킥보드 경주 '교회로 가는 길': 칸까지 걸어갈 수 있나 → 칸에 들어가면 참가 → 카운트다운 → 달려서 교회 도착 → 결과 창
const { chromium, devices } = require('playwright');
(async () => {
  const out = process.argv[2], phone = process.argv[3] === 'phone';
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await b.newContext(phone ? { ...devices['Pixel 7'] } : { viewport: { width: 1000, height: 680 } });
  const p = await ctx.newPage(); p.on('pageerror', (e) => console.log('PAGEERROR', e.message));
  await p.addInitScript(() => { localStorage.setItem('mdc_name', '혜연'); localStorage.setItem('mdc_gender', 'f'); localStorage.setItem('mdc_bgm_off', '1'); });
  await p.goto('http://127.0.0.1:8008/index.html?net=local&time=day', { waitUntil: 'domcontentloaded', timeout: 120000 });
  await p.waitForFunction(() => window.__dbg && window.__dbg.furn, null, { timeout: 400000, polling: 2000 });
  await p.waitForTimeout(1500);
  const tag = phone ? 'phone' : 'pc';
  const path = await p.evaluate(() => { const c = window.__dbg.character.position; const r = window.__dbg.findPath(c.clone(), c.clone().set(2.2, c.y, -11.5)); return r ? r.length : null; });
  console.log('처음 자리 → 🛴 칸 길찾기 꺾임 수:', path);
  // 칸 바로 앞에서 칸을 바라보는 화면
  await p.evaluate(() => { const c = window.__dbg.character; c.position.set(2.2, 0, -4.5); c.rotation.y = Math.PI; });
  await p.waitForTimeout(300); await p.evaluate(() => window.__dbg.eye && window.__dbg.eye()); await p.waitForTimeout(1500);
  await p.screenshot({ path: `${out}/race-lobby-${tag}.png` });
  await p.evaluate(() => { const c = window.__dbg.character; c.position.set(2.2, 0, -11.5); });
  await p.waitForTimeout(1200);
  console.log('칸 안:', await p.evaluate(() => [window.__race.st, Math.round((window.__race.at - Date.now()) / 1000)]), '|', await p.textContent('#raceHud'));
  await p.screenshot({ path: `${out}/race-wait-${tag}.png` });
  await p.waitForFunction(() => window.__race.st === 'count', null, { timeout: 30000, polling: 100 });
  await p.waitForTimeout(800);
  await p.screenshot({ path: `${out}/race-count-${tag}.png` });
  console.log('카운트:', await p.textContent('#raceBig'), '| 차 보임:', await p.evaluate(() => { let n = 0; window.__dbg.scene.traverse((o) => { if (o.name === 'MOVING_CAR' && o.visible) n++; }); return n; }));
  await p.waitForFunction(() => window.__race.st === 'run', null, { timeout: 8000, polling: 100 });
  const t0 = Date.now(); let shot = 0, hits = [], jumped = 0, rampShot = false;
  while (Date.now() - t0 < 120000) {
    const r = await p.evaluate(() => ({ st: window.__race.st, s: +window.__race.s.toFixed(1), lat: +window.__race.lat.toFixed(2), v: +window.__race.v.toFixed(1), stun: window.__race.stun > 0, big: document.getElementById('raceItem').hidden ? '' : document.getElementById('raceItem').textContent, coins: window.__race.coins, hits: window.__race.hits, ramp: +window.__race.rampY.toFixed(2) }));
    if (r.st !== 'run') break;
    if (r.big && !hits.includes(r.big)) hits.push(r.big);
    // 왼쪽·오른쪽 번갈아 조종, 가끔 점프
    const k = Math.floor((Date.now() - t0) / 1500) % 3;
    if (phone) { await p.evaluate((k) => { window.__race.btn = k === 0 ? 1 : k === 1 ? -1 : 0; }, k); }
    else { await p.keyboard.up('ArrowLeft'); await p.keyboard.up('ArrowRight'); if (k === 0) await p.keyboard.down('ArrowRight'); if (k === 1) await p.keyboard.down('ArrowLeft'); }
    if (Math.random() < 0.15) { if (phone) await p.tap('#raceJump'); else await p.keyboard.press('Space'); jumped++; }
    if (r.ramp > 0.2 && !rampShot) { rampShot = true; await p.screenshot({ path: `${out}/race-ramp-${tag}.png` }); }
    if ((shot === 0 && r.s > 30) || (shot === 1 && r.s > 120) || (shot === 2 && r.s > 238)) { await p.screenshot({ path: `${out}/race-run${shot + 1}-${tag}.png` }); console.log('  찍음', shot + 1, JSON.stringify(r)); shot++; }
    await p.waitForTimeout(250);
  }
  if (!phone) { await p.keyboard.up('ArrowLeft'); await p.keyboard.up('ArrowRight'); }
  console.log('달리는 중 뜬 글:', hits.join(' / '), '| 점프', jumped, '번', '| 금화·부딪힘', await p.evaluate(() => [window.__race.coins, window.__race.hits]));
  await p.waitForTimeout(1200);
  console.log('끝:', await p.evaluate(() => [window.__race.st, window.__race.myMs, window.__race.dnf, window.__dbg.character.position.toArray().map((v) => +v.toFixed(2))]), '|', (await p.textContent('#raceRes')).replace(/\s+/g, ' ').trim());
  console.log('차 다시 보임:', await p.evaluate(() => { let n = 0; window.__dbg.scene.traverse((o) => { if (o.name === 'MOVING_CAR' && o.visible) n++; }); return n; }), '| body:', await p.evaluate(() => document.body.className));
  await p.screenshot({ path: `${out}/race-result-${tag}.png` });
  await p.click('#raceClose'); await p.waitForTimeout(1500);
  await p.screenshot({ path: `${out}/race-after-${tag}.png` });
  // 그만하기 확인: 다시 칸에 들어가 출발 → 바로 그만
  if (!phone) {
    await p.evaluate(() => { const c = window.__dbg.character; c.position.set(2.2, 0, -11.5); }); await p.waitForTimeout(800);
    await p.waitForFunction(() => window.__race.st === 'run', null, { timeout: 30000, polling: 100 }); await p.waitForTimeout(1500);
    await p.click('#raceQuit'); await p.waitForTimeout(1500);
    console.log('그만하기 뒤:', await p.evaluate(() => [window.__race.st, window.__race.needExit, window.__dbg.character.position.toArray().map((v) => +v.toFixed(2)), document.body.className]));
  }
  await b.close();
})();
