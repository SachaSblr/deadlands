"use strict";
// SEC: секреты в клиентском бандле НЕ являются секретом. Это только UX-гейт; роль/пароль обязаны проверяться сервером.
const SECRETS={adminPass:'sacha',safeCode:'17022008'};
let deathZoom=1,arsQuery='',delProfArm=false,rebinding=null,adminPassPrevPid=null,safeCodeInput='',safePromptCooldown=false,hubTipIdx=-1,selPauseChip=null;
var dynLvl=0;
let perfAcc=0,perfN=0,perfBad=0,perfGood=0,perfCool=0;
const DYN_PART=[1,.65,.4],DYN_DPR=[1,.86,.72];
const BIND_ACTIONS=[['up','Вверх'],['down','Вниз'],['left','Влево'],['right','Вправо'],['dash','Навык'],['reload','Перезарядка'],['slot1','Слот 1'],['slot2','Слот 2'],['slot3','Слот 3'],['nextW','Смена оружия'],['pause','Пауза']];
const stubEl=()=>({style:{},dataset:{},children:[],value:'',textContent:'',innerHTML:'',checked:false,disabled:false,classList:{add(){},remove(){},toggle(){},contains(){return false}},addEventListener(){},removeEventListener(){},querySelector(){return null},querySelectorAll(){return []},getBoundingClientRect(){return{left:0,top:0,right:0,bottom:0,width:0,height:0}},appendChild(){},removeChild(){},insertBefore(){},focus(){},click(){},setPointerCapture(){},releasePointerCapture(){},scrollIntoView(){},closest(){return null}});
const $safe=id=>$(id)||stubEl();
const isBaseRun=()=>!!(typeof run!=='undefined'&&run&&run.mode==='base');
function piercesRaidWalls(b){return b.kind==='rail'||b.kind==='beam'||b.kind==='saberwave'||b.kind==='microwave'||b.kind==='tesla';}
function reflectAtWall(o,wr,restitution=1){const dot=o.vx*wr.nx+o.vy*wr.ny;if(dot<0){o.vx=(o.vx-2*dot*wr.nx)*restitution;o.vy=(o.vy-2*dot*wr.ny)*restitution;}}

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
function step(dt){const spd=S.settings.speed||1;
const netCoop=typeof NET!=='undefined'&&NET.active;
const coopLive=netCoop&&hasRun&&(mode==='pause'||mode==='menu'||mode==='upgrade');
if(!document.hidden)A.music(mode==='menu'||mode==='cutscene'?0:run&&run.boss?2:mode==='play'?1:0);
if(mode==='cutscene'){
  wTime+=dt;
  const c=raidCutscene;
  if(c){
    c.t+=dt;
    if(c.shown<c.text.length){
      const prev=Math.floor(c.shown),next=Math.min(c.text.length,c.shown+dt*28);
      c.shown=next;
      for(let i=prev+1;i<=Math.floor(next);i++)if(i%2===0)A.play('typeBlip');
    }
    if((c.kind==='nuke_collapse'||c.kind==='heli_alone'||c.kind==='orbital_heli')&&c.t>=(c.kind==='orbital_heli'?2:1.35)&&!c.collapseSfx){c.collapseSfx=true;A.play('collapse');shake(.9);}
    if((c.kind==='heli_escape'||c.kind==='heli_alone')&&c.t>=1.5&&!c.bladeSfx){c.bladeSfx=true;A.play('heliBlades');}
  }
  return;
}
if(mode==='over'||(!netCoop&&(mode==='pause'||mode==='upgrade')))return;
if(netCoop&&hasRun){NET.tick(dt);NET.interpolate(dt);}
wTime+=dt;if(banner){banner.t+=dt;if(banner.t>banner.dur)banner=null;}
for(const f of dieFx)f.t+=dt;if(dieFx.length)dieFx=dieFx.filter(f=>f.t<f.dur);
hitT=Math.max(0,hitT-dt);killT=Math.max(0,killT-dt);hurtFx=Math.max(0,hurtFx-dt*1.1);flashFx=Math.max(0,flashFx-dt*2.2);
for(const b of beams)b.life-=dt;if(beams.length)beams=beams.filter(b=>b.life>0);
for(const z of zaps)z.life-=dt;if(zaps.length)zaps=zaps.filter(z=>z.life>0);
if(typeof pings!=='undefined'&&pings.length)for(const pg of pings)pg.life-=dt;
if(typeof pings!=='undefined'&&pings.length)pings=pings.filter(pg=>pg.life>0);
if(mode==='menu'&&!coopLive){
if(!hasRun){cam.x=Math.sin(wTime*.06)*160;cam.y=Math.cos(wTime*.045)*120;
for(const e of enemies){e.wT-=dt;if(e.wT<=0){e.wT=rand(2,5);const a=rand(TAU);e.wx=e.x+Math.cos(a)*rand(60,200);e.wy=e.y+Math.sin(a)*rand(60,200);}
const d=Math.hypot(e.wx-e.x,e.wy-e.y);if(d>6){moveEnt(e,(e.wx-e.x)/d*38*dt,(e.wy-e.y)/d*38*dt);e.step+=dt*3;}e.onIce=isIce(e.x,e.y);e.inWater=isWater(e.x,e.y)&&!e.onIce;}}
else{cam.x=player.x+Math.sin(wTime*.1)*70;cam.y=player.y+Math.cos(wTime*.08)*50;}
ambient(dt);updateParts(dt);return;}
let wdt=dt*tScale*spd;
if(player&&run&&Math.round(player.hp)!==1)run.oneHpKills=0;
if(player&&player.shieldT>0)player.shieldT=Math.max(0,player.shieldT-wdt);
if(player&&player.anchorT>0)player.anchorT=Math.max(0,player.anchorT-wdt);
if(slowT>0){slowT-=dt;if(!(player&&player.phoenixRiseT>0))tScale=.35;}else if(mode!=='dying')tScale=1;
if(hitStop>0){hitStop-=dt;wdt*=.12;}
for(const h of iceHoles)h.life-=wdt;if(iceHoles.length)iceHoles=iceHoles.filter(h=>h.life>0);
for(const h of icePatches)h.life-=wdt;if(icePatches.length)icePatches=icePatches.filter(h=>h.life>0);
if(isRaidRun()&&raidFloor&&raidFloor.lift&&raidFloor.lift.radioT>0)raidFloor.lift.radioT=Math.max(0,raidFloor.lift.radioT-wdt);
for(const d of domes)d.life-=wdt;if(domes.length)domes=domes.filter(d=>d.life>0);
if(decoy){decoy.life-=wdt;if(decoy.life<=0){explode(decoy.x,decoy.y,120,180,'Голограмма',{kind:'nova',col:'#5ce1e6'});decoy=null;}}
if(player){player.spawnFx=Math.max(0,(player.spawnFx||0)-wdt);player.phoenixRiseT=Math.max(0,(player.phoenixRiseT||0)-wdt);player.reaperSpdT=Math.max(0,(player.reaperSpdT||0)-wdt);}
if(mode==='dying'){deathT+=dt;const k=1-Math.exp(-5*dt);cam.x+=(player.x-cam.x)*k;cam.y+=(player.y-cam.y)*k;
deathZoom=1+.32*clamp(deathT/1.35,0,1);if(deathT>1.35){finishRun();return;}}else deathZoom=1;
const play=mode==='play',adminFreeze=isAdmin()&&adminState.freezeEnemies;
const netGuest=netCoop&&!NET.isHost;
if(netCoop&&play&&player&&NET.remotePlayers&&NET.remotePlayers.size>0){
  const localActive=!player.dead&&!player.downed&&player.hp>0;
  let allyActive=false;
  if(NET.remotePlayers)for(const rp of NET.remotePlayers.values()){if(!rp.dead&&!rp.downed&&rp.hp>0){allyActive=true;break;}}
  if(!localActive&&!allyActive){if(!NET._coopOver){NET._coopOver=true;if(NET.isHost)NET.send('coop_over',{});}finishRun();return;}
}
if(play){run.time+=wdt;S.account.totalTime+=wdt;}
const p=player;
if(p.slot!==curW)p.slot=curW;p.dryCd=Math.max(0,(p.dryCd||0)-wdt);
p.inv=Math.max(0,p.inv-wdt);p.flash=Math.max(0,p.flash-wdt);p.muz=Math.max(0,p.muz-wdt);
p.chillT=Math.max(0,(p.chillT||0)-wdt);
if(mode==='play'&&(p.bleed||0)>0&&!(isAdmin()&&adminState.god)){p.bleed-=wdt;p.hp-=p.bleedDmg*wdt;
if(Math.random()<wdt*4)P({type:'blood',x:p.x+rand(-7,7),y:p.y-8,vx:rand(-14,14),vy:rand(-24,-6),life:.35,size:2.4,col:'#a02428',ph:0,rot:0,vr:0,z:0,vz:0});
if(p.hp<=0){if(p.anchorT>0)reviveAnchor();else if(p.secondLife===true)revivePhoenix();else handleFatalPlayerDamage();}}
if(play&&netCoop&&p.downed){
  const ally=(typeof nearestLivingAlly==='function')?nearestLivingAlly(52):null;
  if(ally){
    p.reviveProg=(p.reviveProg||0)+wdt/2.5;
    if(p.reviveProg>=1){p.downed=false;p.downT=0;p.reviveProg=0;p.hp=Math.max(1,Math.round(p.maxhp*.35));p.inv=2.0;BAN('ВЫ НА НОГАХ!','Союзник поднял вас','#46e08a');A.play('heal');}
  }else{
    p.reviveProg=Math.max(0,(p.reviveProg||0)-wdt*.5);
    p.downT=(p.downT||0)-wdt;
    if(p.downT<=0){p.downed=false;p.dead=true;p.hp=0;p.downT=0;toast('Вы погибли. Возрождение в начале следующей волны...');}
  }
}
if(p.sw){p.sw.t+=wdt;if(p.sw.t>=p.sw.dur)p.sw=null;}
for(const f of meleeFx)f.t+=wdt;if(meleeFx.length)meleeFx=meleeFx.filter(f=>f.t<f.dur);
p.dashCd=Math.max(0,p.dashCd-wdt);swapCd=Math.max(0,swapCd-wdt);bloom=Math.max(0,bloom-wdt*.25);
if(play){
if(st.regen>0&&p.hp<p.maxhp&&!p.downed&&!p.dead)p.hp=Math.min(p.maxhp,p.hp+st.regen*wdt);
let dx=0,dy=0;
if(keys.has(bindOf('up'))||keys.has('ArrowUp'))dy--;if(keys.has(bindOf('down'))||keys.has('ArrowDown'))dy++;
if(keys.has(bindOf('left'))||keys.has('ArrowLeft'))dx--;if(keys.has(bindOf('right'))||keys.has('ArrowRight'))dx++;
if(mStick){dx=mStick.dx;dy=mStick.dy;}
const l=Math.hypot(dx,dy);if(l>1){dx/=l;dy/=l;}
p.onIce=isIce(p.x,p.y);p.inWater=isWater(p.x,p.y)&&!p.onIce;
const latchedLeg=houndLatch()&&houndLatch().latchPart==='leg';
const sp=p.dead?0:(p.downed?65:250*st.speed*(p.reaperSpdT>0?1.12:1)*(p.chillT>0?.75:1)*(p.onIce?1.28:(p.inWater?.55:1))*(latchedLeg?.45:1)*(isRaidRun()&&raidFloor&&raidFloor.hostage&&raidFloor.hostage.rescued?.85:1));
let mvx=dx*sp,mvy=dy*sp;
const dashing=p.dashT>0;
if(dashing){p.dashT-=wdt;mvx=p.ddx*820;mvy=p.ddy*820;if(p.onIce){p.iceVx=mvx;p.iceVy=mvy;}p.gt-=wdt;
if(p.gt<=0){p.gt=.03;P({type:'ghost',x:p.x,y:p.y,vx:0,vy:0,life:.3,size:12,col:curSkin().glow,ph:0,rot:0,vr:0,z:0,vz:0});if(st.flame)pool(p.x,p.y,26,2.2,'fire');}}
p.kx*=Math.exp(-8*wdt);p.ky*=Math.exp(-8*wdt);
if(p.onIce&&!dashing){const kIce=1-Math.exp(-3.4*wdt);p.iceVx+=(mvx-p.iceVx)*kIce;p.iceVy+=(mvy-p.iceVy)*kIce;}
else if(!p.onIce){const kIce=Math.exp(-8*wdt);p.iceVx*=kIce;p.iceVy*=kIce;}
p.vx=(p.onIce?p.iceVx:mvx+p.iceVx)+p.kx;p.vy=(p.onIce?p.iceVy:mvy+p.iceVy)+p.ky;moveEnt(p,p.vx*wdt,p.vy*wdt);if(isRaidRun()){const wr=resolveWallCircle(p.x,p.y,p.r);p.x=wr.x;p.y=wr.y;}
if(Math.hypot(p.vx,p.vy)>30){p.step+=wdt*(p.inWater?6:(p.onIce?13:11));stepT-=wdt;
if(stepT<=0){const bio=isRaidRun()?'concrete':biomeAt(p.x,p.y);stepT=p.inWater?.38:(p.onIce?.24:.3);A.play(p.inWater?'water':p.onIce?'stepIce':isBridge(p.x,p.y)?'stepWood':bio==='snow'?'stepSnow':bio==='desert'||bio==='savanna'?'stepSand':'step');}
if(p.onIce){ripT-=wdt;if(ripT<=0){ripT=.09;burst(p.x+rand(-3,3),p.y+6,'frost',2,70,.4,2.4,'#dff3ff');}}
else if(p.inWater){ripT-=wdt;if(ripT<=0){ripT=.14;ripples.push({x:p.x,y:p.y+6,r:4,life:.8,t:0});}}
for(const o of nearObjs(p.x,p.y,50))if(o.kind==='bush'&&dist2(p.x,p.y,o.x,o.y)<Math.pow(o.size+10,2)&&o.rustle<.3){o.rustle=1;A.play('bush');const bc=o.style==='snow'?'#dce8f0':o.style==='savanna'?'#8c8238':'#2e8b3c';burst(o.x,o.y,o.style==='snow'?'frost':'leaf',3,60,.7,3,bc);}
const tr=curSkin().trail;
if(tr){trailT-=wdt;if(trailT<=0){trailT=.09;P({type:tr,x:p.x+rand(-6,6),y:p.y+rand(-2,10),vx:rand(-14,14),vy:tr==='ember'?rand(-40,-15):rand(-12,12),life:.6,size:3,col:curSkin().glow,ph:rand(TAU),rot:rand(TAU),vr:rand(-4,4),z:0,vz:0});}}}
if(aStick&&Math.hypot(aStick.dx,aStick.dy)>.15)p.dir=Math.atan2(aStick.dy,aStick.dx);
else if(!isTouch)p.dir=Math.atan2((mouse.y-H/2)/ZOOM+cam.y-p.y,(mouse.x-W/2)/ZOOM+cam.x-p.x);
if(typeof buildMode!=='undefined'&&buildMode.active&&typeof updateBuildGhost==='function')updateBuildGhost();
const inDome=domes.some(d=>dist2(p.x,p.y,d.x,d.y)<=d.r*d.r);
for(let i=0;i<ws.length;i++){const ww=loadoutW()[i],ss=ws[i];if(ss.rel>0){ss.rel=Math.max(0,ss.rel-wdt);
if(ss.rel===0){const need=magSize(ww)-ss.ammo;if(need>0){if(ss.res===null)ss.ammo=magSize(ww);else{const t=Math.min(need,ss.res);ss.ammo+=t;ss.res-=t;}A.play('ready');}}}
ss.cd=Math.max(0,ss.cd-wdt*(inDome?1.25:1));}
const w=loadoutW()[curW],s=ws[curW];
if(w.kind==='beam')updateBeam(wdt,w,s);
else if(w.kind==='microwave'){p.beam=null;updateMicrowave(wdt,w,s);if(s.ammo<=0&&s.rel<=0)startRel();}
else{p.beam=null;
const want=aStick?true:(w.auto?mouse.down:firePressed);
if(want&&s.cd<=0&&s.rel<=0&&swapCd<=0){if(s.ammo<=0)startRel();else shoot();}}
firePressed=false;run.comboT=Math.max(0,run.comboT-wdt);if(run.comboT<=0)run.chain=0;
if(isRaidRun()&&raidFloor&&raidFloor.basement&&mode==='play'){
  const b=raidFloor.basement;
  if(player&&dist2(player.x,player.y,b.x,b.y)<Math.pow(b.r+22,2)){
    b.holdT=(b.holdT||0)+wdt;
    if(b.holdT>=1.2){b.holdT=0;clearField();setupRaidFloor(0);return;}
  }else b.holdT=0;
}
if(isRaidRun()&&raidFloor&&raidFloor.easterTerminal){
  const t=raidFloor.easterTerminal;
  if(!t.used){
    if(player&&dist2(player.x,player.y,t.x,t.y)<Math.pow(t.r+16,2)){
      t.holdT=(t.holdT||0)+wdt;
      if(t.holdT>=2.5)activateRaidTerminal();
    }else t.holdT=0;
  }
}
if(isRaidRun()&&raidFloor&&raidFloor.sage){
  const s=raidFloor.sage;
  if(!s.talked&&player&&dist2(player.x,player.y,s.x,s.y)<56*56){
    s.talked=true;
    A.play('secretAch');
    BAN('🧙 МУДРЕЦ','«Неизвестно, сколько ещё пролётов крови и бетона впереди... Остановись и подумай: стоит ли награда на вершине всех этих усилий?»','#ffd23f');
  }
}
if(isRaidRun()&&raidFloor&&raidFloor.safe){
  const sf=raidFloor.safe;
  const near=!!(player&&dist2(player.x,player.y,sf.x,sf.y)<46*46);
  if(!near)safePromptCooldown=false;
  else if(!sf.opened&&!safePromptCooldown&&mode==='play'){safePromptCooldown=true;openSafeModal();}
}
if(mode!=='play'&&!coopLive)return;
if(typeof syncBuildTouchButtons==='function')syncBuildTouchButtons();
if(isRaidRun()&&raidFloor&&raidFloor.hostage){
  const h=raidFloor.hostage;
  h.bob=(h.bob||0)+wdt;
  if(!netGuest&&!h.rescued){
    let rescuer=null;
    for(const lp of allLivingPlayers()){if(dist2(lp.x,lp.y,h.x,h.y)<42*42){rescuer=lp;break;}}
    if(rescuer){
      h.rescued=true;
      A.play('unlock');BAN('ПЛЕННИК СПАСЁН!','Ведите его к вертолёту на крыше!','#3fd6ff');
      if(loadoutW()[curW]&&loadoutW()[curW].id==='lightsaber')toast('🆘 Пленник: Ого, лазерный меч?! За тобой я точно пойду!',4);
      flash(.22,'#3fd6ff');saveRun();
    }
  }
}
if(runTut)run.phaseT=999;
else if(isRaidRun()){updateRaidFloor(wdt);if(mode==='cutscene')return;}
else if(isBaseRun()){if(!netGuest)updateBaseCycle(wdt);if(play&&typeof updateStructures==='function')updateStructures(wdt);}
else if(!netGuest){
  if(run.phase==='inter'){run.phaseT-=wdt;if(run.phaseT<=0)startWave();}
  else{if(run.toSpawn>0){run.spawnT-=wdt;if(run.spawnT<=0&&enemies.length<46){spawnEnemy(pickType(run.wave));run.toSpawn--;run.spawnT=Math.max(.32,1.05-.035*run.wave);}}
  else if(enemies.length===0&&!run.cleared)waveDone();}
}
groanT-=wdt;if(groanT<=0){groanT=rand(2.5,6);const near=enemies.filter(e=>!e.dead&&!e.isBoss&&dist2(e.x,e.y,p.x,p.y)<250000);
if(near.length){const e=choice(near);A.groan((e.x-p.x)/500);}}}
for(const d of drones){d.a+=wdt*1.6;d.cd-=wdt;const dx2=p.x+Math.cos(d.a)*36,dy2=p.y+Math.sin(d.a)*36-6;
if(play&&d.cd<=0){let best=null,bd=176400;
for(const e of enemies){if(e.dead||e.spawnT>0)continue;const dd=dist2(dx2,dy2,e.x,e.y);if(dd<bd){bd=dd;best=e;}}
if(best){d.cd=.85;const a=Math.atan2(best.y-dy2,best.x-dx2);
bullets.push({x:dx2,y:dy2,px:dx2,py:dy2,vx:Math.cos(a)*880,vy:Math.sin(a)*880,life:.6,dmg:15*st.dmg,kind:'bullet',blast:0,splash:0,col:'#3fd6ff',r:2.6,weapon:'Дрон',pierce:0,hit:[],dead:false,t:0});
A.play('drone');LT(dx2,dy2,50,.5,.06);}}}
const night=darkness()>.45?1.1:1;
if(!netGuest)for(const e of enemies){if(e.dead)continue;
if(e.heldBy&&!e.heldBy.dead){e.x=e.heldBy.x;e.y=e.heldBy.y;e.spawnT=0;continue;}
if(e.thrown>0){
e.x+=e.tvx*wdt;e.y+=e.tvy*wdt;e.thrown-=wdt;if(isRaidRun()){const wr=resolveWallCircle(e.x,e.y,e.r);e.x=wr.x;e.y=wr.y;}
e.tz=Math.sin(clamp(1-e.thrown/e.thrownMax,0,1)*Math.PI)*52;
  if(play){const hitP=allLivingPlayers().find(tp=>dist2(e.x,e.y,tp.x,tp.y)<Math.pow(e.r+(tp.r||p.r)+6,2));
   if(hitP){damagePlayer(16,'',hitP);
    const hx=hitP.x-e.x,hy=hitP.y-e.y,hl=Math.hypot(hx,hy)||1;hitP.kx=(hitP.kx||0)+hx/hl*280;hitP.ky=(hitP.ky||0)+hy/hl*280;
    e.thrown=0;e.tz=0;
    if(e.type==='bomber'||(e.type==='hound'&&e.arm==='bomb'))killEnemy(e,'Брошенный зомби');
    else e.stun=Math.max(e.stun||0,.25);
    continue;}}
  if(e.thrown<=0){e.thrown=0;e.tz=0;e.stun=Math.max(e.stun||0,.25);burst(e.x,e.y,'dirt',6,110,.4,3,'#4a3a22');}
  continue;}
if(adminFreeze){e.flash=Math.max(0,e.flash-wdt);e.hpShow=Math.max(0,e.hpShow-wdt);continue;}
e.flash=Math.max(0,e.flash-wdt);e.hpShow=Math.max(0,e.hpShow-wdt);e.atkCd=Math.max(0,e.atkCd-wdt);e.lunge=Math.max(0,e.lunge-wdt);
if(e.spikeT>0)e.spikeT=Math.max(0,e.spikeT-wdt);
if(e.freeze>0)e.freeze-=wdt;
if(e.shock>0){e.shock=Math.max(0,e.shock-wdt);
  if(Math.random()<wdt*5)P({type:'spark',x:e.x+rand(-10,10),y:e.y+rand(-14,4),vx:rand(-35,35),vy:rand(-45,15),life:.28,size:2.4,col:Math.random()<.5?'#7fe3ff':'#ffffff',ph:0,rot:0,vr:0,z:0,vz:0});
  if(play&&Math.random()<wdt*1.3){const wet=!!e.inWater||(isWater(e.x,e.y)&&!isIce(e.x,e.y)),range=wet?115:65;let near=null,bd=range*range;
    for(const o of enemies){if(o.dead||o===e)continue;const dd=dist2(e.x,e.y,o.x,o.y);if(dd<bd&&(!wet||o.inWater||(isWater(o.x,o.y)&&!isIce(o.x,o.y)))){bd=dd;near=o;}}
    if(near){near.shock=Math.max(near.shock||0,.8);zaps.push({x1:e.x,y1:e.y-6,x2:near.x,y2:near.y-6,life:.16,max:.16,col:'#9be7ff'});hurtEnemy(near,2.5*st.dmg,'Разряд',0,0,true);burst(near.x,near.y,'spark',3,110,.25,2,'#7fe3ff');}}}
if(e.acidT>0){e.acidT=Math.max(0,e.acidT-wdt);
  if(Math.random()<wdt*6)P({type:'acid',x:e.x+rand(-9,9),y:e.y+rand(-12,5),vx:rand(-18,18),vy:rand(-30,-5),life:.45,size:2.8,col:'#a8d84f',ph:0,rot:0,vr:0,z:0,vz:0});}
if(e.stun>0)e.stun=Math.max(0,e.stun-wdt);
if(e.bleed>0){e.bleed-=wdt;e.hp-=e.bleedDmg*wdt;
if(Math.random()<wdt*5)P({type:'blood',x:e.x+rand(-8,8),y:e.y+rand(-10,4),vx:rand(-16,16),vy:rand(-28,-6),life:.35,size:2.6,col:'#a02428',ph:0,rot:0,vr:0,z:0,vz:0});
    if(e.hp<=0){killEnemy(e,'Кровотечение');continue;}}
if(e.burn>0){e.burn-=wdt;e.hp-=e.burnDmg*wdt;
if(Math.random()<wdt*8)P({type:'ember',x:e.x+rand(-8,8),y:e.y+rand(-14,4),vx:rand(-10,10),vy:rand(-45,-20),life:.4,size:2.6,col:'#ff9a3c',ph:0,rot:0,vr:0,z:0,vz:0});
if(e.hp<=0){killEnemy(e,'Огонь');continue;}}
if(e.spawnT>0){e.spawnT-=wdt;if(Math.random()<.35)burst(e.x,e.y+4,'dirt',1,60,.4,3,'#4a3a22');continue;}
if(e.stun>0){e.kx*=Math.exp(-6*wdt);e.ky*=Math.exp(-6*wdt);moveEnt(e,e.kx*wdt,e.ky*wdt);if(isRaidRun()){const wr=resolveWallCircle(e.x,e.y,e.r);e.x=wr.x;e.y=wr.y;}continue;}
const domeSlow=domes.some(d=>dist2(e.x,e.y,d.x,d.y)<=d.r*d.r)?.8:1;
e.onIce=isIce(e.x,e.y);e.inWater=isWater(e.x,e.y)&&!e.onIce;
if(e.type==='hound'&&e.arm==='bomb'&&play&&Math.hypot(p.x-e.x,p.y-e.y)<e.r+p.r+10){killEnemy(e,'Контакт');continue;}
if(e.type==='hound'&&play&&e.arm!=='bomb'&&!e.latched&&e.freeze<=0&&e.stun<=0&&!enemies.some(o=>o!==e&&o.type==='hound'&&o.latched&&!o.dead)){
  let lt=null,ld=Infinity;
  for(const lp of allLivingPlayers()){
    if(lp===player&&houndLatch())continue;
    if(lp!==player&&enemies.some(o=>o!==e&&o.latched&&o.latchedTargetId===lp.id))continue;
    const dd=Math.hypot(lp.x-e.x,lp.y-e.y);
    if(dd<e.r+(lp.r||p.r)+10&&dd<ld){ld=dd;lt=lp;}
  }
  if(lt)latchHound(e,lt);
}
if(e.type==='hound'&&e.latched){updateHoundLatch(e,wdt);continue;}
if(e.isBoss){updateBoss(e,wdt,night,domeSlow);continue;}
const tgt=aimTarget(e);let tx=tgt.x,ty=tgt.y;
const baseD=Math.hypot(tx-e.x,ty-e.y)||1,pSpd=Math.hypot(p.vx,p.vy);
if(e.intercept&&tgt===player&&pSpd>45&&baseD>85&&baseD<460){const ahead=((e.x-p.x)*p.vx+(e.y-p.y)*p.vy)/(baseD*pSpd);if(ahead>.2){const leadK=clamp((baseD-85)/140,0,1)*clamp((ahead-.2)/.5,0,1);tx+=p.vx*e.leadT*leadK;ty+=p.vy*e.leadT*leadK;}}
const sp=e.spd*(e.inWater?.55:(e.onIce?1.12:1))*night*(e.freeze>0?.42:1)*(e.shock>0?.75:1)*domeSlow*(e.spikeT>0?.55:1),dx=tx-e.x,dy=ty-e.y,d=Math.hypot(dx,dy)||1,stopR=(tgt.r||p.r)+e.r+5;
let mx=dx/d,my=dy/d;
if(e.shock>0){const jw=Math.sin(wTime*38+e.ph)*.25,ox=mx,oy=my;mx=ox-oy*jw;my=oy+ox*jw;}
if(e.type!=='spitter'&&e.chg<=0&&baseD<=stopR){mx=0;my=0;}
else if(e.type==='walker'){const s=Math.sin(e.ph+wTime*.8)*.35;mx+=-dy/d*s;my+=dx/d*s;}
else if(e.type==='runner'){const s=Math.sin(wTime*4+e.ph)*.45;mx+=-dy/d*s;my+=dx/d*s;
e.lungeCd-=wdt;if(e.lunge>0){mx=dx/d;my=dy/d;}
else if(e.lungeCd<=0&&d>90&&d<170&&play){e.lunge=.25;e.lungeCd=3.5;A.play('dash');}}
if(e.type==='brute'){e.chgCd-=wdt;
if(e.chg>0){e.chg-=wdt;mx=e.cdx;my=e.cdy;if(e.chg<=0)e.atkCd=.6;}
else if(e.wind>0){e.wind-=wdt;mx*=.15;my*=.15;if(e.wind<=0){e.chg=.5;e.cdx=dx/d;e.cdy=dy/d;A.play('dash');}}
else if(e.chgCd<=0&&d>110&&d<340&&play){e.wind=.6;e.chgCd=rand(4,7);e.tele={kind:'line',x:e.x,y:e.y,ang:Math.atan2(dy,dx),len:d,t:0,dur:.6};}}
if(e.type==='thrower'){e.throwCd-=wdt;
if(e.wind>0){e.wind-=wdt;mx*=.1;my*=.1;
if(e.wind<=0){const z=e.heldZombie;e.heldZombie=null;
if(z&&!z.dead){z.heldBy=null;z.x=e.x;z.y=e.y;z.kx=0;z.ky=0;z.ivx=0;z.ivy=0;z.stun=0;z.spawnT=0;
const pd=Math.hypot(p.y-z.y,p.x-z.x)||1,a=Math.atan2(p.y-z.y,p.x-z.x),vp=clamp(pd/.65,260,760);
z.thrown=.65;z.thrownMax=.65;z.tvx=Math.cos(a)*vp;z.tvy=Math.sin(a)*vp;z.tz=0;
A.play('throw');burst(e.x,e.y-10,'dirt',5,120,.4,3,'#6b5236');}
e.throwCd=rand(4,5.5);}}
else if(e.throwCd<=0&&d>=180&&d<=430&&play){let z=null,bd=110*110;
for(const o of enemies){if(o.dead||o===e||o.heldBy||o.thrown>0||o.stun>0||o.isBoss||!['walker','runner','bomber','hound'].includes(o.type))continue;
const dd=dist2(e.x,e.y,o.x,o.y);if(dd<bd){bd=dd;z=o;}}
if(!z){z=makeEnemy(Math.random()<.6?'walker':'runner',e.x,e.y,run.wave);z.spawnT=0;enemies.push(z);}
z.x=e.x;z.y=e.y;z.kx=0;z.ky=0;z.ivx=0;z.ivy=0;z.spawnT=0;z.heldBy=e;e.heldZombie=z;e.wind=.65;
e.tele={kind:'line',x:e.x,y:e.y,ang:Math.atan2(dy,dx),len:d,t:0,dur:.65};}}
if(e.type==='spitter'){const want=280;
if(d<want-40){mx=-mx;my=-my;}else if(d<want+40){const s=Math.sin(wTime*1.5+e.ph);mx=-dy/d*s;my=dx/d*s;}
e.shootCd-=wdt;
if(e.wind>0){e.wind-=wdt;mx*=.2;my*=.2;
if(e.wind<=0){const tx=tgt.x+(tgt.vx||0)*.3,ty=tgt.y+(tgt.vy||0)*.3,a=Math.atan2(ty-e.y,tx-e.x),n=run.wave>=12?3:1;
for(let i=0;i<n;i++){const aa=a+(i-(n-1)/2)*.22;eshots.push({x:e.x+Math.cos(aa)*14,y:e.y+Math.sin(aa)*14,vx:Math.cos(aa)*300,vy:Math.sin(aa)*300,life:2.2,ph:rand(TAU),dmg:12,dead:false,friendly:false});}
A.play('spit');e.shootCd=2.6;}}
else if(e.shootCd<=0&&d<430&&play)e.wind=.45;}
if(e.type==='cryo'){e.iceCd-=wdt;
const aheadX=e.x+mx*28,aheadY=e.y+my*28,waterAhead=isWater(aheadX,aheadY)&&!isIce(aheadX,aheadY);
if(play&&e.iceCd<=0&&(p.inWater||waterAhead)){e.iceCd=1.4;
for(let k=0;k<3;k++){const wx=e.x+mx*(24+k*30),wy=e.y+my*(24+k*30);
if(isWater(wx,wy)&&!isIce(wx,wy))icePatches.push({x:wx,y:wy,r:72,life:9,max:9});}
burst(e.x+mx*34,e.y+my*34,'frost',14,180,.6,4,'#9be7ff');A.play('freeze');}}
if(e.arm==='shard'){e.shardCd-=wdt;
if(e.wind>0){e.wind-=wdt;mx*=.2;my*=.2;
if(e.wind<=0){const a=Math.atan2(tgt.y-e.y,tgt.x-e.x);
eshots.push({x:e.x+Math.cos(a)*15,y:e.y-4,vx:Math.cos(a)*520,vy:Math.sin(a)*520,life:1.2,ph:0,dmg:11,dead:false,friendly:false,col:'#9be7ff',freezeShot:true});
A.play('freeze');e.shardCd=rand(3,4);}}
else if(e.shardCd<=0&&d>=170&&d<=380&&play){e.wind=.4;e.tele={kind:'line',x:e.x,y:e.y,ang:Math.atan2(dy,dx),len:d,t:0,dur:.4};}}
if(e.arm==='gun'){e.gunCd-=wdt;
if(e.wind>0){e.wind-=wdt;mx*=.1;my*=.1;
if(e.wind<=0){const a=Math.atan2(tgt.y-e.y,tgt.x-e.x);
eshots.push({x:e.x+Math.cos(a)*13,y:e.y+Math.sin(a)*13,vx:Math.cos(a)*420,vy:Math.sin(a)*420,life:1.6,ph:0,dmg:13,dead:false,friendly:false,bullet:true,col:'#ffd23f'});
A.play('spit');e.gunCd=rand(3.2,4.5);}}
else if(e.gunCd<=0&&d>=160&&d<=360&&play){e.wind=.45;e.tele={kind:'line',x:e.x,y:e.y,ang:Math.atan2(dy,dx),len:d,t:0,dur:.45};}}
if(e.tele){e.tele.t+=wdt;if(e.tele.t>e.tele.dur+.5)e.tele=null;}
if(e.chg<=0&&(mx!==0||my!==0)){const st2=steerDir(e,mx,my);mx=st2.x;my=st2.y;}
e.kx*=Math.exp(-6*wdt);e.ky*=Math.exp(-6*wdt);
const boost=e.chg>0?7:(e.type==='runner'&&e.lunge>0?2.1:1),evx=mx*sp*boost,evy=my*sp*boost;
if(e.onIce){const kIceE=1-Math.exp(-4.2*wdt);e.ivx+=(evx-e.ivx)*kIceE;e.ivy+=(evy-e.ivy)*kIceE;}
else{const kIceE=Math.exp(-8*wdt);e.ivx=e.ivx*kIceE+evx*(1-kIceE);e.ivy=e.ivy*kIceE+evy*(1-kIceE);}
moveEnt(e,(e.ivx+e.kx)*wdt,(e.ivy+e.ky)*wdt);if(isRaidRun()){const wr=resolveWallCircle(e.x,e.y,e.r);e.x=wr.x;e.y=wr.y;}
if(mx!==0||my!==0||e.chg>0)e.step+=wdt*(e.type==='runner'?14:8);
if(e.onIce&&Math.random()<wdt*2)burst(e.x,e.y+4,'frost',1,50,.3,2,'#dff3ff');
if(e.inWater&&Math.random()<wdt*4)ripples.push({x:e.x,y:e.y+6,r:3,life:.7,t:0});
if(play&&e.atkCd<=0&&Math.hypot(tgt.x-e.x,tgt.y-e.y)<e.r+(tgt.r||p.r)+4+(e.arm==='pipe'||e.type==='thrower'?10:0)){
if(e.type==='bloater'||e.type==='bomber'){damagePlayer(e.dmg,'',tgt);killEnemy(e,'Контакт');}
else{damagePlayer(e.dmg*(e.chg>0?1.4:1),'',tgt);
if(e.type==='cryo'&&tgt===p)p.chillT=Math.max(p.chillT||0,1.4);
if(e.arm==='pipe'&&tgt===p){p.bleed=Math.max(p.bleed||0,3);p.bleedDmg=Math.max(p.bleedDmg||0,4);}
e.atkCd=.9;e.lunge=.18;}}}
if(!netGuest)for(const e of ovenQueue.slice()){
  if(!e||e.dead||e.ovenTimer<=0){const i=ovenQueue.indexOf(e);if(i>=0)ovenQueue.splice(i,1);continue;}
  e.ovenTimer-=wdt;
  if(e.ovenTimer>0){
    if(Math.random()<wdt*24){const hot=Math.random()<.5;
      P({type:hot?'ember':'fire',x:e.x+rand(-e.r*.8,e.r*.8),y:e.y+rand(-e.r*.8,e.r*.4),vx:rand(-18,18),vy:rand(-70,-24),life:rand(.25,.5),size:rand(2,4),col:hot?'#ff4fa0':'#ff9a3c',ph:0,rot:rand(TAU),vr:rand(-5,5),z:0,vz:0});}
    continue;
  }
  detonateOven(e);
}
if(play){
for(const o of nearObjs(player.x,player.y,1200)){
  if(o.kind!=='barrel'||o.dead)continue;
  const speed=Math.hypot(o.vx||0,o.vy||0);
  if(speed<=10)continue;
  const oldCx=Math.floor(o.x/CH),oldCy=Math.floor(o.y/CH);
  o.x+=o.vx*wdt;o.y+=o.vy*wdt;
  const wet=isWater(o.x,o.y),fr=Math.exp((wet?-12:-5)*wdt);
  o.vx*=fr;o.vy*=fr;
  if(Math.hypot(o.vx||0,o.vy||0)<8){o.vx=0;o.vy=0;}
  if(Math.random()<wdt*22)P({type:wet?'spark':'dirt',x:o.x+rand(-5,5),y:o.y+rand(-4,3),vx:rand(-18,18),vy:rand(-12,8),life:rand(.25,.5),size:rand(2,4),col:wet?'#9be7ff':'#8a6238',ph:0,rot:0,vr:0,z:0,vz:0});
  const newCx=Math.floor(o.x/CH),newCy=Math.floor(o.y/CH);
  if(newCx!==oldCx||newCy!==oldCy){
    const oc=chunkAt(oldCx,oldCy),nc=chunkAt(newCx,newCy);
    const idx=oc.objs.indexOf(o);if(idx>=0)oc.objs.splice(idx,1);
    if(nc.objs.indexOf(o)<0)nc.objs.push(o);
  }
  let crashed=false,struckEnemy=false;
  eachSolid(o.x,o.y,o.hitR+4,s=>{if(s===o||s.dead)return false;
    if(dist2(o.x,o.y,s.x,s.y)<Math.pow(o.hitR+s.hitR+4,2)){crashed=true;return true;}
    return false;});
  if(!crashed)for(const e of enemies){
    if(e.dead||e.spawnT>0)continue;
    if(dist2(o.x,o.y,e.x,e.y)<Math.pow(o.hitR+e.r+4,2)){crashed=true;struckEnemy=true;break;}
  }
  if(crashed&&speed>140){if(struckEnemy&&o.pushed===true)grantAch('barrel_bowl');damageBarrel(o,999);}
}
}
for(let i=0;i<enemies.length;i++){const a=enemies[i];if(a.dead||a.spawnT>0)continue;
for(let j=i+1;j<enemies.length;j++){const b=enemies[j];if(b.dead||b.spawnT>0)continue;
const dx=b.x-a.x,dy=b.y-a.y,R=a.r+b.r,d2=dx*dx+dy*dy;
if(d2<R*R&&d2>.01){const d=Math.sqrt(d2),push=(R-d)/d*.5,f=a.isBoss?.15:b.isBoss?.85:.5;
a.x-=dx*push*f;a.y-=dy*push*f;b.x+=dx*push*(1-f);b.y+=dy*push*(1-f);}}}
enemies=enemies.filter(e=>!e.dead);
for(const e of enemies){
  let tooFar=!isRaidRun()&&!e.isBoss&&!e.demo;
  if(tooFar)for(const lp of allLivingPlayers()){if(dist2(e.x,e.y,lp.x,lp.y)<2560000){tooFar=false;break;}}
  if(tooFar){
    const mv=Math.hypot(p.vx,p.vy)>20?Math.atan2(p.vy,p.vx):rand(0,TAU);
    const a=mv+rand(-1.05,1.05),d=rand(760,950);
    const nx=p.x+Math.cos(a)*d,ny=p.y+Math.sin(a)*d;
    const ccx=Math.floor(nx/CH),ccy=Math.floor(ny/CH);
    if(chunks.has(ccx+','+ccy)&&landAt(nx,ny,e.r+6)){
      let bl=false;eachSolid(nx,ny,e.r+6,()=>{bl=true;return true;});
      if(!bl){e.x=nx;e.y=ny;e.kx=0;e.ky=0;e.smx=undefined;e.smy=undefined;}
    }
  }
}
for(const v of vorts){v.life-=wdt;
if(!v.visual)for(const e of enemies){if(e.dead||(e.isBoss&&v.kind!=='blackhole'))continue;const d=Math.hypot(v.x-e.x,v.y-e.y);
if(d<v.r&&d>4){const pull=(v.kind==='blackhole'&&e.isBoss?315:900)*wdt*(1-d/v.r);e.x+=(v.x-e.x)/d*pull;e.y+=(v.y-e.y)/d*pull;}}
if(Math.random()<wdt*30){const a=rand(TAU),d=rand(v.r*.4,v.r);
P({type:'void',x:v.x+Math.cos(a)*d,y:v.y+Math.sin(a)*d,vx:-Math.cos(a)*120,vy:-Math.sin(a)*120,life:.4,size:3,col:'#ff4fa0',ph:0,rot:rand(TAU),vr:6,z:0,vz:0});}
    if(v.life<=0){if(!v.visual){if(v.kind==='blackhole')explode(v.x,v.y,v.r,v.dmg,'Коллапсар «Чёрная дыра»',{kind:'blackhole',col:'#b06bff'});
      else explode(v.x,v.y,v.r,v.dmg,'Сингуляр',{kind:'grav',col:'#ff4fa0'});}v.dead=true;}
}
if(vorts.length)vorts=vorts.filter(v=>!v.dead);
for(const b of bullets){if(b.dead)continue;b.px=b.x;b.py=b.y;b.t+=wdt;
const bLive=!netGuest&&!(b.remote&&!(typeof NET!=='undefined'&&NET.isHost));
const sawBounce=b.kind==='saw'?()=>{b.bounces=(b.bounces||0)+1;burst(b.x,b.y,'spark',5,160,.3,2.5,b.col||'#ffd23f');A.play('bounce');if(b.bounces>=(b.maxBounces||4))b.dead=true;}:null;
if(sawBounce&&!isRaidRun()){
const sawOwner=(typeof NET!=='undefined'&&NET.active)?(b.owner||(b.ownerId&&NET.remotePlayers?NET.remotePlayers.get(b.ownerId):null)||player):player;
const ocx=sawOwner.x,ocy=sawOwner.y,vw=W/ZOOM,vh=H/ZOOM,lx=ocx-vw/2,rx=ocx+vw/2,ty=ocy-vh/2,by=ocy+vh/2;
if(b.x<lx){b.x=lx;b.vx=Math.abs(b.vx);sawBounce();}else if(b.x>rx){b.x=rx;b.vx=-Math.abs(b.vx);sawBounce();}
if(!b.dead&&b.y<ty){b.y=ty;b.vy=Math.abs(b.vy);sawBounce();}else if(!b.dead&&b.y>by){b.y=by;b.vy=-Math.abs(b.vy);sawBounce();}}
const acidPool=b.kind==='acidblob'?()=>{pool(b.x,b.y,b.poolR||36,b.poolLife||4.5,'acid');A.play('acid');}:null;
const makeHole=b.kind==='blackhole'?()=>{pushVortex({kind:'blackhole',x:b.x,y:b.y,r:b.blast||220,life:2.5,max:2.5,dmg:b.dmg,absorb:0});A.play('blackhole');}:null;
if(b.kind==='boomerang'){
if(!b.phase)b.phase='out';
if(isRaidRun()){const wr=resolveWallCircle(b.x,b.y,b.r+6);if(wr.hit){b.x=wr.x;b.y=wr.y;b.phase='return';b.hit=[];burst(b.x,b.y,'spark',6,150,.3,2.5,b.col||'#b06bff');A.play('bounce');continue;}}
const boomHit=rad=>{if(!bLive)return;for(const e of enemies){if(e.dead||b.hit.includes(e))continue;if(dist2(b.x,b.y,e.x,e.y)<Math.pow(rad+e.r,2)){hurtEnemy(e,b.dmg,b.weapon,0,0,true);b.hit.push(e);run.hits++;S.account.hits++;}}};
if(b.phase==='out'){b.x+=b.vx*wdt;b.y+=b.vy*wdt;boomHit(b.r+6);let blocked=false;
eachSolid(b.x,b.y,b.r+4,o=>{if(o.kind!=='boulder'&&o.kind!=='tree'&&!o.w)return false;
const wall=isSolidRect(o),q=solidClosest(o,b.x,b.y),n=solidNormal(o,b.x,b.y,-b.vx,-b.vy),ux=n.x,uy=n.y,pad=(wall?0:o.hitR)+b.r+2;
b.x=q.x+ux*pad;b.y=q.y+uy*pad;
burst(b.x,b.y,'spark',6,150,.3,2.5,b.col||'#ffd23f');A.play('bounce');b.phase='return';b.hit=[];blocked=true;return true;});
if(!blocked&&b.t>=.55){b.phase='hover';b.hit=[];}}
else if(b.phase==='hover'){b.tickCd=(b.tickCd||0)-wdt;
if(b.tickCd<=0){b.tickCd=.15;b.hit=[];boomHit(42);burst(b.x,b.y,'spark',4,110,.25,2.5,b.col||'#ffd23f');}
if(b.t>=.55+(b.hover||.7)){b.phase='return';b.hit=[];}}
 else{const ox=b.originX===undefined?p.x:b.originX,oy=b.originY===undefined?p.y:b.originY,dx=ox-b.x,dy=oy-b.y,d=Math.hypot(dx,dy);
 if(d<=18)b.dead=true;
 else{const sp=Math.hypot(b.vx,b.vy)||700;b.vx=dx/d*sp;b.vy=dy/d*sp;b.x+=b.vx*wdt;b.y+=b.vy*wdt;boomHit(b.r+6);}}
 continue;}
 if(b.kind==='harpoon'&&b.phase==='pull'){harpoonPull(b,wdt);continue;}
 const steps=Math.max(1,Math.ceil(Math.hypot(b.vx,b.vy)*wdt/12));
for(let s2=0;s2<steps&&!b.dead;s2++){b.x+=b.vx*wdt/steps;b.y+=b.vy*wdt/steps;
if(isRaidRun()&&!piercesRaidWalls(b)&&pointInWall(b.x,b.y,b.r)){
  const wr=resolveWallCircle(b.x,b.y,b.r);b.x=wr.x;b.y=wr.y;
  burst(b.x,b.y,'spark',6,150,.3,2.5,b.col||'#ffd23f');A.play('bounce');
  if(sawBounce){reflectAtWall(b,wr);sawBounce();}
  else if(b.kind==='ricochet'&&(b.ric||0)<2){reflectAtWall(b,wr);b.dmg*=1.2;b.ric=(b.ric||0)+1;zaps.push({x1:b.x,y1:b.y,x2:b.x+wr.nx*30,y2:b.y+wr.ny*30,life:.12,max:.12,col:'#ffd23f'});}
  else if(bLive&&(b.kind==='rocket'||b.kind==='launcher'||b.kind==='nova'))explode(b.x,b.y,b.blast,b.dmg,b.weapon,b.kind==='nova'?{kind:'nova',col:'#ffffff'}:b.kind==='rocket'?{kind:'rpg'}:{kind:'launcher'});
  else if(bLive&&b.kind==='grav'){pushVortex({x:b.x,y:b.y,r:b.blast,life:1.25,max:1.25,dmg:b.dmg});A.play('grav');}
  else if(acidPool&&bLive)acidPool();
  else if(makeHole&&bLive)makeHole();
  else b.dead=true;
  if(b.dead)break;
}
if(b.kind!=='flame')eachSolid(b.x,b.y,b.r+4,o=>{if(solidCircleHit(o,b.x,b.y,b.r)){
 if(bLive&&(o.kind==='barrel'||o.kind==='crate'))damageBarrel(o,b.dmg);
 else if(bLive&&o.kind==='lamp')damageProp(o,b.dmg,'bullet');
const wall=isSolidRect(o),q=solidClosest(o,b.x,b.y),n=solidNormal(o,b.x,b.y,-b.vx,-b.vy),ux=n.x,uy=n.y,dot=b.vx*ux+b.vy*uy;
if(sawBounce){
if(dot<0){b.vx-=2*dot*ux;b.vy-=2*dot*uy;}
b.x=q.x+ux*((wall?0:o.hitR)+b.r+1);b.y=q.y+uy*((wall?0:o.hitR)+b.r+1);sawBounce();return true;}
if(b.kind==='ricochet'&&(b.ric||0)<2){
if(dot<0){b.vx-=2*dot*ux;b.vy-=2*dot*uy;}
b.x=q.x+ux*((wall?0:o.hitR)+b.r+2);b.y=q.y+uy*((wall?0:o.hitR)+b.r+2);b.dmg*=1.2;b.ric=(b.ric||0)+1;
burst(b.x,b.y,'spark',7,170,.3,2.6,'#ffd23f');A.play('bounce');zaps.push({x1:o.x,y1:o.y,x2:b.x,y2:b.y,life:.12,max:.12,col:'#ffd23f'});return true;}
if(b.kind==='bolt'&&b.weapon==='Арбалет «Оса»'&&(o.kind==='tree'||o.kind==='cactus'||o.kind==='boulder')){
burst(b.x,b.y,o.kind==='boulder'?'rock':'dirt',8,180,.45,3,o.kind==='boulder'?'#8d8d8d':'#8a6a3c');A.play('bounce');}
 else if(bLive&&(b.kind==='rocket'||b.kind==='launcher'||b.kind==='nova'))explode(b.x,b.y,b.blast,b.dmg,b.weapon,b.kind==='nova'?{kind:'nova',col:'#ffffff'}:b.kind==='rocket'?{kind:'rpg'}:{kind:'launcher'});
 else if(bLive&&b.kind==='grav'){pushVortex({x:b.x,y:b.y,r:b.blast,life:1.25,max:1.25,dmg:b.dmg});A.play('grav');}
 else if(acidPool&&bLive)acidPool();
 else if(makeHole&&bLive)makeHole();
 else burst(b.x,b.y,'spark',4,140,.25,2,b.col);
b.dead=true;return true;}return false;});
if(b.dead)break;
 if(bLive&&b.kind==='harpoon'&&b.phase==='fly'){
   let grabbed=null;
  for(const k of pickups){if(k.dead||(k.kind!=='medkit'&&k.kind!=='ammo'))continue;
    if(dist2(b.x,b.y,k.x,k.y)<22*22){grabbed=k;break;}}
  if(grabbed){harpoonHook(b,grabbed,null);break;}}
if(b.phase==='pull')continue;
if(b.kind==='cryo'){
  for(const o of nearObjs(b.x,b.y,b.r+30)){
    if(o.dead||o.broken||o.kind!=='fire')continue;
    if(dist2(b.x,b.y,o.x,o.y)<Math.pow((o.size||14)+b.r+12,2)&&extinguishFireProp(o)){b.dead=true;break;}
  }
  if(b.dead)break;
  for(const z of pools){if(z.life<=0||z.type!=='fire'||dist2(b.x,b.y,z.x,z.y)>=z.r*z.r)continue;
    z.life-=1.5;burst(z.x,z.y,'smoke',9,110,.7,6,'#dff3ff');
    if(z.life<=0){burst(z.x,z.y,'frost',8,120,.5,3.5,'#9be7ff');A.play('freeze');}
    b.dead=true;break;}
  if(b.dead)break;}
if(b.kind==='flame'&&!isWater(b.x,b.y)){
  for(const o of nearObjs(b.x,b.y,b.r+30)){
    if(o.dead||o.broken||o.burning)continue;
    if((o.kind==='leafpile'||o.kind==='bush')&&dist2(b.x,b.y,o.x,o.y)<Math.pow(o.size+10,2))igniteFoliage(o,true);}}
for(const e of enemies){if(e.dead||b.hit.includes(e))continue;
if(!bLive){
  if(dist2(b.x,b.y,e.x,e.y)<Math.pow(e.r+b.r,2)){burst(b.x,b.y,'spark',6,150,.3,2.5,b.col||'#ffd23f');b.dead=true;break;}
  continue;
}
if(dist2(b.x,b.y,e.x,e.y)<Math.pow(e.r+b.r,2)){
if(b.kind==='rocket'||b.kind==='launcher'){explode(b.x,b.y,b.blast,b.dmg,b.weapon,b.kind==='rocket'?{kind:'rpg'}:{kind:'launcher'});b.dead=true;break;}
if(b.kind==='nova'){explode(b.x,b.y,b.blast,b.dmg,b.weapon,{kind:'nova',col:'#ffffff'});flash(.35,'#fff');shake(.8);b.dead=true;break;}
if(b.kind==='grav'){pushVortex({x:b.x,y:b.y,r:b.blast,life:1.25,max:1.25,dmg:b.dmg});A.play('grav');b.dead=true;break;}
if(acidPool){e.acidT=Math.max(e.acidT||0,3);acidPool();b.dead=true;break;}
if(makeHole){makeHole();b.dead=true;break;}
if(b.kind==='harpoon'){const ho=b.owner||p,l=Math.hypot(b.vx,b.vy)||1,nx=b.vx/l,ny=b.vy/l,d=Math.hypot(ho.x-e.x,ho.y-e.y)||1;
if(e.isBoss||e.type==='brute'){hurtEnemy(e,b.dmg*1.5,b.weapon,nx,ny);ho.inv=Math.max(ho.inv||0,.35);}
else{e.stun=Math.max(e.stun||0,.9);e.kx+=(ho.x-e.x)/d*220;e.ky+=(ho.y-e.y)/d*220;hurtEnemy(e,b.dmg,b.weapon,nx,ny);}
run.hits++;S.account.hits++;b.hit.push(e);harpoonHook(b,null,e);break;}
const l=Math.hypot(b.vx,b.vy)||1;
if(!e.isBoss&&b.kind!=='flame'){const kn=e.type==='brute'?18:70;e.kx+=b.vx/l*kn;e.ky+=b.vy/l*kn;}
if(b.kind==='cryo'){e.freeze=2.4;burst(e.x,e.y,'frost',4,90,.4,3,'#9be7ff');}
if(b.kind==='flame'){e.burn=3;e.burnDmg=14*st.dmg*(S.skin==='inferno'?1.15:1);}
hurtEnemy(e,b.dmg,b.weapon,b.vx/l,b.vy/l,b.kind==='flame');
if(b.kind!=='flame'){run.hits++;S.account.hits++;}
if(b.kind==='saw'){e.bleed=3;e.bleedDmg=10;burst(e.x,e.y,'spark',5,150,.3,2.5,b.col);}
if(b.splash>0)explode(b.x,b.y,b.splash,b.dmg*.55,b.weapon,{kind:'plasma',small:true,knock:false,col:b.col});
b.hit.push(e);
if(b.kind==='ricochet'&&(b.ric||0)<2){let best=null,bd=260*260;
for(const o of enemies){if(o.dead||b.hit.includes(o))continue;const dd=dist2(b.x,b.y,o.x,o.y);if(dd<bd){bd=dd;best=o;}}
if(best){const ox=b.x,oy=b.y,a=Math.atan2(best.y-b.y,best.x-b.x),sp=Math.hypot(b.vx,b.vy)||700;
b.vx=Math.cos(a)*sp;b.vy=Math.sin(a)*sp;b.dmg*=1.2;b.ric=(b.ric||0)+1;
burst(b.x,b.y,'spark',6,160,.3,2.5,'#ffd23f');A.play('bounce');zaps.push({x1:ox,y1:oy,x2:best.x,y2:best.y,life:.12,max:.12,col:'#ffd23f'});break;}}
if(b.pierce>0)b.pierce--;else{b.dead=true;break;}}}}
if(b.phase==='pull')continue;
b.life-=wdt;
if(!b.dead&&b.life<=0){if(bLive&&(b.kind==='rocket'||b.kind==='launcher'||b.kind==='nova'))explode(b.x,b.y,b.blast,b.dmg,b.weapon,b.kind==='nova'?{kind:'nova',col:'#ffffff'}:b.kind==='rocket'?{kind:'rpg'}:{kind:'launcher'});
else if(bLive&&b.kind==='grav'){pushVortex({x:b.x,y:b.y,r:b.blast,life:1.25,max:1.25,dmg:b.dmg});A.play('grav');}
else if(acidPool&&bLive)acidPool();
else if(makeHole&&bLive)makeHole();
b.dead=true;}
if((b.kind==='rocket'||b.kind==='launcher')&&!b.dead&&Math.random()<.7)P({type:'smoke',x:b.x-b.vx*.02,y:b.y-b.vy*.02,vx:rand(-15,15),vy:rand(-15,15),life:.5,size:4,col:'#888',ph:0,rot:0,vr:0,z:0,vz:0});
if(b.kind==='nova'&&!b.dead){LT(b.x,b.y,110,.6,.05);if(Math.random()<.5)P({type:'spark',x:b.x+rand(-9,9),y:b.y+rand(-9,9),vx:rand(-30,30),vy:rand(-30,30),life:.3,size:2.5,col:'#ffffff',ph:0,rot:0,vr:0,z:0,vz:0});}}
if(bullets.length)bullets=bullets.filter(b=>!b.dead);
for(const g of grens){if(!g.mine||g.armed)g.fuse-=wdt;g.rot+=wdt*8;g.z+=g.vz*wdt;g.vz-=780*wdt;
let hitGround=false;
if(g.z<=0){g.z=0;hitGround=true;
if(Math.abs(g.vz)>60){g.vz=-g.vz*.5;g.vx*=.72;g.vy*=.72;A.play('bounce');}
else{g.vz=0;g.vx*=Math.exp(-3*wdt);g.vy*=Math.exp(-3*wdt);}}
let nx=g.x+g.vx*wdt,ny=g.y+g.vy*wdt;
if(g.z<14)eachSolid(nx,ny,8,o=>{const hr=o.hitR+5,dx=nx-o.x,dy=ny-o.y,d=Math.hypot(dx,dy);
if(d>0&&d<hr){const ux=dx/d,uy=dy/d,dot=g.vx*ux+g.vy*uy;
if(dot<0){g.vx=(g.vx-2*dot*ux)*.6;g.vy=(g.vy-2*dot*uy)*.6;A.play('bounce');}
nx=o.x+ux*(hr+1);ny=o.y+uy*(hr+1);return true;}return false;});
if(isRaidRun()&&g.z<14){const wr=resolveWallCircle(nx,ny,8);if(wr.hit){reflectAtWall(g,wr,.6);nx=wr.x;ny=wr.y;A.play('bounce');burst(nx,ny,'spark',5,140,.3,2.5,'#ffd23f');}}
g.x=nx;g.y=ny;
    if(g.mine&&!g.armed&&g.vz===0){
      if(isWater(g.x,g.y)&&!isIce(g.x,g.y)){g.dead=true;A.play('water');burst(g.x,g.y,'blood',8,120,.45,3,'#74b9ff');ripples.push({x:g.x,y:g.y,r:8,life:.7,t:0});}
      else{g.armed=true;g.fuse=Math.max(g.fuse,20);A.play('ready');FL(g.x,g.y-16,'МИНА','#ffb020');}}
if(!g.dead&&g.nadeType==='molotov'){
let contact=hitGround;
for(const e of enemies){if(e.dead||e.spawnT>0)continue;
if(g.z<e.r+12&&dist2(g.x,g.y,e.x,e.y)<Math.pow(e.r+8,2)){contact=true;break;}}
if(contact)detonateNade(g);}
if(!g.dead&&g.mine&&g.armed){for(const e of enemies){if(e.dead||e.spawnT>0)continue;
if(dist2(g.x,g.y,e.x,e.y)<Math.pow(70+e.r,2)){detonateNade(g);break;}}}
if(!g.dead&&g.fuse<=0)detonateNade(g);}
if(grens.length)grens=grens.filter(g=>!g.dead);
for(const n of nukes){n.t-=wdt;if(n.t<=0){if(n.visual)n.dead=true;else if(n.kind==='orbital')orbitalBlast(n);else nukeBlast(n);n.dead=true;}}
if(nukes.length)nukes=nukes.filter(n=>!n.dead);
if(mode==='cutscene')return;
for(const s of eshots){s.life-=wdt;const l=Math.hypot(s.vx,s.vy)||1,wob=s.bullet?0:Math.sin(wTime*10+s.ph)*40;
s.x+=(s.vx-s.vy/l*wob)*wdt;s.y+=(s.vy+s.vx/l*wob)*wdt;
if(isRaidRun()&&!s.dead&&pointInWall(s.x,s.y,5)){const wr=resolveWallCircle(s.x,s.y,5);s.x=wr.x;s.y=wr.y;s.dead=true;burst(s.x,s.y,'spark',5,120,.35,2.5,s.col||'#8dff3a');A.play('bounce');}
const sc=s.col||(s.friendly?'#9be7ff':s.bullet?'#ffd23f':s.fire?'#ff9a3c':s.void?'#7d5cff':s.freezeShot?'#9be7ff':'#8dff3a');
const pt=s.bullet?'spark':(s.fire?'ember':(s.void?'void':(s.freezeShot?'frost':'acid')));
if(Math.random()<.3)P({type:pt,x:s.x,y:s.y,vx:rand(-20,20),vy:rand(-20,20),life:.3,size:2.5,col:sc,ph:0,rot:0,vr:0,z:0,vz:0});
if(s.friendly){for(const e of enemies){if(e.dead||e.spawnT>0)continue;
      if(dist2(s.x,s.y,e.x,e.y)<Math.pow(e.r+5,2)){hurtEnemy(e,s.dmg||24,'Отражение',s.vx/l,s.vy/l);burst(s.x,s.y,'frost',8,150,.4,3,'#9be7ff');A.play('crit');s.dead=true;break;}}}
else{if(!s.dead&&domes.some(d=>dist2(s.x,s.y,d.x,d.y)<=d.r*d.r)){s.dead=true;burst(s.x,s.y,'frost',8,170,.35,3,'#9be7ff');A.play('deflect');}
for(const v of vorts){if(v.dead||v.kind!=='blackhole'||s.dead)continue;if(dist2(s.x,s.y,v.x,v.y)<v.r*v.r){s.dead=true;v.r*=1.15;v.dmg*=1.15;v.absorb=(v.absorb||0)+1;burst(s.x,s.y,'void',5,90,.35,2.5,'#7d5cff');break;}}
if(!s.dead&&play&&!netGuest){for(const lp of allLivingPlayers()){if(dist2(s.x,s.y,lp.x,lp.y)<Math.pow((lp.r||p.r)+5,2)){damagePlayer(s.dmg||12,s.fire?'fire':(s.void?'void':s.freezeShot?'frost':s.bullet?'bullet':'acid'),lp);burst(s.x,s.y,pt,8,140,.4,3,sc);A.play(s.bullet?'hit':s.fire?'boom':'acid');
if(s.fire){if(!isWater(s.x,s.y)||isIce(s.x,s.y))pool(s.x,s.y,34,3.5,'fire');}else if(!s.bullet&&!s.freezeShot&&!s.void)pool(s.x,s.y,34,3.5,'acid');s.dead=true;break;}}}}
if(!s.dead)eachSolid(s.x,s.y,5,o=>{if(dist2(s.x,s.y,o.x,o.y)<Math.pow(o.hitR+5,2)){burst(s.x,s.y,pt,6,120,.4,3,sc);s.dead=true;return true;}return false;});
if(s.life<=0){burst(s.x,s.y,pt,5,90,.35,2.5,sc);if(!s.friendly&&!s.bullet&&!s.freezeShot&&!s.void){if(s.fire){if(!isWater(s.x,s.y)||isIce(s.x,s.y))pool(s.x,s.y,30,3,'fire');}else pool(s.x,s.y,30,3,'acid');}s.dead=true;}}
if(eshots.length)eshots=eshots.filter(s=>!s.dead);
  for(const z of pools){z.life-=wdt;z.tick-=wdt;
    if(z.type==='frost'){
      if(z.tick<=0&&!netGuest){z.tick=.4;
        if(S.skin!=='cryohunter'&&play&&dist2(p.x,p.y,z.x,z.y)<z.r*z.r)p.chillT=Math.max(p.chillT||0,.7);
        for(const e of enemies){if(!e.dead&&dist2(e.x,e.y,z.x,z.y)<z.r*z.r)e.freeze=Math.max(e.freeze||0,.8*(S.skin==='cryohunter'?1.2:1));}}
      if(Math.random()<wdt*9){const a=rand(TAU),dd=rand(z.r*.85);P({type:'frost',x:z.x+Math.cos(a)*dd,y:z.y+Math.sin(a)*dd,vx:rand(-8,8),vy:rand(-18,-4),life:.55,size:3,col:'#dff3ff',ph:0,rot:0,vr:0,z:0,vz:0});}
      continue;}
    if(z.tick<=0&&!netGuest){z.tick=.4;
      if(z.type==='acid'){if(play)for(const lp of allLivingPlayers()){if(dist2(lp.x,lp.y,z.x,z.y)<z.r*z.r)damagePlayer(7,'acid',lp);}
        for(const e of enemies){if(e.dead)continue;if(dist2(e.x,e.y,z.x,z.y)<z.r*z.r){e.acidT=Math.max(e.acidT||0,3);hurtEnemy(e,7*st.dmg,'Кислота');}}}
      else{for(const e of enemies){if(e.dead)continue;if(dist2(e.x,e.y,z.x,z.y)<z.r*z.r){e.burn=2;e.burnDmg=12*st.dmg*(S.skin==='inferno'?1.15:1);hurtEnemy(e,8*st.dmg,'Огонь');if(Math.random()<.1)e.stun=Math.max(e.stun||0,.35);}}}
    }
    if(Math.random()<wdt*(z.type==='fire'?14:6)){const a=rand(TAU),d=rand(z.r*.8);
      P({type:z.type==='fire'?'fire':'acid',x:z.x+Math.cos(a)*d,y:z.y+Math.sin(a)*d,vx:rand(-10,10),vy:z.type==='fire'?rand(-40,-15):rand(-8,8),life:z.type==='fire'?.5:.6,size:z.type==='fire'?5:3,col:z.type==='fire'?'#ff9a3c':'#a8d84f',ph:0,rot:0,vr:0,z:0,vz:0});}
  }
  if(pools.length)pools=pools.filter(z=>z.life>0);
for(const sc of scorches)sc.life-=wdt;if(scorches.length)scorches=scorches.filter(sc=>sc.life>0);
for(const k of pickups){k.life-=wdt;const d=Math.hypot(p.x-k.x,p.y-k.y);
if(d<st.magnet&&d>1){k.x+=(p.x-k.x)/d*260*wdt;k.y+=(p.y-k.y)/d*260*wdt;}
if(play&&d<24){k.dead=true;
if(typeof NET!=='undefined'&&NET.active&&k.netId!==undefined&&typeof NET.send==='function')NET.send('pickup_take',{netId:k.netId});
if(k.kind==='medkit'){
if(st.berserk){run.score+=150;FL(p.x,p.y-26,'+150','#ffb020',true);A.play('up');}
else{p.hp=Math.min(p.maxhp,p.hp+30);FL(p.x,p.y-26,'+30 HP','#46e08a',true);A.play('heal');burst(k.x,k.y,'heal',6,60,.6,4,'#46e08a');}}
else{const lw=loadoutW(),cands=[];
lw.forEach((w,i)=>{const s=ws[i];if(s&&s.res!==null&&w.kind!=='nuke'&&s.res<maxAmmoRes(w))cands.push({i,w});});
if(cands.length){let roll=Math.random()*cands.reduce((n,c)=>n+(c.i===curW?50:25),0),pick=cands[0];
for(const c of cands){roll-=c.i===curW?50:25;if(roll<=0){pick=c;break;}}
const ti=pick.i,w2=pick.w,mti=maxAmmoRes(w2);
const amt=w2.kind==='nade'?2:Math.ceil(magSize(w2)*1.5),added=Math.min(mti,ws[ti].res+amt)-ws[ti].res;
ws[ti].res+=added;toast('Боеприпасы: '+w2.name+' +'+added);A.play('ammo');FL(p.x,p.y-26,'+'+added+' патр.','#ffb020');}
else{run.score+=25;if(st.berserk){run.score+=150;FL(p.x,p.y-26,'+175 очк.','#ffb020',true);}
else{p.hp=Math.min(p.maxhp,p.hp+10);FL(p.x,p.y-26,'+25 очк. +10 HP','#ffb020',true);}A.play('up');}}}
if(k.life<=0)k.dead=true;}
if(pickups.length)pickups=pickups.filter(k=>!k.dead);
  const cp=(p.dead&&typeof NET!=='undefined'&&NET.active&&typeof nearestLivingAlly==='function')?(nearestLivingAlly(1e9)||p):p;
  const lookX=aStick?Math.cos(cp.dir)*60:clamp(((mouse.x-W/2)/ZOOM+cam.x-cp.x)*.16,-85,85);
  const lookY=aStick?Math.sin(cp.dir)*60:clamp(((mouse.y-H/2)/ZOOM+cam.y-cp.y)*.16,-85,85);
  const k=1-Math.exp(-8*dt);cam.x+=(cp.x+lookX-cam.x)*k;cam.y+=(cp.y+lookY-cam.y)*k;
  trauma=Math.max(0,trauma-dt*1.5);
  if(S.settings.shake){const m=trauma*trauma*16;shX=rand(-m,m);shY=rand(-m,m);}else{shX=shY=0;}
for(const r of ripples){r.t+=wdt;r.r+=30*wdt;}if(ripples.length)ripples=ripples.filter(r=>r.t<r.life);
for(const f of floats){f.t+=dt;f.y-=34*dt;}if(floats.length)floats=floats.filter(f=>f.t<f.dur);
for(const L of lights)L.t+=dt;if(lights.length)lights=lights.filter(L=>L.t<L.dur);
  updateParts(wdt);ambient(wdt);
  if(play&&runTut)updateCombatTutorial();
  if(mode==='play'&&!isRaidRun()&&chunkBudgetMs>1)prewarmChunk();
}
const OV={hub:$safe('hub'),pause:$safe('ovPause'),upgrade:$safe('ovUpgrade'),over:$safe('ovOver')};
let toastT=null;
function toast(m,d){const t=$safe('toast');t.textContent=m;t.classList.add('show');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('show'),(d||2.6)*1000);}
function showScreen(n){scr=n;for(const k in OV)OV[k].classList.toggle('show',k===n);
document.body.classList.toggle('playing',mode==='play');document.body.classList.toggle('paused',mode==='pause'||mode==='upgrade');
if(n==='hub')renderHub();
if(n==='pause'&&run){$safe('pWave').textContent=run.wave;$safe('pScore').textContent=run.score;$safe('pTime').textContent=fmtTime(run.time);$safe('pChips').innerHTML=chipsHTML();}
clearPauseChipInfo();
if(n==='hub'&&!S.tutDone)startMenuTour();else if(n!=='hub'&&menuTour!==null){hideTutBox();menuTour=null;}}
function safeCodeRender(){const v=safeCodeInput.slice(0,8),chars=[];for(let i=0;i<8;i++)chars.push(v[i]||'_');$safe('safeCodeDisplay').textContent=chars.join(' ');}
function openSafeModal(){if(!isRaidRun()||!raidFloor||!raidFloor.safe||raidFloor.safe.opened)return;
  safeCodeInput='';safeCodeRender();$safe('safeModal').classList.add('show');mode='pause';showScreen(null);
  keys.clear();mouse.down=false;firePressed=false;A.play('click');}
function closeSafeModal(){const m=$safe('safeModal');if(!m.classList.contains('show'))return;
  m.classList.remove('show');safeCodeInput='';mode='play';showScreen(null);keys.clear();mouse.down=false;firePressed=false;}
function closeCreatorLetter(){const m=$safe('creatorLetterModal');if(!m.classList.contains('show'))return;
  m.classList.remove('show');mode='play';showScreen(null);keys.clear();mouse.down=false;firePressed=false;}
function safeCodePress(k){
  if(k==='⌫'){safeCodeInput=safeCodeInput.slice(0,-1);safeCodeRender();A.play('click');return;}
  if(k==='✓'){
    if(safeCodeInput===SECRETS.safeCode){
      if(isRaidRun()&&raidFloor&&raidFloor.safe)raidFloor.safe.opened=true;
      $safe('safeModal').classList.remove('show');safeCodeInput='';
      A.play('secretAch');grantAch('creator_bday');addXp(2500);
      $safe('creatorCardText').textContent=CREATOR_CARD;$safe('creatorLetterModal').classList.add('show');
      BAN('🎂 СЕЙФ ОТКРЫТ','+2500 XP · Письмо от разработчика','#ffd23f');showScreen(null);
    }else{safeCodeInput='';safeCodeRender();A.play('dry');toast('🔐 Неверный код — попробуйте ещё раз',1.8);}
    return;
  }
  if(/^\d$/.test(k)&&safeCodeInput.length<8){safeCodeInput+=k;safeCodeRender();A.play('click');}
}
for(const b of document.querySelectorAll('#safeModal [data-k]'))b.onclick=()=>safeCodePress(b.dataset.k);
$safe('btnSafeClose').onclick=()=>{A.play('click');closeSafeModal();};
$safe('btnSafeX').onclick=()=>{A.play('click');closeSafeModal();};
$safe('btnCreatorLetterDone').onclick=()=>{A.play('click');closeCreatorLetter();};
$safe('btnCreatorLetterX').onclick=()=>{A.play('click');closeCreatorLetter();};
$safe('btnCopyCard').onclick=()=>copyFriendText(CREATOR_CARD,'💳 Номер карты скопирован!');
$safe('creatorCardText').textContent=CREATOR_CARD;
addEventListener('keydown',e=>{
  const lock=$safe('safeModal'),letter=$safe('creatorLetterModal');
  if(!lock.classList.contains('show')&&!letter.classList.contains('show'))return;
  e.preventDefault();e.stopImmediatePropagation();
  if(letter.classList.contains('show')){if(e.code==='Escape'||e.code==='Enter')closeCreatorLetter();return;}
  if(e.code==='Escape'){closeSafeModal();return;}
  if(e.code==='Backspace'){safeCodePress('⌫');return;}
  if(e.code==='Enter'){safeCodePress('✓');return;}
  const m=/^(?:Digit|Numpad)(\d)$/.exec(e.code);if(m)safeCodePress(m[1]);
},true);
function showTab(t){menuTab=t;if(t!=='stats')stopBestiaryTimer();
for(const b of $safe('tabs').children)b.classList.toggle('on',b.dataset.t===t);
for(const el of document.querySelectorAll('.tab'))el.classList.toggle('on',el.id==='tab-'+t);
if(t==='arsenal')renderArsenal();if(t==='skins')renderSkins();if(t==='leaders'){updatePending();renderLeaders();}
if(t==='friends'){renderMyFriendCode();renderFriends();syncFriendProfile().then(()=>{renderMyFriendCode();if(menuTab==='friends')renderFriends();});}
if(t==='stats')renderStats();if(t==='settings')syncSettings();if(t==='play')renderHub();}
let menuTour=null,runTut=null,tutHighlights=[],diffSub=0,tutAdvanceLock=0,menuTutFocus=[];
const DIFF_TUT=[
{d:'easy',text:'Лёгкая сложность — если вы впервые играете в подобные игры: враги слабее, урон по вам ×0.6.'},
{d:'normal',text:'Обычная сложность — для тех, у кого уже есть опыт: классический баланс выживания.'},
{d:'night',text:'Кошмар — для тех, кто готов испытать себя на прочность: толпы больше, урон выше, но множитель очков ×1.5.'}];
const MENU_TUT=[
{diff:true,tab:'play',focus:()=>['#diffSeg button[data-d="'+DIFF_TUT[diffSub].d+'"]'],title:'Выбор сложности',text:DIFF_TUT[0].text},
{tab:'play',focus:['#loA','#loB','#loC','#tabs .tabbtn[data-t="arsenal"]'],title:'Снаряжение и Арсенал',text:'Нажмите на карточки оружия или вкладку «Арсенал», чтобы выбрать основное (1 слот), запасное (2 слот) и ближний бой, гранаты или ядерку (3 слот).'},
{tab:'play',focus:['#loSkin','#tabs .tabbtn[data-t="skins"]'],title:'Персонажи',text:'Нажмите на карточку персонажа или вкладку «Скины» — там открываются герои из разных вселенных с уникальными пассивными бонусами.'},
{tab:'leaders',source:'online',focus:['#tabs .tabbtn[data-t="leaders"]','#lbSource [data-src="online"]'],title:'Мировой онлайн-топ',text:'Здесь отображается мировой онлайн-топ с флагами стран и зелёными точками игроков в сети. Между ним и «Моей лигой» есть «Топ страны». Нажмите на игрока, чтобы посмотреть статистику матча.'},
{tab:'leaders',source:'local',focus:['#lbSource [data-src="local"]','.profRow'],title:'Моя лига и профили',text:'Во вкладке «Моя лига» хранятся ваши личные рекорды на этом устройстве. Здесь же можно создать или переключить профиль игрока.'},
{tab:'stats',focus:['#tabs .tabbtn[data-t="stats"]'],title:'Статистика',text:'В «Статистике» собраны ваши достижения, точность стрельбы, убийства по каждому оружию и прогресс побед над всеми 10 боссами.'},
{tab:'settings',focus:['#tabs .tabbtn[data-t="settings"]'],title:'Настройки и сохранение боя',text:'В «Настройках» регулируются звук, тряска, качество графики и темп игры. Зайти сюда или поставить паузу (⏸ / ESC) можно прямо в бою — забег сохранится, и вы всегда сможете продолжить!'},
{when:()=>tutVisible($safe('btnFull')),tab:'play',focus:['#btnFull'],title:'Полноэкранный режим',text:'Разворачивает игру на весь экран без рамок браузера (клавиша F на ПК).'},
{tab:'play',focus:['#btnNew'],title:'Готовы к бою!',text:'Нажмите «В БОЙ», чтобы перейти к короткому обучению управлению прямо на полигоне!'}];
const RADAR_TUT_TEXT=()=>'Это радар: красные точки — враги, цветные крупные — боссы, зелёные и жёлтые — аптечки и патроны. В любой момент боя можно нажать паузу ⏸ (или '+keyLabel(bindOf('pause'))+'), чтобы зайти в настройки или выйти в меню — прогресс сохранится, и вы сможете продолжить забег. Теперь вы готовы к бою!';
const COMBAT_TUT=[
{title:'Движение',pc:()=>`Нажмите ${keyLabel(bindOf('up'))}, ${keyLabel(bindOf('left'))}, ${keyLabel(bindOf('down'))}, ${keyLabel(bindOf('right'))} (или стрелки), чтобы двигаться`,touch:'Потяните левый стик (в левой части экрана), чтобы двигаться',focus:()=>[]},
{title:'Прицел и огонь',pc:'Наведите прицел мышью и нажмите ЛКМ для выстрела',touch:'Потяните правый стик (в правой части экрана), чтобы прицелиться и стрелять',focus:()=>[]},
{title:'Перезарядка и оружие',pc:()=>`Нажмите ${keyLabel(bindOf('reload'))} для перезарядки и клавиши ${keyLabel(bindOf('slot1'))}, ${keyLabel(bindOf('slot2'))}, ${keyLabel(bindOf('slot3'))} (или ${keyLabel(bindOf('nextW'))} / колесо мыши) для смены оружия`,touch:'Нажмите на кнопку ⟳ для перезарядки и на слоты оружия внизу экрана для переключения',focus:t=>t?['#weaponbar','#btnReload']:['#weaponbar']},
{title:'Навык',pc:()=>`Нажмите ${keyLabel(bindOf('dash'))}${isDashCode('Space')?' или SPACE':''}: ${curSkill().name.toLowerCase()} — ${curSkill().desc}`,touch:()=>`Нажмите кнопку ${curSkill().icon} справа: ${curSkill().name.toLowerCase()} — ${curSkill().desc}`,focus:t=>t?['#btnDash']:[]},
{title:'Радар и пауза',pc:RADAR_TUT_TEXT,touch:RADAR_TUT_TEXT,focus:()=>['#btnPause']}];
function tutTouch(){return !!(isTouch||(typeof matchMedia==='function'&&matchMedia('(pointer:coarse)').matches));}
function tutVisible(el){if(!el)return false;if(el.style&&el.style.display==='none')return false;return typeof getComputedStyle!=='function'||getComputedStyle(el).display!=='none';}
function menuTutSteps(){return MENU_TUT.filter(s=>!s.when||s.when());}
function clearTutHighlights(){for(const el of tutHighlights)el.classList.remove('tut-highlight');tutHighlights=[];document.body.classList.remove('tut-on');}
function syncTutTapHint(){const el=$safe('tutTapHint');if(!el)return;const show=menuTour===0&&diffSub<2&&!runTut;el.classList.toggle('show',!!show);el.classList.toggle('bottom',$safe('tutBox').classList.contains('bottom'));}
function showTutBox(step,total,title,text,next,focus){clearTutHighlights();
$safe('tutStep').textContent='ШАГ '+step+'/'+total;$safe('tutTitle').textContent=title;$safe('tutText').textContent=text;
$safe('btnTutNext').textContent=next||'Понятно →';$safe('tutBox').classList.add('show');
for(const sel of focus||[]){const el=document.querySelector(sel);if(el){el.classList.add('tut-highlight');tutHighlights.push(el);if(typeof el.scrollIntoView==='function')el.scrollIntoView({block:'nearest'});}}
document.body.classList.toggle('tut-on',tutHighlights.length>0);
const first=tutHighlights[0],rect=first&&typeof first.getBoundingClientRect==='function'?first.getBoundingClientRect():null;
$safe('tutBox').classList.toggle('bottom',!!rect&&rect.top<innerHeight*.45);syncTutTapHint();}
function hideTutBox(){$safe('tutBox').classList.remove('show','bottom');const hint=$safe('tutTapHint');if(hint)hint.classList.remove('show','bottom');clearTutHighlights();}
function setDiffTutorialVisual(d){for(const b of $safe('diffSeg').querySelectorAll('button'))b.classList.toggle('on',b.dataset.d===d);}
function restoreDifficultySetting(){for(const seg of[$safe('diffSeg'),$safe('diffSeg2')])for(const b of seg.querySelectorAll('button'))b.classList.toggle('on',b.dataset.d===S.settings.difficulty);
syncModeUI();}
function startMenuTour(){if(menuTour!==null||runTut)return;diffSub=0;showMenuTutStep(0);}
function showMenuTutStep(i){const steps=menuTutSteps(),prev=menuTour;menuTour=i;const s=steps[i];
if(s.source)leadersSource=s.source;
showTab(s.tab);
if(prev===0&&i!==0)restoreDifficultySetting();
if(s.diff)setDiffTutorialVisual(DIFF_TUT[diffSub].d);
const text=s.diff?DIFF_TUT[diffSub].text:s.text,focus=typeof s.focus==='function'?s.focus():s.focus;
menuTutFocus=focus||[];
showTutBox(i+1,steps.length,s.title,text,i===steps.length-1?'В бой →':'Понятно →',focus);}
function nextMenuTut(){if(menuTour===null)return;if(menuTour===0){showMenuTutStep(1);return;}const steps=menuTutSteps();if(menuTour<steps.length-1){showMenuTutStep(menuTour+1);return;}
hideTutBox();menuTour=null;menuTutFocus=[];startGame();}
function skipTutorial(){if(menuTour===0)restoreDifficultySetting();S.tutDone=true;save();hideTutBox();menuTour=null;menuTutFocus=[];
if(runTut){const wasInter=run&&run.phase==='inter';runTut=null;if(wasInter)startWave();}}
function beginCombatTutorial(){if(!run||run.wave!==1)return;runTut={step:0,touch:tutTouch(),sx:player.x,sy:player.y,shots:run.shots,radarAt:0};
run.phase='inter';run.phaseT=999;showCombatTutStep(0);}
function showCombatTutStep(i){if(!runTut)return;runTut.step=i;runTut.radarFocus=i===4;
if(i===1)runTut.shots=run.shots;
if(i===4)runTut.radarAt=performance.now();
const s=COMBAT_TUT[i],txt=runTut.touch?s.touch:s.pc;showTutBox(i+1,COMBAT_TUT.length,s.title,typeof txt==='function'?txt():txt,i===COMBAT_TUT.length-1?'В бой!':'Понятно →',s.focus(runTut.touch));}
function tutAction(kind){if(!runTut||mode!=='play')return;
if(kind==='swap'&&runTut.step===2)showCombatTutStep(3);
else if(kind==='dash'&&runTut.step===3)showCombatTutStep(4);}
function nextCombatTut(){if(!runTut)return;if(runTut.step<COMBAT_TUT.length-1)showCombatTutStep(runTut.step+1);else finishCombatTutorial();}
function finishCombatTutorial(){if(!runTut)return;S.tutDone=true;save();hideTutBox();runTut=null;
if(run&&run.phase==='inter')startWave();}
function updateCombatTutorial(){if(!runTut||mode!=='play')return;const t=runTut.step;
if(t===0){if(runTut.touch){if(mStick&&Math.hypot(mStick.dx,mStick.dy)>.25)nextCombatTut();}
else if(Math.hypot(player.x-runTut.sx,player.y-runTut.sy)>45)nextCombatTut();}
else if(t===1){if(runTut.touch){if(aStick&&Math.hypot(aStick.dx,aStick.dy)>.2)nextCombatTut();}
else if(run.shots>runTut.shots||(player.sw&&player.sw.t>0)||beamOn)nextCombatTut();}
else if(t===3){if(player.dashT>0)nextCombatTut();}
else if(t===4&&performance.now()-runTut.radarAt>=4000)finishCombatTutorial();}
function chipsHTML(){const ids=Object.keys(build);
  if(!ids.length)return '<div class="empty" style="padding:6px 0;font-size:12px">Улучшений пока нет</div>';
return ids.map(id=>{const u=UPG.find(x=>x.id===id);if(!u)return '';
return '<span class="chip" data-upg="'+u.id+'" role="button" tabindex="0" aria-pressed="false" style="cursor:pointer">'+u.i+' '+u.n+' <b>×'+build[id]+'</b></span>';}).join('');}
function clearPauseChipInfo(){selPauseChip=null;const box=$safe('pChipInfo');box.classList.remove('show');box.textContent='';
for(const c of $safe('pChips').querySelectorAll('.chip[data-upg]')){c.classList.remove('on');c.setAttribute('aria-pressed','false');}}
function selectPauseChip(id){const u=UPG.find(x=>x.id===id);if(!u)return;
if(selPauseChip===id){clearPauseChipInfo();return;}
selPauseChip=id;for(const c of $safe('pChips').querySelectorAll('.chip[data-upg]')){const on=c.dataset.upg===id;c.classList.toggle('on',on);c.setAttribute('aria-pressed',on?'true':'false');}
const lv=build[id]||0,mx=u.max||1,full=lv>=mx,progress=full?'Максимум ('+mx+'/'+mx+')':'Взято: '+lv+' из '+mx;
const rar=(RAR[u.r]||{}).n||'',box=$safe('pChipInfo');
box.innerHTML='<div class="pci-top"><span class="pci-name">'+u.i+' '+u.n+'</span><span class="pci-rar r-'+u.r+'">'+rar+'</span></div><div class="pci-d">'+u.d+'</div><div class="pci-prog'+(full?' max':'')+'">'+progress+'</div>';
box.classList.add('show');}

const skillHintText=sk=>skillUnlocked(sk)?sk.icon+' '+sk.name+': '+sk.desc:'🔒 '+sk.name+' — '+sk.desc+' · Нужно: '+skillReqText(sk);
function renderSkillUI(){const sk=curSkill(),seg=$safe('skillSeg');
for(const b of seg.querySelectorAll('button')){const s=SKILL_MAP[b.dataset.skill],open=!!s&&skillUnlocked(s);
b.classList.toggle('on',b.dataset.skill===S.skill);b.classList.toggle('locked',!open);
const label=b.textContent.replace(/^🔒\s*/,'');b.textContent=(open?'':'🔒 ')+label;}
$safe('skillHint').textContent=skillHintText(sk);
const icon=$safe('btnDash').querySelector('span');if(icon)icon.textContent=sk.icon;
$safe('btnDash').title=sk.name+' — '+sk.desc;
const desk=$safe('kDashName');if(desk)desk.textContent=sk.name.toLowerCase();
const ti=$safe('kTouchDashIcon');if(ti)ti.textContent=sk.icon;
const tn=$safe('kTouchDashName');if(tn)tn.textContent=sk.name.toLowerCase();}
const RAID_HINT='🏢 Покорите этажи закрытого комплекса, найдите главную цель на вершине и выберитесь живым... если хватит смелости.';
const BASE_HINT='🏕 Днём добывайте ресурсы, стройте укрепления и крафтите оружие; ночью отбивайте орды зомби.';
const diffHintText=()=>S.gameMode==='raid'?RAID_HINT:(S.gameMode==='base'?BASE_HINT:(DIFFS[S.settings.difficulty].hint+(S.settings.speed<1?' · спокойный режим':'')));
function syncModeUI(){const mode=S.gameMode==='raid'?'raid':(S.gameMode==='base'?'base':'survival');for(const b of $safe('modeSeg').querySelectorAll('button'))b.classList.toggle('on',b.dataset.m===mode);$safe('diffSeg').style.display=S.gameMode==='raid'?'none':'';$safe('diffHint').textContent=diffHintText();return S.gameMode==='raid';}
function nextHubTip(){if(!TIPS.length)return;let i=hubTipIdx;
  if(TIPS.length>1)while(i===hubTipIdx)i=Math.floor(Math.random()*TIPS.length);else i=0;
  hubTipIdx=i;$safe('menuTip').innerHTML='Совет: '+TIPS[i];}
function renderHub(){const a=S.account;
$safe('profChip').textContent=profName();$safe('lvlBadge').textContent='УР. '+a.level;
$safe('xpFill').style.width=clamp(a.xp/xpNeed(a.level)*100,0,100)+'%';$safe('xpText').textContent=a.xp+' / '+xpNeed(a.level)+' XP';
$safe('btnContinue').disabled=!hasRun;
const [wa,wb,wc]=S.loadout.map((id,i)=>WMAP[id]||WEAPONS[i]),sk=curSkin(),la=$safe('loA'),lb=$safe('loB'),lc=$safe('loC'),ls=$safe('loSkin');
la.querySelector('.ln2').textContent=wa.name;lb.querySelector('.ln2').textContent=wb.name;lc.querySelector('.ln2').textContent=wc.name;ls.querySelector('.ln2').textContent=sk.name;
gunIcon(la.querySelector('canvas'),wa,1.7);gunIcon(lb.querySelector('canvas'),wb,1.7);gunIcon(lc.querySelector('canvas'),wc,1.7);
const sc=ls.querySelector('canvas'),scc=sc.getContext('2d');scc.setTransform(1,0,0,1,0,0);scc.clearRect(0,0,sc.width,sc.height);
scc.save();scc.translate(sc.width/2,sc.height*.72);scc.scale(1.5,1.5);drawDude(scc,sk,.7,-.35,{w:wa,rel:0,muz:0,water:false,flash:0});scc.restore();
if(menuTour!==0)for(const b of $safe('diffSeg').querySelectorAll('button'))b.classList.toggle('on',b.dataset.d===S.settings.difficulty);
for(const b of $safe('diffSeg2').querySelectorAll('button'))b.classList.toggle('on',b.dataset.d===S.settings.difficulty);
  syncModeUI();
  renderSkillUI();
  $safe('menuTip').onclick=()=>{A.play('click');nextHubTip();};
  nextHubTip();
const t=matchMedia('(pointer:coarse)').matches||isTouch,B=S.settings.binds;
$safe('kDesk').innerHTML=`<div><kbd>${keyLabel(B.up)} ${keyLabel(B.left)} ${keyLabel(B.down)} ${keyLabel(B.right)}</kbd>движение</div><div><kbd>ЛКМ</kbd>огонь</div><div><kbd>${keyLabel(B.dash)}${isDashCode('Space')?' / SPACE':''}</kbd>${curSkill().name.toLowerCase()}</div><div><kbd>${keyLabel(B.reload)}</kbd>перезарядка</div><div><kbd>${keyLabel(B.slot1)} / ${keyLabel(B.slot2)} / ${keyLabel(B.slot3)} / ${keyLabel(B.nextW)}</kbd>оружие</div><div><kbd>${keyLabel(B.pause)}</kbd>пауза</div>`;
$safe('kDesk').style.display=t?'none':'flex';$safe('kTouch').style.display=t?'flex':'none';$safe('btnPause').title='Пауза ('+keyLabel(B.pause)+')';}
function setLoadout(slot,id){const w=WMAP[id];if(!w||!wUnlocked(w))return;if((slot===2)!==isSlot3Weapon(w))return;
for(let i=0;i<S.loadout.length;i++)if(i!==slot&&S.loadout[i]===id)S.loadout[i]=S.loadout[slot];
  S.loadout[slot]=id;S.loadout=normalizeLoadout(S.loadout);save();renderArsenal();renderHub();A.play('up');toast((hasRun?'Экипировано для следующего забега: ':'Экипировано: ')+WMAP[id].name,1.5);syncHUD();if(window.NET&&NET.active&&typeof NET.updateMyLobbyState==='function')NET.updateMyLobbyState();}
function setArsenalFilter(f){arsF=f;for(const x of $safe('arsFilter').children)x.classList.toggle('on',x.dataset.f===f);
for(const [id,ff] of [['arsASlot','slot1'],['arsBSlot','slot2'],['arsCSlot','slot3']])$safe(id).classList.toggle('on',arsF===ff);renderArsenal();}
const wIconCv=document.createElement('canvas');wIconCv.width=240;wIconCv.height=52;
const wIconCache={};
function weaponIconURL(w){if(!w||!w.id)return '';if(wIconCache[w.id])return wIconCache[w.id];
  gunIcon(wIconCv,w,2.1);const url=wIconCv.toDataURL('image/png');wIconCache[w.id]=url;return url;}
const skPrevCv=document.createElement('canvas');skPrevCv.width=130;skPrevCv.height=120;
const skPrevCache={};
function skinPrevURL(sk){if(!sk||!sk.id)return '';const key=sk.id+':'+(S.loadout[0]||'');if(skPrevCache[key])return skPrevCache[key];
  skinPrev(skPrevCv,sk);const url=skPrevCv.toDataURL('image/png');skPrevCache[key]=url;return url;}
function renderArsenal(){const [wa,wb,wc]=S.loadout.map((id,i)=>WMAP[id]||WEAPONS[i]);$safe('arsA').textContent=wa.name;$safe('arsB').textContent=wb.name;$safe('arsC').textContent=wc.name;
const q=arsQuery.trim().toLowerCase(),slotF=arsF==='slot1'?0:arsF==='slot2'?1:arsF==='slot3'?2:-1;
if(!Array.isArray(S.favWeapons))S.favWeapons=[];
const fav=new Set(S.favWeapons);
const list=WEAPONS.filter(w=>{
if(q&&!w.name.toLowerCase().includes(q))return false;
if(arsF==='all')return true;
if(slotF>=0)return slotF===2?isSlot3Weapon(w):!isSlot3Weapon(w);
return arsF==='spec'?w.cls==='special':w.cls===arsF;
});
list.sort((a,b)=>(fav.has(b.id)?1:0)-(fav.has(a.id)?1:0));
const BL=['УРОН','ТЕМП','МАГ','ДАЛЬ'],BC=['','a','c','v'];
$safe('arsGrid').innerHTML=list.map(w=>{const un=wUnlocked(w),slots=slotF>=0?[slotF]:(isSlot3Weapon(w)?[2]:[0,1]),favW=fav.has(w.id);
const cls=w.cls==='energy'?'en':w.cls==='exotic'?'ex':w.cls==='special'?'sp':w.cls==='grenade'?'gr':w.cls==='melee'?'me':w.cls==='boom'?'bo':'';
const bars=w.bars.map((v,i)=>'<div class="bar"><span class="bl">'+BL[i]+'</span><span class="bt"><span class="bf '+BC[i]+'" style="width:'+(v*100)+'%"></span></span></div>').join('');
const lvlP = clamp(S.account.level / w.lvl, 0, 1);
const bossP = w.boss ? clamp(S.account.bosses / w.boss, 0, 1) : 1;
const prog = Math.min(lvlP, bossP) * 100;
const req=un?'':'<div class="req">🔒 Нужно: '+reqText(w)+'<div class="rp"><i style="width:'+prog+'%"></i></div></div>';
const eq='<div class="eqRow">'+slots.map(slot=>{const eqm=S.loadout[slot]===w.id;
return '<button class="btn'+(eqm?' eq':'')+'" data-w="'+w.id+'" data-s="'+slot+'"'+(un?'':' disabled')+'>'+(eqm?'✓ Слот '+(slot+1):'В слот '+(slot+1))+'</button>';}).join('')+'</div>';
return '<div class="wcard'+(un?'':' locked')+'"><button class="wfav'+(favW?' on':'')+'" data-fav="'+w.id+'" title="'+(favW?'Убрать из избранного':'В избранное')+'">★</button><div class="wc1"><span class="wname">'+w.name+'</span><span class="wcls '+cls+'">'+w.clsN+'</span></div><img class="wicon" alt="" src="'+weaponIconURL(w)+'"><div class="wd">'+w.desc+'</div><div class="bars">'+bars+'</div>'+req+eq+'</div>';}).join('');
for(const b of $safe('arsGrid').querySelectorAll('.eqRow .btn'))b.onclick=()=>setLoadout(+b.dataset.s,b.dataset.w);
for(const b of $safe('arsGrid').querySelectorAll('.wfav'))b.onclick=()=>{const id=b.dataset.fav,i=S.favWeapons.indexOf(id);
if(i>=0)S.favWeapons.splice(i,1);else S.favWeapons.push(id);save();A.play('click');renderArsenal();};}
function renderSkins(){$safe('skinGrid').innerHTML=SKINS.map(s=>{const un=skUnlocked(s),sel=S.skin===s.id;
    const req=reqText(s);
    const lvlP=clamp(S.account.level/(s.lvl||1),0,1);
    const killP=s.kills?clamp(S.account.kills/s.kills,0,1):1;
    const bossP=s.boss?clamp(S.account.bosses/s.boss,0,1):1;
    const prog=Math.min(lvlP,killP,bossP)*100;
    const rq=req?'<div class="sq">'+req+(un?'':'<div class="rp"><i style="width:'+prog+'%"></i></div>')+'</div>':'';
    return '<div class="skcard'+(sel?' sel':'')+(un?'':' locked')+'" data-s="'+s.id+'">'+(sel?'<span class="sbadge">ВЫБРАН</span>':'')+'<img class="skimg" alt="" src="'+skinPrevURL(s)+'"><div class="sn">'+s.name+'</div><div class="su">'+s.uni+'</div>'+(s.perk?'<div class="sk-perk">'+esc(s.perk)+'</div>':'')+rq+'</div>';}).join('');
for(const el of $safe('skinGrid').children)el.onclick=()=>{const s=SMAP[el.dataset.s];
if(!skUnlocked(s)){toast('🔒 Нужно: '+reqText(s));A.play('dry');return;}
S.skin=s.id;save();A.play('up');toast('Персонаж: '+s.name);renderSkins();renderHub();if(window.NET&&NET.active&&typeof NET.updateMyLobbyState==='function')NET.updateMyLobbyState();};}
function lbDiff(d){return DIFFS[d]?d:'normal';}
function lbDate(v){if(!v)return '';const d=new Date(v);return isNaN(d.getTime())?String(v).slice(0,10):d.toLocaleDateString('ru-RU');}
function flagHTML(cc){cc=String(cc||'').toUpperCase();if(!/^[A-Z]{2}$/.test(cc))return '';
const names={RU:'Россия',BY:'Беларусь',KZ:'Казахстан',UA:'Украина',UZ:'Узбекистан',KG:'Кыргызстан',AM:'Армения',AZ:'Азербайджан',GE:'Грузия',PL:'Польша',DE:'Германия',LT:'Литва',LV:'Латвия',EE:'Эстония',US:'США',GB:'Великобритания',FR:'Франция',TR:'Турция',CN:'Китай',JP:'Япония',KR:'Южная Корея',BR:'Бразилия'};
const R=(x,y,w,h,f)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+f+'"/>';
const C=(x,y,r,f)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'"/>';
const L=(x1,y1,x2,y2,s,w)=>'<path d="M'+x1+' '+y1+'L'+x2+' '+y2+'" stroke="'+s+'" stroke-width="'+w+'" stroke-linecap="round"/>';
const H=(...cs)=>cs.map((c,i)=>R(0,i*13/cs.length,18,13/cs.length+.08,c)).join('');
const V=(...cs)=>cs.map((c,i)=>R(i*18/cs.length,0,18/cs.length+.08,13,c)).join('');
const star=(cx,cy,r,f)=>{let d='';for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.46:r;d+=(i?'L':'M')+(cx+Math.cos(a)*q).toFixed(1)+' '+(cy+Math.sin(a)*q).toFixed(1);}return '<path d="'+d+'Z" fill="'+f+'"/>';};
const crescent=(x,y,r,fg,bg)=>C(x,y,r,fg)+C(x+r*.42,y-r*.18,r*.86,bg);
let p='';
if(cc==='RU')p=H('#ffffff','#0039a6','#d52b1e');
else if(cc==='BY')p=H('#e62338','#e62338','#0f9b52')+R(0,0,3.6,13,'#ffffff')+R(4.2,0,1.5,13,'#d9a441');
else if(cc==='KZ')p=R(0,0,18,13,'#00a3e3')+star(9,5.2,3.2,'#f9c92b')+R(0,9.2,18,.75,'#f9c92b')+R(0,10.6,18,.45,'#f9c92b');
else if(cc==='UA')p=H('#0057b7','#ffd700');
else if(cc==='UZ')p=H('#0099b5','#ffffff','#1eb53a')+crescent(3.5,4.3,1.7,'#ffffff','#0099b5')+star(5.8,2.4,.55,'#ffffff')+star(7.2,3.8,.45,'#ffffff')+star(6.3,5.2,.4,'#ffffff');
else if(cc==='KG')p=R(0,0,18,13,'#e42b30')+star(9,6.5,3.9,'#ffdd00')+C(9,6.5,1.1,'#e42b30');
else if(cc==='AM')p=H('#d90012','#0033a0','#f2a800');
else if(cc==='AZ')p=H('#00aae4','#e30a17','#009a49')+crescent(5,6.5,2.4,'#ffffff','#e30a17')+star(7.7,6.5,1.2,'#ffffff');
else if(cc==='GE')p=R(0,0,18,13,'#ffffff')+R(6.8,0,4.4,13,'#e00')+R(0,4.5,18,4,'#e00')+R(3,1.8,1,3,'#e00')+R(2,2.8,3,1,'#e00')+R(14,1.8,1,3,'#e00')+R(13,2.8,3,1,'#e00')+R(3,9.2,1,3,'#e00')+R(2,10.2,3,1,'#e00')+R(14,9.2,1,3,'#e00')+R(13,10.2,3,1,'#e00');
else if(cc==='PL')p=H('#ffffff','#d52b1e');
else if(cc==='DE')p=H('#111111','#dd0000','#ffce00');
else if(cc==='LT')p=H('#ffd200','#009b3e','#c8102e');
else if(cc==='LV')p=H('#9e3039','#ffffff','#9e3039');
else if(cc==='EE')p=H('#4891d9','#111111','#ffffff');
else if(cc==='US'){for(let i=0;i<13;i++)p+=R(0,i,18,1.02,i%2?'#ffffff':'#b22234');p+=R(0,0,7.7,7,'#3c3b6e');for(let r=0;r<4;r++)for(let q=0;q<5;q++)p+=C(1.1+q*1.5,1+r*1.6,.3,'#ffffff');}
else if(cc==='GB')p=R(0,0,18,13,'#012169')+L(0,0,18,13,'#ffffff',3.4)+L(18,0,0,13,'#ffffff',3.4)+L(0,0,18,13,'#c8102e',1.6)+L(18,0,0,13,'#c8102e',1.6)+R(7,0,4,13,'#ffffff')+R(0,4.5,18,4,'#ffffff')+R(8,0,2,13,'#c8102e')+R(0,5.5,18,2,'#c8102e');
else if(cc==='FR')p=V('#002395','#ffffff','#ed2939');
else if(cc==='TR')p=R(0,0,18,13,'#e30a17')+crescent(5,6.5,2.8,'#ffffff','#e30a17')+star(10.5,6.5,2,'#ffffff');
else if(cc==='CN'){p=R(0,0,18,13,'#de2910')+star(4,4.3,2.7,'#ffde00')+star(8.8,2,.85,'#ffde00')+star(10.7,4,.85,'#ffde00')+star(10.7,6.5,.85,'#ffde00')+star(8.8,8.4,.85,'#ffde00');}
else if(cc==='JP')p=R(0,0,18,13,'#ffffff')+C(9,6.5,3.6,'#bc002d');
else if(cc==='KR'){p=R(0,0,18,13,'#ffffff')+C(9,6.5,3.2,'#cd2e3a')+'<path d="M9 3.3A3.2 3.2 0 0 0 9 9.7A2.6 2.6 0 0 1 9 3.3Z" fill="#0047a0"/>'+L(1.6,2,4.4,2,'#111',.9)+L(1.6,3.6,4.4,3.6,'#111',.9)+R(2.6,1.1,.8,3.6,'#111')+L(13.6,10.6,16.4,10.6,'#111',.9)+L(13.6,9,16.4,9,'#111',.9)+R(14.6,8.7,.8,3.6,'#111');}
else if(cc==='BR')p=R(0,0,18,13,'#009c3b')+'<path d="M9 1.2L16.6 6.5L9 11.8L1.4 6.5Z" fill="#ffdf00"/>'+C(9,6.5,2.4,'#002776')+L(6.9,5.8,11.1,5.8,'#ffffff',.7);
return '<span class="lb-flag" title="'+esc(names[cc]||cc)+'">'+(p?'<svg viewBox="0 0 18 13" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">'+p+'</svg>':'<b>'+cc+'</b>')+'</span>';}
function lbAvatar(id,online){return '<div class="lb-ava"><canvas class="lb-cv" width="34" height="34" data-s="'+esc(id||'survivor')+'"></canvas>'+(online?'<span class="on-dot" title="В сети"></span>':'')+'</div>';}
function paintLbAvatars(){for(const c of $safe('lbList').querySelectorAll('canvas.lb-cv'))skinAvatar(c,SMAP[c.dataset.s]||SKINS[0]);}
let lastLbRows=[],lbTapStart=null,lbCountry='',friendRows=[],selectedFriend=null,friendReqId=0,lbAbortCtl=null;
function friendId(f){return String((f&&(f.friend_id||f.id||f.player_id||f.friend_player_id||f.key))||'');}
function friendName(f){return String((f&&(f.name||f.player_name||f.friend_name||f.display_name))||'Игрок');}
function friendSkin(f){return String((f&&(f.skin||f.player_skin))||'survivor');}
function friendCountry(f){return String((f&&(f.country||f.country_code||f.p_country))||'');}
function friendOnline(f){return !!f&&!!(f.is_online||f.online||f.status==='online');}
function friendStats(f){
  let st=(f&&(f.stats||f.p_stats||f.player_stats))||{};
  if(typeof st==='string'){try{st=JSON.parse(st);}catch(e){st={};}}
  if(!st||typeof st!=='object')return {};
  if(!st.byWeapon&&st.by_weapon)st.byWeapon=st.by_weapon;
  if(!st.byEnemy&&st.by_enemy)st.byEnemy=st.by_enemy;
  if(!st.bestScore&&st.best_score)st.bestScore=st.best_score;
  if(!st.bestWave&&st.best_wave)st.bestWave=st.best_wave;
  if(!st.maxCombo&&st.max_combo)st.maxCombo=st.max_combo;
  return st;
}
function friendNum(f,keys){
  const st=friendStats(f);
  for(const k of keys){const v=k&&f?f[k]:undefined;if(v!==undefined&&v!==null)return Number(v)||0;
    const sv=st[k];if(sv!==undefined&&sv!==null)return Number(sv)||0;}
  return 0;
}
function paintFriendAvatars(){for(const c of $safe('friendsList').querySelectorAll('canvas.lb-cv'))skinAvatar(c,SMAP[c.dataset.s]||SKINS[0]);}
function renderMyFriendCode(){const code=(S.friendCodes&&S.friendCodes[S.pid])||'';$safe('myFriendCode').textContent=code||(isRatingBlocked()?'—':'DL-————');}
function friendRowHTML(f,i){
  const on=friendOnline(f),lvl=friendNum(f,['lvl','level'])||1,best=friendNum(f,['best_score','bestScore','score']),wave=friendNum(f,['best_wave','bestWave','wave']);
  return '<div class="friend-row" data-idx="'+i+'">'+lbAvatar(friendSkin(f),on)+flagHTML(friendCountry(f))+
    '<span class="fr-name">'+esc(friendName(f))+'<span class="fr-meta">ур. '+lvl+' · рекорд '+best+' · в.'+wave+'</span></span>'+
    '<span class="friend-status '+(on?'on':'off')+'">'+(on?'🟢 В сети':'⚪ Не в сети')+'</span>'+
    '<button class="btn sm" data-fact="compare">⚔ Сравнить</button><button class="btn sm fr-del" data-fact="remove" title="Удалить друга">×</button></div>';
}
async function renderFriends(){
  renderMyFriendCode();
  if(isRatingBlocked()){$safe('friendsList').innerHTML='<div class="empty">🛠 Режим администратора — друзья недоступны</div>';return;}
  const req=++friendReqId;
  $safe('friendsList').innerHTML='<div class="empty">Загрузка списка друзей…</div>';
  const data=await fetchFriends();
  if(req!==friendReqId)return;
  if(!Array.isArray(data)){$safe('friendsList').innerHTML='<div class="empty">⚠ Не удалось загрузить друзей</div>';return;}
  friendRows=data;
  if(!data.length){$safe('friendsList').innerHTML='<div class="empty">Друзей пока нет. Отправь кому-нибудь свой код или ссылку.</div>';
    if(selectedFriend){selectedFriend=null;$safe('friendCompareBox').style.display='none';}return;}
  $safe('friendsList').innerHTML=data.map(friendRowHTML).join('');
  paintFriendAvatars();
  if(selectedFriend){const still=friendRows.find(f=>friendId(f)===friendId(selectedFriend));
    if(still){selectedFriend=still;renderFriendCompare();}else{selectedFriend=null;$safe('friendCompareBox').style.display='none';}}
}
function cmpBars(el,myData,frData){
  const keys=new Set(Object.keys(myData||{}).concat(Object.keys(frData||{})));
  const rows=Array.from(keys).map(k=>[k,Number((myData||{})[k])||0,Number((frData||{})[k])||0]).filter(x=>x[1]>0||x[2]>0)
    .sort((x,y)=>Math.max(y[1],y[2])-Math.max(x[1],x[2]));
  if(!rows.length){el.innerHTML='<div class="empty" style="padding:8px 0">Пока пусто</div>';return;}
  const max=Math.max(1,rows.reduce((m,x)=>Math.max(m,x[1],x[2]),0));
  el.innerHTML=rows.map(x=>'<div class="cmpbar"><span class="bl">'+esc(x[0])+'</span><span class="bt">'+
    '<span class="cf-my" style="width:'+(x[1]/max*100).toFixed(1)+'%"></span>'+
    '<span class="cf-fr" style="width:'+(x[2]/max*100).toFixed(1)+'%"></span></span>'+
    '<span class="bv"><span class="vmy">'+x[1]+'</span><span class="vfr">'+x[2]+'</span></span></div>').join('');
}
function renderFriendCompare(){
  if(!selectedFriend)return;
  const a=S.account,fs=friendStats(selectedFriend),name=friendName(selectedFriend);
  const acc=m=>(m.shots||0)>0?Math.min(100,(m.hits||0)/m.shots*100).toFixed(1)+'%':'—';
  const myAcc=acc(a),frAcc=acc({shots:friendNum(selectedFriend,['shots']),hits:friendNum(selectedFriend,['hits'])});
  $safe('cmpTitle').textContent='Ты vs '+name;
  $safe('cmpLegend').innerHTML='<span class="me"><i></i>Ты · '+esc(profName())+'</span><span class="fr"><i></i>'+esc(name)+'</span>';
  const cell=(label,mv,fv)=>'<div class="cmp-cell"><div class="l">'+label+'</div><div class="v"><span class="vmy">'+esc(mv)+'</span><span class="vfr">'+esc(fv)+'</span></div></div>';
  const cells=[
    ['Рекорд',a.bestScore||0,friendNum(selectedFriend,['best_score','bestScore','score'])],
    ['Лучшая волна',a.bestWave||0,friendNum(selectedFriend,['best_wave','bestWave','wave'])],
    ['Убийств',a.kills||0,friendNum(selectedFriend,['kills'])],
    ['Боссов',a.bosses||0,friendNum(selectedFriend,['bosses'])],
    ['Точность',myAcc,frAcc],
    ['Макс. серия',a.maxCombo||0,friendNum(selectedFriend,['max_combo','maxCombo'])],
    ['Время в игре',fmtTime(a.totalTime||0),fmtTime(friendNum(selectedFriend,['total_time','totalTime']))]
  ];
  $safe('cmpGrid').innerHTML=cells.map(x=>cell(x[0],x[1],x[2])).join('');
  cmpBars($safe('cmpWeaponBars'),a.byWeapon||{},fs.byWeapon||{});
  cmpBars($safe('cmpEnemyBars'),a.byEnemy||{},fs.byEnemy||{});
  $safe('friendCompareBox').style.display='block';
}
async function addFriendFlow(code){
  code=String(code||'').trim().toUpperCase();
  if(!code){toast('Введите код друга');A.play('dry');return false;}
  if(!/^DL-[A-Z0-9]{6}$/.test(code)){toast('Код друга: DL-XXXXXX');A.play('dry');return false;}
  const res=await addFriendByCode(code);
  if(!res){toast('Не удалось добавить друга',2.4);A.play('dry');return false;}
  toast('🤝 Друг добавлен: '+res.name,3);A.play('up');
  await renderFriends();
  return true;
}
async function handleFriendInvite(){
  let code='';
  try{code=new URLSearchParams(location.search).get('friend')||'';}catch(e){}
  if(!code)return;
  // SEC: deep-link не должен молча добавлять друга — только после явного подтверждения (default deny)
  if(/^DL-[A-Z0-9]{6}$/i.test(String(code).trim())&&window.confirm('Добавить друга по приглашению '+code+'?'))await addFriendFlow(code);
  try{const u=new URL(location.href);u.searchParams.delete('friend');history.replaceState(null,'',u.pathname+u.search+u.hash);}
  catch(e){try{history.replaceState(null,'',location.pathname+location.hash);}catch(_){}}
}
const LB_COUNTRIES=[['BY','Беларусь'],['RU','Россия'],['KZ','Казахстан'],['UA','Украина'],['UZ','Узбекистан'],['KG','Кыргызстан'],['AM','Армения'],['AZ','Азербайджан'],['GE','Грузия'],['PL','Польша'],['DE','Германия'],['LT','Литва'],['LV','Латвия'],['EE','Эстония'],['US','США'],['GB','Великобритания'],['FR','Франция'],['TR','Турция'],['CN','Китай'],['JP','Япония'],['KR','Южная Корея'],['BR','Бразилия']];
function countryName(code){const row=LB_COUNTRIES.find(x=>x[0]===String(code||'').toUpperCase());return row?row[1]:String(code||'—');}
function countryFlag(code){const cc=String(code||'').toUpperCase();return /^[A-Z]{2}$/.test(cc)?String.fromCodePoint(...[...cc].map(c=>127397+c.charCodeAt(0))):'🏳️';}
function syncCountrySelect(){const sel=$safe('countrySelect');if(!sel)return;
if(!lbCountry)lbCountry=getCountryCode()||'BY';
if(!LB_COUNTRIES.some(x=>x[0]===lbCountry))lbCountry='BY';
sel.innerHTML=LB_COUNTRIES.map(x=>'<option value="'+x[0]+'">'+x[0]+' — '+x[1]+'</option>').join('');sel.value=lbCountry;}
function closeLbDetail(){$safe('lbDetailModal').classList.remove('show');lbTapStart=null;}
function openLbDetail(r){
  if(!r)return;
  const sk=SMAP[r.skin]||SKINS[0],dc=DIFFS[r.diff]?r.diff:'normal',raid=dc==='raid';
  const glow=(String(sk.glow||'#8dff3a').replace(/[^#0-9a-fA-F]/g,'')||'#8dff3a');
  const tm=Number(r.time)||0;
  const cells=[
    [raid?'Этаж':'Волна',esc(r.wave)],
    ['Убийства',esc(r.kills||0)],
    ['Уровень',esc(r.lvl||1)],
    ['Персонаж',esc(sk.name)],
    ['Дата забега',esc(lbDate(r.date))]
  ];
  if(tm>0)cells.push(['⏱ Время','<span class="cy">'+esc(fmtTime(tm))+'</span>']);
  const gear=(Array.isArray(r.loadout)?r.loadout:[]).map(id=>WMAP[id]).filter(Boolean).slice(0,3);
  let gearHTML='';
  if(gear.length){
    const cards=[];
    for(let i=0;i<3;i++){const w=gear[i];cards.push(w?'<div class="lbd-w"><img src="'+weaponIconURL(w)+'" alt=""><span>'+esc(w.name)+'</span></div>':'<div class="lbd-w"><span>—</span></div>');}
    gearHTML='<div class="sect" style="margin:12px 0 6px;text-align:center">Снаряжение забега</div><div class="lbd-gear">'+cards.join('')+'</div>';
  }
  $safe('lbDetailBody').innerHTML='<div class="lbd-head">'+
    '<div class="lbd-portrait" style="--lbd-glow:'+glow+'"><canvas width="96" height="96"></canvas></div>'+
    '<div class="lbd-title"><span class="lbd-rank">#'+esc(r.rank)+'</span>'+
      '<div class="lbd-name">'+esc(r.name||'Игрок')+(r.isMe?' <small>· ты</small>':'')+'</div>'+
      '<div class="lbd-badges">'+flagHTML(r.country)+(r.isOnline?'<span class="lbd-on on">🟢 В сети</span>':'<span class="lbd-on off">⚪ Не в сети</span>')+'<span class="dc '+dc+'">'+DIFFS[dc].label+'</span></div>'+
    '</div></div>'+
    '<div class="lbd-score">'+esc(r.score)+'</div>'+
    '<div class="lbd-sub">'+(r.isMe?'Ваш рекорд':'Рекорд игрока')+(r.bosses===null?'':' · боссов '+esc(r.bosses||0))+'</div>'+
    '<div class="lbd-grid">'+cells.map(c=>'<div class="cell"><div class="l">'+c[0]+'</div><div class="v">'+c[1]+'</div></div>').join('')+'</div>'+gearHTML;
  const cnv=$safe('lbDetailBody').querySelector('canvas');if(cnv)skinPrev(cnv,sk);
  $safe('lbDetailModal').classList.add('show');
}
function renderLocalList(){
const recs=S.records.filter(r=>lbF==='all'||r.diff===lbF).slice().sort((a,b)=>b.score-a.score||b.time-a.time).slice(0,50);
lastLbRows=recs.map((r,i)=>({rank:i+1,name:r.name||'Игрок',skin:r.skin||'survivor',country:r.country||'',isOnline:r.pid===S.pid,isMe:r.pid===S.pid,diff:lbDiff(r.diff),score:r.score||0,wave:r.wave||1,kills:r.kills||0,lvl:r.lvl||1,date:r.date||'',time:r.time||0,bosses:r.bosses||0,loadout:Array.isArray(r.loadout)?r.loadout:[]}));
    $safe('lbList').innerHTML=lastLbRows.length?lastLbRows.map((v,i)=>{const dc=v.diff,me=v.isMe,sk=(SMAP[v.skin]||SKINS[0]).name;
const meta='ур. '+esc(v.lvl||1)+' · '+esc(sk)+' · '+esc(v.kills||0)+' уб.'+(dc==='raid'&&v.time>0?' · ⏱ '+fmtTime(v.time):'');
return '<div class="recrow r'+(i+1)+(me?' me':'')+'" data-idx="'+i+'"><span class="rk">'+(i+1)+'</span>'+lbAvatar(v.skin,v.isOnline)+flagHTML(v.country)+'<span class="nm"'+(me?' style="color:var(--acid)"':'')+'>'+esc(v.name)+'</span><span class="mt">'+meta+'</span><span class="dc '+dc+'">'+DIFFS[dc].label+'</span><span class="sc">'+v.score+'</span><span class="wv">'+(dc==='raid'?'Этаж ':'Волна ')+v.wave+'</span><span class="dt">'+esc(lbDate(v.date))+'</span></div>';}).join(''):'<div class="empty">Пока нет рекордов. Сыграй забег!</div>';
paintLbAvatars();return;}
function friendLbRows(data){
  return (data||[]).map(f=>{
    const score=friendNum(f,['best_score','bestScore','score']);
    const wave=friendNum(f,['best_wave','bestWave','wave']);
    const time=friendNum(f,['best_time','bestTime','run_time','time']);
    const diff=f.difficulty||f.diff||lbF;
    return {player_name:friendName(f),skin:friendSkin(f),country:friendCountry(f),is_online:friendOnline(f),is_me:!!(f.is_me||friendId(f)===currentPlayerKey()),difficulty:diff,diff:diff,score:score,wave:wave||1,kills:friendNum(f,['kills']),lvl:friendNum(f,['lvl','level'])||1,created_at:f.created_at||f.date||'',run_time:time,bosses:friendNum(f,['bosses']),loadout:Array.isArray(f.loadout)?f.loadout:[]};
  }).sort((a,b)=>b.score-a.score||b.wave-a.wave);
}
function renderOnlineList(rows,emptyMsg){
  lastLbRows=rows.map((r,i)=>({rank:i+1,name:r.player_name||'Игрок',skin:r.skin||'survivor',country:r.country||r.country_code||r.p_country||'',isOnline:Boolean(r.is_me||r.is_online),isMe:Boolean(r.is_me),diff:lbDiff(r.difficulty),score:r.score||0,wave:r.wave||1,kills:r.kills||0,lvl:r.lvl||1,date:r.created_at||'',time:Number(r.run_time??r.time??0)||null,bosses:r.bosses??r.p_bosses??null,loadout:Array.isArray(r.loadout)?r.loadout:[]}));
  if(!rows.length){$safe('lbList').innerHTML='<div class="empty">'+(emptyMsg||'Онлайн-топ пока пуст в этой лиге')+'</div>';return;}
 $safe('lbList').innerHTML=lastLbRows.map((v,i)=>{const dc=v.diff,me=v.isMe,sk=(SMAP[v.skin]||SKINS[0]).name,on=v.isOnline;
     const meta='ур. '+esc(v.lvl||1)+' · '+esc(sk)+' · '+esc(v.kills||0)+' уб.'+(dc==='raid'&&v.time>0?' · ⏱ '+fmtTime(v.time):'');
     return '<div class="recrow r'+(i+1)+(me?' me':'')+'" data-idx="'+i+'"><span class="rk">'+(i+1)+'</span>'+lbAvatar(v.skin,on)+flagHTML(v.country)+'<span class="nm"'+(me?' style="color:var(--acid)"':'')+'>'+esc(v.name)+(me?' <small style="color:var(--acid)">· ты</small>':'')+'</span><span class="mt">'+meta+'</span><span class="dc '+dc+'">'+DIFFS[dc].label+'</span><span class="sc">'+v.score+'</span><span class="wv">'+(dc==='raid'?'Этаж ':'Волна ')+v.wave+'</span><span class="dt">'+esc(lbDate(v.date))+'</span></div>';}).join('');
paintLbAvatars();}



async function renderLeaders(){
pingOnline();
const sel=$safe('profSelect');
sel.innerHTML=S.profiles.map(p=>'<option value="'+p.id+'"'+(p.id===S.pid?' selected':'')+'>'+esc(p.name)+'</option>').join('');
$safe('btnDelProf').disabled=S.profiles.length<=1;if($safe('btnDelProf').disabled){delProfArm=false;$safe('btnDelProf').textContent='🗑';}
$safe('countryRow').style.display=leadersSource==='country'?'flex':'none';
if(leadersSource==='country')syncCountrySelect();
for(const b of $safe('lbSource').children)b.classList.toggle('on',b.dataset.src===leadersSource);
updatePending();
const reqId=++lbReqId,countryMode=leadersSource==='country';
// SEC: отменяем предыдущий запрос рейтинга, чтобы старый ответ не перезаписал новый UI
if(lbAbortCtl)lbAbortCtl.abort();
lbAbortCtl=typeof AbortController!=='undefined'?new AbortController():null;
const lbSignal=lbAbortCtl?lbAbortCtl.signal:undefined;
  if(leadersSource==='online'||countryMode){
    const status=countryMode?flagHTML(lbCountry)+' Онлайн · топ страны: '+countryName(lbCountry):'🌐 Онлайн · мировой рейтинг';
    $safe('lbDesc').textContent=countryMode?('Рекорды игроков страны '+countryName(lbCountry)+'. Выберите другой регион, чтобы сравнить результаты.'):'Глобальный топ игроков Deadlands 2.0. Первый забег синхронизируется с сервером.';
    $safe('leagueStats').innerHTML='<span class="league">Топ-50 · Рекорд: <b>'+S.account.bestScore+'</b> · '+fmtTime(S.account.bestTime)+'</span>';
    $safe('lbStatus').textContent=countryMode?('⏳ Загрузка топа страны: '+countryName(lbCountry)+'...'):'⏳ Загрузка глобального рейтинга...';
    $safe('lbList').innerHTML='<div class="empty">Загрузка…</div>';
    try{
      const data=await fetchOnlineLeaderboard(lbF,countryMode?lbCountry:'',lbSignal);
      if(reqId!==lbReqId)return;
      if(Array.isArray(data)){
        renderOnlineList(data,countryMode?'В этой стране пока нет рекордов. Станьте первым!':undefined);$safe('lbStatus').innerHTML=status;
      }else if(netDenied){renderLocalList();$safe('lbStatus').textContent='⚠ Сервер отклонил запрос (403) · показан локальный топ';}
      else{renderLocalList();$safe('lbStatus').textContent='⚠ Не удалось загрузить рейтинг · показан локальный топ';}
    }catch(e){renderLocalList();$safe('lbStatus').textContent='⚠ Ошибка сети, показан локальный топ';return;}
  }else if(leadersSource==='friends'){
    $safe('lbDesc').textContent='Рекорды среди ваших друзей. Нажмите на строку, чтобы открыть статистику забега.';
    $safe('leagueStats').innerHTML='<span class="league">Друзья · Рекорд: <b>'+S.account.bestScore+'</b> · '+fmtTime(S.account.bestTime)+'</span>';
    $safe('lbStatus').textContent='⏳ Загрузка рейтинга друзей...';
    $safe('lbList').innerHTML='<div class="empty">Загрузка…</div>';
    try{
      const data=await fetchFriendsLeaderboard(lbF,lbSignal);
      if(reqId!==lbReqId)return;
      if(Array.isArray(data)){renderOnlineList(friendLbRows(data),'Нет рекордов друзей в этой лиге');$safe('lbStatus').textContent='👥 Рейтинг друзей';}
      else{$safe('lbList').innerHTML='<div class="empty">⚠ Не удалось загрузить рейтинг друзей</div>';$safe('lbStatus').textContent='⚠ Рейтинг друзей недоступен';}
    }catch(e){$safe('lbList').innerHTML='<div class="empty">⚠ Ошибка сети, рейтинг друзей недоступен</div>';$safe('lbStatus').textContent='⚠ Ошибка сети';return;}
  }else{
    $safe('lbDesc').textContent='Локальная таблица рекордов на этом устройстве.';
    $safe('leagueStats').innerHTML='<span class="league">Рекорд: <b>'+S.account.bestScore+'</b> · '+fmtTime(S.account.bestTime)+'</span>';
    $safe('lbStatus').textContent='💾 Локальное хранилище';
    renderLocalList();}
}
let bestiarySub='summary',bestiaryArm=0,bestiaryTimer=null;
const BESTIARY_VARIANTS={walker:[null,'pipe','gun'],runner:[null,'pipe','gun'],hound:[null,'bomb'],brute:[null,'riot'],cryo:[null,'shard'],thrower:[null,'holding']},
BESTIARY_VARIANT_LABELS={walker:['Без оружия','Ржавая труба','Пистолет'],runner:['Без оружия','Ржавая труба','Пистолет'],hound:['Обычная','С бомбой'],brute:['Обычный','В броне с дубиной'],cryo:['Обычный','С ледяным копьём'],thrower:['Пустые руки','С зомби в руках']},
BESTIARY_ENEMY_THRESHOLDS=[5,25,50],BESTIARY_BOSS_THRESHOLDS=[2,5];
function stopBestiaryTimer(){if(bestiaryTimer){clearInterval(bestiaryTimer);bestiaryTimer=null;}}
function bestiaryVariant(id){const list=BESTIARY_VARIANTS[id];if(!list)return{arm:null,label:''};const i=bestiaryArm%list.length;return{arm:list[i],label:BESTIARY_VARIANT_LABELS[id][i]};}
function updateBestiaryArms(){for(const cnv of document.querySelectorAll('#bestEnemiesGrid canvas[data-id]')){const id=cnv.dataset.id,v=bestiaryVariant(id);cnv.dataset.arm=v.arm||'';bestiaryPortrait(cnv,'enemy',id,v.arm);
  const variant=cnv.parentElement.querySelector('.bvariant');if(variant)variant.textContent=v.label;}}
function startBestiaryTimer(){stopBestiaryTimer();bestiaryTimer=setInterval(()=>{if(menuTab!=='stats'||bestiarySub!=='bestiary'){stopBestiaryTimer();return;}bestiaryArm=(bestiaryArm+1)%3;updateBestiaryArms();},6000);}
function syncStatsSub(){for(const b of $safe('statsSubSeg').querySelectorAll('button'))b.classList.toggle('on',b.dataset.sub===bestiarySub);
  $safe('statsSummaryView').style.display=bestiarySub==='summary'?'':'none';
  $safe('statsBestiaryView').style.display=bestiarySub==='bestiary'?'':'none';}
function bestiarySkills(info,kills,isBoss,force){const need=isBoss?BESTIARY_BOSS_THRESHOLDS:BESTIARY_ENEMY_THRESHOLDS;
  return info.map((s,i)=>{const n=need[i]||need[need.length-1],open=force||kills>=n,pct=clamp(kills/n*100,0,100).toFixed(1);
    return '<div class="bskill '+(open?'open':'locked')+'"><span class="bi">'+(open?'✓':'🔒')+'</span><span class="bt"><span>'+(open?esc(s):'Откроется на '+n+' уб. ('+kills+' / '+n+')')+'</span>'+(open?'':'<span class="bp"><i style="width:'+pct+'%"></i></span>')+'</span></div>';}).join('');}
function bestiaryCard(id,name,stats,info,kills,kind,wave,arm,armLabel,force){const unknown=!kills&&!force;
  const title=unknown?(kind==='boss'?'❓ Неизвестный босс · волна '+wave:'❓ Неизвестный враг'):name;
  const avatar=unknown?'<div class="bcard-ava silhouette">❓</div>':'<canvas class="bcard-ava" width="68" height="68" data-best="'+kind+'" data-id="'+esc(id)+'" data-arm="'+esc(arm||'')+'"></canvas>';
  const sub=unknown?(kind==='boss'?'Пока не побеждён':'Пока не встречен'):(force?'🛠 Все способности открыты':'Убито: '+kills+(wave?' · волна '+wave:''));
  return '<div class="bcard'+(unknown?' unknown':'')+'"><div class="bhead">'+avatar+'<div class="bmeta"><div class="bn">'+esc(title)+'</div><div class="bcard-kill">'+esc(sub)+'</div>'+(unknown||!armLabel?'':'<div class="bvariant">'+esc(armLabel)+'</div>')+'</div></div>'+
    (unknown?'':'<div class="bcard-stats">'+stats.map(x=>'<div class="bstat"><span>'+esc(x[0])+'</span><b>'+esc(x[1])+'</b></div>').join('')+'</div><div class="bcard-skills">'+bestiarySkills(info,kills,kind==='boss',force)+'</div>')+'</div>';}
function renderBestiary(){const a=S.account,admin=isAdmin(),enemyIds=Object.keys(ET),enemyKills=enemyIds.map(id=>a.byEnemy[ET[id].name]||0),bossKills=BOSSES.map(b=>a.byEnemy[b.name]||0),sections=$safe('statsBestiaryView').querySelectorAll('.sect');
  if(sections[0])sections[0].textContent='Обычные враги · '+enemyKills.filter(n=>admin||n>0).length+' / '+enemyIds.length;
  if(sections[1])sections[1].textContent='Боссы · '+bossKills.filter(n=>admin||n>0).length+' / '+BOSSES.length;
  $safe('bestEnemiesGrid').innerHTML=enemyIds.map((id,idx)=>{const t=ET[id],kills=enemyKills[idx],v=bestiaryVariant(id);
    return bestiaryCard(id,t.name,[['HP',t.hp],['Скорость',t.spd],['Урон',t.dmg],['Очки',t.score]],BESTIARY_INFO[id]||[],kills,'enemy',0,v.arm,v.label,admin);}).join('');
  $safe('bestBossesGrid').innerHTML=BOSSES.map((b,idx)=>{const wave=(idx+1)*5,kills=bossKills[idx];
    return bestiaryCard(b.id,b.name,[['HP',b.hp],['Скорость',b.spd],['Урон',26],['Очки',400+120*idx]],BESTIARY_INFO[b.id]||[],kills,'boss',wave,null,'',admin);}).join('');
  for(const cnv of document.querySelectorAll('#statsBestiaryView canvas[data-best]'))bestiaryPortrait(cnv,cnv.dataset.best,cnv.dataset.id,cnv.dataset.arm||null);}
function renderStats(){const a=S.account,acc=a.shots>0?Math.min(100,a.hits/a.shots*100).toFixed(1)+'%':'—';
  syncStatsSub();
  if(bestiarySub==='bestiary'){renderBestiary();startBestiaryTimer();return;}
  stopBestiaryTimer();
  const avgScore=a.games>0?Math.round(S.records.reduce((s,r)=>s+(Number(r.score)||0),0)/Math.max(1,S.records.length)):0;
  const cells=[['Забегов',a.games,''],['Убийств',a.kills,''],['Рекорд',a.bestScore,'acid'],['Лучшая волна',a.bestWave,'acid'],['Макс. серия',a.maxCombo,'blood'],['Боссов',a.bosses,'gold'],['Время в игре',fmtTime(a.totalTime),''],['Точность',acc,''],['Средний счёт',avgScore,''],['Уровень',a.level,'acid']];
$safe('statGrid').innerHTML=cells.map(x=>'<div class="cell"><div class="l">'+x[0]+'</div><div class="v '+x[2]+'">'+x[1]+'</div></div>').join('');
$safe('achGrid').innerHTML=ACH.map(x=>{if (x.secret && !a.ach[x.id]) return '';
  const got=!!a.ach[x.id];
  let desc=x.d;
  if(!got&&x.id==='all_weapons'){const n=WEAPONS.filter(w=>((a.byWeapon||{})[w.name]||0)>0).length;desc+=' ('+n+' / '+WEAPONS.length+')';}
  if(!got&&x.id==='all_skins'){const n=SKINS.filter(s=>((a.skinsPlayed||{})[s.id]||0)>0).length;desc+=' ('+n+' / '+SKINS.length+')';}
  return '<div class="ach'+(got?' got':'')+(x.secret?' secret':'')+'"><span class="ai">'+x.i+'</span><div><div class="an">'+esc(x.n)+'</div><div class="ad">'+esc(desc)+'</div></div></div>';}).join('');
const bars=(el,data,cols)=>{const rows=Object.entries(data).filter(x=>x[1]>0);
if(!rows.length){el.innerHTML='<div class="empty" style="padding:8px 0">Пока пусто</div>';return;}
const en=rows.map(x=>x[1]);
const max = Math.max(...en.map(x => x)) || 1;
const total = en.reduce((s, x) => s + x, 0) || 1;
const pal=['#8dff3a','#ffb020','#3fd6ff','#b06bff','#ff4fa0','#46e08a'];
el.innerHTML=rows.sort((x,y)=>y[1]-x[1]).map((row,i)=>{const x=row[1],c=cols[row[0]]||pal[i%6];
return `<div class="hbar"><span class="bl">${esc(row[0])}</span><span class="bt"><span class="bf" style="width: ${(x / max * 100).toFixed(1)}%;background:${c};color:${c}"></span></span><span class="bv" style="color:${c}">${x} <small style="opacity:.7">(${Math.round(x / total * 100)}%)</small></span></div>`;}).join('');};
  const wc={};WEAPONS.forEach(w=>wc[w.name]=w.col);
Object.assign(wc,{
'ПМ «Страж»':'#ffd23f','ПП «Вихрь»':'#ffe08a','Дробовик «Кабан»':'#ff9a3c','АК «Тайга»':'#ffc04d',
'М4 «Фантом»':'#bfe3ff','Арбалет «Оса»':'#d7ccc8','Пулемёт «Шквал»':'#ffcf6b','СВД «Гюрза»':'#9be7ff',
'РПГ «Молот»':'#ff5d40','Дискомёт «Циркулярка»':'#d9e8f0','Огнемёт «Дракон»':'#ff9a3c',
'Кислотный распылитель «Гидра»':'#a8d84f','Гранатомёт «Улей»':'#ff9f1c','Рельса «Гаусс»':'#3fd6ff',
'Гарпун «Кракен»':'#7fe3ff','Плазма «Квазар»':'#b06bff','Револьвер «Десперадо»':'#ffd23f',
'Тесла «Гроза»':'#ffe066','Криоган «Мороз»':'#9be7ff','Плазменный бумеранг «Буря»':'#d18bff',
'Луч «Гелиос»':'#ffd166','Гравипушка «Сингуляр»':'#ff4fa0','Печь':'#ff6b9d',
'Аннигилятор «Нова»':'#ffffff','Коллапсар «Чёрная дыра»':'#7d5cff','Бита «Гвоздодёр»':'#d7a75c',
'Мачете «Хищник»':'#dfe8ec','Кирка «Рудокоп»':'#c7ced1','Топор «Лесоруб»':'#d7dde0',
'Бензопила «Мясник»':'#ff6a2a','Катана «Клинок»':'#9be7ff','Кувалда «Молот»':'#ffb020',
'Силовой щит «Эгида»':'#5ce1e6','Лазерный меч «Солярис»':'#3fd6ff','Гранаты РГД':'#8dff3a','Коктейль Молотова':'#ff6a2a',
'Крио-граната':'#9be7ff','Кислотная граната':'#a8d84f','Мина «Клеймор»':'#ff7b00',
'Кассетная граната «Салют»':'#ffc300','Приманка «Голограмма»':'#5ce1e6','Орбитальный удар «Зенит»':'#3fd6ff','Судный день':'#a8ff3a',
'Дрон':'#3fd6ff','Огонь':'#ff9a3c','Кислота':'#a8d84f','Шип':'#8dff3a',
'Кровотечение':'#ff5d5d','Отражение':'#9be7ff','Баррель':'#ff9a3c','Контакт':'#b8f04a'});
bars($safe('wBars'),a.byWeapon,wc);
const ec={'Ходок':'#7dcea0','Бегун':'#e0d356','Громила':'#ff5d5d','Плевун':'#b06bff','Гнилец':'#a8d84f','Криомант':'#3fd6ff','Подрывник':'#ff6a2a','Гончая':'#c97a3d','Швырятель':'#8b6f4e'};
const normalNames=new Set(Object.keys(ET).map(k=>ET[k].name)),normalKills={};
for(const [name,n] of Object.entries(a.byEnemy))if(normalNames.has(name))normalKills[name]=n;
bars($safe('eBars'),normalKills,ec);
const bossCounts=BOSSES.map(b=>a.byEnemy[b.name]||0),maxBossKills=Math.max(1,...bossCounts),totalBossKills=bossCounts.reduce((s,n)=>s+n,0)||1;
$safe('bBars').innerHTML=bossCounts.some(n=>n>0)?BOSSES.map((b,idx)=>{const cnt=bossCounts[idx];
if(cnt<=0)return '';
return `<div class="hbar"><span class="bl">${esc(b.name)}</span><span class="bt"><span class="bf" style="width: ${(cnt/maxBossKills*100).toFixed(1)}%;background:${b.col};color:${b.col}"></span></span><span class="bv" style="color:${b.col}">${cnt} <small style="opacity:.7">(${Math.round(cnt/totalBossKills*100)}%)</small></span></div>`;
}).join(''):'<div class="empty" style="padding:8px 0">Пока пусто</div>';}
function syncSettings(){$safe('tglSound').checked=S.settings.sound;
$safe('volRange').value=Math.round(S.settings.volume*100);$safe('volVal').textContent=Math.round(S.settings.volume*100)+'%';
$safe('tglShake').checked=S.settings.shake;$safe('tglDmg').checked=S.settings.dmg;$safe('tglVib').checked=S.settings.vibrate;
for(const b of $safe('qualSeg').querySelectorAll('button'))b.classList.toggle('on',b.dataset.q===S.settings.quality);
for(const b of $safe('spdSeg').querySelectorAll('button'))b.classList.toggle('on',+b.dataset.s===S.settings.speed);
for(const b of $safe('diffSeg2').querySelectorAll('button'))b.classList.toggle('on',b.dataset.d===S.settings.difficulty);}
function soundBtn(){$safe('btnSound').classList.toggle('muted',!S.settings.sound);$safe('btnSound').classList.toggle('off',!S.settings.sound);}
const ADMIN_TIME={dawn:206.4,day:16.8,dusk:76.8,night:144};
function syncAdminUI(){const on=isAdmin();
  $safe('btnAdmin').style.display=on?'flex':'none';$safe('btnAdmin').classList.toggle('on',on);
  $safe('admGod').checked=!!(on&&adminState.god);$safe('admFreeze').checked=!!(on&&adminState.freezeEnemies);
  const t=(wTime/240+.18)%1,timeKey=t<.08?'dawn':t<.42?'day':t<.58?'dusk':'night';
  for(const b of $safe('admTimeSeg').querySelectorAll('button'))b.classList.toggle('on',b.dataset.t===timeKey);
  for(const b of $safe('admZoomSeg').querySelectorAll('button'))b.classList.toggle('on',Math.abs((+b.dataset.z)-adminState.zoomMul)<.001);
  if(!on){$safe('adminPassModal').classList.remove('show');$safe('adminPanel').classList.remove('show');}}
function adminNeedRun(){if(!hasRun||!run||!player){toast('Нужен активный забег');A.play('dry');return false;}return true;}
function adminRefreshViews(){renderHub();if(menuTab==='arsenal')renderArsenal();if(menuTab==='skins')renderSkins();if(menuTab==='stats')renderStats();if(menuTab==='leaders')renderLeaders();if(menuTab==='friends')renderFriends();}
function closeProfileOverlays(){
  for(const id of ['adminPanel','adminPassModal','safeModal','creatorLetterModal','touchEditor','lbDetailModal']){const el=$(id);if(el)el.classList.remove('show');}
  document.body.classList.remove('editing-touch');
  if(typeof rebinding!=='undefined')rebinding=null;
  if(typeof teDraft!=='undefined'){teDraft=null;teTouched=null;teDrag=null;}
  if(typeof lbTapStart!=='undefined')lbTapStart=null;}
function onProfileChanged(){
  closeProfileOverlays();
  keys.clear();mStick=null;aStick=null;mouse.down=false;firePressed=false;beamOn=false;
  if(player)player.beam=null;
  slowT=0;tScale=1;
  if(!isAdmin()){S.adminAuth=false;resetAdminState();}
  setAdminSession(isAdmin());
  bindActiveProfileData();save();
  resize();
  hasRun=false;const resumed=loadRun();
  if(!resumed){initDemo();buildSlots();}else if(player)spawnFxPlayer();
  syncAdminUI();renderHub();renderLeaders();renderStats();if(menuTab==='friends')renderFriends();
  return resumed;}
function closeAdminPass(restore){
  $safe('adminPassModal').classList.remove('show');
  if(!restore||!adminPassPrevPid)return;
  const oldKey=currentPlayerKey(),pid=adminPassPrevPid;adminPassPrevPid=null;
  S.pid=pid;S.adminAuth=false;setAdminSession(false);resetAdminState();setOffline(oldKey);pingOnline();syncFriendProfile();
  onProfileChanged();toast('Профиль переключён',1.5);}
function openAdminPass(prevPid){adminPassPrevPid=prevPid||null;$safe('adminPassModal').classList.add('show');$safe('adminPassInput').value='';setTimeout(()=>$safe('adminPassInput').focus(),50);A.play('click');}
function activateAdmin(){if($safe('adminPassInput').value.trim()!==SECRETS.adminPass){A.play('dry');toast('Неверный пароль');return;}
  let p=S.profiles.find(p=>isAdminName(p.name));const oldKey=currentPlayerKey();setOffline(oldKey);
  if(!p){p={id:uid(),name:'admin'};S.profiles.push(p);}
  S.pid=p.id;S.adminAuth=true;setAdminSession(true);resetAdminState();adminPassPrevPid=null;$safe('newProfName').value='';
  onProfileChanged();pingOnline();syncFriendProfile();A.play('up');toast('🛠 Режим администратора активирован',3);}
$safe('btnAdmin').onclick=()=>{if(!isAdmin())return;A.play('click');$safe('adminPanel').classList.toggle('show');syncAdminUI();};
$safe('btnAdminPanelClose').onclick=()=>{A.play('click');$safe('adminPanel').classList.remove('show');};
$safe('adminPanel').addEventListener('click',e=>{if(e.target===$safe('adminPanel'))$safe('adminPanel').classList.remove('show');});
$safe('btnAdminPassCancel').onclick=()=>{A.play('click');closeAdminPass(true);};
$safe('adminPassModal').addEventListener('click',e=>{if(e.target===$safe('adminPassModal'))closeAdminPass(true);});
$safe('btnAdminPassOk').onclick=activateAdmin;
$safe('adminPassInput').addEventListener('keydown',e=>{if(e.key==='Enter')activateAdmin();else if(e.key==='Escape')closeAdminPass(true);});
$safe('admGod').onchange=e=>{adminState.god=e.target.checked;A.play('click');toast(adminState.god?'💗 Бессмертие включено':'💗 Бессмертие выключено',1.5);};
$safe('admFreeze').onchange=e=>{adminState.freezeEnemies=e.target.checked;A.play('click');toast(adminState.freezeEnemies?'🧊 Враги заморожены':'🧊 Враги снова двигаются',1.5);};
$safe('admHealAmmo').onclick=()=>{if(!adminNeedRun())return;player.hp=player.maxhp;player.bleed=0;
  const lw=loadoutW();for(let i=0;i<ws.length;i++){const w=lw[i],s=ws[i];s.ammo=w.kind==='beam'?100:magSize(w);if(s.res!==null)s.res=maxAmmoRes(w);s.rel=0;s.cd=0;}
  syncHUD();A.play('heal');toast('💊 HP и патроны восстановлены');};
$safe('admResetCd').onclick=()=>{if(!adminNeedRun())return;player.dashCd=0;swapCd=0;player.beam=null;beamOn=false;for(const s of ws)s.rel=0;syncHUD();A.play('swap');toast('⚡ КД сброшены');};
$safe('admCard').onclick=()=>{if(!adminNeedRun())return;openUpgrade(false,0);A.play('card');};
$safe('admTimeSeg').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;wTime=ADMIN_TIME[b.dataset.t]||0;syncAdminUI();A.play('click');toast('🌅 '+b.textContent,1.5);});
$safe('admZoomSeg').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;adminState.zoomMul=+b.dataset.z;resize();syncAdminUI();A.play('click');toast('🔍 Масштаб '+b.textContent,1.5);});
$safe('admNextWave').onclick=()=>{if(!adminNeedRun())return;const n=run.wave+1;nextWave();A.play('wave');toast('▶ Волна '+n,1.5);};
$safe('admSpawnBoss').onclick=()=>{if(!adminNeedRun())return;spawnBoss();A.play('roar');toast('👑 Босс заспавнен');};
$safe('admKillAll').onclick=()=>{if(!adminNeedRun())return;let n=0;for(const e of [...enemies])if(!e.dead){killEnemy(e,'Админ');n++;}A.play('nova');toast('💀 Убито: '+n);};
for(const b of document.querySelectorAll('#adminPanel [data-w]'))b.onclick=()=>{if(!adminNeedRun())return;const w=+b.dataset.w;
  if(isRaidRun()){clearField();setupRaidFloor(w);$safe('adminPanel').classList.remove('show');syncAdminUI();A.play('wave');toast('⚡ Этаж '+w,1.5);return;}
  run.wave=w;run.phase='inter';run.phaseT=.2;run.toSpawn=0;run.boss=null;for(const e of enemies)e.dead=true;startWave();$safe('adminPanel').classList.remove('show');syncAdminUI();A.play('wave');toast('⚡ Волна '+w,1.5);};
$safe('admAddXp').onclick=()=>{addXp(5000);save();adminRefreshViews();A.play('up');toast('⭐ +5000 XP');};
$safe('admAddKills').onclick=()=>{S.account.kills+=100;save();adminRefreshViews();A.play('up');toast('☠ +100 убийств');};
addEventListener('keydown',e=>{if(e.code!=='Escape')return;
  if($safe('adminPassModal').classList.contains('show')){closeAdminPass(true);return;}
  if($safe('adminPanel').classList.contains('show')){$safe('adminPanel').classList.remove('show');}},true);
function setSound(on){S.settings.sound=on;A.setMuted(!on);soundBtn();save();if($safe('tglSound').checked!==on)$safe('tglSound').checked=on;}
function applyQuality(){dynLvl=0;perfAcc=perfN=perfBad=perfGood=perfCool=0;applyDynQuality();if(typeof invalidateBakedChunks==='function')invalidateBakedChunks();}
function applyDynQuality(){const base=S.settings.quality==='high'?760:S.settings.quality==='med'?420:230;partCap=Math.max(90,Math.round(base*DYN_PART[dynLvl]));resize();}
function applyTouchLayout(){const L=S.settings.touchLayout||{},sc=clamp(+L.scale||1,.75,1.45),al=clamp(L.alpha==null?.92:+L.alpha,.4,1);
for(const [id,key] of [['btnDash','dash'],['btnReload','reload']]){const el=$safe(id),p=L[key];
el.style.opacity=String(al);el.style.transform='scale('+sc+')';el.style.left='';el.style.top='';el.style.right='';el.style.bottom='';
if(p&&typeof p.x==='number'&&typeof p.y==='number'){el.style.left=(p.x*100)+'%';el.style.top=(p.y*100)+'%';el.style.transform='translate(-50%, -50%) scale('+sc+')';}}
const bar=$safe('weaponbar'),bp=L.bar;bar.style.opacity=String(al);bar.style.transform='translateX(-50%) scale('+sc+')';bar.style.left='';bar.style.top='';bar.style.bottom='';
if(bp&&typeof bp.x==='number'&&typeof bp.y==='number'){bar.style.left=(bp.x*100)+'%';bar.style.top=(bp.y*100)+'%';bar.style.bottom='auto';bar.style.transform='translate(-50%, -50%) scale('+sc+')';}}
function renderBinds(){const list=$safe('bindList');if(!list)return;
list.innerHTML=BIND_ACTIONS.map(([id,label])=>`<button class="bindbtn" data-bind="${id}"><span>${label}</span><kbd>${keyLabel(bindOf(id))}</kbd></button>`).join('');
if(rebinding){const b=list.querySelector('[data-bind="'+rebinding+'"]');if(b){b.classList.add('wait');b.querySelector('kbd').textContent='Нажмите клавишу...';}}}
const TE_KEYS=['dash','reload','bar'];let teDraft=null,teTouched=null,teDrag=null;
function teInitialPos(key){const el=key==='bar'?$safe('weaponbar'):$safe(key==='dash'?'btnDash':'btnReload'),r=el.getBoundingClientRect();
if(r.width>0&&r.height>0)return{x:clamp((r.left+r.width/2)/innerWidth,.04,.96),y:clamp((r.top+r.height/2)/innerHeight,.06,.94)};
if(key==='bar')return{x:.5,y:.94};return{x:.95,y:key==='dash'?.82:.7};}
function syncTEPreview(){if(!teDraft)return;
for(const el of document.querySelectorAll('#touchEditor .te-item')){const key=el.dataset.te,p=teDraft[key]||teInitialPos(key);
el.style.left=(p.x*100)+'%';el.style.top=(p.y*100)+'%';el.style.transform='translate(-50%,-50%) scale('+teDraft.scale+')';el.style.opacity=String(teDraft.alpha);}
$safe('teScaleVal').textContent=Math.round(teDraft.scale*100)+'%';$safe('teAlphaVal').textContent=Math.round(teDraft.alpha*100)+'%';}
function openTouchEditor(){const L=S.settings.touchLayout;
teDraft={scale:L.scale,alpha:L.alpha,dash:L.dash?Object.assign({},L.dash):null,reload:L.reload?Object.assign({},L.reload):null,bar:L.bar?Object.assign({},L.bar):null};
teTouched={dash:false,reload:false,bar:false};teDrag=null;
$safe('teScale').value=Math.round(teDraft.scale*100);$safe('teAlpha').value=Math.round(teDraft.alpha*100);
syncTEPreview();$safe('touchEditor').classList.add('show');document.body.classList.add('editing-touch');}
function closeTouchEditor(){teDraft=null;teTouched=null;teDrag=null;$safe('touchEditor').classList.remove('show');document.body.classList.remove('editing-touch');}
let slots=[];
function buildSlots(){const bar=$safe('weaponbar');bar.innerHTML='';slots=[];
loadoutW().forEach((w,i)=>{const b=document.createElement('button');b.className='ws';
b.innerHTML='<span class="k">'+keyLabel(bindOf('slot'+(i+1)))+'</span><canvas width="168" height="52"></canvas><span class="n">'+w.name+'</span><span class="a"></span><i class="rl"></i>';
b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); if (mode === 'play') { selectW(i); tutAction('swap'); } });bar.appendChild(b);gunIcon(b.querySelector('canvas'),w,1.55);
slots.push({el:b,a:b.querySelector('.a'),rl:b.querySelector('.rl'),last:''});});}
function syncHUD(){if(!run||!player||!slots.length)return;const lw=loadoutW();
for(let i=0;i<lw.length;i++){const w=lw[i],s=ws[i],sl=slots[i];
let txt=w.kind==='beam'?Math.round(s.ammo)+'%':(s.rel>0?'⟳ '+s.rel.toFixed(1)+'с':s.ammo+' / '+(s.res===null?'∞':s.res));
if(i===curW&&w.id==='lightsaber'){const ch=clamp(player.saberCharge||0,0,12);txt=ch>=12?'🔥 СУПЕР ГОТОВ!':'⚡ '+ch+' / 12';}
if(txt!==sl.last){sl.a.textContent=txt;sl.last=txt;}
sl.el.classList.toggle('on',i===curW);sl.el.classList.toggle('zero',s.ammo<=0&&s.rel<=0&&w.kind!=='beam');
sl.el.classList.toggle('nuke',(w.kind==='nuke'||w.kind==='orbital')&&s.rel>0);
sl.rl.style.width=s.rel>0?clamp((1-s.rel/Math.max(1,w.kind==='nuke'?(w.rel||120):w.kind==='orbital'?(w.rel||35):(w.rel||0)*(st.rel||1)))*100,0,100)+'%':'0%';}
const btn=$safe('btnDash'),sk=curSkill(),icon=btn.querySelector('span');if(icon)icon.textContent=sk.icon;
if(S.skill==='anchor'){
  const pct=!player.anchorUsed?1:(player.anchorT>0?clamp(player.anchorT/3,0,1):0);
  btn.style.setProperty('--p',String(pct));btn.classList.toggle('spent',!!player.anchorUsed&&player.anchorT<=0);
  btn.title=player.anchorT>0?'⏳ Якорь: '+player.anchorT.toFixed(1)+'с':(player.anchorUsed?'⏳ Якорь использован':'⏳ Якорь готов');
}else{
  btn.classList.remove('spent');btn.style.setProperty('--p',String(1-clamp(player.dashCd/(st.dashCd||1),0,1)));btn.title=sk.name+' — '+sk.desc;
}}
function gotoMenu(){if(runTut){hideTutBox();runTut=null;}mode='menu';if(!hasRun)initDemo();showScreen('hub');showTab(menuTab);}
function startGame(forceSeed){clearRun();initRun(forceSeed);hideTutBox();menuTour=null;buildSlots();applyTouchLayout();hasRun=true;mode='play';keys.clear();mouse.down=false;firePressed=false;showScreen(null);
S.account.skinsPlayed=S.account.skinsPlayed||{};S.account.skinsPlayed[S.skin]=(S.account.skinsPlayed[S.skin]||0)+1;
if(SKINS.filter(s=>(S.account.skinsPlayed[s.id]||0)>0).length===SKINS.length)grantAch('all_skins');
if(!S.tutDone&&!isBaseRun())beginCombatTutorial();saveRun();syncFriendProfile();
// MOBILE: на телефоне при старте боя разворачиваем на весь экран и фиксируем landscape (только secure context, только по жесту).
if(isTouch&&window.isSecureContext&&!document.fullscreenElement&&document.documentElement.requestFullscreen){try{document.documentElement.requestFullscreen().then(()=>{if(screen.orientation&&screen.orientation.lock)screen.orientation.lock('landscape').catch(()=>{});}).catch(()=>{});}catch(e){}}}
function startCoopRun(matchSeed){if(typeof NET!=='undefined'&&NET.active&&typeof NET.initRemotePlayers==='function')NET.initRemotePlayers();startGame(matchSeed);}
function pauseGame(){if(mode!=='play')return;if(typeof closeBaseModals==='function')closeBaseModals();mode='pause';flashFx=0;trauma=0;shX=0;shY=0;keys.clear();mouse.down=false;firePressed=false;beamOn=false;player.beam=null;mStick=null;aStick=null;save();saveRun();showScreen('pause');}
function resumeGame(){if(!hasRun)return;const fromMenu=mode==='menu';applyTouchLayout();mode='play';keys.clear();mouse.down=false;firePressed=false;showScreen(null);if(fromMenu&&player)spawnFxPlayer();
if(!S.tutDone&&run&&run.wave===1&&!runTut&&!isBaseRun())beginCombatTutorial();}
function finishRun(){const finishCoop=typeof NET!=='undefined'&&NET.active;clearRun();if(typeof closeBaseModals==='function')closeBaseModals();hasRun=false;mode='over';tScale=1;hideTutBox();runTut=null;menuTour=null;const a=S.account,admin=isAdmin(),scoreDiff=run.mode==='raid'?'raid':run.diff;a.games++;
const rec=!admin&&run.score>a.bestScore&&run.score>0;
if(!admin){a.bestScore=Math.max(a.bestScore,run.score);a.bestWave=Math.max(a.bestWave,run.wave);a.bestTime=Math.max(a.bestTime,run.time);}
if(!admin&&(run.score>0||run.time>=5)){S.records.push({id:uid(),pid:S.pid,name:profName(),skin:S.skin,country:getCountryCode(),score:run.score,wave:run.wave,kills:run.kills,bosses:run.bosses,time:Math.round(run.time),diff:scoreDiff,lvl:a.level,date:new Date().toLocaleDateString('ru-RU'),loadout:Array.isArray(run.loadout)?[...run.loadout]:[...S.loadout]});
S.records.sort((x,y)=>y.score-x.score);S.records=S.records.slice(0,200);}
save();$safe('oBadge').classList.toggle('show',rec);
  const ot=$safe('oTitle');if(ot){
  if(run.raidEnding==='orbital_heli'){ot.textContent='🛰 ЭВАКУАЦИЯ ОТМЕНЕНА';ot.className='pt red';ot.style.color='#ff5d40';}
  else if(run.raidEnding==='heli_alone'){ot.textContent='💼 ВЫЛЕТ БЕЗ ПЛЕННИКА';ot.className='pt acid';ot.style.color='#ffb020';}
  else if(run.raidDisaster){ot.textContent='☠ КОМПЛЕКС ОБРУШЕН';ot.className='pt red';ot.style.color='';}
  else if(run.raidHappy){ot.textContent='🏆 ХЭППИ-ЭНД! МИССИЯ ВЫПОЛНЕНА';ot.className='pt acid';ot.style.color='#8dff3a';}
  else{ot.textContent=run.raidWon?'ЗДАНИЕ ЗАЧИЩЕНО':'ВЫ ПОГИБЛИ';ot.className='pt '+(run.raidWon?'acid':'red');ot.style.color='';}
}
$safe('oScore').textContent=run.score;$safe('oKills').textContent=run.kills;
  const ow=$safe('oWave');ow.textContent=run.wave;const owl=ow.previousElementSibling;if(owl)owl.textContent=run.mode==='raid'?'Этаж':'Волна';
  $safe('oBoss').textContent=run.bosses;
$safe('oTime').textContent=fmtTime(run.time);$safe('oAcc').textContent=(run.shots>0?Math.min(100,Math.round(run.hits/run.shots*100)):0)+'%';
$safe('oCombo').textContent='×'+run.maxChain;$safe('oXp').textContent='+'+run.xp+' XP · уровень аккаунта '+a.level;
$safe('oChips').innerHTML=chipsHTML();showScreen('over');
if(finishCoop)toast('👥 Кооп-забег · результат не идёт в соло-топ',4);
else sendOnlineScore({playerName:profName(),score:run.score,wave:run.wave,kills:run.kills,time:run.time,shots:run.shots,difficulty:scoreDiff,gamePace:S.settings.speed<1?'slow':'normal',loadout:Array.isArray(run.loadout)?[...run.loadout]:[...S.loadout]});
syncFriendProfile();}
function addPingAtWorld(x,y){
  if(typeof hasRun==='undefined'||!hasRun||typeof pings==='undefined'||!Array.isArray(pings))return;
  const name=typeof profName==='function'?profName():'Игрок';
  pings.push({x,y,name,col:'#ffd23f',life:4.5,max:4.5});
  if(typeof NET!=='undefined'&&NET.active)NET.send('ping_mark',{x:Math.round(x),y:Math.round(y),name});
  if(typeof A!=='undefined'&&A.play)A.play('tab');
}
function pingAtCursor(){
  if(mode!=='play'||typeof player==='undefined'||!player||player.dead||player.downed)return;
  const wx=cam.x+(mouse.x-W/2)/ZOOM,wy=cam.y+(mouse.y-H/2)/ZOOM;
  addPingAtWorld(wx,wy);
}
$safe('pChips').addEventListener('click',e=>{const c=e.target.closest('.chip[data-upg]');if(!c)return;A.play('click');selectPauseChip(c.dataset.upg);});
$safe('pChips').addEventListener('keydown',e=>{if(e.key!=='Enter'&&e.key!==' ')return;const c=e.target.closest('.chip[data-upg]');if(!c)return;e.preventDefault();A.play('click');selectPauseChip(c.dataset.upg);});
$safe('statsSubSeg').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;A.play('tab');bestiarySub=b.dataset.sub;renderStats();});
$safe('tabs').addEventListener('click',e=>{const b=e.target.closest('.tabbtn');if(!b)return;A.play('tab');showTab(b.dataset.t);});
$safe('btnTutNext').onclick=()=>{A.play('click');if(runTut){if(runTut.step===COMBAT_TUT.length-1)finishCombatTutorial();else nextCombatTut();}else if(menuTour===0)showMenuTutStep(1);else nextMenuTut();};
$safe('btnTutSkip').onclick=()=>{A.play('click');skipTutorial();};
function tutorialGlobalPointer(e){if(menuTour!==0||diffSub>=2||!tutVisible($safe('tutBox')))return;
const t=e.target;
if(t&&typeof t.closest==='function'&&(t.closest('#btnTutSkip')||t.closest('#btnTutNext')||t.closest('#diffSeg button')))return;
const now=performance.now();if(now-tutAdvanceLock<250)return;tutAdvanceLock=now;
e.preventDefault();e.stopPropagation();A.play('click');diffSub++;showMenuTutStep(0);}
function tutorialMenuAdvance(e){if(menuTour===null||menuTour===0||runTut||!tutVisible($safe('tutBox')))return;
const t=e.target;if(!t||typeof t.closest!=='function')return;
if(t.closest('#btnTutSkip')||t.closest('#btnTutNext'))return;
let hit=false;for(const sel of menuTutFocus){try{if(t.closest(sel)){hit=true;break;}}catch(_){}}
if(!hit)return;
const now=performance.now();if(now-tutAdvanceLock<250)return;tutAdvanceLock=now;
e.preventDefault();e.stopPropagation();A.play('click');nextMenuTut();}
document.addEventListener('pointerdown',tutorialGlobalPointer,true);
document.addEventListener('click',tutorialGlobalPointer,true);
document.addEventListener('pointerdown',tutorialMenuAdvance,true);
document.addEventListener('click',tutorialMenuAdvance,true);
for(const b of document.querySelectorAll('.btnReplayTut'))b.onclick=()=>{A.play('click');S.tutDone=false;save();hideTutBox();menuTour=null;runTut=null;mode='menu';showScreen('hub');showTab('play');startMenuTour();};
addEventListener('keydown',e=>{if(e.repeat||!runTut||runTut.touch||mode!=='play')return;
if(runTut.step===2&&[bindOf('reload'),bindOf('nextW'),bindOf('slot1'),bindOf('slot2'),bindOf('slot3')].includes(e.code))tutAction('swap');
else if(runTut.step===3&&(isDashCode(e.code)||e.code==='ShiftRight'))tutAction('dash');});
$safe('weaponbar').addEventListener('click',()=>tutAction('swap'));
$safe('btnReload').addEventListener('pointerdown',()=>tutAction('swap'));
$safe('btnDash').addEventListener('pointerdown',()=>tutAction('dash'));
cv.addEventListener('wheel',()=>tutAction('swap'),{passive:true});
$safe('btnNew').onclick=()=>{A.play('click');startGame();};
$safe('btnContinue').onclick=()=>{A.play('click');resumeGame();};
$safe('loA').onclick=()=>{A.play('click');setArsenalFilter('slot1');showTab('arsenal');};
$safe('loB').onclick=()=>{A.play('click');setArsenalFilter('slot2');showTab('arsenal');};
$safe('loC').onclick=()=>{A.play('click');setArsenalFilter('slot3');showTab('arsenal');};
$safe('arsASlot').onclick=()=>{A.play('click');setArsenalFilter('slot1');};
$safe('arsBSlot').onclick=()=>{A.play('click');setArsenalFilter('slot2');};
$safe('arsCSlot').onclick=()=>{A.play('click');setArsenalFilter('slot3');};
$safe('loSkin').onclick=()=>{A.play('click');showTab('skins');};
for(const seg of[$safe('diffSeg'),$safe('diffSeg2')])if(seg)seg.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
S.settings.difficulty=b.dataset.d;save();A.play('click');renderHub();syncSettings();});
$safe('modeSeg').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||menuTour!==null)return;S.gameMode=b.dataset.m==='raid'?'raid':(b.dataset.m==='base'?'base':'survival');save();A.play('click');syncModeUI();});
let coopMode=false;
function setCoopMode(on){
  coopMode=!!on;
  const panel=$safe('coopPanel');if(panel)panel.style.display=coopMode?'':'none';
  const seg=$safe('coopSeg');
  if(seg)for(const b of seg.querySelectorAll('button'))b.classList.toggle('on',(b.dataset.coop==='coop')===coopMode);
  if(coopMode&&window.NET&&typeof NET.renderLobby==='function')NET.renderLobby();
}
function doJoinRoom(code){
  if(!window.NET)return false;
  if(NET.joinRoom(code)){setCoopMode(true);return true;}
  return false;
}
$safe('coopSeg').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||menuTour!==null)return;A.play('click');setCoopMode(b.dataset.coop==='coop');});
$safe('btnCreateRoom').onclick=()=>{A.play('click');if(window.NET)NET.createRoom();setCoopMode(true);};
$safe('btnJoinRoom').onclick=()=>{A.play('click');doJoinRoom($safe('roomCodeInput').value);};
$safe('roomCodeInput').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();doJoinRoom(e.target.value);}});
$safe('btnCopyRoomCode').onclick=()=>{if(window.NET)copyFriendText(NET.roomCode||'','📋 Код комнаты скопирован');};
$safe('btnToggleReady').onclick=()=>{A.play('click');if(window.NET)NET.toggleReady();};
$safe('btnStartCoop').onclick=()=>{A.play('click');if(window.NET)NET.startCoopMatch();};
$safe('btnLeaveRoom').onclick=()=>{A.play('click');if(window.NET)NET.leaveRoom();};
const raidModeBtn=$safe('modeSeg').querySelector('button[data-m="raid"]');
if(raidModeBtn){
  raidModeBtn.addEventListener('mouseenter',()=>{$safe('diffHint').textContent=RAID_HINT;});
  raidModeBtn.addEventListener('mouseleave',()=>{if(S.gameMode!=='raid')$safe('diffHint').textContent=diffHintText();});
}
const baseModeBtn=$safe('modeSeg').querySelector('button[data-m="base"]');
if(baseModeBtn){
  baseModeBtn.addEventListener('mouseenter',()=>{$safe('diffHint').textContent=BASE_HINT;});
  baseModeBtn.addEventListener('mouseleave',()=>{if(S.gameMode!=='base')$safe('diffHint').textContent=diffHintText();});
}
$safe('skillSeg').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!SKILL_MAP[b.dataset.skill])return;
const picked=SKILL_MAP[b.dataset.skill];
if(!skillUnlocked(picked)){$safe('skillHint').textContent=skillHintText(picked);A.play('dry');return;}
if(S.skill===picked.id)return;
S.skill=picked.id;save();recalc();if(player&&S.skill!=='anchor')player.dashCd=Math.min(player.dashCd,st.dashCd);renderSkillUI();syncHUD();A.play('click');toast('Навык: '+curSkill().name,1.4);if(window.NET&&NET.active&&typeof NET.updateMyLobbyState==='function')NET.updateMyLobbyState();});
$safe('arsFilter').addEventListener('click',e=>{const b=e.target.closest('.fchip');if(!b)return;A.play('click');setArsenalFilter(b.dataset.f);});
$safe('arsSearch').oninput=e=>{arsQuery=e.target.value.toLowerCase();$safe('btnArsClear').style.display=arsQuery.length>0?'':'none';renderArsenal();};
$safe('btnArsClear').onclick=()=>{const input=$safe('arsSearch');input.value='';arsQuery='';$safe('btnArsClear').style.display='none';input.focus();A.play('click');renderArsenal();};
$safe('lbFilter').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;lbF=b.dataset.f;
for(const x of $safe('lbFilter').children)x.classList.toggle('on',x===b);A.play('click');renderLeaders();});
$safe('lbSource').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;leadersSource=b.dataset.src;A.play('click');renderLeaders();});
$safe('countrySelect').onchange=e=>{lbCountry=e.target.value;A.play('click');renderLeaders();};
$safe('btnLbRefresh').onclick=()=>{A.play('click');flushOutbox();renderLeaders();};
$safe('btnFlush').onclick=()=>{A.play('click');flushOutbox();};
$safe('btnCloseLbDetail').onclick=()=>{A.play('click');closeLbDetail();};
$safe('btnCloseLbDetailX').onclick=()=>{A.play('click');closeLbDetail();};
async function copyFriendText(text,msg){
  if(!text){toast('Код друга ещё не получен');A.play('dry');return;}
  try{if(navigator.clipboard&&navigator.clipboard.writeText){await navigator.clipboard.writeText(text);toast(msg,2.2);A.play('up');return;}}catch(e){}
  try{const ta=document.createElement('textarea');ta.value=text;ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();
    const ok=document.execCommand('copy');ta.remove();if(ok){toast(msg,2.2);A.play('up');return;}}catch(e){}
  toast('Не удалось скопировать');A.play('dry');
}
$safe('btnCopyFriendCode').onclick=()=>copyFriendText((S.friendCodes&&S.friendCodes[S.pid])||'','📋 Код скопирован');
$safe('btnShareFriendLink').onclick=async()=>{
  const code=(S.friendCodes&&S.friendCodes[S.pid])||'';
  if(!code){toast('Код друга ещё не получен');A.play('dry');return;}
  const link=location.origin+location.pathname+'?friend='+code;
  try{if(navigator.share){await navigator.share({title:'Deadlands 2.0',text:'Добавь меня в друзья!',url:link});A.play('up');return;}}
  catch(e){if(e&&e.name==='AbortError')return;}
  copyFriendText(link,'🔗 Ссылка скопирована');
};
$safe('btnAddFriend').onclick=()=>addFriendFlow($safe('friendCodeInput').value);
$safe('friendCodeInput').addEventListener('keydown',e=>{if(e.key==='Enter')addFriendFlow(e.target.value);});
$safe('btnCloseFriendCompare').onclick=()=>{selectedFriend=null;$safe('friendCompareBox').style.display='none';A.play('click');};
$safe('friendsList').addEventListener('click',e=>{
  const row=e.target.closest('.friend-row');if(!row)return;
  const f=friendRows[+row.dataset.idx];if(!f)return;
  const btn=e.target.closest('[data-fact]'),act=btn?btn.dataset.fact:'';
  if(act==='remove'){
    (async()=>{const ok=await removeFriendById(friendId(f));
      if(ok){toast('Друг удалён: '+friendName(f),2);A.play('up');
        if(selectedFriend&&friendId(selectedFriend)===friendId(f)){selectedFriend=null;$safe('friendCompareBox').style.display='none';}
        renderFriends();
      }else{toast('Не удалось удалить друга');A.play('dry');}
    })();
    return;
  }
  selectedFriend=f;renderFriendCompare();A.play('click');
});
$safe('lbDetailModal').addEventListener('click',e=>{if(e.target===$safe('lbDetailModal'))closeLbDetail();});
$safe('lbList').addEventListener('pointerdown',e=>{lbTapStart={x:e.clientX,y:e.clientY};});
$safe('lbList').addEventListener('pointercancel',()=>{lbTapStart=null;});
$safe('lbList').addEventListener('click',e=>{const row=e.target.closest('.recrow');if(!row)return;const tap=lbTapStart;lbTapStart=null;
  if(tap&&Math.hypot(e.clientX-tap.x,e.clientY-tap.y)>=10)return;
  const r=lastLbRows[+row.dataset.idx];if(!r)return;A.play('click');openLbDetail(r);});
addEventListener('keydown',e=>{const m=$safe('lbDetailModal');if(e.code==='Escape'&&m&&m.classList.contains('show')){e.preventDefault();e.stopPropagation();closeLbDetail();}},true);

$safe('profSelect').onchange=e=>{
const oldKey=currentPlayerKey(),prevPid=S.pid,p=S.profiles.find(x=>x.id===e.target.value);
if(!p||p.id===S.pid)return;
setOffline(oldKey);
S.pid=p.id;S.adminAuth=false;resetAdminState();
onProfileChanged();pingOnline();syncFriendProfile();
if(isAdminName(p.name)){openAdminPass(prevPid);return;}
A.play('click');toast('Профиль переключён',1.5);};
$safe('btnNewProf').onclick=()=>{const v=$safe('newProfName').value.trim().replace(/\s+/g,' ');
if(v.length<2||!/^[A-Za-z\u0410-\u044F\u0401\u04510-9_#\- ]{2,20}$/.test(v)){toast('Имя: 2–20 символов (буквы, цифры, _ - #)');A.play('dry');return;}
    if(isAdminName(v)){openAdminPass(S.pid);return;}
    if(S.profiles.some(p=>p.name.toLowerCase()===v.toLowerCase())){toast('Такой профиль уже есть');return;}
    const p={id:uid(),name:v},oldKey=currentPlayerKey();S.profiles.push(p);S.pid=p.id;S.adminAuth=false;resetAdminState();setOffline(oldKey);$safe('newProfName').value='';
    onProfileChanged();pingOnline();syncFriendProfile();A.play('up');toast('Профиль создан: '+v,2);};
$safe('btnDelProf').onclick=()=>{
  if(S.profiles.length<=1){toast('Нельзя удалить единственный профиль');A.play('dry');return;}
  if(!delProfArm){delProfArm=true;$safe('btnDelProf').textContent='Точно?';setTimeout(()=>{delProfArm=false;$safe('btnDelProf').textContent='🗑';},3000);return;}
  const idx=S.profiles.findIndex(p=>p.id===S.pid);
  if(idx<0){delProfArm=false;$safe('btnDelProf').textContent='🗑';return;}
  const oldKey=currentPlayerKey();setOffline(oldKey);clearRun();
  const removed=S.profiles.splice(idx,1)[0];
  if(S.accounts)delete S.accounts[removed.id];
  if(S.profileGear)delete S.profileGear[removed.id];
  S.pid=S.profiles[0].id;S.adminAuth=false;resetAdminState();
  onProfileChanged();pingOnline();syncFriendProfile();A.play('up');toast('Профиль удалён: '+removed.name,2);
  delProfArm=false;$safe('btnDelProf').textContent='🗑';};
$safe('btnExport').onclick=()=>{try{const blob=new Blob([JSON.stringify({v:1,game:'deadlands-arsenal',records:S.records},null,1)],{type:'application/json'});
  const url=URL.createObjectURL(blob),a2=document.createElement('a');a2.href=url;a2.download='deadlands-league.json';a2.click();
  setTimeout(()=>URL.revokeObjectURL(url),2000);A.play('up');toast('Рекорды экспортированы',2);}catch(e){toast('Ошибка экспорта');}};
$safe('btnImport').onclick=()=>{$safe('importBox').classList.toggle('show');$safe('fileImport').click();};
$safe('btnImportCancel').onclick=()=>$safe('importBox').classList.remove('show');
function mergeRecords(txt){try{const d=JSON.parse(txt),arr=Array.isArray(d)?d:d.records;if(!Array.isArray(arr))throw 0;
  const have=new Set(S.records.map(r=>r.id));let merged=0;
  for(const r of arr.slice(0,200)){if(!r||typeof r.score!=='number'||!isFinite(r.score)||!r.name)continue;const id=String(r.id||uid()).slice(0,40);if(have.has(id))continue;have.add(id);
    const sc=Math.max(0,Math.floor(r.score)),wv=Math.max(1,Math.floor(r.wave||1)),tm=Math.max(0,Math.floor(r.time||0));
    S.records.push({id,pid:String(r.pid||'ext').slice(0,40),name:String(r.name).trim().slice(0,20)||'Игрок',score:clamp(sc,0,MAX_SCORE),wave:wv,diff:Object.prototype.hasOwnProperty.call(DIFFS,r.diff)?r.diff:'normal',time:tm,skin:String(r.skin||'survivor').slice(0,24),country:String(r.country||r.country_code||'').slice(0,2).toUpperCase(),kills:clamp(Math.max(0,Math.floor(r.kills||0)),0,1e9),bosses:clamp(Math.max(0,Math.floor(r.bosses||0)),0,1e9),lvl:clamp(Math.max(1,Math.floor(r.lvl||1)),1,1000),date:String(r.date||new Date().toLocaleDateString('ru-RU')).slice(0,10)});merged++;}
  S.records.sort((a,b)=>b.score-a.score);S.records=S.records.slice(0,200);save();leadersSource='local';renderLeaders();A.play('up');toast('Импортировано записей: '+merged,2.5);}catch(e){toast('Ошибка импорта');}}
$safe('btnDoImport').onclick=()=>{mergeRecords($safe('importText').value);$safe('importText').value='';$safe('importBox').classList.remove('show');};
$safe('fileImport').onchange=e=>{const f=e.target.files&&e.target.files[0];if(!f)return;
const rd=new FileReader();rd.onload=()=>{mergeRecords(String(rd.result));$safe('importBox').classList.remove('show');};rd.readAsText(f);e.target.value='';};
$safe('tglSound').onchange=e=>setSound(e.target.checked);
$safe('tglShake').onchange=e=>{S.settings.shake=e.target.checked;save();};
$safe('tglVib').onchange=e=>{S.settings.vibrate=e.target.checked;save();vib(20);};
$safe('tglDmg').onchange=e=>{S.settings.dmg=e.target.checked;save();};
$safe('volRange').oninput=e=>{S.settings.volume=e.target.value/100;$safe('volVal').textContent=e.target.value+'%';A.vol=S.settings.volume;A.applyVol();};
$safe('volRange').onchange=save;
$safe('bindList').addEventListener('click',e=>{const b=e.target.closest('.bindbtn');if(!b)return;rebinding=b.dataset.bind;renderBinds();A.play('click');toast('Нажмите клавишу... Esc — отмена',1.8);});
addEventListener('keydown',e=>{if(!rebinding)return;e.preventDefault();e.stopPropagation();const action=rebinding;rebinding=null;
if(e.code==='Escape'){renderBinds();A.play('click');return;}
const prev=bindOf(action),other=Object.keys(S.settings.binds).find(k=>k!==action&&S.settings.binds[k]===e.code);
if(other)S.settings.binds[other]=prev;
S.settings.binds[action]=e.code;save();renderBinds();renderHub();A.play('up');
const label=(BIND_ACTIONS.find(x=>x[0]===action)||[])[1]||action;toast(label+' → '+keyLabel(e.code),1.8);},true);
$safe('btnResetBinds').onclick=()=>{rebinding=null;S.settings.binds=Object.assign({},defSave().settings.binds);save();renderBinds();renderHub();A.play('up');toast('Клавиши сброшены',2);};
$safe('btnTouchEdit').onclick=()=>{A.play('click');openTouchEditor();};
$safe('teClose').onclick=()=>{closeTouchEditor();A.play('click');};
$safe('teCancel').onclick=()=>{closeTouchEditor();A.play('click');};
$safe('teReset').onclick=()=>{for(const k of TE_KEYS){teDraft[k]=null;teTouched[k]=true;}teDraft.scale=1;teDraft.alpha=.92;$safe('teScale').value=100;$safe('teAlpha').value=92;syncTEPreview();A.play('up');toast('Раскладка сброшена',1.8);};
$safe('teScale').oninput=e=>{teDraft.scale=+e.target.value/100;syncTEPreview();};
$safe('teAlpha').oninput=e=>{teDraft.alpha=+e.target.value/100;syncTEPreview();};
$safe('teSave').onclick=()=>{const L=S.settings.touchLayout;L.scale=clamp(teDraft.scale,.75,1.45);L.alpha=clamp(teDraft.alpha,.4,1);
for(const k of TE_KEYS)if(teTouched[k])L[k]=teDraft[k]?{x:clamp(teDraft[k].x,.04,.96),y:clamp(teDraft[k].y,.06,.94)}:null;
save();applyTouchLayout();closeTouchEditor();A.play('up');toast('Раскладка сохранена',2);};
for(const el of document.querySelectorAll('#touchEditor .te-item')){
el.addEventListener('pointerdown',e=>{if(!teDraft)return;e.preventDefault();el.setPointerCapture(e.pointerId);const key=el.dataset.te,p=teDraft[key]||teInitialPos(key);teDrag={id:e.pointerId,key,dx:e.clientX-p.x*innerWidth,dy:e.clientY-p.y*innerHeight};el.classList.add('drag');});
el.addEventListener('pointermove',e=>{if(!teDrag||teDrag.id!==e.pointerId)return;const x=clamp((e.clientX-teDrag.dx)/innerWidth,.04,.96),y=clamp((e.clientY-teDrag.dy)/innerHeight,.06,.94);teDraft[teDrag.key]={x,y};teTouched[teDrag.key]=true;syncTEPreview();});
const end=e=>{if(teDrag&&teDrag.id===e.pointerId){teDrag=null;el.classList.remove('drag');}};
el.addEventListener('pointerup',end);el.addEventListener('pointercancel',end);}
$safe('qualSeg').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;S.settings.quality=b.dataset.q;save();syncSettings();applyQuality();A.play('click');});
$safe('spdSeg').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;S.settings.speed=+b.dataset.s;save();syncSettings();renderHub();A.play('click');});
  // speedBtn handled by spdSeg
let resetArm=false;
  $safe('btnReset').onclick=()=>{if(!resetArm){resetArm=true;$safe('btnReset').textContent='⚠ Точно сбросить?';
    setTimeout(()=>{resetArm=false;$safe('btnReset').textContent='⚠ Сбросить сохранение';},3000);return;}
clearRun();try{localStorage.removeItem(KEY);localStorage.removeItem('deadlands_arsenal_v1');}catch(e){}location.reload();};
$safe('btnResume').onclick=()=>{A.play('click');resumeGame();};
$safe('btnPauseSettings').onclick=()=>{A.play('click');mode='menu';showScreen('hub');showTab('settings');};
$safe('btnPauseMenu').onclick=()=>{A.play('click');gotoMenu();};
$safe('btnAgain').onclick=()=>{A.play('click');startGame();};
$safe('btnShareRun').onclick=async()=>{if(!run)return;
  const text='☣ Мёртвые земли: Арсенал · Счёт: '+Math.round(run.score)+' · '+(run.mode==='raid'?'Этаж: ':'Волна: ')+run.wave+' · Убийств: '+run.kills+' · Персонаж: '+curSkin().name+' · Время: '+fmtTime(run.time);
  try{
    if(navigator.share){await navigator.share({title:'Мёртвые земли: Арсенал',text});A.play('up');toast('📤 Результат отправлен',2);return;}
    if(navigator.clipboard&&navigator.clipboard.writeText){await navigator.clipboard.writeText(text);toast('📋 Результат скопирован в буфер обмена',2.4);A.play('up');return;}
    throw 0;
  }catch(e){if(e&&e.name==='AbortError')return;toast('Не удалось поделиться результатом',2.2);}};
$safe('btnOverMenu').onclick=()=>{A.play('click');gotoMenu();};
$safe('btnReroll').onclick=()=>{if(rerolls<=0)return;rerolls--;cardSet=rollCards(upBoss);renderCards();$safe('rrLeft').textContent=rerolls;$safe('btnReroll').disabled=rerolls<=0;A.play('swap');};
$safe('btnSkip').onclick=()=>{if(st.berserk){run.score+=150;A.play('up');toast('✚ +150 очков');}
else{player.hp=Math.min(player.maxhp,player.hp+25);A.play('heal');toast('✚ +25 HP');}nextWave();};
$safe('btnSound').onclick=()=>{initAudio();setSound(!S.settings.sound);};
$safe('btnPause').onclick=()=>{if(mode==='play')pauseGame();else if(mode==='pause')resumeGame();};
$safe('btnFull').onclick=async()=>{try{if(!document.fullscreenElement){if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();if(isTouch&&window.isSecureContext&&document.fullscreenElement&&screen.orientation&&screen.orientation.lock)await screen.orientation.lock('landscape').catch(()=>{});}
else{if(screen.orientation&&screen.orientation.unlock)await screen.orientation.unlock();if(document.exitFullscreen)document.exitFullscreen();}}catch(e){}};
if(!document.documentElement.requestFullscreen)$safe('btnFull').style.display='none';
let cutsceneInputLock=0;
function cutsceneAdvanceInput(){if(mode!=='cutscene'||!raidCutscene)return;const now=performance.now();if(now-cutsceneInputLock<180)return;cutsceneInputLock=now;advanceRaidCutscene();}
addEventListener('keydown',e=>{if(mode!=='cutscene'||e.repeat)return;e.preventDefault();cutsceneAdvanceInput();});
cv.addEventListener('mousedown',e=>{if(e.button===0&&mode==='cutscene'){e.preventDefault();cutsceneAdvanceInput();}});
cv.addEventListener('touchstart',e=>{if(mode!=='cutscene')return;e.preventDefault();cutsceneAdvanceInput();},{passive:false});
let rotHintShown=false;
function checkOrientHint(){if(isTouch&&H>W&&!rotHintShown){rotHintShown=true;toast('📱 Поверни телефон горизонтально',2.5);}}
addEventListener('resize',()=>setTimeout(checkOrientHint,250));
setTimeout(checkOrientHint,900);


function resize(){W=innerWidth;H=innerHeight;const q=S.settings.quality;
DPR=Math.max(.7,Math.min(devicePixelRatio||1,q==='high'?2:q==='med'?1.5:1)*DYN_DPR[dynLvl]);
cv.width=Math.round(W*DPR);cv.height=Math.round(H*DPR);
ZOOM=clamp(Math.min(W,H)/760,.72,1.2)*(isAdmin()?adminState.zoomMul:1);uiS=clamp(Math.min(W,H)/720,.72,1.15);}
addEventListener('resize',resize);document.addEventListener('fullscreenchange',resize);
addEventListener('beforeunload',()=>{save();saveRun();});
(function(){const g=document.createElement('canvas');g.width=128;g.height=128;const c=g.getContext('2d'),im=c.createImageData(128,128);
for(let i=0;i<im.data.length;i+=4){const v=(Math.random()*255)|0;im.data[i]=im.data[i+1]=im.data[i+2]=v;im.data[i+3]=255;}
c.putImageData(im,0,0);$safe('grain').style.backgroundImage='url('+g.toDataURL()+')';})();
soundBtn();syncSettings();applyQuality();applyTouchLayout();renderBinds();const resumed=loadRun();if(!resumed){initDemo();buildSlots();}else if(player)spawnFxPlayer();syncAdminUI();resize();showScreen('hub');showTab('play');updatePending();
(function roomInvite(){
  try{
    const room=new URLSearchParams(location.search).get('room');
    if(room&&/^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{6}$/i.test(room.trim())){
      setCoopMode(true);
      const input=$safe('roomCodeInput');if(input)input.value=room.trim().toUpperCase();
      setTimeout(()=>{doJoinRoom(room);},350);
    }
  }catch(e){}
})();
resolveCountry().then(()=>initUniqueStarterName()).then(()=>syncFriendProfile()).then(handleFriendInvite);
setTimeout(()=>{flushOutbox();},1500);
setTimeout(()=>{pingOnline();},2000);
setInterval(()=>{pingOnline();},50000);
function audioOnForeground(){if(S.settings.sound&&!document.hidden)A.onForeground();}
document.addEventListener('visibilitychange',()=>{if(document.hidden){setOffline();A.suspend();}else{pingOnline();audioOnForeground();}});
addEventListener('pagehide',()=>{setOffline();A.suspend();});
addEventListener('pageshow',audioOnForeground);
document.addEventListener('freeze',()=>A.suspend());
document.addEventListener('resume',audioOnForeground);
addEventListener('blur',()=>{if(document.hidden)A.suspend();});
addEventListener('focus',audioOnForeground);
addEventListener('online',pingOnline);
let last=performance.now(),lastMenuDraw=0;
function perfTick(ms){
  if(document.hidden||mode!=='play'||!(ms>0)||ms>250){perfAcc=0;perfN=0;return;}
  if(perfCool>0){perfCool-=ms;return;}
  perfAcc+=ms;perfN++;
  if(perfAcc<1000)return;
  const fps=1000/(perfAcc/perfN);perfAcc=0;perfN=0;
  if(fps<45){perfGood=0;if(++perfBad>=2&&dynLvl<2){dynLvl++;applyDynQuality();perfBad=0;perfCool=1500;}}
  else if(fps>56){perfBad=0;if(++perfGood>=4&&dynLvl>0){dynLvl--;applyDynQuality();perfGood=0;perfCool=2500;}}
  else{perfBad=0;perfGood=0;}
}
function frame(now){chunkBudgetMs = mode==='play'?(isRaidRun()?0:(run&&run.phase==='inter'?10:4)):(mode==='menu'?4:0);const rawMs=now-last;last=now;const dt=Math.min(.05,rawMs/1000);
  try{
    step(dt);
    if(mode!=='menu'||menuTab==='play'||now-lastMenuDraw>=150){draw();lastMenuDraw=now;}
    syncHUD();
    perfTick(rawMs);
  }catch(err){console.error('Frame error:',err);flashFx=0;ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';}
  requestAnimationFrame(frame);}
requestAnimationFrame(frame);
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.protocol === 'http:')) { navigator.serviceWorker.register('./sw.js').catch((err) => { console.warn('SW registration failed:', err); }); }

// SEC-SERVER: ОБЯЗАТЕЛЬНЫЕ серверные проверки (всё, что делает main.js, можно обойти в DevTools):
// SEC-SERVER: 1) admin-пароль: activateAdmin/SECRETS.adminPass — только UX-гейт; роль admin проверять на сервере (JWT/RLS).
// SEC-SERVER: 2) safe-код: SECRETS.safeCode — не секрет; награды за сейф выдавать только серверным RPC с проверкой.
// SEC-SERVER: 3) leaderboard: get_leaderboard должен валидировать difficulty/country и возвращать уже санитизированные поля.
// SEC-SERVER: 4) friends/invites: add_friend_by_code обязан проверять владельца/дубликаты; клиентский confirm не защита.
// SEC-SERVER: 5) import рекордов: локальный импорт не должен влиять на онлайн-топ (submit_score принимает только серверно проверенные данные).
// SEC-SERVER: 6) rate-limit RPC submit_score/get_leaderboard/get_friends.
