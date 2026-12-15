'use strict';
// ---------- 그리기 ----------
// 1:1 도트 타원(행 단위 사각형). dith=가장자리 행을 체커 디더로
function dotEll(c,cx,cy,rx,ry,dith){cx=Math.round(cx);cy=Math.round(cy);for(let dy=-ry;dy<=ry;dy++){const w=Math.round(rx*Math.sqrt(Math.max(0,1-(dy/(ry+.5))**2)));if(dith&&Math.abs(dy)===ry){for(let x=-w;x<=w;x+=2)c.fillRect(cx+x+(dy&1),cy+dy,1,1)}else c.fillRect(cx-w,cy+dy,w*2+1,1)}}
function render(){
 const cwl=curW();const look=P.ads?(cwl?wst(cwl).look:150):0;// 조준 시선 이동: PC는 화면 중심→마우스 벡터에 비례(커서가 캐릭터 근처면 이동 0) → 각도-카메라 되먹임 없음
 {let tx_=0,ty_=0;if(look){if(touchMode||P.mount){tx_=Math.cos(P.a)*look;ty_=Math.sin(P.a)*look}else{const mdx=mouse.x-VX-VW/2,mdy=mouse.y-VY-VH/2,md=hyp(mdx,mdy);if(md>1){const f=look*clamp(md/(Math.min(VW,VH)*.42),0,1)/md;tx_=mdx*f;ty_=mdy*f}}}R.lkx=(R.lkx||0)+(tx_-(R.lkx||0))*.06;R.lky=(R.lky||0)+(ty_-(R.lky||0))*.06;R.lk=hyp(R.lkx,R.lky)}R.cx=P.x+R.lkx;R.cy=P.y+R.lky;
 R.camX=R.cx;R.camY=R.cy;
 const pz=P.z||0;
 if(P.visualZ==null)P.visualZ=pz;
 P.visualZ+=(pz-P.visualZ)*Math.min(1,.22);if(Math.abs(pz-P.visualZ)<.01)P.visualZ=pz;
 const Ax=VW*DPR/(2*PX)+1-R.camX*K,Ay=VH*DPR/(2*PX)+1-R.camY*K,ox=Math.ceil(Ax),oy=Math.ceil(Ay),fxo=ox-Ax,fyo=oy-Ay;
 cv.style.transform=`translate(${-(1+fxo)*PX/DPR}px,${-(1+fyo)*PX/DPR}px)`;const L=v=>Math.round(v*K);
 const X=wx=>L(wx)+ox,Y=wy=>L(wy)+oy;
 const zOffOf=z=>z<=0?0:z*ZOFF;
 const pzy=pz<0?0:Math.round(Math.max(0,P.visualZ)*ZOFF);
 lx.setTransform(1,0,0,1,0,0);lx.globalCompositeOperation='source-over';lx.globalAlpha=1;lx.fillStyle=pz<0?'#07090c':'#0a0b08';lx.fillRect(0,0,LW,LH);
 const blitChunks=(getter,bx,by)=>{const CH=R.CH||512,cx0=Math.max(0,Math.floor(-bx/CH)),cx1=Math.min(Math.ceil(R.W*TS/CH)-1,Math.floor((LW-bx)/CH)),cy0=Math.max(0,Math.floor(-by/CH)),cy1=Math.min(Math.ceil(R.H*TS/CH)-1,Math.floor((LH-by)/CH));for(let cy=cy0;cy<=cy1;cy++)for(let cx=cx0;cx<=cx1;cx++)blitClip(getter(cx,cy),bx+cx*CH,by+cy*CH)};
 const x0=Math.max(0,Math.floor(-ox/TS)),x1=Math.min(R.W-1,Math.floor((LW-ox)/TS)),y0=Math.max(0,Math.floor(-oy/TS)),y1=Math.min(R.H-1,Math.floor((LH-oy)/TS)),yEnd=Math.min(R.H-1,y1+2);
 const M=R.map,W=R.W,tk=Math.floor(R.time*2)%2,w=curW();
 for(const e of R.enemies)e.vis=!e.dead&&seen(e.x,e.y,e.z||0);
 for(const q of R.peers||[])q.vis=!q.dead&&seen(q.x,q.y,q.z||0);
 // 층별 정밀 footY 정렬 버킷
 const entsByZ={'-1':[],0:[],1:[],2:[]};
 const pushEnt=(z,footY,fn)=>{const arr=entsByZ[z];if(arr)arr.push({y:footY,fn})};
 for(const c of R.conts){
  const cz=c.z||0;
  if(pz<0?cz!==-1:(cz<0||(cz>pz)))continue;
  const cx=X(c.x),cy=Y(c.y)-zOffOf(cz);if(cx<-20||cy<-20||cx>LW+20||cy>LH+20)continue;
  pushEnt(cz,c.y,()=>{if(c.type==='body')lx.drawImage(sprDir(c.spr,c.face||0),cx-16,cy-16);else if(c.type==='pile'){if(c.grid.items.length)lx.drawImage(PILE,cx-4,cy-3)}else lx.drawImage(contSpr(c.type,c.searched),cx-8,cy-7);if(!c.searched&&tk&&c.type!=='pile'&&(c.type!=='stash'||hyp(c.x-P.x,c.y-P.y)<180)){lx.fillStyle=c.type==='pc'?'#7ee8ff':c.type==='med'?'#ff9890':c.type==='stash'?'#b8d878':'#ffe890';lx.fillRect(cx+5,cy-9,1,3);lx.fillRect(cx+4,cy-8,3,1)}});
 }
 for(const e of R.enemies){
  if(!e.vis)continue;
  const ez=e.z||0;if(pz<0?ez!==-1:ez<0)continue;
  const cx=X(e.x),cy=Y(e.y)-zOffOf(ez),sp_=sprDir(sprOf(e),e.face);
  pushEnt(ez,e.y,()=>{lx.fillStyle='rgba(6,8,5,.38)';dotEll(lx,cx,cy+5,5,1,true);lx.drawImage(e.flash>0?whiteOf(sp_):sp_,cx-16,cy-16)});
 }
 for(const q of R.peers||[]){
  if(!q.vis)continue;
  const qz=q.z||0;if(pz<0?qz!==-1:qz<0)continue;
  const qx=X(q.x),qy=Y(q.y)-zOffOf(qz);
  pushEnt(qz,q.y,()=>{lx.fillStyle='rgba(6,8,5,.38)';dotEll(lx,qx,qy+5,5,1,true);lx.drawImage(sprDir(sprOf(q),q.a),qx-16,qy-16)});
 }
 if(!P.gone){
  const ppx_=X(P.x),ppy_=Y(P.y)-pzy;
  pushEnt(pz,P.y,()=>{lx.fillStyle='rgba(6,8,5,.42)';dotEll(lx,ppx_,ppy_+5,5,1,true);lx.drawImage(sprDir(lookOf(R.plook,S.eq.armor,S.eq.helmet,S.eq.backpack&&S.eq.backpack.k,w&&w.k,0),P.a),ppx_-16,ppy_-16)});
 }
 // 실내/실외 2.5D 구조물(R.props) 및 개폐 문(R.doors) — 뷰포트 컬링 후 층별 footY 정렬 버킷에 합류
 if(R.props)for(const p of R.props){
  const z_=p.z||0;if(pz<0?z_!==-1:(z_<0||z_>pz))continue;
  if(p.x+p.w<x0-1||p.x>x1+1||p.y+p.h<y0-1||p.y>yEnd+1)continue;
  const py_=(p.y+p.h)*T;
  pushEnt(z_,py_,()=>drawProp25D(p,ox,oy-zOffOf(z_)));
 }
 if(R.doors)for(const d of R.doors){
  const z_=d.z||0;if(pz<0?z_!==-1:(z_<0||z_>pz))continue;
  const dtx=d.x/T|0,dty=d.y/T|0;if(dtx<x0-2||dtx>x1+2||dty<y0-2||dty>yEnd+2)continue;
  if(d.locked&&d.tiles&&!d.open&&z_===0)continue; // 잠긴 타일 문은 drawWall25D(v===7)가 입면 처리, 일반 문은 drawDoor25D
  pushEnt(z_,d.y,()=>drawDoor25D(d,ox,oy-zOffOf(z_)));
 }
 if(R.mounts)for(const m of R.mounts){
  const z_=m.z||0;if(pz<0?z_!==-1:(z_<0||z_>pz))continue;
  const mx_=X(m.x),my_=Y(m.y)-zOffOf(z_);if(mx_<-24||my_<-24||mx_>LW+24||my_>LH+24)continue;
  pushEnt(z_,m.y,()=>{
   // 삼각대 + 포신 + 탄약통 (1ap 픽셀)
   lx.fillStyle='rgba(6,8,5,.45)';lx.fillRect(mx_-6,my_+2,12,4);
   lx.fillStyle='#1b1d18';lx.fillRect(mx_-5,my_+1,2,4);lx.fillRect(mx_+3,my_+1,2,4);lx.fillRect(mx_-1,my_-2,2,6);
   lx.fillStyle=m.type==='ags'?'#3e4a32':'#2c3034';lx.fillRect(mx_-4,my_-4,8,5);
   lx.fillStyle='#5c6448';lx.fillRect(mx_-3,my_-3,6,2);
   const bx=Math.round(Math.cos(m.a)*9),by=Math.round(Math.sin(m.a)*9);
   const n_=Math.max(Math.abs(bx),Math.abs(by),1);
   for(let i=0;i<=n_;i++){const px0=mx_+Math.round(bx*i/n_),py0=my_-2+Math.round(by*i/n_);lx.fillStyle='#0b0c08';lx.fillRect(px0-1,py0-1,3,3);lx.fillStyle=m.type==='ags'?'#4a563c':'#44484e';lx.fillRect(px0,py0,2,2)}
   lx.fillStyle='#8c7a3c';lx.fillRect(mx_+4,my_-3,3,4);
  });
 }
 const bucketByRow=list=>{const mp=new Map();list.sort((a,b)=>a.y-b.y);for(const it of list){const ty=it.y/T|0;if(ty<y0-1||ty>yEnd)continue;let a=mp.get(ty);if(!a){a=[];mp.set(ty,a)}a.push(it.fn)}return mp};

 if(pz<0&&R.mapB1){
  if(!R.bgB1&&R.bakeBgB1)R.bgB1=R.bakeBgB1();
  // ===== 지하(B1) 전용 렌더링 =====
  if(R.bgB1)blitChunks((cx,cy)=>R.bgB1.get(cx,cy),ox,oy);
  // 지하 비상등(경광등) 펄스 조명 풀 (로드롤러 램프 · 탱크로리 · 3계단)
  {const pulse=.14+.09*Math.sin(R.time*3.2);for(const[bx_,by_,col]of[[74*TS,25*TS,'240,145,45'],[52*TS,76*TS,'225,65,55'],[47*TS,48*TS,'240,165,60'],[53*TS,108*TS,'240,165,60'],[91*TS,104*TS,'240,165,60']]){const gx_=bx_+ox,gy_=by_+oy;if(gx_<-60||gy_<-60||gx_>LW+60||gy_>LH+60)continue;const lg=lx.createRadialGradient(gx_,gy_,2,gx_,gy_,44);lg.addColorStop(0,`rgba(${col},${pulse})`);lg.addColorStop(1,`rgba(${col},0)`);lx.fillStyle=lg;lx.beginPath();lx.arc(gx_,gy_,44,0,PI*2);lx.fill()}}
  if(R.links)for(const lk of R.links)if(lk.fromZ===-1||lk.toZ===-1)drawLink25D(lk,ox,oy,-1);
  for(const b of R.blood){if((b.z||0)!==-1)continue;const bx=X(b.x),by=Y(b.y);if(bx<-2||by<-2||bx>LW||by>LH)continue;lx.fillStyle=b.c;lx.fillRect(bx,by,b.s,b.s)}
  for(const c of R.cas){if((c.z||0)!==-1)continue;const cx=X(c.x),cy=Y(c.y);if(cx<0||cy<0||cx>LW||cy>LH)continue;lx.fillStyle=c.sh?'#b8332a':'#d8a840';lx.fillRect(cx,cy,c.t<.35?1:2,1)}
  const rowsB=bucketByRow(entsByZ['-1']);
  const propRows=new Map();
  if(R.geo&&R.geo.b1Props)for(const p of R.geo.b1Props){const by=p.y+p.h-1;if(by<y0||by>yEnd)continue;let a=propRows.get(by);if(!a){a=[];propRows.set(by,a)}a.push(p)}
  const MB=R.mapB1;
  for(let y=Math.max(0,y0-1);y<=yEnd;y++){
   for(let x=x0;x<=x1;x++){
    const k=y*W+x,v=MB[k],sx=x*TS+ox,sy=y*TS+oy;
    if(v===1)drawWall25D(x,y,1,12,sx,sy,MB,true);
    else if(v===4){
     const isProp=R.geo&&R.geo.b1Props&&R.geo.b1Props.some(p=>x>=p.x&&x<p.x+p.w&&y>=p.y&&y<p.y+p.h);
     if(!isProp){lx.fillStyle='#3c424a';lx.fillRect(sx+2,sy-4,TS-4,TS+4);lx.fillStyle='#565e68';lx.fillRect(sx+2,sy-4,TS-4,4);lx.fillStyle='#1c2026';lx.fillRect(sx+2,sy+TS-1,TS-4,1)}
    }
   }
   const ps=propRows.get(y);if(ps)for(const p of ps)drawCar25D(p,ox,oy);
   const eb=rowsB.get(y);if(eb)for(const fn of eb)fn();
  }
  // 지하 천장 횡보 그림자 & 출구 비상등 점멸
  lx.fillStyle='rgba(4,6,10,.22)';
  for(let gy=28;gy<=128;gy+=12){const sy_=gy*TS+oy;if(sy_>-8&&sy_<LH+8)lx.fillRect(70*TS+ox,sy_,12*TS,3)}
  if(R.links&&tk)for(const lk of R.links){
   if(lk.fromZ!==-1)continue;
   const lx_=lk.x*TS+ox+7,ly_=lk.y*TS+oy+2;
   if(lx_>-4&&ly_>-4&&lx_<LW+4&&ly_<LH+4){lx.fillStyle='#ff9838';lx.fillRect(lx_,ly_,2,2)}
  }
 }else{
  // ===== 지상(1F / 2F / 3F) 2.5D 렌더링 (512×512 지연 청크 블릿) =====
  if(R.getBgChunk){
   blitChunks(R.getBgChunk,ox,oy);
  }else blitClip(R.bg,ox,oy);
  if(R.links)for(const lk of R.links)if(lk.fromZ===0||lk.toZ===0)drawLink25D(lk,ox,oy,0);
  for(const b of R.blood){if((b.z||0)!==0)continue;const bx=X(b.x),by=Y(b.y);if(bx<-2||by<-2||bx>LW||by>LH)continue;lx.fillStyle=b.c;lx.fillRect(bx,by,b.s,b.s)}
  for(const c of R.cas){if((c.z||0)!==0)continue;const cx=X(c.x),cy=Y(c.y);if(cx<0||cy<0||cx>LW||cy>LH)continue;lx.fillStyle=c.sh?'#b8332a':'#d8a840';lx.fillRect(cx,cy,c.t<.35?1:2,1)}
  for(const e of R.exts){const cx=X(e.px),cy=Y(e.py);lx.fillStyle=e.req==='cash'?'rgba(240,200,80,.14)':'rgba(140,220,90,.12)';dotEll(lx,cx,cy,32,32);lx.fillStyle=e.req==='cash'?'#f0c850':'#9ce060';for(let i=0;i<40;i++){if((i+tk)%2)continue;const a=i/40*PI*2;lx.fillRect(Math.round(cx+Math.cos(a)*32),Math.round(cy+Math.sin(a)*32),2,2)}
   lx.fillStyle='#3a6a20';lx.fillRect(cx-1,cy-12,2,12);lx.fillStyle=e.req==='cash'?'#f0c850':tk?'#9ce060':'#7cc040';lx.fillRect(cx+1,cy-12,6,4)}
  const rows0=bucketByRow(entsByZ[0]);
  const carRows=new Map();if(R.geo)for(const c of R.geo.cars){if(c.by<y0||c.by>yEnd)continue;let a=carRows.get(c.by);if(!a){a=[];carRows.set(c.by,a)}a.push(c)}
  const diagRows=new Map();if(R.diags){const yMin=Math.max(0,y0-1);for(const d of R.diags){if(d.by+5<yMin||d.by-5>yEnd)continue;const ry=clamp(d.by,yMin,yEnd);let a=diagRows.get(ry);if(!a){a=[];diagRows.set(ry,a)}a.push(d)}}
  for(let y=Math.max(0,y0-1);y<=yEnd;y++){
   for(let x=x0;x<=x1;x++){const k=y*W+x,v=M[k],sx=x*TS+ox,sy=y*TS+oy;
    if(opq(v)){if((v===6&&R.geo&&R.geo.outer)||(R.diagW&&R.diagW[k]))continue;drawWall25D(x,y,v,(R.hmap&&R.hmap[k])||11,sx,sy)}
    else if(v===4&&(!R.carT||!R.carT[k]))lx.drawImage(TX.crate,sx,sy);
   }
   const ds=diagRows.get(y);if(ds)for(const d of ds)drawDiag25D(d,ox,oy);
   const cs=carRows.get(y);if(cs)for(const c of cs)drawCar25D(c,ox,oy);
   const es=rows0.get(y);if(es)for(const fn of es)fn();
  }
  // 유기적 다종 나무·관목 수관 (결정론적 서브타일 지터 + 바닥 그림자 + 줄기 + 플레이어 근접 시 50% 디더)
  for(let y=Math.max(0,y0-1);y<=Math.min(R.H-1,yEnd+1);y++)for(let x=Math.max(0,x0-1);x<=Math.min(R.W-1,x1+1);x++)if(M[y*W+x]===5){
   const h=treeHash(x,y),sp=FOLIAGE[h%FOLIAGE.length];
   const jx=((h>>4)%9)-4,jy=((h>>8)%9)-4;
   const bx=x*TS+ox+8+jx,by=y*TS+oy+10+jy;
   const nearP=pz===0&&hyp((x+.5)*T+jx/K-P.x,(y+.5)*T+jy/K-P.y)<38;
   // 부드러운 바닥 드리움 그림자
   lx.fillStyle='rgba(6,10,5,.34)';
   dotEll(lx,bx+3,by+4,sp.shR,Math.max(1,Math.round(sp.shR*.55)),true);
   // 나무 종(활엽수/침엽수)은 2.5D 줄기 표현
   if(sp.trunk){
    lx.fillStyle='#3b2a19';lx.fillRect(bx-2,by-6,4,8);
    lx.fillStyle='#543c24';lx.fillRect(bx-1,by-6,2,7);
    lx.fillStyle='#24190e';lx.fillRect(bx-3,by+1,6,2);
   }
   const img=nearP?sp.d:sp.c;
   const cyOff=sp.trunk?Math.round(img.height*.62):Math.round(img.height*.52);
   lx.drawImage(img,Math.round(bx-img.width/2),Math.round(by-cyOff));
  }
  // 건물별 지붕 4단계 체커보드 디더 컷어웨이 (1F: 진입/근접 컷어웨이, 2F/3F: 타 건물 지붕 유지로 2.5D 스카이라인 보존)
  if(R.blds&&R.blds.length){
   const pBid=bldAt(P.x,P.y,pz),ptx=P.x/T,pty=P.y/T;
   for(const b of R.blds){
    if(!b.roofC)continue;
    let tf=0;
    if(pBid===b.id)tf=1;
    else if(pz===0&&ptx>=b.x-2.2&&ptx<=b.x+b.w+2.2&&pty>=b.y-2.2&&pty<=b.y+b.h+2.2)tf=.5;
    b.targetFade=tf;
    b.fade+=(tf-b.fade)*Math.min(1,.28);
    if(Math.abs(tf-b.fade)<.02)b.fade=tf;
    const rx=b.roofX+ox,ry=b.roofY+oy;
    if(rx+b.roofC.width<-8||ry+b.roofC.height<-8||rx>LW+8||ry>LH+8)continue;
    const lvl=Math.round(b.fade*4);
    drawDithered(b.roofC,rx,ry,lvl);
   }
  }
  // 2F 레이어 (pz >= 1이면 전체 렌더, pz === 0이면 창문 너머 보이는 2F 엔티티만)
  const rows1=bucketByRow(entsByZ[1]);
  if(pz>=1&&R.map2){
   if(!R.bg2&&R.bakeBg2)R.bg2=R.bakeBg2();
   lx.fillStyle='rgba(8,10,14,.26)';lx.fillRect(0,0,LW,LH);
   if(R.bg2)blitChunks((cx,cy)=>R.bg2.get(cx,cy),ox,oy-ZOFF);
   for(const b of R.blood){if((b.z||0)!==1)continue;const bx=X(b.x),by=Y(b.y)-ZOFF;if(bx<-2||by<-2||bx>LW||by>LH)continue;lx.fillStyle=b.c;lx.fillRect(bx,by,b.s,b.s)}
   for(const c of R.cas){if((c.z||0)!==1)continue;const cx=X(c.x),cy=Y(c.y)-ZOFF;if(cx<0||cy<0||cx>LW||cy>LH)continue;lx.fillStyle=c.sh?'#b8332a':'#d8a840';lx.fillRect(cx,cy,c.t<.35?1:2,1)}
   const M2=R.map2;
   for(let y=Math.max(0,y0-1);y<=yEnd;y++){
    for(let x=x0;x<=x1;x++){const k=y*W+x,v2=M2[k],sx=x*TS+ox,sy=y*TS+oy-ZOFF;
     if(v2===1)drawWall25D(x,y,1,10,sx,sy,M2);
     else if(v2===9){if(!R.night){lx.fillStyle='rgba(255,244,210,.09)';lx.fillRect(sx+2,sy+TS,TS-4,8)}drawWin25D(sx,sy,R.brokenWin&&R.brokenWin.has('1,'+x+','+y))}
    }
    const es1=rows1.get(y);if(es1)for(const fn of es1)fn();
   }
  }else if(rows1.size){
   for(const es1 of rows1.values())for(const fn of es1)fn();
  }
  // 3F 레이어 (Capital Insight 3F)
  const rows2=bucketByRow(entsByZ[2]);
  if(pz>=2&&R.map3){
   if(!R.bg3&&R.bakeBg3)R.bg3=R.bakeBg3();
   lx.fillStyle='rgba(8,10,14,.24)';lx.fillRect(0,0,LW,LH);
   if(R.bg3)blitChunks((cx,cy)=>R.bg3.get(cx,cy),ox,oy-ZOFF*2);
   for(const b of R.blood){if((b.z||0)!==2)continue;const bx=X(b.x),by=Y(b.y)-ZOFF*2;if(bx<-2||by<-2||bx>LW||by>LH)continue;lx.fillStyle=b.c;lx.fillRect(bx,by,b.s,b.s)}
   for(const c of R.cas){if((c.z||0)!==2)continue;const cx=X(c.x),cy=Y(c.y)-ZOFF*2;if(cx<0||cy<0||cx>LW||cy>LH)continue;lx.fillStyle=c.sh?'#b8332a':'#d8a840';lx.fillRect(cx,cy,c.t<.35?1:2,1)}
   const M3=R.map3;
   for(let y=Math.max(0,y0-1);y<=yEnd;y++){
    for(let x=x0;x<=x1;x++){const k=y*W+x,v3=M3[k],sx=x*TS+ox,sy=y*TS+oy-ZOFF*2;
     if(v3===1)drawWall25D(x,y,1,10,sx,sy,M3);
     else if(v3===9){if(!R.night){lx.fillStyle='rgba(255,244,210,.11)';lx.fillRect(sx+2,sy+TS,TS-4,10)}drawWin25D(sx,sy,R.brokenWin&&R.brokenWin.has('2,'+x+','+y))}
    }
    const es2=rows2.get(y);if(es2)for(const fn of es2)fn();
   }
  }else if(rows2.size){
   for(const es2 of rows2.values())for(const fn of es2)fn();
  }
 }
 // 예광 꼬리: 머리는 밝고 꼬리로 갈수록 투명하게(1px 도트)
 for(const b of R.bullets){const bz=b.z||0;if(pz<0?bz!==-1:bz<0)continue;const zy=zOffOf(bz),v=hyp(b.vx,b.vy)||1,tl=Math.min(b.dist||0,70)+6,ax=X(b.x),ay=Y(b.y)-zy,bx=X(b.x-b.vx/v*tl),by=Y(b.y-b.vy/v*tl)-zy;const n=Math.max(Math.abs(ax-bx),Math.abs(ay-by))||1,rgb=b.own==='p'?'240,200,80':'255,138,90';for(let i=0;i<=n;i++){const q=i/n;lx.fillStyle=i<2?`rgba(255,246,200,${1-q*.3})`:`rgba(${rgb},${(1-q)*(1-q)*.95})`;lx.fillRect(Math.round(ax+(bx-ax)*q),Math.round(ay+(by-ay)*q),1,1)}}
 for(const s of R.sparks){const sz=s.z||0;if(pz<0?sz!==-1:sz<0)continue;if(s.t0==null)s.t0=s.t;const k=clamp(s.t/s.t0,0,1),sx=X(s.x),sy=Y(s.y)-zOffOf(sz);if(s.blood){lx.fillStyle=`rgba(168,38,28,${.4+.6*k})`;const r=1+Math.round((1-k)*2);lx.fillRect(sx,sy,1,1);lx.fillRect(sx+r,sy-1,1,1);lx.fillRect(sx-r,sy+1,1,1);lx.fillRect(sx-1,sy-r,1,1)}else{const r=1+Math.round(k*2);lx.fillStyle=`rgba(255,246,210,${k})`;lx.fillRect(sx,sy,1,1);lx.fillStyle=`rgba(255,200,100,${.3+.7*k})`;lx.fillRect(sx-r,sy,1,1);lx.fillRect(sx+r,sy,1,1);lx.fillRect(sx,sy-r,1,1);lx.fillRect(sx,sy+r,1,1)}}
 for(const f of R.fx){const fz=f.z||0;if(pz<0?fz!==-1:fz<0)continue;if(f.t0==null)f.t0=f.t;const fx_=X(f.x),fy=Y(f.y)-zOffOf(fz),age=1-clamp(f.t/f.t0,0,1),al=Math.min(1,f.t*2);if(f.k==='smoke'||f.k==='rsmoke'){const r=1+Math.round(age*(f.k==='rsmoke'?3:2.5)),a=(1-age)*(1-age)*(f.k==='rsmoke'?.6:.5);lx.fillStyle=f.k==='rsmoke'?`rgba(235,68,54,${a})`:`rgba(196,196,186,${a})`;dotEll(lx,fx_,fy,r,r,r>1);continue}lx.fillStyle=f.k==='glass'?`rgba(180,232,255,${al*.9})`:f.k==='rsmoke'?`rgba(235,68,54,${al*.52})`:f.k==='smoke'?`rgba(190,190,180,${al*.45})`:f.k==='cdust'?`rgba(176,170,152,${al*.8})`:f.k==='spk'?'rgba(0,0,0,0)':`rgba(160,140,100,${al*.5})`;lx.fillRect(fx_,fy,f.k==='smoke'||f.k==='rsmoke'?3:1,f.k==='smoke'||f.k==='rsmoke'?3:1)}
 for(const g of R.nades){const gz=g.z||0;if(pz<0?gz!==-1:gz<0)continue;const gx=X(g.x),gy=Y(g.y)-zOffOf(gz);lx.fillStyle='#0b0c08';lx.fillRect(gx-2,gy-2,5,5);lx.fillStyle=g.k==='f1'?'#4a5a32':g.k==='flashg'?'#e2bb55':g.k==='flare_g'?'#48c858':'#c8c4b0';lx.fillRect(gx-1,gy-1,3,3);if(g.fuse<.8&&Math.floor(R.time*14)%2){lx.fillStyle='#ff5a4a';lx.fillRect(gx,gy-2,1,1)}}
 if(R.airdrop&&R.airdrop.dropped&&R.airdrop.smokeT>0&&pz>=0){
  const ax_=X(R.airdrop.x),ay_=Y(R.airdrop.y);
  const ag=lx.createRadialGradient(ax_,ay_,2,ax_,ay_,46);ag.addColorStop(0,'rgba(240,65,50,.38)');ag.addColorStop(1,'rgba(240,65,50,0)');
  lx.fillStyle=ag;lx.beginPath();lx.arc(ax_,ay_,46,0,PI*2);lx.fill();
  lx.fillStyle='#ff7868';lx.fillRect(ax_-1,ay_-1,3,3);
 }
 if(R.flareT>0&&R.flarePos&&(pz<0?R.flarePos.z===-1:R.flarePos.z>=0)){
  const fx_=X(R.flarePos.x),fy_=Y(R.flarePos.y)-zOffOf(R.flarePos.z||0);
  const fg=lx.createRadialGradient(fx_,fy_,2,fx_,fy_,42);fg.addColorStop(0,'rgba(80,255,110,.45)');fg.addColorStop(1,'rgba(80,255,110,0)');
  lx.fillStyle=fg;lx.beginPath();lx.arc(fx_,fy_,42,0,PI*2);lx.fill();
  lx.fillStyle='#a8ffb8';lx.fillRect(fx_-1,fy_-1,3,3);
 }
 if(R.melee&&R.melee.t>0&&!P.gone){const pz_=P.z||0,cx=X(P.x),cy=Y(P.y)-zOffOf(pz_),k_=1-R.melee.t/.16;lx.fillStyle=R.melee.t>.08?'#f4ecd0':'#9a9e98';for(let i=0;i<7;i++){const an=R.melee.a-.9+i*.3*Math.min(1,k_*2+.3),rr=7+(i%2);lx.fillRect(Math.round(cx+Math.cos(an)*rr),Math.round(cy+Math.sin(an)*rr),1,1)}}
 for(const f of R.flashes){const fz=f.z||0;if(pz<0?fz!==-1:fz<0)continue;const fx_=X(f.x),fy=Y(f.y)-zOffOf(fz);{const kk=f.t0?clamp(f.t/f.t0,0,1):1,lr=f.big?40:Math.round(10+8*kk);lx.fillStyle=`rgba(255,200,110,${(R.night||pz<0?.14:.07)*(.5+.5*kk)})`;dotEll(lx,fx_,fy,lr,lr,true);lx.fillStyle=`rgba(255,214,140,${R.night||pz<0?.14:.07})`;dotEll(lx,fx_,fy,lr>>1,lr>>1,true)}if(f.a!=null&&!f.big){const k=clamp(f.t/(f.t0||.07),0,1),ca=Math.cos(f.a),sa=Math.sin(f.a),len=3+Math.round(7*k);for(let j=0;j<=len;j++){const q=j/len,px_=Math.round(fx_+ca*j),py_=Math.round(fy+sa*j);lx.fillStyle=q<.35?`rgba(255,250,220,${k})`:`rgba(255,${Math.round(200-q*90)},70,${k*(1-q*.7)})`;lx.fillRect(px_,py_,1,1);if(q<.6&&j>0){const w=Math.round((1-q)*1.6*k);for(let s_=1;s_<=w;s_++){lx.fillRect(Math.round(px_-sa*s_),Math.round(py_+ca*s_),1,1);lx.fillRect(Math.round(px_+sa*s_),Math.round(py_-ca*s_),1,1)}}}for(const da of[-.75,.75]){const c2=Math.cos(f.a+da),s2=Math.sin(f.a+da);for(let j=1;j<=Math.round(3*k);j++){lx.fillStyle=`rgba(255,190,90,${k*.8})`;lx.fillRect(Math.round(fx_+c2*j),Math.round(fy+s2*j),1,1)}}lx.fillStyle=`rgba(255,255,235,${k})`;lx.fillRect(Math.round(fx_)-1,Math.round(fy)-1,3,3)}else if(f.big){lx.fillStyle='#fff6c8';lx.fillRect(fx_-4,fy-4,9,9);lx.fillStyle='#f0a030';lx.fillRect(fx_-7,fy-1,15,3);lx.fillRect(fx_-1,fy-7,3,15)}else{lx.fillStyle='#fff2b0';lx.fillRect(fx_-1,fy-1,3,3);lx.fillStyle='#f0a030';lx.fillRect(fx_-3,fy,7,1);lx.fillRect(fx_,fy-3,1,7)}}
 for(const s of R.smokes){const sz=s.z||0;if(pz<0?sz!==-1:sz<0)continue;const sx=X(s.x),sy=Y(s.y)-zOffOf(sz),sr=Math.round(s.r*K),al=clamp(Math.min(s.t/2.5,(s.max-s.t)/.8),0,1);for(let i=0;i<7;i++){const a=i*.9+R.time*.25,ox_=Math.round(Math.cos(a)*sr*.32),oy_=Math.round(Math.sin(a)*sr*.32),rr=Math.round(sr*(i?0.55:0.75));lx.fillStyle=`rgba(192,198,188,${al*(i?.32:.48)})`;dotEll(lx,sx+ox_,sy+oy_,rr,rr,true)}}
 // 안개 · 야간 · 지하 어둠 · 손전등 · 야시경 (통합 360° 레이캐스트 + 부드러운 주변시야 페넘브라 + ADS 동적 시야)
 const nvgOn=hasNVG(),ltOn=hasLight(),darkEnv=R.night||pz<0,inBld=isIndoor(P.x,P.y,pz);
 const wMul=inBld?(1-(1-weatherVisMul(pz))*.35):weatherVisMul(pz);
 const px_=X(P.x),py_=Y(P.y)-pzy;
 const tgtFov=P.ads?.86:FOVH,tgtMul=P.ads?1.16:1;
 R.visFov=(R.visFov||FOVH)+(tgtFov-(R.visFov||FOVH))*.16;
 R.visRangeMul=(R.visRangeMul||1)+(tgtMul-(R.visRangeMul||1))*.14;
 const maxVR=(darkEnv&&!nvgOn?(ltOn?940:470):(R.night?1350:VR)*(pz>=2?1.25:pz===1?1.15:1)*R.visRangeMul)*wMul;
 const fullVis=visPoly(P.x,P.y,0,PI*2,maxVR,pz,true);
 // 동적 날씨 렌더 (폭우 빗줄기 · 안개 · 번개 섬광)
 if(pz>=0&&R.weather&&!R.isRange){
  const rn=weatherRain(),fg=weatherFog();
  if(fg>.05){lx.fillStyle=`rgba(182,192,186,${(inBld?.12:.28)*fg})`;lx.fillRect(0,0,LW,LH)}
  if(rn>.08){
   lx.fillStyle=`rgba(165,195,220,${(inBld?.14:.36)*rn})`;
   const cnt=Math.round((inBld?24:68)*rn),t0=R.time*260;
   for(let i=0;i<cnt;i++){
    const rx=((i*97.3-t0*.32)%LW+LW)%LW|0,ry=((i*53.7+t0)%LH+LH)%LH|0;
    lx.fillRect(rx,ry,1,4);lx.fillRect(rx-1,ry+4,1,2);
   }
  }
  if(R.weather.lightT>0){lx.fillStyle=`rgba(215,235,255,${Math.min(.55,R.weather.lightT*1.6)})`;lx.fillRect(0,0,LW,LH)}
 }
 if(darkEnv&&!nvgOn){lx.fillStyle=pz<0?'rgba(6,10,18,.34)':'rgba(8,14,28,.28)';lx.fillRect(0,0,LW,LH)}
 if(ltOn){
  const lpts=sliceVis(fullVis,P.a,.38,940);
  const lg=lx.createRadialGradient(px_,py_,4,px_,py_,940*K);
  lg.addColorStop(0,darkEnv?'rgba(255,244,200,.26)':'rgba(255,246,210,.11)');
  lg.addColorStop(.72,darkEnv?'rgba(255,244,200,.14)':'rgba(255,246,210,.05)');
  lg.addColorStop(1,'rgba(255,244,200,0)');
  lx.fillStyle=lg;lx.beginPath();lx.moveTo(px_,py_);
  for(let i=0;i<lpts.length;i++){const[a,d]=lpts[i];lx.lineTo(X(P.x+Math.cos(a)*d),Y(P.y+Math.sin(a)*d)-pzy)}
  lx.closePath();lx.fill();
 }
 fx.setTransform(1,0,0,1,0,0);fx.globalCompositeOperation='source-over';fx.shadowBlur=0;fx.clearRect(0,0,LW,LH);
 const fogCol=darkEnv?(nvgOn?'rgba(2,10,4,.68)':(pz<0?'rgba(4,6,12,.85)':R.weather&&R.weather.lightT>0?'rgba(14,22,36,.42)':'rgba(3,5,10,.89)')):(inBld?'rgba(6,8,5,.5)':'rgba(6,8,5,.36)');
 fx.fillStyle=fogCol;fx.fillRect(0,0,LW,LH);
 fx.globalCompositeOperation='destination-out';
 const fPt=(a,d,max)=>{const hit=d<max-.5,ed=hit?d+7:d;return[X(P.x+Math.cos(a)*ed),Y(P.y+Math.sin(a)*ed)-pzy]};
 const cutVis=(pts,max,al,cone,softStop)=>{
  const rg=fx.createRadialGradient(px_,py_,0,px_,py_,max*K);
  rg.addColorStop(0,`rgba(0,0,0,${al})`);
  rg.addColorStop(softStop||.72,`rgba(0,0,0,${al})`);
  rg.addColorStop(1,'rgba(0,0,0,0)');
  fx.fillStyle=rg;fx.shadowBlur=0;
  fx.beginPath();
  if(cone)fx.moveTo(px_,py_);
  for(let i=0;i<pts.length;i++){const[qx,qy]=fPt(pts[i][0],pts[i][1],max);if(!cone&&i===0)fx.moveTo(qx,qy);else fx.lineTo(qx,qy)}
  fx.closePath();fx.fill();
 };
 // 1) 360° 부드러운 근거리 주변 인지 (딱딱한 원 경계 제거)
 const nearR=darkEnv&&!nvgOn?(pz<0?150:135):NEAR;
 cutVis(fullVis.map(([a,d])=>[a,Math.min(nearR,d)]),nearR,darkEnv&&!nvgOn?.88:1,false,.42);
 // 2) 다층 페넘브라 시야 콘 (넓은 주변시야 46% → 중간 74% → 중심 주시야 100%)
 if(darkEnv&&!nvgOn){
  const dimR=pz<0?470:410;
  cutVis(sliceVis(fullVis,P.a,R.visFov+.34,dimR*.82),dimR*.82,.42,true,.55);
  cutVis(sliceVis(fullVis,P.a,R.visFov,dimR),dimR,.82,true,.65);
  if(ltOn){
   cutVis(sliceVis(fullVis,P.a,.50,940*.85),940*.85,.45,true,.62);
   cutVis(sliceVis(fullVis,P.a,.38,940),940,1,true,.74);
  }
 }else{
  cutVis(sliceVis(fullVis,P.a,R.visFov+.42,maxVR*.76),maxVR*.76,.46,true,.52);
  cutVis(sliceVis(fullVis,P.a,R.visFov+.18,maxVR*.90),maxVR*.90,.74,true,.62);
  cutVis(sliceVis(fullVis,P.a,R.visFov,maxVR),maxVR,1,true,.86);
 }
 fx.shadowBlur=0;fx.shadowColor='transparent';
 lx.drawImage(fog,0,0);
 // 총알·피격 광원(안개 위 가산 합성, 어두울수록 강하게)
 {const dk=darkEnv&&!nvgOn?1:.45;lx.save();lx.globalCompositeOperation='lighter';
  for(const b of R.bullets){const bz=b.z||0;if(pz<0?bz!==-1:bz<0)continue;const ax=X(b.x),ay=Y(b.y)-zOffOf(bz);if(ax<-10||ay<-10||ax>LW+10||ay>LH+10)continue;
   lx.fillStyle=b.own==='p'?`rgba(255,190,90,${.16*dk})`:`rgba(255,120,70,${.16*dk})`;dotEll(lx,ax,ay,5,5,true);lx.fillStyle=`rgba(255,236,180,${.5*dk})`;lx.fillRect(Math.round(ax),Math.round(ay),1,1)}
  for(const s_ of R.sparks){if(s_.blood)continue;const sz=s_.z||0;if(pz<0?sz!==-1:sz<0)continue;const sx=X(s_.x),sy=Y(s_.y)-zOffOf(sz),r=Math.max(2,Math.round(10*Math.min(1,s_.t/.15)));
   lx.fillStyle=`rgba(255,200,110,${.22*dk})`;dotEll(lx,sx,sy,r,r,true);lx.fillStyle=`rgba(255,240,190,${.35*dk})`;dotEll(lx,sx,sy,r>>1,r>>1)}
  for(const f of R.fx){if(f.k!=='spk')continue;const fz=f.z||0;if(pz<0?fz!==-1:fz<0)continue;const sx=X(f.x),sy=Y(f.y)-zOffOf(fz),v=hyp(f.vx,f.vy)||1,al=Math.min(1,f.t*5);for(let j=0;j<3;j++){lx.fillStyle=`rgba(255,${220-j*40},${140-j*40},${al*(1-j*.3)})`;lx.fillRect(Math.round(sx-f.vx/v*j),Math.round(sy-f.vy/v*j),1,1)}}
  lx.restore()}
 // UI 레이어
 const U=PX,uw=ui.width,uh=ui.height;ux.setTransform(1,0,0,1,0,0);ux.clearRect(0,0,uw,uh);ux.imageSmoothingEnabled=false;
 if(nvgOn){ux.fillStyle='rgba(34,195,72,.2)';ux.fillRect(0,0,uw,uh);ux.fillStyle='rgba(0,28,8,.14)';for(let y=0;y<uh;y+=U*2)ux.fillRect(0,y,uw,U);const vb=U*8;ux.fillStyle='rgba(0,14,4,.38)';ux.fillRect(0,0,uw,vb);ux.fillRect(0,uh-vb,uw,vb);ux.fillRect(0,vb,vb,uh-vb*2);ux.fillRect(uw-vb,vb,vb,uh-vb*2)}
 const UX=wx=>uw/2+(wx-R.camX)*K*U,UY=wy=>uh/2+(wy-R.camY)*K*U;
 const fs=Math.max(12,Math.round(12*DPR/6)*6);ux.font=`${fs}px Galmuri11,monospace`;ux.textAlign='center';
 const txt=(s,x,y,c)=>{ux.fillStyle='#000';ux.fillText(s,x+DPR,y+DPR);ux.fillText(s,x-DPR,y);ux.fillStyle=c;ux.fillText(s,x,y)};
 for(const p of R.pings){
  const rad=p.step?42:p.nade?52:60,px0=UX(P.x)+Math.cos(p.a)*rad*U*K*1.6,py0=UY(P.y)+Math.sin(p.a)*rad*U*K*1.6;
  if(p.step){ux.fillStyle=p.dz?(p.dz>0?`rgba(136,216,255,${p.t*.85})`:`rgba(226,187,85,${p.t*.85})`):`rgba(205,205,195,${p.t*.75})`;for(let i=-2;i<=2;i++){const a=p.a+i*.06;ux.fillRect(Math.round((UX(P.x)+Math.cos(a)*42*U*K*1.6)/U)*U,Math.round((UY(P.y)+Math.sin(a)*42*U*K*1.6)/U)*U,U,U)}}
  else if(p.nade){ux.fillStyle=`rgba(255,115,45,${Math.min(1,p.t)})`;for(let i=-5;i<=5;i++){const a=p.a+i*.065;ux.fillRect(Math.round((UX(P.x)+Math.cos(a)*52*U*K*1.6)/U)*U,Math.round((UY(P.y)+Math.sin(a)*52*U*K*1.6)/U)*U,2*U,2*U)}txt('!수류탄',px0,py0-10*DPR,'#ff9648')}
  else{ux.fillStyle=p.hit?`rgba(230,70,60,${p.t})`:`rgba(240,200,120,${p.t*.85})`;for(let i=-4;i<=4;i++){const a=p.a+i*.07;ux.fillRect(Math.round((UX(P.x)+Math.cos(a)*60*U*K*1.6)/U)*U,Math.round((UY(P.y)+Math.sin(a)*60*U*K*1.6)/U)*U,2*U,2*U)}}
  if(p.dz)txt(p.dz>0?'▲위층':'▼아래층',px0,py0-5*DPR,p.dz>0?'#88d8ff':'#e2bb55');
 }
 const mt=(touchMode?96:70)*DPR,mb=(touchMode?60:50)*DPR,ms=34*DPR;
 const labs=[],briefOn=!$('#brief').classList.contains('hide');
 for(const e of R.exts){const sx=UX(e.px),sy=UY(e.py),dm=Math.round(hyp(e.px-P.x,e.py-P.y)/T);
  const ecol=e.req==='cash'?'#f0c850':'#bfe88a';
  if(pz===0&&sx>ms&&sx<uw-ms&&sy>mt&&sy<uh-mb){const sub=e.req==='cash'?(e.paid?' · 결제 완료':' · ₽5,000'):e.req==='code'?(e.paid?' · 개방 완료':' · 타르타워 키'):e.req==='flare'?(R.flareT>0?' · 신호탄 활성':' · 신호탄 권장'):'';txt('탈출 · '+e.n+sub,sx,sy+40*U*K*1.1,ecol)}
  else if(!R.showMap){const cx=uw/2,cy=uh/2,dx=sx-cx,dy=sy-cy;const k=Math.min(dx>0?(uw-ms-cx)/dx:dx<0?(ms-cx)/dx:1e9,dy>0?(uh-mb-cy)/dy:dy<0?(mt-cy)/dy:1e9);const ax=cx+dx*k,ay=cy+dy*k,a=Math.atan2(dy,dx);
   {const u=PX,bx=Math.round(ax/u)*u,by=Math.round(ay/u)*u,ca=Math.cos(a),sa=Math.sin(a);for(const[col,ex]of[['#000',1],[e.req==='cash'?'#f0c850':'#9ce060',0]])for(let jj=-7;jj<=7;jj++)for(let ii=-7;ii<=7;ii++){const fu=ii*ca+jj*sa,fv=-ii*sa+jj*ca;if(fu<=4+ex&&fu>=-3-ex&&Math.abs(fv)<=(4-fu)*.7+ex){ux.fillStyle=col;ux.fillRect(bx+ii*u,by+jj*u,u,u)}}}
   const sn=e.n.replace(/\s*\([^)]*\)/g,''),ca=Math.cos(a);
   ux.textAlign=ca>.35?'right':ca<-.35?'left':'center';
   const lx=ca>.35?Math.min(uw-10*DPR,ax-12*DPR):ca<-.35?Math.max(10*DPR,ax+12*DPR):clamp(ax,ms+40*DPR,uw-ms-40*DPR);
   {const s_=`${sn} ${dm}m`,w_=ux.measureText(s_).width,x0=ca>.35?lx-w_:ca<-.35?lx:lx-w_/2,x1=x0+w_,dir=ay>uh/2?-1:1;let ty=ay-Math.sin(a)*14*DPR+(Math.sin(a)<0?fs:0);for(let n=0;n<6&&labs.some(r=>r[0]<x1+4*DPR&&x0<r[1]+4*DPR&&Math.abs(r[2]-ty)<fs+2*DPR);n++)ty+=dir*(fs+4*DPR);labs.push([x0,x1,ty]);txt(s_,lx,ty,ecol)}ux.textAlign='center'}}
 if(NET.live&&NET.game==='coop'&&!R.showMap)for(const q of R.peers||[]){if(q.dead)continue;const sx=UX(q.x),sy=UY(q.y)-zOffOf(q.z||0)*U;if(q.vis&&sx>ms&&sx<uw-ms&&sy>mt&&sy<uh-mb)continue;const cx=uw/2,cy=uh/2,dx=sx-cx,dy=sy-cy;if(!dx&&!dy)continue;const k=Math.min(dx>0?(uw-ms-cx)/dx:dx<0?(ms-cx)/dx:1e9,dy>0?(uh-mb-cy)/dy:dy<0?(mt-cy)/dy:1e9)*.94,ax=cx+dx*k,ay=cy+dy*k,a=Math.atan2(dy,dx),u=PX,bx=Math.round(ax/u)*u,by=Math.round(ay/u)*u,ca=Math.cos(a),sa=Math.sin(a);for(const[col,ex]of[['#000',1],['#7cc0ff',0]])for(let jj=-6;jj<=6;jj++)for(let ii=-6;ii<=6;ii++){const fu=ii*ca+jj*sa,fv=-ii*sa+jj*ca;if(fu<=3+ex&&fu>=-3-ex&&Math.abs(fv)<=(3-fu)*.6+ex){ux.fillStyle=col;ux.fillRect(bx+ii*u,by+jj*u,u,u)}}txt(q.name+` ${Math.round(hyp(q.x-P.x,q.y-P.y)/T)}m`,clamp(bx-ca*28*DPR,ms+30*DPR,uw-ms-30*DPR),by-sa*18*DPR+fs*.4,'#9cd0ff')}
 for(const q of R.peers||[]){if(!q.vis)continue;txt(q.name+(q.z!==pz?` (${Z_NAME(q.z)})`:''),UX(q.x),UY(q.y)-zOffOf(q.z||0)*U-18*U*K*1.4,NET.game==='pvpve'?'#ff9c8f':'#9cd0ff')}
 for(const e of R.enemies){if(!e.vis)continue;const ez=e.z||0,ex=UX(e.x),ey=UY(e.y)-zOffOf(ez)*U-18*U*K*1.4,zt=ez!==pz?` ${Z_NAME(ez)}`:'';
  if(e.stun>0)txt('경직!'+zt,ex,ey,'#ffd84a');
  else if(e.blind>0)txt('실명'+zt,ex,ey,'#fff2b0');
  else if(e.nadeWind>0)txt('!수류탄'+zt,ex,ey,'#ff8c3a');
  else if(e.healT>0)txt('치료중'+zt,ex,ey,'#9ce060');
  else if(e.rel>0)txt('재장전'+zt,ex,ey,'#f0c850');
  else if(e.state==='combat'&&e.sees)txt('!'+zt,ex,ey,e.tgt===P?'#ff5a4a':'#e0a24c');
  else if(e.state==='cover'||e.state==='flank')txt((e.state==='flank'?'우회':'엄폐')+zt,ex,ey,'#f0c850');
  else if(e.state==='inv'||e.state==='look')txt('?'+zt,ex,ey,'#f0c850');
  else if(zt)txt(Z_NAME(ez),ex,ey,'#a8d8ff')}
 // 적 대사/콜아웃 말풍선 & 코옵 전술 핑
 for(const v of R.vo||[]){
  if(v.e&&!v.e.dead&&v.e.vis){
   const vz=v.e.z||0,vx=UX(v.e.x),vy=UY(v.e.y)-zOffOf(vz)*U-30*U*K*1.4;
   ux.globalAlpha=Math.min(1,v.t*1.5);
   txt(`"${v.s}"`,vx,vy,v.fac==='pmc'?'#ffd87a':v.fac==='raider'?'#ff9c8f':'#d8d4be');
   ux.globalAlpha=1;
  }
 }
 for(const tp of R.tPings||[]){
  const tz=tp.z||0;if(pz<0?tz!==-1:tz<0)continue;
  const tx_=UX(tp.x),ty_=UY(tp.y)-zOffOf(tz)*U,u=PX,rad=Math.round(5+(1-(tp.t%1))*8);
  pcirc(Math.round(tx_/u)*u,Math.round(ty_/u)*u,rad,u,'#6fd0e0');
  txt(`◈ ${tp.name}${tz!==pz?' ('+Z_NAME(tz)+')':''}`,tx_,ty_-14*DPR,'#88e8ff');
 }
 {const w_=curW();let pr=null,col='#f0c850';if(R.act)pr=1-R.act.t/R.act.tot;else if(P.jamT>0){pr=1-P.jamT/(P.jamTot||1.5);col='#ff8c3a'}else if(P.load){pr=P.load.el/Math.max(.01,P.load.tot);col='#c99a3c'}else if(P.heal){pr=1-P.heal.t/P.heal.tot;col='#8bc34a'}else if(P.rel>0&&w_)pr=1-P.rel/(P.relT||1);else if(R.extT>0){pr=R.extT/8;col='#9ce060'}
  if(pr!=null){const u=PX,rx=Math.round(UX(P.x)/u)*u,ry=Math.round((UY(P.y)-pzy*U)/u)*u;pcirc(rx,ry,13,u,'rgba(0,0,0,.65)');if(pr>0)pcirc(rx,ry,13,u,col,-PI/2,-PI/2+PI*2*clamp(pr,0,1))}
  if(R.extT>0){const bf=Math.round(fs*2);ux.font=`700 ${bf}px Galmuri11,monospace`;txt(`탈출까지 ${(8-R.extT).toFixed(1)}초`,uw/2,uh*.26,'#bfe88a');ux.font=`${fs}px Galmuri11,monospace`}}
 const nc=nearCont(),nd=nearDoor(),nm=nearMount();const tu=$('#tuse');if(touchMode){const show=!!((P.mount||nm||nd||nc)&&!invOpen&&!R.act);tu.classList.toggle('hide',!show);if(show){const lb=P.mount?'🎯 거치 화기 해제':nm?`🎯 ${nm.name} (${nm.ammo})`:nd?(nd.locked?(findKey(nd.key)?'🔓 열기 · '+nd.name:'🔒 '+nd.name+' (열쇠 필요)'):(nd.open?'🚪 문 닫기':'🚪 문 열기')):(nc.searched?'✓ 열기 · ':'📦 줍기 · ')+nc.name;if(tu.textContent!==lb)tu.textContent=lb}}
 if(touchMode&&(stick(TR).m>.18||fireId!==null)&&!invOpen){const sh=stick(TR).m>.72||fireId!==null;ux.fillStyle=sh?'rgba(255,110,90,.85)':'rgba(240,220,160,.6)';for(let d=40;d<520;d+=26){ux.fillRect(UX(P.x+Math.cos(P.a)*d)-2*DPR,UY(P.y+Math.sin(P.a)*d)-2*DPR,4*DPR,4*DPR)}}
 if(briefOn){}else if(P.mount&&!invOpen&&!touchMode){
  txt(`[F] ${P.mount.name} 해제 (${P.mount.ammo}/${P.mount.maxAmmo})`,UX(P.mount.x),UY(P.mount.y)-zOffOf(P.mount.z||0)*U-18*U,'#f0c850');
 }else if(nm&&!invOpen&&!touchMode){
  txt(`[F] ${nm.name} 탑승 (${nm.ammo}/${nm.maxAmmo})`,UX(nm.x),UY(nm.y)-zOffOf(nm.z||0)*U-16*U,'#ffd87a');
 }else if(nd&&!invOpen&&!touchMode){
  const dy_=UY(nd.y)-zOffOf(nd.z||0)*U-14*U;
  if(nd.locked){const hk=!!findKey(nd.key);txt(hk?`[F] ${nd.name} 열기`:`${nd.name} (${DB[nd.key].s} 필요)`,UX(nd.x),dy_,hk?'#e2bb55':'#ff9c8f')}
  else txt(nd.open?'[F] 문 닫기':'[F] 문 열기 · [B] 강제 개방',UX(nd.x),dy_,'#d8e8c8');
 }
 else if(nc&&!invOpen&&!touchMode)txt('[F] '+nc.name+(nc.searched?' (확인됨 ✓)':' 뒤지기'),UX(nc.x),UY(nc.y)-zOffOf(nc.z||0)*U-14*U,nc.searched?'#b4be9e':'#f0e2b0');
 // 근처 계단/지하 램프 안내 라벨
 if(R.links&&!R.showMap&&!invOpen&&!briefOn){
  for(const lk of R.links){
   if(lk.fromZ!==pz&&lk.toZ!==pz)continue;
   const lx_=(lk.x+.5)*T,ly_=(lk.y+1)*T;
   if(hyp(lx_-P.x,ly_-P.y)<T*3.2){
    const goZ=lk.fromZ===pz?lk.toZ:lk.fromZ,up=goZ>pz;
    txt(`${up?'▲':'▼'} ${Z_NAME(goZ)}${lk.label?' · '+lk.label:''}`,UX(lx_),UY(ly_)-zOffOf(pz)*U-16*U,up?'#e2bb55':'#88d8ff');
   }
  }
 }
 {const o=w?wst(w):null,spr=w?(DB[w.k].spr*(P.ads?o.ads:o.hip)*(P.moving?o.move:1)*(touchMode?1.3:1)+P.recoil):3;let mx,my,show=true,aimTz=pz;
  if(touchMode){const tg=P.lock&&!P.lock.dead&&P.lock.vis?P.lock:null;show=!!tg||stick(TR).m>.18;if(tg){aimTz=tg.z||0;mx=UX(tg.x);my=UY(tg.y)-zOffOf(tg.z||0)*U;const bs=16*DPR,bl=6*DPR;ux.fillStyle='rgba(255,90,74,.9)';for(const[sx,sy]of[[-1,-1],[1,-1],[-1,1],[1,1]]){ux.fillRect(mx+sx*bs-(sx<0?0:2*DPR),my+sy*bs-(sy<0?0:bl),2*DPR,bl);ux.fillRect(mx+sx*bs-(sx<0?0:bl),my+sy*bs-(sy<0?0:2*DPR),bl,2*DPR)}}else{mx=UX(P.x+Math.cos(P.a)*260);my=UY(P.y+Math.sin(P.a)*260)-pzy*U}}
  else{
   mx=Math.round((mouse.x-VX)*DPR);my=Math.round((mouse.y-VY)*DPR);
   const wx=R.camX+(mouse.x-VX-VW/2)*DPR/PX/K,wy=R.camY+(mouse.y-VY-VH/2)*DPR/PX/K;
   let best=null,bd=48;for(const e of R.enemies){if(!e.vis||e.dead)continue;const dd=hyp(e.x-wx,e.y-wy);if(dd<bd){bd=dd;best=e}}
   if(best)aimTz=best.z||0;else if(pz>=1&&tileZ(wx,wy,pz)===0&&bldAt(wx,wy,0)===0)aimTz=0;
  }
  if(show&&!paused&&!invOpen&&!R.showMap){
   reticle(mx,my,Math.round(2+spr*1.2),o?o.xh:'none',P.ads,R.hitT>0,o&&o.laser);
   if(aimTz!==pz)txt(`${Z_NAME(aimTz)}${aimTz<pz?'↓':'↑'} 사격`,mx+26*DPR,my-8*DPR,aimTz<pz?'#e2bb55':'#88d8ff');
  }}
 for(const f of R.ft){const k_=1-f.t/.8,yy=UY(f.y)-k_*28*DPR;ux.globalAlpha=Math.min(1,f.t*3);ux.font=`700 ${f.s==='헤드샷'?fs:Math.round(fs*.9)}px Galmuri11,monospace`;txt(f.s,UX(f.x)+(f.s==='헤드샷'?0:8*DPR),yy,f.c);ux.globalAlpha=1}ux.font=`${fs}px Galmuri11,monospace`;
 if(R.isRange){for(const e of R.enemies){if(e.dead)continue;const dx_=UX(e.x),dy_=UY(e.y)-22*U;const aDur=e.arm?(e.arm.pl&&e.arm.pl.front?Math.ceil(e.arm.pl.front.dur):Math.ceil(e.arm.dur)):0;txt(`${e.dummyName} (방탄 ${aDur})`,dx_,dy_,'#e2bb55')}}
 if(DEV.on&&DEV.hud&&P){
  ux.textAlign='left';
  const aliveE=R.enemies.filter(e=>!e.dead).length,chN=R.bgChunks?R.bgChunks.size:0;
  txt(`[DEV] ${Z_NAME(P.z||0)} (${(P.x/T).toFixed(1)}, ${(P.y/T).toFixed(1)}) · 적 ${aliveE}/${R.enemies.length} · 청크 ${chN}${DEV.god?' · GOD':''}${DEV.infAmmo?' · INF':''}`,10*DPR,uh-14*DPR,'#a8ff88');
  ux.textAlign='center';
 }
 if(R.killT>0){ux.fillStyle=`rgba(255,80,60,${R.killT*.25})`;ux.fillRect(0,0,uw,uh)}
 if(R.hurtT>0){ux.fillStyle=`rgba(160,20,10,${R.hurtT*.7})`;ux.fillRect(0,0,uw,uh)}
 if(R.flashT>0){ux.fillStyle=`rgba(255,252,235,${clamp(R.flashT/1.8,0,.92)})`;ux.fillRect(0,0,uw,uh)}
 if(R.showMap&&R.mini){
  const mf=R.mapFloor!=null?R.mapFloor:pz,mc=(R.minis&&R.minis[mf])||R.mini;
  const s=Math.max(1,Math.floor(Math.min(uw*.84/R.W,uh*.82/R.H))),mw=R.W*s,mh=R.H*s,mx0=(uw-mw)/2|0,my0=(uh-mh)/2|0;
  ux.fillStyle='rgba(6,7,5,.84)';ux.fillRect(0,0,uw,uh);ux.fillStyle='#060705';ux.fillRect(mx0-6*DPR,my0-6*DPR,mw+12*DPR,mh+12*DPR);
  ux.drawImage(mc,mx0,my0,mw,mh);
  ux.textAlign='center';
  const flList=[[-1,'B','B1'],[0,'1','1F'],[1,'2','2F'],[2,'3','3F']].filter(([z])=>R.minis&&R.minis[z]);
  const btns=[];const bw=Math.round(52*DPR),bh=Math.round(24*DPR),bgap=Math.round(6*DPR),cw=Math.round(34*DPR);
  const totW=flList.length*(bw+bgap)+cw,bx0=Math.round(uw/2-totW/2),by0=Math.max(Math.round(6*DPR),my0-bh-Math.round(10*DPR));
  flList.forEach(([z,k,lb],idx)=>{
   const bx=bx0+idx*(bw+bgap),on=z===mf;
   ux.fillStyle=on?'#e2bb55':'#1c2016';ux.fillRect(bx,by0,bw,bh);
   ux.strokeStyle=on?'#fff6cc':'#555c44';ux.lineWidth=Math.max(1,DPR);ux.strokeRect(bx+.5,by0+.5,bw-1,bh-1);
   ux.fillStyle=on?'#14120a':'#d8d4be';ux.fillText(`${lb}${z===pz?'★':''}`,bx+bw/2,by0+Math.round(bh*.68));
   btns.push({x:VX+bx/DPR,y:VY+by0/DPR,w:bw/DPR,h:bh/DPR,z});
  });
  const clx=bx0+flList.length*(bw+bgap);
  ux.fillStyle='#2a1a18';ux.fillRect(clx,by0,cw,bh);ux.strokeStyle='#885048';ux.strokeRect(clx+.5,by0+.5,cw-1,bh-1);
  ux.fillStyle='#ffb8ae';ux.fillText('✕',clx+cw/2,by0+Math.round(bh*.68));
  btns.push({x:VX+clx/DPR,y:VY+by0/DPR,w:cw/DPR,h:bh/DPR,close:1});
  R._mapBtns=btns;
  const narrowMap=uw/DPR<520,mfs=narrowMap?Math.max(9*DPR,Math.round(fs*.76)):fs;
  ux.font=`${mfs}px Galmuri11,monospace`;
  const mtxt=(t,x,y,c)=>txt(t,clamp(x,46*DPR,uw-46*DPR),y,c);
  if(mf===0){
   if(R.mapB1){ux.strokeStyle='rgba(110,195,240,.35)';ux.lineWidth=2*DPR;ux.setLineDash([4*DPR,4*DPR]);ux.strokeRect(mx0+70*s,my0+24*s,12*s,106*s);ux.strokeRect(mx0+44*s,my0+72*s,26*s,10*s);ux.setLineDash([])}
   if(R.sniperZones)for(const sz of R.sniperZones){ux.fillStyle='rgba(50,110,230,.36)';ux.fillRect(mx0+sz.x*s,my0+sz.y*s,sz.w*s,sz.h*s)}
   if(R.mineZone){const mz=R.mineZone;ux.fillStyle='rgba(220,45,45,.42)';ux.fillRect(mx0+mz.x*s,my0+mz.y*s,mz.w*s,mz.h*s)}
   if(R.zones)for(const[n,zx,zy]of R.zones)mtxt(n,mx0+zx*s,my0+zy*s,'#d8d2b8');
   if(R.airdrop&&(R.airdrop.warned||R.airdrop.dropped)){const ax=mx0+R.airdrop.x/T*s,ay=my0+R.airdrop.y/T*s;ux.fillStyle=R.airdrop.dropped?'#ff5244':'#ffaa44';ux.fillRect(ax-4*DPR,ay-4*DPR,8*DPR,8*DPR);mtxt(R.airdrop.dropped?'📦 공중 보급':'📡 보급 예정',ax,ay-8*DPR,R.airdrop.dropped?'#ff8070':'#ffcc66')}
   for(const e of R.exts){const ex=mx0+e.px/T*s,ey=my0+e.py/T*s;ux.fillStyle=e.req==='cash'?'#f0c850':'#9ce060';ux.fillRect(ex-4*DPR,ey-4*DPR,8*DPR,8*DPR);mtxt('탈출 · '+e.n.replace(/\s*\([^)]*\)/g,''),ex,ey-8*DPR,e.req==='cash'?'#f0c850':'#bfe88a')}
  }else if(mf===-1&&R.zonesB1){
   for(const[n,zx,zy]of R.zonesB1)mtxt(n,mx0+zx*s,my0+zy*s,'#a8d8ff');
  }else if(mf===1){
   const z2l=R.zones2||[['스카이사이드 2F',44,40],['테라그룹 2F',124,48],['퓨전 2F',46,84],['엠파이어 2F',96,100],['가가린 2F',94,132],['캐피털 2F',52,144]];
   for(const[n,zx,zy]of z2l)mtxt(n,mx0+zx*s,my0+zy*s,'#e0d8b0');
  }else if(mf===2){
   const z3l=R.zones3||[['캐피털 인사이트 3F 전망 거점',54,144]];
   for(const[n,zx,zy]of z3l)mtxt(n,mx0+zx*s,my0+zy*s,'#f0c850');
  }
  for(const d of R.doors||[]){if(!d.locked||d.open||(d.z||0)!==mf)continue;const dx=mx0+d.x/T*s,dy=my0+d.y/T*s;ux.fillStyle='#e2bb55';ux.fillRect(dx-3*DPR,dy-3*DPR,6*DPR,6*DPR);mtxt('🔒 '+d.s,dx,dy-7*DPR,'#e2bb55')}
  for(const m of R.mounts||[]){if((m.z||0)!==mf)continue;const mx_=mx0+m.x/T*s,my_=my0+m.y/T*s;ux.fillStyle='#ff9c48';ux.fillRect(mx_-3*DPR,my_-3*DPR,6*DPR,6*DPR);mtxt('🎯 '+(m.type==='ags'?'AGS-30':'NSV-12.7'),mx_,my_-7*DPR,'#ffd080')}
  for(const lk of R.links||[]){
   if(lk.fromZ!==mf&&lk.toZ!==mf)continue;
   const sx=mx0+(lk.x+.5)*s,sy=my0+(lk.y+1)*s;
   ux.fillStyle=lk.fromZ===mf?'#88d8ff':'#e2bb55';ux.fillRect(sx-3*DPR,sy-3*DPR,6*DPR,6*DPR);
  }
  // 활성 현장 방문(visit) 퀘스트 마커 표시
  if(!R.scav){
   for(const q of QS){
    if(q.mapLock)continue;const st=qSt(q.id);if(!st||st.s!=='a')continue;
    q.obs.forEach((o,i)=>{
     if(o.t!=='visit'||(o.map&&o.map!==S.mapSel))return;
     if(((st.p&&st.p[i])||0)>=o.n)return;
     const oz=o.z!=null?o.z:0;if(oz!==mf)return;
     const qx=mx0+o.x*s,qy=my0+o.y*s,p_=Math.floor(R.time*3)%2;
     ux.fillStyle=p_?'#fff2a0':'#f0c850';ux.fillRect(qx-4*DPR,qy-4*DPR,8*DPR,8*DPR);
     ux.strokeStyle='#000';ux.lineWidth=1.5*DPR;ux.strokeRect(qx-4*DPR,qy-4*DPR,8*DPR,8*DPR);
     mtxt(`★ ${o.label}`,qx,qy-9*DPR,'#ffe878');
    });
   }
  }
  if(mf===pz){
   const ppx=mx0+P.x/T*s,ppy=my0+P.y/T*s;ux.fillStyle=Math.floor(R.time*3)%2?'#f0c850':'#fff';ux.fillRect(ppx-4*DPR,ppy-4*DPR,8*DPR,8*DPR);ux.strokeStyle='#f0c850';ux.lineWidth=2*DPR;ux.beginPath();ux.moveTo(ppx,ppy);ux.lineTo(ppx+Math.cos(P.a)*16*DPR,ppy+Math.sin(P.a)*16*DPR);ux.stroke();
  }
  // 코옵 팀원 위치 & 전술 핑 지도 표시
  if(NET.live&&NET.game==='coop'){
   for(const q of R.peers||[]){
    if(q.dead)continue;
    const qx=mx0+q.x/T*s,qy=my0+q.y/T*s,qz=q.z||0;
    ux.fillStyle=qz===mf?'#6fd0e0':'rgba(111,208,224,.45)';
    ux.fillRect(qx-4*DPR,qy-4*DPR,8*DPR,8*DPR);
    mtxt(q.name+(qz!==mf?` (${Z_NAME(qz)})`:''),qx,qy-8*DPR,'#88e8ff');
   }
  }
  for(const tp of R.tPings||[]){
   if((tp.z||0)!==mf)continue;
   const tx_=mx0+tp.x/T*s,ty_=my0+tp.y/T*s;
   ux.fillStyle='#6fd0e0';ux.fillRect(tx_-4*DPR,ty_-4*DPR,8*DPR,8*DPR);
   mtxt(`◈ ${tp.name}`,tx_,ty_-9*DPR,'#88e8ff');
  }
  if(narrowMap){
   txt('■ 탈출(초록)  ■ 차량(노랑)  ■ 계단/지하(하늘)',uw/2,my0+mh+16*DPR,'#b8b49e');
   txt('🔒 잠긴문  ■ 저격(파랑)  ■ 지뢰(빨강)',uw/2,my0+mh+31*DPR,'#b8b49e');
  }else{
   txt('■ 탈출(초록)  ■ 차량(노랑)  ■ 계단/지하(하늘)  🔒 잠긴문  ■ 저격(파랑)  ■ 지뢰(빨강)',uw/2,my0+mh+18*DPR,'#b8b49e');
  }
  ux.font=`${fs}px Galmuri11,monospace`;
 }
 if(P.hp.head+P.hp.thorax<60){const b=Math.round((24+8*Math.sin(R.time*7))*DPR);ux.fillStyle=`rgba(130,0,0,${.3+.12*Math.sin(R.time*7)})`;ux.fillRect(0,0,uw,b);ux.fillRect(0,uh-b,uw,b);ux.fillRect(0,0,b,uh);ux.fillRect(uw-b,0,b,uh)}}

function pcirc(cx,cy,r,u,col,a0,a1,out){const A0=a0==null?0:a0,A1=a1==null?PI*2:a1,n=Math.max(16,Math.ceil(r*7*Math.abs(A1-A0)/(PI*2))),pts=new Map();for(let i=0;i<=n;i++){const t=A0+(A1-A0)*i/n,ix=Math.round(Math.cos(t)*r),iy=Math.round(Math.sin(t)*r);pts.set(ix+','+iy,[ix,iy])}
 if(out){ux.fillStyle=out;for(const[ix,iy]of pts.values())ux.fillRect(cx+(ix-1)*u,cy+(iy-1)*u,3*u,3*u)}ux.fillStyle=col;for(const[ix,iy]of pts.values())ux.fillRect(cx+ix*u,cy+iy*u,u,u)}
function ux_(wx,wy){return[ui.width/2+(wx-R.camX)*K*PX,ui.height/2+(wy-R.camY)*K*PX]}
function reticle(mx,my,g,xh,ads,hit,laser){const u=PX,c=hit?'#ff5a4a':'#f4ecd0';mx=Math.round(mx/u)*u;my=Math.round(my/u)*u;
 const B=(ax,ay,w,h,col)=>{ux.fillStyle='#000';ux.fillRect(mx+(ax-1)*u,my+(ay-1)*u,(w+2)*u,(h+2)*u);ux.fillStyle=col;ux.fillRect(mx+ax*u,my+ay*u,w*u,h*u)};
 if(laser){const a=P.a,d=castRay(P.x,P.y,a,900,P.z||0),lzy=(P.z||0)>0?Math.round(Math.max(0,P.visualZ||0)*ZOFF)*u:0,s0=ux_(P.x,P.y),e=ux_(P.x+Math.cos(a)*d,P.y+Math.sin(a)*d);s0[1]-=lzy;e[1]-=lzy;const n=Math.max(1,Math.round(hyp(e[0]-s0[0],e[1]-s0[1])/u));ux.fillStyle='rgba(255,40,30,.55)';for(let i=0;i<=n;i+=2)ux.fillRect(Math.round((s0[0]+(e[0]-s0[0])*i/n)/u)*u,Math.round((s0[1]+(e[1]-s0[1])*i/n)/u)*u,u,u);ux.fillStyle='#ff3a2a';ux.fillRect(Math.round(e[0]/u)*u-u,Math.round(e[1]/u)*u-u,2*u,2*u)}
 if(hit){ux.fillStyle=R.killT>0?'#ff3a2a':'#fff';for(let i=3;i<6;i++)for(const[a,b]of[[1,1],[-1,1],[1,-1],[-1,-1]])ux.fillRect(mx+a*i*u,my+b*i*u,u,u)}
 if(xh==='s4'&&ads){const Ra=Math.floor(Math.min(ui.width,ui.height)*.22/u),R_=Ra*u;ux.fillStyle='rgba(0,0,0,.62)';ux.beginPath();ux.rect(0,0,ui.width,ui.height);ux.arc(mx,my,R_,0,PI*2,true);ux.fill('evenodd');pcirc(mx,my,Ra,u,'#111');pcirc(mx,my,Ra+1,u,'#111');
  const q=Math.round(Ra*.55);ux.fillStyle='#111';ux.fillRect(mx-R_,my,R_*2,u);ux.fillRect(mx,my-R_,u,R_*2);ux.fillRect(mx-R_,my-u,q*u,3*u);ux.fillRect(mx+R_-q*u,my-u,q*u,3*u);ux.fillRect(mx-u,my+R_-q*u,3*u,q*u);
  for(let i=1;i<5;i++){const t=Math.round(i*Ra*.09)*u;ux.fillRect(mx+t,my-u,u,3*u);ux.fillRect(mx-t,my-u,u,3*u);ux.fillRect(mx-u,my+t,3*u,u)}ux.fillStyle=hit?'#ff5a4a':'#e0392b';ux.fillRect(mx,my,u,u);return}
 if(xh==='s2'||xh==='s4'){const r=Math.max(7,g+3);pcirc(mx,my,r,u,c,0,PI*2,'#000');const L=r-g-1;if(L>0){B(-r+1,0,L,1,c);B(g+1,0,L,1,c);B(0,g+1,1,L,c)}B(0,0,1,1,'#e0392b');return}
 if(xh==='dot'){pcirc(mx,my,Math.max(4,g),u,c,0,PI*2,'#000');B(0,0,1,1,hit?'#ff9a8a':'#ff3a2a');return}
 const l=3;B(g,0,l,1,c);B(-g-l+1,0,l,1,c);B(0,g,1,l,c);B(0,-g-l+1,1,l,c);B(0,0,1,1,c)}
// ---------- HUD ----------
const hpd=$('#hpd');const HPL=[null,'head',null,'larm','thorax','rarm',null,'stomach',null,'lleg',null,'rleg'];
// 데스크톱 체력 인형: 부위별 칸(세로 채움 게이지 + 수치 + 출혈/골절 표시)
const HPN={head:'머리',thorax:'흉부',stomach:'복부',larm:'좌팔',rarm:'우팔',lleg:'좌다리',rleg:'우다리'};
hpd.innerHTML=Object.keys(HPN).map(k=>`<div class="pt p_${k}" data-p="${k}"><i class="f"></i><em>${HPN[k]}</em><b></b><s class="bd"></s><s class="fr"></s></div>`).join('');
const dirName=a=>['동','남동','남','남서','서','북서','북','북동'][((Math.round(a/(PI/4))%8)+8)%8];
const ARW=['→','↘','↓','↙','←','↖','↑','↗'];
const extTag=e=>{if(!e)return'';const hasP=/\(/.test(e.n||'');if(e.req==='cash')return e.paid?' (결제✓)':(hasP?'':' (₽5천)');if(e.req==='code')return e.paid?' (개방✓)':(hasP?'':' (열쇠)');if(e.req==='flare')return R&&R.flareT>0?' (안전✓)':(hasP?'':' (신호탄)');return''};
let hudT=0;function hudTouch(){const tp=$('#thp');tp.innerHTML=HPL.map(k=>{if(!k)return'<i></i>';const v=P.hp[k],r=v/MAXHP[k];return`<i class="${P.bleed[k]?'bl':''}" style="background:${P.hitAt&&R.time-(P.hitAt[k]||-9)<.3?'#fff':v<=0?'#111':r>.66?'#8bc34a':r>.33?'#e0b030':'#d8473b'}"></i>`}).join('');
 const urgentHeal=Object.keys(P.bleed).length||P.hp.head<MAXHP.head*.5||P.hp.thorax<MAXHP.thorax*.5;
 tp.style.outline=urgentHeal?'2px solid #ff4a3a':'';
 const rem=R.limit-R.time;$('#ttm').textContent=`${String(Math.floor(rem/60)).padStart(2,'0')}:${String(Math.floor(rem%60)).padStart(2,'0')}`;
 const w=curW(),twp=$('#twp');
 if(w){const d=DB[w.k],resN=isMagW(w)?magStacks(w).length:ammoStacks(d.cal).reduce((s,x)=>s+x.e.it.n,0),low=w.mag<=Math.ceil(magCap(w)/4);twp.innerHTML=`${imgI(w,40,14)}<b style="color:${low?'#ff6a5a':'#fff'}">${w.mag===0&&resN?'장전!':w.mag}</b>/${magCap(w)}`;twp.style.outline=w.mag===0?'2px solid #ff5a4a':''}
 else{twp.textContent='무기 없음';twp.style.outline=''}
 const tlt=$('#tlt'),tnvg=$('#tnvg');if(tlt){tlt.classList.toggle('hide',!wHasLight());tlt.classList.toggle('pri',hasLight())}if(tnvg){tnvg.classList.toggle('hide',!hHasNVG());tnvg.classList.toggle('pri',hasNVG())}
 let ne=null,nd=1e9;for(const e of R.exts){const d=hyp(e.px-P.x,e.py-P.y);if(d<nd){nd=d;ne=e}}const a=ne?Math.atan2(ne.py-P.y,ne.px-P.x):0,i=((Math.round(a/(PI/4))%8)+8)%8;
 const st=[];if(Object.keys(P.bleed).length)st.push('출혈 — 체력 아이콘 눌러 치료');if((P.hp.lleg<=0||P.hp.rleg<=0)&&P.pain<=0)st.push('다리 손상');
 $('#tinfo').innerHTML=`<span style="color:#f0c850">[${Z_NAME(P.z||0)}] ${zoneNameAt(P.x,P.y,P.z||0)}</span>`+(ne?` · <span class="k">탈출 ${ARW[i]} ${ne.n}${extTag(ne)} ${Math.round(nd/T)}m</span>`:'')+(st.length?`<br><span class="r">${st.join(' · ')}</span>`:'')+R.log.slice(-2).map(l=>`<br><span style="opacity:${Math.min(1,l.life)}">${l.t}</span>`).join('')}
function zoneNameAt(wx,wy,z){
 const tx=wx/T,ty=wy/T;
 if(z<0&&R.zonesB1){let bn='',bd=1e9;for(const[n,zx,zy]of R.zonesB1){const d=hyp(tx-zx,ty-zy);if(d<bd){bd=d;bn=n}}return bn||'지하 구역'}
 const bid=bldAt(wx,wy,Math.max(0,z||0));
 if(bid&&R.blds){const b=R.blds.find(q=>q.id===bid);if(b&&b.name)return b.name}
 if(R.zones){let bn='',bd=26;for(const[n,zx,zy]of R.zones){const d=hyp(tx-zx,ty-zy);if(d<bd){bd=d;bn=n}}if(bn)return bn}
 return R.cfg.n;
}
function hud(dt){hudT-=dt;if(hudT>0)return;hudT=.1;if(touchMode)hudTouch();
 {let tot=0,mx=0;for(const d of hpd.querySelectorAll('.pt')){const k=d.dataset.p,v=P.hp[k],r=v/MAXHP[k];tot+=v;mx+=MAXHP[k];const f=d.firstChild;f.style.height=Math.round(r*100)+'%';f.style.background=r>.66?'#6f9a3e':r>.33?'#c08a2a':'#b8392e';d.querySelector('b').textContent=Math.ceil(v);d.classList.toggle('hit',!!(P.hitAt&&R.time-(P.hitAt[k]||-9)<.3));d.classList.toggle('dead',v<=0);d.classList.toggle('bl',P.bleed[k]===1);d.classList.toggle('hb',P.bleed[k]>=2);d.classList.toggle('fx',!!(P.frac&&P.frac[k]))}const tr=tot/mx;const ht=$('#hpt');ht.textContent=`${Math.ceil(tot)} / ${mx}`;ht.style.color=tr>.66?'#a8d070':tr>.33?'#e0b030':'#ff6a5a'}
 {const kg=P.kg||0,kb=$('#kgb i');kb.style.width=Math.min(100,kg/KG2*100)+'%';kb.style.background=kg>KG2?'#b8392e':kg>KG1?'#c8842a':'#7a8a6a';$('#kgl').textContent=kg.toFixed(1)+'kg'}
 $('#stam i').style.background=P.stam<20?'#c8842a':'';
 $('#stam i').style.width=P.stam+'%';
 const st=[];if(P.sneak)st.push('은신 [C]');{const bv=Object.values(P.bleed);if(bv.some(v=>v>=2))st.push('심한 출혈 [H]');else if(bv.length)st.push('출혈 [H]')}{const fr=Object.keys(P.frac||{});if(fr.length)st.push(fr.map(k=>PN[k]).join('·')+' 골절')}if((P.kg||0)>KG1)st.push(`${P.kg>KG2?'과적':'무거움'} ${P.kg.toFixed(1)}kg`);if(P.pain>0)st.push(`진통 ${Math.ceil(P.pain)}초`);if(P.buffs){if(P.buffs.hot)st.push(`재생 ${Math.ceil(P.buffs.hot.t)}초`);if(P.buffs.spd)st.push(`이속 ${Math.ceil(P.buffs.spd.t)}초`);if(P.buffs.noBleed>0)st.push(`지혈면역 ${Math.ceil(P.buffs.noBleed)}초`);if(P.buffs.dmgRed)st.push(`피해경감 ${Math.ceil(P.buffs.dmgRed.t)}초`)}if((P.hp.lleg<=0||P.hp.rleg<=0)&&P.pain<=0)st.push('다리 손상 [H]');if((P.hp.larm<=0||P.hp.rarm<=0)&&P.pain<=0)st.push('팔 손상 [H]');$('#status').textContent=st.join(' · ');
 const rem=R.limit-R.time,zn=zoneNameAt(P.x,P.y,P.z||0),wTag=weatherRain()>.45?' · 🌧 폭우':weatherFog()>.45?' · 🌫 안개':'';$('#tm').innerHTML=`<b>${String(Math.floor(rem/60)).padStart(2,'0')}:${String(Math.floor(rem%60)).padStart(2,'0')}</b>사살 ${R.kills} · [${Z_NAME(P.z||0)}] ${zn}${R.night?' · 🌙 야간':''}${wTag}${R.mod&&R.mod.tag?' · '+R.mod.tag:''}`;
 $('#ex').innerHTML='<span class="k">탈출 지점</span><br>'+R.exts.map(e=>{const a=Math.atan2(e.py-P.y,e.px-P.x),i=((Math.round(a/(PI/4))%8)+8)%8;return`${e.n}${extTag(e)} <span class="k">${ARW[i]} ${Math.round(hyp(e.px-P.x,e.py-P.y)/T)}m</span>`}).join('<br>')+(NET.live&&NET.game==='coop'&&R.peers&&R.peers.length?'<br><span class="k">분대</span><br>'+R.peers.map(q=>{const a=Math.atan2(q.y-P.y,q.x-P.x),i=((Math.round(a/(PI/4))%8)+8)%8,hp=q.hpP==null?null:q.hpP;return q.dead?`<span style="color:var(--dim)">${q.name} · ${q.out?'탈출/이탈':'사망'}</span>`:`<span style="color:#9cd0ff">${q.name}</span>${hp!=null?` <span style="color:${hp>66?'#8bc34a':hp>33?'#e0b030':'#d8473b'}">${hp}%</span>`:''}${q.bl?' <span style="color:#d8473b">출혈</span>':''} <span class="k">${Z_NAME(q.z||0)} ${ARW[i]} ${Math.round(hyp(q.x-P.x,q.y-P.y)/T)}m</span>`}).join('<br>'):'');
 const w=curW(),nc_=nadeCount(),tgs=[nc_?`투척[G] ${nc_}`:'',wHasLight()?`전등[L] ${P.light?'켬':'끔'}`:'',hHasNVG()?`야시[N] ${P.nvg?'켬':'끔'}`:''].filter(Boolean).join(' · ');
 if(P.mount){const m=P.mount;$('#wp').innerHTML=`🎯 <b>${m.name}</b><br><b style="color:${m.ammo<=Math.ceil(m.maxAmmo/5)?'#ff6a5a':'#ffd87a'}">${m.ammo}</b> / ${m.maxAmmo}<br><span style="color:var(--dim)">거치 화기 탑승 중 · [F] 해제</span>`}
 else if(w){const d=DB[w.k],cap=magCap(w),resN=isMagW(w)?magStacks(w).length:ammoStacks(d.cal).reduce((s,x)=>s+x.e.it.n,0),res=isMagW(w)?`탄창 ${resN}개`:resN,dur_=Math.round(w.dur==null?100:w.dur),warn=w.jam?' <span style="color:#ff8c3a">⚠ 탄걸림 [T]</span>':w.mag===0?(resN?' <span style="color:#ff6a5a">[R] 재장전!</span>':' <span style="color:#ff6a5a">탄약 없음</span>'):(w.mag<=Math.ceil(cap/4)&&resN?' <span style="color:#f0c850">[R]</span>':'');$('#wp').innerHTML=touchMode?`${imgI(w,48,22)}<b>${w.mag}</b>/${cap}<span style="color:var(--dim)">${w.jam?'⚠탄걸림':'예비 '+res}</span>`:`${imgI(w,96,32)}${d.n} <span style="color:${dur_<70?'#ff8c3a':'var(--dim)'}">(${dur_}%)</span>${d.auto?` <span style="color:var(--dim)">[B] ${w.fm==='semi'?'단발':'연발'}</span>`:''}<br>${P.magSeen||!isMagW(w)?`<b style="color:${w.mag<=cap/4?'#ff6a5a':'#fff'}">${w.mag}</b> / ${cap}`:P.chk?'<b style="font-size:16px">탄창 확인 중…</b>':`<b style="font-size:16px;color:${w.mag<=cap/4?'#ff6a5a':'#fff'}">${magApprox(w.mag,cap)}</b> <span style="color:var(--dim)">[T] 확인</span>`}${warn}<br><span style="color:var(--dim)">${w.at?DB[w.at].n:'—'} · 예비 ${res}${tgs?' · '+tgs:''}</span>`}else $('#wp').textContent='무기 없음';
 let pr=null;if(R.act)pr=[R.act.d?'잠금 해제 중':'뒤지는 중',1-R.act.t/R.act.tot];else if(P.jamT>0)pr=['탄걸림 제거 중',1-P.jamT/(P.jamTot||1.5)];else if(P.load)pr=['탄창 장전 중',P.load.el/Math.max(.01,P.load.tot)];else if(P.heal)pr=[DB[P.heal.it.k].n+' 사용 중',1-P.heal.t/P.heal.tot];else if(P.rel>0&&w)pr=['장전 중',1-P.rel/(P.relT||1)];
 $('#prog').innerHTML=pr?`${pr[0]}<div class="bar"><i style="width:${clamp(pr[1],0,1)*100}%"></i></div>`:'';
 const onbTip=(!touchMode&&(S.st.raids||0)<3&&!(S.onb&&S.onb.hide))?`<div style="color:#c8d898;opacity:.88">[팁] ${!S.onb.map?'[M] 다층 지도 확인 · ':''}${!S.onb.sneak?'[C] 은신 걷기 · ':''}[F] 루팅/문 · [R] 장전 · [H] 치료</div>`:'';
 $('#log').innerHTML=onbTip+R.log.map(l=>`<div style="opacity:${Math.min(1,l.life)}">${l.t}</div>`).join('')}

let last=performance.now();
let aimOn=false;function loop(t){const dt=Math.min(.05,(t-last)/1000);last=t;ambTick(dt);{const a=!!(state==='raid'&&R&&!paused&&!NET.pz&&!touchMode&&!invOpen&&!R.showMap);if(a!==aimOn){aimOn=a;document.body.classList.toggle('aim',a)}}if(state==='raid'&&R){if(!paused)update(dt);if(state==='raid'&&R){render();hud(dt)}}requestAnimationFrame(loop)}
// ---------- 멀티플레이 (PeerJS P2P · 호스트 권한형) ----------
// 방장이 적 AI·총알 판정을 돌리고 스냅샷(15Hz)을 보낸다. 참가자는 자기 이동·사격만 보내고, 피격은 방장이 판정해 알려 준다.
// 맵은 시드로 같은 지형·상자 위치를 각자 생성(전리품은 각자 따로). 연결 서비스: PeerJS 클라우드(방 코드/빠른 매칭 슬롯 ID).
const DBK=new Map();for(const k in DB)DBK.set(DB[k],k);
function withSeed(sd,f){if(sd==null)return f();const o=Math.random;let a=sd>>>0;Math.random=()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296};try{return f()}finally{Math.random=o}}
const escH=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const clone=o=>JSON.parse(JSON.stringify(o));
const NET={mode:null,live:false,nohit:false,game:'coop',peer:null,hostConn:null,players:[],n:0,me:'h',name:'',code:'',max:5,locked:false,quick:false,cd:null,lobby:null,lobbyMap:null,seed:null,bq:[],ev:[],sT:0,dT:0,final:false,hostRes:null,pz:false,cancel:false,qT:0,snd:{},busy:false,srv:false,useSrv:(location.protocol==='http:'||location.protocol==='https:')&&!/github\.io$/.test(location.hostname),wsUrl:'',leader:false};
try{NET.name=localStorage.getItem('bongswae2d_name')||'';NET.wsUrl=localStorage.getItem('bongswae2d_ws')||''}catch(e){}
if(!NET.wsUrl)NET.wsUrl=(location.protocol==='http:'||location.protocol==='https:')?((location.protocol==='https:'?'wss://':'ws://')+location.host):'ws://localhost:8080';
NET.send=(c,m)=>{try{if(c&&c.open)c.send(m)}catch(e){}};
NET.bcast=(m,except)=>{for(const p of NET.players)if(p.id!==except)NET.send(p.conn,m)};
NET.msg=t=>{const e=$('#mpMsg');if(e)e.textContent=t};
NET.ui=h=>{const b=$('#mbox');b.style.width='';b.style.maxWidth='460px';b.innerHTML=h;$('#modal').classList.remove('hide')};
NET.rcode=()=>{const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';let s='';for(let i=0;i<5;i++)s+=A[Math.floor(Math.random()*A.length)];return s};
NET.load=()=>new Promise((ok,no)=>{if(window.Peer)return ok();const urls=['https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js','https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js'];let i=0;const t=()=>{if(i>=urls.length)return no({type:'load'});const s=document.createElement('script');s.src=urls[i++];s.onload=()=>window.Peer?ok():t();s.onerror=()=>{s.remove();t()};document.head.append(s)};t()});
NET.mkPeer=id=>new Promise((ok,no)=>{const p=id?new Peer(id,{debug:0}):new Peer({debug:0});let done=false;p.on('open',()=>{done=true;ok(p)});p.on('error',e=>{if(!done){done=true;try{p.destroy()}catch(_){}no(e)}});setTimeout(()=>{if(!done){done=true;try{p.destroy()}catch(_){}no({type:'timeout'})}},9000)});
NET.errText=e=>({load:'연결 서비스(PeerJS)를 불러오지 못했습니다. 인터넷 연결을 확인하세요',timeout:'연결 서비스에 닿지 못했습니다','server-error':'연결 서비스에 닿지 못했습니다',network:'네트워크 오류','peer-unavailable':'방을 찾을 수 없거나 가득 찼습니다','unavailable-id':'방 코드가 겹쳤습니다. 다시 시도하세요',nomatch:'지금은 매칭할 수 없습니다. 잠시 뒤 다시 시도하세요','ws-fail':'전용 서버에 연결할 수 없습니다. 서버 주소를 확인하세요 (Render 무료 서버는 잠들어 있다가 깨어나는 데 최대 1분 걸립니다. 잠시 뒤 다시 시도)'}[e&&e.type]||('연결 실패: '+((e&&(e.message||e.type))||e)));
const mkPeerE=(id,name,x,y,idx)=>{const pc=PMC_BODY[(idx||0)%PMC_BODY.length];return{id,name,net:1,fac:'pmc',team:NET.game==='pvpve'?'p'+id:'me',x,y,z:0,tx:x,ty:y,r:13,a:0,ta:0,moving:false,dead:false,out:false,w:{k:null},look:{body:pc[0],glove:pc[1],band:pc[2]},arm:null,helm:null,bag:null,vis:false,snd:0}};
NET.desc=()=>{const w=curW();return{look:R.plook,arm:S.eq.armor?{k:S.eq.armor.k}:null,helm:S.eq.helmet?{k:S.eq.helmet.k}:null,bag:S.eq.backpack?S.eq.backpack.k:null,wk:w?w.k:null}};
NET.body=(q,x,y,items,name,z)=>{const g=G(7,8,'cont');for(const it of items||[])addItem(g,it);R.conts.push({x,y,z:z||0,type:'body',name:name+' 시체',grid:g,searched:false,t:1.5,face:0,spr:lookOf(q.look,q.arm,q.helm,q.bag,null,1)})};
NET.gear=()=>{const items=[];for(const sl in S.eq){const it=S.eq[sl];if(it&&sl!=='secure'&&sl!=='melee')items.push(clone(it))}for(const e of S.pockets.items)items.push(clone(e.it));return items};

// ----- 로비 / 연결 -----
NET.leave=()=>{if(NET.mode==='guest')NET.send(NET.hostConn,{t:'bye'});NET.live=false;NET.nohit=false;NET.final=false;NET.hostRes=null;NET.pz=false;NET.locked=false;NET.cancel=true;NET.srv=false;NET.leader=false;clearInterval(NET.qT);
 try{for(const p of NET.players)p.conn.close()}catch(e){}try{NET.hostConn&&NET.hostConn.close()}catch(e){}try{NET.peer&&NET.peer.destroy()}catch(e){}
 NET.peer=null;NET.hostConn=null;NET.players=[];NET.mode=null;NET.lobby=null;NET.cd=null;NET.quick=false;NET.bq=[];NET.ev=[];NET.code=''};
NET.wsConnect=(url,initMsg)=>new Promise((ok,no)=>{NET.leave();NET.cancel=false;
 let ws;try{ws=new WebSocket(url)}catch(e){return no({type:'ws-fail'})}
 const conn={get open(){return ws.readyState===1},send(m){if(ws.readyState===1)ws.send(JSON.stringify(m))},close(){try{ws.close()}catch(_){}}};
 let fin=false,acc=false;
 const done=(s,err)=>{if(fin)return;fin=true;clearTimeout(tm);if(!s){conn.close();no(err||{type:'ws-fail'})}else ok()};
 const tm=setTimeout(()=>done(false,{type:'ws-fail'}),65000);
 ws.onopen=()=>conn.send(initMsg);
 ws.onmessage=ev=>{let m;try{m=JSON.parse(ev.data)}catch(e){return}
  if(!acc){if(m.t==='deny')return done(false,{type:'peer-unavailable'});if(m.t==='lobby'){acc=true;NET.hostConn=conn;NET.mode='guest';NET.srv=true;NET.onLobby(m);done(true)}return}
  NET.gData(m)};
 ws.onerror=()=>{if(!acc)done(false,{type:'ws-fail'})};
 ws.onclose=()=>{if(!acc)done(false,{type:'ws-fail'});else if(NET.hostConn===conn)NET.onHostGone()}});
NET.lobbyBroadcast=()=>{const pl=[{id:'h',name:NET.name},...NET.players.map(p=>({id:p.id,name:p.name}))];NET.lobby=pl;for(const p of NET.players)NET.send(p.conn,{t:'lobby',pl,game:NET.game,map:S.mapSel||'gz',me:p.id,cd:NET.cd,quick:NET.quick});NET.renderLobby()};
NET.onLobby=m=>{NET.me=m.me;NET.lobby=m.pl;NET.game=m.game;NET.cd=m.cd;NET.quick=m.quick;NET.lobbyMap=m.map;if(m.code!=null)NET.code=m.code;NET.leader=!!m.leader;NET.renderLobby()};
NET.renderLobby=()=>{if(NET.live)return;const host=NET.mode==='host',canStart=host||(NET.srv&&NET.leader),pl=NET.lobby||[];const mp=MAPCFG[(host?S.mapSel:NET.lobbyMap)||'gz']||MAPCFG.gz;
 NET.ui(`<h2>${NET.srv?'전용 서버 · ':''}${NET.quick?'빠른 매칭':'방'} · ${NET.game==='coop'?'코옵 PvE':'PvPvE'}</h2>${NET.code&&!NET.quick?`<p>방 코드 <b style="font-size:24px;letter-spacing:5px;color:var(--ac)">${NET.code}</b> <button id="mpCopy" style="min-height:28px;padding:1px 8px 4px;margin-left:6px">복사</button></p>`:`<p>${pl.length<2?'다른 플레이어를 기다리는 중…':'플레이어가 모였습니다'}</p>`}
 <ul style="margin:6px 0 10px;padding-left:18px">${pl.map(p=>`<li>${escH(p.name)}${(p.id==='h'||p.leader)?' (방장)':''}${p.id===NET.me?' ← 나':''}</li>`).join('')}</ul>
 <p style="color:#9a9680">맵: ${mp?mp.n:'?'}${canStart?' (최대 '+NET.max+'명'+(NET.srv?' · 혼자서도 출격 가능':'')+')':' (방장이 정함)'}</p><p id="mpCd" style="color:var(--ac);min-height:20px">${NET.cd!=null?NET.cd+'초 뒤 자동 출격':''}</p>
 <div style="display:flex;gap:8px;justify-content:flex-end"><button id="mpLeave">나가기</button>${canStart?`<button id="mpGo" class="pri" ${(!NET.srv&&pl.length<2)?'disabled':''}>출격 ▶</button>`:''}</div>`);
 const cp=$('#mpCopy');if(cp)cp.onclick=()=>{try{navigator.clipboard.writeText(NET.code);toast(`방 코드 복사됨: ${NET.code}`)}catch(e){toast(`방 코드: ${NET.code}`)}};
 $('#mpLeave').onclick=()=>{NET.leave();$('#modal').classList.add('hide')};
 const g=$('#mpGo');if(g)g.onclick=()=>{if(NET.srv){if(!['primary','primary2','secondary'].some(s=>S.eq[s])){toast('무기를 장착한 뒤 출격하세요');return}NET.send(NET.hostConn,{t:'start'})}else NET.hostStart()}};
NET.qTick=()=>{if(!NET.quick||NET.locked||NET.mode!=='host')return;const n=NET.players.length+1;if(n>=NET.max)NET.cd=Math.min(NET.cd==null?3:NET.cd,3);else if(n>=2){if(NET.cd==null)NET.cd=15}else NET.cd=null;
 if(NET.cd!=null){NET.cd--;if(NET.cd<=0){NET.cd=null;return NET.hostStart()}}NET.lobbyBroadcast()};
NET.hostOn=c=>{c.on('data',m=>NET.hostData(c,m));c.on('close',()=>NET.hostLeft(c));c.on('error',()=>NET.hostLeft(c))};
NET.hostLeft=c=>{const i=NET.players.findIndex(p=>p.conn===c);if(i<0)return;const p=NET.players[i];
 if(NET.live){const q=R.peers.find(x=>x.id===p.id);if(q&&!q.dead){q.dead=true;q.out=true;NET.ev.push(['px',q.id]);addLog(q.name+' 이탈')}}
 else{NET.players.splice(i,1);NET.cd=null;NET.lobbyBroadcast()}};
NET.create=async game=>{NET.leave();NET.cancel=false;NET.game=game;let p=null;
 for(let i=0;i<6&&!p;i++){const code=NET.rcode();try{p=await NET.mkPeer('bongswae2d-'+code);NET.code=code}catch(e){if(e.type!=='unavailable-id')throw e}}
 if(!p)throw{type:'unavailable-id'};NET.peer=p;NET.mode='host';NET.me='h';NET.players=[];NET.n=0;NET.quick=false;NET.locked=false;p.on('connection',NET.hostOn);NET.lobbyBroadcast()};
NET.join=pid=>new Promise(async res=>{let p;try{p=await NET.mkPeer()}catch(e){return res(false)}
 const c=p.connect(pid,{serialization:'json',reliable:true});let fin=false;
 const done=ok=>{if(fin)return;fin=true;clearTimeout(tm);if(!ok){try{p.destroy()}catch(_){}}res(ok)};const tm=setTimeout(()=>done(false),9000);
 let acc=false;c.on('open',()=>c.send({t:'join',name:NET.name,v:1}));
 c.on('data',m=>{if(!acc){if(m.t==='deny')return done(false);if(m.t==='lobby'){acc=true;NET.peer=p;NET.hostConn=c;NET.mode='guest';NET.onLobby(m);done(true)}return}NET.gData(m)});
 c.on('error',()=>{if(!acc)done(false)});c.on('close',()=>{if(!acc)done(false);else NET.onHostGone()})});
NET.joinCode=async code=>{NET.leave();NET.cancel=false;if(!await NET.join('bongswae2d-'+code.trim().toUpperCase()))throw{type:'peer-unavailable'}};
NET.quickMatch=async game=>{NET.leave();NET.cancel=false;NET.game=game;
 for(let slot=0;slot<12&&!NET.cancel;slot++){const id=`bongswae2d-q-${game}-${slot}`;NET.msg(`상대를 찾는 중… (${slot+1}/12)`);
  try{const p=await NET.mkPeer(id);if(NET.cancel){p.destroy();return}NET.peer=p;NET.mode='host';NET.me='h';NET.players=[];NET.n=0;NET.quick=true;NET.code='';NET.locked=false;p.on('connection',NET.hostOn);NET.qT=setInterval(NET.qTick,1000);NET.lobbyBroadcast();return}
  catch(e){if(e.type!=='unavailable-id')throw e;if(await NET.join(id))return}}
 throw{type:'nomatch'}};
NET.menu=()=>{if(state!=='hideout')return;
 const sv=NET.useSrv;
 NET.ui(`<h2>멀티플레이</h2>
 <div class="tabs" style="margin-bottom:8px"><button id="mpTabS" class="${sv?'on':''}">전용 서버 (WebSocket)</button><button id="mpTabP" class="${sv?'':'on'}">P2P (PeerJS)</button></div>
 <p>이름 <input id="mpName" maxlength="12" value="${escH(NET.name||'')}" style="width:150px"></p>
 ${sv?`<p>서버 <input id="mpWs" value="${escH(NET.wsUrl)}" style="width:240px"></p><p style="color:#9a9680">전용 서버가 적 AI·총알·피격을 계산해 모두에게 보냅니다(방장 없음). 누가 먼저 죽거나 탈출해도 방이 유지되고, 방 만든 사람이 출격 버튼을 누릅니다. PvPvE에선 서로 쏘고 시체를 뒤질 수 있습니다. 무료 서버는 첫 접속에 최대 1분 걸립니다.</p>`:`<p style="color:#9a9680">P2P: 서버 없이 방장 브라우저가 계산합니다. 코옵 PvE: 2~5명이 함께 적과 싸웁니다. PvPvE: 다른 플레이어도 적입니다. 방장이 먼저 끝나도 관전하며, 방장이 직접 포기하면 남은 사람은 실종(MIA)됩니다.</p>`}
 <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><button id="mpQc" class="pri">빠른 매칭 · 코옵</button><button id="mpQp" class="pri">빠른 매칭 · PvPvE</button><button id="mpRc">방 만들기 · 코옵</button><button id="mpRp">방 만들기 · PvPvE</button></div>
 <p style="margin-top:10px"><input id="mpCode" maxlength="5" placeholder="방 코드" style="width:90px;text-transform:uppercase"> <button id="mpJoin">코드로 참가</button></p><p id="mpMsg" style="min-height:20px;color:var(--ac)"></p>
 <div style="text-align:right"><button id="mpX">닫기</button></div>`);
 $('#mpTabS').onclick=()=>{NET.useSrv=true;NET.menu()};$('#mpTabP').onclick=()=>{NET.useSrv=false;NET.menu()};
 const run=fn=>async()=>{if(NET.busy)return;NET.busy=true;NET.name=($('#mpName').value||'').trim().slice(0,12)||('용병'+ri(10,99));
  if(NET.useSrv){const u=wsFix($('#mpWs').value);if(u)NET.wsUrl=u}
  try{localStorage.setItem('bongswae2d_name',NET.name);localStorage.setItem('bongswae2d_ws',NET.wsUrl)}catch(e){}
  NET.msg(NET.useSrv?'서버에 연결 중… (무료 서버는 깨우는 데 최대 1분)':'연결 중…');try{if(!NET.useSrv)await NET.load();await fn()}catch(e){NET.leave();NET.menu();NET.msg(NET.errText(e))}finally{NET.busy=false}};
 const wsFix=u=>{u=(u||'').trim();if(/^https:/i.test(u))u='wss:'+u.slice(6);else if(/^http:/i.test(u))u='ws:'+u.slice(5);return u};
 const wsDo=m=>NET.wsConnect(NET.wsUrl,{...m,name:NET.name,map:S.mapSel||'gz',night:!!S.night});
 $('#mpQc').onclick=run(()=>NET.useSrv?wsDo({t:'quick',game:'coop'}):NET.quickMatch('coop'));
 $('#mpQp').onclick=run(()=>NET.useSrv?wsDo({t:'quick',game:'pvpve'}):NET.quickMatch('pvpve'));
 $('#mpRc').onclick=run(()=>NET.useSrv?wsDo({t:'create',game:'coop'}):NET.create('coop'));
 $('#mpRp').onclick=run(()=>NET.useSrv?wsDo({t:'create',game:'pvpve'}):NET.create('pvpve'));
 $('#mpJoin').onclick=run(()=>{const c=$('#mpCode').value;if(c.trim().length<5)throw{message:'방 코드 5자리를 입력하세요'};return NET.useSrv?wsDo({t:'join',code:c.trim().toUpperCase()}):NET.joinCode(c)});
 $('#mpX').onclick=()=>{NET.leave();$('#modal').classList.add('hide')}};

// ----- 방장: 출격 -----
NET.spawns=()=>{const ids=['h',...NET.players.map(p=>p.id)],out={},used=[];
 ids.forEach((id,i)=>{let pt=null;
  if(NET.game==='pvpve'){for(let k=0;k<60&&!pt;k++){const c=randWalk(null,null,0,k<30?1800:900);if(c&&used.every(u=>hyp(u.x-c.x,u.y-c.y)>(k<30?1500:700)))pt=c}}
  else pt=i===0?{x:R.spawn.x,y:R.spawn.y}:randWalk(R.spawn.x/T|0,R.spawn.y/T|0,2,0);
  pt=pt||{x:R.spawn.x+i*20,y:R.spawn.y};used.push(pt);out[id]={x:Math.round(pt.x),y:Math.round(pt.y)}});return out};
NET.hostStart=()=>{if(NET.mode!=='host'||NET.locked||!NET.players.length||state!=='hideout')return;
 if(!['primary','primary2','secondary'].some(s=>S.eq[s])){toast('무기를 장착한 뒤 출격하세요');return}
 NET.locked=true;clearInterval(NET.qT);try{NET.peer.disconnect()}catch(e){}$('#modal').classList.add('hide');
 const sd=NET.seed=ri(1,2e9);NET.final=false;NET.hostRes=null;NET.game=NET.game||'coop';
 startRaid(false);R.mp=true;const n=NET.players.length+1;
 for(let i=0,c=(n-1)*ri(2,3);i<c;i++){const p=randWalk(null,null,0,1500);if(p)R.enemies.push(mkEnemy('scav',p.x,p.y))}
 const sp=NET.spawns();P.x=sp.h.x;P.y=sp.h.y;R.cx=R.camX=P.x;R.cy=R.camY=P.y;
 const allSp=Object.values(sp);R.enemies=R.enemies.filter(e=>allSp.every(s=>hyp(e.x-s.x,e.y-s.y)>=((e.z||0)===0?1200:900)));
 R.peers=NET.players.map((p,i)=>{const q=mkPeerE(p.id,p.name,sp[p.id].x,sp[p.id].y,i+1);q.conn=p.conn;return q});
 NET.live=true;NET.nohit=false;NET.dT=0;NET.sT=0;NET.bq=[];NET.ev=[];
 const en=R.enemies.map(e=>({type:e.type,x:Math.round(e.x),y:Math.round(e.y),z:e.z||0,team:e.team,look:e.look,w:e.w,arm:e.arm,helm:e.helm,bag:e.bag,rich:e.rich,rolls:e.rolls,face:e.face}));
 NET.bcast({t:'start',pv:2,seed:sd,map:S.mapSel||'gz',night:!!S.night,mod:S.raidMod||'normal',game:NET.game,sp,en,pl:[{id:'h',name:NET.name},...NET.players.map(p=>({id:p.id,name:p.name}))]});
 addLog('멀티플레이: '+(NET.game==='coop'?'코옵 PvE':'PvPvE')+` · ${n}명`)};
NET.hostData=(c,m)=>{if(!m||!m.t)return;
 if(m.t==='join'){if(NET.locked||NET.live||NET.players.length>=NET.max-1){NET.send(c,{t:'deny',why:'full'});setTimeout(()=>{try{c.close()}catch(e){}},400);return}
  const p={id:'g'+(++NET.n),name:String(m.name||'용병').slice(0,12),conn:c};NET.players.push(p);NET.cd=null;NET.lobbyBroadcast();return}
 const p=NET.players.find(x=>x.conn===c);if(!p)return;if(m.t==='bye')return NET.hostLeft(c);if(!NET.live)return;
 const q=R.peers.find(x=>x.id===p.id);if(!q)return;
 switch(m.t){
  case 'u':if(!q.dead){q.tx=+m.x||0;q.ty=+m.y||0;q.ta=+m.a||0;q.z=clamp(Math.round(+m.z||0),-1,2);q.moving=!!m.mv;q.w={k:m.k||null};q.hpP=clamp(Math.round(+m.hp||0),0,100);q.bl=m.bl?1:0;if(m.d)Object.assign(q,{look:m.d.look,arm:m.d.arm,helm:m.d.helm,bag:m.d.bag})}break;
  case 'sh':{if(q.dead||!DB[m.wk]||!DB[m.am])break;const d=DB[m.wk],z=clamp(Math.round(+m.z||0),-1,2),tz=m.tz!=null?clamp(Math.round(+m.tz||0),-1,2):z;shoot(+m.x,+m.y,+m.a,d,m.am,'n',q,z,tz);const t=R.time;if(!(q.snd>t-.05)){q.snd=t;gunSnd(d.cal,m.x,m.y,false,3600,z);R.flashes.push({x:m.x+Math.cos(m.a)*24,y:m.y+Math.sin(m.a)*24,z,t:.07,t0:.07,a:+m.a});alertAt(m.x,m.y,650,q,z)}break}
  case 'ng':if(!q.dead&&DB[m.k]&&DB[m.k].fuse!=null){const gz=clamp(Math.round(+m.z||0),-1,2);R.nades.push({x:+m.x,y:+m.y,z:gz,vx:+m.vx,vy:+m.vy,k:m.k,fuse:DB[m.k].fuse,o:q.id,who:q});NET.ev.push(['ng',q.id,m.x,m.y,m.vx,m.vy,m.k,gz])}break;
  case 'pd':if(!q.dead){q.dead=true;q.out=false;const z=clamp(Math.round(+m.z||0),-1,2);NET.body(q,m.x,m.y,m.items,q.name,z);NET.ev.push(['pd',q.id,m.x,m.y,m.items,z]);addLog(q.name+' 사망')}break;
  case 'dr':{const dr=R.doors&&R.doors[m.i];if(dr&&!dr.locked)toggleDoor(dr,!!m.o);break}
  case 'du':{const dr=R.doors&&R.doors[m.i];if(dr&&dr.locked){dr.locked=false;dr.open=true;if(dr.tiles)for(const[tx,ty]of dr.tiles)R.map[ty*R.W+tx]=2;buildMini();SND.unlock();NET.ev.push(['du',m.i])}break}
  case 'bw':{const bw=R.brokenWin||(R.brokenWin=new Set());if(typeof m.k==='string'&&!bw.has(m.k)){bw.add(m.k);NET.ev.push(['bw',m.k])}break}
  case 'cs':{const c_=R.conts&&R.conts[m.ci];if(c_&&Array.isArray(m.items)){c_.grid.items=m.items;c_.searched=true;if(R.open===c_&&invOpen)renderInv();NET.ev.push(['cs',p.id,m.ci,m.items])}break}
  case 'dp':{if(m.it&&DB[m.it.k]){const dz=clamp(Math.round(+m.z||0),-1,2),dx=+m.x||0,dy=+m.y||0;NET.applyDrop(dx,dy,dz,m.it);NET.ev.push(['dp',p.id,dx,dy,dz,m.it])}break}
  case 'ml':if(!q.dead)meleeHit(q,+m.x||0,+m.y||0,+m.a||0,clamp(Math.round(+m.z||0),-1,2),m.k);break;
  case 'pg':{if(NET.game==='coop'){const pz_=clamp(Math.round(+m.z||0),-1,2);R.tPings=R.tPings||[];R.tPings.push({x:+m.x||0,y:+m.y||0,z:pz_,name:q.name,t:6});SND.beep(2);NET.ev.push(['pg',p.id,q.name,Math.round(+m.x||0),Math.round(+m.y||0),pz_])}break}
  case 'px':if(!q.dead){q.dead=true;q.out=true;NET.ev.push(['px',q.id]);addLog(q.name+(m.why==='left'?' 이탈':' 탈출'))}break}};
NET.applyDrop=(x,y,z,it)=>{if(!R||!it||!DB[it.k])return;let pile=R.conts.find(c=>c.type==='pile'&&(c.z||0)===z&&hyp(c.x-x,c.y-y)<45);if(!pile||!bagOK(pile.grid,it)||!spot(pile.grid,DB[it.k].w,DB[it.k].h)){pile={x,y,z,type:'pile',name:'바닥',grid:G(8,8,'cont'),searched:true,t:0};R.conts.push(pile)}addItem(pile.grid,it);if(R.open===pile&&invOpen)renderInv()};
NET.syncCont=c=>{if(!NET.live||!c||!R)return;const ci=R.conts.indexOf(c);if(ci<0)return;const items=clone(c.grid.items);if(NET.mode==='guest')NET.send(NET.hostConn,{t:'cs',ci,items});else NET.ev.push(['cs','h',ci,items])};
NET.onDrop=(x,y,z,it)=>{if(!NET.live||!it)return;const rx=Math.round(x),ry=Math.round(y);if(NET.mode==='guest')NET.send(NET.hostConn,{t:'dp',x:rx,y:ry,z,it});else NET.ev.push(['dp','h',rx,ry,z,it])};
NET.onUnlock=i=>{if(!NET.live||i<0)return;if(NET.mode==='guest')NET.send(NET.hostConn,{t:'du',i});else NET.ev.push(['du',i])};
NET.onGlass=k=>{if(!NET.live||!k)return;if(NET.mode==='guest')NET.send(NET.hostConn,{t:'bw',k});else NET.ev.push(['bw',k])};
NET.onPing=(x,y,z)=>{if(!NET.live)return;const rx=Math.round(x),ry=Math.round(y);if(NET.mode==='guest')NET.send(NET.hostConn,{t:'pg',x:rx,y:ry,z});else NET.ev.push(['pg','h',NET.name||'방장',rx,ry,z])};
NET.onNade=g=>{const gz=g.z||0;if(NET.mode==='guest')NET.send(NET.hostConn,{t:'ng',x:Math.round(g.x),y:Math.round(g.y),vx:+g.vx.toFixed(1),vy:+g.vy.toFixed(1),k:g.k,z:gz});else NET.ev.push(['ng','h',Math.round(g.x),Math.round(g.y),+g.vx.toFixed(1),+g.vy.toFixed(1),g.k,gz])};
NET.peerHit=b=>{const sr=b.src||P,bz=b.z||0,btz=b.tz!=null?b.tz:bz;for(const q of R.peers){if(q.dead||q===b.src||(q.x-b.x)**2+(q.y-b.y)**2>=(q.r+1)**2||!hostile(sr,q))continue;const qz=q.z||0;if(qz!==bz&&!(bz!==btz&&qz===btz))continue;
  NET.send(q.conn,{t:'h',of:+(hitOff(b,q.x,q.y,(q.r||13)+1)||0).toFixed(2),am:b.am,vx:b.vx,vy:b.vy,pn:b.pn||(sr.type&&ET[sr.type]?ET[sr.type].n:'적'),wn:b.wn});SND.flesh(q.x,q.y,qz);return true}return false};

// ----- 매 프레임 / 스냅샷 -----
NET.onShoot=(bb,x,y,a,d,own,src)=>{bb.wn=d.n;if(own==='p')bb.pn=NET.name;else if(src&&src.net)bb.pn=src.name;
 if(NET.mode==='guest'){if(own==='p')NET.send(NET.hostConn,{t:'sh',x:+x.toFixed(1),y:+y.toFixed(1),a:+a.toFixed(4),wk:DBK.get(d),am:bb.am,z:bb.z||0,tz:bb.tz!=null?bb.tz:(bb.z||0)});return}
 const sref=own==='e'?'e'+R.enemies.indexOf(src):own==='n'?src.id:'h';NET.bq.push([+bb.x.toFixed(1),+bb.y.toFixed(1),+bb.vx.toFixed(1),+bb.vy.toFixed(1),bb.am,sref,bb.maxd,d.n,d.cal,bb.z||0,bb.tz!=null?bb.tz:(bb.z||0)])};
NET.step=dt=>{const k=Math.min(1,dt*14);for(const q of R.peers){q.x+=(q.tx-q.x)*k;q.y+=(q.ty-q.y)*k;q.a+=angD(q.a,q.ta)*k}
 NET.sT+=dt;if(NET.sT<.066)return;NET.sT=0;if(NET.mode==='host')NET.snap();else NET.sendU()};
const hpPct=()=>Math.round(Object.values(P.hp).reduce((a,b)=>a+b,0)/Object.values(MAXHP).reduce((a,b)=>a+b,0)*100),blF=()=>Object.keys(P.bleed).length?1:0;
NET.sendU=()=>{const w=curW(),m={t:'u',x:Math.round(P.x),y:Math.round(P.y),a:+P.a.toFixed(2),mv:P.moving?1:0,k:w?w.k:null,z:P.z||0,hp:hpPct(),bl:blF()};NET.dT-=.066;if(NET.dT<=0){NET.dT=3;m.d=NET.desc()}NET.send(NET.hostConn,m)};
NET.snap=()=>{const e=[];for(let i=0;i<R.enemies.length;i++){const o=R.enemies[i];if(o.dead)continue;e.push([i,Math.round(o.x),Math.round(o.y),+o.face.toFixed(2),(o.sees?1:0)|(o.moving?2:0)|(o.flash>0?4:0)|(o.blind>0?8:0)|(o.state==='combat'?16:0),o.z||0])}
 const w=curW(),p=[['h',Math.round(P.gone?-9999:P.x),Math.round(P.gone?-9999:P.y),+P.a.toFixed(2),P.moving?1:0,P.gone?1:0,w?w.k:null,P.z||0,P.gone?0:hpPct(),P.gone?0:blF()]];
 for(const q of R.peers)p.push([q.id,Math.round(q.tx),Math.round(q.ty),+q.ta.toFixed(2),q.moving?1:0,q.dead?1:0,q.w&&q.w.k,q.z||0,q.hpP,q.bl]);
 const m={t:'s',e,p,b:NET.bq,v:NET.ev};NET.bq=[];NET.ev=[];
 NET.dT-=.066;if(NET.dT<=0){NET.dT=3;m.d={h:NET.desc()};for(const q of R.peers)m.d[q.id]={look:q.look,arm:q.arm,helm:q.helm,bag:q.bag}}
 NET.bcast(m)};
NET.follow=()=>{const t=R.peers.find(q=>!q.dead);if(!t){NET.final=true;return endRaid(NET.hostRes||'mia')}P.x=t.x;P.y=t.y;P.z=t.z||0;P.a=t.a;P.moving=false;P.vx=P.vy=0};
NET.gLerp=dt=>{const k=Math.min(1,dt*14);for(const e of R.enemies){if(e.dead||e.tx===undefined)continue;e.x+=(e.tx-e.x)*k;e.y+=(e.ty-e.y)*k;e.face+=angD(e.face,e.tf)*k;if(e.flash>0)e.flash-=dt}};

// ----- 참가자 -----
NET.gStart=m=>{if(state!=='hideout'||NET.live)return;$('#modal').classList.add('hide');
 NET.game=m.game;NET.seed=m.seed;if(m.token)NET.rcToken=m.token;if(m.code)NET.rcCode=m.code;else if(NET.code)NET.rcCode=NET.code;const km=S.mapSel,kn=S.night,kmd=S.raidMod;S.mapSel=MAPCFG[m.map]?m.map:'gz';S.night=m.night;if(m.mod)S.raidMod=m.mod;try{startRaid(false)}finally{S.mapSel=km;S.night=kn;S.raidMod=kmd}save();
 R.mp=true;const me=m.sp[NET.me]||R.spawn;P.x=me.x;P.y=me.y;R.cx=R.camX=P.x;R.cy=R.camY=P.y;
 R.enemies=m.en.map(d=>{const e=mkEnemy(d.type,d.x,d.y,d.team,d.look,d.z||0);Object.assign(e,{w:d.w,arm:d.arm,helm:d.helm,bag:d.bag,rich:d.rich,rolls:d.rolls,face:d.face,tx:d.x,ty:d.y,tf:d.face,z:d.z||0});return e});
 R.peers=m.pl.filter(p=>p.id!==NET.me).map((p,i)=>{const s=m.sp[p.id]||R.spawn;return mkPeerE(p.id,p.name,s.x,s.y,i)});
 NET.live=true;NET.nohit=true;NET.sT=0;NET.dT=0;NET.snd={};addLog('멀티플레이: '+(NET.game==='coop'?'코옵 PvE · [V] 전술 핑':'PvPvE')+` · ${m.pl.length}명`)};
NET.tryRejoin=attempt=>{
 if(!NET.srv||!NET.rcToken||!NET.rcCode||state!=='raid'||!NET.live){toast('서버와 연결이 끊겼습니다');if(R)R.quit=true;return endRaid('mia')}
 if(attempt>3){toast('서버 재접속 실패 — 작전 종료');if(R)R.quit=true;return endRaid('mia')}
 toast(`서버 재접속 시도 중… (${attempt}/3)`);
 let ws;try{ws=new WebSocket(NET.wsUrl)}catch(e){setTimeout(()=>NET.tryRejoin(attempt+1),1500);return}
 const conn={get open(){return ws.readyState===1},send(m){if(ws.readyState===1)ws.send(JSON.stringify(m))},close(){try{ws.close()}catch(_){}}};
 let ok=false,denied=false;
 ws.onopen=()=>conn.send({t:'rejoin',code:NET.rcCode,token:NET.rcToken});
 ws.onmessage=ev=>{let m;try{m=JSON.parse(ev.data)}catch(e){return}
  if(!ok){if(m.t==='rejoined'){ok=true;NET.hostConn=conn;toast('서버 재접속 성공!');addLog('서버 재접속 완료');return}if(m.t==='deny'){denied=true;conn.close();toast('방이 종료되어 재접속할 수 없습니다');if(R)R.quit=true;endRaid('mia')}return}
  NET.gData(m)};
 ws.onclose=()=>{if(!ok&&!denied)setTimeout(()=>NET.tryRejoin(attempt+1),1500);else if(ok&&NET.hostConn===conn)NET.onHostGone()};
};
NET.gData=m=>{if(!m||!m.t)return;
 if(m.t==='lobby')return NET.onLobby(m);if(m.t==='start')return NET.gStart(m);if(!NET.live)return;
 if(m.t==='s')return NET.onSnap(m);
 if(m.t==='h'){hitPlayer(DB[m.am],{vx:m.vx,vy:m.vy,of:m.of!=null&&isFinite(+m.of)?clamp(+m.of,0,1):null,src:null,pn:m.pn,wn:m.wn});return}
 if(m.t==='hc'){R.hitT=.15;return}
 if(m.t==='end'){if(state==='raid'){toast(NET.srv?'서버에서 작전이 종료되었습니다':'방장이 작전을 중단했습니다');R.quit=true;endRaid('mia')}}};
NET.onSnap=m=>{
 for(const a of m.e){const o=R.enemies[a[0]];if(!o||o.dead)continue;o.tx=a[1];o.ty=a[2];o.tf=a[3];const f=a[4];o.sees=!!(f&1);o.moving=!!(f&2);o.flash=(f&4)?.1:0;o.blind=(f&8)?1:0;o.state=(f&16)?'combat':'patrol';if(a[5]!=null)o.z=a[5]}
 for(const a of m.p){if(a[0]===NET.me)continue;const q=R.peers.find(x=>x.id===a[0]);if(!q)continue;q.tx=a[1];q.ty=a[2];q.ta=a[3];q.moving=!!a[4];if(a[5])q.dead=true;q.w={k:a[6]};q.z=clamp(Math.round(+a[7]||0),-1,2);if(a[8]!=null){q.hpP=clamp(Math.round(+a[8]||0),0,100);q.bl=a[9]?1:0}}
 if(m.d)for(const id in m.d){if(id===NET.me)continue;const q=R.peers.find(x=>x.id===id);if(q){const d=m.d[id];q.look=d.look||q.look;q.arm=d.arm;q.helm=d.helm;q.bag=d.bag}}
 for(const b of m.b){const sr=b[5];if(sr===NET.me)continue;const bz=clamp(Math.round(+b[9]||0),-1,2),btz=b[10]!=null?clamp(Math.round(+b[10]||0),-1,2):bz;R.bullets.push({x:b[0],y:b[1],px:b[0],py:b[1],z:bz,tz:btz,vx:b[2],vy:b[3],am:b[4],own:sr[0]==='e'?'e':'p',src:null,dist:0,maxd:b[6],wn:b[7]});
  if(!(NET.snd[sr]>R.time-.06)){NET.snd[sr]=R.time;gunSnd(b[8],b[0],b[1],false,3600,bz);R.flashes.push({x:b[0],y:b[1],z:bz,t:.07,t0:.07,a:Math.atan2(b[3],b[2])})}}
 for(const v of m.v)NET.onEv(v)};
NET.onEv=v=>{switch(v[0]){
 case 'ng':{if(v[1]===NET.me||!DB[v[6]])break;R.nades.push({x:v[2],y:v[3],z:clamp(Math.round(+v[7]||0),-1,2),vx:v[4],vy:v[5],k:v[6],fuse:DB[v[6]].fuse,o:v[1]});break}
 case 'k':{const o=R.enemies[v[1]];if(o&&!o.dead)killE(o,!!v[3],v[2]===NET.me);break}
 case 'pd':{if(v[1]===NET.me)break;const q=R.peers.find(x=>x.id===v[1]);if(q&&!q.bodied){q.bodied=1;q.dead=true;NET.body(q,v[2],v[3],v[4],q.name,clamp(Math.round(+v[5]||0),-1,2));addLog(q.name+' 사망')}break}
 case 'dr':{const dr=R.doors&&R.doors[v[1]];if(dr)toggleDoor(dr,!!v[2],true);break}
 case 'du':{const dr=R.doors&&R.doors[v[1]];if(dr&&dr.locked){dr.locked=false;dr.open=true;if(dr.tiles)for(const[tx,ty]of dr.tiles)R.map[ty*R.W+tx]=2;buildMini();SND.unlock()}break}
 case 'bw':{const bw=R.brokenWin||(R.brokenWin=new Set());if(typeof v[1]==='string'&&!bw.has(v[1])){bw.add(v[1]);const ps=v[1].split(',');SND.glass((+ps[1]+.5)*T,(+ps[2]+.5)*T,+ps[0]||0)}break}
 case 'cs':{if(v[1]===NET.me)break;const c_=R.conts&&R.conts[v[2]];if(c_&&Array.isArray(v[3])){c_.grid.items=v[3];c_.searched=true;if(R.open===c_&&invOpen)renderInv()}break}
 case 'dp':{if(v[1]===NET.me)break;NET.applyDrop(v[2],v[3],clamp(Math.round(+v[4]||0),-1,2),v[5]);break}
 case 'pg':{if(v[1]===NET.me)break;R.tPings=R.tPings||[];R.tPings.push({name:v[2]||'아군',x:v[3],y:v[4],z:clamp(Math.round(+v[5]||0),-1,2),t:6});SND.beep(2);addLog(`[전술 핑] ${v[2]} (${Z_NAME(v[5]||0)})`);break}
 case 'vo':{const o=R.enemies[v[1]];if(o&&!o.dead){const ez=o.z||0,dz=Math.abs(ez-(P.z||0)),dist=hyp(o.x-P.x,o.y-P.y);if(dist<(dz===0?740:dz===1?460:240)){SND.vo(o.x,o.y,o.fac,ez);R.vo.push({e:o,x:o.x,y:o.y,z:ez,s:v[2],fac:o.fac,t:2.2});if(!o.vis&&dist<560)addLog(`[${ET[o.type].n}${dz?' · '+Z_NAME(ez):''}] "${v[2]}"`)}}break}
 case 'px':{if(v[1]===NET.me)break;const q=R.peers.find(x=>x.id===v[1]);if(q&&!q.bodied){q.bodied=1;q.dead=true;q.out=true;addLog(q.name+' 탈출')}break}}};
NET.onHostGone=()=>{const wasSrv=NET.srv;if(NET.live&&state==='raid'){if(wasSrv&&NET.rcToken&&NET.rcCode){NET.tryRejoin(1);return}toast(wasSrv?'서버와 연결이 끊겼습니다':'방장과 연결이 끊겼습니다');R.quit=true;endRaid('mia')}else if(!NET.live){NET.leave();NET.ui(`<h2>${wasSrv?'서버 연결이 끊겼습니다':'방이 닫혔습니다'}</h2><div style="text-align:right"><button id="mpX2" class="pri">확인</button></div>`);$('#mpX2').onclick=()=>$('#modal').classList.add('hide')}};

// ----- 레이드 종료 훅 (endRaid 맨 앞): true면 종료를 미룬다(방장 관전) -----
NET.onEnd=res=>{if(!NET.live)return false;
 if(NET.mode==='guest'){if(res==='dead')NET.send(NET.hostConn,{t:'pd',x:Math.round(P.x),y:Math.round(P.y),items:NET.gear(),z:P.z||0});else NET.send(NET.hostConn,{t:'px',why:R.quit?'left':'ext'});NET.live=false;NET.nohit=false;setTimeout(NET.leave,500);return false}
 if(NET.final){NET.live=false;NET.bcast({t:'end'});setTimeout(NET.leave,500);return false}
 if(P.gone&&NET.hostRes){NET.final=true;endRaid(NET.hostRes);return true}
 if(R.peers.some(q=>!q.dead)&&!R.quit&&res!=='mia'){P.gone=true;NET.hostRes=res;
  if(res==='dead'){const items=NET.gear(),z=P.z||0;NET.body({look:R.plook},P.x,P.y,items,NET.name,z);NET.ev.push(['pd','h',Math.round(P.x),Math.round(P.y),items,z])}else NET.ev.push(['px','h']);
  toast('관전 중 — 다른 플레이어가 끝나면 결과가 나옵니다');addLog('관전 중 (Esc → 작전 포기로 바로 종료)');return true}
 NET.live=false;NET.bcast({t:'end'});setTimeout(NET.leave,500);return false};
$('#goMP').onclick=NET.menu;

window.__g={get DB(){return DB},get LT(){return LT},get QS(){return QS},get QL(){return QL},ensureDaily,scavRemain,sp:it=>sellPrice(it),get NET(){return NET},get R(){return R},get P(){return P},get S(){return S},spr:(e,a)=>sprDir(sprOf(e),a||0),qb:m=>qBump(m),mk:(k,n)=>mk(k,n),LDpush:(o,k,n)=>LDpush(o,k,n),LD:o=>LD(o),bagOK:(g,i)=>bagOK(g,i),addItem:(g,i)=>addItem(g,i),compat:(w,m)=>compat(w,m),wst:w=>wst(w),keys:Object.keys(DB),icon:k=>icon(k),iconIt:it=>iconIt(it),get mod(){return['m4','ak','svd','mp5','toz','glock'].map(k=>{const it=mk(k,1);it.mods={muzzle:mk('sup',1),sight:mk(k==='mp5'?'dot':'s4',1),grip:k==='toz'||k==='glock'?null:mk('grip',1),tac:mk('laser',1)};return it})}};resize();refresh();setTouch(touchMode);requestAnimationFrame(loop);
if(document.fonts)document.fonts.ready.then(()=>{if(state==='hideout')refresh()});
