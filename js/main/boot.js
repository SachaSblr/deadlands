"use strict";
let slots=[];
function buildSlots(){const bar=$safe('weaponbar');bar.innerHTML='';slots=[];
loadoutW().forEach((w,i)=>{const b=document.createElement('button');b.className='ws';
b.innerHTML='<span class="k">'+keyLabel(bindOf('slot'+(i+1)))+'</span><canvas width="168" height="52"></canvas><span class="n">'+w.name+'</span><span class="a"></span><i class="rl"></i>';
b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); if (mode === 'play') { selectW(i); tutAction('swap'); } });bar.appendChild(b);gunIcon(b.querySelector('canvas'),w,1.55);
slots.push({el:b,a:b.querySelector('.a'),rl:b.querySelector('.rl'),last:''});});}
function syncHUD(){document.body.classList.toggle('coop',typeof NET!=='undefined'&&!!NET.active);document.body.classList.toggle('base-run',typeof isBaseRun==='function'&&isBaseRun());const bBtn=$safe('btnBuild');if(bBtn)bBtn.classList.toggle('active',typeof buildMode!=='undefined'&&!!buildMode.active);if(!run||!player||!slots.length)return;const lw=loadoutW();
for(let i=0;i<lw.length;i++){const w=lw[i],s=ws[i],sl=slots[i];
let txt=w.kind==='beam'?Math.round(s.ammo)+'%':(s.rel>0?'⟳ '+s.rel.toFixed(1)+'с':s.ammo+' / '+(s.res===null?'∞':s.res));
if(i===curW&&w.id==='lightsaber'){const ch=clamp(player.saberCharge||0,0,12);txt=ch>=12?'🔥 СУПЕР ГОТОВ!':'⚡ '+ch+' / 12';}
if(txt!==sl.last){sl.a.textContent=txt;sl.last=txt;}
sl.el.classList.toggle('on',i===curW);sl.el.classList.toggle('zero',s.ammo<=0&&s.rel<=0&&w.kind!=='beam');
sl.el.classList.toggle('nuke',(w.kind==='nuke'||w.kind==='orbital')&&s.rel>0);
sl.rl.style.width=s.rel>0?clamp((1-s.rel/Math.max(1,w.kind==='nuke'?(w.rel||120):w.kind==='orbital'?(w.rel||35):(w.rel||0)*(st.rel||1)))*100,0,100)+'%':'0%';}
const btn=$safe('btnDash'),sk=curSkill(),icon=btn.querySelector('span');if(icon)icon.textContent=sk.icon;
if(curSkill().id==='anchor'){
  const pct=!player.anchorUsed?1:(player.anchorT>0?clamp(player.anchorT/3,0,1):0);
  btn.style.setProperty('--p',String(pct));btn.classList.toggle('spent',!!player.anchorUsed&&player.anchorT<=0);
  btn.title=player.anchorT>0?'⏳ Якорь: '+player.anchorT.toFixed(1)+'с':(player.anchorUsed?'⏳ Якорь использован':'⏳ Якорь готов');
}else{
  btn.classList.remove('spent');btn.style.setProperty('--p',String(1-clamp(player.dashCd/(st.dashCd||1),0,1)));btn.title=sk.name+' — '+sk.desc;
}}
function gotoMenu(){if(runTut){hideTutBox();runTut=null;}mode='menu';if(!hasRun)initDemo();showScreen('hub');showTab(menuTab);}
function startGame(forceSeed){clearRun();initRun(forceSeed);hideTutBox();menuTour=null;buildSlots();applyTouchLayout();hasRun=true;mode='play';document.body.classList.toggle('coop',typeof NET!=='undefined'&&!!NET.active);document.body.classList.toggle('base-run',typeof isBaseRun==='function'&&isBaseRun());const bBtn=$safe('btnBuild');if(bBtn)bBtn.classList.toggle('active',typeof buildMode!=='undefined'&&!!buildMode.active);keys.clear();mouse.down=false;firePressed=false;showScreen(null);
S.account.skinsPlayed=S.account.skinsPlayed||{};S.account.skinsPlayed[S.skin]=(S.account.skinsPlayed[S.skin]||0)+1;
if(SKINS.filter(s=>(S.account.skinsPlayed[s.id]||0)>0).length===SKINS.length)grantAch('all_skins');
if(S.combatTutDone===false&&!isBaseRun())beginCombatTutorial();saveRun();syncFriendProfile();
// MOBILE: на телефоне при старте боя разворачиваем на весь экран и фиксируем landscape (только secure context, только по жесту).
if(isTouch&&window.isSecureContext&&!document.fullscreenElement&&document.documentElement.requestFullscreen){try{document.documentElement.requestFullscreen().then(()=>{if(screen.orientation&&screen.orientation.lock)screen.orientation.lock('landscape').catch(()=>{});}).catch(()=>{});}catch(e){}}}
function startCoopRun(matchSeed){if(typeof NET!=='undefined'&&NET.active&&typeof NET.initRemotePlayers==='function')NET.initRemotePlayers();startGame(matchSeed);}
function pauseGame(){if(mode!=='play')return;if(typeof closeBaseModals==='function')closeBaseModals();mode='pause';flashFx=0;trauma=0;shX=0;shY=0;keys.clear();mouse.down=false;firePressed=false;beamOn=false;player.beam=null;mStick=null;aStick=null;save();saveRun();showScreen('pause');}
function resumeGame(){if(!hasRun)return;const fromMenu=mode==='menu';applyTouchLayout();mode='play';keys.clear();mouse.down=false;firePressed=false;showScreen(null);if(fromMenu&&player)spawnFxPlayer();
if(S.combatTutDone===false&&run&&run.wave===1&&!runTut&&!isBaseRun())beginCombatTutorial();}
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

$safe('arsFilter').addEventListener('click',e=>{const b=e.target.closest('.fchip');if(!b)return;A.play('click');setArsenalFilter(b.dataset.f);});
$safe('arsSearch').oninput=e=>{arsQuery=e.target.value.toLowerCase();$safe('btnArsClear').style.display=arsQuery.length>0?'':'none';renderArsenal();};
$safe('btnArsClear').onclick=()=>{const input=$safe('arsSearch');input.value='';arsQuery='';$safe('btnArsClear').style.display='none';input.focus();A.play('click');renderArsenal();};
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
$safe('gripSeg').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;S.settings.gripStyle=b.dataset.g;save();syncSettings();A.play('click');});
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
