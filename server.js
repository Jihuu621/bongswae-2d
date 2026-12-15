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

function attachWS(socket, onMsg, onClose, head) {
  let buf = head && head.length ? Buffer.from(head) : Buffer.alloc(0);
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
      buf = Buffer.alloc(0);
      frag = null;
      try { socket.write(wsEncode(Buffer.alloc(0), 8)); } catch (_) {}
      try { socket.end(); } catch (_) {}
    }
  };
  const die = () => {
    if (closed) return;
    closed = true;
    conn.open = false;
    buf = Buffer.alloc(0);
    frag = null;
    onClose();
  };
  const abort = () => {
    die();
    try { socket.destroy(); } catch (_) {}
  };
  const pump = () => {
    while (!closed && buf.length >= 2) {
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
        if (buf.readUInt32BE(2) !== 0) { abort(); return; }
        len = buf.readUInt32BE(6);
        off = 10;
      }
      if (len > 128 * 1024) { abort(); return; }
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
      if (op === 9) { if (data.length <= 125) try { socket.write(wsEncode(data, 10)); } catch (_) {} continue; }
      if (op === 10) continue;
      if (op === 1 || op === 0) {
        if (op === 0 && !frag) { abort(); return; }
        const nextLen = (op === 1 ? 0 : frag.length) + data.length;
        if (nextLen > 128 * 1024) { abort(); return; }
        frag = op === 1 ? data : Buffer.concat([frag, data]);
        if (fin && frag) {
          const str = frag.toString('utf8');
          frag = null;
          try { onMsg(JSON.parse(str)); } catch (_) {}
        }
      }
    }
  };
  socket.on('data', chunk => {
    if (closed) return;
    if (buf.length + chunk.length > 256 * 1024) { abort(); return; }
    buf = Buffer.concat([buf, chunk]);
    pump();
  });
  socket.on('close', die);
  socket.on('error', die);
  if (buf.length) setImmediate(pump);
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
  // 근접무기 (js/db.js와 같은 값)
  kn_6h5: { n: '6Kh5 총검', c: 'melee', dmg: 38, pen: 8, cd: .65, rng: 40 },
  kn_m9: { n: 'M9 총검', c: 'melee', dmg: 48, pen: 14, cd: .7, rng: 42 },
  kn_axe: { n: '전술 손도끼', c: 'melee', dmg: 62, pen: 6, cd: 1.05, rng: 46 },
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
  vss: { n: 'VSS 빈토레즈 소음 저격소총', c: 'wpn', cal: '9x39', mag: 10, rpm: 900, auto: 1, spr: 1.6, rl: 2.3, vel: 1150, sup: 1, fam: 'vss', std: 'm_vss', ext: 'm_vss20', ms: ['sight', 'grip', 'tac'] },
  mp7: { n: 'HK MP7A1 기관단총', c: 'wpn', cal: '4.6', mag: 20, rpm: 950, auto: 1, spr: 2.4, rl: 2.1, vel: 1450, fam: 'mp7', std: 'm_mp7', ext: 'm_mp7x', ms: ['muzzle', 'sight', 'tac'] },
  sks: { n: 'OP-SKS 반자동 카빈', c: 'wpn', cal: '7.62x39', mag: 20, rpm: 360, auto: 0, spr: 1.5, rl: 2.6, vel: 1750, fam: 'sks', std: 'm_sks20', ms: ['muzzle', 'sight', 'tac'] },
  vector: { n: 'KRISS Vector .45 기관단총', c: 'wpn', cal: '.45', mag: 13, rpm: 1100, auto: 1, spr: 2.1, rl: 2.0, vel: 1150, fam: 'vec', std: 'm_vec', ext: 'm_vec30', ms: ['muzzle', 'sight', 'grip', 'tac', 'stock'] },
  mk47: { n: 'CMMG Mk47 뮤턴트', c: 'wpn', cal: '7.62x39', mag: 30, rpm: 650, auto: 1, spr: 1.8, rl: 2.5, vel: 1780, fam: 'mk47', std: 'm_mk47', ms: ['muzzle', 'sight', 'grip', 'tac', 'stock'] },
  sr25: { n: 'Knight SR-25 지정사수소총', c: 'wpn', cal: '7.62x51', mag: 20, rpm: 300, auto: 0, spr: .95, rl: 2.6, vel: 2050, fam: 'sr25', std: 'm_sr25', ms: ['muzzle', 'sight', 'grip', 'tac', 'stock'] },
  p90: { n: 'FN P90 기관단총', c: 'wpn', cal: '5.7', mag: 50, rpm: 900, auto: 1, spr: 2.2, rl: 2.5, vel: 1500, fam: 'p90', std: 'm_p90', ms: ['muzzle', 'sight', 'tac'] },
  fn57: { n: 'FN Five-seveN 권총', c: 'wpn', cal: '5.7', mag: 20, rpm: 520, auto: 0, spr: 2.1, rl: 1.6, vel: 1400, fam: 'fn57', std: 'm_fn57', ms: ['muzzle', 'sight', 'tac'], sl: ['dot', 'holo', 'dot2', 'kobra'] },
  dvl: { n: 'DVL-10 소음 저격소총', c: 'wpn', cal: '7.62x51', mag: 10, rpm: 55, auto: 0, spr: .25, rl: 2.9, vel: 2250, sup: 1, fam: 'dvl', std: 'm_dvl', ms: ['sight', 'tac'] },
  hk416: { n: 'HK416A5 돌격소총', c: 'wpn', cal: '5.56', mag: 30, rpm: 850, auto: 1, spr: 1.7, rl: 2.3, vel: 1860, fam: 'm4', std: 'm_m4', ext: 'm_m4x', ms: ['muzzle', 'sight', 'grip', 'tac', 'stock'] },
  asval: { n: 'AS VAL 특수소총', c: 'wpn', cal: '9x39', mag: 20, rpm: 900, auto: 1, spr: 1.8, rl: 2.2, vel: 1150, sup: 1, fam: 'vss', std: 'm_vss20', ext: 'm_vss20', ms: ['sight', 'grip', 'tac'] },
  scarh: { n: 'FN SCAR-H 전투소총', c: 'wpn', cal: '7.62x51', mag: 20, rpm: 625, auto: 1, spr: 1.3, rl: 2.6, vel: 1980, fam: 'scarh', std: 'm_scarh', ms: ['muzzle', 'sight', 'grip', 'tac', 'stock'] },
  mp155: { n: 'MP-155 울티마 산탄총', c: 'wpn', cal: '12g', mag: 8, rpm: 280, auto: 0, spr: 4.8, rl: 2.7, vel: 980, pel: 8, int: 1, ms: ['muzzle', 'sight', 'tac'], sl: ['dot', 'holo', 'dot2', 'kobra'] },
  akm: { n: 'AKM 7.62 돌격소총', c: 'wpn', cal: '7.62x39', mag: 30, rpm: 600, auto: 1, spr: 2.3, rl: 2.6, vel: 1720, fam: 'akm', std: 'm_akm', ms: ['muzzle', 'sight', 'grip', 'tac', 'stock'] },
  ump45: { n: 'HK UMP45 기관단총', c: 'wpn', cal: '.45', mag: 25, rpm: 600, auto: 1, spr: 2.6, rl: 2.2, vel: 1100, fam: 'ump', std: 'm_ump', ms: ['muzzle', 'sight', 'grip', 'tac'] },
  m1a: { n: 'Springfield M1A 반자동 소총', c: 'wpn', cal: '7.62x51', mag: 20, rpm: 320, auto: 0, spr: 1.1, rl: 2.7, vel: 2020, fam: 'sr25', std: 'm_sr25', ms: ['muzzle', 'sight', 'tac'] },
  deagle: { n: '데저트 이글 .45 권총', c: 'wpn', cal: '.45', mag: 8, rpm: 300, auto: 0, spr: 2.4, rl: 1.8, vel: 1280, fam: 'deagle', std: 'm_deagle', ms: ['sight', 'tac'], sl: ['dot', 'holo', 'dot2', 'kobra'] },
  rsass: { n: 'Remington R11 RSASS', c: 'wpn', cal: '7.62x51', mag: 20, rpm: 340, auto: 0, spr: .75, rl: 2.5, vel: 2120, fam: 'sr25', std: 'm_sr25', ms: ['muzzle', 'sight', 'grip', 'tac', 'stock'] },
  mpx: { n: 'SIG MPX 기관단총', c: 'wpn', cal: '9x19', mag: 30, rpm: 850, auto: 1, spr: 2.3, rl: 2.1, vel: 1260, fam: 'mp5', std: 'm_mp5', ext: 'm_mp5x', ms: ['muzzle', 'sight', 'grip', 'tac', 'stock'] },
  ak103: { n: 'AK-103 7.62 돌격소총', c: 'wpn', cal: '7.62x39', mag: 30, rpm: 600, auto: 1, spr: 2.0, rl: 2.5, vel: 1740, fam: 'akm', std: 'm_akm', ms: ['muzzle', 'sight', 'grip', 'tac', 'stock'] },
  kedr: { n: 'PP-91 케드르 기관단총', c: 'wpn', cal: '9x18', mag: 30, rpm: 900, auto: 1, spr: 3.4, rl: 2.0, vel: 1050, fam: 'kedr', std: 'm_kedr', ms: ['sight', 'tac'] },
  mdr556: { n: 'DT MDR 5.56 불펍 소총', c: 'wpn', cal: '5.56', mag: 30, rpm: 650, auto: 1, spr: 1.6, rl: 2.3, vel: 1820, fam: 'm4', std: 'm_m4', ext: 'm_m4x', ms: ['muzzle', 'sight', 'grip', 'tac'] },
  mdr762: { n: 'DT MDR 7.62 불펍 소총', c: 'wpn', cal: '7.62x51', mag: 20, rpm: 650, auto: 1, spr: 1.25, rl: 2.4, vel: 1980, fam: 'sr25', std: 'm_sr25', ms: ['muzzle', 'sight', 'grip', 'tac'] },
  m700: { n: 'Remington M700 저격소총', c: 'wpn', cal: '7.62x51', mag: 10, rpm: 50, auto: 0, spr: .22, rl: 2.8, vel: 2280, fam: 'm700', std: 'm_m700', ms: ['muzzle', 'sight', 'tac'] },
  g18c: { n: '글록 18C 자동권총', c: 'wpn', cal: '9x19', mag: 17, rpm: 1200, auto: 1, spr: 4.2, rl: 1.7, vel: 1150, fam: 'g', std: 'm_g17', ext: 'm_g33', ms: ['muzzle', 'sight', 'tac'], sl: ['dot', 'holo', 'dot2', 'kobra'] },
  fal: { n: 'DS Arms SA-58 FAL', c: 'wpn', cal: '7.62x51', mag: 20, rpm: 700, auto: 1, spr: 1.4, rl: 2.7, vel: 1960, fam: 'fal', std: 'm_fal', ext: 'm_fal50', ms: ['muzzle', 'sight', 'grip', 'tac', 'stock'] },
  mp9: { n: 'B&T MP9-N 기관단총', c: 'wpn', cal: '9x19', mag: 30, rpm: 1100, auto: 1, spr: 2.8, rl: 1.9, vel: 1220, fam: 'mp9', std: 'm_mp9', ms: ['muzzle', 'sight', 'tac'] },
  t5000: { n: 'Orsis T-5000M 저격소총', c: 'wpn', cal: '7.62x51', mag: 10, rpm: 52, auto: 0, spr: .2, rl: 2.7, vel: 2300, fam: 'm700', std: 'm_m700', ms: ['muzzle', 'sight', 'tac'] },
  tt: { n: 'TT-33 토카레프 권총', c: 'wpn', cal: '9x19', mag: 8, rpm: 460, auto: 0, spr: 3.1, rl: 1.5, vel: 1240, fam: 'tt', std: 'm_tt', ms: ['muzzle'] },
  aug: { n: 'Steyr AUG A3 불펍 소총', c: 'wpn', cal: '5.56', mag: 30, rpm: 700, auto: 1, spr: 1.7, rl: 2.3, vel: 1860, fam: 'aug', std: 'm_aug', ms: ['muzzle', 'sight', 'tac'] },
  g36: { n: 'HK G36 돌격소총', c: 'wpn', cal: '5.56', mag: 30, rpm: 750, auto: 1, spr: 1.85, rl: 2.4, vel: 1840, fam: 'm4', std: 'm_m4', ext: 'm_m4x', ms: ['muzzle', 'sight', 'grip', 'tac'] },
  ppsh: { n: 'PPSh-41 기관단총', c: 'wpn', cal: '9x19', mag: 71, rpm: 1000, auto: 1, spr: 3.6, rl: 2.9, vel: 1220, fam: 'ppsh', std: 'm_ppsh71', ms: [] },
  m870: { n: 'Remington M870 산탄총', c: 'wpn', cal: '12g', mag: 7, rpm: 88, auto: 0, spr: 5.2, rl: 2.8, vel: 970, pel: 8, int: 1, ms: ['muzzle', 'sight', 'tac'], sl: ['dot', 'holo', 'dot2', 'kobra'] },
  ak12: { n: 'AK-12 5.45 돌격소총', c: 'wpn', cal: '5.45', mag: 30, rpm: 700, auto: 1, spr: 1.9, rl: 2.4, vel: 1780, fam: 'ak', std: 'm_ak', ext: 'm_ak60', ms: ['muzzle', 'sight', 'grip', 'tac', 'stock'] },
  scarl: { n: 'FN SCAR-L 5.56 돌격소총', c: 'wpn', cal: '5.56', mag: 30, rpm: 650, auto: 1, spr: 1.6, rl: 2.3, vel: 1840, fam: 'm4', std: 'm_m4', ext: 'm_m4x', ms: ['muzzle', 'sight', 'grip', 'tac', 'stock'] },
  rd704: { n: 'RD-704 7.62 전술 카빈', c: 'wpn', cal: '7.62x39', mag: 30, rpm: 600, auto: 1, spr: 1.75, rl: 2.4, vel: 1760, fam: 'akm', std: 'm_akm', ms: ['muzzle', 'sight', 'grip', 'tac', 'stock'] },
  m9a3: { n: 'Beretta M9A3 권총', c: 'wpn', cal: '9x19', mag: 15, rpm: 510, auto: 0, spr: 2.6, rl: 1.6, vel: 1200, fam: 'p226', std: 'm_p226', ext: 'm_p226x', ms: ['muzzle', 'sight', 'tac'], sl: ['dot', 'holo', 'dot2', 'kobra'] },
  tx15: { n: 'Lone Star TX-15 DML', c: 'wpn', cal: '5.56', mag: 30, rpm: 450, auto: 0, spr: 1.1, rl: 2.3, vel: 1920, fam: 'm4', std: 'm_m4', ext: 'm_m4x', ms: ['muzzle', 'sight', 'grip', 'tac', 'stock'] },
  stm9: { n: 'STM-9 9x19 카빈', c: 'wpn', cal: '9x19', mag: 17, rpm: 480, auto: 0, spr: 1.6, rl: 2.0, vel: 1320, fam: 'g', std: 'm_g17', ext: 'm_g33', ms: ['muzzle', 'sight', 'grip', 'tac', 'stock'] },
  ak74m: { n: 'AK-74M 돌격소총', c: 'wpn', cal: '5.45', mag: 30, rpm: 650, auto: 1, spr: 2.1, rl: 2.5, vel: 1760, fam: 'ak', std: 'm_ak', ext: 'm_ak60', ms: ['muzzle', 'sight', 'grip', 'tac', 'stock'] },
  m45a1: { n: 'Colt M45A1 .45 권총', c: 'wpn', cal: '.45', mag: 8, rpm: 440, auto: 0, spr: 2.5, rl: 1.6, vel: 1180, fam: 'deagle', std: 'm_deagle', ms: ['muzzle', 'sight', 'tac'], sl: ['dot', 'holo', 'dot2', 'kobra'] },
  pkm: { n: 'PKM 7.62R 경기관총', c: 'wpn', cal: '7.62R', mag: 100, rpm: 650, auto: 1, spr: 2.6, rl: 4.2, vel: 2050, fam: 'pkm', std: 'm_pkm100', ms: ['sight', 'tac'] },
  rfb: { n: 'Kel-Tec RFB 불펍 소총', c: 'wpn', cal: '7.62x51', mag: 20, rpm: 360, auto: 0, spr: 1.2, rl: 2.5, vel: 1980, fam: 'sr25', std: 'm_sr25', ms: ['muzzle', 'sight', 'tac'] },
  sr2m: { n: 'SR-2M 베레스크 기관단총', c: 'wpn', cal: '9x19', mag: 30, rpm: 950, auto: 1, spr: 2.5, rl: 2.0, vel: 1240, fam: 'mp9', std: 'm_mp9', ms: ['muzzle', 'sight', 'tac'] },
  pl15: { n: 'PL-15 레베데프 권총', c: 'wpn', cal: '9x19', mag: 15, rpm: 540, auto: 0, spr: 2.4, rl: 1.5, vel: 1220, fam: 'p226', std: 'm_p226', ext: 'm_p226x', ms: ['muzzle', 'sight', 'tac'], sl: ['dot', 'holo', 'dot2', 'kobra'] },
  ak101: { n: 'AK-101 5.56 돌격소총', c: 'wpn', cal: '5.56', mag: 30, rpm: 650, auto: 1, spr: 1.9, rl: 2.5, vel: 1860, fam: 'm4', std: 'm_m4', ext: 'm_m4x', ms: ['muzzle', 'sight', 'grip', 'tac', 'stock'] },
  ak104: { n: 'AK-104 7.62 단축 소총', c: 'wpn', cal: '7.62x39', mag: 30, rpm: 600, auto: 1, spr: 2.2, rl: 2.4, vel: 1680, fam: 'akm', std: 'm_akm', ms: ['muzzle', 'sight', 'grip', 'tac', 'stock'] },
  sa58_osw: { n: 'SA-58 OSW 단축 전투소총', c: 'wpn', cal: '7.62x51', mag: 20, rpm: 700, auto: 1, spr: 1.7, rl: 2.5, vel: 1900, fam: 'fal', std: 'm_fal', ext: 'm_fal50', ms: ['muzzle', 'sight', 'grip', 'tac', 'stock'] },
  mp153: { n: 'MP-153 반자동 산탄총', c: 'wpn', cal: '12g', mag: 8, rpm: 220, auto: 0, spr: 5.4, rl: 2.9, vel: 960, pel: 8, int: 1, ms: ['muzzle', 'sight', 'tac'], sl: ['dot', 'holo', 'dot2', 'kobra'] },
  usp45: { n: 'HK USP .45 전술 권총', c: 'wpn', cal: '.45', mag: 8, rpm: 480, auto: 0, spr: 2.3, rl: 1.5, vel: 1200, fam: 'deagle', std: 'm_deagle', ms: ['muzzle', 'sight', 'tac'], sl: ['dot', 'holo', 'dot2', 'kobra'] },
  ak105: { n: 'AK-105 5.45 단축 소총', c: 'wpn', cal: '5.45', mag: 30, rpm: 650, auto: 1, spr: 2.2, rl: 2.4, vel: 1680, fam: 'ak', std: 'm_ak', ext: 'm_ak60', ms: ['muzzle', 'sight', 'grip', 'tac', 'stock'] },
  sopmod: { n: 'M4A1 SOPMOD II', c: 'wpn', cal: '5.56', mag: 30, rpm: 800, auto: 1, spr: 1.5, rl: 2.2, vel: 1880, fam: 'm4', std: 'm_m4', ext: 'm_m4x', ms: ['muzzle', 'sight', 'grip', 'tac', 'stock'] },
  vpo209: { n: 'VPO-209 베프르 카빈', c: 'wpn', cal: '7.62x39', mag: 30, rpm: 380, auto: 0, spr: 2.4, rl: 2.6, vel: 1620, fam: 'akm', std: 'm_akm', ms: ['muzzle', 'sight', 'tac'] },
  pb: { n: 'PB 일체형 소음 권총', c: 'wpn', cal: '9x18', mag: 8, rpm: 420, auto: 0, spr: 3.0, rl: 1.6, vel: 1060, sup: 1, fam: 'pm', std: 'm_pm', ms: [] },
  vpo215: { n: 'VPO-215 고르노스타이', c: 'wpn', cal: '7.62x39', mag: 4, rpm: 46, auto: 0, spr: .65, rl: 2.6, vel: 1900, fam: 'vpo215', std: 'm_vpo215', ms: ['muzzle', 'sight'] },
  spear: { n: 'SIG MCX SPEAR 전투소총', c: 'wpn', cal: '7.62x51', mag: 20, rpm: 800, auto: 1, spr: 1.25, rl: 2.3, vel: 2040, fam: 'sr25', std: 'm_sr25', ms: ['muzzle', 'sight', 'grip', 'tac', 'stock'] },
  sag545: { n: 'SAG AK-545 카빈', c: 'wpn', cal: '5.45', mag: 30, rpm: 460, auto: 0, spr: 1.4, rl: 2.4, vel: 1820, fam: 'ak', std: 'm_ak', ext: 'm_ak60', ms: ['muzzle', 'sight', 'grip', 'tac', 'stock'] },
  mp443: { n: 'MP-443 그라치 권총', c: 'wpn', cal: '9x19', mag: 15, rpm: 500, auto: 0, spr: 2.9, rl: 1.6, vel: 1180, fam: 'p226', std: 'm_p226', ext: 'm_p226x', ms: ['tac'] },
  saiga9: { n: '사이가-9 9x19 카빈', c: 'wpn', cal: '9x19', mag: 30, rpm: 440, auto: 0, spr: 2.1, rl: 2.2, vel: 1280, fam: 'pp19', std: 'm_pp19', ext: 'm_pp19x', ms: ['muzzle', 'sight', 'grip', 'tac', 'stock'] },
  aks74: { n: 'AKS-74 접이식 돌격소총', c: 'wpn', cal: '5.45', mag: 30, rpm: 650, auto: 1, spr: 2.2, rl: 2.5, vel: 1740, fam: 'ak', std: 'm_ak', ext: 'm_ak60', ms: ['muzzle', 'sight', 'grip', 'tac', 'stock'] },
  akms: { n: 'AKMS 7.62 접이식 소총', c: 'wpn', cal: '7.62x39', mag: 30, rpm: 600, auto: 1, spr: 2.4, rl: 2.6, vel: 1700, fam: 'akm', std: 'm_akm', ms: ['muzzle', 'sight', 'grip', 'tac'] },
  mp133t: { n: 'MP-133 택티컬 산탄총', c: 'wpn', cal: '12g', mag: 8, rpm: 82, auto: 0, spr: 5.4, rl: 2.9, vel: 960, pel: 8, int: 1, ms: ['muzzle', 'sight', 'tac'], sl: ['dot', 'holo', 'dot2', 'kobra'] },
  apb: { n: 'APB 소음 자동권총', c: 'wpn', cal: '9x18', mag: 20, rpm: 750, auto: 1, spr: 3.6, rl: 1.9, vel: 1080, sup: 1, fam: 'aps', std: 'm_aps', ms: ['tac'] },
  m1a_ebr: { n: 'M1A EBR 전술 DMR', c: 'wpn', cal: '7.62x51', mag: 20, rpm: 330, auto: 0, spr: .95, rl: 2.5, vel: 2040, fam: 'sr25', std: 'm_sr25', ms: ['muzzle', 'sight', 'grip', 'tac', 'stock'] },
  g28: { n: 'HK G28 7.62 지정사수소총', c: 'wpn', cal: '7.62x51', mag: 20, rpm: 320, auto: 0, spr: .82, rl: 2.5, vel: 2080, fam: 'sr25', std: 'm_sr25', ms: ['muzzle', 'sight', 'grip', 'tac', 'stock'] },
  ak102: { n: 'AK-102 5.56 단축 소총', c: 'wpn', cal: '5.56', mag: 30, rpm: 650, auto: 1, spr: 2.0, rl: 2.4, vel: 1780, fam: 'm4', std: 'm_m4', ext: 'm_m4x', ms: ['muzzle', 'sight', 'grip', 'tac', 'stock'] },
  kedrb: { n: '케드르-B 소음 기관단총', c: 'wpn', cal: '9x18', mag: 30, rpm: 900, auto: 1, spr: 3.0, rl: 2.0, vel: 1020, sup: 1, fam: 'kedr', std: 'm_kedr', ms: ['sight', 'tac'] },
  m1911: { n: 'Colt M1911A1 .45 권총', c: 'wpn', cal: '.45', mag: 8, rpm: 450, auto: 0, spr: 2.7, rl: 1.6, vel: 1160, fam: 'deagle', std: 'm_deagle', ms: ['muzzle'] },
  rpk74: { n: 'RPK-74M 경기관총', c: 'wpn', cal: '5.45', mag: 60, rpm: 650, auto: 1, spr: 2.3, rl: 3.1, vel: 1820, fam: 'ak', std: 'm_ak60', ext: 'm_ak60', ms: ['muzzle', 'sight', 'grip', 'tac', 'stock'] },
  mp5k: { n: 'HK MP5K-N 초소형 SMG', c: 'wpn', cal: '9x19', mag: 30, rpm: 900, auto: 1, spr: 3.4, rl: 2.0, vel: 1180, fam: 'mp5', std: 'm_mp5', ext: 'm_mp5x', ms: ['sight', 'tac'] },
  pp9: { n: 'PP-9 클린 기관단총', c: 'wpn', cal: '9x18', mag: 30, rpm: 1000, auto: 1, spr: 3.5, rl: 2.0, vel: 1080, fam: 'kedr', std: 'm_kedr', ms: ['sight', 'tac'] },
  sr1mp: { n: 'SR-1MP 규르자 권총', c: 'wpn', cal: '9x19', mag: 15, rpm: 520, auto: 0, spr: 2.4, rl: 1.6, vel: 1240, fam: 'p226', std: 'm_p226', ext: 'm_p226x', ms: ['muzzle', 'sight', 'tac'], sl: ['dot', 'holo', 'dot2', 'kobra'] },
  akmn: { n: 'AKMN 7.62 돌격소총', c: 'wpn', cal: '7.62x39', mag: 30, rpm: 600, auto: 1, spr: 2.1, rl: 2.6, vel: 1740, fam: 'akm', std: 'm_akm', ms: ['muzzle', 'sight', 'grip', 'tac', 'stock'] },
  mp5sd: { n: 'HK MP5SD 소음 기관단총', c: 'wpn', cal: '9x19', mag: 30, rpm: 800, auto: 1, spr: 2.6, rl: 2.2, vel: 1160, sup: 1, fam: 'mp5', std: 'm_mp5', ext: 'm_mp5x', ms: ['sight', 'tac', 'stock'] },
  lvoa: { n: 'M4A1 LVOA-C 커스텀', c: 'wpn', cal: '5.56', mag: 30, rpm: 800, auto: 1, spr: 1.45, rl: 2.2, vel: 1880, fam: 'm4', std: 'm_m4', ext: 'm_m4x', ms: ['muzzle', 'sight', 'grip', 'tac', 'stock'] },
  vpo101: { n: '베프르 헌터 VPO-101', c: 'wpn', cal: '7.62x51', mag: 10, rpm: 280, auto: 0, spr: 1.35, rl: 2.7, vel: 1980, fam: 'vpo101', std: 'm_vpo101', ms: ['sight'] },
  ak74c: { n: 'AK-74 클래식 돌격소총', c: 'wpn', cal: '5.45', mag: 30, rpm: 650, auto: 1, spr: 2.3, rl: 2.6, vel: 1750, fam: 'ak', std: 'm_ak', ext: 'm_ak60', ms: ['muzzle', 'sight', 'grip', 'tac', 'stock'] },
  cqbr: { n: 'MK18 CQBR 단축 소총', c: 'wpn', cal: '5.56', mag: 30, rpm: 800, auto: 1, spr: 1.9, rl: 2.2, vel: 1760, fam: 'm4', std: 'm_m4', ext: 'm_m4x', ms: ['muzzle', 'sight', 'grip', 'tac', 'stock'] },
  svds: { n: 'SVDS 접이식 저격소총', c: 'wpn', cal: '7.62R', mag: 10, rpm: 240, auto: 0, spr: .75, rl: 2.6, vel: 2120, fam: 'svd', std: 'm_svd', ext: 'm_svdx', ms: ['muzzle', 'sight', 'grip', 'tac', 'stock'] },
  mp9t: { n: 'B&T MP9 탄색 기관단총', c: 'wpn', cal: '9x19', mag: 30, rpm: 900, auto: 1, spr: 2.5, rl: 1.9, vel: 1220, fam: 'mp9', std: 'm_mp9', ms: ['muzzle', 'sight', 'tac'] },
  p226s: { n: 'SIG P226R 스테인리스', c: 'wpn', cal: '9x19', mag: 15, rpm: 510, auto: 0, spr: 2.5, rl: 1.6, vel: 1210, fam: 'p226', std: 'm_p226', ext: 'm_p226x', ms: ['muzzle', 'sight', 'tac'], sl: ['dot', 'holo', 'dot2', 'kobra'] },
  // 탄창
  m_pm: { c: 'mag', cap: 8 }, m_g17: { c: 'mag', cap: 17 }, m_g33: { c: 'mag', cap: 33 },
  m_mp5: { c: 'mag', cap: 30 }, m_mp5x: { c: 'mag', cap: 50 }, m_ak: { c: 'mag', cap: 30 }, m_ak60: { c: 'mag', cap: 60 },
  m_m4: { c: 'mag', cap: 30 }, m_m4x: { c: 'mag', cap: 60 }, m_svd: { c: 'mag', cap: 10 }, m_svdx: { c: 'mag', cap: 20 },
  m_p226: { c: 'mag', cap: 15 }, m_p226x: { c: 'mag', cap: 20 }, m_pp19: { c: 'mag', cap: 30 }, m_pp19x: { c: 'mag', cap: 40 },
  m_sv98: { c: 'mag', cap: 10 }, m_aps: { c: 'mag', cap: 20 },
  m_vss: { c: 'mag', cap: 10 }, m_vss20: { c: 'mag', cap: 20 }, m_mp7: { c: 'mag', cap: 20 }, m_mp7x: { c: 'mag', cap: 40 }, m_sks20: { c: 'mag', cap: 20 },
  m_vec: { c: 'mag', cap: 13 }, m_vec30: { c: 'mag', cap: 30 }, m_mk47: { c: 'mag', cap: 30 },
  m_sr25: { c: 'mag', cap: 20 }, m_p90: { c: 'mag', cap: 50 }, m_fn57: { c: 'mag', cap: 20 }, m_dvl: { c: 'mag', cap: 10 }, m_scarh: { c: 'mag', cap: 20 },
  m_akm: { c: 'mag', cap: 30 }, m_ump: { c: 'mag', cap: 25 }, m_deagle: { c: 'mag', cap: 8 }, m_kedr: { c: 'mag', cap: 30 }, m_m700: { c: 'mag', cap: 10 },
  m_fal: { c: 'mag', cap: 20 }, m_fal50: { c: 'mag', cap: 50 }, m_mp9: { c: 'mag', cap: 30 }, m_tt: { c: 'mag', cap: 8 }, m_aug: { c: 'mag', cap: 30 }, m_ppsh71: { c: 'mag', cap: 71 }, m_pkm100: { c: 'mag', cap: 100 }, m_vpo215: { c: 'mag', cap: 4 }, m_vpo101: { c: 'mag', cap: 10 },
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
  a939sp5: { c: 'ammo', dmg: 68, pen: 38 }, a939bp: { c: 'ammo', dmg: 58, pen: 55 },
  a46fmj: { c: 'ammo', dmg: 43, pen: 40 }, a46ap: { c: 'ammo', dmg: 35, pen: 53 },
  a762x39ps: { c: 'ammo', dmg: 57, pen: 35 }, a762x39bp: { c: 'ammo', dmg: 58, pen: 47 },
  a45fmj: { c: 'ammo', dmg: 72, pen: 25 }, a45ap: { c: 'ammo', dmg: 66, pen: 38 },
  a762x51m80: { c: 'ammo', dmg: 80, pen: 41 }, a762x51m61: { c: 'ammo', dmg: 70, pen: 64 },
  a57l191: { c: 'ammo', dmg: 58, pen: 33 }, a57ss190: { c: 'ammo', dmg: 49, pen: 42 },
  // 방어구 · 헬멧 · 방탄판
  helm1: { c: 'armor', cls: 3, dur: 30 }, helm2: { c: 'armor', cls: 4, dur: 45 },
  kiver: { c: 'armor', cls: 3, dur: 36 }, sfera: { c: 'armor', cls: 3, dur: 48 }, ulach: { c: 'armor', cls: 4, dur: 52 }, ulach_t: { c: 'armor', cls: 4, dur: 52 },
  fast: { c: 'armor', cls: 4, dur: 50 }, altyn: { c: 'armor', cls: 5, dur: 60 }, ryst: { c: 'armor', cls: 5, dur: 56 }, vulcan: { c: 'armor', cls: 6, dur: 55 }, nvg_helm: { c: 'armor', cls: 4, dur: 42 }, ratnik: { c: 'armor', cls: 4, dur: 46 }, zsh1: { c: 'armor', cls: 4, dur: 45 }, bastion: { c: 'armor', cls: 4, dur: 58 }, exfil: { c: 'armor', cls: 4, dur: 56 }, airframe: { c: 'armor', cls: 4, dur: 54 }, caiman: { c: 'armor', cls: 4, dur: 50 }, tc800: { c: 'armor', cls: 4, dur: 48 }, lshz: { c: 'armor', cls: 4, dur: 62 }, killa_helm: { c: 'armor', cls: 6, dur: 60 }, tagilla_mask: { c: 'armor', cls: 5, dur: 45 },
  paca: { c: 'armor', cls: 2, dur: 40 }, a6b2: { c: 'armor', cls: 2, dur: 32 }, zhuk: { c: 'armor', cls: 3, dur: 45 },
  kirasa: { c: 'armor', cls: 3, dur: 55 }, kirasa_g: { c: 'armor', cls: 4, dur: 62 }, b23: { c: 'armor', cls: 4, dur: 50 }, a6b3: { c: 'armor', cls: 4, dur: 52 },
  a6b13: { c: 'armor', cls: 4, dur: 60 }, trooper: { c: 'armor', cls: 4, dur: 85 }, gzhel: { c: 'armor', cls: 5, dur: 70 }, korund: { c: 'armor', cls: 5, dur: 75 }, killa_armor: { c: 'armor', cls: 5, dur: 68 }, gen4: { c: 'armor', cls: 5, dur: 82 }, redut: { c: 'armor', cls: 5, dur: 80 }, tag_arm: { c: 'armor', cls: 6, dur: 60 }, zabralo: { c: 'armor', cls: 6, dur: 95 },
  slick: { c: 'armor', cls: 0, dur: 1, ps: ['front', 'back'], dpl: 'pl_sapi' },
  jpc: { c: 'armor', cls: 0, dur: 1, ps: ['front', 'back'], dpl: 'pl_pe' },
  avs: { c: 'armor', cls: 2, dur: 40, ps: ['front', 'back'], dpl: 'pl_cer' },
  tv110: { c: 'armor', cls: 0, dur: 1, ps: ['front', 'back'], dpl: 'pl_steel' },
  thor: { c: 'armor', cls: 4, dur: 70, ps: ['front', 'back'], dpl: 'pl_esapi' },
  cpc: { c: 'armor', cls: 3, dur: 45, ps: ['front', 'back'], dpl: 'pl_ar500' },
  osprey: { c: 'armor', cls: 3, dur: 55, ps: ['front', 'back'], dpl: 'pl_sapi' },
  m2_arm: { c: 'armor', cls: 2, dur: 45, ps: ['front', 'back'], dpl: 'pl_pe' },
  mmac: { c: 'armor', cls: 2, dur: 40, ps: ['front', 'back'], dpl: 'pl_pe' },
  hexgrid: { c: 'armor', cls: 0, dur: 1, ps: ['front', 'back'], dpl: 'pl_esapi' },
  slick_tan: { c: 'armor', cls: 0, dur: 1, ps: ['front', 'back'], dpl: 'pl_esapi' },
  pl_steel: { c: 'plate', cls: 4, dur: 50 }, pl_ar500: { c: 'plate', cls: 4, dur: 64 },
  pl_pe: { c: 'plate', cls: 4, dur: 58 }, pl_cer: { c: 'plate', cls: 5, dur: 44 },
  pl_sapi: { c: 'plate', cls: 5, dur: 56 }, pl_uhmw: { c: 'plate', cls: 5, dur: 50 }, pl_esapi: { c: 'plate', cls: 6, dur: 60 }, pl_granit: { c: 'plate', cls: 6, dur: 66 },
  // 부착물 (AI 키트용)
  dot: { c: 'mod', mt: 'sight' }, s2: { c: 'mod', mt: 'sight' }, comp: { c: 'mod', mt: 'muzzle' },
  sup: { c: 'mod', mt: 'muzzle' }, grip: { c: 'mod', mt: 'grip' }, laser: { c: 'mod', mt: 'tac' },
  // 투척물
  f1: { c: 'nade', nt: 'frag', fuse: 2.6, rad: 190, dmg: 190 },
  rgd5: { c: 'nade', nt: 'frag', fuse: 3.5, rad: 205, dmg: 200 },
  m67: { c: 'nade', nt: 'frag', fuse: 4.2, rad: 235, dmg: 230 },
  vog25: { c: 'nade', nt: 'frag', fuse: 1.8, rad: 175, dmg: 185 },
  flashg: { c: 'nade', nt: 'flash', fuse: 1.9, rad: 230 },
  smokeg: { c: 'nade', nt: 'smoke', fuse: 2.0, rad: 155, dur: 14 },
  flare_g: { c: 'nade', nt: 'flare', fuse: 1.0, rad: 240, dur: 60 }
};

const CAL_AMMO = { '9x18': 'a918', '9x19': 'a919', '12g': 'a12', '5.45': 'a545', '5.56': 'a556', '7.62R': 'a762', '9x39': 'a939sp5', '4.6': 'a46fmj', '7.62x39': 'a762x39ps', '.45': 'a45fmj', '7.62x51': 'a762x51m80', '5.7': 'a57l191' };
const CAL_AP = { '9x18': 'a918', '9x19': 'a919ap', '12g': 'a12s', '5.45': 'a545bp', '5.56': 'a556ap', '7.62R': 'a762bs', '9x39': 'a939bp', '4.6': 'a46ap', '7.62x39': 'a762x39bp', '.45': 'a45ap', '7.62x51': 'a762x51m61', '5.7': 'a57ss190' };
const MAPCFG = {
  gz: { n: '그라운드 제로', scav: 15, raider: 0, pmc: [2, 2, 2], limit: 25 * 60, easy: 1 },
  factory: { n: '공장', scav: 9, raider: 1, pmc: [2, 2], limit: 20 * 60, easy: 0, factory: 1 },
  ruin: { n: '폐허 도시', scav: 14, raider: 1, pmc: [2, 2, 2], limit: 18 * 60, easy: 0 }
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
      const k = wsel([['pm', 2], ['toz', 3], ['mosin', 2], ['sks', 1.5], ['mp5', 1], ['ak', 1.2]])[0], w = mk(k);
      w.at = CAL_AMMO[DB[k].cal]; w.mag = magCap(w);
      return { w, arm: Math.random() < .3 ? mk(wsel([['paca', 3], ['a6b2', 2], ['zhuk', .5]])[0]) : null, helm: Math.random() < .2 ? mk('helm1') : null, bag: Math.random() < .3 ? 'bag1' : null, rolls: ri(1, 3), rich: 0 };
    }
  },
  raider: {
    n: '레이더', fac: 'raider', hp: { head: 35, thorax: 85, body: 380 }, spr: 6.5, react: [.6, .95], sight: 720, turn: 4,
    kit() {
      const k = wsel([['ak', 3], ['m4', 2], ['mp7', 1.2], ['vss', .8], ['svd', .6], ['mp5', 1]])[0], w = mk(k);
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
      const k = wsel([['m4', 3], ['ak', 3], ['mp7', 1.2], ['vss', .7], ['sks', .8], ['mp5', 1.5], ['svd', .6]])[0], w = mk(k);
      w.at = Math.random() < .35 ? CAL_AP[DB[k].cal] : CAL_AMMO[DB[k].cal];
      if (DB[k].ext && Math.random() < .35) w.mg = DB[k].ext;
      for (const mk_ of ['dot', 's2', 'comp', 'sup', 'grip', 'laser'].sort(() => Math.random() - .5).slice(0, ri(1, 3))) {
        const m = mk(mk_); if (compat(w, m) && !w.mods[DB[mk_].mt]) w.mods[DB[mk_].mt] = m;
      }
      w.mag = magCap(w);
      return { w, arm: armP(wsel([['b23', 3], ['gzhel', 1.5], ['a6b13', 1], ['korund', .4], ['avs', .6], ['jpc', .5], ['tv110', .5], ['slick', .4]])[0]), helm: mk(Math.random() < .75 ? 'helm2' : 'helm1'), bag: Math.random() < .75 ? (Math.random() < .4 ? 'bag3' : 'bag2') : null, rolls: ri(2, 4), rich: 1 };
    }
  },
  boss: {
    n: '보스 콜론타이', fac: 'raider', hp: { head: 65, thorax: 160, body: 680 }, spr: 4.8, react: [.45, .75], sight: 780, turn: 5.5,
    kit() {
      const k = Math.random() < .6 ? 'rpk' : 'pp19', w = mk(k);
      w.at = CAL_AP[DB[k].cal]; if (DB[k].ext) w.mg = DB[k].ext;
      w.mag = magCap(w);
      return { w, arm: armP(Math.random() < .6 ? 'korund' : 'a6b13'), helm: mk(Math.random() < .5 ? 'altyn' : 'bastion'), bag: 'bag3', rolls: 5, rich: 1 };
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

function genFactory(R) {
  const W = 68, H = 64, m = new Uint8Array(W * H).fill(6); R.W = W; R.H = H; R.map = m; R.rooms = [];
  const id = (x, y) => y * W + x, inb = (x, y) => x > 0 && y > 0 && x < W - 1 && y < H - 1;
  const M2 = new Uint8Array(W * H), M3 = new Uint8Array(W * H), MB = new Uint8Array(W * H);
  const BM0 = new Uint8Array(W * H), BM1 = new Uint8Array(W * H), BM2 = new Uint8Array(W * H);
  R.map2 = M2; R.map3 = M3; R.mapB1 = MB; R.layers = { '-1': MB, 0: m, 1: M2, 2: M3 }; R.bldMap = { 0: BM0, 1: BM1, 2: BM2 };
  R.blds = []; R.links = []; R.props = []; R.doors = []; R.geo = { blds: [], cars: [], b1Props: [] };
  const F = (x, y, w, h, v, arr) => { const a = arr || m; for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) if (inb(xx, yy)) a[id(xx, yy)] = v; };
  const room = (x, y, w, h, arr, bm, bid) => { const a = arr || m; F(x, y, w, h, 1, a); F(x + 1, y + 1, w - 2, h - 2, 2, a); if (bm) F(x, y, w, h, bid || 1, bm); };
  const addLink = (fz, tz, tx, ty, bx, by, kind, label) => {
    const fM = R.layers[fz], tM = R.layers[tz];
    if (fM) F(tx - 1, ty - 1, 3, 3, 2, fM);
    if (tM) F(bx - 1, by - 1, 3, 3, 2, tM);
    R.links.push({ fromZ: fz, toZ: tz, tx, ty, bx, by, x: tx, y: ty, kind: kind || 'stair', label: label || '' });
  };
  const addSwingDoor = (z, tx, ty, dw, dh, horiz, name, steel, key) => {
    const zz = z || 0, M_ = R.layers[zz]; if (!M_) return; F(tx, ty, dw, dh, 2, M_);
    R.doors.push({ id: 'd' + R.doors.length, name: name || '공장 문', key: key || null, locked: !!key, open: false, z: zz, x: (tx + dw / 2) * T, y: (ty + dh / 2) * T, w: dw * T, h: dh * T, horiz: !!horiz, steel: !!steel });
  };
  room(16, 8, 35, 40, m, BM0, 1);
  room(2, 11, 16, 8, m, BM0, 1); F(16, 13, 2, 4, 2, m);
  F(9, 11, 1, 8, 1, m); addSwingDoor(0, 9, 14, 1, 2, false, '게이트 3 내문', true);
  F(15, 11, 1, 8, 1, m); addSwingDoor(0, 15, 14, 1, 2, false, '게이트 3 외문', true);
  room(49, 6, 16, 8, m, BM0, 1); F(49, 8, 2, 4, 2, m); addSwingDoor(0, 50, 9, 1, 2, false, '게이트 1 통로문', true);
  room(49, 17, 14, 7, m, BM0, 1); F(49, 19, 2, 3, 2, m); addSwingDoor(0, 50, 19, 1, 2, false, '게이트 2 문', true);
  F(4, 23, 13, 12, 1, m); F(5, 24, 11, 10, 3, m); addSwingDoor(0, 16, 27, 1, 2, false, '중정 연결문', true);
  room(4, 34, 15, 21, m, BM0, 2); F(4, 43, 15, 1, 1, m); F(11, 34, 1, 21, 1, m);
  addSwingDoor(0, 18, 37, 1, 2, false, '샤워실 동쪽 문', false); addSwingDoor(0, 18, 47, 1, 2, false, '탈의실 동쪽 문', false);
  addSwingDoor(0, 8, 34, 2, 1, true, '중정 남쪽 문', true); addSwingDoor(0, 11, 38, 1, 2, false, '샤워실 내부문', false);
  addSwingDoor(0, 11, 48, 1, 2, false, '탈의실 내부문', false); addSwingDoor(0, 7, 43, 2, 1, true, '사무실 1F 연결문', false);
  room(6, 53, 9, 10, m, BM0, 1); F(8, 53, 4, 2, 2, m); addSwingDoor(0, 9, 54, 2, 1, true, '게이트 0 철문', true);
  room(27, 46, 8, 11, m, BM0, 1); F(29, 46, 3, 2, 2, m); addSwingDoor(0, 29, 47, 2, 1, true, '게이트 5 문', true);
  room(49, 22, 10, 23, m, BM0, 1); F(49, 26, 2, 3, 2, m); F(49, 36, 2, 3, 2, m);
  room(47, 43, 16, 9, m, BM0, 1); F(47, 45, 3, 3, 2, m); F(53, 43, 2, 2, 2, m); addSwingDoor(0, 53, 43, 2, 1, true, '의무 텐트 문', true);
  F(17, 22, 32, 1, 1, m); F(22, 22, 4, 1, 2, m); F(35, 22, 5, 1, 2, m); F(45, 22, 3, 1, 2, m);
  F(30, 23, 1, 24, 1, m); F(30, 27, 1, 4, 2, m); F(30, 38, 1, 4, 2, m);
  room(6, 26, 13, 19, M2, BM1, 2); F(12, 27, 1, 17, 1, M2); F(7, 35, 11, 1, 1, M2);
  addSwingDoor(1, 12, 30, 1, 2, false, '사무실 2F 북문', false); addSwingDoor(1, 12, 39, 1, 2, false, '사무실 2F 남문', false); addSwingDoor(1, 8, 35, 2, 1, true, '사무실 2F 복도문', false);
  for (let yy = 28; yy <= 42; yy += 4) M2[id(18, yy)] = 9;
  addLink(0, 1, 15, 38, 15, 39, 'stair', '사무실 서쪽 계단 1F↔2F'); addLink(0, 1, 15, 49, 15, 42, 'stair', '사무실 남쪽 계단 1F↔2F');
  room(35, 21, 15, 9, M2, BM1, 1); F(42, 22, 1, 7, 1, M2); addSwingDoor(1, 42, 24, 1, 2, false, '컨트롤룸 문', true);
  for (let xx = 37; xx <= 47; xx += 3) { M2[id(xx, 21)] = 9; M2[id(xx, 29)] = 9; }
  addLink(0, 1, 47, 26, 46, 26, 'stair', '컨트롤룸 계단');
  room(19, 42, 8, 6, M2, BM1, 1); M2[id(22, 42)] = 9; M2[id(24, 42)] = 9; addLink(0, 1, 20, 45, 21, 45, 'stair', '남쪽 발코니 계단');
  room(5, 26, 14, 25, M3, BM2, 2); F(11, 27, 1, 23, 1, M3); F(6, 34, 12, 1, 1, M3); F(6, 42, 12, 1, 1, M3);
  addSwingDoor(2, 11, 29, 1, 2, false, '사무실 3F 금고방', true, 'k_office'); addSwingDoor(2, 11, 37, 1, 2, false, '사무실 3F 중앙방', false);
  addSwingDoor(2, 11, 45, 1, 2, false, '사무실 3F 남방', false); addSwingDoor(2, 14, 34, 2, 1, true, '3F 복도 북문', false); addSwingDoor(2, 14, 42, 2, 1, true, '3F 복도 남문', false);
  for (let yy = 28; yy <= 47; yy += 4) M3[id(18, yy)] = 9;
  addLink(1, 2, 15, 29, 15, 30, 'stair', '사무실 계단 2F↔3F');
  F(18, 12, 32, 4, 2, M3); F(18, 22, 32, 4, 2, M3); F(18, 36, 32, 3, 2, M3);
  F(20, 12, 4, 30, 2, M3); F(31, 12, 4, 30, 2, M3); F(43, 12, 4, 30, 2, M3);
  addSwingDoor(2, 18, 28, 1, 2, false, '3F 캣워크 출입문', true); addLink(1, 2, 37, 24, 38, 24, 'stair', '컨트롤룸→캣워크 3F');
  room(33, 5, 10, 16, MB); room(22, 10, 14, 10, MB);
  room(16, 18, 30, 29, MB);
  F(32, 12, 4, 4, 2, MB); F(35, 17, 5, 4, 2, MB); F(24, 17, 6, 3, 2, MB);
  F(25, 22, 8, 14, 1, MB); F(26, 23, 6, 12, 2, MB); F(25, 27, 1, 3, 2, MB); F(32, 27, 1, 3, 2, MB); F(28, 22, 2, 1, 2, MB); F(28, 35, 2, 1, 2, MB);
  F(36, 20, 1, 20, 1, MB); F(36, 24, 1, 4, 2, MB); F(36, 34, 1, 4, 2, MB);
  room(4, 32, 14, 22, MB); F(15, 35, 4, 3, 2, MB); F(15, 43, 4, 3, 2, MB); F(10, 36, 1, 14, 1, MB); addSwingDoor(-1, 10, 42, 1, 2, false, '카메라 벙커 문', true);
  addLink(0, -1, 25, 14, 25, 15, 'stair', '북서 지하 계단'); addLink(0, -1, 38, 14, 38, 15, 'stair', 'Cellars 지하 계단');
  addLink(0, -1, 20, 38, 20, 39, 'stair', '서쪽 지하 계단'); addLink(0, -1, 42, 39, 42, 40, 'stair', '동쪽 지하 계단'); addLink(0, -1, 8, 48, 8, 47, 'stair', '사무실 지하 계단');
  for (const [px, py, pw, ph, kd, z] of [[20, 10, 4, 3, 'silo', 0], [31, 10, 4, 3, 'silo', 0], [42, 10, 4, 3, 'silo', 0], [22, 25, 4, 4, 'silo', 0], [22, 31, 4, 4, 'silo', 0], [22, 39, 4, 4, 'silo', 0], [33, 26, 3, 2, 'forklift', 0], [41, 30, 3, 2, 'forklift', 0], [34, 33, 4, 3, 'machinery', 0], [41, 41, 4, 3, 'silo', 0], [36, 17, 4, 2, 'container', 0], [44, 24, 2, 5, 'container', 0], [53, 25, 2, 4, 'crate_stack', 0], [53, 34, 2, 4, 'crate_stack', 0], [7, 26, 4, 2, 'container', 0], [11, 30, 3, 2, 'crate_stack', 0], [50, 46, 4, 3, 'medtent', 0], [57, 46, 2, 3, 'medbed', 0], [6, 36, 2, 3, 'bench', 0], [6, 49, 2, 2, 'crate_stack', 0], [8, 29, 3, 2, 'desk', 1], [8, 39, 3, 2, 'shelf', 1], [7, 29, 3, 2, 'desk', 2], [7, 37, 3, 2, 'desk', 2], [7, 46, 3, 2, 'shelf', 2], [18, 28, 3, 3, 'silo', -1], [18, 33, 3, 3, 'silo', -1], [28, 25, 2, 2, 'machinery', -1], [39, 30, 4, 2, 'pipe', -1]]) R.props.push({ x: px, y: py, w: pw, h: ph, kind: kd, z });
  const [sx, sy] = pick([[58, 9], [56, 20], [18, 14], [30, 52], [10, 29], [45, 34]]);
  R.spawn = { x: (sx + .5) * T, y: (sy + .5) * T };
  R.exts = [{ n: 'Gate 3', px: 5 * T, py: 14.5 * T }, { n: 'Gate 0', px: 10 * T, py: 59.5 * T }, { n: 'Med Tent Gate (Gate 4)', px: 59 * T, py: 47 * T }];
}

function genGZ(R) {
  const S=2,W=70*S,H=92*S,m=new Uint8Array(W*H).fill(6);R.W=W;R.H=H;R.map=m;R.rooms=[];const id=(x,y)=>y*W+x;
  const M2=new Uint8Array(W*H),M3=new Uint8Array(W*H),MB=new Uint8Array(W*H);
  const BM0=new Uint8Array(W*H),BM1=new Uint8Array(W*H),BM2=new Uint8Array(W*H);
  R.map2=M2;R.map3=M3;R.mapB1=MB;R.layers={'-1':MB,0:m,1:M2,2:M3};R.bldMap={0:BM0,1:BM1,2:BM2};
  R.blds=[];R.links=[];R.stairs=[];R.props=[];R.doors=[];
  const geo={outer:null,roads:[],plazas:[[49*S,27*S,3.5*S]],parks:[[49,17,6.5],[49,25,8.5],[49,33,7.5],[53,27,5.5],[45,25,5.5],[47,13,4],[51,37,4.5]].map(([x,y,r])=>[x*S,y*S,r*S]),blds:[],cars:[],b1Props:[]};R.geo=geo;
  const inb=(x,y)=>x>0&&y>0&&x<W-1&&y<H-1;
  const F=(x,y,w,h,v,arr)=>{const a=arr||m;for(let yy=y;yy<y+h;yy++)for(let xx=x;xx<x+w;xx++)if(inb(xx,yy))a[id(xx,yy)]=v};
  const poly=(pts,v)=>{for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){let c=false;for(let i=0,j=pts.length-1;i<pts.length;j=i++){const[xi,yi]=pts[i],[xj,yj]=pts[j];if((yi>y+.5)!==(yj>y+.5)&&x+.5<(xj-xi)*(y+.5-yi)/(yj-yi)+xi)c=!c}if(c)m[id(x,y)]=v}};
  const disc=(cx,cy,r,v,arr)=>{const a=arr||m;for(let y=Math.floor(cy-r);y<=cy+r;y++)for(let x=Math.floor(cx-r);x<=cx+r;x++)if(inb(x,y)&&(x-cx)**2+(y-cy)**2<=r*r)a[id(x,y)]=v};
  const spl=(p,n)=>{const o=[];for(let i=0;i<p.length-1;i++){const a=p[Math.max(0,i-1)],b=p[i],c=p[i+1],d=p[Math.min(p.length-1,i+2)];for(let k=0;k<n;k++){const t=k/n,t2=t*t,t3=t2*t;o.push([0,1].map(q=>.5*(2*b[q]+(-a[q]+c[q])*t+(2*a[q]-5*b[q]+4*c[q]-d[q])*t2+(-a[q]+3*b[q]-3*c[q]+d[q])*t3)))}}o.push(p[p.length-1]);return o};
  const road=(p,w)=>{const pts=spl(p.map(([x,y])=>[x*S,y*S]),14);geo.roads.push({pts,w});for(const[x,y]of pts)disc(x,y,w/2,3)};
  const outerPts=[[16,10],[22,4],[34,2],[48,2],[56,5],[58,12],[60,18],[66,22],[66,34],[62,38],[63,45],[56,47],[53,54],[54,61],[59,68],[63,75],[60,86],[53,90],[42,90],[36,84],[28,83],[18,79],[14,70],[12,62],[4,58],[3,50],[3,18],[9,15]].map(([x,y])=>[x*S,y*S]);
  geo.outer=outerPts;poly(outerPts,0);
  const park=new Set();for(const[cx,cy,r]of geo.parks)for(let y=cy-r;y<=cy+r;y++)for(let x=cx-r;x<=cx+r;x++)if((x-cx)**2+(y-cy)**2<=r*r)park.add(id(x,y));
  for(const k of park)if(m[k]===0&&Math.random()<.22)m[k]=5;
  road([[20,6],[30,6],[40,6],[50,7]],6);
  road([[36,6],[38,15],[37,26],[36,37],[37,48],[38,59],[42,69],[47,78],[52,84]],8);
  road([[50,7],[56,12],[57,21],[56,31],[58,41],[62,43]],6);
  road([[36,39],[45,41],[53,42],[58,41]],6);
  road([[5,19],[5,32],[5,45],[5,53]],5);
  road([[11,18],[11,31],[11,44],[11,55],[16,60],[22,62]],5);
  for(let y=40;y<=106;y++)if(y%14<11)for(const x of[15,16])if(m[id(x,y)]===0||m[id(x,y)]===3)m[id(x,y)]=4;
  road([[11,34],[20,34],[29,35],[37,35]],5);
  road([[11,53],[19,55],[28,57],[37,57]],5);
  road([[22,62],[30,63],[38,61]],5);
  road([[18,74],[26,77],[35,77],[45,78]],5);
  road([[38,59],[47,59],[54,64],[57,73],[56,82],[52,84]],5);
  road([[42,13],[47,18],[49,27],[49,35],[48,41]],3);
  road([[44,24],[49,27],[55,28]],3);
  disc(49*S,27*S,3.5*S,3);
  let nextBid=1;
  const open=v=>v===0||v===3;
  const regBld=(name,bx,by,bw,bh,fl,cars,chms,parts,doorsSpec)=>{
   const bid=nextBid++;
   const b={id:bid,name,x:bx,y:by,w:bw,h:bh,fl:fl||1,cars:!!cars,chms:chms||[]};
   geo.blds.push(b);R.blds.push(b);
   for(let y=by;y<by+bh;y++)for(let x=bx;x<bx+bw;x++)if(inb(x,y)){
    const edge=(x===bx||y===by||x===bx+bw-1||y===by+bh-1);
    m[id(x,y)]=edge?1:2;BM0[id(x,y)]=bid;
   }
   if(cars){
    R.rooms.push({x:bx+1,y:by+1,w:bw-2,h:bh-2,bid});
    for(let y=by+2;y<by+bh-3;y+=4)for(let x=bx+2;x<bx+bw-4;x+=5){
     if(x+3<bx+bw-1){F(x,y,3,2,4);geo.cars.push({x,y,w:3,h:2,kind:'car'})}
    }
   }else if(parts&&parts.length){
    for(const p of parts){
     const[rx,ry,rw,rh,op]=p;
     for(let y=ry;y<ry+rh;y++)for(let x=rx;x<rx+rw;x++)if(inb(x,y)){
      if(x===rx||y===ry||x===rx+rw-1||y===ry+rh-1)m[id(x,y)]=1;else m[id(x,y)]=2;
      BM0[id(x,y)]=bid;
     }
     R.rooms.push({x:rx+1,y:ry+1,w:Math.max(1,rw-2),h:Math.max(1,rh-2),bid});
     if(op){for(const[ox,oy,ow,oh]of op)F(ox,oy,ow,oh,2)}
    }
   }else{
    const midY=by+Math.floor(bh/2);
    if(bh>=10&&bw>=10){
     for(let x=bx+1;x<bx+bw-1;x++)m[id(x,midY)]=1;
     const gx=bx+Math.floor(bw/2);m[id(gx,midY)]=2;m[id(gx+1,midY)]=2;
     R.rooms.push({x:bx+1,y:by+1,w:bw-2,h:midY-by-1,bid});
     R.rooms.push({x:bx+1,y:midY+1,w:bw-2,h:by+bh-midY-2,bid});
    }else R.rooms.push({x:bx+1,y:by+1,w:Math.max(1,bw-2),h:Math.max(1,bh-2),bid});
   }
   for(const[c,s]of chms||[]){
    for(let j=0;j<s+2;j++)for(let i=0;i<s+2;i++){
     if(i+j>s+1)continue;
     const x=(c===0||c===3)?bx+i:bx+bw-1-i,y=(c===0||c===1)?by+j:by+bh-1-j;
     if(inb(x,y)){m[id(x,y)]=i+j<s?3:1;if(i+j<s)BM0[id(x,y)]=0}
    }
   }
   for(const[dx,dy,dw,dh]of doorsSpec||[]){
    F(dx,dy,dw,dh,2);
    if(!cars){
     const onTop=(dy===by),onBot=(dy+dh>=by+bh),onLft=(dx===bx),onRgt=(dx+dw>=bx+bw);
     const hz=onTop||onBot;
     if(hz||onLft||onRgt){
      const cx=(dx+dw/2)*T,cy=(dy+dh/2)*T;
      R.doors.push({id:'d'+R.doors.length,name:name+' 문',s:'문',key:null,locked:false,open:false,z:0,x:cx,y:cy,w:dw*T,h:dh*T,horiz:hz});
     }
    }
   }
   return b;
  };
  const carveJoin=(x,y,w,h,bid)=>{for(let yy=y;yy<y+h;yy++)for(let xx=x;xx<x+w;xx++)if(inb(xx,yy)&&m[id(xx,yy)]!==6){m[id(xx,yy)]=2;if(bid)BM0[id(xx,yy)]=bid}};
  const addUpper=(arr,bm,bid,bx,by,bw,bh,doors2)=>{
   for(let y=by;y<by+bh;y++)for(let x=bx;x<bx+bw;x++)if(inb(x,y)){
    const edge=(x===bx||y===by||x===bx+bw-1||y===by+bh-1);
    arr[id(x,y)]=edge?1:2;bm[id(x,y)]=bid;
   }
   for(const[ox,oy,ow,oh]of doors2||[])F(ox,oy,ow,oh,2,arr);
  };
  const addWindows=(arr)=>{
   for(let y=2;y<H-2;y++)for(let x=2;x<W-2;x++){
    const k=id(x,y);if(arr[k]!==1)continue;
    const n=arr[id(x,y-1)],s=arr[id(x,y+1)],w=arr[id(x-1,y)],e=arr[id(x+1,y)];
    const horiz=((n===2&&s===0)||(n===0&&s===2))&&(w===1||w===9)&&(e===1||e===9);
    const vert=((w===2&&e===0)||(w===0&&e===2))&&(n===1||n===9)&&(s===1||s===9);
    if((horiz||vert)&&((x+y)%3===0))arr[k]=9;
   }
  };
  const addLink=(fromZ,toZ,bx,by,tx,ty,kind,label)=>{
   R.links.push({id:R.links.length,fromZ,toZ,x:bx,y:Math.min(by,ty),bx,by,tx,ty,kind:kind||'stair',label:label||''});
   if(fromZ===0&&toZ===1)R.stairs.push({x:bx,y:Math.min(by,ty),bx,by,tx,ty,fromZ,toZ});
  };
  regBld('엘리멘탈 글로벌',25*S,8*S,12*S,6*S,1,false,[[0,2*S],[1,2*S]],
   [[25*S,8*S,6*S,6*S,[[31*S-1,10*S,2,2]]],[31*S,8*S,6*S,6*S,[[31*S,10*S,2,2]]]],
   [[29*S,8*S,2,2],[33*S,8*S,2,2],[29*S,14*S-1,2,2],[34*S,14*S-1,2,2]]);
  regBld('EMERCOM 텐트',19*S,8*S,5*S,4*S,1,false,[],[],[[21*S,8*S,2,2],[21*S,12*S-1,2,2]]);
  const bSky1=regBld('스카이사이드',14*S,15*S,18*S,8*S,2,false,[[1,3*S]],
   [[14*S,15*S,9*S,8*S,[[23*S-1,18*S,2,2]]],[23*S,15*S,9*S,8*S,[[23*S,18*S,2,2]]]],
   [[18*S,15*S,2,2],[26*S,15*S,2,2],[32*S-1,19*S,2,2],[20*S,23*S-1,2,2]]);
  const bSky2=regBld('ASAP 와이너리',14*S,22*S,10*S,10*S,2,false,[[3,2*S]],
   [[14*S,22*S,10*S,5*S,[[18*S,27*S-1,2,2]]],[14*S,27*S,10*S,5*S,[[18*S,27*S,2,2]]]],
   [[14*S,26*S,2,2],[24*S-1,25*S,2,2],[19*S,32*S-1,2,2]]);
  carveJoin(17*S,22*S,4,4,bSky1.id);
  regBld('스카이사이드 서관',25*S,25*S,7*S,7*S,1,false,[],[],[[25*S,28*S,2,2],[32*S-1,28*S,2,2],[28*S,32*S-1,2,2]]);
  addUpper(M2,BM1,bSky1.id,15*S,16*S,16*S,7*S);
  addUpper(M2,BM1,bSky2.id,15*S,22*S,8*S,9*S);
  carveJoin(17*S,22*S,4,3,0);F(17*S,22*S,4,3,2,M2);
  addLink(0,1,18*S,20*S,18*S,19*S,'stair','스카이사이드 2F');
  const bTG=regBld('테라그룹',58*S,18*S,8*S,14*S,2,false,[[1,2*S]],
   [[58*S,18*S,8*S,7*S,[[61*S,25*S-1,2,2]]],[58*S,25*S,8*S,7*S,[[61*S,25*S,2,2]]]],
   [[58*S,21*S,2,2],[58*S,28*S,2,2],[61*S,32*S-1,2,2]]);
  addUpper(M2,BM1,bTG.id,58*S+1,19*S,7*S-1,12*S);
  addLink(0,1,60*S,23*S,60*S,22*S,'stair','테라그룹 2F');
  regBld('커피 매니악',46*S,34*S,6*S,5*S,1,false,[],[],[[46*S,36*S,2,2],[52*S-1,36*S,2,2],[48*S,34*S,2,2],[48*S,39*S-1,2,2]]);
  const bFus=regBld('퓨전',14*S,37*S,12*S,14*S,2,false,[[0,2*S]],
   [[14*S,37*S,12*S,7*S,[[19*S,44*S-1,2,2]]],[14*S,44*S,12*S,7*S,[[19*S,44*S,2,2]]]],
   [[14*S,41*S,2,2],[20*S,37*S,2,2],[26*S-1,40*S,2,2],[20*S,51*S-1,2,2]]);
  const bOas=regBld('오아시스',26*S,37*S,8*S,9*S,2,false,[],[],[[26*S,40*S,2,2],[34*S-1,41*S,2,2],[30*S,37*S,2,2]]);
  regBld('Oeille',26*S,46*S,8*S,9*S,1,false,[],[],[[26*S,50*S,2,2],[34*S-1,50*S,2,2],[30*S,55*S-1,2,2]]);
  carveJoin(25*S,40*S,3,3,bFus.id);carveJoin(29*S,45*S,3,3,bOas.id);
  addUpper(M2,BM1,bFus.id,15*S,38*S,18*S,8*S);
  addLink(0,1,19*S,41*S,19*S,40*S,'stair','퓨전 2F');
  const bEmp=regBld('엠파이어',42*S,44*S,12*S,13*S,2,false,[[0,2*S],[1,2*S]],
   [[42*S,44*S,6*S,13*S,[[48*S-1,50*S,2,2]]],[48*S,44*S,6*S,13*S,[[48*S,50*S,2,2]]]],
   [[42*S,49*S,2,2],[47*S,44*S,2,2],[54*S-1,49*S,2,2],[47*S,57*S-1,2,2]]);
  regBld('타르뱅크',39*S,50*S,4*S,6*S,1,false,[],[],[[39*S,52*S,2,2],[43*S-1,52*S,2,2]]);
  carveJoin(42*S,52*S,3,3,bEmp.id);
  const bGag=regBld('가가린 호텔',42*S,62*S,10*S,8*S,2,false,[[1,2*S]],
   [[42*S,62*S,10*S,4*S,[[46*S,66*S-1,2,2]]],[42*S,66*S,10*S,4*S,[[46*S,66*S,2,2]]]],
   [[42*S,65*S,2,2],[46*S,62*S,2,2],[52*S-1,66*S,2,2],[46*S,70*S-1,2,2]]);
  addUpper(M2,BM1,bEmp.id,43*S,45*S,10*S,11*S);
  addLink(0,1,46*S,48*S,46*S,47*S,'stair','엠파이어 2F');
  addUpper(M2,BM1,bGag.id,43*S,63*S,8*S,6*S);
  addLink(0,1,45*S,65*S,45*S,64*S,'stair','가가린 호텔 2F');
  regBld('주차장',23*S,59*S,12*S,7*S,1,true,[],[],[[23*S,62*S,2,2],[35*S-1,62*S,2,2],[28*S,59*S,2,2],[28*S,66*S-1,2,2]]);
  const bCap1=regBld('캐피털 인사이트',17*S,67*S,12*S,11*S,3,false,[[3,4*S]],
   [[17*S,67*S,12*S,6*S,[[22*S,73*S-1,2,2]]],[17*S,73*S,12*S,5*S,[[22*S,73*S,2,2]]]],
   [[22*S,67*S,2,2],[29*S-1,71*S,2,2],[24*S,78*S-1,2,2]]);
  regBld('캐피털 동관',28*S,69*S,9*S,9*S,3,false,[[2,2*S]],[[28*S,69*S,9*S,9*S,[]]],[[28*S,73*S,2,2],[37*S-1,73*S,2,2],[32*S,69*S,2,2]]);
  carveJoin(28*S,72*S,3,3,bCap1.id);
  addUpper(M2,BM1,bCap1.id,18*S,68*S,18*S,9*S);
  addLink(0,1,21*S,71*S,21*S,70*S,'stair','캐피털 2F');
  addUpper(M3,BM2,bCap1.id,21*S,69*S,13*S,7*S);
  addLink(1,2,25*S,72*S,25*S,71*S,'stair','캐피털 3F');
  regBld('나카타니',41*S,79*S,13*S,9*S,1,false,[[0,2*S],[2,2*S]],
   [[41*S,79*S,7*S,9*S,[[48*S-1,83*S,2,2]]],[48*S,79*S,6*S,9*S,[[48*S,83*S,2,2]]]],
   [[46*S,79*S,2,2],[41*S,84*S,2,2],[54*S-1,83*S,2,2],[49*S,88*S-1,2,2]]);
  addWindows(M2);addWindows(M3);
  const addSwingDoor=(z,tx,ty,dw,dh,horiz,name,steel,key,sName)=>{
   const zz=z||0,M_=R.layers[zz];if(!M_)return;
   F(tx,ty,dw,dh,2,M_);
   R.doors.push({id:'d'+R.doors.length,name:name||'실내 문',s:sName||'문',key:key||null,locked:!!key,open:false,z:zz,x:(tx+dw/2)*T,y:(ty+dh/2)*T,w:dw*T,h:dh*T,horiz:!!horiz,steel:!!steel});
  };
  const wallPart=(arr,x,y,w,h,dx,dy,dw,dh,z,hz,nm,st,key,sName)=>{
   for(let yy=y;yy<y+h;yy++)for(let xx=x;xx<x+w;xx++)if(inb(xx,yy)&&arr[id(xx,yy)]===2)arr[id(xx,yy)]=1;
   addSwingDoor(z,dx,dy,dw,dh,hz,nm,st,key,sName);
  };
  wallPart(M2,44,33,1,12,44,37,1,2,1,false,'스카이사이드 2F 사무실',false);
  wallPart(M2,118,48,12,1,122,48,2,1,1,true,'테라그룹 2F 잠긴 연구실',true,'k_office','연구실');
  wallPart(M2,46,77,1,14,46,83,1,2,1,false,'퓨전 2F 사무실',false);
  wallPart(M2,87,100,18,1,95,100,2,1,1,true,'엠파이어 2F 잠긴 무기고',true,'k_armory','무기고');
  wallPart(M2,94,127,1,10,94,131,1,2,1,false,'가가린 호텔 2F 스위트',false);
  wallPart(M2,52,137,1,16,52,144,1,2,1,false,'캐피털 2F 복도',true);
  wallPart(M3,54,139,1,12,54,144,1,2,2,false,'캐피털 3F 전망실',true);
  addSwingDoor(0,61,20,2,2,false,'유니티은행 잠긴 금고실',true,'k_vault','금고실');
  addSwingDoor(0,45,36,2,2,false,'스카이사이드 내부 문',false);
  addSwingDoor(0,36,53,2,2,true,'와이너리 저장고 문',false);
  addSwingDoor(0,122,49,2,2,true,'테라그룹 연구동 문',true);
  addSwingDoor(0,38,87,2,2,true,'퓨전 내부 문',false);
  addSwingDoor(0,95,100,2,2,false,'엠파이어 중앙 문',true);
  addSwingDoor(0,92,131,2,2,true,'가가린 호텔 로비 문',false);
  addSwingDoor(0,44,145,2,2,true,'캐피털 인사이트 로비 문',true);
  addSwingDoor(0,95,166,2,2,false,'나카타니 내부 문',true);
  const addProp=(kind,x,y,w,h,z,cover,tall)=>{
   const zz=z||0,M_=R.layers[zz];if(!M_)return;
   for(let yy=y;yy<y+h;yy++)for(let xx=x;xx<x+w;xx++){
    if(!inb(xx,yy))return;
    const v=M_[id(xx,yy)];
    if(zz===0?(v!==2&&v!==0&&v!==3):zz<0?(v!==2&&v!==3):(v!==2))return;
    for(const lk of R.links)if(Math.abs(xx-lk.bx)<=1&&Math.abs(yy-lk.by)<=1&&(lk.fromZ===zz||lk.toZ===zz))return;
    for(const d of R.doors)if((d.z||0)===zz&&hyp((xx+.5)*T-d.x,(yy+.5)*T-d.y)<T*1.6)return;
   }
   R.props.push({kind,x,y,w,h,z:zz,cover:!!cover,tall:!!tall});
  };
  addProp('counter',53,21,6,1,0,1,0);addProp('counter',64,21,6,1,0,1,0);addProp('desk',54,24,3,2,0,1,0);addProp('desk',66,24,3,2,0,1,0);
  addProp('medbed',40,18,2,3,0,0,0);addProp('medbed',44,18,2,3,0,0,0);addProp('sandbag',38,14,4,1,0,1,0);addProp('sandbag',98,13,4,1,0,1,0);
  addProp('desk',31,34,3,2,0,1,0);addProp('desk',39,34,3,2,0,1,0);addProp('counter',49,33,5,1,0,1,0);addProp('shelf',56,33,2,5,0,1,1);
  addProp('shelf',31,47,2,5,0,1,1);addProp('shelf',39,47,2,5,0,1,1);addProp('counter',33,58,6,1,0,1,0);addProp('table',32,60,2,2,0,0,0);addProp('table',40,60,2,2,0,0,0);
  addProp('desk',34,34,3,2,1,1,0);addProp('desk',44,35,3,2,1,1,0);addProp('shelf',54,35,2,4,1,1,1);addProp('desk',33,50,3,2,1,1,0);
  addProp('lab',119,40,3,2,0,1,1);addProp('lab',126,40,3,2,0,1,1);addProp('counter',120,45,6,1,0,1,0);addProp('lab',120,54,3,2,0,1,1);addProp('desk',126,57,3,2,0,1,0);
  addProp('lab',120,42,3,2,1,1,1);addProp('lab',125,48,3,2,1,1,1);addProp('desk',121,55,3,2,1,1,0);
  addProp('counter',94,70,5,1,0,1,0);addProp('table',95,73,2,2,0,0,0);addProp('table',99,73,2,2,0,0,0);
  addProp('bench',94,48,3,1,0,0,0);addProp('bench',100,48,3,1,0,0,0);addProp('bench',94,60,3,1,0,0,0);addProp('bench',100,60,3,1,0,0,0);
  addProp('desk',32,78,3,2,0,1,0);addProp('desk',42,78,3,2,0,1,0);addProp('shelf',32,92,5,1,0,1,1);addProp('desk',42,92,3,2,0,1,0);
  addProp('counter',56,77,5,1,0,1,0);addProp('table',56,82,2,2,0,0,0);addProp('shelf',56,96,2,5,0,1,1);addProp('shelf',62,96,2,5,0,1,1);
  addProp('desk',34,79,3,2,1,1,0);addProp('desk',48,79,3,2,1,1,0);addProp('shelf',58,79,2,4,1,1,1);
  addProp('counter',87,93,5,1,0,1,0);addProp('desk',100,93,3,2,0,1,0);addProp('shelf',88,104,2,5,0,1,1);addProp('desk',100,104,3,2,0,1,0);
  addProp('counter',80,103,4,1,0,1,0);
  addProp('bed',87,127,3,2,0,0,0);addProp('bed',96,127,3,2,0,0,0);addProp('counter',88,134,5,1,0,1,0);addProp('table',96,135,2,2,0,0,0);
  addProp('desk',89,93,3,2,1,1,0);addProp('sandbag',98,94,3,1,1,1,0);addProp('bed',89,129,3,2,1,0,0);addProp('bed',96,129,3,2,1,0,0);
  addProp('counter',38,138,6,1,0,1,0);addProp('desk',40,148,3,2,0,1,0);addProp('desk',60,142,3,2,0,1,0);addProp('shelf',66,142,2,5,0,1,1);
  addProp('desk',40,140,3,2,1,1,0);addProp('desk',54,140,3,2,1,1,0);addProp('shelf',64,141,2,4,1,1,1);
  addProp('sandbag',46,141,4,1,2,1,0);addProp('crate_stack',58,141,3,2,2,1,1);addProp('desk',52,146,3,2,2,1,0);
  addProp('counter',86,162,5,1,0,1,0);addProp('desk',100,162,3,2,0,1,0);addProp('shelf',86,169,4,1,0,1,1);
  addProp('sandbag',120,83,4,1,0,1,0);
  F(70,24,12,106,3,MB);F(66,22,16,8,3,MB);F(44,72,28,10,3,MB);F(44,44,28,10,2,MB);F(50,104,22,10,2,MB);F(80,100,16,10,2,MB);
  for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const k=id(x,y);if(MB[k]!==0)continue;let adj=false;for(let dy=-1;dy<=1&&!adj;dy++)for(let dx=-1;dx<=1;dx++)if(MB[id(x+dx,y+dy)]===2||MB[id(x+dx,y+dy)]===3){adj=true;break}if(adj)MB[k]=1}
  for(let y=34;y<=122;y+=10){MB[id(72,y)]=4;MB[id(79,y)]=4}
  F(73,26,4,3,4,MB);F(48,75,8,3,4,MB);
  for(const[cx,cy,cw,ch]of[[75,44,2,3],[73,62,2,3],[77,86,2,3],[74,112,3,2],[58,76,3,2]])F(cx,cy,cw,ch,4,MB);
  const ensureFloor=(arr,x,y)=>{for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)if(inb(x+dx,y+dy)&&(arr[id(x+dx,y+dy)]===1||arr[id(x+dx,y+dy)]===4))arr[id(x+dx,y+dy)]=2};
  ensureFloor(m,74,24);ensureFloor(MB,74,24);addLink(-1,0,74,24,74,25,'ramp','지하 램프');
  ensureFloor(m,46,48);ensureFloor(MB,46,48);addLink(-1,0,46,48,46,49,'stair','스카이사이드 지하');
  ensureFloor(m,52,108);ensureFloor(MB,52,108);addLink(-1,0,52,108,52,109,'stair','퓨전 지하');
  ensureFloor(m,92,104);ensureFloor(MB,92,104);addLink(-1,0,92,104,92,105,'stair','엠파이어 지하');
  wallPart(MB,69,45,1,8,69,48,1,2,-1,false,'스카이사이드 지하 방화문',true);
  wallPart(MB,69,105,1,8,69,108,1,2,-1,false,'퓨전 지하 방화문',true);
  wallPart(MB,82,101,1,8,82,104,1,2,-1,false,'엠파이어 지하 방화문',true);
  addProp('sandbag',70,31,4,1,-1,1,0);addProp('crate_stack',78,30,3,2,-1,1,1);
  addProp('sandbag',64,73,1,4,-1,1,0);addProp('crate_stack',45,79,3,2,-1,1,1);
  addProp('desk',58,45,3,2,-1,1,0);addProp('crate_stack',86,101,3,2,-1,1,1);
  addProp('sandbag',73,96,4,1,-1,1,0);addProp('crate_stack',71,120,3,2,-1,1,1);
  for(let n=0,t=0;n<110&&t<900;t++){const x=ri(4,W-5),y=ri(4,H-5);if(m[id(x,y)]===0&&[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]].every(([a,b])=>{const v=m[id(x+a,y+b)];return v===0||v===3})){m[id(x,y)]=5;n++}}
  const free=(x,y,w,h,pad)=>{for(let yy=y-pad;yy<y+h+pad;yy++)for(let xx=x-pad;xx<x+w+pad;xx++){if(!inb(xx,yy))return false;const v=m[id(xx,yy)];const inside=xx>=x&&xx<x+w&&yy>=y&&yy<y+h;if(inside?v!==3:!open(v))return false}return true};
  for(const[cx,cy,cw,ch,kd]of[[74,36,2,3,'car'],[71,56,2,3,'car'],[75,78,2,3,'car'],[72,98,3,2,'car'],[78,120,2,3,'car'],[86,144,3,2,'car'],[112,82,3,2,'car'],[74,68,2,1,'barr'],[73,108,2,1,'barr'],[22,70,2,1,'barr']]){
   if(free(cx,cy,cw,ch,0)){F(cx,cy,cw,ch,4);geo.cars.push({x:cx,y:cy,w:cw,h:ch,kind:kd})}
  }
  for(let i=0;i<240;i++){const x=ri(6,W-8),y=ri(6,H-8),h=Math.random()<.5;const w2=h?3:2,h2=h?2:3;if(free(x,y,w2,h2,1)){F(x,y,w2,h2,4);geo.cars.push({x,y,w:w2,h:h2,kind:'car'})}}
  for(let i=0;i<220;i++){const x=ri(6,W-8),y=ri(6,H-8),h=Math.random()<.5;const w2=h?2:1,h2=h?1:2;if(free(x,y,w2,h2,1)){F(x,y,w2,h2,4);geo.cars.push({x,y,w:w2,h:h2,kind:'barr'})}}
  for(let x=0;x<W;x++){m[id(x,0)]=6;m[id(x,H-1)]=6}for(let y=0;y<H;y++){m[id(0,y)]=6;m[id(W-1,y)]=6}
  const E=[{n:'Emercom 검문소',x:20*S,y:6*S,kind:'all',req:null},{n:'Scav 검문소',x:50*S,y:7*S,kind:'scav',req:null},{n:'Mira Ave (신호탄)',x:5*S,y:25*S,kind:'pmc',req:'flare'},{n:'Police Cordon V-Ex (₽5,000)',x:62*S,y:43*S,kind:'pmc',req:'cash',cost:5000},{n:'Tartowers 사무소 (코드)',x:13*S,y:53*S,kind:'all',req:'code'},{n:'Nakatani 지하 계단',x:54*S,y:85*S,kind:'all',req:null}];
  for(const c of E){c.px=(c.x+.5)*T;c.py=(c.y+.5)*T;disc(c.x,c.y,3,3)}
  const SP=[[38,12],[11,30],[57,39],[44,72],[22,63],[28,6]].map(([x,y])=>({x:(x*S+.5)*T,y:(y*S+.5)*T}));for(const s of SP)disc(s.x/T|0,s.y/T|0,2,3);R.spawn=pick(SP);
  R.exts=E.filter(e=>hyp(e.px-R.spawn.x,e.py-R.spawn.y)>46*T).sort(()=>Math.random()-.5).slice(0,3);
  if(!R.exts.some(e=>!e.req)){const safe=E.find(e=>!e.req&&!R.exts.includes(e));if(safe)R.exts[R.exts.length-1]=safe}
  const diagW=new Uint8Array(W*H);
  for(const b of geo.blds)for(const[c,s]of b.chms||[])for(let j=0;j<s+2;j++)for(let i=0;i<s+2;i++){if(i+j<s||i+j>s+1||(i+j===s+1&&(i===0||j===0)))continue;const tx=(c===0||c===3)?b.x+i:b.x+b.w-1-i,ty=(c===0||c===1)?b.y+j:b.y+b.h-1-j;if(tx>0&&ty>0&&tx<W-1&&ty<H-1&&m[id(tx,ty)]===1)diagW[id(tx,ty)]=1}
  R.diagW=diagW;
}

// ---------- 연속 충돌 · 레이캐스트 지오메트리(폴리곤/선분/원 + 공간 해시, index.html 동기화) ----------
const GCELL = 160;
function inPoly(px, py, pts) {
  let c = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i], [xj, yj] = pts[j];
    if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) c = !c;
  }
  return c;
}
function buildGeo(Rm) {
  const W = Rm.W, H = Rm.H, M = Rm.map, M2 = Rm.map2, id = (x, y) => y * W + x;
  const gw = Math.ceil(W * T / GCELL), gh = Math.ceil(H * T / GCELL);
  const mkGrid = () => ({ gw, gh, s: Array.from({ length: gw * gh }, () => []), c: Array.from({ length: gw * gh }, () => []) });
  const g0 = mkGrid(), g1 = mkGrid(), segs0 = [], segs1 = [], circs0 = [];
  const addSeg = (gr, arr, ax, ay, bx, by, s, b, o, door) => {
    const seg = { ax, ay, bx, by, s, b, o, door: door || null };
    arr.push(seg);
    const x0 = clamp(Math.floor(Math.min(ax, bx) / GCELL), 0, gw - 1), x1 = clamp(Math.floor(Math.max(ax, bx) / GCELL), 0, gw - 1);
    const y0 = clamp(Math.floor(Math.min(ay, by) / GCELL), 0, gh - 1), y1 = clamp(Math.floor(Math.max(ay, by) / GCELL), 0, gh - 1);
    for (let cy = y0; cy <= y1; cy++) for (let cx = x0; cx <= x1; cx++) gr.s[cy * gw + cx].push(seg);
  };
  const addCirc = (gr, arr, x, y, r) => {
    const cc = { x, y, r };
    arr.push(cc);
    const x0 = clamp(Math.floor((x - r) / GCELL), 0, gw - 1), x1 = clamp(Math.floor((x + r) / GCELL), 0, gw - 1);
    const y0 = clamp(Math.floor((y - r) / GCELL), 0, gh - 1), y1 = clamp(Math.floor((y + r) / GCELL), 0, gh - 1);
    for (let cy = y0; cy <= y1; cy++) for (let cx = x0; cx <= x1; cx++) gr.c[cy * gw + cx].push(cc);
  };
  const mergeGrid = (gr, arr, fn, s, b, o) => {
    for (let y = 0; y < H; y++) {
      let st = -1; for (let x = 0; x <= W; x++) { const on = x < W && fn(x, y) && !fn(x, y - 1); if (on && st < 0) st = x; else if (!on && st >= 0) { addSeg(gr, arr, st * T, y * T, x * T, y * T, s, b, o); st = -1; } }
      st = -1; for (let x = 0; x <= W; x++) { const on = x < W && fn(x, y) && !fn(x, y + 1); if (on && st < 0) st = x; else if (!on && st >= 0) { addSeg(gr, arr, st * T, (y + 1) * T, x * T, (y + 1) * T, s, b, o); st = -1; } }
    }
    for (let x = 0; x < W; x++) {
      let st = -1; for (let y = 0; y <= H; y++) { const on = y < H && fn(x, y) && !fn(x - 1, y); if (on && st < 0) st = y; else if (!on && st >= 0) { addSeg(gr, arr, x * T, st * T, x * T, y * T, s, b, o); st = -1; } }
      st = -1; for (let y = 0; y <= H; y++) { const on = y < H && fn(x, y) && !fn(x + 1, y); if (on && st < 0) st = y; else if (!on && st >= 0) { addSeg(gr, arr, (x + 1) * T, st * T, (x + 1) * T, y * T, s, b, o); st = -1; } }
    }
  };
  const hasOuter = !!(Rm.geo && Rm.geo.outer && Rm.geo.outer.length >= 3);
  const outerW = hasOuter ? Rm.geo.outer.map(([x, y]) => [(x + .5) * T, (y + .5) * T]) : null;
  const diagW = Rm.diagW;
  let carT = null;
  if (Rm.geo && Rm.geo.cars) {
    carT = new Uint8Array(W * H);
    for (const c of Rm.geo.cars) for (let y = c.y; y < c.y + c.h; y++) for (let x = c.x; x < c.x + c.w; x++) if (x >= 0 && y >= 0 && x < W && y < H) carT[id(x, y)] = 1;
  }
  if (outerW) {
    for (let i = 0; i < outerW.length; i++) {
      const p1 = outerW[i], p2 = outerW[(i + 1) % outerW.length];
      const ex = p2[0] - p1[0], ey = p2[1] - p1[1], len = hyp(ex, ey) || 1, nx = ey / len, ny = -ex / len;
      const steps = Math.max(1, Math.ceil(len / T));
      let runStart = -1;
      for (let k = 0; k <= steps; k++) {
        let ok = false;
        if (k < steps) {
          const tm = (k + .5) / steps, mx = p1[0] + ex * tm + nx * 22, my = p1[1] + ey * tm + ny * 22;
          const tx = mx / T | 0, ty = my / T | 0;
          ok = tx < 0 || ty < 0 || tx >= W || ty >= H || M[id(tx, ty)] === 6;
        }
        if (ok && runStart < 0) runStart = k;
        else if (!ok && runStart >= 0) {
          const t0 = runStart / steps, t1 = k / steps;
          addSeg(g0, segs0, p1[0] + ex * t0, p1[1] + ey * t0, p1[0] + ex * t1, p1[1] + ey * t1, 1, 1, 1);
          runStart = -1;
        }
      }
    }
    const isOut6 = (x, y) => {
      if (x < 0 || y < 0 || x >= W || y >= H || M[id(x, y)] !== 6) return false;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, ny = y + dy;
        if (nx >= 0 && ny >= 0 && nx < W && ny < H && M[id(nx, ny)] !== 6 && !inPoly((nx + .5) * T, (ny + .5) * T, outerW)) return true;
      }
      return false;
    };
    mergeGrid(g0, segs0, isOut6, 1, 1, 1);
  }
  if (Rm.geo && Rm.geo.blds) {
    for (const b of Rm.geo.blds) {
      for (const [c, s] of b.chms || []) {
        const vx = i => ((c === 0 || c === 3) ? b.x + i : b.x + b.w - i) * T;
        const vy = j => ((c === 0 || c === 1) ? b.y + j : b.y + b.h - j) * T;
        const pts = [[vx(0), vy(s + 1)], [vx(0), vy(s)], [vx(s), vy(0)], [vx(s + 1), vy(0)], [vx(s + 1), vy(1)], [vx(1), vy(s + 1)]];
        for (let i = 0; i < pts.length; i++) { const a = pts[i], bb = pts[(i + 1) % pts.length]; addSeg(g0, segs0, a[0], a[1], bb[0], bb[1], 1, 1, 1); }
      }
    }
  }
  mergeGrid(g0, segs0, (x, y) => {
    if (x < 0 || y < 0 || x >= W || y >= H) return true;
    const k = id(x, y), v = M[k];
    if (v === 1) return !(diagW && diagW[k]);
    return !hasOuter && v === 6;
  }, 1, 1, 1);
  if (Rm.geo && Rm.geo.cars) {
    for (const c of Rm.geo.cars) {
      const pad = c.kind === 'car' ? 5 : 2.5, x0 = c.x * T + pad, y0 = c.y * T + pad, x1 = (c.x + c.w) * T - pad, y1 = (c.y + c.h) * T - pad;
      addSeg(g0, segs0, x0, y0, x1, y0, 1, 1, 0); addSeg(g0, segs0, x1, y0, x1, y1, 1, 1, 0);
      addSeg(g0, segs0, x1, y1, x0, y1, 1, 1, 0); addSeg(g0, segs0, x0, y1, x0, y0, 1, 1, 0);
    }
  }
  mergeGrid(g0, segs0, (x, y) => x >= 0 && y >= 0 && x < W && y < H && M[id(x, y)] === 4 && !(carT && carT[id(x, y)]), 1, 1, 0);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (M[id(x, y)] === 5) addCirc(g0, circs0, (x + .5) * T, (y + .5) * T, 9.5);
  const layers = { 0: g0, 1: g1 }, segsMap = { 0: segs0, 1: segs1 };
  const buildUpper = (Mz, gr, arr) => {
    if (!Mz) return;
    mergeGrid(gr, arr, (x, y) => x >= 0 && y >= 0 && x < W && y < H && Mz[id(x, y)] === 1, 1, 1, 1);
    mergeGrid(gr, arr, (x, y) => x < 0 || y < 0 || x >= W || y >= H || (Mz[id(x, y)] !== 2 && Mz[id(x, y)] !== 1), 1, 0, 0);
  };
  buildUpper(M2, g1, segs1);
  if (Rm.map3) { const g2 = mkGrid(), segs2 = []; buildUpper(Rm.map3, g2, segs2); layers[2] = g2; segsMap[2] = segs2; }
  if (Rm.mapB1) {
    const gB = mkGrid(), segsB = [], MB = Rm.mapB1;
    mergeGrid(gB, segsB, (x, y) => x < 0 || y < 0 || x >= W || y >= H || MB[id(x, y)] === 0 || MB[id(x, y)] === 1, 1, 1, 1);
    mergeGrid(gB, segsB, (x, y) => x >= 0 && y >= 0 && x < W && y < H && MB[id(x, y)] === 4, 1, 1, 0);
    layers[-1] = gB; segsMap[-1] = segsB;
  }
  for (const d of Rm.doors || []) {
    const dz = d.z || 0, gr = layers[dz], arr = segsMap[dz]; if (!gr) continue;
    const x0 = d.x - d.w / 2, y0 = d.y - d.h / 2, x1 = d.x + d.w / 2, y1 = d.y + d.h / 2;
    if (d.horiz) { const my = (y0 + y1) / 2; addSeg(gr, arr, x0, my - 4, x1, my - 4, 1, 1, 1, d); addSeg(gr, arr, x0, my + 4, x1, my + 4, 1, 1, 1, d); }
    else { const mx = (x0 + x1) / 2; addSeg(gr, arr, mx - 4, y0, mx - 4, y1, 1, 1, 1, d); addSeg(gr, arr, mx + 4, y0, mx + 4, y1, 1, 1, 1, d); }
  }
  for (const p of Rm.props || []) {
    const pz = p.z || 0, gr = layers[pz], arr = segsMap[pz]; if (!gr) continue;
    const pad = 2, x0 = p.x * T + pad, y0 = p.y * T + pad, x1 = (p.x + p.w) * T - pad, y1 = (p.y + p.h) * T - pad;
    const bl = p.cover ? 1 : 0, op_ = p.tall ? 1 : 0;
    addSeg(gr, arr, x0, y0, x1, y0, 1, bl, op_); addSeg(gr, arr, x1, y0, x1, y1, 1, bl, op_);
    addSeg(gr, arr, x1, y1, x0, y1, 1, bl, op_); addSeg(gr, arr, x0, y1, x0, y0, 1, bl, op_);
  }
  Rm.geoC = { g0, g1, layers, segs0, segs1, circs0, outerW };
}
function rayHit(Rm, x0, y0, x1, y1, z, mode) {
  const gc = Rm.geoC; if (!gc) return { t: 1, nx: 0, ny: 0 };
  const zz = z || 0, gr = (gc.layers && gc.layers[zz]) || (zz ? gc.g1 : gc.g0);
  if (!gr) return { t: 1, nx: 0, ny: 0 };
  const gw = gr.gw, gh = gr.gh;
  const dx = x1 - x0, dy = y1 - y0;
  if (dx === 0 && dy === 0) return { t: 1, nx: 0, ny: 0 };
  let cx = Math.floor(x0 / GCELL), cy = Math.floor(y0 / GCELL);
  const ex = Math.floor(x1 / GCELL), ey = Math.floor(y1 / GCELL);
  const stX = dx > 0 ? 1 : -1, stY = dy > 0 ? 1 : -1;
  const tdX = dx !== 0 ? Math.abs(GCELL / dx) : 1e9, tdY = dy !== 0 ? Math.abs(GCELL / dy) : 1e9;
  let tmX = dx > 0 ? ((cx + 1) * GCELL - x0) / dx : dx < 0 ? (cx * GCELL - x0) / dx : 1e9;
  let tmY = dy > 0 ? ((cy + 1) * GCELL - y0) / dy : dy < 0 ? (cy * GCELL - y0) / dy : 1e9;
  const isOpq = mode === 'opq', isBul = mode === 'bullet';
  let bestT = 1, bnx = 0, bny = 0;
  const l2 = dx * dx + dy * dy;
  for (let step = 0; step < 240; step++) {
    if (cx >= 0 && cy >= 0 && cx < gw && cy < gh) {
      const ci = cy * gw + cx, ss = gr.s[ci];
      for (let i = 0; i < ss.length; i++) {
        const sg = ss[i];
        if (isOpq ? !sg.o : isBul ? !sg.b : !sg.s) continue;
        if (sg.door && sg.door.open) continue;
        const sx = sg.bx - sg.ax, sy = sg.by - sg.ay, den = dx * sy - dy * sx;
        if (den === 0) continue;
        const qx = sg.ax - x0, qy = sg.ay - y0, t = (qx * sy - qy * sx) / den;
        if (t < 0 || t >= bestT) continue;
        const u = (qx * dy - qy * dx) / den;
        if (u < -1e-5 || u > 1 + 1e-5) continue;
        bestT = t;
        let nx = -sy, ny = sx; const nl = hyp(nx, ny) || 1; nx /= nl; ny /= nl;
        if (nx * dx + ny * dy > 0) { nx = -nx; ny = -ny; }
        bnx = nx; bny = ny;
      }
      if (isBul && !z) {
        const cc = gr.c[ci];
        for (let i = 0; i < cc.length; i++) {
          const c = cc[i], fx = x0 - c.x, fy = y0 - c.y, b_ = 2 * (fx * dx + fy * dy), c_ = fx * fx + fy * fy - c.r * c.r, disc = b_ * b_ - 4 * l2 * c_;
          if (disc < 0) continue;
          const t = (-b_ - Math.sqrt(disc)) / (2 * l2);
          if (t >= 0 && t < bestT) {
            bestT = t; const hx = x0 + dx * t, hy = y0 + dy * t, inv = 1 / (c.r || 1);
            bnx = (hx - c.x) * inv; bny = (hy - c.y) * inv;
          }
        }
      }
    }
    const tNext = tmX < tmY ? tmX : tmY;
    if (bestT <= tNext || (cx === ex && cy === ey) || tNext > 1) break;
    if (tmX < tmY) { cx += stX; tmX += tdX; } else { cy += stY; tmY += tdY; }
  }
  return { t: bestT, nx: bnx, ny: bny };
}
function raySegCircle(x0, y0, dx, dy, cx, cy, r, maxT) {
  const fx = x0 - cx, fy = y0 - cy, a = dx * dx + dy * dy;
  if (a < 1e-9) return (fx * fx + fy * fy <= r * r) ? 0 : -1;
  const c = fx * fx + fy * fy - r * r; if (c <= 0) return 0;
  const b = 2 * (fx * dx + fy * dy), disc = b * b - 4 * a * c;
  if (disc < 0) return -1;
  const t = (-b - Math.sqrt(disc)) / (2 * a);
  return (t >= 0 && t <= maxT) ? t : -1;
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
      x: 0, y: 0, z: 0, tx: 0, ty: 0, r: 13, a: 0, ta: 0,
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

  removePlayer(player, why, conn) {
    if (conn && player.conn !== conn) return;
    const i = this.players.indexOf(player);
    if (i < 0) return;
    if (this.live) {
      if (why === 'dc' && !player.dead && player.token) {
        player.dcAt = Date.now();
        player.conn = { open: false, send() {}, close() {} };
        return;
      }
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
  rejoinPlayer(client, token) {
    if (!this.live || !token) return false;
    const p = this.players.find(q => q.token === token && !q.dead);
    if (!p) return false;
    p.dcAt = 0;
    p.conn = client.conn;
    client.room = this;
    client.player = p;
    p.conn.send({ t: 'rejoined' });
    return true;
  }

  // ----- 지형 · 경로 · 시야 헬퍼 -----
  tile(x, y) {
    const R = this.R, tx = x / T | 0, ty = y / T | 0;
    if (tx < 0 || ty < 0 || tx >= R.W || ty >= R.H) return 1;
    return R.map[ty * R.W + tx];
  }
  layerM(z) {
    const R = this.R, zz = z || 0;
    return (R.layers && R.layers[zz]) || (zz === 0 ? R.map : zz === 1 ? R.map2 : zz === 2 ? R.map3 : zz === -1 ? R.mapB1 : null);
  }
  tileZ(x, y, z) {
    const R = this.R, zz = z || 0, M = this.layerM(zz);
    if (!M) return zz === 0 ? 1 : 0;
    const tx = x / T | 0, ty = y / T | 0;
    if (tx < 0 || ty < 0 || tx >= R.W || ty >= R.H) return zz === 0 ? 1 : 0;
    return M[ty * R.W + tx];
  }
  tile2(x, y) { return this.tileZ(x, y, 1); }
  bldAt(x, y, z) {
    const R = this.R, bm = R && R.bldMap && R.bldMap[z || 0];
    if (!bm) return 0;
    const tx = x / T | 0, ty = y / T | 0;
    if (tx < 0 || ty < 0 || tx >= R.W || ty >= R.H) return 0;
    return bm[ty * R.W + tx];
  }
  nearLink(ax, ay, bx, by, zA, zB) {
    for (const lk of this.R.links || []) {
      if (!((lk.fromZ === zA && lk.toZ === zB) || (lk.fromZ === zB && lk.toZ === zA))) continue;
      const lx_ = (lk.x + .5) * T, ly_ = (lk.y + .5) * T;
      if (hyp(ax - lx_, ay - ly_) < T * 2.5 && hyp(bx - lx_, by - ly_) < T * 2.5) return true;
    }
    return false;
  }
  canCrossFloor(ax, ay, zA, bx, by, zB) {
    if (zA === zB) return true;
    if (zA < 0 || zB < 0) return this.nearLink(ax, ay, bx, by, zA, zB);
    if (Math.abs(zA - zB) === 1 && this.nearLink(ax, ay, bx, by, zA, zB)) return true;
    const zHi = Math.max(zA, zB), zLo = Math.min(zA, zB);
    const xLo = zLo === zA ? ax : bx, yLo = zLo === zA ? ay : by;
    return zLo === 0 && this.bldAt(xLo, yLo, 0) === 0 && this.tileZ(xLo, yLo, zHi) === 0;
  }
  opqZ(x, y, z) { const zz = z || 0, v = this.tileZ(x, y, zz); if (zz === 0) return opq(v); if (zz < 0) return v === 0 || v === 1; return v === 1; }
  solidB(x, y, z) { const zz = z || 0, v = this.tileZ(x, y, zz); if (zz === 0) return solidM(v); if (zz < 0) return v === 0 || v === 1 || v === 4; return v === 1; }
  walkableZ(tx, ty, z) {
    const R = this.R, zz = z || 0;
    if (tx <= 0 || ty <= 0 || tx >= R.W - 1 || ty >= R.H - 1) return false;
    const M = this.layerM(zz); if (!M) return false;
    const v = M[ty * R.W + tx];
    if (zz === 0) return !solidM(v);
    if (zz < 0) return v === 2 || v === 3;
    return v === 2;
  }
  walkable(tx, ty) { return this.walkableZ(tx, ty, 0); }
  losZ(ax, ay, bx, by, z) {
    if (this.R && this.R.geoC) return rayHit(this.R, ax, ay, bx, by, z || 0, 'opq').t >= 1;
    const d = hyp(bx - ax, by - ay), n = Math.ceil(d / 10);
    for (let i = 1; i < n; i++) {
      const t = i / n;
      if (this.opqZ(ax + (bx - ax) * t, ay + (by - ay) * t, z || 0)) return false;
    }
    return true;
  }
  losCross(ax, ay, zA, bx, by, zB, mode) {
    const md = mode || 'opq', za = zA || 0, zb = zB || 0;
    if (za === zb) return rayHit(this.R, ax, ay, bx, by, za, md).t >= 1;
    if (!this.canCrossFloor(ax, ay, za, bx, by, zb)) return false;
    if (za < 0 || zb < 0) return true;
    const zHi = Math.max(za, zb), zLo = Math.min(za, zb);
    if (rayHit(this.R, ax, ay, bx, by, zHi, md).t < 1) return false;
    const xHi = za === zHi ? ax : bx, yHi = za === zHi ? ay : by, xLo = za === zHi ? bx : ax, yLo = za === zHi ? by : ay;
    const dist = hyp(xLo - xHi, yLo - yHi), steps = Math.max(2, Math.ceil(dist / 20));
    let sx = xHi, sy = yHi, found = false;
    for (let i = 1; i <= steps; i++) { const t = i / steps, px = xHi + (xLo - xHi) * t, py = yHi + (yLo - yHi) * t; if (this.tileZ(px, py, zHi) === 0) { sx = px; sy = py; found = true; break; } }
    if (found && rayHit(this.R, sx, sy, xLo, yLo, zLo, md).t < 1) return false;
    return true;
  }
  los(ax, ay, bx, by) { return this.losZ(ax, ay, bx, by, 0); }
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
  randWalkZ(cx, cy, rad, minD, z, avoid) {
    const R = this.R, zz = z || 0;
    const refs = (avoid && avoid.length) ? avoid : [R.spawn];
    const okSafe = (x, y, md) => {
      if (!md) return true;
      for (const rf of refs) {
        if (!rf) continue;
        const dist = hyp(x - rf.x, y - rf.y);
        if (dist < md) return false;
        if (zz === 0 && dist < md + 450 && this.los(rf.x, rf.y, x, y)) return false;
      }
      return true;
    };
    if (cx == null && zz !== 0) {
      const M = this.layerM(zz); if (!M) return null;
      const pts = [];
      for (let ty = 1; ty < R.H - 1; ty++) for (let tx = 1; tx < R.W - 1; tx++) if (this.walkableZ(tx, ty, zz)) pts.push([tx, ty]);
      if (!pts.length) return null;
      for (const mult of [1, .78]) {
        for (let i = 0; i < 90; i++) {
          const [tx, ty] = pick(pts), x = (tx + .5) * T, y = (ty + .5) * T;
          if (!okSafe(x, y, minD * mult)) continue;
          return { x, y, z: zz };
        }
      }
      return null;
    }
    for (const mult of [1, .8]) {
      for (let i = 0; i < 140; i++) {
        const tx = ri(1, R.W - 2), ty = ri(1, R.H - 2);
        if (cx != null && (Math.abs(tx - cx) > rad || Math.abs(ty - cy) > rad)) continue;
        if (!this.walkableZ(tx, ty, zz)) continue;
        const x = (tx + .5) * T, y = (ty + .5) * T;
        if (!okSafe(x, y, minD * mult)) continue;
        return { x, y, z: zz };
      }
    }
    return null;
  }
  randWalk(cx, cy, rad, minD, avoid) { return this.randWalkZ(cx, cy, rad, minD, 0, avoid); }
  bfsZ(sx, sy, tx, ty, z) {
    const R = this.R, W = R.W, N = W * R.H, zz = z || 0;
    if (!this.walkableZ(tx, ty, zz)) return null;
    const prev = new Int32Array(N).fill(-1), q = new Int32Array(N);
    let h = 0, t = 0;
    const s = sy * W + sx, goal = ty * W + tx;
    if (s < 0 || s >= N || goal < 0 || goal >= N) return null;
    prev[s] = s; q[t++] = s;
    const D = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
    while (h < t) {
      const c = q[h++];
      if (c === goal) break;
      const cx = c % W, cy = c / W | 0;
      for (const [dx, dy] of D) {
        const nx = cx + dx, ny = cy + dy;
        if (!this.walkableZ(nx, ny, zz)) continue;
        if (dx && dy && (!this.walkableZ(cx + dx, cy, zz) || !this.walkableZ(cx, cy + dy, zz))) continue;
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
  bfs(sx, sy, tx, ty) { return this.bfsZ(sx, sy, tx, ty, 0); }
  reqPath(e, g) {
    if (this.R.pathBudget <= 0) return 2;
    this.R.pathBudget--;
    const ez = e.z || 0, gz = g.z != null ? g.z : ez;
    if (ez === gz) {
      const p = this.bfsZ(e.x / T | 0, e.y / T | 0, g.x / T | 0, g.y / T | 0, ez);
      if (!p || !p.length) return 0;
      e.path = p; e.stuck = 0; return 1;
    }
    const stepZ = gz > ez ? ez + 1 : ez - 1;
    let best = null, bd = 1e9;
    for (const lk of this.R.links || []) {
      let ex, ey, ox, oy, toZ;
      if (lk.fromZ === ez && lk.toZ === stepZ) { ex = lk.bx; ey = lk.by; ox = lk.tx; oy = lk.ty; toZ = lk.toZ; }
      else if (lk.toZ === ez && lk.fromZ === stepZ) { ex = lk.tx; ey = lk.ty; ox = lk.bx; oy = lk.by; toZ = lk.fromZ; }
      else continue;
      const d = hyp(e.x - (ex + .5) * T, e.y - (ey + .5) * T) + hyp(g.x - (ox + .5) * T, g.y - (oy + .5) * T) * .5;
      if (d < bd) { bd = d; best = { ex, ey, ox, oy, toZ }; }
    }
    if (!best) return 0;
    const p = this.bfsZ(e.x / T | 0, e.y / T | 0, best.ex, best.ey, ez);
    if (!p || !p.length) return 0;
    p.push({ x: (best.ox + .5) * T, y: (best.oy + .5) * T, portalZ: best.toZ });
    e.path = p; e.stuck = 0; return 1;
  }
  resolve(o, dx, dy) {
    const r = o.r, z = o.z || 0;
    const x0 = (o.x - r) / T | 0, x1 = (o.x + r) / T | 0, y0 = (o.y - r) / T | 0, y1 = (o.y + r) / T | 0;
    for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
      if (this.walkableZ(tx, ty, z)) continue;
      const L = tx * T, Rr = L + T, Tp = ty * T, B = Tp + T;
      const cx = clamp(o.x, L, Rr), cy = clamp(o.y, Tp, B);
      if ((o.x - cx) ** 2 + (o.y - cy) ** 2 >= r * r) continue;
      if (dx > 0) o.x = L - r; else if (dx < 0) o.x = Rr + r; else if (dy > 0) o.y = Tp - r; else if (dy < 0) o.y = B + r;
    }
  }
  resolveGeo(o) {
    const R = this.R, gc = R.geoC, r = o.r, z = o.z || 0, gr = (gc.layers && gc.layers[z]) || (z ? gc.g1 : gc.g0);
    if (!gr) return;
    const gw = gr.gw, gh = gr.gh;
    for (let it = 0; it < 3; it++) {
      const x0 = clamp(Math.floor((o.x - r - 2) / GCELL), 0, gw - 1), x1 = clamp(Math.floor((o.x + r + 2) / GCELL), 0, gw - 1);
      const y0 = clamp(Math.floor((o.y - r - 2) / GCELL), 0, gh - 1), y1 = clamp(Math.floor((o.y + r + 2) / GCELL), 0, gh - 1);
      let moved = false;
      for (let cy = y0; cy <= y1; cy++) for (let cx = x0; cx <= x1; cx++) {
        const ci = cy * gw + cx, ss = gr.s[ci];
        for (let i = 0; i < ss.length; i++) {
          const sg = ss[i]; if (!sg.s || (sg.door && sg.door.open)) continue;
          const vx = sg.bx - sg.ax, vy = sg.by - sg.ay, l2 = vx * vx + vy * vy; if (l2 < 1e-6) continue;
          const t = clamp(((o.x - sg.ax) * vx + (o.y - sg.ay) * vy) / l2, 0, 1);
          const px = sg.ax + vx * t, py = sg.ay + vy * t, dx = o.x - px, dy = o.y - py, d2 = dx * dx + dy * dy;
          if (d2 < r * r) {
            if (d2 > 1e-8) { const d = Math.sqrt(d2), p = (r - d) / d; o.x += dx * p; o.y += dy * p; }
            else { const inv = 1 / Math.sqrt(l2); o.x += -vy * inv * r; o.y += vx * inv * r; }
            moved = true;
          }
        }
        if (!z) {
          const cc = gr.c[ci];
          for (let i = 0; i < cc.length; i++) {
            const c = cc[i], dx = o.x - c.x, dy = o.y - c.y, mr = r + c.r, d2 = dx * dx + dy * dy;
            if (d2 < mr * mr && d2 > 1e-8) { const d = Math.sqrt(d2), p = (mr - d) / d; o.x += dx * p; o.y += dy * p; moved = true; }
          }
        }
      }
      if (!moved) break;
    }
    o.x = clamp(o.x, r, R.W * T - r); o.y = clamp(o.y, r, R.H * T - r);
  }
  moveC(o, dx, dy) {
    if (!this.R || !this.R.geoC) { o.x += dx; this.resolve(o, dx, 0); o.y += dy; this.resolve(o, 0, dy); return; }
    const dist = hyp(dx, dy), steps = Math.max(1, Math.ceil(dist / (o.r * .6)));
    const sx = dx / steps, sy = dy / steps;
    for (let st = 0; st < steps; st++) { o.x += sx; o.y += sy; this.resolveGeo(o); }
  }
  follow(e, spd, dt) {
    if (!e.path || !e.path.length) return true;
    const n = e.path[0], dx = n.x - e.x, dy = n.y - e.y, d = hyp(dx, dy);
    if (d < 10) { if (n.portalZ != null) { e.z = n.portalZ; e.x = n.x; e.y = n.y; e.path.shift(); return true; } e.path.shift(); return !e.path.length; }
    if (this.R.doors && this.R.doors.length) {
      const ez = e.z || 0;
      for (let di = 0; di < this.R.doors.length; di++) {
        const dr = this.R.doors[di];
        if (dr.open || dr.locked || (dr.z || 0) !== ez) continue;
        if (hyp(dr.x - e.x, dr.y - e.y) < 46) { dr.open = true; this.ev.push(['dr', di, 1]); break; }
      }
    }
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

  mkEnemy(type, x, y, team, look, z) {
    const t = ET[type], k = t.kit();
    return {
      type, fac: t.fac, team: team || type, tgt: null,
      look: look || (type === 'scav' ? scavLook() : type === 'boss' ? { body: '#202b3a', glove: '#1a1b18', band: '#d84040' } : type === 'raider' ? { body: '#2e3238', glove: '#1e1f1a' } : { body: '#4a5236' }),
      x, y, z: z || 0, r: 13, face: rnd(0, 6.28), hp: { ...t.hp }, ...k,
      state: 'patrol', path: null, wait: rnd(0, 3), cool: 0, rel: 0, burst: 0, bp: 0,
      react: 0, sees: false, sightT: rnd(0, .2), alertT: 0, lostT: 0, strafeT: 0, sd: 0,
      stuck: 0, moving: false, dead: false, flash: 0, blind: 0,
      meds: (type === 'pmc' || type === 'boss') ? 2 : type === 'raider' ? 1 : 0,
      nades: type === 'pmc' ? (Math.random() < .45 ? 2 : 1) : type === 'boss' ? 2 : type === 'raider' ? 1 : 0,
      nadeCd: rnd(4, 8), nadeWind: 0, nadeAim: null, peekT: rnd(2.2, 3.8),
      coverT: 0, healT: 0, shotsOnTgt: 0, supp: 0, voT: 0, coverPt: null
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
      enemies: [], bullets: [], nades: [], smokes: [], sqNadeCd: {}, pathBudget: 0
    };
    withSeed(seed, () => {
      (cfg.easy ? genGZ : cfg.factory ? genFactory : genMap)(R);
      const wr = Math.random();
      R.weather = cfg.factory ? 'clear' : (wr < .55 ? 'clear' : wr < .8 ? 'fog' : 'rain');
    });
    buildGeo(R);

    // 플레이어 스폰 먼저 확정 (랜덤 스폰 주변에 적이 배치되지 않도록)
    const n = this.players.length;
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
      pl.z = 0;
      pl.dead = false; pl.out = false;
      const pc = PMC_BODY[i % PMC_BODY.length];
      pl.look = { body: pc[0], glove: pc[1], band: pc[2] };
      sp[pl.id] = { x: pl.x, y: pl.y };
    });

    // 적 생성 (모든 플레이어 스폰 지점에서 안전 거리·시야선 차단 보장)
    for (let i = 0; i < cfg.scav + Math.max(0, n - 1) * ri(2, 3); i++) {
      const sz = (R.mapB1 && i < 3) ? -1 : (R.map2 && i >= 3 && i < 6) ? 1 : (R.map3 && i === 6) ? 2 : 0;
      const p = this.randWalkZ(null, null, 0, sz === 0 ? 1500 : 1150, sz, used) || this.randWalk(null, null, 0, 1500, used);
      if (p) R.enemies.push(this.mkEnemy('scav', p.x, p.y, null, null, p.z || 0));
    }
    for (let si = 0; si < (cfg.pmc || []).length; si++) {
      const pz_ = (R.map2 && si === 2 && Math.random() < .55) ? 1 : 0;
      const sp_ = this.randWalkZ(null, null, 0, pz_ ? 1350 : 1800, pz_, used) || this.randWalk(null, null, 0, 1800, used);
      if (!sp_) continue;
      const pc = PMC_BODY[si % PMC_BODY.length];
      for (let m = 0; m < cfg.pmc[si]; m++) {
        const q = this.randWalkZ(sp_.x / T | 0, sp_.y / T | 0, 3, pz_ ? 1200 : 1650, sp_.z || 0, used) || sp_;
        R.enemies.push(this.mkEnemy('pmc', q.x, q.y, 'sq' + si, { body: pc[0], glove: pc[1], band: pc[2] }, q.z || 0));
      }
    }
    const rp = cfg.raider && this.randWalk(null, null, 0, 1800, used);
    if (rp) for (let i = 0; i < ri(1, 2); i++) {
      const q = this.randWalk(rp.x / T | 0, rp.y / T | 0, 4, 1650, used);
      if (q) R.enemies.push(this.mkEnemy('raider', q.x, q.y));
    }
    // 그라운드 제로 보스 '콜론타이' 비활성화 (사용자 요청)
    if (false && cfg.easy && Math.random() < .35) {
      const bz = Math.random() < .5 ? 1 : 0;
      const bp = this.randWalkZ(94, 102, 10, 1150, bz, used) || this.randWalkZ(52, 144, 10, 1150, bz, used);
      if (bp) {
        R.enemies.push(this.mkEnemy('boss', bp.x, bp.y, 'boss', null, bp.z || 0));
        const bg = this.randWalkZ(bp.x / T | 0, bp.y / T | 0, 4, 1000, bp.z || 0, used);
        if (bg) R.enemies.push(this.mkEnemy('raider', bg.x, bg.y, 'boss', null, bg.z || 0));
      }
    }

    this.live = true;
    this.bq = []; this.ev = []; this.sT = 0; this.dT = 0;
    const en = R.enemies.map(e => ({
      type: e.type, x: Math.round(e.x), y: Math.round(e.y), z: e.z || 0, team: e.team,
      look: e.look, w: e.w, arm: e.arm, helm: e.helm, bag: e.bag,
      rich: e.rich, rolls: e.rolls, face: e.face
    }));
    const plList = this.players.map(p => ({ id: p.id, name: p.name }));
    for (const p of this.players) {
      p.token = crypto.randomBytes(12).toString('hex');
      p.dcAt = 0; p.lastSh = 0; p.lastNg = 0;
      p.conn.send({ t: 'start', pv: 2, code: this.code, token: p.token, seed, map: this.map, night: this.night, game: this.game, sp, en, pl: plList });
    }

    this.lastTick = Date.now();
    this.tickTimer = setInterval(() => this.tick(), 50);
    console.log(`[레이드 시작] 방 ${this.code} (${this.game}, ${this.map}${this.night ? ' 야간' : ''}) · ${n}명`);
  }

  // ----- 전투 · AI · 투척물 -----
  alertAt(x, y, rad, src, z) {
    const sz = z != null ? z : (src ? src.z || 0 : 0);
    for (const e of this.R.enemies) {
      if (e.dead || e.state === 'combat' || e === src) continue;
      if (src && !this.hostile(e, src)) continue;
      const dz = Math.abs((e.z || 0) - sz), k = dz === 0 ? 1 : dz === 1 ? .55 : .25;
      if (hyp(e.x - x, e.y - y) < rad * k) {
        e.state = 'inv';
        e.goal = { x: x + rnd(-120, 120), y: y + rnd(-120, 120), z: sz };
        e.path = null; e.alertT = 20;
      }
    }
  }
  canSee(e, t) {
    if (e.blind > 0) return false;
    const ez = e.z || 0, tz = t.z || 0;
    if (ez !== tz && !this.canCrossFloor(e.x, e.y, ez, t.x, t.y, tz)) return false;
    const tt = ET[e.type], d = hyp(t.x - e.x, t.y - e.y);
    let rng = tt.sight * (t.moving ? 1 : .85);
    if (this.R.night || ez < 0) rng *= (e.fac === 'pmc' || e.fac === 'raider') ? .72 : .58;
    if (d > rng) return false;
    if (d > 110 && e.alertT <= 0 && Math.abs(angD(e.face, Math.atan2(t.y - e.y, t.x - e.x))) > 1.1) return false;
    return this.losCross(e.x, e.y, ez, t.x, t.y, tz, 'opq') && !this.inSmoke(e.x, e.y, t.x, t.y);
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
  shoot(x, y, a, d, am, own, src, z, tz) {
    const sp = d.vel;
    const bb = {
      x: x + Math.cos(a) * 16, y: y + Math.sin(a) * 16,
      z: z || 0, tz: tz != null ? tz : (z || 0),
      vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
      am, own, src, dist: 0, maxd: (d.pel && !DB[am].slug) ? 650 : 1800,
      wn: d.n, pn: src && src.net ? src.name : (src && src.type ? ET[src.type].n : '적')
    };
    this.R.bullets.push(bb);
    const sref = own === 'e' ? ('e' + this.R.enemies.indexOf(src)) : src.id;
    this.bq.push([+bb.x.toFixed(1), +bb.y.toFixed(1), +bb.vx.toFixed(1), +bb.vy.toFixed(1), am, sref, bb.maxd, d.n, d.cal, bb.z || 0, bb.tz != null ? bb.tz : (bb.z || 0)]);
  }
  fireE(e) {
    const d = DB[e.w.k], am = DB[e.w.at];
    e.w.mag--;
    e.cool = 60 / d.rpm * (d.auto ? 1.35 : 2.4);
    if (d.auto) { e.burst++; if (e.burst >= ri(2, 4)) { e.burst = 0; e.bp = rnd(.75, 1.5); } }
    const pel = am.slug ? 1 : (d.pel || 1);
    const tm = e.tgt && e.tgt.moving;
    const grace = Math.max(0, 2 - (e.shotsOnTgt || 0)) * 1.4;
    e.shotsOnTgt = (e.shotsOnTgt || 0) + 1;
    const sp = (ET[e.type].spr * (this.R.cfg.easy ? 1.25 : 1) + grace + (e.moving ? 3.5 : 0) + (tm ? 3 : 0) + (pel > 1 ? d.spr * .5 : 0)) * PI / 180;
    const tz = e.tgt ? (e.tgt.z || 0) : (e.z || 0);
    for (let i = 0; i < pel; i++) this.shoot(e.x, e.y, e.face + rnd(-sp, sp), d, e.w.at, 'e', e, e.z || 0, tz);
    const sup_ = !!(e.w.mods && e.w.mods.muzzle && e.w.mods.muzzle.k === 'sup');
    this.alertAt(e.x, e.y, sup_ ? 250 : 650, e);
  }
  enemySay(e, kind, tgt) {
    if (e.dead || (e.voT || 0) > 0) return;
    const VO = {
      pmc: { spot_pmc: ['적 PMC 확인, 교전!', '무장 요원 포착!'], spot_scav: ['스캐브다, 정리한다!', '현지인 포착!'], spot_raider: ['레이더 분대 접촉!'], spot: ['접촉! 전방 적!'], cover: ['엄폐로 이동!', '각 바꾼다!'], reload: ['재장전! 엄호해!'], flank: ['측면 우회한다!'], nade: ['수류탄 투척!'], heal: ['부상! 치료 중!'], hurt: ['피격! 엄폐!'] },
      raider: { spot_pmc: ['적 PMC 포착, 제압 개시!'], spot_scav: ['현지 약탈자 배제한다!'], spot_raider: ['적대 분대 접촉!'], spot: ['표적 포착!'], cover: ['엄폐 이동!'], reload: ['재장전 중!'], flank: ['포위 기동!'], nade: ['수류탄 투척!'], heal: ['응급 처치!'], hurt: ['피격!'] },
      scav: { spot_pmc: ['PMC다! 쏴!', '어이, 서방놈이다!'], spot_scav: ['야, 배신자 놈이다!', '같은 편 쏜 놈 잡아라!'], spot_raider: ['레이더 놈들이다!'], spot: ['어이, 저기 놈이다!'], cover: ['일단 피해!'], reload: ['잠깐, 장전!'], hurt: ['아악, 맞았어!'] }
    };
    const bank = VO[e.fac] || VO.scav;
    let pool = bank[kind];
    if (kind === 'spot') {
      const tg = tgt || e.tgt;
      const tf = tg ? (tg.net ? 'pmc' : (tg.fac || 'pmc')) : 'pmc';
      pool = bank['spot_' + tf] || bank.spot;
    }
    if (!pool || !pool.length) return;
    e.voT = kind === 'nade' ? 2.2 : rnd(3.8, 6.5);
    this.ev.push(['vo', this.R.enemies.indexOf(e), pick(pool)]);
  }
  findCover(e, tx, ty, tz) {
    const ez = e.z || 0, ex = e.x / T | 0, ey = e.y / T | 0;
    let best = null, bs = -1e9;
    for (let i = 0; i < 24; i++) {
      const a = rnd(0, PI * 2), r = rnd(2.8, 8.8), cx = Math.round(ex + Math.cos(a) * r), cy = Math.round(ey + Math.sin(a) * r);
      if (!this.walkableZ(cx, cy, ez)) continue;
      const wx = (cx + .5) * T, wy = (cy + .5) * T, dt = hyp(wx - tx, wy - ty);
      if (dt < 140 || dt > 640) continue;
      if (!(this.solidB(wx + T, wy, ez) || this.solidB(wx - T, wy, ez) || this.solidB(wx, wy + T, ez) || this.solidB(wx, wy - T, ez))) continue;
      if (this.losCross(wx, wy, ez, tx, ty, tz, 'opq')) continue;
      let sc = 280 - hyp(wx - e.x, wy - e.y) * .55 - Math.abs(dt - 300) * .3;
      for (const o of this.R.enemies) if (o !== e && !o.dead && o.team === e.team && hyp(o.x - wx, o.y - wy) < 85) sc -= 180;
      if (sc > bs) { bs = sc; best = { x: wx, y: wy, z: ez }; }
    }
    return best;
  }
  findFlank(e, tx, ty) {
    const ez = e.z || 0, baseA = Math.atan2(e.y - ty, e.x - tx);
    const side = (this.R.enemies.indexOf(e) % 2 === 0 ? 1 : -1) * (Math.random() < .2 ? -1 : 1);
    for (let i = 0; i < 12; i++) {
      const a = baseA + side * rnd(1.05, 1.65) + rnd(-.25, .25), dist = rnd(220, 380);
      const cx = Math.round((tx + Math.cos(a) * dist) / T), cy = Math.round((ty + Math.sin(a) * dist) / T);
      if (!this.walkableZ(cx, cy, ez)) continue;
      const wx = (cx + .5) * T, wy = (cy + .5) * T;
      if (hyp(wx - e.x, wy - e.y) < 120) continue;
      return { x: wx, y: wy, z: ez };
    }
    return null;
  }
  squadAlert(e, tgt) {
    if (!e.team || !tgt) return;
    const mates = this.R.enemies.filter(o => o !== e && !o.dead && o.team === e.team && hyp(o.x - e.x, o.y - e.y) < 950);
    if (!mates.length) return;
    let flankPicked = mates.some(o => o.state === 'flank');
    for (const o of mates) {
      o.lastSeen = { x: tgt.x, y: tgt.y, z: tgt.z || 0 }; o.alertT = 25;
      if (o.state === 'patrol' || o.state === 'look' || o.state === 'inv') {
        if ((o.fac === 'pmc' || o.fac === 'raider') && !flankPicked && hyp(o.x - tgt.x, o.y - tgt.y) < 620) {
          const fp = this.findFlank(o, tgt.x, tgt.y);
          if (fp) { o.state = 'flank'; o.goal = fp; o.path = null; flankPicked = true; this.enemySay(o, 'flank'); continue; }
        }
        o.state = 'inv'; o.goal = { x: tgt.x + rnd(-80, 80), y: tgt.y + rnd(-80, 80), z: tgt.z || 0 }; o.path = null;
      }
    }
  }
  enemyThrowNade(e, tx, ty) {
    const k = Math.random() < .68 ? 'f1' : 'flashg', d = DB[k], ez = e.z || 0;
    const dx = tx - e.x + rnd(-48, 48), dy = ty - e.y + rnd(-48, 48), dist = clamp(hyp(dx, dy), 140, 440), a = Math.atan2(dy, dx);
    const spd = dist * 1.4;
    const ng = { x: e.x + Math.cos(a) * 14, y: e.y + Math.sin(a) * 14, z: ez, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, k, fuse: d.fuse, who: e };
    this.R.nades.push(ng);
    this.ev.push(['ng', 'e' + this.R.enemies.indexOf(e), Math.round(ng.x), Math.round(ng.y), +ng.vx.toFixed(1), +ng.vy.toFixed(1), k, ez]);
    e.nades--; e.nadeCd = rnd(15, 22); this.R.sqNadeCd[e.team] = this.R.time + 14;
  }
  updEnemy(e, dt) {
    if (e.dead) return;
    if (e.flash > 0) e.flash -= dt;
    if (e.voT > 0) e.voT -= dt;
    if (e.nadeCd > 0) e.nadeCd -= dt;
    if (e.supp > 0) e.supp = Math.max(0, e.supp - dt * .24);
    if (e.blind > 0) { e.blind = Math.max(0, e.blind - dt); e.sees = false; e.tgt = null; e.moving = false; e.nadeWind = 0; e.face += dt * 2.4; return; }
    const d = DB[e.w.k], t = ET[e.type], isTac = (e.fac === 'pmc' || e.fac === 'raider');
    e.cool -= dt; e.bp -= dt; if (e.alertT > 0) e.alertT -= dt; e.moving = false;
    if (e.rel > 0) { e.rel -= dt; if (e.rel <= 0) e.w.mag = magCap(e.w); }
    if (e.nadeWind > 0) {
      e.nadeWind -= dt;
      if (e.nadeAim) e.face = turn(e.face, Math.atan2(e.nadeAim.y - e.y, e.nadeAim.x - e.x), t.turn * dt);
      if (e.nadeWind <= 0 && e.nadeAim) { this.enemyThrowNade(e, e.nadeAim.x, e.nadeAim.y); e.nadeAim = null; }
      return;
    }
    if (e.healT > 0) {
      e.healT -= dt;
      if (e.sees && e.tgt && hyp(e.tgt.x - e.x, e.tgt.y - e.y) < 220) { e.healT = 0; e.state = 'combat'; }
      else if (e.healT <= 0) { e.meds = Math.max(0, (e.meds || 1) - 1); e.hp.thorax = Math.min(t.hp.thorax, e.hp.thorax + 36); e.hp.body = Math.min(t.hp.body, e.hp.body + 135); e.supp = 0; e.state = 'combat'; }
      return;
    }
    if (e.tgt && (e.tgt.dead || !this.hostile(e, e.tgt))) { e.tgt = null; e.sees = false; }
    e.sightT -= dt;
    if (e.sightT <= 0) {
      e.sightT = rnd(.13, .2);
      const was = e.tgt, nt = this.findTgt(e);
      if (nt && nt !== was) {
        e.react = rnd(t.react[0], t.react[1]) * (e.alertT > 0 ? .65 : 1) + (this.R.cfg.easy && nt.net ? .32 : 0);
        e.shotsOnTgt = 0;
        if (!was && e.state !== 'combat' && e.state !== 'cover') { this.enemySay(e, 'spot'); this.squadAlert(e, nt); }
      }
      e.tgt = nt; e.sees = !!nt;
    }
    const Tg = e.tgt;
    let dx = 0, dy = 0, dist = 1;
    if (Tg) { dx = Tg.x - e.x; dy = Tg.y - e.y; dist = hyp(dx, dy) || 1; }
    if (e.sees && Tg) { e.lastSeen = { x: Tg.x, y: Tg.y, z: Tg.z || 0 }; e.lostT = 0; e.alertT = 25; if (e.state !== 'cover') e.state = 'combat'; }
    const ez = e.z || 0;
    if (e.state === 'cover') {
      const thr = e.lastSeen || { x: e.x, y: e.y, z: ez };
      if (e.coverPt && hyp(e.coverPt.x - e.x, e.coverPt.y - e.y) > 24) {
        if (!e.path) { if (this.reqPath(e, e.coverPt) === 0) e.coverPt = null; }
        else if (this.follow(e, isTac ? 118 : 85, dt)) { e.path = null; e.coverPt = null; }
      } else {
        e.face = turn(e.face, Math.atan2(thr.y - e.y, thr.x - e.x), t.turn * dt);
        if (isTac && e.rel <= 0 && e.meds > 0 && (e.hp.thorax < t.hp.thorax * .65 || e.hp.body < t.hp.body * .6) && !e.sees) { e.healT = 2.4; this.enemySay(e, 'heal'); return; }
        e.coverT -= dt;
        if (e.coverT <= 0 && e.rel <= 0) {
          e.peekT = rnd(2.2, 3.8); e.supp *= .4;
          if (isTac && !e.sees && e.lastSeen && Math.random() < .45) {
            const fp = this.findFlank(e, e.lastSeen.x, e.lastSeen.y);
            if (fp) { e.state = 'flank'; e.goal = fp; e.path = null; this.enemySay(e, 'flank'); return; }
          }
          e.state = 'combat';
        }
      }
    } else if (e.state === 'flank') {
      if (!e.path) { if (!e.goal || this.reqPath(e, e.goal) === 0) { e.state = 'inv'; e.goal = e.lastSeen; e.path = null; } }
      else if (this.follow(e, 108, dt)) { e.path = null; e.state = 'inv'; e.goal = e.lastSeen; }
    } else if (e.state === 'combat') {
      if (e.sees && Tg) {
        const ta = Math.atan2(dy, dx);
        e.face = turn(e.face, ta, t.turn * dt); e.react -= dt;
        if (e.w.mag <= 0 && e.rel <= 0) {
          e.rel = d.rl * 1.2; this.enemySay(e, 'reload');
          if (isTac) { const cv = this.findCover(e, Tg.x, Tg.y, Tg.z || 0); if (cv) { e.state = 'cover'; e.coverPt = cv; e.coverT = Math.max(1.0, e.rel); e.path = null; return; } }
        }
        if (isTac) {
          e.peekT -= dt;
          if (e.peekT <= 0 && dist > 140) {
            const cv = this.findCover(e, Tg.x, Tg.y, Tg.z || 0);
            if (cv) { e.state = 'cover'; e.coverPt = cv; e.coverT = rnd(1.0, 1.9); e.path = null; if (Math.random() < .45) this.enemySay(e, 'cover'); return; }
            e.peekT = rnd(2.0, 3.2);
          }
        }
        e.strafeT -= dt; if (e.strafeT <= 0) { e.sd = pick([-1, -1, 0, 1, 1]); e.strafeT = rnd(.45, 1.35); }
        let vx = -dy / dist * e.sd, vy = dx / dist * e.sd;
        const keep = d.cal === '7.62R' ? 620 : d.pel ? 210 : 400;
        if (dist > keep) { vx += dx / dist; vy += dy / dist; } else if (dist < 150) { vx -= dx / dist; vy -= dy / dist; }
        if (isTac && e.team) { for (const o of this.R.enemies) { if (o === e || o.dead || o.team !== e.team) continue; const sx = e.x - o.x, sy = e.y - o.y, sd_ = hyp(sx, sy); if (sd_ > 1 && sd_ < 85) { vx += sx / sd_ * 1.4; vy += sy / sd_ * 1.4; } } }
        const vl = hyp(vx, vy), spd = isTac ? (e.rel > 0 ? 95 : 76) : (e.rel > 0 ? 82 : 66);
        if (vl > 0) { this.moveC(e, vx / vl * spd * dt, vy / vl * spd * dt); e.moving = true; }
        if (e.react <= 0 && Math.abs(angD(e.face, ta)) < .12 && e.rel <= 0 && e.w.mag > 0 && e.cool <= 0 && e.bp <= 0) this.fireE(e);
      } else {
        e.lostT += dt;
        if (e.lastSeen) e.face = turn(e.face, Math.atan2(e.lastSeen.y - e.y, e.lastSeen.x - e.x), t.turn * dt);
        if (isTac && e.lastSeen && e.nades > 0 && e.nadeCd <= 0 && this.R.time > (this.R.sqNadeCd[e.team] || 0) && e.lostT > 1.3 && e.lostT < 4.8) {
          const ld = hyp(e.lastSeen.x - e.x, e.lastSeen.y - e.y);
          const safeM = this.R.enemies.every(o => o.dead || o.team !== e.team || hyp(o.x - e.lastSeen.x, o.y - e.lastSeen.y) > 190);
          if (ld > 200 && ld < 520 && safeM && (e.lastSeen.z || 0) === ez) { e.nadeWind = .65; e.nadeAim = { x: e.lastSeen.x, y: e.lastSeen.y }; this.enemySay(e, 'nade'); return; }
        }
        if (e.lostT > (isTac ? 1.8 : .75)) {
          if (isTac && e.lastSeen && Math.random() < .42) { const fp = this.findFlank(e, e.lastSeen.x, e.lastSeen.y); if (fp) { e.state = 'flank'; e.goal = fp; e.path = null; this.enemySay(e, 'flank'); return; } }
          e.state = 'inv'; e.goal = e.lastSeen; e.path = null;
        }
      }
    } else if (e.state === 'inv') {
      if (!e.path) { if (this.reqPath(e, e.goal) === 0) { e.state = 'look'; e.wait = 2; } }
      else if (this.follow(e, isTac ? 100 : 90, dt)) { e.state = 'look'; e.wait = rnd(2, 3.8); e.path = null; }
    } else if (e.state === 'look') {
      e.wait -= dt; e.face += dt * 1.3; if (e.wait <= 0) e.state = 'patrol';
    } else {
      const roam = e.fac === 'pmc' ? 24 : 9;
      if (e.wait > 0) { e.wait -= dt; e.face += Math.sin(this.R.time * .7 + e.x) * dt * .6; }
      else if (!e.path) {
        let g = null;
        if (e.fac === 'pmc' && e.team) {
          const lead = this.R.enemies.find(o => o.team === e.team && !o.dead);
          if (lead && lead !== e && hyp(lead.x - e.x, lead.y - e.y) > 90) g = this.randWalkZ(lead.x / T | 0, lead.y / T | 0, 2, 0, lead.z || 0);
        }
        g = g || this.randWalkZ(e.x / T | 0, e.y / T | 0, roam, 0, e.z || 0);
        if (!g || this.reqPath(e, g) === 0) e.wait = 1;
      } else if (this.follow(e, e.fac === 'pmc' ? 78 : 50, dt)) {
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
    e.alertT = 25; e.supp = Math.min(1, (e.supp || 0) + .38);
    if (atk && this.hostile(e, atk)) {
      e.lastSeen = { x: atk.x + rnd(-50, 50), y: atk.y + rnd(-50, 50), z: atk.z || 0 };
      this.squadAlert(e, atk);
      if ((e.voT || 0) <= 0 && Math.random() < .6) this.enemySay(e, 'hurt');
      if (e.fac === 'pmc' || e.fac === 'raider') {
        if (!e.sees) {
          e.face = Math.atan2(atk.y - e.y, atk.x - e.x);
          const cv = this.findCover(e, atk.x, atk.y, atk.z || 0);
          if (cv) { e.state = 'cover'; e.coverPt = cv; e.coverT = rnd(1.0, 1.8); e.path = null; }
          else { e.state = 'inv'; e.goal = e.lastSeen; e.path = null; }
        } else if (e.supp > .65 && e.state === 'combat') {
          const cv = this.findCover(e, atk.x, atk.y, atk.z || 0);
          if (cv) { e.state = 'cover'; e.coverPt = cv; e.coverT = rnd(1.1, 2.0); e.path = null; this.enemySay(e, 'cover'); }
        }
      } else if (!e.sees) { e.face = Math.atan2(atk.y - e.y, atk.x - e.x); e.state = 'inv'; e.goal = e.lastSeen; e.path = null; }
    }
  }

  posAt(p, ms) {
    const h = p.hist, t = Date.now() - ms;
    if (h) for (let i = h.length - 1; i >= 0; i--) if (h[i][0] <= t) return [h[i][1], h[i][2]];
    return [p.tx, p.ty];
  }

  updBullets(dt) {
    const B = this.R.bullets;
    const canHitZ = (bz, btz, tz, tx, ty) => tz === bz || (bz !== btz && tz === btz) || (bz >= 1 && tz === 0 && this.bldAt(tx, ty, 0) === 0 && this.tileZ(tx, ty, bz) === 0);
    for (let i = B.length - 1; i >= 0; i--) {
      const b = B[i], dx = b.vx * dt, dy = b.vy * dt, tot = hyp(dx, dy);
      const x0 = b.x, y0 = b.y, bz = b.z || 0, btz = b.tz != null ? b.tz : bz;
      let dead = false;
      if (this.R.geoC) {
        const zHi = Math.max(bz, btz), zLo = Math.min(bz, btz);
        let hr = rayHit(this.R, x0, y0, x0 + dx, y0 + dy, bz === btz ? bz : zHi, 'bullet');
        if (bz !== btz && zLo === 0 && hr.t >= 1 && this.tileZ(x0, y0, zHi) === 0) {
          const hr0 = rayHit(this.R, x0, y0, x0 + dx, y0 + dy, 0, 'bullet');
          if (hr0.t < hr.t) hr = hr0;
        }
        let maxT = hr.t, hitKind = hr.t < 1 ? 'wall' : null, hitObj = null;
        for (const e of this.R.enemies) {
          if (e.dead || e === b.src) continue;
          if (!canHitZ(bz, btz, e.z || 0, e.x, e.y)) continue;
          if (b.src && !this.hostile(b.src, e)) continue;
          const t = raySegCircle(x0, y0, dx, dy, e.x, e.y, e.r + 2, maxT);
          if (t >= 0 && t < maxT) { maxT = t; hitKind = 'e'; hitObj = e; }
        }
        for (const p of this.players) {
          if (p.dead || p === b.src) continue;
          if (!canHitZ(bz, btz, p.z || 0, p.x, p.y)) continue;
          if (b.src && !this.hostile(b.src, p)) continue;
          const rad = p.r + 3;
          let t = raySegCircle(x0, y0, dx, dy, p.tx, p.ty, rad, maxT);
          if (t < 0) for (const ms of [100, 200]) { const q = this.posAt(p, ms); const tq = raySegCircle(x0, y0, dx, dy, q[0], q[1], rad, maxT); if (tq >= 0 && (t < 0 || tq < t)) t = tq; }
          if (t >= 0 && t < maxT) { maxT = t; hitKind = 'p'; hitObj = p; }
        }
        b.x = x0 + dx * maxT; b.y = y0 + dy * maxT; b.dist += tot * maxT;
        if (hitKind === 'e') { this.hitEnemy(hitObj, DB[b.am], b); dead = true; }
        else if (hitKind === 'p') {
          hitObj.conn.send({ t: 'h', am: b.am, vx: b.vx, vy: b.vy, pn: b.pn, wn: b.wn });
          if (b.src && b.src.net && b.src.conn) b.src.conn.send({ t: 'hc' });
          dead = true;
        } else if (hitKind === 'wall') dead = true;
      } else {
        const n = Math.max(1, Math.ceil(tot / 8));
        for (let s = 0; s < n && !dead; s++) {
          b.x += dx / n; b.y += dy / n; b.dist += tot / n;
          if (this.solidB(b.x, b.y, bz)) { dead = true; break; }
          for (const e of this.R.enemies) {
            if (e.dead || e === b.src || (e.x - b.x) ** 2 + (e.y - b.y) ** 2 >= (e.r + 2) ** 2) continue;
            if (!canHitZ(bz, btz, e.z || 0, e.x, e.y)) continue;
            if (b.src && !this.hostile(b.src, e)) continue;
            this.hitEnemy(e, DB[b.am], b); dead = true; break;
          }
          if (!dead) {
            for (const p of this.players) {
              if (p.dead || p === b.src) continue;
              if (!canHitZ(bz, btz, p.z || 0, p.x, p.y)) continue;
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
      }
      if (dead || b.dist > b.maxd) B.splice(i, 1);
    }
  }

  updNades(dt) {
    const R = this.R;
    for (const s of R.smokes) s.t -= dt;
    R.smokes = R.smokes.filter(s => s.t > 0);
    for (let i = R.nades.length - 1; i >= 0; i--) {
      const g = R.nades[i]; g.fuse -= dt; const gz = g.z || 0;
      const dx = g.vx * dt, dy = g.vy * dt;
      if (R.geoC) {
        const hr = rayHit(R, g.x, g.y, g.x + dx, g.y + dy, gz, 'bullet');
        if (hr.t < 1) {
          const bt = Math.max(0, hr.t - .02); g.x += dx * bt; g.y += dy * bt;
          const dot = g.vx * hr.nx + g.vy * hr.ny;
          g.vx = (g.vx - 2 * dot * hr.nx) * .45; g.vy = (g.vy - 2 * dot * hr.ny) * .45;
        } else { g.x += dx; g.y += dy; }
      } else {
        const nx = g.x + dx, ny = g.y + dy;
        if (this.solidB(nx, g.y, gz)) g.vx *= -.45; else g.x = nx;
        if (this.solidB(g.x, ny, gz)) g.vy *= -.45; else g.y = ny;
      }
      if (gz >= 1 && this.tileZ(g.x, g.y, gz) === 0) g.z = 0;
      const fr = Math.pow(.18, dt); g.vx *= fr; g.vy *= fr;
      if (g.fuse <= 0) {
        const d = DB[g.k], dz = g.z || 0;
        if (d.nt === 'frag') {
          this.alertAt(g.x, g.y, 1200, g.who, dz);
          for (const e of R.enemies) {
            if (e.dead) continue;
            const dist = hyp(e.x - g.x, e.y - g.y);
            if (dist < d.rad && this.losCross(g.x, g.y, dz, e.x, e.y, e.z || 0, 'opq')) {
              const dmg = d.dmg * (.25 + .75 * (1 - dist / d.rad));
              this.hitEnemy(e, { dmg, pen: 25 }, { vx: e.x - g.x, vy: e.y - g.y, src: g.who });
            }
          }
        } else if (d.nt === 'flash') {
          this.alertAt(g.x, g.y, 900, g.who, dz);
          for (const e of R.enemies) {
            if (e.dead) continue;
            const dist = hyp(e.x - g.x, e.y - g.y);
            if (dist < d.rad && this.losCross(g.x, g.y, dz, e.x, e.y, e.z || 0, 'opq')) {
              e.blind = 4.5; e.sees = false; e.tgt = null; e.state = 'look'; e.wait = 4.5;
            }
          }
        } else if (d.nt === 'smoke') {
          R.smokes.push({ x: g.x, y: g.y, z: dz, r: d.rad, t: d.dur, max: d.dur });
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
    // 연결 끊긴 플레이어 45초 재접속 유예 만료 정리
    for (let i = this.players.length - 1; i >= 0; i--) {
      const p = this.players[i];
      if (p.dcAt && !p.dead && now - p.dcAt > 45000) {
        p.dead = true; p.out = true; this.ev.push(['px', p.id]);
        this.players.splice(i, 1);
        if (!this.players.some(q => !q.dead)) return this.endAll();
      }
    }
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
          (o.sees ? 1 : 0) | (o.moving ? 2 : 0) | (o.flash > 0 ? 4 : 0) | (o.blind > 0 ? 8 : 0) | (o.state === 'combat' ? 16 : 0), o.z || 0]);
      }
      const p = this.players.map(q => [q.id, Math.round(q.tx), Math.round(q.ty), +q.ta.toFixed(2), q.moving ? 1 : 0, q.dead ? 1 : 0, q.w && q.w.k, q.z || 0]);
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
    if (!m || typeof m.t !== 'string') return;
    if (m.t === 'start') {
      if (!this.live && p.id === this.leaderId) this.startRaid();
      return;
    }
    if (m.t === 'bye') return this.removePlayer(p, 'left');
    if (!this.live) return;
    const R = this.R, maxX = R.W * T, maxY = R.H * T, now = Date.now();
    switch (m.t) {
      case 'u':
        if (!p.dead && Number.isFinite(+m.x) && Number.isFinite(+m.y)) {
          const nx = clamp(+m.x, 0, maxX), ny = clamp(+m.y, 0, maxY), nz = clamp(Math.round(+m.z || 0), -1, 2);
          // 텔레포트/스피드핵 방어 (층 전환 예외 허용)
          if (nz === (p.z || 0) && hyp(nx - p.tx, ny - p.ty) > 420) break;
          p.tx = nx; p.ty = ny; p.ta = Number.isFinite(+m.a) ? +m.a : p.ta; p.z = nz;
          (p.hist = p.hist || []).push([now, p.tx, p.ty]);
          while (p.hist.length > 1 && now - p.hist[0][0] > 400) p.hist.shift();
          p.moving = !!m.mv; p.w = { k: (typeof m.k === 'string' && Object.hasOwn(DB, m.k)) ? m.k : null };
          if (m.d && typeof m.d === 'object') Object.assign(p, { look: m.d.look || p.look, arm: m.d.arm, helm: m.d.helm, bag: m.d.bag });
        }
        break;
      case 'sh':
        if (!p.dead && typeof m.wk === 'string' && typeof m.am === 'string' && Object.hasOwn(DB, m.wk) && Object.hasOwn(DB, m.am) && DB[m.wk].c === 'wpn' && DB[m.am].c === 'ammo') {
          const pel = DB[m.wk].pel || 1;
          const cap = pel > 1 ? pel : 2;
          p.shTok = Math.min(cap, (p.shTok == null ? cap : p.shTok) + (now - (p.lastSh || 0)) / (pel > 1 ? 120 : 40));
          p.lastSh = now;
          if (p.shTok < 1) break;
          p.shTok -= 1;
          const sx = clamp(+m.x || p.tx, 0, maxX), sy = clamp(+m.y || p.ty, 0, maxY), sa = Number.isFinite(+m.a) ? +m.a : p.ta;
          if (hyp(sx - p.tx, sy - p.ty) > 160) break;
          const z = clamp(Math.round(+m.z || 0), -1, 2);
          const tz = m.tz != null ? clamp(Math.round(+m.tz || 0), -1, 2) : z;
          this.shoot(sx, sy, sa, DB[m.wk], m.am, 'n', p, z, tz);
          this.alertAt(sx, sy, 650, p, z);
        }
        break;
      case 'ml': {
        if (p.dead || typeof m.k !== 'string' || !Object.hasOwn(DB, m.k) || DB[m.k].c !== 'melee') break;
        const d = DB[m.k];
        if (now - (p.lastMl || 0) < d.cd * 900) break;
        p.lastMl = now;
        const mx = clamp(+m.x || p.tx, 0, maxX), my = clamp(+m.y || p.ty, 0, maxY), ma = Number.isFinite(+m.a) ? +m.a : p.ta, mz = clamp(Math.round(+m.z || 0), -1, 2);
        if (hyp(mx - p.tx, my - p.ty) > 160) break;
        let best = null, bd = 1e9;
        const chk = t => {
          if (!t || t.dead || t === p || (t.z || 0) !== mz) return;
          const dd = hyp(t.x - mx, t.y - my);
          if (dd > d.rng + (t.r || 10) || dd >= bd) return;
          let da = Math.atan2(t.y - my, t.x - mx) - ma; da = Math.atan2(Math.sin(da), Math.cos(da));
          if (Math.abs(da) > 1.05 || !this.losCross(mx, my, mz, t.x, t.y, mz, 'opq')) return;
          bd = dd; best = t;
        };
        for (const e of this.R.enemies) if (this.hostile(p, e)) chk(e);
        if (this.game === 'pvpve') for (const q of this.players) if (q !== p && this.hostile(p, q)) chk({ x: q.tx, y: q.ty, z: q.z, dead: q.dead, r: 10, q });
        this.alertAt(mx, my, 160, p, mz);
        if (!best) break;
        const vx = Math.cos(ma), vy = Math.sin(ma);
        if (best.q) best.q.conn.send({ t: 'h', am: m.k, vx, vy, pn: p.name, wn: d.n });
        else this.hitEnemy(best, { dmg: d.dmg, pen: d.pen }, { vx, vy, src: p });
        break;
      }
      case 'ng':
        if (!p.dead && DB[m.k] && DB[m.k].fuse != null && now - (p.lastNg || 0) >= 450) {
          p.lastNg = now;
          const gz = clamp(Math.round(+m.z || 0), -1, 2);
          const gx = clamp(+m.x || p.tx, 0, maxX), gy = clamp(+m.y || p.ty, 0, maxY);
          const gvx = clamp(+m.vx || 0, -900, 900), gvy = clamp(+m.vy || 0, -900, 900);
          this.R.nades.push({ x: gx, y: gy, z: gz, vx: gvx, vy: gvy, k: m.k, fuse: DB[m.k].fuse, who: p });
          this.ev.push(['ng', p.id, gx, gy, gvx, gvy, m.k, gz]);
        }
        break;
      case 'pd':
        if (!p.dead) {
          p.dead = true; p.out = false;
          const items = Array.isArray(m.items) ? m.items.slice(0, 80) : [];
          this.ev.push(['pd', p.id, clamp(+m.x || p.tx, 0, maxX), clamp(+m.y || p.ty, 0, maxY), items, clamp(Math.round(+m.z || 0), -1, 2)]);
          if (!this.players.some(q => !q.dead)) { clearTimeout(this.endTimer); this.endTimer = setTimeout(() => this.endAll(), 400); }
        }
        break;
      case 'dr': {
        if (p.dead) break;
        const idx = m.i | 0, dr = this.R.doors && this.R.doors[idx];
        if (dr && !dr.locked) {
          dr.open = !!m.o;
          this.ev.push(['dr', idx, dr.open ? 1 : 0]);
          if (m.br && dr.open) {
            this.alertAt(dr.x, dr.y, 680, p, dr.z || 0);
            for (const e of this.R.enemies) {
              if (!e.dead && (e.z || 0) === (dr.z || 0) && hyp(e.x - dr.x, e.y - dr.y) < 135) {
                e.blind = Math.max(e.blind || 0, 1.6); e.sees = false; e.tgt = null; e.nadeWind = 0;
              }
            }
          }
        }
        break;
      }
      case 'du': {
        if (p.dead) break;
        const idx = m.i | 0, dr = this.R.doors && this.R.doors[idx];
        if (dr && dr.locked) {
          dr.locked = false; dr.open = true;
          if (dr.tiles) for (const [tx, ty] of dr.tiles) this.R.map[ty * this.R.W + tx] = 2;
          this.ev.push(['du', idx]);
        }
        break;
      }
      case 'bw':
        if (!p.dead && typeof m.k === 'string' && m.k.length < 24) this.ev.push(['bw', m.k]);
        break;
      case 'cs':
        if (!p.dead && Number.isInteger(m.ci) && m.ci >= 0 && m.ci < 400 && Array.isArray(m.items) && m.items.length <= 80) {
          this.ev.push(['cs', p.id, m.ci, m.items]);
        }
        break;
      case 'dp':
        if (!p.dead && m.it && typeof m.it === 'object' && typeof m.it.k === 'string' && /^[a-z0-9_]{1,24}$/i.test(m.it.k) && m.it.k !== '__proto__' && m.it.k !== 'constructor' && m.it.k !== 'prototype') {
          this.ev.push(['dp', p.id, Math.round(clamp(+m.x || p.tx, 0, maxX)), Math.round(clamp(+m.y || p.ty, 0, maxY)), clamp(Math.round(+m.z || 0), -1, 2), m.it]);
        }
        break;
      case 'pg':
        if (!p.dead && this.game === 'coop') {
          this.ev.push(['pg', p.id, p.name, Math.round(clamp(+m.x || p.tx, 0, maxX)), Math.round(clamp(+m.y || p.ty, 0, maxY)), clamp(Math.round(+m.z || 0), -1, 2)]);
        }
        break;
      case 'px':
        if (!p.dead) {
          p.dead = true; p.out = true;
          this.ev.push(['px', p.id]);
          if (!this.players.some(q => !q.dead)) { clearTimeout(this.endTimer); this.endTimer = setTimeout(() => this.endAll(), 400); }
        }
        break;
    }
  }

  endAll() {
    this.bcast({ t: 'end' });
    this.destroy();
  }

  destroy() {
    if (this._destroyed) return;
    this._destroyed = true;
    this.live = false;
    clearTimeout(this.endTimer); this.endTimer = null;
    clearInterval(this.qTimer); this.qTimer = null;
    clearInterval(this.tickTimer); this.tickTimer = null;
    rooms.delete(this.code);
    console.log(`[방 종료] ${this.code}`);
  }
}

// ==================== HTTP + WebSocket 서버 ====================
const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.png': 'image/png' };
const server = http.createServer((req, res) => {
  const u = (req.url || '/').split('?')[0];
  if (u === '/' || u === '/index.html') {
    fs.readFile(INDEX_PATH, (err, data) => {
      if (err) { res.writeHead(500); res.end('index.html not found'); return; }
      res.writeHead(200, { 'Content-Type': MIME['.html'] });
      res.end(data);
    });
    return;
  }
  if (/^\/(css|js)\/[a-zA-Z0-9._-]+$/.test(u) || /^\/img\/traders\/[a-z0-9_-]+\.png$/.test(u)) {
    const fp = path.join(__dirname, u.slice(1));
    fs.readFile(fp, (err, data) => {
      if (err) { res.writeHead(404); res.end('Not Found'); return; }
      const ext = path.extname(fp);
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      res.end(data);
    });
    return;
  }
  res.writeHead(404);
  res.end('Not Found');
});

server.on('upgrade', (req, socket, head) => {
  socket.on('error', () => { try { socket.destroy(); } catch (_) {} });
  const key = req.headers['sec-websocket-key'];
  if (!key || socket.destroyed || !socket.writable) { try { socket.destroy(); } catch (_) {} return; }
  const accept = crypto.createHash('sha1').update(key + WS_GUID).digest('base64');
  try {
    socket.write(
      'HTTP/1.1 101 Switching Protocols\r\n' +
      'Upgrade: websocket\r\n' +
      'Connection: Upgrade\r\n' +
      'Sec-WebSocket-Accept: ' + accept + '\r\n\r\n'
    );
  } catch (_) { try { socket.destroy(); } catch (__) {} return; }

  const sanitizeName = s => String(s || '용병').replace(/[\x00-\x1f\x7f<>]/g, '').trim().slice(0, 12) || '용병';
  const client = { uid: nextClientId++, conn: null, room: null, player: null, rlTok: 90, rlAt: Date.now() };
  const rateOk = (cost = 1) => {
    const nw = Date.now(), dt = (nw - client.rlAt) / 1000;
    client.rlAt = nw;
    client.rlTok = Math.min(90, client.rlTok + dt * 60);
    if (client.rlTok < cost) return false;
    client.rlTok -= cost;
    return true;
  };
  client.conn = attachWS(socket, m => {
    if (!m || typeof m.t !== 'string') return;
    if (!rateOk(m.t === 'sh' || m.t === 'cs' || m.t === 'dp' ? 2 : 1)) return;
    if (client.room && client.player) {
      const rm = client.room, pl = client.player;
      if (m.t === 'bye') { client.room = null; client.player = null; }
      return rm.onPlayerMsg(pl, m);
    }
    if (m.t === 'rejoin') {
      const code = String(m.code || '').trim().toUpperCase();
      const rm = rooms.get(code);
      if (!rm || !rm.rejoinPlayer(client, String(m.token || ''))) {
        client.conn.send({ t: 'deny', why: 'expired' });
        setTimeout(() => client.conn.close(), 200);
      }
      return;
    }
    const cleanName = sanitizeName(m.name);
    const cleanMap = MAPCFG[m.map] ? m.map : 'gz';
    const cleanGame = m.game === 'pvpve' ? 'pvpve' : 'coop';
    if (m.t === 'create') {
      if (rooms.size >= 80) { client.conn.send({ t: 'deny', why: 'full' }); return; }
      const code = genCode();
      const rm = new RaidRoom({ code, game: cleanGame, map: cleanMap, night: !!m.night, quick: false, leaderId: 'p' + client.uid });
      rooms.set(code, rm);
      rm.addPlayer(client, cleanName);
      console.log(`[방 생성] ${code} (${rm.game}, ${rm.map})`);
    } else if (m.t === 'join') {
      const code = String(m.code || '').trim().toUpperCase();
      const rm = rooms.get(code);
      if (!rm || !rm.addPlayer(client, cleanName)) {
        client.conn.send({ t: 'deny', why: 'full' });
        setTimeout(() => client.conn.close(), 200);
      }
    } else if (m.t === 'quick') {
      let rm = null;
      for (const r of rooms.values()) {
        if (r.quick && !r.locked && !r.live && r.game === cleanGame && r.players.length < r.max) { rm = r; break; }
      }
      if (!rm) {
        if (rooms.size >= 80) { client.conn.send({ t: 'deny', why: 'full' }); return; }
        const code = genCode();
        rm = new RaidRoom({ code, game: cleanGame, map: cleanMap, night: !!m.night, quick: true, leaderId: 'p' + client.uid });
        rooms.set(code, rm);
        rm.startQuickTimer();
      }
      rm.addPlayer(client, cleanName);
    }
  }, () => {
    if (client.room && client.player) client.room.removePlayer(client.player, 'dc', client.conn);
    client.room = null; client.player = null;
  }, head);
});

server.listen(PORT, () => {
  console.log(`봉쇄구역 2D 전용 서버 실행 중: http://localhost:${PORT} (WebSocket ws://localhost:${PORT})`);
});
