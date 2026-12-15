'use strict';
// ---------- 격자 ----------
const G=(w,h,kind)=>({w,h,kind,items:[]});
const itemGrids=it=>!it?[]:it.grids?it.grids:it.grid?[it.grid]:[];
const itemCellTotal=it=>itemGrids(it).reduce((a,g)=>a+g.w*g.h,0);
const itemCellUsed=it=>itemGrids(it).reduce((a,g)=>a+g.items.reduce((s,e)=>s+DB[e.it.k].w*DB[e.it.k].h,0),0);
const itemSubCount=it=>itemGrids(it).reduce((a,g)=>a+g.items.length,0);
function rigLayoutTxt(d){if(!d.layout)return`${d.gw}×${d.gh} (${d.gw*d.gh}칸)`;const cnt={};let tot=0;for(const row of d.layout)for(const[w,h]of row){const k=`${w}×${h}`;cnt[k]=(cnt[k]||0)+1;tot+=w*h}return`${tot}칸 (`+Object.entries(cnt).map(([k,v])=>`${k}×${v}`).join(' · ')+')'}
function addItemToContainer(cont,it){for(const g of itemGrids(cont))if(bagOK(g,it)&&addItem(g,it))return true;return false}
function canDropInto(cont,it){const d=DB[it.k];for(const g of itemGrids(cont))if(bagOK(g,it)&&spot(g,d.w,d.h))return true;return false}
function mk(k,n){const d=DB[k],it={k};if(d.st)it.n=n||1;if(d.c==='wpn'){it.mag=0;it.at=null;it.mods={};it.dur=100;it.maxDur=100;if(!d.int)it.mg=d.std}if(d.c==='mag'){it.cnt=0;it.at=null}if(d.c==='armor'){it.dur=d.dur;if(d.ps)it.pl={front:null,back:null};if(d.armRig&&d.layout)it.grids=d.layout.flat().map(([w,h])=>G(w,h,'rig'))}if(d.c==='plate')it.dur=d.dur;if(d.c==='case'){it.grid=G(d.gw,d.gh,'case');if(d.acc)it.grid.acc=d.acc}if(d.c==='bag')it.grid=G(d.gw,d.gh,'bag');if(d.c==='rig'){if(d.layout)it.grids=d.layout.flat().map(([w,h])=>G(w,h,'rig'));else it.grid=G(d.gw,d.gh,'rig')}if(d.c==='sec')it.grid=G(d.gw,d.gh,'secure');if(d.c==='key')it.u=d.uses||10;if(d.c==='med'){if(d.heal)it.hp=d.heal;if(d.uses||!d.heal)it.u=d.uses||1}return it}
const dims=e=>{const d=DB[e.it.k];return e.r?[d.h,d.w]:[d.w,d.h]};
function fits(g,x,y,w,h,ign){if(x<0||y<0||x+w>g.w||y+h>g.h)return false;for(const e of g.items){if(e===ign)continue;const[ew,eh]=dims(e);if(x<e.x+ew&&x+w>e.x&&y<e.y+eh&&y+h>e.y)return false}return true}
function spot(g,w,h){for(let y=0;y<=g.h-h;y++)for(let x=0;x<=g.w-w;x++)if(fits(g,x,y,w,h))return{x,y,r:0};if(w!==h)for(let y=0;y<=g.h-w;y++)for(let x=0;x<=g.w-h;x++)if(fits(g,x,y,h,w))return{x,y,r:1};return null}
function bagOK(g,it){const c=DB[it.k].c;if(g.acc&&!g.acc.includes(c))return false;const ig=itemGrids(it);if(c==='case'){if(ig.includes(g)||g.kind==='case')return false;return true}if(g.kind==='case'&&(c==='bag'||c==='rig'||c==='sec'))return false;if(c==='sec'){if(ig.includes(g))return false;return g.kind==='stash'||(g.kind==='cont'&&state!=='raid')}if(c!=='bag'&&c!=='rig')return true;if(ig.includes(g))return false;const inside=gg=>gg.items.some(e=>itemGrids(e.it).some(cg=>cg===g||inside(cg)));if(ig.some(inside))return false;if(itemSubCount(it)&&g.kind==='secure')return false;return true}
function addItem(g,it){const d=DB[it.k];if(!bagOK(g,it))return false;
 if(d.st){let rem=it.n||1;const merges=[];for(const e of g.items){if(e.it.k===it.k&&!!e.it.fir===!!it.fir&&e.it.n<d.st){const m=Math.min(d.st-e.it.n,rem);merges.push([e,m]);rem-=m;if(rem<=0)break}}
  const sim=[];
  while(rem>0){const q=Math.min(rem,d.st);const s=spot(g,d.w,d.h);if(!s){for(let i=0;i<sim.length;i++)g.items.pop();return false}const ni=(!merges.length&&sim.length===0&&rem<=d.st)?it:mk(it.k,q);if(it.fir)ni.fir=true;const ent={it:ni,x:s.x,y:s.y,r:s.r};g.items.push(ent);sim.push(ent);rem-=q}
  for(const[e,m]of merges)e.it.n+=m;return true}
 const s=spot(g,d.w,d.h);if(!s)return false;g.items.push({it,x:s.x,y:s.y,r:s.r});return true}
function fill(g,tbl,n){for(let i=0;i<n;i++){let t=wsel(tbl);if(DB[t[0]].p>40000&&Math.random()<.55)t=wsel(tbl);const it=mk(t[0],t[2]?Math.max(1,Math.round(ri(t[2],t[3])*(t[0]==='rub'?.5:1))):1);if(DB[t[0]].c==='bag')fill(it.grid,LT.duffle,ri(0,2));addItem(g,it)}}

// ---------- 저장 ----------
const KEY='bongswae2d_v1';
function newSave(){const s={money:80000,stash:G(10,40,'stash'),eq:{primary:null,primary2:null,secondary:null,helmet:null,ear:null,eye:null,melee:null,armor:null,rig:null,backpack:null},pockets:G(4,1,'pocket'),st:{raids:0,surv:0,kills:0,deaths:0,pmcKills:0,scavKills:0,totalGain:0,raidTime:0},ins:[],presets:[],trophies:[],fac:{stash:1,bench:0,med:0,gen:0,range:0,intel:0,fuel:100,genOn:0},night:0,qv:3,scavAt:0,onb:{hide:0,drag:0,mag:0,q:0,sneak:0,loot:0,map:0}};s.eq.secure=mk('sc_alpha');
 s.eq.primary=mk('toz');s.eq.melee=mk('kn_6h5');s.eq.secondary=mk('pm');s.eq.armor=mk('paca');s.eq.rig=mk('rig1');s.eq.backpack=mk('bag1');
 s.eq.secondary.mag=8;s.eq.secondary.at='a918';const sm=mk('m_pm');sm.cnt=8;sm.at='a918';addItem(s.pockets,mk('a12',30));addItem(s.pockets,sm);addItem(s.pockets,mk('band'));addItem(s.pockets,mk('ai2'));
 for(const [k,n] of [['mosin'],['a762',20],['a12',30],['a918',60],['helm1'],['f1'],['band'],['ai2']])addItem(s.stash,mk(k,n));return s}
function migrate(s){if(s.xp==null){const t=s.st||{};s.xp=(t.raids||0)*250+(t.surv||0)*150+(t.pmcKills||0)*250+(t.scavKills||0)*80}if(!RAID_MOD_ON)s.raidMod='normal';if(!s.mapSel||s.mapSel==='ruin')s.mapSel='gz';if(s.eq&&s.eq.eye===undefined)s.eq.eye=null;if(s.eq&&s.eq.melee===undefined)s.eq.melee=mk('kn_6h5');if(!Array.isArray(s.ins))s.ins=[];if(!Array.isArray(s.presets))s.presets=[];if(!Array.isArray(s.trophies))s.trophies=[];if(!s.fac)s.fac={stash:1,bench:0,med:0,gen:0,range:0,intel:0,fuel:100,genOn:0};if(s.fac.range==null)s.fac.range=0;if(s.fac.intel==null)s.fac.intel=0;if(s.fac.fuel==null)s.fac.fuel=100;if(s.fac.genOn==null)s.fac.genOn=s.fac.gen>0?1:0;if(s.night==null)s.night=0;if(s.scavAt==null)s.scavAt=0;if(!s.onb)s.onb={hide:s.st&&s.st.raids>=3?1:0,drag:0,mag:0,q:0,sneak:0,loot:0,map:0};if(s.st){s.st.pmcKills=s.st.pmcKills||0;s.st.scavKills=s.st.scavKills||0;s.st.totalGain=s.st.totalGain||0;s.st.raidTime=s.st.raidTime||0}if(s.eq&&!('rig' in s.eq))s.eq.rig=null;if(s.eq&&!('ear' in s.eq))s.eq.ear=null;if(s.stash){const th=40+(Math.max(1,s.fac.stash||1)-1)*10;if(s.stash.h<th)s.stash.h=th}const fixPl=it=>{if(!it)return;const d=DB[it.k];if(d&&d.ps&&!it.pl){it.pl={front:d.dpl?mk(d.dpl):null,back:d.dpl?mk(d.dpl):null};it.dur=Math.min(it.dur||d.dur,d.dur)}if(it.grid)for(const e of it.grid.items)fixPl(e.it)};for(const e of (s.stash&&s.stash.items)||[])fixPl(e.it);for(const k in s.eq||{})fixPl(s.eq[k]);for(const e of (s.pockets&&s.pockets.items)||[])fixPl(e.it);for(const b of s.ins)for(const it of b.items||[])fixPl(it);
if((s.qv||0)<3){const old=s.q||{};s.q={};const mapV2={q1:'p1',q2:'p2',q3:'t1',q4:'m1',q5:'p3',q7:'p5',q8:'m4',q11:'p7'};const mapV3={p1:'p1',p2:'p2',p3:'p3',p4:'p4',p5:'p8',p6:'p9',p7:'p10',t1:'t1',t2:'t2',t3:'t3',t4:'t7',t5:'t8',t6:'t10',m1:'m2',m2:'m3',m3:'m4',m4:'m5',m5:'m7',m6:'m8',r1:'r2',r2:'r4',r3:'r7',j1:'j1',j2:'j4',j3:'j8',w1:'w3',w2:'w5',w3:'w8',g1:'g1',g2:'g2',g3:'g4',g4:'g5',g5:'g5',k1:'k1',k2:'k2',k3:'k3'};const mp=s.qv===2?mapV3:mapV2;const done=Object.keys(old).filter(k=>old[k]&&old[k].s==='d');const chain=id=>{const q=QBY[id];if(!q||q.mapLock)return;for(const p of qPre(q))chain(p);s.q[id]={s:'d',p:[]}};for(const k of done){const nid=mp[k];if(nid)chain(nid)}s.qv=3}
const fix=it=>{const d=DB[it.k];if(!d)return;if(d.c==='med'&&d.uses&&it.u==null)it.u=d.uses;if(d.c==='wpn'){if(it.dur==null)it.dur=100;if(it.maxDur==null)it.maxDur=100;if(!d.int&&it.mg===undefined){it.mg=(it.mods&&it.mods.mag&&d.ext)?d.ext:d.std;if(it.mods)delete it.mods.mag;it.mag=Math.min(it.mag||0,DB[it.mg].cap)}}if((d.c==='rig'||d.armRig)&&d.layout){const want=d.layout.flat();const same=Array.isArray(it.grids)&&it.grids.length===want.length&&want.every(([w,h],i)=>it.grids[i]&&it.grids[i].w===w&&it.grids[i].h===h);if(!same){const oldItems=[];for(const og of itemGrids(it))for(const e of og.items)oldItems.push(e.it);it.grids=want.map(([w,h])=>G(w,h,'rig'));delete it.grid;for(const oi of oldItems){if(!addItemToContainer(it,oi)&&s.stash)addItem(s.stash,oi)}}}for(const gg of itemGrids(it))walk(gg)};const walk=g=>{if(g)for(const e of g.items)fix(e.it)};walk(s.stash);walk(s.pockets);walk(s.secure);for(const k in s.eq)if(s.eq[k])fix(s.eq[k]);for(const b of s.ins)for(const it of b.items||[])fix(it)}
function load(){try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&s.stash&&s.eq){if(!s.eq.secure){const sc=mk('sc_alpha');if(s.secure&&s.secure.items){sc.grid.items=s.secure.items}s.eq.secure=sc}delete s.secure;migrate(s);if(!s.pockets)s.pockets=G(4,1,'pocket');return s}}catch(e){}return null}
function save(){try{localStorage.setItem(KEY,JSON.stringify(BK?{...S,eq:BK.eq,pockets:BK.pockets}:S))}catch(e){}}
let S=load()||newSave();
let state='hideout',R=null,P=null,tab='stash',tcat='all',SEL=null,invOpen=false,BK=null;

const toastEl=$('#toast');let toastT=0;
function toast(m){toastEl.textContent=m;toastEl.style.opacity=1;toastEl.style.top=state==='hideout'?'auto':'';toastEl.style.bottom=state==='hideout'?'84px':'';toastEl.classList.remove('show');void toastEl.offsetWidth;toastEl.classList.add('show');if(/부족|없습니다|맞지 않|넣을 수 없|할 수 없/.test(m))SND.err();clearTimeout(toastT);toastT=setTimeout(()=>toastEl.style.opacity=0,1800)}

// ---------- 인벤토리 로직 ----------
const secG=()=>S.eq.secure?S.eq.secure.grid:null;
const pGrids=()=>[S.pockets,...itemGrids(S.eq.rig),...itemGrids(S.eq.armor),...itemGrids(S.eq.backpack),secG()].filter(Boolean);
const aGrids=()=>[S.pockets,...itemGrids(S.eq.rig),...itemGrids(S.eq.armor),...itemGrids(S.eq.backpack)].filter(Boolean);
const selItem=s=>s.slot?S.eq[s.slot]:s.e.it;
function removeSel(s){if(s.slot)S.eq[s.slot]=null;else{const i=s.g.items.indexOf(s.e);if(i>=0)s.g.items.splice(i,1)}}
function validSel(){if(!SEL)return;if(SEL.slot){if(!S.eq[SEL.slot])SEL=null}else if(!SEL.g.items.includes(SEL.e)||!gridVisible(SEL.g))SEL=null}
function gridVisible(g){if(OPEN&&itemGrids(OPEN).includes(g))return true;if(g===S.stash)return state==='hideout';if(pGrids().includes(g))return true;return !!(R&&R.open&&R.open.grid===g)}
function removeItem(it){for(const k in S.eq)if(S.eq[k]===it){S.eq[k]=null;return}for(const g of pGrids()){const i=g.items.findIndex(e=>e.it===it);if(i>=0){g.items.splice(i,1);return}}}
function hasItem(it){for(const g of pGrids())if(g.items.some(e=>e.it===it))return true;return false}
function moveTo(s,g,x,y){const it=selItem(s),d=DB[it.k];if(!bagOK(g,it))return toast(it.grid===g?'가방을 자기 안에 넣을 수 없습니다':'내용물이 든 가방은 창고나 상자에만 넣을 수 있습니다');
 const ign=s.g===g?s.e:null;let r=s.e?s.e.r:0;for(const rr of [r,r^1]){const w=rr?d.h:d.w,h=rr?d.w:d.h;if(fits(g,x,y,w,h,ign)){removeSel(s);LAST=it;SND.drop();const ne={it,x,y,r:rr};g.items.push(ne);SEL={g,e:ne};lootNote(s.g,g,it.k,it.n||1);return refresh()}}toast('공간이 부족합니다')}
function mergeInto(s,e){const it=selItem(s),d=DB[it.k];if(!!e.it.fir!==!!it.fir)return toast('레이드 획득품(✔)과 일반 탄약은 합칠 수 없습니다');const m=Math.min(d.st-e.it.n,it.n);if(m<=0)return toast('이미 가득 찬 묶음입니다');e.it.n+=m;it.n-=m;if(it.n<=0){removeSel(s);SEL=null}refresh()}
const slotFit=(d,sl)=>d.slot===sl||(d.slot==='primary'&&sl==='primary2');
const freeSlot=d=>d.slot==='primary'?(!S.eq.primary?'primary':!S.eq.primary2?'primary2':null):(d.slot&&!S.eq[d.slot]?d.slot:null);
const NO_EAR_HELM=new Set(['altyn','ryst','vulcan','killa_helm','sfera','zsh1','kiver']);
const earHear=()=>S.eq&&S.eq.ear&&DB[S.eq.ear.k]?(DB[S.eq.ear.k].hear||1):1;
const earRainCut=()=>S.eq&&S.eq.ear&&DB[S.eq.ear.k]?(DB[S.eq.ear.k].rainCut||0):0;
function equip(s){const it=selItem(s),d=DB[it.k];let sl=d.slot;if(sl==='primary'&&S.eq.primary&&!S.eq.primary2)sl='primary2';if(!sl||s.slot)return;
 if(sl==='ear'&&S.eq.helmet&&NO_EAR_HELM.has(S.eq.helmet.k))return toast('중장갑 헬멧과 전술 헤드셋은 함께 착용할 수 없습니다');
 if(sl==='helmet'&&NO_EAR_HELM.has(it.k)&&S.eq.ear)return toast('전술 헤드셋 착용 중에는 중장갑 헬멧을 쓸 수 없습니다');
 if(d.armRig&&S.eq.rig)return toast('전술 리그를 먼저 해제해야 방탄 리그를 착용할 수 있습니다');
 if(sl==='rig'&&S.eq.armor&&DB[S.eq.armor.k].armRig)return toast('방탄 리그 착용 중에는 별도 전술 리그를 착용할 수 없습니다');
 SND.equip();const old=S.eq[sl];removeSel(s);S.eq[sl]=it;
 if(old){let ok=false;if(bagOK(s.g,old)){const d=DB[old.k];for(const rr of [0,1]){const w=rr?d.h:d.w,h=rr?d.w:d.h;if(fits(s.g,s.e.x,s.e.y,w,h)){s.g.items.push({it:old,x:s.e.x,y:s.e.y,r:rr});ok=true;break}}if(!ok)ok=addItem(s.g,old)}
  if(!ok){S.eq[sl]=old;s.g.items.push(s.e);toast('기존 장비를 놓을 공간이 없습니다');return refresh()}}
 SEL={slot:sl};refresh()}
function quickTargets(s){const rgs=[...itemGrids(S.eq.rig),...itemGrids(S.eq.armor)],bg=S.eq.backpack&&S.eq.backpack.grid;
 if(state==='hideout')return s.g===S.stash?['eq',...rgs,bg,S.pockets]:[S.stash];
 if(R&&R.open){if(s.g===R.open.grid)return['eq',...rgs,bg,S.pockets];return[R.open.grid]}
 return s.g===S.pockets?[...rgs,bg]:rgs.includes(s.g)?[bg,S.pockets]:[...rgs,S.pockets,bg]}
function quick(s){if(s.slot==='secure'&&state==='raid')return toast('레이드 중에는 보안 컨테이너를 뺄 수 없습니다');const it=selItem(s);for(const t of quickTargets(s)){if(!t)continue;
  if(t==='eq'){const sl=freeSlot(DB[it.k]);if(sl&&!s.slot){if(sl==='ear'&&S.eq.helmet&&NO_EAR_HELM.has(S.eq.helmet.k))continue;if(sl==='helmet'&&NO_EAR_HELM.has(it.k)&&S.eq.ear)continue;if(DB[it.k].armRig&&S.eq.rig)continue;if(sl==='rig'&&S.eq.armor&&DB[S.eq.armor.k].armRig)continue;removeSel(s);S.eq[sl]=it;SEL=null;lootNote(s.g,'eq',it.k,1);if(R&&R.open&&s.g===R.open.grid)NET.syncCont(R.open);refresh();return true}continue}
  if(t===s.g)continue;if(!bagOK(t,it))continue;const n0=it.n||1;if(addItem(t,it)){removeSel(s);SEL=null;LAST=it;SND.drop();lootNote(s.g,t,it.k,n0);if(R&&R.open&&(s.g===R.open.grid||t===R.open.grid))NET.syncCont(R.open);refresh();return true}}
 refresh();toast('옮길 공간이 없습니다');return false}
function rotateSel(){const e=SEL.e;e.r^=1;const[w,h]=dims(e);if(!fits(SEL.g,e.x,e.y,w,h,e)){e.r^=1;toast('회전할 공간이 없습니다')}refresh()}
function splitSel(){const it=selItem(SEL);const h=Math.floor(it.n/2);const s=spot(SEL.g,1,1);if(!s)return toast('공간이 부족합니다');it.n-=h;SEL.g.items.push({it:mk(it.k,h),x:s.x,y:s.y,r:0});refresh()}
const SELLR=.35,SELLV=.3;
function sellPrice(it){const d=DB[it.k];let v;if(it.k==='dogtag'&&it.tag)v=Math.max(4000,Math.round((it.tag.lvl||10)*450));else if(d.c==='val')v=Math.floor(d.p*SELLV);else if(d.c==='cash')v=it.n;else if(d.st)v=Math.floor(d.p*SELLR*it.n);else{v=Math.floor(d.p*SELLR);if(d.c==='armor'&&!d.ps)v=Math.floor(v*(.3+.7*it.dur/d.dur));if(d.c==='plate')v=Math.floor(v*(.2+.8*it.dur/d.dur));if(d.ps)for(const p of Object.values(it.pl||{}))if(p)v+=sellPrice(p);if(d.c==='med'&&d.heal)v=Math.floor(v*it.hp/d.heal);if(d.c==='mag'&&it.cnt)for(const[k,n]of LD(it))v+=Math.floor(DB[k].p*SELLR*n);if(d.c==='wpn'){v=Math.floor(v*(.4+.6*(it.dur==null?100:it.dur)/100));if(it.mg)v+=Math.floor(DB[it.mg].p*SELLR);if(it.mag)for(const[k,n]of LD(it))v+=Math.floor(DB[k].p*SELLR*n);for(const m of modList(it))v+=Math.floor(DB[m.k].p*SELLR)}}if(d.c==='bag'||d.c==='rig'||d.c==='sec'||d.c==='case'||d.armRig)for(const gg of itemGrids(it))for(const e of gg.items)v+=sellPrice(e.it);return v}
function realSell(it){if(!it)return 0;const d=DB[it.k];if(!d)return 0;if(d.c==='cash')return it.n||0;const b=bestSell(it);return b?b.p:sellPrice(it)}
function sellSel(src){src=src||SEL;const it=selItem(src);const b=bestSell(it);if(!b)return toast('매입하는 상인이 없습니다');const v=b.p;removeSel(src);S.money+=v;SEL=null;toast(`${b.n}에게 ₽${fmt(v)}에 판매`);SND.sell();save();refresh()}
function dropSel(src){src=src||SEL;const it=selItem(src),pz=P.z||0;let pile=R.conts.find(c=>c.type==='pile'&&(c.z||0)===pz&&hyp(c.x-P.x,c.y-P.y)<45);if(!pile||!bagOK(pile.grid,it)||!spot(pile.grid,DB[it.k].w,DB[it.k].h)){pile={x:P.x,y:P.y,z:pz,type:'pile',name:'바닥',grid:G(8,8,'cont'),searched:true,t:0};R.conts.push(pile)}
 const copy=clone(it);if(addItem(pile.grid,it)){removeSel(src);SEL=null;if(NET.live)NET.onDrop(P.x,P.y,pz,copy)}refresh()}
function itemInfo(it){const d=DB[it.k];switch(d.c){case'mag':return`${d.cal} · ${it.cnt}/${d.cap}발`+(it.cnt?` · ${LDtxt(it)}`:'')+` · ${Object.values(DB).filter(x=>x.fam===d.fam&&x.c==='wpn').map(x=>x.s).join('/')} 호환`;
 case'wpn':return`${d.cal} · ${d.int?'내장 '+d.mag+'발':it.mg?DB[it.mg].s+' 탄창':'탄창 없음'} · ${d.auto?'자동':'반자동'} ${d.rpm}RPM · 내구 ${Math.round(it.dur==null?100:it.dur)}/${maxDurOf(it)}`+(it.jam?' · ⚠ 탄걸림':'')+(it.at?` · 장전: ${DB[it.at].n} ${it.mag}발`:'')+(modList(it).length?` · 부착: ${modList(it).map(m=>DB[m.k].s).join(', ')}`:(d.ms?' · 부착물 가능':''));
 case'mod':return`${MSN[d.mt]} · ${d.ds}`;
 case'ammo':return d.cal==='12g'&&!d.slug?`산탄 · 탄환당 피해 ${d.dmg} × 8발 (전탄 명중 ${d.dmg*8}) · 관통 ${d.pen}`:`피해 ${d.dmg}${d.slug?' (슬러그 1발)':''} · 관통 ${d.pen}`;case'armor':if(d.ps){const pl=d.ps.map(sl=>it.pl&&it.pl[sl]);return`플레이트 캐리어 · 앞 ${pl[0]?DB[pl[0].k].s+' '+DB[pl[0].k].cls+'등급('+Math.ceil(pl[0].dur)+'/'+maxDurOf(pl[0])+')':'비어 있음'} · 뒤 ${pl[1]?DB[pl[1].k].s+' '+DB[pl[1].k].cls+'등급('+Math.ceil(pl[1].dur)+'/'+maxDurOf(pl[1])+')':'비어 있음'}${d.cls?` · 소프트 ${d.cls}등급 ${Math.ceil(it.dur)}/${maxDurOf(it)}`:''}`}return`방호 ${d.cls}등급 · 내구도 ${Math.ceil(it.dur)}/${maxDurOf(it)} · ${d.slot==='helmet'?'머리':'흉부·복부'}${d.nvg?' · 야시경 내장 [N]':''}`;
 case'case':return`수납 ${d.gw}×${d.gh}${d.acc?' · '+d.acc.map(c=>({ammo:'탄약',mag:'탄창',med:'의약품',val:'귀중품',cash:'현금',plate:'방탄판',wpn:'무기',mod:'부착물',key:'열쇠',nade:'투척물'})[c]||c).join('·')+' 전용':' · 모든 물품'}`+(it.grid.items.length?` · 내용물 ${it.grid.items.length}개`:'');
  case'plate':return`방탄판 ${d.cls}등급 · 내구도 ${Math.ceil(it.dur)}/${maxDurOf(it)}`;
  case'rig':return`전술 리그 · ${rigLayoutTxt(d)}`+(itemSubCount(it)?` · 내용물 ${itemSubCount(it)}개`:'');
  case'melee':return`근접무기 · 피해 ${d.dmg} · 관통 ${d.pen} · 재사용 ${d.cd}초 · [X] 공격 (사망 시 유지)`;
  case'eye':return`보호 고글 · 머리 피격 피해 -${Math.round(d.eyeRed*100)}%`;
  case'ear':return`전술 헤드셋 · 가청 +${Math.round((d.hear-1)*100)}% · 폭우 소음 -${Math.round(d.rainCut*100)}% · 층간(▲/▼) 음향 감지`;
  case'nade':return d.nt==='frag'?`파편 수류탄 · 피해 ${d.dmg} · 반경 ${Math.round(d.rad/40)}m · 신관 ${d.fuse}초`:d.nt==='flash'?`섬광탄 · 적 실명 4.5초 · 신관 ${d.fuse}초`:d.nt==='flare'?`신호탄 · Mira Ave 저격 60초 해제 · G키 투척`:`연막탄 · 시야 차단 ${d.dur}초 · 신관 ${d.fuse}초`;
  case'key':return`잠긴 문 열쇠 · 남은 사용 ${it.u}/${d.uses}회`+(d.ds?` · ${d.ds}`:'');
  case'bag':return`수납 ${d.gw}×${d.gh}`+(it.grid.items.length?` · 내용물 ${it.grid.items.length}개`:'');
 case'med':return[d.bleed&&'지혈',d.heal&&`회복 ${Math.ceil(it.hp)}`,d.hot&&`지속재생 +${d.hot.r}/초(${d.hot.t}초)`,d.spd&&`이속 +${Math.round((d.spd.m-1)*100)}%(${d.spd.t}초)`,d.stamReg&&`스태미나 강화(${d.stamReg.t}초)`,d.noBleed&&`출혈면역(${d.noBleed}초)`,d.dmgRed&&`피해-${Math.round((1-d.dmgRed.m)*100)}%(${d.dmgRed.t}초)`,d.fix&&`부위 복구 ${it.u}회`,d.pain&&`진통 ${d.pain}초`].filter(Boolean).join(' · ')+` · ${d.t}초`;
 case'cash':return`₽${fmt(it.n)}`;default:{if(it.k==='dogtag'&&it.tag)return`${it.tag.name} (Lv.${it.tag.lvl}) · ${it.tag.w}${it.tag.hs?' 헤드샷':''} · ${it.tag.map||''}`;if(it.k==='w_repkit')return'은신처에서 무기 내구도를 무료 수리 (최대 내구도 감소 절반)';const qn=QS.some(q=>!q.mapLock&&!qDone(q.id)&&q.obs.some(o=>o.t==='give'&&o.k===it.k)),bs=bestSell(it);return(bs?`판매가 ₽${fmt(bs.p)} (${bs.n})`:`판매가 ₽${fmt(realSell(it))}`)+(it.fir?' · ✔ 레이드 획득':'')+(qn?' · ★ 퀘스트 필요':'')}}}
function itemLabel(it){const d=DB[it.k];if(d.st)return it.n>=10000?Math.floor(it.n/1000)+'k':it.n;if(d.c==='wpn')return it.jam?'JAM':isMagW(it)&&!it.mg?'—':(it.at?it.mag:0)+'/'+magCap(it);if(d.c==='mag')return it.cnt;if(d.c==='armor')return d.ps?Object.values(it.pl||{}).filter(Boolean).length+'판':Math.ceil(it.dur);if(d.c==='med')return d.heal?Math.ceil(it.hp):it.u;if(d.c==='bag'||d.c==='rig'||d.c==='case')return itemSubCount(it)?'●':'';if(d.c==='key')return it.u;if(d.c==='plate')return Math.ceil(it.dur);if(it.k==='dogtag'&&it.tag)return'Lv'+it.tag.lvl;return''}

// ---------- 보조 ----------
function allItems(){const out=[];const walk=g=>{for(const e of g.items){out.push(e.it);for(const gg of itemGrids(e.it))walk(gg)}};for(const k in S.eq){const it=S.eq[k];if(it){out.push(it);for(const gg of itemGrids(it))walk(gg)}}walk(S.pockets);return out}
function ammoCount(cal){let n=0;for(const g of aGrids())for(const e of g.items)if(DB[e.it.k].c==='ammo'&&DB[e.it.k].cal===cal)n+=e.it.n;return n}
function preflight(){const iss=[],need=[];const ws=['primary','primary2','secondary'].map(s=>S.eq[s]).filter(Boolean);if(!ws.length)iss.push('장착한 무기가 없습니다');
 for(const w of ws){const d=DB[w.k];if(isMagW(w)){const ms=[];for(const g of aGrids())for(const e of g.items)if(fitsMag(w,e.it))ms.push(e.it);const loaded=ms.filter(m=>m.cnt>0).length,rounds=w.mag+ms.reduce((a,m)=>a+m.cnt,0);
   if(!w.mg)iss.push(`${d.n}에 탄창이 없습니다`);if(loaded<1){iss.push(`${d.n} 장전된 예비 탄창 없음 (장전 ${w.mag}발)`);if(ms.length<1)need.push(d.std)}if(rounds<magCap(w)*2||ammoCount(d.cal)+(()=>{let n=0;for(const e of S.stash.items)if(DB[e.it.k].c==='ammo'&&DB[e.it.k].cal===d.cal)n+=e.it.n;return n})()<magCap(w))need.push(CAL_AMMO[d.cal])}
  else{const have=w.mag+ammoCount(d.cal);if(have<magCap(w)*2){iss.push(`${d.n} 탄약 부족 (가진 탄 ${have}발)`);need.push(CAL_AMMO[d.cal])}}}
 if(!allItems().some(it=>DB[it.k].c==='med')){iss.push('의약품이 없습니다');need.push('band','ai2')}
 if(S.night){const hasNV=S.eq.helmet&&DB[S.eq.helmet.k].nvg,hasLt=ws.some(w=>wst(w).light);if(!hasNV&&!hasLt)iss.push('야간 출격: 손전등 또는 야시경 헬멧이 없습니다')}
 return{iss,need}}
const buyQ=k=>DB[k].st?Math.min(DB[k].st,60):1;const needCost=need=>need.reduce((a,k)=>a+DB[k].p*buyQ(k),0);
function autoBuy(need){let spent=0;for(const k of need){if(DB[k].c==='mag'){const c=DB[k].p;if(S.money<c)continue;const it=mk(k);for(const g of [S.pockets,S.eq.rig&&S.eq.rig.grid,S.eq.backpack&&S.eq.backpack.grid,S.stash].filter(Boolean))if(addItem(g,it)){S.money-=c;spent+=c;break}continue}const q=buyQ(k),c=DB[k].p*q;if(S.money<c)continue;const it=mk(k,q);let ok=false;for(const g of [S.pockets,S.eq.rig&&S.eq.rig.grid,S.eq.backpack&&S.eq.backpack.grid,S.stash].filter(Boolean)){if(addItem(g,it)){ok=true;break}}if(ok||!DB[k].st){if(ok){S.money-=c;spent+=c}}}fillAllMags();save();return spent}
function modal(title,html,btns){const b=$('#mbox');b.style.width='';b.style.maxWidth='';b.innerHTML=`<h2>${title}</h2><div>${html}</div>`;const r=el('div','');r.style.cssText='display:flex;flex-wrap:wrap;gap:8px;margin-top:14px;justify-content:flex-end';
 for(const[l,c,f,dis]of btns){const x=el('button',c||'',l);x.disabled=!!dis;x.onclick=()=>{$('#modal').classList.add('hide');f&&f()};r.append(x)}b.append(r);$('#modal').classList.remove('hide')}
const tipEl=$('#tip');function tipHide(){tipEl.classList.add('hide')}
const CORD={melee:.3,ear:1.2,eye:1.25,plate:1.1,case:2.2,sec:2.5,mag:.7,mod:.5,wpn:0,armor:1,rig:1.5,bag:2,ammo:3,nade:3.5,med:4,key:4.5,val:5,cash:6};
function sortGrid(g){
 const old=g.items.map(e=>({...e,it:{...e.it}}));
 // 정렬 전 동일 스택 아이템(탄약 등) 자동 병합
 const merged=[];
 for(const e of g.items){
  const it=e.it,d=DB[it.k];
  if(d.st){
   let rem=it.n||1;
   for(const m of merged){if(m.k===it.k&&!!m.fir===!!it.fir&&(m.n||1)<d.st){const add=Math.min(d.st-(m.n||1),rem);m.n=(m.n||1)+add;rem-=add;if(rem<=0)break}}
   if(rem>0){it.n=rem;merged.push(it)}
  }else merged.push(it);
 }
 const its=merged.sort((a,b)=>{const A=DB[a.k],B=DB[b.k];return CORD[A.c]-CORD[B.c]||B.w*B.h-A.w*A.h||(a.k<b.k?-1:a.k>b.k?1:0)});
 g.items=[];for(const it of its){if(!addItem(g,it)){g.items=old;return toast('정렬할 공간이 부족합니다')}}toast('스택 병합 및 정렬 완료')
}
function lootNote(from,to,k,n){if(state!=='raid'||!R||!R.open||from!==R.open.grid||to===R.open.grid)return;toast(`+ ${DB[k].n}${n>1?' ×'+n:''}`);SND.pick(DB[k].c)}
function countItem(k){let n=0;const walk=g=>{for(const e of g.items){if(e.it.k===k)n+=e.it.n||1;for(const gg of itemGrids(e.it))walk(gg)}};walk(S.stash);for(const g of pGrids())walk(g);return n}

// ---------- UI ----------
const CS=()=>{const d=devicePixelRatio||1,t=innerWidth<760?34:46;return ICS*Math.max(2,Math.round(t*d/ICS))/d};
const fitS=(W,H,mw,mh)=>{const d=devicePixelRatio||1;return Math.max(1,Math.floor(Math.min(mw/W,mh/H)*d))/d};
const imgK=(k,mw,mh,r)=>{const W=DB[k].w*ICS,H=DB[k].h*ICS,s_=fitS(W,H,mw,mh);return`<img src="${icon(k,r)}" alt="" style="width:${W*s_}px;height:${H*s_}px">`};
const imgI=(it,mw,mh)=>{const W=DB[it.k].w*ICS,H=DB[it.k].h*ICS,s_=fitS(W,H,mw,mh);return`<img src="${iconIt(it)}" alt="" style="width:${W*s_}px;height:${H*s_}px">`};
const fmtK=n=>n>=1e6?(n/1e6).toFixed(n%1e6?1:0)+'M':n>=1e4?Math.round(n/1e3)+'k':n>=1e3?(n/1e3).toFixed(1).replace('.0','')+'k':String(n);
function el(tag,cls,html){const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e}
const img=(k,r)=>`<img src="${icon(k,r)}" alt="">`;const imgIt=it=>`<img src="${iconIt(it)}" alt="">`;
let lastTap={},LAST=null,BOUGHT=null,TSEL=null,prevTab=null,shownMoney=null;function fadeIn(){const f=el('div','');f.id='fade';document.body.append(f);setTimeout(()=>f.remove(),800)}
const TC=['#e2bb55','#e2bb55','#e2bb55','#e2bb55','#e2bb55'],TN=['','','','',''];
function tierOf(it){const d=DB[it.k];if(d.c==='ammo')return d.pen>=50?3:d.pen>=40?2:d.pen>=28?1:0;const p=d.c==='cash'?it.n:d.p;return p>=200000?4:p>=90000?3:p>=30000?2:p>=8000?1:0}
const INS_SLOTS=['primary','primary2','secondary','helmet','ear','eye','armor','rig','backpack'];
const insurable=it=>!!it&&['wpn','armor','rig','bag','eye'].includes(DB[it.k].c);
const insBase=it=>(DB[it.k].c==='bag'||DB[it.k].c==='rig')?Math.floor(DB[it.k].p*SELLR):sellPrice(it);
const insCost=it=>Math.max(500,Math.round(insBase(it)*.18/100)*100);
function insOne(it){if(!insurable(it)||it.ins)return;const c=insCost(it);if(S.money<c)return toast('자금이 부족합니다');S.money-=c;it.ins=1;SND.buy();toast(`${DB[it.k].n} 보험 가입 · ₽${fmt(c)}`);save();refresh()}
function insReady(){const out=[];for(const b of S.ins||[])if(b.due<=S.st.raids)for(const it of b.items)out.push(it);return out}
function openInsClaim(){const items=insReady();if(!items.length)return toast('회수할 보험 장비가 없습니다');
 const list=items.map(it=>`<div style="display:flex;align-items:center;gap:8px;padding:4px 0;border-bottom:2px solid #1a1c14">${imgI(it,48,32)}<span>${DB[it.k].n}</span></div>`).join('');
 modal('프라퍼 보험 회수',`<p class="hint" style="margin:0 0 8px">사망 시 떨어뜨린 보험 장비가 돌아왔습니다.</p><div style="max-height:240px;overflow:auto">${list}</div>`,[['닫기','',null],['창고로 모두 받기','pri',()=>{
  let got=0,left=0;
  for(const b of S.ins||[]){if(b.due>S.st.raids)continue;const rem=[];for(const it of b.items){if(addItem(S.stash,it))got++;else{rem.push(it);left++}}b.items=rem}
  S.ins=(S.ins||[]).filter(b=>b.items.length>0);
  if(got)SND.pick('wpn');
  toast(left?`${got}개 수령 · 창고 공간 부족으로 ${left}개 대기`:`보험 장비 ${got}개 창고로 수령`);
  save();refresh()
 }]])}
function gridEl(g,title){const cs=CS(),w=el('div','gw');if(title)w.append(el('h4','',title));const gd=el('div','grid');gd._g=g;gd.style.width=g.w*cs+'px';gd.style.height=g.h*cs+'px';gd.style.backgroundSize=`${cs}px ${cs}px`;
 const cell=ev=>{const r=gd.getBoundingClientRect();return[Math.floor((ev.clientX-r.left-3)/cs),Math.floor((ev.clientY-r.top-3)/cs)]};
 gd.onclick=()=>{if(SEL){SEL=null;refresh()}};
 const oc=state==='raid'&&R&&R.open&&R.open.grid===g?R.open:null;for(const e of g.items){const[iw,ih]=dims(e),d=DB[e.it.k];if(hiddenIt(oc,e.it)){const he=el('div','it hid','?');Object.assign(he.style,{left:e.x*cs+'px',top:e.y*cs+'px',width:iw*cs+'px',height:ih*cs+'px'});he.oncontextmenu=ev=>{ev.preventDefault();ev.stopPropagation()};gd.append(he);continue}const ie=el('div','it'+(SEL&&SEL.e===e?' sel':'')+(LAST&&e.it===LAST?' new':''));
  Object.assign(ie.style,{left:e.x*cs+'px',top:e.y*cs+'px',width:iw*cs+'px',height:ih*cs+'px',backgroundColor:BG[d.c],backgroundImage:`url(${iconIt(e.it,e.r)}),radial-gradient(ellipse at 50% 30%,rgba(255,255,255,.09),rgba(0,0,0,.28))`});
  if(iw*ih>1||d.c==='wpn')ie.append(el('span','n',d.s+(d.c==='wpn'&&modList(e.it).length?' +'+modList(e.it).length:'')));if(e.it.ins)ie.append(el('span','insb','보'));if((e.it.fir||g.kind==='cont')&&QS.some(q=>!q.mapLock&&!qDone(q.id)&&q.obs.some(o=>o.t==='give'&&o.k===e.it.k)))ie.append(el('span','qb','Q'));const lb=itemLabel(e.it);if(lb!=='')ie.append(el('span','c',String(lb)));ie._e=e;ie.oncontextmenu=ev=>{ev.preventDefault();ev.stopPropagation();openCtx({g,e},ev.clientX,ev.clientY)};let lp=0;ie.addEventListener('touchstart',ev=>{const t0=ev.touches[0],sx=t0.clientX,sy=t0.clientY;clearTimeout(lp);lp=setTimeout(()=>{if(DR&&DR.on)return;DR=null;noClick=true;setTimeout(()=>noClick=false,500);buzz(15);openCtx({g,e},sx,sy)},450)},{passive:true});ie.addEventListener('touchmove',()=>clearTimeout(lp),{passive:true});ie.addEventListener('touchend',()=>clearTimeout(lp));ie.onpointerdown=ev=>dragStart(ev,{g,e},ie);
  ie.onclick=ev=>{ev.stopPropagation();if(ev.shiftKey||ev.ctrlKey){quick({g,e});return}const now=performance.now();if(touchMode&&lastTap.e===e&&now-lastTap.t<350){lastTap={};if(d.c==='bag'||d.c==='rig'||d.c==='sec'||d.c==='case'){openBag(e.it);return}if(state==='raid'&&d.c==='med'){startHeal(e.it);SEL=null;refresh()}else quick({g,e});return}lastTap={e,t:now};
   if(SEL&&SEL.e===e){SEL=null;refresh();return}
   
   SEL={g,e};refresh()};
  ie.ondblclick=ev=>{ev.stopPropagation();if(d.c==='bag'||d.c==='rig'||d.c==='sec'||d.c==='case'){openBag(e.it,ev.clientX,ev.clientY);return}if(state==='raid'&&d.c==='med'){startHeal(e.it);SEL=null;refresh()}else quick({g,e})};
  gd.append(ie)}
 w.append(gd);return w}
const GHOST={helmet:'helm1',ear:'ear_gssh',eye:'eye_tac',armor:'paca',primary:'ak',primary2:'ak',secondary:'pm',melee:'kn_6h5',rig:'rig1',backpack:'bag1',secure:'sc_alpha'},HK={primary:'1',primary2:'2',secondary:'3',melee:'X'};
function slotEl(sl,lab,cls){const it=S.eq[sl];const b=el('div','slot '+(cls||'')+(it?' full':' empty')+(SEL&&SEL.slot===sl?' sel':''));
 b.innerHTML=it?`${imgI(it,cls==='wide'?280:80,cls==='wide'?56:sl==='melee'?100:64)}${it.ins?'<span class="insb">보</span>':''}<span class="lb">${DB[it.k].s}</span><span class="c">${itemLabel(it)}</span>`:`${GHOST[sl]&&DB[GHOST[sl]]?imgK(GHOST[sl],cls==='wide'?200:72,cls==='wide'?56:sl==='melee'?90:60).replace('<img ','<img class="gh" '):''}<span class="lb">${lab}</span>`;if(HK[sl])b.insertAdjacentHTML('beforeend',`<span class="hk">${HK[sl]}</span>`);if(it&&it.dur!=null&&(DB[it.k].c==='wpn'||(DB[it.k].c==='armor'&&DB[it.k].dur))){const r=clamp(it.dur/(maxDurOf(it)||1),0,1);b.insertAdjacentHTML('beforeend',`<span class="dg"><i style="width:${Math.round(r*100)}%;background:${r>.6?'#7a9a5a':r>.3?'#c8842a':'#c04030'}"></i></span>`)}
 b.onclick=()=>{if(it){SEL=SEL&&SEL.slot===sl?null:{slot:sl};refresh()}else if(SEL){SEL=null;refresh()}};
 b.ondblclick=()=>{if(it)quick({slot:sl})};b.oncontextmenu=ev=>{ev.preventDefault();if(it)openCtx({slot:sl},ev.clientX,ev.clientY)};b._slot=sl;if(it){b.onpointerdown=ev=>dragStart(ev,{slot:sl},b);}return b}
const PRESET_SLOTS=['primary','primary2','secondary','helmet','ear','eye','melee','armor','rig','backpack'];
function presetMissing(pr){
 const miss=[],modsNeed=[];let cost=0;
 const stCnt={};for(const e of S.stash.items)stCnt[e.it.k]=(stCnt[e.it.k]||0)+1;
 for(const sl of PRESET_SLOTS){
  const want=pr.eq[sl];if(!want||!DB[want])continue;
  if(S.eq[sl]&&S.eq[sl].k===want)continue;
  if((stCnt[want]||0)>0){stCnt[want]--;continue}
  miss.push({sl,k:want,p:DB[want].p});cost+=DB[want].p;
  if(pr.mods&&pr.mods[sl]){
   for(const mt in pr.mods[sl]){const mk_=pr.mods[sl][mt];if(mk_&&DB[mk_]){modsNeed.push({sl,mt,k:mk_,p:DB[mk_].p});cost+=DB[mk_].p}}
  }
 }
 // 탄약/의약품 최소 보충 추정치
 const pf=preflight();const pfCost=needCost(pf.need);
 return{miss,modsNeed,gearCost:cost,pfCost,totalCost:cost+pfCost};
}
function equipPreset(pr,buyMissing,idx){
 let ok=0,bought=0,spent=0,miss=[];
 if(idx!=null)S.lastPreset=idx;
 for(const sl of PRESET_SLOTS){
  const want=pr.eq[sl];if(!want||!DB[want])continue;
  if(S.eq[sl]&&S.eq[sl].k===want){ok++;continue}
  const idxS=S.stash.items.findIndex(e=>e.it.k===want);
  const old=S.eq[sl];
  if(idxS>=0){
   if(old&&!addItem(S.stash,old)){miss.push(DB[want].s+'(창고부족)');continue}
   const i2=S.stash.items.findIndex(e=>e.it.k===want);
   if(i2<0){if(old)S.eq[sl]=old;continue}
   S.eq[sl]=S.stash.items.splice(i2,1)[0].it;ok++;
  }else if(buyMissing){
   const price=DB[want].p;
   if(S.money<price){miss.push(DB[want].s+'(자금부족)');continue}
   if(old&&!addItem(S.stash,old)){miss.push(DB[want].s+'(창고부족)');continue}
   const ni=mk(want);S.money-=price;spent+=price;bought++;
   if(pr.mods&&pr.mods[sl]&&DB[want].c==='wpn'){
    for(const mt in pr.mods[sl]){
     const mk_=pr.mods[sl][mt];if(!mk_||!DB[mk_])continue;
     const mp=DB[mk_].p;if(S.money>=mp){const mi=mk(mk_);if(compat(ni,mi)){ni.mods[mt]=mi;S.money-=mp;spent+=mp;bought++}}
    }
   }
   S.eq[sl]=ni;ok++;
  }else miss.push(DB[want].s);
 }
 if(buyMissing){
  const pf=preflight();
  if(pf.need.length){spent+=autoBuy(pf.need)}
  fillAllMags();
 }
 SND.equip();save();$('#modal').classList.add('hide');refresh();
 if(buyMissing)toast(`프리셋 복구 완료 (${ok}개 장착 · ${bought}개 구매 · ₽${fmt(spent)})${miss.length?' · 미처리: '+miss.join(', '):''}`);
 else toast(miss.length?`${ok}개 장착 · 창고 없음: ${miss.join(', ')}`:`프리셋 장착 완료 (${ok}개)`);
}
function openPresets(){const b=$('#mbox');b.style.width='min(94vw,520px)';b.style.maxWidth='94vw';b.innerHTML='<h2>장비 프리셋</h2><p class="hint" style="margin:0 0 8px">현재 장착한 장비(부착물 포함)를 저장해 두고, 창고 장착 또는 부족분 자동 구매로 원클릭 복구합니다.</p>';
 const saveCur=()=>{const eq={},mods={};for(const sl of PRESET_SLOTS)if(S.eq[sl]){eq[sl]=S.eq[sl].k;if(S.eq[sl].mods&&Object.keys(S.eq[sl].mods).length){mods[sl]={};for(const mt in S.eq[sl].mods)if(S.eq[sl].mods[mt])mods[sl][mt]=S.eq[sl].mods[mt].k}}if(!Object.keys(eq).length)return toast('장착한 장비가 없습니다');if((S.presets||[]).length>=5)return toast('프리셋은 최대 5개까지 저장할 수 있습니다');const nm=`프리셋 ${(S.presets||[]).length+1} (${eq.primary?DB[eq.primary].s:eq.secondary?DB[eq.secondary].s:'장비'})`;S.presets.push({n:nm,eq,mods});S.lastPreset=S.presets.length-1;SND.equip();save();toast(`"${nm}" 저장`);openPresets()};
 const list=el('div','');list.style.cssText='display:flex;flex-direction:column;gap:6px;max-height:280px;overflow:auto;margin-bottom:10px';
 if(!(S.presets||[]).length)list.append(el('div','hint','저장된 프리셋이 없습니다.'));
 (S.presets||[]).forEach((pr,i)=>{const row=el('div','qcard');row.style.margin='0';
  const tags=Object.values(pr.eq).map(k=>DB[k]?DB[k].s:k).join(' · ');
  const info=presetMissing(pr);
  const missTxt=info.miss.length?`부족 ${info.miss.length}종 (₽${fmt(info.gearCost)} + 탄/약 보충)`:'창고에 장비 보유 (탄/약 자동 보충 가능)';
  row.innerHTML=`<div class="qh"><b>${pr.n}</b><span>${info.miss.length?'부족 '+info.miss.length:'보유'}</span></div><div class="hint">${tags}<br><span style="color:${info.miss.length?'#f0c850':'#8bc34a'}">${missTxt}</span></div>`;
  const br=el('div','');br.style.cssText='display:flex;gap:6px;justify-content:flex-end;flex-wrap:wrap';
  const b1=el('button','','창고 장착');b1.onclick=()=>equipPreset(pr,false,i);
  const bBuy=el('button','pri',info.miss.length?`원클릭 구매·복구 (₽${fmt(info.gearCost)}+)`:'장착+탄/약 보충');
  bBuy.disabled=info.gearCost>S.money;
  bBuy.onclick=()=>equipPreset(pr,true,i);
  const b2=el('button','red','삭제');b2.onclick=()=>{S.presets.splice(i,1);save();openPresets()};
  br.append(b1,bBuy,b2);row.append(br);list.append(row)});
 b.append(list);
 const r=el('div','');r.style.cssText='display:flex;justify-content:space-between;gap:8px;margin-top:8px';
 const sb=el('button','pri','현재 장비 저장');sb.onclick=saveCur;
 const cb=el('button','','닫기');cb.onclick=()=>{$('#modal').classList.add('hide');b.style.width='';b.style.maxWidth=''};
 r.append(sb,cb);b.append(r);$('#modal').classList.remove('hide');SND.whoosh()}
function playerCol(){const c=el('div','pan px');c.id='pcol';const ph=el('div','');ph.style.cssText='display:flex;align-items:center;justify-content:space-between;gap:6px';ph.append(el('h3','','작전 요원'));if(state==='hideout'&&innerWidth<700&&tab==='stash'){const jb=el('button','','창고 ↓');jb.style.cssText='min-height:26px;padding:1px 8px 4px';jb.onclick=()=>{const rc_=document.querySelector('.rcol');if(rc_)rc_.scrollIntoView({behavior:'smooth'})};ph.append(jb)}c.append(ph);const D=!touchMode,L=D?el('div','pl'):c,CC=el('div','ccol'),sr=(sl,lab,body)=>{const r=el('div','csr');r.append(slotEl(sl,lab));if(body)r.append(body);return r};const dl=el('div','doll');
 if(touchMode)dl.append(slotEl('helmet','헬멧'),slotEl('ear','헤드셋'),slotEl('eye','고글'),slotEl('armor','방탄복'),slotEl('rig','리그'),slotEl('backpack','가방'),slotEl('primary','주무기 1','wide'),slotEl('primary2','주무기 2','wide'),slotEl('secondary','보조'),slotEl('melee','근접'),slotEl('secure','보안'));else{dl.classList.add('tk');const A=(sl,lab,ga,cls)=>{const w=el('div','eqc');w.style.gridArea=ga;w.append(el('span','cl',lab),slotEl(sl,lab,cls));return w};{const ss=fitS(32,60,384,560);dl.style.backgroundImage=`url(${dollSil()})`;dl.style.backgroundSize=`${32*ss}px ${60*ss}px`}dl.append(A('ear','헤드셋','ear'),A('eye','고글','eye'),A('helmet','헬멧','hel'),A('armor','방탄복','arm'),A('primary','주무기 1','p1','wide'),A('secondary','보조무기','sd'),A('primary2','주무기 2','p2','wide'),A('melee','근접무기','mel'))}
 const h=S.eq.helmet,a=S.eq.armor,er=S.eq.ear;const sm=el('div','sum',`<span>머리 <b>${h?DB[h.k].cls+'등급'+(DB[h.k].nvg?' · NVG':''):'없음'}</b></span><span>몸통 <b>${a?armCls(a)+'등급':'없음'}</b></span><span>청각 <b>${er?'+'+Math.round((DB[er.k].hear-1)*100)+'%':'기본'}</b></span><span>소지품 <b>₽${fmt(carriedValue())}</b></span>`);if(!touchMode)sm.style.gridArea='sum';dl.append(sm);L.append(dl);
 if(state==='hideout'){const ib=el('div','');ib.style.cssText='display:flex;gap:6px;flex-wrap:wrap';const unins=INS_SLOTS.map(s=>S.eq[s]).filter(it=>it&&insurable(it)&&!it.ins);const ic=unins.reduce((a,it)=>a+insCost(it),0);const b1=el('button','',unins.length?`장비 보험 ₽${fmt(ic)}`:'보험 완료');b1.disabled=!unins.length;b1.onclick=()=>{if(S.money<ic)return toast('자금이 부족합니다');S.money-=ic;for(const it of unins)it.ins=1;SND.buy();toast(`장비 ${unins.length}개 보험 가입 · ₽${fmt(ic)}`);save();refresh()};ib.append(b1);const bp_=el('button','','프리셋');bp_.onclick=openPresets;ib.append(bp_);const ready=insReady();if(ready.length){const b2=el('button','pri',`보험 회수 (${ready.length})`);b2.onclick=openInsClaim;ib.append(b2)}L.append(ib)}
 if(!D){const r2=el('div','row2');r2.append(gridEl(S.pockets,'주머니'));if(secG())r2.append(gridEl(secG(),DB[S.eq.secure.k].n));c.append(r2)}const T=D?CC:c,SEC=(lab,...b)=>{const d=el('div','csec');d.append(el('span','cl',lab),...b);return d};
 function renderRigGrids(rig){
 const wrap=el('div','');wrap.style.cssText='display:flex;flex-direction:column;gap:5px';
 const d=DB[rig.k],gs=itemGrids(rig);
 if(d.layout&&rig.grids){
  let idx=0;
  for(const row of d.layout){
   const r=el('div','');r.style.cssText='display:flex;gap:5px;flex-wrap:wrap;align-items:flex-start';
   for(let j=0;j<row.length;j++){if(gs[idx])r.append(gridEl(gs[idx],''));idx++}
   wrap.append(r);
  }
 }else if(gs[0])wrap.append(gridEl(gs[0],''));
 return wrap;
}
function sortRig(rig){for(const g of itemGrids(rig))sortGrid(g)}
 const rg=S.eq.rig||(S.eq.armor&&DB[S.eq.armor.k].armRig?S.eq.armor:null);if(rg){const rw=el('div','');const rh=el('div','');rh.style.cssText='display:flex;justify-content:space-between;align-items:center';rh.append(el('span','hint',`${DB[rg.k].n} · ${itemCellUsed(rg)}/${itemCellTotal(rg)}칸`));const rs=el('button','','정렬');rs.style.cssText='min-height:24px;padding:1px 6px 3px';rs.onclick=()=>{sortRig(rg);save();refresh()};rh.append(rs);if(D){rh.prepend(el('span','cl','리그'));rw.className='csec'}rw.append(rh,D?sr('rig','리그',renderRigGrids(rg)):renderRigGrids(rg));T.append(rw)}else T.append(D?SEC('리그',sr('rig','리그')):el('div','hint','전술 리그 없음'));if(D)T.append(SEC('주머니',gridEl(S.pockets,'')));
 const bp=S.eq.backpack;if(bp){const bw=el('div','');const bh=el('div','');bh.style.cssText='display:flex;justify-content:space-between;align-items:center;gap:4px';bh.append(el('span','hint',`${DB[bp.k].n} · ${itemCellUsed(bp)}/${itemCellTotal(bp)}칸`));const bbx=el('div','');bbx.style.cssText='display:flex;gap:4px';if(state==='hideout'&&bp.grid.items.length){const bo=el('button','','창고로');bo.style.cssText='min-height:24px;padding:1px 6px 3px';bo.onclick=()=>{let mv=0;for(const e of [...bp.grid.items]){if(addItem(S.stash,e.it)){bp.grid.items.splice(bp.grid.items.indexOf(e),1);mv++}}if(mv){SND.zip();toast(`가방에서 ${mv}개 창고로 이동`);save();refresh()}else toast('창고 공간이 부족합니다')};bbx.append(bo)}const bs=el('button','','정렬');bs.style.cssText='min-height:24px;padding:1px 6px 3px';bs.onclick=()=>{sortGrid(bp.grid);save();refresh()};bbx.append(bs);bh.append(bbx);if(D){bh.prepend(el('span','cl','가방'));bw.className='csec'}bw.append(bh,D?sr('backpack','가방',gridEl(bp.grid,'')):gridEl(bp.grid,''));T.append(bw)}else T.append(D?SEC('가방',sr('backpack','가방')):el('div','hint','가방 없음'));if(D){T.append(SEC('보안 컨테이너',sr('secure','보안 컨테이너',secG()?gridEl(secG(),''):null)));const w=el('div','pcw');w.append(L,CC);c.append(w)}return c}
function maxDurOf(it){const d=DB[it.k];return Math.max(1,Math.round(it.maxDur!=null?it.maxDur:(d.c==='wpn'?100:(d.dur||1))))}
function repairParts(it){const out=[],d=DB[it.k];const chk=o=>{if(!o)return;const dd=DB[o.k];if(dd.c==='wpn'){const cur=o.dur==null?100:o.dur;if(cur<maxDurOf(o)-.5)out.push(o)}else if((dd.c==='armor'||dd.c==='plate')&&dd.dur>0&&o.dur<maxDurOf(o)-.5)out.push(o)};chk(it);if(d.ps&&it.pl)for(const sl of d.ps)chk(it.pl[sl]);return out}
function repairCost(it){const ps=repairParts(it);if(!ps.length)return 0;const disc=S.fac&&S.fac.bench?.34:.42;let tot=0;for(const o of ps){const d=DB[o.k],bd=d.c==='wpn'?100:Math.max(1,d.dur),cur=o.dur==null?bd:o.dur,miss=Math.max(0,maxDurOf(o)-cur);tot+=Math.max(400,Math.round(miss*(d.p/bd)*disc))}return tot}
function findRepKit(){for(const g of [S.stash,...pGrids()]){const walk=gg=>{for(const e of gg.items){if(e.it.k==='w_repkit')return{g:gg,e};for(const cg of itemGrids(e.it)){const r=walk(cg);if(r)return r}}return null};const r=walk(g);if(r)return r}return null}
function doRepair(it,useKit){const ps=repairParts(it);if(!ps.length)return toast('수리할 손상이 없습니다');
 if(useKit&&DB[it.k].c==='wpn'){const fk=findRepKit();if(!fk)return toast('무기 정비 키트가 없습니다');fk.g.items.splice(fk.g.items.indexOf(fk.e),1);const cm=maxDurOf(it),miss=cm-(it.dur==null?100:it.dur),loss=Math.max(0,Math.round(miss*.05)),nm=Math.max(30,cm-loss);it.maxDur=nm;it.dur=nm;it.jam=0;SND.click();toast(`${DB[it.k].s} 정비 키트로 수리 완료 (${nm}/${nm})`);save();refresh();return}
 const cost=repairCost(it);if(S.money<cost)return toast(`루블이 부족합니다 (필요 ₽${fmt(cost)})`);S.money-=cost;const wear=S.fac&&S.fac.bench?.10:.15;for(const o of ps){const d=DB[o.k],bd=d.c==='wpn'?100:d.dur,cm=maxDurOf(o),cur=o.dur==null?bd:o.dur,miss=cm-cur,loss=Math.max(1,Math.round(miss*wear)),nm=Math.max(Math.ceil(bd*.25),cm-loss);o.maxDur=nm;o.dur=nm;if(d.c==='wpn')o.jam=0}SND.click();toast(`${DB[it.k].s} 수리 완료 (-₽${fmt(cost)})`);save();refresh()}
function itemActions(){const it=selItem(SEL),d=DB[it.k],A=[];const B=(t,f,cls)=>A.push([t,f,cls]);if((d.c==='bag'||d.c==='rig'||d.c==='sec'||d.c==='case'||d.armRig)&&!SEL.slot)B('열기',()=>openBag(it));if(d.ps)B('방탄판',()=>openPlates(it));if(SEL.slot==='secure'&&state==='raid')return A;

 if(d.slot&&!SEL.slot)B('장착',()=>equip(SEL),'pri');if(d.c==='wpn')B('부착물',()=>openMods(it));if(isMagW(it)&&it.mg)B('탄창 분리',()=>ejectMag(it,SEL.g));if(isMagW(it)&&!it.mg)B('탄창 끼우기',()=>{for(const g of modGrids())for(const e of g.items)if(fitsMag(it,e.it)){insertMag(it,g,e);return}toast('맞는 탄창이 없습니다')});
 if(d.c==='mag'){B('탄 채우기',()=>{const pool=state==='raid'?aGrids():[...pGrids(),S.stash];for(const g of pool)for(const e of g.items){const a=e.it;if(DB[a.k].c==='ammo'&&DB[a.k].cal===d.cal&&(!it.cnt||it.at===a.k))return loadMag(it,a)}for(const g of pool)for(const e of g.items){const a=e.it;if(DB[a.k].c==='ammo'&&DB[a.k].cal===d.cal)return loadMag(it,a)}toast('맞는 탄약이 없습니다')},'pri');if(it.cnt)B('탄 빼기',()=>unloadMag(it,SEL.g))}
 B(SEL.slot?'해제':'빠른 이동',()=>quick(SEL));
 if(!SEL.slot&&d.w!==d.h)B('회전',rotateSel);
 if(d.st&&it.n>1&&!SEL.slot)B('나누기',splitSel);
 if(state==='raid'&&d.c==='med')B('사용',()=>{startHeal(it);SEL=null;refresh()},'pri');
 if(state==='raid')B('버리기',()=>dropSel(),'red');
 if(state==='hideout'&&repairParts(it).length){B(`수리 ₽${fmt(repairCost(it))}`,()=>doRepair(it),'pri');if(d.c==='wpn'&&findRepKit())B('정비 키트 수리',()=>doRepair(it,true),'pri')}
 if(state==='hideout'&&SEL.slot!=='secure'&&insurable(it)&&!it.ins)B(`보험 가입 ₽${fmt(insCost(it))}`,()=>insOne(it));
 if(state==='hideout'&&SEL.slot!=='secure'){const bs=bestSell(it);if(bs)B(`판매 ₽${fmt(bs.p)} · ${bs.n}`,()=>sellSel())}
 return A}
function renderAct(box){validSel();box.innerHTML='';if(!SEL){box.append(el('span','hint',touchMode?'끌어서 옮기기 · 두 번 탭: 빠른 이동 · 길게 누르기: 메뉴':'끌어서 옮기기 · 우클릭: 메뉴 · 끄는 중 R키/우클릭: 회전 · 같은 탄약끼리 합침 · 더블클릭: 빠른 이동'));return}
 const it=selItem(SEL),d=DB[it.k],t=tierOf(it);box.append(el('div','big',imgI(it,80,48)),el('div','info',`<b style="color:${TC[t]}">${d.n}</b> <span class="hint">${TN[t]}</span><br>${itemInfo(it)}`));
 for(const[tx,f,c]of itemActions()){const b=el('button',c||'',tx);b.onclick=f;box.append(b)}
 const x=el('button','','✕');x.onclick=()=>{SEL=null;refresh()};box.append(x)}
function openCtx(sel,x,y){if(DR&&DR.on)return;tipHide();SEL=sel;refresh();validSel();if(!SEL)return;const it=selItem(SEL),d=DB[it.k],t=tierOf(it);const m=$('#ctx');m.innerHTML='';
 m.append(el('div','hd',`<b style="color:${TC[t]}">${d.n}</b><span class="hint">${TN[t]}</span>`));
 for(const[tx,f,c]of itemActions()){const b=el('button',c||'',tx);b.onclick=()=>{closeCtx();f()};m.append(b)}
 const ib=el('button','','정보 보기');ib.onclick=()=>{closeCtx();showInfo(it)};m.append(el('div','sep'),ib);
 m.classList.remove('hide');m.style.animation='none';void m.offsetWidth;m.style.animation='';const w=m.offsetWidth,h=m.offsetHeight;m.style.left=Math.max(4,Math.min(x,innerWidth-w-6))+'px';m.style.top=Math.max(4,Math.min(y,innerHeight-h-6))+'px';SND.whoosh()}
function closeCtx(){$('#ctx').classList.add('hide')}
function itemCard(it,o){o=o||{};$('#mbox').style.width='';$('#mbox').style.maxWidth='';const d=DB[it.k],rows=[],R_=(k,v)=>rows.push(`<div class="dr"><span>${k}</span><b>${v}</b></div>`);
 const CN={wpn:'무기',ammo:'탄약',mag:'탄창',mod:'부착물',armor:'방어구',ear:'헤드셋',eye:'고글',melee:'근접무기',plate:'방탄판',rig:'전술 리그',bag:'가방',nade:'투척물',key:'열쇠',case:'보관함',sec:'보안 컨테이너',med:'의약품',val:'귀중품·부품',cash:'현금'};
 R_('분류',CN[d.c]||d.c);R_('크기',`${d.w}×${d.h}`);
 if(d.c==='wpn'){const st=wst(it);R_('구경',d.cal);R_('내구도',`${Math.round(it.dur==null?100:it.dur)} / ${maxDurOf(it)}${it.jam?' (⚠ 탄걸림)':''}`);R_('발사',`${d.auto?'자동':'반자동'} · ${d.rpm}RPM`);R_('장탄',d.int?`내장 ${d.mag}발`:`탄창식 · 현재 ${it.mg?DB[it.mg].n:'없음'}`);if(it.at&&DB[it.at]){const a=DB[it.at],pl=d.pel&&!a.slug?d.pel:1;R_('장전 탄 피해',pl>1?`${a.n} · 탄환당 ${a.dmg} × ${pl}발 (최대 ${a.dmg*pl}) · 관통 ${a.pen}`:`${a.n} · ${a.dmg} · 관통 ${a.pen}`)}R_('반동',`${Math.round(st.rec*100)/100}${modList(it).length?` (기본 ${d.rec})`:''}`);R_('정조준 / 비조준 퍼짐',`${Math.round(st.ads/.5*100)}% / ${Math.round(st.hip*100)}%`);R_('부착 슬롯',(d.ms||[]).map(s=>MSN[s]).join(' · ')||'없음');if(modList(it).length)R_('장착 부착물',modList(it).map(m=>DB[m.k].s).join(', '));
  const am=Object.keys(DB).filter(k=>DB[k].c==='ammo'&&DB[k].cal===d.cal).map(k=>DB[k].n);R_('사용 탄약',am.join(', '))}
 else if(d.c==='ammo'){R_('구경',d.cal);if(d.cal==='12g'&&!d.slug){R_('탄환당 피해',`${d.dmg} × 8발`);R_('전탄 명중 시',d.dmg*8)}else R_('피해',d.dmg+(d.slug?' (슬러그 1발)':''));R_('관통',d.pen);R_('스택',`${it.n||1} / ${d.st}`);R_('사용 무기',Object.keys(DB).filter(k=>DB[k].c==='wpn'&&DB[k].cal===d.cal).map(k=>DB[k].s).join(', '))}
 else if(d.c==='mag'){R_('구경',d.cal);R_('용량',`${it.cnt||0} / ${d.cap}발`);if(it.cnt)R_('장전 탄 (위부터)',LDtxt(it));R_('사용 무기',Object.keys(DB).filter(k=>DB[k].c==='wpn'&&DB[k].fam===d.fam).map(k=>DB[k].s).join(', '))}
 else if(d.c==='mod'){R_('슬롯',MSN[d.mt]);R_('효과',d.ds||'');const ws=Object.keys(DB).filter(k=>DB[k].c==='wpn'&&compat(mk(k),it)).map(k=>DB[k].s);R_('장착 가능',ws.join(', ')||'없음')}
 else if(d.c==='armor'){if(d.ps){R_('종류',d.armRig?'방탄 리그 (플레이트 캐리어)':'플레이트 캐리어');R_('현재 방호',armCls(it)+'등급');for(const sl of d.ps){const p=it.pl&&it.pl[sl];R_(sl==='front'?'앞판':'뒤판',p?`${DB[p.k].n} ${DB[p.k].cls}등급 · ${Math.ceil(p.dur)}/${DB[p.k].dur}`:'비어 있음')}if(d.cls)R_('소프트 아머',`${d.cls}등급 · ${Math.ceil(it.dur)}/${d.dur}`)}else{R_('방호',d.cls+'등급');R_('내구도',`${Math.ceil(it.dur)} / ${d.dur}`);R_('보호 부위',d.slot==='helmet'?'머리':'흉부·복부');if(d.nvg)R_('야시경','야간 시야 확보 · 레이드 중 N키로 전환')}if(d.armRig&&d.layout)R_('리그 수납',rigLayoutTxt(d))}
 else if(d.c==='plate'){R_('방호',d.cls+'등급');R_('내구도',`${Math.ceil(it.dur)} / ${d.dur}`);R_('사용','플레이트 캐리어 앞판·뒤판')}
 else if(d.c==='melee'){R_('피해',d.dmg);R_('관통력',d.pen);R_('공격 간격',d.cd+'초');R_('조작','[X] 근접 공격 · 사망 시 유지')}else if(d.c==='eye'){R_('머리 피격 피해',`-${Math.round(d.eyeRed*100)}%`)}else if(d.c==='ear'){R_('가청 거리',`+${Math.round((d.hear-1)*100)}%`);R_('폭우 소음 감쇄',`-${Math.round(d.rainCut*100)}%`);R_('특수 기능','벽·층(▲/▼) 너머 발소리·재장전 음향 틱 감지');R_('제한','중장갑 헬멧(알틴·Rys-T·킬라 등)과 동시 착용 불가')}
 else if(d.c==='bag'||d.c==='rig'||d.c==='sec'||d.c==='case'){R_('수납',d.c==='rig'&&d.layout?rigLayoutTxt(d):`${d.gw}×${d.gh} (${d.gw*d.gh}칸)`);if(d.c==='case')R_('허용',d.acc?d.acc.map(c=>CN[c]).join(' · '):'모든 물품 (가방·보관함 제외)');if(itemGrids(it).length)R_('내용물',`${itemSubCount(it)}개 · ₽${fmt(itemGrids(it).reduce((a,g)=>a+g.items.reduce((s,e)=>s+realSell(e.it),0),0))}`)}
 else if(d.c==='nade'){R_('종류',d.nt==='frag'?'파편 수류탄':d.nt==='flash'?'섬광탄':d.nt==='flare'?'신호탄 (Mira Ave 저격 해제)':'연막탄');R_('신관',d.fuse+'초');R_('반경',Math.round(d.rad/40)+'m');if(d.dmg)R_('최대 피해',d.dmg);if(d.dur)R_('지속 시간',d.dur+'초');R_('조작','레이드 중 G키로 투척')}
 else if(d.c==='key'){R_('남은 사용',`${it.u} / ${d.uses}회`);R_('용도','잠긴 방 문 앞에서 F키로 해제')}
 else if(d.c==='med'){if(d.heal)R_('회복',`${Math.ceil(it.hp)} / ${d.heal} (1회 최대 ${d.cap})`);if(d.bleed)R_('지혈','가능');if(d.fix)R_('부위 복구',`${it.u}회`);if(d.pain)R_('진통',`${d.pain}초 · ${it.u}회`);R_('사용 시간',d.t+'초')}
 else if(it.k==='dogtag'&&it.tag){R_('콜사인',`${it.tag.name} (Lv.${it.tag.lvl})`);R_('진영',it.tag.fac==='pmc'?'PMC':it.tag.fac==='raider'?'레이더/보스':'기타');R_('처치 무기',`${it.tag.w}${it.tag.hs?' (헤드샷)':''}`);if(it.tag.map)R_('지역',it.tag.map);if(it.tag.date)R_('획득일',it.tag.date);R_('매입가',`₽${fmt(sellPrice(it))}`)}
 else if(it.k==='w_repkit'){R_('효과','은신처에서 무기 내구도를 비용 없이 수리 (최대 내구도 감소 절반)')}
 
 const qs=QS.filter(q=>!q.mapLock&&q.obs.some(ob=>ob.t==='give'&&ob.k===it.k)&&!qDone(q.id)).map(q=>`「${q.n}」`);if(qs.length)R_('퀘스트 필요',qs.join(' '));
 if(it.ins)R_('보험','가입됨 (사망 시 회수 시도)');
 const bs=[];for(const tid in TRD)for(const[req,k]of TRD[tid].bar)if(req.some(([rk])=>rk===it.k))bs.push(`${TRD[tid].n}: ${DB[k].s}`);if(bs.length)R_('교환 재료',bs.join(' · '));
 const b=$('#mbox');b.innerHTML=`<h2>${d.n}${it.n>1?' ×'+it.n:''}</h2><div class="dcard"><div class="dimg">${imgI(it,112,112)}</div><div class="drows">${rows.join('')}</div></div>${o.extra||''}`;
 const r=el('div','dact');if(o.act){const ab=el('button',o.actOK?'pri':'',o.actLabel);ab.disabled=!o.actOK;ab.onclick=()=>{$('#modal').classList.add('hide');o.act()};r.append(ab)}const cb=el('button',o.act?'':'pri','닫기');cb.onclick=()=>{$('#modal').classList.add('hide')};r.append(cb);b.append(r);$('#modal').classList.remove('hide');SND.whoosh&&SND.whoosh()}
function showInfo(it){itemCard(it)}
addEventListener('pointerdown',e=>{if(!e.target.closest||!e.target.closest('#ctx'))closeCtx()},true);
addEventListener('keydown',e=>{if(e.key==='Escape')closeCtx()},true);
document.addEventListener('contextmenu',e=>{e.preventDefault()});document.addEventListener('dragstart',e=>{e.preventDefault()});
// ---------- 드래그 ----------
let DR=null,noClick=false;
function dragStart(ev,src,elm){if(DR&&DR.on)return;if(src.slot==='secure'&&state==='raid')return;if(ev.button>0||ev.shiftKey||ev.ctrlKey)return;
 const r=elm.getBoundingClientRect(),it=selItem(src);if(!it)return;DR={src,it,sx:ev.clientX,sy:ev.clientY,x:ev.clientX,y:ev.clientY,ox:ev.clientX-r.left,oy:ev.clientY-r.top,r:src.e?src.e.r:0,on:false,elm,pid:ev.pointerId,slotSrc:!!src.slot}}
function dsz(){const d=DB[DR.it.k],cs=CS();return DR.r?[d.h*cs,d.w*cs,d.h,d.w]:[d.w*cs,d.h*cs,d.w,d.h]}
function beginDrag(){tipHide();SND.lift();DR.on=true;document.body.classList.add('dragging');DR.elm.classList.add('drag');const[w,h]=dsz();if(DR.slotSrc){DR.ox=Math.min(w/2,40);DR.oy=Math.min(h/2,40)}
 const gh=el('div','ghost');gh.style.backgroundColor=BG[DB[DR.it.k].c];DR.ghost=gh;document.body.append(gh);DR.hl=el('div','hl');ghostPaint();
 const d=DB[DR.it.k],bs_=state==='raid'?null:bestSell(DR.it);for(const box of [$('#hact'),$('#iact')]){box.innerHTML='';const z=el('div','dz'+(state==='raid'?' red':''),state==='raid'?'여기에 놓으면 바닥에 버리기':(bs_?`여기에 놓으면 판매 · ₽${fmt(bs_.p)} (${bs_.n})`:'판매 불가'));z._dz=1;box.append(z);box.append(el('span','hint',`${d.n} — R/우클릭: 회전`))}
 if(!DR.slotSrc)document.querySelectorAll('.slot').forEach(s=>{if(!s._slot)return;const eq=S.eq[s._slot];const ok=slotFit(d,s._slot)||(d.c==='mag'&&isMagW(eq)&&fitsMag(eq,DR.it))||(d.c==='mod'&&eq&&DB[eq.k].c==='wpn'&&compat(eq,DR.it))||(d.c==='plate'&&eq&&DB[eq.k].ps);if(ok)s.classList.add('compat')});
 const loop=()=>{if(!DR||!DR.on)return;const sc=document.elementFromPoint(DR.x,DR.y);const c=sc&&(sc.closest('.scr')||sc.closest('.main'));if(c&&hyp(DR.x-DR.sx,DR.y-DR.sy)>40){const r=c.getBoundingClientRect();let v=0;if(DR.y<r.top+30&&DR.y>=r.top)v=-Math.ceil((r.top+30-DR.y)/4);else if(DR.y>r.bottom-30&&DR.y<=r.bottom)v=Math.ceil((DR.y-(r.bottom-30))/4);if(v){const b0=c.scrollTop;c.scrollTop+=v;if(c.scrollTop!==b0)dragUpdate()}}requestAnimationFrame(loop)};requestAnimationFrame(loop)}
function ghostPaint(){const[w,h]=dsz();Object.assign(DR.ghost.style,{width:w+'px',height:h+'px',backgroundImage:`url(${iconIt(DR.it,DR.r)})`,left:DR.x-DR.ox+'px',top:DR.y-DR.oy+'px'})}
function dragRot(){const d=DB[DR.it.k];if(d.w===d.h)return;DR.r^=1;[DR.ox,DR.oy]=[DR.oy,DR.ox];ghostPaint();dragUpdate()}
function clearMarks(){document.querySelectorAll('.slot.ok,.slot.bad,.dz.on').forEach(x=>x.classList.remove('ok','bad','on'));if(DR&&DR.hl)DR.hl.remove()}
function dragUpdate(){ghostPaint();clearMarks();DR.mode=null;const t=document.elementFromPoint(DR.x,DR.y);if(!t)return;const it=DR.it,d=DB[it.k],cs=CS();
 const dz=t.closest('.dz');if(dz){dz.classList.add('on');DR.mode={k:'dz'};return}
 const sl=t.closest('.slot');if(sl&&sl._slot&&d.c==='mag'&&!DR.slotSrc){const w=S.eq[sl._slot];const ok=isMagW(w)&&fitsMag(w,it);sl.classList.add(ok?'ok':'bad');DR.mode=ok?{k:'imag',w}:null;return}
 if(sl&&sl._slot&&d.c==='mod'&&!DR.slotSrc){const w=S.eq[sl._slot];const ok=!!w&&DB[w.k].c==='wpn'&&compat(w,it);sl.classList.add(ok?'ok':'bad');DR.mode=ok?{k:'mod',w}:null;return}
 if(sl&&sl._slot&&d.c==='plate'&&!DR.slotSrc){const a=S.eq[sl._slot];const ok=!!a&&!!DB[a.k].ps;sl.classList.add(ok?'ok':'bad');DR.mode=ok?{k:'plate',a}:null;return}
 if(sl&&sl._slot){const ok=!DR.slotSrc&&slotFit(d,sl._slot);sl.classList.add(ok?'ok':'bad');DR.mode=ok?{k:'slot'}:null;return}
 const gd=t.closest('.grid');if(!gd||!gd._g)return;const g=gd._g,r=gd.getBoundingClientRect(),[,,gw,gh]=dsz();
 const ie=t.closest('.it'),oe=ie&&ie._e;const hl=DR.hl;const put=(x,y,w,h,c)=>{Object.assign(hl.style,{left:x*cs+'px',top:y*cs+'px',width:w*cs+'px',height:h*cs+'px'});hl.className='hl '+c;gd.append(hl)};
 if(oe&&oe!==DR.src.e){const od=DB[oe.it.k],[ow,oh]=dims(oe);
  if(d.c==='mod'&&od.c==='wpn'&&compat(oe.it,it)){put(oe.x,oe.y,ow,oh,'mg');DR.mode={k:'mod',w:oe.it};return}
  if(d.c==='plate'&&od.c==='armor'&&od.ps){put(oe.x,oe.y,ow,oh,'mg');DR.mode={k:'plate',a:oe.it};return}
  if(d.c==='mag'&&od.c==='wpn'&&fitsMag(oe.it,it)){put(oe.x,oe.y,ow,oh,'mg');DR.mode={k:'imag',w:oe.it};return}
  if(d.c==='ammo'&&od.c==='mag'&&DB[it.k].cal===od.cal&&oe.it.cnt<od.cap){put(oe.x,oe.y,ow,oh,'mg');DR.mode={k:'load',m:oe.it};return}
  if(d.st&&oe.it.k===it.k&&oe.it.n<d.st){put(oe.x,oe.y,ow,oh,'mg');DR.mode={k:'merge',e:oe};return}
  if((od.c==='bag'||od.c==='rig'||od.c==='case'||od.armRig)&&oe.it!==it&&canDropInto(oe.it,it)){put(oe.x,oe.y,ow,oh,'mg');DR.mode={k:'into',bag:oe.it};return}}
 const cx=Math.round((DR.x-DR.ox-r.left-3)/cs),cy=Math.round((DR.y-DR.oy-r.top-3)/cs);const x=clamp(cx,0,Math.max(0,g.w-gw)),y=clamp(cy,0,Math.max(0,g.h-gh));
 const ok=bagOK(g,it)&&fits(g,x,y,gw,gh,DR.src.g===g?DR.src.e:null);put(x,y,gw,gh,ok?'ok':'bad');DR.mode=ok?{k:'place',g,x,y}:{k:'bad',why:bagOK(g,it)?'공간이 부족합니다':'내용물이 든 가방은 거기에 넣을 수 없습니다'}}
function dragDrop(){const m=DR.mode,src=DR.src,it=DR.it;if(!m)return;if(S.onb)S.onb.drag=1;
 if(m.k==='place'){removeSel(src);const ne={it,x:m.x,y:m.y,r:DR.r};m.g.items.push(ne);SEL=null;LAST=it;lootNote(src.g,m.g,it.k,it.n||1);if(R&&R.open&&(src.g===R.open.grid||m.g===R.open.grid))NET.syncCont(R.open);SND.drop()}
 else if(m.k==='merge'){mergeInto(src,m.e);if(R&&R.open&&(src.g===R.open.grid))NET.syncCont(R.open)}
 else if(m.k==='into'){const n0=it.n||1;if(addItemToContainer(m.bag,it)){removeSel(src);lootNote(src.g,itemGrids(m.bag)[0],it.k,n0);if(R&&R.open&&(src.g===R.open.grid))NET.syncCont(R.open)}else toast('공간이 부족합니다')}
 else if(m.k==='mod'){if(src.g){attachMod(m.w,src.g,src.e);if(R&&R.open&&src.g===R.open.grid)NET.syncCont(R.open)}}
 else if(m.k==='plate'){if(src.g){const ps=DB[m.a.k].ps,sl=ps.find(s=>!(m.a.pl&&m.a.pl[s]))||ps[0];attachPlate(m.a,sl,src.g,src.e);if(R&&R.open&&src.g===R.open.grid)NET.syncCont(R.open)}}
 else if(m.k==='imag'){if(src.g){insertMag(m.w,src.g,src.e);if(R&&R.open&&src.g===R.open.grid)NET.syncCont(R.open)}}
 else if(m.k==='load'){loadMag(m.m,it)}
 else if(m.k==='slot'){lootNote(src.g,'eq',it.k,1);equip(src);if(R&&R.open&&src.g===R.open.grid)NET.syncCont(R.open)}
 else if(m.k==='dz'){state==='raid'?dropSel(src):sellSel(src)}
 else if(m.k==='bad')toast(m.why)}
function dragEnd(){if(!DR)return;const was=DR.on;if(was){clearMarks();document.querySelectorAll('.slot.compat').forEach(x=>x.classList.remove('compat'));DR.ghost.remove();document.body.classList.remove('dragging')}const d=DR;DR=null;if(was){try{dragDrop.call(null,DR=d)}finally{DR=null}noClick=true;setTimeout(()=>noClick=false,60);refresh()}}
addEventListener('pointermove',ev=>{if(!DR||ev.pointerId!==DR.pid)return;DR.x=ev.clientX;DR.y=ev.clientY;if(!DR.on){if(hyp(DR.x-DR.sx,DR.y-DR.sy)<6)return;beginDrag()}dragUpdate()},{passive:true});
addEventListener('pointerup',ev=>{if(DR&&ev.pointerId===DR.pid)dragEnd()});
addEventListener('pointercancel',ev=>{if(DR&&ev.pointerId===DR.pid){if(DR.on){clearMarks();document.querySelectorAll('.slot.compat').forEach(x=>x.classList.remove('compat'));DR.ghost.remove();document.body.classList.remove('dragging')}DR=null;refresh()}});
addEventListener('pointerdown',ev=>{if(DR&&DR.on&&(ev.pointerId!==DR.pid||ev.button===2)){ev.preventDefault();dragRot()}},true);
addEventListener('contextmenu',ev=>{if(DR&&DR.on)ev.preventDefault()},true);
addEventListener('click',ev=>{if(noClick){ev.stopPropagation();ev.preventDefault()}},true);
addEventListener('keydown',ev=>{if(DR&&DR.on&&ev.key.toLowerCase()==='r'){ev.stopImmediatePropagation();ev.preventDefault();dragRot()}},true);
let OPEN=null,OPOS=null;
function bagReach(it){const walk=g=>{for(const e of g.items){if(e.it===it)return true;for(const gg of itemGrids(e.it))if(walk(gg))return true}return false};const gs=[...pGrids()];if(state==='hideout')gs.push(S.stash);else if(!invOpen)return false;if(R&&R.open)gs.push(R.open.grid);for(const g of gs)if(walk(g))return true;for(const k in S.eq)if(S.eq[k]===it)return true;return false}
let OPAT=null;function openBag(it,x,y){if(!itemGrids(it).length)return;OPEN=it;OPOS=null;OPAT=x!=null?{x,y}:null;SND.zip();refresh()}
function renderBagWin(){const w=$('#cwin');if(!OPEN||(state!=='hideout'&&!invOpen)||!bagReach(OPEN)){w.classList.add('hide');OPEN=null;return}
 w.innerHTML='';const ou=itemCellUsed(OPEN),ot=itemCellTotal(OPEN);const hd=el('div','cwh',`<b>${DB[OPEN.k].n}</b><span class="hint">${ou}/${ot}칸</span>`);const so=el('button','','정렬');so.onclick=()=>{sortRig(OPEN);save();refresh()};const x=el('button','','✕');x.onclick=()=>{OPEN=null;renderBagWin()};hd.append(so,x);w.append(hd,OPEN.grids?renderRigGrids(OPEN):gridEl(OPEN.grid,''));w.classList.remove('hide');
 if(!OPOS){const r=w.getBoundingClientRect();OPOS=OPAT?{x:Math.round(clamp(OPAT.x+24,6,innerWidth-r.width-6)),y:Math.round(clamp(OPAT.y-30,70,innerHeight-r.height-80))}:{x:Math.round((innerWidth-r.width)/2),y:Math.round(Math.max(70,(innerHeight-r.height)/2-40))}}w.style.left=OPOS.x+'px';w.style.top=OPOS.y+'px';
 hd.onpointerdown=ev=>{if(ev.target.closest('button'))return;const sx=ev.clientX-OPOS.x,sy=ev.clientY-OPOS.y;hd.setPointerCapture(ev.pointerId);hd.onpointermove=e2=>{OPOS={x:clamp(e2.clientX-sx,0,innerWidth-60),y:clamp(e2.clientY-sy,0,innerHeight-40)};w.style.left=OPOS.x+'px';w.style.top=OPOS.y+'px'};hd.onpointerup=()=>{hd.onpointermove=null}}}
function refresh(){tipHide();if(state==='hideout')renderHideout();else if(invOpen)renderInv();renderBagWin();setTimeout(()=>{LAST=null;BOUGHT=null},60)}
function depositCash(){for(const g of [S.stash,...pGrids()])for(let i=g.items.length-1;i>=0;i--)if(g.items[i].it.k==='rub'){S.money+=g.items[i].it.n;g.items.splice(i,1)}}
const CATS=[['all','전체'],['wpn','무기'],['mag','탄창'],['mod','부착물'],['ammo','탄약'],['nade','투척물'],['armor','방어구'],['ear','헤드셋'],['eye','고글'],['melee','근접무기'],['rig','리그'],['bag','가방'],['med','의약품'],['key','열쇠'],['plate','방탄판'],['case','보관함']];
const FAC_CFG={
 stash:{ic:'📦',n:'창고 (Stash)',max:4,ds:lv=>`창고 크기 10×${40+(lv-1)*10}칸`,cost:[null,{m:60000,req:[['bolts',3],['tape',2],['nuts',2]]},{m:150000,req:[['drill',1],['toolbox',1],['wires',3]]},{m:320000,req:[['fuel',2],['batt',1],['toolbox',2]]}]},
 bench:{ic:'🔧',n:'작업대 (Workbench)',max:3,ds:lv=>lv?`수리비 할인 · 탄약·수류탄 제작 (Lv.${lv})`:'미건설 · 탄약·수류탄 제작 및 수리 할인',cost:[{m:35000,req:[['bolts',2],['nuts',2],['wrench',1]]},{m:95000,req:[['drill',1],['wires',3],['pcb',1]]},{m:210000,req:[['toolbox',1],['batt',1],['cpu',1]]}]},
 med:{ic:'🏥',n:'의무실 (Medstation)',max:3,ds:lv=>lv?`고급 의약품·주사기 제작 (Lv.${lv})`:'미건설 · 구급킷·주사기 제작 해금',cost:[{m:30000,req:[['band',2],['ai2',2],['tape',1]]},{m:85000,req:[['ifak',1],['wires',2],['bulb',2]]},{m:190000,req:[['ophth',1],['oxy',1],['defib',1]]}]},
 gen:{ic:'⚡',n:'발전기 (Generator)',max:2,ds:lv=>lv?'전력 가동 시 제작비 -20% · 전술 조명/야시경 제작':'미건설 · 은신처 전력 공급 및 제작 할인',cost:[{m:45000,req:[['fuel',1],['wires',3],['bulb',2]]},{m:140000,req:[['fuel',2],['batt',2],['pcb',2]]}]},
 intel:{ic:'📡',n:'정보센터 (Intel Center)',max:3,ds:lv=>lv===3?'스캐브 쿨 -60% · 보험 94%(1판 단축) · 긴급시세 +10%':lv===2?'스캐브 쿨 -45% · 보험 88%(1판 단축) · 키 복제 제작':lv===1?'스캐브 쿨 -25% · 보험 82% · 정비키트/헤드셋 제작':'미건설 · 스캐브 쿨타임·보험 회수율·정보 제작 강화',cost:[{m:55000,req:[['usb',2],['wires',2],['docs',1]]},{m:135000,req:[['intel',1],['pcb',2],['radio',1]]},{m:280000,req:[['intel',2],['cpu',2],['rfid',1]]}]},
 range:{ic:'🎯',n:'사격장 (Shooting Range)',max:1,ds:lv=>lv?'탄약 소모 없이 10·25·35·50m 표적(방탄 3~6등급) 테스트':'미건설 · 장착 무기·탄약 관통력 테스트 해금',cost:[{m:25000,req:[['bolts',2],['nuts',2],['bulb',1]]}]}
};
const CRAFTS=[
 {fac:'bench',lv:1,out:['a545bp',60],m:8000,req:[['a545',60],['bolts',1]]},
 {fac:'bench',lv:1,out:['f1',2],m:5000,req:[['bolts',2],['matches',1]]},
 {fac:'bench',lv:1,out:['a12ap',20],m:6000,req:[['a12s',20],['nuts',1]]},
 {fac:'bench',lv:2,out:['a556ap',60],m:14000,req:[['a556',60],['wires',2]]},
 {fac:'bench',lv:2,out:['a919ap',60],m:7000,req:[['a919',60],['bolts',1]]},
 {fac:'bench',lv:3,out:['a762bs',30],m:18000,req:[['a762',30],['pcb',1]]},
 {fac:'bench',lv:3,out:['a545igo',60],m:22000,req:[['a545bp',60],['cpu',1]]},
 {fac:'bench',lv:2,out:['a762x39bp',60],m:16000,req:[['a762x39ps',60],['bolts',2]]},
 {fac:'bench',lv:3,out:['a939bp',40],m:20000,req:[['a939sp5',40],['pcb',1]]},
 {fac:'bench',lv:2,out:['m67',2],m:9000,req:[['f1',1],['bolts',2],['wires',1]]},
 {fac:'med',lv:1,out:['ifak',2],m:4000,req:[['band',2],['ai2',2]]},
 {fac:'med',lv:1,out:['salewa',2],m:6000,req:[['band',3],['ai2',2],['tape',1]]},
 {fac:'med',lv:2,out:['surg',1],m:8000,req:[['cms',1],['tape',2],['bolts',1]]},
 {fac:'med',lv:2,out:['propital',2],m:12000,req:[['morph',1],['adren',1]]},
 {fac:'med',lv:2,out:['sj6',2],m:18000,req:[['adren',1],['coffee_maniac',1]]},
 {fac:'med',lv:3,out:['etg',1],m:26000,req:[['propital',1],['zagustin',1]]},
 {fac:'med',lv:3,out:['moonshine',1],m:35000,req:[['wine_asap',2],['vodka',2]]},
 {fac:'med',lv:3,out:['grizzly',1],m:15000,req:[['salewa',2],['splint',2]]},
 {fac:'gen',lv:1,out:['flash',2],m:4000,req:[['bulb',2],['wires',1]]},
 {fac:'gen',lv:2,out:['nvg_helm',1],m:35000,req:[['helm2',1],['pcb',2],['batt',1]]},
 {fac:'intel',lv:1,out:['w_repkit',1],m:6000,req:[['bolts',2],['nuts',2],['wrench',1]]},
 {fac:'intel',lv:1,out:['ear_comtac2',1],m:12000,req:[['ear_gssh',1],['wires',2],['pcb',1]]},
 {fac:'intel',lv:2,out:['k_office',1],m:14000,req:[['usb',1],['mparts',1]]},
 {fac:'intel',lv:3,out:['k_armory',1],m:32000,req:[['intel',1],['mparts',2]]}
];
function takeCraftReq(req){for(const[rk,rn]of req){let n=rn;const walk=g=>{for(let i=g.items.length-1;i>=0&&n>0;i--){const it=g.items[i].it;if(it.k===rk){if(it.n>n){it.n-=n;n=0}else{n-=it.n||1;g.items.splice(i,1)}}else for(const gg of itemGrids(it))if(n>0)walk(gg)}};walk(S.stash);for(const g of pGrids())if(n>0)walk(g)}}
let FAC_FILT='all';
const genActive=()=>!!(S.fac&&S.fac.gen>0&&S.fac.genOn&&(S.fac.fuel||0)>0);
const scavCdSec=()=>{const lv=(S.fac&&S.fac.intel)||0;return lv>=3?240:lv===2?330:lv===1?450:600};
const insRate=()=>{const lv=(S.fac&&S.fac.intel)||0;return lv>=3?.94:lv===2?.88:lv===1?.82:.75};
const insDelay=()=>((S.fac&&S.fac.intel)||0)>=2?1:2;
function facUpReady(){S.fac=S.fac||{stash:1,bench:0,med:0,gen:0,range:0,intel:0,fuel:100,genOn:0};for(const fk in FAC_CFG){const cf=FAC_CFG[fk],lv=S.fac[fk]||0,nx=cf.cost[lv];if(nx&&S.money>=nx.m&&nx.req.every(([rk,rn])=>countItem(rk)>=rn))return true}return false}
function facilityView(sc){S.fac=S.fac||{stash:1,bench:0,med:0,gen:0,range:0,intel:0,fuel:100,genOn:0};
 const on=genActive(),fuel=Math.round(S.fac.fuel==null?100:S.fac.fuel),hasFuel=countItem('fuel')>0;
 // 1) 타르코프 은신처 전력·연료·패시브 대시보드
 const dash=el('div','qcard');dash.style.cssText='background:#181c14;border:2px solid #4a5238;padding:10px 12px;margin-bottom:10px';
 const top=el('div','');top.style.cssText='display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center;justify-content:space-between';
 top.innerHTML=`<div><b style="color:var(--ac);font-size:14px">🏠 은신처 관리 본부</b> <span class="hint">· 발전기 ${S.fac.gen>0?(on?'<b style="color:#8bc34a">⚡ 가동 중</b>':'<b style="color:#ff8a7a">정지</b>'):'미건설'} · 연료 <b>${fuel}%</b></span></div>`;
 const ctrls=el('div','');ctrls.style.cssText='display:flex;gap:6px;flex-wrap:wrap';
 if(S.fac.gen>0){
  const gb=el('button',on?'pri':'',on?'⚡ 발전기 끄기':'⚡ 발전기 켜기');gb.style.cssText='min-height:30px;padding:2px 10px 4px';
  gb.onclick=()=>{if(!on&&fuel<=0)return toast('연료가 없습니다. 연료통을 보급하세요');S.fac.genOn=S.fac.genOn?0:1;SND.click();save();refresh()};
  const fb=el('button',hasFuel&&fuel<100?'pri':'',`⛽ 연료 보급 (${countItem('fuel')})`);fb.style.cssText='min-height:30px;padding:2px 10px 4px';fb.disabled=!hasFuel||fuel>=100;
  fb.onclick=()=>{if(!hasFuel||fuel>=100)return;takeCraftReq([['fuel',1]]);S.fac.fuel=Math.min(100,fuel+50);SND.buy();toast('연료 +50% 보급 완료');save();refresh()};
  ctrls.append(gb,fb);
 }
 if(S.fac.range>=1){const rb=el('button','pri','🎯 사격장 입장');rb.style.cssText='min-height:30px;padding:2px 10px 4px';rb.onclick=startRange;ctrls.append(rb)}
 top.append(ctrls);dash.append(top);
 // 연료 바 + 패시브 요약 칩
 const fbar0=el('div','');fbar0.style.cssText='height:6px;background:#0b0c08;border:1px solid #33372a;margin:8px 0';
 fbar0.innerHTML=`<div style="height:100%;width:${fuel}%;background:${on?'#8bc34a':'#c99a3c'}"></div>`;
 dash.append(fbar0);
 const sum=el('div','');sum.style.cssText='display:flex;flex-wrap:wrap;gap:6px;font-size:12px';
 const chip=(t,hl)=>`<span style="padding:2px 8px;background:#12150e;border:1px solid #3c4230;color:${hl?'#bfe88a':'var(--dim)'}">${t}</span>`;
 sum.innerHTML=chip(`창고 10×${S.stash.h}`,1)+chip(`스캐브 쿨 ${Math.floor(scavCdSec()/60)}분${scavCdSec()%60?' '+scavCdSec()%60+'초':''}`,S.fac.intel>0)+chip(`보험 회수 ${Math.round(insRate()*100)}% (${insDelay()}판)`,S.fac.intel>0)+chip(`제작 할인 ${on?'-20%':'0%'}`,on)+chip(`수리 할인 ${S.fac.bench>0?'적용':'없음'}`,S.fac.bench>0);
 dash.append(sum);sc.append(dash);
 // 2) 은신처 시설 모듈 카드 그리드
 const grid=el('div','');grid.style.cssText='display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:10px;margin-bottom:14px';
 for(const fk in FAC_CFG){const cf=FAC_CFG[fk],lv=S.fac[fk]||0,nx=cf.cost[lv];
  const card=el('div','qcard');card.style.cssText='margin:0;display:flex;flex-direction:column;justify-content:space-between;gap:6px';
  const reqHtml=nx?nx.req.map(([rk,rn])=>`<span class="qi${countItem(rk)>=rn?'':' miss'}">${imgK(rk,24,16)}${DB[rk].s} ${Math.min(countItem(rk),rn)}/${rn}</span>`).join(' '):'';
  const pct=Math.round(lv/cf.max*100);
  card.innerHTML=`<div><div class="qh"><b>${cf.ic} ${cf.n}</b><span style="color:${lv>=cf.max?'#8bc34a':'var(--ac)'}">Lv.${lv}/${cf.max}</span></div><div style="height:4px;background:#0b0c08;margin:4px 0 6px"><div style="height:100%;width:${pct}%;background:${lv>=cf.max?'#8bc34a':'#e2bb55'}"></div></div><div class="hint">${cf.ds(lv)}</div>${nx?`<div class="qr" style="margin-top:6px">비용 ₽${fmt(nx.m)} · ${reqHtml}</div>`:'<div class="hint" style="color:#8bc34a;margin-top:6px">✔ 최대 레벨 완료</div>'}</div>`;
  const actR=el('div','');actR.style.cssText='display:flex;gap:6px;flex-wrap:wrap;margin-top:4px';
  if(nx){const ok=S.money>=nx.m&&nx.req.every(([rk,rn])=>countItem(rk)>=rn);
   const b=el('button',ok?'pri':'',lv?`Lv.${lv+1} 증축`:'건설하기');b.style.cssText='min-height:30px;padding:2px 10px 4px';b.disabled=!ok;
   b.onclick=()=>{if(!ok)return;S.money-=nx.m;takeCraftReq(nx.req);S.fac[fk]=lv+1;if(fk==='stash')S.stash.h=40+(S.fac.stash-1)*10;if(fk==='gen'&&lv===0)S.fac.genOn=1;SND.win();toast(`${cf.n} Lv.${lv+1} 완료!`);save();refresh()};actR.append(b)}
  if(fk==='range'&&lv>=1){const rb=el('button','pri','🎯 입장');rb.style.cssText='min-height:30px;padding:2px 10px 4px';rb.onclick=startRange;actR.append(rb)}
  if(['bench','med','gen','intel'].includes(fk)&&lv>=1){const cb=el('button','','제작 보기');cb.style.cssText='min-height:30px;padding:2px 10px 4px';cb.onclick=()=>{FAC_FILT=fk;refresh()};actR.append(cb)}
  if(actR.children.length)card.append(actR);
  grid.append(card)}
 sc.append(grid);
 // 3) 통합 제작소
 sc.append(el('h3','',`은신처 제작소 ${on?'<small style="color:#8bc34a;font-weight:400">(⚡ 발전기 가동 · 비용 -20%)</small>':''}`));
 const disc=on?.8:1;
 const readyN=CRAFTS.filter(cr=>(S.fac[cr.fac]||0)>=cr.lv&&S.money>=Math.round(cr.m*disc)&&cr.req.every(([rk,rn])=>countItem(rk)>=rn)).length;
 const fbar=el('div','');fbar.style.cssText='display:flex;gap:6px;flex-wrap:wrap;margin:4px 0 8px';
 for(const[fid,flb]of[['all','전체'],['ok',`제작 가능 (${readyN})`],['bench','작업대'],['med','의무실'],['gen','발전기'],['intel','정보센터']]){const fb=el('button',FAC_FILT===fid?'on':'',flb);fb.style.cssText='min-height:28px;padding:2px 9px 5px';fb.onclick=()=>{FAC_FILT=fid;SND.click&&SND.click();refresh()};fbar.append(fb)}
 sc.append(fbar);
 const cgrid=el('div','');cgrid.style.cssText='display:grid;grid-template-columns:repeat(auto-fill,minmax(290px,1fr));gap:8px';
 let shownC=0;
 for(const cr of CRAFTS){const flv=S.fac[cr.fac]||0,locked=flv<cr.lv,cost=Math.round(cr.m*disc),ok=!locked&&S.money>=cost&&cr.req.every(([rk,rn])=>countItem(rk)>=rn);
  if(FAC_FILT==='ok'&&!ok)continue;if(FAC_FILT!=='all'&&FAC_FILT!=='ok'&&cr.fac!==FAC_FILT)continue;
  shownC++;
  const d=DB[cr.out[0]],row=el('div','qcard'+(locked?' qx':''));row.style.margin='0';
  const reqHtml=cr.req.map(([rk,rn])=>`<span class="qi${countItem(rk)>=rn?'':' miss'}">${imgK(rk,24,16)}${DB[rk].s} ${Math.min(countItem(rk),rn)}/${rn}</span>`).join(' ');
  row.innerHTML=`<div class="qh"><b>${d.n}${cr.out[1]>1?' ×'+cr.out[1]:''}</b><span>${FAC_CFG[cr.fac].n.split(' ')[0]} Lv.${cr.lv}</span></div><div class="qr">${imgK(cr.out[0],28,20)} 비용 ₽${fmt(cost)} · ${reqHtml}</div>`;
  const b=el('button',ok?'pri':'',locked?`${FAC_CFG[cr.fac].n.split(' ')[0]} Lv.${cr.lv} 필요`:'제작');b.disabled=!ok;
  b.onclick=()=>{if(!ok)return;const cnt=d.st?1:(cr.out[1]||1),qty=d.st?(cr.out[1]||1):1,added=[];for(let j=0;j<cnt;j++){const it=mk(cr.out[0],qty);if(!addItem(S.stash,it)){for(let u=0;u<added.length;u++)S.stash.items.pop();return toast('창고 공간이 부족합니다')}added.push(it)}S.money-=cost;takeCraftReq(cr.req);LAST=added[0];SND.buy();toast(`${d.n}${cr.out[1]>1?' ×'+cr.out[1]:''} 제작 완료!`);save();refresh()};
  row.append(b);cgrid.append(row)}
 sc.append(cgrid);
 if(!shownC)sc.append(el('p','hint','조건에 맞는 제작 품목이 없습니다.'))}
function rollMoney(){if(shownMoney==null){shownMoney=S.money;return}if(shownMoney===S.money)return;const from=shownMoney,to=S.money,t0=performance.now();const st=()=>{const k=Math.min(1,(performance.now()-t0)/450),v=Math.round(from+(to-from)*(1-(1-k)**3));shownMoney=v;const b=$('#money b');if(b){b.textContent='₽ '+fmt(v);b.style.color=to>from?'#a8e070':'#ff8a7a'}if(k<1)requestAnimationFrame(st);else if(b)b.style.color=''};requestAnimationFrame(st)}
const SCAV_CD=600;
function scavRemain(){if(!S.scavAt)return 0;return Math.max(0,Math.ceil(scavCdSec()-(Date.now()-S.scavAt)/1000))}
function updScavBtn(){const b=$('#goScav');if(!b)return;const rem=scavRemain();if(rem>0){const mm=String(Math.floor(rem/60)).padStart(2,'0'),ss=String(rem%60).padStart(2,'0');b.textContent=`스캐브 (${mm}:${ss})`;b.title='스캐브 재출격 대기 중 (PMC 1판 완료 시 즉시 초기화)'}else{b.textContent='스캐브로 출격';b.title='무작위 장비로 출격 (10분 쿨타임 · PMC 1판 완료 시 초기화)'}}
setInterval(()=>{if(state==='hideout')updScavBtn()},1000);
// 레이드 변주(봉쇄 강화·긴급 보급)는 꺼 둠: RAID_MOD_ON=false면 항상 표준 작전. 데이터는 보관.
const RAID_MOD_ON=false;
// 레이더는 리저브·연구소가 생길 때까지 보관: 스폰 안 함, 레이더 처치 목표는 PMC 처치로 대신 센다.
const RAIDERS_ON=false;
const RAID_MODS={
 normal:{id:'normal',n:'표준 작전',tag:'',d:'기본 작전 조건 · 중반(6~9분) 공중 보급 투하'},
 lockdown:{id:'lockdown',n:'⚔ 봉쇄 강화',tag:'봉쇄 강화',d:'레이더 +2 증원 · 상자 고급 전리품 보너스'},
 hotdrop:{id:'hotdrop',n:'📦 긴급 보급',tag:'긴급 보급',d:'2분 내 조기 공중 보급 · 최상급 보급 상자 · 주변 적 집결'}
};
function renderHideout(){depositCash();S.mapSel=S.mapSel||'gz';S.raidMod=RAID_MOD_ON&&S.raidMod||'normal';const ms=$('#msel');ms.innerHTML='';const curM=RAID_MODS[S.raidMod]||RAID_MODS.normal;const mapBtn=el('button','on',`🗺 ${MAPCFG[S.mapSel].n} · ${S.night?'🌙':'☀'}${curM.tag?' · '+curM.tag:''}`);mapBtn.title='작전 지역 · 시간대 · 변주 선택 지도 열기';mapBtn.onclick=()=>openDeploy(false);ms.append(mapBtn);if(S.fac&&S.fac.range>=1){const rb=el('button','','🎯 사격장');rb.title='탄약 소모 없이 장착 무기·탄약 관통력 테스트';rb.onclick=startRange;ms.append(rb)}ms.append(el('span','hint',S.raidMod!=='normal'?curM.d:MAPCFG[S.mapSel].d));$('#money').innerHTML=`보유 자금<br><b>₽ ${fmt(shownMoney==null?S.money:shownMoney)}</b>`;rollMoney();const st=S.st,avgG=st.surv?Math.round((st.totalGain||0)/st.surv):0;$('#stats').textContent=`출격 ${st.raids} · 생존 ${st.surv}(${st.raids?Math.round(st.surv/st.raids*100):0}%) · 사살 ${st.kills}`+(avgG?` · 평균수익 ₽${fmtK(avgG)}`:'');updScavBtn();
 const hb=$('#hbody'),old=hb.querySelector('.scr'),top=old?old.scrollTop:0,ptop=hb.scrollTop;hb.innerHTML='';
 // 첫 1~3판 가벼운 온보딩 가이드 (닫기 가능)
 if((S.st.raids||0)<3&&!(S.onb&&S.onb.hide)){
  const ob=S.onb=S.onb||{};const hasQ=Object.keys(S.q||{}).length>0;
  const g=el('div','pan px');g.style.cssText='flex:1 1 100%;max-width:980px;padding:8px 12px;gap:4px';
  const row=el('div','');row.style.cssText='display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap';
  row.append(el('b','','초보자 빠른 가이드 (첫 3판 표시)'));
  const br=el('div','');br.style.cssText='display:flex;gap:6px';
  if(!hasQ){const qb=el('button','pri','퀘스트 수락하러 가기');qb.style.cssText='min-height:28px;padding:1px 9px 4px';qb.onclick=()=>{tab='quest';refresh()};br.append(qb)}
  const xb=el('button','','닫기');xb.style.cssText='min-height:28px;padding:1px 9px 4px';xb.onclick=()=>{ob.hide=1;save();refresh()};br.append(xb);
  row.append(br);g.append(row);
  g.append(el('div','hint',`${ob.drag?'✔':'○'} 드래그로 장비 이동 (더블클릭/우클릭: 상세) · ${ob.mag?'✔':'○'} 탄약을 탄창에 드래그 장전 · ${hasQ?'✔':'○'} 퀘스트 수락 · 레이드 중 [C] 은신 · [M] 다층 지도 · [F] 루팅/문 · [H] 치료`));
  hb.append(g);
 }
 if(!(innerWidth<700&&tab!=='stash')&&tab!=='quest'&&tab!=='fac')hb.append(playerCol());
 const rc=el('div','pan px rcol');if(tab!=='quest'&&tab!=='fac'&&innerWidth>=700)rc.style.width=`min(100%,${10*CS()+64}px)`;else if(tab==='fac')rc.style.cssText='flex:1 1 100%;max-width:1040px';const tb=el('div','tabs');const anyQReady=(S.q&&QS.some(q=>qReady(q)))||ensureDaily().list.some(dReady);for(const[t,n]of[['stash','창고'],['trader','상인'],['fac','은신처'+(facUpReady()?' ●':'')],['quest','퀘스트'+(anyQReady?' ●':'')],['trophy','트로피'],['help','조작법']]){const b=el('button',t===tab?'on':'',n);b.onclick=()=>{tab=t;refresh()};tb.append(b)}rc.append(tb);
 const tabChanged=prevTab!==tab;const sc=el('div','scr'+(tabChanged?' fade':''));prevTab=tab;sc.style.cssText='max-height:calc(100vh - 250px);overflow:auto;overflow-anchor:none;overscroll-behavior:contain;padding-right:4px';
 if(tab==='stash'){
  const h=el('div','');h.style.cssText='display:flex;gap:8px;align-items:center;justify-content:space-between';const fm=el('button','','탄창 채우기');fm.onclick=()=>{const n=fillAllMags();save();refresh();toast(n?`${n}발 장전`:'채울 탄창이나 탄약이 없습니다')};const so=el('button','','정렬');so.onclick=()=>{sortGrid(S.stash);save();refresh()};const rs=el('button','','탄약·의약품 보충');rs.onclick=()=>{const p=preflight();if(!p.need.length)return toast('보충할 것이 없습니다');const c=needCost(p.need);if(S.money<c)return toast('자금이 부족합니다');const sp=autoBuy(p.need);toast(`₽${fmt(sp)} 보충 완료`);refresh()};const bx=el('div','');bx.style.cssText='display:flex;gap:6px;flex-wrap:wrap';if(innerWidth<700){const ju=el('button','','장비 ↑');ju.onclick=()=>{const pc_=$('#pcol');if(pc_)pc_.scrollIntoView({behavior:'smooth'})};bx.append(ju)}bx.append(fm,so,rs);h.style.flexWrap='wrap';const usedC=S.stash.items.reduce((a,e)=>a+DB[e.it.k].w*DB[e.it.k].h,0),totC=S.stash.w*S.stash.h,stVal=S.stash.items.reduce((a,e)=>a+realSell(e.it),0);h.append(el('h3','',`창고 <small style="font-weight:400;color:var(--dim)">${usedC}/${totC}칸 · ₽${fmtK(stVal)}</small>`),bx);rc.append(h);sc.append(gridEl(S.stash,''))}
 else if(tab==='trader'){traderView(rc,sc)}
 else if(tab==='fac'){facilityView(sc)}
 else if(tab==='quest'){questView(sc)}
 else if(tab==='trophy'){trophyView(sc)}
 else sc.append(el('div','help',`<h3>조작법</h3><p><b>PC</b> WASD 이동 · 마우스 조준 · 좌클릭 사격 · 우클릭 정조준 · Shift 달리기 · <b>C 은신 걷기</b> · R 장전 · <b>T 탄걸림 제거</b> · F 뒤지기/문/거치 화기 · <b>B 문 강제 개방</b> · G 투척물 · <b>V 코옵 전술 핑</b> · L 손전등 · N 야시경 · M 지도 (B/1/2/3 층 전환) · Tab 가방 · H 자동 치료 · 1/2 주무기 · 3 보조무기 · Q 무기 순환</p><p><b>모바일</b> 왼쪽 엄지 이동(살짝 밀면 은신, 끝까지 밀면 달리기) · 오른쪽 엄지 조준, 크게 밀면 사격 · 상단 버튼으로 장전/치료/투척/교체/가방/지도(상단 층 탭 터치로 B1~3F 전환)</p><h3>규칙</h3><p>바라보는 방향의 넓은 부채꼴과 몸 주변만 또렷이 보입니다. 달리기와 총소리는 적을 불러오지만, <b>은신 걷기[C]</b>는 소음을 줄여 기습에 유리합니다. 야간 레이드는 어둡지만 전리품이 늘어나며, 손전등(L)이나 야시경 헬멧(N)으로 시야를 확보합니다.</p><p><b>탈출 지점</b>에 8초 머무르면 탈출하며, Ground Zero에는 특수 탈출구(차량 ₽5,000 · Mira Ave 초록 신호탄 · Tartowers 열쇠)와 다층 건물(B1~3F)이 있습니다.</p><p>사망하거나 시간이 다 되면 <b>보안 컨테이너</b>를 뺀 모든 장비를 잃습니다. 출격 전 <b>장비 보험</b>을 들어 두면 사망(KIA) 시 일정 확률로 다음 레이드 후 장비가 돌아옵니다(가방·리그 내용물 제외). <b>프리셋</b>에서 부족분 원클릭 구매 복구도 가능합니다.</p><p>잠긴 방 문은 맞는 <b>열쇠·레드 키카드</b>를 소지하고 F키로 열어 고가 전리품을 얻을 수 있습니다. <b>시설</b> 탭에서 창고 확장과 탄약·의약품 제작이 가능합니다.</p><p>머리나 흉부가 0이 되면 사망. 팔다리가 0이 되면 남는 피해가 온몸으로 퍼지고, 다리가 망가지면 느려지고 팔이 망가지면 조준이 흔들립니다. 진통제로 완화, 수술 키트로 복구. 출혈은 붕대·IFAK로 멈춥니다.</p><p>방탄복은 탄의 관통력이 등급×10보다 낮으면 대부분 막아냅니다. 내구도가 닳으면 성능이 떨어집니다.</p><p><b>스캐브로 출격</b>: 무작위 장비로 나가며 내 장비는 걸지 않습니다. 탈출하면 가져온 것 전부가 창고로 들어오며, 출격 후 10분 쿨타임(PMC 1판 완료 시 즉시 초기화)이 적용됩니다.</p><p>진행 상황은 이 브라우저에 저장됩니다. 브라우저 데이터를 지우면 사라지니 가끔 파일로 백업해 두세요.</p><p><button id="bkOut">저장 파일로 내보내기</button> <button id="bkIn">저장 파일 불러오기</button><input id="bkFile" type="file" accept=".json,application/json" class="hide"></p><p><button id="wipe" class="red">처음부터 다시 시작</button></p>`));
 rc.append(sc);hb.append(rc);sc.scrollTop=tabChanged?0:top;hb.scrollTop=ptop;const bo=$('#bkOut'),bi=$('#bkIn'),bf=$('#bkFile');if(bo){bo.onclick=()=>{const d=new Date(),n=`bongswae-${d.getFullYear()}${String(d.getMonth()+1).padStart(2,'0')}${String(d.getDate()).padStart(2,'0')}-${String(d.getHours()).padStart(2,'0')}${String(d.getMinutes()).padStart(2,'0')}.json`;const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'}));a.download=n;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);toast('저장 파일을 내보냈습니다')};bi.onclick=()=>{if(bi.dataset.p){try{localStorage.setItem(KEY,bi.dataset.p);location.reload()}catch(e){toast('불러오지 못했습니다')}}else bf.click()};bf.onchange=()=>{const f=bf.files[0];if(!f)return;f.text().then(t=>{let o;try{o=JSON.parse(t)}catch(e){}if(!o||!o.stash||!o.eq)return toast('올바른 저장 파일이 아닙니다');bi.dataset.p=t;bi.textContent='한 번 더 누르면 현재 저장을 덮어씀'})}}
 const wp=$('#wipe');if(wp)wp.onclick=()=>{if(wp.dataset.c){S=newSave();save();SEL=null;refresh()}else{wp.dataset.c=1;wp.textContent='한 번 더 누르면 초기화'}};
 renderAct($('#hact'))}
function trophyView(sc){
 S.trophies=S.trophies||[];
 const tags=[];const walk=g=>{if(!g)return;for(const e of g.items){if(e.it.k==='dogtag')tags.push(e.it);for(const gg of itemGrids(e.it))walk(gg)}};
 walk(S.stash);for(const g of pGrids())walk(g);
 const hsN=S.trophies.filter(t=>t.hs).length,maxD=S.trophies.reduce((m,t)=>Math.max(m,t.dist||0),0);
 const hdr=el('div','');hdr.style.cssText='display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;margin-bottom:8px';
 hdr.append(el('h3','',`🏆 트로피 보드`),el('span','hint',`보유 도그태그 ${tags.length}개 · 기록 ${S.trophies.length}건 · 헤드샷 ${hsN} · 최장 ${maxD}m`));
 sc.append(hdr);
 sc.append(el('div','hint','PMC·레이더·보스를 처치하면 시체에서 도그태그를 회수할 수 있으며, 상인 물물교환 재료로 쓰거나 이곳에 전적이 기록됩니다.'));
 if(tags.length){
  const box=el('div','');box.style.cssText='margin:8px 0;padding:8px;background:#181b13;border:2px solid var(--edge)';
  box.append(el('b','','보유 중인 도그태그'));
  const list=el('div','');list.style.cssText='display:flex;flex-wrap:wrap;gap:6px;margin-top:6px';
  for(const it of tags.slice(0,24)){
   const tg=it.tag||{name:'신원미상',lvl:10,w:'무기'};
   const b=el('button','',`${imgI(it,20,20)} ${tg.name} Lv.${tg.lvl}`);b.style.cssText='min-height:28px;padding:2px 8px 4px;display:flex;align-items:center;gap:4px';
   b.onclick=()=>showInfo(it);list.append(b);
  }
  box.append(list);sc.append(box);
 }
 if(!S.trophies.length){sc.append(el('p','hint','아직 PMC·레이더·보스 처치 기록이 없습니다.'));return}
 const wrap=el('div','');wrap.style.cssText='display:flex;flex-direction:column;gap:6px;margin-top:8px';
 for(const t of S.trophies){
  const row=el('div','');row.style.cssText='display:flex;flex-wrap:wrap;gap:6px 12px;align-items:center;justify-content:space-between;padding:6px 10px;background:#1a1d14;border:2px solid var(--edge)';
  row.innerHTML=`<div><b style="color:${t.fac==='boss'?'#ff8070':t.fac==='raider'?'#f0c850':'#bfe88a'}">${escH(t.name)}</b> <span class="hint">Lv.${t.lvl} · ${t.fac==='pmc'?'PMC':t.fac==='boss'?'보스':'레이더'}</span></div><div class="hint">${escH(t.w)}${t.hs?' · <b style="color:#ffd84a">헤드샷</b>':''}${t.dist?` · ${t.dist}m`:''} · ${escH(t.map||'')} · ${escH(t.date||'')}</div>`;
  wrap.append(row);
 }
 sc.append(wrap);
}
function renderInv(){const b=$('#ibody'),pt=b.scrollTop;b.innerHTML='';const pc=playerCol();b.append(pc);if(R.open){const srch=R.open.srch&&!R.open.searched,vis=R.open.grid.items.filter(e=>!hiddenIt(R.open,e.it)),c=el('div','pan px'),cnt0=vis.length,cv_=vis.reduce((a,e)=>a+realSell(e.it),0);c.append(el('h3','',`${R.open.name} · ${srch?`수색 중… ${R.open.srch.rev.size}/${R.open.srch.all.size}`:cnt0?`₽${fmt(cv_)}`:'비어 있음'}`),gridEl(R.open.grid,''));const t=el('button','pri',cnt0?'모두 가져오기':'비어 있음');t.disabled=!cnt0;
  t.onclick=()=>{const g=R.open.grid;let cnt=0,val=0;const before=new Set(g.items.map(e=>e.it));for(const e of [...g.items]){if(hiddenIt(R.open,e.it))continue;const bg=S.eq.backpack&&S.eq.backpack.grid,rgs=[...itemGrids(S.eq.rig),...itemGrids(S.eq.armor)];const sl=freeSlot(DB[e.it.k]);if(sl&&!(sl==='ear'&&S.eq.helmet&&NO_EAR_HELM.has(S.eq.helmet.k))&&!(sl==='helmet'&&NO_EAR_HELM.has(e.it.k)&&S.eq.ear)&&DB[e.it.k].c!=='bag'&&DB[e.it.k].c!=='rig'&&!DB[e.it.k].armRig){g.items.splice(g.items.indexOf(e),1);S.eq[sl]=e.it;continue}for(const tg of [...rgs,bg,S.pockets]){if(tg&&bagOK(tg,e.it)&&addItem(tg,e.it)){g.items.splice(g.items.indexOf(e),1);break}}}for(const it of before)if(!g.items.some(e=>e.it===it)){cnt++;val+=realSell(it)}if(cnt){NET.syncCont(R.open);toast(`+ ${cnt}개 획득 · ₽${fmt(val)}`);SND.pick('val');SND.zip()}else toast('넣을 공간이 없습니다');SEL=null;refresh()};c.append(t);if(touchMode&&innerHeight>innerWidth)b.prepend(c);else b.append(c)}
 let freeC=0,firV=0;for(const g of [...itemGrids(S.eq.rig),...itemGrids(S.eq.armor),S.eq.backpack&&S.eq.backpack.grid,S.pockets].filter(Boolean)){freeC+=g.w*g.h-g.items.reduce((a,e)=>a+DB[e.it.k].w*DB[e.it.k].h,0)}for(const g of pGrids())for(const e of g.items)if(e.it.fir)firV+=realSell(e.it);
 $('#ititle').textContent=(R.open?R.open.name+' 뒤지는 중':'인벤토리')+` · 빈 칸 ${freeC} · ${carryKg().toFixed(1)}kg`+(firV?` · 획득 ₽${fmtK(firV)}`:'');b.scrollTop=pt;renderAct($('#iact'))}
function resetInput(){for(const k in keys)keys[k]=false;mouse.down=mouse.right=false;fireId=null;for(const S_ of [TL,TR]){S_.id=null;const st=$(S_===TL?'#stkL':'#stkR');st.style.display='none';st.querySelector('i').style.transform=''}}
function focusGame(){try{window.focus();cv.focus({preventScroll:true})}catch(e){}}
function openInv(c){resetInput();invOpen=true;if(c&&c.type==='body'||c&&c.type==='duffle')SND.zip();else SND.whoosh();$('#inv').classList.remove('open');void $('#inv').offsetWidth;$('#inv').classList.add('open');R.open=c||null;SEL=null;$('#inv').classList.remove('hide');renderInv()}
function closeInv(){closeCtx();OPEN=null;resetInput();invOpen=false;if(R)R.open=null;SEL=null;$('#inv').classList.add('hide');if(state==='raid')focusGame()}
$('#icls').onclick=closeInv;$('#mbtn').onclick=()=>{if(R){R.showMap=!R.showMap;if(R.showMap)R.mapFloor=P.z||0}focusGame()};$('#ibtn').onclick=()=>invOpen?closeInv():openInv();

// ---------- 화면 ----------
const T=40,K=.4,TS=16;
const cv=$('#cv'),lx=cv.getContext('2d'),ui=$('#ui'),ux=ui.getContext('2d'),fog=mkC(1,1),fx=fog.getContext('2d');
let DPR=1,PX=3,LW=0,LH=0,VW=1,VH=1,VX=0,VY=0;const VA=16/9;
function resize(){DPR=Math.min(2,devicePixelRatio||1);if(touchMode){VW=innerWidth;VH=innerHeight;VX=0;VY=0}else{const A=innerWidth>=innerHeight?VA:1/VA;VW=Math.round(Math.min(innerWidth,innerHeight*A));VH=Math.round(VW/A);VX=Math.round((innerWidth-VW)/2);VY=Math.round((innerHeight-VH)/2)}
 const lb=$('#lb');lb.style.left=VX+'px';lb.style.top=VY+'px';lb.style.width=VW+'px';lb.style.height=VH+'px';cv.style.left=VX+'px';cv.style.top=VY+'px';ui.style.left=VX+'px';ui.style.top=VY+'px';
 PX=Math.max(1,Math.round(Math.max(VW,VH)*DPR/(touchMode?520:760)));LW=Math.ceil(VW*DPR/PX)+3;LH=Math.ceil(VH*DPR/PX)+3;
 cv.width=fog.width=LW;cv.height=fog.height=LH;cv.style.width=LW*PX/DPR+'px';cv.style.height=LH*PX/DPR+'px';ui.width=Math.round(VW*DPR);ui.height=Math.round(VH*DPR);ui.style.width=VW+'px';ui.style.height=VH+'px';
 lx.imageSmoothingEnabled=false;if(state==='hideout'){const cw=CS()+'|'+(innerWidth<700)+'|'+(innerWidth<760);if(cw!==resize._cw){resize._cw=cw;clearTimeout(resize._t);resize._t=setTimeout(refresh,120)}}}
addEventListener('resize',resize);

// 타일 텍스처
let seed=7;const sr=()=>(seed=(seed*16807)%2147483647)/2147483647;
function tex(w,h,fn){const c=mkC(w,h),x=c.getContext('2d');const P_=(c,a,b,ww=1,hh=1)=>{x.fillStyle=c;x.fillRect(a,b,ww,hh)};fn(P_,x);return c}
const noise=(P_,w,h,cols,n)=>{for(let i=0;i<n;i++)P_(cols[i%cols.length],sr()*w|0,sr()*h|0)};
const TX={grass:[0,1,2,3].map(v=>tex(16,16,P_=>{P_('#3a4a28',0,0,16,16);noise(P_,16,16,['#334320','#43552f','#2f3d1e'],46);for(let i=0;i<3;i++){const a=sr()*14|0,b=sr()*14|0+1;P_('#5a7038',a,b);P_('#5a7038',a+2,b);P_('#4c6030',a+1,b+1)}if(v===3){P_('#e0c860',sr()*14|0,sr()*14|0);P_('#d8d8c8',sr()*14|0,sr()*14|0)}})),
 road:[0,1].map(v=>tex(16,16,P_=>{P_('#3e3e38',0,0,16,16);noise(P_,16,16,['#37372f','#46463f','#333330'],50);if(v){P_('#2c2c28',3,5,5,1);P_('#2c2c28',7,6,3,1)}})),
 floor:[0,1].map(v=>tex(16,16,P_=>{for(let r=0;r<4;r++){P_(r%2?'#5c4732':'#564230',0,r*4,16,4);P_('#3d2d1c',0,r*4+3,16,1);P_('#3d2d1c',((r+v)%2?5:12),r*4,1,3)}noise(P_,16,16,['#614c36','#4e3b29'],14)})),
 floor2:[0,1].map(v=>tex(16,16,P_=>{P_(v?'#6b6e68':'#656862',0,0,16,16);P_('#535650',0,7,16,1);P_('#535650',7,0,1,16);noise(P_,16,16,['#747770','#5c5f59','#7c7e76'],26)})),
 floor3:[0,1].map(v=>tex(16,16,P_=>{P_(v?'#5d6260':'#565b59',0,0,16,16);P_('#454947',0,15,16,1);P_('#454947',15,0,1,16);noise(P_,16,16,['#686d6a','#4d5250','#727774'],28)})),
 floorB1:[0,1].map(v=>tex(16,16,P_=>{P_(v?'#3a4046':'#353b40',0,0,16,16);P_('#262a2e',0,7,16,1);P_('#262a2e',7,0,1,16);noise(P_,16,16,['#444b52','#2d3238','#4b525a'],24)})),
 roadB1:[0,1].map(v=>tex(16,16,P_=>{P_(v?'#31363c':'#2c3036',0,0,16,16);noise(P_,16,16,['#3a4048','#24282e','#414850'],34);if(v)P_('#20242a',2,6,6,1)})),
 marble:[0,1].map(v=>tex(16,16,P_=>{P_(v?'#8a887e':'#828076',0,0,16,16);P_('#6c6a62',0,15,16,1);P_('#6c6a62',15,0,1,16);P_('#9a988e',1,1,6,6);noise(P_,16,16,['#929086','#78766e'],18)})),
 lab:[0,1].map(v=>tex(16,16,P_=>{P_(v?'#7d8a90':'#768389',0,0,16,16);P_('#5c6970',0,7,16,1);P_('#5c6970',7,0,1,16);noise(P_,16,16,['#88969c','#6b787e'],16)})),
 office:[0,1].map(v=>tex(16,16,P_=>{P_(v?'#4e5352':'#484d4c',0,0,16,16);P_('#3e4242',0,7,16,1);P_('#3e4242',7,0,1,16);noise(P_,16,16,['#565c5a','#404444'],22)})),
 conc:[0,1].map(v=>tex(16,16,P_=>{P_(v?'#5e5e58':'#585852',0,0,16,16);P_('#464640',0,15,16,1);P_('#464640',15,0,1,16);noise(P_,16,16,['#686860','#4e4e48'],26)})),
 wall:tex(16,16,P_=>{P_('#989484',0,0,16,16);noise(P_,16,16,['#8e8a7a','#a4a08e','#848074'],40)}),
 face:tex(16,6,P_=>{P_('#5f5747',0,0,16,6);P_('#3e372c',0,2,16,1);P_('#3e372c',0,5,16,1);for(const a of[3,11])P_('#3e372c',a,0,1,2);for(const a of[7,15])P_('#3e372c',a,3,1,2)}),
 crate:tex(16,16,P_=>{P_('#7a5c34',1,1,14,14);P_('#4e3a1e',1,1,14,1);P_('#4e3a1e',1,14,14,1);P_('#4e3a1e',1,1,1,14);P_('#4e3a1e',14,1,1,14);for(let i=2;i<14;i++){P_('#5e4626',i,i);P_('#5e4626',15-i,i)}P_('#94703e',2,2,12,1)}),
 roof:[0,1,2,3].map(v=>tex(16,16,P_=>{P_('#3d3f37',0,0,16,16);noise(P_,16,16,['#363830','#46483f','#41433a'],40);if(v===1){P_('#5c5e54',4,4,6,5);P_('#2b2d26',5,5,4,3)}if(v===2){P_('#4c4e44',0,7,16,1)}if(v===3){P_('#6c5a36',9,3,3,3);P_('#4c3e28',10,4,1,1)}})),
 trunk:tex(16,16,P_=>{P_('#3a4a28',0,0,16,16);noise(P_,16,16,['#334320','#43552f'],30);P_('#4a3420',6,6,4,4)}),
 door:tex(16,16,P_=>{P_('#3a3e38',0,0,16,16);P_('#1c1e1a',0,0,16,2);P_('#1c1e1a',0,14,16,2);P_('#1c1e1a',0,0,2,16);P_('#1c1e1a',14,0,2,16);P_('#4e544a',2,2,12,1);P_('#2a2d27',2,7,12,2);P_('#e2bb55',6,5,4,6);P_('#9a6c1c',6,10,4,1);P_('#1c1e1a',7,7,2,2);P_('#fff2b0',7,5,1,1)})};
// 유기적 다종 식생 스프라이트 8종 (활엽수 대/중 · 침엽수/소나무 2종 · 자작/단풍 · 비대칭 관목 3종) + 50% 디더 변형
const FOLIAGE=(()=>{
 const mkTree=(w,h,lobes,pal,conifer)=>{
  const c=mkC(w,h),x=c.getContext('2d');
  const cx0=w/2,cy0=h/2;
  for(let y=1;y<h-1;y++)for(let i=1;i<w-1;i++){
   let hit=false,lit=0,edge=9;
   if(conifer){
    // 침엽수: 3단 방사형 톱니 가지
    const dx=i-cx0,dy=y-cy0,r=hyp(dx,dy),ang=Math.atan2(dy,dx);
    const maxR=(w*.44)*(0.74+0.26*Math.cos(ang*7+lobes[0])+0.12*Math.sin(ang*11+lobes[1]));
    if(r<maxR){hit=true;edge=maxR-r;lit=(-(dx+dy)/(maxR*1.4))+(r<maxR*.45?.22:0)}
   }else{
    // 활엽수/관목: 여러 비대칭 엽군(lobe) 합집합
    for(const[lx,ly,lr]of lobes){
     const dx=i-lx,dy=y-ly,d=hyp(dx,dy);
     const wob=Math.sin(Math.atan2(dy,dx)*5+lx*.7+ly*.5)*.9;
     if(d<lr+wob){hit=true;const e=(lr+wob)-d;if(e<edge)edge=e;lit=Math.max(lit,-(dx+dy)/(lr*1.45)+((lr-d)/lr)*.45)}
    }
   }
   if(!hit)continue;
   const n=sr();
   // 잎사귀 질감 + 좌상단 햇빛 / 우하단 깊은 그림자 + 내부 가지 틈
   let col=pal[2];
   if(edge<1.4&&n<.65)col=pal[0];
   else if(lit>.28&&n<.78)col=pal[4];
   else if(lit>.05&&n<.7)col=pal[3];
   else if(lit<-.25||n<.14)col=pal[1];
   else if(n<.06)col=pal[0];
   x.fillStyle=col;x.fillRect(i,y,1,1);
  }
  outline(c,'#10170c');return c;
 };
 const pOak=['#172512','#213418','#2c4520','#3c5a2a','#517238'];
 const pDark=['#142111','#1d2f17','#273d1e','#345026','#466632'];
 const pPine=['#122018','#1a2f22','#243e2d','#32543d','#446c50'];
 const pAutumn=['#1e2612','#2e3819','#444f22','#64682c','#847636'];
 const pBush=['#1a2713','#25381b','#324b23','#42612d','#55783a'];
 const list=[
  // 0: 큰 활엽수 (36x34, 6개 비대칭 엽군)
  {c:mkTree(36,34,[[18,16,9.5],[11,13,7.2],[25,14,7.4],[14,22,6.8],[23,22,6.6],[19,9,6.2]],pOak,false),trunk:1,shR:11},
  // 1: 중형 활엽수 (32x30, 좌우 기울어짐)
  {c:mkTree(32,30,[[15,15,8.2],[10,12,6.2],[22,14,6.8],[17,21,6.2],[19,9,5.4]],pDark,false),trunk:1,shR:9},
  // 2: 러시아 침엽수 대 (32x32)
  {c:mkTree(32,32,[0.4,1.1],pPine,true),trunk:1,shR:9},
  // 3: 침엽수 중 (26x26)
  {c:mkTree(26,26,[2.1,-0.7],pPine,true),trunk:1,shR:7},
  // 4: 가을빛 자작/활엽수 (32x30)
  {c:mkTree(32,30,[[16,14,7.8],[10,16,6.4],[22,12,6.4],[21,20,6.0],[13,9,5.5]],pAutumn,false),trunk:1,shR:9},
  // 5: 쌍둥이 관목 군락 (28x24, 나무줄기 없음)
  {c:mkTree(28,24,[[10,13,6.6],[18,11,6.8],[14,16,5.8],[21,15,4.8],[7,10,4.5]],pBush,false),trunk:0,shR:8},
  // 6: 낮고 넓은 야생 수풀 (26x22)
  {c:mkTree(26,22,[[12,11,6.4],[18,12,5.6],[7,13,5.2],[14,7,4.8]],pOak,false),trunk:0,shR:7},
  // 7: 비대칭 작은 관목 (22x20)
  {c:mkTree(22,20,[[10,10,5.5],[15,11,4.8],[8,13,4.2],[12,7,4.0]],pAutumn,false),trunk:0,shR:6}
 ];
 const mkD=src=>{
  const c=mkC(src.width,src.height),x=c.getContext('2d');x.drawImage(src,0,0);
  const id=x.getImageData(0,0,src.width,src.height);
  for(let y=0;y<src.height;y++)for(let i=0;i<src.width;i++)if((i+y)&1)id.data[(y*src.width+i)*4+3]=0;
  x.putImageData(id,0,0);return c;
 };
 return list.map(o=>({...o,d:mkD(o.c)}));
})();
const treeHash=(x,y)=>(((x*73856093)^(y*19349663))>>>0);
const CANOPY=FOLIAGE[0].c,CANOPY_D=FOLIAGE[0].d;
const DITHER_C=[1,2,3].map(lvl=>{const c=mkC(4,4),x=c.getContext('2d'),B=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5],thr=lvl===1?12:lvl===2?8:4;x.fillStyle='#fff';for(let y=0;y<4;y++)for(let i=0;i<4;i++)if(B[y*4+i]<thr)x.fillRect(i,y,1,1);return c});
let ROOF_SCR=null,ROOF_SX=null,DITHER_PAT=null;
function blitClip(src,ox,oy){
 if(!src)return;
 const sx=Math.max(0,-ox),sy=Math.max(0,-oy);
 const ex=Math.min(src.width,LW-ox),ey=Math.min(src.height,LH-oy);
 const sw=ex-sx,sh=ey-sy;if(sw<=0||sh<=0)return;
 lx.drawImage(src,sx,sy,sw,sh,ox+sx,oy+sy,sw,sh);
}
function drawDithered(src,dx,dy,lvl){
 if(lvl<=0){blitClip(src,dx,dy);return}
 if(lvl>=4)return;
 const sx0=Math.max(0,-dx),sy0=Math.max(0,-dy),sw=Math.min(src.width,LW-dx)-sx0,sh=Math.min(src.height,LH-dy)-sy0;
 if(sw<=0||sh<=0)return;
 if(!ROOF_SCR||ROOF_SCR.width<sw||ROOF_SCR.height<sh){ROOF_SCR=mkC(Math.max(sw,ROOF_SCR?ROOF_SCR.width:256),Math.max(sh,ROOF_SCR?ROOF_SCR.height:256));ROOF_SX=ROOF_SCR.getContext('2d');ROOF_SX.imageSmoothingEnabled=false;DITHER_PAT=DITHER_C.map(c=>ROOF_SX.createPattern(c,'repeat'))}
 const sx=ROOF_SX;sx.globalCompositeOperation='source-over';sx.clearRect(0,0,sw,sh);sx.drawImage(src,sx0,sy0,sw,sh,0,0,sw,sh);
 sx.globalCompositeOperation='destination-in';sx.fillStyle=DITHER_PAT[lvl-1];sx.fillRect(0,0,sw,sh);
 sx.globalCompositeOperation='source-over';lx.drawImage(ROOF_SCR,0,0,sw,sh,dx+sx0,dy+sy0,sw,sh);
}
// 캐릭터 스프라이트
const SPR={};const WSP=new Map();function whiteOf(c){let w=WSP.get(c);if(w)return w;w=mkC(c.width,c.height);const x=w.getContext('2d');x.drawImage(c,0,0);x.globalCompositeOperation='source-in';x.fillStyle='#fff';x.fillRect(0,0,w.width,w.height);WSP.set(c,w);return w}
function charSpr(o){const key=JSON.stringify(o);if(SPR[key])return SPR[key];const c=mkC(26,26),x=c.getContext('2d');const P_=(col,a,b,w=1,h=1)=>{x.fillStyle=col;x.fillRect(a,b,w,h)};
 const circ=(cx,cy,r,col,col2)=>{for(let y=0;y<26;y++)for(let i=0;i<26;i++){const d=hyp(i-cx,y-cy);if(d<r)P_(col2&&d<r*.45?col2:col,i,y)}};
 if(o.dead){for(let y=0;y<26;y++)for(let i=0;i<26;i++){if(hyp((i-11)/9,(y-13)/7)<1&&sr()<.9)P_(sr()<.3?'#4a1410':'#5e1a14',i,y)}}
 if(o.bag){P_(o.bag,4,7,5,12);P_(shade(o.bag,-.35),4,7,1,12);P_(shade(o.bag,.2),5,8,3,1);P_(shade(o.bag,-.2),5,12,3,1)}
 for(let y=0;y<26;y++)for(let i=0;i<26;i++){const e=((i-12)/4.6)**2+((y-13)/6.8)**2;if(e<=1)P_(y>16?shade(o.body,-.25):y<9?shade(o.body,.12):o.body,i,y)}
 if(o.stripe){P_(o.stripe,9,8,1,11);P_(o.stripe,15,8,1,11)}
 if(o.vest){if(o.vt==='pc'){const v=o.vest,dk=shade(v,-.3);P_(v,9,7,7,13);P_(dk,9,19,7,1);P_(shade(v,.15),10,7,1,13);P_(shade(v,.15),14,7,1,13);for(const yy of [9,12,15])P_(dk,15,yy,2,2);P_(dk,11,10,2,3)}else{P_(o.vest,10,8,5,11);P_(shade(o.vest,-.3),10,17,5,2)}}
 if(!o.dead){P_(o.body,14,8,3,2);P_(o.body,14,16,3,2);if(o.gun){P_('#1b1c17',15,12,o.gun,2);P_('#3a3c34',15,12,o.gun,1)}P_(o.glove||'#d6b48a',16,9,2,2);P_(o.glove||'#d6b48a',16,15,2,2);if(o.band){P_(o.band,13,7,2,2);P_(o.band,13,17,2,2)}}
 const ht=o.ht;
 if(ht==='killa'){circ(12.5,12.5,4,'#222529','#32363c');for(const yy of [10,12,14])P_('#e4e2d8',9,yy,5,1);P_('#141618',11,8,3,1);P_('#141618',11,16,3,1);P_('#2c3036',15,10,2,5);P_('#08090b',16,11,1,3)}
 else if(ht==='tagilla'){circ(12.5,12.5,3.9,'#3e3a35','#524d46');P_('#244a32',15,10,2,5);P_('#4ca868',16,11,1,3);P_('#d8d2c0',12,10,2,1);P_('#9e2c24',10,13,2,2)}
 else if(ht==='tac'){circ(12.5,12.5,3.8,o.helm,shade(o.helm,.18));P_('#15160f',11,8,3,2);P_('#15160f',11,15,3,2);P_(shade(o.helm,-.35),9,10,1,5);P_('#20262a',15,11,1,3);P_('#4fa0c0',15,12,1,1);P_('#1b1c17',13,9,2,1)}
 else if(ht==='ssh'){circ(12.5,12.5,3.7,o.helm,shade(o.helm,.2));P_(shade(o.helm,-.3),9,11,1,3);P_('#d6b48a',15,11,1,3)}
 else if(ht==='ushanka'){circ(12.5,12.5,4,'#5e4428','#7a5a38');P_('#8a6a44',11,8,2,2);P_('#8a6a44',11,16,2,2);P_('#d6b48a',15,11,1,3)}
 else if(ht==='beanie'){circ(12.5,12.5,3.4,o.helm||'#2a2a2a',shade(o.helm||'#2a2a2a',.15));P_('#d6b48a',15,11,1,3)}
 else{circ(12.5,12.5,3.4,'#d6b48a');for(let y=0;y<26;y++)for(let i=0;i<13;i++)if(hyp(i-12.5,y-12.5)<3.4)P_(o.hair||'#3a2a1a',i,y)}
 outline(c,'#0b0c08');return SPR[key]=c}
const GUNLEN={pistol:5,smg:7,shotgun:10,ak:10,m4:10,mosin:11,svd:11};
function contSpr(type,searched){const key='c'+type+searched;if(SPR[key])return SPR[key];const c=mkC(16,14),x=c.getContext('2d');const P_=(col,a,b,w=1,h=1)=>{x.fillStyle=col;x.fillRect(a,b,w,h)};
 const box=(col,w,h)=>{const a=(16-w)/2|0,b=(14-h)/2|0;P_(col,a,b,w,h);P_(shade(col,.25),a,b,w,1);P_(shade(col,-.35),a,b+h-1,w,1);return[a,b]};
 if(type==='crate'){const[a,b]=box('#7a5c34',14,11);P_('#4e3a1e',a,b+5,14,1);P_('#4e3a1e',a+4,b,1,11);P_('#4e3a1e',a+9,b,1,11)}
 else if(type==='jacket'){P_('#56663f',3,2,10,10);P_('#3e4a2c',7,2,2,10);P_('#56663f',1,3,3,7);P_('#56663f',12,3,3,7);P_('#6c7e4e',3,2,10,1)}
 else if(type==='file'){const[a,b]=box('#6a6f76',10,12);for(const yy of[3,7])P_('#3e4248',a+1,b+yy,8,1);P_('#c8c8c0',a+4,b+1,2,1);P_('#c8c8c0',a+4,b+5,2,1);P_('#c8c8c0',a+4,b+9,2,1)}
 else if(type==='weapon'){const[a,b]=box('#45532f',16,8);P_('#2a321c',a+2,b+3,12,2);P_('#c8a040',a+1,b+1,2,1)}
 else if(type==='med'){const[a,b]=box('#d8d4c4',12,10);P_('#c0392b',a+5,b+2,2,6);P_('#c0392b',a+3,b+4,6,2)}
 else if(type==='safe'){const[a,b]=box('#3a4048',12,12);P_('#202428',a+1,b+1,10,10);P_('#8a8f96',a+5,b+4,3,3);P_('#c8c8c0',a+6,b+5,1,1)}
 else if(type==='pc'){const[a,b]=box('#2d3a48',14,10);P_('#0e1a24',a+1,b+1,12,7);P_(searched?'#1e3a48':'#6fd0e0',a+2,b+2,10,5);P_('#2d3a48',a+5,b+10,4,2)}
 else if(type==='duffle'){P_('#56492f',1,4,14,8);P_('#6e5e3e',1,4,14,1);P_('#3a3020',1,11,14,1);P_('#2a2418',3,2,10,2);P_('#c8a040',7,7,2,2)}
 else if(type==='stash'){P_('#2c3622',2,3,12,8);P_('#445232',3,4,10,6);P_('#364428',4,5,8,4);P_('#68744a',3,4,10,1);P_('#8c8256',7,6,2,2)}
 outline(c,'#0b0c08');if(searched){const id=x.getImageData(0,0,16,14);for(let i=0;i<id.data.length;i+=4){const v=(id.data[i]+id.data[i+1]+id.data[i+2])/3;id.data[i]=id.data[i+1]=id.data[i+2]=v*.7}x.putImageData(id,0,0)}return SPR[key]=c}
const PILE=(()=>{const c=mkC(8,7),x=c.getContext('2d');x.fillStyle='#8a7444';x.fillRect(1,2,6,5);x.fillStyle='#a88c54';x.fillRect(1,2,6,1);x.fillStyle='#5a4a28';x.fillRect(3,0,2,2);outline(c,'#0b0c08');return c})();

