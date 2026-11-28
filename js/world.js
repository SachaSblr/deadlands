"use strict";
const chunkCanvasPool = [];
let chunkGenLeft = 1;
const _gridH = new Float32Array(4096);
const _gridBridge = new Uint8Array(4096);
function recycleChunkCanvas(v){if(v&&v.g){if(chunkCanvasPool.length<40)chunkCanvasPool.push(v.g);v.g=null;}}
function treeLeafBlobs(size,rng,style){
  const blobs=[{dx:0,dy:0,r:size*.62}];
  for(let j=0;j<4;j++){const ba=rng()*TAU,bd=size*(.18+rng()*.22),r=size*(.46+rng()*.2);blobs.push({dx:Math.cos(ba)*bd,dy:Math.sin(ba)*bd,r});}
  return blobs;
}
const survivalIsWater=isWater;
const survivalIsBridge=isBridge;
const survivalIsIce=isIce;
isWater=(x,y)=>isRaidRun()?false:survivalIsWater(x,y);
isBridge=(x,y)=>isRaidRun()?false:survivalIsBridge(x,y);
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
