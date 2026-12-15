// 최소 스모크 테스트: npm test
// 1) 페이지 로드 시 오류 없음  2) 구버전 저장(mapSel:'ruin', 고글·근접 칸 없음) migrate  3) gz·factory 레이드 시작
const { chromium } = require('playwright');
const path = require('path');
const URL = 'file:///' + path.resolve(__dirname, '..', 'index.html').replace(/\\/g, '/');
const KEY = 'bongswae2d_v1';
let fail = 0;
const ok = (c, msg) => { console.log((c ? 'PASS ' : 'FAIL ') + msg); if (!c) fail++; };

(async () => {
  const b = await chromium.launch();
  const pg = await b.newPage({ viewport: { width: 1600, height: 1000 } });
  const errs = [];
  pg.on('pageerror', e => errs.push(e.message));
  pg.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|peerjs|net::/i.test(m.text())) errs.push(m.text()); });

  await pg.goto(URL); await pg.waitForTimeout(1200);
  ok(errs.length === 0, '페이지 로드 오류 없음' + (errs.length ? ': ' + errs.join(' | ') : ''));

  // 구버전 저장 흉내
  await pg.evaluate(k => { save(); const s = JSON.parse(localStorage.getItem(k)); s.mapSel = 'ruin'; delete s.eq.eye; delete s.eq.melee; localStorage.setItem(k, JSON.stringify(s)); }, KEY);
  errs.length = 0; await pg.reload(); await pg.waitForTimeout(1200);
  const m = await pg.evaluate(() => ({ map: S.mapSel, eye: S.eq.eye === null, melee: !!S.eq.melee, state }));
  ok(errs.length === 0 && m.map === 'gz' && m.eye && m.melee && m.state === 'hideout', `구버전 저장 migrate (${JSON.stringify(m)})` + (errs.length ? ': ' + errs.join(' | ') : ''));

  for (const map of ['gz', 'factory']) {
    errs.length = 0;
    const r = await pg.evaluate(mp => { S.mapSel = mp; startRaid(false); return { state, map: R && R.mapId, W: R && R.W }; }, map);
    await pg.waitForTimeout(1500);
    const alive = await pg.evaluate(() => state === 'raid' && !!R && R.time > 0);
    ok(errs.length === 0 && r.state === 'raid' && r.map === map && alive, `${map} 레이드 시작·진행 (${JSON.stringify(r)})` + (errs.length ? ': ' + errs.join(' | ') : ''));
    if (map === 'factory') {
      const f = await pg.evaluate(() => ({ raiders: R.enemies.filter(e => e.fac === 'raider').length, mod: R.mod && R.mod.id }));
      ok(f.raiders === 0 && f.mod === 'normal', `레이더 보관·변주 꺼짐 (${JSON.stringify(f)})`);
    }
    if (map === 'gz') {
      const hit = await pg.evaluate(() => { const e = R.enemies.find(o => !o.dead); if (!e || !S.eq.melee) return null; e.x = P.x + 22; e.y = P.y; e.z = P.z || 0; P.a = 0; P.meleeT = 0; P.rel = 0; P.heal = null; const h0 = e.hp.head + e.hp.thorax + e.hp.body; meleeAttack(); return h0 - (e.hp.head + e.hp.thorax + e.hp.body) > 0 || e.dead; });
      ok(hit === true && errs.length === 0, '근접 공격 명중' + (errs.length ? ': ' + errs.join(' | ') : ''));
    }
    await pg.reload(); await pg.waitForTimeout(1000);
  }

  await b.close();
  console.log(fail ? `\n${fail}개 실패` : '\n모두 통과');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
