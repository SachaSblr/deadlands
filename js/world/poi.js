"use strict";

const POI_CELL = 1280;
const POI_SPAWN_CLEAR_RADIUS = 155;
const POI_FOOT_W = 220, POI_FOOT_H = 170;
const POI_MAX_R = 145;
const poiCells = new Map();

// Планировки точек интереса. Каждый шаблон — функция-строитель b:
// b.wall(dx,dy,w,h,mat,kind), b.prop(kind,dx,dy,size,extra),
// b.barrel(dx,dy,extra), b.crate(dx,dy), b.lamp(dx,dy,h,bright), b.fire(dx,dy,extra), b.rng().
const POI_TEMPLATES = {
  checkpoint(b){
    b.wall(-70,-68,52,14,'sandbag','sandbags');b.wall(70,-68,52,14,'sandbag','sandbags');
    b.wall(-70,68,52,16,'concrete');b.wall(70,68,52,16,'concrete');
    b.wall(-104,-44,16,34,'concrete');b.wall(-104,44,16,34,'concrete');
    b.wall(104,-44,16,34,'concrete');b.wall(104,44,16,34,'concrete');
    b.lamp(82,-24,38,true);b.barrel(-48,22);b.crate(22,34);
    if(b.rng()<.7)b.crate(-14,-22);
  },
  camp(b){
    b.prop('firepit',0,0,14,{r:12,hitR:12,solid:true,hp:70,maxhp:70,dead:false});
    b.fire(0,0,{overPit:true});
    b.wall(-38,24,32,9,'log','bench');
    b.wall(38,24,32,9,'log','bench');
    const tentV=b.rng()<.5?[0,1]:[1,0];
    b.prop('tent',-64,-46,52,{w:44,h:26,variant:tentV[0],hitR:26,solid:true,hp:60,maxhp:60,dead:false});
    b.prop('tent',66,-42,52,{w:44,h:26,variant:tentV[1],hitR:26,solid:true,hp:60,maxhp:60,dead:false});
    b.crate(80,54);b.crate(102,40);
    b.lamp(-94,-76,34,false);
    b.prop('woodpile',-82,52,22,{w:28,h:12,hitR:16,solid:true,hp:40,maxhp:40,dead:false});
  },
  ruins(b){
    b.wall(-72,-32,30,30,'stone','ruin_pillar');
    b.wall(72,-32,30,30,'stone','ruin_pillar');
    b.wall(-38,-66,48,20,'stone','ruin_wall');
    b.wall(42,-66,42,20,'stone','ruin_wall');
    b.wall(-94,16,22,46,'stone','ruin_wall');
    b.wall(94,10,22,42,'stone','ruin_wall');
    b.wall(-56,62,54,20,'stone','ruin_wall');
    b.prop('ruin_fallen',56,60,.2,{w:44,h:14,solid:false,hitR:0,ang:-0.22});
    b.prop('ruin_rubble',-66,-34,0,{w:24,h:16,solid:false,hitR:0});
    b.prop('ruin_rubble',64,-30,0,{w:22,h:14,solid:false,hitR:0});
    b.prop('ruin_rubble',-72,42,0,{w:20,h:14,solid:false,hitR:0});
    b.barrel(-18,-4,{dropLoot:true});
    b.crate(24,6);
  },
  well(b){
    b.prop('well',0,0,22,{hitR:22,solid:true,hp:120,dead:false});
    b.wall(-74,18,42,13,'stone','parapet');b.wall(74,18,42,13,'stone','parapet');
    b.lamp(-92,-30,36,false);
    if(b.rng()<.6)b.lamp(92,-30,36,false);
    b.crate(-16,70);
    if(b.rng()<.5)b.crate(28,72);
  },
  outpost(b){
    b.wall(-72,-32,30,30,'sandstone','outpost_pillar');
    b.wall(72,-32,30,30,'sandstone','outpost_pillar');
    b.wall(-38,-66,48,20,'sandstone','outpost_wall');
    b.wall(42,-66,42,20,'sandstone','outpost_wall');
    b.wall(-94,16,22,46,'sandstone','outpost_wall');
    b.wall(94,10,22,42,'sandstone','outpost_wall');
    b.wall(-56,62,54,20,'sandstone','outpost_wall');
    b.prop('outpost_fallen',56,60,.2,{w:44,h:14,solid:false,hitR:0,ang:-0.22});
    b.prop('outpost_rubble',-66,-34,0,{w:24,h:16,solid:false,hitR:0});
    b.prop('outpost_rubble',64,-30,0,{w:22,h:14,solid:false,hitR:0});
    b.prop('outpost_rubble',-72,42,0,{w:20,h:14,solid:false,hitR:0});
    b.barrel(-18,-4,{dropLoot:true});
    b.crate(24,6);
  },
  _default(b){
    b.wall(-72,-70,52,20,'steel');b.wall(72,-70,52,20,'steel');
    b.wall(-96,0,20,60,'steel');
    b.wall(96,-52,18,36,'steel');b.wall(96,52,18,36,'steel');
    b.wall(-58,70,52,18,'steel');b.wall(58,70,52,18,'steel');
    b.lamp(0,-30,44,true);b.barrel(-48,22);b.crate(38,24);
  }
};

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
  const walls=[],props=[],q=(dx,dy)=>({x:p.x+dx,y:p.y+dy});
  const W=(dx,dy,w,h,mat,kind)=>{if(walls.length+props.length>=MAX_CHUNK_OBJS)return;const z=q(dx,dy);walls.push({kind:kind||'wall',x:z.x,y:z.y,w,h,ang:0,mat});};
  const P=(kind,dx,dy,size,extra)=>{if(walls.length+props.length>=MAX_CHUNK_OBJS)return;const z=q(dx,dy);props.push(Object.assign({},extra||{},{kind,x:z.x,y:z.y,size,ph:rng()*TAU,ang:extra&&extra.ang!==undefined?extra.ang:0}));};
  const b={
    rng,
    wall:W,
    prop:P,
    barrel:(dx,dy,extra)=>P('barrel',dx,dy,12,Object.assign({hitR:10,solid:true,hp:34,dead:false},extra||{})),
    crate:(dx,dy)=>P('crate',dx,dy,13,{hitR:9,solid:true,hp:26,dead:false}),
    lamp:(dx,dy,h,bright)=>P('lamp',dx,dy,8,{hitR:6.5,solid:true,h:h||36,hp:20,maxhp:20,dead:false,broken:false,bright:!!bright}),
    fire:(dx,dy,extra)=>P('fire',dx,dy,14,Object.assign({logs:[rng()*TAU,rng()*TAU,rng()*TAU]},extra||{}))
  };
  (POI_TEMPLATES[p.type]||POI_TEMPLATES._default)(b);
  return{ang:0,walls,props};
}
function poiObjects(p){
  const out=[];
  if(!p||!p.layout)return out;
  for(const w of p.layout.walls)out.push(Object.assign({},w));
  for(const q of p.layout.props)out.push(Object.assign({},q));
  return out;
}
function poisInBox(x1,y1,x2,y2){
  const out=[],r=155,gx1=Math.floor((x1-r)/POI_CELL),gx2=Math.floor((x2+r)/POI_CELL),gy1=Math.floor((y1-r)/POI_CELL),gy2=Math.floor((y2+r)/POI_CELL);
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
