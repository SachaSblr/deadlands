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
