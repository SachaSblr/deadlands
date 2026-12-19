"use strict";

function allLivingPlayers(){
  const out=[];
  if(typeof player!=='undefined'&&player&&player.hp>0&&!player.downed&&mode!=='dying'&&mode!=='over')out.push(player);
  if(typeof NET!=='undefined'&&NET.remotePlayers){
    for(const rp of NET.remotePlayers.values())if(rp&&!rp.dead&&rp.hp>0&&!rp.downed)out.push(rp);
  }
  return out;
}
const SKIN_THEME={survivor:'tac',stalker:'rad',marine:'heavy',doom:'tac',ronin:'cyber',ghost:'tac',void:'void',hulk:'heavy',paladin:'holy',cryohunter:'storm',inferno:'fire',chrono:'cyber',novaavatar:'holy',isotope:'rad',archon:'storm',reaper:'void',phoenix:'fire',valkyrie:'holy',silver:'tac',madmax:'rad',witcher:'void',sarah:'heavy',gigachad:'heavy',hunk:'tac',malenia:'fire',neo:'cyber',isaac:'cyber',doomguy:'fire',guts:'void',freeman:'rad',vergil:'storm'};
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
dashCd:(curSkill().cd||1.5)*Math.pow(.72,g('dash'))*Math.pow(.75,g('adrenaline'))*(g('juggernaut')?1.5:1)*(S.skin==='void'?.85:1),
magnet:70*(1+g('magnet')),crit:.08+.12*g('crit'),critMul:2.2,pierce:g('pierce')+g('heavy_barrel'),
regen:berserk?0:.8*g('regen'),
dr:Math.pow(.85,g('dr'))*Math.pow(.88,g('heavy_armor'))*Math.pow(.55,g('juggernaut'))*(berserk?1.4:1),
ls:berserk?0:.05*g('lifesteal'),expl:.18*g('explosive')+.3*g('overcharge'),melee:1,
droneN:g('drone'),flame:g('flamedash')>0,berserk,glass,juggernaut:g('juggernaut')>0};
if(S.skin==='marine'&&!glass)st.maxHp+=15;
if(S.skin==='ronin')st.speed+=.08;
if(S.skin==='ghost')st.crit+=.06;
if(S.skin==='paladin'&&!berserk)st.regen+=.5;
if(S.skin==='chrono')st.rel*=.88;
if(S.skin==='isotope')st.dmg+=.1;
const sb=curSkin().bonus;
if(sb){if(sb.dmg)st.dmg+=sb.dmg;if(sb.rof)st.rof*=sb.rof;if(sb.rel)st.rel*=sb.rel;if(sb.mag)st.mag*=sb.mag;
if(sb.crit)st.crit+=sb.crit;if(sb.speed)st.speed+=sb.speed;if(sb.maxHp)st.maxHp+=sb.maxHp;
if(sb.dr)st.dr*=sb.dr;if(sb.ls)st.ls+=sb.ls;if(sb.regen)st.regen+=sb.regen;
if(sb.dashCd)st.dashCd*=sb.dashCd;if(sb.melee)st.melee+=sb.melee;}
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
if(base){run.loadout=['pistol','pickaxe','axe'];run.res={wood:25,stone:15,ore:0,ingot:0,chip:0,cloth:0,copper:0,iron:0,gold:0,copper_ore:0,iron_ore:0,gold_ore:0,diamond:0};run.phase='day';run.phaseT=75;run.spawnT=2;run.toSpawn=0;run.cleared=false;wTime=6;}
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
