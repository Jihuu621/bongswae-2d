'use strict';
const $=s=>document.querySelector(s);
const rnd=(a,b)=>a+Math.random()*(b-a),ri=(a,b)=>Math.floor(rnd(a,b+1)),pick=a=>a[Math.floor(Math.random()*a.length)];
const clamp=(v,a,b)=>v<a?a:v>b?b:v,hyp=Math.hypot,PI=Math.PI;
const fmt=n=>Math.round(n).toLocaleString('ko-KR');
const wsel=t=>{let s=0;for(const x of t)s+=x[1];let r=Math.random()*s;for(const x of t){if((r-=x[1])<=0)return x}return t[t.length-1]};
const angD=(a,b)=>{let d=b-a;while(d>PI)d-=2*PI;while(d<-PI)d+=2*PI;return d};
const turn=(a,b,m)=>a+clamp(angD(a,b),-m,m);

// ---------- 아이템 DB ----------
const DB={
pm:{n:'마카로프 PM',s:'PM',c:'wpn',w:2,h:1,p:9000,slot:'secondary',cal:'9x18',mag:8,rpm:420,auto:0,spr:3.5,rl:1.6,vel:1100,rec:1.2,g:'pistol',ms:['muzzle','tac'],fam:'pm',std:'m_pm'},
glock:{n:'글록 17',s:'G17',c:'wpn',w:2,h:1,p:24000,slot:'secondary',cal:'9x19',mag:17,rpm:480,auto:0,spr:3,rl:1.7,vel:1150,rec:1.1,g:'pistol',ms:['muzzle','sight','tac'],sl:['dot','holo','dot2','kobra'],fam:'g',std:'m_g17',ext:'m_g33'},
toz:{n:'MP-133 산탄총',s:'MP-133',c:'wpn',w:4,h:1,p:18000,slot:'primary',cal:'12g',mag:6,rpm:75,auto:0,spr:6,rl:3,vel:950,rec:3,pel:8,g:'shotgun',ms:['sight','tac'],sl:['dot','holo','dot2','kobra'],int:1},
mp5:{n:'MP5 기관단총',s:'MP5',c:'wpn',w:3,h:2,p:48000,slot:'primary',cal:'9x19',mag:30,rpm:800,auto:1,spr:3.2,rl:2.3,vel:1250,rec:.5,g:'smg',ms:['muzzle','sight','grip','tac','stock'],fam:'mp5',std:'m_mp5',ext:'m_mp5x'},
ak:{n:'AK-74N',s:'AK-74N',c:'wpn',w:5,h:2,p:78000,slot:'primary',cal:'5.45',mag:30,rpm:650,auto:1,spr:2.4,rl:2.6,vel:1750,rec:.9,g:'ak',ms:['muzzle','sight','grip','tac','stock'],fam:'ak',std:'m_ak',ext:'m_ak60'},
m4:{n:'M4A1',s:'M4A1',c:'wpn',w:5,h:2,p:135000,slot:'primary',cal:'5.56',mag:30,rpm:800,auto:1,spr:1.9,rl:2.4,vel:1850,rec:.7,g:'m4',ms:['muzzle','sight','grip','tac','stock'],fam:'m4',std:'m_m4',ext:'m_m4x'},
mosin:{n:'모신나강 소총',s:'모신',c:'wpn',w:5,h:1,p:30000,slot:'primary',cal:'7.62R',mag:5,rpm:45,auto:0,spr:.5,rl:3.6,vel:2100,rec:4,g:'mosin',ms:['muzzle','sight'],int:1},
svd:{n:'SVD 저격소총',s:'SVD',c:'wpn',w:5,h:2,p:170000,slot:'primary',cal:'7.62R',mag:10,rpm:220,auto:0,spr:.8,rl:2.8,vel:2100,rec:2.5,g:'svd',ms:['muzzle','sight','tac','stock'],fam:'svd',std:'m_svd',ext:'m_svdx'},
a918:{n:'9x18 PST',s:'9x18',c:'ammo',cal:'9x18',w:1,h:1,p:40,st:60,dmg:50,pen:12},
a919:{n:'9x19 Pst gzh',s:'9x19',c:'ammo',cal:'9x19',w:1,h:1,p:90,st:60,dmg:54,pen:20},
a919ap:{n:'9x19 AP 6.3',s:'9x19',c:'ammo',cal:'9x19',w:1,h:1,p:320,st:60,dmg:52,pen:30},
a12:{n:'12게이지 벅샷',s:'벅샷',c:'ammo',cal:'12g',w:1,h:1,p:70,st:30,dmg:36,pen:2},
a12s:{n:'12게이지 슬러그',s:'슬러그',c:'ammo',cal:'12g',w:1,h:1,p:260,st:30,dmg:140,pen:24,slug:1},
a545:{n:'5.45x39 PS',s:'5.45',c:'ammo',cal:'5.45',w:1,h:1,p:150,st:60,dmg:50,pen:28},
a545bp:{n:'5.45x39 BP',s:'5.45',c:'ammo',cal:'5.45',w:1,h:1,p:620,st:60,dmg:48,pen:42},
a556:{n:'5.56x45 M855',s:'5.56',c:'ammo',cal:'5.56',w:1,h:1,p:210,st:60,dmg:54,pen:31},
a556ap:{n:'5.56x45 M995',s:'5.56',c:'ammo',cal:'5.56',w:1,h:1,p:950,st:60,dmg:42,pen:53},
a762:{n:'7.62x54R LPS',s:'7.62',c:'ammo',cal:'7.62R',w:1,h:1,p:420,st:40,dmg:81,pen:42},
a762bs:{n:'7.62x54R BS',s:'7.62',c:'ammo',cal:'7.62R',w:1,h:1,p:1500,st:40,dmg:72,pen:70},
helm1:{n:'SSh-68 헬멧',s:'SSh-68',c:'armor',slot:'helmet',w:2,h:2,p:18000,cls:3,dur:30,col:'#5d6b3e',ht:'ssh'},
helm2:{n:'6B47 헬멧',s:'6B47',c:'armor',slot:'helmet',w:2,h:2,p:48000,cls:4,dur:45,col:'#4b5560',ht:'tac'},
paca:{n:'PACA 소프트 방탄복',s:'PACA',c:'armor',slot:'armor',w:3,h:3,p:22000,cls:2,dur:40,col:'#2c2f34',vt:'soft'},
b23:{n:'6B23-1 일체형 방탄복',s:'6B23',c:'armor',slot:'armor',w:3,h:3,p:62000,cls:4,dur:50,col:'#4c5c3a',vt:'pc'},
gzhel:{n:'젤-K 일체형 방탄복',s:'젤-K',c:'armor',slot:'armor',w:3,h:3,p:165000,cls:5,dur:70,col:'#98aebc',vt:'pc'},
slick:{n:'LBT-6094A 슬릭 플레이트 캐리어',s:'슬릭',c:'armor',slot:'armor',w:3,h:3,p:120000,cls:0,dur:1,col:'#2e3036',vt:'pc',ps:['front','back'],dpl:'pl_sapi'},
bag1:{n:'스캐브 배낭',s:'배낭S',c:'bag',slot:'backpack',w:3,h:3,p:9000,gw:3,gh:4,col:'#6a5a3a'},
bag2:{n:'전술 배낭',s:'배낭M',c:'bag',slot:'backpack',w:4,h:4,p:38000,gw:5,gh:5,col:'#4e5a36'},
bag3:{n:'대형 산악 배낭',s:'배낭L',c:'bag',slot:'backpack',w:4,h:5,p:95000,gw:6,gh:7,col:'#3a4a5c'},
band:{n:'붕대',s:'붕대',c:'med',w:1,h:1,p:3000,t:2,bleed:1,uses:1},
ai2:{n:'AI-2 구급약',s:'AI-2',c:'med',w:1,h:1,p:6000,t:2,heal:100,cap:60},
ifak:{n:'IFAK 응급킷',s:'IFAK',c:'med',w:1,h:1,p:18000,t:3,heal:300,cap:90,bleed:1},
salewa:{n:'살레와 구급킷',s:'살레와',c:'med',w:1,h:2,p:26000,t:3,heal:400,cap:120,bleed:1},
surg:{n:'수술 키트',s:'수술',c:'med',w:2,h:1,p:45000,t:8,fix:1,uses:3},
pills:{n:'진통제',s:'진통제',c:'med',w:1,h:1,p:12000,t:1.5,pain:90,uses:4},
bolts:{n:'볼트 한 줌',s:'볼트',c:'val',w:1,h:1,p:6000},
wires:{n:'전선 뭉치',s:'전선',c:'val',w:1,h:1,p:9000},
cig:{n:'담배 한 보루',s:'담배',c:'val',w:1,h:1,p:11000},
hdd:{n:'하드디스크',s:'HDD',c:'val',w:1,h:1,p:16000},
gold:{n:'금목걸이',s:'금',c:'val',w:1,h:1,p:34000},
usb:{n:'암호화 USB',s:'USB',c:'val',w:1,h:1,p:45000},
watch:{n:'금시계',s:'시계',c:'val',w:1,h:1,p:55000},
docs:{n:'기밀 문서',s:'문서',c:'val',w:1,h:1,p:72000},
btc:{n:'물리 비트코인',s:'BTC',c:'val',w:1,h:1,p:160000},
fuel:{n:'연료통',s:'연료',c:'val',w:2,h:2,p:32000},
gpu:{n:'그래픽카드',s:'GPU',c:'val',w:2,h:1,p:190000},
vase:{n:'골동품 꽃병',s:'꽃병',c:'val',w:2,h:2,p:85000},
ledx:{n:'의료용 LED 스캐너',s:'LEDX',c:'val',w:1,h:1,p:720000},
sup:{n:'소음기',s:'소음기',c:'mod',mt:'muzzle',w:2,h:1,p:38000,ds:'총소리 범위 -65% · 총구 화염 없음'},
comp:{n:'소염 보정기',s:'보정기',c:'mod',mt:'muzzle',w:1,h:1,p:14000,ds:'반동 -30%'},
dot:{n:'레드닷 사이트',s:'레드닷',c:'mod',mt:'sight',w:1,h:1,p:22000,ds:'정조준 퍼짐 -20% · 이동 사격 안정'},
s2:{n:'2배 스코프',s:'2배율',c:'mod',mt:'sight',w:2,h:1,p:45000,ds:'정조준 퍼짐 -40% · 정조준 시 시야 확장'},
s4:{n:'4배 스코프',s:'4배율',c:'mod',mt:'sight',w:2,h:1,p:90000,ds:'정조준 퍼짐 -55% · 먼 시야 · 비조준 사격 불리'},
grip:{n:'수직 손잡이',s:'손잡이',c:'mod',mt:'grip',w:1,h:1,p:12000,ds:'반동 -20% · 이동 퍼짐 -15%'},
xmag:{n:'구형 범용 탄창 (판매용)',s:'구형탄창',c:'val',w:1,h:2,p:13000},
m_pm:{n:'PM 8발 탄창',s:'PM 8',c:'mag',fam:'pm',cal:'9x18',cap:8,w:1,h:1,p:1500,mp:'magS'},
m_g17:{n:'글록 17발 탄창',s:'G 17',c:'mag',fam:'g',cal:'9x19',cap:17,w:1,h:1,p:2500,mp:'magS'},
m_g33:{n:'글록 33발 확장 탄창',s:'G 33',c:'mag',fam:'g',cal:'9x19',cap:33,w:1,h:2,p:9000,mp:'magL'},
m_mp5:{n:'MP5 30발 탄창',s:'MP5 30',c:'mag',fam:'mp5',cal:'9x19',cap:30,w:1,h:2,p:4000,mp:'magL'},
m_mp5x:{n:'MP5 50발 드럼 탄창',s:'MP5 50',c:'mag',fam:'mp5',cal:'9x19',cap:50,w:2,h:2,p:16000,mp:'drum'},
m_ak:{n:'AK 30발 탄창',s:'AK 30',c:'mag',fam:'ak',cal:'5.45',cap:30,w:1,h:2,p:4500,mp:'magL',col:'#7a4a28'},
m_ak60:{n:'AK 60발 확장 탄창',s:'AK 60',c:'mag',fam:'ak',cal:'5.45',cap:60,w:1,h:3,p:22000,mp:'magL',col:'#7a4a28'},
m_m4:{n:'STANAG 30발 탄창',s:'M4 30',c:'mag',fam:'m4',cal:'5.56',cap:30,w:1,h:2,p:5000,mp:'magL',col:'#5a5c58'},
m_m4x:{n:'STANAG 60발 확장 탄창',s:'M4 60',c:'mag',fam:'m4',cal:'5.56',cap:60,w:1,h:3,p:26000,mp:'magL',col:'#5a5c58'},
m_svd:{n:'SVD 10발 탄창',s:'SVD 10',c:'mag',fam:'svd',cal:'7.62R',cap:10,w:1,h:1,p:6000,mp:'magS'},
m_svdx:{n:'SVD 20발 탄창',s:'SVD 20',c:'mag',fam:'svd',cal:'7.62R',cap:20,w:1,h:2,p:15000,mp:'magL'},
laser:{n:'레이저 모듈',s:'레이저',c:'mod',mt:'tac',w:1,h:1,p:18000,ds:'비조준 퍼짐 -25% · 적에게 더 잘 보임'},
sc_alpha:{n:'알파 보안 컨테이너',s:'알파',c:'sec',slot:'secure',w:2,h:2,gw:2,gh:2,p:60000,col:'#5a6070'},
sc_beta:{n:'베타 보안 컨테이너',s:'베타',c:'sec',slot:'secure',w:2,h:3,gw:3,gh:2,p:160000,col:'#4a6a8a'},
sc_gamma:{n:'감마 보안 컨테이너',s:'감마',c:'sec',slot:'secure',w:3,h:3,gw:3,gh:3,p:420000,col:'#6a5a8a'},
sc_kappa:{n:'카파 보안 컨테이너',s:'카파',c:'sec',slot:'secure',w:3,h:4,gw:4,gh:3,p:900000,col:'#8a6a2a'},
aks74u:{n:'AKS-74U',s:'74U',c:'wpn',w:3,h:2,p:42000,slot:'primary',cal:'5.45',mag:30,rpm:700,auto:1,spr:3,rl:2.4,vel:1450,rec:1.05,g:'smg',ms:['muzzle','sight','tac','stock'],fam:'ak',std:'m_ak',ext:'m_ak60'},
saiga:{n:'사이가-12 반자동 산탄총',s:'사이가',c:'wpn',w:4,h:1,p:52000,slot:'primary',cal:'12g',mag:5,rpm:240,auto:0,spr:5.5,rl:2.6,vel:950,rec:2.6,pel:8,g:'shotgun',ms:['muzzle','sight','tac','stock'],sl:['dot','holo','dot2','kobra'],int:1},
a918bp:{n:'9x18 PBM',s:'9x18',c:'ammo',cal:'9x18',w:1,h:1,p:260,st:60,dmg:44,pen:28},
a12f:{n:'12게이지 플레셰트',s:'플레셰트',c:'ammo',cal:'12g',w:1,h:1,p:520,st:30,dmg:28,pen:31,fl:1},
a545t:{n:'5.45x39 T 예광탄',s:'5.45',c:'ammo',cal:'5.45',w:1,h:1,p:240,st:60,dmg:54,pen:24},
holo:{n:'홀로그래픽 사이트',s:'홀로',c:'mod',mt:'sight',w:1,h:1,p:34000,ds:'정조준 퍼짐 -28% · 정조준 전환 빠름'},
brake:{n:'머즐 브레이크',s:'브레이크',c:'mod',mt:'muzzle',w:1,h:1,p:19000,ds:'반동 -35% · 총소리 약간 큼'},
agrip:{n:'각형 손잡이',s:'각손잡이',c:'mod',mt:'grip',w:1,h:1,p:16000,ds:'반동 -15% · 정조준 빠름'},
altyn:{n:'알틴 중헬멧',s:'알틴',c:'armor',slot:'helmet',w:2,h:2,p:140000,cls:5,dur:60,col:'#4a5236',ht:'tac'},
kirasa:{n:'키라사-N 소프트 방탄복',s:'키라사',c:'armor',slot:'armor',w:3,h:3,p:46000,cls:3,dur:55,col:'#4c5c3c',vt:'soft'},
bag4:{n:'필그림 관광 배낭',s:'필그림',c:'bag',slot:'backpack',w:4,h:4,p:62000,gw:5,gh:6,col:'#76389c'},
grizzly:{n:'그리즐리 구급세트',s:'그리즐리',c:'med',w:2,h:2,p:68000,t:5,heal:1200,cap:150,bleed:1},
esmarch:{n:'에스마르히 지혈대',s:'지혈대',c:'med',w:1,h:1,p:4500,t:1.5,bleed:1,uses:1},
morph:{n:'모르핀 주사기',s:'모르핀',c:'med',w:1,h:1,p:22000,t:1,pain:240,uses:1},
cms:{n:'CMS 수술 키트',s:'CMS',c:'med',w:2,h:1,p:30000,t:10,fix:1,uses:2},
tape:{n:'덕트 테이프',s:'테이프',c:'val',w:1,h:1,p:7000},
matches:{n:'성냥 한 갑',s:'성냥',c:'val',w:1,h:1,p:3500},
tush:{n:'소고기 통조림',s:'통조림',c:'val',w:1,h:1,p:8500},
vodka:{n:'보드카 한 병',s:'보드카',c:'val',w:1,h:2,p:19000},
ram:{n:'램 모듈',s:'RAM',c:'val',w:1,h:1,p:21000},
pcb:{n:'회로 기판',s:'기판',c:'val',w:1,h:1,p:28000},
batt:{n:'자동차 배터리',s:'배터리',c:'val',w:2,h:1,p:48000},
roler:{n:'롤러 금시계',s:'롤러',c:'val',w:1,h:1,p:110000},
lion:{n:'청동 사자상',s:'사자상',c:'val',w:2,h:2,p:150000},
p226:{n:'P226R 권총',s:'P226',c:'wpn',w:2,h:1,p:34000,slot:'secondary',cal:'9x19',mag:15,rpm:500,auto:0,spr:2.7,rl:1.6,vel:1200,rec:1,g:'pistol',ms:['muzzle','sight','tac'],sl:['dot','holo','dot2','kobra'],fam:'p226',std:'m_p226',ext:'m_p226x'},
pp19:{n:'PP-19-01 비탸지',s:'비탸지',c:'wpn',w:3,h:2,p:56000,slot:'primary',cal:'9x19',mag:30,rpm:700,auto:1,spr:3,rl:2.3,vel:1250,rec:.55,g:'smg',ms:['muzzle','sight','grip','tac','stock'],fam:'pp19',std:'m_pp19',ext:'m_pp19x'},
rpk:{n:'RPK-16 경기관총',s:'RPK-16',c:'wpn',w:5,h:2,p:115000,slot:'primary',cal:'5.45',mag:30,rpm:700,auto:1,spr:2.6,rl:3.2,vel:1800,rec:.8,g:'ak',ms:['muzzle','sight','grip','tac','stock'],fam:'ak',std:'m_ak60',ext:'m_ak60'},
sv98:{n:'SV-98 볼트액션 저격소총',s:'SV-98',c:'wpn',w:5,h:1,p:120000,slot:'primary',cal:'7.62R',mag:10,rpm:48,auto:0,spr:.35,rl:3,vel:2200,rec:3.6,g:'svd',ms:['muzzle','sight'],fam:'sv98',std:'m_sv98'},
m_p226:{n:'P226 15발 탄창',s:'P226 15',c:'mag',fam:'p226',cal:'9x19',cap:15,w:1,h:1,p:3500,mp:'magS'},
m_pp19:{n:'비탸지 30발 탄창',s:'PP19 30',c:'mag',fam:'pp19',cal:'9x19',cap:30,w:1,h:2,p:4500,mp:'magL',col:'#2c2e28'},
m_sv98:{n:'SV-98 10발 탄창',s:'SV98 10',c:'mag',fam:'sv98',cal:'7.62R',cap:10,w:1,h:1,p:7000,mp:'magS'},
a919rip:{n:'9x19 RIP',s:'9x19',c:'ammo',cal:'9x19',w:1,h:1,p:700,st:60,dmg:102,pen:2},
a556hp:{n:'5.56x45 HP',s:'5.56',c:'ammo',cal:'5.56',w:1,h:1,p:300,st:60,dmg:79,pen:7},
a762snb:{n:'7.62x54R SNB',s:'7.62',c:'ammo',cal:'7.62R',w:1,h:1,p:1100,st:40,dmg:75,pen:62},
a12mag:{n:'12게이지 매그넘 벅샷',s:'매그넘',c:'ammo',cal:'12g',w:1,h:1,p:180,st:30,dmg:50,pen:3},
acog:{n:'3.5배 전투 조준경',s:'3.5배',c:'mod',mt:'sight',w:2,h:1,p:68000,ds:'정조준 퍼짐 -48% · 중거리 시야'},
flash:{n:'전술 손전등',s:'손전등',c:'mod',mt:'tac',w:1,h:1,p:9000,ds:'비조준 퍼짐 -15% · 야간 조명 [L]'},
fast:{n:'FAST MT 헬멧',s:'FAST',c:'armor',slot:'helmet',w:2,h:2,p:92000,cls:4,dur:50,col:'#8a7a5a',ht:'tac'},
zhuk:{n:'쥬크-3 프레스 방탄복',s:'쥬크',c:'armor',slot:'armor',w:3,h:3,p:38000,cls:3,dur:45,col:'#2e64a8',vt:'soft'},
thor:{n:'토르 통합 캐리어',s:'토르',c:'armor',slot:'armor',w:3,h:3,p:260000,cls:4,dur:70,col:'#4a5a3a',vt:'pc',ps:['front','back'],dpl:'pl_esapi'},
bag5:{n:'T20 전술 배낭',s:'T20',c:'bag',slot:'backpack',w:4,h:4,p:52000,gw:5,gh:5,col:'#6e543c'},
bag6:{n:'블랙잭 대형 배낭',s:'블랙잭',c:'bag',slot:'backpack',w:4,h:5,p:160000,gw:7,gh:7,col:'#887c5a'},
carkit:{n:'자동차 구급상자',s:'차량키트',c:'med',w:2,h:1,p:14000,t:3,heal:220,cap:70,bleed:1},
propital:{n:'프로피탈 주사기',s:'프로피탈',c:'med',w:1,h:1,p:38000,t:1,pain:300,hot:{r:1.4,t:180},uses:1},
splint:{n:'알루미늄 부목',s:'부목',c:'med',w:1,h:1,p:9000,t:4,fix:1,uses:1},
nuts:{n:'너트 한 줌',s:'너트',c:'val',w:1,h:1,p:5500},
bulb:{n:'백열 전구',s:'전구',c:'val',w:1,h:1,p:4000},
phone:{n:'고장난 휴대폰',s:'폰',c:'val',w:1,h:1,p:24000},
tetriz:{n:'휴대용 게임기',s:'게임기',c:'val',w:1,h:2,p:42000},
drill:{n:'전동 드릴',s:'드릴',c:'val',w:2,h:1,p:26000},
wrench:{n:'몽키 스패너',s:'스패너',c:'val',w:1,h:2,p:12000},
ophth:{n:'검안경',s:'검안경',c:'val',w:1,h:2,p:58000},
defib:{n:'휴대용 제세동기',s:'제세동기',c:'val',w:1,h:1,p:240000},
diary:{n:'군 장교 일지',s:'일지',c:'val',w:1,h:1,p:52000},
horse:{n:'말 조각상',s:'말',c:'val',w:1,h:2,p:64000},
cat:{n:'고대 고양이 조각상',s:'고양이',c:'val',w:2,h:2,p:310000},
redcard:{n:'레드 키카드',s:'레드',c:'val',w:1,h:1,p:1200000},
sup_pbs:{n:'PBS-1 소음기',s:'PBS-1',c:'mod',mt:'muzzle',w:2,h:1,p:52000,only:['ak'],ds:'AK 전용 · 총소리 범위 -70% · 화염 없음',fx:{'alert=':.3,'flash=':0,rec:.95}},
sup9:{n:'오스프리 9 소음기',s:'오스프리',c:'mod',mt:'muzzle',w:2,h:1,p:34000,cals:['9x19','9x18'],ds:'9mm 전용 · 총소리 범위 -72% · 화염 없음',fx:{'alert=':.28,'flash=':0}},
sup12:{n:'산탄총 소음기',s:'12g 소음기',c:'mod',mt:'muzzle',w:2,h:1,p:41000,cals:['12g'],ds:'12게이지 전용 · 총소리 범위 -55%',fx:{'alert=':.45,'flash=':0,rec:1.05}},
fh:{n:'A2 소염기',s:'소염기',c:'mod',mt:'muzzle',w:1,h:1,p:8000,ds:'총구 화염 -70% · 반동 -8%',fx:{'flash=':.3,rec:.92}},
dtk:{n:'DTK-1 보정기',s:'DTK-1',c:'mod',mt:'muzzle',w:1,h:1,p:26000,only:['ak'],ds:'AK 전용 · 반동 -40% · 총소리 약간 큼',fx:{rec:.6,'alert=':1.12}},
choke:{n:'산탄총 초크',s:'초크',c:'mod',mt:'muzzle',w:1,h:1,p:11000,cals:['12g'],ds:'12게이지 전용 · 산탄 퍼짐 -25%',fx:{hip:.75,ads:.75}},
dot2:{n:'미니 레드닷',s:'미니닷',c:'mod',mt:'sight',w:1,h:1,p:18000,ds:'정조준 퍼짐 -18% · 권총 장착 가능',fx:{'xh=':'dot','ads=':.41,'move=':1.3}},
kobra:{n:'코브라 콜리메이터',s:'코브라',c:'mod',mt:'sight',w:1,h:1,p:15000,ds:'정조준 퍼짐 -22%',fx:{'xh=':'dot','ads=':.39,'move=':1.32}},
pso:{n:'PSO-1 저격경',s:'PSO-1',c:'mod',mt:'sight',w:2,h:1,p:72000,only:['svd','sv98','ak','rpk'],ds:'4배율 · 정조준 퍼짐 -58% · 먼 시야',fx:{'xh=':'s4','ads=':.21,'look=':600,hip:1.25}},
s6:{n:'6배 저격 조준경',s:'6배율',c:'mod',mt:'sight',w:3,h:1,p:150000,ds:'6배율 · 정조준 퍼짐 -66% · 아주 먼 시야 · 비조준 크게 불리',fx:{'xh=':'s4','ads=':.17,'look=':760,hip:1.4,move:1.1}},
mag15:{n:'1-5배 가변 조준경',s:'1-5배',c:'mod',mt:'sight',w:2,h:1,p:115000,ds:'가변 배율 · 정조준 퍼짐 -50% · 중거리 시야 · 비조준 불리 적음',fx:{'xh=':'s2','ads=':.25,'look=':480,hip:1.05}},
grip2:{n:'짧은 손잡이',s:'짧은손',c:'mod',mt:'grip',w:1,h:1,p:9000,ds:'반동 -12% · 이동 퍼짐 -12%',fx:{rec:.88,move:.88}},
gripbp:{n:'양각대 손잡이',s:'양각대',c:'mod',mt:'grip',w:1,h:2,p:29000,ds:'반동 -30% · 이동 퍼짐 +15%',fx:{rec:.7,move:1.15}},
stop:{n:'핸드스톱',s:'핸드스톱',c:'mod',mt:'grip',w:1,h:1,p:7000,ds:'반동 -8% · 정조준 퍼짐 -10%',fx:{rec:.92,ads:.9}},
peq:{n:'PEQ-15 전술 장비',s:'PEQ',c:'mod',mt:'tac',w:1,h:1,p:42000,ds:'레이저+손전등 [L] · 비조준 퍼짐 -32% · 적에게 더 잘 보임',fx:{hip:.68,'laser=':1}},
glaser:{n:'그린 레이저',s:'그린레이저',c:'mod',mt:'tac',w:1,h:1,p:26000,ds:'비조준 퍼짐 -28% · 적에게 더 잘 보임',fx:{hip:.72,'laser=':1}},
wml:{n:'권총 웨폰라이트',s:'웨폰라이트',c:'mod',mt:'tac',w:1,h:1,p:12000,cals:['9x19','9x18'],ds:'9mm 전용 · 손전등 [L] · 비조준 퍼짐 -12%',fx:{hip:.88}},
st_m4:{n:'조절식 개머리판',s:'조절개머',c:'mod',mt:'stock',w:2,h:1,p:22000,ds:'반동 -15% · 정조준 퍼짐 -8%',fx:{rec:.85,ads:.92}},
st_zh:{n:'주코프 개머리판',s:'주코프',c:'mod',mt:'stock',w:2,h:1,p:31000,only:['ak'],ds:'AK 전용 · 반동 -20%',fx:{rec:.8}},
st_lt:{n:'경량 개머리판',s:'경량개머',c:'mod',mt:'stock',w:2,h:1,p:18000,ds:'반동 -6% · 이동 퍼짐 -15%',fx:{rec:.94,move:.85}},
st_sk:{n:'스켈레톤 개머리판',s:'스켈레톤',c:'mod',mt:'stock',w:2,h:1,p:24000,ds:'반동 -10% · 이동 퍼짐 -10%',fx:{rec:.9,move:.9}},
st_pad:{n:'고무 개머리 패드',s:'패드',c:'mod',mt:'stock',w:1,h:1,p:6000,ds:'반동 -7%',fx:{rec:.93}},
a6b2:{n:'6B2 구형 방탄복',s:'6B2',c:'armor',slot:'armor',w:3,h:3,p:12000,cls:2,dur:32,col:'#5a6040',vt:'soft'},
a6b13:{n:'6B13 돌격 방탄복',s:'6B13',c:'armor',slot:'armor',w:3,h:3,p:95000,cls:4,dur:60,col:'#4e5a3a',vt:'pc'},
korund:{n:'코룬드-VM 중방탄복',s:'코룬드',c:'armor',slot:'armor',w:3,h:3,p:230000,cls:5,dur:75,col:'#24262a',vt:'pc'},
jpc:{n:'JPC 플레이트 캐리어',s:'JPC',c:'armor',slot:'armor',w:3,h:3,p:58000,cls:0,dur:1,col:'#6a6048',vt:'pc',ps:['front','back'],dpl:'pl_pe'},
avs:{n:'AVS 방탄 리그',s:'AVS',c:'armor',slot:'armor',armRig:1,layout:[[[2,2],[1,2],[1,2],[1,2],[1,2],[2,2]],[[1,2],[1,1],[1,1],[1,1],[1,1],[1,1]]],w:3,h:3,p:145000,cls:2,dur:40,col:'#3e4a32',vt:'pc',ps:['front','back'],dpl:'pl_cer'},
tv110:{n:'TV-110 방탄 리그',s:'TV-110',c:'armor',slot:'armor',armRig:1,layout:[[[2,2],[1,2],[1,2],[1,2],[1,2],[2,2]],[[1,2],[1,1],[1,1],[1,1],[1,1],[1,1]]],w:3,h:3,p:72000,cls:0,dur:1,col:'#5a5e3a',vt:'pc',ps:['front','back'],dpl:'pl_steel'},
pl_steel:{n:'강철 방탄판',s:'강철판',c:'plate',w:2,h:2,p:18000,cls:4,dur:50,col:'#6a6e68'},
pl_pe:{n:'폴리에틸렌 방탄판',s:'PE판',c:'plate',w:2,h:2,p:42000,cls:4,dur:58,col:'#c8c4b0'},
pl_cer:{n:'세라믹 방탄판',s:'세라믹',c:'plate',w:2,h:2,p:68000,cls:5,dur:44,col:'#8a8a72'},
pl_sapi:{n:'SAPI 방탄판',s:'SAPI',c:'plate',w:2,h:2,p:110000,cls:5,dur:56,col:'#5a5e48'},
pl_esapi:{n:'ESAPI 방탄판',s:'ESAPI',c:'plate',w:2,h:2,p:190000,cls:6,dur:60,col:'#4a4e3a'},
c_ammo:{n:'탄약 상자',s:'탄약함',c:'case',w:2,h:2,p:68000,gw:5,gh:5,acc:['ammo'],col:'#4e5a36'},
c_mag:{n:'탄창 케이스',s:'탄창함',c:'case',w:2,h:2,p:84000,gw:4,gh:5,acc:['mag'],col:'#3a3e36'},
c_med:{n:'의약품 케이스',s:'의약함',c:'case',w:2,h:2,p:96000,gw:5,gh:5,acc:['med'],col:'#c8c4b0'},
c_val:{n:'귀중품 파우치',s:'귀중파',c:'case',w:1,h:2,p:110000,gw:3,gh:4,acc:['val','cash'],col:'#5a3a2a'},
c_money:{n:'현금 케이스',s:'현금함',c:'case',w:2,h:1,p:52000,gw:4,gh:3,acc:['cash'],col:'#2a2c26'},
c_wallet:{n:'가죽 지갑',s:'지갑',c:'case',w:1,h:1,p:9000,gw:2,gh:2,acc:['cash'],col:'#5a3a20'},
c_plate:{n:'방탄판 케이스',s:'방탄판함',c:'case',w:3,h:2,p:76000,gw:6,gh:4,acc:['plate'],col:'#3e4232'},
c_wpn:{n:'무기 케이스',s:'무기함',c:'case',w:5,h:2,p:210000,gw:5,gh:8,acc:['wpn','mod','mag'],col:'#26282a'},
c_item:{n:'아이템 케이스',s:'아이템함',c:'case',w:3,h:3,p:320000,gw:7,gh:7,col:'#3a4a5a'},
c_junk:{n:'잡동사니 상자',s:'잡동사니',c:'case',w:4,h:4,p:160000,gw:9,gh:9,acc:['val'],col:'#6a5a3a'},
mbss:{n:'MBSS 경량 배낭',s:'MBSS',c:'bag',slot:'backpack',w:3,h:3,p:24000,gw:4,gh:4,col:'#7a6e50'},
duffle:{n:'스포츠 더플백',s:'더플',c:'bag',slot:'backpack',w:4,h:3,p:31000,gw:6,gh:4,col:'#2a3a5a'},
attack2:{n:'어택2 공격 배낭',s:'어택2',c:'bag',slot:'backpack',w:5,h:5,p:135000,gw:7,gh:7,col:'#3a3e2e'},
paratus:{n:'파라투스 3일 배낭',s:'파라투스',c:'bag',slot:'backpack',w:5,h:5,p:118000,gw:7,gh:6,col:'#5e5440'},
aps:{n:'스테치킨 APS 자동권총',s:'APS',c:'wpn',w:2,h:1,p:42000,slot:'secondary',cal:'9x18',mag:20,rpm:750,auto:1,spr:4,rl:1.9,vel:1100,rec:1.4,g:'pistol',ms:['muzzle','tac'],fam:'aps',std:'m_aps'},
adar:{n:'ADAR 2-15 반자동 소총',s:'ADAR',c:'wpn',w:5,h:2,p:62000,slot:'primary',cal:'5.56',mag:30,rpm:450,auto:0,spr:2,rl:2.5,vel:1800,rec:.8,g:'m4',ms:['muzzle','sight','grip','tac'],fam:'m4',std:'m_m4',ext:'m_m4x'},
m_aps:{n:'APS 20발 탄창',s:'APS 20',c:'mag',fam:'aps',cal:'9x18',cap:20,w:1,h:2,p:5000,mp:'magL',col:'#2c2e28'},
m_p226x:{n:'P226 20발 확장 탄창',s:'P226 20',c:'mag',fam:'p226',cal:'9x19',cap:20,w:1,h:2,p:8000,mp:'magL'},
m_pp19x:{n:'비탸지 40발 확장 탄창',s:'PP19 40',c:'mag',fam:'pp19',cal:'9x19',cap:40,w:1,h:2,p:14000,mp:'magL',col:'#2c2e28'},
a918sp7:{n:'9x18 SP7',s:'9x18',c:'ammo',cal:'9x18',w:1,h:1,p:180,st:60,dmg:77,pen:2},
a545sp:{n:'5.45x39 SP',s:'5.45',c:'ammo',cal:'5.45',w:1,h:1,p:200,st:60,dmg:67,pen:15},
a545igo:{n:'5.45x39 7N39 이골닉',s:'5.45',c:'ammo',cal:'5.45',w:1,h:1,p:1800,st:60,dmg:37,pen:62},
a556m856:{n:'5.56x45 M856A1',s:'5.56',c:'ammo',cal:'5.56',w:1,h:1,p:420,st:60,dmg:52,pen:38},
a762ps:{n:'7.62x54R PS',s:'7.62',c:'ammo',cal:'7.62R',w:1,h:1,p:700,st:40,dmg:80,pen:52},
a762t:{n:'7.62x54R T-46M 예광탄',s:'7.62',c:'ammo',cal:'7.62R',w:1,h:1,p:380,st:40,dmg:82,pen:41},
a12ap:{n:'12게이지 AP-20 슬러그',s:'AP-20',c:'ammo',cal:'12g',w:1,h:1,p:900,st:30,dmg:164,pen:37,slug:1},
kiver:{n:'키베르-M 헬멧',s:'키베르',c:'armor',slot:'helmet',w:2,h:2,p:26000,cls:3,dur:36,col:'#4a5a6a',ht:'tac'},
ulach:{n:'울라치 IIIA 헬멧',s:'울라치',c:'armor',slot:'helmet',w:2,h:2,p:110000,cls:4,dur:52,col:'#3a3e36',ht:'tac'},
a6b3:{n:'6B3TM-01 방탄 리그',s:'6B3TM',c:'armor',slot:'armor',armRig:1,layout:[[[1,2],[1,2],[1,2],[1,2]],[[1,1],[1,1],[1,1],[1,1]]],w:3,h:3,p:78000,cls:4,dur:52,col:'#6a6a4a',vt:'pc'},
redut:{n:'레두트-M 중방탄복',s:'레두트',c:'armor',slot:'armor',w:3,h:3,p:280000,cls:5,dur:80,col:'#4a5040',vt:'pc'},
cpc:{n:'CPC MOD.1 방탄 리그',s:'CPC',c:'armor',slot:'armor',armRig:1,layout:[[[2,2],[1,2],[1,2],[1,2],[1,2],[2,2]],[[1,2],[1,2],[1,1],[1,1],[1,1],[1,1]]],w:3,h:3,p:210000,cls:3,dur:45,col:'#3a3e32',vt:'pc',ps:['front','back'],dpl:'pl_ar500'},
pl_ar500:{n:'AR500 강철 방탄판',s:'AR500',c:'plate',w:2,h:2,p:32000,cls:4,dur:64,col:'#5a5e58'},
pl_uhmw:{n:'UHMWPE 경량 방탄판',s:'UHMW',c:'plate',w:2,h:2,p:150000,cls:5,dur:50,col:'#d0ccb8'},
berkut:{n:'베르쿠트 배낭',s:'베르쿠트',c:'bag',slot:'backpack',w:3,h:4,p:46000,gw:4,gh:5,col:'#4a5232'},
trizip:{n:'트라이집 배낭',s:'트라이집',c:'bag',slot:'backpack',w:4,h:4,p:78000,gw:6,gh:5,col:'#5a4e3a'},
g2pack:{n:'G2 원정 배낭',s:'G2',c:'bag',slot:'backpack',w:5,h:5,p:240000,gw:8,gh:7,col:'#2e3a2e'},
c_mod:{n:'부착물 케이스',s:'부착함',c:'case',w:2,h:2,p:90000,gw:5,gh:5,acc:['mod'],col:'#263638'},
c_doc:{n:'서류 가방',s:'서류가방',c:'case',w:2,h:2,p:65000,gw:4,gh:4,acc:['val','cash'],col:'#3a2a1a'},
adren:{n:'아드레날린 주사기',s:'아드레날린',c:'med',w:1,h:1,p:15000,t:1,pain:60,hot:{r:2.2,t:30},spd:{m:1.12,t:45},uses:1},
calok:{n:'칼록-B 지혈 주사기',s:'칼록',c:'med',w:1,h:1,p:21000,t:1,bleed:1,uses:3},
afak:{n:'AFAK 전술 구급킷',s:'AFAK',c:'med',w:1,h:1,p:32000,t:2.5,heal:400,cap:100,bleed:1},
cpu:{n:'CPU 프로세서',s:'CPU',c:'val',w:1,h:1,p:38000},
fan:{n:'CPU 쿨러',s:'쿨러',c:'val',w:1,h:1,p:14000},
radio:{n:'군용 무전기',s:'무전기',c:'val',w:1,h:2,p:68000},
zippo:{n:'지포 라이터',s:'라이터',c:'val',w:1,h:1,p:9000},
coffee:{n:'원두 커피 봉지',s:'커피',c:'val',w:1,h:1,p:17000},
ring:{n:'다이아몬드 반지',s:'반지',c:'val',w:1,h:1,p:95000},
teapot:{n:'은 찻주전자',s:'찻주전자',c:'val',w:2,h:2,p:120000},
hose:{n:'고무 호스',s:'호스',c:'val',w:1,h:1,p:5000},
toolbox:{n:'공구함',s:'공구함',c:'val',w:2,h:2,p:44000},
oxy:{n:'산소통',s:'산소통',c:'val',w:1,h:2,p:36000},
okp7:{n:'OKP-7 반사 조준경',s:'OKP-7',c:'mod',mt:'sight',w:1,h:1,p:16000,only:['ak'],ds:'AK 전용 · 정조준 퍼짐 -24%',fx:{'xh=':'dot','ads=':.38,'move=':1.3}},
sup556:{n:'5.56 소음기',s:'5.56 소음',c:'mod',mt:'muzzle',w:2,h:1,p:48000,cals:['5.56'],ds:'5.56 전용 · 총소리 범위 -70% · 화염 없음',fx:{'alert=':.3,'flash=':0,rec:.95}},
sup762:{n:'TGP-A 7.62 소음기',s:'TGP-A',c:'mod',mt:'muzzle',w:2,h:1,p:62000,cals:['7.62R'],ds:'7.62x54R 전용 · 총소리 범위 -62% · 화염 없음',fx:{'alert=':.38,'flash=':0,rec:.95}},
grip3:{n:'돌격 손잡이',s:'돌격손',c:'mod',mt:'grip',w:1,h:1,p:21000,ds:'반동 -18% · 이동 퍼짐 -8%',fx:{rec:.82,move:.92}},
st_cqr:{n:'CQR 개머리판',s:'CQR',c:'mod',mt:'stock',w:2,h:1,p:34000,ds:'반동 -18% · 정조준 퍼짐 -5%',fx:{rec:.82,ads:.95}},
rig1:{n:'스캐브 전술 조끼',s:'조끼',c:'rig',slot:'rig',w:2,h:2,gw:4,gh:2,layout:[[[1,2],[1,2],[1,1],[1,1]]],p:12000,col:'#5a563a'},
rig2:{n:'은행강도 체스트 리그',s:'은행리그',c:'rig',slot:'rig',w:2,h:3,gw:4,gh:2,layout:[[[1,2],[1,2],[1,2],[1,2]]],p:24000,col:'#262a2c'},
rig3:{n:'트라이톤 전술 리그',s:'트라이톤',c:'rig',slot:'rig',w:3,h:3,gw:6,gh:3,layout:[[[1,2],[1,2],[1,2],[1,2]],[[1,2],[1,1],[1,1],[1,1],[1,1],[1,2]]],p:46000,col:'#26282c'},
rig4:{n:'MK3 중전술 리그',s:'MK3',c:'rig',slot:'rig',w:3,h:3,gw:7,gh:3,layout:[[[2,2],[1,2],[1,2],[1,2],[1,2],[2,2]],[[1,1],[1,1],[1,1],[1,1]]],p:78000,col:'#6a6048'},
f1:{n:'F-1 파편 수류탄',s:'F-1',c:'nade',nt:'frag',w:1,h:1,p:14000,fuse:2.6,rad:190,dmg:190},
flashg:{n:'자랴 섬광탄',s:'섬광탄',c:'nade',nt:'flash',w:1,h:1,p:11000,fuse:1.9,rad:230},
smokeg:{n:'RDG-2B 연막탄',s:'연막탄',c:'nade',nt:'smoke',w:1,h:2,p:9000,fuse:2.0,rad:155,dur:14},
flare_g:{n:'RSP-30 그린 신호탄',s:'그린 신호탄',c:'nade',nt:'flare',w:1,h:2,p:6500,fuse:1.0,rad:240,dur:60},
vss:{n:'VSS 빈토레즈 소음 저격소총',s:'VSS',c:'wpn',w:4,h:2,p:135000,slot:'primary',cal:'9x39',mag:10,rpm:900,auto:1,spr:1.6,rl:2.3,vel:1150,rec:.55,sup:1,g:'ak',ms:['sight','grip','tac'],fam:'vss',std:'m_vss',ext:'m_vss20'},
mp7:{n:'HK MP7A1 기관단총',s:'MP7',c:'wpn',w:3,h:2,p:88000,slot:'primary',cal:'4.6',mag:20,rpm:950,auto:1,spr:2.4,rl:2.1,vel:1450,rec:.48,g:'smg',ms:['muzzle','sight','tac'],fam:'mp7',std:'m_mp7',ext:'m_mp7x'},
sks:{n:'OP-SKS 반자동 카빈',s:'SKS',c:'wpn',w:5,h:1,p:46000,slot:'primary',cal:'7.62x39',mag:20,rpm:360,auto:0,spr:1.5,rl:2.6,vel:1750,rec:1.15,g:'svd',ms:['muzzle','sight','tac'],fam:'sks',std:'m_sks20'},
m_vss:{n:'VSS 10발 탄창',s:'VSS 10',c:'mag',fam:'vss',cal:'9x39',cap:10,w:1,h:1,p:6500,mp:'magS',col:'#4a3228'},
m_vss20:{n:'VSS 20발 확장 탄창',s:'VSS 20',c:'mag',fam:'vss',cal:'9x39',cap:20,w:1,h:2,p:16000,mp:'magL',col:'#4a3228'},
m_mp7:{n:'MP7 20발 탄창',s:'MP7 20',c:'mag',fam:'mp7',cal:'4.6',cap:20,w:1,h:1,p:5500,mp:'magS',col:'#2a2c26'},
m_mp7x:{n:'MP7 40발 확장 탄창',s:'MP7 40',c:'mag',fam:'mp7',cal:'4.6',cap:40,w:1,h:2,p:18000,mp:'magL',col:'#2a2c26'},
m_sks20:{n:'SKS 20발 탄창',s:'SKS 20',c:'mag',fam:'sks',cal:'7.62x39',cap:20,w:1,h:2,p:7500,mp:'magL',col:'#2c2e28'},
a939sp5:{n:'9x39 SP-5',s:'9x39',c:'ammo',cal:'9x39',w:1,h:1,p:520,st:60,dmg:68,pen:38},
a939bp:{n:'9x39 BP',s:'9x39 BP',c:'ammo',cal:'9x39',w:1,h:1,p:1650,st:60,dmg:58,pen:55},
a46fmj:{n:'4.6x30 FMJ SX',s:'4.6',c:'ammo',cal:'4.6',w:1,h:1,p:480,st:60,dmg:43,pen:40},
a46ap:{n:'4.6x30 AP SX',s:'4.6 AP',c:'ammo',cal:'4.6',w:1,h:1,p:1400,st:60,dmg:35,pen:53},
a762x39ps:{n:'7.62x39 PS',s:'7.62x39',c:'ammo',cal:'7.62x39',w:1,h:1,p:360,st:60,dmg:57,pen:35},
a762x39bp:{n:'7.62x39 BP',s:'7.62 BP',c:'ammo',cal:'7.62x39',w:1,h:1,p:1250,st:60,dmg:58,pen:47},
wine_asap:{n:'ASAP 빈티지 와인',s:'와인',c:'val',w:1,h:2,p:48000},
coffee_maniac:{n:'커피 매니악 원두 캔',s:'원두캔',c:'val',w:1,h:1,p:29000},
tg_hdd:{n:'테라그룹 기밀 드라이브',s:'TG드라이브',c:'val',w:1,h:1,p:145000},
etg:{n:'eTG-change 재생 주사기',s:'eTG',c:'med',w:1,h:1,p:64000,t:1,pain:120,hot:{r:5.5,t:60},uses:1},
surv12:{n:'Surv12 야전 수술 키트',s:'Surv12',c:'med',w:3,h:1,p:76000,t:9,fix:1,uses:15},
vector:{n:'KRISS Vector .45 기관단총',s:'Vector',c:'wpn',w:3,h:2,p:98000,slot:'primary',cal:'.45',mag:13,rpm:1100,auto:1,spr:2.1,rl:2.0,vel:1150,rec:.38,g:'smg',ms:['muzzle','sight','grip','tac','stock'],fam:'vec',std:'m_vec',ext:'m_vec30'},
mk47:{n:'CMMG Mk47 뮤턴트',s:'Mk47',c:'wpn',w:5,h:2,p:155000,slot:'primary',cal:'7.62x39',mag:30,rpm:650,auto:1,spr:1.8,rl:2.5,vel:1780,rec:.78,g:'m4',ms:['muzzle','sight','grip','tac','stock'],fam:'mk47',std:'m_mk47'},
m_vec:{n:'Vector 13발 탄창',s:'VEC 13',c:'mag',fam:'vec',cal:'.45',cap:13,w:1,h:1,p:4800,mp:'magS',col:'#26281f'},
m_vec30:{n:'Vector 30발 확장 탄창',s:'VEC 30',c:'mag',fam:'vec',cal:'.45',cap:30,w:1,h:2,p:15000,mp:'magL',col:'#26281f'},
m_mk47:{n:'Mk47 30발 7.62 탄창',s:'Mk47 30',c:'mag',fam:'mk47',cal:'7.62x39',cap:30,w:1,h:2,p:9500,mp:'magL',col:'#32342c'},
a45fmj:{n:'.45 ACP FMJ',s:'.45',c:'ammo',cal:'.45',w:1,h:1,p:340,st:60,dmg:72,pen:25},
a45ap:{n:'.45 ACP AP',s:'.45 AP',c:'ammo',cal:'.45',w:1,h:1,p:1150,st:60,dmg:66,pen:38},
m67:{n:'M67 파편 수류탄',s:'M67',c:'nade',nt:'frag',w:1,h:1,p:19000,fuse:4.2,rad:235,dmg:230},
sj6:{n:'SJ6 TGLabs 주사기',s:'SJ6',c:'med',w:1,h:1,p:48000,t:1,pain:180,stam:1,spd:{m:1.18,t:180},stamReg:{m:2.2,t:180},uses:1},
k_tartowers:{n:'타르타워 영업소 열쇠',s:'타르타워키',c:'key',door:'tartowers',w:1,h:1,p:42000,uses:8},
blackcard:{n:'테라그룹 블랙 키카드',s:'블랙카드',c:'val',w:1,h:1,p:420000},
sr25:{n:'Knight SR-25 지정사수소총',s:'SR-25',c:'wpn',w:5,h:2,p:165000,slot:'primary',cal:'7.62x51',mag:20,rpm:300,auto:0,spr:.95,rl:2.6,vel:2050,rec:1.35,g:'m4',ms:['muzzle','sight','grip','tac','stock'],fam:'sr25',std:'m_sr25'},
p90:{n:'FN P90 기관단총',s:'P90',c:'wpn',w:3,h:2,p:112000,slot:'primary',cal:'5.7',mag:50,rpm:900,auto:1,spr:2.2,rl:2.5,vel:1500,rec:.42,g:'smg',ms:['muzzle','sight','tac'],fam:'p90',std:'m_p90'},
m_sr25:{n:'SR-25 20발 탄창',s:'SR25 20',c:'mag',fam:'sr25',cal:'7.62x51',cap:20,w:1,h:2,p:11000,mp:'magL',col:'#2c2e28'},
m_p90:{n:'P90 50발 상단 탄창',s:'P90 50',c:'mag',fam:'p90',cal:'5.7',cap:50,w:2,h:1,p:16000,mp:'magL',col:'#5a5648'},
a762x51m80:{n:'7.62x51 M80',s:'M80',c:'ammo',cal:'7.62x51',w:1,h:1,p:680,st:40,dmg:80,pen:41},
a762x51m61:{n:'7.62x51 M61',s:'M61',c:'ammo',cal:'7.62x51',w:1,h:1,p:2100,st:40,dmg:70,pen:64},
a57l191:{n:'5.7x28 L191',s:'5.7',c:'ammo',cal:'5.7',w:1,h:1,p:420,st:60,dmg:58,pen:33},
a57ss190:{n:'5.7x28 SS190',s:'SS190',c:'ammo',cal:'5.7',w:1,h:1,p:1150,st:60,dmg:49,pen:42},
bastion:{n:'배스천 전술 헬멧',s:'배스천',c:'armor',slot:'helmet',w:2,h:2,p:128000,cls:4,dur:58,col:'#2c3028',ht:'tac'},
hexgrid:{n:'헥스그리드 플레이트 캐리어',s:'헥스그리드',c:'armor',slot:'armor',w:3,h:3,p:245000,cls:0,dur:1,col:'#26282a',vt:'pc',ps:['front','back'],dpl:'pl_esapi'},
zagustin:{n:'자구스틴 지혈 주사기',s:'자구스틴',c:'med',w:1,h:1,p:36000,t:1,bleed:2,pain:60,noBleed:180,uses:1},
moonshine:{n:'봉쇄구역 밀주',s:'밀주',c:'val',w:1,h:2,p:240000},
fn57:{n:'FN Five-seveN 권총',s:'5-7',c:'wpn',w:2,h:1,p:54000,slot:'secondary',cal:'5.7',mag:20,rpm:520,auto:0,spr:2.1,rl:1.6,vel:1400,rec:.75,g:'pistol',ms:['muzzle','sight','tac'],sl:['dot','holo','dot2','kobra'],fam:'fn57',std:'m_fn57'},
dvl:{n:'DVL-10 소음 저격소총',s:'DVL-10',c:'wpn',w:5,h:2,p:185000,slot:'primary',cal:'7.62x51',mag:10,rpm:55,auto:0,spr:.25,rl:2.9,vel:2250,rec:2.4,sup:1,g:'svd',ms:['sight','tac'],fam:'dvl',std:'m_dvl'},
m_fn57:{n:'Five-seveN 20발 탄창',s:'5-7 20',c:'mag',fam:'fn57',cal:'5.7',cap:20,w:1,h:1,p:6500,mp:'magS',col:'#2a2c26'},
m_dvl:{n:'DVL-10 10발 탄창',s:'DVL 10',c:'mag',fam:'dvl',cal:'7.62x51',cap:10,w:1,h:1,p:9500,mp:'magS',col:'#364232'},
goldstar:{n:'골든스타 진통 연고',s:'골든스타',c:'med',w:1,h:1,p:42000,t:3.5,pain:360,uses:10},
intel:{n:'기밀 정보 폴더',s:'정보폴더',c:'val',w:1,h:2,p:260000},
bluecard:{n:'테라그룹 블루 키카드',s:'블루카드',c:'val',w:1,h:1,p:680000},
greencard:{n:'테라그룹 그린 키카드',s:'그린카드',c:'val',w:1,h:1,p:880000},
hk416:{n:'HK416A5 돌격소총',s:'HK416',c:'wpn',w:5,h:2,p:142000,slot:'primary',cal:'5.56',mag:30,rpm:850,auto:1,spr:1.7,rl:2.3,vel:1860,rec:.72,g:'m4',ms:['muzzle','sight','grip','tac','stock'],fam:'m4',std:'m_m4',ext:'m_m4x'},
asval:{n:'AS VAL 특수소총',s:'AS VAL',c:'wpn',w:4,h:2,p:148000,slot:'primary',cal:'9x39',mag:20,rpm:900,auto:1,spr:1.8,rl:2.2,vel:1150,rec:.52,sup:1,g:'ak',ms:['sight','grip','tac'],fam:'vss',std:'m_vss20',ext:'m_vss20'},
scarh:{n:'FN SCAR-H 전투소총',s:'SCAR-H',c:'wpn',w:5,h:2,p:178000,slot:'primary',cal:'7.62x51',mag:20,rpm:625,auto:1,spr:1.3,rl:2.6,vel:1980,rec:1.25,g:'m4',ms:['muzzle','sight','grip','tac','stock'],fam:'scarh',std:'m_scarh'},
m_scarh:{n:'SCAR-H 20발 탄창',s:'SCAR 20',c:'mag',fam:'scarh',cal:'7.62x51',cap:20,w:1,h:2,p:12500,mp:'magL',col:'#9c8c68'},
mp155:{n:'MP-155 울티마 산탄총',s:'MP-155',c:'wpn',w:5,h:1,p:68000,slot:'primary',cal:'12g',mag:8,rpm:280,auto:0,spr:4.8,rl:2.7,vel:980,rec:2.1,pel:8,int:1,g:'shotgun',ms:['muzzle','sight','tac'],sl:['dot','holo','dot2','kobra']},
gpcoin:{n:'GP 기념 주화',s:'GP코인',c:'val',w:1,h:1,p:42000},
skull:{n:'금 해골 반지',s:'해골반지',c:'val',w:1,h:1,p:86000},
mule:{n:'M.U.L.E. 강화 주사기',s:'MULE',c:'med',w:1,h:1,p:72000,t:1,pain:300,stam:1,spd:{m:1.15,t:240},stamReg:{m:1.8,t:240},dmgRed:{m:.9,t:180},uses:1},
akm:{n:'AKM 7.62 돌격소총',s:'AKM',c:'wpn',w:5,h:2,p:76000,slot:'primary',cal:'7.62x39',mag:30,rpm:600,auto:1,spr:2.3,rl:2.6,vel:1720,rec:1.05,g:'ak',ms:['muzzle','sight','grip','tac','stock'],fam:'akm',std:'m_akm'},
ump45:{n:'HK UMP45 기관단총',s:'UMP45',c:'wpn',w:3,h:2,p:52000,slot:'primary',cal:'.45',mag:25,rpm:600,auto:1,spr:2.6,rl:2.2,vel:1100,rec:.62,g:'smg',ms:['muzzle','sight','grip','tac'],fam:'ump',std:'m_ump'},
m1a:{n:'Springfield M1A 반자동 소총',s:'M1A',c:'wpn',w:5,h:2,p:118000,slot:'primary',cal:'7.62x51',mag:20,rpm:320,auto:0,spr:1.1,rl:2.7,vel:2020,rec:1.45,g:'svd',ms:['muzzle','sight','tac'],fam:'sr25',std:'m_sr25'},
deagle:{n:'데저트 이글 .45 권총',s:'DEagle',c:'wpn',w:2,h:1,p:64000,slot:'secondary',cal:'.45',mag:8,rpm:300,auto:0,spr:2.4,rl:1.8,vel:1280,rec:1.85,g:'pistol',ms:['sight','tac'],sl:['dot','holo','dot2','kobra'],fam:'deagle',std:'m_deagle'},
m_akm:{n:'AKM 30발 7.62 탄창',s:'AKM 30',c:'mag',fam:'akm',cal:'7.62x39',cap:30,w:1,h:2,p:5500,mp:'magL',col:'#4a3624'},
m_ump:{n:'UMP45 25발 탄창',s:'UMP 25',c:'mag',fam:'ump',cal:'.45',cap:25,w:1,h:2,p:5200,mp:'magL',col:'#26281f'},
m_deagle:{n:'데저트 이글 8발 탄창',s:'DE 8',c:'mag',fam:'deagle',cal:'.45',cap:8,w:1,h:1,p:4500,mp:'magS',col:'#6c7068'},
razor:{n:'Razor HD 1-6배 조준경',s:'Razor 1-6',c:'mod',mt:'sight',w:2,h:1,p:138000,ds:'1-6배 가변 · 정조준 퍼짐 -60% · 넓은 원거리 시야',fx:{'xh=':'s4','ads=':.2,'look=':680,hip:1.08}},
se5:{n:'SE-5 익스프레스 손잡이',s:'SE-5',c:'mod',mt:'grip',w:1,h:1,p:36000,ds:'반동 -22% · 정조준/이동 퍼짐 -10%',fx:{rec:.78,ads:.9,move:.9}},
sup762x39:{n:'7.62 웨이플 소음기',s:'7.62소음',c:'mod',mt:'muzzle',w:2,h:1,p:58000,cals:['7.62x39','7.62x51'],ds:'7.62×39/51 전용 · 총소리 범위 -68% · 화염 없음',fx:{'alert=':.32,'flash=':0,rec:.92}},
tagilla_mask:{n:'타길라 용접 마스크',s:'용접마스크',c:'armor',slot:'helmet',w:2,h:2,p:165000,cls:5,dur:45,col:'#4a4640',ht:'tagilla'},
veritas:{n:'베리타스 기타 피크',s:'기타피크',c:'val',w:1,h:1,p:38000},
raven:{n:'황금 까마귀 조각상',s:'까마귀상',c:'val',w:1,h:2,p:135000},
mtube:{n:'군용 주름관',s:'주름관',c:'val',w:1,h:2,p:62000},
aesa:{n:'위상 배열 소자 (AESA)',s:'AESA',c:'val',w:2,h:2,p:295000},
rsass:{n:'Remington R11 RSASS',s:'RSASS',c:'wpn',w:5,h:2,p:195000,slot:'primary',cal:'7.62x51',mag:20,rpm:340,auto:0,spr:.75,rl:2.5,vel:2120,rec:1.1,g:'m4',ms:['muzzle','sight','grip','tac','stock'],fam:'sr25',std:'m_sr25'},
mpx:{n:'SIG MPX 기관단총',s:'MPX',c:'wpn',w:3,h:2,p:74000,slot:'primary',cal:'9x19',mag:30,rpm:850,auto:1,spr:2.3,rl:2.1,vel:1260,rec:.45,g:'smg',ms:['muzzle','sight','grip','tac','stock'],fam:'mp5',std:'m_mp5',ext:'m_mp5x'},
ak103:{n:'AK-103 7.62 돌격소총',s:'AK-103',c:'wpn',w:5,h:2,p:96000,slot:'primary',cal:'7.62x39',mag:30,rpm:600,auto:1,spr:2.0,rl:2.5,vel:1740,rec:.88,g:'ak',ms:['muzzle','sight','grip','tac','stock'],fam:'akm',std:'m_akm'},
kedr:{n:'PP-91 케드르 기관단총',s:'케드르',c:'wpn',w:3,h:2,p:32000,slot:'primary',cal:'9x18',mag:30,rpm:900,auto:1,spr:3.4,rl:2.0,vel:1050,rec:.58,g:'smg',ms:['sight','tac'],fam:'kedr',std:'m_kedr'},
m_kedr:{n:'케드르 30발 탄창',s:'케드르 30',c:'mag',fam:'kedr',cal:'9x18',cap:30,w:1,h:2,p:3800,mp:'magL',col:'#2e302a'},
exfil:{n:'EXFIL 전술 헬멧',s:'EXFIL',c:'armor',slot:'helmet',w:2,h:2,p:136000,cls:4,dur:56,col:'#8e7e5e',ht:'tac'},
zabralo:{n:'6B43 자브랄로 중방탄복',s:'자브랄로',c:'armor',slot:'armor',w:4,h:4,p:360000,cls:6,dur:95,col:'#4c5438',vt:'pc'},
ibuprofen:{n:'이부프로펜 진통제',s:'이부프로펜',c:'med',w:1,h:1,p:46000,t:2.5,pain:280,uses:15},
vpx:{n:'VPX 플래시 저장 모듈',s:'VPX',c:'val',w:1,h:1,p:195000},
virtex:{n:'Virtex 프로세서',s:'Virtex',c:'val',w:1,h:1,p:165000},
mcb:{n:'군용 회로 기판',s:'군용기판',c:'val',w:1,h:1,p:92000},
mdr556:{n:'DT MDR 5.56 불펍 소총',s:'MDR 5.56',c:'wpn',w:4,h:2,p:118000,slot:'primary',cal:'5.56',mag:30,rpm:650,auto:1,spr:1.6,rl:2.3,vel:1820,rec:.68,g:'m4',ms:['muzzle','sight','grip','tac'],fam:'m4',std:'m_m4',ext:'m_m4x'},
mdr762:{n:'DT MDR 7.62 불펍 소총',s:'MDR 7.62',c:'wpn',w:4,h:2,p:172000,slot:'primary',cal:'7.62x51',mag:20,rpm:650,auto:1,spr:1.25,rl:2.4,vel:1980,rec:1.18,g:'m4',ms:['muzzle','sight','grip','tac'],fam:'sr25',std:'m_sr25'},
m700:{n:'Remington M700 저격소총',s:'M700',c:'wpn',w:5,h:1,p:98000,slot:'primary',cal:'7.62x51',mag:10,rpm:50,auto:0,spr:.22,rl:2.8,vel:2280,rec:3.1,g:'svd',ms:['muzzle','sight','tac'],fam:'m700',std:'m_m700'},
m_m700:{n:'M700 10발 탄창',s:'M700 10',c:'mag',fam:'m700',cal:'7.62x51',cap:10,w:1,h:1,p:8000,mp:'magS',col:'#2c2e28'},
g18c:{n:'글록 18C 자동권총',s:'G18C',c:'wpn',w:2,h:1,p:58000,slot:'secondary',cal:'9x19',mag:17,rpm:1200,auto:1,spr:4.2,rl:1.7,vel:1150,rec:1.35,g:'pistol',ms:['muzzle','sight','tac'],sl:['dot','holo','dot2','kobra'],fam:'g',std:'m_g17',ext:'m_g33'},
c_sicc:{n:'SICC 전술 파우치',s:'SICC',c:'case',w:2,h:1,p:280000,gw:5,gh:5,acc:['val','cash','key'],col:'#2c2e28'},
airframe:{n:'Crye AirFrame 헬멧',s:'AirFrame',c:'armor',slot:'helmet',w:2,h:2,p:142000,cls:4,dur:54,col:'#968868',ht:'tac'},
violetcard:{n:'테라그룹 바이올렛 키카드',s:'바이올렛',c:'val',w:1,h:1,p:540000},
yellowcard:{n:'테라그룹 옐로우 키카드',s:'옐로우카드',c:'val',w:1,h:1,p:185000},
fal:{n:'DS Arms SA-58 FAL',s:'SA-58',c:'wpn',w:5,h:2,p:148000,slot:'primary',cal:'7.62x51',mag:20,rpm:700,auto:1,spr:1.4,rl:2.7,vel:1960,rec:1.45,g:'m4',ms:['muzzle','sight','grip','tac','stock'],fam:'fal',std:'m_fal',ext:'m_fal50'},
mp9:{n:'B&T MP9-N 기관단총',s:'MP9-N',c:'wpn',w:3,h:2,p:62000,slot:'primary',cal:'9x19',mag:30,rpm:1100,auto:1,spr:2.8,rl:1.9,vel:1220,rec:.46,g:'smg',ms:['muzzle','sight','tac'],fam:'mp9',std:'m_mp9'},
t5000:{n:'Orsis T-5000M 저격소총',s:'T-5000',c:'wpn',w:5,h:2,p:146000,slot:'primary',cal:'7.62x51',mag:10,rpm:52,auto:0,spr:.2,rl:2.7,vel:2300,rec:2.8,g:'svd',ms:['muzzle','sight','tac'],fam:'m700',std:'m_m700'},
tt:{n:'TT-33 토카레프 권총',s:'TT-33',c:'wpn',w:2,h:1,p:21000,slot:'secondary',cal:'9x19',mag:8,rpm:460,auto:0,spr:3.1,rl:1.5,vel:1240,rec:1.05,g:'pistol',ms:['muzzle'],fam:'tt',std:'m_tt'},
m_fal:{n:'SA-58 20발 탄창',s:'FAL 20',c:'mag',fam:'fal',cal:'7.62x51',cap:20,w:1,h:2,p:8500,mp:'magL',col:'#2c2e28'},
m_fal50:{n:'SA-58 50발 드럼 탄창',s:'FAL 50',c:'mag',fam:'fal',cal:'7.62x51',cap:50,w:2,h:2,p:34000,mp:'drum',col:'#26281f'},
m_mp9:{n:'MP9 30발 탄창',s:'MP9 30',c:'mag',fam:'mp9',cal:'9x19',cap:30,w:1,h:2,p:4800,mp:'magL',col:'#3a3c34'},
m_tt:{n:'TT-33 8발 탄창',s:'TT 8',c:'mag',fam:'tt',cal:'9x19',cap:8,w:1,h:1,p:2400,mp:'magS',col:'#3a3c34'},
vudu:{n:'EOTech Vudu 1-6배 조준경',s:'Vudu 1-6',c:'mod',mt:'sight',w:2,h:1,p:142000,ds:'1-6배 가변 · 정조준 퍼짐 -62% · 초장거리 시야',fx:{'xh=':'s4','ads=':.19,'look=':700,hip:1.06}},
rk2:{n:'Zenit RK-2 수직 손잡이',s:'RK-2',c:'mod',mt:'grip',w:1,h:2,p:44000,ds:'반동 -28% · 이동 퍼짐 -5%',fx:{rec:.72,ads:1.05,move:.95}},
vaseline:{n:'바셀린 진통 연고',s:'바셀린',c:'med',w:1,h:1,p:28000,t:3.0,pain:300,uses:6},
alu_splint:{n:'접이식 알루미늄 부목',s:'접이부목',c:'med',w:1,h:1,p:18000,t:3.0,fix:1,uses:5},
prokill:{n:'프로킬 메달리온',s:'프로킬',c:'val',w:1,h:1,p:78000},
nixxor:{n:'Nixxor 광학 렌즈',s:'Nixxor',c:'val',w:1,h:1,p:34000},
iridium:{n:'이리듐 열화상 모듈',s:'이리듐',c:'val',w:1,h:1,p:125000},
aug:{n:'Steyr AUG A3 불펍 소총',s:'AUG A3',c:'wpn',w:4,h:2,p:108000,slot:'primary',cal:'5.56',mag:30,rpm:700,auto:1,spr:1.7,rl:2.3,vel:1860,rec:.64,g:'m4',ms:['muzzle','sight','tac'],fam:'aug',std:'m_aug'},
g36:{n:'HK G36 돌격소총',s:'G36',c:'wpn',w:5,h:2,p:98000,slot:'primary',cal:'5.56',mag:30,rpm:750,auto:1,spr:1.85,rl:2.4,vel:1840,rec:.74,g:'m4',ms:['muzzle','sight','grip','tac'],fam:'m4',std:'m_m4',ext:'m_m4x'},
ppsh:{n:'PPSh-41 기관단총',s:'PPSh',c:'wpn',w:4,h:2,p:48000,slot:'primary',cal:'9x19',mag:71,rpm:1000,auto:1,spr:3.6,rl:2.9,vel:1220,rec:.72,g:'smg',ms:[],fam:'ppsh',std:'m_ppsh71'},
m870:{n:'Remington M870 산탄총',s:'M870',c:'wpn',w:5,h:1,p:44000,slot:'primary',cal:'12g',mag:7,rpm:88,auto:0,spr:5.2,rl:2.8,vel:970,rec:2.4,pel:8,int:1,g:'shotgun',ms:['muzzle','sight','tac'],sl:['dot','holo','dot2','kobra']},
m_aug:{n:'AUG 30발 반투명 탄창',s:'AUG 30',c:'mag',fam:'aug',cal:'5.56',cap:30,w:1,h:2,p:6800,mp:'magL',col:'#8c8468'},
m_ppsh71:{n:'PPSh 71발 드럼 탄창',s:'PPSh 71',c:'mag',fam:'ppsh',cal:'9x19',cap:71,w:2,h:2,p:22000,mp:'drum',col:'#2c2e28'},
lshz:{n:'LShZ-2DTM 중헬멧',s:'LShZ',c:'armor',slot:'helmet',w:2,h:2,p:148000,cls:4,dur:62,col:'#3e463a',ht:'tac'},
osprey:{n:'Osprey Mk4A 방탄 리그',s:'Osprey',c:'armor',slot:'armor',armRig:1,layout:[[[2,2],[1,2],[1,2],[1,2],[1,2],[2,2]],[[1,1],[1,1],[1,1],[1,1]]],w:3,h:3,p:192000,cls:3,dur:55,col:'#8e8260',vt:'pc',ps:['front','back'],dpl:'pl_sapi'},
meldonin:{n:'멜도닌 지구력 주사기',s:'멜도닌',c:'med',w:1,h:1,p:52000,t:1,pain:300,stam:1,uses:1},
rfid:{n:'UHF RFID 리더기',s:'RFID',c:'val',w:1,h:1,p:158000},
mcable:{n:'군용 전원 케이블',s:'군용케이블',c:'val',w:2,h:1,p:48000},
sugar:{n:'각설탕 한 상자',s:'설탕',c:'val',w:1,h:1,p:45000},
ak12:{n:'AK-12 5.45 돌격소총',s:'AK-12',c:'wpn',w:5,h:2,p:112000,slot:'primary',cal:'5.45',mag:30,rpm:700,auto:1,spr:1.9,rl:2.4,vel:1780,rec:.68,g:'ak',ms:['muzzle','sight','grip','tac','stock'],fam:'ak',std:'m_ak',ext:'m_ak60'},
scarl:{n:'FN SCAR-L 5.56 돌격소총',s:'SCAR-L',c:'wpn',w:5,h:2,p:124000,slot:'primary',cal:'5.56',mag:30,rpm:650,auto:1,spr:1.6,rl:2.3,vel:1840,rec:.58,g:'m4',ms:['muzzle','sight','grip','tac','stock'],fam:'m4',std:'m_m4',ext:'m_m4x'},
rd704:{n:'RD-704 7.62 전술 카빈',s:'RD-704',c:'wpn',w:4,h:2,p:148000,slot:'primary',cal:'7.62x39',mag:30,rpm:600,auto:1,spr:1.75,rl:2.4,vel:1760,rec:.74,g:'ak',ms:['muzzle','sight','grip','tac','stock'],fam:'akm',std:'m_akm'},
m9a3:{n:'Beretta M9A3 권총',s:'M9A3',c:'wpn',w:2,h:1,p:36000,slot:'secondary',cal:'9x19',mag:15,rpm:510,auto:0,spr:2.6,rl:1.6,vel:1200,rec:.95,g:'pistol',ms:['muzzle','sight','tac'],sl:['dot','holo','dot2','kobra'],fam:'p226',std:'m_p226',ext:'m_p226x'},
bag_raid:{n:'6Sh118 레이드 대형 배낭',s:'레이드백',c:'bag',slot:'backpack',w:5,h:6,p:290000,gw:8,gh:8,col:'#4a5436'},
c_thicc:{n:'T H I C C 아이템 케이스',s:'THICC',c:'case',w:5,h:3,p:980000,gw:10,gh:10,col:'#2c3846'},
rig_azimut:{n:'아지무트 전술 리그',s:'아지무트',c:'rig',slot:'rig',w:3,h:3,gw:6,gh:4,layout:[[[1,2],[1,2],[1,2],[1,2],[1,2]],[[1,2],[1,2],[1,2],[1,2],[1,2]]],p:62000,col:'#5a5e44'},
obdolbos:{n:'옵돌보스 2 주사기',s:'옵돌보스',c:'med',w:1,h:1,p:58000,t:1,heal:120,cap:120,pain:300,stam:1,uses:1},
gyro:{n:'군용 자이로스코프',s:'자이로',c:'val',w:1,h:1,p:112000},
therm:{n:'군용 온도계',s:'온도계',c:'val',w:1,h:1,p:36000},
rooster:{n:'황금 수탉 조각상',s:'수탉상',c:'val',w:1,h:1,p:82000},
whiskey:{n:'댄 재키엘 위스키',s:'위스키',c:'val',w:1,h:2,p:56000},
tx15:{n:'Lone Star TX-15 DML',s:'TX-15',c:'wpn',w:5,h:2,p:132000,slot:'primary',cal:'5.56',mag:30,rpm:450,auto:0,spr:1.1,rl:2.3,vel:1920,rec:.62,g:'m4',ms:['muzzle','sight','grip','tac','stock'],fam:'m4',std:'m_m4',ext:'m_m4x'},
stm9:{n:'STM-9 9x19 카빈',s:'STM-9',c:'wpn',w:4,h:2,p:58000,slot:'primary',cal:'9x19',mag:17,rpm:480,auto:0,spr:1.6,rl:2.0,vel:1320,rec:.35,g:'m4',ms:['muzzle','sight','grip','tac','stock'],fam:'g',std:'m_g17',ext:'m_g33'},
ak74m:{n:'AK-74M 돌격소총',s:'AK-74M',c:'wpn',w:5,h:2,p:82000,slot:'primary',cal:'5.45',mag:30,rpm:650,auto:1,spr:2.1,rl:2.5,vel:1760,rec:.76,g:'ak',ms:['muzzle','sight','grip','tac','stock'],fam:'ak',std:'m_ak',ext:'m_ak60'},
m45a1:{n:'Colt M45A1 .45 권총',s:'M45A1',c:'wpn',w:2,h:1,p:38000,slot:'secondary',cal:'.45',mag:8,rpm:440,auto:0,spr:2.5,rl:1.6,vel:1180,rec:1.15,g:'pistol',ms:['muzzle','sight','tac'],sl:['dot','holo','dot2','kobra'],fam:'deagle',std:'m_deagle'},
exps3:{n:'EOTech EXPS3 홀로그램',s:'EXPS3',c:'mod',mt:'sight',w:1,h:1,p:46000,ds:'정조준 퍼짐 -32% · 빠른 조준 전환',fx:{'xh=':'dot','ads=':.34,'move=':1.22}},
shift_g:{n:'Fortis Shift 전술 손잡이',s:'Shift',c:'mod',mt:'grip',w:1,h:1,p:32000,ds:'반동 -18% · 정조준 퍼짐 -14% · 이동 퍼짐 -8%',fx:{rec:.82,ads:.86,move:.92}},
pl_granit:{n:'그라니트 6등급 방탄판',s:'그라니트',c:'plate',w:2,h:2,p:215000,cls:6,dur:66,col:'#3c4236'},
c_thiccw:{n:'T H I C C 무기 케이스',s:'THICC무기',c:'case',w:5,h:2,p:680000,gw:6,gh:12,acc:['wpn','mod','mag'],col:'#24282e'},
p22:{n:'P22 전투 주사기',s:'P22',c:'med',w:1,h:1,p:44000,t:1,heal:90,cap:90,pain:180,uses:1},
badge:{n:'보안관 황금 배지',s:'황금배지',c:'val',w:1,h:1,p:68000},
clock:{n:'골동품 탁상시계',s:'탁상시계',c:'val',w:2,h:2,p:142000},
ssd:{n:'암호화 SSD 드라이브',s:'SSD',c:'val',w:1,h:1,p:54000},
pkm:{n:'PKM 7.62R 경기관총',s:'PKM',c:'wpn',w:6,h:2,p:245000,slot:'primary',cal:'7.62R',mag:100,rpm:650,auto:1,spr:2.6,rl:4.2,vel:2050,rec:1.65,g:'ak',ms:['sight','tac'],fam:'pkm',std:'m_pkm100'},
m_pkm100:{n:'PKM 100발 탄약통',s:'PKM 100',c:'mag',fam:'pkm',cal:'7.62R',cap:100,w:2,h:2,p:28000,mp:'drum',col:'#4a5436'},
rfb:{n:'Kel-Tec RFB 불펍 소총',s:'RFB',c:'wpn',w:4,h:2,p:84000,slot:'primary',cal:'7.62x51',mag:20,rpm:360,auto:0,spr:1.2,rl:2.5,vel:1980,rec:1.3,g:'m4',ms:['muzzle','sight','tac'],fam:'sr25',std:'m_sr25'},
sr2m:{n:'SR-2M 베레스크 기관단총',s:'SR-2M',c:'wpn',w:3,h:2,p:68000,slot:'primary',cal:'9x19',mag:30,rpm:950,auto:1,spr:2.5,rl:2.0,vel:1240,rec:.48,g:'smg',ms:['muzzle','sight','tac'],fam:'mp9',std:'m_mp9'},
pl15:{n:'PL-15 레베데프 권총',s:'PL-15',c:'wpn',w:2,h:1,p:39000,slot:'secondary',cal:'9x19',mag:15,rpm:540,auto:0,spr:2.4,rl:1.5,vel:1220,rec:.88,g:'pistol',ms:['muzzle','sight','tac'],sl:['dot','holo','dot2','kobra'],fam:'p226',std:'m_p226',ext:'m_p226x'},
vog25:{n:'VOG-25 단축신관 수류탄',s:'VOG-25',c:'nade',nt:'frag',w:1,h:1,p:24000,fuse:1.8,rad:175,dmg:185},
killa_armor:{n:'6B13 M 킬라 방탄복',s:'킬라갑',c:'armor',slot:'armor',w:3,h:3,p:295000,cls:5,dur:68,col:'#96805a',vt:'pc'},
killa_helm:{n:'마스카-1SCh 킬라 헬멧',s:'킬라헬멧',c:'armor',slot:'helmet',w:2,h:2,p:255000,cls:6,dur:60,col:'#222529',ht:'killa'},
ahf1m:{n:'AHF1-M 지혈 주사기',s:'AHF1-M',c:'med',w:1,h:1,p:48000,t:1,bleed:2,heal:60,cap:60,uses:1},
tank_batt:{n:'군용 전차 배터리',s:'전차배터리',c:'val',w:4,h:2,p:380000},
goldegg:{n:'황금 달걀 조각상',s:'황금달걀',c:'val',w:1,h:1,p:94000},
mflash:{n:'암호화 군용 플래시',s:'군용플래시',c:'val',w:1,h:1,p:118000},
ak101:{n:'AK-101 5.56 돌격소총',s:'AK-101',c:'wpn',w:5,h:2,p:92000,slot:'primary',cal:'5.56',mag:30,rpm:650,auto:1,spr:1.9,rl:2.5,vel:1860,rec:.72,g:'ak',ms:['muzzle','sight','grip','tac','stock'],fam:'m4',std:'m_m4',ext:'m_m4x'},
ak104:{n:'AK-104 7.62 단축 소총',s:'AK-104',c:'wpn',w:4,h:2,p:88000,slot:'primary',cal:'7.62x39',mag:30,rpm:600,auto:1,spr:2.2,rl:2.4,vel:1680,rec:.92,g:'ak',ms:['muzzle','sight','grip','tac','stock'],fam:'akm',std:'m_akm'},
sa58_osw:{n:'SA-58 OSW 단축 전투소총',s:'OSW',c:'wpn',w:4,h:2,p:158000,slot:'primary',cal:'7.62x51',mag:20,rpm:700,auto:1,spr:1.7,rl:2.5,vel:1900,rec:1.5,g:'m4',ms:['muzzle','sight','grip','tac','stock'],fam:'fal',std:'m_fal',ext:'m_fal50'},
mp153:{n:'MP-153 반자동 산탄총',s:'MP-153',c:'wpn',w:5,h:1,p:38000,slot:'primary',cal:'12g',mag:8,rpm:220,auto:0,spr:5.4,rl:2.9,vel:960,rec:2.3,pel:8,int:1,g:'shotgun',ms:['muzzle','sight','tac'],sl:['dot','holo','dot2','kobra']},
usp45:{n:'HK USP .45 전술 권총',s:'USP .45',c:'wpn',w:2,h:1,p:42000,slot:'secondary',cal:'.45',mag:8,rpm:480,auto:0,spr:2.3,rl:1.5,vel:1200,rec:1.05,g:'pistol',ms:['muzzle','sight','tac'],sl:['dot','holo','dot2','kobra'],fam:'deagle',std:'m_deagle'},
t1:{n:'Aimpoint Micro T-1 도트',s:'T-1',c:'mod',mt:'sight',w:1,h:1,p:34000,ds:'정조준 퍼짐 -30% · 경량 도트',fx:{'xh=':'dot','ads=':.35,'move=':1.22}},
b25u:{n:'Zenit B-25U 사선 손잡이',s:'B-25U',c:'mod',mt:'grip',w:1,h:1,p:42000,ds:'반동 -24% · 정조준 퍼짐 -12%',fx:{rec:.76,ads:.88,move:.94}},
sup_rc2:{n:'SOCOM556-RC2 소음기',s:'RC2',c:'mod',mt:'muzzle',w:2,h:1,p:68000,cals:['5.56'],ds:'5.56 전용 · 총소리 -74% · 반동 -12% · 화염 없음',fx:{'alert=':.26,'flash=':0,rec:.88}},
c_keytool:{n:'키툴 열쇠고리',s:'키툴',c:'case',w:1,h:1,p:165000,gw:4,gh:4,acc:['key'],col:'#5a4a32'},
tc800:{n:'MSA Gallet TC-800 헬멧',s:'TC-800',c:'armor',slot:'helmet',w:2,h:2,p:102000,cls:4,dur:48,col:'#26282a',ht:'tac'},
m2_arm:{n:'ANA M2 방탄 리그',s:'ANA M2',c:'armor',slot:'armor',armRig:1,layout:[[[1,2],[1,2],[1,2],[1,2],[1,2],[1,2]],[[1,1],[1,1],[1,1],[1,1],[1,1],[1,1]]],w:3,h:3,p:138000,cls:2,dur:45,col:'#4a5238',vt:'pc',ps:['front','back'],dpl:'pl_pe'},
trimadol:{n:'트리마돌 전투 주사기',s:'트리마돌',c:'med',w:1,h:1,p:56000,t:1,pain:240,stam:1,uses:1},
pfilter:{n:'군용 파워 필터',s:'파워필터',c:'val',w:1,h:1,p:88000},
tnt:{n:'TNT 폭약 블록',s:'TNT',c:'val',w:1,h:1,p:32000},
condmilk:{n:'연유 통조림',s:'연유',c:'val',w:1,h:1,p:24000},
ak105:{n:'AK-105 5.45 단축 소총',s:'AK-105',c:'wpn',w:4,h:2,p:74000,slot:'primary',cal:'5.45',mag:30,rpm:650,auto:1,spr:2.2,rl:2.4,vel:1680,rec:.78,g:'ak',ms:['muzzle','sight','grip','tac','stock'],fam:'ak',std:'m_ak',ext:'m_ak60'},
sopmod:{n:'M4A1 SOPMOD II',s:'SOPMOD',c:'wpn',w:5,h:2,p:168000,slot:'primary',cal:'5.56',mag:30,rpm:800,auto:1,spr:1.5,rl:2.2,vel:1880,rec:.6,g:'m4',ms:['muzzle','sight','grip','tac','stock'],fam:'m4',std:'m_m4',ext:'m_m4x'},
vpo209:{n:'VPO-209 베프르 카빈',s:'VPO-209',c:'wpn',w:5,h:2,p:36000,slot:'primary',cal:'7.62x39',mag:30,rpm:380,auto:0,spr:2.4,rl:2.6,vel:1620,rec:1.3,g:'ak',ms:['muzzle','sight','tac'],fam:'akm',std:'m_akm'},
pb:{n:'PB 일체형 소음 권총',s:'PB',c:'wpn',w:2,h:1,p:32000,slot:'secondary',cal:'9x18',mag:8,rpm:420,auto:0,spr:3.0,rl:1.6,vel:1060,rec:.95,sup:1,g:'pistol',ms:[],fam:'pm',std:'m_pm'},
rgd5:{n:'RGD-5 파편 수류탄',s:'RGD-5',c:'nade',nt:'frag',w:1,h:1,p:16000,fuse:3.5,rad:205,dmg:200},
c_inject:{n:'주사기 전술 케이스',s:'주사기함',c:'case',w:1,h:1,p:240000,gw:3,gh:3,acc:['med'],col:'#3a4c3e'},
zsh1:{n:'ZSh-1-2M 바이저 헬멧',s:'ZSh-1',c:'armor',slot:'helmet',w:2,h:2,p:78000,cls:4,dur:45,col:'#4a5244',ht:'tac'},
gen4:{n:'IOTV Gen4 중방탄복',s:'Gen4',c:'armor',slot:'armor',w:3,h:4,p:265000,cls:5,dur:82,col:'#78725a',vt:'pc'},
perfotoran:{n:'퍼포토란 블루블러드',s:'블루블러드',c:'med',w:1,h:1,p:68000,t:1,bleed:2,heal:140,cap:140,uses:1},
ratchet:{n:'라쳇 렌치',s:'라쳇렌치',c:'val',w:2,h:1,p:48000},
t7:{n:'T-7 열화상 고글',s:'T-7열화상',c:'val',w:2,h:1,p:620000},
gphonex:{n:'GPhone X 스마트폰',s:'GPhoneX',c:'val',w:1,h:1,p:46000},
vpo215:{n:'VPO-215 고르노스타이',s:'VPO-215',c:'wpn',w:5,h:1,p:28000,slot:'primary',cal:'7.62x39',mag:4,rpm:46,auto:0,spr:.65,rl:2.6,vel:1900,rec:2.6,g:'svd',ms:['muzzle','sight'],fam:'vpo215',std:'m_vpo215'},
m_vpo215:{n:'VPO-215 4발 탄창',s:'VPO 4',c:'mag',fam:'vpo215',cal:'7.62x39',cap:4,w:1,h:1,p:2400,mp:'magS',col:'#2c2e28'},
spear:{n:'SIG MCX SPEAR 전투소총',s:'SPEAR',c:'wpn',w:5,h:2,p:215000,slot:'primary',cal:'7.62x51',mag:20,rpm:800,auto:1,spr:1.25,rl:2.3,vel:2040,rec:1.05,g:'m4',ms:['muzzle','sight','grip','tac','stock'],fam:'sr25',std:'m_sr25'},
sag545:{n:'SAG AK-545 카빈',s:'SAG-545',c:'wpn',w:5,h:2,p:78000,slot:'primary',cal:'5.45',mag:30,rpm:460,auto:0,spr:1.4,rl:2.4,vel:1820,rec:.52,g:'ak',ms:['muzzle','sight','grip','tac','stock'],fam:'ak',std:'m_ak',ext:'m_ak60'},
mp443:{n:'MP-443 그라치 권총',s:'그라치',c:'wpn',w:2,h:1,p:24000,slot:'secondary',cal:'9x19',mag:15,rpm:500,auto:0,spr:2.9,rl:1.6,vel:1180,rec:1.0,g:'pistol',ms:['tac'],fam:'p226',std:'m_p226',ext:'m_p226x'},
saiga9:{n:'사이가-9 9x19 카빈',s:'사이가-9',c:'wpn',w:4,h:2,p:34000,slot:'primary',cal:'9x19',mag:30,rpm:440,auto:0,spr:2.1,rl:2.2,vel:1280,rec:.42,g:'smg',ms:['muzzle','sight','grip','tac','stock'],fam:'pp19',std:'m_pp19',ext:'m_pp19x'},
pk06:{n:'BelOMO PK-06 도트',s:'PK-06',c:'mod',mt:'sight',w:1,h:1,p:22000,ds:'정조준 퍼짐 -28% · 초소형 반사경',fx:{'xh=':'dot','ads=':.36,'move=':1.25}},
heracqr:{n:'HERA CQR 전술 손잡이',s:'HERA',c:'mod',mt:'grip',w:1,h:1,p:38000,ds:'반동 -23% · 정조준 -10% · 이동 -8%',fx:{rec:.77,ads:.9,move:.92}},
sup_hyb:{n:'Hybrid 46 다목적 소음기',s:'Hybrid46',c:'mod',mt:'muzzle',w:2,h:1,p:72000,cals:['9x19','.45','5.56','7.62x39','7.62x51'],ds:'다구경 호환 · 총소리 -70% · 화염 없음',fx:{'alert=':.3,'flash=':0,rec:.92}},
caiman:{n:'Galvion Caiman 헬멧',s:'Caiman',c:'armor',slot:'helmet',w:2,h:2,p:116000,cls:4,dur:50,col:'#4a4e42',ht:'tac'},
slick_tan:{n:'슬릭 FDE 탄색 캐리어',s:'슬릭탄',c:'armor',slot:'armor',w:3,h:3,p:255000,cls:0,dur:1,col:'#968868',vt:'pc',ps:['front','back'],dpl:'pl_esapi'},
l1stim:{n:'L1 노르에피네프린 주사기',s:'L1',c:'med',w:1,h:1,p:42000,t:1,pain:180,stam:1,uses:1},
wfilter:{n:'정수 필터 카트리지',s:'정수필터',c:'val',w:2,h:2,p:128000},
aks74:{n:'AKS-74 접이식 돌격소총',s:'AKS-74',c:'wpn',w:5,h:2,p:72000,slot:'primary',cal:'5.45',mag:30,rpm:650,auto:1,spr:2.2,rl:2.5,vel:1740,rec:.82,g:'ak',ms:['muzzle','sight','grip','tac','stock'],fam:'ak',std:'m_ak',ext:'m_ak60'},
akms:{n:'AKMS 7.62 접이식 소총',s:'AKMS',c:'wpn',w:5,h:2,p:74000,slot:'primary',cal:'7.62x39',mag:30,rpm:600,auto:1,spr:2.4,rl:2.6,vel:1700,rec:1.08,g:'ak',ms:['muzzle','sight','grip','tac'],fam:'akm',std:'m_akm'},
mp133t:{n:'MP-133 택티컬 산탄총',s:'MP133T',c:'wpn',w:5,h:1,p:36000,slot:'primary',cal:'12g',mag:8,rpm:82,auto:0,spr:5.4,rl:2.9,vel:960,rec:2.4,pel:8,int:1,g:'shotgun',ms:['muzzle','sight','tac'],sl:['dot','holo','dot2','kobra']},
apb:{n:'APB 소음 자동권총',s:'APB',c:'wpn',w:2,h:1,p:54000,slot:'secondary',cal:'9x18',mag:20,rpm:750,auto:1,spr:3.6,rl:1.9,vel:1080,rec:1.2,sup:1,g:'pistol',ms:['tac'],fam:'aps',std:'m_aps'},
m1a_ebr:{n:'M1A EBR 전술 DMR',s:'M1A EBR',c:'wpn',w:5,h:2,p:158000,slot:'primary',cal:'7.62x51',mag:20,rpm:330,auto:0,spr:.95,rl:2.5,vel:2040,rec:1.2,g:'m4',ms:['muzzle','sight','grip','tac','stock'],fam:'sr25',std:'m_sr25'},
deltap:{n:'DeltaPoint 프로 도트',s:'DeltaP',c:'mod',mt:'sight',w:1,h:1,p:28000,ds:'정조준 퍼짐 -28% · 권총·소총 겸용',fx:{'xh=':'dot','ads=':.36,'move=':1.22}},
rvg:{n:'Magpul RVG 수직 손잡이',s:'RVG',c:'mod',mt:'grip',w:1,h:1,p:19000,ds:'반동 -14% · 이동 퍼짐 -10%',fx:{rec:.86,move:.9}},
sup_mini:{n:'Monster Mini 5.56 소음기',s:'Mini556',c:'mod',mt:'muzzle',w:1,h:1,p:54000,cals:['5.56'],ds:'5.56 초소형 · 총소리 -68% · 화염 없음',fx:{'alert=':.32,'flash=':0,rec:.92}},
rig_1961:{n:'LBT-1961A 체스트 리그',s:'1961A',c:'rig',slot:'rig',w:3,h:3,gw:6,gh:3,layout:[[[2,2],[1,2],[1,2],[1,2],[1,2],[2,2]],[[1,1],[1,1]]],p:54000,col:'#5a605e'},
ratnik:{n:'6B47 라트니크 EMRE 헬멧',s:'라트니크',c:'armor',slot:'helmet',w:2,h:2,p:64000,cls:4,dur:46,col:'#4a5838',ht:'tac'},
trooper:{n:'HighCom 트루퍼 방탄복',s:'트루퍼',c:'armor',slot:'armor',w:3,h:3,p:118000,cls:4,dur:85,col:'#6e644c',vt:'pc'},
xtg12:{n:'xTG-12 해독 주사기',s:'xTG-12',c:'med',w:1,h:1,p:38000,t:1,heal:70,cap:70,bleed:1,uses:1},
sdiary:{n:'슬림 기밀 일지',s:'슬림일지',c:'val',w:1,h:1,p:48000},
chainlet:{n:'은 사슬 목걸이',s:'은사슬',c:'val',w:1,h:1,p:16000},
thermite:{n:'테르밋 소이 캔',s:'테르밋',c:'val',w:1,h:1,p:44000},
g28:{n:'HK G28 7.62 지정사수소총',s:'G28',c:'wpn',w:5,h:2,p:188000,slot:'primary',cal:'7.62x51',mag:20,rpm:320,auto:0,spr:.82,rl:2.5,vel:2080,rec:1.15,g:'m4',ms:['muzzle','sight','grip','tac','stock'],fam:'sr25',std:'m_sr25'},
ak102:{n:'AK-102 5.56 단축 소총',s:'AK-102',c:'wpn',w:4,h:2,p:86000,slot:'primary',cal:'5.56',mag:30,rpm:650,auto:1,spr:2.0,rl:2.4,vel:1780,rec:.74,g:'ak',ms:['muzzle','sight','grip','tac','stock'],fam:'m4',std:'m_m4',ext:'m_m4x'},
kedrb:{n:'케드르-B 소음 기관단총',s:'케드르B',c:'wpn',w:3,h:2,p:46000,slot:'primary',cal:'9x18',mag:30,rpm:900,auto:1,spr:3.0,rl:2.0,vel:1020,rec:.5,sup:1,g:'smg',ms:['sight','tac'],fam:'kedr',std:'m_kedr'},
m1911:{n:'Colt M1911A1 .45 권총',s:'M1911',c:'wpn',w:2,h:1,p:26000,slot:'secondary',cal:'.45',mag:8,rpm:450,auto:0,spr:2.7,rl:1.6,vel:1160,rec:1.2,g:'pistol',ms:['muzzle'],fam:'deagle',std:'m_deagle'},
elcan:{n:'ELCAN 1-4배 전투 조준경',s:'ELCAN',c:'mod',mt:'sight',w:2,h:1,p:64000,ds:'1-4배 가변 · 정조준 퍼짐 -52% · 중거리 시야',fx:{'xh=':'s2','ads=':.24,'look=':480,hip:1.08}},
ulach_t:{n:'울라치 탄색 헬멧',s:'울라치탄',c:'armor',slot:'helmet',w:2,h:2,p:112000,cls:4,dur:52,col:'#968868',ht:'tac'},
mmac:{n:'Eagle MMAC 방탄 리그',s:'MMAC',c:'armor',slot:'armor',armRig:1,layout:[[[2,2],[1,2],[1,2],[1,2],[1,2],[1,2]],[[1,1],[1,1],[1,1],[1,1]]],w:3,h:3,p:128000,cls:2,dur:40,col:'#6e644c',vt:'pc',ps:['front','back'],dpl:'pl_pe'},
btg3:{n:'3-(b-TG) 집중 주사기',s:'3-bTG',c:'med',w:1,h:1,p:44000,t:1,pain:240,stam:1,uses:1},
mgt:{n:'군용 자이로 튜브',s:'자이로튜브',c:'val',w:1,h:2,p:86000},
alyonka:{n:'알룐카 초콜릿',s:'알룐카',c:'val',w:1,h:1,p:28000},
rpk74:{n:'RPK-74M 경기관총',s:'RPK-74M',c:'wpn',w:5,h:2,p:128000,slot:'primary',cal:'5.45',mag:60,rpm:650,auto:1,spr:2.3,rl:3.1,vel:1820,rec:.74,g:'ak',ms:['muzzle','sight','grip','tac','stock'],fam:'ak',std:'m_ak60',ext:'m_ak60'},
mp5k:{n:'HK MP5K-N 초소형 SMG',s:'MP5K',c:'wpn',w:2,h:2,p:48000,slot:'primary',cal:'9x19',mag:30,rpm:900,auto:1,spr:3.4,rl:2.0,vel:1180,rec:.56,g:'smg',ms:['sight','tac'],fam:'mp5',std:'m_mp5',ext:'m_mp5x'},
pp9:{n:'PP-9 클린 기관단총',s:'클린',c:'wpn',w:3,h:2,p:38000,slot:'primary',cal:'9x18',mag:30,rpm:1000,auto:1,spr:3.5,rl:2.0,vel:1080,rec:.62,g:'smg',ms:['sight','tac'],fam:'kedr',std:'m_kedr'},
sr1mp:{n:'SR-1MP 규르자 권총',s:'SR-1MP',c:'wpn',w:2,h:1,p:44000,slot:'secondary',cal:'9x19',mag:15,rpm:520,auto:0,spr:2.4,rl:1.6,vel:1240,rec:.92,g:'pistol',ms:['muzzle','sight','tac'],sl:['dot','holo','dot2','kobra'],fam:'p226',std:'m_p226',ext:'m_p226x'},
hamr:{n:'Leupold HAMR 4배 조준경',s:'HAMR',c:'mod',mt:'sight',w:2,h:1,p:72000,ds:'4배율 + 상단 도트 · 정조준 퍼짐 -54%',fx:{'xh=':'s2','ads=':.23,'look=':520,hip:1.08}},
rk0:{n:'Zenit RK-0 수직 손잡이',s:'RK-0',c:'mod',mt:'grip',w:1,h:1,p:24000,ds:'반동 -16% · 이동 퍼짐 -8%',fx:{rec:.84,move:.92}},
vulcan:{n:'Vulkan-5 6등급 중헬멧',s:'Vulkan',c:'armor',slot:'helmet',w:2,h:2,p:245000,cls:6,dur:55,col:'#26282a',ht:'tac'},
beta2:{n:'Beta 2 전투 배낭',s:'Beta2',c:'bag',slot:'backpack',w:5,h:5,p:86000,gw:6,gh:6,col:'#4a523c'},
sj1:{n:'SJ1 TGLabs 주사기',s:'SJ1',c:'med',w:1,h:1,p:36000,t:1,pain:180,stam:1,uses:1},
gzippo:{n:'황금 지포 라이터',s:'황금라이터',c:'val',w:1,h:1,p:74000},
akmn:{n:'AKMN 7.62 돌격소총',s:'AKMN',c:'wpn',w:5,h:2,p:84000,slot:'primary',cal:'7.62x39',mag:30,rpm:600,auto:1,spr:2.1,rl:2.6,vel:1740,rec:.98,g:'ak',ms:['muzzle','sight','grip','tac','stock'],fam:'akm',std:'m_akm'},
mp5sd:{n:'HK MP5SD 소음 기관단총',s:'MP5SD',c:'wpn',w:3,h:2,p:76000,slot:'primary',cal:'9x19',mag:30,rpm:800,auto:1,spr:2.6,rl:2.2,vel:1160,rec:.42,sup:1,g:'smg',ms:['sight','tac','stock'],fam:'mp5',std:'m_mp5',ext:'m_mp5x'},
lvoa:{n:'M4A1 LVOA-C 커스텀',s:'LVOA-C',c:'wpn',w:5,h:2,p:174000,slot:'primary',cal:'5.56',mag:30,rpm:800,auto:1,spr:1.45,rl:2.2,vel:1880,rec:.54,g:'m4',ms:['muzzle','sight','grip','tac','stock'],fam:'m4',std:'m_m4',ext:'m_m4x'},
vpo101:{n:'베프르 헌터 VPO-101',s:'헌터',c:'wpn',w:5,h:1,p:56000,slot:'primary',cal:'7.62x51',mag:10,rpm:280,auto:0,spr:1.35,rl:2.7,vel:1980,rec:1.65,g:'svd',ms:['sight'],fam:'vpo101',std:'m_vpo101'},
m_vpo101:{n:'헌터 10발 7.62 탄창',s:'헌터 10',c:'mag',fam:'vpo101',cal:'7.62x51',cap:10,w:1,h:1,p:5200,mp:'magS',col:'#2c2e28'},
valday:{n:'Valday PS-320 1-6배',s:'Valday',c:'mod',mt:'sight',w:2,h:1,p:84000,ds:'1-6배 가변 · 정조준 퍼짐 -56% · 원거리 시야',fx:{'xh=':'s4','ads=':.22,'look=':620,hip:1.1}},
se5_t:{n:'SE-5 FDE 탄색 손잡이',s:'SE5탄',c:'mod',mt:'grip',w:1,h:1,p:38000,ds:'반동 -22% · 정조준 -12% · 이동 -10%',fx:{rec:.78,ads:.88,move:.9}},
sup_saker:{n:'Saker ASR 5.56 소음기',s:'Saker',c:'mod',mt:'muzzle',w:2,h:1,p:62000,cals:['5.56'],ds:'5.56 전용 · 총소리 -72% · 반동 -10%',fx:{'alert=':.28,'flash=':0,rec:.9}},
ryst:{n:'Rys-T 5등급 방탄 헬멧',s:'Rys-T',c:'armor',slot:'helmet',w:2,h:2,p:198000,cls:5,dur:56,col:'#26282a',ht:'tac'},
tag_arm:{n:'타길라 6등급 방탄복',s:'타길라갑',c:'armor',slot:'armor',w:3,h:3,p:315000,cls:6,dur:60,col:'#867454',vt:'pc'},
rig_br:{n:'블랙록 전술 리그',s:'블랙록',c:'rig',slot:'rig',w:3,h:3,gw:6,gh:4,layout:[[[1,2],[1,2],[2,2],[1,2],[1,2]],[[1,1],[1,1],[1,2],[1,1],[1,1],[1,1],[1,1]]],p:68000,col:'#4a4e52'},
pnb:{n:'PNB 전투 회복 주사기',s:'PNB',c:'med',w:1,h:1,p:54000,t:1,heal:110,cap:110,pain:120,uses:1},
kektape:{n:'KEK 전술 테이프',s:'KEK테이프',c:'val',w:1,h:1,p:22000},
eslamp:{n:'절전형 형광 전구',s:'형광전구',c:'val',w:1,h:1,p:18000},
bvase:{n:'고대 청동 꽃병',s:'청동꽃병',c:'val',w:2,h:2,p:165000},
ak74c:{n:'AK-74 클래식 돌격소총',s:'AK-74',c:'wpn',w:5,h:2,p:68000,slot:'primary',cal:'5.45',mag:30,rpm:650,auto:1,spr:2.3,rl:2.6,vel:1750,rec:.86,g:'ak',ms:['muzzle','sight','grip','tac','stock'],fam:'ak',std:'m_ak',ext:'m_ak60'},
cqbr:{n:'MK18 CQBR 단축 소총',s:'CQBR',c:'wpn',w:4,h:2,p:142000,slot:'primary',cal:'5.56',mag:30,rpm:800,auto:1,spr:1.9,rl:2.2,vel:1760,rec:.68,g:'m4',ms:['muzzle','sight','grip','tac','stock'],fam:'m4',std:'m_m4',ext:'m_m4x'},
svds:{n:'SVDS 접이식 저격소총',s:'SVDS',c:'wpn',w:5,h:2,p:162000,slot:'primary',cal:'7.62R',mag:10,rpm:240,auto:0,spr:.75,rl:2.6,vel:2120,rec:2.4,g:'svd',ms:['muzzle','sight','grip','tac','stock'],fam:'svd',std:'m_svd',ext:'m_svdx'},
mp9t:{n:'B&T MP9 탄색 기관단총',s:'MP9탄',c:'wpn',w:3,h:2,p:58000,slot:'primary',cal:'9x19',mag:30,rpm:900,auto:1,spr:2.5,rl:1.9,vel:1220,rec:.4,g:'smg',ms:['muzzle','sight','tac'],fam:'mp9',std:'m_mp9'},
p226s:{n:'SIG P226R 스테인리스',s:'P226S',c:'wpn',w:2,h:1,p:38000,slot:'secondary',cal:'9x19',mag:15,rpm:510,auto:0,spr:2.5,rl:1.6,vel:1210,rec:.92,g:'pistol',ms:['muzzle','sight','tac'],sl:['dot','holo','dot2','kobra'],fam:'p226',std:'m_p226',ext:'m_p226x'},
tango6:{n:'SIG TANGO6T 1-6배',s:'TANGO6',c:'mod',mt:'sight',w:2,h:1,p:132000,ds:'1-6배 FDE 가변 · 정조준 퍼짐 -60%',fx:{'xh=':'s4','ads=':.2,'look=':670,hip:1.06}},
afg_t:{n:'Magpul AFG 탄색 그립',s:'AFG탄',c:'mod',mt:'grip',w:1,h:1,p:18000,ds:'반동 -12% · 정조준 퍼짐 -16%',fx:{rec:.88,ads:.84}},
sup_nt4:{n:'KAC NT-4 5.56 소음기',s:'NT-4',c:'mod',mt:'muzzle',w:2,h:1,p:58000,cals:['5.56'],ds:'5.56 전용 · 총소리 -70% · 화염 없음',fx:{'alert=':.3,'flash=':0,rec:.92}},
c_nade:{n:'수류탄 전용 케이스',s:'수류탄함',c:'case',w:3,h:3,p:185000,gw:8,gh:8,acc:['nade'],col:'#3c4434'},
kirasa_g:{n:'BNTI 키라사-G 방탄복',s:'키라사G',c:'armor',slot:'armor',w:3,h:3,p:74000,cls:4,dur:62,col:'#384658',vt:'soft'},
sfera:{n:'Sfera-S 강철 헬멧',s:'Sfera',c:'armor',slot:'helmet',w:2,h:2,p:34000,cls:3,dur:48,col:'#586246',ht:'tac'},
ai2_p:{n:'AI-2 강화 응급킷',s:'AI-2+',c:'med',w:1,h:1,p:9500,t:1.8,heal:160,cap:80,bleed:1},
mparts:{n:'금속 부품 세트',s:'금속부품',c:'val',w:1,h:1,p:19000},
pgauge:{n:'산업용 압력 게이지',s:'압력계',c:'val',w:1,h:1,p:34000},
medal:{n:'군 공로 훈장',s:'공로훈장',c:'val',w:1,h:1,p:62000},
k_office:{n:'사무실 열쇠',s:'사무실키',c:'key',door:'office',w:1,h:1,p:28000,uses:10},
k_armory:{n:'무기고 열쇠',s:'무기고키',c:'key',door:'armory',w:1,h:1,p:65000,uses:8},
k_vault:{n:'벙커 금고 열쇠',s:'금고키',c:'key',door:'vault',w:1,h:1,p:95000,uses:6},
nvg_helm:{n:'PVS-14 야시경 헬멧',s:'야시경',c:'armor',slot:'helmet',w:2,h:2,p:145000,cls:4,dur:42,col:'#343a2e',ht:'tac',nvg:1},
w_repkit:{n:'무기 정비 키트',s:'무기수리',c:'val',w:2,h:1,p:28000,rep:1},
dogtag:{n:'도그태그',s:'군번줄',c:'val',w:1,h:1,p:12000},
ear_gssh:{n:'GSSh-01 전술 헤드셋',s:'GSSh-01',c:'ear',slot:'ear',w:2,h:2,p:16000,hear:1.28,rainCut:.35,col:'#525848'},
ear_comtac2:{n:'Peltor ComTac 2 헤드셋',s:'ComTac2',c:'ear',slot:'ear',w:2,h:2,p:38000,hear:1.48,rainCut:.62,col:'#3c4434'},
kn_6h5:{n:'6Kh5 총검',s:'6Kh5',c:'melee',slot:'melee',w:1,h:2,p:9000,dmg:38,pen:8,cd:.65,rng:40,col:'#9aa09a',hc:'#3a3226'},
kn_m9:{n:'M9 총검',s:'M9',c:'melee',slot:'melee',w:1,h:2,p:26000,dmg:48,pen:14,cd:.7,rng:42,col:'#5a5e5a',hc:'#26281f'},
kn_axe:{n:'전술 손도끼',s:'손도끼',c:'melee',slot:'melee',w:1,h:2,p:21000,dmg:62,pen:6,cd:1.05,rng:46,col:'#7a7e78',hc:'#5a3a22'},
eye_tac:{n:'전술 보호 고글',s:'고글',c:'eye',slot:'eye',w:2,h:1,p:9000,eyeRed:.08,col:'#3a4034',lens:'#5a6a5e'},
eye_6b34:{n:'6B34 방탄 고글',s:'6B34',c:'eye',slot:'eye',w:2,h:1,p:26000,eyeRed:.15,col:'#2c302a',lens:'#7a6a3a'},
ear_comtac4:{n:'Peltor ComTac 4 하이브리드',s:'ComTac4',c:'ear',slot:'ear',w:2,h:2,p:78000,hear:1.72,rainCut:.85,col:'#6e6248'},
rub:{n:'루블',s:'₽',c:'cash',w:1,h:1,p:1,st:500000}
};
const BG={rig:'#2e3824',ear:'#263834',eye:'#263834',melee:'#2c3326',nade:'#3d3420',key:'#3a351e',case:'#2e2a22',plate:'#2c3038',sec:'#2a2e36',mag:'#2c2f22',mod:'#263638',wpn:'#2c3326',ammo:'#3b3220',armor:'#283040',bag:'#36301f',med:'#213d2e',val:'#3d2433',cash:'#26401f'};
const CAL_AMMO={'9x18':'a918','9x19':'a919','12g':'a12','5.45':'a545','5.56':'a556','7.62R':'a762','9x39':'a939sp5','4.6':'a46fmj','7.62x39':'a762x39ps','.45':'a45fmj','7.62x51':'a762x51m80','5.7':'a57l191'};
const CAL_AP={'9x18':'a918','9x19':'a919ap','12g':'a12s','5.45':'a545bp','5.56':'a556ap','7.62R':'a762bs','9x39':'a939bp','4.6':'a46ap','7.62x39':'a762x39bp','.45':'a45ap','7.62x51':'a762x51m61','5.7':'a57ss190'};
const LT={
crate:[['f1',.4],['rgd5',.38],['flashg',.35],['smokeg',.4],['w_repkit',.35],['mtube',.45],['mcable',.4],['ratchet',.35],['mparts',.9],['pgauge',.55],['wfilter',.25],['thermite',.42],['kektape',.75],['eslamp',.8],['alyonka',.7],['tank_batt',.06],['pfilter',.32],['tnt',.6],['condmilk',.75],['sugar',.55],['a918sp7',.6,5,20],['a545sp',1,10,30],['a556m856',.4,10,30],['a762t',.4,5,15],['a762x39ps',1.1,10,30],['a939sp5',.4,5,20],['a46fmj',.45,10,30],['m_sks20',.4],['m_mp7',.25],['m_aps',.3],['hose',2],['zippo',1],['coffee',1],['coffee_maniac',.35],['wine_asap',.25],['fan',1],['toolbox',.3],['oxy',.4],['nuts',3],['bulb',2],['a12mag',1,4,12],['a919rip',.3,5,15],['splint',1],['m_p226',.6],['m_pp19',.5],['tape',2],['matches',2],['tush',2],['esmarch',1],['a918bp',.6,5,20],['a12f',.4,4,10],['a545t',1,10,30],['batt',.6],['m_pm',1],['m_ak',1],['m_mp5',.6],['a918',3,8,30],['a919',3,8,30],['a12',3,6,15],['a12s',1,4,10],['a545',3,10,30],['a556',2,10,30],['a762',1,5,15],['a545bp',.6,5,20],['bolts',4],['wires',3],['fuel',1.5],['band',3],['ai2',2],['cig',2]],
jacket:[['k_office',.45],['k_armory',.2],['k_vault',.12],['k_tartowers',.32],['zippo',1.2],['ring',.08],['adren',.3],['etg',.12],['sj6',.16],['calok',.2],['c_wallet',.6],['phone',1],['diary',.2],['redcard',.01],['blackcard',.04],['matches',2],['morph',.3],['roler',.08],['rub',6,500,6000],['cig',3],['bolts',2],['usb',.6],['gold',.6],['band',2],['a918',2,4,12]],
file:[['k_office',.35],['k_armory',.18],['k_vault',.1],['k_tartowers',.28],['c_doc',.08],['radio',.2],['coffee',.5],['coffee_maniac',.35],['tg_hdd',.18],['intel',.14],['blackcard',.04],['bluecard',.02],['c_junk',.02],['diary',1],['tetriz',.4],['tape',1],['vodka',1],['docs',2],['usb',2],['hdd',3],['rub',3,1000,10000],['cig',1]],
weapon:[['f1',.8],['rgd5',.7],['m67',.55],['vog25',.45],['flashg',.6],['smokeg',.5],['rig1',.6],['rig2',.45],['rig3',.25],['rig_1961',.22],['rig_azimut',.2],['rig_br',.18],['rig4',.12],['nvg_helm',.12],['sfera',.5],['ratnik',.35],['zsh1',.28],['ulach_t',.18],['bastion',.15],['exfil',.15],['airframe',.14],['caiman',.16],['tc800',.18],['lshz',.12],['ryst',.08],['vulcan',.04],['killa_helm',.06],['tagilla_mask',.08],['kirasa_g',.4],['trooper',.28],['mmac',.2],['hexgrid',.06],['slick_tan',.06],['osprey',.1],['m2_arm',.14],['gen4',.08],['killa_armor',.05],['tag_arm',.05],['zabralo',.04],['pl_granit',.04],['beta2',.22],['sks',1.1],['vpo209',1.2],['vpo215',1.1],['m_vpo215',.8],['vpo101',.85],['m_vpo101',.6],['ak74c',.9],['akmn',.65],['cqbr',.32],['svds',.22],['mp9t',.55],['p226s',.8],['tango6',.16],['afg_t',.55],['sup_nt4',.24],['mp5sd',.45],['lvoa',.16],['valday',.25],['se5_t',.3],['sup_saker',.24],['spear',.14],['g28',.18],['ak102',.5],['kedrb',.65],['pp9',.75],['rpk74',.26],['mp5k',.65],['sr1mp',.65],['hamr',.32],['rk0',.45],['m1911',.95],['elcan',.38],['sag545',.6],['aks74',.85],['akms',.75],['mp133t',.95],['apb',.45],['m1a_ebr',.22],['deltap',.5],['rvg',.6],['sup_mini',.28],['mp443',1.1],['saiga9',.95],['pk06',.55],['heracqr',.35],['sup_hyb',.22],['akm',.85],['ak74m',.7],['ak101',.48],['ak103',.45],['ak104',.52],['ak105',.62],['ak12',.35],['rd704',.24],['sopmod',.18],['pb',.85],['scarl',.32],['sa58_osw',.2],['mp153',.95],['usp45',.72],['t1',.45],['b25u',.32],['sup_rc2',.22],['tx15',.28],['stm9',.65],['m45a1',.75],['pkm',.1],['m_pkm100',.2],['rfb',.55],['sr2m',.5],['pl15',.75],['exps3',.45],['shift_g',.4],['m9a3',.8],['kedr',1.1],['m_kedr',.9],['mpx',.55],['rsass',.18],['mdr556',.35],['mdr762',.2],['m700',.32],['m_m700',.4],['g18c',.42],['fal',.24],['m_fal',.35],['m_fal50',.12],['mp9',.6],['m_mp9',.5],['t5000',.22],['tt',1.2],['m_tt',.9],['aug',.45],['m_aug',.5],['g36',.5],['ppsh',.65],['m_ppsh71',.4],['m870',.9],['vudu',.14],['rk2',.32],['ump45',.9],['m1a',.35],['deagle',.4],['m_akm',.8],['m_ump',.7],['m_deagle',.4],['razor',.15],['se5',.35],['sup762x39',.25],['mp7',.45],['vss',.28],['asval',.22],['hk416',.28],['scarh',.2],['m_scarh',.28],['mp155',.65],['vector',.35],['mk47',.25],['sr25',.22],['p90',.28],['fn57',.55],['dvl',.18],['m_fn57',.5],['m_dvl',.25],['m_sr25',.3],['m_p90',.3],['a762x51m80',.6,10,20],['a762x51m61',.18,5,15],['a57l191',.6,15,40],['a57ss190',.22,15,30],['m_sks20',.8],['m_mp7',.5],['m_mp7x',.22],['m_vss',.4],['m_vss20',.18],['m_vec',.45],['m_vec30',.22],['m_mk47',.35],['a45fmj',.9,15,35],['a45ap',.3,10,25],['a762x39ps',1.4,10,30],['a762x39bp',.4,10,25],['a46fmj',.7,15,40],['a46ap',.25,10,25],['a939sp5',.5,10,25],['a939bp',.2,10,20],['aps',.4],['adar',.4],['m_aps',.6],['m_p226x',.3],['m_pp19x',.25],['a545igo',.1,5,20],['a762ps',.3,5,15],['a12ap',.2,4,10],['kiver',.6],['ulach',.15],['a6b3',.3],['redut',.05],['cpc',.08],['pl_ar500',.5],['pl_uhmw',.06],['berkut',.4],['trizip',.2],['g2pack',.04],['c_mod',.06],['okp7',.6],['sup556',.2],['sup762',.15],['grip3',.5],['st_cqr',.3],['pl_steel',.8],['pl_pe',.5],['pl_cer',.3],['pl_sapi',.12],['pl_esapi',.04],['a6b2',1],['a6b13',.3],['korund',.08],['jpc',.4],['tv110',.4],['avs',.15],['c_ammo',.15],['c_mag',.1],['c_plate',.06],['c_wpn',.03],['mbss',.5],['duffle',.4],['paratus',.1],['attack2',.06],['fh',1.2],['grip2',1],['stop',1],['kobra',1],['dot2',.8],['st_pad',1],['st_lt',.6],['st_sk',.5],['st_m4',.5],['st_zh',.35],['wml',.7],['choke',.7],['dtk',.4],['glaser',.5],['gripbp',.35],['sup9',.3],['sup12',.25],['sup_pbs',.25],['pso',.25],['peq',.2],['mag15',.12],['s6',.06],['p226',1],['pp19',1],['rpk',.35],['sv98',.3],['m_sv98',.5],['acog',.3],['flash',1.2],['fast',.3],['zhuk',.8],['thor',.05],['bag5',.4],['a556hp',.8,10,30],['a762snb',.25,5,15],['aks74u',1.5],['saiga',.6],['holo',.5],['brake',.7],['agrip',.7],['altyn',.12],['kirasa',.6],['a918bp',1,10,30],['a12f',.5,5,15],['m_pm',1.5],['m_ak',2],['m_m4',1],['m_mp5',1.2],['m_g17',.8],['m_svd',.5],['m_ak60',.3],['m_m4x',.2],['m_mp5x',.2],['dot',1],['comp',1],['grip',1],['s2',.5],['sup',.4],['laser',.6],['s4',.2],['pm',3],['glock',1.5],['toz',3],['mp5',2],['ak',2],['mosin',2.5],['m4',.7],['svd',.4],['a545',3,20,60],['a556',2,20,60],['a919',2,20,60],['a762',2,10,30],['a545bp',.8,10,30],['a556ap',.4,10,30],['a762bs',.3,5,20],['helm1',1],['paca',1],['b23',.4]],
med:[['adren',1.5],['ai2_p',1.8],['etg',.45],['sj6',.55],['sj1',.55],['pnb',.4],['l1stim',.48],['btg3',.44],['xtg12',.5],['mule',.35],['meldonin',.42],['trimadol',.38],['obdolbos',.35],['perfotoran',.32],['p22',.45],['ahf1m',.45],['zagustin',.45],['goldstar',.4],['ibuprofen',.5],['vaseline',.7],['alu_splint',.9],['surv12',.35],['calok',1],['afak',.8],['c_med',.08],['carkit',1.5],['propital',.4],['splint',2],['ophth',.3],['defib',.08],['esmarch',3],['morph',1],['cms',.8],['grizzly',.35],['band',4],['ai2',4],['ifak',2],['salewa',1.5],['surg',1],['pills',2],['ledx',.15]],
safe:[['ring',.6],['medal',.65],['gzippo',.55],['bvase',.28],['chainlet',1.2],['sdiary',.65],['skull',.45],['prokill',.45],['badge',.55],['goldegg',.45],['clock',.32],['rooster',.55],['whiskey',.7],['gpcoin',.9],['veritas',.65],['raven',.35],['teapot',.3],['wine_asap',.5],['moonshine',.25],['intel',.22],['tg_hdd',.35],['blackcard',.1],['bluecard',.05],['greencard',.03],['violetcard',.06],['yellowcard',.14],['c_doc',.2],['c_wallet',1],['c_money',.3],['c_val',.15],['c_item',.03],['cat',.15],['horse',.6],['redcard',.04],['diary',.6],['roler',.8],['lion',.3],['vodka',1],['rub',6,5000,45000],['gold',3],['watch',2],['btc',1],['docs',1]],
pc:[['cpu',1.2],['fan',1.5],['ssd',.85],['mgt',.32],['gphonex',.7],['t7',.03],['mflash',.35],['tg_hdd',.35],['aesa',.12],['vpx',.18],['virtex',.22],['rfid',.2],['gyro',.28],['therm',.55],['mcable',.5],['mcb',.45],['nixxor',.6],['iridium',.2],['radio',.3],['peq',.1],['phone',1.5],['tetriz',.5],['bulb',1],['ram',2.5],['pcb',2],['gpu',.7],['hdd',3],['wires',3],['usb',1.5]],
duffle:[['rig1',.6],['rig2',.35],['f1',.3],['smokeg',.3],['flare_g',.65],['wine_asap',.5],['coffee_maniac',.6],['toolbox',.5],['coffee',.6],['hose',1],['berkut',.2],['bolts',2],['wires',2],['a545',2,10,30],['a762x39ps',1.5,10,25],['a12',2,6,15],['band',2],['ai2',2],['cig',2],['fuel',1],['vase',.3],['bag1',.8],['helm1',.5]],
body:[['k_office',.2],['k_armory',.08],['f1',.35],['flashg',.25],['zippo',.6],['calok',.15],['adren',.2],['rub',4,300,4000],['band',3],['ai2',2],['cig',2],['bolts',1.5],['gold',.5],['usb',.4],['ifak',.5],['pills',.7]],
stash:[['k_office',.35],['k_armory',.22],['k_vault',.15],['redcard',.02],['tg_hdd',.28],['wine_asap',.6],['etg',.4],['surv12',.3],['vss',.12],['mp7',.18],['f1',.8],['flashg',.6],['gold',1.4],['watch',1],['btc',.35],['roler',.4],['gpu',.45],['ledx',.12],['ifak',1.2],['salewa',.9],['morph',.7],['a545bp',1.2,10,30],['a556ap',.8,10,30],['a762bs',.6,5,15],['a939bp',.5,10,20],['a46ap',.5,10,25],['pl_cer',.4],['sup',.5],['holo',.6],['rub',4,2000,18000]]
};
const CT={crate:{n:'나무 상자',gw:4,gh:4,t:2,r:[1,4]},jacket:{n:'재킷',gw:2,gh:2,t:1,r:[0,2]},file:{n:'서류함',gw:3,gh:3,t:2,r:[1,3]},weapon:{n:'무기 상자',gw:5,gh:3,t:2.5,r:[1,3]},med:{n:'의료함',gw:3,gh:3,t:2,r:[1,3]},safe:{n:'금고',gw:3,gh:3,t:3.5,r:[1,3]},pc:{n:'컴퓨터',gw:3,gh:2,t:2,r:[0,2]},duffle:{n:'더플백',gw:4,gh:3,t:1.5,r:[1,3]},stash:{n:'히든 스태쉬',gw:4,gh:4,t:2.2,r:[2,4]}};
const IN_CT=[['crate',2],['jacket',3],['file',2],['weapon',1],['med',1.2],['safe',.5],['pc',1.3],['duffle',1]];
const OUT_CT=[['crate',3],['duffle',2],['weapon',.5]];
const TRD={prapor:{n:'프라퍼',ds:'무기 · 탄약 · 탄창 · 투척물 · 방어구 · 방탄판 · 리그 · 가방',sell:{wpn:1.1,ammo:1,mag:1,nade:1.05,armor:1.05,plate:1.1,rig:1.05,bag:1,case:1},
 inv:[['f1',1,6],['rgd5',1,6],['vog25',2,4],['flashg',1,6],['smokeg',1,6],['flare_g',1,4],['c_nade',2,1],['ak74c',1,3],['svds',3,1],['sfera',1,3],['kirasa_g',2,2],['pb',1,4],['apb',2,2],['kedrb',2,2],['pp9',1,3],['sr1mp',2,3],['akmn',2,2],['ryst',3,1],['tag_arm',3,1],['rpk74',3,1],['vulcan',3,1],['ak102',2,2],['mp443',1,4],['saiga9',1,3],['aks74',2,2],['akms',2,2],['ratnik',1,3],['sag545',2,2],['vpo209',1,3],['ak105',2,2],['zsh1',2,2],['gen4',3,1],['tt',1,4],['m_tt',1,8],['pl15',1,3],['sr2m',2,2],['ak101',2,2],['ak104',2,2],['pkm',3,1],['m_pkm100',3,2],['killa_armor',3,1],['killa_helm',3,1],['ppsh',1,2],['m_ppsh71',2,4],['ak74m',2,2],['ak12',3,2],['rd704',3,1],['pl_granit',3,1],['c_thiccw',3,1],['lshz',3,1],['kedr',1,3],['m_kedr',1,8],['sks',1,3],['akm',2,2],['ak103',3,2],['m_akm',2,6],['zabralo',3,1],['m_sks20',1,6],['a762x39ps',1,20],['a762x39bp',3,6],['vss',3,1],['asval',3,1],['m_vss',2,6],['m_vss20',3,3],['a939sp5',2,15],['a939bp',3,6],['rig1',1,4],['rig2',1,3],['rig3',2,2],['rig4',3,1],['aps',2,2],['adar',2,2],['m_aps',2,6],['m_p226x',2,4],['m_pp19x',2,3],['a918sp7',1,20],['a545sp',1,20],['a556m856',2,15],['a762ps',2,8],['a762t',2,8],['a12ap',3,6],['a545igo',3,4],['a6b3',2,2],['cpc',3,1],['redut',3,1],['pl_ar500',1,4],['pl_uhmw',3,1],['a6b2',1,3],['mbss',1,2],['duffle',1,2],['jpc',1,2],['tv110',1,2],['pl_steel',1,6],['pl_pe',2,4],['a6b13',2,2],['avs',2,2],['pl_cer',2,4],['c_ammo',2,1],['c_mag',2,1],['c_plate',2,1],['paratus',2,1],['korund',3,1],['pl_sapi',3,2],['pl_esapi',3,1],['attack2',3,1],['c_wpn',3,1],['p226',1,3],['pp19',2,2],['rpk',3,1],['sv98',3,1],['m_p226',1,8],['m_pp19',2,6],['m_sv98',3,4],['a12mag',1,20],['a556hp',2,15],['a762snb',3,4],['zhuk',1,2],['fast',3,1],['thor',3,1,'p7'],['bag5',2,2],['bag6',3,1],['aks74u',1,2],['saiga',2,2],['a918bp',2,10],['a12f',2,8],['a545t',1,20],['kirasa',2,2],['altyn',3,1],['bag4',2,2],['pm',1,5],['toz',1,3],['mosin',1,3],['glock',2,3],['mp5',2,2],['ak',2,2],['m4',3,1],['svd',3,1],['a918',1,20],['a919',1,20],['a12',1,20],['a545',1,20],['a556',2,15],['a762',2,10],['a12s',2,10],['a919ap',2,8],['a545bp',3,8],['a556ap',3,6],['a762bs',3,4],['m_pm',1,10],['m_ak',1,8],['m_g17',2,6],['m_mp5',2,6],['m_m4',2,6],['m_svd',3,4],['m_g33',3,2],['m_mp5x',3,2],['m_ak60',3,2],['m_m4x',3,2],['m_svdx',3,2],['paca',1,3],['helm1',1,3],['bag1',1,3],['b23',2,2],['helm2',2,2],['bag2',2,2],['gzhel',3,1],['slick',3,1],['bag3',3,1]],
 bar:[[[['dogtag',2]],'a545bp',2,60],[[['dogtag',4]],'c_item',3],[[['bolts',4],['nuts',3]],'pl_steel',1],[[['tank_batt',1],['aesa',1]],'pkm',3],[[['prokill',2],['badge',2]],'killa_armor',3],[[['tnt',1],['f1',1]],'vog25',2,2],[[['toolbox',1],['hose',2]],'pl_ar500',1],[[['cpu',2],['radio',1]],'adar',2],[[['ring',1],['teapot',1]],'redut',3],[[['gold',2],['watch',1]],'pl_sapi',2],[[['btc',2],['roler',1]],'pl_esapi',3],[[['cig',3],['tush',2]],'c_ammo',2],[[['lion',1],['cat',1]],'c_item',3],[[['diary',2],['horse',1]],'rpk',2],[[['cat',1],['ophth',1]],'thor',3],[[['drill',1],['wrench',1]],'zhuk',1],[[['vodka',1],['tush',2]],'aks74u',1],[[['lion',1]],'altyn',2],[[['bolts',3],['wires',1]],'m_ak60',1],[[['fuel',1],['cig',2]],'a545bp',1,60],[[['btc',1]],'gzhel',2],[[['gold',2],['watch',1]],'slick',3]]},
 ther:{n:'테라피스트',ds:'의약품 · 열쇠 · 보관함 · 귀중품 고가 매입',sell:{med:1.1,key:1.1,val:.95,cash:1,case:1},
 inv:[['k_office',1,2],['k_tartowers',1,2],['k_armory',2,1],['k_vault',3,1],['c_keytool',2,1],['c_inject',2,1],['c_sicc',3,1],['c_thicc',3,1],['ai2_p',1,8],['adren',1,6],['ahf1m',2,3],['perfotoran',3,2],['trimadol',3,2],['goldstar',2,2],['ibuprofen',2,3],['vaseline',1,4],['alu_splint',2,4],['sj6',2,3],['meldonin',2,3],['obdolbos',3,2],['mule',3,2],['zagustin',2,3],['etg',3,2],['surv12',3,2],['calok',2,4],['afak',2,4],['c_doc',2,1],['c_wallet',1,3],['c_money',2,1],['c_med',2,1],['c_val',3,1],['carkit',1,4],['splint',1,6],['propital',3,2],['a919rip',2,10],['esmarch',1,10],['morph',2,4],['cms',1,3],['grizzly',2,2],['band',1,10],['ai2',1,8],['pills',1,5],['ifak',2,5],['salewa',2,4],['surg',3,2]],
 bar:[[[['dogtag',3]],'c_med',2],[[['vodka',2],['matches',3]],'c_wallet',1],[[['tnt',2],['gpcoin',2]],'c_keytool',2],[[['intel',1],['clock',1],['skull',1]],'c_sicc',3],[[['moonshine',3],['whiskey',3],['ledx',1]],'c_thicc',3],[[['coffee',2],['zippo',1]],'adren',1,2],[[['oxy',1],['hose',1]],'afak',2],[[['ledx',1],['ophth',1]],'c_med',2],[[['ophth',1]],'propital',2,2],[[['defib',1]],'sc_beta',3],[[['matches',2],['tape',1]],'esmarch',1,2],[[['roler',1]],'grizzly',2],[[['cig',2]],'ifak',1],[[['gold',1]],'salewa',2],[[['ledx',1],['btc',2]],'sc_gamma',3]]},
 mech:{n:'메카닉',ds:'부착물 · 전자부품 고가 매입',sell:{mod:1.1,elec:1.15},
 inv:[['w_repkit',1,4],['okp7',1,4],['pk06',1,5],['deltap',1,4],['elcan',2,2],['tango6',3,1],['afg_t',1,5],['sup_nt4',2,2],['valday',3,1],['se5_t',2,3],['sup_saker',3,2],['hamr',2,2],['rk0',1,4],['rvg',1,5],['sup_mini',2,2],['heracqr',2,3],['sup_hyb',3,2],['t1',2,3],['b25u',3,2],['sup_rc2',3,2],['exps3',2,3],['shift_g',2,3],['se5',2,3],['rk2',3,2],['sup762x39',2,2],['razor',3,1],['vudu',3,1],['grip3',2,3],['st_cqr',2,2],['sup556',3,2],['sup762',3,1],['c_mod',3,1],['fh',1,6],['grip2',1,6],['stop',1,6],['kobra',1,4],['st_pad',1,6],['dot2',1,4],['choke',1,4],['wml',1,4],['st_lt',1,3],['st_m4',2,3],['st_sk',2,3],['dtk',2,3],['glaser',2,3],['sup9',2,2],['sup12',2,2],['gripbp',2,2],['st_zh',2,2],['sup_pbs',3,2],['pso',2,2],['peq',3,2],['mag15',3,1],['s6',3,1],['flash',1,6],['acog',3,2],['brake',1,4],['agrip',1,4],['holo',2,3],['comp',1,4],['dot',1,4],['grip',1,4],['laser',2,3],['s2',2,3],['sup',2,2],['s4',3,1]],
 bar:[[[['gpu',2],['pcb',3]],'c_junk',3],[[['vpx',2],['virtex',2],['rfid',2]],'c_thiccw',3],[[['pfilter',1],['mcable',2]],'sup_rc2',2],[[['fan',2],['cpu',1]],'okp7',1],[[['radio',2],['cpu',2]],'c_mod',3],[[['nuts',2],['tape',1]],'grip2',1],[[['drill',1],['bolts',2]],'st_m4',1],[[['ophth',1],['pcb',1]],'pso',2],[[['defib',1],['gpu',1]],'s6',3],[[['tetriz',1],['ram',2]],'peq',2],[[['batt',1],['wires',2]],'glaser',1],[[['phone',2],['bulb',3]],'flash',1,2],[[['tetriz',1],['pcb',2]],'acog',2],[[['ram',2],['pcb',1]],'holo',1],[[['batt',1],['tape',2]],'brake',1],[[['hdd',2]],'dot',1],[[['wires',3],['usb',1]],'laser',1],[[['gpu',1]],'s4',2],[[['usb',2],['docs',1]],'sup',2]]}};
const qUnlock=(tr,k)=>QS.find(q=>(q.rw.un||[]).some(([t,kk])=>t===tr&&kk===k));
Object.assign(TRD,{
 ragman:{n:'래그맨',ds:'가방 · 리그 · 방어구 · 헬멧 · 헤드셋 · 보관함',sell:{bag:1.15,rig:1.15,ear:1.15,eye:1.15,melee:1.1,armor:1.1,plate:1.05,case:1.1},
  inv:[['eye_tac',1,4],['kn_axe',2,2],['eye_6b34',2,2],['ear_gssh',1,4],['ear_comtac2',2,3],['ear_comtac4',3,2],['rig1',1,4],['rig2',1,3],['rig3',2,2],['rig_1961',2,2],['rig_azimut',2,2],['rig_br',2,2],['rig4',3,1],['trooper',2,2],['beta2',2,2],['bag_raid',3,1],['nvg_helm',2,2],['berkut',1,2],['kiver',1,3],['trizip',2,2],['ulach',3,1],['g2pack',3,1],['bag1',1,4],['mbss',1,3],['duffle',1,3],['paca',1,3],['a6b2',1,3],['helm1',1,3],['c_wallet',1,4],['bag2',2,2],['bag5',2,2],['bag4',2,2],['kirasa',2,2],['zhuk',2,2],['fast',2,1],['c_money',2,2],['c_val',2,1],['paratus',3,1],['attack2',3,1],['bag3',3,1],['bag6',3,1],['avs',3,1],['c_item',3,1]],
  bar:[[[['tape',2],['wires',1]],'mbss',1],[[['cig',2],['matches',2]],'a6b2',1],[[['gold',1],['watch',1]],'bag5',2],[[['roler',1],['diary',1]],'bag6',3],[[['lion',1],['horse',1]],'c_item',3]]},
 jaeger:{n:'예거',ds:'사냥 총기 · 볼트액션 · 식량 · 생존 장비',sell:{val:.9,med:1,ammo:1.05},
  inv:[['mosin',1,3],['toz',1,3],['vpo215',1,3],['m_vpo215',1,8],['vpo101',1,3],['m_vpo101',1,6],['mp153',1,3],['mp155',2,2],['m700',2,2],['m_m700',2,5],['a762',1,20],['a12',1,30],['a12s',1,20],['a12mag',1,20],['band',1,10],['esmarch',1,8],['matches',1,10],['tush',1,8],['saiga',2,2],['a762snb',2,8],['a12f',2,10],['m_sv98',2,4],['c_ammo',2,1],['sv98',3,1],['pso',3,1],['a762bs',3,4],['s6',3,1]],
  bar:[[[['tush',3],['vodka',1]],'sv98',2],[[['matches',3],['tape',2]],'a12f',1,20],[[['fuel',1],['batt',1]],'c_ammo',2],[[['cat',1]],'s6',3]]},
 peace:{n:'피스키퍼',ds:'서방 화기 · 5.56 · 야시경 · 투척물 · 고급 광학',sell:{wpn:1.15,mod:1.08,mag:1.05,nade:1.05,ear:1.05,eye:1.05,melee:1.1},
  inv:[['kn_m9',2,2],['ear_comtac2',2,2],['ear_comtac4',3,2],['nvg_helm',2,2],['ulach_t',2,2],['bastion',3,1],['exfil',3,1],['airframe',3,1],['caiman',2,2],['tc800',2,2],['mmac',2,2],['hexgrid',3,1],['slick_tan',3,1],['osprey',3,1],['m2_arm',2,2],['cqbr',2,2],['mp9t',2,2],['p226s',1,3],['mp5k',1,3],['mp5sd',2,2],['lvoa',3,1],['g28',3,1],['m1911',1,4],['m1a_ebr',3,1],['spear',3,1],['sopmod',3,1],['sa58_osw',3,1],['usp45',2,3],['tx15',3,1],['rfb',2,2],['stm9',1,3],['m45a1',1,3],['scarl',2,2],['m9a3',1,3],['aug',2,2],['m_aug',2,6],['g36',2,2],['m870',1,3],['fal',3,1],['m_fal',2,5],['m_fal50',3,2],['mp9',2,2],['m_mp9',2,6],['t5000',3,1],['mdr556',2,2],['mdr762',3,1],['g18c',2,2],['rsass',3,1],['mpx',2,2],['hk416',3,1],['scarh',3,1],['m_scarh',3,4],['m1a',2,2],['ump45',1,3],['m_ump',1,6],['deagle',2,2],['m_deagle',2,5],['dvl',3,1],['m_dvl',3,3],['sr25',3,1],['m_sr25',3,4],['a762x51m80',2,20],['a762x51m61',3,6],['fn57',1,3],['m_fn57',1,6],['p90',2,2],['m_p90',2,4],['a57l191',2,25],['a57ss190',3,10],['mp7',2,2],['m_mp7',2,6],['m_mp7x',3,3],['a46fmj',2,20],['a46ap',3,8],['vector',2,2],['m_vec',2,6],['m_vec30',3,3],['a45fmj',1,20],['a45ap',3,8],['mk47',3,1],['m_mk47',3,4],['m67',2,4],['f1',1,6],['flashg',1,6],['smokeg',1,6],['glock',1,3],['p226',1,3],['a919',1,30],['a556',1,30],['m_m4',1,8],['m_g17',1,8],['dot',1,4],['holo',1,3],['fh',1,6],['m4',2,2],['mp5',2,2],['a556hp',2,15],['a919ap',2,15],['m_m4x',2,3],['acog',2,2],['peq',2,2],['st_m4',2,3],['a556ap',3,8],['mag15',3,1],['sup',3,2],['jpc',2,2],['pl_pe',2,3],['pl_sapi',3,2]],
  bar:[[[['dogtag',3]],'m4',2],[[['dogtag',5]],'nvg_helm',2],[[['usb',2]],'holo',1],[[['docs',1],['diary',1]],'acog',2],[[['gpu',1],['btc',1]],'m4',2],[[['defib',1]],'mag15',3]]},
 fence:{norep:1,n:'펜스',ds:'암시장 브로커 · 모든 품목 매입 · 중고·회수품 및 잡동사니 거래',sell:{wpn:.7,ammo:.7,mag:.7,mod:.7,nade:.7,key:.7,rig:.7,ear:.7,eye:.7,melee:.7,armor:.7,plate:.7,bag:.7,case:.7,med:.7,val:.75},
  inv:[['rig1',1,2],['k_office',1,1],['f1',1,3],['pm',1,3],['toz',1,2],['aks74u',1,1],['a918',1,30],['a12',1,30],['a545',1,30],['m_pm',1,6],['m_ak',1,4],['bag1',1,3],['paca',1,2],['helm1',1,2],['band',1,6],['ai2',1,4],['bolts',1,6],['nuts',1,6],['wires',1,4],['tape',1,4],['bulb',1,4],['cig',1,4],['tush',1,4],['w_repkit',2,2],['k_armory',2,1],['rig2',2,2],['bag2',2,2],['ifak',2,3],['cms',2,2],['k_vault',3,1],['salewa',3,2],['morph',3,2]],
  bar:[[[['cig',5]],'aks74u',1],[[['bolts',3],['nuts',3]],'c_junk',1],[[['dogtag',3]],'w_repkit',2]]}});
const ELEC=new Set(['wires','hdd','gpu','usb','ledx','ram','pcb','batt','phone','tetriz','bulb','drill','defib','cpu','fan','radio','tg_hdd','aesa','vpx','virtex','mcb','nixxor','iridium','rfid','mcable','gyro','ssd','tank_batt','mflash','pfilter','t7','gphonex','mgt','eslamp']);
// ---------- 퀘스트라인 (타르코프 본편 상인 라인 · 미출시 맵 퀘스트 잠금) ----------
// ob 종류: kill{f,map,hs,night,nade,bolt,shotgun,sup,noArmor,wgrp} · ext{map,k,v,night,extName} · visit{map,x,y,r,z,label} · give{k,n} · pay{n}
// mapLock: 미출시 맵 키 (해당 맵 출시 전까지 잠금 표시). pre: 선행 퀘스트 id(배열 가능).
const UNREL_MAPS={customs:'세관',woods:'삼림',interchange:'인터체인지',shoreline:'해안선',reserve:'리저브',lighthouse:'등대',streets:'타르코프 시내',labs:'연구소'};
const mapName=k=>MAPCFG[k]?MAPCFG[k].n:(UNREL_MAPS[k]||k);
const QL=[
 {id:'P',n:'프라퍼',tr:'prapor',ds:'타르코프 동구권 무기와 전술 임무. 그라운드 제로 사격 연습부터 퍼니셔·불면증까지 봉쇄선의 질서를 잡아라.'},
 {id:'T',n:'테라피스트',tr:'ther',ds:'진료소 물자 확보와 생존 임무. 의약품 보급부터 개인 진료소(LEDX)까지 이어지는 의료 라인.'},
 {id:'M',n:'메카닉',tr:'mech',ds:'테라그룹 데이터와 전자·화기 공학. 파밍·총기 시험·네트워크 공급자까지 메카닉의 설계를 완성하라.'},
 {id:'R',n:'래그맨',tr:'ragman',ds:'와이너리부터 호화 생활과 방호 장비까지. 봉쇄구역 생존자들의 장비를 책임지는 래그맨의 라인.'},
 {id:'J',n:'예거',tr:'jaeger',ds:'생존주의자의 길과 타르코프 슈터. 가혹한 조건을 돌파해 사냥꾼의 자격을 증명하라.'},
 {id:'W',n:'피스키퍼',tr:'peace',ds:'서방 군수 물자와 기밀 정보 수집. 차량 탈출·서쪽의 친구·스파 투어·샘플 수집·평화유지 임무.'},
 {id:'G',n:'그라운드 제로 특임',tr:'prapor',ds:'그라운드 제로 전역의 랜드마크(와이너리·커피 매니악·지하 터널·테라그룹·캐피털 3F)를 정복하라.'},
 {id:'K',n:'수집가 · 카파',tr:'ther',ds:'주요 상인 라인을 완수한 베테랑에게 열리는 최종 임무. 전설의 카파 보안 컨테이너가 걸려 있다.'}];
const QS=[
 // ===== 프라퍼 (P) =====
 {id:'p1',l:'P',tr:'prapor',n:'사격 연습 (Shooting Cans)',ds:'"신참, 먼저 지형부터 익혀라." 그라운드 제로의 EMERCOM 텐트와 캐피털 인사이트를 확인하고 스캐브를 정리하라.',obs:[{t:'visit',map:'gz',x:43,y:20,r:9,z:0,label:'EMERCOM 텐트'},{t:'visit',map:'gz',x:52,y:146,r:12,label:'캐피털 인사이트'},{t:'kill',f:'scav',map:'gz',n:5}],rw:{m:25000,it:[['m_ak',2],['a545',60]],rep:.04}},
 {id:'p2',l:'P',pre:'p1',tr:'prapor',n:'데뷔 (Debut)',ds:'"이제 실전이다." 스캐브 6명을 처치하고 그라운드 제로에서 살아 돌아와라.',obs:[{t:'kill',f:'scav',n:6},{t:'ext',map:'gz',n:1}],rw:{m:35000,it:[['aks74u',1],['a545',60]],rep:.05}},
 {id:'p_chk',l:'P',pre:'p2',mapLock:'customs',tr:'prapor',n:'확인 작업 (Checking)',ds:'"세관 건설 현장의 유조차 안에서 황금 회중시계를 찾아와라."',obs:[{t:'ext',map:'customs',n:1}],rw:{m:40000,it:[['tt',1]],rep:.05}},
 {id:'p_del',l:'P',pre:'p_chk',mapLock:'customs',tr:'prapor',n:'과거로부터의 배달 (Delivery from the Past)',ds:'"세관 타르콘 사무실의 기밀 케이스를 공장 2층 휴게실에 숨겨라."',obs:[{t:'ext',map:'customs',n:1}],rw:{m:55000,it:[['m_ak',2]],rep:.06}},
 {id:'p_bp',l:'P',pre:'p_del',mapLock:'customs',tr:'prapor',n:'BP 주유소 (BP Depot)',ds:'"세관 곳곳에 세워진 유조차 4대에 위치 표식기를 부착하라."',obs:[{t:'ext',map:'customs',n:1}],rw:{m:65000,it:[['a545bp',60]],rep:.06}},
 {id:'p3',l:'P',pre:'p2',tr:'prapor',n:'공장 정찰 (Search & Recon)',ds:'"공장 상황이 궁금하다." 공장의 스캐브를 처치하고 탈출해 보고하라.',obs:[{t:'kill',f:'scav',map:'factory',n:5},{t:'ext',map:'factory',n:1}],rw:{m:50000,it:[['s2',1]],rep:.06}},
 {id:'p4',l:'P',pre:'p2',tr:'prapor',n:'아이스크림 콘 (Ice Cream Cones)',ds:'"60발 탄창과 탄약 보급 재료가 모자라." 레이드에서 찾은 볼트·담배·AK 탄창을 넘겨라.',obs:[{t:'give',k:'bolts',n:3},{t:'give',k:'cig',n:2},{t:'give',k:'m_ak',n:2}],rw:{m:65000,it:[['m_ak60',1]],rep:.06,un:[['prapor','a545bp']]}},
 {id:'p5',l:'P',pre:'p3',tr:'prapor',n:'퍼니셔 - 1부 (The Punisher Pt.1)',ds:'"AK 계열 소총은 전장의 기본이다." AK 계열 화기로 적 8명을 처치하라.',obs:[{t:'kill',wgrp:'ak',n:8}],rw:{m:80000,it:[['ak74m',1],['a545bp',60]],rep:.07}},
 {id:'p_bnk',l:'P',pre:'p5',mapLock:'reserve',tr:'prapor',n:'지하 벙커 - 1부 (The Bunker Pt.1)',ds:'"리저브 지하 지휘 통제실을 찾아 내부를 정찰하고 탈출하라."',obs:[{t:'ext',map:'reserve',n:1}],rw:{m:85000,it:[['a545bp',60]],rep:.07}},
 {id:'p6',l:'P',pre:'p5',tr:'prapor',n:'퍼니셔 - 2부 (The Punisher Pt.2)',ds:'"소리를 죽이고 사냥해라." 소음기 무기로 스캐브 8명을 처치하고 탈출하라.',obs:[{t:'kill',f:'scav',sup:1,n:8},{t:'ext',n:2}],rw:{m:100000,it:[['sup_pbs',1],['b23',1]],rep:.08}},
 {id:'p7',l:'P',pre:'p6',tr:'prapor',n:'퍼니셔 - 3부 (The Punisher Pt.3)',ds:'"공장에서 화력을 증명해라." AK 계열 화기로 적 10명을 처치하고 공장에서 탈출하라.',obs:[{t:'kill',wgrp:'ak',n:10},{t:'ext',map:'factory',n:1}],rw:{m:120000,it:[['a545bp',90],['a6b13',1]],rep:.08}},
 {id:'p8',l:'P',pre:'p7',tr:'prapor',n:'퍼니셔 - 4부 (The Punisher Pt.4)',ds:'"다른 PMC들이 내 구역을 넘본다." 적 PMC 5명을 처치하고, 그중 2명은 헤드샷으로 끝내라.',obs:[{t:'kill',f:'pmc',n:5},{t:'kill',f:'pmc',hs:1,n:2}],rw:{m:150000,it:[['sup',1],['a762x39bp',60]],rep:.09}},
 {id:'p_ez',l:'P',pre:'p8',mapLock:'lighthouse',tr:'prapor',n:'쉬운 일 - 1부 (Easy Job Pt.1)',ds:'"등대 수처리 시설의 로그 헬리콥터를 찾아 표식기를 부착하라."',obs:[{t:'ext',map:'lighthouse',n:1}],rw:{m:130000,it:[['ak12',1]],rep:.08}},
 {id:'p9',l:'P',pre:'p8',tr:'prapor',n:'퍼니셔 - 5부 (The Punisher Pt.5)',ds:'"표준 방호구를 모아 두고 실전을 치러라." PACA와 SSh-68을 전달하고 PMC 4명을 처치하라.',obs:[{t:'give',k:'paca',n:1},{t:'give',k:'helm1',n:1},{t:'kill',f:'pmc',n:4}],rw:{m:180000,it:[['korund',1],['a545igo',60]],rep:.1}},
 {id:'p10',l:'P',pre:'p9',tr:'prapor',n:'퍼니셔 - 6부 (The Punisher Pt.6)',ds:'"마지막 시험이다." 레이더 3명과 적 PMC 4명을 처치하고 공장에서 탈출하라.',obs:[{t:'kill',f:'raider',n:3},{t:'kill',f:'pmc',n:4},{t:'ext',map:'factory',n:1}],rw:{m:260000,it:[['m4',1],['m_m4x',1],['svd',1]],rep:.14,un:[['prapor','m4'],['prapor','slick']]}},
 {id:'p11',l:'P',pre:'p4',tr:'prapor',n:'척탄병 (Grenadier)',ds:'"엄폐물 뒤의 놈들은 총알로 안 된다." 투척 수류탄으로 적 3명을 처치하라.',obs:[{t:'kill',nade:1,n:3}],rw:{m:110000,it:[['f1',4],['m67',3],['a545bp',60]],rep:.08}},
 {id:'p12',l:'P',pre:'p8',tr:'prapor',n:'불면증 (Insomnia)',ds:'"밤의 봉쇄구역은 또 다른 전장이다." 야간 레이드에서 적 8명을 처치하고 2회 탈출하라.',obs:[{t:'kill',night:1,n:8},{t:'ext',night:1,n:2}],rw:{m:170000,it:[['nvg_helm',1],['peq',1]],rep:.1}},
 {id:'p13',l:'P',pre:'p10',tr:'prapor',n:'규제 물질 (Regulated Materials)',ds:'"특수 화력 정비에 중장비 부품이 필요하다." 전차 배터리와 TNT를 구해 와라.',obs:[{t:'give',k:'tank_batt',n:1},{t:'give',k:'tnt',n:2}],rw:{m:320000,it:[['pkm',1],['m_pkm100',1]],rep:.14}},

 // ===== 테라피스트 (T) =====
 {id:'t1',l:'T',tr:'ther',n:'첫 번째 줄 (First in Line)',ds:'"EMERCOM 임시 의무소가 무너졌대요." EMERCOM 텐트를 확인하고 AI-2 구급약을 전달하세요.',obs:[{t:'visit',map:'gz',x:43,y:20,r:9,z:0,label:'EMERCOM 텐트'},{t:'give',k:'ai2',n:2}],rw:{m:25000,it:[['ifak',1],['salewa',1]],rep:.04}},
 {id:'t2',l:'T',pre:'t1',tr:'ther',n:'의약품 부족 (Shortage)',ds:'"부상자가 밀려들어와요." 레이드에서 찾은 살레와 또는 붕대와 진통제를 전달하세요.',obs:[{t:'give',k:'band',n:4},{t:'give',k:'pills',n:2}],rw:{m:35000,it:[['salewa',2]],rep:.05}},
 {id:'t_aq',l:'T',pre:'t2',mapLock:'customs',tr:'ther',n:'물병자리 작전 (Operation Aquarius)',ds:'"세관 기숙사 206호에 숨겨진 식수 창고를 확인하세요."',obs:[{t:'ext',map:'customs',n:1}],rw:{m:45000,it:[['salewa',1]],rep:.05}},
 {id:'t3',l:'T',pre:'t2',tr:'ther',n:'위생 기준 (Sanitary Standards)',ds:'"출혈 환자가 너무 많아요." 지혈대와 살레와를 전달하고 무사히 2회 탈출하세요.',obs:[{t:'give',k:'esmarch',n:2},{t:'give',k:'salewa',n:1},{t:'ext',n:2}],rw:{m:55000,it:[['afak',2],['calok',2]],rep:.06}},
 {id:'t_sup',l:'T',pre:'t3',mapLock:'woods',tr:'ther',n:'보급 계획 (Supply Plans)',ds:'"삼림 벌목장 오두막에서 보안 문서를 회수해 오세요."',obs:[{t:'ext',map:'woods',n:1}],rw:{m:60000,it:[['ifak',2]],rep:.06}},
 {id:'t4',l:'T',pre:'t2',tr:'ther',n:'진통제 (Painkiller)',ds:'"중상자 수술에 모르핀이 급해요." 레이드에서 찾은 모르핀 주사기를 전달하세요.',obs:[{t:'give',k:'morph',n:3}],rw:{m:70000,it:[['grizzly',1],['propital',1]],rep:.06}},
 {id:'t5',l:'T',pre:'t3',tr:'ther',n:'차량 수리 (Car Repair)',ds:'"구급차를 다시 굴려야 해요." 차량 배터리와 전선 뭉치를 구해다 주세요.',obs:[{t:'give',k:'batt',n:2},{t:'give',k:'wires',n:4}],rw:{m:85000,it:[['c_med',1]],rep:.07}},
 {id:'t6',l:'T',pre:'t3',tr:'ther',n:'생필품 조달 (General Wares)',ds:'"대피소 식량이 바닥났어요." 통조림과 커피 매니악 원두 캔을 구해 주세요.',obs:[{t:'give',k:'tush',n:4},{t:'give',k:'coffee_maniac',n:1}],rw:{m:75000,it:[['bag2',1],['ibuprofen',1]],rep:.07}},
 {id:'t_col',l:'T',pre:'t6',mapLock:'shoreline',tr:'ther',n:'동료들 - 1부 (Colleagues Pt.1)',ds:'"해안선 요양원·부두·오두막에서 실종된 의료진의 흔적을 찾으세요."',obs:[{t:'ext',map:'shoreline',n:1}],rw:{m:95000,it:[['etg',1]],rep:.07}},
 {id:'t7',l:'T',pre:'t4',tr:'ther',n:'밀수 경로 (Supply Line)',ds:'"위험 지역에서 물자를 안전히 빼낼 수 있는지 보여줘요." 한 판에서 ₽60,000 이상 챙겨 2회 탈출하세요.',obs:[{t:'ext',v:60000,n:2}],rw:{m:100000,it:[['c_inject',1]],rep:.08}},
 {id:'t8',l:'T',pre:'t5',tr:'ther',n:'의료 기밀 (Health Care Privacy)',ds:'"큰 수술이 잡혔어요." 수술 키트와 살레와를 전달하세요.',obs:[{t:'give',k:'surg',n:1},{t:'give',k:'salewa',n:2}],rw:{m:130000,it:[['surv12',2]],rep:.09,un:[['ther','surg']]}},
 {id:'t_dis',l:'T',pre:'t8',mapLock:'reserve',tr:'ther',n:'질병의 역사 (Disease History)',ds:'"리저브 지하 의무 병동에서 의료 기록 2부를 회수하세요."',obs:[{t:'ext',map:'reserve',n:1}],rw:{m:140000,it:[['etg',2]],rep:.09}},
 {id:'t9',l:'T',pre:'t7',tr:'ther',n:'오염 구역 정화 (Decontamination)',ds:'"약탈자들을 몰아내야 민간인을 돌볼 수 있어요." 스캐브 15명을 처치하고 4회 생존 탈출하세요.',obs:[{t:'kill',f:'scav',n:15},{t:'ext',n:4}],rw:{m:180000,it:[['etg',2],['zagustin',2]],rep:.1}},
 {id:'t10',l:'T',pre:'t8',tr:'ther',n:'개인 진료소 (Private Clinic)',ds:'"이 두 장비만 있으면 모두를 살릴 수 있어요." LEDX와 검안경을 전달하세요.',obs:[{t:'give',k:'ledx',n:1},{t:'give',k:'ophth',n:1}],rw:{m:280000,it:[['sc_beta',1],['c_thicc',1]],rep:.14}},

 // ===== 메카닉 (M) =====
 {id:'m1',l:'M',tr:'mech',n:'두더지 구출 (Saving the Mole)',ds:'"테라그룹 연구소에 내 정보원이 남긴 드라이브가 있다." 테라그룹을 방문하고 기밀 드라이브를 회수하라.',obs:[{t:'visit',map:'gz',x:124,y:48,r:10,label:'테라그룹 연구소'},{t:'give',k:'tg_hdd',n:1}],rw:{m:50000,it:[['dot',1],['mp5',1]],rep:.05}},
 {id:'m2',l:'M',pre:'m1',tr:'mech',n:'파밍 - 1부 (Farming Pt.1)',ds:'"배선부터 다시 깔아야 해." 레이드에서 찾은 전선과 전구를 가져와라.',obs:[{t:'give',k:'wires',n:3},{t:'give',k:'bulb',n:3}],rw:{m:45000,it:[['grip',1],['holo',1]],rep:.05}},
 {id:'m_sig',l:'M',pre:'m2',mapLock:'shoreline',tr:'mech',n:'신호 - 1부 (Signal Pt.1)',ds:'"해안선 기상 관측소와 요양원 옥상의 중계 안테나 2곳을 확인하라."',obs:[{t:'ext',map:'shoreline',n:1}],rw:{m:65000,it:[['ram',2]],rep:.06}},
 {id:'m3',l:'M',pre:'m2',tr:'mech',n:'파밍 - 2부 (Farming Pt.2)',ds:'"제어 보드가 필요하다." 기판·RAM·하드디스크를 구해 와라.',obs:[{t:'give',k:'pcb',n:2},{t:'give',k:'ram',n:2},{t:'give',k:'hdd',n:2}],rw:{m:70000,it:[['laser',1],['comp',1]],rep:.06}},
 {id:'m4',l:'M',pre:'m2',tr:'mech',n:'총기 개조 시험 (Gunsmith Field Test)',ds:'"개조 화기의 실전 정밀도를 검증할 차례다." 헤드샷 5회 처치 후 볼트 4개를 전달하라.',obs:[{t:'kill',hs:1,n:5},{t:'give',k:'bolts',n:4}],rw:{m:85000,it:[['exps3',1],['shift_g',1]],rep:.07}},
 {id:'m5',l:'M',pre:'m3',tr:'mech',n:'파밍 - 3부 (Farming Pt.3)',ds:'"연산 노드를 세워야 해." CPU·쿨러·그래픽카드를 가져와라.',obs:[{t:'give',k:'cpu',n:2},{t:'give',k:'fan',n:2},{t:'give',k:'gpu',n:1}],rw:{m:150000,it:[['s4',1],['c_mod',1]],rep:.08}},
 {id:'m_bkd',l:'M',pre:'m5',mapLock:'reserve',tr:'mech',n:'뒷문 (Back Door)',ds:'"리저브 D-2 지하 발전실의 비상 전원을 가동하고 탈출하라."',obs:[{t:'ext',map:'reserve',n:1}],rw:{m:110000,it:[['sup_rc2',1]],rep:.08}},
 {id:'m6',l:'M',pre:'m4',tr:'mech',n:'부품 조달 (Fertilizers)',ds:'"배선과 회로가 또 동났다." 전선 5개와 기판 3개를 보급하라.',obs:[{t:'give',k:'wires',n:5},{t:'give',k:'pcb',n:3}],rw:{m:95000,it:[['elcan',1],['b25u',1]],rep:.07}},
 {id:'m7',l:'M',pre:'m5',tr:'mech',n:'원거리 탄도 데이터 (Ballistics Data)',ds:'"그라운드 제로의 원거리 교전 기록이 필요하다." 그라운드 제로에서 헤드샷 4회 처치 후 탈출하라.',obs:[{t:'kill',hs:1,map:'gz',n:4},{t:'ext',map:'gz',n:1}],rw:{m:140000,it:[['m_svdx',1],['vudu',1]],rep:.09,un:[['prapor','svd']]}},
 {id:'m_corp',l:'M',pre:'m7',mapLock:'lighthouse',tr:'mech',n:'기업 기밀 (Corporate Secrets)',ds:'"등대 수처리 시설 창고 1·2동에서 기술 문서를 회수하라."',obs:[{t:'ext',map:'lighthouse',n:1}],rw:{m:160000,it:[['razor',1]],rep:.09}},
 {id:'m_sbih',l:'M',pre:'m7',mapLock:'streets',tr:'mech',n:'천국에서 태어난 저격수 (SBIH)',ds:'"타르코프 시내·세관·삼림·해안선에서 볼트액션으로 PMC 헤드샷을 기록하라."',obs:[{t:'kill',f:'pmc',hs:1,bolt:1,n:15}],rw:{m:350000,it:[['dvl',1],['s6',1]],rep:.15}},
 {id:'m8',l:'M',pre:'m5',tr:'mech',n:'파밍 - 4부 (Farming Pt.4)',ds:'"클러스터가 완성 직전이다." 그래픽카드 2개와 암호화 USB 2개를 전달하라.',obs:[{t:'give',k:'gpu',n:2},{t:'give',k:'usb',n:2}],rw:{m:280000,it:[['sup',1],['peq',1],['hk416',1]],rep:.12}},
 {id:'m9',l:'M',pre:'m8',tr:'mech',n:'수입 (Import)',ds:'"군용 저장장치와 연산 모듈을 구해 와라." VPX·군용 기판·SSD를 전달하라.',obs:[{t:'give',k:'vpx',n:1},{t:'give',k:'mcb',n:1},{t:'give',k:'ssd',n:2}],rw:{m:320000,it:[['c_thiccw',1]],rep:.13}},
 {id:'m10',l:'M',pre:'m9',tr:'mech',n:'네트워크 공급자 (Network Provider)',ds:'"마지막 송신 장치다." AESA 위상배열·군용 케이블·정보 폴더를 가져와라.',obs:[{t:'give',k:'aesa',n:1},{t:'give',k:'mcable',n:2},{t:'give',k:'intel',n:1}],rw:{m:420000,it:[['spear',1],['tango6',1]],rep:.16}},

 // ===== 래그맨 (R) =====
 {id:'r1',l:'R',tr:'ragman',n:'호화로운 삶 (Luxurious Life)',ds:'"ASAP 와이너리에 숨겨진 고급 빈티지 병이 있대." 와이너리를 들러 와인을 챙겨 와.',obs:[{t:'visit',map:'gz',x:38,y:54,r:10,label:'ASAP 와이너리'},{t:'give',k:'wine_asap',n:1}],rw:{m:40000,it:[['mbss',1],['rig2',1]],rep:.05}},
 {id:'r_bs',l:'R',pre:'r1',mapLock:'interchange',tr:'ragman',n:'대세일 (Big Sale)',ds:'"인터체인지 쇼핑몰의 5개 매장을 정찰하고 탈출해."',obs:[{t:'ext',map:'interchange',n:1}],rw:{m:55000,it:[['bag5',1]],rep:.06}},
 {id:'r_db',l:'R',pre:'r_bs',mapLock:'interchange',tr:'ragman',n:'데이터베이스 - 1부 (Database Pt.1)',ds:'"인터체인지 OLI·IDEA·Goshan 화물 명세서 3종을 가져와."',obs:[{t:'ext',map:'interchange',n:1}],rw:{m:75000,it:[['rig3',1]],rep:.07}},
 {id:'r_mini',l:'R',pre:'r_db',mapLock:'interchange',tr:'ragman',n:'미니버스 (Minibus)',ds:'"인터체인지 주차장과 외곽의 미니버스 4대에 표식을 남겨."',obs:[{t:'ext',map:'interchange',n:1}],rw:{m:95000,it:[['trooper',1]],rep:.08}},
 {id:'r2',l:'R',pre:'r1',tr:'ragman',n:'바느질 - 1부 (Sew It Good Pt.1)',ds:'"가방이랑 방탄복 수선 재료가 동났어." 덕트 테이프·성냥·KEK 테이프를 가져와.',obs:[{t:'give',k:'tape',n:2},{t:'give',k:'matches',n:2},{t:'give',k:'kektape',n:1}],rw:{m:55000,it:[['berkut',1],['kirasa',1]],rep:.06}},
 {id:'r3',l:'R',pre:'r1',tr:'ragman',n:'상권 장악 (Make Zone Great Again)',ds:'"그라운드 제로 대로가 스캐브 천지야." 그라운드 제로에서 스캐브 10명을 치우고 2회 탈출해.',obs:[{t:'kill',f:'scav',map:'gz',n:10},{t:'ext',map:'gz',n:2}],rw:{m:80000,it:[['a6b13',1],['trizip',1]],rep:.07}},
 {id:'r4',l:'R',pre:'r2',tr:'ragman',n:'바느질 - 2부 (Sew It Good Pt.2)',ds:'"PMC 놈들 방호구 실전 데이터가 필요해." 적 PMC 3명을 처치하고 2회 생존 탈출해.',obs:[{t:'kill',f:'pmc',n:3},{t:'ext',n:2}],rw:{m:110000,it:[['gzhel',1],['ulach',1]],rep:.08}},
 {id:'r_chum',l:'R',pre:'r4',mapLock:'interchange',tr:'ragman',n:'미끼 던지기 (Chumming)',ds:'"인터체인지 매장 3곳에 황금 목걸이를 숨기고 야간 PMC를 처치해."',obs:[{t:'ext',map:'interchange',n:1}],rw:{m:150000,it:[['avs',1]],rep:.09}},
 {id:'r5',l:'R',pre:'r3',tr:'ragman',n:'호화 생활 - 1부 (Living High Pt.1)',ds:'"내 VIP 단골들이 귀금속을 찾고 있어." 금·은사슬·황금 라이터를 구해 와.',obs:[{t:'give',k:'gold',n:2},{t:'give',k:'chainlet',n:2},{t:'give',k:'gzippo',n:1}],rw:{m:160000,it:[['paratus',1],['c_val',1]],rep:.09}},
 {id:'r_aud',l:'R',pre:'r5',mapLock:'streets',tr:'ragman',n:'감사 (Audit)',ds:'"타르코프 시내 재무국 건물에서 회계 장부를 회수해."',obs:[{t:'ext',map:'streets',n:1}],rw:{m:170000,it:[['bag_raid',1]],rep:.09}},
 {id:'r6',l:'R',pre:'r4',tr:'ragman',n:'섬유와 장비 (Textile)',ds:'"방탄 제작 설비를 고쳐야 해." 호스·주름관·공구함을 가져와.',obs:[{t:'give',k:'hose',n:2},{t:'give',k:'mtube',n:2},{t:'give',k:'toolbox',n:1}],rw:{m:140000,it:[['cpc',1],['pl_sapi',2]],rep:.09}},
 {id:'r7',l:'R',pre:'r5',tr:'ragman',n:'호화 생활 - 2부 (Living High Pt.2)',ds:'"이번엔 골동품이야." 롤러 금시계·찻주전자·꽃병을 가져와.',obs:[{t:'give',k:'roler',n:1},{t:'give',k:'teapot',n:1},{t:'give',k:'vase',n:1}],rw:{m:230000,it:[['attack2',1],['fast',1]],rep:.12}},
 {id:'r8',l:'R',pre:'r7',tr:'ragman',n:'카리스마가 전부 (Charisma)',ds:'"최고급 컬렉션을 완성해 보자." 사자상·고양이·말 조각상을 구해 와.',obs:[{t:'give',k:'lion',n:1},{t:'give',k:'cat',n:1},{t:'give',k:'horse',n:2}],rw:{m:320000,it:[['bag6',1],['c_item',1]],rep:.15}},

 // ===== 예거 (J) =====
 {id:'j1',l:'J',tr:'jaeger',n:'안면 트기 (Acquaintance)',ds:'"사냥꾼의 대접은 식량부터다." 그라운드 제로 중앙 공원을 둘러보고 통조림과 연유를 가져와라.',obs:[{t:'visit',map:'gz',x:98,y:52,r:12,label:'중앙 공원'},{t:'give',k:'tush',n:2},{t:'give',k:'condmilk',n:1}],rw:{m:35000,it:[['mosin',1],['a762',40]],rep:.06}},
 {id:'j_int',l:'J',pre:'j1',mapLock:'woods',tr:'jaeger',n:'소개 (Introduction)',ds:'"삼림 추락 비행기 근처 감시탑 아래의 편지를 찾아 메카닉에게 전해라."',obs:[{t:'ext',map:'woods',n:1}],rw:{m:30000,it:[['vpo215',1]],rep:.05}},
 {id:'j2',l:'J',pre:'j1',tr:'jaeger',n:'생존주의자의 길 - 비보호 (Unprotected)',ds:'"갑옷에 기대면 감각이 무뎌진다." 방탄복을 입지 않은 상태로 스캐브 5명을 처치하라.',obs:[{t:'kill',f:'scav',noArmor:1,n:5}],rw:{m:55000,it:[['mp153',1],['a12s',30]],rep:.07}},
 {id:'j_evil',l:'J',pre:'j2',mapLock:'customs',tr:'jaeger',n:'사악한 파수꾼 (The Evil Watchman)',ds:'"세관 기숙사 구역에서 적 PMC 5명을 처치하라."',obs:[{t:'kill',f:'pmc',map:'customs',n:5}],rw:{m:90000,it:[['a12ap',30]],rep:.08}},
 {id:'j3',l:'J',pre:'j1',tr:'jaeger',n:'타르코프 슈터 - 1부 (Tarkov Shooter Pt.1)',ds:'"한 발에 끝내는 법을 배워라." 볼트액션 소총으로 스캐브 5명을 처치하라.',obs:[{t:'kill',f:'scav',bolt:1,n:5}],rw:{m:65000,it:[['m700',1],['a762x51m80',30]],rep:.07}},
 {id:'j4',l:'J',pre:'j2',tr:'jaeger',n:'생존주의자의 길 - 절약가 (Thrifty)',ds:'"겨울은 길다." 보드카·설탕·알룐카 초콜릿을 비축해 와라.',obs:[{t:'give',k:'vodka',n:2},{t:'give',k:'sugar',n:2},{t:'give',k:'alyonka',n:1}],rw:{m:80000,it:[['c_ammo',1],['a762snb',20]],rep:.08}},
 {id:'j_nos',l:'J',pre:'j4',mapLock:'shoreline',tr:'jaeger',n:'향수 (Nostalgia)',ds:'"해안선 요양원 서관 303호에서 내 옛 앨범을 가져와라."',obs:[{t:'ext',map:'shoreline',n:1}],rw:{m:95000,it:[['sv98',1]],rep:.08}},
 {id:'j5',l:'J',pre:'j3',tr:'jaeger',n:'타르코프 슈터 - 2부 (Tarkov Shooter Pt.2)',ds:'"정확히 머리를 노려라." 볼트액션 소총으로 헤드샷 4회를 기록하라.',obs:[{t:'kill',bolt:1,hs:1,n:4}],rw:{m:110000,it:[['m_sv98',2],['a762bs',30]],rep:.09}},
 {id:'j_sht',l:'J',pre:'j5',mapLock:'woods',tr:'jaeger',n:'사냥꾼의 길 - 숲의 수호자 (Woods Keeper)',ds:'"삼림 벌목장의 보스 슈트르만을 사살하고 보관함 열쇠를 회수하라."',obs:[{t:'ext',map:'woods',n:1}],rw:{m:220000,it:[['t5000',1]],rep:.12}},
 {id:'j6',l:'J',pre:'j5',tr:'jaeger',n:'타르코프 슈터 - 3부 (Tarkov Shooter Pt.3)',ds:'"이제 진짜 사냥감이다." 볼트액션 소총으로 적 PMC 3명을 처치하라.',obs:[{t:'kill',f:'pmc',bolt:1,n:3}],rw:{m:160000,it:[['sv98',1],['pso',1]],rep:.11}},
 {id:'j7',l:'J',pre:'j4',tr:'jaeger',n:'생존주의자의 길 - 올빼미 (Owl)',ds:'"어둠 속 사냥을 증명해라." 야간 레이드에서 스캐브 6명을 처치하고 그라운드 제로에서 탈출하라.',obs:[{t:'kill',f:'scav',night:1,n:6},{t:'ext',map:'gz',n:1}],rw:{m:140000,it:[['mp155',1],['a12ap',30]],rep:.1}},
 {id:'j8',l:'J',pre:'j6',tr:'jaeger',n:'사냥꾼의 길 - 정점 (Huntsman Apex)',ds:'"공장의 포식자들을 정리하라." 공장에서 헤드샷 4회, 레이더 2명을 처치하고 탈출하라.',obs:[{t:'kill',hs:1,map:'factory',n:4},{t:'kill',f:'raider',n:2},{t:'ext',map:'factory',n:1}],rw:{m:240000,it:[['dvl',1],['s6',1]],rep:.14}},
 {id:'j_str',l:'J',pre:'j8',mapLock:'lighthouse',tr:'jaeger',n:'떠돌이 개들 (Stray Dogs)',ds:'"군즈 분대(나이트·빅파이프·버드아이)를 전부 사살하라."',obs:[{t:'ext',map:'lighthouse',n:1}],rw:{m:350000,it:[['mk47',1]],rep:.16}},

 // ===== 피스키퍼 (W) =====
 {id:'w1',l:'W',tr:'peace',n:'타이어를 태워라 (Burning Rubber)',ds:'"차량 탈출 루트가 살아 있는지 확인해 줘." 그라운드 제로의 Police Cordon V-Ex 차량으로 탈출하라 (₽5,000 준비).',obs:[{t:'ext',map:'gz',extName:'Police Cordon',n:1}],rw:{m:45000,it:[['glock',1],['holo',1]],rep:.06}},
 {id:'w2',l:'W',pre:'w1',tr:'peace',n:'서쪽에서 온 친구 (Friend from the West)',ds:'"신뢰를 쌓으려면 실력과 성의가 필요하지." 적 PMC 4명을 처치하고 거래 착수금을 지불하라.',obs:[{t:'kill',f:'pmc',n:4},{t:'pay',n:50000}],rw:{m:95000,it:[['m4',1],['a556',90]],rep:.08}},
 {id:'w_fish',l:'W',pre:'w2',mapLock:'shoreline',tr:'peace',n:'낚시 장비 (Fishing Gear)',ds:'"해안선 해변 보트에 SV-98과 멀티툴을 숨겨 두고 탈출하라."',obs:[{t:'ext',map:'shoreline',n:1}],rw:{m:80000,it:[['mp5',1]],rep:.07}},
 {id:'w3',l:'W',pre:'w2',tr:'peace',n:'접선 정보 (Signal Contact)',ds:'"우리 쪽 데이터가 봉쇄구역에 흩어져 있어." 암호화 USB 2개와 기밀 문서 1개를 전달하라.',obs:[{t:'give',k:'usb',n:2},{t:'give',k:'docs',n:1}],rw:{m:110000,it:[['acog',1],['m_m4x',2]],rep:.08}},
 {id:'w_cult',l:'W',pre:'w3',mapLock:'shoreline',tr:'peace',n:'광신도 - 1부 (The Cult Pt.1)',ds:'"해안선 마을에서 실종된 요원을 찾아라."',obs:[{t:'ext',map:'shoreline',n:1}],rw:{m:100000,it:[['a556ap',60]],rep:.08}},
 {id:'w4',l:'W',pre:'w2',tr:'peace',n:'스파 투어 (Spa Tour)',ds:'"근접 제압 훈련이다." 산탄총(샷건)으로 적 8명을 처치하라.',obs:[{t:'kill',shotgun:1,n:8}],rw:{m:100000,it:[['m870',1],['a12ap',30]],rep:.08}},
 {id:'w5',l:'W',pre:'w3',tr:'peace',n:'습식 작업 (Wet Job)',ds:'"조용히 처리하고 장교 일지를 회수해." 소음기 무기로 적 8명을 처치하고 일지 2개를 전달하라.',obs:[{t:'kill',sup:1,n:8},{t:'give',k:'diary',n:2}],rw:{m:150000,it:[['mp5sd',1],['a919ap',90]],rep:.1}},
 {id:'w_crg',l:'W',pre:'w5',mapLock:'shoreline',tr:'peace',n:'화물 X - 1부 (Cargo X Pt.1)',ds:'"해안선 요양원 동관 306호에서 컴퓨터 데이터를 회수하라."',obs:[{t:'ext',map:'shoreline',n:1}],rw:{m:140000,it:[['scarl',1]],rep:.09}},
 {id:'w_rev',l:'W',pre:'w5',mapLock:'reserve',tr:'peace',n:'수정 - 리저브 (Revision - Reserve)',ds:'"리저브 기지 곳곳의 장갑차량 4대에 위치 표식기를 부착하라."',obs:[{t:'ext',map:'reserve',n:1}],rw:{m:160000,it:[['m1a',1]],rep:.1}},
 {id:'w6',l:'W',pre:'w4',tr:'peace',n:'샘플 수집 (Samples)',ds:'"테라그룹 전투 자극제 샘플이 필요하다." SJ6·프로피탈·eTG-change를 전달하라.',obs:[{t:'give',k:'sj6',n:1},{t:'give',k:'propital',n:1},{t:'give',k:'etg',n:1}],rw:{m:220000,it:[['exfil',1],['fast',1]],rep:.12}},
 {id:'w_tg',l:'W',pre:'w6',mapLock:'labs',tr:'peace',n:'테라그룹 직원 (TerraGroup Employee)',ds:'"연구소(Labs) 사니타르의 사무실에서 백신 플래시 드라이브를 회수하라."',obs:[{t:'ext',map:'labs',n:1}],rw:{m:300000,it:[['hexgrid',1]],rep:.14}},
 {id:'w7',l:'W',pre:'w5',tr:'peace',n:'평화유지 임무 (Peacekeeping Mission)',ds:'"서방 화기로 두 구역을 순찰하라." 서방 화기로 스캐브 10명 처치 + 그라운드 제로·공장 각 1회 탈출.',obs:[{t:'kill',f:'scav',wgrp:'west',n:10},{t:'ext',map:'gz',n:1},{t:'ext',map:'factory',n:1}],rw:{m:210000,it:[['scarl',1],['a556ap',90]],rep:.12}},
 {id:'w8',l:'W',pre:'w7',tr:'peace',n:'청소 작업 (Clean Sweep)',ds:'"보급선을 노리는 위협을 완전히 치워라." 레이더 4명과 PMC 4명을 처치하라.',obs:[{t:'kill',f:'raider',n:4},{t:'kill',f:'pmc',n:4}],rw:{m:300000,it:[['peq',1],['mag15',1],['scarh',1]],rep:.16}},

 // ===== 그라운드 제로 특임 (G) =====
 {id:'g1',l:'G',tr:'prapor',n:'와이너리 시음회',ds:'"ASAP 와이너리에 꽤 값진 병이 남아있다더군." 와이너리를 방문하고 ASAP 빈티지 와인을 챙겨와라.',obs:[{t:'visit',map:'gz',x:38,y:54,r:10,label:'ASAP 와이너리'},{t:'give',k:'wine_asap',n:1}],rw:{m:45000,it:[['sks',1],['a762x39ps',40]],rep:.06}},
 {id:'g2',l:'G',pre:'g1',tr:'ther',n:'커피 한 잔의 여유',ds:'"공원 옆 커피 매니악에 원두 캔이 있을 거예요." 커피 매니악을 방문해 원두 캔을 전달하고 탈출하세요.',obs:[{t:'visit',map:'gz',x:98,y:72,r:8,label:'커피 매니악'},{t:'give',k:'coffee_maniac',n:1},{t:'ext',map:'gz',n:1}],rw:{m:65000,it:[['etg',1],['surv12',1]],rep:.08}},
 {id:'g3',l:'G',pre:'g2',tr:'mech',n:'지하 터널 정찰',ds:'"그라운드 제로 지하 주차장이 요충지다." 지하(B1) 중앙 주차장과 탱크로리를 정찰하고 GZ 스캐브 6명을 처치하라.',obs:[{t:'visit',map:'gz',x:76,y:74,r:12,z:-1,label:'B1 중앙 지하 주차장'},{t:'visit',map:'gz',x:54,y:77,r:10,z:-1,label:'B1 탱크로리'},{t:'kill',f:'scav',map:'gz',n:6}],rw:{m:110000,it:[['mp7',1],['m_mp7x',1],['a46ap',40]],rep:.1}},
 {id:'g4',l:'G',pre:'g3',tr:'mech',n:'테라그룹 기밀 회수',ds:'"테라그룹 2층 연구실에 기밀 드라이브가 꽂혀 있다." 테라그룹 2층을 방문하고 기밀 드라이브를 가져와라.',obs:[{t:'visit',map:'gz',x:124,y:48,r:10,z:1,label:'테라그룹 2F'},{t:'give',k:'tg_hdd',n:1}],rw:{m:180000,it:[['vss',1],['m_vss20',1],['a939bp',40]],rep:.14}},
 {id:'g5',l:'G',pre:'g4',tr:'prapor',n:'그라운드 제로 제압',ds:'"엠파이어 2층과 캐피털 3층 전망 거점을 장악하고, 구역 내 적 PMC들을 소탕하라."',obs:[{t:'visit',map:'gz',x:96,y:100,r:10,z:1,label:'엠파이어 2F'},{t:'visit',map:'gz',x:52,y:144,r:11,z:2,label:'캐피털 3F'},{t:'kill',f:'pmc',map:'gz',n:4},{t:'ext',map:'gz',v:80000,n:1}],rw:{m:320000,it:[['hexgrid',1],['bastion',1],['scarh',1]],rep:.2}},
 {id:'p_fac1',l:'P',pre:'p1',tr:'prapor',n:'공장 CQB 소탕',ds:'"공장 내부가 스캐브와 PMC로 들끓고 있다. 들어가서 정리하고 사무실 3층을 확인해."',obs:[{t:'visit',map:'factory',x:12,y:35,r:6,z:2,n:1,label:'공장 사무실 3F'},{t:'kill',map:'factory',n:5},{t:'ext',map:'factory',n:1}],rw:{m:48000,rep:.06,it:[['saiga',1],['a12ap',20]]}},
 {id:'j_fac1',l:'J',pre:'j1',tr:'jaeger',n:'공장 산탄총 사냥',ds:'"좁은 공장에선 산탄총이 답이지. 공장 안에서 산탄총으로 적 4명을 쓰러뜨려."',obs:[{t:'kill',map:'factory',shotgun:1,n:4}],rw:{m:42000,rep:.06,it:[['mp155',1],['a12f',20]]}},

 // ===== 수집가 · 카파 (K) =====
 {id:'k1',l:'K',pre:['p10','t10','m8'],tr:'ther',n:'수집가 - 1부 (Collector Pt.1)',ds:'"프라퍼·테라피스트·메카닉 모두가 당신을 인정했어요." 봉쇄구역의 희귀 수집품들을 모아 오세요.',obs:[{t:'give',k:'btc',n:1},{t:'give',k:'watch',n:1},{t:'give',k:'gold',n:1},{t:'give',k:'vase',n:1},{t:'give',k:'skull',n:1},{t:'give',k:'veritas',n:1}],rw:{m:350000,it:[['sc_gamma',1]],rep:.12}},
 {id:'k2',l:'K',pre:'k1',tr:'prapor',n:'구역의 주인 (Master of the Zone)',ds:'"봉쇄구역의 모든 위협을 제압하라." 적 PMC 10명·레이더 5명을 처치하고 야간에 2회 탈출하라.',obs:[{t:'kill',f:'pmc',n:10},{t:'kill',f:'raider',n:5},{t:'ext',night:1,n:2}],rw:{m:550000,it:[['slick',1],['altyn',1]],rep:.16}},
 {id:'k3',l:'K',pre:'k2',tr:'ther',n:'카파 (Collector - Kappa)',ds:'"마지막 거래예요. 봉쇄구역에서 가장 귀한 보안 컨테이너가 걸려 있습니다."',obs:[{t:'give',k:'btc',n:3},{t:'give',k:'docs',n:2},{t:'give',k:'ledx',n:1},{t:'give',k:'badge',n:1},{t:'give',k:'rooster',n:1},{t:'pay',n:1000000}],rw:{m:0,it:[['sc_kappa',1]],rep:.25}}];
const QBY=Object.fromEntries(QS.map(q=>[q.id,q]));
const WGRP={
 ak:new Set(['ak','aks74u','akm','ak74m','ak101','ak102','ak103','ak104','ak105','ak12','ak74c','akmn','aks74','akms','sag545','rd704','rpk','rpk74','vpo209']),
 svd:new Set(['svd','svds']),
 west:new Set(['m4','hk416','scarl','scarh','mp5','mp5k','mp5sd','mp7','mpx','mp9','mp9t','ump45','vector','p90','aug','g36','m1a','m1a_ebr','sr25','rsass','g28','fal','sa58_osw','spear','cqbr','lvoa','sopmod','tx15','adar','mdr556','mdr762','rfb','stm9']),
 bolt:new Set(['mosin','sv98','vpo215','m700','dvl','t5000']),
 shotgun:new Set(['toz','saiga','mp153','mp155','m870','mp133t'])
};
const qSt=id=>(S.q=S.q||{})[id];
const qDone=id=>{const t=qSt(id);return!!t&&t.s==='d'};
const qPre=q=>q.pre?[].concat(q.pre):[];
const qAvail=q=>!q.mapLock&&!qSt(q.id)&&qPre(q).every(qDone);
const obTxt=o=>{
 if(o.t==='visit')return`${mapName(o.map)} · ${o.label}${o.z!=null?' ('+Z_NAME(o.z)+')':''} 방문`;
 if(o.t==='kill'){
  const tags=[o.map?mapName(o.map)+'에서':'',o.night?'야간':'',o.noArmor?'방탄복 미착용':'',o.nade?'수류탄으로':'',o.bolt?'볼트액션으로':'',o.shotgun?'산탄총으로':'',o.sup?'소음기 무기로':'',o.wgrp==='ak'?'AK 계열로':o.wgrp==='svd'?'SVD로':o.wgrp==='west'?'서방 화기로':'',o.f==='scav'?'스캐브':o.f==='pmc'?'PMC':o.f==='raider'?(RAIDERS_ON?'레이더':'PMC(레이더 대신)'):o.f==='boss'?'보스':'적',o.hs?'헤드샷':'','처치'].filter(Boolean);
  return tags.join(' ');
 }
 if(o.t==='ext'){
  const tags=[o.map?mapName(o.map)+'에서':'',o.night?'야간':'',o.extName?`「${o.extName}」로`:'',o.k?o.k+'명 이상 처치한 판에서':'',o.v?'₽'+fmt(o.v)+' 이상 챙겨':'','탈출'].filter(Boolean);
  return tags.join(' ');
 }
 if(o.t==='give')return`${DB[o.k].n} 전달 (레이드 획득품)`;
 return`거래 대금 ₽${fmt(o.n)} 지불`;
};
// ---------- 일일 작전 과제 (매일 3건 자동 갱신) ----------
const todayKey=()=>{const d=new Date();return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
function genDailyList(seedOff){
 const dk=todayKey();let h=2166136261^(seedOff||0);for(let i=0;i<dk.length;i++)h=Math.imul(h^dk.charCodeAt(i),16777619);
 const rr=()=>{h=(h+0x6D2B79F5)>>>0;let t=Math.imul(h^h>>>15,h|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296};
 const pk=a=>a[Math.floor(rr()*a.length)];
 const combatPool=[
  {tr:'prapor',n:'일일 소탕: 스캐브',obs:[{t:'kill',f:'scav',n:6}],rw:{m:35000,it:[['a545bp',30]],rep:.02}},
  {tr:'peace',n:'일일 교전: 적 PMC',obs:[{t:'kill',f:'pmc',n:2}],rw:{m:55000,it:[['a556ap',30]],rep:.03}},
  {tr:'jaeger',n:'일일 사격: 정밀 헤드샷',obs:[{t:'kill',hs:1,n:4}],rw:{m:45000,it:[['a762snb',20]],rep:.02}},
  {tr:'prapor',n:'일일 작전: 그라운드 제로',obs:[{t:'kill',map:'gz',n:5}],rw:{m:40000,it:[['f1',2]],rep:.02}}
 ];
 const survPool=[
  {tr:'ther',n:'일일 생존: 그라운드 제로 탈출',obs:[{t:'ext',map:'gz',n:2}],rw:{m:45000,it:[['salewa',1]],rep:.02}},
  {tr:'ragman',n:'일일 수확: 고가치 탈출',obs:[{t:'ext',v:45000,n:1}],rw:{m:50000,it:[['ifak',2]],rep:.02}},
  {tr:'jaeger',n:'일일 순찰: 공장 탈출',obs:[{t:'ext',map:'factory',n:1}],rw:{m:55000,it:[['morph',2]],rep:.03}}
 ];
 const givePool=[
  {tr:'mech',n:'일일 보급: 전선 조달',obs:[{t:'give',k:'wires',n:2}],rw:{m:38000,it:[['holo',1]],rep:.02}},
  {tr:'ther',n:'일일 보급: 구급 물자',obs:[{t:'give',k:'band',n:3}],rw:{m:32000,it:[['afak',1]],rep:.02}},
  {tr:'ragman',n:'일일 보급: 수선 재료',obs:[{t:'give',k:'tape',n:2}],rw:{m:36000,it:[['rig2',1]],rep:.02}},
  {tr:'prapor',n:'일일 보급: 금속 부품',obs:[{t:'give',k:'bolts',n:3}],rw:{m:35000,it:[['m_ak',2]],rep:.02}},
  {tr:'mech',n:'일일 보급: 저장 장치',obs:[{t:'give',k:'hdd',n:1}],rw:{m:42000,it:[['dot',1]],rep:.02}}
 ];
 return[pk(combatPool),pk(survPool),pk(givePool)].map((q,i)=>({...q,id:'d'+i,s:'a',p:[]}));
}
function ensureDaily(){const dk=todayKey();if(!S.daily||S.daily.day!==dk||!Array.isArray(S.daily.list))S.daily={day:dk,reroll:0,list:genDailyList(0)};return S.daily}
function dCur(d,i){const o=d.obs[i];if(o.t==='give')return Math.min(firCount(o.k),o.n);if(o.t==='pay')return Math.min(S.money,o.n);return Math.min((d.p&&d.p[i])||0,o.n)}
function dReady(d){return d.s==='a'&&d.obs.every((o,i)=>dCur(d,i)>=o.n)}
function dFinish(d){if(!dReady(d))return;for(const o of d.obs){if(o.t==='give')qTake(o.k,o.n);if(o.t==='pay')S.money-=o.n}d.s='d';S.money+=d.rw.m||0;trState(d.tr).rep+=d.rw.rep||0;const ov=[];for(const[k,n]of d.rw.it||[]){const cnt=DB[k].st?1:(n||1),q=DB[k].st?(n||1):1;for(let i=0;i<cnt;i++){const it=mk(k,q);if(!addItem(S.stash,it))ov.push(it)}}if(ov.length){S.ins=S.ins||[];S.ins.push({due:S.st.raids,items:ov});toast(`일일 과제 완료: ${d.n} (창고 초과분 ${ov.length}개 보험함 보관)`)}else toast(`일일 과제 완료: ${d.n} (+₽${fmt(d.rw.m||0)})`);SND.win();save();refresh()}
function firCount(k){let n=0;const walk=g=>{for(const e of g.items){if(e.it.k===k&&e.it.fir)n+=e.it.n||1;for(const gg of itemGrids(e.it))walk(gg)}};walk(S.stash);for(const g of pGrids())walk(g);return n}
function obCur(q,i){const o=q.obs[i],st=qSt(q.id);if(o.t==='give')return Math.min(firCount(o.k),o.n);if(o.t==='pay')return Math.min(S.money,o.n);return Math.min((st&&st.p&&st.p[i])||0,o.n)}
function qReady(q){if(q.mapLock)return false;const st=qSt(q.id);if(!st||st.s!=='a')return false;let need={};for(const o of q.obs)if(o.t==='give')need[o.k]=(need[o.k]||0)+o.n;for(const k in need)if(firCount(k)<need[k])return false;return q.obs.every((o,i)=>obCur(q,i)>=o.n)}
function qBump(match){if(!R||R.scav)return;for(const q of QS){if(q.mapLock)continue;const st=qSt(q.id);if(!st||st.s!=='a')continue;q.obs.forEach((o,i)=>{if(o.t==='give'||o.t==='pay'||!match(o))return;st.p=st.p||[];const c=st.p[i]||0;if(c>=o.n)return;st.p[i]=c+1;addLog(`퀘스트 「${q.n}」 ${obTxt(o)} ${c+1}/${o.n}`);if(q.obs.every((oo,ii)=>oo.t==='give'||oo.t==='pay'||(st.p[ii]||0)>=oo.n)){toast(`퀘스트 목표 달성: ${q.n}`);SND.win()}})}
 const dl=ensureDaily().list;for(const d of dl){if(d.s!=='a')continue;d.obs.forEach((o,i)=>{if(o.t==='give'||o.t==='pay'||!match(o))return;d.p=d.p||[];const c=d.p[i]||0;if(c>=o.n)return;d.p[i]=c+1;addLog(`일일 과제 「${d.n}」 ${c+1}/${o.n}`);if(d.obs.every((oo,ii)=>oo.t==='give'||oo.t==='pay'||(d.p[ii]||0)>=oo.n)){toast(`일일 과제 달성: ${d.n}`);SND.win()}})}}
function qTake(k,n){const walk=g=>{for(let i=g.items.length-1;i>=0&&n>0;i--){const it=g.items[i].it;if(it.k===k&&it.fir){if(it.n>n){it.n-=n;n=0}else{n-=it.n||1;g.items.splice(i,1)}}else for(const gg of itemGrids(it))if(n>0)walk(gg)}};walk(S.stash);for(const g of pGrids())if(n>0)walk(g)}
const rwTxt=rw=>`₽${fmt(rw.m||0)}${(rw.it||[]).map(([k,n])=>' · '+DB[k].n+(n>1?' ×'+n:'')).join('')}${(rw.un||[]).map(([t,k])=>` · ${TRD[t].n} 「${DB[k].n}」 판매 해제`).join('')}`;
function qFinish(q){if(!qReady(q))return;for(const o of q.obs){if(o.t==='give')qTake(o.k,o.n);if(o.t==='pay')S.money-=o.n}qSt(q.id).s='d';S.money+=q.rw.m||0;trState(q.tr).rep+=q.rw.rep||0;const lost=[];for(const[k,n]of q.rw.it||[]){const cnt=DB[k].st?1:(n||1),qty=DB[k].st?(n||1):1;for(let i=0;i<cnt;i++){const it=mk(k,qty);if(!addItem(S.stash,it))lost.push(DB[k].n)}}SND.win();
 const nxt=QS.filter(x=>!x.mapLock&&qPre(x).includes(q.id)&&qAvail(x));
 modal('퀘스트 완료',`<p><b style="color:var(--ac)">${q.n}</b> — ${TRD[q.tr].n}</p><p>보상: ${rwTxt(q.rw)} · 신뢰도 +${q.rw.rep}</p>${nxt.length?`<p>새 퀘스트: ${nxt.map(x=>'「'+x.n+'」').join(', ')}</p>`:''}${lost.length?`<p style="color:#ff8a7a">창고 공간 부족으로 받지 못함: ${lost.join(', ')}</p>`:''}`,[['확인','pri',null]]);save();refresh()}
let QOPEN=null,QFILT='all';
function questView(sc){
 sc.append(el('p','hint','타르코프 상인별 퀘스트라인입니다. 아직 출시되지 않은 맵의 퀘스트는 잠겨 있으며, 그라운드 제로·공장·공통 퀘스트는 전부 완료할 수 있습니다. (전달: 레이드 획득품 ✔ · 처치/방문/탈출: PMC 전용)'));
 // 일일 작전 과제
 const dl=ensureDaily();
 const dbox=el('div','qline');
 const dDone=dl.list.filter(d=>d.s==='d').length;
 const dhd=el('div','qlh',`<b>일일 작전 과제 (${dl.day})</b><span>매일 갱신 · ${dDone}/${dl.list.length}</span><i style="width:${Math.round(dDone/dl.list.length*100)}%"></i>`);
 dbox.append(dhd);
 const dwrap=el('div','qpath');
 const rrb=el('button','',`과제 재배정 (₽10,000)`);rrb.style.cssText='min-height:28px;padding:1px 8px 4px;margin:4px 0';
 rrb.disabled=S.money<10000||dDone===dl.list.length;
 rrb.onclick=()=>{if(S.money<10000)return toast('자금이 부족합니다');S.money-=10000;dl.reroll=(dl.reroll||0)+1;const nl=genDailyList(dl.reroll*97+13);dl.list=dl.list.map((old,i)=>old.s==='d'?old:nl[i]);SND.click();toast('미완료 일일 과제를 재배정했습니다');save();refresh()};
 dwrap.append(rrb);
 for(const d of dl.list){
  const done=d.s==='d',rdy=dReady(d);
  const c=el('div','qcard '+(done?'qd':'qa'));
  c.innerHTML=`<div class="qh"><b>[일일] ${d.n}</b><span>${TRD[d.tr].n} · ${done?'완료':rdy?'보고 가능':'진행 중'}</span></div>`+
   (!done?`<div class="qobs">${d.obs.map((o,i)=>{const cur=dCur(d,i);return`<div class="qob${cur>=o.n?' ok':''}"><span>${o.t==='give'?imgK(o.k,24,16):''}${obTxt(o)}</span><b>${cur}/${o.n}</b></div>`}).join('')}</div>`:'')+
   `<div class="qr">보상 ₽${fmt(d.rw.m||0)}${(d.rw.it||[]).map(([k,n])=>`<span class="qi">${imgK(k,24,16)}${DB[k].s}${n>1?'×'+n:''}</span>`).join('')}<span class="qi">신뢰 +${d.rw.rep}</span></div>`;
  if(!done){const b=el('button',rdy?'pri':'','완료 보고');b.disabled=!rdy;b.onclick=()=>dFinish(d);c.append(b)}
  dwrap.append(c);
 }
 dbox.append(dwrap);sc.append(dbox);
 const avail=QS.filter(qAvail),ready=QS.filter(qReady);
 const bar=el('div','');bar.style.cssText='display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:6px 0 8px';
 for(const[id,lb]of[['all','전체'],['act','진행·가능'],['done','완료'],['mlock',`미출시 맵 (${QS.filter(q=>q.mapLock).length})`]]){const b=el('button',QFILT===id?'on':'',lb);b.style.cssText='min-height:30px;padding:2px 10px 5px';b.onclick=()=>{QFILT=id;SND.click&&SND.click();refresh()};bar.append(b)}
 if(avail.length){const ab=el('button','pri',`모두 수락 (${avail.length})`);ab.style.cssText='min-height:30px;padding:2px 10px 5px;margin-left:auto';ab.onclick=()=>{for(const q of avail)S.q[q.id]={s:'a',p:[]};SND.equip();toast(`퀘스트 ${avail.length}개 수락`);save();refresh()};bar.append(ab)}
 sc.append(bar);
 if(ready.length){const h=el('div','qready');h.style.cssText='display:flex;flex-wrap:wrap;gap:6px;align-items:center';h.append(el('span','','보고 가능:'));for(const q of ready){const rb=el('button','pri',`✓ ${q.n}`);rb.style.cssText='min-height:28px;padding:1px 8px 4px';rb.onclick=()=>qFinish(q);h.append(rb)}sc.append(h)}
 let shownLines=0;
 for(const L of QL){const qs=QS.filter(q=>q.l===L.id),playQs=qs.filter(q=>!q.mapLock),dn=playQs.filter(q=>qDone(q.id)).length,locked=L.id==='K'&&!qs.some(q=>qSt(q.id)||qAvail(q));
  const fqs=QFILT==='act'?qs.filter(q=>{if(q.mapLock)return false;const st=qSt(q.id);return(st&&st.s==='a')||qAvail(q)}):QFILT==='done'?qs.filter(q=>qDone(q.id)):QFILT==='mlock'?qs.filter(q=>!!q.mapLock):qs.filter(q=>!q.mapLock);
  if(QFILT!=='all'&&!fqs.length)continue;
  shownLines++;
  const mlCnt=qs.length-playQs.length;
  const box=el('div','qline'+(locked?' locked':''));const open=QFILT!=='all'||QOPEN===L.id||(QOPEN==null&&playQs.some(q=>(qSt(q.id)&&qSt(q.id).s==='a')||qAvail(q)));
  const hd=el('div','qlh',`<b>${L.n}</b><span>${TRD[L.tr].n}${L.id==='K'?' 외':''} · ${dn}/${playQs.length}${mlCnt?` (+미출시 ${mlCnt})`:''}</span><i style="width:${Math.round(dn/Math.max(1,playQs.length)*100)}%"></i>`);
  hd.onclick=()=>{QOPEN=open?'-':L.id;SND.click&&SND.click();refresh()};box.append(hd);
  if(open){box.append(el('p','hint',locked?'프라퍼(퍼니셔 6부) · 테라피스트(개인 진료소) · 메카닉(파밍 4부)을 완료하면 열립니다.':L.ds));
   const path=el('div','qpath');
   fqs.forEach(q=>{const ix=qs.indexOf(q),st=qSt(q.id),isML=!!q.mapLock,kind=isML?'x':st?(st.s==='d'?'d':'a'):qAvail(q)?'n':'x';const c=el('div','qcard q'+kind);
    const pre=qPre(q).filter(p=>!qDone(p)).map(p=>'「'+QBY[p].n+'」');
    const stTag=isML?`🔒 미출시 맵 (${mapName(q.mapLock)})`:kind==='d'?'완료':kind==='a'?'진행 중':kind==='n'?'수락 가능':'잠김';
    c.innerHTML=`<div class="qh"><b>${ix+1}. ${(!isML&&kind==='x')?'??? ':''}${(!isML&&kind==='x')?'':q.n}</b><span${isML?' style="color:#ff9c8f"':''}>${stTag}</span></div>`+
     (isML?`<div class="hint">${q.ds}<br><span style="color:#ff9c8f">※ 「${mapName(q.mapLock)}」 맵 추가 시 해금됩니다 (다른 퀘스트 진행에는 영향 없음)</span></div>`:
      kind==='x'?`<div class="hint">선행: ${pre.join(', ')}</div>`:`<div class="hint">${q.ds}</div>`+
     (kind!=='d'?`<div class="qobs">${q.obs.map((o,i)=>{const cur=kind==='a'?obCur(q,i):0;return`<div class="qob${kind==='a'&&cur>=o.n?' ok':''}"><span>${o.t==='give'?imgK(o.k,24,16):''}${obTxt(o)}</span><b>${o.t==='pay'?'':(kind==='a'?cur:0)+'/'+o.n}</b></div>`}).join('')}</div>`:'')+
     `<div class="qr">보상 ₽${fmt(q.rw.m||0)}${(q.rw.it||[]).map(([k,n])=>`<span class="qi">${imgK(k,24,16)}${DB[k].s}${n>1?'×'+n:''}</span>`).join('')}${(q.rw.un||[]).map(([t,k])=>`<span class="qi un">🔓${DB[k].s}</span>`).join('')}<span class="qi">신뢰 +${q.rw.rep}</span></div>`);
    if(!isML&&kind==='n'){const b=el('button','pri','수락');b.onclick=()=>{S.q[q.id]={s:'a',p:[]};SND.equip();save();refresh()};c.append(b)}
    else if(!isML&&kind==='a'){const r=qReady(q);const b=el('button',r?'pri':'',q.obs.some(o=>o.t==='give'||o.t==='pay')?'전달 및 보고':'완료 보고');b.disabled=!r;b.onclick=()=>qFinish(q);c.append(b)}
    path.append(c)});box.append(path)}
  sc.append(box)}
 if(!shownLines)sc.append(el('p','hint',QFILT==='done'?'완료한 퀘스트가 아직 없습니다.':'진행 중이거나 수락 가능한 퀘스트가 없습니다.'))}
let tq='',tfit=false,tcan=false;
function eqFitsKey(k){
 const d=DB[k];if(!d)return false;
 const ws=[S.eq.primary,S.eq.primary2,S.eq.secondary].filter(Boolean);
 if(!ws.length)return false;
 for(const w of ws){
  const wd=DB[w.k];if(!wd)continue;
  if(d.c==='ammo'&&d.cal===wd.cal)return true;
  if(d.c==='mag'&&!wd.int&&d.fam===wd.fam)return true;
  if(d.c==='mod'&&compat(w,{k}))return true;
 }
 return false;
}
const MKT_HOT=[
 {k:'val',n:'귀중품·부품',mul:1.35},
 {k:'elec',n:'전자부품',mul:1.45},
 {k:'med',n:'의약품',mul:1.40},
 {k:'mod',n:'무기 부착물',mul:1.35},
 {k:'ammo',n:'탄약',mul:1.40},
 {k:'armor',n:'방어구·방탄판',mul:1.35}
];
function rollMarket(){
 const hot=pick(MKT_HOT);
 const wPool=['ak','m4','mp5','sks','akm','mp7','vss','svds','saiga','aks74u','adar','p90'];
 const aPool=['b23','a6b13','gzhel','korund','kirasa','trooper','helm2','fast','pl_cer','pl_sapi'];
 const ePool=['ear_gssh','ear_comtac2','bag2','bag3','rig2','rig3'];
 const used=[];
 for(let i=0;i<2;i++){const k=pick(wPool),d=DB[k],md=ri(72,90),du=ri(46,md-6);used.push({k,dur:du,maxDur:md,price:Math.round(d.p*(.46+.16*(du/100))),sold:0})}
 for(let i=0;i<2;i++){const k=pick(aPool),d=DB[k],bd=d.dur||40,md=Math.max(10,Math.round(bd*rnd(.7,.9))),du=Math.max(6,Math.round(md*rnd(.55,.85)));used.push({k,dur:du,maxDur:md,price:Math.round(d.p*.56),sold:0})}
 {const k=pick(ePool),d=DB[k];used.push({k,dur:null,maxDur:null,price:Math.round(d.p*.72),sold:0})}
 S.mkt={hot,used};
}
function ensureMarket(){if(!S.mkt||!S.mkt.hot||!Array.isArray(S.mkt.used))rollMarket();return S.mkt}
function traderView(rc,sc){if(!S.curTr||!TRD[S.curTr])S.curTr='prapor';const id=S.curTr,T=TRD[id],ll=llOf(id),ts=trState(id),mkt=ensureMarket();
 const tl=el('div','trs');for(const k in TRD){const b=el('button','trb'+(k===id?' on':''),`<img class="trp" src="${traderPortrait(k)}" alt=""><span class="trll">LL${llOf(k)}</span><span class="trn">${TRD[k].n}</span>`);b.onclick=()=>{S.curTr=k;tcat='all';TSEL=null;refresh()};tl.append(b)}rc.append(tl);
 const nextSp=T.norep?(ll===1?60000:250000):(ll===1?100000:400000),nextRep=ll===1?.15:.40;
 const spPct=ll>=3?100:Math.min(100,Math.round(ts.spent/nextSp*100)),repPct=ll>=3?100:Math.min(100,Math.round(Math.max(0,ts.rep)/nextRep*100));
 const disc=(ll-1)*3;
 const hd=el('div','trhead',`<div class="trava"><img src="${traderPortrait(id)}" alt=""><em>LL${ll}</em></div><div class="trmeta"><div class="trtop"><b>${T.n}</b><span class="trds">${T.ds}</span>${disc?`<span class="trtag">할인 -${disc}%</span>`:''}</div><div class="trstats">${T.norep?'':`<div class="trstat"><span>신뢰 <b>${ts.rep.toFixed(2)}</b>${ll<3?` / ${nextRep.toFixed(2)}`:''}</span><div class="trbar"><i style="width:${repPct}%"></i></div></div>`}${T.norep||ll>=3?'':`<div class="trstat"><span>레벨 <b>${pmcLvl()}</b> / ${LL_LV[ll+1]}</span><div class="trbar"><i style="width:${Math.min(100,Math.round(pmcLvl()/LL_LV[ll+1]*100))}%"></i></div></div>`}<div class="trstat"><span>거래 <b>₽${fmtK(ts.spent)}</b>${ll<3?` / ₽${fmtK(nextSp)}`:' · MAX'}</span><div class="trbar"><i style="width:${spPct}%"></i></div></div></div></div>`);
 rc.append(hd);
 const intelB=(S.fac&&S.fac.intel>=3)?.10:0,hotPct=Math.round((mkt.hot.mul+intelB-1)*100);
 const hb_=el('div','');hb_.style.cssText='display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;padding:5px 8px;margin:2px 0;background:#242014;border:2px solid #8a6420;font-size:12px';
 hb_.innerHTML=`<span>📢 <b>긴급 수배 시세</b> · <b style="color:var(--ac)">${mkt.hot.n}</b> 매입가 <b style="color:#a8e070">+${hotPct}%</b>${intelB?' (정보센터 보너스 포함)':''}</span><span class="hint">레이드 완료 시 갱신</span>`;
 rc.append(hb_);
 const cats=[...new Set(T.inv.map(x=>DB[x[0]].c))];const ch=el('div','chips');for(const[c,n]of CATS){if(c!=='all'&&!cats.includes(c))continue;const b=el('button',c===tcat?'on':'',n);b.onclick=()=>{tcat=c;TSEL=null;refresh()};ch.append(b)}const bt=el('button',tcat==='bar'?'on':'','물물교환');bt.onclick=()=>{tcat='bar';TSEL=null;refresh()};const bu=el('button',tcat==='used'?'on':'',`중고 특가 (${mkt.used.filter(x=>!x.sold).length})`);bu.onclick=()=>{tcat='used';TSEL=null;refresh()};ch.append(bt,bu);rc.append(ch);
 const sbar=el('div','');sbar.style.cssText='display:flex;gap:4px;align-items:center;margin:4px 0 6px;flex-wrap:wrap';
 const sinp=el('input','');sinp.id='tsearch';sinp.type='text';sinp.placeholder='검색 (이름 · 구경 · 소음기)';sinp.value=tq;
 sinp.style.cssText='flex:1;min-width:130px;padding:4px 6px;background:#14160f;color:var(--ink);border:2px solid #3c4230;font:inherit;outline:none';
 sinp.oninput=()=>{const pos=sinp.selectionStart;tq=sinp.value;refresh();const ni=$('#tsearch');if(ni){ni.focus();try{ni.setSelectionRange(pos,pos)}catch(e){}}};
 const sclr=el('button','','✕');sclr.title='검색 지우기';sclr.onclick=()=>{tq='';refresh()};
 const bfit=el('button',tfit?'on':'','내 총 호환');bfit.onclick=()=>{tfit=!tfit;TSEL=null;refresh()};
 const bcan=el('button',tcan?'on':'','구매 가능만');bcan.onclick=()=>{tcan=!tcan;TSEL=null;refresh()};
 sbar.append(sinp);if(tq)sbar.append(sclr);sbar.append(bfit,bcan);rc.append(sbar);
 const BAR=tcat==='bar',USED=tcat==='used';
 // 공통 항목: {key,k,q,lock,lockTxt,price,stockTxt,ready,act,actLabel,actOK,extra}
 const takeReq=req=>{for(const[rk,rn]of req){let n=rn;const walk=g=>{for(let i=g.items.length-1;i>=0&&n>0;i--){const it=g.items[i].it;if(it.k===rk){if(it.n>n){it.n-=n;n=0}else{n-=it.n||1;g.items.splice(i,1)}}else for(const gg of itemGrids(it))if(n>0)walk(gg)}};walk(S.stash);for(const g of pGrids())if(n>0)walk(g)}};
 let entries;
 if(USED)entries=mkt.used.map((u,i)=>{const d=DB[u.k],out=!!u.sold,durTxt=u.dur!=null?` · 중고 내구 ${u.dur}/${u.maxDur}`:' · 할인 매물';
   return{key:'u'+i,k:u.k,q:1,lock:false,lockTxt:'',out,price:out?'품절':'₽'+fmtK(u.price),stockTxt:u.dur!=null?`${u.dur}%`:'특가',ready:!out,actLabel:out?'품절':`중고 구매 ₽${fmt(u.price)}`,actOK:!out&&S.money>=u.price,
    extra:`<div class="dreq">중고 특가 <b>₽${fmt(u.price)}</b> (정가 ₽${fmt(d.p)})${durTxt} · 정비 키트나 수리로 복구 가능</div>`,sub:`₽${fmt(u.price)}${durTxt}`,
    act:()=>{if(out||S.money<u.price)return;const it=mk(u.k);if(u.dur!=null){it.dur=u.dur;it.maxDur=u.maxDur}if(!addItem(S.stash,it))return toast('창고 공간이 부족합니다');S.money-=u.price;trState('fence').spent+=u.price;u.sold=1;LAST=it;BOUGHT=u.k;SND.buy();save();refresh();toast(`${d.n} 중고 특가 구매`)}}});
 else if(BAR)entries=T.bar.map(([req,k,lv,q],i)=>{const d=DB[k],have=req.every(([rk,rn])=>countItem(rk)>=rn),lock=ll<lv,qq=q||1;
   const reqHtml=req.map(([rk,rn])=>`<span class="qi${countItem(rk)>=rn?'':' miss'}">${imgK(rk,24,16)}${DB[rk].s} ${Math.min(countItem(rk),rn)}/${rn}</span>`).join(' ');
   return{key:'b'+i,k,q:qq,lock,lockTxt:'LL'+lv,price:have?'교환 가능':'재료 부족',ready:have&&!lock,actLabel:'교환',actOK:have&&!lock,extra:`<div class="dreq"><b>필요 재료</b><div>${reqHtml}</div></div>${lock?`<div class="dbad">LL${lv} 필요</div>`:''}`,sub:reqHtml,
    act:()=>{if(!(have&&!lock))return;const cnt=d.st?1:qq,qty=d.st?qq:1,added=[];for(let j=0;j<cnt;j++){const it=mk(k,qty);if(!addItem(S.stash,it)){for(let u=0;u<added.length;u++)S.stash.items.pop();return toast('창고 공간이 부족합니다')}added.push(it)}takeReq(req);LAST=added[0];BOUGHT=k;SND.buy();save();refresh();toast(`${d.n}${qq>1?' ×'+qq:''} 교환 완료`)}}});
 else entries=T.inv.filter(([k])=>tcat==='all'||DB[k].c===tcat).map(([k,lv,mx])=>{const d=DB[k],q=d.st?Math.min(d.st,30):1,cost=Math.round(d.p*q*(1-.03*(ll-1))),uq=qUnlock(id,k),qOK=uq&&qDone(uq.id),lv2=qOK?Math.min(lv,2):lv,stk=stockOf(id,k,mx),lock=ll<lv2;
   return{key:k,k,q,lock,lockTxt:'LL'+lv2,price:stk<=0?'품절':'₽'+fmtK(cost),out:stk<=0,stockTxt:'×'+stk,actLabel:stk>0?`구매 ₽${fmt(cost)}`:'품절',actOK:!lock&&stk>0&&S.money>=cost,
    extra:`<div class="dreq">가격 <b>₽${fmt(cost)}</b> · 재고 ${stk} · 보유 ₽${fmt(S.money)}</div>${lock?`<div class="dbad">LL${lv2} 필요${uq&&!qOK?` · 또는 「${uq.n}」 완료 시 LL2`:''}</div>`:''}`,sub:`₽${fmt(cost)} · 재고 ${stk}`,
    act:()=>{if(lock||stk<=0||S.money<cost)return;const it=mk(k,q);const ok=addItem(S.stash,it);const got=d.st?q-(ok?0:it.n):(ok?1:0);if(!got)return toast('창고 공간이 부족합니다');const paid=d.st?Math.round(cost*got/q):cost;S.money-=paid;ts.spent+=paid;S.stock[id][k]--;LAST=it;BOUGHT=k;SND.buy();save();refresh();toast(`${d.n} 구매`)}}});
 const ord={wpn:0,mag:1,ammo:2,mod:3,armor:4,plate:5,bag:6,case:7,med:8,val:9,sec:10};
 const qlow=tq.trim().toLowerCase();
 if(qlow)entries=entries.filter(en=>{const d=DB[en.k];return(d.n||'').toLowerCase().includes(qlow)||(d.s||'').toLowerCase().includes(qlow)||(d.cal||'').toLowerCase().includes(qlow)||(d.ds||'').toLowerCase().includes(qlow)});
 if(tfit&&!BAR)entries=entries.filter(en=>eqFitsKey(en.k));
 if(tcan)entries=entries.filter(en=>en.actOK);
 entries.sort((a,b)=>(ord[DB[a.k].c]??11)-(ord[DB[b.k].c]??11)||DB[b.k].w*DB[b.k].h-DB[a.k].w*DB[a.k].h);
 if(!entries.length){sc.append(el('div','hint','조건에 맞는 품목이 없습니다. 검색어나 필터를 해제해 보세요.'));return}
 const cs=CS(),COLS=innerWidth<700?Math.max(5,Math.min(10,Math.floor((innerWidth-48)/cs))):10,occ=[],put=[];const free=(x,y,w,h)=>{if(x+w>COLS)return false;for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)if(occ[j]&&occ[j][i])return false;return true};
 for(const en of entries){const d=DB[en.k];let done=false;for(let y=0;!done;y++)for(let x=0;x<COLS&&!done;x++)if(free(x,y,d.w,d.h)){for(let j=y;j<y+d.h;j++){occ[j]=occ[j]||[];for(let ii=x;ii<x+d.w;ii++)occ[j][ii]=1}put.push({en,x,y});done=true}}
 const GH=Math.max(4,occ.length);const gd=el('div','grid tgrid');gd.style.width=COLS*cs+'px';gd.style.height=GH*cs+'px';gd.style.backgroundSize=`${cs}px ${cs}px`;
 const info=el('div','tinfo');const selE=entries.find(e=>e.key===TSEL)||null;
 const showI=en=>{if(!en){info.innerHTML=`<div class="hint">클릭하면 요약, 더블클릭하면 상세 정보와 ${BAR?'교환':'구매'} 창이 열립니다.</div>`;return}const d=DB[en.k];
  info.innerHTML=`<div class="ib">${imgK(en.k,80,44)}</div><div><b>${d.n}${en.q>1?' ×'+en.q:''}</b><br><small>${en.sub}</small>${en.lock?`<br><small style="color:#ff8a7a">${en.lockTxt} 필요</small>`:''}</div>`;
  const r=el('div','tbuy');const b1=el('button','','상세');b1.onclick=()=>itemCard(mk(en.k,en.q),{extra:en.extra,act:en.act,actLabel:en.actLabel,actOK:en.actOK});const b2=el('button',en.actOK?'pri':'',en.actLabel);b2.disabled=!en.actOK;b2.onclick=en.act;r.append(b1,b2);info.append(r)};
 for(const{en,x,y}of put){const d=DB[en.k];const ie=el('div','it tit'+(en.lock?' lock':'')+(en.out?' out':'')+(BAR&&!en.ready&&!en.lock?' miss':'')+(selE===en?' sel':'')+(BOUGHT===en.k?' new':''));
  Object.assign(ie.style,{left:x*cs+'px',top:y*cs+'px',width:d.w*cs+'px',height:d.h*cs+'px',backgroundColor:BG[d.c],backgroundImage:`url(${icon(en.k)}),radial-gradient(ellipse at 50% 30%,rgba(255,255,255,.09),rgba(0,0,0,.28))`});
  if(d.w>1)ie.append(el('span','n',d.s));
  ie.append(el('span','c'+(BAR?(en.ready?' ok':' no'):''),en.lock?en.lockTxt:BAR?(en.ready?'✔':'⇄'):en.price));
  if(en.lock)ie.append(el('span','sk','🔒'));else if(!BAR&&d.w>1)ie.append(el('span','sk',en.stockTxt));else if(BAR&&en.q>1)ie.append(el('span','sk','×'+en.q));
  ie.onclick=ev=>{ev.stopPropagation();if(TSEL===en.key)return;TSEL=en.key;gd.querySelectorAll('.tit.sel').forEach(e=>e.classList.remove('sel'));ie.classList.add('sel');showI(en)};
  ie.ondblclick=ev=>{ev.stopPropagation();TSEL=en.key;showI(en);gd.querySelectorAll('.tit.sel').forEach(e=>e.classList.remove('sel'));ie.classList.add('sel');itemCard(mk(en.k,en.q),{extra:en.extra,act:en.act,actLabel:en.actLabel,actOK:en.actOK})};
  ie.oncontextmenu=ev=>{ev.preventDefault();ie.ondblclick(ev)};gd.append(ie)}
 showI(selE);sc.append(info,gd)}
function trState(id){S.tr=S.tr||{};return S.tr[id]=S.tr[id]||{rep:0,spent:0}}
// PMC 레벨: 레벨 L까지 누적 경험치 XPL(L). 상인 LL2는 레벨 5, LL3은 레벨 10 필요(펜스 제외)
const XPL=L=>300*(L-1)*(L-1),LL_LV=[0,1,5,10];
function pmcLvl(){const x=(S&&S.xp)||0;let L=1;while(L<79&&x>=XPL(L+1))L++;return L}
function llOf(id){const t=trState(id);if(TRD[id]&&TRD[id].norep)return 1+(t.spent>=60000?1:0)+(t.spent>=250000?1:0);const lv=pmcLvl();return 1+(t.rep>=.15&&t.spent>=100000&&lv>=LL_LV[2]?1:0)+(t.rep>=.4&&t.spent>=400000&&lv>=LL_LV[3]?1:0)}
function stockOf(id,k,max){S.stock=S.stock||{};const a=S.stock[id]=S.stock[id]||{};if(a[k]==null)a[k]=max;return a[k]}
function restock(){S.stock={};rollMarket()}
function bestSell(it){const d=DB[it.k];if(d.c==='sec')return null;const base=sellPrice(it);let best=null;
 const mkt=ensureMarket(),hk=mkt.hot&&mkt.hot.k;
 const isHot=(hk==='elec'&&ELEC.has(it.k))||(hk==='armor'&&(d.c==='armor'||d.c==='plate'))||(hk===d.c);
 const hotM=isHot?(mkt.hot.mul+((S.fac&&S.fac.intel>=3)?.10:0)):1;
 for(const id in TRD){const sm=TRD[id].sell;let f=sm[d.c];if(id==='mech'&&ELEC.has(it.k))f=sm.elec;if(f==null)continue;const v=Math.floor(base*f*(1+.04*(llOf(id)-1))*hotM);if(!best||v>best.p)best={p:v,id,n:TRD[id].n,hot:isHot}}return best}
const TRADER=['pm','glock','toz','mp5','ak','m4','mosin','svd','comp','sup','dot','s2','s4','grip','laser','m_pm','m_g17','m_g33','m_mp5','m_mp5x','m_ak','m_ak60','m_m4','m_m4x','m_svd','m_svdx','a918','a919','a919ap','a12','a12s','a545','a545bp','a556','a556ap','a762','a762bs','helm1','helm2','paca','b23','gzhel','slick','bag1','bag2','bag3','band','ai2','ifak','salewa','surg','pills'];
const MAXHP={head:35,thorax:85,stomach:70,larm:60,rarm:60,lleg:65,rleg:65};
const PN={head:'머리',thorax:'흉부',stomach:'복부',larm:'왼팔',rarm:'오른팔',lleg:'왼다리',rleg:'오른다리'};
const PHIT=[['head',.1],['thorax',.26],['stomach',.16],['larm',.1],['rarm',.1],['lleg',.14],['rleg',.14]];

