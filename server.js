'use strict';
// 봉쇄구역 2D 전용 멀티플레이 서버 (Node.js 내장 모듈 전용 · 외부 패키지 불필요)
// 실행: node server.js  (기본 포트 8080, 변경: PORT=3000 node server.js)
// 브라우저에서 http://localhost:8080 접속 또는 index.html 멀티플레이 → 전용 서버 연결

const http = require('http');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const PORT = parseInt(process.env.PORT, 10) || 8080;
const INDEX_PATH = path.join(__dirname, 'index.html');

// ==================== RFC 6455 WebSocket (순수 Node.js) ====================
const WS_GUID = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11';

function wsEncode(payload, opcode = 1) {
  const data = Buffer.isBuffer(payload) ? payload : Buffer.from(String(payload), 'utf8');
  const len = data.length;
  let hdr;
  if (len < 126) {
    hdr = Buffer.alloc(2);
    hdr[0] = 0x80 | opcode;
    hdr[1] = len;
  } else if (len < 65536) {
    hdr = Buffer.alloc(4);
    hdr[0] = 0x80 | opcode;
    hdr[1] = 126;
    hdr.writeUInt16BE(len, 2);
  } else {
    hdr = Buffer.alloc(10);
    hdr[0] = 0x80 | opcode;
    hdr[1] = 127;
    hdr.writeUInt32BE(0, 2);
    hdr.writeUInt32BE(len, 6);
  }
  return Buffer.concat([hdr, data]);
}

function attachWS(socket, onMsg, onClose) {
  let buf = Buffer.alloc(0);
  let frag = null;
  let closed = false;
  const conn = {
    open: true,
    send(obj) {
      if (!conn.open || socket.destroyed) return;
      try { socket.write(wsEncode(JSON.stringify(obj), 1)); } catch (_) {}
    },
    close() {
      if (closed) return;
      closed = true;
      conn.open = false;
      try { socket.write(wsEncode(Buffer.alloc(0), 8)); } catch (_) {}
      try { socket.end(); } catch (_) {}
    }
  };
  const die = () => {
    if (closed) return;
    closed = true;
    conn.open = false;
    onClose();
  };
  socket.on('data', chunk => {
    buf = Buffer.concat([buf, chunk]);
    while (buf.length >= 2) {
      const b0 = buf[0], b1 = buf[1];
      const fin = (b0 & 0x80) !== 0;
      const op = b0 & 0x0f;
      const masked = (b1 & 0x80) !== 0;
      let len = b1 & 0x7f;
      let off = 2;
      if (len === 126) {
        if (buf.length < 4) break;
        len = buf.readUInt16BE(2);
        off = 4;
      } else if (len === 127) {
        if (buf.length < 10) break;
        len = buf.readUInt32BE(6);
        off = 10;
      }
      if (len > 4 * 1024 * 1024) { conn.close(); return; }
      const total = off + (masked ? 4 : 0) + len;
      if (buf.length < total) break;
      let data = Buffer.allocUnsafe(len);
      if (masked) {
        const mask = buf.subarray(off, off + 4);
        const src = buf.subarray(off + 4, total);
        for (let i = 0; i < len; i++) data[i] = src[i] ^ mask[i & 3];
      } else {
        buf.copy(data, 0, off, total);
      }
      buf = buf.subarray(total);
      if (op === 8) { die(); try { socket.end(); } catch (_) {} return; }
      if (op === 9) { try { socket.write(wsEncode(data, 10)); } catch (_) {} continue; }
      if (op === 10) continue;
      if (op === 1 || op === 0) {
        frag = op === 1 ? data : (frag ? Buffer.concat([frag, data]) : data);
        if (fin && frag) {
          const str = frag.toString('utf8');
          frag = null;
          try { onMsg(JSON.parse(str)); } catch (_) {}
        }
      }
    }
  });
  socket.on('close', die);
  socket.on('error', die);
  return conn;
}

// ==================== 유틸 · 게임 데이터 (index.html 동기화) ====================
const T = 40;
const PI = Math.PI;
const hyp = Math.hypot;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const rnd = (a, b) => a + Math.random() * (b - a);
const ri = (a, b) => Math.floor(rnd(a, b + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const wsel = t => { let s = 0; for (const x of t) s += x[1]; let r = Math.random() * s; for (const x of t) { if ((r -= x[1]) <= 0) return x; } return t[t.length - 1]; };
const angD = (a, b) => { let d = b - a; while (d > PI) d -= 2 * PI; while (d < -PI) d += 2 * PI; return d; };
const turn = (a, b, m) => a + clamp(angD(a, b), -m, m);

function withSeed(sd, f) {
  if (sd == null) return f();
  const o = Math.random;
  let a = sd >>> 0;
  Math.random = () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
  try { return f(); } finally { Math.random = o; }
}

const DB = {
  // 무기
  pm: { n: '마카로프 PM', c: 'wpn', cal: '9x18', mag: 8, rpm: 420, auto: 0, spr: 3.5, rl: 1.6, vel: 1100, fam: 'pm', std: 'm_pm', ms: ['muzzle', 'tac'] },
  glock: { n: '글록 17', c: 'wpn', cal: '9x19', mag: 17, rpm: 480, auto: 0, spr: 3, rl: 1.7, vel: 1150, fam: 'g', std: 'm_g17', ext: 'm_g33', ms: ['muzzle', 'sight', 'tac'], sl: ['dot', 'holo', 'dot2', 'kobra'] },
  p226: { n: 'P226R 권총', c: 'wpn', cal: '9x19', mag: 15, rpm: 500, auto: 0, spr: 2.7, rl: 1.6, vel: 1200, fam: 'p226', std: 'm_p226', ext: 'm_p226x', ms: ['muzzle', 'sight', 'tac'], sl: ['dot', 'holo', 'dot2', 'kobra'] },
  aps: { n: '스테치킨 APS 자동권총', c: 'wpn', cal: '9x18', mag: 20, rpm: 750, auto: 1, spr: 4, rl: 1.9, vel: 1100, fam: 'aps', std: 'm_aps', ms: ['muzzle', 'tac'] },
  toz: { n: 'MP-133 산탄총', c: 'wpn', cal: '12g', mag: 6, rpm: 75, auto: 0, spr: 6, rl: 3, vel: 950, pel: 8, int: 1, ms: ['sight', 'tac'], sl: ['dot', 'holo', 'dot2', 'kobra'] },
  saiga: { n: '사이가-12 반자동 산탄총', c: 'wpn', cal: '12g', mag: 5, rpm: 240, auto: 0, spr: 5.5, rl: 2.6, vel: 950, pel: 8, int: 1, ms: ['muzzle', 'sight', 'tac', 'stock'], sl: ['dot', 'holo', 'dot2', 'kobra'] },
  mp5: { n: 'MP5 기관단총', c: 'wpn', cal: '9x19', mag: 30, rpm: 800, auto: 1, spr: 3.2, rl: 2.3, vel: 1250, fam: 'mp5', std: 'm_mp5', ext: 'm_mp5x', ms: ['muzzle', 'sight', 'grip', 'tac', 'stock'] },
  pp19: { n: 'PP-19-01 비탸지', c: 'wpn', cal: '9x19', mag: 30, rpm: 700, auto: 1, spr: 3, rl: 2.3, vel: 1250, fam: 'pp19', std: 'm_pp19', ext: 'm_pp19x', ms: ['muzzle', 'sight', 'grip', 'tac', 'stock'] },
  aks74u: { n: 'AKS-74U', c: 'wpn', cal: '5.45', mag: 30, rpm: 700, auto: 1, spr: 3, rl: 2.4, vel: 1450, fam: 'ak', std: 'm_ak', ext: 'm_ak60', ms: ['muzzle', 'sight', 'tac', 'stock'] },
  ak: { n: 'AK-74N', c: 'wpn', cal: '5.45', mag: 30, rpm: 650, auto: 1, spr: 2.4, rl: 2.6, vel: 1750, fam: 'ak', std: 'm_ak', ext: 'm_ak60', ms: ['muzzle', 'sight', 'grip', 'tac', 'stock'] },
  rpk: { n: 'RPK-16 경기관총', c: 'wpn', cal: '5.45', mag: 30, rpm: 700, auto: 1, spr: 2.6, rl: 3.2, vel: 1800, fam: 'ak', std: 'm_ak60', ext: 'm_ak60', ms: ['muzzle', 'sight', 'grip', 'tac', 'stock'] },
  adar: { n: 'ADAR 2-15 반자동 소총', c: 'wpn', cal: '5.56', mag: 30, rpm: 450, auto: 0, spr: 2, rl: 2.5, vel: 1800, fam: 'm4', std: 'm_m4', ext: 'm_m4x', ms: ['muzzle', 'sight', 'grip', 'tac'] },
  m4: { n: 'M4A1', c: 'wpn', cal: '5.56', mag: 30, rpm: 800, auto: 1, spr: 1.9, rl: 2.4, vel: 1850, fam: 'm4', std: 'm_m4', ext: 'm_m4x', ms: ['muzzle', 'sight', 'grip', 'tac', 'stock'] },
  mosin: { n: '모신나강 소총', c: 'wpn', cal: '7.62R', mag: 5, rpm: 45, auto: 0, spr: .5, rl: 3.6, vel: 2100, int: 1, ms: ['muzzle', 'sight'] },
  sv98: { n: 'SV-98 볼트액션 저격소총', c: 'wpn', cal: '7.62R', mag: 10, rpm: 48, auto: 0, spr: .35, rl: 3, vel: 2200, fam: 'sv98', std: 'm_sv98', ms: ['muzzle', 'sight'] },
  svd: { n: 'SVD 저격소총', c: 'wpn', cal: '7.62R', mag: 10, rpm: 220, auto: 0, spr: .8, rl: 2.8, vel: 2100, fam: 'svd', std: 'm_svd', ext: 'm_svdx', ms: ['muzzle', 'sight', 'tac', 'stock'] },
  // 탄창
  m_pm: { c: 'mag', cap: 8 }, m_g17: { c: 'mag', cap: 17 }, m_g33: { c: 'mag', cap: 33 },
  m_mp5: { c: 'mag', cap: 30 }, m_mp5x: { c: 'mag', cap: 50 }, m_ak: { c: 'mag', cap: 30 }, m_ak60: { c: 'mag', cap: 60 },
  m_m4: { c: 'mag', cap: 30 }, m_m4x: { c: 'mag', cap: 60 }, m_svd: { c: 'mag', cap: 10 }, m_svdx: { c: 'mag', cap: 20 },
  m_p226: { c: 'mag', cap: 15 }, m_p226x: { c: 'mag', cap: 20 }, m_pp19: { c: 'mag', cap: 30 }, m_pp19x: { c: 'mag', cap: 40 },
  m_sv98: { c: 'mag', cap: 10 }, m_aps: { c: 'mag', cap: 20 },
  // 탄약
  a918: { c: 'ammo', dmg: 50, pen: 12 }, a918bp: { c: 'ammo', dmg: 44, pen: 28 }, a918sp7: { c: 'ammo', dmg: 77, pen: 2 },
  a919: { c: 'ammo', dmg: 54, pen: 20 }, a919ap: { c: 'ammo', dmg: 52, pen: 30 }, a919rip: { c: 'ammo', dmg: 102, pen: 2 },
  a12: { c: 'ammo', dmg: 36, pen: 2 }, a12s: { c: 'ammo', dmg: 140, pen: 24, slug: 1 }, a12f: { c: 'ammo', dmg: 28, pen: 31 },
  a12mag: { c: 'ammo', dmg: 50, pen: 3 }, a12ap: { c: 'ammo', dmg: 164, pen: 37, slug: 1 },
  a545: { c: 'ammo', dmg: 50, pen: 28 }, a545bp: { c: 'ammo', dmg: 48, pen: 42 }, a545t: { c: 'ammo', dmg: 54, pen: 24 },
  a545sp: { c: 'ammo', dmg: 67, pen: 15 }, a545igo: { c: 'ammo', dmg: 37, pen: 62 },
  a556: { c: 'ammo', dmg: 54, pen: 31 }, a556ap: { c: 'ammo', dmg: 42, pen: 53 }, a556hp: { c: 'ammo', dmg: 79, pen: 7 }, a556m856: { c: 'ammo', dmg: 52, pen: 38 },
  a762: { c: 'ammo', dmg: 81, pen: 42 }, a762bs: { c: 'ammo', dmg: 72, pen: 70 }, a762snb: { c: 'ammo', dmg: 75, pen: 62 },
  a762ps: { c: 'ammo', dmg: 80, pen: 52 }, a762t: { c: 'ammo', dmg: 82, pen: 41 },
  // 방어구 · 헬멧 · 방탄판
  helm1: { c: 'armor', cls: 3, dur: 30 }, helm2: { c: 'armor', cls: 4, dur: 45 },
  kiver: { c: 'armor', cls: 3, dur: 36 }, ulach: { c: 'armor', cls: 4, dur: 52 },
  fast: { c: 'armor', cls: 4, dur: 50 }, altyn: { c: 'armor', cls: 5, dur: 60 }, nvg_helm: { c: 'armor', cls: 4, dur: 42 },
  paca: { c: 'armor', cls: 2, dur: 40 }, a6b2: { c: 'armor', cls: 2, dur: 32 }, zhuk: { c: 'armor', cls: 3, dur: 45 },
  kirasa: { c: 'armor', cls: 3, dur: 55 }, b23: { c: 'armor', cls: 4, dur: 50 }, a6b3: { c: 'armor', cls: 4, dur: 52 },
  a6b13: { c: 'armor', cls: 4, dur: 60 }, gzhel: { c: 'armor', cls: 5, dur: 70 }, korund: { c: 'armor', cls: 5, dur: 75 }, redut: { c: 'armor', cls: 5, dur: 80 },
  slick: { c: 'armor', cls: 0, dur: 1, ps: ['front', 'back'], dpl: 'pl_sapi' },
  jpc: { c: 'armor', cls: 0, dur: 1, ps: ['front', 'back'], dpl: 'pl_pe' },
  avs: { c: 'armor', cls: 2, dur: 40, ps: ['front', 'back'], dpl: 'pl_cer' },
  tv110: { c: 'armor', cls: 0, dur: 1, ps: ['front', 'back'], dpl: 'pl_steel' },
  thor: { c: 'armor', cls: 4, dur: 70, ps: ['front', 'back'], dpl: 'pl_esapi' },
  cpc: { c: 'armor', cls: 3, dur: 45, ps: ['front', 'back'], dpl: 'pl_ar500' },
  pl_steel: { c: 'plate', cls: 4, dur: 50 }, pl_ar500: { c: 'plate', cls: 4, dur: 64 },
  pl_pe: { c: 'plate', cls: 4, dur: 58 }, pl_cer: { c: 'plate', cls: 5, dur: 44 },
  pl_sapi: { c: 'plate', cls: 5, dur: 56 }, pl_uhmw: { c: 'plate', cls: 5, dur: 50 }, pl_esapi: { c: 'plate', cls: 6, dur: 60 },
  // 부착물 (AI 키트용)
  dot: { c: 'mod', mt: 'sight' }, s2: { c: 'mod', mt: 'sight' }, comp: { c: 'mod', mt: 'muzzle' },
  sup: { c: 'mod', mt: 'muzzle' }, grip: { c: 'mod', mt: 'grip' }, laser: { c: 'mod', mt: 'tac' },
  // 투척물
  f1: { c: 'nade', nt: 'frag', fuse: 2.6, rad: 190, dmg: 190 },
  flashg: { c: 'nade', nt: 'flash', fuse: 1.9, rad: 230 },
  smokeg: { c: 'nade', nt: 'smoke', fuse: 2.0, rad: 155, dur: 14 }
};

const CAL_AMMO = { '9x18': 'a918', '9x19': 'a919', '12g': 'a12', '5.45': 'a545', '5.56': 'a556', '7.62R': 'a762' };
const CAL_AP = { '9x18': 'a918', '9x19': 'a919ap', '12g': 'a12s', '5.45': 'a545bp', '5.56': 'a556', '7.62R': 'a762' };
const MAPCFG = {
  gz: { n: '그라운드 제로', scav: 7, raider: 0, pmc: [2], limit: 25 * 60, easy: 1 },
  ruin: { n: '폐허 도시', scav: 11, raider: 1, pmc: [2, 2], limit: 18 * 60, easy: 0 }
};
const SCAV_BODY = ['#3a4f7a', '#5a4a36', '#555a5e', '#6a2e2e', '#4a5a3a', '#2e2e34'];
const PMC_BODY = [['#6b5e44', '#3a3a30', '#e0b030'], ['#3f4a30', '#2a3020', '#4a9ad8'], ['#4a4f58', '#24272c', '#d85040']];

function mk(k) {
  const d = DB[k], it = { k };
  if (d.c === 'wpn') { it.mag = 0; it.at = null; it.mods = {}; if (!d.int) it.mg = d.std; }
  if (d.c === 'armor') { it.dur = d.dur; if (d.ps) it.pl = { front: null, back: null }; }
  if (d.c === 'plate') it.dur = d.dur;
  return it;
}
const armP = k => { const a = mk(k), d = DB[k]; if (d.ps && d.dpl) for (const sl of d.ps) a.pl[sl] = mk(d.dpl); return a; };
const magCap = w => { const d = DB[w.k]; return d.int ? d.mag : (w.mg && DB[w.mg] ? DB[w.mg].cap : 0); };
function compat(w, m) {
  const d = DB[w.k], md = DB[m.k];
  return md && md.c === 'mod' && !!d.ms && d.ms.includes(md.mt) && (!d.sl || md.mt !== 'sight' || d.sl.includes(m.k));
}
function scavLook() {
  const h = pick(['ushanka', 'beanie', 'beanie', null, null]);
  return {
    body: pick(SCAV_BODY), hat: h,
    hatc: h === 'beanie' ? pick(['#2a2a2a', '#5a2020', '#2a3a5a', '#4a4a2a']) : null,
    stripe: Math.random() < .4 ? '#d8d8d0' : null,
    hair: pick(['#3a2a1a', '#1e1a16', '#6a5030'])
  };
}

const ET = {
  scav: {
    n: '스캐브', fac: 'scav', hp: { head: 35, thorax: 85, body: 330 }, spr: 12, react: [1.1, 1.7], sight: 560, turn: 2.6,
    kit() {
      const k = wsel([['pm', 2], ['toz', 3], ['mosin', 2], ['mp5', 1], ['ak', 1.2]])[0], w = mk(k);
      w.at = CAL_AMMO[DB[k].cal]; w.mag = magCap(w);
      return { w, arm: Math.random() < .3 ? mk(wsel([['paca', 3], ['a6b2', 2], ['zhuk', .5]])[0]) : null, helm: Math.random() < .2 ? mk('helm1') : null, bag: Math.random() < .3 ? 'bag1' : null, rolls: ri(1, 3), rich: 0 };
    }
  },
  raider: {
    n: '레이더', fac: 'raider', hp: { head: 35, thorax: 85, body: 380 }, spr: 6.5, react: [.6, .95], sight: 720, turn: 4,
    kit() {
      const k = wsel([['ak', 3], ['m4', 2], ['svd', .6], ['mp5', 1]])[0], w = mk(k);
      w.at = CAL_AP[DB[k].cal]; if (DB[k].ext && Math.random() < .3) w.mg = DB[k].ext;
      for (const mk_ of ['dot', 's2', 'comp', 'sup', 'grip', 'laser'].sort(() => Math.random() - .5).slice(0, ri(1, 2))) {
        const m = mk(mk_); if (compat(w, m) && !w.mods[DB[mk_].mt]) w.mods[DB[mk_].mt] = m;
      }
      w.mag = magCap(w);
      return { w, arm: armP(wsel([['b23', 4], ['gzhel', 1.5], ['a6b13', 1.2], ['tv110', .6], ['jpc', .4]])[0]), helm: Math.random() < .7 ? mk('helm2') : mk('helm1'), bag: Math.random() < .5 ? 'bag2' : null, rolls: ri(2, 4), rich: 1 };
    }
  },
  pmc: {
    n: 'PMC', fac: 'pmc', hp: { head: 35, thorax: 85, body: 380 }, spr: 5.5, react: [.5, .85], sight: 800, turn: 5,
    kit() {
      const k = wsel([['m4', 3], ['ak', 3], ['mp5', 1.5], ['svd', .6]])[0], w = mk(k);
      w.at = Math.random() < .35 ? CAL_AP[DB[k].cal] : CAL_AMMO[DB[k].cal];
      if (DB[k].ext && Math.random() < .35) w.mg = DB[k].ext;
      for (const mk_ of ['dot', 's2', 'comp', 'sup', 'grip', 'laser'].sort(() => Math.random() - .5).slice(0, ri(1, 3))) {
        const m = mk(mk_); if (compat(w, m) && !w.mods[DB[mk_].mt]) w.mods[DB[mk_].mt] = m;
      }
      w.mag = magCap(w);
      return { w, arm: armP(wsel([['b23', 3], ['gzhel', 1.5], ['a6b13', 1], ['korund', .4], ['avs', .6], ['jpc', .5], ['tv110', .5], ['slick', .4]])[0]), helm: mk(Math.random() < .75 ? 'helm2' : 'helm1'), bag: Math.random() < .75 ? (Math.random() < .4 ? 'bag3' : 'bag2') : null, rolls: ri(2, 4), rich: 1 };
    }
  }
};

// ==================== 맵 생성 (index.html과 동일한 시드 지형) ====================
const solidM = v => v === 1 || v === 4 || v === 5 || v === 6 || v === 7;
const opq = v => v === 1 || v === 6 || v === 7;

function genMap(R) {
  const W = 84, H = 84, m = new Uint8Array(W * H);
  R.W = W; R.H = H; R.map = m; R.rooms = [];
  const id = (x, y) => y * W + x;
  const rv = [ri(18, 30), ri(50, 62)], rh = [ri(18, 30), ri(50, 62)];
  for (const v of rv) for (let y = 0; y < H; y++) for (let d = 0; d < 3; d++) m[id(v + d, y)] = 3;
  for (const h of rh) for (let x = 0; x < W; x++) for (let d = 0; d < 3; d++) m[id(x, h + d)] = 3;
  const split = (x, y, w, h) => {
    if (w >= 10 && (w >= h || h < 10)) {
      const sx = x + ri(4, w - 5);
      for (let yy = y; yy < y + h; yy++) m[id(sx, yy)] = 1;
      const gy = y + ri(0, h - 2); m[id(sx, gy)] = 2; m[id(sx, gy + 1)] = 2;
      split(x, y, sx - x, h); split(sx + 1, y, x + w - sx - 1, h);
    } else if (h >= 10) {
      const sy = y + ri(4, h - 5);
      for (let xx = x; xx < x + w; xx++) m[id(xx, sy)] = 1;
      const gx = x + ri(0, w - 2); m[id(gx, sy)] = 2; m[id(gx + 1, sy)] = 2;
      split(x, y, w, sy - y); split(x, sy + 1, w, y + h - sy - 1);
    } else R.rooms.push({ x, y, w, h });
  };
  let nb = 0;
  for (let t = 0; t < 500 && nb < 15; t++) {
    const bw = ri(8, 15), bh = ri(7, 13), bx = ri(4, W - bw - 5), by = ri(4, H - bh - 5);
    let ok = true;
    for (let y = by - 2; y < by + bh + 2 && ok; y++) for (let x = bx - 2; x < bx + bw + 2; x++) { if (m[id(x, y)] !== 0) { ok = false; break; } }
    if (!ok) continue;
    nb++;
    for (let y = by; y < by + bh; y++) for (let x = bx; x < bx + bw; x++) m[id(x, y)] = (x === bx || y === by || x === bx + bw - 1 || y === by + bh - 1) ? 1 : 2;
    split(bx + 1, by + 1, bw - 2, bh - 2);
    const sides = [0, 1, 2, 3].sort(() => Math.random() - .5).slice(0, ri(2, 3));
    for (const s of sides) {
      if (s < 2) { const dx = bx + ri(2, bw - 4), yy = s ? by + bh - 1 : by, yi = s ? yy - 1 : yy + 1; for (const x of [dx, dx + 1]) { m[id(x, yy)] = 2; m[id(x, yi)] = 2; } }
      else { const dy = by + ri(2, bh - 4), xx = s === 3 ? bx + bw - 1 : bx, xi = s === 3 ? xx - 1 : xx + 1; for (const y of [dy, dy + 1]) { m[id(xx, y)] = 2; m[id(xi, y)] = 2; } }
    }
  }
  const free = (x, y, w, h, v) => { for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) if (xx < 2 || yy < 2 || xx >= W - 2 || yy >= H - 2 || m[id(xx, yy)] !== v) return false; return true; };
  for (let i = 0; i < 90; i++) { const x = ri(2, W - 3), y = ri(2, H - 3); if (free(x - 1, y - 1, 3, 3, 0)) m[id(x, y)] = 5; }
  for (let i = 0; i < 14; i++) { const x = ri(2, W - 4), y = ri(2, H - 4); if (free(x - 1, y - 1, 4, 4, 0)) { for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) m[id(x + a, y + b)] = 4; } }
  for (let i = 0; i < 12; i++) { const vert = Math.random() < .5, L = ri(3, 6), x = ri(3, W - 10), y = ri(3, H - 10); if (free(x - 1, y - 1, vert ? 3 : L + 2, vert ? L + 2 : 3, 0)) for (let k = 0; k < L; k++) m[id(x + (vert ? 0 : k), y + (vert ? k : 0))] = 1; }
  for (let i = 0; i < 10; i++) {
    if (Math.random() < .5) { const v = pick(rv), y = ri(4, H - 8), o = ri(0, 1); if (free(v + o, y, 2, 3, 3)) for (let a = 0; a < 2; a++) for (let b = 0; b < 3; b++) m[id(v + o + a, y + b)] = 4; }
    else { const h = pick(rh), x = ri(4, W - 8), o = ri(0, 1); if (free(x, h + o, 3, 2, 3)) for (let a = 0; a < 3; a++) for (let b = 0; b < 2; b++) m[id(x + a, h + o + b)] = 4; }
  }
  for (let x = 0; x < W; x++) { m[id(x, 0)] = 1; m[id(x, H - 1)] = 1; }
  for (let y = 0; y < H; y++) { m[id(0, y)] = 1; m[id(W - 1, y)] = 1; }
  const cand = [
    { n: '북쪽 철도 다리', x: ri(12, W - 12), y: 3 }, { n: '남쪽 부두', x: ri(12, W - 12), y: H - 4 },
    { n: '서쪽 검문소', x: 3, y: ri(12, H - 12) }, { n: '동쪽 하수구', x: W - 4, y: ri(12, H - 12) },
    { n: '북서 스캐브 벙커', x: 4, y: 4 }, { n: '남동 구조 헬기', x: W - 5, y: H - 5 },
    { n: '북동 터널', x: W - 5, y: 4 }, { n: '남서 차량 출구', x: 4, y: H - 5 }
  ];
  for (const c of cand) {
    for (let y = c.y - 2; y <= c.y + 2; y++) for (let x = c.x - 2; x <= c.x + 2; x++) if (x > 0 && y > 0 && x < W - 1 && y < H - 1) m[id(x, y)] = 0;
    c.px = (c.x + .5) * T; c.py = (c.y + .5) * T;
  }
  const sp = pick(cand);
  const others = cand.filter(c => c !== sp).sort((a, b) => hyp(b.x - sp.x, b.y - sp.y) - hyp(a.x - sp.x, a.y - sp.y));
  R.exts = [others[0], others[ri(1, 3)]];
  if (Math.random() < .4) R.exts.push(others[ri(4, others.length - 1)]);
  const ix = sp.x < W / 2 ? 3 : -3, iy = sp.y < H / 2 ? 3 : -3;
  R.spawn = { x: (sp.x + (sp.x < 8 || sp.x > W - 9 ? ix : 0) + .5) * T, y: (sp.y + (sp.y < 8 || sp.y > H - 9 ? iy : 0) + .5) * T };
}

function genGZ(R) {
  const W = 70, H = 92, m = new Uint8Array(W * H).fill(6);
  R.W = W; R.H = H; R.map = m; R.rooms = [];
  const id = (x, y) => y * W + x;
  const F = (x, y, w, h, v) => { for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) if (xx > 0 && yy > 0 && xx < W - 1 && yy < H - 1) m[id(xx, yy)] = v; };
  for (const r of [[8, 2, 48, 5], [29, 2, 7, 40], [31, 40, 7, 49], [2, 14, 5, 60], [6, 14, 23, 3], [6, 34, 23, 4], [6, 52, 25, 4], [6, 70, 25, 4], [37, 52, 30, 4], [37, 66, 24, 3], [24, 88, 42, 3], [56, 12, 4, 40], [61, 56, 5, 35], [36, 6, 24, 6], [36, 24, 2, 3], [36, 44, 2, 3]]) F(...r, 3);
  F(38, 12, 18, 39, 0); F(38, 30, 18, 2, 3); F(46, 12, 2, 39, 3); F(45, 29, 4, 4, 3);
  for (const [a, b] of [[46, 30], [47, 30], [46, 31], [47, 31]]) m[id(a, b)] = 4;
  for (let i = 0; i < 60; i++) {
    const x = ri(39, 54), y = ri(13, 49);
    if (m[id(x, y)] === 0 && [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1]].every(([a, b]) => m[id(x + a, y + b)] === 0 || m[id(x + a, y + b)] === 3)) m[id(x, y)] = 5;
  }
  const split = (x, y, w, h) => {
    if (w >= 10 && (w >= h || h < 10)) {
      const sx = x + ri(4, w - 5);
      for (let yy = y; yy < y + h; yy++) m[id(sx, yy)] = 1;
      const gy = y + ri(0, h - 2); m[id(sx, gy)] = 2; m[id(sx, gy + 1)] = 2;
      split(x, y, sx - x, h); split(sx + 1, y, x + w - sx - 1, h);
    } else if (h >= 10) {
      const sy = y + ri(4, h - 5);
      for (let xx = x; xx < x + w; xx++) m[id(xx, sy)] = 1;
      const gx = x + ri(0, w - 2); m[id(gx, sy)] = 2; m[id(gx + 1, sy)] = 2;
      split(x, y, w, sy - y); split(x, sy + 1, w, y + h - sy - 1);
    } else R.rooms.push({ x, y, w, h });
  };
  const open = v => v === 0 || v === 3;
  const bld = (bx, by, bw, bh, cars) => {
    for (let y = by; y < by + bh; y++) for (let x = bx; x < bx + bw; x++) m[id(x, y)] = (x === bx || y === by || x === bx + bw - 1 || y === by + bh - 1) ? 1 : 2;
    if (cars) {
      R.rooms.push({ x: bx + 1, y: by + 1, w: bw - 2, h: bh - 2 });
      for (let y = by + 2; y < by + bh - 3; y += 4) for (const x of [bx + 2, bx + bw - 5]) if (Math.random() < .7) F(x, y, 3, 2, 4);
    } else split(bx + 1, by + 1, bw - 2, bh - 2);
    for (const [sx, sy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
      const cand = [];
      if (sy) { const yy = sy < 0 ? by : by + bh - 1; for (let x = bx + 2; x < bx + bw - 3; x++) if (open(m[id(x, yy + sy)]) && open(m[id(x + 1, yy + sy)])) cand.push([x, yy]); }
      else { const xx = sx < 0 ? bx : bx + bw - 1; for (let y = by + 2; y < by + bh - 3; y++) if (open(m[id(xx + sx, y)]) && open(m[id(xx + sx, y + 1)])) cand.push([xx, y]); }
      const n = cand.length ? Math.min(ri(1, 2), cand.length) : 0;
      for (let k = 0; k < n; k++) {
        const [c0, c1] = cand.splice(ri(0, cand.length - 1), 1)[0];
        for (let d = 0; d < 2; d++) {
          const x = sy ? c0 + d : c0, y = sy ? c1 : c1 + d;
          m[id(x, y)] = 2;
          const ix = x - sx, iy = y - sy;
          if (m[id(ix, iy)] === 1) m[id(ix, iy)] = 2;
        }
      }
    }
  };
  for (const b of [[7, 7, 21, 7], [7, 17, 21, 17], [7, 38, 21, 14], [7, 56, 10, 8], [38, 56, 19, 10], [38, 69, 17, 8], [38, 79, 20, 9], [60, 13, 8, 22], [49, 40, 6, 5], [8, 74, 22, 13]]) bld(...b);
  bld(19, 56, 12, 14, 1);
  for (let i = 0; i < 14; i++) {
    const r = pick([[29, 2, 7, 40], [31, 40, 7, 49], [2, 14, 5, 60], [37, 52, 30, 4], [24, 88, 42, 3], [8, 2, 48, 5]]);
    const vert = r[3] > r[2];
    const x = r[0] + (vert ? ri(0, r[2] - 2) : ri(2, r[2] - 5)), y = r[1] + (vert ? ri(3, r[3] - 6) : ri(0, r[3] - 2));
    let ok = true;
    for (let yy = y; yy < y + (vert ? 3 : 2); yy++) for (let xx = x; xx < x + (vert ? 2 : 3); xx++) if (m[id(xx, yy)] !== 3) ok = false;
    if (ok) F(x, y, vert ? 2 : 3, vert ? 3 : 2, 4);
  }
  for (let x = 0; x < W; x++) { m[id(x, 0)] = 6; m[id(x, H - 1)] = 6; }
  for (let y = 0; y < H; y++) { m[id(0, y)] = 6; m[id(W - 1, y)] = 6; }
  const E = [
    { n: '북서 검문소', x: 10, y: 4 }, { n: '북동 스캐브 검문소', x: 56, y: 8 },
    { n: '서쪽 미라 거리', x: 4, y: 20 }, { n: '동쪽 경찰 저지선', x: 65, y: 53 },
    { n: '남서 판매 사무소', x: 4, y: 68 }, { n: '남동 지하 계단', x: 63, y: 88 }
  ];
  for (const c of E) {
    c.px = (c.x + .5) * T; c.py = (c.y + .5) * T;
    for (let y = c.y - 1; y <= c.y + 1; y++) for (let x = c.x - 1; x <= c.x + 1; x++) if (m[id(x, y)] === 4) m[id(x, y)] = 3;
  }
  const SP = [[32, 4], [4, 44], [58, 44], [34, 85], [48, 53], [20, 15]].map(([x, y]) => ({ x: (x + .5) * T, y: (y + .5) * T }));
  R.spawn = pick(SP);
  R.exts = E.filter(e => hyp(e.px - R.spawn.x, e.py - R.spawn.y) > 25 * T).sort(() => Math.random() - .5).slice(0, 3);
}

// ==================== 방 · 레이드 시뮬레이션 ====================
const rooms = new Map();
let nextClientId = 1;

function genCode() {
  const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  for (let t = 0; t < 30; t++) {
    let s = '';
    for (let i = 0; i < 5; i++) s += A[Math.floor(Math.random() * A.length)];
    if (!rooms.has(s)) return s;
  }
  return 'S' + String(Date.now()).slice(-4);
}

class RaidRoom {
  constructor({ code, game, map, night, quick, leaderId }) {
    this.code = code;
    this.game = game === 'pvpve' ? 'pvpve' : 'coop';
    this.map = MAPCFG[map] ? map : 'gz';
    this.night = !!night;
    this.quick = !!quick;
    this.max = 5;
    this.leaderId = leaderId;
    this.players = []; // { id, name, conn, ...raid state }
    this.locked = false;
    this.live = false;
    this.cd = null;
    this.qTimer = null;
    this.tickTimer = null;
    this.R = null;
    this.bq = [];
    this.ev = [];
    this.sT = 0;
    this.dT = 0;
    this.lastTick = 0;
  }

  bcast(msg, exceptId) {
    for (const p of this.players) {
      if (p.id !== exceptId && p.conn && p.conn.open) p.conn.send(msg);
    }
  }

  lobbyBroadcast() {
    if (this.live) return;
    if (!this.players.length) return this.destroy();
    if (!this.players.some(p => p.id === this.leaderId)) this.leaderId = this.players[0].id;
    const pl = this.players.map(p => ({ id: p.id, name: p.name, leader: p.id === this.leaderId }));
    for (const p of this.players) {
      p.conn.send({
        t: 'lobby', pl, game: this.game, map: this.map, me: p.id,
        cd: this.cd, quick: this.quick, code: this.quick ? '' : this.code,
        leader: p.id === this.leaderId
      });
    }
  }

  startQuickTimer() {
    if (this.qTimer) return;
    this.qTimer = setInterval(() => {
      if (!this.quick || this.locked || this.live) return;
      const n = this.players.length;
      if (n >= this.max) this.cd = Math.min(this.cd == null ? 3 : this.cd, 3);
      else if (n >= 2) { if (this.cd == null) this.cd = 15; }
      else this.cd = null;
      if (this.cd != null) {
        this.cd--;
        if (this.cd <= 0) { this.cd = null; return this.startRaid(); }
      }
      this.lobbyBroadcast();
    }, 1000);
  }

  addPlayer(client, name) {
    if (this.locked || this.live || this.players.length >= this.max) return false;
    const p = {
      id: 'p' + client.uid,
      name: String(name || '용병').trim().slice(0, 12) || ('용병' + ri(10, 99)),
      conn: client.conn,
      net: 1, fac: 'pmc',
      team: this.game === 'pvpve' ? ('p' + client.uid) : 'me',
      x: 0, y: 0, tx: 0, ty: 0, r: 13, a: 0, ta: 0,
      moving: false, dead: false, out: false,
      w: { k: null }, look: null, arm: null, helm: null, bag: null
    };
    this.players.push(p);
    client.room = this;
    client.player = p;
    if (!this.leaderId) this.leaderId = p.id;
    this.cd = null;
    this.lobbyBroadcast();
    return true;
  }

  removePlayer(player, why) {
    const i = this.players.indexOf(player);
    if (i < 0) return;
    if (this.live) {
      if (!player.dead) {
        player.dead = true;
        player.out = true;
        this.ev.push(['px', player.id]);
      }
      this.players.splice(i, 1);
      if (!this.players.some(p => !p.dead)) this.endAll();
    } else {
      this.players.splice(i, 1);
      this.cd = null;
      if (!this.players.length) this.destroy();
      else this.lobbyBroadcast();
    }
  }

  // ----- 지형 · 경로 · 시야 헬퍼 -----
  tile(x, y) {
    const R = this.R, tx = x / T | 0, ty = y / T | 0;
    if (tx < 0 || ty < 0 || tx >= R.W || ty >= R.H) return 1;
    return R.map[ty * R.W + tx];
  }
  solidB(x, y) { return solidM(this.tile(x, y)); }
  walkable(tx, ty) {
    const R = this.R;
    return tx > 0 && ty > 0 && tx < R.W - 1 && ty < R.H - 1 && !solidM(R.map[ty * R.W + tx]);
  }
  los(ax, ay, bx, by) {
    const d = hyp(bx - ax, by - ay), n = Math.ceil(d / 10);
    for (let i = 1; i < n; i++) {
      const t = i / n;
      if (opq(this.tile(ax + (bx - ax) * t, ay + (by - ay) * t))) return false;
    }
    return true;
  }
  inSmoke(ax, ay, bx, by) {
    const sm = this.R.smokes;
    if (!sm.length) return false;
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy;
    if (l2 < 2025) return false;
    for (const s of sm) {
      const t = clamp(((s.x - ax) * dx + (s.y - ay) * dy) / l2, 0, 1);
      if ((ax + dx * t - s.x) ** 2 + (ay + dy * t - s.y) ** 2 < (s.r * .72) ** 2) return true;
    }
    return false;
  }
  randWalk(cx, cy, rad, minD) {
    const R = this.R;
    for (let i = 0; i < 60; i++) {
      const tx = ri(1, R.W - 2), ty = ri(1, R.H - 2);
      if (cx != null && (Math.abs(tx - cx) > rad || Math.abs(ty - cy) > rad)) continue;
      if (!this.walkable(tx, ty)) continue;
      const x = (tx + .5) * T, y = (ty + .5) * T;
      if (minD && hyp(x - R.spawn.x, y - R.spawn.y) < minD) continue;
      return { x, y };
    }
    return null;
  }
  bfs(sx, sy, tx, ty) {
    const R = this.R, W = R.W, N = W * R.H;
    if (!this.walkable(tx, ty)) return null;
    const prev = new Int32Array(N).fill(-1), q = new Int32Array(N);
    let h = 0, t = 0;
    const s = sy * W + sx, goal = ty * W + tx;
    prev[s] = s; q[t++] = s;
    const D = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
    while (h < t) {
      const c = q[h++];
      if (c === goal) break;
      const cx = c % W, cy = c / W | 0;
      for (const [dx, dy] of D) {
        const nx = cx + dx, ny = cy + dy;
        if (!this.walkable(nx, ny)) continue;
        if (dx && dy && (!this.walkable(cx + dx, cy) || !this.walkable(cx, cy + dy))) continue;
        const n = ny * W + nx;
        if (prev[n] >= 0) continue;
        prev[n] = c; q[t++] = n;
      }
    }
    if (prev[goal] < 0) return null;
    const res = [];
    let c = goal;
    while (c !== s) { res.push({ x: (c % W + .5) * T, y: ((c / W | 0) + .5) * T }); c = prev[c]; }
    return res.reverse();
  }
  reqPath(e, g) {
    if (this.R.pathBudget <= 0) return 2;
    this.R.pathBudget--;
    const p = this.bfs(e.x / T | 0, e.y / T | 0, g.x / T | 0, g.y / T | 0);
    if (!p || !p.length) return 0;
    e.path = p; e.stuck = 0; return 1;
  }
  resolve(o, dx, dy) {
    const R = this.R, r = o.r;
    const x0 = (o.x - r) / T | 0, x1 = (o.x + r) / T | 0, y0 = (o.y - r) / T | 0, y1 = (o.y + r) / T | 0;
    for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
      if (!solidM(tx < 0 || ty < 0 || tx >= R.W || ty >= R.H ? 1 : R.map[ty * R.W + tx])) continue;
      const L = tx * T, Rr = L + T, Tp = ty * T, B = Tp + T;
      const cx = clamp(o.x, L, Rr), cy = clamp(o.y, Tp, B);
      if ((o.x - cx) ** 2 + (o.y - cy) ** 2 >= r * r) continue;
      if (dx > 0) o.x = L - r; else if (dx < 0) o.x = Rr + r; else if (dy > 0) o.y = Tp - r; else if (dy < 0) o.y = B + r;
    }
  }
  moveC(o, dx, dy) { o.x += dx; this.resolve(o, dx, 0); o.y += dy; this.resolve(o, 0, dy); }
  follow(e, spd, dt) {
    if (!e.path || !e.path.length) return true;
    const n = e.path[0], dx = n.x - e.x, dy = n.y - e.y, d = hyp(dx, dy);
    if (d < 8) { e.path.shift(); return !e.path.length; }
    const ox = e.x, oy = e.y;
    this.moveC(e, dx / d * spd * dt, dy / d * spd * dt);
    e.face = turn(e.face, Math.atan2(dy, dx), 6 * dt);
    e.moving = true;
    if (hyp(e.x - ox, e.y - oy) < spd * dt * .3) { e.stuck += dt; if (e.stuck > 1.2) { e.path = null; return true; } }
    else e.stuck = 0;
    return false;
  }

  hostile(a, b) {
    if (a === b) return false;
    if (a.fac === 'scav' && b.fac === 'scav') return false;
    if (a.fac === 'pmc' && b.fac === 'pmc') return a.team !== b.team;
    if (a.fac === 'raider' && b.fac === 'raider') return false;
    return true;
  }

  mkEnemy(type, x, y, team, look) {
    const t = ET[type], k = t.kit();
    return {
      type, fac: t.fac, team: team || type, tgt: null,
      look: look || (type === 'scav' ? scavLook() : type === 'raider' ? { body: '#2e3238', glove: '#1e1f1a' } : { body: '#4a5236' }),
      x, y, r: 13, face: rnd(0, 6.28), hp: { ...t.hp }, ...k,
      state: 'patrol', path: null, wait: rnd(0, 3), cool: 0, rel: 0, burst: 0, bp: 0,
      react: 0, sees: false, sightT: rnd(0, .2), alertT: 0, lostT: 0, strafeT: 0, sd: 0,
      stuck: 0, moving: false, dead: false, flash: 0, blind: 0
    };
  }

  startRaid() {
    if (this.locked || !this.players.length) return;
    this.locked = true;
    clearInterval(this.qTimer); this.qTimer = null;
    const cfg = MAPCFG[this.map] || MAPCFG.gz;
    const seed = ri(1, 2e9);
    const R = this.R = {
      seed, cfg, night: this.night, time: 0, limit: cfg.limit,
      W: 0, H: 0, map: null, rooms: [], spawn: { x: 200, y: 200 }, exts: [],
      enemies: [], bullets: [], nades: [], smokes: [], pathBudget: 0
    };
    withSeed(seed, () => (cfg.easy ? genGZ(R) : genMap(R)));

    // 적 생성
    const n = this.players.length;
    for (let i = 0; i < cfg.scav + Math.max(0, n - 1) * ri(2, 3); i++) {
      const p = this.randWalk(null, null, 0, 1000);
      if (p) R.enemies.push(this.mkEnemy('scav', p.x, p.y));
    }
    for (let si = 0; si < (cfg.pmc || []).length; si++) {
      const sp_ = this.randWalk(null, null, 0, 1500);
      if (!sp_) continue;
      const pc = PMC_BODY[si % PMC_BODY.length];
      for (let m = 0; m < cfg.pmc[si]; m++) {
        const q = this.randWalk(sp_.x / T | 0, sp_.y / T | 0, 3, 0) || sp_;
        R.enemies.push(this.mkEnemy('pmc', q.x, q.y, 'sq' + si, { body: pc[0], glove: pc[1], band: pc[2] }));
      }
    }
    const rp = cfg.raider && this.randWalk(null, null, 0, 1500);
    if (rp) for (let i = 0; i < ri(1, 2); i++) {
      const q = this.randWalk(rp.x / T | 0, rp.y / T | 0, 4, 0);
      if (q) R.enemies.push(this.mkEnemy('raider', q.x, q.y));
    }

    // 플레이어 스폰
    const sp = {}, used = [];
    this.players.forEach((pl, i) => {
      let pt = null;
      if (this.game === 'pvpve') {
        for (let k = 0; k < 60 && !pt; k++) {
          const c = this.randWalk(null, null, 0, k < 30 ? 1800 : 900);
          if (c && used.every(u => hyp(u.x - c.x, u.y - c.y) > (k < 30 ? 1500 : 700))) pt = c;
        }
      } else {
        pt = i === 0 ? { x: R.spawn.x, y: R.spawn.y } : this.randWalk(R.spawn.x / T | 0, R.spawn.y / T | 0, 2, 0);
      }
      pt = pt || { x: R.spawn.x + i * 20, y: R.spawn.y };
      used.push(pt);
      pl.x = pl.tx = Math.round(pt.x);
      pl.y = pl.ty = Math.round(pt.y);
      pl.dead = false; pl.out = false;
      const pc = PMC_BODY[i % PMC_BODY.length];
      pl.look = { body: pc[0], glove: pc[1], band: pc[2] };
      sp[pl.id] = { x: pl.x, y: pl.y };
    });

    this.live = true;
    this.bq = []; this.ev = []; this.sT = 0; this.dT = 0;
    const en = R.enemies.map(e => ({
      type: e.type, x: Math.round(e.x), y: Math.round(e.y), team: e.team,
      look: e.look, w: e.w, arm: e.arm, helm: e.helm, bag: e.bag,
      rich: e.rich, rolls: e.rolls, face: e.face
    }));
    const plList = this.players.map(p => ({ id: p.id, name: p.name }));
    this.bcast({ t: 'start', seed, map: this.map, night: this.night, game: this.game, sp, en, pl: plList });

    this.lastTick = Date.now();
    this.tickTimer = setInterval(() => this.tick(), 50);
    console.log(`[레이드 시작] 방 ${this.code} (${this.game}, ${this.map}${this.night ? ' 야간' : ''}) · ${n}명`);
  }

  // ----- 전투 · AI · 투척물 -----
  alertAt(x, y, rad, src) {
    for (const e of this.R.enemies) {
      if (e.dead || e.state === 'combat' || e === src) continue;
      if (src && !this.hostile(e, src)) continue;
      if (hyp(e.x - x, e.y - y) < rad) {
        e.state = 'inv';
        e.goal = { x: x + rnd(-120, 120), y: y + rnd(-120, 120) };
        e.path = null; e.alertT = 20;
      }
    }
  }
  canSee(e, t) {
    if (e.blind > 0) return false;
    const tt = ET[e.type], d = hyp(t.x - e.x, t.y - e.y);
    let rng = tt.sight * (t.moving ? 1 : .85);
    if (this.R.night) rng *= (e.fac === 'pmc' || e.fac === 'raider') ? .72 : .58;
    if (d > rng) return false;
    if (d > 110 && e.alertT <= 0 && Math.abs(angD(e.face, Math.atan2(t.y - e.y, t.x - e.x))) > 1.1) return false;
    return this.los(e.x, e.y, t.x, t.y) && !this.inSmoke(e.x, e.y, t.x, t.y);
  }
  findTgt(e) {
    let best = null, bd = 1e9;
    const chk = t => {
      const d = hyp(t.x - e.x, t.y - e.y) - (t === e.tgt ? 160 : 0);
      if (d < bd && this.canSee(e, t)) { bd = d; best = t; }
    };
    for (const p of this.players) if (!p.dead && this.hostile(e, p)) chk(p);
    for (const o of this.R.enemies) if (o !== e && !o.dead && this.hostile(e, o)) chk(o);
    return best;
  }
  shoot(x, y, a, d, am, own, src) {
    const sp = d.vel;
    const bb = {
      x: x + Math.cos(a) * 16, y: y + Math.sin(a) * 16,
      vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
      am, own, src, dist: 0, maxd: (d.pel && !DB[am].slug) ? 650 : 1800,
      wn: d.n, pn: src && src.net ? src.name : (src && src.type ? ET[src.type].n : '적')
    };
    this.R.bullets.push(bb);
    const sref = own === 'e' ? ('e' + this.R.enemies.indexOf(src)) : src.id;
    this.bq.push([+bb.x.toFixed(1), +bb.y.toFixed(1), +bb.vx.toFixed(1), +bb.vy.toFixed(1), am, sref, bb.maxd, d.n, d.cal]);
  }
  fireE(e) {
    const d = DB[e.w.k], am = DB[e.w.at];
    e.w.mag--;
    e.cool = 60 / d.rpm * (d.auto ? 1.3 : 2.4);
    if (d.auto) { e.burst++; if (e.burst >= ri(2, 4)) { e.burst = 0; e.bp = rnd(.8, 1.6); } }
    const pel = am.slug ? 1 : (d.pel || 1);
    const tm = e.tgt && e.tgt.moving;
    const sp = (ET[e.type].spr * (this.R.cfg.easy ? 1.25 : 1) + (e.moving ? 4 : 0) + (tm ? 3 : 0) + (pel > 1 ? d.spr * .5 : 0)) * PI / 180;
    for (let i = 0; i < pel; i++) this.shoot(e.x, e.y, e.face + rnd(-sp, sp), d, e.w.at, 'e', e);
    const sup_ = !!(e.w.mods && e.w.mods.muzzle && e.w.mods.muzzle.k === 'sup');
    this.alertAt(e.x, e.y, sup_ ? 250 : 650, e);
  }
  updEnemy(e, dt) {
    if (e.dead) return;
    if (e.flash > 0) e.flash -= dt;
    if (e.blind > 0) { e.blind = Math.max(0, e.blind - dt); e.sees = false; e.tgt = null; e.moving = false; e.face += dt * 2.4; return; }
    const d = DB[e.w.k], t = ET[e.type];
    e.cool -= dt; e.bp -= dt; if (e.alertT > 0) e.alertT -= dt; e.moving = false;
    if (e.rel > 0) { e.rel -= dt; if (e.rel <= 0) e.w.mag = magCap(e.w); }
    if (e.tgt && (e.tgt.dead || !this.hostile(e, e.tgt))) { e.tgt = null; e.sees = false; }
    e.sightT -= dt;
    if (e.sightT <= 0) {
      e.sightT = rnd(.13, .2);
      const was = e.tgt, nt = this.findTgt(e);
      if (nt && nt !== was) e.react = rnd(t.react[0], t.react[1]) * (e.alertT > 0 ? .6 : 1) + (this.R.cfg.easy && nt.net ? .35 : 0);
      e.tgt = nt; e.sees = !!nt;
    }
    const Tg = e.tgt;
    let dx = 0, dy = 0, dist = 1;
    if (Tg) { dx = Tg.x - e.x; dy = Tg.y - e.y; dist = hyp(dx, dy) || 1; }
    if (e.sees && Tg) { e.state = 'combat'; e.lastSeen = { x: Tg.x, y: Tg.y }; e.lostT = 0; e.alertT = 25; }
    if (e.state === 'combat') {
      if (e.sees && Tg) {
        const ta = Math.atan2(dy, dx);
        e.face = turn(e.face, ta, t.turn * dt); e.react -= dt;
        e.strafeT -= dt; if (e.strafeT <= 0) { e.sd = pick([-1, -1, 0, 1, 1]); e.strafeT = rnd(.5, 1.5); }
        let vx = -dy / dist * e.sd, vy = dx / dist * e.sd;
        const keep = d.cal === '7.62R' ? 650 : d.pel ? 220 : 420;
        if (dist > keep) { vx += dx / dist; vy += dy / dist; } else if (dist < 150) { vx -= dx / dist; vy -= dy / dist; }
        const vl = hyp(vx, vy);
        if (vl > 0) { this.moveC(e, vx / vl * 70 * dt, vy / vl * 70 * dt); e.moving = true; }
        if (e.react <= 0 && Math.abs(angD(e.face, ta)) < .12 && e.rel <= 0) {
          if (e.w.mag <= 0) e.rel = d.rl * 1.2;
          else if (e.cool <= 0 && e.bp <= 0) this.fireE(e);
        }
      } else { e.lostT += dt; if (e.lostT > .7) { e.state = 'inv'; e.goal = e.lastSeen; e.path = null; } }
    } else if (e.state === 'inv') {
      if (!e.path) { if (this.reqPath(e, e.goal) === 0) { e.state = 'look'; e.wait = 2; } }
      else if (this.follow(e, 95, dt)) { e.state = 'look'; e.wait = rnd(2, 4); e.path = null; }
    } else if (e.state === 'look') {
      e.wait -= dt; e.face += dt * 1.3; if (e.wait <= 0) e.state = 'patrol';
    } else {
      const roam = e.fac === 'pmc' ? 24 : 9;
      if (e.wait > 0) { e.wait -= dt; e.face += Math.sin(this.R.time * .7 + e.x) * dt * .6; }
      else if (!e.path) {
        let g = null;
        if (e.fac === 'pmc' && e.team) {
          const lead = this.R.enemies.find(o => o.team === e.team && !o.dead);
          if (lead && lead !== e && hyp(lead.x - e.x, lead.y - e.y) > 90) g = this.randWalk(lead.x / T | 0, lead.y / T | 0, 2, 0);
        }
        g = g || this.randWalk(e.x / T | 0, e.y / T | 0, roam, 0);
        if (!g || this.reqPath(e, g) === 0) e.wait = 1;
      } else if (this.follow(e, e.fac === 'pmc' ? 75 : 50, dt)) {
        e.path = null; e.wait = e.fac === 'pmc' ? rnd(.5, 2) : rnd(1.5, 5);
      }
    }
  }

  armorHit(ar, am, dmg) {
    if (!ar || ar.dur <= 0) return { dmg, pen: true };
    const d = DB[ar.k]; if (!d) return { dmg, pen: true };
    const eff = d.cls * (.45 + .55 * ar.dur / d.dur);
    const ch = clamp((am.pen - eff * 10 + 12) / 26, .03, .97);
    if (Math.random() < ch) { ar.dur = Math.max(0, ar.dur - am.dmg * .12); return { dmg: dmg * .9, pen: true }; }
    ar.dur = Math.max(0, ar.dur - am.dmg * .2);
    return { dmg: dmg * .22, pen: false };
  }
  torsoHit(ar, am, dmg, front) {
    if (!ar) return dmg;
    const d = DB[ar.k]; if (!d) return dmg;
    if (!d.ps) return this.armorHit(ar, am, dmg).dmg;
    const p = ar.pl && ar.pl[front ? 'front' : 'back'];
    if (p && p.dur > 0) { const r = this.armorHit(p, am, dmg); dmg = r.dmg; if (!r.pen) return dmg; }
    if (d.cls > 0) return this.armorHit(ar, am, dmg).dmg;
    return dmg;
  }
  hitEnemy(e, am, b) {
    const atk = b && b.src;
    const r = Math.random();
    const part = r < .1 ? 'head' : r < .4 ? 'thorax' : 'body';
    let dmg = am.dmg;
    const front = !b || !(b.vx || b.vy) ? true : (b.vx * Math.cos(e.face) + b.vy * Math.sin(e.face)) < 0;
    if (part === 'head') dmg = this.armorHit(e.helm, am, dmg).dmg;
    else if (part === 'thorax' || Math.random() < .25) dmg = this.torsoHit(e.arm, am, dmg, front);
    e.hp[part] -= dmg;
    e.flash = .1;
    if (e.hp.head <= 0 || e.hp.thorax <= 0 || e.hp.body <= 0) {
      e.dead = true;
      this.ev.push(['k', this.R.enemies.indexOf(e), atk && atk.net ? atk.id : 0, part === 'head' ? 1 : 0]);
      return;
    }
    e.alertT = 25;
    if (atk && this.hostile(e, atk)) {
      e.lastSeen = { x: atk.x + rnd(-60, 60), y: atk.y + rnd(-60, 60) };
      if (!e.sees) { e.face = Math.atan2(atk.y - e.y, atk.x - e.x); e.state = 'inv'; e.goal = e.lastSeen; e.path = null; }
    }
  }

  posAt(p, ms) {
    const h = p.hist, t = Date.now() - ms;
    if (h) for (let i = h.length - 1; i >= 0; i--) if (h[i][0] <= t) return [h[i][1], h[i][2]];
    return [p.tx, p.ty];
  }

  updBullets(dt) {
    const B = this.R.bullets;
    for (let i = B.length - 1; i >= 0; i--) {
      const b = B[i], tot = hyp(b.vx, b.vy) * dt, n = Math.max(1, Math.ceil(tot / 8));
      let dead = false;
      for (let s = 0; s < n && !dead; s++) {
        b.x += b.vx * dt / n; b.y += b.vy * dt / n; b.dist += tot / n;
        if (this.solidB(b.x, b.y)) { dead = true; break; }
        for (const e of this.R.enemies) {
          if (e.dead || e === b.src || (e.x - b.x) ** 2 + (e.y - b.y) ** 2 >= (e.r + 2) ** 2) continue;
          if (b.src && !this.hostile(b.src, e)) continue;
          this.hitEnemy(e, DB[b.am], b); dead = true; break;
        }
        if (!dead) {
          // 랙 보상: 최신 좌표 + 0.1초 전 + 0.2초 전 위치 중 하나라도 맞으면 피격(쏜 사람이 본 화면 기준)
          for (const p of this.players) {
            if (p.dead || p === b.src) continue;
            if (b.src && !this.hostile(b.src, p)) continue;
            const rr = (p.r + 3) ** 2;
            let hit = (p.tx - b.x) ** 2 + (p.ty - b.y) ** 2 < rr;
            if (!hit) for (const ms of [100, 200]) { const q = this.posAt(p, ms); if ((q[0] - b.x) ** 2 + (q[1] - b.y) ** 2 < rr) { hit = true; break; } }
            if (!hit) continue;
            p.conn.send({ t: 'h', am: b.am, vx: b.vx, vy: b.vy, pn: b.pn, wn: b.wn });
            if (b.src && b.src.net && b.src.conn) b.src.conn.send({ t: 'hc' });
            dead = true; break;
          }
        }
      }
      if (dead || b.dist > b.maxd) B.splice(i, 1);
    }
  }

  updNades(dt) {
    const R = this.R;
    for (const s of R.smokes) s.t -= dt;
    R.smokes = R.smokes.filter(s => s.t > 0);
    for (let i = R.nades.length - 1; i >= 0; i--) {
      const g = R.nades[i]; g.fuse -= dt;
      const nx = g.x + g.vx * dt, ny = g.y + g.vy * dt;
      if (this.solidB(nx, g.y)) g.vx *= -.45; else g.x = nx;
      if (this.solidB(g.x, ny)) g.vy *= -.45; else g.y = ny;
      const fr = Math.pow(.18, dt); g.vx *= fr; g.vy *= fr;
      if (g.fuse <= 0) {
        const d = DB[g.k];
        if (d.nt === 'frag') {
          this.alertAt(g.x, g.y, 1200, g.who);
          for (const e of R.enemies) {
            if (e.dead) continue;
            const dist = hyp(e.x - g.x, e.y - g.y);
            if (dist < d.rad && this.los(g.x, g.y, e.x, e.y)) {
              const dmg = d.dmg * (.25 + .75 * (1 - dist / d.rad));
              this.hitEnemy(e, { dmg, pen: 25 }, { vx: e.x - g.x, vy: e.y - g.y, src: g.who });
            }
          }
        } else if (d.nt === 'flash') {
          this.alertAt(g.x, g.y, 900, g.who);
          for (const e of R.enemies) {
            if (e.dead) continue;
            const dist = hyp(e.x - g.x, e.y - g.y);
            if (dist < d.rad && this.los(g.x, g.y, e.x, e.y)) {
              e.blind = 4.5; e.sees = false; e.tgt = null; e.state = 'look'; e.wait = 4.5;
            }
          }
        } else if (d.nt === 'smoke') {
          R.smokes.push({ x: g.x, y: g.y, r: d.rad, t: d.dur, max: d.dur });
        }
        R.nades.splice(i, 1);
      }
    }
  }

  tick() {
    if (!this.live || !this.R) return;
    const now = Date.now(), dt = Math.min(.06, (now - this.lastTick) / 1000);
    this.lastTick = now;
    const R = this.R;
    R.time += dt;
    R.pathBudget = 3;
    if (R.time >= R.limit) return this.endAll();
    const k = Math.min(1, dt * 14);
    for (const p of this.players) {
      p.x += (p.tx - p.x) * k;
      p.y += (p.ty - p.y) * k;
      p.a += angD(p.a, p.ta) * k;
    }
    this.updNades(dt);
    for (const e of R.enemies) this.updEnemy(e, dt);
    this.updBullets(dt);

    this.sT += dt;
    if (this.sT >= .066) {
      this.sT = 0;
      const e = [];
      for (let i = 0; i < R.enemies.length; i++) {
        const o = R.enemies[i];
        if (o.dead) continue;
        e.push([i, Math.round(o.x), Math.round(o.y), +o.face.toFixed(2),
          (o.sees ? 1 : 0) | (o.moving ? 2 : 0) | (o.flash > 0 ? 4 : 0) | (o.blind > 0 ? 8 : 0) | (o.state === 'combat' ? 16 : 0)]);
      }
      const p = this.players.map(q => [q.id, Math.round(q.tx), Math.round(q.ty), +q.ta.toFixed(2), q.moving ? 1 : 0, q.dead ? 1 : 0, q.w && q.w.k]);
      const m = { t: 's', e, p, b: this.bq, v: this.ev };
      this.bq = []; this.ev = [];
      this.dT -= .066;
      if (this.dT <= 0) {
        this.dT = 3;
        m.d = {};
        for (const q of this.players) m.d[q.id] = { look: q.look, arm: q.arm, helm: q.helm, bag: q.bag };
      }
      this.bcast(m);
    }
  }

  onPlayerMsg(p, m) {
    if (!m || !m.t) return;
    if (m.t === 'start') {
      if (!this.live && p.id === this.leaderId) this.startRaid();
      return;
    }
    if (m.t === 'bye') return this.removePlayer(p, 'left');
    if (!this.live) return;
    switch (m.t) {
      case 'u':
        if (!p.dead) {
          p.tx = +m.x || 0; p.ty = +m.y || 0; p.ta = +m.a || 0;
          { const nw = Date.now(); (p.hist = p.hist || []).push([nw, p.tx, p.ty]); while (p.hist.length > 1 && nw - p.hist[0][0] > 400) p.hist.shift(); }
          p.moving = !!m.mv; p.w = { k: m.k || null };
          if (m.d) Object.assign(p, { look: m.d.look || p.look, arm: m.d.arm, helm: m.d.helm, bag: m.d.bag });
        }
        break;
      case 'sh':
        if (!p.dead && DB[m.wk] && DB[m.am]) {
          this.shoot(+m.x, +m.y, +m.a, DB[m.wk], m.am, 'n', p);
          this.alertAt(+m.x, +m.y, 650, p);
        }
        break;
      case 'ng':
        if (!p.dead && DB[m.k] && DB[m.k].fuse != null) {
          this.R.nades.push({ x: +m.x, y: +m.y, vx: +m.vx, vy: +m.vy, k: m.k, fuse: DB[m.k].fuse, who: p });
          this.ev.push(['ng', p.id, +m.x, +m.y, +m.vx, +m.vy, m.k]);
        }
        break;
      case 'pd':
        if (!p.dead) {
          p.dead = true; p.out = false;
          this.ev.push(['pd', p.id, +m.x || 0, +m.y || 0, m.items || []]);
          if (!this.players.some(q => !q.dead)) setTimeout(() => this.endAll(), 400);
        }
        break;
      case 'px':
        if (!p.dead) {
          p.dead = true; p.out = true;
          this.ev.push(['px', p.id]);
          if (!this.players.some(q => !q.dead)) setTimeout(() => this.endAll(), 400);
        }
        break;
    }
  }

  endAll() {
    this.bcast({ t: 'end' });
    this.destroy();
  }

  destroy() {
    this.live = false;
    clearInterval(this.qTimer); this.qTimer = null;
    clearInterval(this.tickTimer); this.tickTimer = null;
    rooms.delete(this.code);
    console.log(`[방 종료] ${this.code}`);
  }
}

// ==================== HTTP + WebSocket 서버 ====================
const server = http.createServer((req, res) => {
  const u = (req.url || '/').split('?')[0];
  if (u === '/' || u === '/index.html') {
    fs.readFile(INDEX_PATH, (err, data) => {
      if (err) { res.writeHead(500); res.end('index.html not found'); return; }
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(data);
    });
    return;
  }
  res.writeHead(404);
  res.end('Not Found');
});

server.on('upgrade', (req, socket) => {
  const key = req.headers['sec-websocket-key'];
  if (!key) { socket.destroy(); return; }
  const accept = crypto.createHash('sha1').update(key + WS_GUID).digest('base64');
  socket.write(
    'HTTP/1.1 101 Switching Protocols\r\n' +
    'Upgrade: websocket\r\n' +
    'Connection: Upgrade\r\n' +
    'Sec-WebSocket-Accept: ' + accept + '\r\n\r\n'
  );

  const client = { uid: nextClientId++, conn: null, room: null, player: null };
  client.conn = attachWS(socket, m => {
    if (!m || !m.t) return;
    if (client.room && client.player) return client.room.onPlayerMsg(client.player, m);
    if (m.t === 'create') {
      const code = genCode();
      const rm = new RaidRoom({ code, game: m.game, map: m.map, night: m.night, quick: false, leaderId: 'p' + client.uid });
      rooms.set(code, rm);
      rm.addPlayer(client, m.name);
      console.log(`[방 생성] ${code} (${rm.game}, ${rm.map})`);
    } else if (m.t === 'join') {
      const code = String(m.code || '').trim().toUpperCase();
      const rm = rooms.get(code);
      if (!rm || !rm.addPlayer(client, m.name)) {
        client.conn.send({ t: 'deny', why: 'full' });
        setTimeout(() => client.conn.close(), 200);
      }
    } else if (m.t === 'quick') {
      const game = m.game === 'pvpve' ? 'pvpve' : 'coop';
      let rm = null;
      for (const r of rooms.values()) {
        if (r.quick && !r.locked && !r.live && r.game === game && r.players.length < r.max) { rm = r; break; }
      }
      if (!rm) {
        const code = genCode();
        rm = new RaidRoom({ code, game, map: m.map, night: m.night, quick: true, leaderId: 'p' + client.uid });
        rooms.set(code, rm);
        rm.startQuickTimer();
      }
      rm.addPlayer(client, m.name);
    }
  }, () => {
    if (client.room && client.player) client.room.removePlayer(client.player, 'dc');
    client.room = null; client.player = null;
  });
});

server.listen(PORT, () => {
  console.log(`봉쇄구역 2D 전용 서버 실행 중: http://localhost:${PORT} (WebSocket ws://localhost:${PORT})`);
});
