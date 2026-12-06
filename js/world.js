"use strict";
const chunkGroundPool=[];
const chunkLayerPool=[];
function getGroundCanvas(){
  const c=chunkGroundPool.pop();
  if(c){if(c.width!==256)c.width=256;if(c.height!==256)c.height=256;return c;}
  const n=document.createElement('canvas');n.width=256;n.height=256;return n;
}
function getLayerCanvas(px){
  const c=chunkLayerPool.pop();
  if(c){if(c.width!==px)c.width=px;if(c.height!==px)c.height=px;return c;}
  const n=document.createElement('canvas');n.width=px;n.height=px;return n;
}
let chunkBudgetMs = 0;
// SEC/PERF: жёсткий лимит объектов на чанк — защита от раздувания памяти на «плохих» сидах
const MAX_CHUNK_OBJS = 60;
const _gridH = new Float32Array(4096);
const _gridBridge = new Uint8Array(4096);
const _gridPath = new Uint8Array(4096);
function tryChunkAt(cx,cy){
  const key=cx+','+cy;
  const cached=chunks.get(key);
  if(cached)return cached;
  if(chunkBudgetMs<=0)return null;
  const t0=performance.now();
  // SEC: снапшот глобальных гридов — при превышении бюджета восстанавливаем, чтобы не портить соседние чанки
  const hSnap=_gridH.slice(),bSnap=_gridBridge.slice(),pSnap=_gridPath.slice();
  const made=chunkAt(cx,cy);
  const dt=performance.now()-t0,heavy=dt>16;
  if(made&&heavy){_gridH.set(hSnap);_gridBridge.set(bSnap);_gridPath.set(pSnap);made.heavy=true;}
  chunkBudgetMs-=dt;
  return made;
}
const POI_CELL = 1280;
const POI_SPAWN_CLEAR_RADIUS = 125;
const POI_FOOT_W = 140, POI_FOOT_H = 110;
const POI_MAX_R = 120;
const poiCells = new Map();
function recycleAllChunks(){
  for(const v of chunks.values())recycleChunkCanvas(v);
  chunks.clear();
}
function recycleChunkCanvas(v){
  if(!v)return;
  if(v.g){if(chunkGroundPool.length<45)chunkGroundPool.push(v.g);v.g=null;}
  for(const k of ['_s','_c']){
    const cv2=v[k];
    if(cv2){if(chunkLayerPool.length<90)chunkLayerPool.push(cv2);v[k]=null;}
  }
}
﻿function invalidateBakedChunks(){
  if(typeof chunks==='undefined'||!chunks)return;
  chunkLayerPool.length=0;
  for(const c of chunks.values()){
    if(!c)continue;
    c._s=null;
    c._c=null;
    c._bakeScale=null;
    if(c.objs)for(const o of c.objs){o.isBaked=false;o.isBakedTop=false;}
    c.dirty=true;
  }
}
function treeLeafBlobs(size,rng,style){
  const blobs=[{dx:0,dy:0,r:size*.62}];
  for(let j=0;j<4;j++){const ba=rng()*TAU,bd=size*(.18+rng()*.22),r=size*(.46+rng()*.2);blobs.push({dx:Math.cos(ba)*bd,dy:Math.sin(ba)*bd,r});}
  return blobs;
}

function poiSafe(x,y){
  if(heightAt(x,y)<.41)return false;
  for(let i=0;i<24;i++){
    const a=TAU*i/24,qx=x+Math.cos(a)*160,qy=y+Math.sin(a)*160;
    if(waterAt(qx,qy,heightAt(qx,qy)))return false;
  }
  return true;
}
function poiLandPoint(gx,gy,x,y){
  const home=gx===0&&gy===0;
  if(poiSafe(x,y)&&(home||Math.hypot(x,y)>=260))return{x,y};
  const minX=gx*POI_CELL+140,maxX=(gx+1)*POI_CELL-140,minY=gy*POI_CELL+140,maxY=(gy+1)*POI_CELL-140;
  const fits=(qx,qy)=>qx>=minX&&qx<=maxX&&qy>=minY&&qy<=maxY&&(home||Math.hypot(qx,qy)>=260);
  const a0=hash2(gx,gy,seed+503)*TAU;
  for(let r=48,step=0;r<=520&&step<16;r+=48,step++){
    const steps=12+step*2;
    for(let i=0;i<steps;i++){
      const a=a0+TAU*i/steps,qx=x+Math.cos(a)*r,qy=y+Math.sin(a)*r;
      if(fits(qx,qy)&&poiSafe(qx,qy))return{x:qx,y:qy};
    }
  }
  const cand=[];
  for(let iy=0;iy<4;iy++)for(let ix=0;ix<4;ix++){
    const qx=gx*POI_CELL+110+ix*290+(hash2(gx*4+ix,gy*4+iy,seed+506)-.5)*60;
    const qy=gy*POI_CELL+110+iy*290+(hash2(gx*4+ix,gy*4+iy,seed+507)-.5)*60;
    if(fits(qx,qy))cand.push({x:qx,y:qy,k:hash2(gx*4+ix,gy*4+iy,seed+508)});
  }
  cand.sort((a,b)=>a.k-b.k);
  for(const q of cand)if(poiSafe(q.x,q.y))return{x:q.x,y:q.y};
  return null;
}
function poiType(gx,gy,x,y){
  const b=biomeInfo(x,y).b,r=hash2(gx,gy,seed+504);
  if(b==='snow')return 'arctic';
  if(b==='desert')return r<.72?'outpost':'ruins';
  if(b==='savanna')return r<.55?'outpost':'ruins';
  if(b==='swamp')return 'camp';
  if(b==='taiga')return r<.58?'checkpoint':r<.82?'well':'camp';
  if(b==='autumn')return r<.38?'checkpoint':r<.72?'ruins':'well';
  return r<.32?'checkpoint':r<.58?'camp':r<.82?'ruins':'well';
}
function poiLayout(p){
  const rng=mulberry32((hash2(p.gx,p.gy,seed+601)*4294967295)>>>0);
  const ang=0;
  const walls=[],props=[],q=(dx,dy)=>({x:p.x+dx,y:p.y+dy});
  const W=(dx,dy,w,h,mat,kind)=>{if(walls.length+props.length>=MAX_CHUNK_OBJS)return;const z=q(dx,dy);walls.push({kind:kind||'wall',x:z.x,y:z.y,w,h,ang:0,mat});};
  const P=(kind,dx,dy,size,extra)=>{if(walls.length+props.length>=MAX_CHUNK_OBJS)return;const z=q(dx,dy);props.push(Object.assign({},extra||{},{kind,x:z.x,y:z.y,size,ph:rng()*TAU,ang:0}));};
  const barrel=(dx,dy,extra)=>P('barrel',dx,dy,12,Object.assign({hitR:10,solid:true,hp:34,dead:false},extra||{}));
  const crate=(dx,dy)=>P('crate',dx,dy,13,{hitR:9,solid:true,hp:26,dead:false});
  const lamp=(dx,dy,h,bright)=>P('lamp',dx,dy,8,{hitR:6.5,solid:true,h:h||36,hp:20,maxhp:20,dead:false,broken:false,bright:!!bright});
  const fire=(dx,dy,extra)=>P('fire',dx,dy,14,Object.assign({logs:[rng()*TAU,rng()*TAU,rng()*TAU]},extra||{}));
  if(p.type==='checkpoint'){
    W(-70,-68,52,14,'sandbag','sandbags');W(70,-68,52,14,'sandbag','sandbags');
    W(-70,68,52,16,'concrete');W(70,68,52,16,'concrete');
    W(-104,-44,16,34,'concrete');W(-104,44,16,34,'concrete');
    W(104,-44,16,34,'concrete');W(104,44,16,34,'concrete');
    lamp(82,-24,38,true);barrel(-48,22);crate(22,34);
    if(rng()<.7)crate(-14,-22);
  }else if(p.type==='camp'){
    P('firepit',0,0,14,{r:12,hitR:12,solid:true,hp:70,maxhp:70,dead:false});
    fire(0,0,{overPit:true});
    W(-38,24,32,9,'log','bench');
    W(38,24,32,9,'log','bench');
    const tentV=rng()<.5?[0,1]:[1,0];
    P('tent',-64,-46,52,{w:44,h:26,variant:tentV[0],hitR:26,solid:true,hp:60,maxhp:60,dead:false});
    P('tent',66,-42,52,{w:44,h:26,variant:tentV[1],hitR:26,solid:true,hp:60,maxhp:60,dead:false});
    crate(80,54);crate(102,40);
    lamp(-94,-76,34,false);
    P('woodpile',-82,52,22,{w:28,h:12,hitR:16,solid:true,hp:40,maxhp:40,dead:false});
  }else if(p.type==='ruins'){
    W(-72,-32,30,62,'stone','ruin_pillar');
    W(72,-32,30,62,'stone','ruin_pillar');
    W(-72,-66,56,22,'stone','ruin_wall');
    W(72,-66,56,22,'stone','ruin_wall');
    W(-72,46,56,22,'stone','ruin_wall');
    W(44,46,30,22,'stone','ruin_wall');
    P('ruin_fallen',70,52,.2,{w:44,h:14,solid:false,hitR:0});
    P('ruin_rubble',-44,-2,0,{w:24,h:16,solid:false,hitR:0});
    P('ruin_rubble',44,0,0,{w:22,h:14,solid:false,hitR:0});
    P('ruin_rubble',-78,66,0,{w:20,h:14,solid:false,hitR:0});
    barrel(-18,12,{dropLoot:true});
    crate(20,10);
    if(rng()<.6)crate(-8,-22);
  }else if(p.type==='well'){
    P('well',0,0,22,{hitR:22,solid:true,hp:120,dead:false});
    W(-74,18,42,13,'stone','parapet');W(74,18,42,13,'stone','parapet');
    lamp(-92,-30,36,false);
    if(rng()<.6)lamp(92,-30,36,false);
    crate(-16,70);
    if(rng()<.5)crate(28,72);
  }else if(p.type==='outpost'){
    W(-72,-32,30,62,'sandstone','outpost_pillar');
    W(72,-32,30,62,'sandstone','outpost_pillar');
    W(-72,-66,56,22,'sandstone','outpost_wall');
    W(72,-66,56,22,'sandstone','outpost_wall');
    W(-72,46,56,22,'sandstone','outpost_wall');
    W(44,46,30,22,'sandstone','outpost_wall');
    P('outpost_fallen',70,52,.2,{w:44,h:14,solid:false,hitR:0});
    P('outpost_rubble',-44,-2,0,{w:24,h:16,solid:false,hitR:0});
    P('outpost_rubble',44,0,0,{w:22,h:14,solid:false,hitR:0});
    P('outpost_rubble',-78,66,0,{w:20,h:14,solid:false,hitR:0});
    barrel(-18,12,{dropLoot:true});
    crate(20,10);
    if(rng()<.7)crate(-8,-24);
  }else{
    W(-72,-70,52,20,'steel');W(72,-70,52,20,'steel');
    W(-96,0,20,60,'steel');
    W(96,-52,18,36,'steel');W(96,52,18,36,'steel');
    W(-58,70,52,18,'steel');W(58,70,52,18,'steel');
    lamp(0,-30,44,true);barrel(-48,22);crate(38,24);
  }
  if(p.type==='ruins'||p.type==='outpost'){
    const HX=POI_FOOT_W*.5,HY=POI_FOOT_H*.5;
    const fit=o=>{
      const hw=(o.w!==undefined?o.w:(o.size||0))*.5,hh=(o.h!==undefined?o.h:(o.size||0))*.5;
      let dx=o.x-p.x,dy=o.y-p.y;
      const d=Math.hypot(dx,dy);
      if(d>POI_MAX_R){const k=POI_MAX_R/d;dx*=k;dy*=k;}
      dx=Math.max(-(HX-hw),Math.min(HX-hw,dx));
      dy=Math.max(-(HY-hh),Math.min(HY-hh,dy));
      o.x=p.x+dx;o.y=p.y+dy;
    };
    for(const o of walls)fit(o);
    for(const o of props)fit(o);
  }
  return{ang,walls,props};
}
function poiObjects(p){
  const out=[];
  if(!p||!p.layout)return out;
  for(const w of p.layout.walls)out.push(Object.assign({},w));
  for(const q of p.layout.props)out.push(Object.assign({},q));
  return out;
}
function poisInBox(x1,y1,x2,y2){
  const out=[],r=120,gx1=Math.floor((x1-r)/POI_CELL),gx2=Math.floor((x2+r)/POI_CELL),gy1=Math.floor((y1-r)/POI_CELL),gy2=Math.floor((y2+r)/POI_CELL);
  for(let gx=gx1;gx<=gx2;gx++)for(let gy=gy1;gy<=gy2;gy++){
    const p=getPoi(gx,gy);
    if(p&&p.x+r>=x1&&p.x-r<=x2&&p.y+r>=y1&&p.y-r<=y2)out.push(p);
  }
  return out;
}
function poiBase(gx,gy){
  const key=gx+','+gy;
  let p=poiCells.get(key);
  if(p)return p;
  p={gx,gy,x:0,y:0,valid:false,type:null,layout:null,paths:[],bridges:[],degree:0,edgesBuilt:false,builtEdges:new Set(),edgeOk:new Set(),accepted:null};
  let x,y;
  if(gx===0&&gy===0){x=240;y=140;}
  else{
    const cx=gx*POI_CELL+POI_CELL*.5,cy=gy*POI_CELL+POI_CELL*.5;
    x=cx+(hash2(gx,gy,seed+501)-.5)*640;
    y=cy+(hash2(gx+31,gy+17,seed+502)-.5)*640;
  }
  const safe=poiLandPoint(gx,gy,x,y);
  if(safe){p.valid=true;p.x=safe.x;p.y=safe.y;p.type=poiType(gx,gy,safe.x,safe.y);p.layout=poiLayout(p);}
  poiCells.set(key,p);
  return p;
}
function getPoi(gx,gy){const p=poiBase(gx,gy);return p.valid?p:null;}
function nearbyPoi(x,y,r){
  const gx1=Math.floor((x-r)/POI_CELL),gx2=Math.floor((x+r)/POI_CELL);
  const gy1=Math.floor((y-r)/POI_CELL),gy2=Math.floor((y+r)/POI_CELL);
  for(let gx=gx1;gx<=gx2;gx++)for(let gy=gy1;gy<=gy2;gy++){
    const p=getPoi(gx,gy);
    if(p&&dist2(x,y,p.x,p.y)<r*r)return true;
  }
  return false;
}
function roadEdgeKey(ax,ay,bx,by){return ax+','+ay+'>'+bx+','+by;}
function roadCanon(gx,gy,tx,ty){return gx<tx||(gx===tx&&gy<=ty)?[gx,gy,tx,ty]:[tx,ty,gx,gy];}
function poiOther(gx,gy,e){return e[0]===gx&&e[1]===gy?[e[2],e[3]]:[e[0],e[1]];}
function poiHasEdge(ax,ay,bx,by){
  const dx=bx-ax,dy=by-ay;
  if(dx===1&&dy===0)return hash2(ax,ay,seed+511)<.94;
  if(dx===0&&dy===1)return hash2(ax,ay,seed+512)<.94;
  if(dx===1&&dy===1)return hash2(ax,ay,seed+513)<.2&&hash2(ax,ay,seed+514)<.5;
  if(dx===1&&dy===-1)return hash2(ax,ay,seed+513)<.2&&hash2(ax,ay,seed+514)>=.5;
  return false;
}
function poiCandidates(gx,gy){
  const p=getPoi(gx,gy);
  if(!p)return [];
  const out=[];
  for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++){
    if(!dx&&!dy)continue;
    const e=roadCanon(gx,gy,gx+dx,gy+dy),o=poiOther(gx,gy,e),q=getPoi(o[0],o[1]);
    if(!q||!poiHasEdge(e[0],e[1],e[2],e[3]))continue;
    out.push({e,ang:Math.atan2(q.y-p.y,q.x-p.x)});
  }
  out.sort((a,b)=>a.ang-b.ang||roadEdgeKey(a.e[0],a.e[1],a.e[2],a.e[3]).localeCompare(roadEdgeKey(b.e[0],b.e[1],b.e[2],b.e[3])));
  return out;
}
function poiAngleDiff(a,b){return Math.abs(((a-b+Math.PI*3)%TAU)-Math.PI);}
function poiAcceptedEdges(gx,gy){
  const p=poiBase(gx,gy);
  if(!p.valid)return [];
  if(p.accepted)return p.accepted;
  const accepted=[];
  for(const d of poiCandidates(gx,gy)){
    let ok=true;
    for(const a of accepted)if(poiAngleDiff(d.ang,a.ang)<55*Math.PI/180){ok=false;break;}
    if(ok)accepted.push(d);
  }
  p.accepted=accepted.map(d=>d.e);
  return p.accepted;
}
function poiEdgeAccepted(ax,ay,bx,by){
  const k=roadEdgeKey(ax,ay,bx,by),same=e=>roadEdgeKey(e[0],e[1],e[2],e[3])===k;
  return poiAcceptedEdges(ax,ay).some(same)&&poiAcceptedEdges(bx,by).some(same);
}
function poiTangent(gx,gy){
  const p=getPoi(gx,gy);
  if(!p)return{x:1,y:0};
  let vx=0,vy=0;
  for(const e of poiAcceptedEdges(gx,gy)){
    const o=poiOther(gx,gy,e),q=getPoi(o[0],o[1]);
    if(!q)continue;
    const dx=q.x-p.x,dy=q.y-p.y,l=Math.hypot(dx,dy)||1;
    vx+=dx/l;vy+=dy/l;
  }
  const l=Math.hypot(vx,vy)||1;
  return{x:vx/l,y:vy/l};
}
function roadSegDist2(x,y,ax,ay,bx,by){
  const dx=bx-ax,dy=by-ay,l2=dx*dx+dy*dy;
  const t=l2>0?clamp(((x-ax)*dx+(y-ay)*dy)/l2,0,1):0;
  const ex=x-(ax+dx*t),ey=y-(ay+dy*t);
  return ex*ex+ey*ey;
}
function roadPathHitsBox(p,x1,y1,x2,y2){
  const pts=p.pts||p;
  if(pts.length===1)return pts[0].x>=x1&&pts[0].x<=x2&&pts[0].y>=y1&&pts[0].y<=y2;
  for(let i=1;i<pts.length;i++){
    const a=pts[i-1],b=pts[i];
    if(Math.max(a.x,b.x)>=x1&&Math.min(a.x,b.x)<=x2&&Math.max(a.y,b.y)>=y1&&Math.min(a.y,b.y)<=y2)return true;
  }
  return false;
}
function addRoadBridge(c,m){
  const arr=c.bridges;let i=arr.length;
  while(i>0&&(arr[i-1].ax>m.ax||(arr[i-1].ax===m.ax&&arr[i-1].ay>m.ay))){arr[i]=arr[i-1];i--;}
  arr[i]=m;
}
function poiDegree(gx,gy){
  let d=0;
  for(const e of poiAcceptedEdges(gx,gy))if(poiBase(e[0],e[1]).edgeOk.has(roadEdgeKey(e[0],e[1],e[2],e[3])))d++;
  return d;
}
function roadBridgeHitsBox(m,x1,y1,x2,y2){
  const pad=m.w*.5+64;
  return Math.max(m.ax,m.bx)+pad>=x1&&Math.min(m.ax,m.bx)-pad<=x2&&Math.max(m.ay,m.by)+pad>=y1&&Math.min(m.ay,m.by)-pad<=y2;
}
function roadCurvePoints(ax,ay,bx,by){
  const a=getPoi(ax,ay),b=getPoi(bx,by),ta=poiTangent(ax,ay),tb=poiTangent(bx,by);
  const d=Math.hypot(b.x-a.x,b.y-a.y)||1,k=clamp(d*.34,140,380);
  const c1x=a.x+ta.x*k,c1y=a.y+ta.y*k,c2x=b.x-tb.x*k,c2y=b.y-tb.y*k;
  const jitter=(hash2(ax*31+bx*17,ay*29+by*19,seed+318)-.5)*28;
  const steps=Math.max(2,Math.ceil(d/24)),pts=[];
  for(let i=0;i<=steps;i++){
    const t=i/steps,u=1-t;
    const qx=u*u*u*a.x+3*u*u*t*c1x+3*u*t*t*c2x+t*t*t*b.x;
    const qy=u*u*u*a.y+3*u*u*t*c1y+3*u*t*t*c2y+t*t*t*b.y;
    const vx=3*u*u*(c1x-a.x)+6*u*t*(c2x-c1x)+3*t*t*(b.x-c2x);
    const vy=3*u*u*(c1y-a.y)+6*u*t*(c2y-c1y)+3*t*t*(b.y-c2y);
    const vl=Math.hypot(vx,vy)||1,env=Math.sin(Math.PI*t),wave=Math.sin(t*TAU)*env*env*jitter;
    pts.push({x:qx-vy/vl*wave,y:qy+vx/vl*wave});
  }
  return pts;
}
function roadProbePoints(pts){
  const fine=[{x:pts[0].x,y:pts[0].y}];
  for(let i=1;i<pts.length;i++){
    const a=pts[i-1],b=pts[i],steps=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)/6));
    for(let s=1;s<=steps;s++)fine.push({x:lerp(a.x,b.x,s/steps),y:lerp(a.y,b.y,s/steps)});
  }
  return fine;
}
function roadWaterLength(fine,i,j){
  let d=0;
  for(let k=i+1;k<=j;k++)d+=Math.hypot(fine[k].x-fine[k-1].x,fine[k].y-fine[k-1].y);
  return d;
}
function buildRoadEdge(ax,ay,bx,by){
  const owner=poiBase(ax,ay),target=poiBase(bx,by),key=roadEdgeKey(ax,ay,bx,by);
  if(!owner.valid||!target.valid||!poiEdgeAccepted(ax,ay,bx,by))return;
  if(owner.builtEdges.has(key))return;
  owner.builtEdges.add(key);
  const id=Math.floor(hash2(ax*17+bx*29,ay*19+by*23,seed+401)*4294967295);
  const pts=roadCurvePoints(ax,ay,bx,by),probe=roadProbePoints(pts),runs=[];
  let start=-1;
  for(let i=0;i<probe.length;i++){
    const q=probe[i],wet=waterAt(q.x,q.y,heightAt(q.x,q.y));
    if(wet&&start<0)start=i;
    if(start>=0&&(!wet||i===probe.length-1)){runs.push([start,wet?i:i-1]);start=-1;}
  }
  for(const r of runs)if(roadWaterLength(probe,r[0],r[1])>230)return;
  for(const r of runs){
    const i=r[0],j=r[1],w=roadWaterLength(probe,i,j);
    if(w<28)continue;
    const dx=probe[j].x-probe[i].x,dy=probe[j].y-probe[i].y,l=Math.hypot(dx,dy)||1;
    const m={ax:probe[i].x-dx/l*16,ay:probe[i].y-dy/l*16,bx:probe[j].x+dx/l*16,by:probe[j].y+dy/l*16,len:w+32,ang:Math.atan2(dy,dx),w:38};
    addRoadBridge(owner,m);
    if(target!==owner)addRoadBridge(target,m);
  }
  const path={pts,id};
  owner.paths.push(path);
  if(target!==owner)target.paths.push(path);
  owner.edgeOk.add(key);
}
function getPoiCell(gx,gy){
  const p=poiBase(gx,gy);
  if(!p.valid||p.edgesBuilt)return p;
  p.edgesBuilt=true;
  for(const e of poiAcceptedEdges(gx,gy))buildRoadEdge(e[0],e[1],e[2],e[3]);
  p.degree=poiDegree(gx,gy);
  return p;
}
function roadQuery(x1,y1,x2,y2,pathsToo){
  const paths=[],bridges=[],nodes=[],seenPaths=new Set(),seenBridges=new Set();
  const gx1=Math.floor((x1-512)/POI_CELL),gx2=Math.floor((x2+512)/POI_CELL);
  const gy1=Math.floor((y1-512)/POI_CELL),gy2=Math.floor((y2+512)/POI_CELL);
  const bx1=x1-96,bx2=x2+96,by1=y1-96,by2=y2+96;
  for(let gx=gx1;gx<=gx2;gx++)for(let gy=gy1;gy<=gy2;gy++){
    const p=getPoiCell(gx,gy);
    if(pathsToo){
      for(const q of p.paths)if(!seenPaths.has(q)&&roadPathHitsBox(q,bx1,by1,bx2,by2)){seenPaths.add(q);paths.push(q);}
      if(p.valid&&p.x>=bx1&&p.x<=bx2&&p.y>=by1&&p.y<=by2)nodes.push({x:p.x,y:p.y,degree:p.degree,type:p.type,gx:p.gx,gy:p.gy});
    }
    for(const m of p.bridges)if(!seenBridges.has(m)&&roadBridgeHitsBox(m,bx1,by1,bx2,by2)){seenBridges.add(m);bridges.push(m);}
  }
  return{paths,bridges,nodes};
}
function roadsInBox(x1,y1,x2,y2){return roadQuery(x1,y1,x2,y2,true);}
function roadIsBridge(x,y){
  const data=roadQuery(x,y,x,y,false);
  for(const m of data.bridges){
    const dx=x-m.ax,dy=y-m.ay,co=Math.cos(m.ang),si=Math.sin(m.ang);
    const proj=dx*co+dy*si;
    if(proj<0||proj>m.len)continue;
    if(Math.abs(-dx*si+dy*co)<=m.w*.5)return true;
  }
  return false;
}
function roadIsPath(x,y){
  const h=heightAt(x,y);
  if(h<.345||waterAt(x,y,h))return false;
  const data=roadsInBox(x,y,x,y);
  for(const p of data.paths){const pts=p.pts||p;for(let i=1;i<pts.length;i++)if(roadSegDist2(x,y,pts[i-1].x,pts[i-1].y,pts[i].x,pts[i].y)<=361)return true;}
  return false;
}
function roadIsWater(x,y){if(roadIsBridge(x,y))return false;return waterAt(x,y,heightAt(x,y));}
function roadRgba(hex,a){
  const n=parseInt(hex.slice(1),16);
  return 'rgba('+((n>>16)&255)+','+((n>>8)&255)+','+(n&255)+','+a+')';
}
function roadGroundColor(x,y,k){
  const w=biomeInfo(x,y).w;
  let col=mixMultiHex({earth:1,snow:w.snow,sand:w.desert},key=>key==='earth'?'#6b5636':key==='snow'?'#9eb5c9':'#b89c56');
  const r=hash2(Math.round(x/24)+k,Math.round(y/24)-k,seed+905);
  col=mixHex(col,r<.5?'#4a3b24':'#c6b79a',.05+Math.abs(r-.5)*.12);
  return col;
}
function drawRoadBridge(gc,m,x0,y0){
  gc.save();gc.translate(m.ax-x0,m.ay-y0);gc.rotate(m.ang);
  gc.fillStyle='rgba(10, 22, 32, 0.32)';
  gc.fillRect(-4,-m.w*.5-4,m.len+8,m.w+8);
  for(let d=0;d<m.len;d+=7){
    gc.fillStyle=((d/7)|0)%2?'#69401c':'#7d4e24';
    gc.fillRect(d,-m.w*.5,6,m.w);
    gc.fillStyle='#3b2412';
    gc.fillRect(d+6,-m.w*.5,1,m.w);
  }
  gc.fillStyle='rgba(30, 18, 8, 0.35)';
  gc.fillRect(0,-m.w*.5,m.len,2);
  gc.fillRect(0,m.w*.5-2,m.len,2);
  gc.restore();
}
function drawRoadBridgesOnly(gc,x0,y0,data){
  for(const m of data.bridges)drawRoadBridge(gc,m,x0,y0);
}
function poiGroundPoly(gc,r,n,rot,fill,stroke,lw){
  gc.beginPath();
  for(let i=0;i<n;i++){
    const a=rot+TAU*i/n,rr=r*(.94+.06*Math.sin(i*2.7+rot));
    if(i)gc.lineTo(Math.cos(a)*rr,Math.sin(a)*rr*.88);else gc.moveTo(Math.cos(a)*rr,Math.sin(a)*rr*.88);
  }
  gc.closePath();if(fill){gc.fillStyle=fill;gc.fill();}if(stroke){gc.strokeStyle=stroke;gc.lineWidth=lw||1;gc.stroke();}
}
function poiGroundCracks(gc,p,color,count,rad){
  gc.strokeStyle=color;gc.lineWidth=1.2;
  for(let i=0;i<count;i++){
    const a=hash2(p.gx*31+i,p.gy*37+i,seed+911)*TAU,d0=rad*(.12+.16*hash2(i,p.gy*7,seed+912)),d1=rad*(.55+.35*hash2(i,p.gx*11,seed+913));
    const bend=(hash2(p.gx+i,p.gy+i,seed+914)-.5)*.7;
    gc.beginPath();gc.moveTo(Math.cos(a)*d0,Math.sin(a)*d0*.7);
    gc.lineTo(Math.cos(a+bend)*d1*.55,Math.sin(a+bend)*d1*.42);
    gc.lineTo(Math.cos(a+bend*.4)*d1,Math.sin(a+bend*.4)*d1*.72);gc.stroke();
  }
}
function poiGroundBlob(gc,x,y,r,rgb,a){
  const g=gc.createRadialGradient(x,y,r*.08,x,y,r);
  g.addColorStop(0,'rgba('+rgb+','+a+')');g.addColorStop(.55,'rgba('+rgb+','+(a*.66)+')');g.addColorStop(1,'rgba('+rgb+',0)');
  gc.fillStyle=g;gc.beginPath();gc.ellipse(x,y,r,r*.8,0,0,TAU);gc.fill();
}
function poiGroundSlab(gc,x,y,w,h,rnd,i,k,fill,stroke){
  const hw=w*.5,hh=h*.5,nx=Math.max(2,Math.round(w/18)),ny=Math.max(2,Math.round(h/13));
  gc.beginPath();
  for(let s=0;s<nx;s++){const px=x-hw+(s+1)*w/nx,py=y-hh+(rnd(i+s,k,k+1)-.5)*5;s?gc.lineTo(px,py):gc.moveTo(px,py);}
  for(let s=0;s<ny;s++)gc.lineTo(x+hw+(rnd(i+s,k,k+2)-.5)*5,y-hh+(s+1)*h/ny);
  for(let s=nx;s>0;s--)gc.lineTo(x-hw+(s-1)*w/nx,y+hh+(rnd(i+s,k,k+3)-.5)*5);
  for(let s=ny;s>0;s--)gc.lineTo(x-hw+(rnd(i+s,k,k+4)-.5)*5,y-hh+(s-1)*h/ny);
  gc.closePath();if(fill){gc.fillStyle=fill;gc.fill();}if(stroke){gc.strokeStyle=stroke;gc.lineWidth=1.2;gc.stroke();}
}
function poiGroundGrass(gc,x,y,rnd,i,k,col){
  gc.strokeStyle=col;gc.lineWidth=1.2;gc.lineCap='round';
  for(let j=0;j<3;j++){const bx=x+(rnd(i,j,k)-.5)*5,by=y+(rnd(i,j,k+1)-.5)*3;
    gc.beginPath();gc.moveTo(bx,by);gc.lineTo(bx+(rnd(i,j,k+2)-.5)*3,by-3-rnd(i,j,k+3)*5);gc.stroke();}
}
function drawPoiGround(gc,x0,y0,p){
  const cx=p.x-x0,cy=p.y-y0,t=p.type,a=0,R=112;
  const rnd=(i,j,k)=>hash2(p.gx*97+i,p.gy*89+j,seed+(k||920));
  gc.save();gc.translate(cx,cy);
   if(t!=='ruins'){
     const sh=gc.createRadialGradient(6,8,R*.45,6,8,R+20);
     sh.addColorStop(0,'rgba(9,14,10,.34)');sh.addColorStop(1,'rgba(9,14,10,0)');
     gc.fillStyle=sh;gc.beginPath();gc.ellipse(6,8,R+14,(R+14)*.8,0,0,TAU);gc.fill();
   }
   if(t==='checkpoint'){
    poiGroundSlab(gc,0,0,R*2.04,R*1.58,rnd,0,961,'rgba(36,41,39,.66)','rgba(20,24,23,.6)');
    for(let gy=-1;gy<=1;gy++)for(let gx=-2;gx<=2;gx++){
      const x=gx*42+(rnd(gx+30,gy+30,962)-.5)*4,y=gy*50+(rnd(gx+40,gy+40,963)-.5)*4;
      poiGroundSlab(gc,x,y,40,46,rnd,gx*7+gy+70,964,rnd(gx,gy,965)<.4?'#767d78':'#858c86','rgba(41,47,45,.7)');
      gc.strokeStyle='rgba(48,54,52,.4)';gc.lineWidth=.9;
      gc.beginPath();gc.moveTo(x-12,y-8+rnd(gx,gy,966)*4);gc.lineTo(x+13,y-6);gc.stroke();
    }
    poiGroundCracks(gc,p,'rgba(31,36,34,.58)',8,R-18);
    gc.fillStyle='rgba(232,190,62,.34)';gc.fillRect(-96,-58,192,5);gc.fillRect(-96,52,192,5);
    for(let i=0;i<5;i++)poiGroundBlob(gc,(rnd(i,1,967)-.5)*186,(rnd(i,2,968)-.5)*138,12+rnd(i,3,969)*17,'20,24,22',.3+rnd(i,4,970)*.18);
    for(let i=0;i<11;i++)poiGroundGrass(gc,-96+i*19+(rnd(i,5,971)-.5)*5,(i%2?52:-52)+(rnd(i,6,972)-.5)*6,rnd,i,973,i%2?'rgba(72,108,52,.58)':'rgba(104,132,66,.5)');
    for(let i=0;i<9;i++){const an=rnd(i,7,974)*TAU,d=R*(.6+rnd(i,8,975)*.3),x=Math.cos(an)*d,y=Math.sin(an)*d*.8;
      gc.fillStyle=i%2?'#4c5250':'#9aa19b';gc.beginPath();gc.ellipse(x,y,2+rnd(i,9,976)*3,1+rnd(i,10,977)*2,an,0,TAU);gc.fill();}
  }else if(t==='camp'){
    const earth=['124,101,64','108,86,53','116,93,58','100,79,49'];
    for(let i=0;i<18;i++){
      const an=rnd(i,1,979)*TAU,d=Math.pow(rnd(i,2,980),.75)*(R-18),rr=18+rnd(i,3,981)*24;
      poiGroundBlob(gc,Math.cos(an)*d,Math.sin(an)*d*.8,rr,earth[i%earth.length],.14+rnd(i,4,982)*.08);
    }
    gc.lineCap='round';
    for(const pr of ((p.layout&&p.layout.props)||[])){
      if(pr.kind!=='tent'&&pr.kind!=='bench'&&pr.kind!=='woodpile'&&pr.kind!=='crate'&&pr.kind!=='lamp')continue;
      const c=Math.cos(a),s=Math.sin(a),dx=pr.x-p.x,dy=pr.y-p.y,lx=dx*c+dy*s,ly=-dx*s+dy*c;
      const d=Math.hypot(lx,ly)||1,nx=lx/d,ny=ly/d,ex=pr.kind==='tent'?lx-nx*14:lx,ey=pr.kind==='tent'?ly-ny*10:ly;
      gc.strokeStyle='rgba(98,78,48,.16)';gc.lineWidth=pr.kind==='tent'?14:9;
      gc.beginPath();gc.moveTo(ex,ey);gc.quadraticCurveTo(ex*.45,ey*.55,0,2);gc.stroke();
      gc.strokeStyle='rgba(140,118,80,.12)';gc.lineWidth=pr.kind==='tent'?4:3;gc.setLineDash([7,8]);
      gc.beginPath();gc.moveTo(ex,ey);gc.quadraticCurveTo(ex*.45,ey*.55,0,2);gc.stroke();gc.setLineDash([]);
    }
    const ash=gc.createRadialGradient(0,2,2,0,2,30);
    ash.addColorStop(0,'rgba(20,16,12,.86)');ash.addColorStop(.4,'rgba(38,32,24,.62)');ash.addColorStop(.72,'rgba(54,46,34,.28)');ash.addColorStop(1,'rgba(58,48,35,0)');
    gc.fillStyle=ash;gc.beginPath();gc.ellipse(0,2,30,19,0,0,TAU);gc.fill();
    for(let i=0;i<10;i++){const an=rnd(i,5,983)*TAU,d=2+rnd(i,6,984)*12;
      gc.fillStyle=i%3===0?'#4a3f31':i%2?'#2b251d':'#383024';gc.beginPath();gc.ellipse(Math.cos(an)*d,2+Math.sin(an)*d*.62,1+rnd(i,7,985)*1.5,.7+rnd(i,8,986)*1.1,an,0,TAU);gc.fill();}
    for(let i=0;i<10;i++){const an=rnd(i,9,987)*TAU,d=30+rnd(i,10,988)*(R-42),x=Math.cos(an)*d,y=Math.sin(an)*d*.78;
      gc.fillStyle='rgba(122,108,84,.22)';gc.beginPath();gc.ellipse(x,y,1.2+rnd(i,11,989)*1.8,.8+rnd(i,12,990)*1.1,an,0,TAU);gc.fill();}
    for(let i=0;i<14;i++){const an=rnd(i,13,991)*TAU,d=R*(.78+rnd(i,14,992)*.18);
      poiGroundGrass(gc,Math.cos(an)*d,Math.sin(an)*d*.78,rnd,i,993,'rgba(86,112,58,.34)');}
  }else if(t==='ruins'||t==='outpost'){
    const warm=t==='outpost',W0=POI_FOOT_W,H0=POI_FOOT_H;
    gc.save();
    gc.beginPath();
    const pts=[[-W0*.5,-H0*.5],[W0*.12,-H0*.5],[W0*.5,-H0*.44],[W0*.5,H0*.1],[W0*.42,H0*.5],[-W0*.18,H0*.5],[-W0*.5,H0*.42],[-W0*.5,-H0*.08]];
    for(let i=0;i<pts.length;i++){const p0=pts[i],p1=pts[(i+1)%pts.length],mx=(p0[0]+p1[0])*.5+(rnd(i,1,1200)-.5)*10,my=(p0[1]+p1[1])*.5+(rnd(i,2,1201)-.5)*8;
      i?gc.quadraticCurveTo(p0[0],p0[1],mx,my):gc.moveTo(mx,my);}
    gc.closePath();gc.clip();
    gc.fillStyle=warm?'rgba(120,96,64,.08)':'rgba(74,82,66,.08)';gc.fillRect(-W0,-H0,W0*2,H0*2);
    const stones=warm?['#a8906a','#988058','#8f7852','#b39a72','#927d58']:['#767d73','#858b7f','#6b7268','#909688','#7a8176'];
    const seam=warm?'rgba(86,66,42,.42)':'rgba(40,46,38,.45)',top=warm?'rgba(238,220,184,.16)':'rgba(190,198,184,.16)';
    for(let y=-H0*.5;y<H0*.5;y+=24){
      for(let x=-W0*.5-(Math.abs((y/24)|0)%2?18:0);x<W0*.5;x+=36){
        const jx=x+(rnd(x+99,y+11,1202)-.5)*4,jy=y+(rnd(x+17,y+33,1203)-.5)*3,w=32+rnd(x+7,y+5,1204)*8,h=20+rnd(x+3,y+9,1205)*5,ang=(rnd(x+5,y+2,1206)-.5)*.04;
        if(rnd(x+1,y+1,1207)<.08)continue;
        gc.save();gc.translate(jx,jy);gc.rotate(ang);
        gc.fillStyle=warm?'#9f8962':'#7d8479';gc.fillRect(-w*.5,-h*.5,w,h);
        gc.fillStyle=stones[(Math.abs(x+y)|0)%stones.length];gc.fillRect(-w*.5+1,-h*.5+1,w-2,h-2);
        gc.strokeStyle=seam;gc.lineWidth=1.4;gc.strokeRect(-w*.5,-h*.5,w,h);
        gc.strokeStyle=top;gc.lineWidth=.8;gc.beginPath();gc.moveTo(-w*.42,-h*.32);gc.lineTo(w*.34,-h*.32);gc.stroke();
        if(rnd(x+8,y+6,1208)<.22){gc.strokeStyle='rgba(36,40,34,.38)';gc.lineWidth=.9;gc.beginPath();gc.moveTo(-w*.2,-h*.1);gc.lineTo(w*.05,h*.25);gc.stroke();}
        if(!warm&&rnd(x+4,y+8,1209)<.3){gc.fillStyle='rgba(84,118,56,'+(0.08+rnd(x+2,y+4,1210)*.1)+')';gc.fillRect(-w*.4,-h*.45,w*.8,4);}
        if(warm&&rnd(x+4,y+8,1209)<.18){gc.fillStyle='rgba(168,138,86,.1)';gc.fillRect(-w*.35,h*.2,w*.45,3);}
        gc.restore();
      }
    }
    for(let i=0;i<10;i++){const x=(rnd(i,30,1211)-.5)*W0*1.1,y=(rnd(i,31,1212)-.5)*H0*1.1;gc.fillStyle=warm?'rgba(92,72,46,.14)':'rgba(52,68,42,.12)';gc.beginPath();gc.ellipse(x,y,5+rnd(i,32,1213)*7,3+rnd(i,33,1214)*4,0,0,TAU);gc.fill();}
    for(let i=0;i<14;i++){const ex=(rnd(i,40,1215)<.5?-1:1)*(W0*.42+rnd(i,41,1216)*18),ey=(rnd(i,42,1217)-.5)*H0*1.1;
      gc.fillStyle=warm?(i%2?'#9b845d':'#7e6846'):(i%2?'#7b8378':'#676f64');gc.save();gc.translate(ex,ey);gc.rotate(rnd(i,43,1218)*1.2);
      gc.fillRect(-6-rnd(i,44,1219)*6,-4-rnd(i,45,1220)*3,12+rnd(i,46,1221)*10,8+rnd(i,47,1222)*5);gc.restore();}
    if(!warm){for(let i=0;i<10;i++){const x=(rnd(i,50,1223)-.5)*W0,y=(rnd(i,51,1224)-.5)*H0;poiGroundGrass(gc,x,y,rnd,i,1225,'rgba(92,126,60,.28)');}}
    else{for(let i=0;i<8;i++){const x=(rnd(i,50,1223)-.5)*W0,y=(rnd(i,51,1224)-.5)*H0;gc.strokeStyle='rgba(150,126,78,.28)';gc.lineWidth=1;gc.beginPath();gc.moveTo(x,y);gc.lineTo(x+2,y-5);gc.stroke();}}
    gc.restore();
  }else if(t==='well'){
    const sw=biomeInfo(p.x,p.y).w.snow>.5;
    const tones=sw?['#9da7a2','#b2bcb5','#87918b','#c1cac3']:['#7b827a','#8d958b','#697168','#a1a79c'];
    const slab=(x,y,rad,col,i)=>{
      gc.fillStyle='rgba(18,22,18,.36)';gc.beginPath();gc.ellipse(x+1.4,y+1.6,rad*1.08,rad*.75,0,0,TAU);gc.fill();
      gc.beginPath();
      for(let j=0;j<5;j++){const an=TAU*j/5+i*.13,rr=rad*(.83+rnd(i,j,1020)*.22),px=x+Math.cos(an)*rr,py=y+Math.sin(an)*rr*.72;j?gc.lineTo(px,py):gc.moveTo(px,py);}
      gc.closePath();gc.fillStyle=col;gc.fill();gc.strokeStyle=sw?'rgba(54,62,58,.55)':'rgba(37,42,37,.62)';gc.lineWidth=1.15;gc.stroke();
      gc.strokeStyle=sw?'rgba(250,253,255,.58)':'rgba(220,228,216,.36)';gc.lineWidth=.9;gc.beginPath();gc.moveTo(x-rad*.52,y-rad*.3);gc.lineTo(x+rad*.14,y-rad*.4);gc.stroke();
    };
    const rings=[[6,27,11],[9,57,16],[7,84,21]];
    for(let k=0;k<rings.length;k++){
      const count=rings[k][0],base=rings[k][1],jitter=rings[k][2];
      for(let i=0;i<count;i++){
        if(k===2&&rnd(i,k,1016)<.16)continue;
        const an=TAU*i/count+k*.34+(rnd(i,k,1014)-.5)*.16,d=base+(rnd(i,k,1015)-.5)*jitter;
        slab(Math.cos(an)*d,Math.sin(an)*d*.8,7.5+rnd(i,k,1017)*3.5,tones[(i+k*2)%tones.length],i+k*9);
      }
    }
    poiGroundCracks(gc,p,sw?'rgba(58,66,62,.42)':'rgba(35,39,34,.55)',6,R-26);
    for(let i=0;i<7;i++){const an=rnd(i,4,1025)*TAU,d=34+rnd(i,5,1026)*(R-44);
      gc.fillStyle=sw?'rgba(238,247,252,.55)':'rgba(58,94,45,.42)';gc.beginPath();gc.ellipse(Math.cos(an)*d,Math.sin(an)*d*.78,5+rnd(i,6,1027)*5,2+rnd(i,7,1028)*2,0,0,TAU);gc.fill();}
    for(const wall of ((p.layout&&p.layout.walls)||[]).filter(q=>q.kind==='parapet')){
      const c=Math.cos(a),s=Math.sin(a),dx=wall.x-p.x,dy=wall.y-p.y,lx=dx*c+dy*s,ly=-dx*s+dy*c;
      gc.fillStyle='rgba(22,26,22,.26)';gc.beginPath();gc.ellipse(lx+3,ly+5,wall.w*.52,wall.h*.65,0,0,TAU);gc.fill();
      for(let i=0;i<4;i++){const px=lx+(rnd(i,12,1033)-.5)*(wall.w+20),py=ly+(rnd(i,13,1034)-.5)*24;
        gc.fillStyle=tones[i%tones.length];gc.beginPath();gc.ellipse(px,py,1.6+rnd(i,14,1035)*1.8,1+rnd(i,15,1036)*1.3,0,0,TAU);gc.fill();}
      for(let i=0;i<3;i++){const gx=lx-16+i*16+(rnd(i,17,1038)-.5)*4;
        if(sw){gc.fillStyle='#e8f2f8';gc.fillRect(gx,ly-7,3,1.4);}else poiGroundGrass(gc,gx,ly+7+(rnd(i,18,1039)-.5)*5,rnd,i,1040,i%2?'rgba(69,108,47,.6)':'rgba(108,137,64,.52)');}
    }
    for(let i=0;i<10;i++){const an=rnd(i,19,1041)*TAU,d=R*(.82+rnd(i,20,1042)*.18),x=Math.cos(an)*d,y=Math.sin(an)*d*.8;
      if(sw){gc.fillStyle='rgba(240,248,253,.7)';gc.fillRect(x-2,y-1,4,1.5);}else poiGroundGrass(gc,x,y,rnd,i,1043,i%2?'rgba(73,108,51,.56)':'rgba(111,138,68,.48)');}
    gc.globalAlpha=1;
  }else if(t==='outpost'){
    gc.fillStyle='rgba(182,154,94,.8)';gc.beginPath();gc.ellipse(0,0,R,R*.78,0,0,TAU);gc.fill();
    for(let gy=-2;gy<=2;gy++)for(let gx=-2;gx<=2;gx++){
      const x=gx*42+(rnd(gx+20,gy+20,943)-.5)*4,y=gy*42+(rnd(gx+30,gy+30,944)-.5)*4;
      gc.fillStyle=rnd(gx+40,gy+40,945)<.4?'#897f65':'#9c9275';gc.fillRect(x-19,y-18,38,36);
      gc.strokeStyle='rgba(60,54,42,.55)';gc.lineWidth=1.2;gc.strokeRect(x-19,y-18,38,36);
    }
    poiGroundCracks(gc,p,'rgba(59,52,38,.65)',11,R-16);
    for(let i=0;i<20;i++){const x=(rnd(i,23,946)-.5)*200,y=(rnd(i,24,947)-.5)*160;gc.fillStyle=i%2?'#c4a971':'#6f644c';gc.beginPath();gc.ellipse(x,y,1.5+rnd(i,25,948)*3,1+rnd(i,26,949)*2,rnd(i,27,950)*TAU,0,TAU);gc.fill();}
  }else{
    gc.fillStyle='rgba(28,40,48,.38)';gc.fillRect(-108,-82,216,164);
    gc.fillStyle='#7f8e99';gc.fillRect(-103,-78,206,156);
    for(let gy=-1;gy<=1;gy++)for(let gx=-2;gx<=2;gx++){
      const x=gx*41,y=gy*50;gc.fillStyle=(gx+gy)%2?'#93a2ad':'#a5b2bc';gc.fillRect(x-20,y-24,40,48);
      gc.strokeStyle='rgba(42,55,64,.6)';gc.lineWidth=1;gc.strokeRect(x-20,y-24,40,48);
      gc.fillStyle='#d4e0e6';for(const sx of[-1,1])for(const sy of[-1,1]){gc.beginPath();gc.arc(x+sx*15,y+sy*18,1.3,0,TAU);gc.fill();}
    }
    gc.strokeStyle='rgba(224,240,248,.55)';gc.lineWidth=1.2;
    for(let i=0;i<7;i++){const y=-64+i*20;gc.beginPath();gc.moveTo(-94,y);gc.lineTo(94,y+(rnd(i,28,951)-.5)*3);gc.stroke();}
    poiGroundCracks(gc,p,'rgba(46,60,70,.5)',5,R-22);
    for(let i=0;i<10;i++){const x=(rnd(i,29,952)-.5)*200,y=(rnd(i,30,953)-.5)*148;gc.fillStyle='rgba(238,248,255,.72)';gc.beginPath();gc.ellipse(x,y,2+rnd(i,31,954)*4,1+rnd(i,32,955)*2,0,0,TAU);gc.fill();}
  }
  gc.restore();
}
function drawRoadNetwork(gc,x0,y0,data){
  if(!data.paths.length&&!data.bridges.length&&!data.nodes.length)return;
  gc.save();gc.lineCap='round';gc.lineJoin='round';
  const segs=[];
  for(const p of data.paths){
    const pts=p.pts||p;
    for(let i=1;i<pts.length;i++){
      const a=pts[i-1],b=pts[i];
      segs.push({a,b,id:p.id,i,col:roadGroundColor((a.x+b.x)*.5,(a.y+b.y)*.5,i)});
    }
  }
  for(const s of segs){
    gc.globalAlpha=.26;gc.strokeStyle=s.col;gc.lineWidth=32;
    gc.beginPath();gc.moveTo(s.a.x-x0,s.a.y-y0);gc.lineTo(s.b.x-x0,s.b.y-y0);gc.stroke();
  }
  for(const s of segs){
    gc.globalAlpha=.96;gc.strokeStyle=s.col;gc.lineWidth=22;
    gc.beginPath();gc.moveTo(s.a.x-x0,s.a.y-y0);gc.lineTo(s.b.x-x0,s.b.y-y0);gc.stroke();
  }
  for(const s of segs){
    if(hash2(s.i*13+5,s.id,seed+903)<.24)continue;
    gc.globalAlpha=.32;gc.strokeStyle=mixHex(s.col,'#3a2f1d',.38);gc.lineWidth=7;
    gc.beginPath();gc.moveTo(s.a.x-x0,s.a.y-y0);gc.lineTo(s.b.x-x0,s.b.y-y0);gc.stroke();
  }
  for(const p of data.paths){
    const pts=p.pts||p;
    for(let i=2;i<pts.length-2;i+=3){
      const q=pts[i],prev=pts[i-1],next=pts[i+1],dx=next.x-prev.x,dy=next.y-prev.y,l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l;
      for(const side of[-1,1]){
        const r=hash2(i*17+(side>0?7:3),p.id,seed+907);
        if(r<.45)continue;
        const off=10+r*9,wx=q.x+nx*off*side,wy=q.y+ny*off*side;
        if(wx<x0-16||wx>x0+CH+16||wy<y0-16||wy>y0+CH+16)continue;
        if(heightAt(wx,wy)<.33)continue;
        const w=biomeInfo(wx,wy).w;
        const grit=w.snow>.5?'#f4fbff':w.desert>.5?'#d9bd6b':'#8a6d42';
        gc.globalAlpha=.55;gc.fillStyle=r>.86?grit:roadGroundColor(wx,wy,i);
        gc.beginPath();gc.ellipse(wx-x0,wy-y0,1.2+r*2.6,.8+r*1.5,r*TAU,0,TAU);gc.fill();
      }
    }
  }
  for(const n of data.nodes){
    const lx=n.x-x0,ly=n.y-y0,col=roadGroundColor(n.x,n.y,0);
    const grd=gc.createRadialGradient(lx,ly,6,lx,ly,54);
    grd.addColorStop(0,roadRgba(col,.96));
    grd.addColorStop(.82,roadRgba(col,.88));
    grd.addColorStop(1,roadRgba(col,0));
    gc.globalAlpha=1;gc.fillStyle=grd;
    gc.beginPath();gc.arc(lx,ly,54,0,TAU);gc.fill();
  }
  gc.globalAlpha=1;gc.restore();
  for(const m of data.bridges)drawRoadBridge(gc,m,x0,y0);
}
const survivalIsWater=isWater;
const survivalIsBridge=isBridge;
const survivalIsPath=isPath;
const survivalIsIce=isIce;
isWater=(x,y)=>isRaidRun()?false:survivalIsWater(x,y);
isBridge=(x,y)=>isRaidRun()?false:survivalIsBridge(x,y);
isPath=(x,y)=>isRaidRun()?false:survivalIsPath(x,y);
isIce=(x,y)=>isRaidRun()?(typeof icePatches!=='undefined'&&icePatches.some(p=>p.life>0&&dist2(x,y,p.x,p.y)<p.r*p.r)):survivalIsIce(x,y);
function isRaidRun(){return !!(typeof run!=='undefined'&&run&&run.mode==='raid'&&raidFloor);}
function raidHostageSpot(){return{x:-160,y:-380,r:12,rescued:false,bob:0};}
function buildRaidFloor(floorNum){
  const n=clamp(Math.floor(floorNum)||1,1,50),rng=mulberry32(9001+n*7919),walls=[],gap=140;
  const add=(x,y,w,h)=>walls.push({x,y,w,h});
  add(-780,-560,1560,36);add(-780,524,1560,36);add(-780,-560,36,1120);add(744,-560,36,1120);
  for(const y of[-120,120]){
    let cursor=-744;
    for(const c of[-520,0,520]){
      if(c-gap/2>cursor)add(cursor,y,c-gap/2-cursor,24);
      cursor=c+gap/2;
    }
    if(744>cursor)add(cursor,y,744-cursor,24);
  }
  for(const x of[-260,260])for(const seg of[[-534,-410],[-270,-144],[144,270],[410,524]])add(x-13,seg[0],26,seg[1]-seg[0]);
  const rooms=[];
  for(const cy of[-330,330])for(const cx of[-520,0,520])rooms.push({x:cx,y:cy,w:480,h:340});
  const vents=[];
  for(const v of[[-520,-330],[0,-330],[520,-330],[0,330],[520,330],[0,0]])vents.push({x:v[0],y:v[1],r:26,ph:rng()*TAU});
  const theme=n<=15?'office':n<=30?'cryo':n<=44?'reactor':'penthouse';
  const icePatches=theme==='cryo'?[{x:-520,y:-330,r:118,life:1e6,max:1e6},{x:520,y:330,r:118,life:1e6,max:1e6}]:[];
  const easterTerminal=n===42?{x:460,y:0,r:22,used:false,holdT:0}:null;
  return{floor:n,theme,walls,rooms,vents,icePatches,easterTerminal,omegaDown:false,lift:{x:0,y:-445,r:58,open:false,radioT:0},roofPad:n>=50?{x:150,y:-350,rx:98,ry:58}:null,hostage:null,cleared:false,final:n>=50,bossFloor:n%5===0,label:n>=50?'КРЫША НЕБОСКРЁБА':n%5===0?'БОСС-ЭТАЖ':theme==='reactor'?'РЕАКТОРНЫЙ ЦЕХ':theme==='cryo'?'КРИО-БЛОК':theme==='penthouse'?'ПЕНТХАУС':'ОФИСНЫЙ СЕКТОР'};
}
function pointInWall(x,y,pad=0){
  if(!isRaidRun())return false;
  for(const w of raidFloor.walls)if(x>=w.x-pad&&x<=w.x+w.w+pad&&y>=w.y-pad&&y<=w.y+w.h+pad)return true;
  return false;
}
function resolveWallCircle(x,y,r){
  const out={x,y,hit:false,nx:0,ny:0};
  if(!isRaidRun())return out;
  for(let pass=0;pass<3;pass++)for(const w of raidFloor.walls){
    const qx=clamp(x,w.x,w.x+w.w),qy=clamp(y,w.y,w.y+w.h);
    let dx=x-qx,dy=y-qy,d2=dx*dx+dy*dy;
    if(d2>=r*r)continue;
    out.hit=true;
    const d=Math.sqrt(d2);
    if(d<.0001){
      const dl=x-w.x,dr=w.x+w.w-x,dt=y-w.y,db=w.y+w.h-y,m=Math.min(dl,dr,dt,db);
      if(m===dl){x=w.x-r;out.nx=-1;out.ny=0;}
      else if(m===dr){x=w.x+w.w+r;out.nx=1;out.ny=0;}
      else if(m===dt){y=w.y-r;out.nx=0;out.ny=-1;}
      else{y=w.y+w.h+r;out.nx=0;out.ny=1;}
    }else{
      out.nx=dx/d;out.ny=dy/d;
      const push=r-d+.01;x+=out.nx*push;y+=out.ny*push;
    }
  }
  out.x=x;out.y=y;return out;
}
function raidSpawnPoint(pad=0){
  if(!isRaidRun())return{x:rand(-700,700),y:rand(-500,500)};
  for(let i=0;i<240;i++){
    const x=rand(-716,716),y=rand(-496,496);
    if(pointInWall(x,y,pad+22))continue;
    if(player&&dist2(x,y,player.x,player.y)<150*150)continue;
    if(dist2(x,y,raidFloor.lift.x,raidFloor.lift.y)<120*120)continue;
    if(raidFloor.hostage&&dist2(x,y,raidFloor.hostage.x,raidFloor.hostage.y)<130*130)continue;
    return{x,y};
  }
  return{x:rand(-640,640),y:rand(180,470)};
}
function prewarmChunk(){
  if(chunkBudgetMs<=0||!player||!chunks||typeof isRaidRun==='function'&&isRaidRun())return;
  const pcx=Math.floor(player.x/CH),pcy=Math.floor(player.y/CH),vx=player.vx||0,vy=player.vy||0,sp=Math.hypot(vx,vy);
  // PERF: ��?�?�?�� �?�'�?��' �?" �?�� �?�?�?����? �?�?�?��?�?��� �ؐ��?��� �?���?�?�'�?�? (�?��?�?�?�?��? �+�?�?���'�� ����?�?��).
  if(sp<10)return;
  const ux=sp>30?vx/sp:0,uy=sp>30?vy/sp:0,cand=[];
  if(sp>30){
    for(const step of[1,2,3,4])for(const side of[-1,0,1]){
      cand.push([pcx+Math.round(ux*step-uy*side*step*.7),pcy+Math.round(uy*step+ux*side*step*.7)]);
    }
  }else{
    for(const[dx,dy]of[[1,0],[0,1],[-1,0],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]])cand.push([pcx+dx,pcy+dy]);
  }
  const seen=new Set();
  let made=0;
  for(const[cx,cy]of cand){
    if(chunkBudgetMs<=1||made>=2)break;
    const k=cx+','+cy;
    if(seen.has(k))continue;
    seen.add(k);
    if(chunks.has(k))continue;
    const c=tryChunkAt(cx,cy);
    if(c){made++; if(c.dirty&&typeof bakeChunk==='function'){bakeChunk(c);c.dirty=false;}}
  }
}// SEC: none (world.js — клиентская генерация мира).
// SEC-SERVER: не применимо; сервер не должен доверять клиентской геометрии/сиду для античита.
