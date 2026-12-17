"use strict";

const hasCard=id=>!!(typeof build!=='undefined'&&build&&build[id]>0);
function registerHit(){if(run)run.missStreak=0;}
function registerShot(){if(!run)return;run.missStreak=(run.missStreak||0)+1;
  if(run.missStreak===150){grantAch('ammo_waster');toast('📻 Диспетчер: Ты там ворон пугаешь или патроны на ветер пускаешь?',3.5);}}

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

// SEC: none (entities.js — клиентская логика оружия/эффектов).
// SEC-SERVER: урон/награды/очки, рассчитанные здесь, нельзя считать доверенными; серверные RPC должны валидировать итоговый score.
