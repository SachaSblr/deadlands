"use strict";
const chunkCanvasPool = [];
let chunkGenLeft = 1;
const _gridH = new Float32Array(4096);
const _gridBridge = new Uint8Array(4096);
const ROAD_CELL = 1024;
const roadCells = new Map();
function recycleChunkCanvas(v){if(v&&v.g){if(chunkCanvasPool.length<40)chunkCanvasPool.push(v.g);v.g=null;}}
function treeLeafBlobs(size,rng,style){
  const blobs=[{dx:0,dy:0,r:size*.62}];
  for(let j=0;j<4;j++){const ba=rng()*TAU,bd=size*(.18+rng()*.22),r=size*(.46+rng()*.2);blobs.push({dx:Math.cos(ba)*bd,dy:Math.sin(ba)*bd,r});}
  return blobs;
}

function roadNodePos(gx,gy){
  const cx=gx*ROAD_CELL+ROAD_CELL*.5,cy=gy*ROAD_CELL+ROAD_CELL*.5;
  let x,y;
  if(gx===0&&gy===0){x=95;y=45;}
  else{x=cx+(hash2(gx,gy,seed+301)-.5)*560;y=cy+(hash2(gx+31,gy+17,seed+301)-.5)*560;}
  if(heightAt(x,y)<.38){
    let bx=x,by=y,bh=heightAt(x,y),found=false;
    const a0=hash2(gx,gy,seed+318)*TAU;
    for(let r=24;r<=320&&!found;r+=16){
      const steps=12+((r/16)|0)*2;
      for(let i=0;i<steps;i++){
        const a=a0+TAU*i/steps,tx=x+Math.cos(a)*r,ty=y+Math.sin(a)*r,h=heightAt(tx,ty);
        if(h>=.38){bx=tx;by=ty;found=true;break;}
        if(h>bh){bx=tx;by=ty;bh=h;}
      }
    }
    x=bx;y=by;
  }
  return{x,y};
}
function roadCellBase(gx,gy){
  const key=gx+','+gy;
  let c=roadCells.get(key);
  if(c)return c;
  c={gx,gy,node:roadNodePos(gx,gy),paths:[],bridges:[],degree:0,edgesBuilt:false,builtEdges:new Set(),edgeOk:new Set()};
  roadCells.set(key,c);
  return c;
}
function getRoadNode(gx,gy){return roadCellBase(gx,gy).node;}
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
function roadEdgeKey(ax,ay,bx,by){return ax+','+ay+'>'+bx+','+by;}
function roadCanon(gx,gy,tx,ty){return gx<tx||(gx===tx&&gy<=ty)?[gx,gy,tx,ty]:[tx,ty,gx,gy];}
function roadEdgeExists(ax,ay,bx,by){
  const dx=bx-ax,dy=by-ay;
  if(dx===1&&dy===0)return hash2(ax,ay,seed+311)<.82;
  if(dx===0&&dy===1)return hash2(ax,ay,seed+312)<.82;
  if(dx===1&&dy===1)return hash2(ax,ay,seed+313)<.14&&hash2(ax,ay,seed+314)<.5;
  if(dx===1&&dy===-1)return hash2(ax,ay,seed+313)<.14&&hash2(ax,ay,seed+314)>=.5;
  return false;
}
function roadIncidentEdges(gx,gy){
  const out=[];
  for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++){
    if(!dx&&!dy)continue;
    const e=roadCanon(gx,gy,gx+dx,gy+dy);
    if(roadEdgeExists(e[0],e[1],e[2],e[3]))out.push(e);
  }
  return out;
}
function roadNodeDegree(gx,gy){
  let d=0;
  for(const e of roadIncidentEdges(gx,gy))if(roadCellBase(e[0],e[1]).edgeOk.has(roadEdgeKey(e[0],e[1],e[2],e[3])))d++;
  return d;
}
function roadBridgeHitsBox(m,x1,y1,x2,y2){
  const pad=m.w*.5+64;
  return Math.max(m.ax,m.bx)+pad>=x1&&Math.min(m.ax,m.bx)-pad<=x2&&Math.max(m.ay,m.by)+pad>=y1&&Math.min(m.ay,m.by)-pad<=y2;
}
function roadCurvePoints(ax,ay,bx,by){
  const a=roadCellBase(ax,ay).node,b=roadCellBase(bx,by).node;
  const dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy)||1;
  const off=(hash2(ax*13+bx*7,ay*13+by*7,seed+317)-.5)*260;
  const jitter=(hash2(ax*31+bx*17,ay*29+by*19,seed+318)-.5)*48;
  const cx=(a.x+b.x)*.5-dy/len*off,cy=(a.y+b.y)*.5+dx/len*off;
  const steps=22,pts=[];
  for(let i=0;i<=steps;i++){
    const t=i/steps,u=1-t;
    const qx=u*u*a.x+2*u*t*cx+t*t*b.x,qy=u*u*a.y+2*u*t*cy+t*t*b.y;
    const vx=2*u*(cx-a.x)+2*t*(b.x-cx),vy=2*u*(cy-a.y)+2*t*(b.y-cy),vl=Math.hypot(vx,vy)||1;
    const wave=Math.sin(t*TAU)*jitter;
    pts.push({x:qx-vy/vl*wave,y:qy+vx/vl*wave});
  }
  return pts;
}
function roadFinePoints(pts){
  const fine=[{x:pts[0].x,y:pts[0].y}];
  for(let i=1;i<pts.length;i++){
    const a=pts[i-1],b=pts[i],steps=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)/7));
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
  const owner=roadCellBase(ax,ay),target=roadCellBase(bx,by),key=roadEdgeKey(ax,ay,bx,by);
  if(owner.builtEdges.has(key))return;
  owner.builtEdges.add(key);
  const id=Math.floor(hash2(ax*17+bx*29,ay*19+by*23,seed+401)*4294967295);
  const fine=roadFinePoints(roadCurvePoints(ax,ay,bx,by)),runs=[];
  let start=-1;
  for(let i=0;i<fine.length;i++){
    const q=fine[i],wet=waterAt(q.x,q.y,heightAt(q.x,q.y));
    if(wet&&start<0)start=i;
    if(start>=0&&(!wet||i===fine.length-1)){runs.push([start,wet?i:i-1]);start=-1;}
  }
  for(const r of runs)if(roadWaterLength(fine,r[0],r[1])>230)return;
  for(const r of runs){
    const i=r[0],j=r[1],w=roadWaterLength(fine,i,j);
    if(w<28)continue;
    const dx=fine[j].x-fine[i].x,dy=fine[j].y-fine[i].y,l=Math.hypot(dx,dy)||1;
    const m={ax:fine[i].x-dx/l*16,ay:fine[i].y-dy/l*16,bx:fine[j].x+dx/l*16,by:fine[j].y+dy/l*16,len:w+32,ang:Math.atan2(dy,dx),w:38};
    addRoadBridge(owner,m);
    if(target!==owner)addRoadBridge(target,m);
  }
  const path={pts:fine,id};
  owner.paths.push(path);
  if(target!==owner)target.paths.push(path);
  owner.edgeOk.add(key);
}
function getRoadCell(gx,gy){
  const c=roadCellBase(gx,gy);
  if(c.edgesBuilt)return c;
  c.edgesBuilt=true;
  for(const e of roadIncidentEdges(gx,gy))buildRoadEdge(e[0],e[1],e[2],e[3]);
  c.degree=roadNodeDegree(gx,gy);
  return c;
}
function roadQuery(x1,y1,x2,y2,pathsToo){
  const paths=[],bridges=[],nodes=[],seenPaths=new Set(),seenBridges=new Set();
  const gx1=Math.floor((x1-512)/ROAD_CELL),gx2=Math.floor((x2+512)/ROAD_CELL);
  const gy1=Math.floor((y1-512)/ROAD_CELL),gy2=Math.floor((y2+512)/ROAD_CELL);
  const bx1=x1-64,bx2=x2+64,by1=y1-64,by2=y2+64;
  for(let gx=gx1;gx<=gx2;gx++)for(let gy=gy1;gy<=gy2;gy++){
    const c=getRoadCell(gx,gy);
    if(pathsToo){
      for(const p of c.paths)if(!seenPaths.has(p)&&roadPathHitsBox(p,bx1,by1,bx2,by2)){seenPaths.add(p);paths.push(p);}
      if(c.degree>=3&&c.node.x>=bx1&&c.node.x<=bx2&&c.node.y>=by1&&c.node.y<=by2)nodes.push({x:c.node.x,y:c.node.y,degree:c.degree});
    }
    for(const m of c.bridges)if(!seenBridges.has(m)&&roadBridgeHitsBox(m,bx1,by1,bx2,by2)){seenBridges.add(m);bridges.push(m);}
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
function drawRoadBridge(gc,m,x0,y0){
  gc.save();gc.translate(m.ax-x0,m.ay-y0);gc.rotate(m.ang);
  gc.fillStyle='rgba(10, 22, 32, 0.38)';
  gc.fillRect(-5,-m.w*.5-5,m.len+10,m.w+10);
  gc.fillStyle='#3b2412';
  gc.fillRect(0,-m.w*.5+4,m.len,6);
  gc.fillRect(0,m.w*.5-10,m.len,6);
  for(let d=0;d<m.len;d+=7){
    gc.fillStyle=((d/7)|0)%2?'#69401c':'#7d4e24';
    gc.fillRect(d,-m.w*.5,6,m.w);
    gc.fillStyle='#3b2412';
    gc.fillRect(d+6,-m.w*.5,1,m.w);
  }
  gc.fillStyle='#4a2c11';
  for(const px of[-8,m.len-8])for(const py of[-m.w*.5,m.w*.5-8])gc.fillRect(px,py,8,8);
  gc.restore();
}
function drawRoadNetwork(gc,x0,y0,data){
  if(!data.paths.length&&!data.bridges.length)return;
  const bi=biomeInfo(x0+CH*.5,y0+CH*.5),snowK=bi.w.snow,desertK=bi.w.desert;
  const shoulder=mixHex(mixHex('#5a472c','#b89c56',desertK),'#8ca4b8',snowK);
  const main=mixHex('#6b5636','#9eb5c9',snowK);
  const track=mixHex('#5c4a2e','#c9dbe8',snowK);
  const grit=snowK>.5?'#f4fbff':desertK>.5?'#d9bd6b':'#8a6d42';
  gc.save();gc.lineCap='round';gc.lineJoin='round';
  const stroke=(pts,width,color,alpha)=>{
    gc.globalAlpha=alpha;gc.strokeStyle=color;gc.lineWidth=width;
    gc.beginPath();gc.moveTo(pts[0].x-x0,pts[0].y-y0);
    for(let i=1;i<pts.length;i++)gc.lineTo(pts[i].x-x0,pts[i].y-y0);
    gc.stroke();
  };
  for(const p of data.paths){const pts=p.pts||p;if(pts.length>1)stroke(pts,32,shoulder,.32);}
  for(const p of data.paths){const pts=p.pts||p;if(pts.length>1)stroke(pts,22,main,1);}
  gc.globalAlpha=.34;gc.strokeStyle=track;gc.lineWidth=7;
  for(const p of data.paths){
    const pts=p.pts||p;if(pts.length<2)continue;
    gc.beginPath();let open=false;
    for(let i=0;i<pts.length;i++){
      if(hash2(i*13+5,p.id,seed+903)<.24){open=false;continue;}
      const lx=pts[i].x-x0,ly=pts[i].y-y0;
      if(!open){gc.moveTo(lx,ly);open=true;}else gc.lineTo(lx,ly);
    }
    gc.stroke();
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
        gc.globalAlpha=.55;gc.fillStyle=r>.86?grit:shoulder;
        gc.beginPath();gc.ellipse(wx-x0,wy-y0,1.2+r*2.6,.8+r*1.5,r*TAU,0,TAU);gc.fill();
      }
    }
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
  for(const v of[[-520,-330],[0,-330],[520,-330],[-520,330],[0,330],[520,330],[0,0]])vents.push({x:v[0],y:v[1],r:26,ph:rng()*TAU});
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
  if(chunkGenLeft<=0||!player||!chunks)return;
  const pcx=Math.floor(player.x/CH),pcy=Math.floor(player.y/CH),vx=player.vx||0,vy=player.vy||0,sp=Math.hypot(vx,vy);
  const ux=sp>30?vx/sp:0,uy=sp>30?vy/sp:0,cand=[];
  for(const step of[1,2]){
    const cx=pcx+Math.round(ux*step),cy=pcy+Math.round(uy*step);
    if(!chunks.has(cx+','+cy))cand.push([cx,cy]);
  }
  if(!ux&&!uy)for(const[dx,dy]of[[1,0],[0,1],[-1,0],[0,-1],[1,1],[-1,-1]]){
    const cx=pcx+dx,cy=pcy+dy;
    if(!chunks.has(cx+','+cy))cand.push([cx,cy]);
  }
  for(const[cx,cy]of cand){if(!chunks.has(cx+','+cy)){chunkAt(cx,cy);chunkGenLeft--;return;}}
}
