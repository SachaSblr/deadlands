"use strict";

function harpoonHook(b,item,target){b.phase='pull';b.item=item||null;b.target=target||null;b.pullT=b.pullMax||.28;
  const owner=b.owner||player,k=item||target;b.sx=k.x;b.sy=k.y;b.startD=Math.hypot(owner.x-k.x,owner.y-k.y)||1;
  b.vx=0;b.vy=0;b.life=Math.max(b.life,.6);b.hit=target?[target]:(b.hit||[]);
  burst(b.x,b.y,'spark',6,150,.3,2.5,'#7fe3ff');}
function harpoonRelease(b){if(b.phase==='pull')A.play('swap');b.phase='done';b.dead=true;}
function harpoonPull(b,wdt){const p=b.owner||player,obj=b.item||b.target;
  if(!obj||obj.dead||!p){harpoonRelease(b);return;}
  const k=1-clamp(b.pullT/(b.pullMax||.28),0,1),f=easeOut(k);
  if(b.item){b.item.x=b.sx+(p.x-b.sx)*f;b.item.y=b.sy+(p.y-b.sy)*f;b.x=b.item.x;b.y=b.item.y;
    if(Math.random()<.5)burst(b.x,b.y,'frost',1,70,.25,2,'#7fe3ff');}
  else{const e=b.target;e.stun=Math.max(e.stun||0,.9);
    const dx=e.x-p.x,dy=e.y-p.y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d;
    const endD=Math.min(b.startD,(p.r||13)+e.r+14),want=endD+(b.startD-endD)*(1-f);
    if(e.isBoss||e.type==='brute'){p.x=e.x-ux*want;p.y=e.y-uy*want;p.kx=0;p.ky=0;p.inv=Math.max(p.inv||0,.35);
      if(Math.random()<.5)burst(p.x,p.y,'dirt',2,90,.3,2.5,'#6b6250');}
    else{e.x=p.x+ux*want;e.y=p.y+uy*want;e.kx=0;e.ky=0;
      if(Math.random()<.5)burst(e.x,e.y,'blood',2,90,.3,2.5,e.col||'#a02428');}
    b.x=e.x;b.y=e.y;}
  b.pullT-=wdt;if(b.pullT<=0)harpoonRelease(b);}

function latchHound(e,target){
  target=target||player;
  const r=Math.random();
  e.latchPart=r<.8?'leg':(r<.9?'arm1':'arm2');
  e.latched=true;e.latchT=2.6;e.latchBiteT=.25;e.latchSide=Math.random()<.5?-1:1;
  A.play('bite');vib([30,40,50]);
  if(target===player){
    e.latchedTargetId=null;
    player.latchedBy=e;
    const slot=houndCurrentSlot();
    if(e.latchPart==='arm1'&&(slot===0||slot===2))selectW(1);
    else if(e.latchPart==='arm2'&&(slot===1||slot===2))selectW(0);
    toast(e.latchPart==='leg'?'🐕 Гончая вцепилась в ногу! Скорость снижена':'🐕 Гончая схватила руку! Оружие переключено',2.2);
  }else{
    e.latchedTargetId=target.id;
    target.latchedBy=e;
    toast('🐕 Гончая вцепилась в '+(target.name||'союзника')+'!',2.2);
  }
  burst(e.x,e.y-6,'blood',8,130,.45,2.6,'#a02428');
}
function releaseHound(e){if(!e)return;e.latched=false;e.latchT=0;e.latchBiteT=0;if(player&&player.latchedBy===e)player.latchedBy=null;
  if(e.latchedTargetId&&typeof NET!=='undefined'&&NET.remotePlayers){const rp=NET.remotePlayers.get(e.latchedTargetId);if(rp&&rp.latchedBy===e)rp.latchedBy=null;}
  e.latchedTargetId=null;e.atkCd=Math.max(e.atkCd||0,.5);}
function updateHoundLatch(e,wdt){
  if(!e.latched)return;
  let target=player;
  if(e.latchedTargetId){target=typeof NET!=='undefined'&&NET.remotePlayers?NET.remotePlayers.get(e.latchedTargetId):null;}
  if(!target||e.dead||e.hp<=0||target.hp<=0||target.dead||target.downed){releaseHound(e);return;}
  const pos=houndAnchorPos(e.latchPart,e.latchSide,target),wig=Math.sin(wTime*28)*3;
  e.x=pos.x+Math.cos(target.dir+Math.PI/2)*wig;
  e.y=pos.y+Math.sin(target.dir+Math.PI/2)*wig;
  e.kx=0;e.ky=0;e.ivx=0;e.ivy=0;
  e.latchT-=wdt;e.latchBiteT-=wdt;
  if(e.latchBiteT<=0){e.latchBiteT=.65;damagePlayer(4,'Гончая',target);burst(e.x,e.y-4,'blood',5,110,.35,2.2,'#a02428');}
  if(e.latchT<=0)releaseHound(e);
}
function startBaseNight(){
  if(!run)return;
  run.phase='night';run.phaseT=60;run.cleared=false;
  const d=DIFFS[run.diff]||DIFFS.normal;
  const nPlayers=(typeof NET!=='undefined'&&NET.active)?(1+NET.remotePlayers.size):1;
  const coopMul=1+.55*(nPlayers-1);
  run.toSpawn=Math.min(70,Math.round((7+3.5*run.wave)*d.budget*coopMul));
  run.spawnT=.5;
  if(run.wave%5===0)spawnBoss();
  A.play('wave');
  BAN('🌙 НОЧЬ '+run.wave,'Орда выходит на охоту!','#ff5d40');
}
function updateBaseCycle(wdt){
  if(!run||!player)return;
  if(run.phase==='night'){
    run.phaseT-=wdt;
    if(run.toSpawn>0){
      run.spawnT-=wdt;
      if(run.spawnT<=0&&enemies.length<52){
        spawnEnemy(pickType(run.wave));run.toSpawn--;
        run.spawnT=Math.max(.28,1.02-.035*run.wave);
      }
    }
    const left=enemies.filter(e=>!e.dead&&!e.demo).length;
    if(run.phaseT<=0&&run.toSpawn<=0&&left===0)waveDone();
    else if(run.phaseT<=-20){enemies=[];run.boss=null;waveDone();}
    return;
  }
  if(run.phase!=='day'){run.phase='day';run.phaseT=75;run.spawnT=2;}
  run.phaseT-=wdt;run.spawnT-=wdt;
  if(run.spawnT<=0&&enemies.filter(e=>!e.dead&&!e.demo).length<7){
    run.spawnT=rand(6,10);
    spawnEnemy(Math.random()<.8?'walker':'runner');
  }
  if(run.phaseT<=0)startBaseNight();
}
