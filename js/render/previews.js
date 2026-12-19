"use strict";

// SEC: отдельный скретч-канвас на каждый вызов — без общего _scratch и реентрантных гонок
function gunIcon(cnv,w,scale){scale=scale||2.1;const c=cnv.getContext('2d');c.imageSmoothingEnabled=false;c.mozImageSmoothingEnabled=false;c.webkitImageSmoothingEnabled=false;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,cnv.width,cnv.height);
const scratch=document.createElement('canvas'),sc=scratch.getContext('2d',{willReadFrequently:true});
const pad=30,sw=Math.ceil(cnv.width/scale)+pad*2,sh=Math.ceil(cnv.height/scale)+pad*2;
if(scratch.width!==sw||scratch.height!==sh){scratch.width=sw;scratch.height=sh;}
sc.setTransform(1,0,0,1,0,0);sc.clearRect(0,0,sw,sh);sc.save();sc.translate(sw/2,sh/2);drawGun(sc,w,0);sc.restore();
const data=sc.getImageData(0,0,sw,sh).data;let minX=sw,minY=sh,maxX=-1,maxY=-1;
for(let y=0;y<sh;y++)for(let x=0;x<sw;x++)if(data[(y*sw+x)*4+3]>12){if(x<minX)minX=x;if(y<minY)minY=y;if(x>maxX)maxX=x;if(y>maxY)maxY=y;}
if(maxX<0){minX=0;minY=0;maxX=1;maxY=1;}
const bw=maxX-minX+1,bh=maxY-minY+1,fit=Math.min(scale,(cnv.width-6)/bw,(cnv.height-6)/bh);
c.save();c.translate(cnv.width/2,cnv.height/2);c.scale(fit,fit);c.drawImage(scratch,minX,minY,bw,bh,-bw/2,-bh/2,bw,bh);c.restore();}
function skinPrev(cnv,sk){const c=cnv.getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,cnv.width,cnv.height);
c.save();c.translate(cnv.width/2,cnv.height*.68);c.scale(2.1,2.1);drawDude(c,sk,.7,-.35,{w:WMAP[S.loadout[0]]||WEAPONS[0],rel:0,muz:0,water:false,flash:0});c.restore();}
function skinAvatar(cnv,sk){
  const c=cnv.getContext('2d'),w=cnv.width||34,h=cnv.height||34;
  c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,w,h);
  c.save();c.translate(w/2,h*1.06);c.scale(1.1,1.1);
  drawDude(c,sk||SKINS[0],.7,-.35,{w:null,rel:0,muz:0,water:false,flash:0});
  c.restore();
}
function bestiaryPortrait(cnv,kind,id,arm){const c=cnv.getContext('2d'),w=cnv.width||68,h=cnv.height||68;
  c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,w,h);
  // SEC: отдельный скретч-канвас на вызов; глобальный ctx не мутируем (передаём контекст параметром), player восстанавливаем в finally
  const scratch=document.createElement('canvas'),sc=scratch.getContext('2d',{willReadFrequently:true});
  const sw=280,sh=280;
  if(scratch.width!==sw||scratch.height!==sh){scratch.width=sw;scratch.height=sh;}
  sc.setTransform(1,0,0,1,0,0);sc.clearRect(0,0,sw,sh);
  let e;
  if(kind==='boss'){const b=BOSSES.find(x=>x.id===id)||BOSSES[0];
    e={type:'boss',boss:b.id,name:b.name,col:b.col,skin:b.skin,shirt:b.shirt,x:sw/2,y:sh*.58,r:b.r,hp:b.hp,maxhp:b.hp,spd:b.spd,step:.9,ph:1.2,flash:0,freeze:0,burn:0,wind:0,chg:0,spawnT:0,inWater:false,ovenTimer:0};}
  else{const t=ET[id]||ET.walker;
    e={type:id,x:sw/2,y:sh*.66,r:t.r,hp:t.hp,maxhp:t.hp,spd:t.spd,dmg:t.dmg,score:t.score,step:1.1,ph:1.4,arm:arm||null,wind:0,chg:0,lunge:0,flash:0,freeze:0,burn:0,spawnT:0,latched:false,inWater:false,elite:false,hpShow:0,ovenTimer:0};}
  const oldPlayer=player;
  try{player={x:e.x+60,y:e.y-20,dir:0};if(kind==='boss')drawBoss(e,sc);else drawEnemy(e,sc);}
  finally{player=oldPlayer;}
  const data=sc.getImageData(0,0,sw,sh).data;let minX=sw,minY=sh,maxX=-1,maxY=-1;
  for(let y=0;y<sh;y++)for(let x=0;x<sw;x++)if(data[(y*sw+x)*4+3]>12){if(x<minX)minX=x;if(y<minY)minY=y;if(x>maxX)maxX=x;if(y>maxY)maxY=y;}
  if(maxX<0){minX=0;minY=0;maxX=1;maxY=1;}
  const bw=maxX-minX+1,bh=maxY-minY+1,fit=Math.min((w-8)/bw,(h-8)/bh,2.2);
  c.save();c.translate(w/2,h/2);c.scale(fit,fit);c.drawImage(scratch,minX,minY,bw,bh,-bw/2,-bh/2,bw,bh);c.restore();
}

// SEC: none.
// SEC-SERVER: render.js не обращается к серверу. Клиентские данные (leaderboard/friends) обязаны быть
// SEC-SERVER: экранированы на клиенте (см. main.js esc) и валидированы на сервере (см. state.js SEC-SERVER).
