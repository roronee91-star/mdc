// 가짜 Supabase Realtime 서버로 휴대폰 두 대 흉내: 서로 보이는지, 다른 층이면 안내가 나오는지, 꾸미기가 남에게도 보이는지
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
  const clients = new Set(); const presence = {}; let pref = 0;
  const send = (ws, arr) => { try { ws.send(JSON.stringify(arr)); } catch (e) {} };
  const hub = async (route) => {
    const c = { ws: route, topics: new Map(), keys: new Set() }; clients.add(c);
    route.onMessage((m) => {
      if (typeof m !== 'string') { const u = new Uint8Array(m); if (u[0] !== 3) return; const L = [u[1], u[2], u[3], u[4], u[5]]; let o = 7; const td = new TextDecoder(); const rd = (n) => { const t = td.decode(u.slice(o, o + n)); o += n; return t; };
        const jr = rd(L[0]), ref = rd(L[1]), topic = rd(L[2]), ev = rd(L[3]); rd(L[4]); const body = JSON.parse(td.decode(u.slice(o)));
        if (ref) send(route, [jr, ref, topic, 'phx_reply', { status: 'ok', response: {} }]);
        clients.forEach((x) => { const j = x.topics.get(topic); if (x !== c && j) send(x.ws, [null, null, topic, 'broadcast', { type: 'broadcast', event: ev, payload: body }]); }); return; }
      const [jr, ref, topic, ev, pl] = JSON.parse(m);
      if (topic === 'phoenix') return send(route, [null, ref, 'phoenix', 'phx_reply', { status: 'ok', response: {} }]);
      if (ev === 'phx_join') { c.topics.set(topic, jr); c.key = pl.config && pl.config.presence && pl.config.presence.key; send(route, [jr, ref, topic, 'phx_reply', { status: 'ok', response: { postgres_changes: [] } }]);
        const st = {}; Object.entries(presence[topic] || {}).forEach(([k, v]) => st[k] = { metas: [v] }); send(route, [jr, null, topic, 'presence_state', st]); return; }
      if (ev === 'presence') { send(route, [jr, ref, topic, 'phx_reply', { status: 'ok', response: {} }]);
        if (pl.event === 'track') { const meta = Object.assign({ phx_ref: 'r' + (++pref) }, pl.payload); presence[topic] = presence[topic] || {}; const old = presence[topic][c.key]; presence[topic][c.key] = meta;
          clients.forEach((o) => { const j = o.topics.get(topic); if (j) send(o.ws, [j, null, topic, 'presence_diff', { joins: { [c.key]: { metas: [meta] } }, leaves: old ? { [c.key]: { metas: [old] } } : {} }]); }); }
        return; }
      if (ev === 'broadcast') { send(route, [jr, ref, topic, 'phx_reply', { status: 'ok', response: {} }]);
        clients.forEach((o) => { const j = o.topics.get(topic); if (o !== c && j) send(o.ws, [j, null, topic, 'broadcast', pl]); }); return; }
      if (ref) send(route, [jr, ref, topic, 'phx_reply', { status: 'ok', response: {} }]);
    });
  };
  const page = async (name, g) => {
    const ctx = await b.newContext({ viewport: { width: 800, height: 600 } }); await ctx.routeWebSocket(/supabase\.co\/realtime/, hub);
    await ctx.route(/supabase\.co\/rest/, (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '[]' }));
    const p = await ctx.newPage(); p.on('pageerror', (e) => console.log(name, 'PAGEERROR', e.message));
    await p.addInitScript(([n, g]) => { localStorage.setItem('mdc_name', n); localStorage.setItem('mdc_gender', g); localStorage.setItem('mdc_bgm_off', '1'); }, [name, g]);
    await p.goto('http://127.0.0.1:8008/index.html', { waitUntil: 'domcontentloaded', timeout: 120000 }); return p;
  };
  const A = await page('혜연', 'f'); const B = await page('철수', 'm');
  await A.waitForFunction(() => window.__dbg && window.__dbg.furn, null, { timeout: 400000, polling: 2000 });
  await B.waitForFunction(() => window.__dbg && window.__dbg.furn, null, { timeout: 400000, polling: 2000 });
  await A.waitForTimeout(8000);
  const st = async (p) => p.evaluate(() => [document.getElementById('onlineCount').textContent, [...window.__remotes.values()].map((r) => [r.name, r.group.visible, r.target && r.target.lv])]);
  console.log('같은 층  A:', JSON.stringify(await st(A)), ' B:', JSON.stringify(await st(B)));
  await A.evaluate(() => { window.__look.open(); window.__look.set('top', 'suit'); window.__look.set('gl', 'gold'); window.__look.set('h', 'perm'); window.__look.close(); }); await A.waitForTimeout(4000);
  console.log('꾸미기 A 자기:', await A.evaluate(() => window.__dbg.character.userData.lookKey), ' B가 본 A:', JSON.stringify(await B.evaluate(() => [...window.__remotes.values()].map((r) => r.group.userData.lookKey))));
  await B.evaluate(() => window.__dbg.goTo('step4')); await A.waitForTimeout(6000);
  await A.waitForTimeout(10000); console.log('B 지하로 A:', JSON.stringify(await st(A)), 'B 자기 층', await B.evaluate(() => window.__dbg.character.position.y));
  await A.click('#onlineCount'); await A.waitForTimeout(800);
  console.log('A 안내:', await A.evaluate(() => [...document.querySelectorAll('#chatLog *, .sys')].map((e) => e.textContent).filter((t) => /함께|혼자|들어오/.test(t)).slice(-3)));
  await b.close();
})();
