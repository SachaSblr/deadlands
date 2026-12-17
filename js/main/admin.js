"use strict";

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
