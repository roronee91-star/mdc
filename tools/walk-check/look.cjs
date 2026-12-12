// 꾸미기: 여러 모양을 입혀 앞모습 사진 찍기 + 다른 성도님 화면에도 같은 모양인지 (연습 모드 두 창)
const { chromium, devices } = require('playwright');
(async () => {
  const out = process.argv[2] || '.';
  const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
  const ctx = await b.newContext({ ...devices['Pixel 7'] });
  const mk = async (n, g) => { const p = await ctx.newPage(); p.on('pageerror', (e) => console.log(n, 'PAGEERROR', e.message));
    await p.addInitScript(([n, g]) => { localStorage.setItem('mdc_name', n); localStorage.setItem('mdc_gender', g); localStorage.setItem('mdc_bgm_off', '1'); localStorage.removeItem('mdc_look'); }, [n, g]);
    await p.goto('http://127.0.0.1:8008/index.html?net=local&room=look', { waitUntil: 'domcontentloaded', timeout: 120000 });
    await p.waitForFunction(() => window.__dbg && window.__dbg.furn, null, { timeout: 400000, polling: 2000 }); await p.waitForTimeout(2500); return p; };
  const A = await mk('혜연', 'f');
  await A.evaluate(() => window.__dbg.goTo('step6')); await A.waitForTimeout(4000);
  await A.click('#lookBtn'); await A.waitForTimeout(1200);
  const sets = [
    ['m-suit', { top: 'suit', tc: 2, b: 'pants', bc: 2, h: 'neat', hc: 3, hat: 'none', gl: 'gold', it: 'bible', sh: 'black' }],
    ['f-dress', { top: 'cardigan', tc: 6, b: 'dress', bc: 0, h: 'perm', hc: 4, hat: 'none', gl: 'round', it: 'cross', sh: 'brown' }],
    ['f-pleats', { top: 'knit', tc: 11, b: 'pleats', bc: 1, h: 'bob', hc: 1, hat: 'beret', gl: 'none', it: 'bag', sh: 'sneakers' }],
    ['m-fedora', { top: 'shirt', tc: 8, b: 'pants', bc: 5, h: 'short', hc: 1, hat: 'fedora', gl: 'horn', it: 'scarf', sh: 'brown' }],
    ['f-pony', { top: 'hoodie', tc: 9, b: 'long', bc: 4, h: 'pony', hc: 2, hat: 'beanie', gl: 'sun', it: 'none', sh: 'sneakers' }],
  ];
  for (const [name, L] of sets) {
    await A.evaluate((L) => { Object.entries(L).forEach(([k, v]) => window.__look.set(k, v)); }, L); await A.waitForTimeout(1500);
    await A.screenshot({ path: `${out}/look-${name}.png`, timeout: 120000 });
  }
  await A.click('#lookOk'); await A.waitForTimeout(800);
  const o = await A.evaluate(() => [window.__look.look, localStorage.getItem('mdc_look')]);
  console.log('저장:', JSON.stringify(o));
  const B = await mk('철수', 'm'); await B.evaluate(() => window.__dbg.goTo('step6')); await B.waitForTimeout(6000);
  console.log('B가 본 혜연:', await B.evaluate(() => [...window.__remotes.values()].map((r) => [r.name, r.group.userData.lookKey])));
  console.log('A 자기 모양:', await A.evaluate(() => window.__dbg.character.userData.lookKey));
  await b.close();
})();
// (따로 실행) 원피스 입고 의자에 앉기: node look.cjs <폴더> sit
