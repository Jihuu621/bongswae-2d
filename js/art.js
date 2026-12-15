'use strict';
// ---------- 픽셀 아이콘 ----------
const PAL={k:'#15160f',K:'#2b2c22',w:'#ece6cf',W:'#bdb69c',r:'#b8332a',R:'#7a1f1a',o:'#c99a3c',O:'#8a6420',y:'#f0d878',g:'#6f7a48',G:'#444c2c',b:'#5c7a9a',B:'#3a4658',s:'#a4a498',S:'#66665e',n:'#8a6a3c',N:'#4e3820',e:'#5aa040',E:'#2f6a22',c:'#6fd0e0',t:'#b06a3a'};
function outline(c,col){const x=c.getContext('2d'),w=c.width,h=c.height,id=x.getImageData(0,0,w,h),d=id.data,o=new Uint8ClampedArray(d);const[R,G,B]=[parseInt(col.slice(1,3),16),parseInt(col.slice(3,5),16),parseInt(col.slice(5,7),16)];
 for(let y=0;y<h;y++)for(let i=0;i<w;i++){const p=(y*w+i)*4;if(o[p+3]>0)continue;let n=false;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=i+a,Y=y+b;if(X>=0&&Y>=0&&X<w&&Y<h&&o[(Y*w+X)*4+3]>100){n=true;break}}if(n){d[p]=R;d[p+1]=G;d[p+2]=B;d[p+3]=255}}x.putImageData(id,0,0)}
const mkC=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
// ---------- 아이템 도트 (1칸=16×16, 전부 1:1 원본 해상도, 확대 그리기 금지) ----------
// 광원: 왼쪽 위. 톤 5단계 TQ(c)=[하이라이트, 밝음, 기본, 그림자, 어둠]. 외곽선 #0b0c08 1px은 마지막에 outline()이 붙인다.
const TONE={};const TQ=c=>TONE[c]||(TONE[c]=[shade(c,.38),shade(c,.16),c,shade(c,-.3),shade(c,-.55)]);
function PNT(x){const F=(c,a,b,w,h)=>{if(w<=0||h<=0)return;x.fillStyle=c;x.fillRect(a|0,b|0,w|0,h|0)};const px=(i,j,c)=>F(c,i,j,1,1);
 const box=(a,b,w,h,c,o)=>{const t=TQ(c);F(t[2],a,b,w,h);if(h>1)F(t[0],a,b,w,1);if(w>2&&h>2)F(t[1],a,b+1,1,h-2);if(h>2)F(t[3],a,b+h-1,w,1);if(w>2&&h>2)F(t[3],a+w-1,b+1,1,h-2);if(o)F(t[4],a,b+h-1,w,1)};
 const ell=(cx,cy,rx,ry,c,flat)=>{const t=TQ(c);for(let j=Math.floor(cy-ry);j<=Math.ceil(cy+ry);j++)for(let i=Math.floor(cx-rx);i<=Math.ceil(cx+rx);i++){const u=(i+.5-cx)/rx,v=(j+.5-cy)/ry,dd=u*u+v*v;if(dd>1)continue;let k=2;if(!flat){const l=-(u*.62+v*.78);k=l>.6?0:l>.2?1:l<-.6?4:l<-.22?3:2}else k=dd>.7&&v>0?3:2;px(i,j,t[k])}};
 const ln=(x0,y0,x1,y1,c)=>{let dx=Math.abs(x1-x0),dy=-Math.abs(y1-y0),sx=x0<x1?1:-1,sy=y0<y1?1:-1,e=dx+dy;for(;;){px(x0,y0,c);if(x0===x1&&y0===y1)break;const e2=2*e;if(e2>=dy){e+=dy;x0+=sx}if(e2<=dx){e+=dx;y0+=sy}}};
 const poly=(rows,c)=>{const t=TQ(c);rows.forEach(([y,a,b],i)=>{F(t[2],a,y,b-a+1,1);px(a,y,t[1]);px(b,y,t[3])});if(rows.length){const r0=rows[0],r1=rows[rows.length-1];F(t[0],r0[1],r0[0],r0[2]-r0[1]+1,1);F(t[3],r1[1],r1[0],r1[2]-r1[1]+1,1)}};
 const dots=(a,b,w,h,c,st)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++)if((i+j)%(st||2)===0)px(a+i,b+j,c)};
 return{F,px,box,ell,ln,poly,dots}}
const T2=c=>TQ(c)[3];const MET='#3b3e36',BLK='#26281f',POL='#2f312a',WOOD='#8a5630',BAK='#6a3a20',BRS='#c99a3c',STL='#6c7064';
// 총: 앵커 반환 {cy 총열 중심, st 레일 위 y, sx 조준경 x, mx 총구 시작 x, gx 손잡이 x, tx 전술 x, my 탄창 x, mw 탄창 폭}
function drawGun(x,g,W,H,k){const{F,px,box,ln,poly,dots}=PNT(x);
 if(k==='vss'){// VSS 빈토레즈: 목재 스켈레톤 개머리판 + 리시버 + 일체형 소음기 + 10발 탄창
  box(1,7,5,10,WOOD);box(1,7,18,3,WOOD);box(5,14,14,3,WOOD);F('#3a2414',1,7,3,10);F(TQ(WOOD)[4],6,10,12,4);
  box(19,8,20,7,'#2c2e28');F(TQ('#2c2e28')[0],20,8,18,1);F(TQ('#2c2e28')[4],25,10,7,2);box(22,6,12,2,BLK);
  box(39,7,24,6,'#242620');F(TQ('#242620')[0],40,7,22,1);for(let i=42;i<61;i+=4)px(i,9,'#3a3c34');px(62,9,'#0b0c08');px(62,10,'#0b0c08');
  box(39,13,9,2,'#4a3228');F(TQ(MET)[4],24,15,1,3);F(TQ(MET)[4],24,17,5,1);
  for(let j=15;j<27;j++){const o=Math.floor((j-15)*(j-15)/55);box(30+o,j,5,1,'#4a3228')}
  return{cy:10,st:6,sx:25,mx:60,gx:42,tx:46,my:30,mw:5}}
 if(k==='mp7'){// HK MP7A1: 텔레스코핑 와이어 스톡 + 각진 폴리머 바디 + 상단 피카티니 레일 + 접이식 전방 그립 + 돌출 탄창
  box(1,7,3,8,BLK);F(MET,4,8,8,1);F(MET,4,13,8,1);
  box(10,6,26,8,'#2c302c');F(TQ('#2c302c')[0],11,6,24,1);F('#1a1c1a',11,13,24,1);
  for(let i=11;i<35;i+=2)px(i,5,BLK);F('#161816',19,8,6,2);px(26,9,'#6c7068');
  box(36,9,6,3,STL);box(42,8,4,4,BLK);px(45,9,'#0b0c08');
  // 그립 내장형 긴 탄창 + 각진 트리거가드 + 전방 접이식 수직 그립
  box(17,14,5,14,'#242724');F('#3c403c',18,15,1,12);F(BRS,18,27,3,1);
  F('#181a18',22,14,1,4);F('#181a18',22,17,6,1);F('#181a18',27,14,1,3);
  box(30,14,4,9,'#222522');F('#3a3e3a',31,15,1,7);
  return{cy:10,st:5,sx:18,mx:42,gx:32,tx:36,my:18,mw:5}}
 if(k==='sks'){// OP-SKS: 목재 카빈 스톡 + 긴 강철 총열 + 20발 폴리머 탄창
  poly([[6,1,15],[7,1,16],[8,1,18],[9,1,19],[10,1,20],[11,1,19],[12,1,15]],WOOD);F('#3a2414',1,6,2,7);ln(4,8,15,8,TQ(WOOD)[1]);
  box(19,6,36,5,WOOD);F(TQ(WOOD)[0],20,6,34,1);box(26,4,15,4,MET);F(TQ(MET)[4],31,5,6,2);
  box(41,5,36,2,STL);box(74,4,4,4,BLK);px(72,3,BLK);F(TQ(MET)[4],25,11,1,3);F(TQ(MET)[4],25,13,5,1);
  for(let j=11;j<16;j++){box(32+(j-11>>1),j,6,1,'#2c2e28')}
  return{cy:6,st:3,sx:30,mx:72,gx:50,tx:56,my:32,mw:6}}
 if(k==='vector'){// KRISS Vector: 스켈레톤 접이식 스톡 + 사막색 상부 레일 + 수직 Super V 리코일 하우징 + 경사 글록 탄창
  box(1,7,3,8,BLK);F('#2c2e28',4,8,8,2);F('#2c2e28',4,13,8,2);ln(5,13,11,9,'#181a16');
  const TAN='#968868';
  box(12,6,26,6,TAN);F(TQ(TAN)[0],13,6,24,1);for(let i=13;i<37;i+=2)px(i,5,BLK);F('#1a1c18',22,8,6,2);px(18,8,'#5a5e54');
  // KRISS 시그니처 하향 Super V 리코일 블록 + 배럴 슈라우드
  box(25,12,12,9,'#262824');F('#3e423c',26,12,10,1);F('#141614',27,15,8,2);F('#141614',26,20,10,1);
  box(38,13,5,3,STL);box(42,12,3,4,BLK);px(44,13,'#0b0c08');
  poly([[12,14,18],[13,14,18],[14,15,19],[15,15,19],[16,16,20],[17,16,20],[18,17,20]],'#222420');
  F('#181a18',20,12,1,4);F('#181a18',20,15,5,1);
  for(let j=21;j<30;j++){box(28-((j-21)>>1),j,5,1,'#242622')}px(26,29,'#4a4e46');
  return{cy:14,st:5,sx:20,mx:42,gx:32,tx:36,my:27,mw:5}}
 if(k==='mk47'){// CMMG Mk47 뮤턴트: M4 어퍼 + 긴 M-LOK 핸드가드 + 7.62 곡선 탄창
  const a=drawGun(x,'m4',W,H,'m4');x.clearRect(33,16,12,16);
  box(44,7,20,6,'#242620');for(let i=0;i<5;i++)F('#141612',46+i*4,9,2,2);
  for(let j=16;j<30;j++){const o=Math.floor((j-16)*(j-16)/34);box(34+o,j,6,1,'#32342c')}
  return a}
 if(k==='sr25'){// Knight SR-25: 대형 DMR 리시버 + 긴 프리플로트 핸드가드 + 직선 20발 탄창
  const a=drawGun(x,'m4',W,H,'m4');x.clearRect(33,16,12,16);
  box(44,7,22,6,'#2a2c24');for(let i=0;i<6;i++)px(46+i*3,9,'#141612');box(66,9,10,2,STL);box(75,8,4,4,BLK);
  box(34,16,6,11,'#2c2e28');F(TQ('#2c2e28')[4],35,20,4,1);F(TQ('#2c2e28')[4],35,24,4,1);
  return a}
 if(k==='p90'){// FN P90: 인체공학적 썸홀 불펍 실루엣 + 상단 반투명 50발 수평 탄창 + 레일 브릿지
  const B_='#2c302c';
  poly([[8,2,42],[9,2,43],[10,2,43],[11,2,42],[12,2,41],[13,2,40],[14,2,39],[15,2,38],[16,3,37],[17,4,36],[18,5,34],[19,6,32]],B_);
  F('#181a18',2,8,2,10);F(TQ(B_)[0],4,8,36,1);
  // 썸홀 & 트리거 컷아웃 (실제 투과)
  x.clearRect(9,12,8,5);x.clearRect(22,12,7,5);
  F('#161816',8,12,1,5);F('#161816',17,12,1,5);F('#161816',21,12,1,5);F('#161816',29,12,1,5);
  // 상단 반투명 수평 50발 탄창 + 내부 황동 탄약
  box(6,6,28,3,'#5c584a');F('#7a7462',7,6,26,1);for(let i=8;i<32;i+=2)px(i,7,BRS);
  // 상단 조준경 브릿지 + 배럴
  box(34,4,7,4,'#222422');F('#424642',35,4,5,1);x.clearRect(36,6,3,2);
  box(42,9,4,3,STL);px(45,10,'#0b0c08');
  return{cy:11,st:4,sx:34,mx:42,gx:28,tx:36,my:16,mw:6}}
 if(k==='fn57'){// FN Five-seveN: 각진 폴리머 슬라이드 + 탄색 프레임
  box(4,4,23,5,'#2a2c28');for(let i=0;i<4;i++)F('#1a1c18',6+i*2,5,1,3);px(26,6,'#0b0c08');px(25,3,'#8bc34a');px(6,3,'#8bc34a');
  box(5,9,20,2,'#6e644c');F(TQ('#6e644c')[4],13,11,1,3);F(TQ('#6e644c')[4],13,13,5,1);F(TQ('#6e644c')[4],17,11,1,2);
  poly([[9,5,10],[10,5,10],[11,4,10],[12,4,9],[13,4,9],[14,4,9],[15,4,9]],'#6e644c');dots(5,11,3,4,TQ('#6e644c')[3],2);
  return{cy:6,st:3,sx:12,mx:26,gx:20,tx:21,my:5,mw:4}}
 if(k==='dvl'){// DVL-10 우르바나: 올리브 택티컬 섀시 + 일체형 굵은 소음기 총열
  box(1,7,5,10,'#364232');F('#1a1c18',1,7,2,10);box(6,8,14,3,'#364232');box(6,13,14,2,'#26281f');
  box(20,7,22,6,'#364232');F(TQ('#364232')[0],21,7,20,1);box(24,5,14,2,BLK);
  box(42,6,36,5,'#242620');F(TQ('#242620')[0],43,6,34,1);for(let i=46;i<75;i+=5)px(i,8,'#3a3c34');px(77,8,'#0b0c08');
  poly([[13,22,26],[14,22,26],[15,23,27],[16,23,27],[17,24,27]],BLK);box(31,13,6,6,'#2c2e28');
  return{cy:8,st:5,sx:28,mx:74,gx:50,tx:56,my:31,mw:6}}
 if(k==='hk416'){// HK416A5: 두꺼운 상부 리시버 + 쿼드레일 핸드가드
  const a=drawGun(x,'m4',W,H,'m4');box(44,6,18,7,'#32342c');for(let i=45;i<61;i+=2)px(i,5,BLK);for(let i=46;i<60;i+=3)F('#1a1c18',i,8,2,3);return a}
 if(k==='asval'){// AS VAL: 접이식 스틸 와이어 스톡 + 일체형 소음기 + 20발 탄창
  const a=drawGun(x,'ak',W,H,'vss');x.clearRect(0,6,19,13);
  box(1,8,3,8,BLK);F(MET,4,9,15,2);F(MET,4,13,15,2);ln(5,13,18,9,BLK);return a}
 if(k==='scarh'){// FN SCAR-H: 시그니처 UGG 부츠 스톡 + FDE 모놀리식 어퍼 + 방열 슬롯 + 장전 손잡이 + 직선 7.62 탄창
  const TAN='#b09c72',T2_='#8e7c58';
  // 시그니처 UGG 부츠 접이식 스톡 (볼패드 + 고무 버트패드 + 힌지)
  poly([[6,1,15],[7,1,16],[8,1,19],[9,1,19],[10,1,19],[11,1,19],[12,1,15],[13,1,13],[14,1,11]],TAN);
  F('#222420',1,6,2,9);F(TQ(TAN)[0],4,6,11,1);F(T2_,15,8,4,4);
  // 모놀리식 FDE 상부 리시버 + 풀 피카티니 레일 + 방열구 + 장전 손잡이
  box(19,6,42,6,TAN);F(TQ(TAN)[0],20,6,40,1);for(let i=20;i<60;i+=2)px(i,5,BLK);
  box(19,12,24,3,T2_);F('#1a1c18',28,8,7,2);F('#242622',37,9,3,2);
  for(let i=44;i<59;i+=3)F('#3a3222',i,8,2,2);
  // 전면 접이식 가늠쇠 + 총열 + 3프롱 소염기
  F(BLK,58,3,2,4);box(61,8,12,2,STL);box(73,7,6,4,BLK);px(78,8,'#0b0c08');
  poly([[15,22,26],[16,22,26],[17,23,27],[18,23,27],[19,24,28],[20,24,28],[21,25,28]],'#242622');
  F('#181a18',27,15,1,3);F('#181a18',27,17,5,1);
  box(34,15,7,13,'#9e8c66');F('#6e6042',35,19,5,1);F('#6e6042',35,23,5,1);F('#4c422c',34,27,7,1);
  return{cy:9,st:5,sx:28,mx:66,gx:50,tx:56,my:34,mw:6}}
 if(k==='mp155'){// MP-155 울티마: 블랙 택티컬 섀시 + 디지털 상단 모듈
  const a=drawGun(x,'shotgun',W,H,'toz');box(1,6,17,6,BLK);box(36,6,16,5,'#2a2c26');F('#4fa0c0',26,4,6,2);return a}
 if(k==='akm'){// AKM: 진한 목재 + 사선 머즐 브레이크 + 7.62 스틸 탄창
  const a=drawGun(x,'ak',W,H,'ak');for(let j=15;j<30;j++){const o=Math.floor((j-15)*(j-15)/26);box(37+o,j,6,1,'#4a3624')}return a}
 if(k==='ump45'){// HK UMP45: 접이식 솔리드 스톡 + 각진 폴리머 리시버 + 배출구 + 긴 직선 .45 탄창
  box(1,7,4,8,BLK);F('#2c2e2a',4,8,8,2);F('#2c2e2a',4,12,8,2);ln(5,12,11,8,'#181a16');
  box(11,6,27,8,'#282a26');F('#42463e',12,6,25,1);F('#161814',12,13,25,1);
  for(let i=12;i<37;i+=2)px(i,5,BLK);F('#141614',20,8,6,2);F('#3e423a',29,8,6,2);
  box(38,8,6,3,STL);F(BLK,37,4,2,3);
  poly([[14,14,18],[15,14,18],[16,15,19],[17,15,19],[18,16,20],[19,16,20]],'#20221e');
  F('#161814',20,14,1,3);F('#161814',20,16,5,1);
  box(25,14,5,15,'#2c2f2a');F('#424640',26,15,1,13);F('#181a16',26,20,3,1);F('#181a16',26,24,3,1);
  return{cy:9,st:5,sx:18,mx:42,gx:32,tx:36,my:25,mw:5}}
 if(k==='m1a'){// Springfield M1A: 호두나무/폴리머 라이플 스톡 + 노출 강철 리시버 & 가스 실린더 + 20발 탄창 + 소염기
  const W_='#6e5438';
  poly([[7,1,16],[8,1,17],[9,1,19],[10,1,21],[11,1,21],[12,1,19],[13,1,15]],W_);F('#22201c',1,7,2,7);ln(4,9,15,9,TQ(W_)[0]);
  box(18,7,38,5,W_);F(TQ(W_)[0],19,7,36,1);F('#3a3228',38,6,16,2);
  box(24,4,15,4,MET);F('#1c1e1a',29,5,6,2);px(36,6,'#9ea29a');
  box(39,5,37,2,STL);box(52,8,16,2,MET);F(BLK,72,3,2,3);box(74,4,5,4,BLK);
  F('#181a18',24,12,1,3);F('#181a18',24,14,5,1);
  box(31,12,6,11,'#2c2e2a');F('#444842',32,13,1,9);F('#1a1c18',32,18,4,1);
  return{cy:6,st:3,sx:28,mx:72,gx:48,tx:54,my:31,mw:6}}
 if(k==='deagle'){// 데저트 이글 .45: 굵은 은색 슬라이드 + 검은 그립
  box(3,3,26,6,'#9ea4a8');F('#cfd4d8',4,3,24,1);F('#5c6268',14,4,6,2);px(28,5,'#0b0c08');
  box(5,9,20,2,'#7c8288');poly([[9,5,11],[10,5,11],[11,4,10],[12,4,10],[13,4,9],[14,4,9],[15,4,9]],BLK);
  return{cy:6,st:2,sx:12,mx:28,gx:20,tx:21,my:5,mw:4}}
 if(k==='rsass'){// Remington R11 RSASS: 탄색 프리시전 스톡 + 긴 레일 + 20발 직선 탄창
  const a=drawGun(x,'m4',W,H,'sr25');box(1,7,14,8,'#8a7e64');F('#26281f',1,7,2,8);box(44,6,22,7,'#8a7e64');for(let i=46;i<64;i+=3)F('#26281f',i,8,2,3);return a}
 if(k==='mpx'){// SIG MPX: 컴팩트 모던 9mm AR 스타일 SMG
  const a=drawGun(x,'smg',W,H,'mp5');box(10,6,26,7,'#2c2e28');for(let i=12;i<34;i+=2)px(i,5,BLK);return a}
 if(k==='ak103'){// AK-103: 올블랙 폴리머 현대화 AK + 7.62 흑색 곡선 탄창
  const a=drawGun(x,'ak',W,H,'ak74m');x.clearRect(36,15,16,17);
  for(let j=15;j<30;j++){const o=Math.floor((j-15)*(j-15)/26);box(37+o,j,6,1,'#262824')}
  for(let j=18;j<28;j+=3){const o=Math.floor((j-15)*(j-15)/26);F('#3e423c',38+o,j,3,1)}return a}
 if(k==='kedr'){// PP-91 케드르: 프레스 강철 바디 + 상단 접이식 와이어 스톡 + 후드 가늠쇠 + 리브 직선 탄창
  box(10,7,22,8,'#3a3e38');F('#565c52',11,7,20,1);F('#1c1e1a',11,14,20,1);F('#181a16',20,9,6,2);
  // 상단 접이식 스톡 바 + 버트플레이트
  F('#52564e',10,5,19,2);F('#222420',28,4,3,3);F(BLK,30,5,2,2);
  box(32,9,6,3,STL);px(37,10,'#0b0c08');
  poly([[15,13,17],[16,13,17],[17,14,18],[18,14,18],[19,15,19],[20,15,19]],BAK);
  F('#181a16',19,15,1,3);F('#181a16',19,17,5,1);
  box(24,15,5,14,'#2c2e2a');F('#424640',25,16,1,12);F('#1a1c18',25,21,3,1);F('#1a1c18',25,25,3,1);
  return{cy:10,st:6,sx:18,mx:36,gx:28,tx:30,my:24,mw:5}}
 if(k==='mdr556'||k==='mdr762'){// Desert Tech MDR 불펍 소총 (5.56 FDE 탄색 / 7.62 매트 블랙)
  const C_=k==='mdr556'?'#a4926c':'#2c302c',D_=k==='mdr556'?'#7c6c4e':'#1e201e';
  poly([[7,2,55],[8,2,56],[9,2,56],[10,2,56],[11,2,56],[12,2,55],[13,2,52],[14,2,46]],C_);
  F('#1c1e1a',2,7,3,8);F(TQ(C_)[0],5,7,50,1);for(let i=12;i<54;i+=2)px(i,6,BLK);
  // 전방 배출구 + M-LOK 핸드가드 방열 슬롯 + 매그웰
  F('#161816',24,9,7,2);for(let i=38;i<53;i+=4)F(D_,i,9,2,3);
  box(56,9,7,2,STL);box(60,8,4,4,BLK);px(63,9,'#0b0c08');
  poly([[14,29,33],[15,29,33],[16,30,34],[17,30,34],[18,31,34],[19,31,34],[20,32,34]],'#20221e');
  F('#161816',34,14,1,3);F('#161816',34,16,5,1);
  box(11,15,7,13,'#2a2d28');F('#424640',12,16,1,11);F('#181a16',12,21,5,1);F('#181a16',12,25,5,1);
  return{cy:10,st:6,sx:26,mx:58,gx:42,tx:48,my:12,mw:6}}
 if(k==='m700'){// Remington M700: 흑색 택티컬 스톡 + 긴 플루티드 총열
  poly([[6,1,14],[7,1,15],[8,1,17],[9,1,19],[10,1,19],[11,1,17],[12,1,14]],'#2c2e28');F('#181a16',1,6,2,7);
  box(15,7,40,4,'#2c2e28');box(27,5,14,4,MET);box(41,6,37,2,STL);box(75,5,4,4,BLK);box(33,11,5,4,'#26281f');
  return{cy:6,st:4,sx:30,mx:74,gx:50,tx:56,my:33,mw:5}}
 if(k==='g18c'){// 글록 18C: 슬라이드 상단 포트 + 자동 조정간
  const a=drawGun(x,'pistol',W,H,'glock');px(22,4,'#0b0c08');px(24,4,'#0b0c08');px(7,6,'#c0392b');return a}
 if(k==='fal'){// DS Arms SA-58 FAL: 긴 7.62 전투소총 + 삼각 핸드가드 + 직선 20발 탄창
  const a=drawGun(x,'m4',W,H,'sr25');box(1,8,16,7,BLK);box(42,7,20,6,'#2a2c26');box(62,9,14,2,STL);return a}
 if(k==='mp9'){// B&T MP9-N: 초소형 각진 흑색 SMG + 접이식 와이어 스톡 + 수직 전방 그립
  F(MET,2,9,9,1);F(MET,2,13,9,1);box(1,8,3,6,BLK);box(10,6,24,7,'#26281f');for(let i=12;i<32;i+=2)px(i,5,BLK);
  box(34,8,6,2,STL);box(17,13,5,15,'#2e302a');box(27,13,4,7,BLK);return{cy:9,st:5,sx:18,mx:38,gx:28,tx:32,my:17,mw:5}}
 if(k==='t5000'){// Orsis T-5000M: 회색 스켈레톤 섀시 + 머즐 브레이크 + 긴 플루티드 총열
  box(1,7,5,9,'#5c605a');F('#1a1c18',1,7,2,9);F('#5c605a',6,8,12,2);F('#5c605a',6,13,12,2);
  box(18,7,24,6,'#5c605a');box(24,5,14,2,BLK);box(42,7,32,3,STL);box(73,6,5,5,BLK);box(31,13,6,6,'#26281f');
  return{cy:8,st:5,sx:28,mx:73,gx:50,tx:56,my:31,mw:6}}
 if(k==='tt'){// TT-33 토카레프: 슬림 강철 슬라이드 + 검은 별 그립
  const a=drawGun(x,'pistol',W,H,'pm');box(5,4,22,4,'#42464a');poly([[9,5,10],[10,5,10],[11,4,9],[12,4,9],[13,4,9],[14,4,9],[15,4,9]],'#242620');return a}
 if(k==='aug'){// Steyr AUG A3: 올리브 불펍 바디 + 상단 레일 + 반투명 후방 탄창
  box(2,7,46,8,'#4f5e3e');F(TQ('#4f5e3e')[0],3,7,44,1);box(18,5,24,2,BLK);box(48,9,13,2,STL);box(58,8,4,4,BLK);
  poly([[15,24,28],[16,24,28],[17,25,29],[18,25,29],[19,26,29]],'#4f5e3e');box(11,15,6,13,'#8c8468');
  return{cy:10,st:5,sx:24,mx:58,gx:40,tx:44,my:11,mw:6}}
 if(k==='g36'){// HK G36: 긴 상단 캐리핸들 + 구멍 뚫린 핸드가드 + 스켈레톤 스톡
  const a=drawGun(x,'m4',W,H,'m4');box(1,7,17,7,BLK);F('#1a1c18',4,9,10,3);box(22,3,24,3,BLK);F('#1a1c18',25,4,18,1);return a}
 if(k==='ppsh'){// PPSh-41: 목재 스톡 + 타공 강철 총열 덮개 + 71발 원형 드럼
  poly([[8,1,20],[9,1,20],[10,1,20],[11,2,20],[12,3,20],[13,5,20]],WOOD);
  box(20,7,36,6,'#3a3e38');for(let i=28;i<54;i+=4)F('#141612',i,9,2,2);
  box(28,13,12,13,'#2c2e28');F('#3e423a',30,15,8,9);return{cy:10,st:7,sx:24,mx:54,gx:40,tx:44,my:28,mw:12}}
 if(k==='m870'){// Remington M870: 흑색 택티컬 펌프액션 산탄총
  const a=drawGun(x,'shotgun',W,H,'toz');box(1,6,16,6,'#2a2c26');box(36,7,14,4,'#26281f');return a}
 if(k==='ak12'){// AK-12: 레일 상부 리시버 + 조절식 블랙 스톡 + 현대식 핸드가드
  const a=drawGun(x,'ak',W,H,'ak103');for(let i=20;i<58;i+=2)px(i,7,BLK);box(1,8,14,7,'#26281f');return a}
 if(k==='scarl'){// FN SCAR-L 5.56: FDE 사막색 + 곡선 5.56 탄창
  const a=drawGun(x,'m4',W,H,'scarh');x.clearRect(33,15,11,15);for(let j=15;j<28;j++){const o=Math.floor((j-15)*(j-15)/52);box(34+o,j,6,1,'#9e8c66')}return a}
 if(k==='rd704'){// RD-704: 짧은 M-LOK 택티컬 7.62 AK 카빈
  const a=drawGun(x,'ak',W,H,'ak103');box(44,7,14,7,'#32342c');for(let i=46;i<57;i+=3)F('#141612',i,9,2,2);return a}
 if(k==='m9a3'){// Beretta M9A3: 탄색 슬라이드 & 프레임 전술 권총
  const a=drawGun(x,'pistol',W,H,'p226');box(5,4,22,5,'#8e7e5e');box(6,9,19,2,'#7c6e50');return a}
 if(k==='tx15'){// Lone Star TX-15: 정밀 긴 핸드가드 + 은색 플루티드 총열
  const a=drawGun(x,'m4',W,H,'m4');box(44,7,20,6,'#242620');box(64,9,12,2,'#9ea4a8');return a}
 if(k==='stm9'){// STM-9: 9mm 슬림 AR 카빈 + 직선 글록 탄창
  const a=drawGun(x,'m4',W,H,'m4');x.clearRect(33,16,12,16);box(35,16,4,13,'#26281f');return a}
 if(k==='ak74m'){// AK-74M: 현대화 올블랙 폴리머 스톡·핸드가드·그립·탄창 AK-74
  const a=drawGun(x,'ak',W,H,'ak');
  x.clearRect(0,8,19,10);poly([[9,1,19],[10,1,19],[11,1,19],[12,1,19],[13,2,19],[14,3,19],[15,4,19],[16,6,19]],'#242724');F('#161816',1,9,2,7);ln(4,11,17,11,'#3e423e');
  x.clearRect(46,5,17,11);box(46,9,14,6,'#242724');for(let i=0;i<4;i++)F('#161816',48+i*3,11,1,2);box(46,6,17,3,'#2a2d2a');F('#424642',46,6,17,1);
  poly([[15,25,29],[16,25,29],[17,25,29],[18,26,30],[19,26,30],[20,27,30],[21,27,31],[22,28,31]],'#222422');
  x.clearRect(36,15,16,16);for(let j=15;j<30;j++){const o=Math.floor((j-15)*(j-15)/32);box(37+o,j,6,1,'#282b28')}return a}
 if(k==='m45a1'){// Colt M45A1: FDE 탄색 슬라이드 + 1911 그립
  const a=drawGun(x,'pistol',W,H,'p226');box(5,4,22,5,'#a6926c');F('#3a3226',5,11,4,4);return a}
 if(k==='pkm'){// PKM 7.62R 경기관총: 목재 썸홀 스톡 + 대형 리시버 + 100발 녹색 탄약통 + 양각대
  const a=drawGun(x,'ak',W,H,'rpk');box(34,15,12,13,'#4a5436');F('#343c26',36,18,8,7);box(60,9,24,3,STL);return a}
 if(k==='rfb'){// Kel-Tec RFB: 올리브/흑색 불펍 7.62 소총 + 리브 핸드가드 + 레일
  const a=drawGun(x,'m4',W,H,'mdr762');
  poly([[7,2,53],[8,2,54],[9,2,54],[10,2,54],[11,2,54],[12,2,53],[13,2,50],[14,2,44]],'#3c4636');
  F('#1c1e1a',2,7,3,8);F('#5a6852',5,7,48,1);for(let i=12;i<52;i+=2)px(i,6,BLK);
  for(let i=36;i<50;i+=4)F('#242c20',i,9,2,3);return a}
 if(k==='sr2m'){// SR-2M 베레스크: 러시안 9x21 SMG + 상단 접이식 스톡 + 각진 전방 그립
  box(10,6,26,8,'#2e322e');F('#4a504a',11,6,24,1);F('#181a18',19,8,6,2);
  F('#4c524a',10,4,18,2);F(BLK,27,4,3,3);box(36,8,6,3,STL);
  box(17,14,5,14,'#262926');F('#3e423e',18,15,1,12);
  poly([[14,28,32],[15,28,32],[16,29,33],[17,29,33],[18,30,33],[19,30,33]],'#222422');return{cy:9,st:5,sx:18,mx:40,gx:29,tx:34,my:17,mw:5}}
 if(k==='pl15'){// PL-15 레베데프: 날렵한 현대식 흑색 권총
  const a=drawGun(x,'pistol',W,H,'p226');box(4,4,24,4,'#26282a');return a}
 if(k==='ak101'||k==='ak104'){// AK-101 / AK-104: 현대화 폴리머 AK
  const a=drawGun(x,'ak',W,H,'ak74m');if(k==='ak104'){x.clearRect(66,4,14,10);box(60,9,6,3,BLK)}return a}
 if(k==='sa58_osw'){// SA-58 OSW: 단축형 전술 FAL (접이식 파라 스톡 + 방열 핸드가드 + 직선 7.62 탄창)
  const a=drawGun(x,'m4',W,H,'sr25');x.clearRect(0,6,18,11);x.clearRect(64,4,16,12);
  box(1,8,3,7,BLK);F(MET,4,9,14,1);F(MET,4,13,14,1);ln(5,13,17,9,BLK);
  box(44,7,18,6,'#2a2e28');for(let i=46;i<60;i+=3)F('#161814',i,9,2,2);box(62,8,5,4,BLK);return a}
 if(k==='mp153'){// MP-153: 긴 튜브 반자동 산탄총
  const a=drawGun(x,'shotgun',W,H,'toz');box(33,8,28,2,MET);return a}
 if(k==='usp45'){// HK USP .45: 각진 검은 슬라이드 + 굵은 트리거가드
  const a=drawGun(x,'pistol',W,H,'p226');box(4,4,23,5,'#2a2c28');F('#5c6268',6,5,5,2);return a}
 if(k==='ak105'){// AK-105: 단축 5.45 폴리머 AK
  const a=drawGun(x,'ak',W,H,'ak104');return a}
 if(k==='sopmod'){// M4A1 SOPMOD II: FDE 탄색 스톡 & 레일 커버
  const a=drawGun(x,'m4',W,H,'m4');box(1,8,13,7,'#8e7e5e');box(44,7,18,6,'#8e7e5e');return a}
 if(k==='vpo209'){// VPO-209: 밝은 자작나무 목재 민간 AK
  const a=drawGun(x,'ak',W,H,'akm');box(46,6,14,8,'#a87442');return a}
 if(k==='pb'){// PB 일체형 소음 권총: 굵은 일체형 소음기 총열
  const a=drawGun(x,'pistol',W,H,'pm');box(16,4,14,5,'#242620');return a}
 if(k==='vpo215'){// VPO-215 고르노스타이: 자작나무 목재 볼트액션 + 볼트 손잡이 + 4발 탄창
  const a=drawGun(x,'svd',W,H,'m700');poly([[6,1,14],[7,1,15],[8,1,17],[9,1,19],[10,1,19],[11,1,17],[12,1,14]],WOOD);F('#241c14',1,6,2,7);
  box(15,7,38,4,WOOD);F(TQ(WOOD)[0],16,7,36,1);ln(33,9,35,12,BLK);F(MET,35,12,2,2);return a}
 if(k==='spear'){// SIG MCX SPEAR: FDE 탄색 차세대 전투소총 (접이식 스켈레톤 스톡 + M-LOK 슬롯 + 탄색 20발 탄창)
  const a=drawGun(x,'m4',W,H,'sr25'),TAN='#a89268',T2_='#867450';
  x.clearRect(0,6,19,11);box(1,7,4,9,T2_);F('#1c1e1a',1,7,2,9);F(T2_,5,8,14,2);F(T2_,5,13,14,2);ln(6,13,18,9,BLK);
  box(20,6,24,6,TAN);F(TQ(TAN)[0],21,6,22,1);for(let i=21;i<43;i+=2)px(i,5,BLK);F('#242620',30,8,6,2);
  box(44,7,22,6,TAN);F(TQ(TAN)[0],45,7,20,1);for(let i=45;i<65;i+=2)px(i,6,BLK);for(let i=46;i<64;i+=4)F('#3a3222',i,9,2,2);
  box(34,16,6,11,'#8e7a56');F('#5c4e36',35,20,4,1);F('#5c4e36',35,24,4,1);return a}
 if(k==='sag545'){// SAG AK-545: 모던 알루미늄 레일 AK 카빈
  const a=drawGun(x,'ak',W,H,'ak12');box(44,7,18,6,'#5c605a');return a}
 if(k==='mp443'){// MP-443 그라치: 각진 러시안 군용 권총
  const a=drawGun(x,'pistol',W,H,'p226');box(5,4,21,5,'#343832');return a}
 if(k==='saiga9'){// 사이가-9: 긴 총열 9mm 민수용 AK 카빈
  const a=drawGun(x,'smg',W,H,'pp19');box(41,9,10,2,STL);return a}
 if(k==='aks74'||k==='akms'){// AKS-74 / AKMS: 삼각 와이어 접이식 스톡 AK
  const a=drawGun(x,'ak',W,H,k==='akms'?'akm':'ak');x.clearRect(0,7,18,12);box(1,8,3,8,MET);F(MET,4,9,14,1);F(MET,4,14,14,1);ln(4,14,17,9,BLK);return a}
 if(k==='mp133t'){// MP-133 택티컬: 올블랙 펌프 산탄총
  const a=drawGun(x,'shotgun',W,H,'toz');box(1,6,17,6,'#26281f');box(37,7,13,4,'#26281f');return a}
 if(k==='apb'){// APB 소음 자동권총: APS + 긴 원통 소음기
  const a=drawGun(x,'pistol',W,H,'aps');box(22,4,10,4,'#242620');return a}
 if(k==='m1a_ebr'){// M1A SAGE EBR: 건메탈 알루미늄 섀시 + 텔레스코핑 더블로드 스톡 + 방열 쿼드레일 + 20발 탄창
  const a=drawGun(x,'m4',W,H,'sr25'),C_='#484e54';
  x.clearRect(0,6,19,11);box(1,7,4,9,'#26282a');F('#7a8086',5,9,14,1);F('#7a8086',5,13,14,1);box(7,7,7,3,'#32363a');
  box(20,6,24,6,C_);F('#6c747c',21,6,22,1);for(let i=21;i<43;i+=2)px(i,5,BLK);F('#1a1c1e',30,8,6,2);
  box(44,7,22,6,C_);for(let i=46;i<64;i+=3)F('#22262a',i,9,2,2);return a}
 if(k==='g28'){// HK G28: FDE 탄색 정밀 DMR (조절식 저격 스톡 + 쿼드레일 커버 + 반투명 20발 탄창)
  const a=drawGun(x,'m4',W,H,'sr25'),TAN='#a49068',T2_='#847250';
  x.clearRect(0,6,19,11);box(1,7,14,9,T2_);F('#1c1e1a',1,7,2,9);box(5,5,8,2,TAN);x.clearRect(5,12,7,3);box(14,10,6,3,MET);
  box(20,6,24,6,TAN);F(TQ(TAN)[0],21,6,22,1);for(let i=21;i<43;i+=2)px(i,5,BLK);F('#242620',30,8,6,2);
  box(44,7,22,6,TAN);for(let i=45;i<65;i+=2)px(i,6,BLK);for(let i=46;i<63;i+=4)F('#3a362a',i,9,3,2);
  box(34,16,6,11,'#6a624c');F('#c99a3c',35,18,4,2);F('#c99a3c',35,22,4,2);return a}
 if(k==='ak102'){// AK-102: 단축 5.56 폴리머 AK
  const a=drawGun(x,'ak',W,H,'ak104');return a}
 if(k==='kedrb'){// 케드르-B: 리브 일체형 원통 소음기 부착 케드르
  const a=drawGun(x,'smg',W,H,'kedr');box(32,7,13,6,'#242724');F('#3e423e',33,7,11,1);for(let i=35;i<43;i+=3)F('#161816',i,8,1,4);px(44,9,'#0b0c08');return a}
 if(k==='m1911'){// Colt M1911A1: 클래식 강철 슬라이드 + 목재 그립
  const a=drawGun(x,'pistol',W,H,'p226');box(5,4,22,5,'#4a4e52');F(WOOD,5,11,4,4);return a}
 if(k==='rpk74'){// RPK-74M: 올블랙 폴리머 경기관총 + 양각대
  const a=drawGun(x,'ak',W,H,'rpk');box(1,9,18,7,'#26281f');box(46,9,14,6,'#26281f');return a}
 if(k==='mp5k'){// HK MP5K-N: 스톡 없는 초소형 MP5
  const a=drawGun(x,'smg',W,H,'mp5');x.clearRect(0,6,10,12);return a}
 if(k==='pp9'){// PP-9 클린: 진회색 강철 초소형 SMG
  const a=drawGun(x,'smg',W,H,'kedr');box(10,7,22,8,'#484e52');F('#6a7278',11,7,20,1);F('#1a1c1e',20,9,6,2);return a}
 if(k==='sr1mp'){// SR-1MP 규르자: 두꺼운 흑색 전술 권총
  const a=drawGun(x,'pistol',W,H,'p226');box(4,4,23,5,'#26281f');return a}
 if(k==='akmn'){// AKMN: 진한 적갈색 목재 + 측면 마운트 AKM
  const a=drawGun(x,'ak',W,H,'akm');box(22,10,12,2,'#1c1e18');return a}
 if(k==='mp5sd'){// HK MP5SD: 리브 원통 일체형 소음기 MP5
  const a=drawGun(x,'smg',W,H,'mp5');x.clearRect(33,4,15,10);box(33,7,14,6,'#242724');F('#404440',34,7,12,1);for(let i=35;i<45;i+=2)F('#161816',i,8,1,4);F(BLK,41,4,2,3);px(46,9,'#0b0c08');return a}
 if(k==='lvoa'){// M4A1 LVOA-C: 초장형 M-LOK 슈라우드 핸드가드
  const a=drawGun(x,'m4',W,H,'m4');box(44,6,26,7,'#3a3e38');for(let i=46;i<68;i+=4)F('#1a1c18',i,8,2,3);return a}
 if(k==='vpo101'){// 베프르 헌터 VPO-101: 목재 사냥용 반자동 7.62 소총
  const a=drawGun(x,'svd',W,H,'sks');box(18,6,38,5,WOOD);box(31,11,6,7,'#2c2e28');return a}
 if(k==='ak74c'){// AK-74 클래식: 밝은 적갈색 목재
  const a=drawGun(x,'ak',W,H,'ak');box(46,6,15,8,'#9c5e34');return a}
 if(k==='cqbr'){// MK18 CQBR: 단축 10.3인치 M4
  const a=drawGun(x,'m4',W,H,'m4');x.clearRect(66,4,14,10);box(62,8,5,4,BLK);return a}
 if(k==='svds'){// SVDS: 올블랙 폴리머 접이식 SVD
  const a=drawGun(x,'svd',W,H,'svd');box(1,8,20,10,'#26281f');box(44,8,16,6,'#26281f');return a}
 if(k==='mp9t'){// B&T MP9 탄색: FDE 탄색 폴리머 바디
  const a=drawGun(x,'smg',W,H,'mp9');box(10,6,24,7,'#8e7e5e');return a}
 if(k==='p226s'){// SIG P226R 스테인리스: 브러시드 실버 슬라이드
  const a=drawGun(x,'pistol',W,H,'p226');box(5,4,22,5,'#a8aeb2');return a}
 if(k==='aps'){// APS: 긴 슬라이드 + 베이클라이트 그립 + 조정간
  box(3,4,26,5,'#34362f');for(let i=0;i<5;i++)F(TQ('#34362f')[4],5+i*2,5,1,3);F(TQ('#34362f')[4],15,5,7,2);px(28,6,'#0b0c08');px(27,3,TQ('#34362f')[0]);px(4,3,TQ('#34362f')[1]);
  box(5,9,21,2,BAK);F(TQ(BAK)[4],13,11,1,3);F(TQ(BAK)[4],13,13,5,1);F(TQ(BAK)[4],17,11,1,2);px(15,11,BRS);
  poly([[9,4,10],[10,4,10],[11,3,10],[12,3,10],[13,3,9],[14,3,9],[15,3,9]],BAK);dots(5,11,3,4,TQ(BAK)[1],2);px(24,8,'#c0392b');px(25,8,BRS);F(TQ(BAK)[4],3,15,6,1);
  return{cy:6,st:3,sx:12,mx:28,gx:20,tx:22,my:4,mw:4}}
 if(k==='adar'){// ADAR 2-15: 원본 고증 자작나무 목재 썸홀 개머리판 + 목재 핸드가드 AR-15
  const a=drawGun(x,'m4',W,H,'m4'),BW='#a67242';x.clearRect(0,6,18,12);
  poly([[8,1,16],[9,1,17],[10,1,18],[11,1,18],[12,1,18],[13,2,18],[14,3,18],[15,4,16]],BW);F('#221c14',1,8,2,7);F(TQ(BW)[0],4,8,12,1);x.clearRect(6,11,6,3);
  x.clearRect(44,6,18,7);box(44,7,18,6,BW);F(TQ(BW)[0],45,7,16,1);for(let i=0;i<5;i++)F(TQ(BW)[4],46+i*3,9,1,3);
  return a}
 if(k==='p226'){box(5,4,22,5,'#30322c');F(TQ('#30322c')[4],7,5,6,1);for(let i=0;i<3;i++)F(TQ('#30322c')[4],7+i*2,6,1,2);px(26,6,'#0b0c08');px(25,3,'#55594c');px(7,3,'#55594c');
  box(6,9,19,2,'#3a3c34');F('#24261f',13,10,1,3);F('#24261f',13,12,5,1);F('#24261f',17,10,1,2);px(15,10,BRS);poly([[9,5,10],[10,5,10],[11,4,10],[12,4,9],[13,4,9],[14,4,9],[15,4,9]],'#24261f');dots(5,11,4,4,'#3a3c34',2);F('#c99a3c',6,10,1,1);
  return{cy:6,st:3,sx:12,mx:26,gx:20,tx:20,my:5,mw:4}}
 if(k==='pp19'){box(1,8,4,7,POL);F(POL,4,10,7,2);box(10,7,22,7,'#2c2e28');F(TQ('#2c2e28')[0],11,7,20,1);F(TQ('#2c2e28')[4],20,9,6,2);box(13,4,3,3,BLK);
  box(32,8,9,6,'#2c2e28');for(let i=0;i<3;i++)F(TQ('#2c2e28')[4],33+i*3,10,2,1);box(41,9,6,2,STL);box(44,5,2,4,BLK);
  poly([[14,13,17],[15,13,17],[16,14,18],[17,14,18],[18,15,19],[19,15,19],[20,16,19],[21,16,19]],POL);F(TQ(MET)[4],19,14,1,3);F(TQ(MET)[4],19,16,5,1);
  for(let j=14;j<28;j++){const o=Math.floor((j-14)*(j-14)/60);box(25+o,j,5,1,'#2c2e28')}return{cy:10,st:6,sx:18,mx:42,gx:36,tx:38,my:25,mw:5}}
 if(k==='rpk'){poly([[9,1,19],[10,1,19],[11,1,19],[12,1,19],[13,2,19],[14,3,19],[15,4,19]],POL);F(TQ(POL)[4],1,9,2,7);
  box(19,8,27,7,MET);F(TQ(MET)[0],20,8,25,1);for(let i=0;i<6;i++)F(TQ(MET)[1],22+i*3,9,1,2);for(let i=0;i<12;i++)px(20+i*2,7,BLK);
  box(46,9,14,6,POL);for(let i=0;i<4;i++)F(TQ(POL)[4],48+i*3,11,1,2);box(46,7,16,2,MET);box(60,10,17,2,STL);box(76,9,4,4,BLK);box(70,5,3,5,BLK);
  ln(58,12,54,20,BLK);ln(60,12,64,20,BLK);px(53,21,BLK);px(65,21,BLK);
  poly([[15,25,29],[16,25,29],[17,25,29],[18,26,30],[19,26,30],[20,27,30],[21,27,31],[22,28,31]],POL);F(TQ(MET)[4],31,15,1,3);F(TQ(MET)[4],31,17,6,1);
  for(let j=15;j<31;j++){const o=Math.floor((j-15)*(j-15)/40);box(37+o,j,6,1,'#5a3a20')}return{cy:10,st:6,sx:28,mx:66,gx:50,tx:52,my:37,mw:6}}
 if(k==='sv98'){poly([[6,1,13],[7,1,14],[8,1,16],[9,1,18],[10,1,18],[11,1,16],[12,1,13]],'#3a4a30');F('#1c1d17',1,6,2,7);box(10,4,6,2,'#3a4a30');
  box(15,7,44,4,'#3a4a30');F(TQ('#3a4a30')[0],15,7,44,1);box(28,5,13,4,MET);box(41,6,38,2,STL);box(76,5,4,4,BLK);ln(33,9,35,12,BLK);F(MET,35,12,2,2);
  F(TQ(MET)[4],27,11,1,3);px(29,11,BRS);box(36,11,5,3,'#26281f');return{cy:6,st:4,sx:30,mx:66,gx:52,tx:56,my:36,mw:5}}
 if(k==='aks74u'){for(let i=0;i<11;i++){px(2+i,9,MET);px(2+i,14,MET)}box(1,8,3,8,MET);ln(4,14,12,9,T2(MET));
  box(12,8,18,7,MET);F(TQ(MET)[0],13,8,16,1);for(let i=0;i<4;i++)F(TQ(MET)[1],15+i*3,9,1,2);F(TQ(MET)[4],20,11,6,2);box(27,5,3,4,BLK);
  box(30,9,9,5,WOOD);F(TQ(WOOD)[4],32,11,5,1);box(30,6,9,3,WOOD);F(TQ(WOOD)[0],30,6,9,1);box(39,9,3,3,STL);box(42,8,5,5,BLK);F(TQ(BLK)[0],42,8,5,1);px(46,10,'#0b0c08');
  poly([[15,15,18],[16,15,18],[17,16,19],[18,16,19],[19,17,20],[20,17,20],[21,18,20]],BAK);F(TQ(MET)[4],21,15,1,3);F(TQ(MET)[4],21,17,5,1);
  for(let j=15;j<29;j++){const o=Math.floor((j-15)*(j-15)/30);box(25+o,j,5,1,'#7a4a28')}for(let j=17;j<27;j+=3){const o=Math.floor((j-15)*(j-15)/30);F(TQ('#7a4a28')[4],26+o,j,3,1)}
  return{cy:10,st:7,sx:16,mx:42,gx:33,tx:34,my:25,mw:5}}
 if(k==='saiga'){box(1,5,8,7,POL);F(TQ(POL)[4],2,6,1,5);box(8,7,6,3,POL);poly([[9,12,15],[10,12,16],[11,13,16],[12,13,16],[13,14,16]],POL);
  box(16,4,18,7,BLK);F(TQ(BLK)[0],17,4,16,1);for(let i=0;i<8;i++)px(17+i*2,3,'#3a3c34');F(TQ(BLK)[4],22,6,6,2);
  box(34,5,14,5,POL);for(let i=0;i<4;i++)F(TQ(POL)[4],36+i*3,7,1,2);box(48,6,12,2,STL);box(59,5,4,4,BLK);px(62,6,'#0b0c08');px(56,4,BLK);
  box(24,11,6,4,'#26281f');F(TQ('#26281f')[4],25,13,4,1);F(TQ(BLK)[4],19,11,1,3);F(TQ(BLK)[4],19,13,4,1);
  return{cy:7,st:3,sx:22,mx:56,gx:40,tx:44,my:24,mw:6}}
 if(g==='pistol'){const pm=arguments[4]==='pm',sl=pm?'#3e413a':'#34362f',gr=pm?BAK:POL;
  box(5,4,22,5,sl);for(let i=0;i<4;i++)F(TQ(sl)[4],7+i*2,5,1,3);F(TQ(sl)[4],15,5,5,2);px(26,6,'#0b0c08');px(25,3,TQ(sl)[0]);px(6,3,TQ(sl)[1]);
  box(6,9,19,2,gr);box(12,10,6,1,gr);F(TQ(gr)[4],13,11,1,3);F(TQ(gr)[4],13,13,5,1);F(TQ(gr)[4],17,11,1,2);px(15,11,BRS);
  poly([[9,5,10],[10,5,10],[11,4,10],[12,4,10],[13,4,9],[14,4,9],[15,4,9]],gr);dots(6,11,3,4,TQ(gr)[1],2);if(pm)px(7,10,'#c0392b');F(TQ(gr)[4],4,15,6,1);
  return{cy:6,st:3,sx:12,mx:26,gx:20,tx:20,my:5,mw:4}}
 if(g==='shotgun'){poly([[6,1,14],[7,1,15],[8,1,17],[9,1,18],[10,1,19],[11,1,18],[12,1,14]],WOOD);F(TQ(WOOD)[4],1,6,2,7);ln(4,8,13,8,TQ(WOOD)[1]);
  box(19,5,14,6,MET);F(TQ(MET)[4],24,6,6,2);F(TQ(MET)[0],20,5,12,1);box(33,5,29,2,STL);box(33,8,24,2,MET);px(61,4,BRS);
  box(37,7,13,4,WOOD);for(let i=0;i<6;i++)px(38+i*2,9,TQ(WOOD)[4]);F(TQ(MET)[4],22,11,1,3);F(TQ(MET)[4],22,13,6,1);F(TQ(MET)[4],27,11,1,2);px(24,11,BRS);
  return{cy:6,st:4,sx:24,mx:56,gx:44,tx:50,my:25,mw:5}}
 if(g==='smg'){F(MET,2,9,10,1);F(MET,2,13,10,1);box(1,8,3,7,BLK);box(10,7,24,7,MET);F(TQ(MET)[0],11,7,22,1);F(TQ(MET)[4],22,9,5,2);px(12,6,BLK);box(11,4,3,3,BLK);
  box(33,8,9,6,POL);for(let i=0;i<4;i++)F(TQ(POL)[4],34+i*2,10,1,3);box(41,9,6,2,STL);box(41,4,3,5,BLK);px(42,5,'#0b0c08');
  poly([[14,14,18],[15,14,18],[16,15,19],[17,15,19],[18,15,19],[19,16,20],[20,16,20],[21,16,20],[22,17,20]],POL);dots(16,16,3,5,TQ(POL)[1],2);
  F(TQ(MET)[4],20,14,1,3);F(TQ(MET)[4],20,16,6,1);
  for(let j=14;j<29;j++){const o=Math.floor((j-14)*(j-14)/45);box(26+o,j,5,1,'#33352e');}F(TQ(BLK)[4],26+4,28,5,1);
  return{cy:10,st:6,sx:18,mx:42,gx:36,tx:38,my:26,mw:5}}
 if(g==='ak'){poly([[9,1,19],[10,1,19],[11,1,19],[12,1,19],[13,2,19],[14,3,19],[15,4,19],[16,6,19]],WOOD);F('#3a2414',1,9,2,7);ln(4,11,17,11,TQ(WOOD)[1]);
  box(19,8,27,7,MET);F(TQ(MET)[0],20,8,25,1);for(let i=0;i<6;i++)F(TQ(MET)[1],22+i*3,9,1,2);F(TQ(MET)[4],28,11,8,2);box(42,6,4,3,BLK);
  box(46,9,14,6,WOOD);for(let i=0;i<4;i++)F(TQ(WOOD)[4],48+i*3,11,1,2);box(46,6,17,3,WOOD);F(TQ(WOOD)[0],46,6,17,1);box(60,10,16,2,STL);box(70,5,3,5,BLK);box(75,9,5,4,BLK);px(78,10,'#0b0c08');
  poly([[15,25,29],[16,25,29],[17,25,29],[18,26,30],[19,26,30],[20,27,30],[21,27,31],[22,28,31]],BAK);F(TQ(MET)[4],31,15,1,3);F(TQ(MET)[4],31,17,6,1);
  for(let j=15;j<30;j++){const o=Math.floor((j-15)*(j-15)/32);box(37+o,j,6,1,'#7a4a28');}for(let j=17;j<28;j+=3){const o=Math.floor((j-15)*(j-15)/32);F(TQ('#7a4a28')[4],38+o,j,4,1)}
  return{cy:10,st:7,sx:30,mx:66,gx:52,tx:56,my:37,mw:6}}
 if(g==='m4'){box(1,8,13,7,BLK);for(let i=0;i<3;i++)F(TQ(BLK)[4],3+i*3,9,1,5);box(13,10,7,3,MET);
  box(20,11,22,5,'#3e423a');box(20,6,24,6,MET);for(let i=0;i<12;i++)px(21+i*2,5,BLK);F(TQ(MET)[4],30,8,6,2);px(20,7,TQ(MET)[0]);box(17,7,4,2,BLK);
  box(44,7,18,6,'#2c2e28');for(let i=0;i<5;i++)F(TQ('#2c2e28')[4],46+i*3,9,2,1);for(let i=0;i<8;i++)px(45+i*2,6,BLK);
  F(BLK,57,3,2,5);px(56,6,BLK);px(59,6,BLK);box(62,9,13,2,STL);box(75,8,5,4,BLK);px(79,9,'#0b0c08');
  poly([[16,23,27],[17,23,27],[18,24,28],[19,24,28],[20,25,29],[21,25,29],[22,26,29],[23,26,29]],POL);dots(25,17,3,6,TQ(POL)[1],2);F(TQ(MET)[4],29,16,1,3);F(TQ(MET)[4],29,18,5,1);
  box(33,16,7,3,'#3e423a');for(let j=19;j<30;j++){const o=Math.floor((j-19)*(j-19)/70);box(34+o,j,5,1,'#55585a')}F(TQ('#55585a')[4],34,29,6,1);
  return{cy:10,st:5,sx:26,mx:62,gx:50,tx:54,my:34,mw:5}}
 if(g==='mosin'){poly([[6,1,13],[7,1,14],[8,1,16],[9,1,18],[10,1,18],[11,1,16],[12,1,13]],WOOD);F('#3a2414',1,6,2,7);
  box(15,7,48,4,WOOD);F(TQ(WOOD)[0],15,7,48,1);box(30,5,11,4,MET);box(40,6,39,2,STL);px(78,4,BLK);px(78,5,BLK);
  F(TQ(MET)[4],50,7,2,4);F(TQ(MET)[4],61,7,2,4);ln(35,9,37,12,BLK);F(MET,37,12,2,2);px(37,12,TQ(MET)[0]);F(TQ(MET)[4],29,11,1,3);px(31,11,BRS);
  return{cy:6,st:4,sx:32,mx:66,gx:55,tx:58,my:30,mw:5}}
 if(g==='svd'){box(1,8,5,10,WOOD);box(1,8,22,3,WOOD);box(6,15,17,3,WOOD);box(1,8,4,10,'#3a2414');F(TQ(WOOD)[4],6,11,16,4);box(10,6,10,2,WOOD);
  box(22,8,22,6,MET);F(TQ(MET)[0],23,8,20,1);F(TQ(MET)[4],30,10,6,2);box(26,6,14,2,BLK);
  box(44,8,16,6,WOOD);for(let i=0;i<3;i++)F(TQ(WOOD)[4],47+i*4,10,2,2);box(60,10,15,2,STL);box(75,9,5,4,BLK);for(let i=0;i<2;i++)px(77,10+i,'#0b0c08');box(62,6,2,4,BLK);
  F(TQ(MET)[4],27,14,1,3);F(TQ(MET)[4],27,16,5,1);box(33,14,6,8,'#2c2e28');for(let j=15;j<21;j+=2)F(TQ('#2c2e28')[4],34,j,4,1);
  return{cy:11,st:5,sx:30,mx:66,gx:52,tx:56,my:33,mw:6}}
 return{cy:H/2|0,st:2,sx:W/3|0,mx:W-8,gx:W/2|0,tx:W/2|0,my:W/3|0,mw:5}}
function drawMag(x,W,H,col,curve,drum){const{F,px,box,ell}=PNT(x);col=col||'#30322c';const t=TQ(col);
 if(drum){ell(W/2,H/2+2,W/2-3,H/2-5,col);ell(W/2,H/2+2,W/2-9,H/2-11,shade(col,-.25));ell(W/2,H/2+2,2,2,STL);box(W/2-3,2,6,6,col);F(BRS,W/2-2,1,4,2);px(W/2-1,1,'#f0d878');return}
 const w=Math.min(8,W-8),L=H-4;if(curve)curve=Math.max(curve,L*L/Math.max(1,W-w-4));const sh=curve?Math.floor(L*L/curve/2):0,x0=Math.max(2,((W-w)/2|0)-sh);
 for(let j=0;j<L;j++){const o=curve?Math.floor(j*j/curve):0,X=Math.max(2,x0+o);F(t[2],X,j+2,w,1);px(X,j+2,t[1]);px(X+w-1,j+2,t[3]);if(j>2&&j<L-3&&j%4===0)F(t[3],X+1,j+2,w-2,1)}
 const oT=0;F(BRS,x0+1,1,w-2,2);px(x0+2,1,'#f0d878');px(x0+w-3,2,'#8a6420');const ob=curve?Math.floor((L-1)*(L-1)/curve):0;F(t[4],x0+ob-1,L+1,w+2,2);F(t[2],x0+ob,L+1,w,1)}
function drawRound(P,x,y,h,tip,case_){const{F,px}=P;const c=case_||BRS,t=TQ(c),tt=TQ(tip);F(tt[2],x,y,3,2);px(x+1,y-1,tt[1]);px(x,y,tt[0]);F(t[2],x,y+2,3,h-3);F(t[0],x,y+2,1,h-3);F(t[3],x+2,y+2,1,h-3);F(t[1],x,y+3,3,1);F(t[4],x,y+h-1,3,1);px(x+1,y+h-1,'#8a8070')}
function drawItem(x,k,d,W,H){const P=PNT(x),{F,px,box,ell,ln,poly,dots}=P;
 if(d.c==='ammo'){if(d.cal==='12g'){const hc=d.slug?'#3e7a34':d.fl?'#2e5aa0':k==='a12mag'?'#26281f':'#b0342a';for(let n=0;n<3;n++){const X=2+n*4+(n===1?0:0),Y=n===1?2:4;box(X,Y,4,8,hc);for(let j=Y+2;j<Y+8;j+=2)px(X+1,j,TQ(hc)[3]);box(X,Y+8,4,3,BRS);px(X+1,Y+9,'#8a6420')}return}
  const tip=k==='a545t'?'#3e9a34':k==='a919rip'?'#c9a54c':k==='a556hp'?'#8a5a2a':k==='a762snb'?'#7a2a8a':k==='a939bp'||k==='a46ap'||k==='a762x39bp'?'#24251e':d.pen>=50?'#24251e':d.pen>=40?'#c0392b':d.pen>=28?'#a8a8a0':'#b8743a',big=d.cal==='7.62R',h=big?12:d.cal==='9x18'||d.cal==='9x19'||d.cal==='4.6'?8:11;
  const xs=[2,6,10];xs.forEach((X,n)=>drawRound(P,X,(n===1?2:4)+(12-h)/2|0,h,tip,d.cal==='7.62R'&&!d.pen?'#9a9a8a':d.cal==='9x39'||d.cal==='7.62x39'?'#6a6e64':BRS));if(big)for(const X of xs)px(X+1,15-((12-h)/2|0)-1,'#6a5a3a');return}
 if(d.c==='mag'){const f=d.fam,curve=f==='ak'||f==='akm'||f==='mk47'?(H>32?140:90):f==='mp5'?160:f==='m4'||f==='vss'||f==='sks'?240:f==='svd'?400:0;drawMag(x,W,H,d.col||(f==='pm'?'#3a3c36':f==='g'?'#2b2d27':f==='svd'?'#2c2e28':'#33352e'),curve,d.mp==='drum');return}
 if(d.c==='armor'){const c=d.col||'#5a6040',t=TQ(c);
  if(d.slot==='helmet'){const hh=(i,j)=>(((i*73856093)^(j*19349663))>>>0)%997/997;
   const dome=(cx,cy,rx,ry,col,cut,pat)=>{const tt=TQ(col);for(let j=Math.floor(cy-ry);j<=cut;j++)for(let i=Math.floor(cx-rx);i<=Math.ceil(cx+rx);i++){const u=(i+.5-cx)/rx,v=(j+.5-cy)/ry,dd=u*u+v*v;if(dd>1)continue;
     const nz=Math.sqrt(1-dd),l=-u*.55-v*.65+nz*.5;let k=l>.78?0:l>.48?1:l>.1?2:l>-.2?3:4;if(pat){const h=hh(i>>1,j>>1);if(h<.22)k=Math.min(4,k+1);else if(h>.86)k=Math.max(0,k-1)}px(i,j,tt[k])}};
   if(k==='fast'){const c2=d.col;dome(16,20,13,15,c2,20);for(let j=15;j<=20;j++)for(let i=3;i<=29;i++){const u=(i+.5-16)/13;if(Math.abs(u)>.4&&Math.abs(u)<.82&&j>=15+Math.round((.82-Math.abs(u))*7))x.clearRect(i,j,1,1)}
    for(let i=6;i<26;i+=2)px(i,9,TQ(c2)[3]);box(13,4,6,4,'#26281f');px(15,5,'#55594c');F('#26281f',4,13,4,2);F('#26281f',24,13,4,2);for(let i=4;i<8;i+=2){px(i,13,'#55594c');px(i+20,13,'#55594c')}
    for(let j=20;j<28;j++){px(8+(j-20>>2),j,'#3a3226');px(23-(j-20>>2),j,'#3a3226')}F('#3a3226',10,27,12,1);ln(9,7,12,5,TQ(c2)[0]);return}
   if(k==='nvg_helm'){const c2=d.col;dome(16,20,13,15,c2,21);F(TQ(c2)[4],3,20,26,1);box(12,3,8,4,'#26281f');
    box(6,8,8,7,'#1c1d17');box(18,8,8,7,'#1c1d17');F('#26281f',13,9,6,3);
    ell(10,12,2.5,2.5,'#4ae060');ell(22,12,2.5,2.5,'#4ae060');px(9,11,'#b8ffba');px(21,11,'#b8ffba');
    for(let j=21;j<28;j++){px(8+(j-21>>2),j,'#26281f');px(23-(j-21>>2),j,'#26281f')}F('#26281f',10,27,12,1);return}
   if(k==='killa_helm'){// 마스카-1SCh 킬라 헬멧: 무광 흑철 돔 + 시그니처 흰색 3선 + 용접 강철 페이스실드 & 좁은 시야 슬릿
    const c2='#24272b',tq=TQ(c2);
    dome(16,17,13,14,c2,19);
    for(const sx of [11,15,19])for(let j=4;j<=10;j++){const cc=j<6?'#c4c2ba':'#eae8e0';F(cc,sx,j,2,1)}
    box(6,10,20,14,'#282b30');F('#3e434a',7,10,18,1);F('#16181c',7,23,18,1);
    F('#24272c',8,24,16,2);F('#16181c',9,26,14,1);F('#343940',7,11,2,12);F('#1b1d21',23,11,2,12);
    for(const sx of [11,15,19]){F('#e6e4dc',sx,10,2,3);F('#d8d6ce',sx,17,2,7);F('#c2c0b8',sx,24,2,2)}
    px(12,20,'#282b30');px(19,22,'#282b30');
    F('#3e434a',8,13,16,1);F('#08090b',8,14,16,3);F('#030405',9,15,14,1);F('#5a626c',9,14,4,1);F('#1c1f24',8,16,16,1);
    box(3,11,3,6,'#1e2024');box(26,11,3,6,'#1e2024');px(4,13,'#9ea2a6');px(27,13,'#9ea2a6');
    px(8,22,'#7c8084');px(23,22,'#7c8084');
    for(let j=26;j<30;j++){px(10+(j-26>>1),j,'#1c1d1f');px(21-(j-26>>1),j,'#1c1d1f')}F('#1c1d1f',11,29,10,1);
    ln(8,6,10,5,tq[0]);return}
   if(k==='tagilla_mask'){// 타길라 용접 마스크: 낡은 강철 용접 후드 + 녹색 용접 렌즈 + 흰색 페인트 스프레이
    const c2='#3e3a35',tq=TQ(c2);
    for(let j=4;j<=27;j++){const tw=j<9?10+(j-4)*1.6:j>22?18-(j-22)*1.6:18;const L=Math.round(16-tw/2),R_=Math.round(16+tw/2);for(let i=L;i<=R_;i++){const u=(i-16)/(tw/2);let q=2;if(u<-.65)q=1;if(u<-.85)q=0;if(u>.65)q=3;if(u>.85||j===27)q=4;px(i,j,tq[q])}}
    F('#2a2723',8,5,16,1);F('#5c564e',9,6,14,1);
    // 용접 고글 창 (짙은 녹색 방호 유리)
    box(8,10,16,6,'#1c1e1a');F('#244a32',9,11,14,4);F('#4ca868',10,11,5,1);F('#142a1c',9,14,14,1);
    // 타길라 시그니처 거친 흰색/붉은 페인트 이빨·줄무늬
    F('#d8d2c0',10,18,12,2);for(let i=10;i<=20;i+=2){F('#d8d2c0',i,20,1,4);px(i+1,21,'#181714')}
    F('#9e2c24',7,7,3,2);px(22,8,'#9e2c24');px(21,9,'#9e2c24');
    // 측면 볼트 & 머리끈
    F('#181816',4,12,3,4);F('#181816',25,12,3,4);px(5,13,'#9a968c');px(26,13,'#9a968c');
    ln(9,7,11,6,tq[0]);return}
   if(k==='vulcan'){// Vulkan-5: 초대형 무광 흑색 6등급 돔 + 두꺼운 곡면 방탄 바이저 + 정수리 보강대
    const c2='#22252a',tq=TQ(c2);
    dome(16,18,14,15,c2,21);F('#3a3e46',14,3,4,8);F('#14161a',3,20,26,1);
    box(5,10,22,14,'#2b3038');F('#48505c',6,10,20,1);F('#14161a',6,23,20,1);
    F('#121820',7,12,18,7);F('#3e5a72',8,13,6,2);F('#7cb0d0',9,13,3,1);F('#202c38',14,14,10,4);
    box(2,11,4,6,'#1a1c20');box(26,11,4,6,'#1a1c20');px(4,13,'#9ea2a8');px(27,13,'#9ea2a8');
    for(let i=8;i<=24;i+=4)px(i,21,'#565c66');
    for(let j=24;j<29;j++){px(9+(j-24>>1),j,'#1a1c20');px(22-(j-24>>1),j,'#1a1c20')}return}
   if(k==='ryst'){// Rys-T: 무광 흑색 러시아 티타늄 헬멧 + 각진 강철 페이스실드 + 넓은 직사각 유리창 + 좌측 무전 케이블
    const c2='#262a2e',tq=TQ(c2);
    dome(16,19,13,15,c2,21);F('#14161a',3,20,26,1);
    box(6,10,20,13,'#2f343a');F('#4c525c',7,10,18,1);F('#16181c',7,22,18,1);
    F('#0e1418',8,13,16,4);F('#5298b8',9,13,5,1);F('#284452',9,14,14,2);
    box(3,11,3,5,'#1c1e22');box(26,11,3,5,'#1c1e22');px(4,13,'#9a9e9e');px(27,13,'#9a9e9e');
    F('#1c1e22',3,16,2,8);px(4,23,'#c99a3c');
    for(let j=23;j<28;j++){px(9+(j-23>>1),j,'#1a1c20');px(22-(j-23>>1),j,'#1a1c20')}ln(9,5,12,4,tq[0]);return}
   if(k==='zsh1'||k==='lshz'){// ZSh-1-2M / LShZ-2DTM: 대형 돔 + 투명/틴트 플립업 방탄 바이저
    const c2=d.col,tq=TQ(c2);
    dome(16,19,13,15,c2,22);F(tq[4],3,21,26,1);
    F('#242620',5,9,22,2);box(3,10,3,5,'#1e201a');box(26,10,3,5,'#1e201a');px(4,12,'#9a9a8a');px(27,12,'#9a9a8a');
    // 투명 방탄 폴리카보네이트 바이저
    F('rgba(160,210,230,.38)',6,11,20,10);F('rgba(230,248,255,.55)',7,12,7,2);F('#3a4850',6,11,20,1);F('#242e34',6,20,20,1);F('#242e34',6,11,1,10);F('#242e34',25,11,1,10);
    for(let j=23;j<28;j++){px(9+(j-23>>1),j,'#26281f');px(22-(j-23>>1),j,'#26281f')}ln(9,5,13,4,tq[0]);return}
   if(k==='sfera'){// Sfera-S: 3분할 강철판 천 커버 구형 헬멧 (뚜렷한 중앙·측면 절개선)
    const c2=d.col||'#586246',tq=TQ(c2);
    dome(16,20,13,15,c2,22);
    F(tq[4],15,5,2,17);F(tq[1],14,6,1,15);F(tq[4],9,7,1,14);F(tq[4],22,7,1,14);
    F('#3a3e30',4,21,24,2);for(let i=6;i<26;i+=4)px(i,21,'#8a8e7e');
    for(let j=23;j<29;j++){px(9+(j-23>>1),j,'#3a2e1e');px(22-(j-23>>1),j,'#3a2e1e')}F('#c99a3c',14,28,4,2);return}
   if(k==='bastion'){// 배스천 전술 헬멧: 하이컷 돔 + 전면 다이아몬드형 6등급 슬랩 장갑판 볼트 체결
    const c2=d.col,tq=TQ(c2);
    dome(16,20,13,15,c2,20);
    for(let j=15;j<=20;j++)for(let i=3;i<=29;i++){const u=(i+.5-16)/13;if(Math.abs(u)>.42&&Math.abs(u)<.82&&j>=15+Math.round((.82-Math.abs(u))*7))x.clearRect(i,j,1,1)}
    // 전면 추가 장갑판 (슬랩 플레이트)
    box(8,4,16,8,'#383d34');F('#565e50',9,4,14,1);F('#1a1c18',9,11,14,1);px(10,6,'#9a9e96');px(21,6,'#9a9e96');px(10,10,'#9a9e96');px(21,10,'#9a9e96');
    F('#1e201a',4,13,4,3);F('#1e201a',24,13,4,3);for(let j=20;j<28;j++){px(8+(j-20>>2),j,'#26281f');px(23-(j-20>>2),j,'#26281f')}F('#26281f',10,27,12,1);return}
   if(k==='airframe'){// Crye AirFrame: 2분할 통풍 쉘 + 탄색 사이드 레일 + 야투경 슈라우드
    const c2=d.col||'#968868',tq=TQ(c2);
    dome(16,20,13,15,c2,20);
    for(let j=15;j<=20;j++)for(let i=3;i<=29;i++){const u=(i+.5-16)/13;if(Math.abs(u)>.4&&Math.abs(u)<.82&&j>=15+Math.round((.82-Math.abs(u))*7))x.clearRect(i,j,1,1)}
    F(tq[4],6,10,20,2);F(tq[0],7,9,18,1);box(13,4,6,4,'#3e382a');px(15,5,'#8a8068');
    box(4,12,4,4,'#4a4232');box(24,12,4,4,'#4a4232');
    for(let j=20;j<28;j++){px(8+(j-20>>2),j,'#4a4232');px(23-(j-20>>2),j,'#4a4232')}F('#4a4232',10,27,12,1);return}
   if(k==='ulach'||k==='ulach_t'||k==='kiver'){// 풀컷 방탄 돔 (ULACH / 키베르): 귀 덮개 풀쉘 + 벨크로 패치 + 고무 테두리
    const c2=d.col,tq=TQ(c2);
    dome(16,20,13,16,c2,23);F('#1c1e1a',3,22,26,2);
    if(k==='kiver'){F('#2e3438',5,11,22,2);px(6,12,'#8a9096');px(25,12,'#8a9096')}
    else{box(12,5,8,4,shade(c2,-.16));box(5,12,4,5,shade(c2,-.16));box(23,12,4,5,shade(c2,-.16))}
    for(let j=24;j<29;j++){px(8+(j-24>>1),j,'#26281f');px(23-(j-24>>1),j,'#26281f')}ln(9,7,12,5,tq[0]);return}
   if(k==='exfil'||k==='caiman'||k==='tc800'){// 하이컷 전술 헬멧 (EXFIL / Caiman / TC-800): 번지코드 + 벨크로 + 측면 레일
    const c2=d.col,tq=TQ(c2);
    dome(16,20,13,15,c2,20);
    for(let j=15;j<=20;j++)for(let i=3;i<=29;i++){const u=(i+.5-16)/13;if(Math.abs(u)>.4&&Math.abs(u)<.82&&j>=15+Math.round((.82-Math.abs(u))*7))x.clearRect(i,j,1,1)}
    box(13,4,6,4,'#22241e');px(15,5,'#7a7e72');ln(13,6,6,12,'#1e201a');ln(18,6,25,12,'#1e201a');
    box(4,12,4,3,'#2a2c24');box(24,12,4,3,'#2a2c24');
    if(k==='exfil'){F('#3a3e32',11,9,10,3)}if(k==='caiman'){F('#6a7058',10,8,12,2)}
    for(let j=20;j<28;j++){px(8+(j-20>>2),j,'#2c2a22');px(23-(j-20>>2),j,'#2c2a22')}F('#2c2a22',10,27,12,1);ln(9,7,12,5,tq[0]);return}
   if(k==='altyn'){const c2=d.col;dome(16,20,13,16,c2,22);F(TQ(c2)[4],3,21,26,1);
    box(5,9,22,13,'#3a3e30');F(TQ('#3a3e30')[0],6,9,20,1);F('#0b0c08',8,14,16,2);F('#4fa0c0',9,14,3,1);F('#2a3a40',12,14,12,1);for(let i=7;i<26;i+=4)px(i,19,'#55594c');
    box(3,10,3,5,'#26281f');box(26,10,3,5,'#26281f');px(4,12,'#9a9a8a');px(27,12,'#9a9a8a');for(let j=23;j<29;j++){px(8+(j-23>>1),j,'#26281f');px(23-(j-23>>1),j,'#26281f')}ln(9,5,13,3,TQ(c2)[0]);return}
   if(k==='helm1'){// SSh-68: 강철 돔 + 넓게 벌어진 챙 + 리벳 + 턱끈
    const c2='#5e6a42';dome(16,19,12,15,c2,19);
    for(let j=0;j<5;j++){const w=13+j*.6,tt=TQ(shade(c2,-.08));for(let i=Math.round(16-w);i<=Math.round(15+w);i++){const u=(i-15.5)/w;px(i,19+j,tt[j===0?1:j>=3?4:Math.abs(u)>.85?3:2])}}
    F(TQ(c2)[4],3,19,26,1);px(9,11,'#9a9a8a');px(22,12,TQ(c2)[3]);px(16,8,'#9a9a8a');ln(10,9,13,7,TQ(c2)[0]);px(9,10,TQ(c2)[0]);
    for(let j=24;j<30;j++){px(9-(j-24>>1),j,'#3a2a1a');px(22+(j-24>>1),j,'#3a2a1a')}F('#c99a3c',5,29,2,2);F('#3a2a1a',24,29,3,1);return}
   // 6B47: 위장 커버 돔(귀 부분 절개) + 전면 야투경 마운트 + 측면 레일 + 후면 고무밴드 + 턱끈
   const c2=d.col||'#4e5a70',tq=TQ(c2);
   for(let i=0;i<=16;i++){const th=PI*(.15+.7*i/16),X=Math.round(16-Math.cos(th)*8.5),Y=Math.round(21+Math.sin(th)*8);px(X,Y,'#26281f');px(X,Y+1,'#1c1d17')}F('#55594c',15,29,3,1);
   dome(16,21,13,17,c2,23,1);
   for(let j=17;j<=23;j++)for(let i=3;i<=29;i++){const u=(i+.5-16)/13;if(Math.abs(u)>.42&&Math.abs(u)<.8&&j>=17+Math.round((.8-Math.abs(u))*6))x.clearRect(i,j,1,1)}
   for(let i=3;i<=29;i++){for(let j=23;j>4;j--){const p=x.getImageData(i,j,1,1).data;if(p[3]){px(i,j,tq[4]);break}}}
   box(12,4,8,5,'#1c1d17');F('#3a3c34',13,5,6,1);px(15,7,'#6c7064');px(16,7,'#6c7064');F('#1c1d17',14,9,4,2);
   for(const sx of[4,25]){box(sx,12,3,7,'#1c1d17');for(let j=13;j<18;j+=2)px(sx+1,j,'#4a4d44')}
   F('#1c1d17',7,11,18,1);for(let i=8;i<24;i+=3)px(i,11,'#3a3c34');ln(9,8,12,6,tq[0]);return}
  const soft=d.vt!=='pc',cx=W/2|0;
  // 헬퍼: 비례형 방탄복 몸통(어깨끈 + 목선 + 흉부/복부 5톤 음영)
  const vestBody=(col,padShoulder,groin,collar,camo)=>{
   const tt=TQ(col),topY=collar?6:4,botY=groin?H-11:H-5,sw=Math.round(W*.16),nw=Math.round(W*.15),bw=Math.round(W*.36);
   const ch=(i,j)=>(((i*73856093)^(j*19349663))>>>0)%997/997;
   const cCol=(i,j,base)=>{
    if(!camo)return base;
    if(camo==='emr'){const h=ch(i>>1,j>>1);return h<.24?'#2e3a22':h>.76?'#707a52':h>.58?'#3d4c2e':base}
    const h=ch(i>>2,j>>2);return h<.22?'#5a623e':h<.42?'#6c583e':h>.78?'#aba07e':base;
   };
   if(collar){box(cx-nw-2,2,nw*2+4,6,shade(col,-.08));F(tt[4],cx-nw,7,nw*2,1)}
   // 어깨끈
   box(cx-nw-sw,topY,sw,10,col);box(cx+nw,topY,sw,10,col);
   F(tt[0],cx-nw-sw+1,topY,sw-2,1);F(tt[0],cx+nw+1,topY,sw-2,1);
   if(padShoulder){box(cx-bw-4,topY+6,8,10,shade(col,.06));box(cx+bw-4,topY+6,8,10,shade(col,.06));F(tt[4],cx-bw-3,topY+15,6,1);F(tt[4],cx+bw-3,topY+15,6,1)}
   // 몸통 (상부 경사 + 하부 직선 + EMR/MultiCam 위장)
   for(let y=topY+8;y<botY;y++){
    const hw=y<topY+15?Math.round(nw+sw+(bw-(nw+sw))*(y-(topY+8))/7):bw;
    for(let i=cx-hw;i<cx+hw;i++){const b_=i<=cx-hw+1?tt[1]:i===cx+hw-1?tt[3]:y>botY-3?tt[3]:tt[2];px(i,y,cCol(i,y,b_))}
   }
   F(tt[4],cx-bw,botY,bw*2,1);
   if(groin){for(let j=0;j<8;j++){const gw=Math.round(bw*.58-j*.7);for(let i=cx-gw;i<cx+gw;i++)px(i,botY+1+j,cCol(i,botY+1+j,i===cx-gw?tt[1]:i===cx+gw-1?tt[4]:tt[j>5?3:2]))}F(tt[4],cx-Math.round(bw*.58-5),botY+8,Math.round(bw*.58-5)*2,1)}
  };
  const molle=(x0,y0,w,rows,col)=>{const tt=TQ(col);for(let r=0;r<rows;r++){const y=y0+r*4;F(tt[3],x0,y,w,2);F(tt[1],x0,y,w,1);for(let i=x0+3;i<x0+w-2;i+=5)F(tt[4],i,y,1,2)}};
  // 1) 플레이트 캐리어 계열 (d.ps)
  if(d.ps){
   const isSlick=k==='slick'||k==='slick_tan',isHex=k==='hexgrid',heavy=k==='thor'||k==='osprey'||k==='avs';
   // 커머번드(허리띠)
   const cbY=Math.round(H*.56),cbH=isSlick?10:14;
   box(3,cbY,W-6,cbH,shade(c,-.12));
   for(let j=cbY+2;j<cbY+cbH-2;j+=3){F(t[4],4,j,8,1);F(t[4],W-12,j,8,1)}
   // 어깨끈 + 패드
   box(cx-12,3,5,12,c);box(cx+7,3,5,12,c);F('#1e201a',cx-12,7,5,2);F('#1e201a',cx+7,7,5,2);
   if(heavy){box(cx-14,4,7,9,shade(c,.08));box(cx+7,4,7,9,shade(c,.08))}
   // 슈터스 컷 방탄판 포켓 (상단 사선)
   const pw=isSlick?22:26,py0=10,py1=H-7;
   for(let y=py0;y<=py1;y++){
    const cut=y<py0+6?Math.round((py0+6-y)*1.1):0,hw=(pw>>1)-cut;
    F(t[2],cx-hw,y,hw*2,1);px(cx-hw,y,t[1]);px(cx+hw-1,y,t[3]);
    if(y===py0)F(t[0],cx-hw,y,hw*2,1);
   }
   F(t[4],cx-(pw>>1),py1,pw,1);
   if(isHex){// 헥스그리드: 육각 레이저컷 그리드 패턴
    for(let y=py0+6;y<py1-3;y+=4)for(let x_=cx-10+((y>>2)%2)*2;x_<cx+10;x_+=4){F('#141618',x_,y,2,2);px(x_,y,'#3e4248')}
    F('#c99a3c',cx-4,py0+3,8,2);return}
   // 상단 벨크로 어드민 패널
   box(cx-8,py0+4,16,5,shade(c,-.16));F('#e2bb55',cx-3,py0+5,6,2);
   if(isSlick){F(t[3],cx-9,py0+12,18,1);F(t[3],cx-9,py0+22,18,1);F('#1e201a',cx-10,py0+17,20,2);return}
   // 3연 탄창 플래카드 + 번지코드
   molle(cx-10,py0+11,20,2,c);
   for(let i=0;i<3;i++){const mx_=cx-11+i*8;box(mx_,py0+18,7,11,shade(c,-.14));F(t[4],mx_+1,py0+20,5,1);F('#22241e',mx_+2,py0+17,3,3);px(mx_+3,py0+19,'#c9a54c')}
   if(heavy){F('#1c1e1a',cx-11,py0+16,22,1);box(cx-5,py0+14,10,3,'#2a2c24')}
   return}
  // 2) 시그니처 보스·특수 방탄복
  if(k==='killa_armor'){// 6B13 M 킬라 방탄복: 원본 고증 데저트 탄/코요테 브라운 + 검은 패드 트림 + 흰색 KILLA 스텐실
   vestBody('#96805a',1,0,1);
   F('#242628',cx-12,11,24,2);F('#242628',cx-14,36,28,4);
   // 가슴 흰색 KILLA 레터링 밴드
   box(cx-12,15,24,6,'#222428');
   for(const i of [cx-9,cx-5,cx-1,cx+3,cx+7])F('#f0eee6',i,16,2,4);
   px(cx-7,17,'#f0eee6');px(cx-7,19,'#f0eee6');F('#f0eee6',cx+1,19,2,1);F('#f0eee6',cx+5,19,2,1);F('#f0eee6',cx+7,17,3,1);
   for(let i=0;i<3;i++){box(cx-13+i*9,25,8,9,'#7c6848');F('#564830',cx-12+i*9,27,6,1);px(cx-9+i*9,28,'#242628')}return}
  if(k==='tag_arm'){// 타길라 6등급 방탄복(Crye AVS MBAV): 코요테 탄 플레이트 캐리어 + 거친 흑적 페인트 스텐실
   vestBody('#867454',0,0,0);
   box(cx-11,11,22,26,'#746448');F('#9e8a66',cx-10,11,20,1);
   F('#1c1e1a',cx-9,15,18,5);F('#c43428',cx-7,16,4,3);F('#efe8cf',cx-2,16,4,3);F('#c43428',cx+3,16,4,3);
   for(let i=0;i<3;i++){box(cx-10+i*7,25,6,10,'#62543c');F('#242620',cx-9+i*7,27,4,1);px(cx-7+i*7,28,'#c43428')}
   F('#242620',cx-12,37,24,3);return}
  if(k==='zabralo'){// 6B43 자브랄로(4×4): 러시아 EMR 디지털 플로라 + 목·어깨·사타구니 풀아머
   vestBody(c,1,1,1,'emr');
   molle(cx-16,18,32,4,c);
   for(let i=0;i<4;i++){box(cx-17+i*9,36,8,10,shade(c,-.14));F(t[4],cx-16+i*9,38,6,1);px(cx-13+i*9,39,'#c9a54c')}
   box(cx-7,12,14,4,'#26281f');F('#e2bb55',cx-4,13,8,2);return}
  if(k==='gen4'){// IOTV Gen4(3×4): 멀티캠(MultiCam) + 어깨 패드 + 하이칼라 + 사타구니 패드
   vestBody(c,1,1,1,'mc');
   molle(cx-13,18,26,4,c);
   for(let i=0;i<3;i++){box(cx-13+i*9,36,8,10,shade(c,-.14));F(t[4],cx-12+i*9,38,6,1);px(cx-9+i*9,39,'#9a9a8a')}
   box(cx-6,12,12,4,shade(c,-.18));return}
  if(k==='zhuk'){// 쥬크-3 프레스 방탄복: 선명한 언론 블루(#2e64a8) + 흰색 PRESS 패치 + 어깨 러시아 국기
   vestBody('#2e64a8',0,0,1);
   box(cx-11,15,22,6,'#182840');F('#f4f2ea',cx-9,17,18,2);
   for(let i=cx-7;i<=cx+7;i+=4)px(i,17,'#182840');
   F('#f4f2ea',cx+7,7,4,1);F('#2454b0',cx+7,8,4,1);F('#c83228',cx+7,9,4,1);
   molle(cx-12,24,24,2,'#2e64a8');box(cx-13,34,26,5,'#204474');return}
  // 3) 일반 일체형 중방탄복 / 소프트 방탄복
  const hasCollar=k==='gzhel'||k==='korund'||k==='a6b13'||k==='kirasa'||k==='kirasa_g'||k==='redut';
  const hasPad=k==='gzhel'||k==='korund'||k==='redut';
  const hasGroin=k==='korund'||k==='redut';
  const cm=(k==='b23'||k==='a6b13')?'emr':(k==='trooper')?'mc':null;
  vestBody(c,hasPad,hasGroin,hasCollar,cm);
  if(soft){// 소프트 방탄복: 수평 퀼팅 봉제선 + 중앙 벨크로 플랩
   for(let y=16;y<H-10;y+=5)F(t[3],cx-12,y,24,1);
   box(cx-10,H-14,20,6,shade(c,-.14));F(t[4],cx-9,H-12,18,1);
   F('#9a9a8a',cx-3,15,6,3);F('#efe8cf',cx-2,16,4,1);return}
  // 일체형 전술 방탄복 (6B23, 6B13, 젤-K, 코룬드, 트루퍼 등)
  molle(cx-12,16,24,2,c);
  for(let i=0;i<3;i++){box(cx-13+i*9,25,8,9,shade(c,-.14));F(t[4],cx-12+i*9,27,6,1);px(cx-9+i*9,28,'#9a9a8a')}
  box(cx-13,36,26,4,shade(c,-.2));F('#9a9a8a',cx-4,12,8,3);F('#efe8cf',cx-3,13,6,1);return}
 if(d.c==='rig'){const c=d.col||'#4a5236',t=TQ(c),cx=W/2|0,B4=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  const ao=(x0,y0,w,h,al)=>{F(`rgba(6,8,5,${al||.4})`,x0,y0,w,h)};
  // 3D 원통형 볼록 파우치 (좌상단 자연광 + 덮개 그림자 + 풀탭)
  const pouch=(x0,y0,pw,ph,col,fh)=>{
   const tt=TQ(col),fl=fh||Math.max(4,Math.round(ph*.3));
   ao(x0+1,y0+ph,pw,2,.45);ao(x0+pw,y0+1,1,ph,.35);
   for(let j=0;j<ph;j++){
    const v=j/Math.max(1,ph-1),botCut=(j===ph-1)?1:0;
    for(let i=botCut;i<pw-botCut;i++){
     const u=(i-(pw-1)/2)/Math.max(1,(pw-1)/2),nx=u*.95,nz=Math.sqrt(Math.max(.1,1-nx*nx*.65));
     let lum=nx*-.45+(v-.45)*-.35+nz*.75;
     const edge=(i===botCut||i===pw-1-botCut||j===0||j===ph-1);
     const lv=lum+(B4[(j&3)*4+(i&3)]/16-.5)*.14;
     const tk=edge?4:(lv>.68?0:lv>.44?1:lv>.18?2:lv>-.04?3:4);
     px(x0+i,y0+j,tt[tk]);
    }
   }
   // 덮개(플랩) + 아래 접촉 그림자 + 버클/스냅
   ao(x0+1,y0+fl,pw-2,2,.5);
   for(let j=0;j<fl;j++)for(let i=0;i<pw;i++){
    const edge=(i===0||i===pw-1||j===0||j===fl-1);
    const u=(i-(pw-1)/2)/Math.max(1,(pw-1)/2);
    const tk=edge?(j===0?1:4):(u<-.25?1:u>.4?3:2);
    px(x0+i,y0+j,TQ(shade(col,.06))[tk]);
   }
   px(x0+(pw>>1),y0+fl-2,'#d4b258');
  };
  // 곡선형 해부학 어깨 하네스 + 패드 + D링 + 흉부 버클
  const sh=Math.max(5,Math.round(W*.18)),sw=Math.max(4,Math.round(W*.11)),bodyY=Math.round(H*.34),bodyH=H-bodyY-3;
  for(let j=2;j<bodyY+4;j++){
   const bend=Math.round(Math.sin((j-2)/Math.max(1,bodyY)*PI*.8)*2);
   for(const side of [-1,1]){
    const sx=side<0?(sh+bend):(W-sh-sw-bend);
    for(let i=0;i<sw;i++)px(sx+i,j,t[i===0?1:i===sw-1?4:i===1?2:3]);
   }
  }
  const dy=Math.round(H*.17);
  F('#1a1c16',sh+1,dy,sw,2);F('#1a1c16',W-sh-sw-1,dy,sw,2);
  px(sh+2,dy,'#9ea298');px(W-sh-sw,dy,'#9ea298');
  // 흉부 스트랩 & 버클
  ao(sh+sw,Math.round(H*.26)+2,W-(sh+sw)*2,1,.35);
  F('#1c1e18',sh+sw,Math.round(H*.26),W-(sh+sw)*2,2);box(cx-2,Math.round(H*.24),4,4,'#32362c');px(cx-1,Math.round(H*.25),'#7a7e74');
  // 3D 원통 음영 몸통 베이스 (평평한 판때기 제거)
  const rigBody=(x0,y0,bw,bh,col,split)=>{
   const tt=TQ(col);
   for(let j=0;j<bh;j++){
    const v=j/Math.max(1,bh-1),tap=j<4?(4-j):j>bh-3?1:0;
    for(let i=tap;i<bw-tap;i++){
     if(split&&Math.abs(x0+i-cx)<1)continue;
     const u=(i-(bw-1)/2)/Math.max(1,(bw-1)/2),nx=u*.85,nz=Math.sqrt(Math.max(.12,1-nx*nx*.55));
     const lum=nx*-.42+(v-.45)*-.4+nz*.72+(B4[(j&3)*4+(i&3)]/16-.5)*.13;
     const edge=(i===tap||i===bw-1-tap||j===0||j===bh-1);
     px(x0+i,y0+j,tt[edge?(j===0?1:4):(lum>.66?0:lum>.42?1:lum>.18?2:lum>-.04?3:4)]);
    }
   }
  };
  if(k==='rig1'){// 스캐브 조끼: 둥근 분할형 몸통 + 중앙 지퍼 + 입체 하단 주머니 2개 + 가슴 주머니
   rigBody(4,bodyY-4,W-8,bodyH+4,c,1);
   F('#1a1c18',cx-1,bodyY-4,2,bodyH+4);for(let j=bodyY-2;j<H-4;j+=3)px(cx-1,j,'#8a8e84');
   pouch(6,bodyY+7,cx-8,Math.max(9,bodyH-10),shade(c,-.08),4);
   pouch(cx+2,bodyY+7,cx-8,Math.max(9,bodyH-10),shade(c,-.08),4);
   pouch(6,bodyY-1,cx-9,7,shade(c,-.04),3);return}
  rigBody(3,bodyY,W-6,bodyH,c,k==='rig_1961');
  if(k==='rig_br'){// 블랙록: 어드민 벨크로 + 4연 볼록 탄창 파우치 + 양측 유틸리티 파우치
   ao(cx-10,bodyY+5,20,2,.45);box(cx-10,bodyY-3,20,8,shade(c,.08));F('#181a1c',cx-8,bodyY-1,16,3);F('#e2bb55',cx-3,bodyY,6,1);
   for(let i=0;i<4;i++)pouch(8+i*8,bodyY+8,7,bodyH-10,shade(c,-.1),5);
   pouch(2,bodyY+6,5,bodyH-8,shade(c,-.06),4);pouch(W-7,bodyY+6,5,bodyH-8,shade(c,-.06),4);return}
  if(k==='rig_1961'){// LBT-1961A: 중앙 분할 버클 + 4연 볼록 더블 탄창 + 양측 라디오 파우치
   F('#1a1c18',cx-1,bodyY,2,bodyH);box(cx-3,bodyY+5,6,4,'#2c302e');px(cx-1,bodyY+6,'#8a908c');
   for(const mx_ of [9,16,cx+2,cx+9])pouch(mx_,bodyY+5,6,bodyH-8,shade(c,-.08),5);
   pouch(2,bodyY+2,6,bodyH-4,shade(c,-.14),5);pouch(W-8,bodyY+2,6,bodyH-4,shade(c,-.14),5);return}
  // 은행리그, 트라이톤, 아지무트: 볼록 3D 탄창 파우치 + 번지코드 + 허리벨트
  const np=W>=48?4:3,pad=W>=48?6:4,pw=Math.floor((W-pad*2-2)/np)-1;
  for(let i=0;i<np;i++){
   const px0=pad+1+i*(pw+1),py0=bodyY+4,ph=Math.max(9,bodyH-7);
   pouch(px0,py0,pw,ph,shade(c,-.08),Math.max(4,Math.round(ph*.32)));
   F('#1a1c18',px0+2,py0-2,pw-4,2);
  }
  if(k==='rig_azimut'){ao(3,bodyY+bodyH-5,W-6,1,.45);F('#24261e',3,bodyY+bodyH-4,W-6,3);box(cx-3,bodyY+bodyH-4,6,3,'#464a3e')}
  return}
 if(d.c==='nade'){if(k==='f1'){box(6,1,4,3,'#9a9e98');F('#c9a54c',10,2,3,2);F('#26281f',5,3,6,2);ell(8,10,5,5,'#4a5a32');for(let j=7;j<=13;j+=2)F(TQ('#4a5a32')[4],4,j,8,1);for(let i=5;i<=11;i+=3)F(TQ('#4a5a32')[4],i,6,1,8);px(6,7,'#7a8a58');return}
  if(k==='m67'){box(6,1,4,3,'#9a9e98');F('#e2bb55',10,2,3,2);F('#26281f',5,3,6,2);ell(8,10,5.2,5,'#3d4f2a');F('#e2bb55',4,10,8,1);px(6,7,'#6e8452');return}
  if(k==='vog25'){box(6,1,4,3,'#9a9e98');F('#26281f',5,3,6,2);box(4,5,8,9,'#3c4438');F('#c0392b',4,9,8,2);px(6,6,'#687460');return}
  if(k==='rgd5'){box(6,1,4,3,'#9a9e98');F('#c9a54c',10,2,3,2);F('#26281f',5,3,6,2);ell(8,10,5,5,'#5a6a3c');F('#3a4424',4,10,8,1);px(6,7,'#8ea068');return}
  if(k==='flashg'){box(6,1,4,3,'#9a9e98');F('#c9a54c',10,2,3,2);box(4,4,8,10,'#3a3e36');F('#e2bb55',4,7,8,3);F('#26281f',5,8,6,1);px(5,5,'#6c7064');return}
  if(k==='flare_g'){box(5,2,6,27,'#4a5244');F(TQ('#4a5244')[4],5,28,6,1);F('#48c858',5,5,6,6);F('#8cf098',6,6,4,2);F('#26281f',5,12,6,2);F('#26281f',5,23,6,2);box(5,1,6,2,'#368c42');return}
  box(4,3,8,26,'#c8c4b0');F(TQ('#c8c4b0')[4],4,28,8,1);F('#26281f',4,7,8,3);F('#26281f',4,22,8,3);F('#b8332a',5,13,6,4);box(5,1,6,2,'#55594c');return}
 if(d.c==='key'){const c=k==='k_vault'?'#e2bb55':k==='k_armory'?'#9ab0c8':k==='k_tartowers'?'#6ec890':'#b89a58';ell(5,5,3.5,3.5,c);ell(5,5,1.5,1.5,'#0b0c08',1);ln(7,7,13,13,c);ln(8,7,14,13,TQ(c)[1]);F(c,11,12,2,3);F(c,9,10,2,2);return}
 if(d.c==='plate'){const c=d.col,t=TQ(c),isGran=k==='pl_granit',isSt=k==='pl_steel',isCer=k==='pl_cer',isEs=k==='pl_esapi';
  for(let j=2;j<30;j++){const cut=isGran?(j<7?Math.round((7-j)*.6):0):(j<9?Math.round((9-j)*.95):0);F(t[2],3+cut,j,26-cut*2,1);px(3+cut,j,t[1]);px(4+cut,j,t[1]);px(28-cut,j,t[3]);px(27-cut,j,t[3])}
  F(t[0],10,2,12,1);F(t[4],3,29,26,1);
  if(isSt){ln(7,6,14,13,t[0]);ln(10,5,18,13,t[1]);px(6,10,'#d0d4ce');px(25,10,'#d0d4ce');px(6,26,'#d0d4ce');px(25,26,'#d0d4ce')}
  else if(isCer){for(let j=8;j<27;j+=5)F(t[3],5,j,22,1);for(let i=9;i<24;i+=5)F(t[3],i,8,1,19)}
  else for(let j=6;j<28;j+=4)for(let i=7;i<26;i+=4)px(i+(j>>2)%2*2,j,t[3]);
  box(7,12,18,7,shade(c,-.24));F('#efe8cf',9,14,14,1);F(isEs||isGran?'#e2bb55':'#c8c4b0',9,16,10,1);
  if(isEs||isGran)F('#e2bb55',11,4,10,1);return}
 if(d.c==='case'){const c=d.col,t=TQ(c);
  if(k==='c_wallet'){box(2,3,12,10,c);F(t[0],3,3,10,1);F(t[3],2,8,12,2);F(t[4],2,12,12,1);box(10,6,4,4,shade(c,-.2));px(12,8,BRS);for(let i=3;i<13;i+=2)px(i,11,t[4]);return}
  if(k==='c_keytool'){box(3,5,10,9,c);F(t[0],4,5,8,1);F(t[3],3,12,10,2);F(t[4],3,13,10,1);ell(8,3,2.5,2.5,'#c9a54c');px(8,3,'#0b0c08');F('#c9a54c',5,8,6,1);px(6,10,'#e2bb55');px(9,10,'#9ab0c8');return}
  if(k==='c_inject'){box(2,2,12,12,c);F(t[0],3,2,10,1);F(t[3],2,11,12,2);F(t[4],2,13,12,1);F('#141a16',4,4,8,7);F('#6ee088',6,5,2,5);F('#c8f8d0',6,6,1,2);F('#e2bb55',9,5,2,5);F('#9a9e98',13,6,2,4);return}
  if(k==='c_sicc'){box(2,3,W-4,H-5,c);F(t[0],3,3,W-6,1);F(t[3],2,H-5,W-4,2);F(t[4],2,H-3,W-4,1);for(let i=4;i<W-4;i+=2)px(i,4,'#5a5e54');box(6,7,W-12,4,'#1a1c18');F('#e2bb55',9,8,6,2);F('#c99a3c',W-4,6,2,4);return}
  if(k==='c_val'){for(let j=4;j<30;j++){const w=j<8?8+(j-4):12;F(t[2],(16-w)/2|0,j,w,1);px((16-w)/2|0,j,t[1]);px(((16-w)/2|0)+w-1,j,t[3])}F(t[3],2,27,12,2);F(t[4],2,29,12,1);F('#26281f',6,2,4,3);for(let i=3;i<13;i+=2)px(i,10,'#c9a54c');F('#e2bb55',6,15,4,4);F('#8a6420',7,16,2,2);return}
  // 2.5D 입체 하드케이스: 밝은 상단 덮개면 + 깊은 이음새 + 우측/하단 3px 입체 두께 + 리브 음영
  const lid=Math.min(9,Math.max(5,(H*.28)|0));
  box(2,3,W-4,H-5,c);
  F(t[1],3,3,W-6,lid);F(t[0],3,3,W-6,2);
  F(t[3],W-4,4,2,H-7);F(t[3],2,H-5,W-4,3);F(t[4],2,H-3,W-4,1);
  // 덮개 개폐 이음새(오목 그림자 + 하단 하이라이트)
  F(t[4],2,3+lid,W-4,2);F(t[1],3,5+lid,W-6,1);
  // 상단 손잡이 + 아래 그림자
  F('rgba(0,0,0,.35)',W/2-5,4,10,1);box(W/2-5,1,10,3,'#26281f');F('#4c5044',W/2-4,1,8,1);x.clearRect(W/2-3,2,6,1);
  // 코너 범퍼(4모서리 입체 보호캡)
  for(const[bx,by]of[[2,3],[W-5,3],[2,H-6],[W-5,H-6]]){F(t[4],bx,by,3,3);px(bx,by,t[2])}
  // 금속 래치 + 아래 그림자
  for(const lx_ of[6,W-10]){F('rgba(0,0,0,.4)',lx_,lid+5,4,1);box(lx_,lid+1,4,4,'#9a9e96');F('#dcded6',lx_+1,lid+1,2,1);F('#4c5048',lx_+1,lid+3,2,1)}
  // 보강 리브 (밝은 좌측 + 어두운 우측으로 입체감)
  if(W>=48){for(let i=12;i<W-12;i+=10){F(t[1],i,lid+7,1,H-lid-14);F(t[3],i+1,lid+7,1,H-lid-14)}}
  if(k==='c_thicc'||k==='c_thiccw'){F(k==='c_thicc'?'#4fa0c0':'#e2bb55',6,H-8,W-12,2)}
  const cx=W/2|0,cy=(H/2|0)+3,ic=k==='c_ammo'?'#c99a3c':k==='c_mag'?'#55594c':k==='c_med'?'#c0392b':k==='c_money'?'#5aa040':k==='c_plate'?'#8a8a72':k==='c_wpn'||k==='c_thiccw'?'#6c7064':k==='c_junk'?'#c9a54c':k==='c_nade'?'#e2bb55':'#e2bb55';
  if(k==='c_med'){F('rgba(0,0,0,.35)',cx-3,cy,9,3);F(ic,cx-1,cy-4,3,9);F(ic,cx-4,cy-1,9,3)}
  else if(k==='c_ammo'){for(let i=-1;i<=1;i++){F('#c99a3c',cx+i*4-1,cy-2,3,6);F('#e8c060',cx+i*4-1,cy-4,3,2);px(cx+i*4,cy-5,'#e8c060')}}
  else if(k==='c_mag'){for(let i=-1;i<=1;i++)F(ic,cx+i*4-1,cy-4,3,9)}
  else if(k==='c_money'){F(ic,cx-6,cy-3,12,6);ell(cx,cy,2,2,'#2f6a22',1)}
  else if(k==='c_plate'){F(ic,cx-5,cy-5,10,10);x.clearRect(cx-5,cy-5,2,2);x.clearRect(cx+3,cy-5,2,2)}
  else if(k==='c_nade'){ell(cx,cy+1,4,4,'#4a5a32');F('#e2bb55',cx-3,cy+1,6,1);F('#9a9e98',cx-1,cy-4,3,2)}
  else if(k==='c_wpn'||k==='c_thiccw'){F(ic,cx-14,cy-1,28,3);F(ic,cx-4,cy+2,3,4);F(ic,cx-14,cy-2,6,5)}
  else if(k==='c_junk'){F('#9a9a8a',cx-8,cy-2,5,5);F('#c9a54c',cx-1,cy-3,4,6);F('#b8332a',cx+5,cy-1,5,4)}
  else{F('#e2bb55',cx-5,cy-4,10,8);F('#3a2a1a',cx-1,cy-2,2,4)}
  if(k==='c_item'){F('#4fa0c0',6,H-8,W-12,2)}if(k==='c_wpn'){for(let i=6;i<W-6;i+=8)px(i,H-6,'#55594c')}return}
 if(d.c==='bag'){const c=d.col||'#5a6040',t=TQ(c),WEB='#2a2c24',BK='#181914';
  const B4=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  const ch=(i,j)=>(((i*73856093)^(j*19349663))>>>0)%997/997;
  // 3D 원통/쿠션 법선 기반 부드러운 5톤 베이어 디더 음영 + 코듀라 직물 질감 + 위장 지원
  const soft=(x0,y0,w,h,col,o)=>{o=o||{};const tt=TQ(col),r=o.r||4,bul=o.bul||1.5,sag=o.sag||0,cm=o.camo||null;
   for(let j=0;j<h;j++){const v=j/Math.max(1,h-1),ny=(v-.46)*1.55;
    const cr=j<r?r-Math.sqrt(Math.max(0,r*r-(r-j-.5)**2)):j>h-1-r?r-Math.sqrt(Math.max(0,r*r-(j-(h-1-r)+.5)**2)):0,bl=bul*(1-Math.sin(PI*v));
    const L=Math.round(x0+cr+bl),R_=Math.round(x0+w-1-cr-bl);if(R_<L)continue;
    for(let i=L;i<=R_;i++){
     const u=(i-(L+R_)/2)/Math.max(1,(R_-L)/2),nx=u*.92,nz=Math.sqrt(Math.max(.08,1-Math.min(.92,nx*nx*.55+ny*ny*.45)));
     // 좌상단 자연광 (-0.42, -0.55, 0.72)
     let lum=nx*-.42+ny*-.55+nz*.72;
     // 직물 미세 주름 + 하단 처짐 음영
     if(sag&&v>.58)lum-=Math.sin((u*2.4+v*1.8)*PI)*.06*(v-.5);
     if(((i+j)&1)&&Math.abs(u)<.82)lum-=.025;
     // 외곽 1px 어두운 봉제선 림 (플라스틱 베벨 방지)
     const edge=(i===L||i===R_||j===0||j===h-1);
     let tk;
     if(edge)tk=(j===0&&u<.35)?2:4;
     else{
      const bayer=(B4[(j&3)*4+(i&3)]/16-.5)*.14;
      const lv=lum+bayer;
      tk=lv>.70?0:lv>.46?1:lv>.20?2:lv>-.02?3:4;
     }
     let pcol=tt[tk];
     if(cm&&!edge){
      if(cm==='emr'){const h_=ch(i>>1,j>>1);if(h_<.24)pcol=TQ('#2e3c22')[Math.min(4,tk+1)];else if(h_>.78)pcol=TQ('#747e54')[Math.max(0,tk-1)]}
      else if(cm==='mc'){const h_=ch(i>>2,j>>2);if(h_<.22)pcol=TQ('#58623e')[tk];else if(h_<.42)pcol=TQ('#6e563c')[tk];else if(h_>.78)pcol=TQ('#b0a480')[Math.max(0,tk-1)]}
     }
     px(i,y0+j,pcol);
    }}};
  // 접촉 그림자(AO) 헬퍼: 덮개·주머니·스트랩 아래 자연스러운 음영
  const ao=(x0,y0,w,h,al)=>{F(`rgba(6,8,5,${al||.38})`,x0,y0,w,h)};
  const zip=(x0,y0,w,pullR)=>{F(BK,x0,y0,w,2);for(let i=x0+1;i<x0+w-1;i+=2)px(i,y0,'#6c7066');const px_=pullR?x0+w-3:x0+2;F('#c9a54c',px_,y0+1,2,2);F(BK,px_,y0+3,2,2)};
  const stitch=(x0,y0,x1,col)=>{for(let i=x0;i<=x1;i+=2)px(i,y0,col)};
  const webRows=(x0,y0,w,n,col)=>{const tt=TQ(col);for(let r=0;r<n;r++){const y=y0+r*4;ao(x0,y+2,w,1,.35);F(tt[3],x0,y,w,2);F(tt[1],x0,y,w,1);for(let i=x0+4;i<x0+w-3;i+=6)F(tt[4],i,y,1,2)}};
  const buckle=(x0,y0)=>{ao(x0,y0+3,4,1,.45);F(BK,x0,y0,4,3);F('#666a5e',x0+1,y0,2,1);px(x0+1,y0+1,BK);px(x0+2,y0+1,'#46483e')};
  const strapH=(x0,y0,w)=>{ao(x0,y0+2,w,1,.4);F(BK,x0,y0,w,2);F('#3a3e36',x0,y0,w,1);buckle((x0+w/2-2)|0,y0)};
  if(k==='bag1'){// 스캐브 숄더백: 가죽 대각 끈 + 부드럽게 처진 천 몸통 + 덮개 그림자 + 황동 버클
   for(let i=0;i<=34;i++){const X=7+i,Y=Math.round(19-Math.sin(i/34*PI)*16);F('#4e3820',X,Y,1,3);px(X,Y,'#785a38');px(X,Y+2,'#281c10')}
   soft(4,16,40,29,c,{r:6,bul:2,sag:1});
   ao(6,28,36,3,.42);
   soft(5,14,38,15,shade(c,.07),{r:5,bul:1});
   stitch(8,27,39,t[1]);
   ao(22,29,4,7,.35);F('#4e3820',22,27,4,8);F('#6e5030',22,27,1,8);buckle(22,33);
   F('#3a2a1a',3,22,3,6);F('#3a2a1a',42,22,3,6);return}
  if(k==='duffle'){for(let j=0;j<30;j++){const v=(j-14.5)/15,tq=TQ(c),kk=v<-.65?0:v<-.25?1:v>.7?4:v>.3?3:2;const cut=Math.round((1-Math.sqrt(Math.max(0,1-v*v)))*6);F(tq[kk],4+cut,10+j,W-8-cut*2,1)}
   for(const ex of[5,W-9])for(let j=0;j<24;j++){const v=(j-11.5)/12;if(Math.abs(v)<1){const cut=Math.round((1-Math.sqrt(1-v*v))*3);F(shade(c,-.25),ex+cut,13+j,4-cut,1)}}
   zip(10,10,W-20,1);for(const sx of[20,W-24]){ao(sx+3,6,1,34,.35);F('#1c1d17',sx,6,3,34);F('#3a3c34',sx,6,1,34)}for(let i=20;i<=W-22;i++){const y=6-Math.round(Math.sin((i-20)/(W-42)*PI)*4);F('#1c1d17',i,y,1,2)}
   F('#efe8cf',W/2-6,24,12,4);F('#c0392b',W/2-4,25,8,2);return}
  if(W<=48){for(const sx of[8,W-11]){F(WEB,sx,10,3,30);F('#3a3c34',sx,10,1,30)}for(let i=0;i<10;i++){const X=W/2-5+i,Y=3+Math.round(Math.abs(i-4.5)*.5);F(WEB,X,Y,1,2)}
   soft(6,7,W-12,38,c,{r:7,bul:1.5,sag:1});ao(8,17,W-16,2,.42);
   soft(8,5,W-16,13,shade(c,.07),{r:5,bul:1});buckle(W/2-2,16);
   webRows(11,21,W-22,2,shade(c,-.05));ao(11,28,W-22,2,.38);
   soft(11,29,W-22,13,shade(c,-.06),{r:4,bul:1});zip(13,31,W-26,1);
   ao(8,19,1,16,.38);ao(W-9,19,1,16,.38);
   soft(2,18,6,18,shade(c,-.1),{r:3,bul:.5});soft(W-8,18,6,18,shade(c,-.1),{r:3,bul:.5});return}
  if(k==='bag4'){// 필그림 관광 배낭: 네온 보라 + 시안 블루 + 3D 원통 음영 + 데이지체인 & 번지코드 + 알루미늄 프레임
   const pc='#76389c',bc='#2888c8';
   for(const sx of[9,W-11]){F('#b6bec6',sx,4,2,H-8);F('#6c747c',sx+1,4,1,H-8)}
   soft(7,8,W-14,H-13,pc,{r:8,bul:2,sag:1});
   ao(9,18,W-18,3,.45);
   soft(10,4,W-20,15,bc,{r:6,bul:1});stitch(13,17,W-14,'#6ec4f2');buckle(W/2-2,17);
   // 중앙 데이지체인 + 노란 브랜드 패치 + 번지코드
   F('#1a1c22',W/2-6,22,12,4);F('#f0d858',W/2-5,23,10,2);
   ln(16,28,W-16,35,'#1c1e24');ln(W-16,28,16,35,'#1c1e24');
   ao(13,31,W-26,2,.42);
   soft(13,32,W-26,19,shade(pc,-.06),{r:5,bul:1});zip(15,35,W-30,1);
   ao(8,19,2,22,.4);ao(W-10,19,2,22,.4);
   soft(2,18,7,24,bc,{r:3,bul:.5});soft(W-9,18,7,24,bc,{r:3,bul:.5});
   F(BK,2,25,7,2);F(BK,W-9,25,7,2);return}
  if(k==='bag6'){// Mystery Ranch Blackjack 50: 멀티캠 + 시그니처 Y형 3-ZIP + 3단 압축 스트랩
   for(const sx of[8,W-11]){F('#4e4632',sx,8,3,H-16)}
   soft(6,6,W-12,H-11,'#887c5a',{r:7,bul:1.5,sag:1,camo:'mc'});
   ao(9,17,W-18,3,.42);
   soft(9,4,W-18,14,'#7a6e4e',{r:5,bul:1,camo:'mc'});
   // 미스터리 랜치 시그니처 Y-자 3-ZIP 지퍼
   ln(12,17,W/2|0,27,BK);ln(W-12,17,W/2|0,27,BK);F(BK,(W/2|0)-1,27,2,H-36);
   for(let y=29;y<H-12;y+=3)px(W/2|0,y,'#8c8468');
   for(const y of[23,40,56]){if(y<H-12)strapH(7,y,W-14)}
   ao(7,21,2,24,.4);ao(W-9,21,2,24,.4);
   soft(2,20,6,26,'#6e6446',{r:3,bul:.5,camo:'mc'});soft(W-8,20,6,26,'#6e6446',{r:3,bul:.5,camo:'mc'});return}
  if(k==='bag_raid'){// 6Sh118 레이드 대형 배낭(5×6): EMR 디지털 플로라 + 대형 파우치 + 그림자 + 매트 롤
   const rc=c,top=10,bh=H-24;
   for(const sx of[10,W-13]){F(WEB,sx,top+4,3,bh-10)}
   soft(9,top,W-18,bh,rc,{r:9,bul:2.5,sag:1,camo:'emr'});
   ao(15,16,W-30,3,.45);
   soft(16,3,W-32,14,shade(rc,.08),{r:6,bul:1,camo:'emr'});buckle(W/2-2,15);
   webRows(18,top+10,W-36,3,shade(rc,-.05));
   for(const y of[top+24,top+42,top+56])strapH(10,y,W-20);
   ao(10,top+15,2,34,.42);ao(W-12,top+15,2,34,.42);
   soft(2,top+14,9,36,shade(rc,-.08),{r:4,bul:.5,camo:'emr'});soft(W-11,top+14,9,36,shade(rc,-.08),{r:4,bul:.5,camo:'emr'});
   F(BK,3,top+22,7,2);F(BK,W-10,top+22,7,2);
   // 하단 말린 침낭 롤 (원통 음영 + 스트랩 눌림)
   const ry=H-15;ao(8,ry-1,W-16,2,.45);
   for(let j=0;j<12;j++){const v=(j-5.5)/6,tt=TQ('#6e623e'),kk=v<-.55?0:v<-.15?1:v>.65?4:v>.25?3:2;F(tt[kk],8,ry+j,W-16,1)}
   for(const sx of[20,W-23]){ao(sx+3,ry,1,12,.4);F(BK,sx,ry-1,3,14);F('#3e4238',sx,ry-1,1,14)}return}
  if(k==='beta2'){// Beta 2 전투 배낭(5×5): 클램쉘 지퍼 + 대형 벨크로 + 3D 몰리 + 4측면 버클
   soft(7,7,W-14,H-13,c,{r:6,bul:1.5,sag:1});
   ao(14,18,W-28,2,.38);box(14,11,W-28,7,shade(c,-.16));F('#e2bb55',W/2-5,13,10,3);
   webRows(14,22,W-28,4,shade(c,-.05));
   ao(14,41,W-28,3,.42);
   soft(14,42,W-28,22,shade(c,-.06),{r:5,bul:1});zip(16,45,W-32,1);
   for(const y of[20,44]){strapH(4,y,7);strapH(W-11,y,7)}return}
  if(k==='bag5'){// T20 전술 배낭: 엄버 브라운 어반 데이팩 + 상단 포켓 + 스톰플랩 대각 지퍼 + 메시 포켓
   soft(7,7,W-14,H-12,c,{r:8,bul:1.5,sag:1});
   ao(11,21,W-22,2,.4);soft(11,10,W-22,11,shade(c,.06),{r:4,bul:1});zip(13,13,W-26,1);
   webRows(13,24,W-26,2,shade(c,-.06));
   // 스톰플랩 대각 수납 포켓 + 파라코드 풀탭
   ao(13,34,W-26,2,.38);soft(13,35,W-26,17,shade(c,-.07),{r:4,bul:1});
   for(let i=0;i<18;i++){const x_=16+i,y_=38+(i>>1);if(x_<W-15&&y_<H-9){F(BK,x_,y_,2,2);if(i%2===0)px(x_,y_,'#8a7860')}}
   F('#c9a54c',15,37,2,3);
   ao(8,25,1,16,.38);ao(W-9,25,1,16,.38);
   soft(3,24,6,18,shade(c,-.12),{r:3,bul:.5});soft(W-9,24,6,18,shade(c,-.12),{r:3,bul:.5});return}
  const big=k==='bag3'||k==='attack2'||k==='paratus',bw=W-12,top=big?10:8,bh=big?H-24:H-12;
  for(const sx of[8,W-11]){F(WEB,sx,top+4,3,bh-10);F('#3a3c34',sx,top+4,1,bh-10)}
  for(let i=0;i<14;i++){const X=W/2-7+i,Y=2+Math.round(Math.abs(i-6.5)*.5);F(WEB,X,Y,1,2);px(X,Y,'#3a3c34')}
  if(big){// 대형 산악 배낭: 3D 원통 음영 + 덮개 그림자 + 압축 스트랩 + 침낭 롤
   soft(8,top,W-16,bh,c,{r:9,bul:2.5,sag:1});
   ao(13,15,W-26,3,.45);soft(14,4,W-28,12,shade(c,.08),{r:5,bul:1});buckle(W/2-2,14);
   for(const y of[top+16,top+34])strapH(9,y,W-18);
   ao(16,top+21,W-32,3,.42);soft(16,top+22,W-32,24,shade(c,-.06),{r:6,bul:1});zip(18,top+25,W-36,1);
   ao(9,top+15,2,20,.4);ao(W-11,top+15,2,20,.4);
   soft(3,top+14,8,22,shade(c,-.08),{r:3,bul:.5});soft(W-11,top+14,8,22,shade(c,-.08),{r:3,bul:.5});
   const ry=H-14;ao(7,ry-1,W-14,2,.45);
   for(let j=0;j<12;j++){const v=(j-5.5)/6,tt=TQ('#7a6a42'),kk=v<-.55?0:v<-.15?1:v>.65?4:v>.25?3:2;F(tt[kk],7,ry+j,W-14,1)}
   for(const sx of[16,W-19]){ao(sx+3,ry,1,12,.4);F(BK,sx,ry-1,3,14);F('#3a3c34',sx,ry-1,1,14)}return}
  // 전술 배낭: 3D 부드러운 음영 + 덮개 AO + 몰리 + 지퍼 앞주머니 + 옆주머니
  soft(6,top,bw,bh,c,{r:8,bul:2,sag:1});
  ao(9,top+13,bw-6,3,.44);soft(9,top-2,bw-6,16,shade(c,.07),{r:6,bul:1});
  stitch(12,top+11,W-13,t[1]);buckle(W/2-2,top+13);
  webRows(12,top+20,W-24,3,shade(c,-.05));
  ao(13,top+31,W-26,3,.42);soft(13,top+32,W-26,18,shade(c,-.06),{r:5,bul:1,sag:1});zip(15,top+35,W-30,1);
  ao(7,top+19,2,22,.4);ao(W-9,top+19,2,22,.4);
  soft(2,top+18,7,24,shade(c,-.1),{r:3,bul:.5});soft(W-9,top+18,7,24,shade(c,-.1),{r:3,bul:.5});
  F(BK,2,top+25,7,2);F(BK,W-9,top+25,7,2);return}
 if(d.c==='sec'){const c=d.col,t=TQ(c);
  // 2.5D 펠리컨 보안 컨테이너: 상단 밝은 면 + 우측/하단 3px 입체 두께 + 오목 패널 + 양각 리브 + 그림자
  box(2,4,W-4,H-6,c);F(t[1],3,4,W-6,4);F(t[0],3,4,W-6,2);
  F(t[3],W-4,5,2,H-8);F(t[3],2,H-5,W-4,3);F(t[4],2,H-3,W-4,1);
  F('rgba(0,0,0,.35)',W/2-6,5,12,1);box(W/2-6,1,12,4,'#26281f');F('#4c5044',W/2-5,1,10,1);x.clearRect(W/2-4,2,8,2);
  for(const[bx,by]of[[2,4],[W-6,4],[2,H-7],[W-6,H-7]]){F('#1c1e1a',bx,by,4,4);px(bx+1,by+1,'#4a4e46')}
  box(6,8,W-12,H-15,shade(c,-.12));F(t[4],6,8,W-12,1);F(t[1],7,H-8,W-14,1);
  for(let j=11;j<H-10;j+=4){F(t[1],8,j,W-16,1);F(t[3],8,j+1,W-16,1)}
  for(const[lx_,ly_]of[[4,8],[4,H-15],[W-7,8],[W-7,H-15]]){F('rgba(0,0,0,.4)',lx_,ly_+6,3,1);box(lx_,ly_,3,6,'#9a9e96');px(lx_+1,ly_+1,'#eceee6');px(lx_+1,ly_+4,'#4a4e46')}
  F('rgba(0,0,0,.45)',W/2-5,H/2+5,12,2);box(W/2-6,H/2-5,12,10,'#e2bb55');F('#8a6420',W/2-5,H/2+4,10,1);F('#fff2b0',W/2-5,H/2-4,10,1);
  const ox=(W/2|0)-2,oy=(H/2|0)-2,G_={sc_alpha:['01101','10010','10010','10010','01101'],sc_beta:['11100','10010','11100','10010','11100'],sc_gamma:['10001','10001','01010','00100','00100'],sc_kappa:['10010','10100','11000','10100','10010']}[k];
  if(G_)G_.forEach((r,j)=>{for(let i=0;i<5;i++)if(r[i]==='1')px(ox+i,oy+j,'#2a1c0a')});
  if(k==='sc_kappa'){F('#c0392b',7,H-10,W-14,2)}if(k==='sc_gamma'){F('#8bc34a',7,H-10,W-14,2)}return}
 const C=W/2,M=H/2;
 switch(k){
 case 'band':{// 붕대 롤 + 풀린 끝자락
  ell(7,9,5.5,5,'#e8e2c8');for(let r=4;r>=1;r--)ell(7,9,r,r*.9,r%2?'#e8e2c8':'#d4cdb0',1);ell(7,9,1.2,1.1,'#7a7462',1);
  for(let i=0;i<5;i++){F('#e8e2c8',11+i,10+(i>>1),1,3);px(11+i,12+(i>>1),'#bdb69c')}px(15,13,'#c0392b');px(14,14,'#a02a22');ln(3,6,5,4,'#fffbea');px(9,5,'#fffbea');for(let j=6;j<13;j+=2)px(12,j,'#bdb69c');return}
 case 'ai2':{// AI-2: 주황 플라스틱 케이스, 뚜껑 경첩, 내부 칸
  box(2,3,12,11,'#d8782a');F(TQ('#d8782a')[0],3,3,10,1);F(TQ('#d8782a')[4],2,7,12,1);F(TQ('#d8782a')[1],2,8,12,1);
  F('#8a4614',4,2,2,2);F('#8a4614',10,2,2,2);F('#f4ecd8',5,9,6,4);F('#c0392b',7,9,2,4);F('#c0392b',6,10,4,2);F('#3a2a1a',7,5,2,1);px(4,4,'#ffd8a8');return}
 case 'ifak':{// IFAK: 올리브 파우치, 몰리 끈, 지퍼, 적십자 패치
  box(2,4,12,10,'#5e6a3a');F(TQ('#5e6a3a')[3],3,13,10,1);box(4,2,8,3,'#4a5430');F('#26281f',5,1,6,1);
  for(let i=3;i<13;i+=2)px(i,5,'#3a4222');box(5,7,6,5,'#c0392b');F('#efe8cf',7,8,2,3);F('#efe8cf',6,9,4,1);px(3,12,BRS);return}
 case 'salewa':{// 살레와: 빨간 세로 가방, 손잡이, 지퍼, 흰 십자, 바닥 덮개
  for(let j=3;j<30;j++){const w=j<6?10:12,X=8-w/2;F('#b8332a',X,j,w,1);px(X,j,'#d8574a');px(X+w-1,j,'#7a1f1a')}F('#d8574a',4,3,8,1);F('#7a1f1a',2,29,12,1);
  F('#26281f',5,1,6,2);x.clearRect(7,1,2,1);for(let j=5;j<27;j+=2)px(3,j,'#e06a5a');
  F('#efe8cf',7,9,2,8);F('#efe8cf',4,12,8,2);F('#fff',7,9,1,8);F('#8a2a20',2,20,12,1);F('#9a2a22',3,21,10,6);for(let i=4;i<12;i+=2)px(i,23,'#7a1f1a');F('#26281f',6,24,4,2);px(7,24,'#6c7064');return}
 case 'surg':{// 수술 키트: 녹색 하드케이스, 손잡이, 잠금쇠, 의료 표식
  box(1,4,30,10,'#3e5a3a');F(TQ('#3e5a3a')[0],2,4,28,1);F(TQ('#3e5a3a')[4],1,8,30,1);F(TQ('#3e5a3a')[1],1,9,30,1);
  F('#26281f',12,1,8,1);F('#26281f',11,2,1,2);F('#26281f',20,2,1,2);
  box(3,7,3,3,'#9a9a8a');box(26,7,3,3,'#9a9a8a');box(12,10,8,3,'#efe8cf');F('#3e7a34',15,10,2,3);F('#3e7a34',13,11,6,1);for(let i=8;i<24;i+=3)px(i,6,TQ('#3e5a3a')[3]);return}
 case 'pills':{// 진통제: 주황 반투명 약통 + 흰 캡 + 라벨 + 알약
  box(4,1,8,3,'#efe8cf');for(let i=5;i<11;i+=2)px(i,2,'#bdb69c');F('#bdb69c',4,3,8,1);
  for(let j=4;j<15;j++){F('#c98a2c',4,j,8,1);px(4,j,'#e8b860');px(11,j,'#8a5a14')}F('#7a4a10',4,14,8,1);
  box(4,7,8,5,'#efe8cf');F('#3a6aa0',5,8,6,1);F('#6a6a5a',5,10,4,1);px(6,5,'#f6d890');px(9,13,'#f6d890');px(13,14,'#efe8cf');px(14,13,'#efe8cf');return}
 case 'sup_pbs':box(2,5,26,6,'#2a2c26');F('#3a3c34',3,6,24,1);for(let i=6;i<26;i+=5)F(TQ('#2a2c26')[4],i,7,2,3);box(27,6,3,4,'#26281f');box(1,6,3,4,'#55594c');return;
 case 'sup9':box(4,5,24,6,'#3a3e30');F('#5a5e4c',5,6,22,1);F(TQ('#3a3e30')[4],8,9,16,1);box(27,6,3,4,'#26281f');px(29,7,'#0b0c08');px(29,8,'#0b0c08');box(2,6,3,4,'#9a9a8a');return;
 case 'sup12':box(2,4,27,8,'#26281f');F('#3a3c34',3,5,25,1);for(let i=5;i<27;i+=3)px(i,8,'#0b0c08');box(28,5,3,6,'#3a3c34');box(1,6,2,4,'#55594c');return;
 case 'fh':box(3,6,10,4,'#2c2e28');for(let i=6;i<12;i+=2){F('#0b0c08',i,6,1,1);F('#0b0c08',i,9,1,1)}box(12,5,3,6,'#26281f');box(1,6,3,4,'#55594c');return;
 case 'dtk':box(2,5,11,6,'#2a2c26');F('#3a3c34',3,6,9,1);for(let i=4;i<11;i+=3){F('#0b0c08',i,5,2,2);F('#0b0c08',i,9,2,2)}box(12,4,3,8,'#2a2c26');F('#0b0c08',13,7,2,2);box(1,6,2,4,'#55594c');return;
 case 'choke':box(3,5,10,6,'#6a6e64');F(TQ('#6a6e64')[0],4,5,8,1);for(let i=5;i<12;i+=2)px(i,8,'#3a3c34');box(12,6,3,4,'#3a3c34');F('#c9a54c',3,10,10,1);return;
 case 'dot2':box(4,6,8,5,'#26281f');F('#3a3c34',5,7,6,1);F('#4fa0c0',5,7,6,2);px(8,8,'#ff3a2a');F('#3a3c34',3,11,10,2);return;
 case 'kobra':box(2,6,12,4,'#3a3c34');box(8,3,6,7,'#26281f');F('#2a3a40',9,4,4,4);px(11,6,'#ff3a2a');F('#26281f',1,10,14,3);px(3,11,'#6c7064');return;
 case 'pso':{const x0=3;box(x0,4,26,6,'#2a2c26');F('#3a3c34',x0+1,5,24,1);box(x0-1,3,4,8,'#26281f');box(x0+22,2,5,10,'#26281f');F('#c8e8ff',x0+26,4,1,6);box(x0+9,1,4,3,'#3a3c34');box(x0+9,10,4,4,'#3a3c34');F('#26281f',x0+2,12,18,2);px(x0+15,3,'#e2bb55');return}
 case 's6':{const x0=4;box(x0,4,40,6,'#1e2024');F('#34363c',x0+1,5,38,1);box(x0-2,3,6,8,'#26282c');box(x0+34,1,7,12,'#26282c');F('#c8e8ff',x0+40,3,1,8);F('#4fa0c0',x0-2,5,1,4);box(x0+17,1,5,3,'#34363c');box(x0+24,4,3,6,'#34363c');for(const ox of[x0+8,x0+27]){box(ox,10,4,4,'#34363c');F('#26281f',ox-1,13,6,2)}return}
 case 'mag15':{const x0=4;box(x0,4,24,6,'#26281f');F('#3a3c34',x0+1,5,22,1);box(x0-1,3,5,8,'#2c2e28');box(x0+19,2,6,10,'#2c2e28');F('#4fa0c0',x0+24,4,1,6);box(x0+4,2,4,2,'#9a9a8a');for(const ox of[x0+5,x0+15]){box(ox,10,4,4,'#3a3c34');F('#26281f',ox-1,13,6,2)}return}
 case 'grip2':box(3,3,10,3,'#26281f');for(let i=4;i<12;i+=2)px(i,3,'#0b0c08');box(5,6,6,6,POL);F(TQ(POL)[4],6,8,4,1);F('#3a3c34',5,11,6,1);return;
 case 'gripbp':box(4,2,8,3,'#26281f');box(5,5,6,10,POL);for(let j=7;j<14;j+=2)F(TQ(POL)[4],6,j,4,1);ln(6,15,3,29,'#26281f');ln(9,15,12,29,'#26281f');px(3,29,'#55594c');px(12,29,'#55594c');F('#3a3c34',5,15,6,1);return;
 case 'stop':box(2,5,12,3,'#26281f');for(let i=3;i<13;i+=2)px(i,5,'#0b0c08');poly([[8,9,12],[9,10,12],[10,10,11]],POL);return;
 case 'peq':box(2,3,12,10,'#8a7a5a');F(TQ('#8a7a5a')[0],3,3,10,1);box(3,5,4,4,'#26281f');px(4,6,'#ff3a2a');box(9,5,4,4,'#26281f');px(10,6,'#fff2b0');F('#26281f',2,12,12,2);px(12,11,'#3e7a34');return;
 case 'glaser':box(2,5,11,6,'#26281f');F('#3a3c34',3,6,9,1);box(12,6,3,4,'#3a3c34');px(14,7,'#3aff4a');px(14,8,'#9aff9a');box(4,11,6,3,'#3a3c34');px(6,8,'#3e9a34');return;
 case 'wml':box(3,5,10,6,'#2c2e28');F('#3a3c34',4,6,8,1);box(12,4,3,8,'#26281f');F('#fff2b0',14,5,1,6);F('#26281f',4,11,7,2);px(5,8,'#55594c');return;
 case 'st_m4':{box(2,4,16,9,'#24261f');for(let i=5;i<16;i+=4)F(TQ('#24261f')[4],i,6,1,5);box(17,7,13,3,'#3a3c34');for(let i=19;i<29;i+=3)px(i,8,'#55594c');F('#0b0c08',1,5,1,7);return}
 case 'st_zh':{box(2,3,18,10,'#2c2e28');F(TQ('#2c2e28')[0],3,2,16,1);for(let i=6;i<18;i+=4)F(TQ('#2c2e28')[4],i,5,1,6);box(19,6,11,4,'#3a3c34');F('#0b0c08',1,4,1,8);return}
 case 'st_lt':{box(2,5,14,7,'#3a3c34');x.clearRect(5,7,8,3);F('#2a2c26',5,7,8,3);box(15,7,15,3,'#3a3c34');F('#0b0c08',1,6,1,5);return}
 case 'st_sk':{box(2,4,22,2,'#26281f');box(2,11,22,2,'#26281f');box(1,4,3,9,'#26281f');ln(3,11,23,5,'#26281f');box(22,5,8,7,'#3a3c34');return}
 case 'st_pad':box(5,3,6,11,'#1a1b16');for(let j=4;j<13;j+=2)F('#2a2c26',6,j,4,1);F('#3a3c34',10,3,2,11);return;
 case 'acog':{const x0=3;box(x0,3,26,7,'#3a3226');F('#4e4434',x0+1,4,24,1);box(x0-1,2,5,9,'#2c2a22');box(x0+22,2,5,9,'#2c2a22');F('#c84a2a',x0+26,4,1,5);F('#4fa0c0',x0-1,4,1,5);box(x0+10,1,6,2,'#3a3226');box(x0+6,10,4,4,'#26281f');box(x0+16,10,4,4,'#26281f');F('#26281f',x0+4,13,18,2);return}
 case 'flash':box(2,5,10,6,'#26281f');F('#3a3c34',3,6,8,1);box(11,4,4,8,'#2c2e28');F('#fff2b0',14,5,1,6);px(14,7,'#fff');box(4,11,5,3,'#3a3c34');px(5,8,'#55594c');return;
 case 'carkit':box(1,3,30,11,'#e8e4d8');F(TQ('#e8e4d8')[4],1,13,30,1);F('#c0392b',1,7,30,2);box(12,1,8,3,'#9a9a8a');x.clearRect(14,2,4,1);F('#c0392b',14,4,4,9);F('#c0392b',11,6,10,4);F('#efe8cf',15,5,2,7);F('#efe8cf',12,7,8,2);return;
 case 'propital':{ln(3,13,12,4,'#26281f');for(let i=0;i<8;i++){F('#efe8cf',3+i,11-i,2,2);px(3+i,12-i,'#bdb69c');px(4+i,10-i,'#ffffff')}px(5,9,'#e8c020');px(6,8,'#e8c020');px(6,9,'#c8a010');F('#e8c020',11,3,2,2);px(13,2,'#9a9a8a');px(14,1,'#c8cabf');F('#26281f',2,13,2,2);return}
 case 'splint':for(let i=0;i<2;i++){box(3+i*6,1,4,14,'#b8bcb4');for(let j=3;j<14;j+=3)px(4+i*6,j,'#6a6e64')}F('#3e7a34',2,6,12,2);F('#3e7a34',2,11,12,2);px(13,7,'#2e5a24');return;
 case 'nuts':for(const[a,b]of[[4,4],[10,5],[6,10],[11,11]]){box(a-2,b-2,5,5,'#8a8c80');F('#26281f',a,b,1,1);px(a-2,b-2,'#c8cabf')}return;
 case 'bulb':ell(8,6,5,5,'#f0e8b0');ell(7,5,2,2,'#fffbea');F('#9a9a8a',6,10,4,4);for(let j=11;j<14;j+=2)F('#6a6e64',6,j,4,1);F('#3a3c34',7,14,2,1);ln(7,7,8,9,'#c9a54c');ln(9,7,8,9,'#c9a54c');return;
 case 'phone':box(4,1,8,14,'#26281f');box(5,2,6,9,'#1a3a4a');ln(6,3,9,8,'#2a5a6a');px(9,4,'#5a9aaa');F('#3a3c34',7,12,2,1);px(9,6,'#efe8cf');ln(6,9,10,5,'#8ab0c0');return;
 case 'tetriz':box(2,2,12,28,'#c84a2a');box(4,4,8,10,'#26281f');F('#8ab040',5,5,6,8);F('#3e6a20',6,10,2,2);F('#3e6a20',8,11,2,1);F('#3e6a20',7,6,2,1);
  F('#26281f',4,18,5,2);F('#26281f',5,17,2,4);ell(11,19,1.5,1.5,'#e2bb55');ell(9,22,1.5,1.5,'#e2bb55');for(let i=5;i<12;i+=2)px(i,27,'#8a2a1a');return;
 case 'drill':box(10,2,14,7,'#e2a020');F(TQ('#e2a020')[4],10,8,14,1);box(4,4,7,3,'#3a3c34');F('#9a9e98',1,5,4,1);poly([[9,15,19],[10,15,19],[11,16,20],[12,16,20],[13,17,21]],'#26281f');F('#e2a020',15,9,4,1);px(14,5,'#fff2b0');return;
 case 'wrench':box(6,6,4,22,'#9a9e98');for(let j=8;j<26;j+=3)px(7,j,'#c8cabf');box(3,1,10,6,'#9a9e98');F('#2a2c26',6,1,4,3);box(4,26,8,5,'#9a9e98');ell(8,28,1.5,1.5,'#2a2c26',1);return;
 case 'ophth':box(5,12,6,18,'#26281f');for(let j=14;j<28;j+=2)F('#3a3c34',6,j,4,1);box(3,2,10,10,'#3a3c34');ell(8,7,3,3,'#1a2a3a');px(7,6,'#8ab0e0');F('#c0392b',4,10,8,1);F('#9a9a8a',5,29,6,2);return;
 case 'defib':box(1,3,14,11,'#e2a020');F(TQ('#e2a020')[4],1,13,14,1);box(3,5,10,5,'#26281f');F('#3e9a34',4,7,8,1);px(6,6,'#3e9a34');px(8,8,'#3e9a34');F('#c0392b',3,11,4,2);F('#efe8cf',9,11,4,2);box(5,1,6,2,'#26281f');return;
 case 'diary':box(2,1,12,14,'#3e4a2e');F(TQ('#3e4a2e')[1],3,2,1,12);F('#c0392b',10,1,2,10);px(10,11,'#c0392b');px(11,12,'#c0392b');F('#e2bb55',5,5,4,4);F('#3e4a2e',6,6,2,2);F('#efe8cf',13,2,1,12);return;
 case 'horse':box(3,27,10,4,'#4e3820');F('#a8782a',5,12,7,9);F(TQ('#a8782a')[0],5,12,7,1);F('#8a5a1c',5,21,2,6);F('#8a5a1c',10,21,2,6);poly([[3,8,11],[4,7,11],[5,7,10],[6,6,10],[7,6,11],[8,7,12],[9,8,12],[10,9,12],[11,9,12]],'#a8782a');px(8,5,'#3a2a10');F('#6a4e20',11,3,2,9);px(12,13,'#8a5a1c');return;
 case 'cat':{box(6,25,20,6,'#2a2c26');F(TQ('#2a2c26')[0],6,25,20,1);ell(16,17,7,9,'#c9a54c');ell(16,7,5,5,'#c9a54c');poly([[1,12,13],[2,11,14],[3,11,14]],'#c9a54c');poly([[1,19,20],[2,18,21],[3,18,21]],'#c9a54c');
  F('#1e5a8a',14,6,1,1);F('#1e5a8a',18,6,1,1);F('#1e5a8a',12,14,8,2);F('#e8d890',16,18,1,6);ln(22,20,27,14,'#a8782a');px(13,4,'#fff2b0');return}
 case 'redcard':box(1,3,14,10,'#c0392b');F(TQ('#c0392b')[0],2,3,12,1);F('#e2bb55',3,6,3,3);F('#8a1a12',8,6,5,1);F('#8a1a12',8,8,4,1);F('#efe8cf',3,11,10,1);px(13,4,'#fff');return;
 case 'esmarch':{// 에스마르히: 감긴 고무 지혈대 + 고리
  ell(7,9,5.5,4.5,'#b84a2a');ell(7,9,3.5,2.5,'#8a3018',1);ell(7,9,1.5,1,'#5a1e0e',1);for(let i=3;i<12;i+=2)px(i,6,'#d87050');
  F('#b84a2a',11,4,4,2);px(14,4,'#d87050');F('#9a9a8a',12,11,3,3);x.clearRect(13,12,1,1);return}
 case 'morph':{// 모르핀 자동주사기
  ln(3,13,12,4,'#26281f');for(let i=0;i<8;i++){F('#2a3a6a',3+i,11-i,2,2);px(3+i,12-i,'#1a2448');px(4+i,10-i,'#4a5a90')}F('#efe8cf',6,8,2,2);px(7,8,'#c8cabf');
  F('#e2bb55',11,3,2,2);px(13,2,'#9a9a8a');px(14,1,'#c8cabf');F('#26281f',2,13,2,2);return}
 case 'cms':{// CMS: 말아 묶은 녹색 롤 파우치
  for(let j=3;j<14;j++){const v=(j-8.5)/5.5,tq=TQ('#4e6a3a'),kk=v<-.6?0:v<-.2?1:v>.6?4:v>.25?3:2;F(tq[kk],2,j,28,1)}
  for(const sx of[8,22]){F('#26281f',sx,2,3,13);F('#3a3c34',sx,2,1,13)}F('#efe8cf',13,6,6,5);F('#3e7a34',15,6,2,5);F('#3e7a34',13,8,6,1);px(1,8,'#3e5a2e');px(30,8,'#3e5a2e');return}
 case 'grizzly':{// 그리즐리 구급세트: 원본 고증 선명한 세이프티 오렌지-레드 의료 팩 + 3D 쿠션 음영 + 검은 지퍼/손잡이 + 흰 십자
  const OC='#d84e24',tt=TQ(OC),B4=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  // 상단 곡선형 검은 웨빙 손잡이
  for(let i=9;i<=22;i++){const yy=2+Math.round(Math.abs(i-15.5)*.35);F('#1c1e1a',i,yy,1,3);px(i,yy,'#42463e')}
  x.clearRect(11,4,10,3);
  // 둥근 3D 세이프티 오렌지 파우치 몸통 (좌상단 자연광 + 4×4 Bayer 디더)
  for(let j=0;j<23;j++){
   const v=j/22,cr=j<4?4-Math.sqrt(16-(3.5-j)**2):j>18?4-Math.sqrt(16-(j-18.5)**2):0;
   const L=Math.round(2+cr),R_=Math.round(29-cr);
   for(let i=L;i<=R_;i++){
    const u=(i-(L+R_)/2)/Math.max(1,(R_-L)/2),nx=u*.9,ny=(v-.45)*1.4,nz=Math.sqrt(Math.max(.1,1-nx*nx*.5-ny*ny*.4));
    const edge=(i===L||i===R_||j===0||j===22);
    const lv=nx*-.42+ny*-.55+nz*.72+(B4[(j&3)*4+(i&3)]/16-.5)*.14;
    px(i,6+j,tt[edge?(j===0?1:4):(lv>.68?0:lv>.44?1:lv>.2?2:lv>-.02?3:4)]);
   }
  }
  // 검은 나일론 지퍼 테두리 + 풀탭 + 상단 덮개 접촉 그림자
  F('#181a16',3,11,26,2);for(let i=5;i<27;i+=2)px(i,11,'#5e625a');F('#c9a54c',25,12,2,2);
  F('rgba(6,8,5,.4)',4,13,24,2);
  // 중앙 흰색 의료 십자 패치 + 하단 검은 트림
  F('rgba(6,8,5,.38)',10,16,12,10);box(10,15,12,10,'#1e201c');
  F('#f4f0e4',15,16,2,8);F('#f4f0e4',12,19,8,2);
  F('#1a1c18',4,26,24,2);return}
 case 'tape':ell(8,8,6,6,'#9a9e98');ell(8,8,3,3,'#5a5e54',1);ell(8,8,2,2,'#2a2c26',1);F('#9a9e98',11,12,4,3);px(14,14,'#c8cabf');ln(4,4,6,3,'#e0e4dc');return;
 case 'matches':box(2,4,12,9,'#c9a54c');box(3,5,10,5,'#efe8cf');F('#c0392b',4,6,8,2);F('#26281f',2,11,12,2);for(let i=3;i<13;i+=2)px(i,12,'#8a6420');F('#efe8cf',10,1,2,3);px(10,1,'#c0392b');px(11,1,'#c0392b');return;
 case 'tush':box(3,3,10,11,'#9a9e98');F(TQ('#9a9e98')[0],3,3,10,1);F('#6a6e64',3,5,10,1);F('#6a6e64',3,12,10,1);box(3,6,10,6,'#b8332a');F('#efe8cf',5,8,6,2);px(7,7,'#e2bb55');px(4,4,'#e0e4dc');return;
 case 'vodka':for(let j=11;j<30;j++){F('#c8dce4',4,j,8,1);px(4,j,'#f0f8fc');px(11,j,'#8aa4b0')}for(let j=4;j<11;j++){const w=j<7?4:4+(j-7)*1;F('#c8dce4',8-w/2|0,j,w,1)}F('#c0392b',6,1,4,3);F('#efe8cf',4,16,8,7);F('#c0392b',5,18,6,1);F('#3a6aa0',5,20,6,1);F('#8aa4b0',4,29,8,1);return;
 case 'ram':box(1,5,14,6,'#2e6a3a');for(let i=2;i<14;i+=3)box(i,6,2,3,'#26281f');for(let i=1;i<15;i+=1)px(i,11,i%2?BRS:'#8a6420');x.clearRect(8,11,1,1);return;
 case 'pcb':box(1,2,14,12,'#2e6a3a');F('#26281f',4,4,5,5);px(5,5,'#55594c');for(let i=0;i<4;i++){ln(9,5+i*2,14,5+i*2,'#c9a54c')}ln(3,10,8,10,'#c9a54c');ln(3,12,12,12,'#c9a54c');px(11,4,'#c0392b');px(12,9,'#efe8cf');return;
 case 'batt':box(2,4,28,10,'#2c2e28');F(TQ('#2c2e28')[0],3,4,26,1);box(5,1,4,3,'#c0392b');box(23,1,4,3,'#9a9a8a');F('#e2bb55',8,7,16,4);F('#26281f',10,8,12,2);px(6,2,'#ff8a7a');return;
 case 'roler':F('#9a9e98',6,0,4,16);for(let j=1;j<16;j+=2)px(7,j,'#c8cabf');ell(8,8,5,5,'#e2bb55');ell(8,8,3.5,3.5,'#1e3a5a',1);F('#efe8cf',8,5,1,3);F('#efe8cf',8,8,2,1);px(13,8,'#e2bb55');px(6,5,'#8ab0e0');return;
 case 'lion':{box(4,24,24,6,'#6a4e30');F(TQ('#6a4e30')[0],4,24,24,1);ell(15,17,10,7,'#a8782a');ell(9,11,6,6,'#a8782a');ell(9,11,3.5,3.5,'#c8963a');F('#3a2a10',7,10,1,1);px(10,10,'#3a2a10');
  F('#8a5a1c',8,20,3,5);F('#8a5a1c',20,20,3,5);ln(24,16,28,10,'#8a5a1c');ell(28,9,1.5,1.5,'#8a5a1c');px(6,7,'#f0d080');px(13,12,'#f0d080');return}
 case 'holo':box(2,4,12,8,'#26281f');F('#3a3c34',3,5,10,1);box(4,6,7,5,'#1a2a2a');F('#4fa0c0',5,7,5,3);px(7,8,'#ff3a2a');px(8,8,'#ff3a2a');box(12,6,3,4,'#3a3c34');F('#3a3c34',2,12,12,2);px(4,13,'#6c7064');px(11,13,'#6c7064');return;
 case 'brake':box(2,5,12,6,'#3a3c34');for(let i=4;i<12;i+=2){F('#0b0c08',i,5,1,2);F('#0b0c08',i,9,1,2)}F('#0b0c08',6,7,4,2);box(13,6,2,4,'#26281f');box(1,6,2,4,'#55594c');return;
 case 'agrip':box(2,3,12,3,'#26281f');for(let i=3;i<13;i+=2)px(i,3,'#0b0c08');poly([[6,4,9],[7,4,10],[8,5,11],[9,6,12],[10,7,13],[11,8,14],[12,9,14]],POL);F(TQ(POL)[4],9,12,6,1);return;
 case 'bolts':for(const[a,b]of[[3,3],[9,7],[4,10]]){ell(a+2,b+2,2.5,2.5,'#8a8c80');px(a+2,b+2,'#3a3c34');}ln(8,2,13,4,'#6c7064');ln(8,3,13,5,'#3a3c34');return;
 case 'wires':for(let r=0;r<3;r++)ell(7+r,8,6-r,5-r,['#b8332a','#3a6aa0','#c99a3c'][r],1);x.clearRect(7,7,3,2);ln(12,11,15,14,'#b8332a');px(15,15,BRS);px(14,15,BRS);return;
 case 'cig':box(1,4,14,10,'#efe8cf');F('#b8332a',1,6,14,4);F(TQ('#b8332a')[0],1,6,14,1);F('#efe8cf',6,7,4,2);px(7,7,'#c99a3c');F('#bdb69c',1,12,14,1);for(let i=2;i<14;i+=3)px(i,4,'#bdb69c');return;
 case 'hdd':box(1,2,14,12,'#8a8c84');ell(7,7,4,4,'#c8cabf');px(7,7,'#3a3c34');ln(8,8,12,11,'#3a3c34');F('#26281f',1,12,14,2);for(let i=2;i<14;i+=2)px(i,13,BRS);px(13,3,'#26281f');px(2,3,'#26281f');return;
 case 'gold':for(let a=0;a<20;a++){const th=a/20*PI*2,X=Math.round(8+Math.cos(th)*5.5),Y=Math.round(6+Math.sin(th)*4.5);px(X,Y,a%2?'#f0d878':'#c99a3c')}ell(8,12,2.5,3,'#e2bb55');px(7,11,'#fff2b0');return;
 case 'usb':box(4,6,8,9,'#2a5a8a');box(5,2,6,4,'#c8cabf');F('#26281f',6,3,1,1);F('#26281f',9,3,1,1);px(6,9,'#6fd0e0');ln(5,7,5,13,'#5a8ac0');px(9,12,'#e2bb55');return;
 case 'watch':F('#c99a3c',6,0,4,16);F('#8a6420',6,0,1,16);ell(8,8,5,5,'#e2bb55');ell(8,8,3.5,3.5,'#efe8cf',1);F('#26281f',8,5,1,4);F('#26281f',8,8,3,1);px(13,8,'#e2bb55');px(6,6,'#fff');return;
 case 'docs':box(1,3,14,11,'#c99a3c');box(1,2,6,2,'#c99a3c');box(2,5,12,8,'#efe8cf');for(let j=6;j<12;j+=2)F('#6a6a5a',3,j,8,1);F('#c0392b',9,10,4,2);px(12,6,'#c0392b');return;
 case 'btc':ell(8,8,6.5,6.5,'#e2bb55');ell(8,8,4.5,4.5,'#c99a3c',1);F('#8a6420',7,4,1,8);F('#8a6420',7,4,3,1);F('#8a6420',7,7,3,1);F('#8a6420',7,11,3,1);px(10,5,'#8a6420');px(10,6,'#8a6420');px(10,8,'#8a6420');px(10,9,'#8a6420');px(10,10,'#8a6420');px(5,5,'#fff2b0');return;
 case 'ledx':box(2,1,12,14,'#d8d6c8');box(4,3,8,6,'#26281f');F('#5aa040',5,4,6,4);F('#8ae060',6,5,2,1);ell(8,12,2,1.5,'#c0392b');px(4,11,'#26281f');px(12,11,'#26281f');return;
 case 'fuel':box(3,5,26,25,'#b8332a');F(TQ('#b8332a')[4],3,29,26,1);box(5,1,10,4,'#b8332a');x.clearRect(7,2,6,2);box(21,1,5,5,'#26281f');px(22,2,'#55594c');
  ln(6,9,26,27,TQ('#b8332a')[3]);ln(26,9,6,27,TQ('#b8332a')[3]);ln(6,10,26,28,TQ('#b8332a')[1]);F(TQ('#b8332a')[3],5,17,22,1);F('#efe8cf',11,14,10,6);F('#b8332a',12,16,8,2);return;
 case 'gpu':box(1,2,30,11,'#2a2c26');ell(8,7,4,4,'#3a3c34');ell(8,7,1.5,1.5,'#6c7064');ell(22,7,4,4,'#3a3c34');ell(22,7,1.5,1.5,'#6c7064');ln(6,5,10,9,'#1a1b16');ln(20,5,24,9,'#1a1b16');F('#c0392b',14,3,2,9);F('#e2bb55',3,13,24,2);for(let i=4;i<26;i+=2)px(i,14,'#8a6420');F('#9a9a8a',29,4,2,8);return;
 case 'vase':ell(16,20,11,10,'#3a6aa0');box(11,2,10,4,'#3a6aa0');ell(16,9,5,3,'#3a6aa0');F('#efe8cf',6,18,20,2);for(let i=7;i<26;i+=3)px(i,22,'#efe8cf');ln(10,13,8,25,'#6a9ad0');box(11,29,10,2,'#26466a');return;
 case 'xmag':drawMag(x,W,H,'#6a5a3a',120);for(let j=8;j<26;j+=5)px(5,j,'#c0392b');return;
 case 'rub':for(let n=0;n<3;n++){box(1,4+n*3,14,6,'#5aa040');F(TQ('#5aa040')[3],3,6+n*3,10,1);}ell(8,11,2,2,'#2f6a22');px(3,12,'#efe8cf');px(12,12,'#efe8cf');return;
 case 'adren':{// 아드레날린: 노란 자동주사기
  ln(3,13,12,4,'#26281f');for(let i=0;i<8;i++){F('#c9a020',3+i,11-i,2,2);px(3+i,12-i,'#8a6a10');px(4+i,10-i,'#f0d060')}F('#c0392b',6,8,2,2);
  F('#26281f',11,3,2,2);px(13,2,'#9a9a8a');px(14,1,'#c8cabf');F('#c0392b',2,13,2,2);return}
 case 'calok':{// 칼록-B: 파란 몸통 + 흰 띠 + 노즐
  box(3,5,10,6,'#2a5aa0');F('#efe8cf',6,5,2,6);F(TQ('#2a5aa0')[0],4,5,8,1);box(12,6,3,4,'#3a3c34');px(14,7,'#9a9a8a');box(1,6,3,4,'#26281f');px(2,7,'#55594c');F('#c0392b',9,7,2,2);return}
 case 'afak':{// AFAK: 사막색 작은 파우치 + 빨간 손잡이 + 적십자
  box(2,4,12,10,'#8a7a52');F(TQ('#8a7a52')[3],3,13,10,1);for(let i=3;i<13;i+=2)px(i,5,TQ('#8a7a52')[4]);F('#c0392b',5,2,6,2);px(6,2,'#e05a4a');
  F('#efe8cf',7,7,2,5);F('#efe8cf',5,9,6,1);F('#c0392b',7,8,2,3);F('#c0392b',6,9,4,1);px(3,12,BRS);return}
 case 'etg':{// eTG-change: 에메랄드 녹색 자동주사기
  ln(3,13,12,4,'#26281f');for(let i=0;i<8;i++){F('#2ea050',3+i,11-i,2,2);px(3+i,12-i,'#1a6a30');px(4+i,10-i,'#70e890')}F('#efe8cf',6,8,2,2);
  F('#2ea050',11,3,2,2);px(13,2,'#9a9a8a');px(14,1,'#c8cabf');F('#1a6a30',2,13,2,2);return}
 case 'sj6':{// SJ6: 선명한 코발트 블루 스태미나 주사기
  ln(3,13,12,4,'#26281f');for(let i=0;i<8;i++){F('#2a72c8',3+i,11-i,2,2);px(3+i,12-i,'#1a4684');px(4+i,10-i,'#78b8ff')}F('#efe8cf',6,8,2,2);
  F('#2a72c8',11,3,2,2);px(13,2,'#9a9a8a');px(14,1,'#c8cabf');F('#1a4684',2,13,2,2);return}
 case 'zagustin':{// 자구스틴: 보라색 지혈 자동주사기
  ln(3,13,12,4,'#26281f');for(let i=0;i<8;i++){F('#7c3aa8',3+i,11-i,2,2);px(3+i,12-i,'#4a1f6a');px(4+i,10-i,'#c080f0')}F('#efe8cf',6,8,2,2);
  F('#7c3aa8',11,3,2,2);px(13,2,'#9a9a8a');px(14,1,'#c8cabf');F('#4a1f6a',2,13,2,2);return}
 case 'moonshine':{// 봉쇄구역 밀주: 호박색 굵은 유리병 + 코르크 + 종이 라벨
  for(let j=10;j<30;j++){F('#c89236',3,j,10,1);px(3,j,'#f0c468');px(12,j,'#7a5216')}
  for(let j=4;j<10;j++){const w=j<7?4:4+(j-7)*2;F('#c89236',8-w/2|0,j,w,1)}
  F('#8a5a2a',6,1,4,3);F('#efe8cf',4,15,8,8);F('#26281f',5,17,6,1);F('#b8332a',6,19,4,2);return}
 case 'goldstar':{// 골든스타 연고: 둥근 빨간 틴 케이스 + 노란 별
  ell(8,8,6,6,'#c0392b');ell(8,8,4.8,4.8,'#d84a38',1);F('#e2bb55',7,5,2,6);F('#e2bb55',5,7,6,2);px(8,8,'#fff2b0');return}
 case 'intel':{// 기밀 정보 폴더: 크라프트 서류철 + 붉은 기밀 도장 + 클립
  box(2,2,12,27,'#b08e52');F(TQ('#b08e52')[0],3,2,10,1);F('#efe8cf',4,5,8,20);
  for(let j=7;j<22;j+=3)F('#5a5a52',5,j,6,1);F('#c0392b',5,11,6,4);F('#efe8cf',6,12,4,2);F('#9a9e98',10,1,2,4);return}
 case 'bluecard':box(1,3,14,10,'#2a64a8');F('#5898e0',2,3,12,1);F('#e2bb55',3,6,3,3);F('#1a3c68',8,6,5,1);F('#1a3c68',8,8,4,1);F('#efe8cf',3,11,10,1);px(13,4,'#fff');return;
 case 'greencard':box(1,3,14,10,'#2c7a44');F('#58b874',2,3,12,1);F('#e2bb55',3,6,3,3);F('#1a4a28',8,6,5,1);F('#1a4a28',8,8,4,1);F('#efe8cf',3,11,10,1);px(13,4,'#fff');return;
 case 'violetcard':box(1,3,14,10,'#6c3898');F('#9e68cc',2,3,12,1);F('#e2bb55',3,6,3,3);F('#3e1c5c',8,6,5,1);F('#3e1c5c',8,8,4,1);F('#efe8cf',3,11,10,1);px(13,4,'#fff');return;
 case 'yellowcard':box(1,3,14,10,'#c8a028');F('#f0d060',2,3,12,1);F('#26281f',3,6,3,3);F('#7a5e10',8,6,5,1);F('#7a5e10',8,8,4,1);F('#efe8cf',3,11,10,1);px(13,4,'#fff');return;
 case 'gpcoin':ell(8,8,6,6,'#b8bcc4');ell(8,8,4.5,4.5,'#e2bb55',1);F('#8a6420',5,6,2,4);F('#8a6420',9,6,2,4);px(6,5,'#fff2b0');return;
 case 'skull':{for(let a=0;a<20;a++){const th=a/20*PI*2,X=Math.round(8+Math.cos(th)*4.5),Y=Math.round(10+Math.sin(th)*4);px(X,Y,a%2?'#f0d878':'#c99a3c')}box(5,2,6,6,'#e2bb55');px(6,4,'#1a1b16');px(9,4,'#1a1b16');F('#8a6420',6,7,4,1);return}
 case 'mule':{ln(3,13,12,4,'#26281f');for(let i=0;i<8;i++){F('#c85a22',3+i,11-i,2,2);px(3+i,12-i,'#8a3812');px(4+i,10-i,'#f09458')}F('#efe8cf',6,8,2,2);F('#c85a22',11,3,2,2);px(13,2,'#9a9a8a');px(14,1,'#c8cabf');F('#8a3812',2,13,2,2);return}
 case 'razor':{const x0=3;box(x0,4,26,6,'#6e4a30');F('#986844',x0+1,5,24,1);box(x0-1,3,4,8,'#4a3220');box(x0+22,2,5,10,'#4a3220');F('#c8e8ff',x0+26,4,1,6);box(x0+10,1,4,3,'#6e4a30');for(const ox of[x0+6,x0+16]){box(ox,10,4,4,'#26281f')}return}
 case 'se5':{box(2,2,12,3,'#26281f');poly([[5,5,9],[6,5,10],[7,6,11],[8,6,11],[9,7,11],[10,7,11],[11,8,11],[12,8,11]],'#32342c');F('#1a1c18',7,7,2,4);return}
 case 'sup762x39':{box(2,4,26,8,'#3a3c34');F('#5c6054',3,5,24,1);for(let i=5;i<26;i+=3){F('#242620',i,6,1,4);px(i+1,8,'#181a16')}box(1,6,2,4,'#9a9a8a');return}
 case 'veritas':{poly([[2,5,10],[3,4,11],[4,3,12],[5,3,12],[6,4,11],[7,4,11],[8,5,10],[9,5,10],[10,6,9],[11,6,9],[12,7,8]],'#c0392b');F('#e2bb55',6,5,4,3);return}
 case 'raven':{box(4,26,8,4,'#4a3820');ell(8,17,4,6,'#c99a3c');ell(8,8,3,3,'#e2bb55');F('#c99a3c',10,8,4,2);F('#8a6420',6,22,4,4);px(7,7,'#1a1b16');return}
 case 'mtube':{for(let j=3;j<29;j++){const c=j%3===0?'#5c6454':'#78826e';F(c,4,j,8,1);px(4,j,'#9ea894');px(11,j,'#3a4034')}F('#9a9e98',3,2,10,2);F('#9a9e98',3,28,10,2);return}
 case 'aesa':{box(2,2,28,28,'#4e5842');F(TQ('#4e5842')[0],3,2,26,1);box(5,5,22,18,'#2a3028');for(let j=7;j<21;j+=3)for(let i=7;i<25;i+=3)F('#c99a3c',i,j,2,2);F('#c0392b',6,25,4,3);F('#48c858',12,25,4,3);F('#9a9e98',20,25,6,3);return}
 case 'ibuprofen':{box(4,1,8,3,'#e05878');box(4,4,8,11,'#efe8cf');F('#e05878',4,7,8,4);F('#fff',5,8,6,2);F('#bdb69c',4,14,8,1);return}
 case 'vpx':{box(2,2,12,12,'#2c3844');F('#4c6074',3,2,10,1);F('#c99a3c',4,4,8,6);F('#26281f',5,5,6,4);px(6,6,'#48e068');F('#e2bb55',3,13,10,1);return}
 case 'virtex':{box(2,3,12,10,'#2e5a38');box(4,5,8,6,'#1e2024');F('#c99a3c',5,6,6,4);for(let i=3;i<13;i+=2){px(i,2,BRS);px(i,13,BRS)}return}
 case 'mcb':{box(1,2,14,12,'#1e4a3a');F('#26281f',3,4,4,4);F('#26281f',9,4,4,4);F('#c99a3c',2,10,12,2);px(7,6,'#e2bb55');px(12,10,'#c0392b');return}
 case 'vudu':{const x0=3;box(x0,4,26,6,'#26281f');F('#42463c',x0+1,5,24,1);box(x0-1,3,4,8,'#1c1e18');box(x0+22,2,5,10,'#1c1e18');F('#c8e8ff',x0+26,4,1,6);box(x0+10,1,4,3,'#3a3c34');for(const ox of[x0+6,x0+16])box(ox,10,4,4,'#26281f');return}
 case 'rk2':{box(4,2,8,3,'#26281f');box(5,5,6,23,'#2c2e28');for(let j=7;j<26;j+=3)F('#1a1c18',6,j,4,1);F('#5c6054',5,26,6,2);return}
 case 'vaseline':{box(3,3,10,3,'#2a5aa0');box(3,6,10,8,'#efe8cf');F('#2a5aa0',4,8,8,4);F('#efe8cf',6,9,4,2);return}
 case 'alu_splint':{for(let i=0;i<3;i++)box(2+i*4,2,3,12,'#a4a8a0');F('#2a5aa0',2,5,12,2);F('#2a5aa0',2,10,12,2);return}
 case 'prokill':{ell(8,8,5.5,5.5,'#e2bb55');ell(8,8,3.8,3.8,'#c0392b',1);F('#efe8cf',7,5,2,6);F('#efe8cf',5,7,6,2);return}
 case 'nixxor':{ell(8,8,6,6,'#26281f');ell(8,8,4.2,4.2,'#2a4a68',1);ell(7,7,2,2,'#68b8e0',1);px(6,6,'#fff');return}
 case 'iridium':{box(2,2,12,12,'#3a4236');box(4,4,8,8,'#1a2632');ell(8,8,2.8,2.8,'#e2a020',1);px(7,7,'#fff2b0');F('#c99a3c',2,13,12,1);return}
 case 'meldonin':{ln(3,13,12,4,'#26281f');for(let i=0;i<8;i++){F('#2c8c84',3+i,11-i,2,2);px(3+i,12-i,'#1a5a54');px(4+i,10-i,'#70e0d4')}F('#efe8cf',6,8,2,2);F('#2c8c84',11,3,2,2);px(13,2,'#9a9a8a');px(14,1,'#c8cabf');F('#1a5a54',2,13,2,2);return}
 case 'rfid':{box(2,2,12,12,'#2e343c');F('#4c5460',3,2,10,1);box(4,4,8,5,'#1c2a3a');F('#48e068',5,5,4,2);F('#c0392b',10,5,1,2);F('#9a9e98',4,10,8,2);return}
 case 'mcable':{box(2,5,28,6,'#3a4434');for(let i=6;i<26;i+=4)F('#242a20',i,5,2,6);box(1,4,4,8,'#9a9e98');box(27,4,4,8,'#9a9e98');return}
 case 'sugar':{box(2,3,12,10,'#3a6aa0');F('#efe8cf',3,4,10,6);F('#c0392b',5,5,6,2);F('#e2bb55',4,8,8,1);F('#26466a',2,12,12,1);return}
 case 'obdolbos':{ln(3,13,12,4,'#26281f');for(let i=0;i<8;i++){F('#c83858',3+i,11-i,2,2);px(3+i,12-i,'#7a1c32');px(4+i,10-i,'#ff7898')}F('#e2bb55',6,8,2,2);F('#c83858',11,3,2,2);px(13,2,'#9a9a8a');px(14,1,'#c8cabf');F('#7a1c32',2,13,2,2);return}
 case 'gyro':{ell(8,8,6,6,'#5c6268');ell(8,8,4.2,4.2,'#26281f',1);ell(8,8,2.2,2.2,'#c99a3c',1);px(8,8,'#fff2b0');F('#9a9e98',7,1,2,2);F('#9a9e98',7,13,2,2);return}
 case 'therm':{box(5,2,6,12,'#8a8e88');F('#26281f',7,3,2,8);F('#c0392b',7,7,2,4);ell(8,12,2,2,'#c0392b',1);return}
 case 'rooster':{box(4,12,8,3,'#4a3820');ell(8,8,4,4,'#e2bb55');F('#c0392b',7,2,3,2);F('#c99a3c',11,6,2,2);px(9,6,'#1a1b16');return}
 case 'whiskey':{for(let j=10;j<30;j++){F('#8c4a1c',3,j,10,1);px(3,j,'#c87a38');px(12,j,'#52280c')}for(let j=4;j<10;j++){const w=j<7?4:4+(j-7)*2;F('#8c4a1c',8-w/2|0,j,w,1)}F('#26281f',6,1,4,3);F('#1a1b16',4,15,8,8);F('#efe8cf',5,17,6,1);F('#e2bb55',5,19,6,2);return}
 case 'exps3':{box(2,4,12,8,'#6a5e44');F('#8a7a5a',3,5,10,1);box(4,6,7,5,'#1a2a2a');F('#4fa0c0',5,7,5,3);px(7,8,'#ff3a2a');F('#26281f',2,12,12,2);return}
 case 'shift_g':{box(2,2,12,3,'#26281f');ln(6,5,10,13,'#3a3c34');ln(7,5,11,13,'#5c6054');ln(8,5,12,13,'#26281f');return}
 case 'p22':{ln(3,13,12,4,'#26281f');for(let i=0;i<8;i++){F('#4a90c8',3+i,11-i,2,2);px(3+i,12-i,'#285884');px(4+i,10-i,'#90d0ff')}F('#e2bb55',6,8,2,2);F('#4a90c8',11,3,2,2);px(13,2,'#9a9a8a');px(14,1,'#c8cabf');F('#285884',2,13,2,2);return}
 case 'badge':{ell(8,8,5.5,5.5,'#e2bb55');F('#c99a3c',7,2,2,12);F('#c99a3c',2,7,12,2);ell(8,8,2.5,2.5,'#fff2b0',1);return}
 case 'clock':{box(4,4,24,24,'#6a4a24');F('#8c6434',5,4,22,1);ell(16,16,8,8,'#efe8cf');F('#26281f',16,10,1,6);F('#26281f',16,16,5,1);box(3,27,26,3,'#4a3218');return}
 case 'ssd':{box(2,3,12,10,'#2a3038');F('#4a5460',3,3,10,1);F('#e2bb55',4,5,8,3);F('#4fa0c0',4,9,5,2);F('#c99a3c',3,13,10,1);return}
 case 'ahf1m':{ln(3,13,12,4,'#26281f');for(let i=0;i<8;i++){F('#d8d4c4',3+i,11-i,2,2);px(3+i,12-i,'#9c9888');px(4+i,10-i,'#ffffff')}F('#c0392b',6,8,2,2);F('#c0392b',11,3,2,2);px(13,2,'#9a9a8a');px(14,1,'#c8cabf');F('#26281f',2,13,2,2);return}
 case 'tank_batt':{box(3,5,58,24,'#444c34');F('#626c4c',4,5,56,1);box(10,1,8,4,'#c0392b');box(46,1,8,4,'#9a9a8a');for(let i=8;i<56;i+=12)box(i,10,8,14,'#2e3424');F('#e2bb55',24,14,16,6);return}
 case 'goldegg':{ell(8,9,4.5,6,'#e2bb55');ell(7,7,1.8,2.2,'#fff2b0',1);F('#c99a3c',4,14,8,1);return}
 case 'mflash':{box(4,5,8,10,'#3e4a32');box(5,1,6,4,'#c8cabf');F('#26281f',6,2,1,1);F('#26281f',9,2,1,1);F('#e2bb55',5,8,6,3);px(7,12,'#c0392b');return}
 case 't1':{box(4,5,8,6,'#26281f');F('#4fa0c0',6,6,4,3);px(8,7,'#ff3a2a');box(5,11,6,3,'#3a3c34');return}
 case 'b25u':{box(2,2,12,3,'#26281f');poly([[5,4,8],[6,5,9],[7,6,10],[8,7,11],[9,8,12],[10,9,13],[11,10,13]],'#2c2e28');return}
 case 'sup_rc2':{box(2,5,26,6,'#8e7e5e');F('#b09e7a',3,5,24,1);for(let i=7;i<24;i+=5)F('#5c5038',i,6,1,4);box(1,6,2,4,'#26281f');return}
 case 'trimadol':{ln(3,13,12,4,'#26281f');for(let i=0;i<8;i++){F('#e08a24',3+i,11-i,2,2);px(3+i,12-i,'#9c5a10');px(4+i,10-i,'#ffc870')}F('#efe8cf',6,8,2,2);F('#e08a24',11,3,2,2);px(13,2,'#9a9a8a');px(14,1,'#c8cabf');F('#9c5a10',2,13,2,2);return}
 case 'w_repkit':{box(2,3,28,10,'#465038');F('#62704e',3,3,26,1);box(11,1,10,3,'#26281f');F('#c99a3c',5,6,6,4);F('#9a9e98',13,7,12,2);F('#c8cabf',13,6,3,4);F('#c8cabf',23,6,3,4);F('#26281f',4,12,24,1);return}
 case 'dogtag':{ln(4,2,8,5,'#9a9e98');ln(8,5,11,2,'#9a9e98');box(4,5,8,9,'#b8bec4');F('#e4eaee',5,6,6,1);F('#6c7278',5,8,5,1);F('#6c7278',5,10,6,1);F('#6c7278',5,12,4,1);px(8,6,'#26281f');return}
 case 'ear_gssh':case 'ear_comtac2':case 'ear_comtac4':{const ec=d.col||'#3c4434';for(let a=0;a<=18;a++){const th=PI+a/18*PI,ex=Math.round(16+Math.cos(th)*11),ey=Math.round(16+Math.sin(th)*11);F('#22241e',ex-1,ey-1,3,3);px(ex,ey,'#4e5246')}box(3,14,7,12,ec);box(22,14,7,12,ec);F('#1a1c18',9,16,2,8);F('#1a1c18',21,16,2,8);F('#9a9e98',5,17,2,2);F('#9a9e98',25,17,2,2);ln(6,24,14,28,'#26281f');F('#1a1c18',13,27,4,3);return}
 case 'pfilter':{box(2,3,12,10,'#46503c');F('#687458',3,3,10,1);for(let i=4;i<12;i+=2)F('#242820',i,5,1,6);F('#c99a3c',2,12,12,1);return}
 case 'tnt':{box(2,4,12,8,'#a83228');F('#c84a3e',3,4,10,1);F('#efe8cf',4,6,8,4);F('#26281f',5,7,6,2);return}
 case 'condmilk':{box(3,2,10,12,'#2a5aa0');F('#efe8cf',3,5,10,6);F('#2a5aa0',5,7,6,2);F('#9a9e98',3,2,10,1);F('#9a9e98',3,13,10,1);return}
 case 'perfotoran':{ln(3,13,12,4,'#26281f');for(let i=0;i<8;i++){F('#2c68b8',3+i,11-i,2,2);px(3+i,12-i,'#1a3e74');px(4+i,10-i,'#70b8ff')}F('#c0392b',6,8,2,2);F('#2c68b8',11,3,2,2);px(13,2,'#9a9a8a');px(14,1,'#c8cabf');F('#1a3e74',2,13,2,2);return}
 case 'ratchet':{box(2,6,22,4,'#9a9e98');F('#cfd4d8',3,6,20,1);ell(25,8,4,4,'#6c7068');ell(25,8,1.5,1.5,'#26281f',1);box(1,5,8,6,'#c0392b');return}
 case 't7':{box(3,4,26,9,'#2c2e28');F('#4a4e46',4,4,24,1);ell(9,8,3.5,3.5,'#1c2228');ell(23,8,3.5,3.5,'#1c2228');px(8,7,'#e2a020');px(22,7,'#e2a020');box(13,2,6,3,'#5c6054');return}
 case 'gphonex':{box(4,1,8,14,'#222428');box(5,2,6,11,'#1c3448');F('#4fa0c0',6,4,4,2);F('#8bc34a',6,7,3,2);px(7,13,'#9a9e98');return}
 case 'pk06':{box(3,7,10,4,'#26281f');F('#4fa0c0',5,4,6,3);px(8,5,'#ff3a2a');return}
 case 'heracqr':{box(2,2,12,3,'#26281f');box(4,5,8,8,'#2c2e28');F('#1a1c18',6,7,4,4);return}
 case 'sup_hyb':{box(2,5,26,6,'#26281f');F('#42463c',3,5,24,1);F('#c99a3c',20,6,3,4);box(1,6,2,4,'#9a9a8a');return}
 case 'l1stim':{ln(3,13,12,4,'#26281f');for(let i=0;i<8;i++){F('#d8a828',3+i,11-i,2,2);px(3+i,12-i,'#8c6a12');px(4+i,10-i,'#ffe078')}F('#2a5aa0',6,8,2,2);F('#d8a828',11,3,2,2);px(13,2,'#9a9a8a');px(14,1,'#c8cabf');F('#8c6a12',2,13,2,2);return}
 case 'wfilter':{box(4,2,24,28,'#2a689c');F('#5298d0',5,2,22,1);box(8,8,16,16,'#efe8cf');F('#2a689c',11,11,10,10);F('#5298d0',13,13,6,6);return}
 case 'deltap':{box(3,6,10,5,'#26281f');F('#4fa0c0',5,7,6,3);px(8,8,'#ff3a2a');return}
 case 'rvg':{box(3,2,10,3,'#26281f');box(5,5,6,9,'#2c2e28');for(let j=7;j<13;j+=2)F('#1a1c18',6,j,4,1);return}
 case 'sup_mini':{box(2,5,12,6,'#26281f');F('#42463c',3,5,10,1);for(let i=5;i<12;i+=3)F('#1a1c18',i,6,1,4);return}
 case 'xtg12':{ln(3,13,12,4,'#26281f');for(let i=0;i<8;i++){F('#e0e0d4',3+i,11-i,2,2);px(3+i,12-i,'#a8a89c');px(4+i,10-i,'#ffffff')}F('#48c858',6,8,2,2);F('#48c858',11,3,2,2);px(13,2,'#9a9a8a');px(14,1,'#c8cabf');F('#26281f',2,13,2,2);return}
 case 'sdiary':{box(3,1,10,14,'#2c3844');F('#4c6074',4,2,1,12);F('#e2bb55',6,5,4,3);F('#efe8cf',12,2,1,12);return}
 case 'chainlet':{for(let a=0;a<20;a++){const th=a/20*PI*2,X=Math.round(8+Math.cos(th)*5),Y=Math.round(8+Math.sin(th)*5);px(X,Y,a%2?'#cfd4d8':'#8a9096')}return}
 case 'thermite':{box(3,3,10,11,'#a83228');F('#e2bb55',3,6,10,4);F('#26281f',5,7,6,2);F('#9a9e98',4,2,8,1);return}
 case 'elcan':{const x0=3;box(x0,4,25,6,'#3a3830');F('#5c584c',x0+1,5,23,1);box(x0-1,3,5,8,'#2c2a22');box(x0+20,2,6,10,'#2c2a22');F('#4fa0c0',x0+25,4,1,6);box(x0+7,10,10,3,'#26281f');return}
 case 'btg3':{ln(3,13,12,4,'#26281f');for(let i=0;i<8;i++){F('#e2d038',3+i,11-i,2,2);px(3+i,12-i,'#9c8a18');px(4+i,10-i,'#fff698')}F('#2a5aa0',6,8,2,2);F('#e2d038',11,3,2,2);px(13,2,'#9a9a8a');px(14,1,'#c8cabf');F('#9c8a18',2,13,2,2);return}
 case 'mgt':{box(4,3,8,25,'#545c4c');F('#7a8470',5,3,6,1);F('#26281f',4,9,8,8);F('#c99a3c',5,11,6,4);F('#9a9e98',3,2,10,2);F('#9a9e98',3,27,10,2);return}
 case 'alyonka':{box(2,2,12,12,'#c88438');F('#a83228',2,2,12,4);F('#efe8cf',4,7,8,5);F('#4a2812',5,8,6,3);return}
 case 'hamr':{const x0=3;box(x0,5,25,6,'#26281f');F('#42463c',x0+1,5,23,1);box(x0+8,2,8,4,'#32342c');px(x0+12,4,'#ff3a2a');F('#4fa0c0',x0+25,5,1,5);return}
 case 'rk0':{box(3,2,10,3,'#26281f');box(5,5,6,9,'#3a3c34');F('#1a1c18',6,7,4,5);return}
 case 'sj1':{ln(3,13,12,4,'#26281f');for(let i=0;i<8;i++){F('#c83838',3+i,11-i,2,2);px(3+i,12-i,'#7a1c1c');px(4+i,10-i,'#ff7878')}F('#efe8cf',6,8,2,2);F('#c83838',11,3,2,2);px(13,2,'#9a9a8a');px(14,1,'#c8cabf');F('#7a1c1c',2,13,2,2);return}
 case 'gzippo':{box(4,6,8,9,'#e2bb55');F('#fff2b0',5,7,1,7);box(4,3,8,3,'#c99a3c');F('#26281f',4,6,8,1);ell(8,1.5,1.5,1.5,'#ff9838');return}
 case 'valday':{const x0=3;box(x0,4,26,6,'#26281f');F('#42463c',x0+1,5,24,1);box(x0-1,3,5,8,'#1c1e18');box(x0+21,2,6,10,'#1c1e18');F('#c8e8ff',x0+26,4,1,6);return}
 case 'se5_t':{box(2,2,12,3,'#26281f');poly([[5,5,9],[6,5,10],[7,6,11],[8,6,11],[9,7,11],[10,7,11],[11,8,11],[12,8,11]],'#968868');return}
 case 'sup_saker':{box(2,5,26,6,'#2c2e28');F('#4c5048',3,5,24,1);for(let i=6;i<25;i+=4)F('#1a1c18',i,6,2,4);return}
 case 'pnb':{ln(3,13,12,4,'#26281f');for(let i=0;i<8;i++){F('#489c68',3+i,11-i,2,2);px(3+i,12-i,'#286240');px(4+i,10-i,'#8cf0b0')}F('#e2bb55',6,8,2,2);F('#489c68',11,3,2,2);px(13,2,'#9a9a8a');px(14,1,'#c8cabf');F('#286240',2,13,2,2);return}
 case 'kektape':{ell(8,8,6,6,'#efe8cf');ell(8,8,3.2,3.2,'#c0392b',1);ell(8,8,1.8,1.8,'#26281f',1);return}
 case 'eslamp':{box(5,2,6,8,'#e8f4f8');F('#c8dce4',7,2,2,8);box(5,10,6,4,'#9a9e98');F('#6c7068',6,12,4,2);return}
 case 'bvase':{ell(16,20,10,9,'#a8782a');box(11,3,10,4,'#a8782a');ell(16,9,5,3,'#c99a3c');F('#e2bb55',7,18,18,2);box(11,29,10,2,'#6a4a16');return}
 case 'tango6':{const x0=3;box(x0,4,26,6,'#8e7e5e');F('#b09e7a',x0+1,5,24,1);box(x0-1,3,5,8,'#6a5e44');box(x0+21,2,6,10,'#6a5e44');F('#c8e8ff',x0+26,4,1,6);return}
 case 'afg_t':{box(2,3,12,3,'#26281f');poly([[6,4,9],[7,4,10],[8,5,11],[9,6,12],[10,7,13],[11,8,14]],'#968868');return}
 case 'sup_nt4':{box(2,5,25,6,'#3a3c34');F('#5c6054',3,5,23,1);for(let i=5;i<24;i+=3)px(i,8,'#1a1c18');return}
 case 'ai2_p':{box(2,3,12,11,'#c85a22');F('#f08a4a',3,3,10,1);F('#f4ecd8',5,7,6,5);F('#c0392b',7,7,2,5);F('#c0392b',6,9,4,2);return}
 case 'mparts':{box(2,4,5,8,'#7c8288');box(8,3,6,5,'#9a9e98');box(8,9,5,4,'#5c6268');px(4,6,'#cfd4d8');px(10,5,'#26281f');return}
 case 'pgauge':{ell(8,7,5.5,5.5,'#c99a3c');ell(8,7,4,4,'#efe8cf',1);ln(8,7,10,5,'#c0392b');box(6,12,4,3,'#8a6420');return}
 case 'medal':{box(5,1,6,6,'#c0392b');F('#e2bb55',7,1,2,6);ell(8,10,4.5,4.5,'#e2bb55');F('#c99a3c',7,8,2,4);px(7,9,'#fff2b0');return}
 case 'blackcard':box(1,3,14,10,'#24262a');F('#4a4e56',2,3,12,1);F('#e2bb55',3,6,3,3);F('#4fa0c0',8,6,5,1);F('#4fa0c0',8,8,4,1);F('#efe8cf',3,11,10,1);px(13,4,'#48e068');return;
 case 'surv12':{// Surv12: 3x1 긴 올리브 야전 수술 케이스
  box(1,3,46,10,'#545e3e');F(TQ('#545e3e')[0],2,3,44,1);F(TQ('#545e3e')[4],1,8,46,1);F(TQ('#545e3e')[1],1,9,46,1);
  F('#26281f',18,1,12,1);F('#26281f',17,2,1,2);F('#26281f',30,2,1,2);
  for(const lx_ of[4,14,31,41])box(lx_,6,3,4,'#26281f');
  box(20,5,8,6,'#c0392b');F('#efe8cf',23,6,2,4);F('#efe8cf',22,7,4,2);return}
 case 'wine_asap':{// ASAP 빈티지 와인: 짙은 녹색 병 + 금박 목 + 적갈색 라벨
  for(let j=11;j<30;j++){F('#1f3d26',4,j,8,1);px(4,j,'#3a6442');px(11,j,'#122416')}
  for(let j=4;j<11;j++){const w=j<7?4:4+(j-7);F('#1f3d26',8-w/2|0,j,w,1)}
  F('#c99a3c',6,1,4,4);px(7,1,'#f0d878');F('#8a2222',4,16,8,7);F('#efe8cf',5,18,6,2);F('#e2bb55',5,21,6,1);return}
 case 'coffee_maniac':{// 커피 매니악 원두 캔: 붉은 원통 캔 + 금 뚜껑 + 원두 엠블럼
  box(3,3,10,12,'#8c2c24');F(TQ('#8c2c24')[0],4,3,8,1);F('#c99a3c',3,2,10,2);px(5,2,'#f0d878');
  F('#efe8cf',4,6,8,6);ell(8,9,2.2,2.4,'#4a2812',1);ln(8,7,8,11,'#241208');F('#5a1a14',3,14,10,1);return}
 case 'tg_hdd':{// 테라그룹 기밀 드라이브: 진청/흰색 암호화 드라이브 + 상태 LED
  box(1,2,14,12,'#263848');F(TQ('#263848')[0],2,2,12,1);box(3,4,10,6,'#d8e2e8');
  F('#2a6898',4,5,3,4);F('#2a6898',8,5,4,1);F('#2a6898',8,7,3,2);
  F('#26281f',1,12,14,2);px(3,11,'#48e068');px(5,11,'#e2bb55');for(let i=7;i<14;i+=2)px(i,13,BRS);return}
 case 'cpu':{// CPU: 금 핀 + 은 뚜껑
  F('#2a5a3a',2,2,12,12);for(let i=3;i<13;i+=2){px(i,1,BRS);px(i,14,BRS);px(1,i,BRS);px(14,i,BRS)}box(4,4,8,8,'#b8bab0');F(TQ('#b8bab0')[3],5,10,6,1);px(5,5,'#efe8cf');px(10,10,'#26281f');return}
 case 'fan':{// 쿨러: 사각 틀 + 날개
  box(1,1,14,14,'#3a3c34');ell(8,8,6,6,'#1a1b16',1);for(const[a,b]of[[8,3],[13,8],[8,13],[3,8]])ln(8,8,a,b,'#6c7064');ell(8,8,2,2,'#9a9a8a');px(2,2,'#9a9a8a');px(13,2,'#9a9a8a');px(2,13,'#9a9a8a');px(13,13,'#9a9a8a');return}
 case 'radio':{// 무전기: 안테나 + 몸체 + 스피커 격자
  F('#26281f',4,1,2,9);px(4,1,'#55594c');box(8,2,3,4,'#3a3c34');px(9,3,'#c0392b');box(3,8,10,22,'#4a5236');F(TQ('#4a5236')[0],4,8,8,1);
  F('#1a2a1a',5,11,6,4);px(6,12,'#8bc34a');for(let j=18;j<27;j+=2)for(let i=5;i<11;i+=2)px(i,j,'#26281f');F(TQ('#4a5236')[4],3,29,10,1);return}
 case 'zippo':{// 라이터: 은색 몸체 + 뚜껑 + 바람막이
  box(4,6,8,9,'#b8bab0');F(TQ('#b8bab0')[1],5,7,1,7);box(4,3,8,3,'#9a9e98');F('#26281f',4,6,8,1);for(let i=5;i<11;i+=2)px(i,2,'#6c7064');ell(8,1.5,1.5,1.5,'#e2bb55');px(8,1,'#fff2b0');return}
 case 'coffee':{// 원두 봉지: 갈색 봉투 + 접힌 입구 + 원두 그림
  box(3,3,10,12,'#6a4a2a');F(TQ('#6a4a2a')[3],3,14,10,1);F('#3a2a1a',3,1,10,2);for(let i=4;i<12;i+=2)px(i,1,'#8a6a40');F('#efe8cf',5,6,6,5);ell(8,8.5,2,2.5,'#5a3418',1);ln(8,7,8,10,'#2a1a0a');return}
 case 'ring':{// 다이아 반지: 금 고리 + 보석
  for(let a=0;a<20;a++){const th=a/20*PI*2,X=Math.round(8+Math.cos(th)*4.5),Y=Math.round(10+Math.sin(th)*4);px(X,Y,a%2?'#f0d878':'#c99a3c')}
  F('#c99a3c',6,4,4,2);F('#c8e8ff',6,1,4,3);px(7,1,'#fff');px(9,3,'#7ab0d0');px(6,3,'#9ad0f0');return}
 case 'teapot':{// 은 찻주전자: 몸통 + 주둥이 + 손잡이 + 뚜껑
  ell(15,19,10,9,'#b8bab0');box(10,9,10,3,'#9a9e98');ell(15,7,2,2,'#c8cabf');
  for(let i=0;i<6;i++){F('#9a9e98',24+i,17-i,2,2)}px(30,11,'#c8cabf');for(let j=13;j<24;j++){px(3,j,'#9a9e98');px(4,j,TQ('#9a9e98')[3])}F('#9a9e98',4,12,3,1);F('#9a9e98',4,24,3,1);
  F(TQ('#b8bab0')[4],9,27,12,1);F('#e2bb55',8,19,14,1);px(11,15,'#fff');return}
 case 'hose':{// 고무 호스: 감긴 검은 고리 + 쇠 이음쇠
  ell(8,8,6,6,'#2a2c26');ell(8,8,4,4,'#3a3c34',1);ell(8,8,2.5,2.5,'#2a2c26',1);ell(8,8,1,1,'#0b0c08',1);for(let a=0;a<12;a+=2){const th=a/12*PI*2;px(Math.round(8+Math.cos(th)*5),Math.round(8+Math.sin(th)*5),'#4a4d44')}F('#c99a3c',12,11,3,3);px(13,12,'#f0d878');return}
 case 'toolbox':{// 공구함: 빨간 철제 상자 + 손잡이 + 걸쇠
  box(2,10,28,18,'#b8332a');F(TQ('#b8332a')[3],2,16,28,1);F(TQ('#b8332a')[0],3,10,26,1);box(10,4,12,3,'#26281f');F('#26281f',10,6,2,4);F('#26281f',20,6,2,4);
  F('#9a9a8a',7,14,4,3);F('#9a9a8a',21,14,4,3);px(8,15,'#26281f');px(22,15,'#26281f');F(TQ('#b8332a')[4],2,27,28,1);return}
 case 'oxy':{// 산소통: 파란 원통 + 밸브
  box(4,7,8,23,'#2a5aa0');F(TQ('#2a5aa0')[0],5,7,1,22);F(TQ('#2a5aa0')[3],10,8,1,21);F('#efe8cf',4,14,8,3);F('#2a5aa0',6,15,4,1);
  F('#9a9a8a',6,3,4,4);F('#26281f',3,2,10,2);px(3,2,'#55594c');F(TQ('#2a5aa0')[4],4,29,8,1);return}
 case 'okp7':{// OKP-7: 낮은 사각 하우징 + 큰 렌즈 창
  F('#26281f',1,10,14,3);box(2,4,12,6,'#3a3c34');F('#2a3a40',4,5,8,4);px(8,7,'#ff3a2a');F(TQ('#3a3c34')[0],3,4,10,1);px(3,11,'#6c7064');px(12,11,'#6c7064');return}
 case 'sup556':{// 5.56 소음기: 검은 원통 + 플래시 하이더 마운트
  box(2,5,24,6,'#1c1d17');for(let i=6;i<24;i+=5)F(TQ('#1c1d17')[0],i,6,1,4);box(25,6,4,4,'#3a3c34');px(28,7,'#0b0c08');px(28,8,'#0b0c08');box(1,6,2,4,'#55594c');F('#3a3c34',3,5,22,1);return}
 case 'sup762':{// TGP-A: 굵은 올리브 원통
  box(2,4,25,8,'#4a5236');F(TQ('#4a5236')[0],3,4,23,1);for(let i=7;i<25;i+=6)F(TQ('#4a5236')[4],i,6,1,5);box(26,5,4,6,'#26281f');px(29,7,'#0b0c08');px(29,8,'#0b0c08');box(1,6,2,4,'#9a9a8a');return}
 case 'grip3':{// 돌격 손잡이: 앞으로 기운 손잡이 + 홈
  box(2,2,12,3,'#26281f');for(let i=3;i<13;i+=2)px(i,2,'#0b0c08');for(let j=0;j<9;j++)F(j%3===2?TQ(POL)[4]:POL,6-(j>>2),5+j,6,1);F(TQ(POL)[1],5,6,1,7);F('#3a3c34',4,13,6,1);return}
 case 'st_cqr':{// CQR: 큰 뼈대형 개머리판 + 뺨받침
  box(1,2,15,11,'#3a3a32');x.clearRect(5,5,7,5);F(TQ('#3a3a32')[4],5,9,7,1);box(15,6,15,3,'#26281f');for(let i=17;i<29;i+=3)px(i,7,'#55594c');F('#0b0c08',1,3,1,9);F(TQ('#3a3a32')[0],2,2,13,1);return}
 case 'sup':box(2,5,26,6,'#24261f');for(let i=6;i<26;i+=4)F(TQ('#24261f')[4],i,6,1,4);box(27,6,4,4,'#3a3c34');px(30,7,'#0b0c08');px(30,8,'#0b0c08');box(1,6,2,4,'#3a3c34');F('#4a4d44',4,5,22,1);return;
 case 'comp':box(2,5,12,6,'#3a3c34');for(let i=4;i<12;i+=3){F('#0b0c08',i,5,1,2);F('#0b0c08',i,9,1,2)}box(13,6,2,4,'#26281f');box(1,6,2,4,'#55594c');return;
 case 'dot':box(3,5,10,6,'#26281f');box(4,3,8,3,'#26281f');F('#4fa0c0',5,4,6,1);px(8,7,'#e0392b');F('#3a3c34',2,11,12,3);px(4,12,'#6c7064');px(11,12,'#6c7064');return;
 case 's2':case 's4':{const L=k==='s4'?28:20,x0=(W-L)/2|0;box(x0,4,L,6,'#26281f');F('#3a3c34',x0+1,5,L-2,1);box(x0-1,3,4,8,'#2c2e28');box(x0+L-3,2,4,10,'#2c2e28');F(k==='s4'?'#c8e8ff':'#4fa0c0',x0+L-1,4,1,6);F('#4fa0c0',x0-1,5,1,4);
  box(x0+L/2-3,1,4,3,'#3a3c34');for(const ox of[x0+4,x0+L-9]){box(ox,10,4,4,'#3a3c34');F('#26281f',ox-1,13,6,2)}if(k==='s4'){box(x0+L/2+2,10,3,2,'#3a3c34');px(x0+L/2,2,'#e2bb55')}return}
 case 'grip':box(3,2,10,3,'#26281f');for(let i=4;i<12;i+=2)px(i,2,'#0b0c08');box(5,5,6,10,POL);for(let j=7;j<14;j+=2)F(TQ(POL)[4],6,j,4,1);F('#3a3c34',5,14,6,1);return;
 case 'laser':box(2,5,11,6,'#26281f');F('#3a3c34',3,6,9,1);box(12,6,3,4,'#3a3c34');px(14,7,'#ff3a2a');px(14,8,'#ff8a7a');box(4,11,6,3,'#3a3c34');px(5,8,'#55594c');px(8,8,'#2a5a20');return;
 }
 box(2,2,W-4,H-4,'#5a5c50')}
const ICON={};
const ICS=20;function padIcon(c,w,h){const o=mkC(w*ICS,h*ICS);o.getContext('2d').drawImage(c,(o.width-c.width)>>1,(o.height-c.height)>>1);return o}
function iconCanvas(k){const d=DB[k],W=d.w*16,H=d.h*16,c=mkC(W,H),x=c.getContext('2d');
 if(d.c==='wpn')drawGun(x,d.g,W,H,k);else drawItem(x,k,d,W,H);outline(c,'#0b0c08');return padIcon(c,d.w,d.h)}
function shade(h,a){const n=parseInt(h.slice(1),16);let r=n>>16,g=n>>8&255,b=n&255;const f=v=>clamp(Math.round(a<0?v*(1+a):v+(255-v)*a),0,255);return'#'+[f(r),f(g),f(b)].map(v=>v.toString(16).padStart(2,'0')).join('')}
function iconIt(it,r){if(!it.mods||!modList(it).length)return icon(it.k,r);const sig=Object.entries(it.mods).filter(x=>x[1]).map(x=>x[1].k).sort().join(',');const key=it.k+'|'+sig+(r?'r':'');if(ICON[key])return ICON[key];
 const d=DB[it.k],W=d.w*16,H=d.h*16;let c=mkC(W,H);const x=c.getContext('2d');const A=drawGun(x,d.g,W,H,it.k),{F,px,box,ln}=PNT(x),m=it.mods,cy=A.cy;
 if(m.stock){const sk=m.stock.k,bx=d.g==='smg'?12:d.g==='shotgun'?14:18,sy=cy-3;if(sk==='st_pad'){box(0,sy,3,10,'#1a1b16')}else{x.clearRect(0,0,bx,H);const col=sk==='st_zh'?'#2c2e28':sk==='st_lt'?'#3a3c34':sk==='st_sk'?'#26281f':'#24261f';if(sk==='st_sk'){box(1,sy,bx-2,2,col);box(1,sy+7,bx-2,2,col);box(1,sy,3,9,col);ln(3,sy+7,bx-3,sy+1,col)}else{box(1,sy,bx-1,9,col);for(let i=4;i<bx-3;i+=4)F(TQ(col)[4],i,sy+2,1,5);if(sk==='st_m4'){box(bx-2,sy+3,4,3,'#3a3c34')}if(sk==='st_zh')F(TQ(col)[0],2,sy-1,bx-4,1)}F('#0b0c08',0,sy+1,1,7)}}
 if(m.muzzle){const LONG=['sup','sup_pbs','sup9','sup12'].includes(m.muzzle.k);if(LONG){const L=d.g==='pistol'?7:12;x.clearRect(A.mx,cy-3,W-A.mx,7);box(W-L-1,cy-2,L+1,5,'#24261f');for(let i=W-L+1;i<W-1;i+=3)F('#0b0c08',i,cy-1,1,3);F('#4a4d44',W-L,cy-2,L-1,1);box(A.mx,cy-1,W-L-1-A.mx,2,STL)}else{x.clearRect(W-6,cy-3,6,7);box(W-6,cy-2,6,4,'#3a3c34');F('#0b0c08',W-4,cy-2,1,1);F('#0b0c08',W-4,cy+1,1,1)}}
 if(m.sight){const k=m.sight.k,sx=A.sx,st=A.st,fxs=DB[k].fx;if(k==='dot'||k==='dot2'||k==='kobra'||(fxs&&fxs['xh=']==='dot')){box(sx,st-4,6,4,'#26281f');box(sx+1,st-6,4,2,'#26281f');px(sx+2,st-5,'#4fa0c0');px(sx+3,st-3,'#e0392b')}else{const L=k==='s6'?26:k==='s4'||k==='pso'?20:k==='acog'?12:k==='mag15'?17:14;box(sx-3,st-6,L,4,k==='acog'?'#3a3226':'#26281f');F('#3a3c34',sx-2,st-5,L-2,1);box(sx-4,st-7,3,6,'#2c2e28');box(sx+L-4,st-8,3,7,'#2c2e28');F(k==='s4'?'#c8e8ff':'#4fa0c0',sx+L-2,st-7,1,5);F('#4fa0c0',sx-4,st-6,1,4);F('#3a3c34',sx+1,st-2,3,2);F('#3a3c34',sx+L-8,st-2,3,2)}}
 if(m.grip&&H>16){box(A.gx,cy+3,4,8,POL);F(TQ(POL)[4],A.gx+1,cy+6,2,1);F(TQ(POL)[4],A.gx+1,cy+8,2,1)}
 if(m.tac){box(A.tx,cy+2,6,3,'#26281f');px(A.tx+5,cy+3,m.tac.k==='flash'||m.tac.k==='wml'?'#fff2b0':m.tac.k==='glaser'?'#3aff4a':'#ff3a2a');if(m.tac.k==='peq')box(A.tx-1,cy+1,8,4,'#8a7a5a')}
 if(m.mag&&!d.int){const mw=A.mw;for(let j=cy+5;j<H-1;j++){box(A.my,j,mw,1,'#2c2e28')}F(TQ('#2c2e28')[4],A.my-1,H-2,mw+2,1)}
 outline(c,'#0b0c08');c=padIcon(c,d.w,d.h);if(r){const n=mkC(c.height,c.width),y=n.getContext('2d');y.translate(n.width,0);y.rotate(PI/2);y.drawImage(c,0,0);c=n}return ICON[key]=c.toDataURL()}

function icon(k,r){const key=k+(r?'r':'');if(ICON[key])return ICON[key];let c=iconCanvas(k);if(r){const n=mkC(c.height,c.width),x=n.getContext('2d');x.translate(n.width,0);x.rotate(PI/2);x.drawImage(c,0,0);c=n}return ICON[key]=c.toDataURL()}

// ---------- 부착물 ----------
const MSN={muzzle:'총구',sight:'조준경',grip:'손잡이',mag:'탄창',tac:'전술',stock:'개머리판'};
function compat(w,m){const d=DB[w.k],md=DB[m.k];return md.c==='mod'&&!!d.ms&&d.ms.includes(md.mt)&&(!d.sl||md.mt!=='sight'||d.sl.includes(m.k))&&(!md.only||md.only.includes(w.k)||md.only.includes(d.fam))&&(!md.cals||md.cals.includes(d.cal))}
function wst(w){const d=DB[w.k],m=w.mods||{},o={mag:d.mag,rec:d.rec,rl:d.rl,ads:.5,hip:1,move:1.5,alert:d.sup?.28:1,flash:d.sup?0:1,look:150,xh:'none',laser:0,light:0};
 const NF=sl=>m[sl]&&!DB[m[sl].k].fx;
 if(NF('muzzle')){if(m.muzzle.k==='sup'){o.alert=.35;o.flash=0}else if(m.muzzle.k==='brake'){o.rec*=.65;o.alert=1.15}else o.rec*=.7}
 if(NF('sight')){const k=m.sight.k;o.xh=k==='holo'?'dot':k==='acog'?'s2':k;if(k==='dot'){o.ads=.4;o.move=1.3}else if(k==='holo'){o.ads=.36;o.move=1.25}else if(k==='acog'){o.ads=.26;o.look=450;o.hip=1.12}else if(k==='s2'){o.ads=.3;o.look=330}else{o.ads=.22;o.look=580;o.hip=1.25}}
 if(NF('grip')){if(m.grip.k==='agrip'){o.rec*=.85;o.ads*=.85}else{o.rec*=.8;o.move*=.85}}
 if(m.mag){o.mag=Math.round(d.mag*1.67);o.rl*=1.2}
 if(NF('tac')){if(m.tac.k==='flash'){o.hip*=.85;o.light=1}else{o.hip*=.75;o.laser=1}}
 if(m.tac&&(m.tac.k==='flash'||m.tac.k==='wml'||m.tac.k==='peq'))o.light=1;
 for(const pass of[1,0])for(const sl in m){const it=m[sl];const fx=it&&DB[it.k]&&DB[it.k].fx;if(!fx)continue;for(const key in fx){const set=key.endsWith('=');if(set&&pass)o[key.slice(0,-1)]=fx[key];else if(!set&&!pass)o[key]*=fx[key]}}return o}
const magCap=w=>{const d=DB[w.k];return d.int?d.mag:(w.mg?DB[w.mg].cap:0)};
const isMagW=w=>!!w&&DB[w.k].c==='wpn'&&!DB[w.k].int;const fitsMag=(w,m)=>DB[m.k].c==='mag'&&DB[m.k].fam===DB[w.k].fam;
const modList=w=>Object.values(w.mods||{}).filter(Boolean);
function modGrids(){return state==='hideout'?[S.stash,...pGrids()]:[...pGrids(),R&&R.open&&R.open.grid].filter(Boolean)}
function fixMag(w){const cap=magCap(w);LD(w);if(w.mag>cap){for(const[k,n]of LDpop(w,w.mag-cap)){const a=mk(k,n);for(const g of modGrids())if(addItem(g,a))break}}}
function attachMod(w,g,e){const m=e.it,slot=DB[m.k].mt;w.mods=w.mods||{};const old=w.mods[slot];g.items.splice(g.items.indexOf(e),1);w.mods[slot]=m;
 if(old){let ok=false;for(const gg of [g,...modGrids()])if(addItem(gg,old)){ok=true;break}if(!ok){w.mods[slot]=old;g.items.push(e);toast('기존 부품을 둘 공간이 없습니다');return false}}fixMag(w);toast(`${DB[m.k].n} 장착`);SND.equip();save();return true}
function detachMod(w,slot){const m=w.mods[slot];for(const g of modGrids())if(addItem(g,m)){delete w.mods[slot];fixMag(w);SND.drop();save();return true}toast('공간이 부족합니다');return false}
function armCls(a){const d=DB[a.k];let c=d.cls||0;if(d.ps)for(const p of Object.values(a.pl||{}))if(p&&p.dur>0)c=Math.max(c,DB[p.k].cls);return c}
const armP=k=>{const a=mk(k),d=DB[k];if(d.ps&&d.dpl)for(const sl of d.ps)a.pl[sl]=mk(d.dpl);return a};
function attachPlate(a,sl,g,e){const old=a.pl[sl];g.items.splice(g.items.indexOf(e),1);a.pl[sl]=e.it;if(old&&!addItem(g,old)){let ok=false;for(const gg of modGrids())if(addItem(gg,old)){ok=true;break}if(!ok)toast('공간이 부족해 기존 방탄판을 놓쳤습니다')}SND.equip();save()}
function detachPlate(a,sl){const p=a.pl[sl];for(const g of modGrids())if(addItem(g,p)){a.pl[sl]=null;SND.drop();save();return true}toast('공간이 부족합니다');return false}
function openPlates(a){const d=DB[a.k];const b=$('#mbox');b.innerHTML='';b.append(el('h2','',d.n+' 방탄판'));
 b.append(el('p','hint',`정면에서 맞으면 앞판, 등 뒤에서 맞으면 뒤판이 먼저 막습니다.${d.cls?` 판을 뚫으면 소프트 아머(${d.cls}등급)가 한 번 더 막습니다.`:' 판이 없거나 뚫리면 그대로 관통합니다.'} 현재 방호 ${armCls(a)}등급`));
 for(const sl of d.ps){const cur=a.pl[sl];const row=el('div','mrow');row.append(el('b','',sl==='front'?'앞판':'뒤판'));
  row.append(el('div','mcur',cur?`${imgK(cur.k,36,24)}${DB[cur.k].n} · ${DB[cur.k].cls}등급 · ${Math.ceil(cur.dur)}/${DB[cur.k].dur}`:'<span class="hint">비어 있음</span>'));
  if(cur){const x=el('button','','분리');x.onclick=()=>{if(detachPlate(a,sl))openPlates(a)};row.append(x)}b.append(row);
  const cl=el('div','mcands');for(const g of modGrids()){const walk=gg=>{for(const e of gg.items){if(DB[e.it.k].c==='plate'){const x=el('button','',`${imgK(e.it.k,36,24)}${DB[e.it.k].s} ${DB[e.it.k].cls}등급 (${Math.ceil(e.it.dur)})`);x.onclick=()=>{attachPlate(a,sl,gg,e);openPlates(a)};cl.append(x)}else if(DB[e.it.k].c==='case'&&e.it.grid)walk(e.it.grid)}};walk(g)}
  if(!cl.children.length&&!cur)cl.append(el('span','hint',state==='hideout'?'상인 → 방탄판에서 구매':'가진 방탄판 없음'));b.append(cl)}
 const cb=el('button','pri','닫기');cb.onclick=()=>{$('#modal').classList.add('hide');refresh()};const r=el('div','');r.style.cssText='display:flex;justify-content:flex-end;margin-top:12px';r.append(cb);b.append(r);$('#modal').classList.remove('hide');SND.whoosh()}
let MSEL=null;
function openMods(w,keep){const d=DB[w.k];w.mods=w.mods||{};const b=$('#mbox');b.innerHTML='';b.style.width='min(96vw,680px)';b.style.maxWidth='96vw';
 const slots=[...(isMagW(w)?['mag']:[]),...(d.ms||[])];if(!keep||!slots.includes(MSEL))MSEL=slots.find(s=>s!=='mag'&&!w.mods[s])||slots[0]||null;
 b.append(el('h2','',d.n));
 // 능력치
 const base={rec:d.rec,ads:.5,hip:1,move:1.5,alert:1},st=wst(w);
 const bar=(lab,v,b0,lowGood)=>{const p=Math.round(v/b0*100),good=lowGood?p<100:p>100,bad=lowGood?p>100:p<100;return`<div class="mst"><span>${lab}</span><i><u style="width:${Math.min(100,Math.max(6,lowGood?200-p:p)/2)}%"></u></i><b class="${good?'up':bad?'dn':''}">${p}%</b></div>`};
 b.append(el('div','mstats',bar('반동',st.rec,base.rec,1)+bar('정조준 퍼짐',st.ads,base.ads,1)+bar('비조준 퍼짐',st.hip,base.hip,1)+bar('이동 퍼짐',st.move,base.move,1)+bar('총소리',st.alert,base.alert,1)+`<div class="mst mfull"><span>장탄</span><b>${st.mag}발${st.laser?' · 레이저':''}${st.xh!=='none'?' · '+({dot:'도트',s2:'저배율',s4:'고배율'}[st.xh]||''):''}</b></div>`));
 // 무기 도면
 const dg=el('div','mdiag');const W_=DB[w.k].w*ICS,H_=DB[w.k].h*ICS,sc_=Math.max(1,Math.floor(Math.min(300/W_,120/H_)*(devicePixelRatio||1)))/(devicePixelRatio||1);
 const iw=W_*sc_,ih=H_*sc_;const gi=el('div','mgun',`<img src="${iconIt(w)}" alt="" style="width:${iw}px;height:${ih}px">`);dg.append(gi);
 const POS={stock:[3,50],muzzle:[97,50],sight:[40,15],tac:[66,15],grip:[64,85],mag:[38,85]},ANC={stock:[.1,.45],muzzle:[.97,.4],sight:[.45,.18],tac:[.74,.42],grip:[.64,.62],mag:[.42,.7]};
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('class','mlines');dg.append(svg);
 for(const sl of slots){const cur=sl==='mag'?(w.mg?{k:w.mg}:null):w.mods[sl];const bx=el('button','mslot'+(sl===MSEL?' on':'')+(cur?' full':''));const[px_,py_]=POS[sl];bx.style.left=px_+'%';bx.style.top=py_+'%';bx.dataset.sl=sl;
  let availN=0;if(!cur){const s_=new Set();for(const g of modGrids())for(const e of g.items){if(sl==='mag'){if(fitsMag(w,e.it))availN++}else{const md=DB[e.it.k];if(md.c==='mod'&&md.mt===sl&&compat(w,e.it)&&!s_.has(e.it.k)){s_.add(e.it.k);availN++}}}}
  bx.innerHTML=`<span class="ml">${sl==='mag'?'탄창':MSN[sl]}</span>${cur?imgK(cur.k,84,40):`<span class="me"${availN?' style="color:#e2bb55;font-size:16px"':''}>${availN?'+'+availN:'+'}</span>`}<span class="mn">${cur?DB[cur.k].s+(sl==='mag'?' '+w.mag+'발':''):(availN?'부품 보유':'비어 있음')}</span>`;
  bx.onclick=()=>{MSEL=sl;openMods(w,1)};dg.append(bx)}
 b.append(dg);
 requestAnimationFrame(()=>{const r=dg.getBoundingClientRect(),gr=gi.querySelector('img').getBoundingClientRect();svg.setAttribute('viewBox',`0 0 ${r.width} ${r.height}`);let h='';
  for(const bx of dg.querySelectorAll('.mslot')){const sl=bx.dataset.sl,br=bx.getBoundingClientRect(),a=ANC[sl];const x1=br.left+br.width/2-r.left,y1=br.top+br.height/2-r.top,x2=gr.left+gr.width*a[0]-r.left,y2=gr.top+gr.height*a[1]-r.top;
   h+=`<line x1="${x1|0}" y1="${y1|0}" x2="${x2|0}" y2="${y2|0}" class="${sl===MSEL?'on':''}"/><rect x="${(x2|0)-2}" y="${(y2|0)-2}" width="4" height="4" class="${sl===MSEL?'on':''}"/>`}svg.innerHTML=h});
 // 선택 슬롯 후보
 if(MSEL){const pn=el('div','mpanel');const sl=MSEL;
  if(sl==='mag'){pn.append(el('div','mph',`<b>탄창</b>${w.mg?`<span>${DB[w.mg].n} · ${w.mag}/${magCap(w)}발</span>`:'<span>없음</span>'}`));if(w.mg){const x=el('button','','분리');x.onclick=()=>{ejectMag(w,null);openMods(w,1)};pn.querySelector('.mph').append(x)}
   const cl=el('div','mcl');for(const g of modGrids())for(const e of g.items)if(fitsMag(w,e.it)){const c=el('button','mc',`${imgK(e.it.k,40,32)}<span><b>${DB[e.it.k].n}</b><small>${e.it.cnt}/${DB[e.it.k].cap}발${e.it.at&&e.it.cnt?' · '+DB[e.it.at].s:''}</small></span>`);c.onclick=()=>{insertMag(w,g,e);openMods(w,1)};cl.append(c)}
   if(!cl.children.length){cl.append(el('span','hint',state==='hideout'?'맞는 탄창이 없습니다':'가진 탄창 없음'));if(state==='hideout'){const sb=el('button','pri','상인에서 호환 탄창 찾기');sb.onclick=()=>{$('#modal').classList.add('hide');b.style.width='';b.style.maxWidth='';tab='trader';tcat='mag';tfit=true;tq='';TSEL=null;refresh()};cl.append(sb)}}pn.append(cl)}
  else{const cur=w.mods[sl];pn.append(el('div','mph',`<b>${MSN[sl]}</b>${cur?`<span>${DB[cur.k].n} — ${DB[cur.k].ds||''}</span>`:'<span>비어 있음</span>'}`));if(cur){const x=el('button','','분리');x.onclick=()=>{if(detachMod(w,sl))openMods(w,1)};pn.querySelector('.mph').append(x)}
   const cl=el('div','mcl');const seen=new Set();
   for(const g of modGrids())for(const e of g.items){const md=DB[e.it.k];if(md.c!=='mod'||md.mt!==sl||!compat(w,e.it)||seen.has(e.it.k))continue;seen.add(e.it.k);
    const tw={...w,mods:{...w.mods,[sl]:e.it}},t=wst(tw);const dlt=(a,b_,lab)=>{const p=Math.round((a/b_-1)*100);return p?`<em class="${p<0?'up':'dn'}">${lab} ${p>0?'+':''}${p}%</em>`:''};
    const c=el('button','mc',`${imgK(e.it.k,40,32)}<span><b>${md.n}</b><small>${md.ds||''}</small><span class="md">${dlt(t.rec,st.rec,'반동')}${dlt(t.ads,st.ads,'정조준')}${dlt(t.hip,st.hip,'비조준')}${dlt(t.alert,st.alert,'소리')}</span></span>`);c.onclick=()=>{attachMod(w,g,e);openMods(w,1)};cl.append(c)}
   if(!cl.children.length){cl.append(el('span','hint',state==='hideout'?'가진 호환 부품이 없습니다':'가진 호환 부품 없음'));if(state==='hideout'){const sb=el('button','pri','상인에서 호환 부품 찾기');sb.onclick=()=>{$('#modal').classList.add('hide');b.style.width='';b.style.maxWidth='';tab='trader';S.curTr='mech';tcat='mod';tfit=true;tq='';TSEL=null;refresh()};cl.append(sb)}}pn.append(cl)}
  b.append(pn)}
 if(!slots.length)b.append(el('p','','부착물을 달 수 없는 무기입니다'));
 const cb=el('button','pri','닫기');cb.onclick=()=>{$('#modal').classList.add('hide');b.style.width='';b.style.maxWidth='';refresh()};const r=el('div','');r.style.cssText='display:flex;justify-content:flex-end;margin-top:12px';r.append(cb);b.append(r);$('#modal').classList.remove('hide');if(!keep)SND.whoosh()}
// ---------- 상인 픽셀 초상화 (32×32) ----------
const TR_PORT={};
function traderPortrait(id){
 if(TR_PORT[id])return TR_PORT[id];
 const c=mkC(32,32),x=c.getContext('2d'),P=PNT(x),{F,px}=P;
 const BG_={
  prapor:['#2a2317','#1d1810','#3c311f'],
  ther:['#182624','#101a19','#243835'],
  mech:['#18202a','#10161e','#233040'],
  ragman:['#25211c','#171512','#363028'],
  jaeger:['#172417','#0f180f','#233622'],
  peace:['#152030','#0e1622','#20334d'],
  fence:['#161618','#0c0c0e','#242428']
 }[id]||['#20221a','#141610','#2e3226'];
 // 배경 그라데이션 & 미세 노이즈
 F(BG_[0],0,0,32,32);F(BG_[1],0,20,32,12);F(BG_[2],3,3,26,14);
 for(let j=0;j<32;j+=2)for(let i=(j%4?1:0);i<32;i+=4)px(i,j,'rgba(0,0,0,0.12)');
 // 공통 얼굴/어깨 헬퍼
 const drawShoulders=(col,sh,hi,collar)=>{
  F(col,4,23,24,9);F(sh,4,24,3,8);F(sh,25,24,3,8);F(hi,8,23,16,2);
  F(col,2,26,28,6);F(sh,2,28,3,4);F(sh,27,28,3,4);
  if(collar){F(collar,11,22,10,4);F('#0c0d0a',14,23,4,4)}
 };
 const drawHead=(sk,sh,hi)=>{
  F(sh,13,19,6,4);F(sk,14,19,4,3); // 목
  F(sk,10,8,12,12);F(sk,11,7,10,13);F(sk,12,20,8,1); // 얼굴
  F(hi,11,9,4,4);F(sh,19,10,3,9);F(sh,11,18,10,2); // 음영
  F(sh,9,12,1,4);F(sh,22,12,1,4); // 귀
 };
 const drawEyes=(col,brow)=>{
  F(brow||'#2a2218',11,12,4,1);F(brow||'#2a2218',17,12,4,1);
  F('#e8e4d8',12,13,2,2);F('#e8e4d8',18,13,2,2);
  px(13,13,col||'#1a1c18');px(19,13,col||'#1a1c18');
  px(13,14,'#222420');px(19,14,'#222420');
  F('rgba(0,0,0,0.22)',15,14,2,3); // 코
 };
 if(id==='prapor'){
  drawShoulders('#4a5036','#323724','#636b48','#383d28');
  F('#b84434',6,24,3,2);F('#b84434',23,24,3,2); // 견장
  F('#d8b048',15,25,2,2); // 단추
  drawHead('#d4a07a','#a67554','#e4b592');
  drawEyes('#22261e','#42362a');
  F('#5a4a38',12,17,8,2);F('#3e3226',13,18,6,1); // 콧수염
  F('#8e6448',13,19,6,1); // 수염 자국
  // 소련식 군모
  F('#4e5438',9,4,14,5);F('#666e4a',10,4,11,2);F('#23261a',8,8,16,2);
  F('#d83a2e',15,5,2,2);px(15,5,'#f2cd66'); // 붉은 별
 }else if(id==='ther'){
  drawShoulders('#cfd4cc','#9ea69c','#ecefe8','#b4bcb2');
  F('#4a6e6a',13,23,6,9); // 내부 셔츠
  F('#c8362e',21,26,3,1);F('#c8362e',22,25,1,3); // 적십자 배지
  F('#5c4030',9,5,14,6);F('#422c20',12,3,8,3); // 올림머리
  drawHead('#e0b496','#b88a6c','#f0c9ad');
  F('#5c4030',10,7,12,3);F('#422c20',9,9,2,5);F('#422c20',21,9,2,5);
  drawEyes('#2c3c3a','#4a3428');
  // 안경
  F('#3a4246',11,13,4,3);F('#3a4246',17,13,4,3);
  F('#b8d4d0',12,14,2,1);F('#b8d4d0',18,14,2,1);px(15,14,'#3a4246');px(16,14,'#3a4246');
  F('#b87468',14,18,4,1); // 입술
 }else if(id==='mech'){
  drawShoulders('#3a4038','#262a24','#4e564c','#2c322c');
  F('#6c746a',15,24,2,8); // 지퍼
  drawHead('#cfa07e','#a07456','#e2b694');
  drawEyes('#2a3640','#362c24');
  F('#6a5442',12,18,8,3);F('#4a3a2e',13,19,6,2); // 턱수염
  // 니트 비니 + 작업 고글
  F('#2c3238',9,4,14,6);F('#3c444c',10,4,12,2);F('#1e2228',9,8,14,2);
  F('#4e5862',10,7,5,3);F('#4e5862',17,7,5,3);
  F('#68a8d8',11,8,3,1);F('#68a8d8',18,8,3,1); // 고글 렌즈
  F('#202428',15,8,2,1);
 }else if(id==='ragman'){
  drawShoulders('#2c2e32','#1a1c1e','#42464c','#3c3830');
  F('#c89c42',14,24,4,6);F('#202226',15,24,2,6); // 재킷 안감
  drawHead('#d4a480','#a47858','#e6ba96');
  drawEyes('#181a1c','#28221c');
  // 선글라스
  F('#101216',11,12,5,3);F('#101216',16,12,5,3);
  F('#4a5460',12,13,2,1);F('#4a5460',17,13,2,1);
  F('#3e3228',12,17,8,3);F('#282018',13,19,6,1); // 정리된 수염
  // 전술 캡
  F('#2a2c2e',9,5,14,4);F('#3e4246',10,5,10,2);F('#141618',8,8,17,2);
 }else if(id==='jaeger'){
  drawShoulders('#3a4830','#26301e','#4e6042','#5a4632');
  F('#7a6248',11,22,10,3); // 스카프
  drawHead('#cc9876','#9e6e4e','#dea988');
  drawEyes('#2a3022','#544638');
  // 풍성한 회갈색 수염
  F('#6e5e4e',10,16,12,6);F('#544638',11,19,10,3);F('#8a7a68',13,17,6,2);
  F('#8e6448',14,18,4,1);
  // 털모자(우샨카)
  F('#5c4a38',8,3,16,7);F('#74604a',10,4,12,3);
  F('#4a3a2c',7,9,3,7);F('#4a3a2c',22,9,3,7); // 귀덮개
 }else if(id==='peace'){
  drawShoulders('#2a384a','#1a2432','#3e526a','#1e2a38');
  F('#3a4654',7,24,4,8);F('#3a4654',21,24,4,8); // 방탄 조끼 스트랩
  F('#d8d8d0',14,23,4,4); // 셔츠
  drawHead('#dab090','#ae8466','#ecc4a4');
  drawEyes('#223448','#4a3e30');
  F('#a6785c',14,18,4,1); // 입
  // UN 블루 베레모
  F('#3b82c4',8,4,16,5);F('#5aa2e0',10,4,12,2);F('#265a8c',9,8,14,1);
  F('#e8edf2',17,5,3,2); // UN 휘장
 }else{
  // 펜스: 어두운 후드 + 그림자 속 눈빛
  drawShoulders('#202024','#121216','#303036','#16161a');
  F('#141418',8,4,16,18);F('#26262c',9,4,14,3);F('#1c1c22',7,8,3,15);F('#1c1c22',22,8,3,15); // 후드
  F('#0b0b0e',10,8,12,12); // 깊은 그림자 얼굴
  F('#2a2a30',11,16,10,5);F('#1c1c22',12,17,8,3); // 복면/스카프
  F('#b8b098',12,13,2,1);F('#b8b098',18,13,2,1); // 어둠 속 눈빛
  px(13,13,'#e2bb55');px(19,13,'#e2bb55');
 }
 // 1px 픽셀 프레임 음영
 F('rgba(255,255,255,0.08)',0,0,32,1);F('rgba(0,0,0,0.35)',0,31,32,1);
 return TR_PORT[id]=c.toDataURL();
}

