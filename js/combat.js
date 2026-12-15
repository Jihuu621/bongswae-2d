'use strict';
const wallDust=(x,y,z)=>{if(R.fx.length>400)return;for(let i=0;i<4;i++)R.fx.push({k:'cdust',x:x+rnd(-2,2),y:y+rnd(-2,2),z:z||0,vx:rnd(-40,40),vy:rnd(-40,40),t:rnd(.25,.5)});for(let i=0;i<5;i++){const a=rnd(0,PI*2),v=rnd(60,180);R.fx.push({k:'spk',x,y,z:z||0,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:rnd(.08,.2)})}};
// ---------- 무기 ----------
const curW=()=>S.eq[P.wi]||null;
// 탄 궤적이 대상 중심에서 얼마나 떨어져 지나갔는지(0=정중앙, 1=가장자리). 탑다운이라 중심=머리
function hitOff(b,cx,cy,r){if(!b||b.of!=null)return b&&b.of!=null?+b.of:null;if(b.x==null||!(b.vx||b.vy))return null;return Math.min(1,Math.abs((cx-b.x)*b.vy-(cy-b.y)*b.vx)/hyp(b.vx,b.vy)/r)}
const HS_R=.2,TH_R=.52;
const isAutoW=w=>!!(DB[w.k].auto&&w.fm!=='semi');
function toggleFM(){const w=curW();if(!w)return;if(!DB[w.k].auto)return toast('단발 전용 무기입니다');w.fm=w.fm==='semi'?'auto':'semi';SND.click();addLog(`사격 모드: ${w.fm==='semi'?'단발':'연발'}`)}
function dropFloor(it){const c={x:P.x,y:P.y,z:P.z||0,type:'pile',name:'바닥',grid:G(8,8,'cont'),searched:true,t:0};R.conts.push(c);addItem(c.grid,it);return c}
function reloadKey(){const w=curW();if(w&&w.jam)return clearJam();const now=performance.now();if(P.rel>0&&w&&isMagW(w)&&w.mg&&!P.dropMag&&now-(P.lastR||0)<400){P.dropMag=1;P.rel=Math.max(.05,P.rel-P.relT*.35);SND.tink&&SND.tink({x:P.x,y:P.y});addLog('긴급 재장전: 탄창을 바닥에 버림')}else startReload();P.lastR=now}
// 탄창 확인: 데스크톱 HUD는 평소 대략치, [T]로 확인하면 정확한 수를 잠시 표시
function magCheck(){const w=curW();if(!w||P.rel>0||P.heal||P.chk)return;P.chk={t:.9,w}}
const magApprox=(n,cap)=>{const r=n/Math.max(1,cap);return n<=0?'빈 탄창':r>=.9?'가득':r>=.6?'많음':r>=.35?'절반 정도':r>=.12?'적음':'거의 없음'};
// 무게(kg): DB kg가 없으면 분류로 추정
function itemKg(it){const d=DB[it.k];if(!d)return 0;let kg=d.kg;if(kg==null){const c=d.c;kg=c==='wpn'?(d.g==='pistol'?.9:d.g==='smg'?2.4:3.6)+modList(it).length*.25+(it.mag||0)*.012:c==='armor'?(d.slot==='helmet'?1.3:1.2+(d.cls||2)*1.5):c==='plate'?(d.cls||3)*.9:c==='ammo'?.012*(it.n||1):c==='mag'?.18+(it.cnt||0)*.012:c==='med'?.25:c==='nade'?.6:c==='bag'?1.1:c==='rig'?.9:c==='sec'||c==='case'?.5:c==='melee'?.5:c==='key'||c==='cash'?.02:.2*d.w*d.h}if(it.pl)for(const k in it.pl)if(it.pl[k])kg+=itemKg(it.pl[k]);return kg}
function carryKg(){let kg=0;for(const it of allItems())kg+=itemKg(it);return kg}
const KG1=26,KG2=50;
// 출혈: 1=가벼운, 2=심한. 심한 출혈은 지혈대·지혈 주사기·구급킷만 멈춘다
const HEAVY_STOP=new Set(['esmarch','calok','salewa','ifak','afak','grizzly','carkit']);
function tinnitus(sec){if(!AC||!LPF)return;if(S.eq.ear)sec*=.55;try{const t=AC.currentTime;LPF.frequency.cancelScheduledValues(t);LPF.frequency.setValueAtTime(700,t);LPF.frequency.exponentialRampToValueAtTime(20000,t+sec);const o=AC.createOscillator(),g=AC.createGain();o.type='sine';o.frequency.value=6400;g.gain.setValueAtTime(.03*SV(),t);g.gain.exponentialRampToValueAtTime(.0001,t+sec);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+sec+.05)}catch(e){}}
function ammoStacks(cal){const out=[];for(const g of aGrids())for(const e of g.items)if(DB[e.it.k].c==='ammo'&&DB[e.it.k].cal===cal)out.push({g,e});return out}
function takeAmmo(cal,need,key){let got=0;for(const s of ammoStacks(cal)){if(s.e.it.k!==key)continue;const m=Math.min(need-got,s.e.it.n);s.e.it.n-=m;got+=m;if(s.e.it.n<=0)s.g.items.splice(s.g.items.indexOf(s.e),1);if(got>=need)break}return got}
function doLoad(w,silent){const d=DB[w.k];if(R&&R.isRange){if(isMagW(w)&&!w.mg&&d.std)w.mg=d.std;const rk=w.at||CAL_AMMO[d.cal];LD(w);LDpush(w,rk,Math.max(0,magCap(w)-w.mag));return}if(isMagW(w)){swapMag(w);return}const av=ammoStacks(d.cal);if(!av.length){if(!silent)toast('맞는 탄약이 없습니다');return}
 const src=av.some(s=>s.e.it.k===w.at)?w.at:av[0].e.it.k;LD(w);
 LDpush(w,src,takeAmmo(d.cal,magCap(w)-w.mag,src));if(invOpen)renderInv()}
function relSeq(w){const d=DB[w.k],rl=wst(w).rl,need=magCap(w)-w.mag;if(d.g==='shotgun'||d.g==='mosin'){const q=[];if(d.g==='mosin')q.push([.08,'bolt']);const n=Math.max(1,need);for(let i=0;i<n;i++)q.push([.15+i*(rl*.75/n),'shell']);q.push([rl*.92,d.g==='mosin'?'bolt':'rack']);return q}return[[.05,'magout'],[rl*.55,'magin'],[rl*.86,'rack']]}
function magStacks(w){const out=[];for(const g of aGrids())for(const e of g.items)if(fitsMag(w,e.it)&&e.it.cnt>0)out.push({g,e});return out.sort((a,b)=>b.e.it.cnt-a.e.it.cnt)}
function swapMag(w){const ms=magStacks(w);if(!ms.length)return false;const{g,e}=ms[0];const m=e.it;g.items.splice(g.items.indexOf(e),1);
 if(w.mg){const old=mk(w.mg);LDcopy(w,old);let ok=false;if(R&&P&&P.dropMag){dropFloor(old);ok=true}if(!ok)if(fits(g,e.x,e.y,...(e.r?[DB[old.k].h,DB[old.k].w]:[DB[old.k].w,DB[old.k].h]))){g.items.push({it:old,x:e.x,y:e.y,r:e.r});ok=true}if(!ok)for(const gg of aGrids())if(addItem(gg,old)){ok=true;break}
  if(!ok&&R){R.conts.push({x:P.x,y:P.y,z:P.z||0,type:'pile',name:'바닥',grid:G(8,8,'cont'),searched:true,t:0});addItem(R.conts[R.conts.length-1].grid,old);toast('빈 탄창을 바닥에 떨어뜨렸습니다')}}
 w.mg=m.k;LDcopy(m,w);if(invOpen)renderInv();return true}
function startReload(){const w=curW();if(!w||P.rel>0||P.heal)return;P.dropMag=0;P.chk=null;const d=DB[w.k];if(R&&R.isRange){if(w.mag>=magCap(w))return;P.rel=P.relT=wst(w).rl*.7;P.rq=relSeq(w);return}if(isMagW(w)){if(!magStacks(w).length)return toast(w.mg?'장전된 예비 탄창이 없습니다 — 가방에서 탄창에 탄을 채우세요':'탄창이 없습니다');P.rel=P.relT=wst(w).rl*(w.mg?1:.8);P.rq=relSeq(w);return}if(w.mag>=magCap(w))return;if(!ammoStacks(d.cal).length)return toast('맞는 탄약이 없습니다');P.rel=P.relT=wst(w).rl;P.rq=relSeq(w)}
const BULLET_SPD=1.6;// 전체 탄속 배율(server.js와 같게)
function shoot(x,y,a,d,am,own,src,z,tz){const sp=d.vel*BULLET_SPD;const bb={x:x+Math.cos(a)*16,y:y+Math.sin(a)*16,px:x,py:y,z:z||0,tz:tz!=null?tz:(z||0),vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,am,own,src,dist:0,maxd:(d.pel&&!DB[am].slug)?650:1800};R.bullets.push(bb);if(NET.live)NET.onShoot(bb,x,y,a,d,own,src)}
function fireP(){const w=curW(),d=DB[w.k];if(w.jam){SND.dry();if(!R.jamWarn||R.time-R.jamWarn>1.5){R.jamWarn=R.time;addLog('⚠ 탄걸림! [T] 또는 [R]로 제거하세요')}return}
 if(!R.isRange&&!DEV.infAmmo){const curD=w.dur==null?100:w.dur;if(curD<92){const jc=curD>=70?(92-curD)*.0008:(.018+(70-curD)*.0025);if(Math.random()<jc){w.jam=1;P.cool=.35;SND.dry();addLog('⚠ 탄걸림 발생! [T] 키로 제거하세요');return}}w.dur=Math.max(0,curD-(d.auto?.14:.22))}
 buzz(DB[curW().k].pel?25:8);LD(w);const rk=w.at,am=DB[rk];if(!DEV.infAmmo)LDpop(w,1);P.cool=60/d.rpm;
 const broken=(P.hp.larm<=0||P.hp.rarm<=0||(P.frac&&(P.frac.larm||P.frac.rarm)))&&P.pain<=0;
 const o=wst(w);let spr=(am.slug?1.2:d.spr)*(P.ads?o.ads:o.hip)*(P.moving?o.move:1)*(broken?2.2:1)*(touchMode?1.3:1)+P.recoil;spr*=PI/180;
 // 양방향 층간 조준 타겟 층(tz) 자동 결정
 const pz=P.z||0;let tz=pz;
 if(!touchMode){
  const wx=R.camX+(mouse.x-VX-VW/2)*DPR/PX/K,wy=R.camY+(mouse.y-VY-VH/2)*DPR/PX/K;
  let best=null,bd=48;
  for(const e of R.enemies){if(!e.vis||e.dead)continue;const dd=hyp(e.x-wx,e.y-wy);if(dd<bd){bd=dd;best=e}}
  for(const q of R.peers||[]){if(!q.vis||q.dead)continue;const dd=hyp(q.x-wx,q.y-wy);if(dd<bd){bd=dd;best=q}}
  if(best)tz=best.z||0;
  else if(pz>=1&&tileZ(wx,wy,pz)===0&&bldAt(wx,wy,0)===0)tz=0;
 }else if(P.lock&&P.lock.vis)tz=P.lock.z||0;
 const pel=am.slug?1:(d.pel||1);for(let i=0;i<pel;i++){shoot(P.x,P.y,P.a+rnd(-spr,spr),d,rk,'p',null,pz,tz);if(touchMode)R.bullets[R.bullets.length-1].auto=1}
 P.recoil=Math.min(P.recoil+o.rec*(d.auto&&w.fm==='semi'?.7:1),9);if(w.mag<=0&&isMagW(w)&&!d.pel)V({n:1,bp:3400,q:7,d:.05,v:.1,at:.04});if(w.mag<=0&&(isMagW(w)?magStacks(w).length:ammoStacks(d.cal).length))P.autoRl=.25;if(o.flash)R.flashes.push({x:P.x+Math.cos(P.a)*24,y:P.y+Math.sin(P.a)*24,z:pz,t:.07,t0:.07,a:P.a});R.shake=Math.min(4,(R.shake||0)+d.rec*.8);
 gunSnd(d.cal,P.x,P.y,o.alert<1,null,pz);if(d.g==='mosin')setTimeout(()=>{if(state==='raid'&&R&&P){SND.bolt();ejectCase()}},380);else if(d.g==='shotgun')setTimeout(()=>{if(state==='raid'&&R&&P){SND.rack();ejectCase(1)}},300);else ejectCase();for(let i=0;i<3;i++)R.fx.push({k:'smoke',x:P.x+Math.cos(P.a)*24,y:P.y+Math.sin(P.a)*24,z:pz,vx:rnd(-15,15)+Math.cos(P.a)*20,vy:rnd(-15,15)+Math.sin(P.a)*20,t:rnd(.3,.6)});alertAt(P.x,P.y,(d.cal==='9x18'||d.cal==='9x19'?500:700)*o.alert,P,pz)}
function fireE(e){const d=DB[e.w.k],am=DB[e.w.at];e.w.mag--;e.cool=60/d.rpm*(d.auto?1.35:2.4);
 if(d.auto){e.burst++;if(e.burst>=ri(2,4)){e.burst=0;e.bp=rnd(.75,1.5)}}
 const pel=am.slug?1:(d.pel||1);const tm=e.tgt&&(e.tgt===P?P.moving:e.tgt.moving);
 const grace=Math.max(0,2-(e.shotsOnTgt||0))*1.4;e.shotsOnTgt=(e.shotsOnTgt||0)+1;
 const sp=(ET[e.type].spr*(R.cfg.easy?1.25:1)+grace+(e.moving?3.5:0)+(tm?3:0)+(pel>1?d.spr*.5:0))*PI/180;
 const ez=e.z||0,tz=e.tgt?(e.tgt.z||0):ez;
 const dT=e.tgt?Math.max(40,hyp(e.tgt.x-e.x,e.tgt.y-e.y)):300,aj=Math.atan2(rnd(-1,1)*(ET[e.type].aimJ!=null?ET[e.type].aimJ:10),dT);
 for(let i=0;i<pel;i++)shoot(e.x,e.y,e.face+aj+rnd(-sp,sp),d,e.w.at,'e',e,ez,tz);
 const dd=hyp(e.x-P.x,e.y-P.y);const sup_=!!(d.sup||(e.w.mods&&e.w.mods.muzzle&&e.w.mods.muzzle.k==='sup'));gunSnd(d.cal,e.x,e.y,sup_,sup_?900:3600,ez);alertAt(e.x,e.y,sup_?250:650,e,ez);if(!e.vis&&dd<1500)R.pings.push({a:Math.atan2(e.y-P.y,e.x-P.x),t:1.2,dz:Math.sign(ez-(P.z||0))});
 R.flashes.push({x:e.x+Math.cos(e.face)*24,y:e.y+Math.sin(e.face)*24,z:ez,t:.07,t0:.07,a:e.face})}
function alertAt(x,y,rad,src,z){const sz=z!=null?z:(src?src.z||0:0);for(const e of R.enemies){if(e.dead||e.state==='combat'||e===src)continue;if(src&&!hostile(e,src))continue;const dz=Math.abs((e.z||0)-sz),k=dz===0?1:dz===1?.55:.25;if(hyp(e.x-x,e.y-y)<rad*k){e.state='inv';e.goal={x:x+rnd(-120,120),y:y+rnd(-120,120),z:sz};e.path=null;e.alertT=20}}}
let lastPen=false;
let meleeKill=null;
function meleeAttack(){const m=S.eq.melee;if(!m)return addLog('근접무기 없음');if(P.gone||P.heal||P.mount||P.rel>0)return;const d=DB[m.k];if((P.meleeT||0)>R.time)return;P.meleeT=R.time+d.cd;SND.whoosh();const z=P.z||0;R.melee={t:.16,a:P.a};
 if(NET.live&&NET.mode==='guest'){NET.send(NET.hostConn,{t:'ml',k:m.k,x:Math.round(P.x),y:Math.round(P.y),a:+P.a.toFixed(3),z});return}meleeHit(P,P.x,P.y,P.a,z,m.k)}
function meleeHit(src,x,y,a,z,k){const d=DB[k];if(!d||d.c!=='melee')return;const pvp=NET.live&&NET.game==='pvpve';let best=null,bd=1e9;
 const chk=t=>{if(!t||t.dead||t===src||(t.z||0)!==z)return;const dd=hyp(t.x-x,t.y-y);if(dd>d.rng+(t.r||10)||dd>=bd)return;let da=Math.atan2(t.y-y,t.x-x)-a;da=Math.atan2(Math.sin(da),Math.cos(da));if(Math.abs(da)>1.05)return;if(!losCross(x,y,z,t.x,t.y,z,'opq'))return;bd=dd;best=t};
 for(const e of R.enemies)if(src===P||hostile(src,e))chk(e);if(pvp){for(const q of R.peers||[])if(hostile(src,q))chk(q);if(src!==P&&!P.gone&&hostile(src,P))chk(P)}
 alertAt(x,y,160,src,z);if(!best)return;const b={vx:Math.cos(a),vy:Math.sin(a)};
 if(best===P){hitPlayer(d,{...b,src,pn:src.name,wn:d.n});return}
 if(best.conn&&R.peers.includes(best)){NET.send(best.conn,{t:'h',am:k,vx:b.vx,vy:b.vy,pn:src===P?(NET.name||'방장'):src.name,wn:d.n});SND.flesh(best.x,best.y,z);if(src===P)R.hitT=.15;return}
 if(src!==P)b.src=src;meleeKill=src===P?k:null;try{hitEnemy(best,{dmg:d.dmg,pen:d.pen},b)}finally{meleeKill=null}}
function armorHit(ar,am,dmg){lastPen=true;if(!ar||ar.dur<=0)return dmg;const d=DB[ar.k];const eff=d.cls*(.45+.55*ar.dur/d.dur);const ch=clamp((am.pen-eff*10+12)/26,.03,.97);
 if(Math.random()<ch){ar.dur=Math.max(0,ar.dur-am.dmg*.12);return dmg*.9}lastPen=false;ar.dur=Math.max(0,ar.dur-am.dmg*.2);return dmg*.22}
function torsoHit(ar,am,dmg,front){if(!ar)return armorHit(null,am,dmg);const d=DB[ar.k];if(!d.ps)return armorHit(ar,am,dmg);const p=ar.pl&&ar.pl[front?'front':'back'];
 if(p&&p.dur>0){dmg=armorHit(p,am,dmg);if(!lastPen)return dmg}if(d.cls>0)return armorHit(ar,am,dmg);lastPen=true;return dmg}
const fromFront=(b,face)=>!b||!(b.vx||b.vy)?true:(b.vx*Math.cos(face)+b.vy*Math.sin(face))<0;
function hitEnemy(e,am,b){lastPen=true;const atk=b&&b.src?b.src:P,byP=atk===P;const au=b&&b.auto;let of=b&&!b.isNade?hitOff(b,e.x,e.y,(e.r||13)+2):null;let part;if(of==null){const r=Math.random();part=r<.1?'head':r<.4?'thorax':'body'}else{if(au)of*=1.5;part=of<HS_R?'head':of<TH_R?'thorax':'body'}let dmg=am.dmg*(au?.92:1);
 if(part==='head')dmg=armorHit(e.helm,am,dmg);else if(part==='thorax'||Math.random()<.25)dmg=torsoHit(e.arm,am,dmg,fromFront(b,e.face));
 e.hp[part]-=dmg;if(byP)R.hitT=.15;e.flash=.1;if(lastPen)SND.flesh(e.x,e.y);else SND.armor(e.x,e.y);if(part==='head')SND.head();R.sparks.push({x:e.x,y:e.y,z:e.z||0,t:.2,blood:1});addBlood(e.x,e.y,lastPen?6:2,e.z||0);if(byP)R.ft.push({x:e.x+rnd(-6,6),y:e.y-14+rnd(-4,4),t:.8,s:part==='head'?`헤드샷 ${Math.round(dmg)}`:String(Math.round(dmg)),c:part==='head'?'#ffd84a':lastPen?'#f4ecd0':'#9ab0c8'});
 if(byP&&e.fac==='scav'&&R.pf==='scav'&&!e.angry){for(const o of R.enemies)if(o.fac==='scav'&&!o.dead&&hyp(o.x-e.x,o.y-e.y)<800)o.angry=true;e.angry=true;addLog('스캐브들이 적대합니다!')}
 if(e.hp.head<=0||e.hp.thorax<=0||e.hp.body<=0){killE(e,part==='head',byP,atk,!!(b&&b.isNade));return}
 e.alertT=25;e.supp=Math.min(1,(e.supp||0)+.38);if(!hostile(e,atk))return;
 e.lastSeen={x:atk.x+rnd(-50,50),y:atk.y+rnd(-50,50),z:atk.z||0};
 squadAlert(e,atk);
 if(e.voT<=0&&Math.random()<.6)enemySay(e,'hurt');
 if(e.fac==='pmc'||e.fac==='raider'){
  if(!e.sees){e.face=Math.atan2(atk.y-e.y,atk.x-e.x);const cv=findCover(e,atk.x,atk.y,atk.z||0);if(cv){e.state='cover';e.coverPt=cv;e.coverT=rnd(1.0,1.8);e.path=null}else{e.state='inv';e.goal=e.lastSeen;e.path=null}}
  else if(e.supp>.65&&e.state==='combat'){const cv=findCover(e,atk.x,atk.y,atk.z||0);if(cv){e.state='cover';e.coverPt=cv;e.coverT=rnd(1.1,2.0);e.path=null;enemySay(e,'cover')}}
 }else if(!e.sees){e.face=Math.atan2(atk.y-e.y,atk.x-e.x);e.state='inv';e.goal=e.lastSeen;e.path=null}}
function killE(e,hs,byP,atk,isNade){if(e.isDummy){e.dead=true;e.resetT=2.0;SND.kill();R.killT=.25;addLog(`🎯 ${e.dummyName} 격파!${hs?' (헤드샷)':''} · 2초 후 복구`);return}e.dead=true;if(NET.live&&NET.mode==='host')NET.ev.push(['k',R.enemies.indexOf(e),atk&&atk.net?atk.id:byP?'h':0,hs?1:0]);addBlood(e.x,e.y,14,e.z||0);if(byP){const cw=meleeKill?null:curW(),wk=meleeKill||(cw&&cw.k),isSup=!isNade&&!!(cw&&(DB[wk].sup||wst(cw).alert<1)),noArm=!S.eq.armor;if(e.fac==='pmc')S.st.pmcKills=(S.st.pmcKills||0)+1;else if(e.fac==='scav')S.st.scavKills=(S.st.scavKills||0)+1;qBump(o=>o.t==='kill'&&(!o.f||o.f===e.fac||o.f===e.type||(!RAIDERS_ON&&o.f==='raider'&&e.fac==='pmc'))&&(!o.hs||hs)&&(!o.map||o.map===S.mapSel)&&(!o.night||R.night)&&(!o.nade||isNade)&&(!o.noArmor||noArm)&&(!o.sup||isSup)&&(!o.bolt||(wk&&WGRP.bolt.has(wk)))&&(!o.shotgun||(wk&&WGRP.shotgun.has(wk)))&&(!o.wgrp||(wk&&WGRP[o.wgrp]&&WGRP[o.wgrp].has(wk))));R.kills++;R.xp=(R.xp||0)+(e.type==='boss'||e.type==='bd'?600:e.fac==='pmc'?250:e.type==='raider'?300:80)+(hs?50:0);R.killLog=R.killLog||[];R.killLog.push({t:R.time||0,n:ET[e.type].n,w:isNade?'수류탄':(wk?DB[wk].s:'무기'),hs:!!hs,dist:Math.round(hyp(e.x-P.x,e.y-P.y)/T)});SND.kill();R.killT=.5;addLog(`${ET[e.type].n} 사살${hs?' · 헤드샷':''}${isNade?' · 수류탄':''}`)}
 const g=G(7,8,'cont');addItem(g,mk(e.w.at,ri(10,40)));addItem(g,e.w);if(isMagW(e.w)){for(let i=0;i<ri(e.rich?1:0,e.rich?3:1);i++){const m=mk(e.w.mg||DB[e.w.k].std);m.cnt=ri(Math.floor(DB[m.k].cap*.3),DB[m.k].cap);m.at=e.w.at;addItem(g,m)}}if(e.arm)addItem(g,e.arm);if(e.helm)addItem(g,e.helm);
 if(e.bag){const b=mk(e.bag);fill(b.grid,LT.duffle,ri(1,3));addItem(g,b)}fill(g,LT.body,e.rolls);if(e.rich)fill(g,LT.safe,1);
 if(e.fac==='pmc'||e.type==='boss'||e.type==='raider'){
  const cw_=byP?curW():null,wk_=byP&&meleeKill?DB[meleeKill].s:P.mount?(P.mount.type==='ags'?'AGS-30':'NSV-12.7'):(isNade?'수류탄':(cw_?DB[cw_.k].s:'무기'));
  const dt_=mk('dogtag');dt_.tag={name:e.callsign||ET[e.type].n,lvl:e.lvl||ri(10,40),fac:e.type==='boss'?'boss':e.fac,w:wk_,hs:!!hs,map:R.cfg.n,date:new Date().toLocaleDateString('ko-KR')};
  addItem(g,dt_);
  if(byP&&!R.isRange){S.trophies=S.trophies||[];S.trophies.unshift({...dt_.tag,dist:Math.round(hyp(e.x-P.x,e.y-P.y)/T)});if(S.trophies.length>50)S.trophies.length=50}
 }
 R.conts.push({x:e.x,y:e.y,z:e.z||0,type:'body',name:(e.callsign?`${ET[e.type].n} ${e.callsign}`:ET[e.type].n)+' 시체',grid:g,searched:false,t:1.5,face:e.face,spr:lookOf(e.look,e.arm,e.helm,e.bag,null,1)})}
function hitPlayer(am,b){const of=hitOff(b,P.x,P.y,P.r+1);const part=of==null?wsel(PHIT)[0]:of<HS_R?'head':of<TH_R?(Math.random()<.62?'thorax':'stomach'):wsel([['larm',1],['rarm',1],['lleg',1.4],['rleg',1.4]])[0];P.hitAt=P.hitAt||{};P.hitAt[part]=R.time;let dmg=am.dmg*.7;lastPen=true;
 if(part==='head'){dmg=armorHit(S.eq.helmet,am,dmg);if(S.eq.eye)dmg*=1-(DB[S.eq.eye.k].eyeRed||0);if(!lastPen)tinnitus(1.1)}else if(part==='thorax'||part==='stomach')dmg=torsoHit(S.eq.armor,am,dmg,fromFront(b,P.a));
 const by=b.pn||(b.src?ET[b.src.type].n:'적'),wName=b.wn||(b.src?DB[b.src.w.k].n:''),amName=am&&(am.s||am.n)||'';if(P.buffs&&P.buffs.dmgRed&&P.buffs.dmgRed.t>0)dmg*=P.buffs.dmgRed.m;const dot=(b.vx||b.vy)?(b.vx*Math.cos(P.a)+b.vy*Math.sin(P.a))/Math.max(1,hyp(b.vx,b.vy)):-1;const hDir=dot<-.45?'정면':dot>.45?'후면':'측면';R.lastHit={by,w:wName,ammo:amName,part,pen:lastPen,dmg:Math.round(dmg),dir:hDir};R.hitLog=R.hitLog||[];R.hitLog.push({t:R.time||0,by,w:wName,ammo:amName,part,pen:lastPen,dmg:Math.round(dmg),dir:hDir});if(R.hitLog.length>24)R.hitLog.shift();R.partDmg=R.partDmg||{};R.partDmg[part]=(R.partDmg[part]||0)+dmg;dmgPart(part,dmg,by);if(lastPen&&Math.random()<.18&&(P.bleed[part]||0)<2&&!(P.buffs&&P.buffs.noBleed>0)){const hv=Math.random()<.35||P.bleed[part]===1;P.bleed[part]=hv?2:1;addLog(`${PN[part]} ${hv?'심한 출혈!':'출혈'}`)}if(lastPen&&/leg|arm/.test(part)&&dmg>=14&&!P.frac[part]&&Math.random()<.22){P.frac[part]=1;addLog(`${PN[part]} 골절!`)}
 R.hurtT=.35;R.shake=4;buzz(45);SND.hurt();addBlood(P.x,P.y,4,P.z||0);R.pings.push({a:Math.atan2(-b.vy,-b.vx),t:1.2,hit:1})}
function dmgPart(part,dmg,src){if(DEV.god)return;const hp=P.hp;const spread=d=>{const al=Object.keys(hp).filter(k=>hp[k]>0);if(!al.length)return;const each=d/al.length;for(const k of al)hp[k]=Math.max(0,hp[k]-each)};
 if(hp[part]>0){const over=dmg-hp[part];hp[part]=Math.max(0,hp[part]-dmg);if(over>0&&part!=='head'&&part!=='thorax')spread(over*.7)}
 else if(part!=='head'&&part!=='thorax')spread(dmg*.7);
 if((hp.head<=0||hp.thorax<=0)&&!R.dead)R.dead=src||'출혈'}

// ---------- 치료 ----------
// ---------- 혼합 장전 (ld: [[탄,수],...] 아래→위, 위부터 발사) ----------
const LDK=o=>DB[o.k].c==='wpn'?'mag':'cnt';
function LD(o){const ck=LDK(o),n=o[ck]||0;if(!o.ld||o.ld.reduce((a,x)=>a+x[1],0)!==n||(n&&o.ld.length&&o.ld[o.ld.length-1][0]!==o.at))o.ld=n&&o.at?[[o.at,n]]:[];return o.ld}
function LDs(o){const ck=LDK(o);o.ld=(o.ld||[]).filter(x=>x[1]>0);const m=[];for(const x of o.ld){const t=m[m.length-1];if(t&&t[0]===x[0])t[1]+=x[1];else m.push([x[0],x[1]])}o.ld=m;o[ck]=m.reduce((a,x)=>a+x[1],0);o.at=m.length?m[m.length-1][0]:null}
function LDpush(o,k,n){if(n<=0)return;const l=LD(o);l.push([k,n]);LDs(o)}
function LDpop(o,n){const l=LD(o),out=[];while(n>0&&l.length){const t=l[l.length-1],q=Math.min(n,t[1]);t[1]-=q;n-=q;out.push([t[0],q]);if(t[1]<=0)l.pop()}LDs(o);return out}
function LDcopy(a,b){LD(a);b.ld=a.ld.map(x=>[x[0],x[1]]);LDs(b)}
const LDtxt=o=>{const l=LD(o);return l.length?l.slice().reverse().map(([k,n])=>`${DB[k].n.replace(/^[^ ]+ /,'')} ${n}`).join(' · '):'비어 있음'};
function loadMag(m,am,instant){if(S.onb)S.onb.mag=1;const dm=DB[m.k];if(DB[am.k].cal!==dm.cal)return toast('구경이 맞지 않습니다');LD(m);if(m.cnt>=dm.cap)return toast('이미 가득 찼습니다');
 if(instant||state!=='raid'){const n=Math.min(dm.cap-m.cnt,am.n);LDpush(m,am.k,n);am.n-=n;if(am.n<=0)purge(am);SND.magin();save();refresh();return}
 P.load={m,am,t:.05,tot:Math.min(dm.cap-m.cnt,am.n)*.14,el:0};toast(`${dm.n} 채우는 중`)}
function purge(it){const walk=g=>{const i=g.items.findIndex(e=>e.it===it);if(i>=0){g.items.splice(i,1);return true}for(const e of g.items)for(const gg of itemGrids(e.it))if(walk(gg))return true;return false};for(const g of [S.stash,...pGrids(),R&&R.open&&R.open.grid].filter(Boolean))if(walk(g))return}
function unloadMag(m,g){LD(m);if(!m.cnt)return;const segs=LDpop(m,m.cnt);let lost=0;for(const[k,n]of segs){const a=mk(k,n);let ok=false;for(const gg of [g,...modGrids()].filter(Boolean))if(addItem(gg,a)){ok=true;break}if(!ok){LDpush(m,k,n);lost++}}if(lost)toast('공간이 부족해 일부 탄이 탄창에 남았습니다');SND.magout();save();refresh()}
function ejectMag(w,g){if(!w.mg)return;const m=mk(w.mg);LDcopy(w,m);let ok=false;for(const gg of [g,...modGrids()].filter(Boolean))if(addItem(gg,m)){ok=true;break}if(!ok)return toast('공간이 부족합니다');w.mg=null;w.ld=[];LDs(w);SND.magout();save();refresh()}
function insertMag(w,g,e){const m=e.it;if(!fitsMag(w,m))return toast('이 무기에 맞지 않는 탄창입니다');g.items.splice(g.items.indexOf(e),1);if(w.mg){const old=mk(w.mg);LDcopy(w,old);if(!addItem(g,old)){let ok=false;for(const gg of modGrids())if(addItem(gg,old)){ok=true;break}if(!ok){g.items.push(e);return toast('기존 탄창을 둘 공간이 없습니다')}}}w.mg=m.k;LDcopy(m,w);SND.magin();save();refresh()}
function fillAllMags(){let n=0;const grids=[...pGrids(),S.stash];const mags=[];for(const g of grids)for(const e of g.items)if(DB[e.it.k].c==='mag')mags.push(e.it);for(const k of ['primary','primary2','secondary']){const w=S.eq[k];if(isMagW(w)&&w.mg)mags.push({wref:w})}
 for(const m of mags){const o=m.wref||m,cal=DB[o.k].cal,cap=m.wref?magCap(o):DB[o.k].cap;LD(o);const pref=o.at;const cand=[];for(const g of grids)for(const e of g.items){const a=e.it;if(DB[a.k].c==='ammo'&&DB[a.k].cal===cal)cand.push({g,e})}cand.sort((x,y)=>(y.e.it.k===pref)-(x.e.it.k===pref));for(const{g,e}of cand){const a=e.it;if(o[LDK(o)]>=cap)break;const t=Math.min(cap-o[LDK(o)],a.n);if(t<=0)continue;LDpush(o,a.k,t);a.n-=t;n+=t;if(a.n<=0)g.items.splice(g.items.indexOf(e),1)}}
 if(n){if(S.onb)S.onb.mag=1;SND.magin()}return n}
function startHeal(it){if(P.heal)return;P.heal={it,t:DB[it.k].t,tot:DB[it.k].t};P.rel=0;SND.heal(it.k)}
function applyMed(it){const d=DB[it.k];let used=false,decU=false;
 if(d.bleed){const canH=d.bleed>=2||HEAVY_STOP.has(it.k),bl=Object.keys(P.bleed).filter(k=>canH||P.bleed[k]<2).sort((a,b)=>P.bleed[b]-P.bleed[a]);if(bl.length){if(d.bleed>=2){P.bleed={};addLog('모든 출혈 지혈 완료')}else{addLog(`${PN[bl[0]]} ${P.bleed[bl[0]]>=2?'심한 출혈':'출혈'} 지혈`);delete P.bleed[bl[0]]}used=true;if(d.heal)it.hp-=30;else decU=true}else if(Object.keys(P.bleed).length)toast('심한 출혈은 지혈대·지혈 주사기·구급킷이 필요합니다')}
 if(d.heal&&it.hp>0){const amt=Math.min(d.cap,it.hp);let h=0;for(const k of Object.keys(MAXHP)){if(P.hp[k]<=0)continue;const x=Math.min(MAXHP[k]-P.hp[k],amt-h);P.hp[k]+=x;h+=x;if(h>=amt)break}if(h>0){it.hp-=h;used=true}}
 if(d.fix){const fk=Object.keys(P.frac||{})[0];if(fk){delete P.frac[fk];decU=true;used=true;addLog(`${PN[fk]} 골절 고정`)}const k=fk?null:['stomach','larm','rarm','lleg','rleg'].find(k=>P.hp[k]<=0);if(k){P.hp[k]=Math.round(MAXHP[k]*.4);decU=true;used=true;addLog(`${PN[k]} 복구`)}}
 if(d.pain){P.pain=Math.max(P.pain||0,d.pain);decU=true;used=true}
 if(d.stam){P.stam=100;decU=true;used=true;addLog('스태미나 완전 회복')}
 P.buffs=P.buffs||{};
 if(d.hot){P.buffs.hot={r:d.hot.r,t:d.hot.t};decU=true;used=true;addLog(`${d.s}: 지속 재생 ${d.hot.t}초`)}
 if(d.spd){P.buffs.spd={m:d.spd.m,t:d.spd.t};decU=true;used=true;addLog(`${d.s}: 이속 +${Math.round((d.spd.m-1)*100)}% (${d.spd.t}초)`)}
 if(d.stamReg){P.buffs.stamReg={m:d.stamReg.m,t:d.stamReg.t};decU=true;used=true}
 if(d.noBleed){P.bleed={};P.buffs.noBleed=Math.max(P.buffs.noBleed||0,d.noBleed);decU=true;used=true;addLog(`${d.s}: 출혈 면역 ${d.noBleed}초`)}
 if(d.dmgRed){P.buffs.dmgRed={m:d.dmgRed.m,t:d.dmgRed.t};decU=true;used=true;addLog(`${d.s}: 피해 경감 ${d.dmgRed.t}초`)}
 if(decU){if(it.u==null)it.u=d.uses||1;it.u--}
 if(!used)toast('효과가 없습니다');
 if((d.uses&&it.u<=0)||(d.heal&&!d.uses&&it.hp<=0)||(!d.heal&&it.u<=0))removeItem(it);if(invOpen)renderInv()}
function autoHeal(){const items=[];for(const g of aGrids())for(const e of g.items)if(DB[e.it.k].c==='med')items.push(e.it);const f=ks=>{for(const k of ks){const i=items.find(x=>x.k===k);if(i)return i}};
 let it=null;const bleeding=Object.keys(P.bleed).length,broken=['stomach','larm','rarm','lleg','rleg'].some(k=>P.hp[k]<=0)||Object.keys(P.frac||{}).length>0,hurt=Object.keys(MAXHP).some(k=>P.hp[k]>0&&P.hp[k]<MAXHP[k]);
 if(bleeding)it=Object.values(P.bleed).some(v=>v>=2)?f(['zagustin','ahf1m','perfotoran','calok','esmarch','ifak','afak','salewa','grizzly','carkit']):f(['band','zagustin','calok','esmarch','ifak','afak','salewa','grizzly','carkit','ai2_p','xtg12']);if(!it&&broken)it=f(['alu_splint','surv12','surg','cms','splint']);if(!it&&hurt)it=f(['ai2','carkit','ifak','afak','salewa','grizzly','etg','propital','adren']);if(!it&&(P.hp.lleg<=0||P.hp.rleg<=0||P.hp.larm<=0||P.hp.rarm<=0)&&P.pain<=0)it=f(['ibuprofen','goldstar','vaseline','pills','morph','propital','adren','etg','sj6','mule']);
 if(it)startHeal(it);else toast(bleeding||broken||hurt?'맞는 의약품이 없습니다':'치료할 곳이 없습니다')}

// ---------- 경로 (다층 2-Tier BFS: 층 내 BFS + R.links 계단/램프 경유) ----------
function bfsZ(sx,sy,tx,ty,z){
 const W=R.W,N=W*R.H,zz=z||0;if(!walkableZ(tx,ty,zz))return null;
 const prev=new Int32Array(N).fill(-1),q=new Int32Array(N);let h=0,t=0;
 const s=sy*W+sx,goal=ty*W+tx;if(s<0||s>=N||goal<0||goal>=N)return null;
 prev[s]=s;q[t++]=s;
 const D=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
 while(h<t){const c=q[h++];if(c===goal)break;const cx=c%W,cy=c/W|0;for(const[dx,dy]of D){const nx=cx+dx,ny=cy+dy;if(!walkableZ(nx,ny,zz))continue;if(dx&&dy&&(!walkableZ(cx+dx,cy,zz)||!walkableZ(cx,cy+dy,zz)))continue;const n=ny*W+nx;if(prev[n]>=0)continue;prev[n]=c;q[t++]=n}}
 if(prev[goal]<0)return null;const path=[];let c=goal;while(c!==s){path.push({x:(c%W+.5)*T,y:((c/W|0)+.5)*T});c=prev[c]}return path.reverse();
}
function bfs(sx,sy,tx,ty){return bfsZ(sx,sy,tx,ty,0)}
function reqPath(e,g){
 if(R.pathBudget<=0)return 2;R.pathBudget--;
 const ez=e.z||0,gz=g.z!=null?g.z:ez;
 if(ez===gz){const p=bfsZ(e.x/T|0,e.y/T|0,g.x/T|0,g.y/T|0,ez);if(!p||!p.length)return 0;e.path=p;e.stuck=0;return 1}
 // 다른 층이면 가장 가까운 연결 링크(계단/램프)를 경유
 const stepZ=gz>ez?ez+1:ez-1;
 const cands=[];
 for(const lk of R.links||[]){
  let ex,ey,ox,oy,toZ;
  if(lk.fromZ===ez&&lk.toZ===stepZ){ex=lk.bx;ey=lk.by;ox=lk.tx;oy=lk.ty;toZ=lk.toZ}
  else if(lk.toZ===ez&&lk.fromZ===stepZ){ex=lk.tx;ey=lk.ty;ox=lk.bx;oy=lk.by;toZ=lk.fromZ}
  else continue;
  const d=hyp(e.x-(ex+.5)*T,e.y-(ey+.5)*T)+hyp(g.x-(ox+.5)*T,g.y-(oy+.5)*T)*.5;
  cands.push({ex,ey,ox,oy,toZ,d});
 }
 cands.sort((a,b)=>a.d-b.d);
 for(const best of cands){
  const p=bfsZ(e.x/T|0,e.y/T|0,best.ex,best.ey,ez);
  if(!p)continue;
  p.push({x:(best.ox+.5)*T,y:(best.oy+.5)*T,portalZ:best.toZ});
  e.path=p;e.stuck=0;return 1;
 }
 return 0;
}
function follow(e,spd,dt){if(!e.path||!e.path.length)return true;const n=e.path[0],dx=n.x-e.x,dy=n.y-e.y,d=hyp(dx,dy);
 if(d<10){if(n.portalZ!=null){e.z=n.portalZ;e.x=n.x;e.y=n.y;e.path=null;return false}e.path.shift();return !e.path.length}
 // AI가 닫힌 일반 문에 다가가면 자동으로 열고 통과
 if(R.doors&&R.doors.length){const ez=e.z||0;for(const dr of R.doors){if(dr.open||dr.locked||(dr.z||0)!==ez)continue;if(hyp(dr.x-e.x,dr.y-e.y)<46){toggleDoor(dr,true);break}}}
 const ox=e.x,oy=e.y;moveC(e,dx/d*spd*dt,dy/d*spd*dt);e.face=turn(e.face,Math.atan2(dy,dx),6*dt);e.moving=true;
 if(hyp(e.x-ox,e.y-oy)<spd*dt*.3){e.stuck+=dt;if(e.stuck>1.2){e.path=null;return true}}else e.stuck=0;return false}
function moveC(o,dx,dy){
 if(o!==P&&(dx||dy))o.wasMoving=true;
 const gc=R&&R.geoC;
 if(!gc){o.x+=dx;resolve(o,dx,0);o.y+=dy;resolve(o,0,dy);return}
 const dist=hyp(dx,dy),steps=Math.max(1,Math.ceil(dist/(o.r*.6)));
 const sx=dx/steps,sy=dy/steps;
 for(let st=0;st<steps;st++){o.x+=sx;o.y+=sy;resolveGeo(o)}
}
function resolveGeo(o){
 const gc=R.geoC,r=o.r,z=o.z||0,gr=(gc.layers&&gc.layers[z])||(z?gc.g1:gc.g0);if(!gr)return;const gw=gr.gw,gh=gr.gh;
 for(let it=0;it<3;it++){
  const x0=clamp(Math.floor((o.x-r-2)/GCELL),0,gw-1),x1=clamp(Math.floor((o.x+r+2)/GCELL),0,gw-1);
  const y0=clamp(Math.floor((o.y-r-2)/GCELL),0,gh-1),y1=clamp(Math.floor((o.y+r+2)/GCELL),0,gh-1);
  let moved=false;
  for(let cy=y0;cy<=y1;cy++)for(let cx=x0;cx<=x1;cx++){
   const ci=cy*gw+cx,ss=gr.s[ci];
   for(let i=0;i<ss.length;i++){
    const sg=ss[i];if(!sg.s||(sg.door&&sg.door.open))continue;
    const vx=sg.bx-sg.ax,vy=sg.by-sg.ay,l2=vx*vx+vy*vy;if(l2<1e-6)continue;
    const t=clamp(((o.x-sg.ax)*vx+(o.y-sg.ay)*vy)/l2,0,1);
    const px=sg.ax+vx*t,py=sg.ay+vy*t,dx=o.x-px,dy=o.y-py,d2=dx*dx+dy*dy;
    if(d2<r*r){
     if(d2>1e-8){const d=Math.sqrt(d2),p=(r-d)/d;o.x+=dx*p;o.y+=dy*p}
     else{const inv=1/Math.sqrt(l2);o.x+=-vy*inv*r;o.y+=vx*inv*r}
     moved=true;
    }
   }
   if(z===0){
    const cc=gr.c[ci];
    for(let i=0;i<cc.length;i++){
     const c=cc[i],dx=o.x-c.x,dy=o.y-c.y,mr=r+c.r,d2=dx*dx+dy*dy;
     if(d2<mr*mr&&d2>1e-8){const d=Math.sqrt(d2),p=(mr-d)/d;o.x+=dx*p;o.y+=dy*p;moved=true}
    }
   }
  }
  if(!moved)break;
 }
 o.x=clamp(o.x,r,R.W*T-r);o.y=clamp(o.y,r,R.H*T-r);
}
function resolve(o,dx,dy){const r=o.r,x0=(o.x-r)/T|0,x1=(o.x+r)/T|0,y0=(o.y-r)/T|0,y1=(o.y+r)/T|0,z=o.z||0;
 for(let ty=y0;ty<=y1;ty++)for(let tx=x0;tx<=x1;tx++){const blk=!walkableZ(tx,ty,z);if(!blk)continue;const L=tx*T,Rr=L+T,Tp=ty*T,B=Tp+T;
  const cx=clamp(o.x,L,Rr),cy=clamp(o.y,Tp,B);if((o.x-cx)**2+(o.y-cy)**2>=r*r)continue;
  if(dx>0)o.x=L-r;else if(dx<0)o.x=Rr+r;else if(dy>0)o.y=Tp-r;else if(dy<0)o.y=B+r}}

// ---------- 시야 ----------
const FOVH=1.18,VR=1480,NEAR=185;
const wHasLight=()=>{const w=curW();return !!(w&&wst(w).light)};
const hasLight=()=>!!(P&&P.light&&wHasLight());
const hHasNVG=()=>!!(S.eq.helmet&&DB[S.eq.helmet.k].nvg);
const hasNVG=()=>!!(P&&P.nvg&&hHasNVG());
function toggleLight(){if(state!=='raid'||!R||paused||invOpen)return;if(!wHasLight())return toast('현재 무기에 손전등이 없습니다');P.light=!P.light;SND.click();addLog(P.light?'손전등 켬':'손전등 끔')}
function toggleNVG(){if(state!=='raid'||!R||paused||invOpen)return;if(!hHasNVG())return toast('야시경 헬멧을 착용하지 않았습니다');P.nvg=!P.nvg;SND.nvg(P.nvg);addLog(P.nvg?'야시경 켬':'야시경 끔')}
function castRay(x,y,a,max,z){
 const c=Math.cos(a),s=Math.sin(a),zz=z==null?(P?P.z||0:0):z;
 if(R&&R.geoC)return rayHit(R,x,y,x+c*max,y+s*max,zz,'opq').t*max;
 for(let d=0;d<max;d+=6)if(opqZ(x+c*d,y+s*d,zz))return d+4;return max;
}
function visPoly(ox,oy,a0,a1,maxR,z,full){
 const angs=[],span=full?PI*2:(a1-a0),nUni=touchMode?(full?48:40):(full?72:Math.max(40,Math.ceil(span/.042)));
 for(let i=0;i<=nUni;i++)angs.push(a0+span*i/nUni);
 const gc=R&&R.geoC;
 if(gc){
  const zz=z||0,gr=(gc.layers&&gc.layers[zz])||(zz?gc.g1:gc.g0);
  if(gr){
   const gw=gr.gw,gh=gr.gh,cR=touchMode?Math.min(maxR,780):maxR;
   const x0=clamp(Math.floor((ox-cR)/GCELL),0,gw-1),x1=clamp(Math.floor((ox+cR)/GCELL),0,gw-1);
   const y0=clamp(Math.floor((oy-cR)/GCELL),0,gh-1),y1=clamp(Math.floor((oy+cR)/GCELL),0,gh-1);
   const seenV=new Set(),r2=cR*cR;
   const addV=(vx,vy)=>{
    const dx=vx-ox,dy=vy-oy;if(dx*dx+dy*dy>r2)return;
    const k=((vx|0)*65536)+(vy|0);if(seenV.has(k))return;seenV.add(k);
    let a=Math.atan2(dy,dx);
    if(full){a=((a-a0)%(PI*2)+PI*2)%(PI*2)+a0;angs.push(a-.0006,a,a+.0006)}
    else{
     let rel=a-a0;while(rel<0)rel+=PI*2;while(rel>=PI*2)rel-=PI*2;
     if(rel<=span){const aa=a0+rel;if(aa-.0006>a0)angs.push(aa-.0006);angs.push(aa);if(aa+.0006<a1)angs.push(aa+.0006)}
    }
   };
   for(let cy=y0;cy<=y1;cy++)for(let cx=x0;cx<=x1;cx++){
    const ss=gr.s[cy*gw+cx];
    for(let i=0;i<ss.length;i++){
     const sg=ss[i];if(!sg.o||(sg.door&&sg.door.open))continue;
     addV(sg.ax,sg.ay);addV(sg.bx,sg.by);
    }
   }
  }
 }
 angs.sort((a,b)=>a-b);
 const pts=[];let prev=-1e9;
 for(let i=0;i<angs.length;i++){
  const a=angs[i];if(a-prev<1e-4)continue;prev=a;
  pts.push([a,castRay(ox,oy,a,maxR,z)]);
 }
 return pts;
}
function sliceVis(allPts,ctrA,halfA,capR){
 const a0=ctrA-halfA,a1=ctrA+halfA,out=[];
 const sample=ang=>{
  // allPts는 [0..2PI) 기준 정렬됨
  const na=((ang%(PI*2))+PI*2)%(PI*2);
  let lo=0,hi=allPts.length-1;
  while(lo<hi){const m=(lo+hi)>>1;if(allPts[m][0]<na)lo=m+1;else hi=m}
  const p1=allPts[lo],p0=allPts[(lo-1+allPts.length)%allPts.length];
  let da=p1[0]-p0[0];if(da<=0)da+=PI*2;
  let t=(na-p0[0]);if(t<0)t+=PI*2;
  const d=p0[1]+(p1[1]-p0[1])*clamp(t/Math.max(1e-5,da),0,1);
  return Math.min(capR,d);
 };
 out.push([a0,sample(a0)]);
 const n0=((a0%(PI*2))+PI*2)%(PI*2),span=halfA*2;
 const mid=[];
 for(let i=0;i<allPts.length;i++){
  let rel=allPts[i][0]-n0;if(rel<0)rel+=PI*2;
  if(rel>1e-4&&rel<span-1e-4)mid.push([a0+rel,Math.min(capR,allPts[i][1])]);
 }
 mid.sort((a,b)=>a[0]-b[0]);
 for(let i=0;i<mid.length;i++)out.push(mid[i]);
 out.push([a1,sample(a1)]);
 return out;
}
function inSmoke(ax,ay,bx,by,zA,zB){if(!R||!R.smokes||!R.smokes.length)return false;const dx=bx-ax,dy=by-ay,l2=dx*dx+dy*dy;if(l2<2025)return false;const za=zA||0,zb=zB!=null?zB:za;for(const s of R.smokes){const sz=s.z||0;if(sz!==za&&sz!==zb)continue;const t=clamp(((s.x-ax)*dx+(s.y-ay)*dy)/l2,0,1);if((ax+dx*t-s.x)**2+(ay+dy*t-s.y)**2<(s.r*.72)**2)return true}return false}
function weatherVisMul(z){
 if(!R||!R.weather||R.isRange||(z||0)<0)return 1;
 const w=R.weather,m=k=>k==='fog'?.62:k==='rain'?.76:1;
 return m(w.cur)+(m(w.next)-m(w.cur))*clamp(w.blend,0,1);
}
function weatherRain(){if(!R||!R.weather||R.isRange)return 0;const w=R.weather;return(w.cur==='rain'?1-w.blend:0)+(w.next==='rain'?w.blend:0)}
function weatherFog(){if(!R||!R.weather||R.isRange)return 0;const w=R.weather;return(w.cur==='fog'?1-w.blend:0)+(w.next==='fog'?w.blend:0)}
function seen(x,y,tz){const pz=P.z||0,z=tz||0;
 if(pz!==z&&!canCrossFloor(P.x,P.y,pz,x,y,z))return false;
 const d=hyp(x-P.x,y-P.y),nvg=hasNVG(),lt=hasLight(),darkEnv=R.night||pz<0,wMul=isIndoor(P.x,P.y,pz)?(1-(1-weatherVisMul(pz))*.35):weatherVisMul(pz);
 const near=darkEnv&&!nvg?(pz<0?150:135):NEAR;if(d<near)return(losCross(P.x,P.y,pz,x,y,z,'opq')&&!inSmoke(P.x,P.y,x,y,pz,z))||(d<55&&pz===z);
 const ang=Math.abs(angD(P.a,Math.atan2(y-P.y,x-P.x)));
 const curFov=R.visFov||FOVH;
 if(darkEnv&&!nvg){const okBeam=lt&&d<=940*wMul&&ang<=.50;const okDim=d<=(pz<0?470:410)*wMul&&ang<=curFov+.34;if(!okBeam&&!okDim)return false}
 else{
  const vr=(R.night?1350:VR)*(pz>=2?1.25:pz===1?1.15:1)*(R.visRangeMul||1)*wMul;
  const okMain=d<=vr&&ang<=curFov+.18;
  const okPeri=d<=vr*.90&&ang<=curFov+.42;
  if(!okMain&&!okPeri)return false;
 }
 return losCross(P.x,P.y,pz,x,y,z,'opq')&&!inSmoke(P.x,P.y,x,y,pz,z)}
function canSee(e,t){if(e.blind>0||e.stun>0)return false;const ez=e.z||0,tz=t.z||0;
 if(ez!==tz&&!canCrossFloor(e.x,e.y,ez,t.x,t.y,tz))return false;
 const tt=ET[e.type];const d=hyp(t.x-e.x,t.y-e.y);const snk=t===P&&P.sneak;let rng=tt.sight*(snk?.82:(t===P?P.moving:t.moving)?1:.86)*weatherVisMul(ez);
 if(R.night||ez<0){rng*=(e.fac==='pmc'||e.fac==='raider')?.72:.58;if(t===P&&hasLight())rng*=1.48}
 if(t===P){const cw=curW();if(cw&&cw.mods&&cw.mods.tac&&!R.night)rng*=1.12}
 if(d>rng)return false;if(d>110&&e.alertT<=0&&Math.abs(angD(e.face,Math.atan2(t.y-e.y,t.x-e.x)))>1.1)return false;return losCross(e.x,e.y,ez,t.x,t.y,tz,'opq')&&!inSmoke(e.x,e.y,t.x,t.y,ez,tz)}
function findTgt(e){let best=null,bd=1e9;const chk=t=>{const d=hyp(t.x-e.x,t.y-e.y)-(t===e.tgt?160:0);if(d<bd&&canSee(e,t)){bd=d;best=t}};if(!R.dead&&!P.gone&&hostile(e,P))chk(P);for(const q of R.peers||[])if(!q.dead&&hostile(e,q))chk(q);for(const o of R.enemies)if(o!==e&&!o.dead&&hostile(e,o))chk(o);return best}

// ---------- 입력 ----------
const keys={};let mouse={x:innerWidth/2,y:innerHeight/2,down:false,right:false};
let touchMode=matchMedia('(pointer:coarse)').matches;const TL={id:null,ox:0,oy:0,x:0,y:0},TR={id:null,ox:0,oy:0,x:0,y:0};let tAds=false;
addEventListener('keydown',e=>{if(state!=='raid'||!R||!P)return;const k=e.key.toLowerCase();
 if(k==='escape'){if(e.repeat)return;e.preventDefault();e.stopPropagation();if(invOpen)closeInv();else if(R.showMap)R.showMap=false;else if(paused||NET.pz)resume();else pauseGame();setTimeout(()=>{if(!paused)focusGame()},0);return}
 if(paused||NET.pz)return;
 if(k==='tab'||k==='i'){if(e.repeat||P.gone)return;e.preventDefault();invOpen?closeInv():openInv();return}
 if(invOpen)return;
 if(k==='m'){if(e.repeat)return;R.showMap=!R.showMap;if(R.showMap){R.mapFloor=P.z||0;if(S.onb)S.onb.map=1}return}
 if(R.showMap){if(k==='b'&&R.minis&&R.minis[-1]){R.mapFloor=-1;return}if(k==='1'&&R.minis&&R.minis[0]){R.mapFloor=0;return}if(k==='2'&&R.minis&&R.minis[1]){R.mapFloor=1;return}if(k==='3'&&R.minis&&R.minis[2]){R.mapFloor=2;return}}
 if(P.gone)return;
 keys[k]=true;if(e.repeat)return;
 if(k==='c'){P.sneak=!P.sneak;if(S.onb)S.onb.sneak=1;addLog(P.sneak?'은신 걷기 켜짐 [C]':'은신 걷기 해제');return}
 if(k==='t'){const cw_=curW();if(cw_&&cw_.jam)clearJam();else magCheck();return}
 if(k==='x'){meleeAttack();return}
 if(k==='b'){const d_=nearDoor();if(d_)breachDoor(d_);else toggleFM();return}
 if(k==='r')reloadKey();if(k==='f')interact();if(k==='g')throwNade();if(k==='v')placeTacPing();if(k==='l')toggleLight();if(k==='n')toggleNVG();if(k==='h')autoHeal();if(k==='1'&&S.eq.primary)swapTo('primary');if(k==='2'&&S.eq.primary2)swapTo('primary2');if(k==='3'&&S.eq.secondary)swapTo('secondary');if(k==='q')cycleW()});
addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=false});
let paused=false;function pauseGame(){for(const k in keys)keys[k]=false;mouse.down=mouse.right=false;TL.id=TR.id=null;tAds=false;if(P)P.trig=false;if(state==='raid'&&!paused){if(NET.live)NET.pz=true;else paused=true;const ps=$('#pstat'),q=$('#pquit');if(ps&&R&&P)ps.textContent=R.isRange?'은신처 사격장 · 장비/탄약 소모 없음':`${R.cfg.n} · ${Z_NAME(P.z||0)} · 사살 ${R.kills} · 소지품 ₽${fmtK(carriedValue())}`;if(q){q.textContent=R&&R.isRange?'사격장 나가기 (은신처로)':'작전 포기';delete q.dataset.c}$('#pause').classList.remove('hide')}}
addEventListener('blur',()=>{if(state==='raid'&&!invOpen)pauseGame();else{for(const k in keys)keys[k]=false;mouse.down=mouse.right=false;TL.id=TR.id=null;tAds=false;if(P)P.trig=false}});document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseGame()});
function resume(){NET.pz=false;paused=false;$('#pause').classList.add('hide');last=performance.now();focusGame();const q=$('#pquit');q.textContent='작전 포기';delete q.dataset.c}
$('#presume').onclick=resume;
const VOLS=[0,.35,.7,1];function volLabel(){const t=SV()===0?'소리 끔':`소리 ${Math.round(SV()*100)}%`;$('#volb').textContent=t;$('#volp').textContent=t}
function volNext(){const i=VOLS.indexOf(SV());setVol(VOLS[(i+1)%VOLS.length]);volLabel();SND.click()}$('#volb').onclick=volNext;$('#volp').onclick=volNext;setTimeout(volLabel,0);$('#pquit').onclick=()=>{const q=$('#pquit');if(R&&R.isRange){exitRange();return}if(q.dataset.c){paused=false;$('#pause').classList.add('hide');R.quit=true;endRaid('mia');q.textContent='작전 포기';delete q.dataset.c}else{q.dataset.c=1;q.textContent='한 번 더 누르면 포기 (장비를 잃음)'}};
addEventListener('mousemove',e=>{mouse.x=e.clientX;mouse.y=e.clientY});
function handleMapTap(cx,cy){
 if(!R||!R.showMap)return false;
 if(R._mapBtns){
  for(const b of R._mapBtns){
   if(cx>=b.x&&cx<=b.x+b.w&&cy>=b.y&&cy<=b.y+b.h){
    if(b.close){R.showMap=false}else{R.mapFloor=b.z}
    SND.click&&SND.click();buzz(5);return true;
   }
  }
 }
 const fls=[-1,0,1,2].filter(z=>R.minis&&R.minis[z]);
 if(fls.length>1){const cur=R.mapFloor!=null?R.mapFloor:(P.z||0);R.mapFloor=fls[(fls.indexOf(cur)+1)%fls.length];SND.click&&SND.click();buzz(5)}
 return true;
}
cv.addEventListener('mousedown',e=>{if(R&&R.showMap&&e.button===0){handleMapTap(e.clientX,e.clientY);return}if(e.button===0)mouse.down=true;if(e.button===2)mouse.right=true;audioInit()});
addEventListener('mouseup',e=>{if(e.button===0)mouse.down=false;if(e.button===2)mouse.right=false});
cv.addEventListener('contextmenu',e=>e.preventDefault());
function cycleW(){const L=['primary','primary2','secondary'].filter(x=>S.eq[x]);if(L.length<2)return;swapTo(L[(L.indexOf(P.wi)+1)%L.length])}
function swapTo(sl){if(!S.eq[sl]||P.wi===sl)return;P.wi=sl;P.rel=0;P.cool=.4}
const SR=60;let fireId=null;
function setTouch(on){const ch=touchMode!==on;touchMode=on;document.body.classList.toggle('touch',on);if(state==='raid')$('#touch').classList.toggle('hide',!on);if(ch&&state==='raid')resize();placeIdle()}
function placeIdle(){const l=$('#idL'),r=$('#idR'),pt=innerHeight>innerWidth,dx=pt?innerWidth*.25:Math.max(110,innerWidth*.16),y=innerHeight-(pt?115:110);l.style.left=dx+'px';l.style.top=y+'px';r.style.left=innerWidth-dx+'px';r.style.top=y+'px'}
addEventListener('resize',placeIdle);
function stkDraw(S_){const st=$(S_===TL?'#stkL':'#stkR'),idl=$(S_===TL?'#idL':'#idR');if(S_.id===null){st.style.display='none';idl.style.display='block';st.className='stk';return}
 idl.style.display='none';st.style.display='block';st.style.left=S_.ox+'px';st.style.top=S_.oy+'px';const dx=S_.x-S_.ox,dy=S_.y-S_.oy,m=Math.min(1,hyp(dx,dy)/SR),a=Math.atan2(dy,dx);
 st.querySelector('i').style.transform=`translate(${Math.cos(a)*m*SR*.8}px,${Math.sin(a)*m*SR*.8}px)`;st.className='stk'+(S_===TL&&m>.92?' run':'')+(S_===TR&&m>.72?' shoot':'')}
cv.addEventListener('touchstart',e=>{e.preventDefault();audioInit();if(!touchMode)setTouch(true);
 if(R&&R.showMap){const t0=e.changedTouches&&e.changedTouches[0];handleMapTap(t0?t0.clientX:-1,t0?t0.clientY:-1);return}
 const live=new Set([...e.touches].map(t=>t.identifier));for(const S_ of [TL,TR])if(S_.id!==null&&!live.has(S_.id)){S_.id=null;stkDraw(S_)}
 for(const t of e.changedTouches){const S_=t.clientX<innerWidth*.45?TL:TR;if(S_.id!==null)continue;S_.id=t.identifier;S_.t0=performance.now();S_.ox=S_.x=t.clientX;S_.oy=S_.y=t.clientY;stkDraw(S_)}},{passive:false});
cv.addEventListener('touchmove',e=>{e.preventDefault();for(const t of e.changedTouches)for(const S_ of [TL,TR])if(S_.id===t.identifier){S_.x=t.clientX;S_.y=t.clientY;const dx=S_.x-S_.ox,dy=S_.y-S_.oy,d=hyp(dx,dy);if(S_===TL&&d>SR*1.15){S_.ox=S_.x-dx/d*SR*1.15;S_.oy=S_.y-dy/d*SR*1.15}stkDraw(S_)}},{passive:false});
const tend=e=>{for(const t of e.changedTouches)for(const S_ of [TL,TR])if(S_.id===t.identifier){if(S_===TR&&performance.now()-S_.t0<220&&hyp(S_.x-S_.ox,S_.y-S_.oy)<12&&P)P.tapFire=true;S_.id=null;stkDraw(S_)}};
cv.addEventListener('touchend',tend);cv.addEventListener('touchcancel',tend);
document.querySelectorAll('#touch .tb').forEach(b=>{b.addEventListener('touchstart',e=>{e.preventDefault();e.stopPropagation();audioInit();const k=b.dataset.k;
  if(k==='fire'){fireId=e.changedTouches[0].identifier;b.classList.add('on');return}
  if(k==='inv'){invOpen?closeInv():openInv()}if(k==='map'){R.showMap=!R.showMap;if(R.showMap)R.mapFloor=P.z||0}if(k==='pause'){pauseGame()}if(k==='r')reloadKey();if(k==='fm')toggleFM();if(k==='g')throwNade();if(k==='light')toggleLight();if(k==='nvg')toggleNVG();if(k==='h')autoHeal();if(k==='x')meleeAttack();if(k==='q')cycleW();if(k==='ads'){tAds=!tAds;b.classList.toggle('pri',tAds)}buzz(5)},{passive:false});
 if(b.dataset.k==='fire'){const up=e=>{for(const t of e.changedTouches)if(t.identifier===fireId){fireId=null;b.classList.remove('on')}};b.addEventListener('touchend',up);b.addEventListener('touchcancel',up)}});
$('#tuse').addEventListener('touchstart',e=>{e.preventDefault();e.stopPropagation();interact();buzz(5)},{passive:false});$('#tuse').onclick=()=>interact();
function buzz(ms){try{if(touchMode&&navigator.vibrate)navigator.vibrate(ms)}catch(e){}}
const stick=S_=>{if(S_.id===null)return{x:0,y:0,m:0};const dx=S_.x-S_.ox,dy=S_.y-S_.oy,d=hyp(dx,dy),m=Math.min(1,d/SR);return d<6?{x:0,y:0,m:0}:{x:dx/d*m,y:dy/d*m,m,a:Math.atan2(dy,dx)}};
function assist(a,cone){let best=null,bd=cone,be=null;for(const e of R.enemies){if(e.dead||!e.vis)continue;const d=hyp(e.x-P.x,e.y-P.y);if(d>1100)continue;const ea=Math.atan2(e.y-P.y,e.x-P.x),df=Math.abs(angD(a,ea))+d/4000;if(df<bd){bd=df;best=ea;be=e}}P.lock=be;return best==null?a:best}
function nearCont(){let best=null,bd=72,pz=P.z||0;for(const c of R.conts){if((c.z||0)!==pz)continue;const d=hyp(c.x-P.x,c.y-P.y);if(d<bd&&(c.type!=='pile'||c.grid.items.length)){bd=d;best=c}}return best}
function nearDoor(){if(!R||!R.doors)return null;const pz=P.z||0;let best=null,bd=78;for(const d of R.doors){if((d.z||0)!==pz)continue;const dist=hyp(d.x-P.x,d.y-P.y)+(d.open?14:0);if(dist<bd){bd=dist;best=d}}return best}
function toggleDoor(d,forceOpen,fromNet){
 const next=forceOpen!=null?!!forceOpen:!d.open;
 if(d.open===next)return;
 d.open=next;
 if(!next&&P&&(P.z||0)===(d.z||0)&&hyp(P.x-d.x,P.y-d.y)<24){
  const a=Math.atan2(P.y-d.y,P.x-d.x)||0;P.x=d.x+Math.cos(a)*26;P.y=d.y+Math.sin(a)*26;resolveGeo(P);
 }
 SND.door(next,d.x,d.y,d.z||0);
 if(!fromNet)alertAt(d.x,d.y,(P&&P.sneak)?110:260,P,d.z||0);
 if(!fromNet&&NET.live){const idx=R.doors.indexOf(d);if(idx>=0){if(NET.mode==='guest')NET.send(NET.hostConn,{t:'dr',i:idx,o:next?1:0});else NET.ev.push(['dr',idx,next?1:0])}}
}
function findKey(need){const walk=(g,k)=>{for(const e of g.items){if(e.it.k===k)return{g,e,master:k==='redcard'};for(const gg of itemGrids(e.it)){const r=walk(gg,k);if(r)return r}}return null};
 for(const g of pGrids()){const r=walk(g,need);if(r)return r}
 for(const g of pGrids()){const r=walk(g,'redcard');if(r)return r}
 return null}
function placeTacPing(){if(state!=='raid'||!R||paused||invOpen||P.gone)return;
 const pz=P.z||0;
 const wx=touchMode?(P.x+Math.cos(P.a)*200):(R.camX+(mouse.x-VX-VW/2)*DPR/PX/K);
 const wy=touchMode?(P.y+Math.sin(P.a)*200):(R.camY+(mouse.y-VY-VH/2)*DPR/PX/K);
 R.tPings=R.tPings||[];
 R.tPings.push({x:wx,y:wy,z:pz,name:NET.name||'나',t:6});
 if(R.tPings.length>6)R.tPings.shift();
 SND.beep(2);
 if(NET.live&&NET.game==='coop')NET.onPing(wx,wy,pz);
}
function clearJam(){
 const w=curW();if(!w||!w.jam||P.jamT>0||P.heal||P.mount)return;
 P.rel=0;P.jamT=1.5;P.jamTot=1.5;SND.bolt();addLog('탄걸림 제거 중... (1.5초)');
}
function nearMount(){if(!R||!R.mounts)return null;const pz=P.z||0;let best=null,bd=62;for(const m of R.mounts){if((m.z||0)!==pz)continue;const dist=hyp(m.x-P.x,m.y-P.y);if(dist<bd){bd=dist;best=m}}return best}
function breachDoor(d){
 if(!d||P.gone||P.mount)return;
 if(d.locked){SND.door(0,d.x,d.y,d.z||0);toast('잠긴 문은 강제 개방할 수 없습니다 (열쇠 필요)');return}
 if(d.open)return;
 d.open=true;d.anim=1;
 SND.breach(d.x,d.y,d.z||0);
 alertAt(d.x,d.y,680,P,d.z||0);
 for(let i=0;i<10;i++)R.fx.push({k:'dust',x:d.x+rnd(-12,12),y:d.y+rnd(-12,12),z:d.z||0,vx:rnd(-80,80),vy:rnd(-80,80),t:rnd(.3,.6)});
 let stunned=0;
 for(const e of NET.nohit?[]:R.enemies){
  if(e.dead||(e.z||0)!==(d.z||0))continue;
  if(hyp(e.x-d.x,e.y-d.y)<135){e.stun=1.6;e.sees=false;e.tgt=null;e.nadeWind=0;stunned++;R.ft.push({x:e.x,y:e.y-14,t:1,s:'경직!',c:'#ffd84a'})}
 }
 if(NET.live){const idx=R.doors.indexOf(d);if(idx>=0){if(NET.mode==='guest')NET.send(NET.hostConn,{t:'dr',i:idx,o:1,br:1});else NET.ev.push(['dr',idx,1])}}
 addLog(`💥 문 강제 개방!${stunned?` (적 ${stunned}명 경직)`:''}`);
}
function interact(){if(invOpen){closeInv();return}if(R.act||P.gone)return;
 if(P.mount){P.mount=null;SND.equip();addLog('거치 화기에서 내림');return}
 const mt=nearMount();if(mt){P.mount=mt;P.rel=0;P.heal=null;P.jamT=0;P.x=mt.x-Math.cos(mt.baseA)*14;P.y=mt.y-Math.sin(mt.baseA)*14;P.a=mt.a;SND.equip();addLog(`🎯 ${mt.name} 탑승 (${mt.ammo}/${mt.maxAmmo}) · [F] 해제`);return}
 const d=nearDoor();if(d){
  if(d.locked&&d.key){const kf=findKey(d.key);if(!kf){toast(`${DB[d.key].n} 또는 레드 키카드가 필요합니다`);return}R.act={d,kf,t:1.4,tot:1.4};SND.click();return}
  toggleDoor(d);return;
 }
 const c=nearCont();if(!c)return;if(c.searched||!(c.t>.3))return openInv(c);startSearch(c)}
// 단계적 수색: 인벤토리를 바로 열고 칸을 위→아래 순서로 하나씩 공개. 창을 닫거나 멀어지면 멈췄다가 다시 열면 이어서
function startSearch(c){if(!c.srch){const its=c.grid.items.slice().sort((a,b)=>a.y-b.y||a.x-b.x).map(e=>e.it);c.srch={q:its,all:new Set(its),rev:new Set(),t:.45,per:clamp(c.t/Math.max(1,its.length)*1.1,.35,1)}}openInv(c)}
const hiddenIt=(c,it)=>!!(c&&c.srch&&!c.searched&&c.srch.all.has(it)&&!c.srch.rev.has(it));
function updSearch(dt){const c=R.open;if(!c||!c.srch||!invOpen)return;if(c.searched){c.srch=null;return}const s_=c.srch;s_.t-=dt;if(s_.t>0)return;s_.t=s_.per;const it=s_.q.find(x=>!s_.rev.has(x)&&c.grid.items.some(e=>e.it===x));if(it){s_.rev.add(it);SND.rustle()}else{c.searched=true;c.srch=null;SND.click()}renderInv()}

// ---------- 오디오 (다층 공간음향 · 구경별 총성 · 파형 포화 · 디테일 폴리 · 환경음) ----------
let AC=null,LPF=null,MG=null,REV=null,NB=null,SAT=null,ambG=null,ambF=null;const SV=()=>S.vol==null?.7:S.vol;
function audioInit(){if(AC){if(AC.state==='suspended')AC.resume();return}try{AC=new(window.AudioContext||window.webkitAudioContext)();
 const comp=AC.createDynamicsCompressor();comp.threshold.value=-12;comp.knee.value=10;comp.ratio.value=4.5;comp.attack.value=.003;comp.release.value=.14;
 MG=AC.createGain();MG.gain.value=SV();LPF=AC.createBiquadFilter();LPF.type='lowpass';LPF.frequency.value=20000;MG.connect(LPF);LPF.connect(comp);comp.connect(AC.destination);
 // 2초 노이즈 버퍼
 const len=AC.sampleRate*2;NB=AC.createBuffer(1,len,AC.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<len;i++)d[i]=Math.random()*2-1;
 // 소프트 클립 포화 커브 (총성·폭발 펀치감)
 const sc=new Float32Array(256);for(let i=0;i<256;i++){const x=i*2/255-1;sc[i]=Math.tanh(x*2.6)}
 SAT=AC.createWaveShaper();SAT.curve=sc;SAT.oversample='2x';SAT.connect(MG);
 // 스테레오 공간 잔향 (IR)
 const il=AC.sampleRate*1.7|0,ib=AC.createBuffer(2,il,AC.sampleRate);for(let c=0;c<2;c++){const x=ib.getChannelData(c);for(let i=0;i<il;i++)x[i]=(Math.random()*2-1)*Math.pow(1-i/il,2.8)}
 REV=AC.createConvolver();REV.buffer=ib;const rg=AC.createGain();rg.gain.value=.34;REV.connect(rg);rg.connect(MG);
 // 베이스 환경음 (바람/실내공조/지하드론)
 const src=AC.createBufferSource();src.buffer=NB;src.loop=true;ambF=AC.createBiquadFilter();ambF.type='lowpass';ambF.frequency.value=360;ambG=AC.createGain();ambG.gain.value=0;src.connect(ambF);ambF.connect(ambG);ambG.connect(MG);src.start()}catch(e){AC=null}}
addEventListener('pointerdown',audioInit,{capture:true});addEventListener('keydown',audioInit,{capture:true});
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button');if(b&&!b.disabled&&!b.closest('#touch'))SND.click()},true);
document.addEventListener('pointerover',e=>{if(e.pointerType!=='mouse')return;const b=e.target.closest&&e.target.closest('button,.it,.slot.full');if(b&&b!==hovEl){hovEl=b;SND.hover()}},true);let hovEl=null;
function setVol(v){S.vol=v;save();if(MG)MG.gain.value=v}
function V(o){if(!AC||SV()<=0||(o.v!=null&&o.v<=.001))return;try{const t=AC.currentTime+(o.at||0);let src;
 if(o.n){src=AC.createBufferSource();src.buffer=NB;src.loop=true;src.playbackRate.value=o.rate||1}else{src=AC.createOscillator();src.type=o.w||'sine';src.frequency.setValueAtTime(Math.max(18,o.f),t);if(o.f2)src.frequency.exponentialRampToValueAtTime(Math.max(18,o.f2),t+o.d)}
 let node=src;const fv=o.lp||o.hp||o.bp;if(fv){const f=AC.createBiquadFilter();f.type=o.lp?'lowpass':o.hp?'highpass':'bandpass';f.frequency.setValueAtTime(Math.max(30,fv),t);if(o.f2f)f.frequency.exponentialRampToValueAtTime(Math.max(30,o.f2f),t+o.d);if(o.q)f.Q.value=o.q;node.connect(f);node=f}
 const g=AC.createGain(),v=Math.max(.0002,o.v==null?.2:o.v);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+(o.a||.003));g.gain.exponentialRampToValueAtTime(.0001,t+o.d);node.connect(g);node=g;
 if(o.dl){const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=o.dl;node.connect(f);node=f}
 if(o.pan&&AC.createStereoPanner){const p=AC.createStereoPanner();p.pan.value=clamp(o.pan,-1,1);node.connect(p);node=p}
 node.connect(o.sat&&SAT?SAT:MG);if(o.rev){const sg=AC.createGain();sg.gain.value=o.rev;node.connect(sg);sg.connect(REV)}
 src.start(t,o.n?Math.random()*1.2:0);src.stop(t+o.d+.06)}catch(e){}}
function blip(f,dur,v){V({f,d:dur,v:v||.05,w:'square'})}
function sp(x,y,maxd,z){if(!P||!R||x==null)return{k:1,pan:0,dl:null,rev:.1,at:0,d:0};
 const dx=x-P.x,d=hyp(dx,y-P.y),m=maxd||1800,pz=P.z||0,sz=z!=null?z:pz,dz=Math.abs(sz-pz);
 let k=Math.pow(clamp(1-d/m,0,1),1.38),dl=d>220?Math.max(380,9200-d*4.4):null,rev=.08+Math.min(.52,d/2400);
 if(dz>0){
  const ugSep=(pz<0)!==(sz<0);
  k*=ugSep?(nearLink(P.x,P.y,x,y,pz,sz)?.6:.18):(dz===1?.48:.22);
  dl=Math.min(dl||1300,ugSep?480:dz===1?880:520);
 }
 if(pz<0)rev=Math.min(.68,rev+.24);
 return{k,pan:clamp(dx/700,-1,1)*.82,dl,rev,at:Math.min(.38,d/4200),d}}
// 구경별 다층 레이어 총성 (크랙 + 바디 펀치 + 볼트 기계음 + 잔향 꼬리)
const GUN={
 // 9x19 / 9x18 권총·SMG: 날카롭고 가벼운 팝
 p:[{n:1,hp:2100,d:.045,v:.42,sat:1},{n:1,bp:1450,f2f:480,q:1.2,d:.14,v:.48},{f:210,f2:68,d:.085,v:.32,w:'triangle'},{n:1,bp:3200,q:3,d:.025,v:.14,at:.022}],
 // 4.6x30 / 5.7x28 PDW: 매우 빠르고 찢어지는 고음 크랙
 pdw:[{n:1,hp:2800,d:.038,v:.46,sat:1},{n:1,bp:2200,f2f:650,q:1.4,d:.12,v:.44},{f:260,f2:82,d:.07,v:.28,w:'sawtooth',lp:900},{n:1,hp:3800,d:.02,v:.15,at:.018}],
 // 5.56x45 NATO: 날카로운 초음속 채찍 크랙 + 중간 펀치
 r556:[{n:1,hp:2400,d:.05,v:.55,sat:1},{n:1,lp:3800,f2f:420,d:.26,v:.62,sat:1},{f:155,f2:46,d:.12,v:.46,w:'triangle'},{n:1,bp:2900,q:2.5,d:.03,v:.16,at:.026}],
 // 5.45x39 AK: 살짝 굵고 거친 중저음 철제 볼트 울림
 r545:[{n:1,hp:2000,d:.055,v:.52,sat:1},{n:1,lp:3100,f2f:340,d:.30,v:.66,sat:1},{f:132,f2:40,d:.14,v:.52,w:'triangle'},{f:480,f2:220,d:.04,v:.12,w:'square',at:.028}],
 // 7.62x39: 묵직하고 굵은 저음 펀치 + 강한 가스음
 r762:[{n:1,hp:1600,d:.065,v:.58,sat:1},{n:1,lp:2600,f2f:260,d:.38,v:.76,sat:1},{f:110,f2:32,d:.18,v:.62,w:'triangle',sat:1},{n:1,bp:2200,q:2,d:.035,v:.18,at:.03}],
 // 7.62x54R / 7.62x51 / .338 대구경 저격·DMR: 천둥 같은 충격파
 h:[{n:1,hp:1400,d:.08,v:.65,sat:1},{n:1,lp:2200,f2f:200,d:.54,v:.88,sat:1},{f:92,f2:26,d:.26,v:.72,w:'triangle',sat:1},{n:1,lp:900,f2f:160,d:.42,v:.36,at:.05}],
 // 12g 산탄총: 넓고 무거운 폭발형 저음 블래스트
 s:[{n:1,hp:1000,d:.07,v:.58,sat:1},{n:1,lp:1750,f2f:180,d:.48,v:.9,sat:1},{f:76,f2:24,d:.28,v:.78,w:'triangle',sat:1},{n:1,bp:1200,q:1,d:.22,v:.32,at:.035}],
 // 9x39 아음속 내장 소음기 (VSS/AS VAL): 특유의 묵직한 "툽-착" 볼트음
 sub:[{n:1,lp:950,f2f:240,d:.075,v:.34},{f:145,f2:55,d:.065,v:.26,w:'triangle'},{n:1,bp:3400,q:3.5,d:.025,v:.18,at:.016},{f:620,f2:340,d:.03,v:.07,w:'square',at:.022}],
 // 소음기 권총/SMG
 xp:[{n:1,lp:1250,f2f:320,d:.065,v:.28},{n:1,hp:3400,d:.018,v:.14},{f:190,f2:80,d:.05,v:.16,w:'triangle'},{n:1,bp:3800,q:4,d:.02,v:.11,at:.018}],
 // 소음기 소총: 압력 뱉는 소리 + 볼트 슬랩 + 약한 초음속 크랙
 xr:[{n:1,lp:1450,f2f:280,d:.11,v:.36},{n:1,hp:3200,d:.025,v:.18},{f:135,f2:48,d:.075,v:.22,w:'triangle'},{n:1,bp:2800,q:3,d:.028,v:.15,at:.024}]
};
function gunSnd(cal,x,y,supp,far,z){
 const c=String(cal||'');
 let pf='r545';
 if(c==='9x39')pf='sub';
 else if(supp)pf=(c[0]==='9'||c==='4.6'||c==='5.7')?'xp':'xr';
 else if(c==='12g')pf='s';
 else if(c==='7.62R'||c==='7.62x51'||c==='.338')pf='h';
 else if(c==='7.62x39')pf='r762';
 else if(c==='5.56')pf='r556';
 else if(c==='4.6'||c==='5.7')pf='pdw';
 else if(c[0]==='9')pf='p';
 const q=sp(x,y,far||(supp||pf==='sub'?720:2700),z);if(q.k<=.01)return;
 const ind=R&&P&&isIndoor(x,y,z!=null?z:(P.z||0));
 const revBase=(supp||pf==='sub')?.06:(ind?Math.min(.55,q.rev+.16):q.rev);
 for(const L of GUN[pf])V({...L,v:L.v*q.k,pan:q.pan,dl:q.dl,rev:revBase,at:q.at+(L.at||0),rate:.86+Math.random()*.28});
 // 원거리(700u+) 총성 잔향 저음 울림
 if(!supp&&pf!=='sub'&&q.d>700)V({n:1,lp:520,f2f:140,d:.52,v:.28*q.k,pan:q.pan,rev:.55,at:q.at+.04});
}
const SND={
 click:()=>{V({f:980,f2:720,d:.025,v:.032,w:'triangle'});V({n:1,hp:3600,d:.014,v:.022})},
 hover:()=>V({f:1620,d:.012,v:.009,w:'triangle'}),
 err:()=>{V({f:140,f2:92,d:.14,v:.065,w:'sawtooth',lp:500});V({f:105,d:.12,v:.04,w:'square',at:.05})},
 buy:()=>{V({f:1320,d:.07,v:.055,w:'triangle'});V({f:1760,d:.11,v:.055,w:'triangle',at:.055});V({f:2349,d:.15,v:.04,w:'sine',at:.11})},
 sell:()=>{for(let i=0;i<5;i++)V({f:1900+Math.random()*1100,f2:1500+Math.random()*600,d:.055,v:.035,w:'triangle',at:i*.04})},
 lift:()=>{V({n:1,bp:2200,q:1.8,d:.045,v:.055});V({f:340,f2:460,d:.035,v:.025,w:'sine'})},
 drop:()=>{V({n:1,lp:850,d:.055,v:.13});V({f:190,f2:95,d:.06,v:.07,w:'triangle'})},
 equip:()=>{V({n:1,bp:1350,q:2.5,d:.055,v:.12});V({f:260,f2:150,d:.07,v:.08,w:'triangle',at:.025});V({n:1,hp:3200,d:.025,v:.08,at:.055})},
 whoosh:()=>{V({n:1,bp:520,f2f:2200,q:1.6,d:.19,v:.075});V({f:220,f2:120,d:.09,v:.03,w:'sine'})},
 dry:()=>{V({n:1,hp:3400,d:.018,v:.16});V({f:1450,f2:920,d:.022,v:.05,w:'square',at:.005})},
 magout:()=>{V({n:1,hp:2600,d:.028,v:.18});V({f:780,f2:420,d:.035,v:.055,w:'square'});V({n:1,bp:1400,q:2,d:.05,v:.09,at:.03})},
 magin:()=>{V({n:1,bp:1500,q:2.2,d:.05,v:.22});V({f:210,f2:115,d:.065,v:.13,w:'triangle'});V({n:1,hp:3400,d:.02,v:.14,at:.045})},
 rack:()=>{V({n:1,hp:2200,d:.035,v:.21});V({f:920,f2:1380,d:.03,v:.045,w:'square',at:.01});V({n:1,hp:2700,d:.035,v:.22,at:.095});V({f:420,f2:260,d:.04,v:.06,w:'triangle',at:.105})},
 shell:()=>{V({n:1,bp:1900,q:3.2,d:.04,v:.15});V({f:360,f2:210,d:.04,v:.065,w:'triangle'})},
 bolt:()=>{V({n:1,hp:1900,d:.04,v:.19});V({f:680,f2:440,d:.035,v:.05,w:'square',at:.02});V({n:1,hp:2400,d:.045,v:.2,at:.13});V({f:520,f2:780,d:.03,v:.055,w:'square',at:.145})},
 flesh:(x,y)=>{const q=sp(x,y);V({n:1,lp:480,d:.095,v:.34*q.k,pan:q.pan});V({f:145,f2:55,d:.075,v:.18*q.k,w:'sine',pan:q.pan});V({n:1,bp:1800,q:1.5,d:.04,v:.14*q.k,pan:q.pan})},
 head:()=>{V({n:1,bp:2600,q:2,d:.055,v:.22});V({f:2450,f2:1980,d:.11,v:.065,w:'triangle'});V({f:3200,d:.06,v:.035,w:'sine',at:.03})},
 armor:(x,y)=>{const q=sp(x,y);V({f:1620,f2:1280,d:.13,v:.095*q.k,w:'triangle',pan:q.pan});V({f:2550,f2:2100,d:.11,v:.06*q.k,w:'sine',pan:q.pan});V({n:1,bp:1100,q:3,d:.06,v:.22*q.k,pan:q.pan})},
 wall:(x,y)=>{const q=sp(x,y,950);if(q.k<.02)return;V({n:1,hp:2200,d:.04,v:.16*q.k,pan:q.pan});V({n:1,bp:900,q:1.4,d:.07,v:.1*q.k,pan:q.pan,at:.015});if(Math.random()<.24)V({f:3500+Math.random()*900,f2:900+Math.random()*400,d:.26,v:.032*q.k,pan:q.pan,at:.018,w:'sine'})},
 whiz:(x,y)=>{const q=sp(x,y,340);V({n:1,hp:3200,d:.045,v:.32,pan:q.pan});V({n:1,bp:4400,f2f:900,q:2.2,d:.12,v:.16,pan:q.pan,at:.01})},
 hurt:()=>{V({n:1,lp:320,d:.16,v:.65,sat:1});V({f:82,f2:34,d:.2,v:.36,w:'triangle'});V({n:1,bp:1400,q:1.5,d:.07,v:.16})},
 step:(x,y,surf,me,z)=>{const q=me?{k:1,pan:0,dl:null,rev:.06}:sp(x,y,500,z);if(q.k<.02)return;const v=(me?.065:.13)*q.k,r=.82+Math.random()*.36,ug=(z!=null?z:(P?P.z||0:0))<0;
  if(surf===0||surf===5){V({n:1,lp:760,d:.075,v:v*1.05,pan:q.pan,dl:q.dl,rate:r});V({n:1,bp:2200,q:1.4,d:.05,v:v*.45,pan:q.pan,dl:q.dl,at:.015,rate:r})}
  else if(surf===2){V({n:1,bp:960,q:1.6,d:.055,v,pan:q.pan,dl:q.dl,rev:ug?.32:.1,rate:r});V({f:ug?125:165,f2:ug?78:105,d:.055,v:v*.55,pan:q.pan,dl:q.dl,rev:ug?.28:.06,w:'triangle'});V({n:1,hp:2400,d:.025,v:v*.3,pan:q.pan,dl:q.dl,at:.028})}
  else{V({n:1,bp:1750,q:1.1,d:.05,v:v*.95,pan:q.pan,dl:q.dl,rate:r});V({n:1,hp:3200,d:.028,v:v*.38,pan:q.pan,dl:q.dl,at:.018,rate:r})}},
 rustle:()=>{V({n:1,bp:2100+Math.random()*1400,q:1.3,d:.11+Math.random()*.09,v:.065});V({n:1,lp:800,d:.06,v:.035,at:.04})},
 zip:()=>{V({n:1,bp:1400,f2f:3800,q:4.5,d:.24,v:.08});for(let i=0;i<5;i++)V({n:1,hp:3600,d:.015,v:.025,at:i*.042})},
 pick:c=>{if(c==='wpn'||c==='mod'||c==='armor'){V({f:320,f2:190,d:.08,v:.085,w:'triangle'});V({n:1,bp:2500,q:4,d:.055,v:.11})}else if(c==='ammo'){for(let i=0;i<3;i++)V({n:1,bp:3200,q:5,d:.024,v:.085,at:i*.038})}else if(c==='val'||c==='cash'){V({f:2100,d:.085,v:.042,w:'triangle'});V({f:2850,d:.11,v:.038,w:'sine',at:.048})}else if(c==='bag'||c==='rig')SND.zip();else V({n:1,bp:1550,q:1.2,d:.095,v:.085})},
 heal:k=>{
  if(k==='pills'||k==='ibuprofen'){for(let i=0;i<5;i++)V({n:1,bp:3600,q:6,d:.02,v:.065,at:i*.048})}
  else if(['propital','etg','sj6','zagustin','mule','adren','morph'].includes(k)){V({f:1400,f2:820,d:.035,v:.06,w:'triangle'});V({n:1,hp:2800,f2f:1200,d:.26,v:.1,at:.14});V({n:1,bp:3200,q:4,d:.025,v:.09,at:.44})}
  else if(['cms','surv12','surg'].includes(k)){SND.zip();V({f:2200,d:.04,v:.045,w:'triangle',at:.26});V({f:2700,d:.045,v:.04,w:'triangle',at:.42})}
  else if(['band','esmarch','calok'].includes(k)){for(let i=0;i<3;i++)V({n:1,bp:2400+i*400,q:2,d:.14,v:.07,at:i*.2})}
  else{V({n:1,bp:1600,q:2,d:.08,v:.07});for(let i=0;i<3;i++)V({n:1,bp:1800+i*320,q:1.6,d:.14,v:.055,at:.1+i*.19})}
 },
 beat:()=>{V({f:58,f2:38,d:.13,v:.36});V({f:50,f2:35,d:.13,v:.26,at:.19})},
 breach:(x,y,z)=>{const q=sp(x,y,1200,z);V({n:1,lp:420,d:.22,v:.62*q.k,sat:1,pan:q.pan});V({f:110,f2:36,d:.2,v:.5*q.k,w:'triangle',pan:q.pan});V({n:1,bp:1400,q:1.5,d:.12,v:.28*q.k,pan:q.pan,at:.02})},
 thunder:()=>{V({n:1,lp:220,f2f:65,d:1.8,v:.52,rev:.65});V({f:56,f2:24,d:1.4,v:.34,w:'sawtooth',lp:140,at:.08})},
 beep:i=>V({f:680+i*75,d:.085,v:.06,w:'square'}),
 radio:()=>{V({n:1,bp:1850,q:1.8,d:.24,v:.085});V({f:1040,d:.09,v:.04,w:'square',at:.24});V({f:1380,d:.11,v:.042,w:'square',at:.36});V({n:1,bp:2200,q:2,d:.12,v:.05,at:.48})},
 plane:()=>{V({f:74,f2:56,d:3.2,v:.16,w:'sawtooth',lp:260,pan:-.75});V({f:112,f2:84,d:3.2,v:.09,w:'triangle',lp:340,pan:.65,at:.25});V({n:1,lp:380,f2f:180,d:3.4,v:.12,rev:.35})},
 win:()=>[523,659,784,1047].forEach((f,i)=>V({f,d:.36,v:.07,w:'triangle',at:i*.105})),
 die:()=>{V({f:108,f2:32,d:1.5,v:.18,w:'sawtooth',lp:560});V({n:1,lp:220,d:1.3,v:.22})},
 mia:()=>[440,370,311].forEach((f,i)=>V({f,d:.36,v:.06,w:'triangle',at:i*.19})),
 kill:()=>{V({f:940,d:.045,v:.048,w:'triangle'});V({f:1420,d:.08,v:.05,w:'triangle',at:.045})},
 tink:x=>{const q=sp(x.x,x.y,520);if(q.k<.02)return;if(x.sh){V({n:1,bp:900,q:2,d:.04,v:.05*q.k,pan:q.pan});V({f:340,f2:240,d:.035,v:.03*q.k,w:'triangle',pan:q.pan,at:.05})}else{const bf=3600+Math.random()*900;V({f:bf,f2:bf*.92,d:.028,v:.022*q.k,w:'triangle',pan:q.pan});V({f:bf*1.08,d:.022,v:.014*q.k,w:'sine',pan:q.pan,at:.072})}},
 boom:(x,y)=>{const q=sp(x,y,2500);if(q.k<=.01)return;V({n:1,lp:580,f2f:80,d:.85,v:.95*q.k,pan:q.pan,rev:.58,sat:1});V({f:92,f2:22,d:.62,v:.88*q.k,w:'triangle',pan:q.pan,sat:1});for(let i=0;i<4;i++)V({n:1,bp:1600+Math.random()*1600,q:2,d:.045,v:.14*q.k,pan:q.pan+rnd(-.25,.25),at:.26+i*.11+Math.random()*.06})},
 flash:(x,y)=>{const q=sp(x,y,1900);if(q.k<=.01)return;V({n:1,hp:2000,d:.2,v:.78*q.k,pan:q.pan,sat:1});V({f:3900,f2:3200,d:.9,v:.11*q.k,pan:q.pan,w:'sine'})},
 smoke:(x,y)=>{const q=sp(x,y,1250);if(q.k<=.01)return;V({f:620,f2:280,d:.06,v:.12*q.k,w:'triangle',pan:q.pan});V({n:1,bp:1450,f2f:950,q:1.1,d:1.05,v:.3*q.k,pan:q.pan,at:.05})},
 unlock:()=>{V({f:1450,d:.04,v:.08,w:'triangle'});V({f:1950,d:.05,v:.085,w:'triangle',at:.07});V({n:1,bp:1650,q:3,d:.09,v:.18,at:.14});V({f:260,f2:180,d:.07,v:.08,w:'triangle',at:.18})},
 door:(open,x,y,z)=>{const q=x!=null?sp(x,y,620,z):{k:1,pan:0,dl:null};if(q.k<.02)return;V({n:1,hp:2800,d:.022,v:.12*q.k,pan:q.pan,dl:q.dl});V({f:open?210:180,f2:open?340:105,d:.16,v:.13*q.k,w:'sawtooth',lp:720,pan:q.pan,dl:q.dl,at:.02});V({n:1,bp:open?1150:720,q:2,d:.085,v:.16*q.k,pan:q.pan,dl:q.dl,at:open?.04:.12})},
 glass:(x,y,z)=>{const q=x!=null?sp(x,y,900,z):{k:1,pan:0,dl:null};if(q.k<.02)return;V({n:1,hp:3000,d:.18,v:.3*q.k,pan:q.pan,dl:q.dl});for(let i=0;i<5;i++)V({f:2400+i*750+Math.random()*600,f2:1300,d:.065,v:.075*q.k,w:'triangle',pan:q.pan,dl:q.dl,at:i*.026})},
 vo:(x,y,fac,z)=>{const q=sp(x,y,740,z);if(q.k<.04)return;if(fac==='pmc'||fac==='raider'){V({n:1,bp:1750,q:2.5,d:.05,v:.07*q.k,pan:q.pan,dl:q.dl});V({f:fac==='pmc'?240:190,f2:fac==='pmc'?180:150,d:.11,v:.05*q.k,w:'sawtooth',lp:850,pan:q.pan,dl:q.dl,at:.04});V({n:1,bp:2200,q:3,d:.035,v:.05*q.k,pan:q.pan,dl:q.dl,at:.16})}else{V({f:160+Math.random()*40,f2:110,d:.14,v:.06*q.k,w:'sawtooth',lp:700,pan:q.pan,dl:q.dl})}},
 nvg:on=>{V({f:on?580:1650,f2:on?2450:400,d:.2,v:.075,w:'sine'});V({f:on?1220:820,d:.04,v:.042,w:'square'})}};
function ambTick(dt){if(!AC||!ambG)return;const t=performance.now()/1000;
 const ind=state==='raid'&&R&&P&&isIndoor(P.x,P.y,P.z||0),ug=state==='raid'&&R&&P&&(P.z||0)<0;
 const tg=state==='raid'?(ug?.028:ind?.018:.036+.02*Math.sin(t*.3)):.01;
 ambG.gain.value+=(tg-ambG.gain.value)*Math.min(1,dt*2);
 ambF.frequency.value=ug?115:ind?185:(290+130*Math.sin(t*.17));
 if(state!=='raid'||!R||paused)return;
 // 지하(B1): 간헐적 물방울 잔향
 if(ug){R.dripT=(R.dripT==null?rnd(2,6):R.dripT)-dt;if(R.dripT<=0){R.dripT=rnd(3.5,9);V({f:rnd(1500,2100),f2:rnd(850,1150),d:.07,v:.022,pan:rnd(-.75,.75),rev:.65,w:'sine'})}}
 // 야간 야외: 풀벌레 소리
 else if(R.night&&!ind){R.crickT=(R.crickT==null?rnd(2,5):R.crickT)-dt;if(R.crickT<=0){R.crickT=rnd(3.5,8);const pan=rnd(-.8,.8),bf=rnd(3900,4500);for(let i=0;i<3;i++)V({f:bf,d:.045,v:.011,pan,at:i*.085,w:'sine'})}}
 // 주간 야외: 새소리 + 간헐적 원거리 도시 웅성/금속음
 else if(R.cfg.easy&&!ind){R.birdT=(R.birdT==null?rnd(3,8):R.birdT)-dt;if(R.birdT<=0){R.birdT=rnd(6,15);const f=rnd(2600,4200),pan=rnd(-.8,.8);for(let i=0;i<ri(2,4);i++)V({f,f2:f*rnd(.7,1.3),d:.08,v:.013,pan,at:i*.12})}}}


// ---------- 투척물 ----------
function findNade(){for(const g of aGrids())for(const e of g.items)if(DB[e.it.k].c==='nade')return{g,e};return null}
function nadeCount(){let n=0;for(const g of aGrids())for(const e of g.items)if(DB[e.it.k].c==='nade')n++;return n}
function throwNade(){if(state!=='raid'||!R||!P||P.gone||paused||invOpen||P.rel>0||P.heal||(P.nadeCool||0)>0)return;
 const f=findNade();if(!f)return toast('투척물이 없습니다');
 const it=f.e.it;f.g.items.splice(f.g.items.indexOf(f.e),1);P.nadeCool=.7;
 let dist=260;if(!touchMode){const tx=R.camX+(mouse.x-VX-VW/2)*DPR/PX/K,ty=R.camY+(mouse.y-VY-VH/2)*DPR/PX/K;dist=clamp(hyp(tx-P.x,ty-P.y),60,420)}
 const spd=dist*1.45;const ng={x:P.x+Math.cos(P.a)*14,y:P.y+Math.sin(P.a)*14,z:P.z||0,vx:Math.cos(P.a)*spd,vy:Math.sin(P.a)*spd,k:it.k,fuse:DB[it.k].fuse};R.nades.push(ng);if(NET.live)NET.onNade(ng);
 SND.whoosh();addLog(`${DB[it.k].s} 투척!`);if(invOpen)renderInv()}
function detonateNade(g){const d=DB[g.k],gz=g.z||0;
 if(!P.gone&&(d.nt==='frag'||d.nt==='flash')&&gz===(P.z||0)&&hyp(P.x-g.x,P.y-g.y)<(d.rad||200)*1.4)tinnitus(d.nt==='flash'?2.6:2);
 if(d.nt==='frag'){SND.boom(g.x,g.y);alertAt(g.x,g.y,1200,g.who||P,gz);R.flashes.push({x:g.x,y:g.y,z:gz,t:.18,big:1});
  for(let i=0;i<14;i++){const a=rnd(0,PI*2),s=rnd(40,180);R.fx.push({k:'smoke',x:g.x,y:g.y,z:gz,vx:Math.cos(a)*s,vy:Math.sin(a)*s,t:rnd(.4,.9)});R.sparks.push({x:g.x+rnd(-18,18),y:g.y+rnd(-18,18),z:gz,t:.25})}
  for(const e of NET.nohit?[]:R.enemies){if(e.dead)continue;const dist=hyp(e.x-g.x,e.y-g.y);if(dist<d.rad&&losCross(g.x,g.y,gz,e.x,e.y,e.z||0,'opq')){const dmg=d.dmg*(.25+.75*(1-dist/d.rad));hitEnemy(e,{dmg,pen:25},{vx:e.x-g.x,vy:e.y-g.y,src:g.who||P,isNade:1})}}
  const isPeerNade=!!(g.o&&(g.o==='h'||(R.peers&&R.peers.some(q=>q.id===g.o))));
  const pd=hyp(P.x-g.x,P.y-g.y);if(!P.gone&&(!isPeerNade||NET.game==='pvpve')&&pd<d.rad&&losCross(g.x,g.y,gz,P.x,P.y,P.z||0,'opq')){const dmg=d.dmg*.6*(.25+.75*(1-pd/d.rad));R.partDmg=R.partDmg||{};R.hitLog=R.hitLog||[];const td=Math.round(dmg);R.partDmg.thorax=(R.partDmg.thorax||0)+dmg*.45;R.partDmg.stomach=(R.partDmg.stomach||0)+dmg*.35;R.partDmg.lleg=(R.partDmg.lleg||0)+dmg*.2;const rec={t:R.time||0,by:g.who&&g.who.type?ET[g.who.type].n:'수류탄',w:d.s||'파편 수류탄',ammo:'폭발 파편',part:'thorax',dmg:td,pen:true,dir:''};R.lastHit=rec;R.hitLog.push(rec);dmgPart('thorax',dmg*.45,'파편 수류탄');dmgPart('stomach',dmg*.35,'파편 수류탄');dmgPart('lleg',dmg*.2,'파편 수류탄');R.hurtT=.4;SND.hurt();buzz(60)}}
 else if(d.nt==='flash'){SND.flash(g.x,g.y);alertAt(g.x,g.y,900,g.who||P,gz);R.flashes.push({x:g.x,y:g.y,z:gz,t:.22,big:1});
  for(const e of NET.nohit?[]:R.enemies){if(e.dead)continue;const dist=hyp(e.x-g.x,e.y-g.y);if(dist<d.rad&&losCross(g.x,g.y,gz,e.x,e.y,e.z||0,'opq')){e.blind=4.5;e.sees=false;e.tgt=null;e.state='look';e.wait=4.5;R.ft.push({x:e.x,y:e.y-14,t:1,s:'실명!',c:'#fff2b0'})}}
  const isPeerNade=!!(g.o&&(g.o==='h'||(R.peers&&R.peers.some(q=>q.id===g.o))));
  const pd=hyp(P.x-g.x,P.y-g.y);if(!P.gone&&(!isPeerNade||NET.game==='pvpve')&&pd<d.rad&&losCross(g.x,g.y,gz,P.x,P.y,P.z||0,'opq'))R.flashT=Math.max(R.flashT||0,2.4*(hasNVG()?1.45:1)*(1-pd/d.rad))}
 else if(d.nt==='smoke'){SND.smoke(g.x,g.y);R.smokes.push({x:g.x,y:g.y,z:gz,r:d.rad,t:d.dur,max:d.dur})}
 else if(d.nt==='flare'){SND.smoke(g.x,g.y);R.flareT=d.dur;R.flarePos={x:g.x,y:g.y,z:gz};R.flashes.push({x:g.x,y:g.y,z:gz,t:.35,big:1});addLog('그린 신호탄 점화! Mira Ave 저격수 경계 해제 (60초)')}}
function updNades(dt){if(P.nadeCool>0)P.nadeCool-=dt;if(R.flashT>0)R.flashT=Math.max(0,R.flashT-dt);
 for(const s of R.smokes)s.t-=dt;R.smokes=R.smokes.filter(s=>s.t>0);
 for(let i=R.nades.length-1;i>=0;i--){const g=R.nades[i];g.fuse-=dt;const gz=g.z||0;
  const dx=g.vx*dt,dy=g.vy*dt;
  if(R.geoC){
   const hr=rayHit(R,g.x,g.y,g.x+dx,g.y+dy,gz,'bullet');
   if(hr.t<1){
    const bt=Math.max(0,hr.t-.02);g.x+=dx*bt;g.y+=dy*bt;
    const dot=g.vx*hr.nx+g.vy*hr.ny;
    g.vx=(g.vx-2*dot*hr.nx)*.45;g.vy=(g.vy-2*dot*hr.ny)*.45;
    SND.tink(g);
   }else{g.x+=dx;g.y+=dy}
  }else{
   const nx=g.x+dx,ny=g.y+dy;
   if(solidB(nx,g.y,gz)){g.vx*=-.45;SND.tink(g)}else g.x=nx;
   if(solidB(g.x,ny,gz)){g.vy*=-.45;SND.tink(g)}else g.y=ny;
  }
  // 창문/난간 너머 실외 허공으로 날아간 상층 투척물은 1F(z=0)로 낙하
  if(gz>=1&&tileZ(g.x,g.y,gz)===0){g.z=0}
  const fr=Math.pow(.18,dt);g.vx*=fr;g.vy*=fr;
  if(g.fuse<=0){detonateNade(g);R.nades.splice(i,1)}}}

// ---------- 업데이트 ----------
function updWeather(dt){
 if(!R||!R.weather||R.isRange)return;
 const w=R.weather;
 if(w.blend<1)w.blend=Math.min(1,w.blend+dt/12);
 if(R.time>=w.nextAt){
  w.cur=w.next;
  const pool=['clear','fog','rain'].filter(k=>k!==w.cur);
  w.next=pick(pool);w.blend=0;w.nextAt=R.time+rnd(140,240);
  addLog(w.next==='rain'?'🌧 폭우가 쏟아지기 시작합니다 (시야·발소리 감소)':w.next==='fog'?'🌫 짙은 안개가 깔립니다 (시야 감소)':'☀ 날씨가 점차 맑아집니다');
 }
 if(w.lightT>0)w.lightT=Math.max(0,w.lightT-dt);
 const rn=weatherRain();
 if(rn>.45){
  w.nextBolt-=dt;
  if(w.nextBolt<=0){
   w.nextBolt=rnd(12,26);
   if((P.z||0)>=0){w.lightT=.32;SND.thunder()}
  }
 }
}
function detonateAgs(x,y,z,src){
 SND.boom(x,y);alertAt(x,y,1400,src||P,z);R.flashes.push({x,y,z,t:.16,big:1});
 for(let i=0;i<10;i++){const a=rnd(0,PI*2),s=rnd(35,140);R.fx.push({k:'smoke',x,y,z,vx:Math.cos(a)*s,vy:Math.sin(a)*s,t:rnd(.35,.75)});R.sparks.push({x:x+rnd(-14,14),y:y+rnd(-14,14),z,t:.22})}
 const rad=115;
 for(const e of NET.nohit?[]:R.enemies){
  if(e.dead)continue;
  const dist=hyp(e.x-x,e.y-y);
  if(dist<rad&&Math.abs((e.z||0)-z)<=1){
   const dmg=85*(.3+.7*(1-dist/rad));
   hitEnemy(e,{dmg,pen:28},{vx:e.x-x,vy:e.y-y,src:src||P,isNade:1});
  }
 }
}
function fireMount(m){
 if(!m||m.cool>0||m.ammo<=0)return;
 if(!DEV.infAmmo)m.ammo--;
 m.cool=60/m.rpm;
 const pz=m.z||0,wx=R.camX+(mouse.x-VX-VW/2)*DPR/PX/K,wy=R.camY+(mouse.y-VY-VH/2)*DPR/PX/K;
 let tz=pz;
 if(!touchMode){
  let best=null,bd=56;
  for(const e of R.enemies){if(!e.vis||e.dead)continue;const dd=hyp(e.x-wx,e.y-wy);if(dd<bd){bd=dd;best=e}}
  if(best)tz=best.z||0;
  else if(pz>=1&&tileZ(wx,wy,pz)===0&&bldAt(wx,wy,0)===0)tz=0;
 }
 const mx=m.x+Math.cos(m.a)*22,my=m.y+Math.sin(m.a)*22;
 if(m.type==='ags'){
  const sp=820,spr=rnd(-.04,.04),a=m.a+spr,td=clamp(hyp(wx-mx,wy-my),120,1150);
  R.bullets.push({x:mx,y:my,px:mx,py:my,z:pz,tz,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,am:'a762bs',own:'p',src:null,dist:0,maxd:td,isAgs:1});
  R.flashes.push({x:mx,y:my,z:pz,t:.08,big:1});
  SND.boom(mx,my);alertAt(mx,my,1800,P,pz);
 }else{
  const sp=2300,spr=rnd(-.022,.022),a=m.a+spr;
  R.bullets.push({x:mx,y:my,px:mx,py:my,z:pz,tz,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,am:'a762bs',own:'p',src:null,dist:0,maxd:2400,isNsv:1});
  R.flashes.push({x:mx,y:my,z:pz,t:.07,big:1});
  gunSnd('7.62R',mx,my,false,4200,pz);alertAt(mx,my,1600,P,pz);
 }
 R.shake=Math.min(5,(R.shake||0)+1.6);buzz(20);
 if(m.ammo<=0)addLog(`${m.name} 탄약 소진!`);
}
function update(dt){R.time+=dt;R.pathBudget=3;if(R.time>=R.limit)return endRaid('mia');
 updWeather(dt);
 if(P.gone)NET.follow();else updPlayer(dt);updNades(dt);if(NET.live&&NET.mode==='guest')NET.gLerp(dt);else for(const e of R.enemies)updEnemy(e,dt);if(NET.live)NET.step(dt);updBullets(dt);
 updSearch(dt);
 if(R.act){R.act.t-=dt;R.rsT=(R.rsT||0)-dt;if(R.rsT<=0){R.rsT=rnd(.2,.4);if(R.act.d)SND.click();else SND.rustle()}const at=R.act.d||R.act.c;if(hyp(at.x-P.x,at.y-P.y)>100)R.act=null;else if(R.act.t<=0){if(R.act.d){const d=R.act.d,kf=R.act.kf;d.locked=false;d.open=true;if(d.tiles)for(const[tx,ty]of d.tiles)R.map[ty*R.W+tx]=2;if(kf&&!kf.master){kf.e.it.u=(kf.e.it.u||1)-1;if(kf.e.it.u<=0){const ki=kf.g.items.indexOf(kf.e);if(ki>=0)kf.g.items.splice(ki,1);else removeItem(kf.e.it)}}buildMini();SND.unlock();if(NET.live)NET.onUnlock(R.doors.indexOf(d));addLog(`${d.name} 잠금 해제!${kf.master?' (레드 키카드)':kf.e.it.u>0?` (남은 ${kf.e.it.u}회)`:' (열쇠 소모)'}`)}else{R.act.c.searched=true;openInv(R.act.c)}R.act=null}}
 // 문 여닫기 애니메이션 보간
 if(R.doors)for(const d of R.doors){const tg=d.open?1:0;if(d.anim==null)d.anim=tg;else if(d.anim!==tg){d.anim+=(tg-d.anim)*Math.min(1,dt*14);if(Math.abs(tg-d.anim)<.02)d.anim=tg}}
 if(R.open&&hyp(R.open.x-P.x,R.open.y-P.y)>110){R.open=null;if(invOpen)renderInv()}
 if(R.mines&&!P.gone&&(P.z||0)===0)for(const mn of R.mines)if(mn.on&&hyp(mn.x-P.x,mn.y-P.y)<16){mn.on=false;detonateNade({k:'f1',x:mn.x,y:mn.y,z:0,who:null,o:null});addLog('지뢰를 밟았다!')}
 // 중반 공중 보급 이벤트 진행
 if(R.airdrop&&!R.isRange){
  const ad=R.airdrop;
  if(!ad.warned&&R.time>=ad.dropAt-18){ad.warned=true;SND.radio();SND.plane();addLog('📡 [무전] 수송기 접근! 곧 공중 보급 상자가 투하됩니다 [M]')}
  if(!ad.dropped&&R.time>=ad.dropAt){
   ad.dropped=true;ad.smokeT=180;
   const g=G(7,7,'cont');fill(g,LT.wpn,2);fill(g,LT.safe,2);fill(g,LT.med,2);fill(g,LT.ammo,2);
   if(R.mod&&(R.mod.id==='hotdrop'||R.mod.id==='lockdown')){fill(g,LT.safe,1);fill(g,LT.wpn,1)}
   R.conts.push({x:ad.x,y:ad.y,z:0,type:'crate',name:'공중 보급 상자',grid:g,searched:false,t:2.2,airdrop:1});
   SND.smoke(ad.x,ad.y);R.flashes.push({x:ad.x,y:ad.y,z:0,t:.5,big:1});
   alertAt(ad.x,ad.y,R.mod&&R.mod.id==='hotdrop'?2400:1800,null,0);
   addLog('📦 공중 보급 투하 완료! 빨간 연막 지점을 확인하세요 [M]');
  }
  if(ad.smokeT>0){ad.smokeT-=dt;if(Math.random()<dt*7)R.fx.push({k:'rsmoke',x:ad.x+rnd(-10,10),y:ad.y+rnd(-10,10),z:0,vx:rnd(-6,6),vy:rnd(-22,-10),t:1.4})}
 }
 // 저격수 경계 구역 (Mira Ave · Nakatani 외곽 — 그린 신호탄 점화 또는 탈출 원 안은 안전)
 if(R.flareT>0)R.flareT=Math.max(0,R.flareT-dt);
 if(R.sniperZones&&!P.gone&&(P.z||0)===0){
  const ptx=P.x/T,pty=P.y/T;
  const inSnip=R.sniperZones.find(sz=>ptx>=sz.x&&ptx<=sz.x+sz.w&&pty>=sz.y&&pty<=sz.y+sz.h);
  const safeExt=R.exts.some(e=>hyp(e.px-P.x,e.py-P.y)<95)||(R.flareT>0&&inSnip&&/Mira/.test(inSnip.name));
  if(inSnip&&!safeExt){
   R.snipT=(R.snipT||0)+dt;
   if(!R.snipWarn||R.time-R.snipWarn>3.5){R.snipWarn=R.time;addLog(`⚠ ${inSnip.name} — 즉시 벗어나세요!`)}
   if(R.snipT>=2.2){R.snipT=0;gunSnd('7.62R',P.x+(ptx<20?-400:400),P.y,false,3000,0);hitPlayer({dmg:45,pen:42},{vx:ptx<20?400:-400,vy:0,src:null,pn:'경계 저격수',wn:'SVD'})}
  }else R.snipT=0;
 }
 const inE=(P.gone||(P.z||0)!==0)?null:R.exts.find(x=>hyp(x.px-P.x,x.py-P.y)<80);
 if(inE){
  if(inE.req==='cash'&&!inE.paid){
   if(S.money>=(inE.cost||5000)){S.money-=(inE.cost||5000);inE.paid=true;save();SND.buy();addLog(`차량 탈출 비용 ₽${fmt(inE.cost||5000)} 지불!`)}
   else{if(!R.extWarnT||R.time-R.extWarnT>3){R.extWarnT=R.time;addLog(`차량 탈출에는 ₽${fmt(inE.cost||5000)}가 필요합니다`)}R.extT=0}
  }
  if(inE.req==='code'&&!inE.paid){
   let found=null;for(const g of aGrids()){const e_=g.items.find(x=>x.it.k==='k_tartowers');if(e_){found={g,e:e_};break}}
   if(found){found.e.it.u=(found.e.it.u||1)-1;if(found.e.it.u<=0)found.g.items.splice(found.g.items.indexOf(found.e),1);inE.paid=true;save();SND.unlock();addLog('타르타워 영업소 열쇠로 탈출구 개방!')}
   else{if(!R.extWarnT||R.time-R.extWarnT>3){R.extWarnT=R.time;addLog('타르타워 영업소 열쇠가 필요합니다')}R.extT=0}
  }
  if((inE.req!=='cash'&&inE.req!=='code')||inE.paid){const p0=Math.floor(R.extT);R.extT+=dt;if(Math.floor(R.extT)>p0)SND.beep(p0);if(R.extT>=8){R.extUsed=inE.n;return endRaid('ext')}}
 }else R.extT=0;
 // 현장 방문(visit) 퀘스트 목표 체크 (0.5초 간격)
 R.visT=(R.visT||0)-dt;
 if(R.visT<=0&&!P.gone&&!R.scav){
  R.visT=.5;const ptx=P.x/T,pty=P.y/T,pz_=P.z||0;
  qBump(o=>o.t==='visit'&&(!o.map||o.map===S.mapSel)&&(o.z==null||o.z===pz_)&&hyp(ptx-o.x,pty-o.y)<=(o.r||10));
 }
 for(const k of ['pings','flashes','sparks','log','vo','tPings'])if(R[k])R[k]=R[k].filter(p=>(p.t!=null?(p.t-=dt):(p.life-=dt))>0);
 R.hitT-=dt;R.hurtT-=dt;if(R.melee)R.melee.t-=dt;R.killT=(R.killT||0)-dt;if(!P.gone&&P.hp.head+P.hp.thorax<60){R.hbT=(R.hbT||0)-dt;if(R.hbT<=0){R.hbT=P.hp.head+P.hp.thorax<35?.6:.9;SND.beat()}}
 for(const f of R.fx){f.t-=dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.vx*=.92;f.vy*=.92}R.fx=R.fx.filter(f=>f.t>0);for(const f of R.ft)f.t-=dt;R.ft=R.ft.filter(f=>f.t>0);
 for(const c of R.cas){if(c.t<.35){c.t+=dt;c.x+=c.vx*dt;c.y+=c.vy*dt;c.vx*=.9;c.vy*=.9;if(c.t>=.35&&Math.random()<.5)SND.tink(c)}}R.shake=Math.max(0,(R.shake||0)-dt*20);if(R.dead&&!P.gone)return endRaid('dead')}
function updPlayer(dt){
 if(P.mount){
  const m=P.mount;if(m.cool>0)m.cool-=dt;
  P.moving=false;P.ads=(mouse.right||tAds)&&!invOpen;
  P.x=m.x-Math.cos(m.baseA)*14;P.y=m.y-Math.sin(m.baseA)*14;
  const mdx=mouse.x-VX-VW/2,mdy=mouse.y-VY-VH/2;
  if(!touchMode){const tx=R.camX+mdx*DPR/PX/K-m.x,ty=R.camY+mdy*DPR/PX/K-m.y;if(tx*tx+ty*ty>9){const wantA=Math.atan2(ty,tx),df=clamp(angD(m.baseA,wantA),-m.arc,m.arc);m.a=m.baseA+df;P.a=m.a}}
  else{const Rs=stick(TR);if(Rs.m>.18){const df=clamp(angD(m.baseA,Rs.a),-m.arc,m.arc);m.a=m.baseA+df;P.a=m.a}}
  const want=!invOpen&&!NET.pz&&((mouse.down&&!touchMode)||stick(TR).m>.72||fireId!==null);
  if(want&&m.cool<=0){if(m.ammo>0)fireMount(m);else if(!P.trig)SND.dry();P.trig=true}
  if(!want)P.trig=false;
  for(const k in P.bleed)dmgPart(k,(P.bleed[k]>=2?2.2:.8)*dt,'출혈');
  return;
 }
 let mx=0,my=0;if(keys.w||keys.arrowup)my--;if(keys.s||keys.arrowdown)my++;if(keys.a||keys.arrowleft)mx--;if(keys.d||keys.arrowright)mx++;
 const L=stick(TL);mx+=L.x;my+=L.y;const ml=hyp(mx,my);if(ml>1){mx/=ml;my/=ml}P.moving=ml>.05;
 P.ads=(mouse.right||tAds||(touchMode&&stick(TR).m>.18))&&!invOpen;
 const legs=(P.hp.lleg<=0||P.hp.rleg<=0||(P.frac&&(P.frac.lleg||P.frac.rleg)))&&P.pain<=0;
 P.kgT=(P.kgT||0)-dt;if(P.kgT<=0){P.kgT=.5;P.kg=carryKg()}const kg=P.kg||0,ovr=kg>KG2?2:kg>KG1?1:0,okk=ovr===1?(kg-KG1)/(KG2-KG1):ovr?1:0;
 const sneakNow=(!!P.sneak||!!keys.control||(touchMode&&L.m>.06&&L.m<.45))&&!keys.shift;
 let sp=sneakNow?85:150;const sprint=(keys.shift||L.m>.92)&&P.stam>1&&P.moving&&!P.ads&&!legs&&!P.heal&&ovr<2;
 const srB=(P.buffs&&P.buffs.stamReg&&P.buffs.stamReg.t>0)?P.buffs.stamReg.m:1;
 if(sprint){P.sneak=false;sp=235;if(!DEV.infAmmo)P.stam=Math.max(0,P.stam-(srB>1?16:24)*(1+.8*okk)*dt);R.dustT=(R.dustT||0)-dt;if(R.dustT<=0){R.dustT=.09;R.fx.push({k:'dust',x:P.x+rnd(-6,6),y:P.y+rnd(-6,6),vx:rnd(-10,10),vy:rnd(-10,10),t:.45})}}else P.stam=Math.min(100,P.stam+14*srB*dt);
 if(DEV.infAmmo)P.stam=100;
 if(P.buffs&&P.buffs.spd&&P.buffs.spd.t>0)sp*=P.buffs.spd.m;
 if(ml>.05){P.stepT=(P.stepT||0)-dt*(sprint?1.5:sneakNow?.55:P.ads?.6:1);if(P.stepT<=0){P.stepT=.4;SND.step(P.x,P.y,tileZ(P.x,P.y,P.z||0),1,P.z||0);const rainMul=(!isIndoor(P.x,P.y,P.z||0)&&weatherRain()>.35)?.65:1;if(!sneakNow)alertAt(P.x,P.y,(sprint?320:145)*rainMul*(1+.3*okk),P,P.z||0)}}
 if(legs)sp*=.55;sp*=1-.2*okk-(ovr===2?.05:0);if(P.ads)sp*=.6;if(P.heal)sp*=.5;const ac=1-Math.exp(-dt*(ml>.05?13:16));P.vx=(P.vx||0)+(mx*sp-(P.vx||0))*ac;P.vy=(P.vy||0)+(my*sp-(P.vy||0))*ac;moveC(P,P.vx*dt,P.vy*dt);
 // 다층 포털(계단/지하 램프) 전환 — 히스테리시스 쿨다운(0.45초) 적용
 if(P.linkCd>0)P.linkCd-=dt;
 if(R.links&&R.links.length&&(P.linkCd||0)<=0){
  const ptx=P.x/T|0,pty=P.y/T|0,pz=P.z||0;
  for(const lk of R.links){
   if(pz===lk.fromZ&&ptx===lk.tx&&pty===lk.ty){
    P.z=lk.toZ;P.linkCd=.45;if(R.showMap)R.mapFloor=P.z;addLog(`${Z_NAME(lk.toZ)} 이동${lk.label?' · '+lk.label:''}`);SND.step(P.x,P.y,2,1,P.z);break;
   }else if(pz===lk.toZ&&ptx===lk.bx&&pty===lk.by){
    P.z=lk.fromZ;P.linkCd=.45;if(R.showMap)R.mapFloor=P.z;addLog(`${Z_NAME(lk.fromZ)} 이동${lk.label?' · '+lk.label:''}`);SND.step(P.x,P.y,2,1,P.z);break;
   }
  }
 }
 const Rs=stick(TR);
 if(touchMode){if(Rs.m>.18){P.a=turn(P.a,assist(Rs.a,.8),dt*14);P.aimHold=.9}else if(fireId!==null){P.a=turn(P.a,assist(P.a,.26),dt*10);P.aimHold=.9}else if(P.aimHold>0)P.aimHold-=dt;else if(P.moving&&L.a!=null&&!P.ads)P.a=turn(P.a,L.a,7*dt)}else{{const mdx=mouse.x-VX-VW/2,mdy=mouse.y-VY-VH/2,tx=R.camX+mdx*DPR/PX/K-P.x,ty=R.camY+mdy*DPR/PX/K-P.y;if(tx*tx+ty*ty>9)P.a=Math.atan2(ty,tx)}}
 P.recoil=Math.max(0,P.recoil-dt*7);if(P.autoRl>0){P.autoRl-=dt;if(P.autoRl<=0)startReload()}if(P.cool>0)P.cool-=dt;if(P.pain>0)P.pain-=dt;
 if(P.buffs){
  if(P.buffs.hot){P.buffs.hot.t-=dt;const hAmt=P.buffs.hot.r*dt;for(const k of Object.keys(MAXHP))if(P.hp[k]>0&&P.hp[k]<MAXHP[k])P.hp[k]=Math.min(MAXHP[k],P.hp[k]+hAmt);if(P.buffs.hot.t<=0)delete P.buffs.hot}
  for(const bk of ['spd','stamReg','dmgRed'])if(P.buffs[bk]){P.buffs[bk].t-=dt;if(P.buffs[bk].t<=0)delete P.buffs[bk]}
  if(P.buffs.noBleed>0){P.buffs.noBleed-=dt;if(P.buffs.noBleed<=0)delete P.buffs.noBleed}
 }
 for(const k in P.bleed)dmgPart(k,(P.bleed[k]>=2?2.2:.8)*dt,'출혈');if(Object.values(P.bleed).some(v=>v>=2)){P.bdT=(P.bdT||0)-dt;if(P.bdT<=0){P.bdT=.45;addBlood(P.x,P.y,1,P.z||0)}}
 if(P.load){const L=P.load;if(!hasItem(L.m)&&!(R.open&&R.open.grid.items.some(e=>e.it===L.m))||L.am.n<=0||L.m.cnt>=DB[L.m.k].cap||P.heal||P.rel>0){P.load=null}else{L.t-=dt;L.el+=dt;if(L.t<=0){L.t=.14;LDpush(L.m,L.am.k,1);L.am.n--;if(L.am.n<=0)purge(L.am);V({n:1,bp:2800,q:4,d:.03,v:.07});if(invOpen&&Math.random()<.34)renderInv()}}}
 if(P.heal){P.heal.t-=dt;if(!hasItem(P.heal.it))P.heal=null;else if(P.heal.t<=0){const it=P.heal.it;P.heal=null;applyMed(it)}}
 const w=curW();if(P.jamT>0){P.jamT-=dt;if(P.jamT<=0){if(w)w.jam=0;SND.rack();addLog('탄걸림 제거 완료')}}
 if(P.rel>0){P.rel-=dt;const el_=P.relT-P.rel;while(P.rq&&P.rq.length&&P.rq[0][0]<=el_)SND[P.rq.shift()[1]]();if(P.rel<=0){if(w)doLoad(w);P.dropMag=0}}
 if(P.chk){P.chk.t-=dt;if(P.chk.w!==w||P.rel>0)P.chk=null;else if(P.chk.t<=0){P.magSeen={w,t:3};P.chk=null;SND.click()}}if(P.magSeen){P.magSeen.t-=dt;if(P.magSeen.t<=0||P.magSeen.w!==w)P.magSeen=null}
 const tf=P.tapFire;P.tapFire=false;if(tf)P.a=assist(P.a,1.3);const want=!invOpen&&!NET.pz&&((mouse.down&&!touchMode)||Rs.m>.72||fireId!==null||tf);
 if(want&&w&&P.rel<=0&&!(P.jamT>0)&&!P.heal&&P.cool<=0){if(w.jam){if(!P.trig)fireP()}else if(w.mag>0){if(isAutoW(w)||!P.trig)fireP()}else if(!P.trig){if(isMagW(w)?!magStacks(w).length:!ammoStacks(DB[w.k].cal).length)SND.dry();startReload()}P.trig=true}
 if(!want)P.trig=false}
// ---------- 전술적 AI (PMC 엄폐·피킹·재장전 후퇴·치료·분대 우회·예고 수류탄 · 콜아웃) ----------
const VO_LINES={
 pmc:{
  spot_pmc:['적 PMC 확인, 교전!','무장 요원 포착! 사격 개시!','BEAR/USEC 접촉! 전방!'],
  spot_scav:['스캐브다, 정리한다!','현지인 포착! 사격!','로컬 놈들 접근 중!'],
  spot_raider:['레이더 분대 접촉! 주의!','정예 병력 확인, 엄폐!'],
  spot:['접촉! 전방 적!','적 발견! 사격 개시!'],
  cover:['엄폐로 이동!','화력 집중, 숨어!','각 바꾼다!'],
  reload:['재장전! 엄호해!','탄창 교체 중!'],
  flank:['측면 우회한다!','옆구리 잡는다!'],
  nade:['수류탄 투척!','숨어, 수류탄!'],
  heal:['부상! 치료 중!','지혈한다, 엄호!'],
  hurt:['젠장, 맞았다!','피격! 엄폐!']
 },
 raider:{
  spot_pmc:['적 PMC 포착, 제압 개시!','무장 침입자 확인!'],
  spot_scav:['현지 약탈자 발견, 배제한다!','스캐브 놈들 치워라!'],
  spot_raider:['적대 분대 접촉! 화력 집중!'],
  spot:['표적 포착!','제압 개시!'],
  cover:['엄폐 이동!','위치 변경!'],
  reload:['재장전 중!'],
  flank:['포위 기동!'],
  nade:['수류탄 투척!'],
  heal:['응급 처치!'],
  hurt:['피격!']
 },
 scav:{
  spot_pmc:['PMC다! 쏴!','어이, 서방놈이다! 잡아!','무장한 놈 떴다!'],
  spot_scav:['야, 배신자 놈이다!','같은 편 쏜 놈 잡아라!','미친 스캐브가 날뛴다!'],
  spot_raider:['레이더 놈들이다!','중무장 놈들 떴다, 조심해!'],
  spot:['어이, 저기 놈이다!','여기 한 놈 있다!'],
  cover:['일단 피해!','숨어, 총알 온다!'],
  reload:['아, 탄창 비었네!','잠깐, 장전!'],
  hurt:['아악, 맞았어!','젠장, 아파!']
 }
};
function targetFacOf(tg){
 if(!tg)return'pmc';
 if(tg===P)return R&&R.scav?'scav':'pmc';
 if(tg.net)return'pmc';
 return tg.fac||'pmc';
}
function enemySay(e,kind,tgt){
 if(!R||e.dead||(e.voT||0)>0)return;
 const bank=VO_LINES[e.fac]||VO_LINES.scav;
 let pool=bank[kind];
 if(kind==='spot'){const tf=targetFacOf(tgt||e.tgt);pool=bank['spot_'+tf]||bank.spot}
 if(!pool||!pool.length)return;
 const text=pick(pool);e.voT=kind==='nade'?2.2:rnd(3.8,6.5);
 const ez=e.z||0,dz=Math.abs(ez-(P.z||0)),dist=hyp(e.x-P.x,e.y-P.y);
 if(NET.live&&NET.mode==='host')NET.ev.push(['vo',R.enemies.indexOf(e),text]);
 if(dist<(dz===0?740:dz===1?460:240)){
  SND.vo(e.x,e.y,e.fac,ez);
  R.vo.push({e,x:e.x,y:e.y,z:ez,s:text,fac:e.fac,t:2.2});
  if(!e.vis&&dist<560)addLog(`[${ET[e.type].n}${dz?' · '+Z_NAME(ez):''}] "${text}"`);
 }
}
function findCover(e,tx,ty,tz){
 const ez=e.z||0,ex=e.x/T|0,ey=e.y/T|0;let best=null,bs=-1e9;
 for(let i=0;i<28;i++){
  const a=rnd(0,PI*2),r=rnd(2.8,8.8),cx=Math.round(ex+Math.cos(a)*r),cy=Math.round(ey+Math.sin(a)*r);
  if(!walkableZ(cx,cy,ez))continue;
  const wx=(cx+.5)*T,wy=(cy+.5)*T,dt=hyp(wx-tx,wy-ty);
  if(dt<140||dt>640)continue;
  const adj=solidB(wx+T,wy,ez)||solidB(wx-T,wy,ez)||solidB(wx,wy+T,ez)||solidB(wx,wy-T,ez);
  if(!adj)continue;
  if(losCross(wx,wy,ez,tx,ty,tz,'opq'))continue;
  const de=hyp(wx-e.x,wy-e.y);
  let sc=280-de*.55-(Math.abs(dt-300)*.3);
  for(const o of R.enemies)if(o!==e&&!o.dead&&o.team===e.team&&hyp(o.x-wx,o.y-wy)<85)sc-=180;
  if(sc>bs){bs=sc;best={x:wx,y:wy,z:ez}}
 }
 return best;
}
function findFlank(e,tx,ty,tz){
 const ez=e.z||0,baseA=Math.atan2(e.y-ty,e.x-tx);
 const side=(R.enemies.indexOf(e)%2===0?1:-1)*(Math.random()<.2?-1:1);
 for(let i=0;i<14;i++){
  const a=baseA+side*rnd(1.05,1.65)+rnd(-.25,.25),dist=rnd(220,380);
  const cx=Math.round((tx+Math.cos(a)*dist)/T),cy=Math.round((ty+Math.sin(a)*dist)/T);
  if(!walkableZ(cx,cy,ez))continue;
  const wx=(cx+.5)*T,wy=(cy+.5)*T;
  if(hyp(wx-e.x,wy-e.y)<120)continue;
  return{x:wx,y:wy,z:ez};
 }
 return null;
}
function squadAlert(e,tgt){
 if(!e.team||!tgt)return;
 const mates=R.enemies.filter(o=>o!==e&&!o.dead&&o.team===e.team&&hyp(o.x-e.x,o.y-e.y)<950);
 if(!mates.length)return;
 let flankerPicked=mates.some(o=>o.state==='flank');
 for(const o of mates){
  o.lastSeen={x:tgt.x,y:tgt.y,z:tgt.z||0};o.alertT=25;
  if(o.state==='patrol'||o.state==='look'||o.state==='inv'){
   if((o.fac==='pmc'||o.fac==='raider')&&!flankerPicked&&hyp(o.x-tgt.x,o.y-tgt.y)<620){
    const fp=findFlank(o,tgt.x,tgt.y,tgt.z||0);
    if(fp){o.state='flank';o.goal=fp;o.path=null;o.role='flank';flankerPicked=true;enemySay(o,'flank');continue}
   }
   o.state='inv';o.goal={x:tgt.x+rnd(-80,80),y:tgt.y+rnd(-80,80),z:tgt.z||0};o.path=null;
  }
 }
}
function enemyThrowNade(e,tx,ty){
 const k=Math.random()<.68?'f1':'flashg',d=DB[k],ez=e.z||0;
 const dx=tx-e.x+rnd(-48,48),dy=ty-e.y+rnd(-48,48),dist=clamp(hyp(dx,dy),140,440),a=Math.atan2(dy,dx);
 const spd=dist*1.4;
 const ng={x:e.x+Math.cos(a)*14,y:e.y+Math.sin(a)*14,z:ez,vx:Math.cos(a)*spd,vy:Math.sin(a)*spd,k,fuse:d.fuse,who:e,o:e.team};
 R.nades.push(ng);
 if(NET.live&&NET.mode==='host')NET.ev.push(['ng','e'+R.enemies.indexOf(e),Math.round(ng.x),Math.round(ng.y),+ng.vx.toFixed(1),+ng.vy.toFixed(1),k,ez]);
 if(hyp(e.x-P.x,e.y-P.y)<900)R.pings.push({a:Math.atan2(e.y-P.y,e.x-P.x),t:1.4,nade:1,dz:Math.sign(ez-(P.z||0))});
 e.nades--;e.nadeCd=rnd(15,22);R.sqNadeCd[e.team]=R.time+14;
}
function updEnemy(e,dt){if(e.isDummy){if(e.flash>0)e.flash-=dt;if(e.dead){e.resetT=(e.resetT||2)-dt;if(e.resetT<=0){e.dead=false;e.hp={head:35,thorax:85,body:330};e.arm=armP(e.dummySpec.arm);e.helm=mk(e.dummySpec.helm)}}e.face=PI;return}if(e.dead)return;if(e.flash>0)e.flash-=dt;if(e.voT>0)e.voT-=dt;if(e.nadeCd>0)e.nadeCd-=dt;if(e.supp>0)e.supp=Math.max(0,e.supp-dt*.24);
 if(e.stun>0){e.stun=Math.max(0,e.stun-dt);e.sees=false;e.tgt=null;e.moving=false;e.nadeWind=0;return}
 if(e.blind>0){e.blind=Math.max(0,e.blind-dt);e.sees=false;e.tgt=null;e.moving=false;e.nadeWind=0;e.face+=dt*2.4;return}
 const d=DB[e.w.k],t=ET[e.type],isTac=(e.fac==='pmc'||e.fac==='raider');
 e.cool-=dt;e.bp-=dt;if(e.alertT>0)e.alertT-=dt;e.moving=false;
 if(e.rel>0){e.rel-=dt;if(e.rel<=0)e.w.mag=magCap(e.w)}
 if(e.nadeWind>0){
  e.nadeWind-=dt;
  if(e.nadeAim)e.face=turn(e.face,Math.atan2(e.nadeAim.y-e.y,e.nadeAim.x-e.x),t.turn*dt);
  if(e.nadeWind<=0&&e.nadeAim){enemyThrowNade(e,e.nadeAim.x,e.nadeAim.y);e.nadeAim=null}
  return;
 }
 if(e.healT>0){
  e.healT-=dt;
  const nt=findTgt(e);if(nt){e.sees=true;e.tgt=nt}
  if(e.sees&&e.tgt&&hyp(e.tgt.x-e.x,e.tgt.y-e.y)<220){e.healT=0;e.state='combat'}
  else if(e.healT<=0){
   e.meds=Math.max(0,(e.meds||1)-1);
   e.hp.thorax=Math.min(t.hp.thorax,e.hp.thorax+36);
   e.hp.body=Math.min(t.hp.body,e.hp.body+135);
   e.supp=0;e.state='combat';
  }
  return;
 }
 if(e.tgt&&(e.tgt.dead||(e.tgt===P&&R.dead)||!hostile(e,e.tgt))){e.tgt=null;e.sees=false}
 e.sightT-=dt;
 if(e.sightT<=0){
  e.sightT=rnd(.13,.2);const was=e.tgt,nt=findTgt(e);
  if(nt&&nt!==was){
   e.react=rnd(t.react[0],t.react[1])*(e.alertT>0?.65:1)+(R.cfg.easy&&nt===P?.32:0);
   e.shotsOnTgt=0;
   if(!was&&e.state!=='combat'&&e.state!=='cover'){enemySay(e,'spot');squadAlert(e,nt)}
  }
  e.tgt=nt;e.sees=!!nt;
 }
 const pd=hyp(P.x-e.x,P.y-e.y),Tg=e.tgt;let dx=0,dy=0,dist=1;if(Tg){dx=Tg.x-e.x;dy=Tg.y-e.y;dist=hyp(dx,dy)||1}
 if(e.sees&&Tg){
  e.lastSeen={x:Tg.x,y:Tg.y,z:Tg.z||0};e.lostT=0;e.alertT=25;
  if(e.state!=='cover')e.state='combat';
 }
 const ez=e.z||0,dzStep=Math.abs(ez-(P.z||0)),eh_=earHear(),rnPen=weatherRain()>.35?(1-.28*(1-earRainCut())):1;
 e.stepS=(e.stepS||0)-dt;if(e.wasMoving&&pd<480*eh_*rnPen&&dzStep<=1&&e.stepS<=0){e.stepS=e.state==='patrol'?.55:.36;SND.step(e.x,e.y,tileZ(e.x,e.y,ez),0,ez)}
 e.stepT=(e.stepT||0)-dt;if(e.wasMoving&&!e.vis&&pd<420*eh_*rnPen&&dzStep<=1&&e.stepT<=0){e.stepT=.5;R.pings.push({a:Math.atan2(e.y-P.y,e.x-P.x),t:.65,step:1,dz:Math.sign(ez-(P.z||0))})}
 if(eh_>1.1&&!e.vis&&e.rel>0&&!(e._relPing)&&pd<520*eh_*rnPen&&dzStep<=1){e._relPing=1;R.pings.push({a:Math.atan2(e.y-P.y,e.x-P.x),t:.9,step:1,dz:Math.sign(ez-(P.z||0))})}
 if(e.rel<=0)e._relPing=0;
 e.wasMoving=false;

 if(e.state==='cover'){
  const thr=e.lastSeen||{x:P.x,y:P.y,z:P.z||0};
  if(e.coverPt&&hyp(e.coverPt.x-e.x,e.coverPt.y-e.y)>24){
   if(!e.path){if(reqPath(e,e.coverPt)===0){e.coverPt=null}}
   else if(follow(e,isTac?118:85,dt)){e.path=null;e.coverPt=null}
  }else{
   e.face=turn(e.face,Math.atan2(thr.y-e.y,thr.x-e.x),t.turn*dt);
   if(isTac&&e.rel<=0&&e.meds>0&&(e.hp.thorax<t.hp.thorax*.65||e.hp.body<t.hp.body*.6)&&!e.sees){
    e.healT=2.4;enemySay(e,'heal');return;
   }
   e.coverT-=dt;
   if(e.coverT<=0&&e.rel<=0){
    e.peekT=rnd(2.2,3.8);e.supp*=.4;
    if(isTac&&!e.sees&&e.lastSeen&&Math.random()<.45){
     const fp=findFlank(e,e.lastSeen.x,e.lastSeen.y,e.lastSeen.z||0);
     if(fp){e.state='flank';e.goal=fp;e.path=null;enemySay(e,'flank');return}
    }
    e.state='combat';e.holdT=rnd(.8,1.6);
   }
  }
 }
 else if(e.state==='flank'){
  if(!e.path){if(!e.goal||reqPath(e,e.goal)===0){e.state='inv';e.goal=e.lastSeen;e.path=null}}
  else if(follow(e,108,dt)){e.path=null;e.state='inv';e.goal=e.lastSeen}
 }
 else if(e.state==='combat'){
  if(e.sees&&Tg){
   const ta=Math.atan2(dy,dx);e.face=turn(e.face,ta,t.turn*dt);e.react-=dt;
   if(e.w.mag<=0&&e.rel<=0){
    e.rel=d.rl*1.2;enemySay(e,'reload');
    if(isTac){const cv=findCover(e,Tg.x,Tg.y,Tg.z||0);if(cv){e.state='cover';e.coverPt=cv;e.coverT=Math.max(1.0,e.rel);e.path=null;return}}
   }
   if(isTac){
    e.peekT-=dt;
    if(e.peekT<=0&&dist>140){
     const cv=findCover(e,Tg.x,Tg.y,Tg.z||0);
     if(cv){e.state='cover';e.coverPt=cv;e.coverT=rnd(1.0,1.9);e.path=null;if(Math.random()<.45)enemySay(e,'cover');return}
     e.peekT=rnd(2.0,3.2);
    }
   }
   e.strafeT-=dt;if(e.strafeT<=0){e.sd=pick([-1,-1,0,1,1]);e.strafeT=rnd(.45,1.35)}
   let vx=-dy/dist*e.sd,vy=dx/dist*e.sd;
   const keep=d.cal==='7.62R'?620:d.pel?210:400;
   if(dist>keep){vx+=dx/dist;vy+=dy/dist}else if(dist<150){vx-=dx/dist;vy-=dy/dist}
   if(isTac&&e.team){for(const o of R.enemies){if(o===e||o.dead||o.team!==e.team)continue;const sx=e.x-o.x,sy=e.y-o.y,sd_=hyp(sx,sy);if(sd_>1&&sd_<85){vx+=sx/sd_*1.4;vy+=sy/sd_*1.4}}}
   const vl=hyp(vx,vy),spd=isTac?(e.rel>0?95:76):(e.rel>0?82:66);
   if(vl>0){moveC(e,vx/vl*spd*dt,vy/vl*spd*dt);e.moving=true}
   if(e.react<=0&&Math.abs(angD(e.face,ta))<.12&&e.rel<=0&&e.w.mag>0&&e.cool<=0&&e.bp<=0)fireE(e);
  }else{
   e.lostT+=dt;
   if(e.lastSeen)e.face=turn(e.face,Math.atan2(e.lastSeen.y-e.y,e.lastSeen.x-e.x),t.turn*dt);
   if(isTac&&e.lastSeen&&e.nades>0&&e.nadeCd<=0&&R.time>(R.sqNadeCd[e.team]||0)&&e.lostT>1.3&&e.lostT<4.8){
    const ld=hyp(e.lastSeen.x-e.x,e.lastSeen.y-e.y);
    const safeMates=R.enemies.every(o=>o.dead||o.team!==e.team||hyp(o.x-e.lastSeen.x,o.y-e.lastSeen.y)>190);
    if(ld>200&&ld<520&&safeMates&&(e.lastSeen.z||0)===ez){
     e.nadeWind=.65;e.nadeAim={x:e.lastSeen.x,y:e.lastSeen.y};enemySay(e,'nade');return;
    }
   }
   const holdLim=isTac?1.8:.75;
   if(e.lostT>holdLim){
    if(isTac&&e.lastSeen&&Math.random()<.42){
     const fp=findFlank(e,e.lastSeen.x,e.lastSeen.y,e.lastSeen.z||0);
     if(fp){e.state='flank';e.goal=fp;e.path=null;enemySay(e,'flank');return}
    }
    e.state='inv';e.goal=e.lastSeen;e.path=null;
   }
  }
 }
 else if(e.state==='inv'){if(!e.path){const r=reqPath(e,e.goal);if(r===0){e.state='look';e.wait=2}}else if(follow(e,isTac?100:90,dt)){e.state='look';e.wait=rnd(2,3.8);e.path=null}}
 else if(e.state==='look'){e.wait-=dt;e.face+=dt*1.3;if(e.wait<=0)e.state='patrol'}
 else{const roam=e.fac==='pmc'?24:9;if(e.wait>0){e.wait-=dt;e.face+=Math.sin(R.time*.7+e.x)*dt*.6}else if(!e.path){let g=null;if(e.fac==='pmc'&&e.team){const lead=R.enemies.find(o=>o.team===e.team&&!o.dead);if(lead&&lead!==e&&hyp(lead.x-e.x,lead.y-e.y)>90)g=randWalkZ(lead.x/T|0,lead.y/T|0,2,0,lead.z||0)}g=g||randWalkZ(e.x/T|0,e.y/T|0,roam,0,e.z||0);if(!g||reqPath(e,g)===0)e.wait=1}else if(follow(e,e.fac==='pmc'?78:50,dt)){e.path=null;e.wait=e.fac==='pmc'?rnd(.5,2):rnd(1.5,5)}}}
function updBullets(dt){
 const canHitZ=(bz,btz,tz,tx,ty)=>{
  if(tz===bz)return true;
  if(bz!==btz&&tz===btz)return true;
  if(bz>=1&&tz===0&&bldAt(tx,ty,0)===0&&tileZ(tx,ty,bz)===0)return true;
  return false;
 };
 for(let i=R.bullets.length-1;i>=0;i--){
  const b=R.bullets[i],dx=b.vx*dt,dy=b.vy*dt,tot=hyp(dx,dy);
  const x0=b.x,y0=b.y,bz=b.z||0,btz=b.tz!=null?b.tz:bz;
  b.px=x0;b.py=y0;
  let dead=false;
  if(R.geoC){
   // 2단계 층간 탄도 판정: 발사 층 벽 검사 + 실외 구간 하층 엄폐물 검사
   const zHi=Math.max(bz,btz),zLo=Math.min(bz,btz);
   let hr=rayHit(R,x0,y0,x0+dx,y0+dy,bz===btz?bz:zHi,'bullet');
   if(bz!==btz&&zLo===0&&hr.t>=1&&tileZ(x0,y0,zHi)===0){
    const hr0=rayHit(R,x0,y0,x0+dx,y0+dy,0,'bullet');
    if(hr0.t<hr.t)hr=hr0;
   }
   let maxT=hr.t,hitKind=hr.t<1?'wall':null,hitObj=null;
   if(b.own==='e'&&!b.wz&&(P.z||0)===bz){
    const l2=dx*dx+dy*dy,tw=l2>1e-6?clamp(((P.x-x0)*dx+(P.y-y0)*dy)/l2,0,maxT):0;
    if((x0+dx*tw-P.x)**2+(y0+dy*tw-P.y)**2<48*48){b.wz=1;SND.whiz(x0+dx*tw,y0+dy*tw)}
   }
   if(!NET.nohit){
    for(const e of R.enemies){
     if(e.dead||e===b.src)continue;
     if(!canHitZ(bz,btz,e.z||0,e.x,e.y))continue;
     if(b.src&&!hostile(b.src,e))continue;
     const t=raySegCircle(x0,y0,dx,dy,e.x,e.y,e.r+2,maxT);
     if(t>=0&&t<maxT){maxT=t;hitKind='e';hitObj=e}
    }
    if(!P.gone&&(b.own==='e'||b.own==='n')&&b.src&&hostile(b.src,P)){
     if(canHitZ(bz,btz,P.z||0,P.x,P.y)){
      const t=raySegCircle(x0,y0,dx,dy,P.x,P.y,P.r+1,maxT);
      if(t>=0&&t<maxT){maxT=t;hitKind='p';hitObj=P}
     }
    }
    if(NET.live&&NET.mode==='host'){
     const sr=b.src||P;
     for(const q of R.peers||[]){
      if(q.dead||q===b.src||!hostile(sr,q))continue;
      if(!canHitZ(bz,btz,q.z||0,q.x,q.y))continue;
      const t=raySegCircle(x0,y0,dx,dy,q.x,q.y,q.r+1,maxT);
      if(t>=0&&t<maxT){maxT=t;hitKind='peer';hitObj=q}
     }
    }
   }
   b.x=x0+dx*maxT;b.y=y0+dy*maxT;b.dist+=tot*maxT;
   // 유리창(v===9) 관통 시 파손 + 파편 이펙트 + 유리 깨짐 사운드
   if(tot>1){
    const bw=R.brokenWin||(R.brokenWin=new Set()),steps=Math.max(1,Math.ceil(tot*maxT/28));
    for(let s=0;s<=steps;s++){
     const px_=x0+dx*maxT*(s/steps),py_=y0+dy*maxT*(s/steps),tx_=px_/T|0,ty_=py_/T|0;
     for(const wz of (bz===btz?[bz]:[bz,btz])){
      if(wz<1)continue;const lay=R.layers&&R.layers[wz];if(!lay||tx_<0||ty_<0||tx_>=R.W||ty_>=R.H)continue;
      if(lay[ty_*R.W+tx_]===9){const wk=wz+','+tx_+','+ty_;if(!bw.has(wk)){bw.add(wk);if(NET.live)NET.onGlass(wk);SND.glass(px_,py_,wz);alertAt(px_,py_,280,b.src,wz);for(let k=0;k<7;k++)R.fx.push({k:'glass',x:px_+rnd(-6,6),y:py_+rnd(-6,6),z:wz,vx:rnd(-65,65),vy:rnd(-65,65),t:rnd(.28,.55)})}}
     }
    }
   }
   if(hitKind==='e'){if(b.isAgs)detonateAgs(b.x,b.y,hitObj.z||bz,b.src);else hitEnemy(hitObj,b.isNsv?{dmg:115,pen:65}:DB[b.am],b);dead=true}
   else if(hitKind==='p'){if(b.isAgs)detonateAgs(b.x,b.y,P.z||bz,b.src);else hitPlayer(DB[b.am],b);dead=true}
   else if(hitKind==='peer'){
    const sr=b.src||P;
    if(b.isAgs)detonateAgs(b.x,b.y,hitObj.z||bz,b.src);
    else NET.send(hitObj.conn,{t:'h',of:+(hitOff(b,hitObj.x,hitObj.y,(hitObj.r||13)+1)||0).toFixed(2),am:b.am,vx:b.vx,vy:b.vy,pn:b.pn||(sr.type&&ET[sr.type]?ET[sr.type].n:'적'),wn:b.wn});
    SND.flesh(hitObj.x,hitObj.y);dead=true;
   }else if(hitKind==='wall'){
    if(b.isAgs)detonateAgs(b.x,b.y,bz,b.src);else{R.sparks.push({x:b.x,y:b.y,z:bz,t:.15});wallDust(b.x,b.y,bz);SND.wall(b.x,b.y)}dead=true;
   }
  }else{
   const n=Math.max(1,Math.ceil(tot/8));
   for(let s=0;s<n&&!dead;s++){b.x+=dx/n;b.y+=dy/n;b.dist+=tot/n;
    if(solidB(b.x,b.y,bz)){dead=true;R.sparks.push({x:b.x,y:b.y,z:bz,t:.15});wallDust(b.x,b.y,bz);SND.wall(b.x,b.y);break}
    if(b.own==='e'&&!b.wz&&(P.x-b.x)**2+(P.y-b.y)**2<48*48){b.wz=1;SND.whiz(b.x,b.y)}
    for(const e of NET.nohit?[]:R.enemies){if(e.dead||e===b.src||(e.x-b.x)**2+(e.y-b.y)**2>=(e.r+2)**2)continue;if(!canHitZ(bz,btz,e.z||0,e.x,e.y))continue;if(b.src&&!hostile(b.src,e))continue;hitEnemy(e,DB[b.am],b);dead=true;break}
    if(!dead&&!NET.nohit&&!P.gone&&(b.own==='e'||b.own==='n')&&(P.x-b.x)**2+(P.y-b.y)**2<(P.r+1)**2&&b.src&&hostile(b.src,P)){if(canHitZ(bz,btz,P.z||0,P.x,P.y)){hitPlayer(DB[b.am],b);dead=true}}
    if(!dead&&NET.live&&NET.mode==='host'&&NET.peerHit(b))dead=true}
  }
  if(b.isAgs&&!dead&&b.dist>=b.maxd){detonateAgs(b.x,b.y,btz,b.src);dead=true}
  if(dead||b.dist>b.maxd)R.bullets.splice(i,1);
 }
}

