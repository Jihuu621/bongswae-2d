'use strict';
// ---------- 레이드 ----------
const ZOFF=12;
const Z_NAME=z=>z<0?'B1':z===0?'1F':z===1?'2F':'3F';
const layerM=z=>!R?null:(R.layers&&R.layers[z])||(z===0?R.map:z===1?R.map2:z===2?R.map3:z===-1?R.mapB1:null);
const tile=(x,y)=>{const tx=x/T|0,ty=y/T|0;if(tx<0||ty<0||tx>=R.W||ty>=R.H)return 1;return R.map[ty*R.W+tx]};
const tileZ=(x,y,z)=>{const M=layerM(z||0);if(!M)return (z||0)===0?1:0;const tx=x/T|0,ty=y/T|0;if(tx<0||ty<0||tx>=R.W||ty>=R.H)return (z||0)===0?1:0;return M[ty*R.W+tx]};
const tile2=(x,y)=>tileZ(x,y,1);
const bldAt=(x,y,z)=>{const bm=R&&R.bldMap&&R.bldMap[z||0];if(!bm)return 0;const tx=x/T|0,ty=y/T|0;if(tx<0||ty<0||tx>=R.W||ty>=R.H)return 0;return bm[ty*R.W+tx]};
const isIndoor=(x,y,z)=>(z||0)<0||bldAt(x,y,z||0)>0||((z||0)===0&&tile(x,y)===2);
const solidM=v=>v===1||v===4||v===5||v===6||v===7;const opq=v=>v===1||v===6||v===7;
const opqZ=(x,y,z)=>{const zz=z||0,v=tileZ(x,y,zz);if(zz===0)return opq(v);if(zz<0)return v===0||v===1;return v===1};
const solidB=(x,y,z)=>{const zz=z||0,v=tileZ(x,y,zz);if(zz===0)return solidM(v);if(zz<0)return v===0||v===1||v===4;return v===1};
const nearLink=(ax,ay,bx,by,zA,zB)=>{if(!R||!R.links)return false;for(const lk of R.links){if(!((lk.fromZ===zA&&lk.toZ===zB)||(lk.fromZ===zB&&lk.toZ===zA)))continue;const lx_=(lk.x+.5)*T,ly_=(lk.y+.5)*T;if(hyp(ax-lx_,ay-ly_)<T*2.5&&hyp(bx-lx_,by-ly_)<T*2.5)return true}return false};
const canCrossFloor=(ax,ay,zA,bx,by,zB)=>{
 if(zA===zB)return true;
 if(zA<0||zB<0)return nearLink(ax,ay,bx,by,zA,zB);
 if(Math.abs(zA-zB)===1&&nearLink(ax,ay,bx,by,zA,zB))return true;
 const zHi=Math.max(zA,zB),zLo=Math.min(zA,zB);
 const xLo=zLo===zA?ax:bx,yLo=zLo===zA?ay:by;
 // 실외 대상(bldAt===0, 상층 발자국 없음)은 2F/3F ↔ 1F 양방향 허용
 if(zLo===0&&bldAt(xLo,yLo,0)===0&&tileZ(xLo,yLo,zHi)===0)return true;
 return false;
};
const DOOR_TYPES=[
 {id:'office',n:'잠긴 사무실',s:'사무실',key:'k_office',conts:['safe','pc','file']},
 {id:'armory',n:'잠긴 무기고',s:'무기고',key:'k_armory',conts:['weapon','weapon','crate']},
 {id:'vault',n:'잠긴 금고실',s:'금고실',key:'k_vault',conts:['safe','safe','weapon','med']}
];
function placeDoors(m,W,H,used){R.doors=[];const id=(x,y)=>y*W+x;
 const openingsOf=r=>{const ops=[];const scan=pts=>{let cur=[];for(const[x,y]of pts){if(x>0&&y>0&&x<W-1&&y<H-1&&m[id(x,y)]===2)cur.push([x,y]);else{if(cur.length){ops.push(cur);cur=[]}}}if(cur.length)ops.push(cur)};
  const top=[],bot=[],lft=[],rgt=[];
  for(let x=r.x;x<r.x+r.w;x++){top.push([x,r.y-1]);bot.push([x,r.y+r.h])}
  for(let y=r.y;y<r.y+r.h;y++){lft.push([r.x-1,y]);rgt.push([r.x+r.w,y])}
  scan(top);scan(bot);scan(lft);scan(rgt);return ops};
 const spx=R.spawn.x/T|0,spy=R.spawn.y/T|0;
 const cands=R.rooms.filter(r=>r.w>=3&&r.h>=3&&!(spx>=r.x-1&&spx<=r.x+r.w&&spy>=r.y-1&&spy<=r.y+r.h)&&openingsOf(r).length===1).sort(()=>Math.random()-.5);
 for(const dt of DOOR_TYPES){const r=cands.pop();if(!r)break;const tiles=openingsOf(r)[0];
  let sx=0,sy=0;for(const[tx,ty]of tiles){m[id(tx,ty)]=7;sx+=(tx+.5)*T;sy+=(ty+.5)*T}
  R.doors.push({id:dt.id,name:dt.n,s:dt.s,key:dt.key,locked:true,z:0,tiles,x:sx/tiles.length,y:sy/tiles.length,w:tiles.length*T,h:T,horiz:tiles.length>1&&tiles[0][1]===tiles[1][1],r,open:false,anim:0});
  const spots=[];for(let y=r.y;y<r.y+r.h;y++)for(let x=r.x;x<r.x+r.w;x++)if(m[id(x,y)]===2&&!used.has(x+','+y))spots.push([x,y]);
  spots.sort(()=>Math.random()-.5);
  for(const type of dt.conts){const p=spots.pop();if(!p)break;const[tx,ty]=p;used.add(tx+','+ty);const ct=CT[type],g=G(ct.gw,ct.gh,'cont');
   fill(g,LT[type],ri(ct.r[0],ct.r[1])+2);if(dt.id==='vault')fill(g,LT.safe,1);
   R.conts.push({x:(tx+.5)*T,y:(ty+.5)*T,type,name:ct.n,grid:g,searched:false,t:ct.t})}}}
// ---------- 연속 충돌 · 레이캐스트 지오메트리(폴리곤/선분/원 + 공간 해시 · 다층 지원) ----------
const GCELL=160;
function inPoly(px,py,pts){let c=false;for(let i=0,j=pts.length-1;i<pts.length;j=i++){const[xi,yi]=pts[i],[xj,yj]=pts[j];if((yi>py)!==(yj>py)&&px<(xj-xi)*(py-yi)/(yj-yi)+xi)c=!c}return c}
function buildGeo(Rm){
 const W=Rm.W,H=Rm.H,M=Rm.map,M2=Rm.map2,id=(x,y)=>y*W+x;
 const gw=Math.ceil(W*T/GCELL),gh=Math.ceil(H*T/GCELL);
 const mkGrid=()=>({gw,gh,s:Array.from({length:gw*gh},()=>[]),c:Array.from({length:gw*gh},()=>[])});
 const g0=mkGrid(),g1=mkGrid(),segs0=[],segs1=[],circs0=[];
 const addSeg=(gr,arr,ax,ay,bx,by,s,b,o,door)=>{
  const seg={ax,ay,bx,by,s,b,o,door:door||null};arr.push(seg);
  const x0=clamp(Math.floor(Math.min(ax,bx)/GCELL),0,gw-1),x1=clamp(Math.floor(Math.max(ax,bx)/GCELL),0,gw-1);
  const y0=clamp(Math.floor(Math.min(ay,by)/GCELL),0,gh-1),y1=clamp(Math.floor(Math.max(ay,by)/GCELL),0,gh-1);
  for(let cy=y0;cy<=y1;cy++)for(let cx=x0;cx<=x1;cx++)gr.s[cy*gw+cx].push(seg);
 };
 const addCirc=(gr,arr,x,y,r)=>{
  const cc={x,y,r};arr.push(cc);
  const x0=clamp(Math.floor((x-r)/GCELL),0,gw-1),x1=clamp(Math.floor((x+r)/GCELL),0,gw-1);
  const y0=clamp(Math.floor((y-r)/GCELL),0,gh-1),y1=clamp(Math.floor((y+r)/GCELL),0,gh-1);
  for(let cy=y0;cy<=y1;cy++)for(let cx=x0;cx<=x1;cx++)gr.c[cy*gw+cx].push(cc);
 };
 const mergeGrid=(gr,arr,fn,s,b,o)=>{
  for(let y=0;y<H;y++){
   let st=-1;for(let x=0;x<=W;x++){const on=x<W&&fn(x,y)&&!fn(x,y-1);if(on&&st<0)st=x;else if(!on&&st>=0){addSeg(gr,arr,st*T,y*T,x*T,y*T,s,b,o);st=-1}}
   st=-1;for(let x=0;x<=W;x++){const on=x<W&&fn(x,y)&&!fn(x,y+1);if(on&&st<0)st=x;else if(!on&&st>=0){addSeg(gr,arr,st*T,(y+1)*T,x*T,(y+1)*T,s,b,o);st=-1}}
  }
  for(let x=0;x<W;x++){
   let st=-1;for(let y=0;y<=H;y++){const on=y<H&&fn(x,y)&&!fn(x-1,y);if(on&&st<0)st=y;else if(!on&&st>=0){addSeg(gr,arr,x*T,st*T,x*T,y*T,s,b,o);st=-1}}
   st=-1;for(let y=0;y<=H;y++){const on=y<H&&fn(x,y)&&!fn(x+1,y);if(on&&st<0)st=y;else if(!on&&st>=0){addSeg(gr,arr,(x+1)*T,st*T,(x+1)*T,y*T,s,b,o);st=-1}}
  }
 };
 const hasOuter=!!(Rm.geo&&Rm.geo.outer&&Rm.geo.outer.length>=3);
 const outerW=hasOuter?Rm.geo.outer.map(([x,y])=>[(x+.5)*T,(y+.5)*T]):null;
 const diagW=Rm.diagW;
 let carT=Rm.carT;
 if(!carT&&Rm.geo&&Rm.geo.cars){carT=new Uint8Array(W*H);for(const c of Rm.geo.cars)for(let y=c.y;y<c.y+c.h;y++)for(let x=c.x;x<c.x+c.w;x++)if(x>=0&&y>=0&&x<W&&y<H)carT[id(x,y)]=1}
 // 1) 외곽 폴리곤(geo.outer)
 if(outerW){
  for(let i=0;i<outerW.length;i++){
   const p1=outerW[i],p2=outerW[(i+1)%outerW.length];
   const ex=p2[0]-p1[0],ey=p2[1]-p1[1],len=hyp(ex,ey)||1,nx=ey/len,ny=-ex/len;
   const steps=Math.max(1,Math.ceil(len/T));
   let runStart=-1;
   for(let k=0;k<=steps;k++){
    let ok=false;
    if(k<steps){
     const tm=(k+.5)/steps,mx=p1[0]+ex*tm+nx*22,my=p1[1]+ey*tm+ny*22;
     const tx=mx/T|0,ty=my/T|0;
     ok=tx<0||ty<0||tx>=W||ty>=H||M[id(tx,ty)]===6;
    }
    if(ok&&runStart<0)runStart=k;
    else if(!ok&&runStart>=0){
     const t0=runStart/steps,t1=k/steps;
     addSeg(g0,segs0,p1[0]+ex*t0,p1[1]+ey*t0,p1[0]+ex*t1,p1[1]+ey*t1,1,1,1);
     runStart=-1;
    }
   }
  }
  // 외곽 밖으로 깎인 도로/탈출구(예: 미라 거리) 주변의 6 타일 경계만 보완
  const isOut6=(x,y)=>{
   if(x<0||y<0||x>=W||y>=H)return false;
   if(M[id(x,y)]!==6)return false;
   for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){
    const nx=x+dx,ny=y+dy;
    if(nx>=0&&ny>=0&&nx<W&&ny<H&&M[id(nx,ny)]!==6&&!inPoly((nx+.5)*T,(ny+.5)*T,outerW))return true;
   }
   return false;
  };
  mergeGrid(g0,segs0,isOut6,1,1,1);
 }
 // 2) 사선 깎인 벽(chm) 폴리곤
 if(Rm.geo&&Rm.geo.blds){
  for(const b of Rm.geo.blds){
   for(const[c,s]of b.chms||[]){
    const vx=i=>((c===0||c===3)?b.x+i:b.x+b.w-i)*T,vy=j=>((c===0||c===1)?b.y+j:b.y+b.h-j)*T;
    const pts=[[vx(0),vy(s+1)],[vx(0),vy(s)],[vx(s),vy(0)],[vx(s+1),vy(0)],[vx(s+1),vy(1)],[vx(1),vy(s+1)]];
    for(let i=0;i<pts.length;i++){const a=pts[i],bb=pts[(i+1)%pts.length];addSeg(g0,segs0,a[0],a[1],bb[0],bb[1],1,1,1)}
   }
  }
 }
 // 3) 건물 벽(직각, diagW 제외)
 mergeGrid(g0,segs0,(x,y)=>{
  if(x<0||y<0||x>=W||y>=H)return true;
  const k=id(x,y),v=M[k];
  if(v===1)return !(diagW&&diagW[k]);
  return !hasOuter&&v===6;
 },1,1,1);
 // 4) 차량·바리케이드(실제 크기에 맞춘 히트박스, 시야 통과)
 if(Rm.geo&&Rm.geo.cars){
  for(const c of Rm.geo.cars){
   const pad=c.kind==='car'?5:2.5,x0=c.x*T+pad,y0=c.y*T+pad,x1=(c.x+c.w)*T-pad,y1=(c.y+c.h)*T-pad;
   addSeg(g0,segs0,x0,y0,x1,y0,1,1,0);addSeg(g0,segs0,x1,y0,x1,y1,1,1,0);
   addSeg(g0,segs0,x1,y1,x0,y1,1,1,0);addSeg(g0,segs0,x0,y1,x0,y0,1,1,0);
  }
 }
 // 5) 기타 엄폐물(상자·중앙분리대)
 mergeGrid(g0,segs0,(x,y)=>x>=0&&y>=0&&x<W&&y<H&&M[id(x,y)]===4&&!(carT&&carT[id(x,y)]),1,1,0);
 // 6) 문 (일반 개폐 문 + 잠긴 문, 열리면 자동 통과, 다층 지원)
 const addDoorSegs=(gr,arr,d)=>{
  let x0,y0,x1,y1;
  if(d.tiles&&d.tiles.length){
   x0=1e9;y0=1e9;x1=-1e9;y1=-1e9;
   for(const[tx,ty]of d.tiles){if(tx<x0)x0=tx;if(ty<y0)y0=ty;if(tx+1>x1)x1=tx+1;if(ty+1>y1)y1=ty+1}
   x0*=T;y0*=T;x1*=T;y1*=T;
  }else{x0=d.x-d.w/2;y0=d.y-d.h/2;x1=d.x+d.w/2;y1=d.y+d.h/2}
  if(d.horiz){const my=(y0+y1)/2;addSeg(gr,arr,x0,my-4,x1,my-4,1,1,1,d);addSeg(gr,arr,x0,my+4,x1,my+4,1,1,1,d);addSeg(gr,arr,x0,my-4,x0,my+4,1,1,1,d);addSeg(gr,arr,x1,my-4,x1,my+4,1,1,1,d)}
  else if(d.horiz===false){const mx=(x0+x1)/2;addSeg(gr,arr,mx-4,y0,mx-4,y1,1,1,1,d);addSeg(gr,arr,mx+4,y0,mx+4,y1,1,1,1,d);addSeg(gr,arr,mx-4,y0,mx+4,y0,1,1,1,d);addSeg(gr,arr,mx-4,y1,mx+4,y1,1,1,1,d)}
  else{addSeg(gr,arr,x0,y0,x1,y0,1,1,1,d);addSeg(gr,arr,x1,y0,x1,y1,1,1,1,d);addSeg(gr,arr,x1,y1,x0,y1,1,1,1,d);addSeg(gr,arr,x0,y1,x0,y0,1,1,1,d)}
 };
 // 7) 나무 원형 콜라이더(이동·탄도 차단, 시야 통과)
 for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(M[id(x,y)]===5)addCirc(g0,circs0,(x+.5)*T,(y+.5)*T,9.5);
 // 8) 상층(2F, 3F) 벽(v===1) + 창문/난간/허공 경계(이동만 차단) & 지하(B1) 벽/엄폐물
 const layers={0:g0,1:g1},segsMap={0:segs0,1:segs1};
 const buildUpper=(Mz,gr,arr)=>{
  if(!Mz)return;
  mergeGrid(gr,arr,(x,y)=>x>=0&&y>=0&&x<W&&y<H&&Mz[id(x,y)]===1,1,1,1);
  mergeGrid(gr,arr,(x,y)=>x<0||y<0||x>=W||y>=H||(Mz[id(x,y)]!==2&&Mz[id(x,y)]!==1),1,0,0);
 };
 buildUpper(M2,g1,segs1);
 if(Rm.map3){const g2=mkGrid(),segs2=[];buildUpper(Rm.map3,g2,segs2);layers[2]=g2;segsMap[2]=segs2}
 if(Rm.mapB1){
  const gB=mkGrid(),segsB=[],MB=Rm.mapB1;
  mergeGrid(gB,segsB,(x,y)=>x<0||y<0||x>=W||y>=H||MB[id(x,y)]===0||MB[id(x,y)]===1,1,1,1);
  mergeGrid(gB,segsB,(x,y)=>x>=0&&y>=0&&x<W&&y<H&&MB[id(x,y)]===4,1,1,0);
  layers[-1]=gB;segsMap[-1]=segsB;
 }
 // 9) 다층 문 세그먼트 등록
 for(const d of Rm.doors||[]){const dz=d.z||0;if(layers[dz])addDoorSegs(layers[dz],segsMap[dz],d)}
 // 10) 실내/실외 2.5D 구조물(R.props) 충돌 세그먼트 등록
 for(const p of Rm.props||[]){
  const pz=p.z||0,gr=layers[pz],arr=segsMap[pz];if(!gr)continue;
  const pad=2,x0=p.x*T+pad,y0=p.y*T+pad,x1=(p.x+p.w)*T-pad,y1=(p.y+p.h)*T-pad;
  const bl=p.cover?1:0,op_=p.tall?1:0;
  addSeg(gr,arr,x0,y0,x1,y0,1,bl,op_);addSeg(gr,arr,x1,y0,x1,y1,1,bl,op_);
  addSeg(gr,arr,x1,y1,x0,y1,1,bl,op_);addSeg(gr,arr,x0,y1,x0,y0,1,bl,op_);
 }
 Rm.geoC={g0,g1,layers,segs0,segs1,circs0,outerW};
}
function rayHit(Rm,x0,y0,x1,y1,z,mode){
 const gc=Rm.geoC;if(!gc)return{t:1,nx:0,ny:0};
 const zz=z||0,gr=(gc.layers&&gc.layers[zz])||(zz?gc.g1:gc.g0);
 if(!gr)return{t:1,nx:0,ny:0};
 const gw=gr.gw,gh=gr.gh;
 const dx=x1-x0,dy=y1-y0;
 if(dx===0&&dy===0)return{t:1,nx:0,ny:0};
 let cx=Math.floor(x0/GCELL),cy=Math.floor(y0/GCELL);
 const ex=Math.floor(x1/GCELL),ey=Math.floor(y1/GCELL);
 const stX=dx>0?1:-1,stY=dy>0?1:-1;
 const tdX=dx!==0?Math.abs(GCELL/dx):1e9,tdY=dy!==0?Math.abs(GCELL/dy):1e9;
 let tmX=dx>0?((cx+1)*GCELL-x0)/dx:dx<0?(cx*GCELL-x0)/dx:1e9;
 let tmY=dy>0?((cy+1)*GCELL-y0)/dy:dy<0?(cy*GCELL-y0)/dy:1e9;
 const isOpq=mode==='opq',isBul=mode==='bullet';
 let bestT=1,bnx=0,bny=0;
 const l2=dx*dx+dy*dy;
 for(let step=0;step<240;step++){
  if(cx>=0&&cy>=0&&cx<gw&&cy<gh){
   const ci=cy*gw+cx,ss=gr.s[ci];
   for(let i=0;i<ss.length;i++){
    const sg=ss[i];
    if(isOpq?!sg.o:isBul?!sg.b:!sg.s)continue;
    if(sg.door&&sg.door.open)continue;
    const sx=sg.bx-sg.ax,sy=sg.by-sg.ay,den=dx*sy-dy*sx;
    if(den===0)continue;
    const qx=sg.ax-x0,qy=sg.ay-y0,t=(qx*sy-qy*sx)/den;
    if(t<0||t>=bestT)continue;
    const u=(qx*dy-qy*dx)/den;
    if(u<-1e-5||u>1+1e-5)continue;
    bestT=t;
    let nx=-sy,ny=sx;const nl=hyp(nx,ny)||1;nx/=nl;ny/=nl;
    if(nx*dx+ny*dy>0){nx=-nx;ny=-ny}
    bnx=nx;bny=ny;
   }
   if(isBul&&!z){
    const cc=gr.c[ci];
    for(let i=0;i<cc.length;i++){
     const c=cc[i],fx=x0-c.x,fy=y0-c.y,b_=2*(fx*dx+fy*dy),c_=fx*fx+fy*fy-c.r*c.r,disc=b_*b_-4*l2*c_;
     if(disc<0)continue;
     const t=(-b_-Math.sqrt(disc))/(2*l2);
     if(t>=0&&t<bestT){
      bestT=t;const hx=x0+dx*t,hy=y0+dy*t,inv=1/(c.r||1);
      bnx=(hx-c.x)*inv;bny=(hy-c.y)*inv;
     }
    }
   }
  }
  const tNext=tmX<tmY?tmX:tmY;
  if(bestT<=tNext||(cx===ex&&cy===ey)||tNext>1)break;
  if(tmX<tmY){cx+=stX;tmX+=tdX}else{cy+=stY;tmY+=tdY}
 }
 return{t:bestT,nx:bnx,ny:bny};
}
function raySegCircle(x0,y0,dx,dy,cx,cy,r,maxT){
 const fx=x0-cx,fy=y0-cy,a=dx*dx+dy*dy;
 if(a<1e-9)return(fx*fx+fy*fy<=r*r)?0:-1;
 const c=fx*fx+fy*fy-r*r;if(c<=0)return 0;
 const b=2*(fx*dx+fy*dy),disc=b*b-4*a*c;
 if(disc<0)return -1;
 const t=(-b-Math.sqrt(disc))/(2*a);
 return(t>=0&&t<=maxT)?t:-1;
}
function losZ(ax,ay,bx,by,z){
 if(R&&R.geoC)return rayHit(R,ax,ay,bx,by,z||0,'opq').t>=1;
 const d=hyp(bx-ax,by-ay),n=Math.ceil(d/10);for(let i=1;i<n;i++){const t=i/n;if(opqZ(ax+(bx-ax)*t,ay+(by-ay)*t,z||0))return false}return true;
}
function losCross(ax,ay,zA,bx,by,zB,mode){
 const md=mode||'opq',za=zA||0,zb=zB||0;
 if(za===zb)return rayHit(R,ax,ay,bx,by,za,md).t>=1;
 if(!canCrossFloor(ax,ay,za,bx,by,zb))return false;
 if(za<0||zb<0)return true;
 const zHi=Math.max(za,zb),zLo=Math.min(za,zb);
 // 1단계: 상층(zHi) 벽에 막히지 않아야 함 (창문=9/난간=8은 통과)
 if(rayHit(R,ax,ay,bx,by,zHi,md).t<1)return false;
 // 2단계: 상층 발자국을 벗어난 실외 구간에서 하층(zLo) 벽/엄폐물 검사
 const xHi=za===zHi?ax:bx,yHi=za===zHi?ay:by,xLo=za===zHi?bx:ax,yLo=za===zHi?by:ay;
 const dist=hyp(xLo-xHi,yLo-yHi),steps=Math.max(2,Math.ceil(dist/20));
 let sx=xHi,sy=yHi,found=false;
 for(let i=1;i<=steps;i++){const t=i/steps,px=xHi+(xLo-xHi)*t,py=yHi+(yLo-yHi)*t;if(tileZ(px,py,zHi)===0){sx=px;sy=py;found=true;break}}
 if(found&&rayHit(R,sx,sy,xLo,yLo,zLo,md).t<1)return false;
 return true;
}
function los(ax,ay,bx,by){return losZ(ax,ay,bx,by,0)}
function genMap(){const W=84,H=84,m=new Uint8Array(W*H);R.W=W;R.H=H;R.map=m;const id=(x,y)=>y*W+x;R.rooms=[];
 const rv=[ri(18,30),ri(50,62)],rh=[ri(18,30),ri(50,62)];
 for(const v of rv)for(let y=0;y<H;y++)for(let d=0;d<3;d++)m[id(v+d,y)]=3;
 for(const h of rh)for(let x=0;x<W;x++)for(let d=0;d<3;d++)m[id(x,h+d)]=3;
 const split=(x,y,w,h)=>{if(w>=10&&(w>=h||h<10)){const sx=x+ri(4,w-5);for(let yy=y;yy<y+h;yy++)m[id(sx,yy)]=1;const gy=y+ri(0,h-2);m[id(sx,gy)]=2;m[id(sx,gy+1)]=2;split(x,y,sx-x,h);split(sx+1,y,x+w-sx-1,h)}
  else if(h>=10){const sy=y+ri(4,h-5);for(let xx=x;xx<x+w;xx++)m[id(xx,sy)]=1;const gx=x+ri(0,w-2);m[id(gx,sy)]=2;m[id(gx+1,sy)]=2;split(x,y,w,sy-y);split(x,sy+1,w,y+h-sy-1)}else R.rooms.push({x,y,w,h})};
 let nb=0;for(let t=0;t<500&&nb<15;t++){const bw=ri(8,15),bh=ri(7,13),bx=ri(4,W-bw-5),by=ri(4,H-bh-5);let ok=true;
  for(let y=by-2;y<by+bh+2&&ok;y++)for(let x=bx-2;x<bx+bw+2;x++){if(m[id(x,y)]!==0){ok=false;break}}if(!ok)continue;nb++;
  for(let y=by;y<by+bh;y++)for(let x=bx;x<bx+bw;x++)m[id(x,y)]=(x===bx||y===by||x===bx+bw-1||y===by+bh-1)?1:2;
  split(bx+1,by+1,bw-2,bh-2);
  const sides=[0,1,2,3].sort(()=>Math.random()-.5).slice(0,ri(2,3));
  for(const s of sides){if(s<2){const dx=bx+ri(2,bw-4),yy=s?by+bh-1:by,yi=s?yy-1:yy+1;for(const x of [dx,dx+1]){m[id(x,yy)]=2;m[id(x,yi)]=2}}
   else{const dy=by+ri(2,bh-4),xx=s===3?bx+bw-1:bx,xi=s===3?xx-1:xx+1;for(const y of [dy,dy+1]){m[id(xx,y)]=2;m[id(xi,y)]=2}}}}
 const free=(x,y,w,h,v)=>{for(let yy=y;yy<y+h;yy++)for(let xx=x;xx<x+w;xx++)if(xx<2||yy<2||xx>=W-2||yy>=H-2||m[id(xx,yy)]!==v)return false;return true};
 for(let i=0;i<90;i++){const x=ri(2,W-3),y=ri(2,H-3);if(free(x-1,y-1,3,3,0))m[id(x,y)]=5}
 for(let i=0;i<14;i++){const x=ri(2,W-4),y=ri(2,H-4);if(free(x-1,y-1,4,4,0)){for(const[a,b]of[[0,0],[1,0],[0,1],[1,1]])m[id(x+a,y+b)]=4}}
 for(let i=0;i<12;i++){const vert=Math.random()<.5,L=ri(3,6),x=ri(3,W-10),y=ri(3,H-10);if(free(x-1,y-1,vert?3:L+2,vert?L+2:3,0))for(let k=0;k<L;k++)m[id(x+(vert?0:k),y+(vert?k:0))]=1}
 for(let i=0;i<10;i++){if(Math.random()<.5){const v=pick(rv),y=ri(4,H-8),o=ri(0,1);if(free(v+o,y,2,3,3))for(let a=0;a<2;a++)for(let b=0;b<3;b++)m[id(v+o+a,y+b)]=4}else{const h=pick(rh),x=ri(4,W-8),o=ri(0,1);if(free(x,h+o,3,2,3))for(let a=0;a<3;a++)for(let b=0;b<2;b++)m[id(x+a,h+o+b)]=4}}
 for(let x=0;x<W;x++){m[id(x,0)]=1;m[id(x,H-1)]=1}for(let y=0;y<H;y++){m[id(0,y)]=1;m[id(W-1,y)]=1}
 const cand=[{n:'북쪽 철도 다리',x:ri(12,W-12),y:3},{n:'남쪽 부두',x:ri(12,W-12),y:H-4},{n:'서쪽 검문소',x:3,y:ri(12,H-12)},{n:'동쪽 하수구',x:W-4,y:ri(12,H-12)},{n:'북서 스캐브 벙커',x:4,y:4},{n:'남동 구조 헬기',x:W-5,y:H-5},{n:'북동 터널',x:W-5,y:4},{n:'남서 차량 출구',x:4,y:H-5}];
 for(const c of cand){for(let y=c.y-2;y<=c.y+2;y++)for(let x=c.x-2;x<=c.x+2;x++)if(x>0&&y>0&&x<W-1&&y<H-1)m[id(x,y)]=0;c.px=(c.x+.5)*T;c.py=(c.y+.5)*T}
 const sp=pick(cand);const others=cand.filter(c=>c!==sp).sort((a,b)=>hyp(b.x-sp.x,b.y-sp.y)-hyp(a.x-sp.x,a.y-sp.y));
 R.exts=[others[0],others[ri(1,3)]];if(Math.random()<.4)R.exts.push(others[ri(4,others.length-1)]);
 const ix=sp.x<W/2?3:-3,iy=sp.y<H/2?3:-3;R.spawn={x:(sp.x+(sp.x<8||sp.x>W-9?ix:0)+.5)*T,y:(sp.y+(sp.y<8||sp.y>H-9?iy:0)+.5)*T};
 const spx=R.spawn.x/T|0,spy=R.spawn.y/T|0;for(let y=spy-2;y<=spy+2;y++)for(let x=spx-2;x<=spx+2;x++)if(x>0&&y>0&&x<W-1&&y<H-1)m[id(x,y)]=0;
 R.conts=[];const used=new Set();
 const addC=(tx,ty,type)=>{if(used.has(tx+','+ty))return;used.add(tx+','+ty);const ct=CT[type],g=G(ct.gw,ct.gh,'cont');fill(g,LT[type],ri(ct.r[0],ct.r[1])+(R.night?1:0));R.conts.push({x:(tx+.5)*T,y:(ty+.5)*T,type,name:ct.n,grid:g,searched:false,t:ct.t})};
 for(const r of R.rooms){if(r.w<2||r.h<2)continue;const n=r.w*r.h>30?ri(1,3):ri(0,2);for(let i=0;i<n;i++){const side=ri(0,3);let tx,ty;if(side===0){tx=r.x+ri(0,r.w-1);ty=r.y}else if(side===1){tx=r.x+ri(0,r.w-1);ty=r.y+r.h-1}else if(side===2){tx=r.x;ty=r.y+ri(0,r.h-1)}else{tx=r.x+r.w-1;ty=r.y+ri(0,r.h-1)}if(m[id(tx,ty)]===2)addC(tx,ty,wsel(IN_CT)[0])}}
 for(let i=0;i<22;i++){const x=ri(3,W-4),y=ri(3,H-4);if(m[id(x,y)]===0&&[[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>solidM(m[id(x+a,y+b)])))addC(x,y,wsel(OUT_CT)[0])}
 for(let i=0;i<18;i++){const r=pick(R.rooms);const x=r.x+ri(0,r.w-1),y=r.y+ri(0,r.h-1);if(m[id(x,y)]===2&&!used.has(x+','+y)){used.add(x+','+y);const g=G(8,8,'cont');fill(g,Math.random()<.5?LT.crate:LT.duffle,1);R.conts.push({x:(x+rnd(.2,.8))*T,y:(y+rnd(.2,.8))*T,type:'pile',name:'바닥',grid:g,searched:true,t:0})}}
 placeDoors(m,W,H,used);
 R.var=new Uint8Array(W*H);for(let i=0;i<W*H;i++)R.var[i]=Math.random()*256|0}
const MAPCFG={gz:{n:'그라운드 제로',d:'도심 · 다층(B1~3F) · 25분 · 탈출 6곳',scav:15,raider:0,pmc:[2,2,2],limit:25*60,easy:1},factory:{n:'공장',d:'초근접 CQB · 다층(B1~3F) · 20분 · 탈출 3곳',scav:9,raider:1,pmc:[2,2],limit:20*60,easy:0,factory:1},ruin:{n:'폐허 도시',d:'무작위 지형 · 레이더 출몰 · 18분',scav:14,raider:1,pmc:[2,2,2],limit:18*60,easy:0}};
function genFactory(){
 // 참고: 참고자료/Factory_Map.webp (2024 리워크 공장 · B1 / 1F / 2F / 3F 4층 블루프린트)
 const W=68,H=64,m=new Uint8Array(W*H).fill(6);R.W=W;R.H=H;R.map=m;R.rooms=[];
 const id=(x,y)=>y*W+x,inb=(x,y)=>x>0&&y>0&&x<W-1&&y<H-1;
 const M2=new Uint8Array(W*H),M3=new Uint8Array(W*H),MB=new Uint8Array(W*H);
 const BM0=new Uint8Array(W*H),BM1=new Uint8Array(W*H),BM2=new Uint8Array(W*H);
 R.map2=M2;R.map3=M3;R.mapB1=MB;R.layers={'-1':MB,0:m,1:M2,2:M3};R.bldMap={0:BM0,1:BM1,2:BM2};
 R.blds=[];R.links=[];R.stairs=[];R.stairM=new Uint8Array(W*H);R.props=[];R.doors=[];R.mounts=[];
 R.geo={outer:null,factory:1,roads:[],plazas:[],parks:[],blds:[],cars:[],b1Props:[]};
 const F=(x,y,w,h,v,arr)=>{const a=arr||m;for(let yy=y;yy<y+h;yy++)for(let xx=x;xx<x+w;xx++)if(inb(xx,yy))a[id(xx,yy)]=v};
 const room=(x,y,w,h,arr,bm,bid)=>{const a=arr||m;F(x,y,w,h,1,a);F(x+1,y+1,w-2,h-2,2,a);if(bm)F(x,y,w,h,bid||1,bm)};
 const addLink=(fz,tz,tx,ty,bx,by,kind,label)=>{
  const fM=R.layers[fz],tM=R.layers[tz];
  if(fM)F(tx-1,ty-1,3,3,2,fM);
  if(tM)F(bx-1,by-1,3,3,2,tM);
  R.links.push({fromZ:fz,toZ:tz,tx,ty,bx,by,x:tx,y:ty,kind:kind||'stair',label:label||''});
  R.stairM[id(tx,ty)]=1;R.stairM[id(bx,by)]=1;
 };
 const addSwingDoor=(z,tx,ty,dw,dh,horiz,name,steel,key,sName)=>{
  const zz=z||0,M_=R.layers[zz];if(!M_)return;F(tx,ty,dw,dh,2,M_);
  R.doors.push({id:'d'+R.doors.length,name:name||'공장 문',s:sName||'문',key:key||null,locked:!!key,open:false,anim:0,z:zz,x:(tx+dw/2)*T,y:(ty+dh/2)*T,w:dw*T,h:dh*T,horiz:!!horiz,steel:!!steel});
 };
 // ===== 1F =====
 room(16,8,35,40,m,BM0,1);
 room(2,11,16,8,m,BM0,1);F(16,13,2,4,2,m);
 F(9,11,1,8,1,m);addSwingDoor(0,9,14,1,2,false,'게이트 3 내문',true);
 F(15,11,1,8,1,m);addSwingDoor(0,15,14,1,2,false,'게이트 3 외문',true);
 room(49,6,16,8,m,BM0,1);F(49,8,2,4,2,m);addSwingDoor(0,50,9,1,2,false,'게이트 1 통로문',true);
 room(49,17,14,7,m,BM0,1);F(49,19,2,3,2,m);addSwingDoor(0,50,19,1,2,false,'게이트 2 문',true);
 F(4,23,13,12,1,m);F(5,24,11,10,3,m);
 addSwingDoor(0,16,27,1,2,false,'중정 연결문',true);
 room(4,34,15,21,m,BM0,2);
 F(4,43,15,1,1,m);F(11,34,1,21,1,m);
 addSwingDoor(0,18,37,1,2,false,'샤워실 동쪽 문',false);
 addSwingDoor(0,18,47,1,2,false,'탈의실 동쪽 문',false);
 addSwingDoor(0,8,34,2,1,true,'중정 남쪽 문',true);
 addSwingDoor(0,11,38,1,2,false,'샤워실 내부문',false);
 addSwingDoor(0,11,48,1,2,false,'탈의실 내부문',false);
 addSwingDoor(0,7,43,2,1,true,'사무실 1F 연결문',false);
 room(6,53,9,10,m,BM0,1);F(8,53,4,2,2,m);addSwingDoor(0,9,54,2,1,true,'게이트 0 철문',true);
 room(27,46,8,11,m,BM0,1);F(29,46,3,2,2,m);addSwingDoor(0,29,47,2,1,true,'게이트 5 문',true);
 room(49,22,10,23,m,BM0,1);F(49,26,2,3,2,m);F(49,36,2,3,2,m);
 room(47,43,16,9,m,BM0,1);F(47,45,3,3,2,m);F(53,43,2,2,2,m);
 addSwingDoor(0,53,43,2,1,true,'의무 텐트 문',true);
 F(17,22,32,1,1,m);F(22,22,4,1,2,m);F(35,22,5,1,2,m);F(45,22,3,1,2,m);
 F(30,23,1,24,1,m);F(30,27,1,4,2,m);F(30,38,1,4,2,m);
 // ===== 2F =====
 room(6,26,13,19,M2,BM1,2);
 F(12,27,1,17,1,M2);F(7,35,11,1,1,M2);
 addSwingDoor(1,12,30,1,2,false,'사무실 2F 북문',false);
 addSwingDoor(1,12,39,1,2,false,'사무실 2F 남문',false);
 addSwingDoor(1,8,35,2,1,true,'사무실 2F 복도문',false);
 for(let yy=28;yy<=42;yy+=4)M2[id(18,yy)]=9;
 addLink(0,1,15,38,15,39,'stair','사무실 서쪽 계단 1F↔2F');
 addLink(0,1,15,49,15,42,'stair','사무실 남쪽 계단 1F↔2F');
 room(35,21,15,9,M2,BM1,1);F(42,22,1,7,1,M2);
 addSwingDoor(1,42,24,1,2,false,'컨트롤룸 문',true);
 for(let xx=37;xx<=47;xx+=3){M2[id(xx,21)]=9;M2[id(xx,29)]=9}
 addLink(0,1,47,26,46,26,'stair','컨트롤룸 계단');
 room(19,42,8,6,M2,BM1,1);M2[id(22,42)]=9;M2[id(24,42)]=9;
 addLink(0,1,20,45,21,45,'stair','남쪽 발코니 계단');
 // ===== 3F =====
 room(5,26,14,25,M3,BM2,2);
 F(11,27,1,23,1,M3);F(6,34,12,1,1,M3);F(6,42,12,1,1,M3);
 addSwingDoor(2,11,29,1,2,false,'사무실 3F 금고방',true,'k_office','금고방');
 addSwingDoor(2,11,37,1,2,false,'사무실 3F 중앙방',false);
 addSwingDoor(2,11,45,1,2,false,'사무실 3F 남방',false);
 addSwingDoor(2,14,34,2,1,true,'3F 복도 북문',false);
 addSwingDoor(2,14,42,2,1,true,'3F 복도 남문',false);
 for(let yy=28;yy<=47;yy+=4)M3[id(18,yy)]=9;
 addLink(1,2,15,29,15,30,'stair','사무실 계단 2F↔3F');
 F(18,12,32,4,2,M3);F(18,22,32,4,2,M3);F(18,36,32,3,2,M3);
 F(20,12,4,30,2,M3);F(31,12,4,30,2,M3);F(43,12,4,30,2,M3);
 addSwingDoor(2,18,28,1,2,false,'3F 캣워크 출입문',true);
 addLink(1,2,37,24,38,24,'stair','컨트롤룸→캣워크 3F');
 // ===== B1 지하 (전 구역 완전 개통 · 막힘 없음) =====
 room(33,5,10,16,MB);room(22,10,14,10,MB);
 room(16,18,30,29,MB);
 // 북동 Cellars ↔ 북서 지하 ↔ 중앙 지하 넓은 통로 개통
 F(32,12,4,4,2,MB);F(35,17,5,4,2,MB);F(24,17,6,3,2,MB);
 // 중앙 지하 내부 방 & 통로
 F(25,22,8,14,1,MB);F(26,23,6,12,2,MB);F(25,27,1,3,2,MB);F(32,27,1,3,2,MB);F(28,22,2,1,2,MB);F(28,35,2,1,2,MB);
 F(36,20,1,20,1,MB);F(36,24,1,4,2,MB);F(36,34,1,4,2,MB);
 // 남서 Camera Bunker Door ↔ 중앙 지하 연결
 room(4,32,14,22,MB);F(15,35,4,3,2,MB);F(15,43,4,3,2,MB);
 F(10,36,1,14,1,MB);addSwingDoor(-1,10,42,1,2,false,'카메라 벙커 문',true);
 // 지하 연결 계단 5곳 (양쪽 층 모두 넓은 바닥 보장, 벽/프롭 충돌 없음)
 addLink(0,-1,25,14,25,15,'stair','북서 지하 계단');
 addLink(0,-1,38,14,38,15,'stair','Cellars 지하 계단');
 addLink(0,-1,20,38,20,39,'stair','서쪽 지하 계단');
 addLink(0,-1,42,39,42,40,'stair','동쪽 지하 계단');
 addLink(0,-1,8,48,8,47,'stair','사무실 지하 계단');
 // ===== 원작 고증 산업 프롭 (계단/문과 겹치지 않게 배치) =====
 const addP=(x,y,w,h,kind,z,opt)=>R.props.push({x,y,w,h,kind,z:z||0,...(opt||{})});
 addP(20,10,4,3,'silo',0,{tall:1});addP(31,10,4,3,'silo',0,{tall:1});addP(42,10,4,3,'silo',0,{tall:1});
 addP(22,25,4,4,'silo',0,{tall:1});addP(22,31,4,4,'silo',0,{tall:1});addP(22,39,4,4,'silo',0,{tall:1});
 addP(33,26,3,2,'forklift',0,{cover:1});addP(41,30,3,2,'forklift',0,{cover:1});
 addP(34,33,4,3,'machinery',0,{cover:1});addP(41,41,4,3,'silo',0,{tall:1});
 addP(36,17,4,2,'container',0,{tall:1,col:'#8e3028'});addP(44,24,2,5,'container',0,{tall:1,col:'#2c5478'});
 addP(53,25,2,4,'crate_stack',0,{cover:1});addP(53,34,2,4,'crate_stack',0,{cover:1});
 addP(7,26,4,2,'container',0,{tall:1,col:'#3e5838'});addP(11,30,3,2,'crate_stack',0,{cover:1});
 addP(50,46,4,3,'medtent',0,{tall:1});addP(57,46,2,3,'medbed',0,{cover:1});
 addP(6,36,2,3,'bench',0,{cover:1});addP(6,49,2,2,'crate_stack',0,{cover:1});
 addP(8,29,3,2,'desk',1,{cover:1});addP(8,39,3,2,'shelf',1,{cover:1});
 addP(7,29,3,2,'desk',2,{cover:1});addP(7,37,3,2,'desk',2,{cover:1});addP(7,46,3,2,'shelf',2,{cover:1});
 addP(18,28,3,3,'silo',-1,{tall:1});addP(18,33,3,3,'silo',-1,{tall:1});
 addP(28,25,2,2,'machinery',-1,{cover:1});addP(39,30,4,2,'pipe',-1,{cover:1});
 R.zones=[['Gate 3',6,14],['북부 탱크실',33,14],['Gate 1',57,9],['Gate 2',56,20],['Courtyard 중정',10,28],['사일로 홀',24,34],['중앙 작업장',39,34],['사무실 1F·샤워실',11,44],['Gate 0',10,58],['Gate 5',30,51],['Gate 4·의무텐트',55,47]];
 R.zones2=[['사무실 2F',12,35],['컨트롤룸 2F',42,25],['남쪽 발코니 2F',23,44]];
 R.zones3=[['사무실 3F · 금고방',12,35],['3F 철제 캣워크 (Rafters)',34,24]];
 R.zonesB1=[['Cellars (지하 창고)',38,10],['Smuggler Passage',37,18],['지하 탱크실',28,32],['Camera Bunker Door',10,43]];
 const spPool=[[58,9],[56,20],[18,14],[30,52],[10,29],[45,34]];
 const[sx,sy]=pick(spPool);
 R.spawn={x:(sx+.5)*T,y:(sy+.5)*T};
 // 원작 고증 + 게임적 최적 3개 탈출구 (PMC / 스캐브 분기)
 R.exts=R.scav?[
  {n:'Gate 3',px:5*T,py:14.5*T},
  {n:'Courtyard Gate',px:7.5*T,py:28.5*T},
  {n:'Gate 0',px:10*T,py:59.5*T}
 ]:[
  {n:'Gate 3',px:5*T,py:14.5*T},
  {n:'Gate 0',px:10*T,py:59.5*T},
  {n:'Med Tent Gate (Gate 4)',px:59*T,py:47*T}
 ];
 R.conts=[];
 const putC=(tx,ty,type,z)=>{const cf=CT[type],g=G(cf.gw,cf.gh,'cont');fill(g,LT[type],ri(cf.r[0],cf.r[1]));R.conts.push({x:(tx+.5)*T,y:(ty+.5)*T,z:z||0,type,name:cf.n,grid:g,searched:false,t:cf.t})};
 putC(8,31,'safe',2);putC(9,28,'file',2);putC(15,30,'jacket',2);putC(9,39,'weapon',2);putC(15,46,'jacket',2);
 putC(9,32,'jacket',1);putC(15,41,'duffle',1);putC(38,24,'weapon',1);putC(45,25,'pc',1);
 putC(20,17,'weapon',0);putC(45,17,'crate',0);putC(54,10,'weapon',0);putC(54,20,'crate',0);
 putC(35,30,'weapon',0);putC(46,35,'duffle',0);putC(55,30,'crate',0);
 putC(52,48,'med',0);putC(56,45,'med',0);putC(8,40,'jacket',0);putC(8,50,'weapon',0);putC(30,50,'duffle',0);
 putC(38,8,'weapon',-1);putC(29,30,'weapon',-1);putC(41,38,'med',-1);putC(8,38,'crate',-1);putC(22,43,'duffle',-1);
 R.var=new Uint8Array(W*H);for(let i=0;i<W*H;i++)R.var[i]=Math.random()*256|0;
 buildGeo(R);
}
function genGZ(){const S=2,W=70*S,H=92*S,m=new Uint8Array(W*H).fill(6);R.W=W;R.H=H;R.map=m;R.rooms=[];const id=(x,y)=>y*W+x;
 const M2=new Uint8Array(W*H),M3=new Uint8Array(W*H),MB=new Uint8Array(W*H);
 const BM0=new Uint8Array(W*H),BM1=new Uint8Array(W*H),BM2=new Uint8Array(W*H);
 R.map2=M2;R.map3=M3;R.mapB1=MB;R.layers={'-1':MB,0:m,1:M2,2:M3};R.bldMap={0:BM0,1:BM1,2:BM2};
 R.blds=[];R.links=[];R.stairs=[];R.stairM=new Uint8Array(W*H);R.props=[];R.doors=[];
 const geo={outer:null,roads:[],plazas:[[49*S,27*S,3.5*S]],parks:[[49,17,6.5],[49,25,8.5],[49,33,7.5],[53,27,5.5],[45,25,5.5],[47,13,4],[51,37,4.5]].map(([x,y,r])=>[x*S,y*S,r*S]),blds:[],cars:[],b1Props:[]};R.geo=geo;
 const inb=(x,y)=>x>0&&y>0&&x<W-1&&y<H-1;
 const F=(x,y,w,h,v,arr)=>{const a=arr||m;for(let yy=y;yy<y+h;yy++)for(let xx=x;xx<x+w;xx++)if(inb(xx,yy))a[id(xx,yy)]=v};
 const poly=(pts,v)=>{for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){let c=false;for(let i=0,j=pts.length-1;i<pts.length;j=i++){const[xi,yi]=pts[i],[xj,yj]=pts[j];if((yi>y+.5)!==(yj>y+.5)&&x+.5<(xj-xi)*(y+.5-yi)/(yj-yi)+xi)c=!c}if(c)m[id(x,y)]=v}};
 const disc=(cx,cy,r,v,arr)=>{const a=arr||m;for(let y=Math.floor(cy-r);y<=cy+r;y++)for(let x=Math.floor(cx-r);x<=cx+r;x++)if(inb(x,y)&&(x-cx)**2+(y-cy)**2<=r*r)a[id(x,y)]=v};
 const spl=(p,n)=>{const o=[];for(let i=0;i<p.length-1;i++){const a=p[Math.max(0,i-1)],b=p[i],c=p[i+1],d=p[Math.min(p.length-1,i+2)];for(let k=0;k<n;k++){const t=k/n,t2=t*t,t3=t2*t;o.push([0,1].map(q=>.5*(2*b[q]+(-a[q]+c[q])*t+(2*a[q]-5*b[q]+4*c[q]-d[q])*t2+(-a[q]+3*b[q]-3*c[q]+d[q])*t3)))}}o.push(p[p.length-1]);return o};
 const road=(p,w)=>{const pts=spl(p.map(([x,y])=>[x*S,y*S]),14);geo.roads.push({pts,w});for(const[x,y]of pts)disc(x,y,w/2,3)};
 // 1) 고정 외곽 실루엣 (Ground_Zero_Map.png 기준)
 const outerPts=[[16,10],[22,4],[34,2],[48,2],[56,5],[58,12],[60,18],[66,22],[66,34],[62,38],[63,45],[56,47],[53,54],[54,61],[59,68],[63,75],[60,86],[53,90],[42,90],[36,84],[28,83],[18,79],[14,70],[12,62],[4,58],[3,50],[3,18],[9,15]].map(([x,y])=>[x*S,y*S]);
 geo.outer=outerPts;poly(outerPts,0);
 // 2) 중앙 공원(동쪽 곡선 녹지)
 const park=new Set();for(const[cx,cy,r]of geo.parks)for(let y=cy-r;y<=cy+r;y++)for(let x=cx-r;x<=cx+r;x++)if((x-cx)**2+(y-cy)**2<=r*r)park.add(id(x,y));
 for(const k of park)if(m[k]===0&&Math.random()<.22)m[k]=5;
 // 3) 핵심 도로축 (북→남 메인 대로, 서쪽 Mira Ave, 동측 호, 남쪽 U자, 공원 산책로)
 road([[20,6],[30,6],[40,6],[50,7]],6);                                              // 북부 대로 (Emercom~Elemental~Scav)
 road([[36,6],[38,15],[37,26],[36,37],[37,48],[38,59],[42,69],[47,78],[52,84]],8);   // 중앙 S자 메인 대로
 road([[50,7],[56,12],[57,21],[56,31],[58,41],[62,43]],6);                           // 공원 동측 호 → Police Cordon V-Ex
 road([[36,39],[45,41],[53,42],[58,41]],6);                                          // 중앙 동서 연결로 (커피매니악 남단)
 road([[5,19],[5,32],[5,45],[5,53]],5);                                              // 서쪽 Mira Ave (저격수 구역)
 road([[11,18],[11,31],[11,44],[11,55],[16,60],[22,62]],5);                          // 서쪽 일방통행로
 for(let y=40;y<=106;y++)if(y%14<11)for(const x of[15,16])if(m[id(x,y)]===0||m[id(x,y)]===3)m[id(x,y)]=4; // Mira Ave 중앙분리대
 road([[11,34],[20,34],[29,35],[37,35]],5);                                          // Skyside-Fusion 사이 동서 도로
 road([[11,53],[19,55],[28,57],[37,57]],5);                                          // Fusion-주차장-Empire 사이 도로
 road([[22,62],[30,63],[38,61]],5);                                                  // 주차장 앞 도로
 road([[18,74],[26,77],[35,77],[45,78]],5);                                          // Capital Insight-Nakatani 남쪽 연결
 road([[38,59],[47,59],[54,64],[57,73],[56,82],[52,84]],5);                          // 남쪽 U자 외곽 도로 (가가린호텔~나카타니)
 road([[42,13],[47,18],[49,27],[49,35],[48,41]],3);                                  // 중앙 공원 남북 산책로
 road([[44,24],[49,27],[55,28]],3);                                                  // 중앙 공원 동서 산책로
 disc(49*S,27*S,3.5*S,3);                                                            // 중앙 공원 원형 광장(분수대)
 // 4) 고정 랜드마크 블루프린트 빌더 (랜덤 필러·무작위 split 폐기)
 let nextBid=1;
 const open=v=>v===0||v===3;
 const regBld=(name,bx,by,bw,bh,fl,cars,chms,parts,doorsSpec,fStyle)=>{
  const bid=nextBid++;
  const b={id:bid,name,x:bx,y:by,w:bw,h:bh,fl:fl||1,cars:!!cars,chms:chms||[],fade:0,targetFade:0,roofH:fl>=3?19:fl===2?14:10,fStyle:fStyle||(cars?'conc':'office')};
  geo.blds.push(b);R.blds.push(b);
  for(let y=by;y<by+bh;y++)for(let x=bx;x<bx+bw;x++)if(inb(x,y)){
   const edge=(x===bx||y===by||x===bx+bw-1||y===by+bh-1);
   m[id(x,y)]=edge?1:2;BM0[id(x,y)]=bid;
  }
  // 고정 내부 구획(parts: [[x,y,w,h,openSide]...]) 또는 격자 룸
  if(cars){
   R.rooms.push({x:bx+1,y:by+1,w:bw-2,h:bh-2,bid});
   for(let y=by+2;y<by+bh-3;y+=4)for(let x=bx+2;x<bx+bw-4;x+=5){
    if(x+3<bx+bw-1){F(x,y,3,2,4);geo.cars.push({x,y,w:3,h:2,kind:'car'})}
   }
  }else if(parts&&parts.length){
   for(const p of parts){
    const[rx,ry,rw,rh,op]=p;
    for(let y=ry;y<ry+rh;y++)for(let x=rx;x<rx+rw;x++)if(inb(x,y)){
     if(x===rx||y===ry||x===rx+rw-1||y===ry+rh-1)m[id(x,y)]=1;
     else m[id(x,y)]=2;
     BM0[id(x,y)]=bid;
    }
    R.rooms.push({x:rx+1,y:ry+1,w:Math.max(1,rw-2),h:Math.max(1,rh-2),bid});
    if(op){for(const[ox,oy,ow,oh]of op)F(ox,oy,ow,oh,2)}
   }
  }else{
   // 단순 규칙 구획(복도 + 양쪽 방)
   const midY=by+Math.floor(bh/2);
   if(bh>=10&&bw>=10){
    for(let x=bx+1;x<bx+bw-1;x++)m[id(x,midY)]=1;
    const gx=bx+Math.floor(bw/2);m[id(gx,midY)]=2;m[id(gx+1,midY)]=2;
    R.rooms.push({x:bx+1,y:by+1,w:bw-2,h:midY-by-1,bid});
    R.rooms.push({x:bx+1,y:midY+1,w:bw-2,h:by+bh-midY-2,bid});
   }else R.rooms.push({x:bx+1,y:by+1,w:Math.max(1,bw-2),h:Math.max(1,bh-2),bid});
  }
  // 사선 모서리 깎기
  for(const[c,s]of chms||[]){
   for(let j=0;j<s+2;j++)for(let i=0;i<s+2;i++){
    if(i+j>s+1)continue;
    const x=(c===0||c===3)?bx+i:bx+bw-1-i,y=(c===0||c===1)?by+j:by+bh-1-j;
    if(inb(x,y)){m[id(x,y)]=i+j<s?3:1;if(i+j<s)BM0[id(x,y)]=0}
   }
  }
  // 고정 출입구 + 개폐 가능한 스윙 문 자동 설치
  for(const[dx,dy,dw,dh]of doorsSpec||[]){
   F(dx,dy,dw,dh,2);
   if(!cars){
    const onTop=(dy===by),onBot=(dy+dh>=by+bh),onLft=(dx===bx),onRgt=(dx+dw>=bx+bw);
    const hz=onTop||onBot;
    if(hz||onLft||onRgt){
     const cx=(dx+dw/2)*T,cy=(dy+dh/2)*T;
     const steel=/테라그룹|엠파이어|캐피털|나카타니|타르뱅크/.test(name);
     R.doors.push({id:'d'+R.doors.length,name:name+' 문',s:'문',key:null,locked:false,open:false,anim:0,z:0,x:cx,y:cy,w:dw*T,h:dh*T,horiz:hz,steel});
    }
   }
  }
  return b;
 };
 const carveJoin=(x,y,w,h,bid)=>{for(let yy=y;yy<y+h;yy++)for(let xx=x;xx<x+w;xx++)if(inb(xx,yy)&&m[id(xx,yy)]!==6){m[id(xx,yy)]=2;if(bid)BM0[id(xx,yy)]=bid}};
 // 상층(2F/3F) 별관 빌더 — 1F와 다른 독립 윤곽 지원!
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
  const lid=R.links.length;
  R.links.push({id:lid,fromZ,toZ,x:bx,y:Math.min(by,ty),bx,by,tx,ty,kind:kind||'stair',label:label||''});
  if(fromZ===0&&toZ===1){R.stairs.push({x:bx,y:Math.min(by,ty),bx,by,tx,ty,fromZ,toZ})}
 };

 // --- 7대 랜드마크 고정 배치 (Base 70x92 × S=2, 건물별 바닥 재질 fStyle 지정) ---
 // [1] ELEMENTAL GLOBAL (북단: UnityCredit Bank + Emercom 텐트)
 regBld('엘리멘탈 글로벌',25*S,8*S,12*S,6*S,1,false,[[0,2*S],[1,2*S]],
  [[25*S,8*S,6*S,6*S,[[31*S-1,10*S,2,2]]],[31*S,8*S,6*S,6*S,[[31*S,10*S,2,2]]]],
  [[29*S,8*S,2,2],[33*S,8*S,2,2],[29*S,14*S-1,2,2],[34*S,14*S-1,2,2]],'marble');
 regBld('EMERCOM 텐트',19*S,8*S,5*S,4*S,1,false,[],[],[[21*S,8*S,2,2],[21*S,12*S-1,2,2]],'conc');

 // [2] SKYSIDE + ASAP 와이너리 (북서: L/U자 중정 복합 단지 + 2F 별관 + B1 계단)
 const bSky1=regBld('스카이사이드',14*S,15*S,18*S,8*S,2,false,[[1,3*S]],
  [[14*S,15*S,9*S,8*S,[[23*S-1,18*S,2,2]]],[23*S,15*S,9*S,8*S,[[23*S,18*S,2,2]]]],
  [[18*S,15*S,2,2],[26*S,15*S,2,2],[32*S-1,19*S,2,2],[20*S,23*S-1,2,2]],'office');
 const bSky2=regBld('ASAP 와이너리',14*S,22*S,10*S,10*S,2,false,[[3,2*S]],
  [[14*S,22*S,10*S,5*S,[[18*S,27*S-1,2,2]]],[14*S,27*S,10*S,5*S,[[18*S,27*S,2,2]]]],
  [[14*S,26*S,2,2],[24*S-1,25*S,2,2],[19*S,32*S-1,2,2]],'wood');
 carveJoin(17*S,22*S,4,4,bSky1.id);
 regBld('스카이사이드 서관',25*S,25*S,7*S,7*S,1,false,[],[],[[25*S,28*S,2,2],[32*S-1,28*S,2,2],[28*S,32*S-1,2,2]],'conc');
 // Skyside 2F 별관 (대로와 와이너리를 내려다보는 2F)
 addUpper(M2,BM1,bSky1.id,15*S,16*S,16*S,7*S);
 addUpper(M2,BM1,bSky2.id,15*S,22*S,8*S,9*S);
 carveJoin(17*S,22*S,4,3,0);F(17*S,22*S,4,3,2,M2);
 addLink(0,1,18*S,20*S,18*S,19*S,'stair','스카이사이드 2F');

 // [3] TERRAGROUP (동북~동중: 공원을 내려다보는 연구소 + 2F)
 const bTG=regBld('테라그룹',58*S,18*S,8*S,14*S,2,false,[[1,2*S]],
  [[58*S,18*S,8*S,7*S,[[61*S,25*S-1,2,2]]],[58*S,25*S,8*S,7*S,[[61*S,25*S,2,2]]]],
  [[58*S,21*S,2,2],[58*S,28*S,2,2],[61*S,32*S-1,2,2]],'lab');
 addUpper(M2,BM1,bTG.id,58*S+1,19*S,7*S-1,12*S);
 addLink(0,1,60*S,23*S,60*S,22*S,'stair','테라그룹 2F');

 // [공원 남단] 커피 매니악 (중앙 공원 허브 카페, 1F)
 regBld('커피 매니악',46*S,34*S,6*S,5*S,1,false,[],[],[[46*S,36*S,2,2],[52*S-1,36*S,2,2],[48*S,34*S,2,2],[48*S,39*S-1,2,2]],'wood');

 // [4] FUSION + 오아시스 + Oeille (서중: B1/1F/2F)
 const bFus=regBld('퓨전',14*S,37*S,12*S,14*S,2,false,[[0,2*S]],
  [[14*S,37*S,12*S,7*S,[[19*S,44*S-1,2,2]]],[14*S,44*S,12*S,7*S,[[19*S,44*S,2,2]]]],
  [[14*S,41*S,2,2],[20*S,37*S,2,2],[26*S-1,40*S,2,2],[20*S,51*S-1,2,2]],'office');
 const bOas=regBld('오아시스',26*S,37*S,8*S,9*S,2,false,[],[],[[26*S,40*S,2,2],[34*S-1,41*S,2,2],[30*S,37*S,2,2]],'conc');
 const bOei=regBld('Oeille',26*S,46*S,8*S,9*S,1,false,[],[],[[26*S,50*S,2,2],[34*S-1,50*S,2,2],[30*S,55*S-1,2,2]],'wood');
 carveJoin(25*S,40*S,3,3,bFus.id);carveJoin(29*S,45*S,3,3,bOas.id);
 // Fusion 2F 별관
 addUpper(M2,BM1,bFus.id,15*S,38*S,18*S,8*S);
 addLink(0,1,19*S,41*S,19*S,40*S,'stair','퓨전 2F');

 // [5] EMPIRE + 타르뱅크 + 가가린호텔 (동중남: B1/1F/2F)
 const bEmp=regBld('엠파이어',42*S,44*S,12*S,13*S,2,false,[[0,2*S],[1,2*S]],
  [[42*S,44*S,6*S,13*S,[[48*S-1,50*S,2,2]]],[48*S,44*S,6*S,13*S,[[48*S,50*S,2,2]]]],
  [[42*S,49*S,2,2],[47*S,44*S,2,2],[54*S-1,49*S,2,2],[47*S,57*S-1,2,2]],'office');
 regBld('타르뱅크',39*S,50*S,4*S,6*S,1,false,[],[],[[39*S,52*S,2,2],[43*S-1,52*S,2,2]],'marble');
 carveJoin(42*S,52*S,3,3,bEmp.id);
 const bGag=regBld('가가린 호텔',42*S,62*S,10*S,8*S,2,false,[[1,2*S]],
  [[42*S,62*S,10*S,4*S,[[46*S,66*S-1,2,2]]],[42*S,66*S,10*S,4*S,[[46*S,66*S,2,2]]]],
  [[42*S,65*S,2,2],[46*S,62*S,2,2],[52*S-1,66*S,2,2],[46*S,70*S-1,2,2]],'wood');
 // Empire & Gagarin 2F
 addUpper(M2,BM1,bEmp.id,43*S,45*S,10*S,11*S);
 addLink(0,1,46*S,48*S,46*S,47*S,'stair','엠파이어 2F');
 addUpper(M2,BM1,bGag.id,43*S,63*S,8*S,6*S);
 addLink(0,1,45*S,65*S,45*S,64*S,'stair','가가린 호텔 2F');

 // [6] 주차장 + CAPITAL INSIGHT (남서: 개방 주차장 + 유일한 3F 사선 랜드마크!)
 regBld('주차장',23*S,59*S,12*S,7*S,1,true,[],[],[[23*S,62*S,2,2],[35*S-1,62*S,2,2],[28*S,59*S,2,2],[28*S,66*S-1,2,2]],'conc');
 const bCap1=regBld('캐피털 인사이트',17*S,67*S,12*S,11*S,3,false,[[3,4*S]],
  [[17*S,67*S,12*S,6*S,[[22*S,73*S-1,2,2]]],[17*S,73*S,12*S,5*S,[[22*S,73*S,2,2]]]],
  [[22*S,67*S,2,2],[29*S-1,71*S,2,2],[24*S,78*S-1,2,2]],'marble');
 const bCap2=regBld('캐피털 동관',28*S,69*S,9*S,9*S,3,false,[[2,2*S]],
  [[28*S,69*S,9*S,9*S,[]]],
  [[28*S,73*S,2,2],[37*S-1,73*S,2,2],[32*S,69*S,2,2]],'office');
 carveJoin(28*S,72*S,3,3,bCap1.id);
 // Capital Insight 2F + 3F!
 addUpper(M2,BM1,bCap1.id,18*S,68*S,18*S,9*S);
 addLink(0,1,21*S,71*S,21*S,70*S,'stair','캐피털 2F');
 addUpper(M3,BM2,bCap1.id,21*S,69*S,13*S,7*S);
 addLink(1,2,25*S,72*S,25*S,71*S,'stair','캐피털 3F');

 // [7] NAKATANI (최남동단: 1F + Nakatani Basement Stairs 탈출구 인접)
 regBld('나카타니',41*S,79*S,13*S,9*S,1,false,[[0,2*S],[2,2*S]],
  [[41*S,79*S,7*S,9*S,[[48*S-1,83*S,2,2]]],[48*S,79*S,6*S,9*S,[[48*S,83*S,2,2]]]],
  [[46*S,79*S,2,2],[41*S,84*S,2,2],[54*S-1,83*S,2,2],[49*S,88*S-1,2,2]],'office');

 // 상층 창문(9) 자동 배치 (대로·공원 조망 사선 확보)
 addWindows(M2);addWindows(M3);
 // 거치 중화기 (엠파이어 2F 서쪽 창가 AGS-30 · 캐피털 인사이트 2F 북쪽 창가 NSV-12.7)
 R.mounts=[];
 {const addMount=(type,name,tx,ty,z,baseA,ammo,rpm)=>{
   const lay=R.layers[z];if(!lay)return;
   for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const xx=tx+dx,yy=ty+dy;if(inb(xx,yy)&&lay[id(xx,yy)]===1)lay[id(xx,yy)]=2}
   const wx=tx+Math.round(Math.cos(baseA)),wy=ty+Math.round(Math.sin(baseA));
   if(inb(wx,wy))lay[id(wx,wy)]=9;
   R.mounts.push({type,name,x:(tx+.5)*T,y:(ty+.5)*T,z,baseA,a:baseA,arc:.98,ammo,maxAmmo:ammo,rpm,cool:0});
  };
  addMount('ags','AGS-30 유탄발사기',87,95,1,PI,30,360);
  addMount('nsv','NSV 12.7mm 중기관총',45,137,1,-PI/2,100,560);
 }

 // 4-A) 2F/3F 내부 방 구획 + 1F/2F/3F 실내 스윙 문 설치 (진짜 타르코프 CQB 실내 구조)
 const addSwingDoor=(z,tx,ty,dw,dh,horiz,name,steel,key,sName)=>{
  const zz=z||0,M_=R.layers[zz];if(!M_)return;
  F(tx,ty,dw,dh,2,M_);
  R.doors.push({id:'d'+R.doors.length,name:name||'실내 문',s:sName||'문',key:key||null,locked:!!key,open:false,anim:0,z:zz,x:(tx+dw/2)*T,y:(ty+dh/2)*T,w:dw*T,h:dh*T,horiz:!!horiz,steel:!!steel});
 };
 // 2F/3F 내부 격벽 + 문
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
 // 1F 주요 실내 구획 스윙 문
 addSwingDoor(0,61,20,2,2,false,'유니티은행 잠긴 금고실',true,'k_vault','금고실');
 addSwingDoor(0,45,36,2,2,false,'스카이사이드 내부 문',false);
 addSwingDoor(0,36,53,2,2,true,'와이너리 저장고 문',false);
 addSwingDoor(0,122,49,2,2,true,'테라그룹 연구동 문',true);
 addSwingDoor(0,38,87,2,2,true,'퓨전 내부 문',false);
 addSwingDoor(0,95,100,2,2,false,'엠파이어 중앙 문',true);
 addSwingDoor(0,92,131,2,2,true,'가가린 호텔 로비 문',false);
 addSwingDoor(0,44,145,2,2,true,'캐피털 인사이트 로비 문',true);
 addSwingDoor(0,95,166,2,2,false,'나카타니 내부 문',true);

 // 4-B) 건물 내부 구조물·가구·엄폐물 & 공원 벤치·검문소 샌드백 (R.props)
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
 // [1] 엘리멘탈 글로벌(은행 카운터·책상) & Emercom 텐트(야전 침대·샌드백)
 addProp('counter',53,21,6,1,0,1,0);addProp('counter',64,21,6,1,0,1,0);addProp('desk',54,24,3,2,0,1,0);addProp('desk',66,24,3,2,0,1,0);
 addProp('medbed',40,18,2,3,0,0,0);addProp('medbed',44,18,2,3,0,0,0);addProp('sandbag',38,14,4,1,0,1,0);addProp('sandbag',98,13,4,1,0,1,0);
 // [2] 스카이사이드(오피스 책상·파티션) & ASAP 와이너리(와인 진열 선반·바 카운터)
 addProp('desk',31,34,3,2,0,1,0);addProp('desk',39,34,3,2,0,1,0);addProp('counter',49,33,5,1,0,1,0);addProp('shelf',56,33,2,5,0,1,1);
 addProp('shelf',31,47,2,5,0,1,1);addProp('shelf',39,47,2,5,0,1,1);addProp('counter',33,58,6,1,0,1,0);addProp('table',32,60,2,2,0,0,0);addProp('table',40,60,2,2,0,0,0);
 // 스카이사이드 2F 사무실 책상·선반
 addProp('desk',34,34,3,2,1,1,0);addProp('desk',44,35,3,2,1,1,0);addProp('shelf',54,35,2,4,1,1,1);addProp('desk',33,50,3,2,1,1,0);
 // [3] 테라그룹 1F/2F (연구실 콘솔·서버랙·실험대)
 addProp('lab',119,40,3,2,0,1,1);addProp('lab',126,40,3,2,0,1,1);addProp('counter',120,45,6,1,0,1,0);addProp('lab',120,54,3,2,0,1,1);addProp('desk',126,57,3,2,0,1,0);
 addProp('lab',120,42,3,2,1,1,1);addProp('lab',125,48,3,2,1,1,1);addProp('desk',121,55,3,2,1,1,0);
 // [커피 매니악] 카페 바 카운터 & 원목 테이블 + 중앙 공원 벤치
 addProp('counter',94,70,5,1,0,1,0);addProp('table',95,73,2,2,0,0,0);addProp('table',99,73,2,2,0,0,0);
 addProp('bench',94,48,3,1,0,0,0);addProp('bench',100,48,3,1,0,0,0);addProp('bench',94,60,3,1,0,0,0);addProp('bench',100,60,3,1,0,0,0);
 // [4] 퓨전(1F/2F 사무실) + 오아시스 + Oeille(매장 진열대)
 addProp('desk',32,78,3,2,0,1,0);addProp('desk',42,78,3,2,0,1,0);addProp('shelf',32,92,5,1,0,1,1);addProp('desk',42,92,3,2,0,1,0);
 addProp('counter',56,77,5,1,0,1,0);addProp('table',56,82,2,2,0,0,0);addProp('shelf',56,96,2,5,0,1,1);addProp('shelf',62,96,2,5,0,1,1);
 addProp('desk',34,79,3,2,1,1,0);addProp('desk',48,79,3,2,1,1,0);addProp('shelf',58,79,2,4,1,1,1);
 // [5] 엠파이어(1F/2F) + 타르뱅크(은행 창구) + 가가린 호텔(객실 침대·로비)
 addProp('counter',87,93,5,1,0,1,0);addProp('desk',100,93,3,2,0,1,0);addProp('shelf',88,104,2,5,0,1,1);addProp('desk',100,104,3,2,0,1,0);
 addProp('counter',80,103,4,1,0,1,0);
 addProp('bed',87,127,3,2,0,0,0);addProp('bed',96,127,3,2,0,0,0);addProp('counter',88,134,5,1,0,1,0);addProp('table',96,135,2,2,0,0,0);
 addProp('desk',89,93,3,2,1,1,0);addProp('sandbag',98,94,3,1,1,1,0);addProp('bed',89,129,3,2,1,0,0);addProp('bed',96,129,3,2,1,0,0);
 // [6] 캐피털 인사이트 (1F 로비 · 2F 사무실 · 3F 전망 엄폐물)
 addProp('counter',38,138,6,1,0,1,0);addProp('desk',40,148,3,2,0,1,0);addProp('desk',60,142,3,2,0,1,0);addProp('shelf',66,142,2,5,0,1,1);
 addProp('desk',40,140,3,2,1,1,0);addProp('desk',54,140,3,2,1,1,0);addProp('shelf',64,141,2,4,1,1,1);
 addProp('sandbag',46,141,4,1,2,1,0);addProp('crate_stack',58,141,3,2,2,1,1);addProp('desk',52,146,3,2,2,1,0);
 // [7] 나카타니 (1F 로비·사무실) & 경찰 저지선 샌드백
 addProp('counter',86,162,5,1,0,1,0);addProp('desk',100,162,3,2,0,1,0);addProp('shelf',86,169,4,1,0,1,1);
 addProp('sandbag',120,83,4,1,0,1,0);

 // 5) 지하 네트워크 (UNDERGROUND, z = -1, 동일 월드 좌표계 — 중앙 대로 하부)
 // 북단 유턴 진입 램프(로드롤러) → 중앙 남북 지하 주차장 메인 통로 → 서쪽 탱크로리 T분기 → Skyside/Fusion/Empire 3계단
 F(70,24,12,106,3,MB);                                           // 중앙 남북 지하 주차장 주통로 (x:70..81, y:24..129)
 F(66,22,16,8,3,MB);                                             // 북단 로드롤러 유턴 램프 구역
 F(44,72,28,10,3,MB);                                            // 서쪽 탱크로리 T-분기 (x:44..71, y:72..81)
 F(44,44,28,10,2,MB);                                            // Skyside 지하 연결 복도 (2 SKYSIDE)
 F(50,104,22,10,2,MB);                                           // Fusion 지하 연결 복도 (4 FUSION)
 F(80,100,16,10,2,MB);                                           // Empire 지하 연결 복도 (5 EMPIRE)
 // 지하 외벽 감싸기 (MB===0 중 바닥(2,3)에 인접한 칸을 1=벽으로)
 for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){
  const k=id(x,y);if(MB[k]!==0)continue;
  let adj=false;for(let dy=-1;dy<=1&&!adj;dy++)for(let dx=-1;dx<=1;dx++)if(MB[id(x+dx,y+dy)]===2||MB[id(x+dx,y+dy)]===3){adj=true;break}
  if(adj)MB[k]=1;
 }
 // 지하 콘크리트 기둥 & 로드롤러/탱크로리/버려진 차량 엄폐물 (MB=4)
 for(let y=34;y<=122;y+=10){MB[id(72,y)]=4;MB[id(79,y)]=4}
 F(73,26,4,3,4,MB);geo.b1Props.push({x:73,y:26,w:4,h:3,kind:'roller',name:'로드롤러'});
 F(48,75,8,3,4,MB);geo.b1Props.push({x:48,y:75,w:8,h:3,kind:'tanker',name:'탱크로리'});
 for(const[cx,cy,cw,ch]of[[75,44,2,3],[73,62,2,3],[77,86,2,3],[74,112,3,2],[58,76,3,2]]){F(cx,cy,cw,ch,4,MB);geo.b1Props.push({x:cx,y:cy,w:cw,h:ch,kind:'car'})}
 // B1 ↔ 1F 연결 4개소 (북쪽 램프 + Skyside + Fusion + Empire)
 const ensureFloor=(arr,x,y)=>{for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)if(inb(x+dx,y+dy)&&(arr[id(x+dx,y+dy)]===1||arr[id(x+dx,y+dy)]===4))arr[id(x+dx,y+dy)]=2};
 // 1) 북쪽 램프 (로드롤러)
 ensureFloor(m,74,24);ensureFloor(MB,74,24);addLink(-1,0,74,24,74,25,'ramp','지하 램프 (로드롤러)');
 // 2) 2 SKYSIDE 계단
 ensureFloor(m,46,48);ensureFloor(MB,46,48);addLink(-1,0,46,48,46,49,'stair','스카이사이드 지하');
 // 3) 4 FUSION 계단
 ensureFloor(m,52,108);ensureFloor(MB,52,108);addLink(-1,0,52,108,52,109,'stair','퓨전 지하');
 // 4) 5 EMPIRE 계단
 ensureFloor(m,92,104);ensureFloor(MB,92,104);addLink(-1,0,92,104,92,105,'stair','엠파이어 지하');
 // 지하(B1) 격벽 방화문(스윙 철문) & 지하 전술 엄폐물/구조물
 wallPart(MB,69,45,1,8,69,48,1,2,-1,false,'스카이사이드 지하 방화문',true);
 wallPart(MB,69,105,1,8,69,108,1,2,-1,false,'퓨전 지하 방화문',true);
 wallPart(MB,82,101,1,8,82,104,1,2,-1,false,'엠파이어 지하 방화문',true);
 addProp('sandbag',70,31,4,1,-1,1,0);addProp('crate_stack',78,30,3,2,-1,1,1);
 addProp('sandbag',64,73,1,4,-1,1,0);addProp('crate_stack',45,79,3,2,-1,1,1);
 addProp('desk',58,45,3,2,-1,1,0);addProp('crate_stack',86,101,3,2,-1,1,1);
 addProp('sandbag',73,96,4,1,-1,1,0);addProp('crate_stack',71,120,3,2,-1,1,1);

 // 6) 조경 나무 & 전략적 도로 엄폐물(차량·바리케이드)
 for(let n=0,t=0;n<110&&t<900;t++){const x=ri(4,W-5),y=ri(4,H-5);if(m[id(x,y)]===0&&[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]].every(([a,b])=>{const v=m[id(x+a,y+b)];return v===0||v===3})){m[id(x,y)]=5;n++}}
 const free=(x,y,w,h,pad)=>{for(let yy=y-pad;yy<y+h+pad;yy++)for(let xx=x-pad;xx<x+w+pad;xx++){if(!inb(xx,yy))return false;const v=m[id(xx,yy)];const inside=xx>=x&&xx<x+w&&yy>=y&&yy<y+h;if(inside?v!==3:!open(v))return false}return true};
 // 메인 대로 고정 패턴 차량 엄폐 + 시드 변주 차량/바리케이드
 for(const[cx,cy,cw,ch,kd]of[[74,36,2,3,'car'],[71,56,2,3,'car'],[75,78,2,3,'car'],[72,98,3,2,'car'],[78,120,2,3,'car'],[86,144,3,2,'car'],[112,82,3,2,'car'],[74,68,2,1,'barr'],[73,108,2,1,'barr'],[22,70,2,1,'barr']]){
  if(free(cx,cy,cw,ch,0)){F(cx,cy,cw,ch,4);geo.cars.push({x:cx,y:cy,w:cw,h:ch,kind:kd})}
 }
 for(let i=0;i<240;i++){const x=ri(6,W-8),y=ri(6,H-8),h=Math.random()<.5;const w2=h?3:2,h2=h?2:3;if(free(x,y,w2,h2,1)){F(x,y,w2,h2,4);geo.cars.push({x,y,w:w2,h:h2,kind:'car'})}}
 for(let i=0;i<220;i++){const x=ri(6,W-8),y=ri(6,H-8),h=Math.random()<.5;const w2=h?2:1,h2=h?1:2;if(free(x,y,w2,h2,1)){F(x,y,w2,h2,4);geo.cars.push({x,y,w:w2,h:h2,kind:'barr'})}}
 for(let x=0;x<W;x++){m[id(x,0)]=6;m[id(x,H-1)]=6}for(let y=0;y<H;y++){m[id(0,y)]=6;m[id(W-1,y)]=6}

 // 7) 6개 탈출구(레퍼런스 위치·조건 메타데이터) & 스폰
 const E=[
  {n:'Emercom 검문소',x:20*S,y:6*S,kind:'all',req:null},
  {n:'Scav 검문소',x:50*S,y:7*S,kind:'scav',req:null},
  {n:'Mira Ave (신호탄)',x:5*S,y:25*S,kind:'pmc',req:'flare'},
  {n:'Police Cordon V-Ex (₽5,000)',x:62*S,y:43*S,kind:'pmc',req:'cash',cost:5000},
  {n:'Tartowers 사무소 (코드)',x:13*S,y:53*S,kind:'all',req:'code'},
  {n:'Nakatani 지하 계단',x:54*S,y:85*S,kind:'all',req:null}
 ];
 for(const c of E){c.px=(c.x+.5)*T;c.py=(c.y+.5)*T;disc(c.x,c.y,3,3)}
 const SP=[[38,12],[11,30],[57,39],[44,72],[22,63],[28,6]].map(([x,y])=>({x:(x*S+.5)*T,y:(y*S+.5)*T}));for(const s of SP)disc(s.x/T|0,s.y/T|0,2,3);R.spawn=pick(SP);
 geo.cars=geo.cars.filter(c=>{const cx=c.x+c.w*.5,cy=c.y+c.h*.5;if(SP.some(s=>hyp(cx-s.x/T,cy-s.y/T)<4))return false;if(E.some(e=>hyp(cx-e.x,cy-e.y)<4.5))return false;if((R.links||[]).some(lk=>lk.fromZ<=0&&lk.toZ<=0&&hyp(cx-lk.bx,cy-lk.by)<3))return false;return true});
 R.exts=E.filter(e=>hyp(e.px-R.spawn.x,e.py-R.spawn.y)>46*T).sort(()=>Math.random()-.5).slice(0,3);
 if(!R.exts.some(e=>!e.req)){const safe=E.find(e=>!e.req&&!R.exts.includes(e));if(safe)R.exts[R.exts.length-1]=safe}
 if(!R.mp&&qSt('w1')&&qSt('w1').s==='a'&&!R.exts.some(e=>e.req==='cash')){const vx=E.find(e=>e.req==='cash');if(vx)R.exts.push(vx)}

 R.zones=[['1 엘리멘탈 글로벌',31,11],['2 스카이사이드',22,19],['ASAP 와이너리',19,27],['3 테라그룹',62,24],['중앙 공원',49,26],['커피 매니악',49,36],['4 퓨전',20,44],['오아시스',30,41],['Oeille',30,50],['5 엠파이어',48,50],['타르뱅크',41,53],['주차장',29,62],['가가린 호텔',47,66],['6 캐피털 인사이트',26,73],['7 나카타니',48,84],['Mira Ave',5,24],['지뢰 지대',8,55]].map(([n,x,y])=>[n,x*S,y*S]);
 R.zonesB1=[['로드롤러 (북쪽 램프)',74,27],['2 스카이사이드 계단',48,48],['탱크로리',54,77],['중앙 지하 주차장',76,74],['5 엠파이어 계단',90,104],['4 퓨전 계단',54,108]].map(([n,x,y])=>[n,x,y]);
 R.sniperZones=[{x:3*S,y:17*S,w:4*S,h:22*S,name:'Mira Ave 저격 구역'},{x:57*S,y:73*S,w:6*S,h:8*S,name:'Nakatani 저격 구역'}];
 R.mineZone={x:5*S,y:51*S,w:6*S,h:7*S};{let q=1234567;const rr=()=>(q=(q*1103515245+12345)>>>0)/4294967296;R.mines=[];for(let i=0;i<22;i++){const tx=R.mineZone.x+1+rr()*(R.mineZone.w-2),ty=R.mineZone.y+1+rr()*(R.mineZone.h-2);if(m[id(tx|0,ty|0)]!==6&&m[id(tx|0,ty|0)]!==1)R.mines.push({x:tx*T,y:ty*T,on:true})}}
 // 8) 전면 개편된 랜드마크 테마 루팅 포인트 (1F + 2F + 3F + B1)
 R.conts=[];const used=new Set();
 const hasProp=(tx,ty,zz)=>R.props.some(p=>(p.z||0)===zz&&tx>=p.x&&tx<p.x+p.w&&ty>=p.y&&ty<p.y+p.h);
 const addC=(tx,ty,type,z,tag,bonus)=>{
  const zz=z||0,kz=zz+','+tx+','+ty;if(used.has(kz)||hasProp(tx,ty,zz))return;
  const M_=R.layers[zz];if(!M_||!inb(tx,ty))return;
  const v=M_[id(tx,ty)];
  if(zz===0?(v!==2&&v!==0&&v!==3):zz<0?(v!==2&&v!==3):(v!==2))return;
  used.add(kz);
  const ct=CT[type],g=G(ct.gw,ct.gh,'cont');
  fill(g,LT[type],ri(ct.r[0],ct.r[1])+1+(bonus||0)+(zz?1:0)+(R.night?1:0));
  R.conts.push({x:(tx+.5)*T,y:(ty+.5)*T,z:zz,type,name:(tag?tag+' ':'')+ct.n,grid:g,searched:false,t:ct.t});
 };
 // 랜드마크별 고정 테마 루팅 포인트 [tx, ty, type, z, label, bonus]
 const LOOT_SPOTS=[
  // [1] Emercom 텐트 (의무·군용) & 엘리멘탈 글로벌 / UnityCredit Bank (금고·서류·PC)
  [41,21,'med',0,'EMERCOM',1],[45,21,'med',0,'EMERCOM',1],[43,17,'weapon',0,'검문소',0],[39,21,'duffle',0,'EMERCOM',0],
  [52,19,'safe',0,'유니티은행',1],[69,19,'safe',0,'유니티은행',1],[58,24,'file',0,'은행',0],[63,24,'pc',0,'은행',0],[55,19,'file',0,'은행',0],
  // [2] 스카이사이드 & ASAP 와이너리 (1F/2F)
  [30,32,'pc',0,'스카이사이드',0],[42,32,'file',0,'스카이사이드',0],[52,37,'jacket',0,'스카이사이드',0],[58,39,'pc',0,'스카이사이드',0],
  [30,52,'duffle',0,'와이너리',1],[43,52,'crate',0,'와이너리',1],[36,56,'jacket',0,'와이너리',0],[43,61,'duffle',0,'와이너리',0],[55,54,'crate',0,'서관',0],
  [33,38,'weapon',1,'스카이사이드 2F',1],[46,38,'safe',1,'스카이사이드 2F',1],[56,38,'pc',1,'스카이사이드 2F',0],[32,56,'file',1,'와이너리 2F',0],
  // [3] 테라그룹 연구소 (1F/2F — PC·의료·금고·고가치)
  [118,38,'pc',0,'테라그룹',1],[128,38,'med',0,'테라그룹',1],[118,52,'file',0,'테라그룹',0],[128,60,'pc',0,'테라그룹',0],
  [119,46,'safe',1,'테라그룹 2F',2],[127,44,'pc',1,'테라그룹 2F',1],[127,54,'med',1,'테라그룹 2F',1],[119,58,'weapon',1,'테라그룹 2F',1],
  // [공원 & 커피 매니악]
  [93,71,'duffle',0,'커피매니악',1],[101,71,'jacket',0,'커피매니악',0],[97,75,'med',0,'커피매니악',0],[97,50,'duffle',0,'공원',0],[103,58,'duffle',0,'공원',0],
  // [4] 퓨전 + 오아시스 + Oeille (1F/2F)
  [30,76,'pc',0,'퓨전',0],[45,76,'file',0,'퓨전',0],[30,96,'file',0,'퓨전',0],[45,96,'pc',0,'퓨전',0],
  [54,79,'duffle',0,'오아시스',0],[64,79,'jacket',0,'오아시스',0],[54,102,'crate',0,'Oeille',0],[64,102,'duffle',0,'Oeille',0],
  [33,83,'safe',1,'퓨전 2F',1],[46,83,'weapon',1,'퓨전 2F',1],[60,83,'pc',1,'퓨전 2F',0],
  // [5] 엠파이어 + 타르뱅크 + 가가린 호텔 (1F/2F)
  [80,101,'safe',0,'타르뱅크',1],[83,108,'safe',0,'타르뱅크',1],[81,108,'file',0,'타르뱅크',0],
  [86,90,'pc',0,'엠파이어',0],[103,90,'file',0,'엠파이어',0],[86,110,'med',0,'엠파이어',0],[103,110,'crate',0,'엠파이어',0],
  [88,97,'weapon',1,'엠파이어 2F',2],[101,97,'safe',1,'엠파이어 2F',1],[98,108,'pc',1,'엠파이어 2F',0],
  [86,126,'duffle',0,'호텔',0],[100,126,'jacket',0,'호텔',0],[86,136,'duffle',0,'호텔',0],
  [88,133,'safe',1,'호텔 2F',1],[99,133,'jacket',1,'호텔 2F',0],
  // [6] 주차장 + 캐피털 인사이트 (1F/2F/3F 최고가치)
  [48,121,'crate',0,'주차장',0],[66,121,'duffle',0,'주차장',0],[58,128,'crate',0,'주차장',0],
  [36,136,'pc',0,'캐피털',0],[52,136,'file',0,'캐피털',0],[38,152,'med',0,'캐피털',0],[68,149,'pc',0,'캐피털',0],
  [38,144,'weapon',1,'캐피털 2F',1],[56,146,'pc',1,'캐피털 2F',0],[66,146,'file',1,'캐피털 2F',0],
  [45,143,'weapon',2,'캐피털 3F',2],[55,143,'safe',2,'캐피털 3F',2],[62,147,'weapon',2,'캐피털 3F',1],
  // [7] 나카타니 (1F)
  [84,160,'pc',0,'나카타니',0],[104,160,'file',0,'나카타니',0],[84,172,'med',0,'나카타니',0],[104,172,'crate',0,'나카타니',0],
  // [B1 지하 네트워크] 로드롤러 · 탱크로리 · 지하 주차장 · 연결 복도
  [70,27,'weapon',-1,'로드롤러 B1',1],[78,27,'crate',-1,'로드롤러 B1',1],
  [46,74,'weapon',-1,'탱크로리 B1',2],[56,74,'safe',-1,'탱크로리 B1',1],[62,79,'med',-1,'탱크로리 B1',1],
  [71,50,'crate',-1,'지하',0],[80,68,'duffle',-1,'지하',1],[71,94,'weapon',-1,'지하',1],[80,118,'crate',-1,'지하',1],[56,47,'duffle',-1,'스카이사이드 B1',0],[86,103,'duffle',-1,'엠파이어 B1',0]
 ];
 for(const[lx_,ly_,tp,lz,tag,bon]of LOOT_SPOTS)addC(lx_,ly_,tp,lz,tag,bon);
 // 히든 스태쉬 6개소 (Ground_Zero_Map.png 범례 반영: 공원 수풀 · 미라 거리 · 주차장 외곽 · 나카타니 화단 · 지하 탱크로리)
 for(const[sx_,sy_,sz_,stag]of[[92,32,0,'공원 북쪽'],[108,52,0,'공원 동쪽'],[14,38,0,'미라 배수로'],[44,128,0,'주차장 수풀'],[112,174,0,'나카타니'],[45,73,-1,'지하 탱크로리']])addC(sx_,sy_,'stash',sz_,stag,1);
 // 사전 배치 전사자 시체 3구 (Emercom 야전 텐트 · 테라그룹 2F 연구실 · B1 탱크로리)
 for(const[bx_,by_,bz_,bnm,bcol]of[[42,20,0,'EMERCOM 전사자','#4a5a3a'],[124,44,1,'테라그룹 연구원 시체','#4a5236'],[52,74,-1,'지하 스캐브 시체','#3a4f7a']]){
  const g=G(7,8,'cont');fill(g,LT.body,ri(2,4));fill(g,bz_?LT.safe:LT.med,1);
  R.conts.push({x:(bx_+.5)*T,y:(by_+.5)*T,z:bz_,type:'body',name:bnm,grid:g,searched:false,t:1.5,face:rnd(0,6.28),spr:lookOf({body:bcol,glove:'#1e1f1a'},null,null,null,null,1)});
 }
 // 시드 기반 보너스 바닥 전리품(실내 빈 바닥, 구조물 겹침 방지)
 for(let i=0;i<26;i++){const r=pick(R.rooms);const x=r.x+ri(0,r.w-1),y=r.y+ri(0,r.h-1);if(m[id(x,y)]===2&&!used.has('0,'+x+','+y)&&!hasProp(x,y,0)){used.add('0,'+x+','+y);const g=G(8,8,'cont');fill(g,Math.random()<.5?LT.crate:LT.duffle,1);R.conts.push({x:(x+rnd(.2,.8))*T,y:(y+rnd(.2,.8))*T,z:0,type:'pile',name:'바닥',grid:g,searched:true,t:0})}}
 // 랜드마크 시그니처 보너스 드랍 (ASAP 와이너리 · 커피 매니악 · 테라그룹 2F 연구실)
 for(const[sx_,sy_,sz_,sk_,snm]of[[36,54,0,'wine_asap','ASAP 와인 선반'],[97,73,0,'coffee_maniac','커피 매니악 카운터'],[121,45,1,'tg_hdd','테라그룹 연구실 서버']]){
  if(!hasProp(sx_,sy_,sz_)){const g=G(6,6,'cont');fill(g,[[sk_,1]],1);R.conts.push({x:(sx_+.5)*T,y:(sy_+.5)*T,z:sz_,type:'pile',name:snm,grid:g,searched:true,t:0})}
 }
 // 기존 잠긴 특수실 3곳 추가 (기존 일반 스윙 문 유지하면서 추가)
 const prevDoors=R.doors.slice();
 placeDoors(m,W,H,used);
 R.doors=[...prevDoors,...R.doors];
 R.var=new Uint8Array(W*H);for(let i=0;i<W*H;i++)R.var[i]=Math.random()*256|0}
function buildWorld(){
 const W=R.W,H=R.H,M=R.map,id=(x,y)=>y*W+x;
 R.hmap=new Uint8Array(W*H);R.carT=new Uint8Array(W*H);R.diagW=new Uint8Array(W*H);R.diags=[];R.outerRoof=null;
 if(!R.map2)R.map2=new Uint8Array(W*H);
 if(!R.layers)R.layers={0:M,1:R.map2};
 if(!R.links)R.links=[];
 if(!R.stairs)R.stairs=[];
 if(!R.stairM)R.stairM=new Uint8Array(W*H);
 R.bg2=null;R.bg3=null;R.bgB1=null;
 for(let i=0;i<W*H;i++){const v=M[i];R.hmap[i]=v===6?22:v===1?11:v===7?10:v===4?6:0}
 if(R.geo){
  for(const b of R.geo.blds){
   const wh=b.roofH||(b.fl>=3?19:b.fl===2?14:10);b.roofH=wh;
   for(let y=b.y;y<b.y+b.h;y++)for(let x=b.x;x<b.x+b.w;x++){
    if(x<=0||y<=0||x>=W-1||y>=H-1)continue;
    const k=id(x,y);if(M[k]===1){const edge=(x===b.x||y===b.y||x===b.x+b.w-1||y===b.y+b.h-1);R.hmap[k]=Math.max(R.hmap[k],edge?wh:10)}
   }
   for(const[c,s]of b.chms||[]){
    for(let j=0;j<s+2;j++)for(let i=0;i<s+2;i++){
     if(i+j<s||i+j>s+1||(i+j===s+1&&(i===0||j===0)))continue;
     const tx=(c===0||c===3)?b.x+i:b.x+b.w-1-i,ty=(c===0||c===1)?b.y+j:b.y+b.h-1-j;
     if(tx>0&&ty>0&&tx<W-1&&ty<H-1&&M[id(tx,ty)]===1)R.diagW[id(tx,ty)]=1;
    }
    const vx=i=>((c===0||c===3)?b.x+i:b.x+b.w-i)*TS,vy=j=>((c===0||c===1)?b.y+j:b.y+b.h-j)*TS;
    const pts=[[vx(0),vy(s+1)],[vx(0),vy(s)],[vx(s),vy(0)],[vx(s+1),vy(0)],[vx(s+1),vy(1)],[vx(1),vy(s+1)]];
    const tri=[[vx(1),vy(s+1)],[vx(s+1),vy(1)],[vx(s+1),vy(s+1)]];
    const face=(c===0||c===1)?[[pts[4],pts[5]]]:[[pts[1],pts[2]],[pts[2],pts[3]]];
    const by=(c===0||c===1)?b.y+Math.floor(s/2):b.y+b.h-1;
    R.diags.push({pts,tri,face,wh,by,c});
   }
  }
  const COLS=['#7c352c','#3c5238','#384a64','#7a6e54','#565a5e','#8a6c2c'];
  R.geo.cars.forEach((c,idx)=>{c.col=COLS[idx%COLS.length];c.by=c.y+c.h-1;for(let y=c.y;y<c.y+c.h;y++)for(let x=c.x;x<c.x+c.w;x++)if(x>=0&&y>=0&&x<W&&y<H)R.carT[id(x,y)]=1});
 }
 const CH=512;
 const bStyleById={};if(R.blds)for(const b of R.blds)bStyleById[b.id]=b.fStyle||'office';
 const traceOuter=(ctx,dx,dy)=>{ctx.beginPath();R.geo.outer.forEach(([x,y],i)=>{const px=(x+.5)*TS+dx,py=(y+.5)*TS+dy;i?ctx.lineTo(px,py):ctx.moveTo(px,py)});ctx.closePath()};
 // 512×512 지연 청크 캐시 (모바일 2048px+ 텍스처 탈락·검은 배경 원천 차단 + VRAM 85% 절감)
 let shScr=null,shG=null;
 const ensureSh=()=>{if(!shScr){shScr=mkC(CH,CH);shG=shScr.getContext('2d')}return shScr};
 const bakeBgChunk=(cx,cy)=>{
  const ox_=cx*CH,oy_=cy*CH,cw=Math.min(CH,W*TS-ox_),ch=Math.min(CH,H*TS-oy_);
  const cc=mkC(cw,ch),g=cc.getContext('2d');g.imageSmoothingEnabled=false;
  const tx0=Math.max(0,Math.floor(ox_/TS)-2),tx1=Math.min(W-1,Math.ceil((ox_+cw)/TS)+1);
  const ty0=Math.max(0,Math.floor(oy_/TS)-2),ty1=Math.min(H-1,Math.ceil((oy_+ch)/TS)+1);
  const inCh=(x,y,w,h)=>x+w>=ox_-8&&x<=ox_+cw+8&&y+h>=oy_-8&&y<=oy_+ch+8;
  g.save();g.translate(-ox_,-oy_);
  if(R.geo){
   g.fillStyle='#1c1e18';g.fillRect(ox_,oy_,cw,ch);
   const gp=g.createPattern(TX.grass[0],'repeat'),rp=g.createPattern(TX.road[0],'repeat'),fp=g.createPattern(TX.floor[0],'repeat');
   if(R.geo.outer){
    g.save();traceOuter(g,0,0);
    g.fillStyle=gp||'#3a4a28';g.fill();g.clip();
    for(const[px_,py_,r]of R.geo.parks){if(!inCh((px_-r)*TS,(py_-r)*TS,r*2*TS,r*2*TS))continue;g.fillStyle='rgba(26,42,16,.38)';g.beginPath();g.arc((px_+.5)*TS,(py_+.5)*TS,r*TS,0,PI*2);g.fill()}
    if(R.blds)for(const b of R.blds){
     if(b.cars)continue;
     const pad=14,sx=b.x*TS-pad,sy=b.y*TS-pad,sw=b.w*TS+pad*2,sh=b.h*TS+pad*2;
     if(!inCh(sx,sy,sw,sh))continue;
     g.fillStyle='#3c3c36';g.fillRect(sx,sy+2,sw,sh);
     g.fillStyle='#6c6b62';g.fillRect(sx,sy,sw,sh);
     g.fillStyle='#5c5b53';g.fillRect(sx+2,sy+2,sw-4,sh-4);
     g.strokeStyle='rgba(36,36,32,.32)';g.lineWidth=1;
     for(let xx=Math.max(sx+16,Math.floor(ox_/16)*16);xx<Math.min(sx+sw,ox_+cw+16);xx+=16){g.beginPath();g.moveTo(xx,sy);g.lineTo(xx,sy+sh);g.stroke()}
     for(let yy=Math.max(sy+16,Math.floor(oy_/16)*16);yy<Math.min(sy+sh,oy_+ch+16);yy+=16){g.beginPath();g.moveTo(sx,yy);g.lineTo(sx+sw,yy);g.stroke()}
    }
    g.lineCap='round';g.lineJoin='round';
    const traceRd=rd=>{g.beginPath();rd.pts.forEach(([x,y],i)=>{const px=(x+.5)*TS,py=(y+.5)*TS;i?g.lineTo(px,py):g.moveTo(px,py)})};
    for(const rd of R.geo.roads)if(rd.w<4){traceRd(rd);g.strokeStyle='#4e4736';g.lineWidth=rd.w*TS+3;g.stroke()}
    for(const rd of R.geo.roads)if(rd.w<4){traceRd(rd);g.strokeStyle='#6e644c';g.lineWidth=rd.w*TS;g.stroke()}
    for(const rd of R.geo.roads)if(rd.w>=4){traceRd(rd);g.strokeStyle='#5a5950';g.lineWidth=rd.w*TS+4;g.stroke()}
    for(const[px_,py_,r]of R.geo.plazas){
     if(!inCh((px_-r)*TS,(py_-r)*TS,r*2*TS,r*2*TS))continue;
     g.fillStyle='#3c3c34';g.beginPath();g.arc((px_+.5)*TS,(py_+.5)*TS+2,r*TS+3,0,PI*2);g.fill();
     g.fillStyle='#6c6b60';g.beginPath();g.arc((px_+.5)*TS,(py_+.5)*TS,r*TS+2,0,PI*2);g.fill();
    }
    for(const rd of R.geo.roads)if(rd.w>=4){traceRd(rd);g.strokeStyle=rp||'#3e3e38';g.lineWidth=rd.w*TS;g.stroke()}
    for(const[px_,py_,r]of R.geo.plazas){
     if(!inCh((px_-r)*TS,(py_-r)*TS,r*2*TS,r*2*TS))continue;
     g.fillStyle=rp||'#44443e';g.beginPath();g.arc((px_+.5)*TS,(py_+.5)*TS,r*TS,0,PI*2);g.fill();
     g.fillStyle='#5c645a';g.beginPath();g.arc((px_+.5)*TS,(py_+.5)*TS,14,0,PI*2);g.fill();
     g.fillStyle='#2a4a58';g.beginPath();g.arc((px_+.5)*TS,(py_+.5)*TS,10,0,PI*2);g.fill();
     g.fillStyle='#4a7888';g.beginPath();g.arc((px_+.5)*TS-2,(py_+.5)*TS-2,4,0,PI*2);g.fill();
    }
    g.setLineDash([8,8]);g.strokeStyle='rgba(175,165,112,.45)';g.lineWidth=1.5;
    for(const rd of R.geo.roads)if(rd.w>=6){traceRd(rd);g.stroke()}
    g.setLineDash([]);
    const crosswalk=(x,y,horiz,len)=>{
     if(!inCh(x-len-12,y-len-12,(len+12)*2,(len+12)*2))return;
     g.fillStyle='rgba(218,214,196,.48)';
     for(let i=-len;i<=len;i+=6){if(horiz)g.fillRect(x+i,y-8,3,16);else g.fillRect(x-8,y+i,16,3)}
    };
    for(const[x,y,hz,ln]of[[74*TS,18*TS,1,24],[73*TS,69*TS,1,26],[73*TS,82*TS,1,26],[75*TS,115*TS,1,26],[82*TS,146*TS,1,24],[114*TS,82*TS,0,22],[22*TS,68*TS,0,18],[22*TS,106*TS,0,18],[58*TS,124*TS,1,20]])crosswalk(x,y,hz,ln);
    for(let i=0;i<36;i++){
     const mx=(20+((i*37)%104))*TS,my=(16+((i*53)%152))*TS;
     if(!inCh(mx-6,my-6,12,12)||M[id(mx/TS|0,my/TS|0)]!==3)continue;
     g.fillStyle='#2a2c2a';g.beginPath();g.arc(mx,my,4,0,PI*2);g.fill();
     g.strokeStyle='#4c4e48';g.lineWidth=1;g.stroke();
    }
    for(const[lx_,ly_]of[[68*TS,28*TS],[80*TS,44*TS],[68*TS,60*TS],[80*TS,78*TS],[68*TS,96*TS],[80*TS,114*TS],[88*TS,138*TS],[98*TS,38*TS],[98*TS,54*TS],[98*TS,68*TS]]){
     if(!inCh(lx_-52,ly_-52,104,104))continue;
     g.fillStyle='#26282a';g.fillRect(lx_-2,ly_-2,4,4);g.fillStyle='#5c6268';g.fillRect(lx_-1,ly_-1,2,2);
     if(R.night){const lg=g.createRadialGradient(lx_,ly_,2,lx_,ly_,48);lg.addColorStop(0,'rgba(255,214,130,.28)');lg.addColorStop(1,'rgba(255,214,130,0)');g.fillStyle=lg;g.beginPath();g.arc(lx_,ly_,48,0,PI*2);g.fill()}
    }
    g.fillStyle='rgba(205,200,175,.34)';
    for(const[ax,ay,dn]of[[74*TS,32*TS,1],[73*TS,90*TS,1],[22*TS,48*TS,1],[22*TS,88*TS,1]]){
     if(!inCh(ax-8,ay-10,16,20))continue;
     g.fillRect(ax-1,ay-8,2,14);g.fillRect(ax-3,dn?ay+2:ay-6,6,2);g.fillRect(ax-2,dn?ay+4:ay-8,4,2);
    }
    if(inCh(56*TS,124*TS,64,64)){g.fillStyle='rgba(220,218,200,.38)';g.font='bold 14px monospace';g.textAlign='center';g.fillText('P',58*TS,126*TS)}
    if(inCh(41*TS,14*TS,24,16)){g.fillStyle='rgba(215,212,200,.35)';g.fillRect(41*TS,14*TS,22,12);g.fillStyle='rgba(195,50,42,.65)';g.fillRect(41*TS+9,14*TS+2,4,8);g.fillRect(41*TS+7,14*TS+4,8,4)}
    const hazardBar=(hx,hy,hw,hh)=>{if(!inCh(hx,hy,hw,hh))return;g.fillStyle='#24221c';g.fillRect(hx,hy,hw,hh);g.fillStyle='#d8a832';for(let i=0;i<hw;i+=8)g.fillRect(hx+i,hy,4,hh)};
    hazardBar(72*TS,23*TS,4*TS,4);hazardBar(120*TS,85*TS,4*TS,4);
    for(const cc_ of R.geo.cars){
     if(cc_.kind!=='car'||!inCh(cc_.x*TS-8,cc_.y*TS-8,cc_.w*TS+16,cc_.h*TS+16))continue;
     g.fillStyle='rgba(14,16,18,.32)';g.beginPath();g.ellipse((cc_.x+cc_.w*.5)*TS,(cc_.y+cc_.h*.5)*TS+4,cc_.w*6,cc_.h*4,0,0,PI*2);g.fill();
    }
    for(const[fx_,fy_]of[[92*TS,44*TS],[104*TS,44*TS],[92*TS,62*TS],[104*TS,62*TS]]){
     if(!inCh(fx_-12,fy_-8,24,16))continue;
     g.fillStyle='#4a3c28';g.fillRect(fx_-10,fy_-5,20,10);g.fillStyle='#2f4d24';g.fillRect(fx_-8,fy_-3,16,6);
     g.fillStyle='#c85a4a';g.fillRect(fx_-5,fy_-2,2,2);g.fillStyle='#e0c450';g.fillRect(fx_+2,fy_,2,2);g.fillStyle='#8cb4e0';g.fillRect(fx_+5,fy_-2,2,2);
    }
    for(const[bx_,by_]of[[25*TS,11*TS],[53*TS,11*TS],[118*TS,87*TS]]){
     if(!inCh(bx_,by_,20,16))continue;
     g.fillStyle='rgba(0,0,0,.28)';g.fillRect(bx_+2,by_+3,14,10);g.fillStyle='#4a5244';g.fillRect(bx_,by_,14,10);g.fillStyle='#687260';g.fillRect(bx_+1,by_+1,12,8);g.fillStyle='#2a404e';g.fillRect(bx_+2,by_+7,10,2);
    }
    for(const[sx_,sy_]of[[67*TS,50*TS],[81*TS,94*TS]]){
     if(!inCh(sx_,sy_,14,28))continue;
     g.fillStyle='rgba(0,0,0,.26)';g.fillRect(sx_+2,sy_+2,8,22);g.fillStyle='#3c4a56';g.fillRect(sx_,sy_,8,22);g.fillStyle='#6e889c';g.fillRect(sx_+1,sy_+1,6,20);g.fillStyle='#d8a832';g.fillRect(sx_+2,sy_+2,4,2);
    }
    for(const[dx_,dy_]of[[27*TS,48*TS],[66*TS,98*TS],[114*TS,54*TS],[83*TS,132*TS],[40*TS,156*TS]]){
     if(!inCh(dx_,dy_,14,12))continue;
     g.fillStyle='rgba(0,0,0,.26)';g.fillRect(dx_+1,dy_+2,10,7);g.fillStyle='#2e4c36';g.fillRect(dx_,dy_,10,7);g.fillStyle='#1f2420';g.fillRect(dx_+1,dy_+1,8,2);g.fillStyle='#486e52';g.fillRect(dx_+1,dy_+4,8,2);
    }
    if(inCh(46*TS,118*TS,24*TS,16*TS)){g.strokeStyle='rgba(218,216,200,.42)';g.lineWidth=1.5;for(let x=48;x<=66;x+=5){g.beginPath();g.moveTo(x*TS,120*TS);g.lineTo(x*TS,130*TS);g.stroke()}}
    if(R.sniperZones)for(const sz of R.sniperZones){
     if(!inCh(sz.x*TS,sz.y*TS,sz.w*TS,sz.h*TS))continue;
     g.fillStyle='rgba(36,80,175,.28)';g.fillRect(sz.x*TS,sz.y*TS,sz.w*TS,sz.h*TS);
     g.strokeStyle='rgba(110,175,255,.75)';g.lineWidth=2;g.setLineDash([6,4]);g.strokeRect(sz.x*TS,sz.y*TS,sz.w*TS,sz.h*TS);g.setLineDash([]);
    }
    if(R.mineZone&&inCh(R.mineZone.x*TS,R.mineZone.y*TS-16,R.mineZone.w*TS,R.mineZone.h*TS+16)){const z=R.mineZone;g.fillStyle='rgba(150,24,24,.34)';g.fillRect(z.x*TS,z.y*TS,z.w*TS,z.h*TS);g.strokeStyle='rgba(230,200,60,.8)';g.lineWidth=2;g.setLineDash([6,5]);g.strokeRect(z.x*TS,z.y*TS,z.w*TS,z.h*TS);g.setLineDash([]);g.fillStyle='rgba(230,200,60,.9)';g.font='bold 9px sans-serif';g.textAlign='center';for(let i=0;i<4;i++)g.fillText('\u26A0',(z.x+1.5+i*3.2)*TS,(z.y-.4)*TS)}
    g.restore();
   }else if(R.geo.factory){
    // Factory_Map.webp 기반 구역별 바닥 재질 베이킹 (외곽 다크 #14161a + 실내 구역별 톤)
    g.fillStyle='#14161a';g.fillRect(ox_,oy_,cw,ch);
    for(let y=ty0;y<=ty1;y++)for(let x=tx0;x<=tx1;x++){
     const v=M[id(x,y)];if(v!==2&&v!==3)continue;
     const sx=x*TS,sy=y*TS,h=(x*73+y*137)&31;
     if(v===3){
      g.fillStyle=h<10?'#3b3e38':h<22?'#43463f':'#353832';g.fillRect(sx,sy,TS,TS);
      g.fillStyle='#2a2c28';g.fillRect(sx+(h&7),sy+((h>>2)&7),2,2);
      if(h<4){g.fillStyle='#2e3826';g.fillRect(sx+3,sy+5,5,3)}
     }else if(x>=5&&x<=17&&y>=35&&y<=42){
      const ck=((x+y)&1);g.fillStyle=ck?'#4a6864':'#728680';g.fillRect(sx,sy,TS,TS);
      g.fillStyle='rgba(16,24,22,.28)';g.fillRect(sx,sy+TS-1,TS,1);g.fillRect(sx+TS-1,sy,1,TS);
      if(h===3||h===19){g.fillStyle='rgba(28,36,34,.3)';g.fillRect(sx+4,sy+4,6,5)}
     }else if(x>=5&&x<=17&&y>=43&&y<=53){
      g.fillStyle=h<10?'#48483e':h<22?'#505045':'#404038';g.fillRect(sx,sy,TS,TS);
      g.fillStyle='rgba(16,16,12,.26)';g.fillRect(sx,sy+TS-1,TS,1);
     }else if(x>=50&&x<=57&&y>=23&&y<=43){
      g.fillStyle=h<12?'#363c42':'#3e444c';g.fillRect(sx,sy,TS,TS);
      g.fillStyle='#202428';g.fillRect(sx,sy+TS-1,TS,1);g.fillRect(sx+TS-1,sy,1,TS);
      g.fillStyle='#5c6670';g.fillRect(sx+2,sy+2,1,1);g.fillRect(sx+TS-3,sy+2,1,1);g.fillRect(sx+2,sy+TS-3,1,1);g.fillRect(sx+TS-3,sy+TS-3,1,1);
     }else if(x>=48&&y>=44){
      g.fillStyle=h<12?'#42483c':'#4a5043';g.fillRect(sx,sy,TS,TS);
      g.fillStyle='rgba(16,20,14,.26)';g.fillRect(sx,sy+TS-1,TS,1);
     }else{
      g.fillStyle=h<8?'#464642':h<18?'#4e4e49':h<26?'#54534d':'#3f403c';g.fillRect(sx,sy,TS,TS);
      if((x&1)===0){g.fillStyle='rgba(18,18,16,.36)';g.fillRect(sx,sy,1,TS)}
      if((y&1)===0){g.fillStyle='rgba(18,18,16,.36)';g.fillRect(sx,sy,TS,1)}
      g.fillStyle='rgba(255,250,235,.06)';g.fillRect(sx+(h&11),sy+((h*3)&11),2,1);
      g.fillStyle='rgba(12,12,10,.16)';g.fillRect(sx+((h*5)&11),sy+((h*7)&11),2,2);
      if(h===2||h===17){g.fillStyle='rgba(18,16,14,.32)';g.fillRect(sx+3,sy+5,8,5)}
      if(h===9||h===27){g.fillStyle='rgba(110,68,40,.16)';g.fillRect(sx+5,sy+2,5,4)}
     }
    }
    const haz=(hx,hy,hw,hh)=>{if(!inCh(hx,hy,hw,hh))return;g.fillStyle='#1a1814';g.fillRect(hx,hy,hw,hh);g.fillStyle='#d4a22a';for(let i=0;i<hw;i+=8)g.fillRect(hx+i,hy,4,hh)};
    haz(10*TS,13*TS,5*TS,3);haz(10*TS,16*TS,5*TS,3);haz(7*TS,55*TS,6*TS,3);haz(49*TS,44*TS,6*TS,3);haz(51*TS,8*TS,6*TS,3);haz(28*TS,48*TS,5*TS,3);
    g.fillStyle='rgba(212,162,42,.34)';
    if(inCh(18*TS,20*TS,30*TS,2))g.fillRect(18*TS,20*TS,30*TS,2);
    if(inCh(31*TS,24*TS,2,20*TS))g.fillRect(31*TS,24*TS,2,20*TS);
    for(const[gx_,gy_]of[[33,24],[40,24],[33,38],[40,38]]){
     if(!inCh(gx_*TS,gy_*TS,TS*2,TS))continue;
     g.fillStyle='#1c1e20';g.fillRect(gx_*TS,gy_*TS,TS*2,TS);
     g.fillStyle='#4e545c';for(let i=2;i<TS*2-2;i+=4)g.fillRect(gx_*TS+i,gy_*TS+2,2,TS-4);
    }
   }
   const BM0=R.bldMap&&R.bldMap[0];
   if(!R.geo.factory)for(let y=ty0;y<=ty1;y++)for(let x=tx0;x<=tx1;x++){
    const k=id(x,y),v=M[k],r=R.var[k],sx=x*TS,sy=y*TS;
    if(v===2||v===7){
     const st=BM0?bStyleById[BM0[k]]:'wood';
     const txArr=st==='marble'?TX.marble:st==='lab'?TX.lab:st==='office'?TX.office:st==='conc'?TX.conc:TX.floor;
     g.drawImage(txArr[r&1],sx,sy);
    }
    else if(v===5){g.fillStyle='rgba(10,14,8,.34)';g.beginPath();g.ellipse(sx+9,sy+10,6.5,5,0,0,PI*2);g.fill();g.fillStyle='#4a3420';g.beginPath();g.arc(sx+8,sy+8,2.4,0,PI*2);g.fill()}
   }
   if(R.blds)for(const b of R.blds){
    if(b.cars||b.w<8||b.h<6||!inCh(b.x*TS,b.y*TS,b.w*TS,b.h*TS))continue;
    if(b.w>=10&&b.h>=8){
     const rx=(b.x+Math.floor(b.w*.35))*TS,ry=(b.y+Math.floor(b.h*.35))*TS,rw=Math.floor(b.w*.3)*TS,rh=Math.floor(b.h*.25)*TS;
     g.fillStyle=b.fStyle==='marble'?'rgba(128,44,40,.35)':b.fStyle==='lab'?'rgba(44,116,138,.28)':'rgba(54,68,48,.3)';
     g.fillRect(rx,ry,rw,rh);g.strokeStyle='rgba(220,200,150,.28)';g.lineWidth=1;g.strokeRect(rx+2,ry+2,rw-4,rh-4);
    }
    const cx_=(b.x+b.w*.5)*TS,cy_=(b.y+b.h*.5)*TS,lr=Math.min(b.w,b.h)*TS*.45;
    const lg=g.createRadialGradient(cx_,cy_,2,cx_,cy_,lr);
    lg.addColorStop(0,b.fStyle==='lab'?'rgba(175,235,250,.14)':'rgba(255,236,188,.12)');
    lg.addColorStop(1,'rgba(0,0,0,0)');
    g.fillStyle=lg;g.beginPath();g.arc(cx_,cy_,lr,0,PI*2);g.fill();
   }
   for(const d of R.diags){g.fillStyle=fp||'#5c4732';g.beginPath();d.tri.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill()}
  }else{
   for(let y=ty0;y<=ty1;y++)for(let x=tx0;x<=tx1;x++){
    const v=M[id(x,y)],r=R.var[id(x,y)],sx=x*TS,sy=y*TS;
    const t=v===0||v===5?TX.grass[r&3]:v===3||v===4?TX.road[r&1]:v===2||v===7?TX.floor[r&1]:TX.road[0];
    g.drawImage(t,sx,sy);
   }
  }
  // 자연스러운 지면 수풀·잡초·낙엽 산포 (그리드 느낌 제거)
  for(let y=ty0;y<=ty1;y++)for(let x=tx0;x<=tx1;x++){
   const v=M[id(x,y)];if(v!==0&&v!==5)continue;
   const h=treeHash(x,y),sx=x*TS,sy=y*TS;
   if(v===5){
    const jx=((h>>4)%9)-4,jy=((h>>8)%9)-4;
    g.fillStyle='rgba(24,20,12,.38)';g.beginPath();g.ellipse(sx+8+jx,sy+10+jy,7,5,0,0,PI*2);g.fill();
   }else if((h&15)<3){
    const jx=((h>>5)%11)+2,jy=((h>>9)%11)+2;
    g.fillStyle=(h&32)?'#2b3f1c':'#445728';
    g.fillRect(sx+jx,sy+jy,2,2);g.fillRect(sx+jx-1,sy+jy+1,4,1);
    if(h&64){g.fillStyle='#5c6832';g.fillRect(sx+jx,sy+jy-1,1,2)}
   }
  }
  // 2.5D 방향성 그림자 (청크 단위 512×512 재사용 스크래치)
  {
   ensureSh();shG.setTransform(1,0,0,1,0,0);shG.clearRect(0,0,cw,ch);
   shG.save();shG.translate(-ox_,-oy_);shG.fillStyle='#060805';
   if(R.geo&&R.geo.outer){
    shG.save();traceOuter(shG,0,0);shG.clip();
    shG.beginPath();shG.rect(ox_-20,oy_-20,cw+40,ch+40);R.geo.outer.forEach(([x,y],i)=>{const px=(x+.5)*TS+10,py=(y+.5)*TS+11;i?shG.lineTo(px,py):shG.moveTo(px,py)});shG.closePath();
    shG.fill('evenodd');shG.restore();
   }
   for(let y=ty0;y<=ty1;y++)for(let x=tx0;x<=tx1;x++){
    const k=id(x,y),v=M[k];if(!opq(v)||(R.geo&&R.geo.outer&&v===6)||R.diagW[k])continue;
    const wh=R.hmap[k]||11,dx=Math.round(wh*.45),dy=Math.round(wh*.5);
    shG.fillRect(x*TS+dx,y*TS+dy,TS,TS);
   }
   for(const d of R.diags){
    const dx=Math.round(d.wh*.45),dy=Math.round(d.wh*.5);
    shG.beginPath();d.pts.forEach(([x,y],i)=>i?shG.lineTo(x+dx,y+dy):shG.moveTo(x+dx,y+dy));shG.closePath();shG.fill();
   }
   shG.restore();
   g.save();g.setTransform(1,0,0,1,0,0);g.globalAlpha=.33;g.drawImage(shScr,0,0,cw,ch,0,0,cw,ch);g.restore();
  }
  // 외곽 다각형 2.5D 벽면 + 외곽 지붕 (청크에 직접 합성 → 거대 2240×2944 R.outerRoof 폐기)
  if(R.geo&&R.geo.outer){
   const wh=22;
   g.save();g.beginPath();g.rect(ox_-4,oy_-4,cw+8,ch+8);R.geo.outer.forEach(([x,y],i)=>{const px=(x+.5)*TS,py=(y+.5)*TS;i?g.lineTo(px,py):g.moveTo(px,py)});g.closePath();g.clip('evenodd');
   g.fillStyle='#52554c';g.fillRect(ox_,oy_,cw,ch);
   g.fillStyle='#3d4038';for(let y=Math.floor(oy_/7)*7;y<oy_+ch+7;y+=7)g.fillRect(ox_,y,cw,1);
   g.fillStyle='#2a353c';for(let y=Math.floor(oy_/7)*7+2;y<oy_+ch+7;y+=7)for(let x=Math.floor(ox_/10)*10+2;x<ox_+cw+10;x+=10)g.fillRect(x,y,4,3);
   g.restore();
   g.save();traceOuter(g,0,0);g.strokeStyle='#2a2c25';g.lineWidth=2;g.stroke();g.restore();
   const rfp=g.createPattern(TX.roof[0],'repeat');
   g.save();g.beginPath();g.rect(ox_-4,oy_-4,cw+8,ch+8);R.geo.outer.forEach(([x,y],i)=>{const px=(x+.5)*TS,py=(y+.5)*TS-wh;i?g.lineTo(px,py):g.moveTo(px,py)});g.closePath();
   g.fillStyle=rfp||'#3d3f37';g.fill('evenodd');g.clip('evenodd');
   g.strokeStyle='#66695d';g.lineWidth=3;traceOuter(g,0,-wh);g.stroke();
   g.restore();
   g.strokeStyle='#22241e';g.lineWidth=1.5;traceOuter(g,0,-wh);g.stroke();
  }
  g.restore();
  return cc;
 };
 R.bgChunks=new Map();R.bgOrder=[];R.CH=CH;
 const maxBgC=touchMode?12:36;
 R.getBgChunk=(cx,cy)=>{
  const k=cx+','+cy;let c=R.bgChunks.get(k);if(c)return c;
  if(R.bgOrder.length>=maxBgC){const ok=R.bgOrder.shift(),oc=R.bgChunks.get(ok);if(oc){oc.width=oc.height=0;R.bgChunks.delete(ok)}}
  c=bakeBgChunk(cx,cy);R.bgChunks.set(k,c);R.bgOrder.push(k);return c;
 };
 R.outerRoof=null;R.bg=null;
 // 건물별 외벽 입면 팔레트 캐시 (랜드마크 개성화)
 R.wallPal={};
 if(R.blds)for(const b of R.blds){
  const nm=b.name||'';
  if(/테라그룹/.test(nm))R.wallPal[b.id]=['#5b6f7c','#3a4a54','#4a5c68'];
  else if(/와이너리|커피/.test(nm))R.wallPal[b.id]=['#865846','#58362a','#6e4638'];
  else if(/엠파이어|캐피털|타르뱅크/.test(nm))R.wallPal[b.id]=['#5c6268','#3a3f44','#4a5056'];
  else if(/가가린/.test(nm))R.wallPal[b.id]=['#90806a','#5e5242','#766854'];
  else R.wallPal[b.id]=['#767060','#4f4a3f','#5d584b'];
 }
 // 건물별 bbox 지붕 캐시 사전 베이크 (2.5D 랜드마크별 색감 + 옥상 디테일)
 if(R.blds&&R.blds.length&&R.bldMap&&R.bldMap[0]){
  const BM0=R.bldMap[0];
  const roofTint=nm=>/테라그룹/.test(nm)?'rgba(48,82,108,.26)':/와이너리|커피/.test(nm)?'rgba(128,74,44,.24)':/캐피털/.test(nm)?'rgba(62,88,96,.24)':/엠파이어|타르뱅크/.test(nm)?'rgba(34,38,48,.22)':/스카이사이드|퓨전/.test(nm)?'rgba(78,74,62,.16)':null;
  for(const b of R.blds){
   if(b.cars)continue; // 개방형 주차장은 지붕 없음
   const rw=b.w*TS,rh=b.h*TS,rc=mkC(rw,rh),rg=rc.getContext('2d');rg.imageSmoothingEnabled=false;
   const tint=roofTint(b.name||'');
   for(let y=0;y<b.h;y++)for(let x=0;x<b.w;x++){
    const gx=b.x+x,gy=b.y+y;if(gx<=0||gy<=0||gx>=W-1||gy>=H-1)continue;
    if(BM0[id(gx,gy)]!==b.id)continue;
    const r=R.var[id(gx,gy)];
    rg.drawImage(TX.roof[(r+b.id)%4],x*TS,y*TS);
    if(tint){rg.fillStyle=tint;rg.fillRect(x*TS,y*TS,TS,TS)}
    const nOut=gy<=0||BM0[id(gx,gy-1)]!==b.id,sOut=gy>=H-1||BM0[id(gx,gy+1)]!==b.id,wOut=gx<=0||BM0[id(gx-1,gy)]!==b.id,eOut=gx>=W-1||BM0[id(gx+1,gy)]!==b.id;
    rg.fillStyle='#727668';if(nOut)rg.fillRect(x*TS,y*TS,TS,2);if(wOut)rg.fillRect(x*TS,y*TS,2,TS);
    rg.fillStyle='#20221c';if(sOut)rg.fillRect(x*TS,y*TS+TS-2,TS,2);if(eOut)rg.fillRect(x*TS+TS-2,y*TS,2,TS);
    // 옥상 파라펫 안쪽 그림자
    rg.fillStyle='rgba(0,0,0,.22)';if(nOut)rg.fillRect(x*TS,y*TS+2,TS,2);if(wOut)rg.fillRect(x*TS+2,y*TS,2,TS);
   }
   // 옥상 디테일(공조기 HVAC · 채광창 · 배기관)
   if(b.w>=8&&b.h>=6){
    const hx=Math.floor(b.w*.25)*TS,hy=Math.floor(b.h*.3)*TS;
    rg.fillStyle='#1a1c18';rg.fillRect(hx+2,hy+2,18,12);
    rg.fillStyle='#5c6056';rg.fillRect(hx,hy,18,12);
    rg.fillStyle='#7c8074';rg.fillRect(hx,hy,18,2);
    rg.fillStyle='#2d322c';rg.fillRect(hx+3,hy+3,5,6);rg.fillRect(hx+10,hy+3,5,6);
    // 채광창(Skylight)
    if(b.w>=12&&b.h>=8){
     const sx_=Math.floor(b.w*.6)*TS,sy_=Math.floor(b.h*.45)*TS;
     rg.fillStyle='#222624';rg.fillRect(sx_,sy_,22,12);
     rg.fillStyle='#3a5868';rg.fillRect(sx_+2,sy_+2,18,8);
     rg.fillStyle='#6e9cb0';rg.fillRect(sx_+3,sy_+3,16,2);
     rg.fillStyle='#222624';rg.fillRect(sx_+10,sy_+2,2,8);
    }
    // 배기 파이프
    const px_=Math.floor(b.w*.18)*TS,py_=Math.floor(b.h*.68)*TS;
    rg.fillStyle='#484c46';rg.fillRect(px_,py_,20,3);
    rg.fillStyle='#686c64';rg.fillRect(px_,py_,20,1);
   }
   // 랜드마크 옥상 고유 마크 (EMERCOM 텐트 적십자 · 테라그룹 TG · 캐피털 인사이트 헬리패드)
   if(/EMERCOM/.test(b.name||'')){
    const cx_=rw>>1,cy_=rh>>1;
    rg.fillStyle='#dcd8c8';rg.fillRect(cx_-10,cy_-10,20,20);
    rg.fillStyle='#c4322a';rg.fillRect(cx_-2,cy_-8,4,16);rg.fillRect(cx_-8,cy_-2,16,4);
   }else if(/테라그룹/.test(b.name||'')){
    const cx_=rw>>1,cy_=rh>>1;
    rg.fillStyle='#1f3440';rg.fillRect(cx_-12,cy_-12,24,24);
    rg.fillStyle='#6cc8e8';rg.fillRect(cx_-9,cy_-9,18,3);rg.fillRect(cx_-2,cy_-9,4,18);
   }else if(/캐피털 인사이트/.test(b.name||'')){
    const cx_=rw>>1,cy_=rh>>1;
    rg.strokeStyle='#e2bb55';rg.lineWidth=2;rg.beginPath();rg.arc(cx_,cy_,14,0,PI*2);rg.stroke();
    rg.fillStyle='#e2bb55';rg.fillRect(cx_-6,cy_-8,3,16);rg.fillRect(cx_+3,cy_-8,3,16);rg.fillRect(cx_-6,cy_-1,12,3);
   }
   b.roofC=rc;b.roofX=b.x*TS;b.roofY=b.y*TS-b.roofH;
  }
 }
 // 상층/지하 바닥 512×512 지연 LRU 청크 캐시 (모바일 >2048px 텍스처 드롭 완전 차단)
 const mkChunkCache=(bakeFn,maxC)=>{
  const mp=new Map(),ord=[];
  return{
   get(cx,cy){
    const k=cx+','+cy;let c=mp.get(k);if(c)return c;
    if(ord.length>=maxC){const ok=ord.shift(),oc=mp.get(ok);if(oc){oc.width=oc.height=0;mp.delete(ok)}}
    c=bakeFn(cx,cy);mp.set(k,c);ord.push(k);return c;
   },
   clear(){for(const c of mp.values())c.width=c.height=0;mp.clear();ord.length=0}
  };
 };
 const bakeUpper=(Mz,texArr,zVal)=>{
  if(!Mz)return null;
  const bmZ=R.bldMap&&R.bldMap[zVal];
  return mkChunkCache((cx,cy)=>{
   const ox_=cx*CH,oy_=cy*CH,cw=Math.min(CH,W*TS-ox_),ch=Math.min(CH,H*TS-oy_);
   const cu=mkC(cw,ch),gu=cu.getContext('2d');gu.imageSmoothingEnabled=false;
   const tx0=Math.max(0,Math.floor(ox_/TS)-1),tx1=Math.min(W-1,Math.ceil((ox_+cw)/TS));
   const ty0=Math.max(0,Math.floor(oy_/TS)-1),ty1=Math.min(H-1,Math.ceil((oy_+ch)/TS));
   gu.fillStyle='rgba(4,6,4,.44)';
   for(let y=ty0;y<=ty1;y++)for(let x=tx0;x<=tx1;x++)if(Mz[id(x,y)])gu.fillRect(x*TS-ox_+7,y*TS-oy_+9,TS,TS);
   for(let y=ty0;y<=ty1;y++)for(let x=tx0;x<=tx1;x++){
    const k=id(x,y);if(Mz[k]!==2)continue;
    const sx=x*TS-ox_,sy=y*TS-oy_;
    if(R.geo&&R.geo.factory&&zVal===2&&x>18){
     gu.fillStyle='#3d4958';gu.fillRect(sx,sy,TS,TS);
     gu.fillStyle='#28303a';for(let gy=2;gy<TS;gy+=4)for(let gx=2;gx<TS;gx+=4)gu.fillRect(sx+gx,sy+gy,2,2);
     gu.fillStyle='#5c6e84';gu.fillRect(sx,sy,TS,1);gu.fillRect(sx,sy+TS-1,TS,1);
    }else if(R.geo&&R.geo.factory){
     const isOff=x<=18;gu.fillStyle=isOff?((x+y)&1?'#7c6e56':'#72644e'):'#54595e';gu.fillRect(sx,sy,TS,TS);
     gu.fillStyle='rgba(20,18,14,.22)';gu.fillRect(sx,sy+TS-1,TS,1);
    }else{
     const st=bmZ&&bmZ[k]?bStyleById[bmZ[k]]:null;
     const uTex=st==='lab'?TX.lab:st==='wood'?TX.floor:st==='office'?TX.office:texArr;
     gu.drawImage(uTex[R.var[k]&1],sx,sy);
    }
   }
   if(R.blds)for(const b of R.blds){
    if(b.fl<zVal+1)continue;
    const cx_=(b.x+b.w*.5)*TS-ox_,cy_=(b.y+b.h*.5)*TS-oy_,lr=Math.min(b.w,b.h)*TS*.42;
    if(cx_+lr<0||cy_+lr<0||cx_-lr>cw||cy_-lr>ch)continue;
    const lg=gu.createRadialGradient(cx_,cy_,2,cx_,cy_,lr);
    lg.addColorStop(0,b.fStyle==='lab'?'rgba(175,235,250,.15)':'rgba(255,236,188,.11)');
    lg.addColorStop(1,'rgba(0,0,0,0)');
    gu.fillStyle=lg;gu.beginPath();gu.arc(cx_,cy_,lr,0,PI*2);gu.fill();
   }
   for(const lk of R.links){
    if(lk.toZ!==zVal&&lk.fromZ!==zVal)continue;
    const sx=lk.x*TS-ox_,sy=lk.y*TS-oy_;
    if(sx+TS<0||sy+TS*2<0||sx>cw||sy>ch)continue;
    const down=(lk.toZ===zVal);
    gu.fillStyle='#1a1b16';gu.fillRect(sx+1,sy+1,TS-2,TS*2-2);
    for(let i=0;i<7;i++){gu.fillStyle=i<2?'#48463c':i<5?'#34322a':'#22211c';gu.fillRect(sx+2,sy+3+i*4,TS-4,3)}
    gu.fillStyle='#8c7e58';gu.fillRect(sx+1,sy+1,1,TS*2-2);gu.fillRect(sx+TS-2,sy+1,1,TS*2-2);
    gu.fillStyle=down?'#e2bb55':'#88d8ff';
    if(down){gu.fillRect(sx+7,sy+TS+6,2,3);gu.fillRect(sx+6,sy+TS+8,4,1);gu.fillRect(sx+7,sy+TS+9,2,1)}
    else{gu.fillRect(sx+7,sy+5,2,1);gu.fillRect(sx+6,sy+6,4,1);gu.fillRect(sx+7,sy+7,2,3)}
   }
   return cu;
  },touchMode?8:20);
 };
 R.bakeBg2=()=>bakeUpper(R.map2,TX.floor2,1);
 R.bakeBg3=()=>bakeUpper(R.map3,TX.floor3,2);
 R.bakeBgB1=()=>{
  if(!R.mapB1)return null;
  const MB=R.mapB1;
  return mkChunkCache((cx,cy)=>{
   const ox_=cx*CH,oy_=cy*CH,cw=Math.min(CH,W*TS-ox_),ch=Math.min(CH,H*TS-oy_);
   const cb=mkC(cw,ch),gb=cb.getContext('2d');gb.imageSmoothingEnabled=false;
   gb.fillStyle='#090b0e';gb.fillRect(0,0,cw,ch);
   const tx0=Math.max(0,Math.floor(ox_/TS)),tx1=Math.min(W-1,Math.ceil((ox_+cw)/TS));
   const ty0=Math.max(0,Math.floor(oy_/TS)),ty1=Math.min(H-1,Math.ceil((oy_+ch)/TS));
   for(let y=ty0;y<=ty1;y++)for(let x=tx0;x<=tx1;x++){
    const k=id(x,y),v=MB[k];if(v===0||v===1)continue;
    gb.drawImage((v===3?TX.roadB1:TX.floorB1)[R.var[k]&1],x*TS-ox_,y*TS-oy_);
   }
   if(76*TS>=ox_-8&&76*TS<=ox_+cw+8){
    gb.strokeStyle='rgba(190,165,65,.32)';gb.lineWidth=1.5;gb.setLineDash([7,7]);
    gb.beginPath();gb.moveTo(76*TS-ox_,26*TS-oy_);gb.lineTo(76*TS-ox_,128*TS-oy_);gb.stroke();gb.setLineDash([]);
    for(let y=32;y<=124;y+=16){
     const lx_=76*TS-ox_,ly_=y*TS-oy_;if(ly_+46<0||ly_-46>ch)continue;
     const rg=gb.createRadialGradient(lx_,ly_,2,lx_,ly_,46);
     rg.addColorStop(0,'rgba(240,196,95,.18)');rg.addColorStop(1,'rgba(240,196,95,0)');
     gb.fillStyle=rg;gb.beginPath();gb.arc(lx_,ly_,46,0,PI*2);gb.fill();
    }
   }
   for(const lk of R.links){
    if(lk.fromZ!==-1)continue;
    const sx=lk.x*TS+8-ox_,sy=lk.y*TS+12-oy_;
    if(sx+44<0||sy+44<0||sx-44>cw||sy-44>ch)continue;
    const rg=gb.createRadialGradient(sx,sy,4,sx,sy,44);
    rg.addColorStop(0,'rgba(160,210,240,.28)');rg.addColorStop(1,'rgba(160,210,240,0)');
    gb.fillStyle=rg;gb.beginPath();gb.arc(sx,sy,44,0,PI*2);gb.fill();
   }
   return cb;
  },touchMode?8:16);
 };
 R.bg=null;buildGeo(R)}
function drawLink25D(lk,ox,oy,forZ){
 const sx=lk.x*TS+ox,sy=lk.y*TS+oy;
 if(sx+TS<-12||sy+TS*2<-12||sx>LW+12||sy>LH+12)return;
 const isUp=(lk.fromZ===forZ);
 const isRamp=lk.kind==='ramp';
 lx.fillStyle=forZ<0?'#15181c':'#24221c';lx.fillRect(sx+1,sy+1,TS-2,TS*2-2);
 for(let i=0;i<7;i++){
  lx.fillStyle=isRamp?(i%2?'#484c52':'#3a3e44'):(isUp?(i<2?'#8c7a56':i<5?'#726244':'#564a34'):(i<2?'#4a525c':i<5?'#363c44':'#262a30'));
  lx.fillRect(sx+2,sy+2+i*4,TS-4,3);
  lx.fillStyle='#24221c';lx.fillRect(sx+2,sy+5+i*4,TS-4,1);
 }
 lx.fillStyle=isUp?'#a8986c':'#7898b0';lx.fillRect(sx+1,sy+1,1,TS*2-2);lx.fillRect(sx+TS-2,sy+1,1,TS*2-2);
 lx.fillStyle=isUp?'#e2bb55':'#7cc8ff';
 if(isUp){lx.fillRect(sx+7,sy+5,2,1);lx.fillRect(sx+6,sy+6,4,1);lx.fillRect(sx+7,sy+7,2,3)}
 else{lx.fillRect(sx+7,sy+TS+6,2,3);lx.fillRect(sx+6,sy+TS+8,4,1);lx.fillRect(sx+7,sy+TS+9,2,1)}
}
function drawStair1F(st,ox,oy){drawLink25D(st,ox,oy,0)}
function drawWin25D(sx,sy,broken){
 const wh=6,topY=sy-wh;
 lx.fillStyle='#6c6658';lx.fillRect(sx,sy+TS-wh,TS,wh);
 lx.fillStyle='#464238';lx.fillRect(sx,sy+TS-1,TS,1);
 lx.fillStyle='#8c8878';lx.fillRect(sx,topY,TS,TS);
 if(broken){
  lx.fillStyle='#182228';lx.fillRect(sx+2,topY+3,TS-4,TS-6);
  // 깨진 유리 파편 테두리
  lx.fillStyle='#9ccce0';
  lx.fillRect(sx+2,topY+3,3,2);lx.fillRect(sx+2,topY+5,1,2);
  lx.fillRect(sx+TS-5,topY+3,3,1);lx.fillRect(sx+TS-4,topY+4,2,2);
  lx.fillRect(sx+3,topY+TS-5,2,2);lx.fillRect(sx+TS-5,topY+TS-5,3,2);
 }else{
  lx.fillStyle='#2a404e';lx.fillRect(sx+2,topY+3,TS-4,TS-6);
  lx.fillStyle='#689cb8';lx.fillRect(sx+3,topY+4,TS-6,2);
  lx.fillStyle='#9ccce0';lx.fillRect(sx+4,topY+7,3,1);lx.fillRect(sx+6,topY+8,3,1);
 }
 lx.fillStyle='#c4c0ae';lx.fillRect(sx,topY,TS,1);
}
function drawDiag25D(d,ox,oy){
 const wh=d.wh;let minX=1e9,maxX=-1e9,minY=1e9,maxY=-1e9;
 for(const[x,y]of d.pts){if(x<minX)minX=x;if(x>maxX)maxX=x;if(y<minY)minY=y;if(y>maxY)maxY=y}
 if(maxX+ox<-16||minX+ox>LW+16||maxY+oy<-16||minY+oy-wh>LH+16)return;
 for(const[p1,p2]of d.face){
  const x1=p1[0]+ox,y1=p1[1]+oy,x2=p2[0]+ox,y2=p2[1]+oy;
  lx.fillStyle=(d.c===0||d.c===2)?'#6a6456':'#7c7666';
  lx.beginPath();lx.moveTo(x1,y1-wh);lx.lineTo(x2,y2-wh);lx.lineTo(x2,y2);lx.lineTo(x1,y1);lx.closePath();lx.fill();
  lx.strokeStyle='#4a453a';lx.lineWidth=2;lx.beginPath();lx.moveTo(x1,y1-1);lx.lineTo(x2,y2-1);lx.stroke();
  if(wh>=13){
   const fy=Math.round(wh*.52);
   lx.strokeStyle='#585346';lx.lineWidth=1;lx.beginPath();lx.moveTo(x1,y1-fy);lx.lineTo(x2,y2-fy);lx.stroke();
   const len=hyp(x2-x1,y2-y1),cnt=Math.max(1,Math.floor(len/14));
   for(let i=0;i<cnt;i++){
    const t0=(i+.22)/cnt,t1=(i+.65)/cnt;
    const wx1=x1+(x2-x1)*t0,wy1=y1+(y2-y1)*t0-wh+3,wx2=x1+(x2-x1)*t1,wy2=y1+(y2-y1)*t1-wh+3;
    lx.fillStyle='#2a353c';lx.beginPath();lx.moveTo(wx1,wy1);lx.lineTo(wx2,wy2);lx.lineTo(wx2,wy2+4);lx.lineTo(wx1,wy1+4);lx.closePath();lx.fill();
    lx.strokeStyle='#546b78';lx.lineWidth=1;lx.beginPath();lx.moveTo(wx1,wy1+.5);lx.lineTo(wx2,wy2+.5);lx.stroke();
   }
  }
 }
 lx.fillStyle='#989484';
 lx.beginPath();d.pts.forEach(([x,y],i)=>i?lx.lineTo(x+ox,y+oy-wh):lx.moveTo(x+ox,y+oy-wh));lx.closePath();lx.fill();
 lx.strokeStyle='#bcb8a6';lx.lineWidth=1;lx.beginPath();lx.moveTo(d.pts[1][0]+ox,d.pts[1][1]+oy-wh);lx.lineTo(d.pts[2][0]+ox,d.pts[2][1]+oy-wh);lx.stroke();
 lx.strokeStyle='#5c574b';lx.lineWidth=1;lx.beginPath();lx.moveTo(d.pts[4][0]+ox,d.pts[4][1]+oy-wh);lx.lineTo(d.pts[5][0]+ox,d.pts[5][1]+oy-wh);lx.stroke();
}
function drawWall25D(x,y,v,wh,sx,sy,M2,isB1){
 const W=R.W,H=R.H,M=M2||R.map,op=isB1?(q=>q===0||q===1):M2?(q=>q===1):opq;
 const sOpen=y>=H-1||!op(M[(y+1)*W+x]),nOpen=y<=0||!op(M[(y-1)*W+x]),wOpen=x<=0||!op(M[y*W+x-1]),eOpen=x>=W-1||!op(M[y*W+x+1]);
 const topY=sy-wh;
 if(sOpen){
  if(v===7){
   lx.fillStyle='#4a4f47';lx.fillRect(sx,sy+TS-wh,TS,wh);
   lx.fillStyle='#262822';lx.fillRect(sx,sy+TS-wh,TS,1);lx.fillRect(sx,sy+TS-1,TS,1);
   lx.fillStyle='#e2bb55';lx.fillRect(sx+6,sy+TS-Math.round(wh*.55),4,4);
  }else if(isB1){
   lx.fillStyle='#3a4048';lx.fillRect(sx,sy+TS-wh,TS,wh);
   lx.fillStyle='#22262c';lx.fillRect(sx,sy+TS-2,TS,2);
   lx.fillStyle='#4c545e';lx.fillRect(sx,sy+TS-wh,TS,1);
   if(eOpen){lx.fillStyle='rgba(0,0,0,.22)';lx.fillRect(sx+TS-2,sy+TS-wh,2,wh)}
  }else if(R.geo&&R.geo.factory&&v!==6){
   const isOff=x<=18&&y>=26;
   lx.fillStyle=isOff?'#6a5244':'#565a5c';lx.fillRect(sx,sy+TS-wh,TS,wh);
   lx.fillStyle=isOff?'#46342a':'#34383a';lx.fillRect(sx,sy+TS-2,TS,2);
   lx.fillStyle=isOff?'#7e6252':'#6c7276';lx.fillRect(sx,sy+TS-wh,TS,1);
   lx.fillStyle='rgba(0,0,0,.18)';lx.fillRect(sx,sy+TS-Math.round(wh*.5),TS,1);
   if(eOpen){lx.fillStyle='rgba(0,0,0,.22)';lx.fillRect(sx+TS-2,sy+TS-wh,2,wh)}
  }else{
   const bid=(!M2&&R.bldMap&&R.bldMap[0])?R.bldMap[0][y*W+x]:0;
   const wp=(v!==6&&bid&&R.wallPal&&R.wallPal[bid])||null;
   lx.fillStyle=v===6?'#52554c':(wp?wp[0]:'#767060');lx.fillRect(sx,sy+TS-wh,TS,wh);
   lx.fillStyle=v===6?'#33362f':(wp?wp[1]:'#4f4a3f');lx.fillRect(sx,sy+TS-2,TS,2);
   if(wh>=13){
    const fy=sy+TS-Math.round(wh*.52);lx.fillStyle=v===6?'#3d4038':(wp?wp[2]:'#5d584b');lx.fillRect(sx,fy,TS,1);
    // 상층 창문
    lx.fillStyle='#2a353c';lx.fillRect(sx+3,sy+TS-wh+3,4,4);lx.fillRect(sx+10,sy+TS-wh+3,4,4);
    lx.fillStyle='#546b78';lx.fillRect(sx+3,sy+TS-wh+3,4,1);lx.fillRect(sx+10,sy+TS-wh+3,4,1);
    // 1층 쇼윈도/창문 디테일
    if(v!==6){lx.fillStyle='#222c32';lx.fillRect(sx+3,fy+2,4,3);lx.fillRect(sx+10,fy+2,4,3);lx.fillStyle='#465b66';lx.fillRect(sx+3,fy+2,4,1);lx.fillRect(sx+10,fy+2,4,1)}
   }else if(wh>=9){lx.fillStyle=wp?wp[2]:'#5d584b';lx.fillRect(sx,sy+TS-5,TS,1)}
   if(eOpen){lx.fillStyle='rgba(0,0,0,.18)';lx.fillRect(sx+TS-2,sy+TS-wh,2,wh)}
  }
 }
 if(isB1){
  lx.fillStyle='#20242a';lx.fillRect(sx,topY,TS,TS);
  lx.fillStyle='#4a525c';if(nOpen)lx.fillRect(sx,topY,TS,1);if(wOpen)lx.fillRect(sx,topY,1,TS);
  lx.fillStyle='#101216';if(sOpen)lx.fillRect(sx,topY+TS-1,TS,1);if(eOpen)lx.fillRect(sx+TS-1,topY,1,TS);
 }else if(v===6){
  const r=R.var[y*W+x];lx.drawImage(TX.roof[r%7<4?0:(r&3)],sx,topY);
  lx.fillStyle='#64675b';if(nOpen)lx.fillRect(sx,topY,TS,2);if(wOpen)lx.fillRect(sx,topY,2,TS);
  lx.fillStyle='#22241e';if(sOpen)lx.fillRect(sx,topY+TS-2,TS,2);if(eOpen)lx.fillRect(sx+TS-2,topY,2,TS);
 }else if(v===7){
  lx.drawImage(TX.door,sx,topY);
 }else{
  lx.drawImage(TX.wall,sx,topY);
  lx.fillStyle='#bcb8a6';if(nOpen)lx.fillRect(sx,topY,TS,1);if(wOpen)lx.fillRect(sx,topY,1,TS);
  lx.fillStyle='#5c574b';if(sOpen)lx.fillRect(sx,topY+TS-1,TS,1);if(eOpen)lx.fillRect(sx+TS-1,topY,1,TS);
 }
}
function drawProp25D(p,ox,oy){
 const sx=p.x*TS+ox,sy=p.y*TS+oy,pw=p.w*TS,ph=p.h*TS,k=p.kind;
 if(sx+pw<-16||sy+ph<-16||sx>LW+16||sy>LH+16)return;
 const h=p.tall?10:p.cover?6:4;
 // 바닥 그림자
 lx.fillStyle='rgba(6,8,5,.36)';lx.fillRect(sx+3,sy+4,pw-1,ph-1);
 if(k==='desk'){
  lx.fillStyle='#4a3622';lx.fillRect(sx+1,sy+2,pw-2,ph-3);
  lx.fillStyle='#785a3a';lx.fillRect(sx+1,sy+1-h,pw-2,ph-3);
  lx.fillStyle='#96724c';lx.fillRect(sx+2,sy+1-h,pw-4,2);
  // 모니터·키보드 디테일
  if(pw>=24){lx.fillStyle='#1c2026';lx.fillRect(sx+6,sy+3-h,8,5);lx.fillStyle='#4fa0b8';lx.fillRect(sx+7,sy+4-h,6,3);lx.fillStyle='#c8c4b4';lx.fillRect(sx+17,sy+4-h,5,4)}
 }else if(k==='counter'){
  lx.fillStyle='#3d3a34';lx.fillRect(sx+1,sy+2,pw-2,ph-2);
  lx.fillStyle='#8c8474';lx.fillRect(sx+1,sy+1-h,pw-2,ph-3);
  lx.fillStyle='#b0a896';lx.fillRect(sx+1,sy+1-h,pw-2,2);
  lx.fillStyle='#5c564c';lx.fillRect(sx+1,sy+ph-2,pw-2,1);
 }else if(k==='shelf'){
  lx.fillStyle='#34281c';lx.fillRect(sx+1,sy+2,pw-2,ph-2);
  lx.fillStyle='#5e4830';lx.fillRect(sx+1,sy+1-h,pw-2,ph-2);
  lx.fillStyle='#7a6042';lx.fillRect(sx+2,sy+2-h,pw-4,2);
  // 선반 물건(와인병/박스 색점)
  const cols=['#8c2e28','#4a6840','#c8a040','#6e7880'];
  for(let i=3;i<pw-4;i+=5){lx.fillStyle=cols[(i+p.x)%4];lx.fillRect(sx+i,sy+4-h,3,3)}
 }else if(k==='lab'){
  lx.fillStyle='#243038';lx.fillRect(sx+1,sy+2,pw-2,ph-2);
  lx.fillStyle='#4a5c66';lx.fillRect(sx+1,sy+1-h,pw-2,ph-2);
  lx.fillStyle='#6c828e';lx.fillRect(sx+2,sy+1-h,pw-4,2);
  lx.fillStyle='#223642';lx.fillRect(sx+3,sy+4-h,pw-6,4);
  lx.fillStyle=(Math.floor(R.time*3+p.x)%2)?'#48d8e8':'#2c8898';lx.fillRect(sx+4,sy+5-h,2,2);
  lx.fillStyle='#8bc34a';lx.fillRect(sx+8,sy+5-h,2,2);
 }else if(k==='table'){
  lx.fillStyle='#3c2c1c';lx.fillRect(sx+2,sy+3,pw-4,ph-4);
  lx.fillStyle='#805c38';lx.fillRect(sx+2,sy+2-h,pw-4,ph-4);
  lx.fillStyle='#9c744c';lx.fillRect(sx+3,sy+2-h,pw-6,2);
  lx.fillStyle='#d8d2c0';lx.fillRect(sx+5,sy+5-h,3,3);
 }else if(k==='bed'){
  lx.fillStyle='#3c2a1e';lx.fillRect(sx+1,sy+2,pw-2,ph-2);
  lx.fillStyle='#6e3434';lx.fillRect(sx+2,sy+1-h,pw-4,ph-3);
  lx.fillStyle='#8a4646';lx.fillRect(sx+2,sy+1-h,pw-4,3);
  lx.fillStyle='#e0dcd0';lx.fillRect(sx+3,sy+2-h,pw-6,5);
 }else if(k==='medbed'){
  lx.fillStyle='#4a5054';lx.fillRect(sx+1,sy+2,pw-2,ph-2);
  lx.fillStyle='#cfd6d4';lx.fillRect(sx+2,sy+1-h,pw-4,ph-3);
  lx.fillStyle='#c0392b';lx.fillRect(sx+(pw>>1)-1,sy+4-h,2,6);lx.fillRect(sx+(pw>>1)-3,sy+6-h,6,2);
 }else if(k==='sandbag'){
  lx.fillStyle='#5c523c';lx.fillRect(sx+1,sy+2,pw-2,ph-2);
  for(let yy=0;yy<ph-3;yy+=5)for(let xx=1;xx<pw-3;xx+=7){
   lx.fillStyle='#9c8e6c';lx.fillRect(sx+xx,sy+yy-h+2,6,4);
   lx.fillStyle='#b6a882';lx.fillRect(sx+xx,sy+yy-h+2,6,1);
   lx.fillStyle='#6c6248';lx.fillRect(sx+xx,sy+yy-h+5,6,1);
  }
 }else if(k==='bench'){
  lx.fillStyle='#3c2c1c';lx.fillRect(sx+1,sy+2,pw-2,ph-2);
  lx.fillStyle='#785432';lx.fillRect(sx+1,sy+1-h,pw-2,ph-3);
  lx.fillStyle='#926a44';lx.fillRect(sx+1,sy+1-h,pw-2,2);
 }else if(k==='crate_stack'){
  lx.fillStyle='#3e3220';lx.fillRect(sx+1,sy+2,pw-2,ph-2);
  lx.fillStyle='#6e5634';lx.fillRect(sx+1,sy+1-h,pw-2,ph-2);
  lx.fillStyle='#8a6e44';lx.fillRect(sx+2,sy+1-h,pw-4,2);
  lx.fillStyle='#4a3820';lx.fillRect(sx+1,sy+Math.floor(ph/2)-h,pw-2,2);
 }else if(k==='forklift'){
  lx.fillStyle='#242628';lx.fillRect(sx+pw-10,sy+4,10,3);lx.fillRect(sx+pw-10,sy+ph-7,10,3); // 포크
  lx.fillStyle='#966e14';lx.fillRect(sx+2,sy+2,pw-10,ph-4);
  lx.fillStyle='#dca428';lx.fillRect(sx+2,sy+1-h,pw-10,ph-4);
  lx.fillStyle='#f2c44a';lx.fillRect(sx+3,sy+1-h,pw-12,2);
  lx.fillStyle='#202428';lx.fillRect(sx+8,sy+3-h,Math.max(8,pw-22),ph-8); // 운전석 케이지
  lx.fillStyle='#141618';lx.fillRect(sx+3,sy+ph-3,6,3);lx.fillRect(sx+pw-16,sy+ph-3,6,3);
 }else if(k==='silo'){
  lx.fillStyle='#2a3e48';lx.fillRect(sx+3,sy+4,pw-6,ph-4);
  lx.fillStyle='#587a8c';lx.fillRect(sx+3,sy+2-h,pw-6,ph-4);
  lx.fillStyle='#84a8ba';lx.fillRect(sx+6,sy+2-h,Math.max(6,pw>>2),ph-6);
  lx.fillStyle='#364c58';lx.fillRect(sx+3,sy+ph-6-h,pw-6,2);lx.fillRect(sx+3,sy+8-h,pw-6,2);
  lx.fillStyle='#c85a32';lx.fillRect(sx+(pw>>1)-3,sy+4-h,6,3);
 }else if(k==='container'){
  const cc=p.col||'#8e3028';
  lx.fillStyle=shade(cc,-.35);lx.fillRect(sx+1,sy+2,pw-2,ph-2);
  lx.fillStyle=cc;lx.fillRect(sx+1,sy+1-h,pw-2,ph-2);
  lx.fillStyle=shade(cc,.2);lx.fillRect(sx+2,sy+1-h,pw-4,2);
  lx.fillStyle=shade(cc,-.22);for(let yy=4;yy<ph-3;yy+=5)lx.fillRect(sx+2,sy+yy-h,pw-4,2);
 }else if(k==='machinery'){
  lx.fillStyle='#2a2e32';lx.fillRect(sx+1,sy+2,pw-2,ph-2);
  lx.fillStyle='#464e54';lx.fillRect(sx+1,sy+1-h,pw-2,ph-2);
  lx.fillStyle='#68727a';lx.fillRect(sx+2,sy+1-h,pw-4,2);
  lx.fillStyle='#d4a22a';lx.fillRect(sx+2,sy+ph-5-h,pw-4,2);
  lx.fillStyle='#c0392b';lx.fillRect(sx+5,sy+4-h,3,3);lx.fillStyle='#8bc34a';lx.fillRect(sx+10,sy+4-h,3,3);
 }else if(k==='medtent'){
  lx.fillStyle='#2a3424';lx.fillRect(sx+2,sy+3,pw-4,ph-3);
  lx.fillStyle='#46563c';lx.fillRect(sx+2,sy+1-h,pw-4,ph-3);
  lx.fillStyle='#5c6e4e';lx.fillRect(sx+4,sy+2-h,pw-8,4);
  lx.fillStyle='#e6e2d4';lx.fillRect(sx+(pw>>1)-6,sy+(ph>>1)-6-h,12,12);
  lx.fillStyle='#c0392b';lx.fillRect(sx+(pw>>1)-2,sy+(ph>>1)-5-h,4,10);lx.fillRect(sx+(pw>>1)-5,sy+(ph>>1)-2-h,10,4);
 }else if(k==='pipe'){
  lx.fillStyle='#3a2c22';lx.fillRect(sx+1,sy+2,pw-2,ph-2);
  lx.fillStyle='#6e4a34';lx.fillRect(sx+1,sy+1-h,pw-2,Math.max(4,ph-3));
  lx.fillStyle='#926448';lx.fillRect(sx+1,sy+1-h,pw-2,2);
  lx.fillStyle='#282a2c';for(let xx=6;xx<pw-4;xx+=12)lx.fillRect(sx+xx,sy+1-h,3,Math.max(4,ph-3));
 }else{
  // pillar
  lx.fillStyle='#3e4246';lx.fillRect(sx+2,sy+2,pw-4,ph-2);
  lx.fillStyle='#6c7074';lx.fillRect(sx+2,sy+2-h,pw-4,ph-4);
  lx.fillStyle='#888c90';lx.fillRect(sx+2,sy+2-h,pw-4,2);
 }
 lx.fillStyle='#0b0c08';lx.fillRect(sx+1,sy+ph-1,pw-2,1);
}
function drawDoor25D(d,ox,oy){
 const sx=Math.round(d.x*K)+ox,sy=Math.round(d.y*K)+oy;
 if(sx<-40||sy<-40||sx>LW+40||sy>LH+40)return;
 const wh=10,an=d.anim!=null?d.anim:(d.open?1:0);
 const len=Math.max(12,Math.round((d.horiz?d.w:d.h)*K));
 const col=d.locked?'#5a5648':(d.steel?'#4a545c':'#7c5634');
 const colTop=d.locked?'#7a7462':(d.steel?'#6a7680':'#9c7046');
 const colDk=d.locked?'#2e2c24':(d.steel?'#283036':'#4a321c');
 if(d.horiz){
  const hx=sx-Math.round(len/2),hy=sy;
  lx.fillStyle='#24221c';lx.fillRect(hx-2,hy-wh,3,wh+3);lx.fillRect(hx+len-1,hy-wh,3,wh+3);
  if(an<.33){
   lx.fillStyle=col;lx.fillRect(hx+1,hy-wh+2,len-2,wh);
   lx.fillStyle=colDk;lx.fillRect(hx+1,hy+1,len-2,2);
   lx.fillStyle=colTop;lx.fillRect(hx+1,hy-wh,len-2,3);
   lx.fillStyle=d.locked?'#f0c850':'#d8ccb0';lx.fillRect(hx+len-6,hy-5,3,2);
  }else if(an<.66){
   // 45도 반열림 픽셀 스텝
   const dlen=Math.round(len*.7);
   for(let i=0;i<dlen;i++){lx.fillStyle=col;lx.fillRect(hx+1+i,hy-wh+2+i,2,wh);lx.fillStyle=colTop;lx.fillRect(hx+1+i,hy-wh+i,2,3)}
  }else{
   lx.fillStyle='rgba(6,8,5,.28)';lx.fillRect(hx+1,hy,5,len-2);
   lx.fillStyle=col;lx.fillRect(hx+1,hy-wh,3,len+wh-2);
   lx.fillStyle=colTop;lx.fillRect(hx+1,hy-wh,3,len-2);
  }
 }else{
  const hx=sx,hy=sy-Math.round(len/2);
  lx.fillStyle='#24221c';lx.fillRect(hx-2,hy-wh-1,5,3);lx.fillRect(hx-2,hy+len-wh-1,5,3);
  if(an<.33){
   lx.fillStyle=col;lx.fillRect(hx-2,hy-wh+2,4,len+wh-2);
   lx.fillStyle=colTop;lx.fillRect(hx-2,hy-wh,4,len);
   lx.fillStyle=colDk;lx.fillRect(hx-2,hy+len-1,4,2);
   lx.fillStyle=d.locked?'#f0c850':'#d8ccb0';lx.fillRect(hx-1,hy+len-6,2,3);
  }else if(an<.66){
   const dlen=Math.round(len*.7);
   for(let i=0;i<dlen;i++){lx.fillStyle=col;lx.fillRect(hx+i,hy-wh+2+i,3,wh);lx.fillStyle=colTop;lx.fillRect(hx+i,hy-wh+i,3,3)}
  }else{
   lx.fillStyle='rgba(6,8,5,.28)';lx.fillRect(hx,hy+1,len-2,5);
   lx.fillStyle=col;lx.fillRect(hx,hy-wh+2,len-2,wh);
   lx.fillStyle=colTop;lx.fillRect(hx,hy-wh,len-2,3);
  }
 }
}
function drawCar25D(c,ox,oy){
 const sx=c.x*TS+ox,sy=c.y*TS+oy,pw=c.w*TS,ph=c.h*TS;
 if(sx+pw<-16||sy+ph<-16||sx>LW+16||sy>LH+16)return;
 if(c.kind==='roller'){
  // 지하 로드롤러
  lx.fillStyle='rgba(4,6,8,.45)';lx.fillRect(sx+4,sy+6,pw-2,ph-2);
  lx.fillStyle='#5c4a1a';lx.fillRect(sx+2,sy+2,pw-4,ph-4);
  lx.fillStyle='#c89c28';lx.fillRect(sx+2,sy-6,pw-18,ph-4);
  lx.fillStyle='#464a50';lx.fillRect(sx+pw-16,sy-5,14,ph-2);
  lx.fillStyle='#727880';lx.fillRect(sx+pw-16,sy-5,14,3);
  lx.fillStyle='#222830';lx.fillRect(sx+8,sy-3,14,ph-12);
  lx.fillStyle='#0b0c08';lx.fillRect(sx+2,sy+ph-2,pw-4,1);
  return;
 }
 if(c.kind==='tanker'){
  // 지하 탱크로리
  lx.fillStyle='rgba(4,6,8,.48)';lx.fillRect(sx+4,sy+6,pw-2,ph-2);
  lx.fillStyle='#3a4248';lx.fillRect(sx+2,sy+2,pw-4,ph-4);
  lx.fillStyle='#7c8488';lx.fillRect(sx+22,sy-8,pw-26,ph-6);
  lx.fillStyle='#9ea6aa';lx.fillRect(sx+22,sy-8,pw-26,4);
  lx.fillStyle='#b8382c';lx.fillRect(sx+24,sy-2,pw-30,3);
  lx.fillStyle='#4c5844';lx.fillRect(sx+2,sy-6,20,ph-6);
  lx.fillStyle='#263642';lx.fillRect(sx+4,sy-3,6,ph-12);
  lx.fillStyle='#0b0c08';lx.fillRect(sx+2,sy+ph-2,pw-4,1);
  return;
 }
 if(c.kind==='barr'){
  lx.fillStyle='rgba(6,8,5,.36)';lx.fillRect(sx+3,sy+4,pw-2,ph-1);
  lx.fillStyle='#5c5b54';lx.fillRect(sx+1,sy+2,pw-2,ph-3);
  lx.fillStyle='#8c8a7e';lx.fillRect(sx+1,sy-3,pw-2,ph-4);
  lx.fillStyle='#c89c32';for(let i=2;i<pw-4;i+=6)lx.fillRect(sx+i,sy-2,3,2);
  lx.fillStyle='#2a2a26';lx.fillRect(sx+1,sy+ph-2,pw-2,1);
  return;
 }
 const h=6,hor=c.w>c.h,col=c.col||'#565a5e';
 lx.fillStyle='rgba(6,8,5,.4)';lx.fillRect(sx+4,sy+5,pw-2,ph-2);
 lx.fillStyle=shade(col,-.35);lx.fillRect(sx+2,sy+3,pw-4,ph-4);
 lx.fillStyle=col;lx.fillRect(sx+2,sy+2-h,pw-4,ph-4);
 lx.fillStyle=shade(col,.18);lx.fillRect(sx+3,sy+2-h,pw-6,2);
 lx.fillStyle='#222b32';
 if(hor){lx.fillRect(sx+10,sy+5-h,pw-20,ph-10);lx.fillStyle=shade(col,.08);lx.fillRect(sx+14,sy+6-h,pw-28,ph-12);lx.fillStyle='#3b4f5c';lx.fillRect(sx+10,sy+5-h,3,ph-10);lx.fillRect(sx+pw-13,sy+5-h,3,ph-10);lx.fillStyle='#e6d48a';lx.fillRect(sx+2,sy+5-h,2,3);lx.fillRect(sx+2,sy+ph-10-h,2,3);lx.fillStyle='#b83228';lx.fillRect(sx+pw-4,sy+5-h,2,3);lx.fillRect(sx+pw-4,sy+ph-10-h,2,3)}
 else{lx.fillRect(sx+5,sy+10-h,pw-10,ph-20);lx.fillStyle=shade(col,.08);lx.fillRect(sx+6,sy+14-h,pw-12,ph-28);lx.fillStyle='#3b4f5c';lx.fillRect(sx+5,sy+10-h,pw-10,3);lx.fillRect(sx+5,sy+ph-13-h,pw-10,3);lx.fillStyle='#e6d48a';lx.fillRect(sx+5,sy+2-h,3,2);lx.fillRect(sx+pw-10,sy+2-h,3,2);lx.fillStyle='#b83228';lx.fillRect(sx+5,sy+ph-4-h,3,2);lx.fillRect(sx+pw-10,sy+ph-4-h,3,2)}
 lx.fillStyle='#0b0c08';lx.fillRect(sx+2,sy+ph-2,pw-4,1);
}
function buildMini(){
 const mkM=(arr,pal)=>{const c=mkC(R.W,R.H),x=c.getContext('2d'),id=x.createImageData(R.W,R.H);for(let i=0;i<R.W*R.H;i++){const v=pal[arr[i]]||[14,16,18];id.data.set([...v,255],i*4)}x.putImageData(id,0,0);return c};
 const C0={0:[58,74,40],1:[150,146,130],2:[96,78,56],3:[70,70,64],4:[90,92,76],5:[38,58,30],6:[26,28,24],7:[226,187,85]};
 const CU={0:[22,24,22],1:[168,164,148],2:[116,120,112],9:[100,170,205]};
 const CB={0:[12,14,18],1:[88,96,108],2:[54,60,68],3:[44,48,54],4:[140,120,76]};
 R.minis={0:mkM(R.map,C0)};
 if(R.map2)R.minis[1]=mkM(R.map2,CU);
 if(R.map3)R.minis[2]=mkM(R.map3,CU);
 if(R.mapB1)R.minis[-1]=mkM(R.mapB1,CB);
 R.mini=R.minis[0];
}
function walkableZ(tx,ty,z){
 if(tx<=0||ty<=0||tx>=R.W-1||ty>=R.H-1)return false;
 const zz=z||0,M=layerM(zz);if(!M)return false;
 const v=M[ty*R.W+tx];
 if(zz===0){if(solidM(v))return false}
 else if(zz<0){if(v!==2&&v!==3)return false}
 else{if(v!==2)return false}
 if(R.props){for(const p of R.props)if(p.solid&&(p.z||0)===zz&&tx>=p.x&&tx<p.x+p.w&&ty>=p.y&&ty<p.y+p.h)return false}
 return true;
}
function walkable(tx,ty){return walkableZ(tx,ty,0)}
function inLocked(tx,ty){return R.doors&&R.doors.some(d=>d.locked&&d.r&&!d.open&&tx>=d.r.x&&tx<d.r.x+d.r.w&&ty>=d.r.y&&ty<d.r.y+d.r.h)}
function randWalkZ(cx,cy,rad,minD,z){
 const zz=z||0;
 const safeFromSpawn=(x,y,md)=>{
  if(!md||!R.spawn)return true;
  const dist=hyp(x-R.spawn.x,y-R.spawn.y);
  if(dist<md)return false;
  if(zz===0&&dist<md+450&&los(R.spawn.x,R.spawn.y,x,y))return false;
  return true;
 };
 if(cx==null&&zz!==0){
  const M=layerM(zz);if(!M)return null;
  const pts=[];for(let ty=1;ty<R.H-1;ty++)for(let tx=1;tx<R.W-1;tx++)if(walkableZ(tx,ty,zz))pts.push([tx,ty]);
  if(!pts.length)return null;
  for(const mult of [1,.78]){
   for(let i=0;i<90;i++){const[tx,ty]=pick(pts),x=(tx+.5)*T,y=(ty+.5)*T;if(!safeFromSpawn(x,y,minD*mult))continue;return{x,y,z:zz}}
  }
  return null;
 }
 for(const mult of [1,.8]){
  for(let i=0;i<140;i++){const tx=ri(1,R.W-2),ty=ri(1,R.H-2);if(cx!=null&&(Math.abs(tx-cx)>rad||Math.abs(ty-cy)>rad))continue;if(!walkableZ(tx,ty,zz)||(zz===0&&inLocked(tx,ty)))continue;const x=(tx+.5)*T,y=(ty+.5)*T;if(!safeFromSpawn(x,y,minD*mult))continue;return{x,y,z:zz}}
 }
 return null
}
function randWalk(cx,cy,rad,minD){return randWalkZ(cx,cy,rad,minD,0)}

const SCAV_BODY=['#3a4f7a','#5a4a36','#555a5e','#6a2e2e','#4a5a3a','#2e2e34'],PMC_BODY=[['#6b5e44','#3a3a30','#e0b030'],['#3f4a30','#2a3020','#4a9ad8'],['#4a4f58','#24272c','#d85040']];
function scavLook(){const h=pick(['ushanka','beanie','beanie',null,null]);return{body:pick(SCAV_BODY),hat:h,hatc:h==='beanie'?pick(['#2a2a2a','#5a2020','#2a3a5a','#4a4a2a']):null,stripe:Math.random()<.4?'#d8d8d0':null,hair:pick(['#3a2a1a','#1e1a16','#6a5030'])}}
function lookOf(L,arm,helm,bag,wk,dead){return({band:L.band||null,body:L.body,stripe:L.stripe||null,glove:L.glove||null,hair:L.hair||null,vest:arm?DB[arm.k].col:null,vt:arm?DB[arm.k].vt||'soft':null,helm:helm?DB[helm.k].col:(L.hatc||null),ht:helm?DB[helm.k].ht:(L.hat||null),bag:bag?DB[bag].col:null,gun:wk?GUNLEN[DB[wk].g]:0,dead:!!dead})}
const SPR2={},hsh=(i,j)=>(((i*73856093)^(j*19349663))>>>0)%1000/1000;
function sprDir(o,a){const di=((Math.round(a/(PI/8))%16)+16)%16;const key=(o._k||(o._k=JSON.stringify(o)))+'|'+di;if(SPR2[key])return SPR2[key];
 const N=32,C=16,c=mkC(N,N),x=c.getContext('2d'),id=x.createImageData(N,N),D=id.data,an=di*PI/8,ca=Math.cos(an),sa=Math.sin(an),HX={};
 const put=(i,j,h)=>{const v=HX[h]||(HX[h]=[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)]);const p=(j*N+i)*4;D[p]=v[0];D[p+1]=v[1];D[p+2]=v[2];D[p+3]=255};
 const seg=(u,v,u1,v1,u2,v2)=>{const du=u2-u1,dv=v2-v1;const t=clamp(((u-u1)*du+(v-v1)*dv)/(du*du+dv*dv),0,1);return hyp(u-u1-du*t,v-v1-dv*t)};
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const X=i+.5-C,Y=j+.5-C,u=X*ca+Y*sa,v=-X*sa+Y*ca;let col=null;
  if(o.dead&&((u+1)/9)**2+(v/7)**2<1&&hsh(i,j)<.9)col=hsh(i+7,j+3)<.3?'#4a1410':'#5e1a14';
  if(o.bag&&u>=-7.5&&u<=-3&&Math.abs(v)<=4.5)col=u<-6.5?shade(o.bag,-.35):Math.abs(v)<1?shade(o.bag,.15):o.bag;
  const be=(u/4.6)**2+(v/6.6)**2;if(be<=1){col=v>3.5?shade(o.body,-.22):v<-3.5?shade(o.body,.1):o.body;if(o.stripe&&Math.abs(Math.abs(v)-5.2)<.6)col=o.stripe}
  if(o.vest){if(o.vt==='pc'){if(u>=-3.2&&u<=3.4&&Math.abs(v)<=5){col=o.vest;if(Math.abs(Math.abs(v)-3.6)<.5)col=shade(o.vest,.15);if(u>2&&[-3.6,-.9,1.8].some(q=>v>=q&&v<q+1.8))col=shade(o.vest,-.3)}}else if(u>=-2.6&&u<=2.6&&Math.abs(v)<=4.5)col=o.vest}
  if(!o.dead&&o.gun){for(const sv of [-1,1]){if(seg(u,v,1.5,sv*5,6,sv*1.3)<1.1)col=o.body;if(hyp(u-6.3,v-sv*1.2)<1.25)col=o.glove||'#d6b48a'}if(seg(u,v,4.5,.3,4.5+o.gun,.3)<.85)col=v<.3?'#3a3c34':'#1b1c17'}
  if(o.band&&!o.dead&&(hyp(u-1,v-5.7)<1.1||hyp(u-1,v+5.7)<1.1))col=o.band;
  const hd=hyp(u-.4,v);if(hd<3.6){const ht=o.ht;
   if(ht==='killa'){col=hd<1.7?'#32363c':'#222529';if(u>-2.6&&u<2.3&&(Math.abs(v)<.45||Math.abs(Math.abs(v)-1.6)<.42))col='#e4e2d8';if(u>2.1&&Math.abs(v)<2.1)col='#2a2e34';if(u>2.7&&Math.abs(v)<1.5)col='#090a0c';if(Math.abs(Math.abs(v)-3.2)<.6&&Math.abs(u-.5)<1.2)col='#141618'}
   else if(ht==='tagilla'){col=hd<1.6?'#524d46':'#3e3a35';if(u>2.1&&Math.abs(v)<2)col='#244a32';if(u>2.6&&Math.abs(v)<1.1)col='#4ca868';if(u<0&&v>1&&v<2.6)col='#9e2c24'}
   else if(ht==='tac'){col=hd<1.6?shade(o.helm,.18):o.helm;if(u>2.2&&Math.abs(v)<1.7)col='#20262a';if(u>2.5&&Math.abs(v)<.7)col='#4fa0c0';if(Math.abs(Math.abs(v)-3.1)<.6&&Math.abs(u-.4)<1.3)col='#15160f'}
   else if(ht==='ssh'){col=hd<1.6?shade(o.helm,.2):o.helm;if(u>2.5&&Math.abs(v)<1.5)col='#d6b48a'}
   else if(ht==='ushanka'){col=hd<1.8?'#7a5a38':'#5e4428';if(u>2.5&&Math.abs(v)<1.5)col='#d6b48a'}
   else if(ht==='beanie'){const hc=o.helm||'#2a2a2a';col=hd<1.6?shade(hc,.15):hc;if(u>2.2&&Math.abs(v)<1.5)col='#d6b48a'}
   else col=u>0?'#d6b48a':(o.hair||'#3a2a1a')}
  if(col)put(i,j,col)}
 x.putImageData(id,0,0);outline(c,'#0b0c08');return SPR2[key]=c}
function hostile(a,b){if(a===b)return false;const fa=a===P?R.pf:a.fac,fb=b===P?R.pf:b.fac;
 if(fa==='scav'&&fb==='scav'){if(a===P)return !!b.angry;if(b===P)return !!a.angry;return false}
 if(fa==='pmc'&&fb==='pmc')return(a===P?'me':a.team)!==(b===P?'me':b.team);
 if(fa==='raider'&&fb==='raider')return false;return true}
const ET={scav:{n:'스캐브',fac:'scav',hp:{head:35,thorax:85,body:330},spr:12,react:[1.1,1.7],sight:560,turn:2.6,col:'#8a7650',
 kit(){const k=wsel([['pm',2],['toz',3],['mosin',2],['sks',1.5],['mp5',1],['ak',1.2]])[0],w=mk(k);w.at=CAL_AMMO[DB[k].cal];w.mag=magCap(w);return{w,arm:Math.random()<.3?mk(wsel([['paca',3],['a6b2',2],['zhuk',.5]])[0]):null,helm:Math.random()<.2?mk('helm1'):null,bag:Math.random()<.3?'bag1':null,rolls:ri(1,3),rich:0}}},
 raider:{n:'레이더',fac:'raider',hp:{head:35,thorax:85,body:380},spr:6.5,react:[.6,.95],sight:720,turn:4,col:'#3e444e',
 kit(){const k=wsel([['ak',3],['m4',2],['mp7',1.2],['vss',.8],['svd',.6],['mp5',1]])[0],w=mk(k);w.at=CAL_AP[DB[k].cal];if(DB[k].ext&&Math.random()<.3)w.mg=DB[k].ext;for(const mk_ of ['dot','s2','comp','sup','grip','laser'].sort(()=>Math.random()-.5).slice(0,ri(1,2))){const m=mk(mk_);if(compat(w,m)&&!w.mods[DB[mk_].mt])w.mods[DB[mk_].mt]=m}w.mag=magCap(w);return{w,arm:armP(wsel([['b23',4],['gzhel',1.5],['a6b13',1.2],['tv110',.6],['jpc',.4]])[0]),helm:Math.random()<.7?mk('helm2'):mk('helm1'),bag:Math.random()<.5?'bag2':null,rolls:ri(2,4),rich:1}}},
 pmc:{n:'PMC',fac:'pmc',hp:{head:35,thorax:85,body:380},spr:5.5,react:[.55,.9],sight:800,turn:5,col:'#4a5236',
 kit(){const k=wsel([['m4',3],['ak',3],['mp7',1.2],['vss',.7],['sks',.8],['mp5',1.5],['svd',.6]])[0],w=mk(k);w.at=Math.random()<.35?CAL_AP[DB[k].cal]:CAL_AMMO[DB[k].cal];if(DB[k].ext&&Math.random()<.35)w.mg=DB[k].ext;for(const mk_ of ['dot','s2','comp','sup','grip','laser'].sort(()=>Math.random()-.5).slice(0,ri(1,3))){const m=mk(mk_);if(compat(w,m)&&!w.mods[DB[mk_].mt])w.mods[DB[mk_].mt]=m}w.mag=magCap(w);return{w,arm:armP(wsel([['b23',3],['gzhel',1.5],['a6b13',1],['korund',.4],['avs',.6],['jpc',.5],['tv110',.5],['slick',.4]])[0]),helm:mk(Math.random()<.75?'helm2':'helm1'),bag:Math.random()<.75?(Math.random()<.4?'bag3':'bag2'):null,rolls:ri(2,4),rich:1}}},
 boss:{n:'보스 콜론타이',fac:'raider',hp:{head:65,thorax:160,body:680},spr:4.8,react:[.45,.75],sight:780,turn:5.5,col:'#202b3a',
 kit(){const k=Math.random()<.6?'rpk':'pp19',w=mk(k);w.at=CAL_AP[DB[k].cal];if(DB[k].ext)w.mg=DB[k].ext;const sm=mk('holo');if(compat(w,sm))w.mods.sight=sm;w.mag=magCap(w);return{w,arm:armP(Math.random()<.6?'korund':'a6b13'),helm:mk(Math.random()<.5?'altyn':'bastion'),bag:'bag3',rolls:5,rich:1}}}};
const PMC_NAMES=['Kobra-7','Valkyrie','Berezov','Ghost_KR','Sokol-4','TarkovFox','Dima_RU','Reaper99','Mantis','Kestrel','Wolfpack','Nomad-2','Sable','Raptor','Volk','Viper-6','Raven','Jackal','Bear-11','USEC-42'];
function mkEnemy(type,x,y,team,look,z){const t=ET[type],k=t.kit();if(k.w){if(type==='scav'){k.w.maxDur=ri(72,90);k.w.dur=ri(46,k.w.maxDur)}else{k.w.maxDur=ri(88,100);k.w.dur=ri(74,k.w.maxDur)}}return{type,fac:t.fac,team:team||type,callsign:type==='boss'?'콜론타이':(type==='pmc'||type==='raider')?pick(PMC_NAMES):null,lvl:type==='boss'?60:type==='raider'?ri(28,50):type==='pmc'?ri(6,48):ri(1,15),tgt:null,look:look||(type==='scav'?scavLook():type==='boss'?{body:'#202b3a',glove:'#1a1b18',band:'#d84040'}:type==='raider'?{body:'#2e3238',glove:'#1e1f1a'}:{body:'#4a5236'}),x,y,z:z||0,linkCd:0,r:13,face:rnd(0,6.28),hp:{...t.hp},...k,state:'patrol',path:null,wait:rnd(0,3),cool:0,rel:0,burst:0,bp:0,react:0,sees:false,sightT:rnd(0,.2),alertT:0,lostT:0,strafeT:0,sd:0,stuck:0,stun:0,moving:false,dead:false,meds:type==='pmc'||type==='boss'?2:type==='raider'?1:0,nades:type==='pmc'?(Math.random()<.45?2:1):type==='boss'?2:type==='raider'?1:0,nadeCd:rnd(4,8),nadeWind:0,nadeAim:null,peekT:rnd(2.2,3.8),coverT:0,healT:0,holdT:0,shotsOnTgt:0,supp:0,role:'anchor',voT:0,coverPt:null}}
const sprOf=e=>lookOf(e.look,e.arm,e.helm,e.bag,e.w&&e.w.k,0);

function startRaid(scav){
 if(scav){BK={eq:S.eq,pockets:S.pockets};const k=ET.scav.kit();S.eq={primary:k.w,primary2:null,secondary:null,helmet:k.helm,ear:null,armor:k.arm,rig:Math.random()<.5?mk('rig1'):null,backpack:Math.random()<.6?mk('bag1'):null,eye:null,melee:null,secure:null};S.pockets=G(4,1,'pocket');
  if(isMagW(k.w)){const m=mk(k.w.mg);m.cnt=DB[m.k].cap;m.at=k.w.at;addItem(S.pockets,m)}addItem(S.pockets,mk(k.w.at,ri(15,40)));addItem(S.pockets,mk('band'));if(Math.random()<.5)addItem(S.pockets,mk('ai2'))}
 const rMod=RAID_MODS[S.raidMod||'normal']||RAID_MODS.normal;
 R={pf:scav?'scav':'pmc',plook:scav?scavLook():{body:'#5f7442',glove:'#2a3020',band:'#8bc34a'},scav,night:!!S.night,mod:rMod,mapId:S.mapSel||'gz',time:0,limit:MAPCFG[S.mapSel||'gz'].limit,cfg:MAPCFG[S.mapSel||'gz'],bullets:[],enemies:[],pings:[],sparks:[],flashes:[],nades:[],smokes:[],flashT:0,kills:0,fx:[],ft:[],vo:[],tPings:[],sqNadeCd:{},cas:[],blood:[],open:null,act:null,extT:0,hitT:0,hurtT:0,log:[],cx:0,cy:0,pathBudget:0,dead:null,lootStart:0};
 R.mp=NET.seed!=null;withSeed(NET.seed,()=>{
  (R.cfg.easy?genGZ:R.cfg.factory?genFactory:genMap)();
  if(rMod.id==='lockdown'&&R.conts){for(const c of R.conts)if(c.grid&&c.type!=='pile'&&Math.random()<.35)fill(c.grid,LT.safe,1)}
  const gzDrops=[[98,52],[68,48],[66,108],[58,125]];let dp=null;
  if(R.cfg.easy){const[dx,dy]=pick(gzDrops);dp=randWalkZ(dx,dy,4,0,0)||{x:dx*T,y:dy*T,z:0}}
  else if(!R.cfg.factory)dp=randWalk(null,null,0,500);
  if(dp)R.airdrop={x:dp.x,y:dp.y,z:0,dropAt:rMod.id==='hotdrop'?rnd(95,145):rnd(360,540),warned:false,dropped:false,smokeT:0};
  const wr=Math.random();const w0=R.cfg.factory?'clear':(wr<.55?'clear':wr<.8?'fog':'rain');
  R.weather={cur:w0,next:w0,blend:1,nextAt:R.cfg.factory?99999:rnd(140,230),lightT:0,nextBolt:rnd(10,24)};
 });NET.seed=null;buildWorld();buildMini();
 P={x:R.spawn.x,y:R.spawn.y,z:0,visualZ:0,linkCd:0,r:13,a:0,hp:{...MAXHP},bleed:{},stam:100,pain:0,wi:'primary',cool:0,rel:0,recoil:0,ads:false,sneak:false,heal:null,trig:false,moving:false,nadeCool:0,light:false,nvg:false};
 R.cx=R.camX=P.x;R.cy=R.camY=P.y;
 for(const sl of ['primary','primary2','secondary']){const w=S.eq[sl];if(w&&(!isMagW(w)||(w.mag<=0)))doLoad(w,true)}P.wi=S.eq.primary?'primary':S.eq.primary2?'primary2':'secondary';
 if(R.night){if(S.eq.helmet&&DB[S.eq.helmet.k].nvg)P.nvg=true;else if(curW()&&wst(curW()).light)P.light=true}
 const dMin=R.cfg.factory?580:1500,dMinZ=R.cfg.factory?460:1150,dMinP=R.cfg.factory?680:1800;
 for(let i=0;i<R.cfg.scav;i++){
  const sz=(R.mapB1&&i<3)?-1:(R.map2&&i>=3&&i<6)?1:(R.map3&&i===6)?2:0;
  const p=randWalkZ(null,null,0,sz===0?dMin:dMinZ,sz)||randWalk(null,null,0,dMin);
  if(p)R.enemies.push(mkEnemy('scav',p.x,p.y,null,null,p.z||0));
 }
 for(let si=0;si<(R.cfg.pmc||[]).length;si++){
  const pz_=(R.map2&&si===2&&Math.random()<.55)?1:0;
  const sp_=randWalkZ(null,null,0,pz_?dMinZ:dMinP,pz_)||randWalk(null,null,0,dMinP);
  if(!sp_)continue;
  const pc=PMC_BODY[si%PMC_BODY.length];
  for(let m=0;m<R.cfg.pmc[si];m++){
   const q=randWalkZ(sp_.x/T|0,sp_.y/T|0,3,pz_?dMinZ:dMin,sp_.z||0)||sp_;
   R.enemies.push(mkEnemy('pmc',q.x,q.y,'sq'+si,{body:pc[0],glove:pc[1],band:pc[2]},q.z||0));
  }
 }
 const rp=R.cfg.raider&&randWalk(null,null,0,dMinP);if(rp)for(let i=0;i<ri(1,2);i++){const q=randWalk(rp.x/T|0,rp.y/T|0,4,dMin);if(q)R.enemies.push(mkEnemy('raider',q.x,q.y))}
 if(rMod.id==='lockdown'){const lr=randWalk(null,null,0,1700);if(lr)for(let i=0;i<2;i++){const q=randWalk(lr.x/T|0,lr.y/T|0,4,1550)||lr;R.enemies.push(mkEnemy('raider',q.x,q.y,'lockdown'))}}
 // 그라운드 제로 보스 '콜론타이' 비활성화 (사용자 요청)
 if(false&&R.cfg.easy&&!R.mp&&Math.random()<.35){
  const bz=Math.random()<.5?1:0,bp=randWalkZ(94,102,10,400,bz)||randWalkZ(52,144,10,400,bz);
  if(bp){R.enemies.push(mkEnemy('boss',bp.x,bp.y,'boss',null,bp.z||0));const bg=randWalkZ(bp.x/T|0,bp.y/T|0,4,0,bp.z||0);if(bg)R.enemies.push(mkEnemy('raider',bg.x,bg.y,'boss',null,bg.z||0))}
 }
 R.lootStart=carriedValue();R.startItems=new Set(R.scav?[]:allItems());
 state='raid';SEL=null;paused=false;$('#pause').classList.add('hide');resize();$('#hideout').classList.add('hide');['#cv','#ui','#hud'].forEach(s=>$(s).classList.remove('hide'));if(touchMode)$('#touch').classList.remove('hide');
 showBrief();focusGame();SND.radio();fadeIn();addLog(`${R.cfg.n}${R.night?' (야간)':''} — 지도 [M]`);if(R.night)addLog(P.nvg?'야시경 가동 [N]':P.light?'손전등 켜짐 [L]':'야간 작전 — 손전등 [L] / 야시경 [N]');addLog(`작전 시작 — 탈출: ${R.exts.map(e=>e.n).join(', ')}`);save()}
let briefT=0;function showBrief(){const b=$('#brief');b.innerHTML=`<h2>${R.cfg.n}${R.night?' · 🌙 야간':''}${R.mod&&R.mod.tag?' · '+R.mod.n:''}${R.scav?' · 스캐브':''}</h2><p>탈출 지점: <span class="k">${R.exts.map(e=>e.n).join(' · ')}</span></p><p>${R.mod&&R.mod.id!=='normal'?R.mod.d+' · ':''}${R.night?'야간 작전: 시야가 좁아지지만 상자 전리품이 늘어납니다. 손전등[L]이나 야시경[N]을 활용하세요.':R.cfg.easy?'그라운드 제로(B1~3F): 계단·지하 램프로 층을 오르내리고, 지도[M]에서 B/1/2/3 키로 층별 지도를 확인하세요.':'레이더가 돌아다니는 위험 지역입니다. 소리를 줄이고 움직이세요.'}</p><small>${touchMode?'왼쪽 엄지 이동 · 오른쪽 엄지 조준(크게 밀면 사격) · 위쪽 바: 치료/장전/가방/지도':'WASD 이동 · 마우스 조준/사격 · F 뒤지기 · G 투척 · L 전등 · N 야시경 · Tab 가방 · M 지도 · H 치료'}</small><small>눌러서 닫기</small>`;b.classList.remove('hide');clearTimeout(briefT);briefT=setTimeout(()=>b.classList.add('hide'),7000)}
$('#brief').addEventListener('pointerdown',e=>{e.preventDefault();$('#brief').classList.add('hide');focusGame()});
function carriedValue(){let v=0;for(const k in S.eq)if(S.eq[k]&&k!=='secure'&&k!=='melee')v+=realSell(S.eq[k]);for(const e of S.pockets.items)v+=realSell(e.it);return v}
function exitRange(){
 if(!R||!R.isRange)return;
 closeInv();$('#brief').classList.add('hide');$('#pause').classList.add('hide');paused=false;
 if(R.bgChunks){for(const c of R.bgChunks.values())c.width=c.height=0;R.bgChunks.clear()}
 restore();state='hideout';R=null;['#cv','#ui','#hud','#touch'].forEach(s=>$(s).classList.add('hide'));$('#hideout').classList.remove('hide');refresh();toast('사격장 종료 (탄약·장비 원상 복구)')
}
function startRange(){
 if(!S.eq.primary&&!S.eq.primary2&&!S.eq.secondary)return toast('사격장에 들고 갈 무기를 먼저 장착하세요');
 BK={eq:clone(S.eq),pockets:clone(S.pockets)};
 const W=46,H=22,M=new Uint8Array(W*H),V=new Uint8Array(W*H);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){M[y*W+x]=(x===0||y===0||x===W-1||y===H-1)?1:2;V[y*W+x]=(x*7+y*13)&3}
 R={pf:'pmc',plook:{body:'#5f7442',glove:'#2a3020',band:'#8bc34a'},scav:false,night:false,isRange:true,mod:RAID_MODS.normal,time:0,limit:3600,cfg:{n:'은신처 사격장',easy:false},W,H,map:M,var:V,layers:{0:M},bldMap:{0:new Uint8Array(W*H)},links:[],blds:[],props:[],doors:[],conts:[],exts:[],zones:[],spawn:{x:5.5*T,y:11*T},bullets:[],enemies:[],pings:[],sparks:[],flashes:[],nades:[],smokes:[],flashT:0,kills:0,fx:[],ft:[],vo:[],tPings:[],sqNadeCd:{},cas:[],blood:[],open:null,act:null,extT:0,hitT:0,hurtT:0,log:[],cx:0,cy:0,pathBudget:0,dead:null,lootStart:0};
 buildWorld();buildMini();
 P={x:5.5*T,y:11*T,z:0,visualZ:0,linkCd:0,r:13,a:0,hp:{...MAXHP},bleed:{},stam:100,pain:0,wi:S.eq.primary?'primary':S.eq.primary2?'primary2':'secondary',cool:0,rel:0,recoil:0,ads:false,sneak:false,heal:null,trig:false,moving:false,nadeCool:0,light:false,nvg:false};
 R.cx=R.camX=P.x;R.cy=R.camY=P.y;
 for(const sl of ['primary','primary2','secondary']){const w=S.eq[sl];if(w){const d=DB[w.k];if(isMagW(w)&&!w.mg&&d.std)w.mg=d.std;const rk=w.at||CAL_AMMO[d.cal];LD(w);if(w.mag<=0)LDpush(w,rk,magCap(w))}}
 const specs=[
  {x:16*T,y:5.5*T,n:'10m · 3등급 표적',arm:'b23',helm:'helm1'},
  {x:24*T,y:9.2*T,n:'25m · 4등급 표적',arm:'a6b13',helm:'helm2'},
  {x:32*T,y:12.8*T,n:'35m · 5등급 표적',arm:'korund',helm:'helm2'},
  {x:40*T,y:16.5*T,n:'50m · 6등급 표적',arm:'slick',helm:'altyn'}
 ];
 for(const sp of specs){
  const dm=mkEnemy('raider',sp.x,sp.y,'dummy',{body:'#3a3d34',glove:'#1c1d18',band:'#e2bb55'},0);
  dm.isDummy=true;dm.dummyName=sp.n;dm.dummySpec=sp;dm.face=PI;dm.arm=armP(sp.arm);dm.helm=mk(sp.helm);dm.hp={head:35,thorax:85,body:330};
  R.enemies.push(dm);
 }
 state='raid';SEL=null;paused=false;$('#pause').classList.add('hide');resize();$('#hideout').classList.add('hide');['#cv','#ui','#hud'].forEach(s=>$(s).classList.remove('hide'));if(touchMode)$('#touch').classList.remove('hide');
 focusGame();SND.click();fadeIn();addLog('🎯 은신처 사격장 — 탄약 소모 없음 · [R] 무료 재장전 · [Esc] 나가기');
}
function endRaid(res){if(state!=='raid')return;if(R&&R.isRange)return exitRange();if(NET.onEnd(res))return;closeInv();$('#brief').classList.add('hide');state='result';const kills=R.kills,val=carriedValue(),gain=val-R.lootStart;const gained=allItems().filter(it=>!R.startItems.has(it)&&DB[it.k].c!=='sec');if(res==='ext')for(const it of gained)it.fir=1;const gv=gained.reduce((a,it)=>a+((DB[it.k].c==='bag'||DB[it.k].c==='rig'||DB[it.k].c==='case')?realSell({...it,grid:{items:[]},grids:null}):realSell(it)),0);
 let insCnt=0;
 if(res==='ext'){S.st.surv++;S.st.totalGain=(S.st.totalGain||0)+Math.max(0,gv);{const gain=carriedValue()-(R.lootStart||0);qBump(o=>o.t==='ext'&&(!o.map||o.map===(R.mapId||S.mapSel))&&(!o.night||R.night)&&(!o.extName||(R.extUsed&&R.extUsed.includes(o.extName)))&&(!o.k||R.kills>=o.k)&&(!o.v||gain>=o.v))};if(R.scav){depositCash();const ov=[];for(const k in S.eq)if(S.eq[k]&&!addItem(S.stash,S.eq[k]))ov.push(S.eq[k]);for(const e of S.pockets.items)if(!addItem(S.stash,e.it))ov.push(e.it);if(ov.length){S.ins=S.ins||[];S.ins.push({due:S.st.raids,items:ov})}restore()}}
 else{S.st.deaths++;if(R.scav)restore();else{if(res==='dead'){const ret=[],ir=insRate();for(const sl of INS_SLOTS){const it=S.eq[sl];if(!it||!it.ins)continue;insCnt++;if(Math.random()<ir){delete it.ins;if(DB[it.k].c==='bag'||DB[it.k].c==='rig'||DB[it.k].armRig)for(const gg of itemGrids(it))gg.items=[];ret.push(it)}}if(ret.length){S.ins=S.ins||[];S.ins.push({due:S.st.raids+insDelay(),items:ret})}}S.eq={primary:null,primary2:null,secondary:null,helmet:null,ear:null,eye:null,armor:null,rig:null,backpack:null,melee:S.eq.melee,secure:S.eq.secure};S.pockets=G(4,1,'pocket')}}
 if(genActive()){S.fac.fuel=Math.max(0,(S.fac.fuel||0)-12);if(S.fac.fuel<=0)S.fac.genOn=0}
 if(R.scav)S.scavAt=Date.now();else S.scavAt=0;
 S.st.raids++;S.st.kills+=kills;S.st.raidTime=(S.st.raidTime||0)+Math.round(R.time||0);restock();depositCash();save();
 const t={ext:['탈출 성공','#a8e070'],dead:['사망 · KIA','#e0574c'],mia:[R.quit?'작전 포기':'작전 중 실종 · MIA','#e0a24c']}[res];const lh=R.lastHit;
 $('#rt').textContent=t[0];$('#rt').style.color=t[1];
 const qrd=QS.filter(qReady);
 const fmtT=t=>`${String(Math.floor(t/60)).padStart(2,'0')}:${String(Math.floor(t%60)).padStart(2,'0')}`;
 const hitLog=R.hitLog||[],killLog=R.killLog||[],partDmg=R.partDmg||{};
 const dmgChips=Object.entries(partDmg).filter(([,v])=>v>=1).sort((a,b)=>b[1]-a[1]).map(([k,v])=>`<span class="chip">${PN[k]} -${Math.round(v)}</span>`).join('');
 const revHtml=(hitLog.length||killLog.length||(res==='dead'&&(lh||R.dead)))?`<div class="rev">${res==='dead'&&(lh||R.dead)?`<h4>사망 원인 분석</h4><div style="color:#ff9c8f;margin-bottom:4px">${R.dead==='출혈'||!lh?`${R.dead||'전투 불능'}으로 사망`:`${lh.by}${lh.w?' · '+lh.w:''}${lh.ammo?' ('+lh.ammo+')':''} → ${PN[lh.part]} -${lh.dmg||0} (${lh.pen?'관통':'방탄 저지'}${lh.dir?' · '+lh.dir:''})`}</div>`:''}${dmgChips?`<div class="chips">${dmgChips}</div>`:''}${hitLog.length?`<h4 style="margin-top:6px">최근 피격 기록 (${hitLog.length}회)</h4><div class="rlist">${hitLog.slice(-8).reverse().map(h=>`<div class="rrow"><span>[${fmtT(h.t)}] ${h.by}${h.ammo?' ('+h.ammo+')':''}</span><span style="color:${h.pen?'#ff9c8f':'#9ab0c8'}">${PN[h.part]} -${h.dmg} ${h.pen?'관통':'저지'}</span></div>`).join('')}</div>`:''}${killLog.length?`<h4 style="margin-top:6px">교전 사살 기록 (${killLog.length}명)</h4><div class="rlist">${killLog.map(k=>`<div class="rrow"><span>[${fmtT(k.t)}] ${k.n}${k.hs?' · ★헤드샷':''}</span><span style="color:#a8e070">${k.w} · ${k.dist}m</span></div>`).join('')}</div>`:''}</div>`:'';
 $('#rb').innerHTML=(res==='ext'&&gained.length?`<div class="loot">${gained.slice(0,24).map((it,i)=>`<div style="animation-delay:${.35+i*.05}s" title="${DB[it.k].n}">${imgI(it,40,40)}</div>`).join('')}</div><p style="color:#a8e070">전리품 ${gained.length}개 · 약 ₽${fmt(gv)}</p>`:'')+(res==='dead'&&lh?`<p style="color:#ff9c8f">${R.dead==='출혈'?'출혈로 사망':`${lh.by}${lh.w?' ('+lh.w+')':''}에게 ${PN[lh.part]} 피격`}</p>`:'')+`<p>${R.cfg.n}${R.night?' · 🌙 야간':''}${R.mod?' · '+R.mod.n:''} · 작전 시간 ${Math.floor(R.time/60)}분 ${Math.floor(R.time%60)}초 · 사살 ${kills}</p>`+(res==='ext'?`<p>${R.scav?'가져온 전리품 전부 창고로 이동':'소지품 가치 ₽'+fmt(val)+(gain>0?` (전리품 +₽${fmt(gain)})`:'')}</p>`:`<p>${R.dead?R.dead+'에게 사망':'시간 초과'} — ${R.scav?'스캐브 장비만 잃었습니다':'보안 컨테이너를 뺀 장비를 잃었습니다'}</p>`)+revHtml+(qrd.length?`<p style="color:#f0c850">퀘스트 보고 가능: ${qrd.map(q=>'「'+q.n+'」').join(' ')}</p>`:'')+(insCnt?`<p style="color:var(--ac)">프라퍼가 보험 장비 ${insCnt}개 회수를 시도합니다 (다음 레이드 후 도착)</p>`:'')+(res==='dead'&&!R.scav&&S.presets&&S.presets.length?`<p style="margin-top:8px"><button id="rPreset" class="pri">저장 프리셋으로 원클릭 복구</button></p>`:'');
 const freeRaidCanvas=()=>{if(!R)return;if(R.bgChunks){for(const c of R.bgChunks.values())c.width=c.height=0;R.bgChunks.clear()}if(R.blds)for(const b of R.blds)if(b.roofC){b.roofC.width=b.roofC.height=0;b.roofC=null}for(const k of ['bg2','bg3','bgB1'])if(R[k]){if(R[k].clear)R[k].clear();else if(R[k].c)R[k].c.width=R[k].c.height=0;R[k]=null}};
 const rpBtn=$('#rPreset');if(rpBtn)rpBtn.onclick=()=>{const pr=S.presets[S.lastPreset||0]||S.presets[0];$('#res').classList.add('hide');freeRaidCanvas();state='hideout';R=null;$('#hideout').classList.remove('hide');if(pr)equipPreset(pr,true,S.lastPreset||0);else refresh()};
 $('#pause').classList.add('hide');paused=false;$('#res').classList.remove('hide');(res==='ext'?SND.win:res==='dead'?SND.die:SND.mia)();['#cv','#ui','#hud','#touch'].forEach(s=>$(s).classList.add('hide'))}
function restore(){if(BK){S.eq=BK.eq;S.pockets=BK.pockets;BK=null}}
$('#rok').onclick=()=>{$('#res').classList.add('hide');if(R){if(R.bgChunks){for(const c of R.bgChunks.values())c.width=c.height=0;R.bgChunks.clear()}if(R.blds)for(const b of R.blds)if(b.roofC){b.roofC.width=b.roofC.height=0;b.roofC=null}for(const k of ['bg2','bg3','bgB1'])if(R[k]){if(R[k].clear)R[k].clear();else if(R[k].c)R[k].c.width=R[k].c.height=0;R[k]=null}}state='hideout';R=null;$('#hideout').classList.remove('hide');refresh()};
const DEPLOY_NODES=[
 {id:'gz',n:'그라운드 제로',x:61,y:11,open:1,diff:'입문 · 2.5D 다층(B1~3F)',ds:'타르코프 중심가 초입. 7대 랜드마크와 지하 터널, 6개 탈출구가 있는 핵심 도심 전장.'},
 {id:'labs',n:'연구소',x:38,y:16,open:0,diff:'최상급 · 키카드 전용',ds:'테라그룹 지하 비밀 연구 시설. 중무장 레이더가 지키는 고위험 실내 구역.'},
 {id:'streets',n:'타르코프 시내',x:63,y:21,open:0,diff:'상급 · 대규모 시가전',ds:'타르코프 도심 핵심 구역. 고층 빌딩과 골목길이 얽힌 대규모 시가전 지역.'},
 {id:'interchange',n:'인터체인지',x:66,y:31,open:0,diff:'중상급 · 대형 쇼핑몰',ds:'ULTRA 대형 쇼핑몰과 외곽 고속도로 교차로. 어두운 실내 교전이 특징.'},
 {id:'woods',n:'삼림',x:31,y:36,open:0,diff:'중급 · 장거리 산림전',ds:'제재소와 울창한 침엽수림. 은폐와 저격 교전이 주를 이루는 광활한 야외 맵.'},
 {id:'customs',n:'세관',x:59,y:39,open:0,diff:'초중급 · 기숙사/공단',ds:'초반 핵심 퀘스트 무대. 기숙사 근접전과 건설현장·유조차 중거리 교전 지역.'},
 {id:'ruin',n:'폐허 도시',x:40,y:51,open:1,diff:'상급 · 레이더 출몰',ds:'무너진 시가지와 레이더 순찰 구역. 고가 전리품과 치열한 교전이 기다립니다.'},
 {id:'factory',n:'공장',x:52,y:52,open:1,diff:'초고속 CQB · 다층(B1~2F)',ds:'폐쇄된 화학 공장 내부. 좁은 통로와 복층(B1~2F) 구조의 15분 초근접 전면전 구역.'},
 {id:'reserve',n:'리저브',x:19,y:61,open:0,diff:'상급 · 군사 기지',ds:'지하 벙커와 군수 창고가 밀집한 폐쇄 군사 기지.'},
 {id:'lighthouse',n:'등대',x:16,y:76,open:0,diff:'최상급 · 해안/정수장',ds:'서부 해안도로와 로그(Rogue) 기지. 장거리 저격과 우회 침투 지역.'},
 {id:'shoreline',n:'해안선',x:30,y:88,open:0,diff:'중상급 · 리조트/해안',ds:'요양원 리조트와 남부 해안 마을. 다양한 루팅과 중장거리 교전 지역.'},
 {id:'terminal',n:'터미널',x:52,y:85,open:0,diff:'최종 구역 · 항만',ds:'봉쇄구역 탈출 최종 관문 항만 터미널.'}
];
const DEPLOY_EDGES=[['gz','streets'],['streets','interchange'],['interchange','customs'],['customs','factory'],['factory','ruin'],['labs','woods'],['woods','ruin'],['ruin','reserve'],['reserve','lighthouse'],['lighthouse','shoreline'],['shoreline','terminal'],['woods','gz']];
let deployScav=false,deployPick='gz',deployBgReady=false;
function drawDeployBg(){
 if(deployBgReady)return;deployBgReady=true;
 const cv=$('#dmapCv');if(!cv)return;const g=cv.getContext('2d'),W=cv.width,H=cv.height;
 // 위성/항공 전술 지도 배경 (타르코프 연안·도심·삼림 톤)
 g.fillStyle='#141812';g.fillRect(0,0,W,H);
 // 미세 위성 지형 노이즈
 let sd=1337;const rn=()=>((sd=(sd*16807)%2147483647)/2147483647);
 for(let i=0;i<220;i++){
  const x=rn()*W,y=rn()*H,r=18+rn()*56;
  const rg=g.createRadialGradient(x,y,2,x,y,r);
  rg.addColorStop(0,rn()<.45?'rgba(38,44,32,.22)':'rgba(10,13,9,.28)');
  rg.addColorStop(1,'rgba(0,0,0,0)');
  g.fillStyle=rg;g.beginPath();g.arc(x,y,r,0,PI*2);g.fill();
 }
 // 서쪽·남쪽 해안선 및 바다 (타르코프 핀란드만 연안)
 g.save();g.beginPath();
 g.moveTo(0,H*.48);g.quadraticCurveTo(W*.13,H*.56,W*.14,H*.74);
 g.quadraticCurveTo(W*.16,H*.86,W*.31,H*.94);g.lineTo(W*.46,H);g.lineTo(0,H);g.closePath();
 g.fillStyle='#080c0f';g.fill();
 g.strokeStyle='rgba(120,126,112,.38)';g.lineWidth=7;g.stroke();
 g.strokeStyle='rgba(170,174,158,.24)';g.lineWidth=2;g.stroke();g.restore();
 // 내륙 강·수로
 g.strokeStyle='rgba(10,16,20,.85)';g.lineWidth=11;g.lineCap='round';
 g.beginPath();g.moveTo(W*.43,0);g.bezierCurveTo(W*.42,H*.32,W*.45,H*.62,W*.46,H);g.stroke();
 // 주요 간선 도로·고속도로망
 const drawRoad=(pts,w,col)=>{g.strokeStyle=col;g.lineWidth=w;g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x*W,y*H):g.moveTo(x*W,y*H));g.stroke()};
 drawRoad([[.46,0],[.46,.45],[.45,.95]],3.5,'rgba(82,86,74,.52)');
 drawRoad([[.12,.14],[.42,.35],[.66,.32],[.96,.18]],2.6,'rgba(78,82,70,.42)');
 drawRoad([[.18,.62],[.44,.52],[.64,.40],[.88,.54]],2.2,'rgba(72,76,65,.38)');
 drawRoad([[.15,.52],[.17,.78],[.32,.89],[.56,.86],[.86,.74]],2.2,'rgba(78,82,72,.38)');
 // 도시 블록·산업단지 위성 격자 실루엣
 const city=(cx,cy,rad,cnt)=>{
  g.save();g.translate(cx*W,cy*H);g.rotate((rn()-.5)*.5);
  for(let i=0;i<cnt;i++){
   const bx=(rn()-.5)*rad*W,by=(rn()-.5)*rad*H,bw=4+rn()*14,bh=3+rn()*10;
   g.fillStyle=rn()<.3?'rgba(108,112,98,.26)':'rgba(54,58,48,.34)';
   g.fillRect(bx,by,bw,bh);
   if(rn()<.22){g.strokeStyle='rgba(140,142,126,.22)';g.lineWidth=.7;g.strokeRect(bx,by,bw,bh)}
  }
  g.restore();
 };
 city(.61,.13,.22,120);city(.39,.17,.16,75);city(.65,.31,.18,90);
 city(.58,.40,.18,80);city(.42,.52,.18,85);city(.20,.61,.14,55);
 city(.54,.84,.16,65);city(.15,.22,.16,50);
 // 전술 위성 격자선
 g.strokeStyle='rgba(170,180,150,.055)';g.lineWidth=1;
 for(let x=0;x<W;x+=64){g.beginPath();g.moveTo(x,0);g.lineTo(x,H);g.stroke()}
 for(let y=0;y<H;y+=64){g.beginPath();g.moveTo(0,y);g.lineTo(W,y);g.stroke()}
 // 가장자리 비네트 및 대기 연무(안개)
 const vg=g.createRadialGradient(W*.48,H*.46,W*.18,W*.5,H*.5,W*.72);
 vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(4,6,4,.78)');
 g.fillStyle=vg;g.fillRect(0,0,W,H);
 // 우하단·상단 은은한 위성 구름 실루엣
 for(const[cx,cy,r,al]of[[.88,.86,.32,.36],[.48,.04,.22,.18],[.66,.16,.16,.14]]){
  const cg=g.createRadialGradient(cx*W,cy*H,4,cx*W,cy*H,r*W);
  cg.addColorStop(0,`rgba(195,200,185,${al})`);cg.addColorStop(1,'rgba(0,0,0,0)');
  g.fillStyle=cg;g.beginPath();g.arc(cx*W,cy*H,r*W,0,PI*2);g.fill();
 }
}
function closeDeploy(){$('#deploy').classList.add('hide')}
function openDeploy(scav){
 if(scav){const rem=scavRemain();if(rem>0){const mm=Math.floor(rem/60),ss=rem%60;return toast(`스캐브 출격 대기 ${mm}분 ${ss}초 (PMC 1판 완료 시 즉시 초기화)`)}}
 deployScav=!!scav;
 deployPick=S.mapSel||'gz';
 drawDeployBg();
 renderDeploy();
 $('#deploy').classList.remove('hide');
 SND.whoosh();
}
function renderDeploy(){
 const nd=DEPLOY_NODES.find(n=>n.id===deployPick)||DEPLOY_NODES[0];
 // 점선 연결 노선 SVG
 const byId=Object.fromEntries(DEPLOY_NODES.map(n=>[n.id,n]));
 $('#droutes').innerHTML=DEPLOY_EDGES.map(([a,b])=>{
  const A=byId[a],B=byId[b],hi=(a===deployPick||b===deployPick);
  return `<line x1="${A.x}" y1="${A.y}" x2="${B.x}" y2="${B.y}" class="${hi?'hi':''}"/>`;
 }).join('');
 // 지도 핀 렌더
 const pins=$('#dpins');pins.innerHTML='';
 for(const loc of DEPLOY_NODES){
  const actQ=QS.filter(q=>!qDone(q.id)&&S.q[q.id]&&!q.mapLock&&q.obs.some(o=>o.map===loc.id)).length;
  const b=el('button','dpin'+(loc.id===deployPick?' sel':'')+(loc.open?'':' lock'));
  b.style.left=loc.x+'%';b.style.top=loc.y+'%';
  b.innerHTML=(loc.open?'<span class="dot"></span>':'<span class="lk">🔒</span>')+`<span>${loc.n}</span>`+(actQ?`<span class="qdot">★${actQ}</span>`:'');
  b.onclick=()=>{deployPick=loc.id;if(loc.open){S.mapSel=loc.id;save()}SND.click();renderDeploy()};
  pins.append(b);
 }
 // 우측 브리핑 패널
 const side=$('#dside');side.innerHTML='';
 const hd=el('div','dh');
 hd.innerHTML=`<h2>${deployScav?'스캐브 출격 · 작전 지역':'PMC 출격 · 작전 지역'}</h2>`;
 const xb=el('button','','✕');xb.style.cssText='min-height:28px;padding:1px 9px 3px';xb.onclick=closeDeploy;hd.append(xb);
 side.append(hd);

 const cfg=MAPCFG[nd.id];
 const actQs=nd.open?QS.filter(q=>!qDone(q.id)&&S.q[q.id]&&!q.mapLock&&q.obs.some(o=>o.map===nd.id)):[];
 const lockQs=!nd.open?QS.filter(q=>q.mapLock===nd.id):[];
 const card=el('div','dcard');
 card.innerHTML=`<div style="display:flex;justify-content:space-between;align-items:center;gap:6px"><b>${nd.n}</b><span style="font-size:12px;color:${nd.open?'#a8e070':'#e0a24c'}">${nd.open?'● 출격 가능':'🔒 출시 예정'}</span></div>
  <div class="hint">${nd.ds}</div>
  <div class="dmeta"><span>${nd.diff}</span>${cfg?`<span>제한 ${Math.round(cfg.limit/60)}분</span><span>스캐브 ${cfg.scav} · PMC ${(cfg.pmc||[]).reduce((a,b)=>a+b,0)}</span>`:''}</div>
  ${actQs.length?`<div style="font-size:12px;color:#f0c850">★ 진행 중 퀘스트 ${actQs.length}개: ${actQs.slice(0,2).map(q=>q.n).join(', ')}${actQs.length>2?' 외':''}</div>`:''}
  ${lockQs.length?`<div style="font-size:12px;color:var(--dim)">잠금 퀘스트 ${lockQs.length}개 대기 중 (추후 맵 업데이트 시 해금)</div>`:''}`;
 side.append(card);

 if(nd.open){
  // 시간대 선택
  const ts=el('div','dsec');ts.append(el('label','','작전 시간대'));
  const tr=el('div','drow');
  for(const[nv,lb]of[[0,'☀ 주간 (표준)'],[1,'🌙 야간 (전리품↑)']]){
   const tb=el('button',(S.night?1:0)===nv?'on':'',lb);
   tb.onclick=()=>{S.night=nv;save();renderDeploy();renderHideout()};tr.append(tb);
  }
  ts.append(tr);side.append(ts);

  // 작전 변주 선택
  const ms=el('div','dsec');ms.append(el('label','','작전 변주 (모디파이어)'));
  const mr=el('div','drow');
  for(const mk_ of Object.keys(RAID_MODS)){
   const md=RAID_MODS[mk_];
   const mb=el('button',(S.raidMod||'normal')===mk_?'on':'',md.n);
   mb.title=md.d;
   mb.onclick=()=>{S.raidMod=mk_;save();renderDeploy();renderHideout()};mr.append(mb);
  }
  ms.append(mr,el('div','hint',(RAID_MODS[S.raidMod||'normal']||RAID_MODS.normal).d));
  side.append(ms);

  // PMC 출격 점검 (인라인 표시)
  const pf=!deployScav?preflight():{iss:[],need:[]};
  if(pf.iss.length){
   const wn=el('div','dwarn');
   wn.innerHTML=`<b>출격 전 점검</b><ul>${pf.iss.map(x=>`<li>${x}</li>`).join('')}</ul>`;
   side.append(wn);
  }

  // 하단 출격 버튼
  const ft=el('div','dfoot');
  if(!deployScav&&pf.need.length){
   const cost=needCost(pf.need);
   const ab=el('button','pri',`부족분 보충 후 출격 ₽${fmt(cost)}`);
   ab.disabled=S.money<cost;
   ab.onclick=()=>{autoBuy(pf.need);closeDeploy();startRaid(false)};
   ft.append(ab);
  }
  const go=el('button',pf.need.length?'':'pri',deployScav?'스캐브 출격 개시 ▶':'작전 출격 개시 ▶');
  go.onclick=()=>{S.mapSel=nd.id;save();closeDeploy();startRaid(deployScav)};
  ft.append(go);
  side.append(ft);
 }else{
  const ft=el('div','dfoot');
  const dis=el('button','','🔒 추후 업데이트 예정 지역');dis.disabled=true;
  ft.append(dis);side.append(ft);
 }
}
const DEV={on:false,god:false,infAmmo:false,hud:false};
try{if(sessionStorage.getItem('bs_dev')==='1')DEV.on=true}catch(e){}
function updDevBtn(){const b=$('#devb');if(b){b.textContent=DEV.on?'DEV ✓':'DEV';b.classList.toggle('on',DEV.on);b.style.opacity=DEV.on?'1':'.7'}}
function openDev(){
 if(!DEV.on){
  modal('개발자 모드 인증',`<p class="hint" style="margin:0 0 8px">접근 암호를 입력하세요.</p><input id="devPw" type="password" inputmode="numeric" maxlength="12" placeholder="암호 입력" style="width:100%;padding:8px 10px;background:#0a0c08;color:#f0ecd8;border:2px solid #3c4230;font:700 16px Galmuri11,monospace;letter-spacing:4px">`,[['취소','',null],['잠금 해제','pri',()=>{
   const v=($('#devPw')&&$('#devPw').value||'').trim();
   if(v==='0508'){DEV.on=true;try{sessionStorage.setItem('bs_dev','1')}catch(e){}updDevBtn();SND.unlock();toast('개발자 모드 활성화됨');setTimeout(openDev,30)}
   else{SND.err();toast('암호가 올바르지 않습니다')}
  }]]);
  setTimeout(()=>{const ip=$('#devPw');if(ip){ip.focus();ip.onkeydown=e=>{if(e.key==='Enter'){const ok=$('#mbox button.pri');if(ok)ok.click()}}}},30);
  return;
 }
 const inRaid=state==='raid'&&!!R;
 const body=`<div style="display:flex;flex-direction:column;gap:8px;max-height:66vh;overflow-y:auto">
  <div style="font-size:12px;color:var(--ac)">은신처 · 경제 · 진행</div>
  <div style="display:flex;flex-wrap:wrap;gap:5px">
   <button id="dvM1">+₽1,000,000</button>
   <button id="dvM2">+₽10,000,000</button>
   <button id="dvLL">상인 전부 LL3</button>
   <button id="dvFac">시설 전부 최대</button>
   <button id="dvScav">스캐브 쿨 초기화</button>
   <button id="dvQ">진행 퀘스트 완료</button>
   <button id="dvKit" class="pri">6등급 풀세팅 지급</button>
  </div>
  ${inRaid?`<div style="font-size:12px;color:#a8e070;margin-top:4px">레이드 실시간 치트 · 디버그</div>
  <div style="display:flex;flex-wrap:wrap;gap:5px">
   <button id="dvGod" class="${DEV.god?'on':''}">무적(GOD): ${DEV.god?'ON':'OFF'}</button>
   <button id="dvInf" class="${DEV.infAmmo?'on':''}">무한 탄약·스태미나: ${DEV.infAmmo?'ON':'OFF'}</button>
   <button id="dvHud" class="${DEV.hud?'on':''}">디버그 HUD: ${DEV.hud?'ON':'OFF'}</button>
   <button id="dvHeal">전체 회복</button>
   <button id="dvAir">즉시 공중 보급</button>
   <button id="dvKill">적 전부 사살</button>
   <button id="dvExt" class="pri">즉시 탈출 성공</button>
  </div>
  <div style="display:flex;gap:5px;flex-wrap:wrap;align-items:center">
   <span class="hint">층 이동:</span>
   <button class="dvZ" data-z="-1">B1</button><button class="dvZ" data-z="0">1F</button><button class="dvZ" data-z="1">2F</button><button class="dvZ" data-z="2">3F</button>
  </div>`:''}
  <div style="font-size:12px;color:var(--ac);margin-top:4px">아이템 즉시 생성 (창고 지급)</div>
  <input id="dvFind" type="text" placeholder="아이템 이름 또는 키 검색 (예: hk416, slick, ledx, propital)" style="width:100%;padding:6px 8px;background:#0a0c08;color:#f0ecd8;border:1px solid #3c4230;font:13px Galmuri11,monospace">
  <div id="dvList" style="display:flex;flex-wrap:wrap;gap:4px;max-height:140px;overflow-y:auto"></div>
 </div>`;
 modal('⚙ 개발자 모드 (DEV)',body,[['잠금(끄기)','red',()=>{DEV.on=false;DEV.god=false;DEV.infAmmo=false;DEV.hud=false;try{sessionStorage.removeItem('bs_dev')}catch(e){}updDevBtn();toast('개발자 모드 해제')}],['닫기','pri',null]]);
 $('#mbox').style.maxWidth='540px';
 const on=(id,fn)=>{const el_=$('#'+id);if(el_)el_.onclick=fn};
 on('dvM1',()=>{S.money+=1e6;save();refresh();toast('+₽1,000,000')});
 on('dvM2',()=>{S.money+=1e7;save();refresh();toast('+₽10,000,000')});
 on('dvLL',()=>{for(const k of Object.keys(TRD)){const t=trState(k);t.rep=5;t.spent=5e6}save();refresh();toast('모든 상인 신뢰도 LL3 달성')});
 on('dvFac',()=>{S.fac={stash:4,bench:3,med:3,gen:2,range:1};S.stash.h=70;save();refresh();toast('은신처 모든 시설 최대치 완료')});
 on('dvScav',()=>{S.scavAt=0;save();refresh();toast('스캐브 쿨타임 초기화')});
 on('dvQ',()=>{S.q=S.q||{};let n=0;for(const q of QS){const st=S.q[q.id];if(st&&st.s==='a'){st.p=q.obs.map(o=>o.n||1);n++}}save();refresh();toast(n?`진행 중 퀘스트 ${n}개 목표 달성 완료`:'진행 중인 퀘스트가 없습니다')});
 on('dvKit',()=>{
  const w=mk('hk416');w.at='a556ap';w.mag=magCap(w);
  for(const[sl,k]of[['sight','s2'],['muzzle','sup'],['grip','grip'],['tac','laser']]){const m=mk(k);if(compat(w,m))w.mods[sl]=m}
  const ar=armP('slick'),hm=mk('altyn'),bg=mk('bag3'),rg=mk('rig3');
  for(const it of [w,ar,hm,bg,rg,mk('a556ap',60),mk('a556ap',60),mk('propital'),mk('etg'),mk('sj6'),mk('zagustin'),mk('grizzly'),mk('surv12'),mk('f1'),mk('f1'),mk('flare_g')])addItem(S.stash,it);
  save();refresh();SND.win();toast('6등급 풀세팅 창고 지급 완료');
 });
 if(inRaid){
  on('dvGod',()=>{DEV.god=!DEV.god;toast('무적 모드: '+(DEV.god?'ON':'OFF'));openDev()});
  on('dvInf',()=>{DEV.infAmmo=!DEV.infAmmo;toast('무한 탄약·스태미나: '+(DEV.infAmmo?'ON':'OFF'));openDev()});
  on('dvHud',()=>{DEV.hud=!DEV.hud;toast('디버그 HUD: '+(DEV.hud?'ON':'OFF'));openDev()});
  on('dvHeal',()=>{P.hp={...MAXHP};P.bleed={};P.stam=100;P.pain=180;addLog('[DEV] 전체 체력·출혈 복구');toast('체력·출혈 즉시 복구')});
  on('dvAir',()=>{if(R.airdrop){R.airdrop.dropAt=R.time+1;R.airdrop.warned=true;R.airdrop.dropped=false;toast('1초 후 공중 보급 투하!')}else toast('현재 맵에 보급 예약 없음')});
  on('dvKill',()=>{let c=0;for(const e of R.enemies)if(!e.dead&&!e.isDummy){killE(e,false,true,P,false);c++}toast(`적 ${c}명 즉시 사살`)});
  on('dvExt',()=>{$('#modal').classList.add('hide');paused=false;$('#pause').classList.add('hide');endRaid('ext')});
  document.querySelectorAll('.dvZ').forEach(b=>{b.onclick=()=>{const z=+b.dataset.z;if(!R.layers||!R.layers[z])return toast(`${Z_NAME(z)} 레이어 없음`);P.z=z;P.visualZ=z;addLog(`[DEV] ${Z_NAME(z)} 이동`);toast(`${Z_NAME(z)}로 이동`)}});
 }
 const renderList=q=>{
  const box=$('#dvList');if(!box)return;box.innerHTML='';
  const ql=(q||'').trim().toLowerCase();
  const ks=Object.keys(DB).filter(k=>!ql||k.toLowerCase().includes(ql)||(DB[k].n&&DB[k].n.toLowerCase().includes(ql))||(DB[k].s&&DB[k].s.toLowerCase().includes(ql))).slice(0,36);
  for(const k of ks){
   const d=DB[k],bt=el('button','',d.s||d.n);bt.style.cssText='min-height:26px;padding:1px 7px 3px;font-size:12px';bt.title=`${d.n} (${k})`;
   bt.onclick=()=>{const it=mk(k,d.st||1);if(addItem(S.stash,it)){SND.buy();save();refresh();toast(`${d.n}${d.st>1?' ×'+d.st:''} 창고 지급`)}else toast('창고 공간이 부족합니다')};
   box.append(bt);
  }
 };
 renderList('');
 const inp=$('#dvFind');if(inp)inp.oninput=()=>renderList(inp.value);
}
$('#devb').onclick=openDev;
$('#devp').onclick=()=>{openDev()};
setTimeout(updDevBtn,0);
addEventListener('keydown',e=>{if(e.key==='F9'){e.preventDefault();openDev()}});
$('#deploy').addEventListener('pointerdown',e=>{if(e.target===$('#deploy'))closeDeploy()});
$('#goPMC').onclick=()=>openDeploy(false);
$('#goScav').onclick=()=>openDeploy(true);
function ejectCase(sh){const a=P.a+PI/2+rnd(-.35,.35),v=rnd(90,150);R.cas.push({x:P.x+Math.cos(P.a)*8,y:P.y+Math.sin(P.a)*8,z:P.z||0,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:0,sh:!!sh});if(R.cas.length>140)R.cas.shift()}
function addBlood(x,y,n,z){const zz=z!=null?z:(P?P.z||0:0);for(let i=0;i<n;i++)R.blood.push({x:x+rnd(-12,12),y:y+rnd(-12,12),z:zz,c:Math.random()<.5?'#5e1a14':'#7a2018',s:Math.random()<.3?2:1});if(R.blood.length>500)R.blood.splice(0,R.blood.length-500)}
function addLog(t){R.log.push({t,life:6});if(R.log.length>5)R.log.shift()}

