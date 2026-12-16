"use strict";

function P(p){p.t=0;parts.push(p);if(parts.length>partCap)parts.splice(0,parts.length-partCap);}
function burst(x,y,type,n,spd,life,size,col){for(let i=0;i<n;i++){const a=rand(TAU),s=rand(spd*.3,spd);P({type,x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:rand(life*.6,life),size:rand(size*.6,size),col,ph:rand(TAU),rot:rand(TAU),vr:rand(-6,6),z:0,vz:0});}}
function chips(x,y,n,spd,life,size,col){for(let i=0;i<n;i++){const a=rand(TAU),s=rand(spd*.35,spd);P({type:'rock',x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:rand(life*.6,life),size:rand(size*.6,size),col,ph:0,rot:rand(TAU),vr:rand(-9,9),z:rand(4,10),vz:rand(110,220)});}}
function FL(x,y,txt,col,big){floats.push({x,y,txt,col,t:0,dur:big?1.1:.8,big});if(floats.length>45)floats.splice(0,floats.length-45);}
const RES_LABEL={wood:'🪵 Дерево',stone:'🪨 Камень',ore:'⛏️ Руда',ingot:'🔥 Слиток',chip:'🔌 Микросхема',cloth:'🧬 Плоть'};
const RES_COL={wood:'#c99a5b',stone:'#9aa7b0',ore:'#7fb8ff',ingot:'#ff9a3c',chip:'#5ce1e6',cloth:'#c06bd6'};
function addResource(kind,amount,x,y){
  if(!isBaseRun()||!run||!run.res)return;
  amount=Math.round(amount)||0;if(amount<=0)return;
  if(typeof NET!=='undefined'&&NET.active){
    if(!NET.isHost)return;
    run.res[kind]=(run.res[kind]||0)+amount;
    if(typeof x==='number'&&typeof y==='number')FL(x,y,'+'+amount+' '+(RES_LABEL[kind]||kind),RES_COL[kind]||'#e9f3e2');
    if(typeof NET.send==='function')NET.send('b_res_add',{kind,amount,x:Math.round(x),y:Math.round(y),res:run.res});
    return;
  }
  run.res[kind]=(run.res[kind]||0)+amount;
  if(typeof x==='number'&&typeof y==='number')FL(x,y,'+'+amount+' '+(RES_LABEL[kind]||kind),RES_COL[kind]||'#e9f3e2');
}
function LT(x,y,r,i,dur){lights.push({x,y,r,i,t:0,dur});}
function BAN(t,s,c){banner={title:t,sub:s,col:c||'#8dff3a',t:0,dur:2.7};}
const hasCard=id=>!!(typeof build!=='undefined'&&build&&build[id]>0);
function registerHit(){if(run)run.missStreak=0;}
function registerShot(){if(!run)return;run.missStreak=(run.missStreak||0)+1;
  if(run.missStreak===150){grantAch('ammo_waster');toast('📻 Диспетчер: Ты там ворон пугаешь или патроны на ветер пускаешь?',3.5);}}
function extinguishFireProp(o){if(!o||o.dead||o.broken||o.kind!=='fire')return false;
  registerHit();o.kind='stump';o.burning=false;o.hp=o.hp||1;
  const c=chunkAt(Math.floor(o.x/CH),Math.floor(o.y/CH));if(c)c.dirty=true;
  burst(o.x,o.y-10,'smoke',18,160,1,9,'#dff3ff');burst(o.x,o.y-10,'frost',10,140,.7,4,'#9be7ff');
  A.play('freeze');grantAch('fire_extinguish');return true;}
function shake(v){trauma=Math.min(1,trauma+v);}
function flash(a,c){flashFx=Math.max(flashFx,a);flashCol=c||'#fff';}
function pool(x,y,r,life,type){pools.push({x,y,r,life,max:life,type,tick:0,ph:rand(TAU)});}
function ovenDelay(){
  const now=wTime;
  ovenTimes=ovenTimes.filter(t=>now-t<1);
  const marks=ovenTimes.concat(ovenQueue.filter(e=>e&&!e.dead&&e.ovenAt>now).map(e=>e.ovenAt)).sort((a,b)=>a-b);
  let at=now+.1;
  for(let i=0;i<8;i++){
    const recent=marks.filter(t=>t>at-1&&t<=at+.0001);
    if(recent.length<3)break;
    at=recent[0]+1.001;
  }
  return Math.max(.1,at-now);
}
function queueOven(e){
  if(!e||e.dead||e.spawnT>0||e.ovenTimer>0)return;
  const delay=ovenDelay();
  e.ovenTimer=delay;e.ovenAt=wTime+delay;
  if(ovenQueue.indexOf(e)<0)ovenQueue.push(e);
  burst(e.x,e.y,'ember',5,110,.35,2.6,'#ff4fa0');
}
function detonateOven(e){
  if(!e||e.dead)return;
  const i=ovenQueue.indexOf(e);if(i>=0)ovenQueue.splice(i,1);
  e.ovenTimer=0;e.ovenAt=0;
  ovenTimes=ovenTimes.filter(t=>wTime-t<1);ovenTimes.push(wTime);
  explode(e.x,e.y,75,45,'Печь',{small:true,col:'#ff4fa0',hurt:false,knock:false});
}
function allLivingPlayers(){
  const out=[];
  if(typeof player!=='undefined'&&player&&player.hp>0&&!player.downed&&mode!=='dying'&&mode!=='over')out.push(player);
  if(typeof NET!=='undefined'&&NET.remotePlayers){
    for(const rp of NET.remotePlayers.values())if(rp&&!rp.dead&&rp.hp>0&&!rp.downed)out.push(rp);
  }
  return out;
}
function aimTarget(e){
  if(typeof decoy!=='undefined'&&decoy&&decoy.life>0&&dist2(e.x,e.y,decoy.x,decoy.y)<decoy.r*decoy.r)return{x:decoy.x,y:decoy.y,r:11,vx:0,vy:0};
  let best=null,bd=Infinity;
  for(const p of allLivingPlayers()){const d=dist2(e.x,e.y,p.x,p.y);if(d<bd){bd=d;best=p;}}
  return best||player;
}
function dropNuke(w,dmg,ox,oy,odir){
  const x=ox===undefined?player.x:ox,y=oy===undefined?player.y:oy,tx=x,ty=y,t=(w&&w.fuse)||4.5,dir=odir===undefined?player.dir:odir;
  if(typeof nukes!=='undefined')nukes.push({x,y,tx,ty,t,max:t,dead:false,kind:'nuke',col:'#a8ff3a',dmg:dmg||0,blast:(w&&w.blast)||520,weapon:w?w.name:'Ядерный заряд',planeAng:dir+rand(-.35,.35)});
  LT(tx,ty,220,1,.45);
  P({type:'ring',x:tx,y:ty,vx:0,vy:0,life:.35,size:140,col:'#a8ff3a',ph:0,rot:0,vr:0,z:0,vz:0});
  P({type:'ring',x:tx,y:ty,vx:0,vy:0,life:.6,size:260,col:'#ffd23f',ph:0,rot:0,vr:0,z:0,vz:0});
  FL(tx,ty-18,'✈ АВИАУДАР ВЫЗВАН (4.5с)','#ffd23f',true);
}
function nukeBlast(n){
  if(run&&run.mode==='raid'){
    // SEC: катсцену запускаем только из игрового режима, иначе откладываем — защита от реентрантного запуска
    if(typeof mode!=='undefined'&&mode==='play')startRaidCutscene('nuke_collapse');
    else setTimeout(()=>{if(typeof startRaidCutscene==='function')startRaidCutscene('nuke_collapse');},0);
    n.dead=true;
    return;
  }
  const x=n.tx===undefined?n.x:n.tx,y=n.ty===undefined?n.y:n.ty;
  A.play('nukeBoom');flash(.95,'#ffffff');shake(1);slowT=.65;tScale=.45;
  const sizes=[520*1.6,520*1.25,520,520*.72,520*.45,520*.22],cols=['#ffffff','#dff6ff','#a8ff3a','#ffd23f','#ffffff','#a8ff3a'];
  for(let i=0;i<6;i++)P({type:'ring',x,y,vx:0,vy:0,life:.5+i*.18,size:sizes[i],col:cols[i],ph:0,rot:0,vr:0,z:0,vz:0});
  burst(x,y,'void',36,720,1.2,10,'#a8ff3a');
  for(let i=0;i<96;i++){
    const a=rand(TAU),r=rand(0,85),sp=rand(12,90),typ=i%3===0?'ember':i%3===1?'fire':'smoke';
    P({type:typ,x:x+Math.cos(a)*r,y:y+Math.sin(a)*r*.55,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp*.5-rand(8,60),z:rand(0,25),vz:rand(190,520),life:rand(1.1,2.4),size:typ==='smoke'?rand(10,20):rand(5,12),rot:rand(TAU),vr:rand(-2,2),ph:0,col:typ==='smoke'?(i%5?'#3b3b3b':'#666666'):typ==='fire'?'#ffd23f':'#ff6a2a'});
  }
  for(let i=0;i<48;i++){
    const a=rand(TAU),d=rand(80,240);
    P({type:'smoke',x:x+Math.cos(a)*d,y:y+Math.sin(a)*d*.35,vx:Math.cos(a)*rand(25,90),vy:Math.sin(a)*rand(12,45),z:rand(170,330),vz:rand(15,110),life:rand(1.6,3.2),size:rand(14,28),rot:rand(TAU),vr:rand(-1.5,1.5),ph:0,col:i%3?'#4a4a4a':'#777777'});
  }
  LT(x,y,600,1,.6);
  if(!isWater(x,y))scorch(x,y,520);
  for(const o of nearObjs(x,y,380)){
    if(o.dead||Math.hypot(o.x-x,o.y-y)>380)continue;
    if((o.kind==='tree'||o.kind==='cactus'||o.kind==='barrel'||o.kind==='crate')&&typeof damageProp==='function')damageProp(o,1800,'nuke');
    else if(o.kind==='bush'||o.kind==='leafpile'){
      o.dead=true;const c=chunkAt(Math.floor(o.x/CH),Math.floor(o.y/CH));if(c)c.dirty=true;
      burst(o.x,o.y,'fire',8,240,.7,5,'#ff6a2a');
    }
  }
  const killsBefore=run?run.kills:0;
  explode(x,y,520,4500,'Судный день',{hurt:180,nuke:true,col:'#a8ff3a'});
  if(run&&run.kills-killsBefore>=50)grantAch('nuke_multi');
  pool(x,y,380,14,'fire');pool(x,y,520,12,'acid');
  n.dead=true;
}
function dropOrbital(w,dmg,ox,oy,odir){
  const bx=ox===undefined?player.x:ox,by=oy===undefined?player.y:oy,dir=odir===undefined?player.dir:odir;
  const tx=bx+Math.cos(dir)*95,ty=by+Math.sin(dir)*95,t=(w&&w.fuse)||1.6;
  if(typeof nukes!=='undefined')nukes.push({x:tx,y:ty,tx,ty,t,max:t,dead:false,kind:'orbital',col:'#3fd6ff',dmg:dmg||950,blast:(w&&w.blast)||165,weapon:w?w.name:'Орбитальный удар «Зенит»'});
  LT(tx,ty,220,.8,.45);
  P({type:'ring',x:tx,y:ty,vx:0,vy:0,life:.4,size:165,col:'#3fd6ff',ph:0,rot:0,vr:0,z:0,vz:0});
  P({type:'ring',x:tx,y:ty,vx:0,vy:0,life:.75,size:80,col:'#dff6ff',ph:0,rot:0,vr:0,z:0,vz:0});
  for(let i=0;i<8;i++){const a=rand(TAU),d=rand(60,150);zaps.push({x1:tx+Math.cos(a)*d,y1:ty+Math.sin(a)*d,x2:tx,y2:ty,life:.28,max:.28,col:i%2?'#ffffff':'#3fd6ff'});}
  FL(tx,ty-18,'🛰 ЦЕЛЬ ЗАХВАЧЕНА!','#3fd6ff',true);
}
function orbitalBlast(n){
  const x=n.tx===undefined?n.x:n.tx,y=n.ty===undefined?n.y:n.ty;
  const downHeli=!!(run&&run.mode==='raid'&&run.wave>=45&&typeof mode!=='undefined'&&mode!=='cutscene');
  if(downHeli&&typeof grantAch==='function')grantAch('friendly_fire');
  A.play('orbitalBoom');flash(.45,'#dff6ff');shake(.75);
  beams.push({x1:x,y1:y-900,x2:x,y2:y,life:.55,max:.55,col:'#3fd6ff',w:34});
  P({type:'ring',x,y,vx:0,vy:0,life:.6,size:165,col:'#dff6ff',ph:0,rot:0,vr:0,z:0,vz:0});
  P({type:'ring',x,y,vx:0,vy:0,life:.45,size:110,col:'#3fd6ff',ph:0,rot:0,vr:0,z:0,vz:0});
  P({type:'ring',x,y,vx:0,vy:0,life:.3,size:55,col:'#ffffff',ph:0,rot:0,vr:0,z:0,vz:0});
  for(let i=0;i<14;i++){const a=rand(TAU),d=rand(110,230);zaps.push({x1:x,y1:y,x2:x+Math.cos(a)*d,y2:y+Math.sin(a)*d,life:rand(.18,.42),max:.42,col:i%2?'#ffffff':'#3fd6ff'});}
  LT(x,y,340,1,.5);burst(x,y,'frost',24,360,.75,5,'#dff6ff');
  explode(x,y,165,950,'Орбитальный удар «Зенит»',{kind:'nova',hurt:35,col:'#3fd6ff'});
  scorch(x,y,165);pool(x,y,90,4,'fire');n.dead=true;
  // SEC: катсцену запускаем только из игрового режима, иначе откладываем — защита от реентрантного запуска
  if(downHeli){if(typeof mode!=='undefined'&&mode==='play')startRaidCutscene('orbital_heli');else setTimeout(()=>startRaidCutscene('orbital_heli'),0);}
}
const GLOW=new Set(['spark','fire','firefly','ghost','ring','heal','ember','frost','void']);
const SKIN_THEME={survivor:'tac',stalker:'rad',marine:'heavy',doom:'tac',ronin:'cyber',ghost:'tac',void:'void',paladin:'holy',cryohunter:'storm',inferno:'fire',chrono:'cyber',novaavatar:'holy',isotope:'rad',archon:'storm',reaper:'void',phoenix:'fire'};
const capTheme=t=>t.charAt(0).toUpperCase()+t.slice(1);
function skinTheme(id){return SKIN_THEME[id]||'tac';}
function recalc(){const g=id=>build[id]||0;
const berserk=g('berserk')>0,glass=g('glass_cannon')>0;
st={dmg:1+.18*g('dmg')+.45*g('blood_pact')+.35*g('heavy_barrel')-.18*g('hair_trigger')+2*g('glass_cannon')+1.2*g('berserk'),
rof:Math.pow(.88,g('rof'))*Math.pow(1.22,g('heavy_barrel'))*Math.pow(.75,g('hair_trigger'))*Math.pow(.7,g('gun_baron')),
speed:Math.max(.1,1+.1*g('speed')-.12*g('heavy_armor')+.2*g('adrenaline')+.35*g('berserk')-.3*g('juggernaut')),
maxHp:Math.max(1,100+25*g('hp')+60*g('heavy_armor')-25*g('adrenaline')-30*g('blood_pact')+180*g('juggernaut')),
mag:(1+.4*g('mag'))*Math.pow(.7,g('overcharge'))*(g('gun_baron')?2:1),
rel:Math.pow(.78,g('reload'))*(g('gun_baron')?1.6:1),
dashCd:(SKILL_MAP[S.skill]?.cd||1.5)*Math.pow(.72,g('dash'))*Math.pow(.75,g('adrenaline'))*(g('juggernaut')?1.5:1)*(S.skin==='void'?.85:1),
magnet:70*(1+g('magnet')),crit:.08+.12*g('crit'),critMul:2.2,pierce:g('pierce')+g('heavy_barrel'),
regen:berserk?0:.8*g('regen'),
dr:Math.pow(.85,g('dr'))*Math.pow(.88,g('heavy_armor'))*Math.pow(.55,g('juggernaut'))*(berserk?1.4:1),
ls:berserk?0:.05*g('lifesteal'),expl:.18*g('explosive')+.3*g('overcharge'),
droneN:g('drone'),flame:g('flamedash')>0,berserk,glass,juggernaut:g('juggernaut')>0};
if(S.skin==='marine'&&!glass)st.maxHp+=15;
if(S.skin==='ronin')st.speed+=.08;
if(S.skin==='ghost')st.crit+=.06;
if(S.skin==='paladin'&&!berserk)st.regen+=.5;
if(S.skin==='chrono')st.rel*=.88;
if(S.skin==='isotope')st.dmg+=.1;
if(glass)st.maxHp=1;
if(player){player.maxhp=st.maxHp;player.hp=Math.min(player.hp,st.maxHp);}
while(drones.length<st.droneN)drones.push({a:rand(TAU),cd:rand(.2,.9)});
while(drones.length>st.droneN)drones.pop();}
const magSize=w=>Math.max(1,Math.round(w.mag*st.mag));
function freshPlayer(){return{x:0,y:0,r:13,hp:100,maxhp:100,dir:0,step:0,dashT:0,dashCd:0,ddx:1,ddy:0,inv:0,kx:0,ky:0,inWater:false,onIce:false,iceVx:0,iceVy:0,flash:0,muz:0,vx:0,vy:0,gt:0,beam:null,sw:null,shieldT:0,chillT:0,bleed:0,bleedDmg:0,anchorT:0,anchorUsed:false,spawnFx:0,spawnTheme:'tac',phoenixRiseT:0,archonAt:-99,reaperSpdT:0,secondLife:S.skin==='phoenix',slot:0,dryCd:0,latchedBy:null,saberCharge:0,downed:false,downT:0,reviveProg:0,dead:false};}
function spawnFxPlayer(){if(!player)return;const theme=skinTheme(S.skin),cap=capTheme(theme),col=curSkin().glow;
player.spawnTheme=theme;player.spawnFx=.85;A.play('spawn'+cap);
for(let i=0;i<3;i++)P({type:'ring',x:player.x,y:player.y,vx:0,vy:0,life:.45+i*.16,size:60+i*46,col:i%2?'#ffffff':col,ph:0,rot:0,vr:0,z:0,vz:0});
for(let i=0;i<24;i++){const a=rand(TAU),d=rand(8,38);P({type:i%3?'spark':'frost',x:player.x+Math.cos(a)*d,y:player.y+Math.sin(a)*d,vx:-Math.cos(a)*rand(20,60),vy:-Math.sin(a)*rand(20,60),z:rand(0,10),vz:rand(80,220),life:rand(.4,.85),size:rand(1.6,3.4),col:i%4===0?'#ffffff':col,ph:rand(TAU),rot:0,vr:rand(-6,6)});}
if(theme==='fire'){
for(let i=0;i<28;i++){const a=rand(TAU),d=rand(14,54);P({type:i%2?'ember':'fire',x:player.x+Math.cos(a)*d,y:player.y+Math.sin(a)*d*.5,vx:-Math.cos(a)*rand(30,90),vy:-Math.sin(a)*rand(20,60),z:rand(4,18),vz:rand(90,240),life:rand(.5,.95),size:rand(2,5),col:i%3?'#ff6a2a':'#ffd23f',ph:rand(TAU),rot:0,vr:0});}}
else if(theme==='storm'){
for(let i=0;i<5;i++)zaps.push({x1:player.x+rand(-95,95),y1:player.y-260-rand(0,90),x2:player.x+rand(-12,12),y2:player.y-rand(4,18),life:.38,max:.38,col:i%2?'#ffffff':'#9be7ff'});
for(let i=0;i<18;i++){const a=rand(TAU),d=rand(18,62);P({type:'frost',x:player.x+Math.cos(a)*d,y:player.y+Math.sin(a)*d*.55,vx:-Math.cos(a)*rand(20,70),vy:-Math.sin(a)*rand(20,70),z:rand(0,12),vz:rand(60,180),life:rand(.45,.9),size:rand(2,4.5),col:i%3?'#9be7ff':'#3fd6ff',ph:rand(TAU),rot:rand(TAU),vr:rand(-8,8)});}}
else if(theme==='cyber'){
for(let i=0;i<20;i++){const y=player.y-rand(28,16)+i*.9;P({type:'ghost',x:player.x+rand(-46,46),y,vx:rand(-90,90),vy:0,z:0,vz:0,life:rand(.35,.7),size:rand(4,10),col:i%2?'#3fd6ff':'#b06bff',ph:rand(TAU),rot:0,vr:0});}
for(let i=0;i<4;i++)P({type:'ring',x:player.x,y:player.y+12,vx:0,vy:0,life:.5+i*.12,size:26+i*18,col:i%2?'#3fd6ff':'#b06bff',ph:0,rot:0,vr:0,z:0,vz:0});}
else if(theme==='void'){
for(let i=0;i<22;i++){const a=rand(TAU),d=rand(6,50);P({type:'void',x:player.x+Math.cos(a)*d,y:player.y+Math.sin(a)*d*.6,vx:-Math.cos(a)*rand(15,60),vy:-Math.sin(a)*rand(10,45),z:rand(0,20),vz:rand(50,150),life:rand(.55,1),size:rand(2.5,6),col:i%3?'#7d5cff':'#2a0b3a',ph:rand(TAU),rot:rand(TAU),vr:rand(-7,7)});}}
else if(theme==='holy'){
for(let i=0;i<5;i++)P({type:'ring',x:player.x,y:player.y-12,vx:0,vy:0,life:.55+i*.13,size:36+i*24,col:i%2?'#ffffff':'#ffd23f',ph:0,rot:0,vr:0,z:0,vz:0});
for(let i=0;i<26;i++){const a=rand(TAU),d=rand(10,70);P({type:i%2?'firefly':'spark',x:player.x+Math.cos(a)*d,y:player.y-Math.abs(Math.sin(a))*70,vx:-Math.cos(a)*rand(10,40),vy:rand(20,80),z:0,vz:0,life:rand(.5,1),size:rand(1.5,3.5),col:i%3?'#ffffff':'#ffd23f',ph:rand(TAU),rot:0,vr:0});}}
else if(theme==='rad'){
for(let i=0;i<26;i++){const a=rand(TAU),d=rand(8,58);P({type:i%2?'acid':'spark',x:player.x+Math.cos(a)*d,y:player.y+Math.sin(a)*d*.6,vx:-Math.cos(a)*rand(20,70),vy:-Math.sin(a)*rand(15,55),z:rand(0,14),vz:rand(50,160),life:rand(.45,.9),size:rand(2,5),col:i%3?'#a8ff3a':'#8dff3a',ph:rand(TAU),rot:0,vr:0});}
for(let i=0;i<4;i++)P({type:'ring',x:player.x,y:player.y+8,vx:0,vy:0,life:.5+i*.12,size:30+i*20,col:'#a8ff3a',ph:0,rot:0,vr:0,z:0,vz:0});}
else if(theme==='heavy'){
for(let i=0;i<24;i++){const a=rand(TAU),d=rand(24,90);P({type:i%2?'dirt':'smoke',x:player.x+Math.cos(a)*d,y:player.y+Math.sin(a)*d*.4,vx:Math.cos(a)*rand(50,150),vy:Math.sin(a)*rand(30,90),z:rand(0,8),vz:rand(30,90),life:rand(.5,1),size:rand(3,8),col:i%2?'#8a7a5c':'#5c5c52',ph:rand(TAU),rot:0,vr:0});}
shake(.35);}
else{
for(let i=0;i<18;i++){const a=rand(TAU),d=rand(16,70);P({type:'smoke',x:player.x+Math.cos(a)*d,y:player.y+Math.sin(a)*d*.5,vx:Math.cos(a)*rand(15,55),vy:Math.sin(a)*rand(10,40),z:rand(0,12),vz:rand(25,80),life:rand(.6,1.15),size:rand(5,11),col:i%2?'#5a6a5a':'#3f4b42',ph:rand(TAU),rot:0,vr:0});}
for(let i=0;i<10;i++)P({type:'spark',x:player.x-rand(40,40),y:player.y-rand(0,42)+i*4,vx:rand(120,220),vy:0,z:0,vz:0,life:rand(.3,.6),size:1.8,col:'#8dff3a',ph:0,rot:0,vr:0});}}
function loadoutW(){
  const src=(run&&Array.isArray(run.loadout))?run.loadout:S.loadout;
  return[WMAP[src[0]]||WEAPONS[0],WMAP[src[1]]||WEAPONS[1],WMAP[src[2]]||WMAP[SLOT3_DEFAULT]||WMAP.bat];
}
function resetW(){ws=loadoutW().map(w=>({ammo:Math.max(1,Math.round(w.mag*(st.mag||1))),res:w.res===null?null:Math.round(w.res),rel:0,cd:0}));curW=0;swapCd=0;bloom=0;if(player)player.slot=curW;}
function houndLatch(){const e=player&&player.latchedBy;return e&&!e.dead&&e.hp>0&&player.hp>0&&e.latched?e:null;}
function houndSlotBlocked(i){const e=houndLatch();if(!e)return false;
return (e.latchPart==='arm1'&&(i===0||i===2))||(e.latchPart==='arm2'&&(i===1||i===2));}
function houndCurrentSlot(){return player&&typeof player.slot==='number'?player.slot:curW;}
function houndAnchor(part,side){const s=side||1;if(part==='arm1')return{f:16,r:-10*s,y:-5};if(part==='arm2')return{f:16,r:10*s,y:-5};return{f:6,r:8*s,y:10};}
function houndAnchorPos(part,side,target){const t=target||player,a=houndAnchor(part,side),c=Math.cos(t.dir),s=Math.sin(t.dir);return{x:t.x+a.f*c-a.r*s,y:t.y+a.f*s+a.r*c+a.y};}
function houndDry(){if(!player||player.dryCd>0)return;player.dryCd=.28;A.play('dry');}
function clearField(){enemies=[];bullets=[];grens=[];eshots=[];pickups=[];parts=[];floats=[];ripples=[];lights=[];pools=[];scorches=[];drones=[];vorts=[];beams=[];zaps=[];meleeFx=[];dieFx=[];iceHoles=[];icePatches=[],domes=[],pings=[];if(typeof raidFloor!=='undefined')raidFloor=null;if(typeof decoy!=='undefined')decoy=null;if(typeof nukes!=='undefined')nukes=[];if(typeof ovenQueue!=='undefined')ovenQueue=[];if(typeof ovenTimes!=='undefined')ovenTimes=[];if(typeof raidCutscene!=='undefined')raidCutscene=null;if(typeof structures!=='undefined')structures=[];if(typeof buildMode!=='undefined'){buildMode.active=false;buildMode.valid=false;buildMode.reason='';}if(typeof closeBaseModals==='function')closeBaseModals();banner=null;trauma=0;hurtFx=0;hitT=0;killT=0;flashFx=0;beamOn=false;}
function initDemo(){seed=randi(0,1e9);recycleAllChunks();poiCells.clear();clearField();build={};st={};recalc();player=freshPlayer();run=null;resetW();cam.x=0;cam.y=0;
for(let i=0;i<8;i++){const a=rand(TAU),d=rand(120,380),e=makeEnemy('walker',Math.cos(a)*d,Math.sin(a)*d,1);e.spawnT=0;e.demo=true;e.wx=e.x;e.wy=e.y;enemies.push(e);}}
function initRun(forceSeed){seed=Number.isFinite(forceSeed)?clamp(Math.floor(forceSeed),0,1e9):randi(0,1e9);recycleAllChunks();poiCells.clear();clearField();build={};st={};recalc();
player=freshPlayer();player.maxhp=st.maxHp;player.hp=st.maxHp;
const raid=S.gameMode==='raid',base=S.gameMode==='base';
run={time:0,score:0,kills:0,wave:1,phase:'inter',phaseT:3.5,toSpawn:0,spawnT:0,shots:0,hits:0,chain:0,comboT:0,maxChain:0,mode:raid?'raid':(base?'base':'survival'),diff:raid?'raid':(DIFFS[S.settings.difficulty]?S.settings.difficulty:'normal'),boss:null,bosses:0,xp:0,glassWaves:0,raidWon:false,raidDisaster:false,raidHappy:false,raidEnding:'',missStreak:0,oneHpKills:0,loadout:[...S.loadout]};
if(base){run.loadout=['pistol','pickaxe','axe'];run.res={wood:25,stone:15,ore:0,ingot:0,chip:0,cloth:0};run.phase='day';run.phaseT=75;run.spawnT=2;run.toSpawn=0;run.cleared=false;wTime=6;}
resetW();
rerolls=2;if(raid)setupRaidFloor(1);else for(let cx=-1;cx<=1;cx++)for(let cy=-1;cy<=1;cy++)chunkAt(cx,cy);
cam.x=0;cam.y=0;tScale=1;hitStop=0;slowT=0;spawnFxPlayer();}
function setupRaidFloor(n){
  const raw=Math.floor(Number(n)),floorNum=clamp(isFinite(raw)?raw:1,0,50),f=buildRaidFloor(Math.max(1,floorNum)),objs=[];
  const guestSync=typeof NET!=='undefined'&&NET.active&&!NET.isHost;
  if(floorNum===0){f.floor=0;f.label='ПОДВАЛ РАЗРАБОТЧИКА';f.safe={x:-420,y:-120,r:26,opened:false};}
  if(floorNum===1)f.basement={x:-420,y:0,r:24,holdT:0};
  if(floorNum===50)f.hostage=raidHostageSpot();
  if(floorNum===20)f.sage={x:460,y:-320,r:16,talked:false};
  raidFloor=f;recycleAllChunks();icePatches=[];
  for(const patch of f.icePatches)icePatches.push({...patch});
  player.x=0;player.y=430;player.vx=0;player.vy=0;player.kx=0;player.ky=0;
  run.wave=floorNum;run.phase='active';run.phaseT=0;run.toSpawn=0;run.spawnT=0;run.boss=null;
  const prop=(kind,x,y,size)=>{
    if(pointInWall(x,y,size+4))return null;
    const o={kind,x,y,size,ph:rand(TAU),rustle:0,flash:0,shake:0};
    if(kind==='barrel'){o.hitR=10;o.solid=true;o.hp=34;o.maxhp=34;o.dead=false;}
    else{o.hitR=Math.round(size*.72);o.solid=true;o.hp=26;o.maxhp=26;o.dead=false;}
    objs.push(o);return o;};
  for(const room of f.rooms){
    prop('barrel',room.x+rand(-room.w*.32,room.w*.32),room.y+rand(-room.h*.28,room.h*.28),12);
    if(f.theme==='reactor')for(let i=0;i<3;i++)prop('barrel',room.x+rand(-room.w*.36,room.w*.36),room.y+rand(-room.h*.32,room.h*.32),12);
    prop('crate',room.x+rand(-room.w*.34,room.w*.34),room.y+rand(-room.h*.3,room.h*.3),13);
    if(Math.random()<.7)prop('crate',room.x+rand(-room.w*.36,room.w*.36),room.y+rand(-room.h*.3,room.h*.3),11);
    const kind=Math.random()<.55?'medkit':'ammo',sx=room.x+rand(-room.w*.34,room.w*.34),sy=room.y+rand(-room.h*.28,room.h*.28);
    if(!pointInWall(sx,sy,18)&&dist2(sx,sy,player.x,player.y)>90*90){drop(kind,sx,sy);const pk=pickups[pickups.length-1];if(pk)pk.life=60;}
  }
  for(let cx=-4;cx<=3;cx++)for(let cy=-4;cy<=3;cy++){
    const g=document.createElement('canvas');g.width=CH;g.height=CH;
    chunks.set(cx+','+cy,{g,objs:objs.filter(o=>Math.floor(o.x/CH)===cx&&Math.floor(o.y/CH)===cy),glints:[],cx,cy,swampy:false,dirty:false});
  }
  const count=floorNum===0?6:10+floorNum*2;
  if(!guestSync)for(let i=0;i<count;i++){
    const p=raidSpawnPoint(34),e=makeEnemy(pickType(floorNum),p.x,p.y,floorNum);
    e.spawnT=0;e.wx=e.x;e.wy=e.y;
    if(floorNum>=4&&Math.random()<.09){e.elite=true;e.hp*=2.4;e.maxhp=e.hp;e.r*=1.14;e.score=Math.round(e.score*2.5);e.xp=Math.round(e.xp*2.5);e.dmg*=1.2;}
    enemies.push(e);
  }
  if(!guestSync&&f.bossFloor){
    const p=raidSpawnPoint(72),b=makeBoss(Math.floor(floorNum/5)-1,p.x,p.y,floorNum);
    b.spawnT=.6;enemies.push(b);run.boss=b;
  }
  const sub=floorNum===0?'🔐 Секретный подвал разработчика':(f.final?'🚁 ВЫХОД НА КРЫШУ':(f.bossFloor?'Босс-этаж · '+BOSSES[Math.floor(floorNum/5)-1].name:'Врагов: '+count));
  BAN('ЭТАЖ '+floorNum,sub,f.final?'#8dff3a':f.bossFloor?'#ff5d40':'#ffb020');
  A.play(f.bossFloor?'roar':'wave');shake(f.bossFloor?.6:.15);
  if(typeof NET!=='undefined'&&NET.active&&NET.isHost)NET.send('raid_floor',{floor:floorNum});
  saveRun();
  return f;
}
function updateRaidFloor(){
  if(!isRaidRun())return;
  if(typeof NET!=='undefined'&&NET.active&&!NET.isHost)return;
  if(raidFloor.final&&(raidFloor.omegaDown||run.omegaDown)&&!raidFloor.lift.open){
    raidFloor.lift.open=true;raidFloor.heliAlone=!(raidFloor.hostage&&raidFloor.hostage.rescued);
  }
  if(!raidFloor.cleared){
    const omegaDown=!!(raidFloor.final&&(raidFloor.omegaDown||run.omegaDown));
    if(enemies.length===0||omegaDown){
      const hostageOk=!raidFloor.final||!!(raidFloor.hostage&&raidFloor.hostage.rescued);
      if(hostageOk){
        raidFloor.cleared=true;raidFloor.lift.open=true;raidFloor.heliAlone=false;run.boss=null;
        BAN('ЭТАЖ '+run.wave+' ЗАЧИЩЕН','▲ Подойдите к лифту',"#8dff3a");
        A.play('clear');flash(.28,'#8dff3a');saveRun();
      }else if(omegaDown){
        raidFloor.cleared=true;raidFloor.lift.open=true;raidFloor.heliAlone=true;run.boss=null;
        BAN('ОМЕГА-РАЗРУШИТЕЛЬ ПОВЕРЖЕН','⚠ Улететь без пленника?','#ffb020');
        A.play('clear');flash(.28,'#ffb020');saveRun();
      }else if(!raidFloor.hostageWarned){
        raidFloor.hostageWarned=true;
        BAN('ВРАГИ УНИЧТОЖЕНЫ','🆘 Спасите пленника перед эвакуацией!','#3fd6ff');
      }
    }
    return;
  }
  if(raidFloor.final&&raidFloor.hostage&&raidFloor.hostage.rescued&&raidFloor.heliAlone){
    raidFloor.heliAlone=false;
    BAN('ПЛЕННИК НА БОРТУ','🚁 Полная эвакуация доступна','#8dff3a');
    saveRun();
  }
  const L=raidFloor.lift;
  if(L.open&&allLivingPlayers().some(lp=>dist2(lp.x,lp.y,L.x,L.y)<L.r*L.r))ascendRaidFloor();
}
function ascendRaidFloor(){
  if(!isRaidRun()||!raidFloor||!raidFloor.cleared)return;
  if(raidFloor.final){
    const alone=!(raidFloor.hostage&&raidFloor.hostage.rescued);
    run.raidWon=true;run.raidHappy=!alone;run.raidEnding=alone?'heli_alone':'heli_escape';
    run.score+=Math.round(12000*DIFFS.raid.score);
    if(!alone){const xpBonus=250;run.score+=Math.round(6000*DIFFS.raid.score);run.xp+=xpBonus;addXp(xpBonus);}
    else grantAch('gynophobia');
    startRaidCutscene(run.raidEnding);return;
  }
  const next=clamp(run.wave+1,1,50);
  run.score+=Math.round(500*next*DIFFS.raid.score);
  clearField();setupRaidFloor(next);
}
function startRaidCutscene(kind){
  if(typeof mode==='undefined')return;
  if(typeof NET!=='undefined'&&NET.active&&NET.isHost)NET.send('raid_cs',{kind});
  const nuke=kind==='nuke_collapse',alone=kind==='heli_alone',orbital=kind==='orbital_heli';
  const text=nuke
    ?(run&&run.wave<5
      ?'Вы вызвали ядерный удар внутри закрытого комплекса... Вы никого не смогли спасти, так ещё и сами были погребены под обломками.'
      :'Вы вызвали ядерный удар на высоте и обрушили несущие конструкции... Вы никого не смогли спасти, так ещё и сами разбились.')
    :alone
      ?'Омега-Разрушитель повержен, и вертолёт уносит вас с крыши... Правда, пленника вы так и не забрали. Здание рухнуло, а в рапорте вы написали, что никого не нашли.'
      :orbital
        ?'Орбитальный луч «Зенит» поразил цель с хирургической точностью... Включая ваш собственный вертолёт эвакуации. Эвакуация отменяется.'
        :'Пленник спасён, а Омега-Разрушитель повержен! Вертолёт уносит вас с крыши в безопасное место, пока за спиной рушится истерзанный боем комплекс. Хэппи-энд!';
  mode='cutscene';tScale=1;slowT=0;hitStop=0;trauma=0;flashFx=0;deathZoom=1;
  if(typeof keys!=='undefined')keys.clear();
  mouse.down=false;firePressed=false;beamOn=false;if(player)player.beam=null;
  if(typeof nukes!=='undefined')nukes=[];
  if(run){
    if(nuke||orbital){run.raidDisaster=true;run.raidWon=false;run.raidHappy=false;run.raidEnding=kind;}
    else{run.raidHappy=!alone;run.raidWon=true;run.raidEnding=kind;}
  }
  if(nuke&&S&&S.account){
    const nd=S.account.nukeDeaths||(S.account.nukeDeaths={low:false,high:false}),low=!!(run&&run.wave<5);
    nd[low?'low':'high']=true;
    grantAch(low?'nuke_low':'nuke_high');
    if(nd.low&&nd.high)grantAch('suicide_master');
    save();
  }
  raidCutscene={kind,t:0,shown:0,text,seed:rand(0,1000),collapseSfx:false,bladeSfx:false};
  A.play(orbital?'orbitalBoom':nuke?'nukeFall':'heliStart');shake(orbital?.9:nuke?.7:.2);
}
function advanceRaidCutscene(){
  const c=raidCutscene;if(mode!=='cutscene'||!c)return;
  if(c.shown<c.text.length){c.shown=c.text.length;A.play('click');return;}
  raidCutscene=null;A.play('clear');finishRun();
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
function activateRaidTerminal(){
  if(!isRaidRun()||!raidFloor||!raidFloor.easterTerminal||raidFloor.easterTerminal.used)return;
  const t=raidFloor.easterTerminal;t.used=true;t.holdT=0;
  drop('medkit',t.x-26,t.y+22);drop('ammo',t.x+26,t.y+22);
  burst(t.x,t.y-10,'spark',16,220,.6,3.5,'#5ce1e6');
  burst(t.x,t.y-10,'frost',10,150,.7,4,'#dff6ff');
  LT(t.x,t.y,150,.9,.4);A.play('unlock');
  toast('🖥 S.A.C.H.A. OS: Привет от создателя! Держи припасы',4);
}
function raidLiftRadio(x,y){
  if(!isRaidRun()||!raidFloor||raidFloor.lift.open)return;
  const L=raidFloor.lift;
  if(dist2(x,y,L.x,L.y)>Math.pow(L.r+105,2))return;
  if(wTime-(L.radioAt||-99)<10)return;
  L.radioAt=wTime;L.radioT=3.6;
  toast('📻 Диспетчер: Двери бронированные, гений. Сначала зачисти этаж!',3.5);
}
function executeMeleeHit(attacker,dir,w,dmgMul,critChance,saberSuper){
  if(!attacker||!w||typeof enemies==='undefined')return 0;
  const ax=attacker.x,ay=attacker.y,nx=Math.cos(dir),ny=Math.sin(dir);
  const isLocal=attacker===player;
  const skin=attacker.skin||(typeof S!=='undefined'?S.skin:'survivor');
  const doomD=skin==='doom'?1.1:1;
  const mul=(typeof dmgMul==='number'?dmgMul:(typeof st!=='undefined'&&st?st.dmg:1))*doomD;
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
const xpGain=Math.round(e.xp*(1+.05*run.wave)*(S.skin==='survivor'?1.1:1));run.xp+=xpGain;addXp(xpGain);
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
function revivePhoenix(){if(!player||player.secondLife!==true)return false;
  player.secondLife=false;player.hp=Math.max(1,Math.round(player.maxhp*.5));player.inv=2.5;grantAch('phoenix_rise');
  slowT=.55;tScale=.45;
  A.play('nova');flash(.65,'#ffb020');spawnFxPlayer();A.last.spawnFire=0;A.play('spawnFire');
  player.spawnTheme='fire';player.phoenixRiseT=1.35;player.spawnFx=1.35;
  explode(player.x,player.y,280,320,'Возрождение Феникса',{col:'#ff6a2a',hurt:false});
  for(let i=0;i<3;i++)P({type:'ring',x:player.x,y:player.y,vx:0,vy:0,life:.55+i*.17,size:95+i*92,col:i%2?'#ffd23f':'#ffb020',ph:0,rot:0,vr:0,z:0,vz:0});
  for(let i=0;i<46;i++){
    const a=i*.58,r=9+(i%13)*3.1;
    P({type:i%4===0?'spark':(i%2?'ember':'fire'),x:player.x+Math.cos(a)*r,y:player.y+Math.sin(a)*r*.42,
      vx:-Math.sin(a)*rand(25,70),vy:rand(-155,-65),z:rand(0,14),vz:rand(95,210),life:rand(.7,1.35),
      size:rand(2,5.2),col:i%4===0?'#ffffff':(i%2?'#ff6a2a':'#ffd23f'),ph:rand(TAU),rot:rand(TAU),vr:rand(-5,5)});}
  shake(.55);vib([30,40,55]);
  BAN('ВТОРАЯ ЖИЗНЬ!','Пламя Феникса вернуло вас в бой','#ffb020');return true;}
function reviveAnchor(){if(!player||player.anchorT<=0)return false;
  player.anchorT=0;player.hp=Math.max(1,Math.round(player.maxhp*.35));player.inv=2.2;player.bleed=0;player.bleedDmg=0;
  for(const e of enemies){if(e.dead)continue;const dx=e.x-player.x,dy=e.y-player.y,d=Math.hypot(dx,dy)||1;if(d>190+e.r)continue;const nx=dx/d,ny=dy/d,f=e.isBoss?120:520;e.kx+=nx*f;e.ky+=ny*f;}
  for(let i=0;i<3;i++)P({type:'ring',x:player.x,y:player.y,vx:0,vy:0,life:.4+i*.16,size:190,col:i%2?'#ffffff':'#3fd6ff',ph:0,rot:0,vr:0,z:0,vz:0});
  burst(player.x,player.y,'frost',26,260,.9,6,'#3fd6ff');shake(.6);vib(45);flash(.45,'#3fd6ff');A.play('up');
  BAN('ВРЕМЕННОЙ ЯКОРЬ!','Смерть отменена','#3fd6ff');return true;}
function nearestLivingAlly(radius){
  if(typeof NET==='undefined'||!NET.active||!NET.remotePlayers||typeof player==='undefined'||!player)return null;
  let best=null,bd=(radius||52)*(radius||52);
  for(const rp of NET.remotePlayers.values()){if(rp.dead||rp.downed||rp.hp<=0)continue;const dd=dist2(player.x,player.y,rp.x,rp.y);if(dd<bd){bd=dd;best=rp;}}
  return best;
}
function coopReviveDeadOnWaveStart(){
  if(typeof NET==='undefined'||!NET.active||typeof player==='undefined'||!player||!player.dead)return;
  let ally=null,bd=Infinity;
  if(NET.remotePlayers)for(const rp of NET.remotePlayers.values()){if(rp.dead||rp.downed||rp.hp<=0)continue;const dd=dist2(player.x,player.y,rp.x,rp.y);if(dd<bd){bd=dd;ally=rp;}}
  if(ally){player.x=ally.x+24;player.y=ally.y+14;}
  player.dead=false;player.downed=false;player.downT=0;player.reviveProg=0;player.hp=Math.max(1,Math.round(player.maxhp*.5));player.inv=2.5;
  BAN('ВЫ ВЕРНУЛИСЬ В БОЙ','Возрождение в начале волны','#46e08a');
  if(typeof spawnFxPlayer==='function')spawnFxPlayer();
  toast('Вы возродились в начале волны');
}
function handleFatalPlayerDamage(){
  if(typeof NET!=='undefined'&&NET.active&&NET.remotePlayers&&NET.remotePlayers.size>0){
    if(!player.downed&&!player.dead){
      player.downed=true;player.dead=false;player.downT=25;player.reviveProg=0;player.hp=1;
      player.bleed=0;player.bleedDmg=0;player.dashT=0;beamOn=false;player.beam=null;
      BAN('ВЫ РАНЕНЫ!','Дождитесь помощи союзника (25 с)','#ff4757');
      if(typeof NET.send==='function')NET.send('p_down',{id:currentPlayerKey(),x:Math.round(player.x),y:Math.round(player.y)});
    }
    return;
  }
  player.hp=0;die();
}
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
function die(){if(player&&player.latchedBy){player.latchedBy.latched=false;player.latchedBy.latchT=0;player.latchedBy=null;}clearRun();hasRun=false;mode='dying';deathT=0;tScale=.22;burst(player.x,player.y,'blood',30,250,.9,6,'#a02428');stamp(player.x,player.y,true);shake(1);
const theme=skinTheme(S.skin),cap=capTheme(theme),col=curSkin().glow;A.play('die'+cap);flash(.6,col);
dieFx.push({x:player.x,y:player.y,theme,col,t:0,dur:1.45});
for(let i=0;i<2;i++)P({type:'ring',x:player.x,y:player.y,vx:0,vy:0,life:.55+i*.3,size:110+i*150,col:i?'#ffffff':col,ph:0,rot:0,vr:0,z:0,vz:0});
for(let i=0;i<28;i++){const a=rand(TAU),sp=rand(30,130);P({type:i%2?'void':'ember',x:player.x+rand(-8,8),y:player.y+rand(-8,8),vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-rand(20,70),z:rand(0,6),vz:rand(80,220),life:rand(.6,1.25),size:rand(2,5),col:i%5===0?'#ffffff':col,ph:rand(TAU),rot:0,vr:rand(-5,5)});}
if(theme==='fire'){burst(player.x,player.y,'fire',26,260,1.1,7,'#ff6a2a');burst(player.x,player.y,'ember',20,160,1.3,5,'#ffd23f');}
else if(theme==='storm'){for(let i=0;i<7;i++)zaps.push({x1:player.x+rand(-120,120),y1:player.y-190-rand(0,80),x2:player.x+rand(-14,14),y2:player.y-rand(0,16),life:.5,max:.5,col:i%2?'#ffffff':'#9be7ff'});burst(player.x,player.y,'frost',30,260,1,6,'#9be7ff');}
else if(theme==='cyber'){burst(player.x,player.y,'ghost',24,180,1,9,'#3fd6ff');for(let i=0;i<5;i++)zaps.push({x1:player.x-rand(70,70),y1:player.y-rand(30,30),x2:player.x+rand(70,70),y2:player.y-rand(30,30),life:.35,max:.35,col:i%2?'#b06bff':'#3fd6ff'});}
else if(theme==='void'){burst(player.x,player.y,'void',36,210,1.2,7,'#7d5cff');for(let i=0;i<16;i++)P({type:'void',x:player.x+rand(-24,24),y:player.y+rand(-18,18),vx:rand(-60,60),vy:rand(-80,20),z:rand(0,20),vz:rand(30,120),life:rand(.7,1.3),size:rand(3,7),col:'#2a0b3a',ph:rand(TAU),rot:rand(TAU),vr:rand(-6,6)});}
else if(theme==='rad'){burst(player.x,player.y,'acid',30,240,1.2,7,'#a8ff3a');burst(player.x,player.y,'smoke',14,120,1.4,10,'#6e8b32');}
else if(theme==='holy'){burst(player.x,player.y,'firefly',30,240,1.1,5,'#ffd23f');burst(player.x,player.y,'spark',26,220,1,5,'#ffffff');}
else if(theme==='heavy'){burst(player.x,player.y,'dirt',26,220,1.1,8,'#8a7a5c');burst(player.x,player.y,'smoke',18,140,1.5,12,'#5c5c52');}
else{burst(player.x,player.y,'smoke',22,160,1.2,10,'#4a554b');burst(player.x,player.y,'spark',14,190,.8,4,'#8dff3a');}
document.body.classList.remove('playing');}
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
function fxAirstrikeMarker(w,x,y,dir){
  if(typeof nukes==='undefined'||!w)return;
  const orb=w.kind==='orbital';
  const tx=orb?x+Math.cos(dir)*95:x,ty=orb?y+Math.sin(dir)*95:y;
  const t=w.fuse||(orb?1.6:4.5);
  nukes.push({x:tx,y:ty,tx,ty,t,max:t,dead:false,kind:orb?'orbital':'nuke',col:w.col||'#a8ff3a',dmg:0,blast:w.blast,weapon:w.name,planeAng:dir+rand(-.35,.35),visual:true});
  LT(tx,ty,220,.8,.45);
  P({type:'ring',x:tx,y:ty,vx:0,vy:0,life:.6,size:orb?165:260,col:w.col||'#a8ff3a',ph:0,rot:0,vr:0,z:0,vz:0});
}
function fxSpecialShot(wId,kind,x,y,dir,w){
  if(!w)return;
  if(kind==='rail'||wId==='rail'){
    const len=w.range||620;
    beams.push({x1:x,y1:y,x2:x+Math.cos(dir)*len,y2:y+Math.sin(dir)*len,life:.28,max:.28,col:w.col||'#ffb020',w:7,kind:'rail'});
    LT(x,y,150,1,.12);flash(.1,w.col||'#ffb020');shake(.3);
  }else if(kind==='tesla'){
    let src={x,y},hit=[];
    for(let i=0;i<(w.chain||3);i++){
      let best=null,bd=Math.pow(i===0?(w.range||260):210,2);
      for(const e of enemies){if(e.dead||e.spawnT>0||hit.includes(e))continue;const dd=dist2(src.x,src.y,e.x,e.y);if(dd<bd){bd=dd;best=e;}}
      if(best){zaps.push({x1:src.x,y1:src.y,x2:best.x,y2:best.y,life:.22,max:.22,col:w.col||'#7fe3ff'});hit.push(best);src={x:best.x,y:best.y};}
      else{zaps.push({x1:src.x,y1:src.y,x2:src.x+rand(-90,90),y2:src.y+rand(-90,90),life:.15,max:.15,col:w.col||'#7fe3ff'});break;}
    }
    A.play('tesla');shake(.2);
  }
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
const isBossWave=w=>w%5===0;
function startWave(){const d=DIFFS[run.diff];run.cleared=false;if(run.wave===10)grantAch('wave10');if(run.wave===20)grantAch('wave20');
if(run.wave>=35)grantAch('wave35');if(run.wave>=10&&run.diff==='night')grantAch('nightmare');
const nPlayers=(typeof NET!=='undefined'&&NET.active)?(1+NET.remotePlayers.size):1;
const coopMul=1+.55*(nPlayers-1);
if(isBossWave(run.wave)){run.phase='active';run.toSpawn=Math.round(4*d.budget*coopMul);run.spawnT=2.5;spawnBoss();}
else{const b=Math.min(58,Math.round((6+3*run.wave)*d.budget));run.phase='active';run.toSpawn=Math.round(b*coopMul);run.spawnT=.4;
let sub=b+' врагов';
  if(run.wave===3)sub='Новый враг: Бегун — очень быстрый';else if(run.wave===4)sub='Появились элитные враги — золотая аура';
  else if(run.wave===5)sub='Впереди босс…';else if(run.wave===6)sub='Новый враг: Криомант — замораживает озеро';
  else if(run.wave===7)sub='Новые враги: Плевун (кислота) и быстрая Гончая';
  else if(run.wave===8)sub='Новый враг: Гнилец — взрывается при смерти';
  else if(run.wave===9)sub='Новый враг: Подрывник — взрывная бочка';else if(run.wave===11)sub='Новый враг: Швырятель — кидается другими зомби';
BAN('ВОЛНА '+run.wave,sub);A.play('wave');}
if(typeof coopReviveDeadOnWaveStart==='function')coopReviveDeadOnWaveStart();}
function waveDone(){if(isRaidRun())return;
if(isBaseRun()){
  if(run.cleared)return;
  run.cleared=true;
  const bonus=Math.round(50*run.wave*DIFFS[run.diff].score);run.score+=bonus;
  run.wave++;run.phase='day';run.phaseT=75;run.toSpawn=0;run.spawnT=3;run.boss=null;
  A.play('clear');BAN('☀ РАССВЕТ','Ночь пережита · +'+bonus+' очков','#ffd23f');
  return;}
if(run.cleared)return;run.cleared=true;const bonus=Math.round(25*run.wave*DIFFS[run.diff].score);run.score+=bonus;A.play('clear');
run.glassWaves=build.glass_cannon?(run.glassWaves||0)+1:0;if(run.glassWaves>=5)grantAch('glass_win');
if(!run.boss)openUpgrade(isBossWave(run.wave),bonus);}
function rollCards(fr){const glass=!!(build.glass_cannon||0),lowHp=st.maxHp<=35;
const pool2=UPG.filter(u=>{
if((build[u.id]||0)>=u.max)return false;
if(glass&&['hp','heavy_armor','juggernaut','regen','lifesteal'].indexOf(u.id)>=0)return false;
if((glass||lowHp)&&(u.id==='adrenaline'||u.id==='blood_pact'))return false;
return true;
}),out=[],used=new Set();
for(let i=0;i<3&&pool2.length;i++){let cand=pool2.filter(u=>!used.has(u.id));if(!cand.length)break;
if(fr&&i===0){const hi=cand.filter(u=>u.r!=='c');if(hi.length)cand=hi;}
let tot=0;const wg=cand.map(u=>{let w=RAR[u.r].w;if(fr&&u.r==='e')w*=2.2;if(fr&&u.r==='c')w*=.35;tot+=w;return w;});
let r=Math.random()*tot,pick=cand[0];
for(let j=0;j<cand.length;j++){r-=wg[j];if(r<=0){pick=cand[j];break;}}
used.add(pick.id);out.push(pick);}return out;}
let coopUpgTimer=null;
function clearCoopUpgTimer(){if(coopUpgTimer){clearInterval(coopUpgTimer);coopUpgTimer=null;}}
function coopUpgradeShow(bw,bonus,broadcast){
  clearCoopUpgTimer();
  $('uTitle').textContent=bw?'ТРОФЕЙ БОССА':'ВОЛНА '+run.wave+' ЗАЧИЩЕНА';$('uTitle').className='pt '+(bw?'gold':'acid');
  const base=(bw?'Гарантированное редкое улучшение · +':'Бонус +')+bonus+' очков · выбери улучшение';
  $('rrLeft').textContent=rerolls;$('btnReroll').disabled=rerolls<=0;
  renderCards();showScreen('upgrade');
  const ov=$('ovUpgrade');if(ov)ov.classList.add('coop-upg');
  let left=12;
  const paint=()=>{const el=$('uSub');if(el)el.textContent=base+' · авто-выбор через '+left+'с';};
  paint();
  if(typeof NET!=='undefined'&&NET.active&&NET.isHost&&broadcast!==false)NET.send('coop_upg',{bw:!!bw,bonus:bonus||0});
  coopUpgTimer=setInterval(()=>{
    if(scr!=='upgrade'){clearCoopUpgTimer();return;}
    left--;
    if(left<=0){clearCoopUpgTimer();if(cardSet.length)takeCard(0);else nextWave();return;}
    paint();
  },1000);
}
function openUpgrade(bw,bonus,broadcast){if(isBaseRun())return;upBoss=bw;cardSet=rollCards(bw);if(!cardSet.length){nextWave();return;}
const coop=typeof NET!=='undefined'&&NET.active;
const ovEl=$('ovUpgrade');if(ovEl)ovEl.classList.remove('coop-upg');
flashFx=0;trauma=0;shX=0;shY=0;keys.clear();mouse.down=false;firePressed=false;beamOn=false;if(player)player.beam=null;mStick=null;aStick=null;
if(coop){coopUpgradeShow(bw,bonus,broadcast);return;}
mode='upgrade';
  $('uTitle').textContent=bw?'ТРОФЕЙ БОССА':'ВОЛНА '+run.wave+' ЗАЧИЩЕНА';$('uTitle').className='pt '+(bw?'gold':'acid');
  $('uSub').textContent=(bw?'Гарантированное редкое улучшение · +':'Бонус +')+bonus+' очков · выбери улучшение (1–3)';
$('rrLeft').textContent=rerolls;$('btnReroll').disabled=rerolls<=0;renderCards();showScreen('upgrade');}
function renderCards(){$('uCards').innerHTML=cardSet.map((u,i)=>{const lv=build[u.id]||0;
return '<div class="card '+u.r+'" data-i="'+i+'"><span class="ck">'+(i+1)+'</span>'+(lv?'<span class="cl">ур. '+lv+'/'+u.max+'</span>':'')+'<div class="ci">'+u.i+'</div><div><div class="cn">'+u.n+'</div><div class="cd">'+u.d+'</div><span class="cr">'+RAR[u.r].n+'</span></div></div>';}).join('');
for(const el of $('uCards').children){el.onclick=()=>takeCard(+el.dataset.i);el.onmouseenter=()=>A.play('card');}}
function takeCard(i){const u=cardSet[i];if(!u)return;build[u.id]=(build[u.id]||0)+1;const before=st.maxHp;recalc();
if(build.glass_cannon)player.hp=1;
else{if(u.id==='hp')player.hp=Math.min(player.maxhp,player.hp+25+(st.maxHp-before));
if(u.id==='heavy_armor')player.hp=Math.min(player.maxhp,player.hp+60);
if(u.id==='juggernaut')player.hp=Math.min(player.maxhp,player.hp+180);
player.hp=Math.min(player.hp,player.maxhp);}
if(u.id==='mag')for(let k=0;k<ws.length;k++)ws[k].ammo=Math.min(magSize(loadoutW()[k]),ws[k].ammo+Math.ceil(loadoutW()[k].mag*.4));
A.play('up');toast(u.i+' '+u.n+' — '+u.d,3);FL(player.x,player.y-34,u.n,'#8dff3a',true);
burst(player.x,player.y,'heal',14,110,.8,5,'#8dff3a');LT(player.x,player.y,220,.9,.5);
if(typeof NET!=='undefined'&&NET.active){clearCoopUpgTimer();const ov=$('ovUpgrade');if(ov)ov.classList.remove('coop-upg');if(NET.isHost)nextWave();else showScreen(null);return;}
nextWave();}
function nextWave(){
if(typeof NET!=='undefined'&&NET.active){clearCoopUpgTimer();const ov=$('ovUpgrade');if(ov)ov.classList.remove('coop-upg');showScreen(null);if(NET.isHost){run.wave++;run.phase='inter';run.phaseT=4.5;run.cleared=false;mode='play';}return;}
run.wave++;run.phase='inter';run.phaseT=4.5;run.cleared=false;mode='play';saveRun();showScreen(null);}
function darkness(){
if(isBaseRun())return run.phase==='night'?.62:0;
const t=(wTime/240+.18)%1;
if(t>=.08&&t<.42)return 0;
const nt=t>=.42?(t-.42)/.66:(t+.58)/.66;
return Math.pow(Math.sin(nt*Math.PI),1.4)*.62;}
function dayInfo(){if(isBaseRun())return run.phase==='night'?['Ночь','#3fd6ff']:['День','#ffd23f'];const t=(wTime/240+.18)%1;if(t<.08)return['Рассвет','#ffb020'];if(t<.42)return['День','#ffd23f'];if(t<.58)return['Закат','#ff9a3c'];return['Ночь','#3fd6ff'];}
function updateBoss(e,dt,night,slow){const p=player;let tgt=p;
if(typeof allLivingPlayers==='function'){let bd=Infinity;for(const lp of allLivingPlayers()){const dd=dist2(e.x,e.y,lp.x,lp.y);if(dd<bd){bd=dd;tgt=lp;}}}
const dx=tgt.x-e.x,dy=tgt.y-e.y,d=Math.hypot(dx,dy)||1;
e.phase=e.hp/e.maxhp<.4?2:1;e.kx*=Math.exp(-5*dt);e.ky*=Math.exp(-5*dt);
if(e.tele){e.tele.t+=dt;if(e.tele.t>e.tele.dur)e.tele=null;}
let mx=dx/d,my=dy/d,sp=e.spd*(e.inWater?.6:1)*night*(e.phase===2?1.18:1)*(e.freeze>0?.5:1)*(e.shock>0?.75:1)*(slow||1);
const fire=(a,speed,dmg,life,extra)=>eshots.push(Object.assign({x:e.x+Math.cos(a)*e.r*.65,y:e.y+Math.sin(a)*e.r*.65,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,life:life||2,ph:rand(TAU),dmg:dmg||12,dead:false,friendly:false},extra||{}));
const freezeWater=(x,y,r)=>{for(let i=0;i<7;i++){const a=TAU/7*i,wx=x+Math.cos(a)*r*.55,wy=y+Math.sin(a)*r*.55;
if(isWater(wx,wy)&&!isIce(wx,wy))icePatches.push({x:wx,y:wy,r:72,life:14,max:14});}
if(isWater(x,y)&&!isIce(x,y))icePatches.push({x,y,r:90,life:14,max:14});};
const optsMap={butcher:['charge','slam','summon'],hive:['fan','pool','summon'],colossus:['burst','slam','summon'],frostlord:['icefan','freezezone','summon'],pyro:['firering','firevolley','ignite'],necromancer:['voidwave','raise','summon'],behemoth:['ram','shockwave','summon'],storm:['chain','bolt','summon'],plague:['acid','raise','burst'],omega:['laser','shockwave','elite']};
const opts=optsMap[e.boss]||optsMap.colossus;
const smap={butcher:'walker',hive:'runner',colossus:'bloater',frostlord:'cryo',pyro:'bomber',necromancer:'spitter',behemoth:'brute',storm:'runner',plague:'runner',omega:'brute'};
if(e.state==='idle'){e.atkCd-=dt*(e.phase===2?1.35:1);
if(e.boss==='hive'){if(d<230){mx=-mx;my=-my;}else if(d<300){mx=-dy/d;my=dx/d;}}
else if(e.boss==='frostlord'||e.boss==='storm'||e.boss==='plague'){mx+=-dy/d*(e.phase===2?.35:.2);my+=dx/d*(e.phase===2?.35:.2);}
if(e.atkCd<=0){e.atk=choice(opts);e.state='tele';e.stateT=e.atk==='charge'?.75:e.atk==='ram'?.72:e.atk==='slam'?.85:e.atk==='bolt'?.8:.6;
if(e.atk==='charge'||e.atk==='ram')e.tele={kind:'line',x:e.x,y:e.y,ang:Math.atan2(dy,dx),len:Math.min(d+120,520),t:0,dur:e.stateT};
else if(e.atk==='bolt'){e.cdx=tgt.x;e.cdy=tgt.y;e.tele={kind:'circle',x:tgt.x,y:tgt.y,r:120,t:0,dur:e.stateT};}
else if(e.atk==='slam')e.tele={kind:'circle',x:e.x,y:e.y,r:200,t:0,dur:e.stateT};
else if(['burst','firering','shockwave','acid'].indexOf(e.atk)>=0)e.tele={kind:'circle',x:e.x,y:e.y,r:e.atk==='shockwave'?250:150,t:0,dur:e.stateT};
A.play(e.atk==='chain'||e.atk==='bolt'?'plasma':'spit');}}
else if(e.state==='tele'){mx*=.12;my*=.12;e.stateT-=dt;
if(e.stateT<=0){e.state='act';
if(e.atk==='charge'){e.cdx=dx/d;e.cdy=dy/d;e.stateT=.6;A.play('dash');shake(.3);}
else if(e.atk==='ram'){if(e.rams<=0)e.rams=e.phase===2?3:2;e.rams--;e.cdx=dx/d;e.cdy=dy/d;e.stateT=.42;A.play('dash');shake(.25);}
else if(e.atk==='slam'){e.stateT=.5;A.play('slam');shake(.75);flash(.2,'#ffb020');
P({type:'ring',x:e.x,y:e.y,vx:0,vy:0,life:.5,size:210,col:'#ffb020',ph:0,rot:0,vr:0,z:0,vz:0});
burst(e.x,e.y,'dirt',24,300,.6,6,'#4a3a22');scorch(e.x,e.y,150);
if(mode==='play')damagePlayersNear(e.x,e.y,200,26,'');
for(let i=0;i<10;i++)fire(TAU/10*i,220,10,1.1);}
else if(e.atk==='fan'){e.stateT=.45;const a0=Math.atan2(dy,dx);
for(let i=0;i<7;i++)fire(a0+(i-3)*.19,320,12,2.4);A.play('spit');}
else if(e.atk==='pool'){e.stateT=.5;for(let i=0;i<4;i++){const a=rand(TAU),dd=rand(60,220);pool(tgt.x+Math.cos(a)*dd,tgt.y+Math.sin(a)*dd,58,8,'acid');}A.play('acid');}
else if(e.atk==='burst'){e.stateT=.6;A.play('boom');shake(.4);
for(let k=0;k<2;k++)for(let i=0;i<16;i++)fire(TAU/16*i+k*.2,230+k*70,11,2);}
else if(e.atk==='summon'){e.stateT=.6;A.play('roar');shake(.35);
const t=smap[e.boss]||'walker';
const types=e.boss==='behemoth'?[...Array(e.phase===2?2:1).fill('brute'),'runner','runner']:Array(e.phase===2?5:3).fill(t);
for(const type of types){const a=rand(TAU),dd=rand(70,130),m=makeEnemy(type,e.x+Math.cos(a)*dd,e.y+Math.sin(a)*dd,run.wave);m.spawnT=.4;enemies.push(m);}}
else if(e.atk==='icefan'){e.stateT=.5;freezeWater(tgt.x,tgt.y,190);freezeArea(tgt.x,tgt.y,150,1.4);
const a0=Math.atan2(dy,dx);for(let i=0;i<11;i++)fire(a0+(i-5)*.16,310,13,1.9,{col:'#9be7ff',freezeShot:true});
if(mode==='play'){if(dist2(p.x,p.y,e.x,e.y)<230*230)p.chillT=Math.max(p.chillT||0,1.6);if(typeof NET!=='undefined'&&NET.active)for(const lp of allLivingPlayers())if(lp!==p&&dist2(lp.x,lp.y,e.x,e.y)<230*230)damagePlayer(13,'frost',lp);}A.play('freeze');}
else if(e.atk==='freezezone'){e.stateT=.7;freezeWater(e.x,e.y,250);
for(let i=0;i<5;i++){const a=rand(TAU),dd=rand(50,210);pool(e.x+Math.cos(a)*dd,e.y+Math.sin(a)*dd,80,7,'frost');}
if(mode==='play'){if(dist2(p.x,p.y,e.x,e.y)<200*200)p.chillT=Math.max(p.chillT||0,2);if(typeof NET!=='undefined'&&NET.active)for(const lp of allLivingPlayers())if(lp!==p&&dist2(lp.x,lp.y,e.x,e.y)<200*200)damagePlayer(18,'frost',lp);}A.play('freeze');}
else if(e.atk==='firering'){e.stateT=.55;A.play('boom');shake(.4);
P({type:'ring',x:e.x,y:e.y,vx:0,vy:0,life:.55,size:200,col:'#ff7a2a',ph:0,rot:0,vr:0,z:0,vz:0});
explode(e.x,e.y,190,18,'Пиромант',{small:true,col:'#ff7a2a'});scorch(tgt.x,tgt.y,90);
if(mode==='play')damagePlayersNear(e.x,e.y,190,24,'fire');}
else if(e.atk==='firevolley'){e.stateT=.6;const a0=Math.atan2(dy,dx);
for(let i=0;i<12;i++)fire(a0+(i-5.5)*.12,300,14,1.9,{fire:true,col:'#ff9a3c'});A.play('spit');}
else if(e.atk==='ignite'){e.stateT=.5;for(let i=0;i<5;i++){const a=rand(TAU),dd=rand(60,220);pool(tgt.x+Math.cos(a)*dd,tgt.y+Math.sin(a)*dd,72,6,'fire');}
scorch(tgt.x,tgt.y,110);A.play('acid');}
else if(e.atk==='voidwave'){e.stateT=.6;for(let i=0;i<12;i++)fire(TAU/12*i+wTime,260,16,2.2,{void:true,col:'#7d5cff'});A.play('plasma');}
else if(e.atk==='raise'){e.stateT=.7;A.play('roar');shake(.35);
const poolTypes=e.boss==='plague'?['runner','bloater','runner']:e.boss==='omega'?['cryo','bomber','brute']:['brute','spitter','bomber'];
for(let i=0;i<(e.phase===2?6:4);i++){const a=rand(TAU),dd=rand(80,160),m=makeEnemy(choice(poolTypes),e.x+Math.cos(a)*dd,e.y+Math.sin(a)*dd,run.wave);
m.elite=true;m.hp*=1.6;m.maxhp=m.hp;m.r*=1.08;m.spawnT=.35;enemies.push(m);}}
else if(e.atk==='shockwave'){e.stateT=.55;A.play('boom');shake(.7);
P({type:'ring',x:e.x,y:e.y,vx:0,vy:0,life:.55,size:270,col:e.col,ph:0,rot:0,vr:0,z:0,vz:0});
explode(e.x,e.y,250,28,e.name,{small:true,col:e.col});
if(mode==='play')damagePlayersNear(e.x,e.y,240,30,'');}
else if(e.atk==='chain'){e.stateT=.6;A.play('plasma');
zaps.push({x1:e.x,y1:e.y-12,x2:tgt.x,y2:tgt.y,life:.3,max:.3,col:'#dff3ff'});
if(mode==='play')for(const lp of allLivingPlayers())damagePlayer(20,'',lp);
for(const o of enemies){if(o.dead||o===e||dist2(e.x,e.y,o.x,o.y)>220*220)continue;o.stun=Math.max(o.stun||0,.6);o.shock=Math.max(o.shock||0,1.4);zaps.push({x1:e.x,y1:e.y-12,x2:o.x,y2:o.y,life:.24,max:.24,col:'#9be7ff'});}}
else if(e.atk==='bolt'){e.stateT=.4;A.play('plasma');shake(.3);
zaps.push({x1:e.x,y1:e.y-16,x2:e.cdx,y2:e.cdy,life:.35,max:.35,col:'#dff3ff'});
burst(e.cdx,e.cdy,'spark',16,240,.5,3,'#dff3ff');
if(mode==='play')damagePlayersNear(e.cdx,e.cdy,120,30,'');}
else if(e.atk==='acid'){e.stateT=.5;A.play('acid');
for(let i=0;i<6;i++){const a=rand(TAU),dd=rand(60,230);pool(tgt.x+Math.cos(a)*dd,tgt.y+Math.sin(a)*dd,70,7,'acid');}
for(let i=0;i<8;i++)fire(rand(TAU),260,12,2,{col:'#a8d84f'});}
else if(e.atk==='laser'){e.stateT=.8;A.play('plasma');shake(.4);
for(let i=0;i<8;i++){const a=TAU/8*i+wTime*.15;beams.push({x1:e.x,y1:e.y,x2:e.x+Math.cos(a)*560,y2:e.y+Math.sin(a)*560,life:.5,max:.5,col:'#ff4fa0',w:8});
zaps.push({x1:e.x,y1:e.y,x2:e.x+Math.cos(a)*520,y2:e.y+Math.sin(a)*520,life:.4,max:.4,col:'#b06bff'});}
if(mode==='play')damagePlayersNear(e.x,e.y,270,28,'');}
else if(e.atk==='elite'){e.stateT=.7;A.play('roar');shake(.4);
for(let i=0;i<4;i++){const a=rand(TAU),dd=rand(90,170),m=makeEnemy(choice(['brute','spitter','cryo','bomber']),e.x+Math.cos(a)*dd,e.y+Math.sin(a)*dd,run.wave);
m.elite=true;m.hp*=2;m.maxhp=m.hp;m.r*=1.12;m.spawnT=.35;enemies.push(m);}}}}
else if(e.state==='act'){e.stateT-=dt;
if(e.atk==='charge'||e.atk==='ram'){mx=e.cdx;my=e.cdy;sp=e.spd*(e.atk==='ram'?9:7.5)*(e.shock>0?.75:1)*(slow||1);
if(Math.random()<.6)burst(e.x,e.y,'dirt',2,80,.4,4,'#4a3a22');}else{mx*=.2;my*=.2;}
if(e.stateT<=0){if(e.atk==='ram'&&e.rams>0){e.state='tele';e.stateT=.2;e.tele={kind:'line',x:e.x,y:e.y,ang:Math.atan2(dy,dx),len:Math.min(d+120,520),t:0,dur:.2};}
else{e.state='idle';e.atkCd=e.phase===2?rand(1.5,2.4):rand(2.4,3.6);}}}
if(!(e.state==='act'&&(e.atk==='charge'||e.atk==='ram'))){const st2=steerDir(e,mx,my);mx=st2.x;my=st2.y;}
if(e.shock>0){const jw=Math.sin(wTime*36+e.ph)*.28,ox=mx,oy=my;mx=ox-oy*jw;my=oy+ox*jw;}
moveEnt(e,(mx*sp+e.kx)*dt,(my*sp+e.ky)*dt);if(isRaidRun()){const wr=resolveWallCircle(e.x,e.y,e.r);e.x=wr.x;e.y=wr.y;}e.step+=dt*6;
if(mode==='play'){
  let contact=false;
  for(const lp of allLivingPlayers()){
    if(Math.hypot(lp.x-e.x,lp.y-e.y)>=e.r+(lp.r||p.r)+6)continue;
    contact=true;
    if(e.state==='act'&&(e.atk==='charge'||e.atk==='ram'))damagePlayer(32,'',lp);
    else if(e.atkCd<=0)damagePlayer(e.dmg,'',lp);
  }
  if(contact){
    if(e.state==='act'&&(e.atk==='charge'||e.atk==='ram')){e.state='idle';e.atkCd=2;}
    else if(e.atkCd<=0)e.atkCd=1;
  }
}}
function updateParts(dt){for(const p of parts){p.t+=dt;
switch(p.type){
case'blood':case'acid':case'dirt':p.vx*=Math.exp(-6*dt);p.vy*=Math.exp(-6*dt);p.x+=p.vx*dt;p.y+=p.vy*dt;break;
case'smoke':p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=Math.exp(-1.5*dt);p.vy*=Math.exp(-1.5*dt);p.size+=16*dt;p.z=(p.z||0)+(p.vz||0)*dt;p.vz=(p.vz||0)*Math.exp(-.9*dt);break;
case'spark':case'frost':case'void':p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=Math.exp(-3.5*dt);p.vy*=Math.exp(-3.5*dt);break;
case'fire':case'ember':p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=Math.exp(-3.5*dt);p.vy*=Math.exp(-3.5*dt);p.z=(p.z||0)+(p.vz||0)*dt;p.vz=(p.vz||0)*Math.exp(-.9*dt);break;
case'casing':case'rock':{const rock=p.type==='rock';p.z+=p.vz*dt;p.vz-=(rock?1150:900)*dt;
if(p.z<0){p.z=0;p.vz*=rock?-.35:-.4;p.vx*=rock?.55:.6;p.vy*=rock?.55:.6;if(Math.abs(p.vz)<(rock?55:40))p.vz=0;}
p.x+=p.vx*dt;p.y+=p.vy*dt;p.rot+=p.vr*dt;break;}
case'drop':p.vz-=1250*dt;p.z+=p.vz*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.z<=0&&p.vz<0){p.t=p.life;if(Math.random()<.35)ripples.push({x:p.x,y:p.y,r:2,life:.55,t:0});}break;
case'leaf':p.vx+=Math.sin(p.t*3+p.ph)*20*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.rot+=p.vr*dt;break;
case'firefly':p.vx=Math.sin(p.t*.7+p.ph)*14;p.vy=Math.cos(p.t*.9+p.ph)*11;p.x+=p.vx*dt;p.y+=p.vy*dt;break;
case'heal':p.y+=p.vy*dt;p.vy-=20*dt;break;}}
parts=parts.filter(p=>p.t<p.life);}
function ambient(dt){const q=S.settings.quality;
if(player)for(const c of chunks.values())for(const o of c.objs)if(o.kind==='leafpile'&&o.rustle<.2&&dist2(o.x,o.y,player.x,player.y)<Math.pow(o.size+player.r+8,2)){
o.rustle=1;A.play('bush');burst(o.x,o.y,'leaf',7,80,.8,3.5,choice(['#b06a28','#c47a2e','#d4883a']));}
ambient.fireT=(ambient.fireT||0)-dt;
if(ambient.fireT<=0){ambient.fireT=rand(1.8,3.2);
if(player){let nearFire=false;for(const c of chunks.values()){for(const o of c.objs)if(o.kind==='fire'&&!o.dead&&!o.broken&&dist2(o.x,o.y,player.x,player.y)<140*140){nearFire=true;break;}if(nearFire)break;}if(nearFire)A.play('fireCrackle');}}
if(q==='low')return;
if(darkness()>.35){flyT-=dt;if(flyT<=0){flyT=.4;
if(parts.filter(p=>p.type==='firefly').length<(q==='high'?18:10)){const a=rand(TAU),d=rand(150,520);
P({type:'firefly',x:cam.x+Math.cos(a)*d,y:cam.y+Math.sin(a)*d,vx:0,vy:0,life:rand(5,9),size:2,col:'#c8ff6a',ph:rand(TAU),rot:0,vr:0,z:0,vz:0});}}}
if(player&&biomeAt(player.x,player.y)==='autumn'){leafT-=dt;if(leafT<=0){leafT=.5;
P({type:'leaf',x:cam.x+rand(-W/2,W/2)/ZOOM,y:cam.y-H/2/ZOOM-20,vx:rand(-25,-5),vy:rand(35,60),life:rand(3,5),size:3.5,col:choice(['#c47a2e','#b06a28','#d4883a']),ph:rand(TAU),rot:rand(TAU),vr:rand(-4,4),z:0,vz:0});}}
emberT-=dt;if(emberT<=0){emberT=.12;
for(const c of chunks.values())for(const o of c.objs)if(o.kind==='fire'&&dist2(o.x,o.y,cam.x,cam.y)<490000)
P({type:'ember',x:o.x+rand(-5,5),y:o.y+rand(-4,4),vx:rand(-14,14),vy:rand(-55,-25),life:rand(.6,1.2),size:2.4,col:'#ffb020',ph:rand(TAU),rot:0,vr:0,z:0,vz:0});}}

// SEC: none (entities.js — клиентская логика оружия/эффектов).
// SEC-SERVER: урон/награды/очки, рассчитанные здесь, нельзя считать доверенными; серверные RPC должны валидировать итоговый score.
