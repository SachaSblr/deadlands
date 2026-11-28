"use strict";

/* ===== ОНЛАЙН-ТАБЛИЦА SUPABASE ===== */
const SUPABASE_URL='https://wieizsrlbfjcdeunfcug.supabase.co';
const SUPABASE_KEY='sb_publishable_3q634ImjER6Oxi9c0D51_A_4rFJ8TSS';
const SB_HEADERS={'apikey':SUPABASE_KEY,'Authorization':'Bearer '+SUPABASE_KEY,'Content-Type':'application/json'};
let leadersSource='online',lbReqId=0,netDenied=false,netOffline=false,flushing=false;
const KEY='deadlands_arsenal_v2';
const isFirstLaunch = !localStorage.getItem(KEY) && !localStorage.getItem('deadlands_arsenal_v1');
let detectedCountry = localStorage.getItem('dl_country') || '';
function getDeviceId(){let id=localStorage.getItem('dl_device_id');if(!id){id='dev_'+Date.now().toString(36)+Math.random().toString(36).slice(2,9);localStorage.setItem('dl_device_id',id);}return id;}
function defAccount(){return{level:1,xp:0,kills:0,bosses:0,games:0,bestScore:0,bestWave:1,bestTime:0,totalTime:0,shots:0,hits:0,maxCombo:0,byWeapon:{},byEnemy:{},ach:{},skinsPlayed:{},unlockedSkills:{},nukeDeaths:{low:false,high:false}};}
function defGear(){return{loadout:['pistol',null,'bat'],skin:'survivor',skill:'dash',favs:[]};}
const defSave=()=>({profiles:[{id:'p1',name:'Игрок#1'}],pid:'p1',adminAuth:false,account:defAccount(),accounts:{},profileGear:{},loadout:['pistol','smg','bat'],skin:'survivor',skill:'dash',gameMode:'survival',tutDone:false,settings:{sound:true,volume:.8,shake:false,dmg:true,vibrate:false,quality:'high',difficulty:'normal',speed:1,binds:{up:'KeyW',down:'KeyS',left:'KeyA',right:'KeyD',dash:'ShiftLeft',reload:'KeyR',slot1:'Digit1',slot2:'Digit2',slot3:'Digit3',nextW:'KeyQ',pause:'Escape'},touchLayout:{scale:1,alpha:.92,dash:null,reload:null,bar:null}},records:[],outbox:[],friendCodes:{},favWeapons:[]});
const SLOT3_DEFAULT='bat';
const maxAmmoRes = w => w.kind === 'nade' ? 25 : magSize(w) * 18;
function normalizeLoadout(a){const base=defSave().loadout;if(!Array.isArray(a))return base.slice();
return base.map((fallback,i)=>{const w=WMAP[a[i]];if(i<2)return w&&!isSlot3Weapon(w)?a[i]:fallback;return w&&isSlot3Weapon(w)?a[i]:fallback;});}
let S=defSave();
function normalizeAccount(a){const base=defAccount(),acc=Object.assign(base,a&&typeof a==='object'?a:{});
  for(const k of ['byWeapon','byEnemy','ach','skinsPlayed','unlockedSkills'])acc[k]=acc[k]&&typeof acc[k]==='object'&&!Array.isArray(acc[k])?acc[k]:{};
  acc.nukeDeaths=Object.assign({low:false,high:false},acc.nukeDeaths&&typeof acc.nukeDeaths==='object'?acc.nukeDeaths:{});
  acc.level=Math.max(1,Math.floor(Number(acc.level)||1));acc.xp=Math.max(0,Math.floor(Number(acc.xp)||0));
  return acc;}
function adminPid(){const p=(S.profiles||[]).find(p=>isAdminName(p.name));return p?p.id:'';}
function profileLoadout(a,acc,admin){const base=defGear().loadout;
  if(!Array.isArray(a))return base.slice();
  return base.map((fallback,i)=>{const id=a[i];if(!id)return fallback;const w=WMAP[id];
    if(!w||(i<2?isSlot3Weapon(w):!isSlot3Weapon(w)))return fallback;
    return admin||wUnlocked(w,acc)?id:fallback;});}
function profileSkin(id,acc,admin){if(!id||!SMAP[id])return 'survivor';
  return admin||skUnlocked(SMAP[id],acc)?id:'survivor';}
function profileSkill(id,acc,admin){if(!id||!SKILL_MAP[id])return 'dash';
  return admin||skillUnlocked(SKILL_MAP[id],acc)?id:'dash';}
function bindActiveProfileData(){
  if(!Array.isArray(S.profiles)||!S.profiles.length)S.profiles=defSave().profiles;
  if(!S.profiles.some(p=>p.id===S.pid))S.pid=S.profiles[0].id;
  if(!S.accounts||typeof S.accounts!=='object'||Array.isArray(S.accounts))S.accounts={};
  if(!S.profileGear||typeof S.profileGear!=='object'||Array.isArray(S.profileGear))S.profileGear={};
  const pid=S.pid;
  S.accounts[pid]=normalizeAccount(S.accounts[pid]||defAccount());
  S.account=S.accounts[pid];
  const admin=isAdminName(profName()),gear=S.profileGear[pid]||defGear();
  S.loadout=profileLoadout(gear.loadout,S.account,admin);
  S.skin=profileSkin(gear.skin,S.account,admin);
  S.skill=profileSkill(gear.skill,S.account,admin);
  S.favWeapons=Array.isArray(gear.favs)?gear.favs.slice():[];
  S.profileGear[pid]={loadout:S.loadout.slice(),skin:S.skin,skill:S.skill,favs:S.favWeapons.slice()};
  return S.account;}
function loadSave(){try{
  const raw=localStorage.getItem(KEY)||localStorage.getItem('deadlands_arsenal_v1');if(!raw)return;
  const d=JSON.parse(raw);if(!d||typeof d!=='object')return;
  S=Object.assign(defSave(),d);
  S.account=normalizeAccount(d.account);
  const defS=defSave().settings;S.settings=Object.assign({},defS,d.settings||{});
  S.settings.binds=Object.assign({},defS.binds,(d.settings&&d.settings.binds)||{});S.settings.touchLayout=Object.assign({},defS.touchLayout,(d.settings&&d.settings.touchLayout)||{});
  for(const k in defS.binds)if(typeof S.settings.binds[k]!=='string')S.settings.binds[k]=defS.binds[k];
  for(const k of ['dash','reload','bar']){const v=S.settings.touchLayout[k];if(v!==null&&(!v||typeof v.x!=='number'||typeof v.y!=='number'))S.settings.touchLayout[k]=null;}
  S.settings.touchLayout.scale=clamp(+S.settings.touchLayout.scale||1,.75,1.45);S.settings.touchLayout.alpha=clamp(+S.settings.touchLayout.alpha||.92,.4,1);
  if(!Array.isArray(S.profiles)||!S.profiles.length)S.profiles=defSave().profiles;
  if(!S.profiles.some(p=>p.id===S.pid))S.pid=S.profiles[0].id;
  if(!Array.isArray(S.records))S.records=[];if(!Array.isArray(S.outbox))S.outbox=[];if(!Array.isArray(S.favWeapons))S.favWeapons=[];
  S.friendCodes=S.friendCodes||{};
  if(!S.accounts||typeof S.accounts!=='object'||Array.isArray(S.accounts))S.accounts={};
  if(!S.profileGear||typeof S.profileGear!=='object'||Array.isArray(S.profileGear))S.profileGear={};
  for(const p of S.profiles){
    if(!S.accounts[p.id]||typeof S.accounts[p.id]!=='object')S.accounts[p.id]=isAdminName(p.name)?defAccount():normalizeAccount(p.id===S.pid?S.account:null);
    else S.accounts[p.id]=normalizeAccount(S.accounts[p.id]);}
  const apid=adminPid();if(apid&&!S.accounts[apid])S.accounts[apid]=defAccount();
  const oldGear={loadout:normalizeLoadout(S.loadout),skin:S.skin||'survivor',skill:S.skill||'dash',favs:S.favWeapons.slice()};
  for(const p of S.profiles){const g=S.profileGear[p.id];
    if(!g||typeof g!=='object')S.profileGear[p.id]=p.id===S.pid?{loadout:oldGear.loadout.slice(),skin:oldGear.skin,skill:oldGear.skill,favs:oldGear.favs.slice()}:defGear();
    else S.profileGear[p.id]={loadout:Array.isArray(g.loadout)?g.loadout.slice(0,3):defGear().loadout,skin:g.skin||'survivor',skill:g.skill||'dash',favs:Array.isArray(g.favs)?g.favs.slice():[]};}
  S.loadout=normalizeLoadout(S.loadout);S.gameMode=S.gameMode==='raid'?'raid':'survival';
}catch(e){}}
loadSave();
bindActiveProfileData();
function save(){try{
  if(!S.accounts||typeof S.accounts!=='object'||Array.isArray(S.accounts))S.accounts={};
  if(!S.profileGear||typeof S.profileGear!=='object'||Array.isArray(S.profileGear))S.profileGear={};
  S.accounts[S.pid]=S.account;
  S.profileGear[S.pid]={loadout:Array.isArray(S.loadout)?S.loadout.slice():defGear().loadout,skin:S.skin||'survivor',skill:S.skill||'dash',favs:Array.isArray(S.favWeapons)?S.favWeapons.slice():[]};
  localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}}
const RUN_KEY='deadlands_active_run_v1',USED_KEY='deadlands_used_runs_v1';
let activeRunId='';
const runKeyFor=pid=>RUN_KEY+'_'+pid,activeRunKey=()=>runKeyFor(S.pid);
function activeRunRaw(){let raw='';
  try{raw=localStorage.getItem(activeRunKey())||'';}catch(e){}
  if(raw)return raw;
  try{const legacy=localStorage.getItem(RUN_KEY)||'';if(legacy){const d=JSON.parse(legacy);if(d&&(!d.pid||d.pid===S.pid))return legacy;}}catch(e){}
  return '';}
function removeRunKeys(pid){try{localStorage.removeItem(runKeyFor(pid));
  const raw=localStorage.getItem(RUN_KEY)||'';if(raw){const d=JSON.parse(raw);if(!d||!d.pid||d.pid===pid)localStorage.removeItem(RUN_KEY);}}catch(e){}}
function markRunDead(id){if(!id)return;try{const u=JSON.parse(localStorage.getItem(USED_KEY)||'[]');if(!u.includes(id)){u.push(id);if(u.length>60)u.shift();localStorage.setItem(USED_KEY,JSON.stringify(u));}}catch(e){}}
function isRunDead(id){if(!id)return true;try{const u=JSON.parse(localStorage.getItem(USED_KEY)||'[]');return u.includes(id);}catch(e){return false;}}
function saveRun(){if(!hasRun||!run||!player||mode==='dying'||mode==='over')return;
try{if(!activeRunId)activeRunId=uid();let prevRes=0,wScore=run.score;
try{const old=JSON.parse(activeRunRaw()||'null');if(old&&old.rid===activeRunId&&old.run&&old.run.wave===run.wave){prevRes=old.resumes||0;if(run.phase==='active'&&typeof old.waveStartScore==='number')wScore=old.waveStartScore;}}catch(e){}
const snap={v:4,rid:activeRunId,pid:S.pid,seed,resumes:prevRes,waveStartScore:wScore,run:Object.assign({},run,{boss:null}),raidFloor:raidFloor?{floor:raidFloor.floor,cleared:!!raidFloor.cleared,lift:{x:raidFloor.lift.x,y:raidFloor.lift.y,r:raidFloor.lift.r,open:!!raidFloor.lift.open},hostage:raidFloor.hostage?{x:raidFloor.hostage.x,y:raidFloor.hostage.y,rescued:!!raidFloor.hostage.rescued}:null}:null,build:Object.assign({},build),
p:{x:player.x,y:player.y,hp:player.hp,maxhp:player.maxhp,dir:player.dir,secondLife:!!player.secondLife,anchorT:player.anchorT||0,anchorUsed:!!player.anchorUsed,saberCharge:clamp(Math.floor(Number(player.saberCharge)||0),0,12)},
ws:ws.map(w=>({ammo:w.ammo,res:w.res,rel:w.rel,cd:w.cd})),curW,rerolls,loadout:Array.isArray(run.loadout)?[...run.loadout]:[...S.loadout],skin:S.skin,skill:S.skill,ts:Date.now()};
localStorage.setItem(activeRunKey(),JSON.stringify(snap));}catch(e){}}
function clearRun(){markRunDead(activeRunId);activeRunId='';removeRunKeys(S.pid);}
function loadRun(){try{const raw=activeRunRaw();if(!raw)return false;
const d=JSON.parse(raw);if(!d||!d.run||!d.p||d.pid!==S.pid||!d.rid||isRunDead(d.rid)){removeRunKeys(S.pid);return false;}
activeRunId=d.rid;seed=d.seed||randi(0,1e9);chunks.clear();roadCells.clear();clearField();
build={};if(d.build)for(const u of UPG){const v=Math.floor(Number(d.build[u.id])||0);if(v>0)build[u.id]=clamp(v,1,u.max);}
const runSkill=SKILL_MAP[d.skill]||SKILL_MAP[S.skill];S.skill=runSkill&&skillUnlocked(runSkill)?runSkill.id:'dash';
st={};recalc();
const runLoadout=normalizeLoadout(d.loadout);
if(d.skin&&SMAP[d.skin]&&skUnlocked(SMAP[d.skin]))S.skin=d.skin;
const savedX=Number(d.p.x)||0,savedY=Number(d.p.y)||0;
player=freshPlayer();player.x=savedX;player.y=savedY;player.dir=Number(d.p.dir)||0;
player.secondLife=d.p.secondLife!==undefined?!!d.p.secondLife:(S.skin==='phoenix');
player.anchorUsed=!!d.p.anchorUsed;player.anchorT=clamp(Number(d.p.anchorT)||0,0,3);
player.saberCharge=clamp(Math.floor(Number(d.p.saberCharge)||0),0,12);
player.maxhp=st.maxHp;player.hp=clamp(Number(d.p.hp)||player.maxhp,1,player.maxhp);
const resCnt=(d.resumes||0)+1,safeScore=typeof d.waveStartScore==='number'?Math.min(d.run.score||0,d.waveStartScore):(d.run.score||0);
const runMode=d.run.mode==='raid'?'raid':'survival';S.gameMode=runMode;
run=Object.assign({},d.run,{mode:runMode,diff:runMode==='raid'?'raid':d.run.diff,score:safeScore,boss:null,phase:runMode==='raid'?'active':'inter',phaseT:runMode==='raid'?0:(resCnt===1?2.0:0.2),toSpawn:0,spawnT:0,loadout:runLoadout});run.glassWaves=run.glassWaves||0;
if(runMode==='raid'){
  const floorNum=clamp(Math.floor(Number(d.raidFloor&&d.raidFloor.floor)||d.run.wave||1),1,50);
  setupRaidFloor(floorNum);
  player.x=savedX;player.y=savedY;
  if(raidFloor){
    const savedHostage=d.raidFloor&&d.raidFloor.hostage;
    if(raidFloor.hostage&&savedHostage){raidFloor.hostage.x=Number(savedHostage.x)||raidFloor.hostage.x;raidFloor.hostage.y=Number(savedHostage.y)||raidFloor.hostage.y;raidFloor.hostage.rescued=!!savedHostage.rescued;}
    raidFloor.cleared=!!(d.raidFloor&&d.raidFloor.cleared);
    raidFloor.lift.open=raidFloor.cleared&&(!raidFloor.hostage||raidFloor.hostage.rescued);
    if(d.raidFloor&&d.raidFloor.cleared===true){
      enemies=[];run.boss=null;raidFloor.cleared=true;
      raidFloor.lift.open=!raidFloor.final||!!(raidFloor.hostage&&raidFloor.hostage.rescued);
    }
  }
}else{for(let cx=-1;cx<=1;cx++)for(let cy=-1;cy<=1;cy++)chunkAt(cx,cy);}
resetW();if(Array.isArray(d.ws))d.ws.forEach((w,i)=>{if(ws[i]&&w){const cfg=loadoutW()[i];ws[i].ammo=clamp(Math.floor(Number(w.ammo)||0),0,magSize(cfg));if(ws[i].res!==null)ws[i].res=clamp(Math.floor(Number(w.res)||0),0,maxAmmoRes(cfg));ws[i].rel=clamp(Number(w.rel)||0,0,Math.max(300,(cfg.rel||0)*(st.rel||1)));ws[i].cd=clamp(Number(w.cd)||0,0,Math.max(10,(cfg.cd||0)*(st.rof||1)));}});
curW=clamp(Math.floor(Number(d.curW)||0),0,ws.length-1);rerolls=clamp(Math.floor(Number(d.rerolls)??2),0,5);
try{d.resumes=resCnt;d.run.score=safeScore;localStorage.setItem(activeRunKey(),JSON.stringify(d));}catch(e){}
cam.x=player.x;cam.y=player.y;tScale=1;hitStop=0;slowT=0;hasRun=true;buildSlots();return true;}catch(e){return false;}}

function profName(){const p=Array.isArray(S.profiles)?S.profiles.find(p=>p.id===S.pid):null;return p?p.name:'Игрок';}
const currentPlayerKey=()=>getDeviceId()+'_'+S.pid;
function vib(ms){if(S.settings.vibrate&&typeof navigator!=='undefined'&&typeof navigator.vibrate==='function')try{navigator.vibrate(ms);}catch(e){}}
function isAdminName(n){return String(n||'').trim().toLowerCase()==='admin';}
function isAdmin(){return isAdminName(profName())&&!!S.adminAuth;}
const isAdminKey=key=>S.profiles.some(p=>isAdminName(p.name)&&String(key||'').endsWith('_'+p.id));
const isRatingBlocked=(key)=>isAdmin()||isAdminName(profName())||(key?isAdminKey(key):false);
let adminState={god:false,freezeEnemies:false,zoomMul:1};
function resetAdminState(){adminState={god:false,freezeEnemies:false,zoomMul:1};}
function getLocalCountryFallback(){
  const zones={'Europe/Minsk':'BY','Europe/Moscow':'RU','Europe/Samara':'RU','Asia/Yekaterinburg':'RU','Asia/Novosibirsk':'RU','Asia/Vladivostok':'RU','Europe/Kaliningrad':'RU','Europe/Kiev':'UA','Europe/Kyiv':'UA','Asia/Almaty':'KZ','Asia/Qyzylorda':'KZ','Asia/Aqtau':'KZ','Asia/Tashkent':'UZ','Asia/Bishkek':'KG','Asia/Tbilisi':'GE','Asia/Yerevan':'AM','Asia/Baku':'AZ','Europe/Warsaw':'PL','Europe/Berlin':'DE','Europe/Vilnius':'LT','Europe/Riga':'LV','Europe/Tallinn':'EE','America/New_York':'US','America/Los_Angeles':'US','Europe/London':'GB'};
  const numeric={'112':'BY','643':'RU','398':'KZ','804':'UA','860':'UZ','417':'KG','268':'GE','051':'AM','031':'AZ','616':'PL','276':'DE','440':'LT','428':'LV','233':'EE','840':'US','826':'GB','250':'FR','792':'TR','156':'CN','392':'JP','410':'KR','076':'BR'};
  let tz='',locale='';
  try{if(typeof Intl!=='undefined'){const opt=Intl.DateTimeFormat().resolvedOptions();tz=opt.timeZone||'';locale=opt.locale||'';}}catch(e){}
  if(zones[tz])return zones[tz];
  const langs=[];
  try{if(typeof navigator!=='undefined'){if(navigator.language)langs.push(navigator.language);if(navigator.languages)for(const l of navigator.languages)langs.push(l);}}catch(e){}
  if(locale)langs.push(locale);
  for(const raw of langs){const parts=String(raw||'').replace(/_/g,'-').split('-');
    for(let i=parts.length-1;i>=0;i--){const p=parts[i];if(/^[A-Z]{2}$/.test(p))return p;if(/^\d{3}$/.test(p)&&numeric[p])return numeric[p];}}
  return '';
}
function getCountryCode(){
  return /^[A-Z]{2}$/.test(detectedCountry)?detectedCountry:getLocalCountryFallback();
}
async function resolveCountry(){
  if(/^[A-Z]{2}$/.test(detectedCountry))return detectedCountry;
  let ctl=null,timer=null;
  try{
    if(typeof AbortController!=='undefined'){ctl=new AbortController();timer=setTimeout(()=>ctl.abort(),3000);}
    const res=await fetch('https://api.country.is/',ctl?{signal:ctl.signal}:undefined);
    if(!res.ok)throw new Error('country.is '+res.status);
    const data=await res.json();
    const code=String((data&&data.country)||'').toUpperCase();
    if(/^[A-Z]{2}$/.test(code)){
      detectedCountry=code;
      try{localStorage.setItem('dl_country',code);}catch(e){}
      pingOnline();
      return code;
    }
  }catch(e){}
  finally{if(timer)clearTimeout(timer);}
  return getLocalCountryFallback();
}

async function sbRequest(path,opts){
  try{const res=await fetch(SUPABASE_URL+path,opts);
    if(res.ok){netDenied=false;netOffline=false;const t=await res.text();return{ok:true,data:t?JSON.parse(t):null};}
    const txt=await res.text();
    if(txt.indexOf('42501')>=0||txt.indexOf('permission denied')>=0)netDenied=true;
    console.warn('Supabase:',res.status,txt);return{ok:false,err:txt,status:res.status};
  }catch(err){netOffline=true;console.warn('Нет сети:',err);return{ok:false,err:String(err)};}
}

let pinging=false;
async function pingOnline(){
  if(isRatingBlocked()||document.hidden||navigator.onLine===false||pinging)return;
  pinging=true;
  try{await sbRequest('/rest/v1/rpc/ping_online',{
    method:'POST',
    headers:SB_HEADERS,
    body:JSON.stringify({p_player_id:currentPlayerKey(),p_country:getCountryCode()})
  });}
  finally{pinging=false;}
}
let starterNameRequested=false;
async function initUniqueStarterName(){
  if(starterNameRequested||!isFirstLaunch)return;
  if(!S.profiles.length||S.profiles[0].name!=='Игрок#1')return;
  starterNameRequested=true;
  const r=await sbRequest('/rest/v1/rpc/next_player_name',{method:'POST',headers:SB_HEADERS,body:'{}'});
  if(!r.ok)return;
  const name=typeof r.data==='string'?r.data:(r.data&&typeof r.data.next_player_name==='string'?r.data.next_player_name:'');
  if(!/^Игрок#\d+$/.test(name))return;
  S.profiles[0].name=name;
  save();
  if(scr==='hub'){
    const chip=$('profChip');if(chip&&S.pid===S.profiles[0].id)chip.textContent=profName();
    const sel=$('profSelect');
    if(sel){
      const opt=Array.from(sel.options).find(o=>o.value===S.profiles[0].id);
      if(opt)opt.textContent=name;
      else sel.innerHTML=S.profiles.map(p=>'<option value="'+p.id+'"'+(p.id===S.pid?' selected':'')+'>'+esc(p.name)+'</option>').join('');
    }
  }
}

async function setOffline(key=currentPlayerKey()){
  if(isRatingBlocked(key))return;
  try{await fetch(SUPABASE_URL+'/rest/v1/rpc/set_offline',{
    method:'POST',
    headers:SB_HEADERS,
    body:JSON.stringify({p_player_id:key}),
    keepalive:true
  });}catch(err){console.warn('Не удалось выйти из сети:',err);}
}

async function sendOnlineScore(o){
  const setStat=(t,c)=>{const el=$('oOnline');if(el){el.textContent=t;el.style.color=c||'';}};
  if(isRatingBlocked()){setStat('🛠 Режим администратора — рекорд в рейтинг не записывается','#ffb020');return;}
  if(!o.score||o.score<=0){setStat('Забег без очков — в онлайн не отправлен','#6c8167');return;}
  if(o.gamePace==='slow'){setStat('🐢 Спокойный темп — рекорд только локально','#ffb020');return;}
  const diff=o.difficulty||'normal';
  const pKey=currentPlayerKey();
  const prevBest=S.records.filter(r=>r.pid===S.pid&&r.diff===diff&&r.score<o.score).reduce((m,r)=>Math.max(m,r.score),0);
  if(prevBest>0&&o.score<=prevBest){setStat('Ваш лучший рекорд ('+prevBest+') выше — в топе оставлен он','#9db498');return;}
  const sc=Math.floor(o.score),wv=Math.floor(o.wave||1),kl=Math.floor(o.kills||0),tm=Math.floor(o.time||0),sh=Math.floor(o.shots||0);
  const payload={
    p_player_id:pKey,
    p_country:getCountryCode(),
    p_player_name:(o.playerName||'Игрок').trim().slice(0,20).replace(/[<>]/g,''),
    p_score:sc,
    p_wave:wv,
    p_kills:kl,
    p_difficulty:diff,
    p_lvl:S.account.level||1,
    p_skin:S.skin||'survivor',
    p_loadout:Array.isArray(o.loadout)?o.loadout.slice(0,3):[...S.loadout],
    p_time:tm,
    p_shots:sh,
    p_sig:md5(pKey+':'+sc+':'+wv+':'+kl+':'+diff+':'+tm+':dl_salt_94x')
  };

  setStat('⏳ Обновление рекорда в мировом топе…','#3fd6ff');
  const r=await sbRequest('/rest/v1/rpc/submit_score',{
    method:'POST',
    headers:SB_HEADERS,
    body:JSON.stringify(payload)
  });
  if(r.ok){setStat('🌐 Личный рекорд обновлён в мировом онлайн-топе!','#8dff3a');A.play('ach');flushOutbox();pingOnline();}
  else{
    S.outbox=S.outbox.filter(x=>!(x.p_player_id===pKey&&x.p_difficulty===diff));
    S.outbox.push(payload);save();updatePending();
    setStat(netDenied?'⚠ Сервер отклонил запрос — рекорд в очереди':'📴 Нет сети — рекорд в очереди на отправку','#ffb020');
  }
}

async function fetchOnlineLeaderboard(difficulty,country=''){
  difficulty=difficulty||'all';
  const r=await sbRequest('/rest/v1/rpc/get_leaderboard',{
    method:'POST',
    headers:SB_HEADERS,
    body:JSON.stringify({p_difficulty:difficulty,p_caller_id:currentPlayerKey(),p_country:country})
  });
  return r.ok&&Array.isArray(r.data)?r.data:null;
}

function buildStatsSnapshot(){
  const a=S.account;
  return {kills:a.kills||0,bosses:a.bosses||0,games:a.games||0,bestScore:a.bestScore||0,bestWave:a.bestWave||0,bestTime:a.bestTime||0,totalTime:Math.round(a.totalTime||0),shots:a.shots||0,hits:a.hits||0,maxCombo:a.maxCombo||0,level:a.level||1,byWeapon:Object.assign({},a.byWeapon||{}),byEnemy:Object.assign({},a.byEnemy||{})};
}

async function friendRequest(proc,body){
  if(isRatingBlocked())return null;
  return sbRequest('/rest/v1/rpc/'+proc,{
    method:'POST',
    headers:SB_HEADERS,
    body:JSON.stringify(body)
  });
}
function normalizeFriendResult(data,fallback){
  const row=Array.isArray(data)?data[0]:data;
  const name=fallback||'Друг';
  if(!row||typeof row!=='object')return{name:String(name),added:true};
  return Object.assign({},row,{name:String(row.name||row.player_name||row.friend_name||row.display_name||name)});
}
async function syncFriendProfile(){
  if(isRatingBlocked())return null;
  const r=await friendRequest('sync_player_profile',{
    p_player_id:currentPlayerKey(),
    p_player_name:profName(),
    p_skin:S.skin,
    p_country:getCountryCode(),
    p_lvl:S.account.level||1,
    p_best_score:S.account.bestScore||0,
    p_best_wave:S.account.bestWave||0,
    p_stats:buildStatsSnapshot()
  });
  if(!r||!r.ok)return null;
  const data=r.data,raw=typeof data==='string'?data:(data&&(data.friend_code||data.code)||'');
  const code=String(raw||'').trim().toUpperCase();
  if(/^DL-[A-Z0-9]{6}$/.test(code)){S.friendCodes[S.pid]=code;save();}
  return code||null;
}
async function addFriendByCode(code){
  const normalized=String(code||'').trim().toUpperCase();
  if(!normalized)return null;
  const r=await friendRequest('add_friend_by_code',{p_player_id:currentPlayerKey(),p_friend_code:normalized});
  if(!r||!r.ok)return null;
  return normalizeFriendResult(r.data,normalized);
}
async function removeFriendById(friendId){
  const id=String(friendId||'').trim();
  if(!id)return false;
  const r=await friendRequest('remove_friend',{p_player_id:currentPlayerKey(),p_friend_id:id});
  return !!(r&&r.ok);
}
async function fetchFriends(){
  const r=await friendRequest('get_friends',{p_player_id:currentPlayerKey()});
  return r&&r.ok&&Array.isArray(r.data)?r.data:null;
}
async function fetchFriendsLeaderboard(difficulty){
  const r=await friendRequest('get_friends_leaderboard',{p_player_id:currentPlayerKey(),p_difficulty:difficulty||'all'});
  return r&&r.ok&&Array.isArray(r.data)?r.data:null;
}

async function flushOutbox(){
  if(isRatingBlocked()||flushing||!S.outbox.length)return;flushing=true;
  let sent=0;
  while(S.outbox.length){
    const item=S.outbox[0];
    const loadout=Array.isArray(item.p_loadout)?item.p_loadout:[];
    const payload=item.p_player_id?Object.assign({p_country:getCountryCode()},item,{p_loadout:loadout}):{
      p_player_id:item.player_id||currentPlayerKey(),
      p_country:item.country||getCountryCode(),
      p_player_name:item.player_name||profName(),
      p_score:item.score||0,
      p_wave:item.wave||1,
      p_kills:item.kills||0,
      p_difficulty:item.difficulty||'normal',
      p_lvl:item.lvl||1,
      p_skin:item.skin||'survivor',
      p_loadout:loadout
    };
    const r=await sbRequest('/rest/v1/rpc/submit_score',{
      method:'POST',
      headers:SB_HEADERS,
      body:JSON.stringify(payload)
    });
    if(!r.ok){if(r.status===400){S.outbox.shift();save();continue;}break;}S.outbox.shift();sent++;save();
  }
  flushing=false;updatePending();
  if(sent){toast('🌐 Отложено отправлено: '+sent,3);A.play('up');if(menuTab==='leaders'&&scr==='hub')renderLeaders();}
}

function updatePending(){const n=S.outbox.length,p=$('lbPending');if(!p)return;
  p.classList.toggle('show',n>0);$('pendN').textContent=n;}


let W=0,H=0,DPR=1,ZOOM=1,uiS=1,mode='menu',scr=null,menuTab='play',hasRun=false,lbF='all',arsF='all';
let seed=1,chunks=new Map(),cam={x:0,y:0},trauma=0,shX=0,shY=0,flashFx=0,flashCol='#fff';
let wTime=rand(0,200),tScale=1,hitStop=0,slowT=0,deathT=0;
let player=null,enemies=[],bullets=[],grens=[],eshots=[],pickups=[],parts=[],floats=[],ripples=[],lights=[],pools=[],scorches=[],drones=[],vorts=[],beams=[],zaps=[],meleeFx=[],dieFx=[],iceHoles=[],icePatches=[],domes=[],banner=null,decoy=null,nukes=[],ovenQueue=[],ovenTimes=[];
let run=null,build={},st={},ws=[],curW=0,swapCd=0,bloom=0,firePressed=false,raidFloor=null,raidCutscene=null;
let hurtFx=0,hitT=0,killT=0,groanT=3,stepT=0,ripT=0,leafT=0,flyT=0,emberT=0,trailT=0;
let partCap=760,cardSet=[],rerolls=2,upBoss=false,beamOn=false;
