"use strict";

const hasCard=id=>!!(typeof build!=='undefined'&&build&&build[id]>0);
function registerHit(){if(run)run.missStreak=0;}
function registerShot(){if(!run)return;run.missStreak=(run.missStreak||0)+1;
  if(run.missStreak===150){grantAch('ammo_waster');toast('📻 Диспетчер: Ты там ворон пугаешь или патроны на ветер пускаешь?',3.5);}}
function extinguishFireProp(o){if(!o||o.dead||o.broken||o.kind!=='fire')return false;
  registerHit();o.kind='stump';o.burning=false;o.hp=o.hp||1;
  const c=chunkAt(Math.floor(o.x/CH),Math.floor(o.y/CH));if(c)c.dirty=true;
  burst(o.x,o.y-10,'smoke',18,160,1,9,'#dff3ff');burst(o.x,o.y-10,'frost',10,140,.7,4,'#9be7ff');
  A.play('freeze');grantAch('fire_extinguish');return true;}
function aimTarget(e){
  if(typeof decoy!=='undefined'&&decoy&&decoy.life>0&&dist2(e.x,e.y,decoy.x,decoy.y)<decoy.r*decoy.r)return{x:decoy.x,y:decoy.y,r:11,vx:0,vy:0};
  let best=null,bd=Infinity;
  for(const p of allLivingPlayers()){const d=dist2(e.x,e.y,p.x,p.y);if(d<bd){bd=d;best=p;}}
  return best||player;
}
function makeEnemy(type,x,y,wave){const t=ET[type],d=DIFFS[run?run.diff:'normal'],hm=(1+.075*(wave-1))*d.hp,sm=1+Math.min(.35,.015*(wave-1));
const e={type,x,y,r:t.r,hp:t.hp*hm,maxhp:t.hp*hm,spd:t.spd*sm,dmg:t.dmg,score:t.score,xp:t.xp,step:rand(6),atkCd:0,spawnT:.55,flash:0,kx:0,ky:0,wind:0,shootCd:rand(1.5,2.8),ph:rand(TAU),inWater:false,onIce:false,ivx:0,ivy:0,dead:false,hpShow:0,lunge:0,demo:false,wx:x,wy:y,wT:0,chgCd:rand(2,5),chg:0,cdx:0,cdy:0,tele:null,burn:0,burnDmg:0,freeze:0,shock:0,acidT:0,bleed:0,bleedDmg:0,stun:0,elite:false,iceCd:rand(.5,1.4),arm:null,gunCd:rand(3.2,4.5),lungeCd:rand(1,3.5),blasted:false,latched:false,latchT:0,latchPart:null,latchSide:1,latchBiteT:0,throwCd:rand(2,4),thrown:0,thrownMax:0,tvx:0,tvy:0,tz:0,heldBy:null,shardCd:rand(1.5,3)};
if(typeof NET!=='undefined'&&NET.active&&NET.isHost)e.netId=NET._nextNetId++;
if(type==='walker'||type==='runner'||type==='cryo')if(Math.random()<.15){e.intercept=true;e.leadT=rand(.35,.95);}
return e;}
function makeBoss(idx,x,y,wave){const b=BOSSES[Math.max(0,Math.min(BOSSES.length-1,idx))],d=DIFFS[run.diff],tier=Math.floor((wave-1)/5);let hp=b.hp*(1+tier*.85)*d.hp;
if(typeof NET!=='undefined'&&NET.active){const n=1+NET.remotePlayers.size;hp*=1+.75*(n-1);}
const eb={type:'boss',boss:b.id,name:b.name,col:b.col,skin:b.skin,shirt:b.shirt,x,y,r:b.r,hp,maxhp:hp,spd:b.spd*(1+tier*.06),dmg:26,score:400+120*tier,xp:220+60*tier,step:0,atkCd:2.4,spawnT:1.1,flash:0,kx:0,ky:0,ph:rand(TAU),inWater:false,onIce:false,ivx:0,ivy:0,dead:false,hpShow:99,isBoss:true,state:'idle',stateT:0,atk:null,tele:null,phase:1,tier,rams:0,burn:0,burnDmg:0,freeze:0,shock:0,acidT:0,bleed:0,bleedDmg:0,stun:0};
if(typeof NET!=='undefined'&&NET.active&&NET.isHost)eb.netId=NET._nextNetId++;
return eb;}
function pickType(w){const r=Math.random(),o=w>=11?.09:0;if(w>=11&&r<.09)return'thrower';if(w>=9&&r<o+.08)return'bomber';if(w>=6&&r<o+.18)return'cryo';if(w>=7&&r<o+.29)return'hound';if(w>=8&&r<o+.39)return'bloater';if(w>=7&&r<o+.51)return'spitter';if(w>=5&&r<o+.65)return'brute';if(w>=3&&r<o+.85)return'runner';return'walker';}
function spawnEnemy(type){
if(isRaidRun()){
  const p=raidSpawnPoint(38),e=makeEnemy(type,p.x,p.y,run.wave);
  e.spawnT=.35;e.wx=e.x;e.wy=e.y;
  if(run.wave>=4&&Math.random()<.09){e.elite=true;e.hp*=2.4;e.maxhp=e.hp;e.r*=1.14;e.score=Math.round(e.score*2.5);e.xp=Math.round(e.xp*2.5);e.dmg*=1.2;}
  enemies.push(e);burst(e.x,e.y,'dirt',6,90,.5,4,'#4a3a22');return;
}
for(let i=0;i<12;i++){const a=rand(TAU),d=rand(620,830),x=player.x+Math.cos(a)*d,y=player.y+Math.sin(a)*d;let bl=false;
if(isWater(x,y))continue;
eachSolid(x,y,34,()=>{bl=true;return true;});
if(!bl){const e=makeEnemy(type,x,y,run.wave);
if(run.wave>=4&&Math.random()<.09){e.elite=true;e.hp*=2.4;e.maxhp=e.hp;e.r*=1.14;e.score=Math.round(e.score*2.5);e.xp=Math.round(e.xp*2.5);e.dmg*=1.2;}
if(run.wave>=4&&(type==='walker'||type==='runner')&&Math.random()<.2)e.arm=Math.random()<.55?'pipe':'gun';
 if(type==='hound'&&run.wave>=10&&Math.random()<.25)e.arm='bomb';
 if(type==='brute'&&run.wave>=9&&Math.random()<.25)e.arm='riot';
 if(type==='cryo'&&run.wave>=10&&Math.random()<.25)e.arm='shard';
enemies.push(e);burst(x,y,'dirt',6,90,.5,4,'#4a3a22');return;}}}
function spawnBoss(){
if(isRaidRun()){
  const p=raidSpawnPoint(72),b=makeBoss(Math.floor(run.wave/5)-1,p.x,p.y,run.wave);
  b.spawnT=.6;enemies.push(b);run.boss=b;BAN(b.name,'ЭТАЖ '+run.wave+' · БОСС',b.col);A.play('roar');shake(.7);flash(.35,b.col);return;
}
const idx=Math.floor(run.wave/5)-1;let bx=null,by=null;
for(let i=0;i<12;i++){const a=rand(TAU),d=rand(600,760),x=player.x+Math.cos(a)*d,y=player.y+Math.sin(a)*d;let bl=false;
eachSolid(x,y,40,()=>{bl=true;return true;});
if(!bl&&!isWater(x,y)){bx=x;by=y;break;}}
if(bx===null){const a=rand(TAU);bx=player.x+Math.cos(a)*500;by=player.y+Math.sin(a)*500;
for(let i=0;i<12&&isWater(bx,by);i++){bx=lerp(bx,player.x,.25);by=lerp(by,player.y,.25);}}
const b=makeBoss(idx,bx,by,run.wave);
  enemies.push(b);run.boss=b;BAN(b.name,'БОСС ВОЛНЫ '+run.wave,b.col);A.play('roar');shake(.7);flash(.35,b.col);}
function selectW(i){if(i<0||i>=ws.length)return;if(houndSlotBlocked(i)){houndDry();return;}if(i===curW)return;if(loadoutW()[curW].kind!=='nuke'&&loadoutW()[curW].kind!=='orbital')ws[curW].rel=0;curW=i;player.slot=i;swapCd=.16;beamOn=false;A.play('swap');}
function startRel(){if(player&&(player.downed||player.dead))return;const w=loadoutW()[curW],s=ws[curW];if(houndSlotBlocked(houndCurrentSlot())){houndDry();return;}if(w.kind==='beam')return;if(s.rel>0||s.ammo>=magSize(w))return;
if(s.res!==null&&s.res<=0){A.play('dry');return;}s.rel=(w.kind==='nuke'||w.kind==='orbital')?w.rel:w.rel*st.rel;A.play('reload');}
function finishRel(){const w=loadoutW()[curW],s=ws[curW],need=magSize(w)-s.ammo;if(need<=0)return;
if(s.res===null)s.ammo=magSize(w);else{const t=Math.min(need,s.res);s.ammo+=t;s.res-=t;}A.play('ready');}
function effSpread(){const w=loadoutW()[curW];return w.spread+(w.id==='ak'||w.id==='lmg'?bloom:0);}
function damageBarrel(o,dmg){
if(o.dead)return;
if(typeof NET!=='undefined'&&NET.active&&!NET.isHost&&isBaseRun()){
  if(typeof NET.send==='function')NET.send('b_hit_prop',{x:Math.round(o.x),y:Math.round(o.y),kind:o.kind,dmg:Math.round(dmg),tool:'bullet'});
  return;
}
o.hp-=dmg;o.flash=.12;
if(o.kind==='crate'){o.shake=.2;A.play('chopWood');burst(o.x,o.y,'dirt',3,110,.28,2.5,'#9c7342');
if(o.hp<=0){o.dead=true;netPropBreak(o);const oc=chunkAt(Math.floor(o.x/CH),Math.floor(o.y/CH));if(oc)oc.dirty=true;A.play('break');burst(o.x,o.y,'dirt',10,150,.6,4,'#8a6238');if(isBaseRun()&&Math.random()<.7){addResource('chip',1+Math.floor(Math.random()*2),o.x,o.y-14);addResource('wood',3,o.x,o.y-30);}if(Math.random()<.4)drop(Math.random()<.7?'ammo':'medkit',o.x,o.y);}return;}
burst(o.x,o.y,'spark',3,120,.25,2,'#ffb020');
if(o.hp<=0){o.dead=true;netPropBreak(o);const oc=chunkAt(Math.floor(o.x/CH),Math.floor(o.y/CH));if(oc)oc.dirty=true;explode(o.x,o.y,110,95,'Баррель',{hurt:32,col:'#ff9a3c'});
if(!isWater(o.x,o.y)){pool(o.x,o.y,68,2.8,'fire');for(const e of enemies){if(!e.dead&&dist2(o.x,o.y,e.x,e.y)<90*90){e.burn=2.5;e.burnDmg=10*st.dmg*(S.skin==='inferno'?1.15:1);}}}}}
function inSector(x,y,dir,range,arc,tx,ty,rad){const dx=tx-x,dy=ty-y,d=Math.hypot(dx,dy);
if(d>range+(rad||0))return false;if(d<1)return true;
const diff=Math.atan2(Math.sin(Math.atan2(dy,dx)-dir),Math.cos(Math.atan2(dy,dx)-dir));
return Math.abs(diff)<=arc/2+Math.atan2(rad||0,Math.max(d,1));}
function freezeArea(x,y,r,dur,friendly){const time=dur*(friendly&&S.skin==='cryohunter'?1.2:1);for(const e of enemies){if(e.dead)continue;
if(dist2(x,y,e.x,e.y)<Math.pow(r+e.r,2)){e.freeze=Math.max(e.freeze||0,time);burst(e.x,e.y,'frost',6,130,.5,3.5,'#9be7ff');}}}
function damageProp(o,dmg,tool){if(!o||o.dead||o.broken||o.hp===undefined)return false;
  if(typeof NET!=='undefined'&&NET.active&&!NET.isHost&&isBaseRun()){
    if(typeof NET.send==='function')NET.send('b_hit_prop',{x:Math.round(o.x),y:Math.round(o.y),kind:o.kind,dmg:Math.round(dmg),tool:tool||'chop'});
    return false;
  }
  registerHit();
  if(o.kind==='lamp'){
 o.hp-=dmg;o.flash=.16;o.shake=.22;
 burst(o.x,o.y-o.h*rand(.4,.8),'spark',5,180,.3,2.4,'#ffe9a0');
 if(o.hp>0){A.play('meleeHit');return false;}
 o.broken=true;o.solid=false;o.hp=0;o.shake=0;netPropBreak(o);
 const oc=chunkAt(Math.floor(o.x/CH),Math.floor(o.y/CH));if(oc)oc.dirty=true;
 burst(o.x,o.y-o.h*.55,'spark',14,240,.55,3,'#ffe9a0');
 burst(o.x,o.y-o.h*.2,'smoke',4,100,.8,6,'#555');
 A.play('glass');shake(.12);return true;}
 if(isBaseRun()){
  const rx=o.x,ry=o.y-(o.size||20)*.4;
  if(o.kind==='tree'||o.kind==='cactus')addResource('wood',2,rx,ry);
  else if(o.kind==='boulder')addResource('stone',2,rx,ry);
 }
 o.hp-=dmg;o.flash=.16;o.shake=.22;
 const saw=tool==='saw';
 if(o.kind==='boulder')chips(o.x,o.y,5,190,.55,3.2,'#85929e');
 else if(o.kind==='cactus'){chips(o.x,o.y-o.size*.45,5,140,.5,2.6,'#2e8b3c');
 if(saw){chips(o.x,o.y-o.size*.45,6,210,.45,2.8,'#b8c47a');burst(o.x,o.y-o.size*.55,'leaf',10,170,.8,3.5,'#7bc86c');}}
 else if(o.kind==='tree'){const lc=o.style==='autumn'?'#e68a1e':o.style==='acacia'?'#739434':o.style==='snowpine'?'#dce8f0':o.style==='pine'?'#1e5731':'#2e8b3c';
 chips(o.x,o.y-o.th*.35,5,140,.5,2.6,'#7a4a22');burst(o.x,o.y-o.th*.55,'leaf',7,120,.9,3.5,lc);
 if(saw){chips(o.x,o.y-o.th*.35,8,190,.5,3,'#d9b86c');burst(o.x,o.y-o.th*.55,'leaf',12,170,1,4,lc);}}
  A.play(o.kind==='boulder'?'mineRock':o.kind==='tree'&&!saw?'chopWood':saw?'chainsaw':'meleeHit');

if(o.hp>0)return false;
  o.dead=true;o.shake=0;netPropBreak(o);
  const oc=chunkAt(Math.floor(o.x/CH),Math.floor(o.y/CH));if(oc)oc.dirty=true;
if(o.kind==='boulder'){
A.play('rockBreak');chips(o.x,o.y,18,270,.9,5,'#85929e');burst(o.x,o.y,'dirt',14,190,.8,5,'#6b6250');
const ORE={diamond:['#5dade2',500,60],gold:['#f1c40f',350,45],iron:['#d5dbdb',220,30],copper:['#d35400',140,20]};
const info=ORE[o.ore];
  if(info){if(run){run.score+=info[1];run.xp+=info[2];}addXp(info[2]);
  FL(o.x,o.y-o.size*.8,'+Руда!',info[0],true);A.play('up');}
if(isBaseRun()){
  addResource('stone',6,o.x,o.y-o.size*.5);
  if(o.ore){addResource('ore',3+Math.floor(Math.random()*4),o.x+12,o.y-o.size*.4);if(o.ore==='diamond')addResource('chip',1,o.x-12,o.y-o.size*.4);}
}
if(Math.random()<.4)drop(choice(['medkit','ammo']),o.x+rand(-12,12),o.y+rand(-12,12));}
else if(o.kind==='cactus'){
chips(o.x,o.y-o.size*.45,16,220,.8,4,'#2e8b3c');burst(o.x,o.y-o.size*.55,'leaf',14,180,.8,4,'#7bc86c');}
else if(o.kind==='tree'){
const lc=o.style==='autumn'?'#e68a1e':o.style==='acacia'?'#739434':o.style==='snowpine'?'#dce8f0':o.style==='pine'?'#1e5731':'#2e8b3c';
chips(o.x,o.y-o.th*.4,14,220,.8,4,'#7a4a22');burst(o.x,o.y-o.th*.65,'leaf',26,220,1.5,5,lc);
burst(o.x,o.y,'dirt',10,140,.8,4,'#4d331d');
const c=chunkAt(Math.floor(o.x/CH),Math.floor(o.y/CH));
if(c){c.objs.push({kind:'stump',x:o.x,y:o.y,size:o.size*.42,hitR:o.size*.18,solid:false,ph:rand(TAU),flash:0,rustle:0});c.dirty=true;}
if(isBaseRun())addResource('wood',8,o.x,o.y-o.th*.5);}
shake(.12);A.play(o.kind==='tree'?'treeFall':'break');return true;}
function igniteFoliage(o,strong){
 if(!o||o.dead||o.broken)return false;
 if(o.kind==='leafpile'){
 o.burning=true;o.rustle=1;
 if(strong)pool(o.x,o.y,44,2.5,'fire');
 burst(o.x,o.y,'fire',strong?12:7,190,.7,4,'#ff6a2a');
 burst(o.x,o.y,'leaf',strong?14:8,200,.9,4,choice(['#b06a28','#c47a2e','#d4883a']));
 LT(o.x,o.y,strong?100:70,.7,.2);A.play('bush');return true;}
 if(o.kind==='bush'&&o.style!=='snow'){
 o.burning=true;o.dead=true;
 const oc=chunkAt(Math.floor(o.x/CH),Math.floor(o.y/CH));if(oc)oc.dirty=true;
 burst(o.x,o.y,'spark',strong?14:8,230,.55,3,'#ff9a3c');
 burst(o.x,o.y,'ember',strong?10:6,160,.7,3.5,'#ff6a2a');
 burst(o.x,o.y,'leaf',strong?12:6,180,.8,4,'#6b4423');
 LT(o.x,o.y,90,.7,.2);A.play('bush');return true;}
 return false;}
function detonateNade(g){if(g.visual){g.dead=true;return;}const t=g.nadeType||'frag',x=g.x,y=g.y,r=g.blast||100,d=g.dmg||0;g.dead=true;
raidLiftRadio(x,y);
if(t==='molotov'){
if(isWater(x,y)){A.play('water');burst(x,y,'blood',10,140,.5,3.5,'#74b9ff');
for(let i=0;i<3;i++)ripples.push({x,y,r:8+i*12,life:.7+i*.15,t:0});return;}
explode(x,y,r*.5,d,g.weapon,{small:true,hurt:false,knock:false,col:'#ff6a2a'});
pool(x,y,r,6,'fire');burst(x,y,'fire',20,220,.7,6,'#ff6a2a');A.play('glass');LT(x,y,r*1.4,.8,.3);
for(const o of nearObjs(x,y,r))if(!o.dead&&dist2(x,y,o.x,o.y)<r*r)igniteFoliage(o,true);return;}
if(t==='cryo'){explode(x,y,r,d,g.weapon,{frost:true,knock:false,col:'#9be7ff'});freezeArea(x,y,r,3.5,true);return;}
if(t==='acid'){explode(x,y,r*.55,d,g.weapon,{small:true,hurt:false,knock:false,col:'#a8d84f'});
pool(x,y,r,8,'acid');for(const e of enemies){if(e.dead||dist2(x,y,e.x,e.y)>Math.pow(r+e.r,2))continue;e.acidT=Math.max(e.acidT||0,3);burst(e.x,e.y,'acid',4,120,.35,3,'#a8d84f');}A.play('acid');return;}
if(t==='cluster'){explode(x,y,r,d,g.weapon,{kind:t,col:'#a8ff3a'});A.play('cluster');
for(let i=0;i<6;i++){const a=TAU/6*i+rand(-.25,.25),sp=rand(120,230);
grens.push({x:x+Math.cos(a)*12,y:y+Math.sin(a)*12,vx:g.vx+Math.cos(a)*sp,vy:g.vy+Math.sin(a)*sp,z:8,vz:rand(140,260),fuse:.45,rot:rand(TAU),weapon:g.weapon,dmg:55,blast:65,nadeType:'frag',mine:false,armed:false});}
return;}
if(t==='decoy'){if(typeof decoy!=='undefined')decoy={x,y,r:420,life:4.5,max:4.5};
A.play('decoy');FL(x,y-14,'Голограмма','#5ce1e6',true);LT(x,y,280,.9,.5);burst(x,y,'frost',14,180,.6,4,'#5ce1e6');return;}
explode(x,y,r,d,g.weapon,t==='mine'?{col:'#ffb020',kind:t}:{kind:t});
if(t==='mine'){shake(.8);flash(.25,'#ffb020');}}
function executeMeleeHit(attacker,dir,w,dmgMul,critChance,saberSuper){
  if(!attacker||!w||typeof enemies==='undefined')return 0;
  const ax=attacker.x,ay=attacker.y,nx=Math.cos(dir),ny=Math.sin(dir);
  const isLocal=attacker===player;
  const skin=attacker.skin||(typeof S!=='undefined'?S.skin:'survivor');
  const doomD=skin==='doom'?1.1:1;
  const mul=(typeof dmgMul==='number'?dmgMul:(typeof st!=='undefined'&&st?st.dmg:1))*doomD*(isLocal&&typeof st!=='undefined'&&st&&st.melee?st.melee:1);
  const chain=w.id==='chainsaw'||w.kind==='chainsaw',guard=w.id==='shield'||w.kind==='shield';
  const nearCam=isLocal||typeof cam==='undefined'||dist2(ax,ay,cam.x,cam.y)<900*900;
  const crit=!isLocal&&Math.random()<(critChance||0);
  let hits=0;
  if(saberSuper){
    if(!isLocal){A.play('saberSuper');flash(.28,'#3fd6ff');shake(.45);
      P({type:'ring',x:ax,y:ay,vx:0,vy:0,life:.55,size:215,col:'#3fd6ff',ph:0,rot:0,vr:0,z:0,vz:0});
      P({type:'ring',x:ax,y:ay,vx:0,vy:0,life:.4,size:155,col:'#ff4fa0',ph:0,rot:0,vr:0,z:0,vz:0});}
    for(const e of enemies){if(e.dead)continue;const ex=e.x-ax,ey=e.y-ay,ed=Math.hypot(ex,ey)||1;
      if(ed>210+e.r)continue;const kx=ex/ed,ky=ey/ed;e.kx+=kx*380;e.ky+=ky*380;
      hurtEnemy(e,w.dmg*1.6*mul,w.name+' · разрез',kx,ky,true);burst(e.x,e.y,'frost',6,150,.35,3,'#9be7ff');}
    for(const s2 of eshots){if(s2.dead||s2.friendly)continue;
      if(dist2(ax,ay,s2.x,s2.y)>210*210)continue;burst(s2.x,s2.y,'frost',5,140,.3,2.5,'#ffd23f');s2.dead=true;}
    const wx=ax+nx*22,wy=ay+ny*22;
    bullets.push({x:wx,y:wy,px:wx,py:wy,vx:nx*820,vy:ny*820,life:.68,dmg:w.dmg*1.8*mul,kind:'saberwave',blast:0,splash:0,col:'#3fd6ff',r:34,weapon:w.name+' · разрез',pierce:99,hit:[],dead:false,t:0,owner:attacker});
    burst(wx,wy,'frost',12,240,.45,4,'#ffffff');}
  if(guard){
    if(!isLocal){A.play('shield');burst(ax+nx*22,ay+ny*22,'spark',12,210,.4,3,'#9be7ff');LT(ax,ay,100,.8,.14);
      P({type:'ring',x:ax+nx*34,y:ay+ny*34,vx:0,vy:0,life:.32,size:75,col:'#9be7ff',ph:0,rot:0,vr:0,z:0,vz:0,a0:dir-w.arc/2,a1:dir+w.arc/2});}
    if(attacker.shieldT!==undefined)attacker.shieldT=.55;
    const clearR=75;
    for(const z of pools){if(z.life<=0||(z.type!=='fire'&&z.type!=='acid'))continue;
      if(!inSector(ax,ay,dir,clearR,w.arc,z.x,z.y,Math.min(z.r,30)))continue;
      const fire=z.type==='fire';z.r*=fire?.45:.6;z.life*=fire?.35:.5;
      burst(z.x,z.y,fire?'smoke':'acid',8,150,.6,5,fire?'#dff3ff':'#a8d84f');
      if(z.r<12||z.life<.4)z.life=0;}
    pools=pools.filter(z=>z.life>0);}
  for(const e of enemies){if(e.dead||e.spawnT>0)continue;
    if(!inSector(ax,ay,dir,w.range,w.arc,e.x,e.y,e.r))continue;
    hits++;if(!e.isBoss){e.kx+=nx*(w.knock||150);e.ky+=ny*(w.knock||150);}
    if(w.bleed){e.bleed=3;e.bleedDmg=w.bleed/3;}
    if(w.id==='lightsaber'){e.burn=2.5;e.burnDmg=14*mul;}
    if(w.stun)e.stun=Math.max(e.stun||0,w.stun);
    hurtEnemy(e,w.dmg*mul*(crit?2.2:1),w.name,nx,ny,!isLocal);if(chain)burst(e.x,e.y,'blood',8,220,.45,4.5,'#a02428');}
  if(w.slam){P({type:'ring',x:ax,y:ay,vx:0,vy:0,life:.45,size:w.slam*1.2,col:w.col,ph:0,rot:0,vr:0,z:0,vz:0});
    burst(ax,ay,'dirt',20,280,.7,6,'#6b6250');if(nearCam){shake(.45);flash(.12,w.col);A.play('slam');}
    for(const e of enemies){if(e.dead||e.spawnT>0)continue;const d=Math.hypot(e.x-ax,e.y-ay);
      if(d<w.slam+e.r){e.stun=Math.max(e.stun||0,1.2);hurtEnemy(e,w.dmg*.55*mul,w.name+' · волна',(e.x-ax)/(d||1),(e.y-ay)/(d||1),true);hits++;}}}
  if(w.deflect){let def=0;
    for(const s2 of eshots){if(s2.dead||s2.friendly||!inSector(ax,ay,dir,w.range,w.arc,s2.x,s2.y,6))continue;
      let best=null,bd=Infinity;
      for(const e of enemies){if(e.dead||e.spawnT>0)continue;const dd=dist2(s2.x,s2.y,e.x,e.y);if(dd<bd){bd=dd;best=e;}}
      const a=best?Math.atan2(best.y-s2.y,best.x-s2.x):dir+Math.PI,sp=Math.hypot(s2.vx,s2.vy)||320;
      s2.vx=Math.cos(a)*sp*1.1;s2.vy=Math.sin(a)*sp*1.1;s2.friendly=true;s2.dmg=Math.max(24,(s2.dmg||12)*2);s2.life=2.5;
      burst(s2.x,s2.y,'frost',7,150,.35,2.5,'#9be7ff');def++;}
    if(def){if(nearCam)A.play('deflect');hits+=def;LT(ax,ay,90,.7,.12);}}
  for(const o of nearObjs(ax,ay,w.range+40)){if(o.dead||o.hp===undefined)continue;
    if(!inSector(ax,ay,dir,w.range,w.arc,o.x,o.y,o.hitR||o.size*.5))continue;
    if(o.kind==='barrel'){
      if(w.id==='bat'||w.id==='shield'){o.vx=nx*420;o.vy=ny*420;o.pushed=true;damageBarrel(o,10);burst(o.x,o.y,'spark',5,140,.25,2,'#ffb020');}
      else{damageBarrel(o,w.dmg);}
      hits++;continue;}
    if(o.kind==='crate'){damageBarrel(o,w.dmg);hits++;continue;}
    if(o.kind==='boulder'&&w.mine&&damageProp(o,w.dmg,'mine'))hits++;
    else if((o.kind==='tree'||o.kind==='cactus')&&w.chop&&damageProp(o,w.dmg,chain?'saw':'chop'))hits++;
    else if(o.kind==='lamp'&&damageProp(o,w.dmg,'melee'))hits++;}
  if(isLocal&&isRaidRun()&&raidFloor&&raidFloor.easterTerminal&&!raidFloor.easterTerminal.used){
    const t=raidFloor.easterTerminal;
    if(inSector(ax,ay,dir,w.range,w.arc,t.x,t.y,t.r)){activateRaidTerminal();hits++;}
  }
  if(hits){if(nearCam)A.play('meleeHit');if(isLocal){shake(.09);if(run){run.hits++;S.account.hits++;}}}
  return hits;
}
function swingMelee(w,s){
  const dir=player.dir,nx=Math.cos(dir),ny=Math.sin(dir),dur=Math.min(.32,w.cd*.85)*(S.skin==='ronin'?.88:1);
  const chain=w.id==='chainsaw'||w.kind==='chainsaw',guard=w.id==='shield'||w.kind==='shield';
  if(!guard&&!chain)player.swingSide=-(player.swingSide||-1);
  const side=player.swingSide||1;
  const guest=typeof NET!=='undefined'&&NET.active&&!NET.isHost;
  const saberSuper=w.id==='lightsaber'&&(player.saberCharge||0)>=12;
  if(saberSuper){player.saberCharge=0;A.play('saberSuper');flash(.28,'#3fd6ff');shake(.45);
    P({type:'ring',x:player.x,y:player.y,vx:0,vy:0,life:.55,size:215,col:'#3fd6ff',ph:0,rot:0,vr:0,z:0,vz:0});
    P({type:'ring',x:player.x,y:player.y,vx:0,vy:0,life:.4,size:155,col:'#ff4fa0',ph:0,rot:0,vr:0,z:0,vz:0});}
  s.ammo=magSize(w);s.cd=w.cd*st.rof*(S.skin==='ronin'?.88:1);player.sw={t:0,dur,dir,arc:w.arc,side};
  meleeFx.push({x:player.x,y:player.y,dir,arc:w.arc,range:w.range,t:0,dur:Math.min(.34,w.cd),col:w.col,side,saber:w.id==='lightsaber'});
  if(!chain)A.play(w.id==='lightsaber'?'saberSwing':w.id==='sword'||w.id==='machete'?'bladeSwing':w.id==='hammer'||guard?'heavySwing':'swing');shake(w.shake||.04);player.kx-=nx*(w.kick||0)*.15;player.ky-=ny*(w.kick||0)*.15;
  if(chain){A.play('chainsaw');burst(player.x+nx*w.range*.4,player.y+ny*w.range*.4,'blood',12,240,.5,5,'#a02428');}
  if(guard){A.play('shield');player.shieldT=.55;burst(player.x+nx*22,player.y+ny*22,'spark',12,210,.4,3,'#9be7ff');LT(player.x,player.y,100,.8,.14);
    P({type:'ring',x:player.x+nx*34,y:player.y+ny*34,vx:0,vy:0,life:.32,size:75,col:'#9be7ff',ph:0,rot:0,vr:0,z:0,vz:0,a0:dir-w.arc/2,a1:dir+w.arc/2});}
  if(guest){
    if(typeof NET!=='undefined'&&NET.active&&typeof NET.send==='function')NET.send('p_melee',{id:currentPlayerKey(),x:Math.round(player.x),y:Math.round(player.y),dir:+(player.dir.toFixed(3)),wId:w.id,dmgMul:st.dmg,crit:st.crit,saberSuper});
  }else{
    executeMeleeHit(player,dir,w,st.dmg,st.crit,saberSuper);
    if(typeof NET!=='undefined'&&NET.active&&typeof NET.send==='function')NET.send('p_fire',{id:currentPlayerKey(),x:Math.round(player.x),y:Math.round(player.y),dir:+(player.dir.toFixed(3)),wId:w.id});
  }
}
function explode(x,y,r,dmg,src,o){o=o||{};if(S.skin==='isotope')r*=1.15;
if(typeof NET!=='undefined'&&NET.active&&NET.isHost&&!o.fxOnly&&typeof NET.send==='function'){
  const payload={x:Math.round(x),y:Math.round(y),r:Math.round(r),src:src||'',o:{}};
  for(const k in o){const v=o[k];if(typeof v==='number'||typeof v==='string'||typeof v==='boolean')payload.o[k]=v;}
  NET.send('fx_explode',payload);
}
const kind=o.kind||'frag',onWater=!o.frost&&isWater(x,y);let iceHit=isIce(x,y),ihx=x,ihy=y;
if(kind==='rpg'||kind==='launcher')raidLiftRadio(x,y);
if(!iceHit)for(let i=0;i<8&&!iceHit;i++){const a=TAU/8*i,cc=Math.cos(a),ss=Math.sin(a);for(let q=r*.25;q<=r*.75;q+=r*.25){if(isIce(x+cc*q,y+ss*q)){ihx=x+cc*q;ihy=y+ss*q;iceHit=true;break;}}}
LT(x,y,r*1.8,1,.34);
const R=(sz,col,life)=>P({type:'ring',x,y,vx:0,vy:0,life:life||.42,size:sz,col,ph:0,rot:0,vr:0,z:0,vz:0});
const Z=(a,d,col,life)=>zaps.push({x1:x,y1:y,x2:x+Math.cos(a)*d,y2:y+Math.sin(a)*d,life,max:life,col});
const fan=(n,sp,sz,c1,c2)=>{const base=rand(TAU);for(let i=0;i<n;i++){const a=base+rand(-.7,.7),s=rand(sp*.55,sp);P({type:'spark',x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:rand(.2,.42),size:rand(sz*.65,sz),col:i%2?c1:c2,ph:0,rot:0,vr:0,z:0,vz:0});}};
if(o.nuke){R(r*1.45,'#ffffff',.62);R(r*1.15,o.col||'#a8ff3a',.5);R(r*.82,'#ffd23f',.42);R(r*.5,'#ffffff',.34);burst(x,y,'void',20,460,.8,6,'#a8ff3a');}
else if(kind==='nova'){R(r*1.3,'#ffffff',.5);R(r*1.05,'#3fd6ff',.42);R(r*.75,'#b06bff',.34);burst(x,y,'void',24,420,.7,5,'#b06bff');burst(x,y,'frost',20,320,.6,4,'#9be7ff');}
else if(kind==='grav'){R(r*1.15,'#ff4fa0',.4);R(r*.8,'#b06bff',.34);burst(x,y,'void',18,280,.6,4,'#ff4fa0');for(let i=0;i<3;i++)Z(rand(TAU),r*rand(.55,1),'#b06bff',.16);}
else if(kind==='blackhole'){R(r*1.12,'#b06bff',.55);R(r*.78,'#7d5cff',.48);R(r*.42,'#05030a',.34);
burst(x,y,'void',18,r*2.2,.7,6,'#b06bff');flash(.14,'#05030a');
for(let i=0;i<6;i++){const a=rand(TAU),d=r*rand(.6,1.15);zaps.push({x1:x+Math.cos(a)*d,y1:y+Math.sin(a)*d,x2:x,y2:y,life:.18,max:.18,col:i%2?'#b06bff':'#7d5cff'});}}
else if(kind==='rpg'){R(r*1.2,'#ff5d40',.42);R(r*.85,'#ffd23f',.3);burst(x,y,'smoke',16,120,1.3,11,'#2c2c2c');}
else if(kind==='mine'){R(r*1.1,'#ff5040',.32);fan(22,480,3.4,'#ffffff','#ffd23f');}
else if(kind==='plasma'){for(let i=0;i<2;i++)Z(rand(TAU),r*rand(.4,.9),'#b06bff',.14);burst(x,y,'void',8,220,.45,3.5,'#b06bff');R(r*1.15,onWater?'#e8f6ff':(o.col||'#b06bff'),.42);}
else{R(r*1.15,onWater?'#e8f6ff':(o.col||'#ffb020'),.42);if(!o.frost)fan(14,430,3,'#ffd23f','#ffffff');}
burst(x,y,kind==='blackhole'?'void':(o.frost?'frost':'fire'),o.small?7:18,o.small?150:270,.45,o.small?5:9,o.col||(kind==='blackhole'?'#b06bff':(o.frost?'#9be7ff':'#ff9a3c')));
if(onWater){burst(x,y,'blood',o.small?10:24,o.small?180:320,.6,o.small?3.5:5.5,'#74b9ff');
burst(x,y,'smoke',o.small?5:12,95,.9,o.small?6:11,'#dff3ff');
for(let i=0;i<5;i++)ripples.push({x:x+rand(-10,10),y:y+rand(-10,10),r:12+i*14,life:.9+i*.2,t:0});
for(let i=0;i<16;i++){const a=rand(TAU),sp=rand(10,55);P({type:'drop',x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,life:rand(.9,1.2),size:rand(3,6),col:i%2?'#74b9ff':'#ffffff',ph:0,rot:0,vr:0,z:rand(4,14),vz:rand(340,560)});}
pools=pools.filter(z=>!(z.type==='fire'&&dist2(x,y,z.x,z.y)<r*r));}
else if(o.frost){
for(const z of pools){if(z.type!=='fire'||z.life<=0||dist2(x,y,z.x,z.y)>=r*r)continue;
burst(z.x,z.y,'smoke',10,110,.8,7,'#dff3ff');z.life=0;}
pools=pools.filter(z=>z.life>0);}
else if(kind!=='nova'&&kind!=='rpg'&&kind!=='blackhole'){const bw=biomeInfo(x,y).w,dust=bw.desert>.45||bw.savanna>.45?'#d9b86c':bw.snow>.5?'#dce8f0':'#555';
burst(x,y,'smoke',o.small?4:10,90,1.1,o.small?6:10,dust);
if(bw.snow>.5)burst(x,y,'frost',o.small?4:8,110,.7,o.small?2.5:3.5,'#dce8f0');}
if(kind==='rpg')burst(x,y,'spark',12,360,.35,3,'#ffd23f');
if(!onWater&&(kind==='frag'||kind==='launcher'||kind==='rpg'||kind==='mine'))burst(x,y,'ember',o.small?8:22,o.small?190:340,.85,o.small?2.4:3.6,o.frost?'#9be7ff':'#ff7a2a');
if(!onWater){for(let i=0;i<8;i++){const a=TAU/8*i,sx=Math.cos(a),sy=Math.sin(a);if(!isWater(x+sx*r*.75,y+sy*r*.75))continue;let wx=x,wy=y;
for(let q=.1;q<=r*.75;q+=.1){if(isWater(x+sx*q,y+sy*q)){wx=x+sx*q;wy=y+sy*q;break;}}
P({type:'ring',x:wx,y:wy,vx:0,vy:0,life:.32,size:r*.5,col:'#e8f6ff',ph:0,rot:0,vr:0,z:0,vz:0,a0:a-Math.PI/3,a1:a+Math.PI/3});
for(let j=0;j<3;j++)ripples.push({x:wx+rand(-5,5),y:wy+rand(-5,5),r:6+j*9,life:.65+j*.15,t:0,a0:a-Math.PI/2,a1:a+Math.PI/2});
for(let j=0;j<(o.small?5:9);j++){const sa=a+rand(-.4,.4),sp=rand(90,240);P({type:'blood',x:wx,y:wy,vx:Math.cos(sa)*sp,vy:Math.sin(sa)*sp,life:rand(.25,.5),size:rand(2,4.5),col:'#74b9ff',ph:0,rot:0,vr:0,z:0,vz:0});}}}
if(!o.frost&&!onWater&&(kind==='frag'||kind==='launcher'||kind==='rpg'||kind==='mine')){const sn=o.small?6:8+Math.floor(Math.random()*3);
for(let i=0;i<sn;i++){const a=rand(TAU),sp=rand(120,320);P({type:'rock',x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,life:rand(.5,.9),size:rand(2.2,4.2),col:'#ff9a3c',ph:0,rot:rand(TAU),vr:rand(-9,9),z:rand(2,8),vz:rand(150,300)});}}
if(!o.small){vib(o.nuke?[80,50,140]:25);if(!onWater&&!o.nuke)scorch(x,y,r);if(!o.nuke){shake(.5);A.play(o.frost?'freeze':onWater?'boomWater':'boom');flash(.12,kind==='blackhole'?'#05030a':(onWater?'#dff3ff':(o.col||'#ffb020')));}if(!onWater&&darkness()>.25)LT(x,y,r*1.25,.65,.55);}else{shake(.12);A.play('plasma');}
if(iceHit){iceHoles.push({x:ihx,y:ihy,r:Math.min(r*.75,110),life:10,max:10});
burst(ihx,ihy,'frost',o.small?8:18,o.small?180:300,.7,o.small?3.5:5.5,'#dff3ff');
for(let i=0;i<4;i++)ripples.push({x:ihx+rand(-8,8),y:ihy+rand(-8,8),r:10+i*13,life:.8+i*.15,t:0});
for(let i=0;i<(o.small?8:14);i++){const a=rand(TAU),sp=rand(60,220);P({type:'drop',x:ihx,y:ihy,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,life:rand(.5,.9),size:rand(3,6),col:i%2?'#9be7ff':'#ffffff',ph:0,rot:0,vr:0,z:rand(3,10),vz:rand(220,420)});}}
let any=false;
if(!o.fxOnly)for(const e of enemies){if(e.dead)continue;const d=Math.hypot(e.x-x,e.y-y);
if(d<=r+e.r){any=true;const fall=Math.max(.35,1-(d/(r+15))*.65),kn=(e.isBoss?60:e.type==='brute'?120:340)*(1-d/(r+40)),nx=d>0?(e.x-x)/d:1,ny=d>0?(e.y-y)/d:0;
e.kx+=nx*kn;e.ky+=ny*kn;hurtEnemy(e,dmg*fall,src,nx,ny,true);}}
if(!o.fxOnly&&any&&run){run.hits++;S.account.hits++;hitT=.15;}
if(!o.fxOnly)eachSolid(x,y,r+20,s=>{if((s.kind==='barrel'||s.kind==='crate')&&dist2(x,y,s.x,s.y)<r*r)damageBarrel(s,dmg*.7);return false;});
const pd=Math.hypot(player.x-x,player.y-y),safe=player.inv>0||player.dashT>0;
if(o.hurt&&!o.fxOnly)for(const lp of allLivingPlayers()){const lpD=Math.hypot(lp.x-x,lp.y-y);if(lpD<r)damagePlayer(o.hurt*Math.max(.3,1-lpD/r),'',lp);}
if(!o.fxOnly&&o.knock!==false&&pd<r*1.3&&pd>0&&(!o.nuke||!safe)){const kn=300*(1-pd/(r*1.3))*(build.juggernaut?.15:1);player.kx+=(player.x-x)/pd*kn;player.ky+=(player.y-y)/pd*kn;}
for(const obj of nearObjs(x,y,r*1.45)){if(obj.dead)continue;const d=Math.hypot(obj.x-x,obj.y-y);
if(obj.kind==='tree'||obj.kind==='cactus'){obj.shake=Math.max(obj.shake||0,.28);
if(obj.kind==='tree'&&d<r*1.2){const lc=obj.style==='autumn'?'#e68a1e':obj.style==='acacia'?'#739434':obj.style==='snowpine'?'#dce8f0':obj.style==='pine'?'#1e5731':'#2e8b3c';
burst(obj.x,obj.y-obj.th*.5,obj.style==='snowpine'?'frost':'leaf',4,90,.8,3.2,lc);}}
else if(obj.kind==='bush'||obj.kind==='leafpile'){obj.rustle=1;
if(!o.fxOnly&&!o.frost&&!onWater&&dist2(x,y,obj.x,obj.y)<r*r)igniteFoliage(obj,!o.small);}
else if(!o.fxOnly&&obj.kind==='lamp'&&dist2(x,y,obj.x,obj.y)<r*r)damageProp(obj,dmg*.6,'blast');}
for(const k of pickups){if(k.kind!=='medkit'&&k.kind!=='ammo')continue;const d=Math.hypot(k.x-x,k.y-y);
if(d>0&&d<r*1.2){const push=(1-d/(r*1.2))*42;k.x+=(k.x-x)/d*push;k.y+=(k.y-y)/d*push;}}}
function detonateBomber(e){if(e.blasted)return;e.blasted=true;explode(e.x,e.y,95,75,'Подрывник',{hurt:22,col:'#ff6a2a'});}
function archonChain(){if(S.skin!=='archon'||!run||!player)return;const now=run.time||0;if(player.archonAt+5>now)return;player.archonAt=now;
let src={x:player.x,y:player.y},hit=[],any=false;
for(let i=0;i<3;i++){let best=null,bd=210*210;
for(const e of enemies){if(e.dead||hit.includes(e))continue;const dd=dist2(src.x,src.y,e.x,e.y);if(dd<bd){bd=dd;best=e;}}
if(!best)break;zaps.push({x1:src.x,y1:src.y,x2:best.x,y2:best.y,life:.22,max:.22,col:'#3fd6ff'});
best.shock=Math.max(best.shock||0,1.4);hurtEnemy(best,14*st.dmg,'Гроза Архонта',0,0,true);hit.push(best);src={x:best.x,y:best.y};any=true;}
if(any){A.play('tesla');flash(.12,'#3fd6ff');}}
function hurtEnemy(e,dmg,weapon,dx,dy,noChain){if(e.dead)return;registerHit();let d=dmg,crit=false;
if(!noChain&&Math.random()<st.crit){d*=st.critMul;crit=true;}
if(e.freeze>0)d*=1.4;
if(e.acidT>0)d*=1.15;
if(e.type==='brute'&&e.arm==='riot'&&player&&(dx||dy)){const fx=player.x-e.x,fy=player.y-e.y,fl=Math.hypot(fx,fy)||1,dl=Math.hypot(dx,dy)||1;if((dx*fx+dy*fy)/(dl*fl)<-.35){d*=.65;A.play('bounce');}}
e.hp-=d;e.flash=.1;e.hpShow=1.4;
if(st.ls>0&&player.hp<player.maxhp){player.hp=Math.min(player.maxhp,player.hp+d*st.ls);
if(Math.random()<.25)P({type:'heal',x:player.x+rand(-8,8),y:player.y-10,vx:0,vy:-30,life:.5,size:5,col:'#46e08a',ph:0,rot:0,vr:0,z:0,vz:0});}
if(S.settings.dmg)FL(e.x+rand(-8,8),e.y-e.r-8,String(Math.round(d)),crit?'#ffb020':e.freeze>0?'#9be7ff':'#ffffff',crit);
burst(e.x,e.y,'blood',crit?5:3,130,.4,3.5,'#a02428');hitT=.12;A.play(crit?'crit':'hit');
if(!noChain&&st.expl>0&&Math.random()<st.expl&&e.hp>0)explode(e.x,e.y,52,d*.5,'Разрывные',{knock:false,col:'#ff9a3c',small:true});
if(e.hp<=0)killEnemy(e,weapon);}
function killEnemy(e,weapon){if(e.dead)return;e.dead=true;if(e.latched){if(player&&player.latchedBy===e)player.latchedBy=null;if(e.latchedTargetId&&typeof NET!=='undefined'&&NET.remotePlayers){const rp=NET.remotePlayers.get(e.latchedTargetId);if(rp&&rp.latchedBy===e)rp.latchedBy=null;}e.latched=false;e.latchT=0;e.latchedTargetId=null;}const d=DIFFS[run.diff];
run.chain=run.comboT>0?run.chain+1:1;run.comboT=2.3;run.maxChain=Math.max(run.maxChain,run.chain);
if(player&&Math.round(player.hp)===1&&!hasCard('glass_cannon')){run.oneHpKills=(run.oneHpKills||0)+1;if(run.oneHpKills===10)grantAch('one_hp_survive');}
const mult=1+.25*Math.min(run.chain-1,8),gain=Math.round(e.score*mult*d.score);run.score+=gain;run.kills++;
const acc=S.account;acc.kills++;acc.maxCombo=Math.max(acc.maxCombo,run.chain);
acc.byWeapon[weapon]=(acc.byWeapon[weapon]||0)+1;
if(weapon==='Лазерный меч «Солярис»'&&player){const before=player.saberCharge||0;player.saberCharge=Math.min(12,before+1);
if(player.saberCharge===12&&before<12){A.play('ready');FL(player.x,player.y-30,'⚡ ЗВЁЗДНЫЙ РАЗРЕЗ ГОТОВ!','#ff4fa0',true);}}
const nm=e.isBoss?e.name:ET[e.type].name;acc.byEnemy[nm]=(acc.byEnemy[nm]||0)+1;
const xpGain=Math.round(e.xp*(1+.05*run.wave)*(S.skin==='survivor'?1.1:1)*((curSkin().bonus&&curSkin().bonus.xp)||1));run.xp+=xpGain;addXp(xpGain);
if(S.skin==='reaper'){player.reaperSpdT=2;if(!st.berserk)player.hp=Math.min(player.maxhp,player.hp+2);}
if(acc.kills===1)grantAch('kill1');if(acc.kills===100)grantAch('kill100');if(acc.kills===1000)grantAch('kill1000');
if(acc.kills>=5000)grantAch('kill5000');
if(WEAPONS.every(w=>(acc.byWeapon[w.name]||0)>0))grantAch('all_weapons');
if(run.chain===15)grantAch('combo15');checkKillUnlocks();checkSkillUnlocks();
  FL(e.x,e.y-20,'+'+gain,'#ffb020',e.isBoss||e.type==='brute');if(e.elite)FL(e.x,e.y-36,'ЭЛИТА','#ffd23f',true);
  if(isBaseRun()){
    if(e.isBoss){addResource('cloth',10,e.x,e.y-8);addResource('chip',2,e.x+14,e.y-24);}
    else if(e.elite||e.type==='brute')addResource('cloth',3+Math.floor(Math.random()*2),e.x,e.y-8);
    else if(Math.random()<.65)addResource('cloth',1+Math.floor(Math.random()*2),e.x,e.y-8);
  }
burst(e.x,e.y,e.freeze>0?'frost':'blood',e.isBoss?46:e.type==='brute'?22:12,e.isBoss?320:190,.65,e.isBoss?8:5,e.freeze>0?'#9be7ff':'#a02428');
if(e.isBoss){for(let i=0;i<3;i++)P({type:'ring',x:e.x,y:e.y,vx:0,vy:0,life:.5+i*.18,size:150+i*120,col:i%2?'#ffffff':e.col,ph:0,rot:0,vr:0,z:0,vz:0});
burst(e.x,e.y,'spark',60,420,1.1,7,e.col);burst(e.x,e.y,'void',30,300,1,6,e.col);}
stamp(e.x,e.y,e.isBoss||e.type==='brute');A.play(e.freeze>0?'shatter':'kill');if(e.type==='hound')A.play('houndDie');killT=.2;shake(e.isBoss?.9:e.type==='brute'?.3:.08);
if(e.type==='brute'||e.isBoss)hitStop=e.isBoss?.12:.06;
  if(run.chain>0&&run.chain%10===0){BAN('СЕРИЯ ×'+run.chain,'Множитель очков ×'+(1+.25*Math.min(run.chain-1,8)).toFixed(2),'#ffb020');A.play('clear');}
  if(e.type==='bloater'){pool(e.x,e.y,64,7,'acid');explode(e.x,e.y,72,26,'Гнилец',{hurt:16,col:'#a8d84f'});}
if(e.type==='bomber')detonateBomber(e);
if(e.type==='hound'&&e.arm==='bomb')explode(e.x,e.y,82,58,'Гончая-подрывник',{hurt:20,col:'#ff5040'});
if(e.isBoss)bossDown(e);
else{const r=Math.random();if(e.elite){drop('medkit',e.x,e.y);drop('ammo',e.x+18,e.y);}
else if(r<.07)drop('medkit',e.x,e.y);else if(r<.21)drop('ammo',e.x,e.y);}
if(weapon==='Печь'){let near=null,nd=140*140;
for(const o of enemies){if(o.dead||o===e||o.spawnT>0||o.ovenTimer>0)continue;const dd=dist2(e.x,e.y,o.x,o.y);if(dd<nd){nd=dd;near=o;}}
if(near)queueOven(near);}}
function bossDown(e){
  if(isRaidRun()&&raidFloor&&raidFloor.final&&e.boss==='omega'){raidFloor.omegaDown=true;run.omegaDown=true;}
  run.boss=null;run.bosses++;S.account.bosses++;
const bonus=Math.round((600+200*e.tier)*DIFFS[run.diff].score);run.score+=bonus;
slowT=1.1;flash(.5,e.col);shake(1);A.play('roar');vib([25,30,45]);
if(S.account.bosses===1)grantAch('boss1');if(S.account.bosses===5)grantAch('boss5');
if(S.account.bosses>=15)grantAch('boss15');
if(e.boss==='omega'||run.wave>=50)grantAch('wave50_boss');
checkBossUnlocks();checkSkillUnlocks();
BAN(e.name+' ПОВЕРЖЕН','+'+bonus+' очков · трофей высокого ранга',e.col);
if(st.berserk)run.score+=150;else player.hp=Math.min(player.maxhp,player.hp+45);
const s1=ws[1];if(s1.res!==null)s1.res+=Math.round((loadoutW()[1].res||20)*.5);
const s3=ws[2];if(s3&&s3.res!==null)s3.res+=3;
const okDrop=(x,y)=>{let solid=false;eachSolid(x,y,9,()=>{solid=true;return true;});return (!isWater(x,y)||isIce(x,y))&&!solid;};
for(let i=0;i<5;i++){
const a=rand(TAU);let d=rand(22,60),dx=e.x,dy=e.y,placed=false;
for(let k=0;k<8;k++){
dx=e.x+Math.cos(a)*d;dy=e.y+Math.sin(a)*d;
if(okDrop(dx,dy)){placed=true;break;}
d*=.7;}
if(!placed)for(const r of[0,14,28,42]){
for(let k=0;k<12;k++){
const ang=a+k*TAU/12;dx=e.x+Math.cos(ang)*r;dy=e.y+Math.sin(ang)*r;
if(okDrop(dx,dy)){placed=true;break;}}
if(placed)break;}
if(!placed){dx=e.x;dy=e.y;}
drop(i%2?'ammo':'medkit',dx,dy);}}
function damagePlayersNear(x,y,r,dmg,src){
  const r2=r*r;
  for(const lp of allLivingPlayers()){if(dist2(x,y,lp.x,lp.y)<=r2)damagePlayer(dmg,src,lp);}
}
function damagePlayer(dmg,src,target){
  if(typeof target==='undefined')target=player;
  if(target!==player){
    if(typeof NET!=='undefined'&&NET.active&&NET.isHost&&target&&target.id){
      if(target.dead||target.downed||target.inv>0)return;
      if(typeof NET.send==='function')NET.send('p_hurt',{targetId:target.id,dmg:Math.round(dmg),src:src||''});
      target.inv=Math.max(target.inv||0,.2);
    }
    return;
  }
  if(isAdmin()&&adminState.god)return;if(mode!=='play'||player.inv>0||player.dashT>0||player.downed||player.dead)return;
const blocked=player.shieldT>0;let final=dmg*DIFFS[run.diff].dmg*st.dr;if(blocked)final*=.35;
if(src==='acid'&&S.skin==='stalker')final*=.7;
if(src==='fire'&&S.skin==='inferno')final*=.6;
player.hp-=final;player.inv=.55;player.flash=.25;hurtFx=1;shake(.32);flash(blocked?.16:.1,blocked?'#9be7ff':'#ff3b30');vib(35);
FL(player.x,player.y-26,'-'+Math.round(final),blocked?'#9be7ff':'#ff5d5d');burst(player.x,player.y,'blood',blocked?3:6,150,.5,4,blocked?'#9be7ff':'#a02428');A.play(blocked?'shield':'hurt');
if(player.hp<=0){if(player.anchorT>0)reviveAnchor();else if(player.secondLife===true)revivePhoenix();else handleFatalPlayerDamage();}}
function drop(kind,x,y){
  const pk={kind,x,y,ph:rand(TAU),life:26};
  if(typeof NET!=='undefined'&&NET.active&&NET.isHost){
    pk.netId=NET._nextNetId++;
    if(typeof NET.send==='function')NET.send('pickup_spawn',{netId:pk.netId,kind,x:Math.round(x),y:Math.round(y)});
  }
  pickups.push(pk);
}
function netPropBreak(o){
  if(!o||typeof NET==='undefined'||!NET.active||!NET.isHost)return;
  if(typeof NET.send==='function')NET.send('prop_break',{x:Math.round(o.x),y:Math.round(o.y),kind:o.kind||''});
}
function pushVortex(v){
  if(!v)return;
  if(typeof NET!=='undefined'&&NET.active&&NET.isHost&&typeof NET.send==='function'){
    NET.send('fx_vortex',{kind:v.kind||'grav',x:Math.round(v.x),y:Math.round(v.y),r:Math.round(v.r||0),life:v.life||1,max:v.max||v.life||1,dmg:v.dmg||0});
  }
  vorts.push(v);
}
function tryDash(){if(mode!=='play'||player.dashCd>0||player.downed||player.dead)return;let dx=0,dy=0;
if(keys.has(bindOf('up'))||keys.has('ArrowUp'))dy--;if(keys.has(bindOf('down'))||keys.has('ArrowDown'))dy++;
if(keys.has(bindOf('left'))||keys.has('ArrowLeft'))dx--;if(keys.has(bindOf('right'))||keys.has('ArrowRight'))dx++;
if(mStick){dx=mStick.dx;dy=mStick.dy;}
const l=Math.hypot(dx,dy);
if(l>.1){player.ddx=dx/l;player.ddy=dy/l;}else{player.ddx=Math.cos(player.dir);player.ddy=Math.sin(player.dir);}
if(S.skill==='push'){
  player.dashCd=st.dashCd;
  if(st.flame&&(!isWater(player.x,player.y)||isIce(player.x,player.y)))pool(player.x,player.y,48,2.2,'fire');
  for(let i=0;i<3;i++)P({type:'ring',x:player.x,y:player.y,vx:0,vy:0,life:.3+i*.13,size:175,col:i%2?'#ffffff':'#ffb020',ph:0,rot:0,vr:0,z:0,vz:0});
  LT(player.x,player.y,190,1,.3);shake(.5);vib(35);A.play('boom');
  for(const e of enemies){if(e.dead)continue;const ex=e.x-player.x,ey=e.y-player.y,d=Math.hypot(ex,ey)||1;if(d>175+e.r)continue;const nx=ex/d,ny=ey/d,f=e.isBoss?120:520;
    e.kx+=nx*f;e.ky+=ny*f;e.stun=Math.max(e.stun||0,.6);hurtEnemy(e,25*st.dmg,'Ударная волна',nx,ny,true);
    if(st.flame){e.burn=Math.max(e.burn||0,2.5);e.burnDmg=Math.max(e.burnDmg||0,12*st.dmg);burst(e.x,e.y,'fire',6,140,.4,3,'#ff9a3c');}}
  for(const s of eshots){if(s.dead||s.friendly)continue;if(dist2(player.x,player.y,s.x,s.y)>175*175)continue;s.dead=true;burst(s.x,s.y,'frost',6,140,.3,3,'#9be7ff');}
  return;
}
if(S.skill==='blink'){
  const fx=player.x,fy=player.y,tx=fx+player.ddx*185,ty=fy+player.ddy*185;
  let blocked=isWater(tx,ty)&&!isIce(tx,ty);
  if(!blocked)eachSolid(tx,ty,player.r,()=>{blocked=true;return true;});
  if(blocked){A.play('dry');FL(fx,fy-26,'НЕТ ПРОХОДА','#9be7ff');return;}
  player.dashCd=st.dashCd;
  for(const [x,y] of [[fx,fy],[tx,ty]]){
    for(let i=0;i<3;i++)P({type:'ring',x,y,vx:0,vy:0,life:.28+i*.12,size:34+i*18,col:i%2?'#ffffff':'#b06bff',ph:0,rot:0,vr:0,z:0,vz:0});
    burst(x,y,'ghost',12,180,.45,4,'#b06bff');LT(x,y,60,.8,.2);}
  player.x=tx;player.y=ty;player.vx=0;player.vy=0;player.kx=0;player.ky=0;player.dashT=0;player.gt=0;player.inv=Math.max(player.inv,.25);
  if(st.flame&&(!isWater(tx,ty)||isIce(tx,ty)))pool(tx,ty,30,2.2,'fire');
  shake(.25);A.play('dash');return;
}
if(S.skill==='dome'){
  player.dashCd=st.dashCd;
  domes.push({x:player.x,y:player.y,r:105,life:3.5,max:3.5});
  for(let i=0;i<3;i++)P({type:'ring',x:player.x,y:player.y,vx:0,vy:0,life:.45+i*.16,size:105,col:i%2?'#ffffff':'#3fd6ff',ph:0,rot:0,vr:0,z:0,vz:0});
  LT(player.x,player.y,160,1,.4);A.play('shield');shake(.18);return;
}
if(S.skill==='emp'){
  player.dashCd=st.dashCd;
  for(let i=0;i<2;i++)P({type:'ring',x:player.x,y:player.y,vx:0,vy:0,life:.36+i*.2,size:210,col:i?'#ffffff':'#ffd23f',ph:0,rot:0,vr:0,z:0,vz:0});
  LT(player.x,player.y,230,1,.4);shake(.45);vib(30);flash(.12,'#ffd23f');A.play('tesla');
  for(const e of enemies){if(e.dead)continue;const ex=e.x-player.x,ey=e.y-player.y,d=Math.hypot(ex,ey)||1;if(d>210+e.r)continue;
    e.chg=0;e.wind=0;e.tele=null;e.lunge=0;
    if(e.isBoss){const ramming=e.state==='act'&&(e.atk==='charge'||e.atk==='ram');e.stun=Math.max(e.stun||0,.45);
      if(!ramming){e.state='idle';e.atk=null;e.stateT=0;e.atkCd=Math.max(e.atkCd||0,.6);}}
    else e.stun=Math.max(e.stun||0,1.3);
    const nx=ex/d,ny=ey/d,wet=!!e.inWater||(isWater(e.x,e.y)&&!isIce(e.x,e.y));
    e.shock=Math.max(e.shock||0,1.4);
    hurtEnemy(e,35*st.dmg*(wet?2:1),'ЭМИ-импульс',nx,ny,true);
    zaps.push({x1:player.x,y1:player.y-8,x2:e.x,y2:e.y-6,life:.22,max:.22,col:Math.random()<.5?'#ffffff':'#ffd23f'});
    if(wet)burst(e.x,e.y,'frost',8,150,.4,3,'#9be7ff');}
  for(const s of eshots){if(s.dead||s.friendly)continue;if(dist2(player.x,player.y,s.x,s.y)>210*210)continue;s.dead=true;burst(s.x,s.y,'frost',6,140,.3,3,'#9be7ff');}
  return;
}
if(S.skill==='anchor'){
  if(player.anchorUsed){A.play('dry');FL(player.x,player.y-26,'ЯКОРЬ ИСПОЛЬЗОВАН','#9be7ff');return;}
  player.anchorUsed=true;player.anchorT=3;A.play('spawnCyber');FL(player.x,player.y-28,'⏳ ЯКОРЬ АКТИВЕН (3с)','#3fd6ff',true);
  LT(player.x,player.y,100,.9,.35);burst(player.x,player.y,'frost',18,180,.7,4,'#3fd6ff');shake(.2);return;
}
player.dashT=.18;player.dashCd=st.dashCd;player.inv=Math.max(player.inv,.3);player.gt=0;shake(.07);A.play('dash');}
function shoot(){if(player.downed||player.dead)return;if(houndSlotBlocked(houndCurrentSlot())){houndDry();return;}const w=loadoutW()[curW],s=ws[curW];archonChain();if(w.kind==='beam')return;
if(w.kind==='microwave')return;
if(w.kind==='melee'){swingMelee(w,s);return;}
s.ammo--;registerShot();s.cd=w.cd*st.rof;const dir=player.dir,mx=player.x+Math.cos(dir)*20,my=player.y+Math.sin(dir)*20;
let dmg=w.dmg*st.dmg;
if(S.skin==='doom'&&w.id==='shotgun')dmg*=1.1;
if(S.skin==='novaavatar'&&(w.cls==='energy'||w.cls==='exotic'))dmg*=1.1;
player.muz=.05;run.shots+=w.pel;S.account.shots+=w.pel;shake(w.shake);
player.kx-=Math.cos(dir)*w.kick;player.ky-=Math.sin(dir)*w.kick;A.play(w.snd);
const netOn=typeof NET!=='undefined'&&NET.active;
const guest=netOn&&!NET.isHost;
if(netOn&&typeof NET_BULLET_KINDS!=='undefined'&&NET_BULLET_KINDS.has(w.kind)&&typeof NET.send==='function')NET.send('p_fire',{id:currentPlayerKey(),x:Math.round(player.x),y:Math.round(player.y),dir:+(player.dir.toFixed(3)),wId:w.id,dmgMul:st.dmg,crit:st.crit});
if(w.kind==='nade'){const nt=w.nadeType||'frag';
const gvx=Math.cos(dir)*w.spd+player.vx*.3,gvy=Math.sin(dir)*w.spd+player.vy*.3;
grens.push({x:mx,y:my,vx:gvx,vy:gvy,z:8,vz:250,fuse:w.fuse,rot:0,weapon:w.name,dmg,blast:w.blast,nadeType:nt,mine:nt==='mine',armed:false,visual:guest,ownerId:guest?currentPlayerKey():undefined});
if(netOn&&typeof NET.send==='function')NET.send('p_nade',{id:currentPlayerKey(),x:Math.round(mx),y:Math.round(my),dir:+(dir.toFixed(3)),vx:+gvx.toFixed(2),vy:+gvy.toFixed(2),vz:250,wId:w.id,dmgMul:st.dmg,crit:st.crit});
if(s.ammo<=0)startRel();return;}
if(w.kind==='rail'){
if(guest)fxSpecialShot(w.id,w.kind,mx,my,dir,w);else fireRail(mx,my,dir,w,dmg);
if(netOn&&typeof NET.send==='function')NET.send('p_special_shot',{id:currentPlayerKey(),x:Math.round(mx),y:Math.round(my),dir:+(dir.toFixed(3)),wId:w.id,dmgMul:st.dmg,crit:st.crit});
if(s.ammo<=0)startRel();return;}
if(w.kind==='tesla'){
if(guest)fxSpecialShot(w.id,w.kind,mx,my,dir,w);else fireTesla(mx,my,w,dmg);
if(netOn&&typeof NET.send==='function')NET.send('p_special_shot',{id:currentPlayerKey(),x:Math.round(mx),y:Math.round(my),dir:+(dir.toFixed(3)),wId:w.id,dmgMul:st.dmg,crit:st.crit});
if(s.ammo<=0)startRel();return;}
if(w.kind==='nuke'){
if(guest)fxAirstrikeMarker(w,player.x,player.y,dir);else dropNuke(w,dmg,player.x,player.y,dir);
if(netOn&&typeof NET.send==='function')NET.send('p_airstrike',{id:currentPlayerKey(),x:Math.round(player.x),y:Math.round(player.y),dir:+(dir.toFixed(3)),wId:w.id,dmgMul:st.dmg,crit:st.crit});
if(s.ammo<=0)startRel();return;}
if(w.kind==='orbital'){
if(guest)fxAirstrikeMarker(w,player.x,player.y,dir);else dropOrbital(w,dmg,player.x,player.y,dir);
if(netOn&&typeof NET.send==='function')NET.send('p_airstrike',{id:currentPlayerKey(),x:Math.round(player.x),y:Math.round(player.y),dir:+(dir.toFixed(3)),wId:w.id,dmgMul:st.dmg,crit:st.crit});
if(s.ammo<=0)startRel();return;}
LT(mx,my,120,.85,.06);
if(w.kind!=='rocket'&&w.kind!=='flame'&&w.kind!=='nova'&&w.kind!=='grav'){const ca=dir+Math.PI/2+rand(-.4,.4);
P({type:'casing',x:player.x+Math.cos(dir)*8,y:player.y+Math.sin(dir)*8,vx:Math.cos(ca)*rand(90,150),vy:Math.sin(ca)*rand(90,150),z:6,vz:rand(120,190),life:1.5,size:1,rot:rand(TAU),vr:rand(-12,12),ph:0,col:w.id==='shotgun'?'#c0392b':'#d4ac0d'});}
for(let i=0;i<w.pel;i++){const a=dir+rand(-effSpread(),effSpread()),sp=w.spd*(w.pel>1?rand(.88,1.08):1);
const b={x:mx,y:my,px:mx,py:my,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,life:w.life,dmg,kind:w.kind,blast:w.blast||0,splash:w.splash||0,col:w.col,r:w.r,weapon:w.name,pierce:(w.pierce||0)+(w.kind==='flame'?99:st.pierce),hit:[],dead:false,t:0,owner:player};
if(w.kind==='saw'||w.id==='sawgun'){b.bounces=0;b.maxBounces=4;}
if(w.kind==='acidblob'||w.id==='acidgun'){b.poolR=36;b.poolLife=4.5;}
if(w.kind==='harpoon'||w.id==='harpoon'){b.phase='fly';b.pullT=0;b.pullMax=.28;b.target=null;b.item=null;}
if(w.kind==='ricochet'||w.id==='ricochet')b.ric=0;
if(w.kind==='boomerang'||w.id==='boomerang'){b.phase='out';b.originX=mx;b.originY=my;b.hover=.55;b.tickCd=0;}
bullets.push(b);}
if(w.id==='ak'||w.id==='lmg')bloom=Math.min(.14,bloom+.012);
if(s.ammo<=0)startRel();}
function fireRail(mx,my,dir,w,dmg){const len=w.range;
beams.push({x1:mx,y1:my,x2:mx+Math.cos(dir)*len,y2:my+Math.sin(dir)*len,life:.28,max:.28,col:w.col,w:7,kind:'rail'});
LT(mx,my,150,1,.12);shake(.3);flash(.1,w.col);let hits=0;
for(const e of enemies){if(e.dead)continue;const t=(e.x-mx)*Math.cos(dir)+(e.y-my)*Math.sin(dir);if(t<0||t>len)continue;
const px=mx+Math.cos(dir)*t,py=my+Math.sin(dir)*t;
if(dist2(px,py,e.x,e.y)<Math.pow(e.r+11,2)){hurtEnemy(e,dmg,w.name,Math.cos(dir),Math.sin(dir));hits++;burst(px,py,'spark',8,220,.35,3,w.col);}}
eachSolid(mx,my,len,o=>{const t=(o.x-mx)*Math.cos(dir)+(o.y-my)*Math.sin(dir);if(t<0||t>len)return false;
const px=mx+Math.cos(dir)*t,py=my+Math.sin(dir)*t;
if(solidCircleHit(o,px,py,8)){if(o.kind==='lamp')damageProp(o,dmg,'beam');else if(o.kind==='barrel'||o.kind==='crate')damageBarrel(o,dmg);burst(px,py,'spark',6,180,.3,3,w.col);}return false;});
if(hits){run.hits++;S.account.hits++;}}
function fireTesla(mx,my,w,dmg){let src={x:mx,y:my},hit=[],any=false;
for(let i=0;i<w.chain;i++){let best=null,bd=Math.pow(i===0?w.range:210,2);
for(const e of enemies){if(e.dead||hit.includes(e))continue;const dd=dist2(src.x,src.y,e.x,e.y);if(dd<bd){bd=dd;best=e;}}
if(!best)break;
zaps.push({x1:src.x,y1:src.y,x2:best.x,y2:best.y,life:.22,max:.22,col:w.col});
const hitDmg=dmg*Math.pow(.88,i);
best.shock=Math.max(best.shock||0,1.4);
hurtEnemy(best,hitDmg,w.name,0,0);hit.push(best);any=true;
if(best.inWater){
for(const o of enemies){if(o.dead||o===best||hit.includes(o)||!o.inWater)continue;
if(dist2(best.x,best.y,o.x,o.y)>115*115)continue;
o.shock=Math.max(o.shock||0,1.4);
zaps.push({x1:best.x,y1:best.y,x2:o.x,y2:o.y,life:.18,max:.18,col:'#7fe3ff'});
hurtEnemy(o,hitDmg*.6,w.name+' · вода',0,0,true);
if(!o.dead)o.stun=Math.max(o.stun||0,.5);
hit.push(o);burst(o.x,o.y,'frost',5,120,.3,2.5,'#7fe3ff');}}
burst(best.x,best.y,'spark',6,160,.3,2.5,w.col);LT(best.x,best.y,70,.7,.12);src=best;}
if(any){run.hits++;S.account.hits++;}else zaps.push({x1:mx,y1:my,x2:mx+rand(-90,90),y2:my+rand(-90,90),life:.15,max:.15,col:w.col});}
function updateBeam(dt,w,s){if(player&&(player.downed||player.dead)){beamOn=false;player.beam=null;return;}const guestViewer=typeof NET!=='undefined'&&NET.active&&!NET.isHost;if(houndSlotBlocked(houndCurrentSlot())){beamOn=false;if(player)player.beam=null;houndDry();return;}
const firing=(aStick?true:mouse.down)&&s.ammo>0&&swapCd<=0;beamOn=firing;if(firing)archonChain();
if(firing){s.ammo=Math.max(0,s.ammo-32*dt);const dir=player.dir,mx=player.x+Math.cos(dir)*20,my=player.y+Math.sin(dir)*20,len=w.range;
player.beam={x1:mx,y1:my,x2:mx+Math.cos(dir)*len,y2:my+Math.sin(dir)*len};player.muz=.04;A.play('beam');LT(mx,my,90,.6,.06);
if(typeof NET!=='undefined'&&NET.active){player.beamNetT=Math.max(0,(player.beamNetT||0)-dt);if(player.beamNetT<=0){player.beamNetT=.1;if(typeof NET.send==='function')NET.send('p_beam',{id:currentPlayerKey(),x:Math.round(player.x),y:Math.round(player.y),dir:+(player.dir.toFixed(3)),wId:w.id,dmgMul:st.dmg,crit:st.crit});}}
const dmg=w.dmg*st.dmg*dt*(S.skin==='novaavatar'&&(w.cls==='energy'||w.cls==='exotic')?1.1:1);let any=false;
for(const e of enemies){if(e.dead)continue;const t=(e.x-mx)*Math.cos(dir)+(e.y-my)*Math.sin(dir);if(t<0||t>len)continue;
const px=mx+Math.cos(dir)*t,py=my+Math.sin(dir)*t;
if(dist2(px,py,e.x,e.y)<Math.pow(e.r+8,2)){if(!guestViewer){e.hp-=dmg;e.flash=.06;e.hpShow=1.2;}any=true;
if(Math.random()<dt*14)burst(px,py,'spark',2,120,.25,2,w.col);
if(!guestViewer&&S.settings.dmg&&Math.random()<dt*6)FL(e.x,e.y-e.r-6,String(Math.round(dmg*6)),'#ffb020');
if(!guestViewer&&e.hp<=0)killEnemy(e,w.name);}}
eachSolid(mx,my,len,o=>{const t=(o.x-mx)*Math.cos(dir)+(o.y-my)*Math.sin(dir);if(t<0||t>len)return false;
const px=mx+Math.cos(dir)*t,py=my+Math.sin(dir)*t;
 if(solidCircleHit(o,px,py,8)){if(!guestViewer){if(o.kind==='lamp')damageProp(o,dmg,'beam');else if(o.kind==='barrel'||o.kind==='crate')damageBarrel(o,dmg);}if(Math.random()<dt*14)burst(px,py,'spark',2,120,.25,2,w.col);}return false;});
if(any&&!guestViewer&&Math.random()<dt*4){run.hits++;S.account.hits++;}
if(Math.random()<dt*10)shake(.02);}
else{player.beam=null;s.ammo=Math.min(magSize(w),s.ammo+18*dt);}}
function updateMicrowave(wdt,w,s){
  if(player&&(player.downed||player.dead)){beamOn=false;if(player)player.beam=null;return;}
  const guestViewer=typeof NET!=='undefined'&&NET.active&&!NET.isHost;
  if(houndSlotBlocked(houndCurrentSlot())){houndDry();return;}
  const firing=(aStick?true:(w.auto?mouse.down:firePressed))&&s.ammo>0&&s.rel<=0&&swapCd<=0;
  if(firing){
    s.ammo=Math.max(0,s.ammo-24*wdt);
    const dir=player.dir,dx=Math.cos(dir),dy=Math.sin(dir),dmg=w.dmg*st.dmg*wdt;
    player.muz=.04;A.play('microwave');LT(player.x+dx*w.range*.5,player.y+dy*w.range*.5,110,.7,.06);
    meleeFx.push({x:player.x,y:player.y,dir,arc:1.1,range:w.range,t:0,dur:.18,col:w.col});
    if(typeof NET!=='undefined'&&NET.active){player.beamNetT=Math.max(0,(player.beamNetT||0)-wdt);if(player.beamNetT<=0){player.beamNetT=.1;if(typeof NET.send==='function')NET.send('p_beam',{id:currentPlayerKey(),x:Math.round(player.x),y:Math.round(player.y),dir:+(player.dir.toFixed(3)),wId:w.id,dmgMul:st.dmg,crit:st.crit});}}
    for(const e of enemies){if(e.dead||e.spawnT>0)continue;
      if(!inSector(player.x,player.y,dir,w.range,1.1,e.x,e.y,e.r))continue;
      if(!guestViewer)hurtEnemy(e,dmg,w.name,dx,dy,true);
      if(!guestViewer&&(!e.mwT||wTime-e.mwT>.4)){e.mwT=wTime;if(run){run.hits++;S.account.hits++;}}
      if(Math.random()<wdt*8)burst(e.x,e.y,'spark',2,120,.25,2,w.col||'#ff4fa0');}
    if(Math.random()<wdt*10)shake(.02);}
  if(s.ammo<=0)startRel();
}

// SEC: none (entities.js — клиентская логика оружия/эффектов).
// SEC-SERVER: урон/награды/очки, рассчитанные здесь, нельзя считать доверенными; серверные RPC должны валидировать итоговый score.
