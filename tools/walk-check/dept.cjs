// 부서(청년부·학생부·아동부) 나누기 + 📋 선생님 출석부 검사
//  1) 시작 화면에 부서 단추, 부서 안 고르면 안내, 고르면 그 부서 방으로
//  2) 같은 부서끼리만 보임 (연습 모드 BroadcastChannel)
//  3) 출석부: 서버 함수 없음(404) → 이 기기 출석부. 암호 정하기·명단 더하기·출석 체크·날짜 바꾸기·다시 열기·틀린 암호
//  4) 인터넷 끊김이면 이 기기에 몰래 적지 않고 '다시 해 주세요'
const { chromium } = require('playwright');
const out = process.argv[2] || '.';
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  await ctx.route('**/rest/v1/rpc/dept_**', (r) => r.fulfill({ status: 404, contentType: 'application/json', body: '{"code":"PGRST202","message":"Could not find the function"}' }));
  await ctx.route('**/rest/v1/attendance**', (r) => r.fulfill({ status: 404, body: '{}' }));
  const W = (p) => p.waitForFunction(() => window.__dbg && window.__dbg.furn && window.__book && window.mdcNet && window.mdcNet.ready, null, { timeout: 500000, polling: 2000 });
  const mk = async (url, name) => { const p = await ctx.newPage(); p.on('pageerror', (e) => console.log('PAGEERROR', name, e.message));
    await p.addInitScript((n) => { localStorage.setItem('mdc_name', n); localStorage.setItem('mdc_gender', 'f'); localStorage.setItem('mdc_bgm_off', '1'); localStorage.setItem('mdc_device', JSON.stringify('dev-' + n)); }, name);
    await p.goto('http://127.0.0.1:8008/index.html?net=local&' + url, { waitUntil: 'domcontentloaded', timeout: 120000 }); return p; };
  // 시작 화면
  const I = await mk('intro=1', '혜연');
  const A = await mk('intro=0&dept=youth', '청년A');
  const C = await mk('intro=0&dept=student', '학생C');
  await Promise.all([W(I), W(A), W(C)]);
  await I.evaluate(() => localStorage.removeItem('mdc_dept'));
  await I.waitForTimeout(3000);
  console.log('시작 화면 부서 단추:', await I.evaluate(() => [...document.querySelectorAll('.intro-d button')].map((b) => b.textContent)));
  await I.evaluate(() => document.getElementById('introGo').click());
  console.log('부서 안 고르고 들어가기:', await I.evaluate(() => document.getElementById('introWarn').textContent));
  await I.evaluate(() => document.querySelector('.intro-d button[data-d="youth"]').click());
  await I.screenshot({ path: `${out}/dept-intro.png` });
  await I.evaluate(() => document.getElementById('introGo').click());
  await I.waitForTimeout(9000);
  console.log('들어간 뒤 접속 글:', await I.evaluate(() => document.getElementById('onlineCount').textContent), '저장된 부서:', await I.evaluate(() => localStorage.getItem('mdc_dept')));
  await I.waitForTimeout(6000);
  const seen = async (p) => p.evaluate(() => [...window.__remotes.values()].map((r) => r.name).sort().join(','));
  console.log('청년부(혜연)이 보는 사람:', await seen(I), '/ 청년A가 보는 사람:', await seen(A), '/ 학생C가 보는 사람:', await seen(C) || '(아무도 없음)');
  console.log('학생C 접속 글:', await C.evaluate(() => document.getElementById('onlineCount').textContent));
  // 출석부 (서버 함수 없음 → 이 기기)
  await A.evaluate(() => window.__book.open());
  await A.waitForFunction(() => document.getElementById('bookLockMsg').textContent !== '여는 중…', null, { timeout: 30000 });
  console.log('처음 열기 안내:', await A.evaluate(() => document.getElementById('bookLockMsg').innerText.replace(/\n/g, ' / ')));
  await A.screenshot({ path: `${out}/dept-book-setpin.png` });
  await A.fill('#bookPin', '1234'); await A.fill('#bookPin2', '1235'); await A.click('#bookUnlock');
  console.log('두 암호가 다를 때:', await A.evaluate(() => document.getElementById('bookErr').textContent));
  await A.fill('#bookPin2', '1234'); await A.click('#bookUnlock'); await A.waitForTimeout(800);
  await A.fill('#bookName', '김하늘, 이바다, 박소망, 최기쁨, 정사랑'); await A.click('#bookAdd'); await A.waitForTimeout(800);
  await A.click('#bookList button:nth-child(1)'); await A.click('#bookList button:nth-child(3)'); await A.click('#bookList button:nth-child(4)');
  await A.waitForTimeout(1500);
  const st = () => A.evaluate(() => ['bookDayLabel', 'bookN', 'bookTotal', 'bookRate', 'bookSave'].map((i) => document.getElementById(i).textContent).join(' | '));
  console.log('오늘:', await st(), '| 메모:', await A.evaluate(() => document.getElementById('bookNote').innerText));
  await A.screenshot({ path: `${out}/dept-book-today.png` });
  await A.click('#bookPrev'); await A.waitForTimeout(300); await A.click('#bookList button:nth-child(2)'); await A.waitForTimeout(1500);
  console.log('하루 전:', await st());
  await A.evaluate(() => document.querySelectorAll('.bk-more')[0].open = true);
  await A.click('#bookList button:nth-child(2)'); await A.waitForTimeout(300); await A.click('#bookList button:nth-child(2)'); await A.waitForTimeout(1500);  // 껐다 켜기
  console.log('기록 목록:', await A.evaluate(() => [...document.querySelectorAll('#bookHist button')].map((b) => b.innerText.replace(/\n/g, ' ')).join(' ; ')));
  await A.evaluate(() => document.getElementById('bookHist').scrollIntoView());
  await A.screenshot({ path: `${out}/dept-book-hist.png` });
  // 닫고 다시 열기 → 암호 기억, 기록 그대로
  await A.click('#bookClose'); await A.waitForTimeout(800); await A.evaluate(() => window.__book.open()); await A.waitForTimeout(1200);
  console.log('다시 열기:', await A.evaluate(() => [document.getElementById('bookMain').hidden ? '잠김' : '열림', document.getElementById('bookN').textContent, document.getElementById('bookTotal').textContent].join(' ')));
  // 명단 빼기
  A.once('dialog', (d) => d.accept());
  await A.evaluate(() => document.querySelectorAll('.bk-more')[1].open = true);
  await A.click('#bookMems button[data-rm]'); await A.waitForTimeout(800);
  console.log('김하늘 뺀 뒤:', await st());
  // 잠그기 → 틀린 암호 → 맞는 암호
  await A.click('#bookLockBtn'); await A.waitForTimeout(800);
  await A.fill('#bookPin', '9999'); await A.click('#bookUnlock'); await A.waitForTimeout(500);
  console.log('틀린 암호:', await A.evaluate(() => document.getElementById('bookErr').textContent));
  await A.fill('#bookPin', '1234'); await A.click('#bookUnlock'); await A.waitForTimeout(800);
  console.log('맞는 암호:', await A.evaluate(() => document.getElementById('bookMain').hidden ? '잠김' : '열림'), await st());
  // 다른 부서 탭 → 따로
  await A.click('#bookTabs button[data-d="child"]'); await A.waitForTimeout(800);
  console.log('아동부 탭:', await A.evaluate(() => document.getElementById('bookLockMsg').innerText.split('\n')[0]));
  // CSV
  await A.click('#bookTabs button[data-d="youth"]'); await A.waitForTimeout(800);
  const [dl] = await Promise.all([A.waitForEvent('download'), A.click('#bookCsv')]);
  const fs = require('fs'); const fp = `${out}/dept-book.csv`; await dl.saveAs(fp);
  console.log('CSV 이름:', dl.suggestedFilename(), '\n' + fs.readFileSync(fp, 'utf8'));
  // 인터넷 끊김 흉내: 서버 함수가 있다고 가정하고(404 아님) 연결 실패
  const N = await mk('intro=0&dept=child', '선생님');
  await ctx.unroute('**/rest/v1/rpc/dept_**');
  await ctx.route('**/rest/v1/rpc/dept_**', (r) => r.abort('internetdisconnected'));
  await W(N);
  await N.evaluate(() => window.__book.open()); await N.waitForTimeout(1500);
  console.log('인터넷 끊김:', await N.evaluate(() => [document.getElementById('bookLockMsg').innerText, document.getElementById('bookUnlock').textContent, localStorage.getItem('mdc_book_local_child')]));
  await b.close();
})();
