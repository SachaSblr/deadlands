"use strict";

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
