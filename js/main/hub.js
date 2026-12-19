"use strict";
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
function renderSkillUI(){const sk=curSkill(),hint=$safe('skillHint');
if(hint)hint.textContent=skillHintText(sk);
const icon=$safe('btnDash').querySelector('span');if(icon)icon.textContent=sk.icon;
$safe('btnDash').title=sk.name+' — '+sk.desc;
const desk=$safe('kDashName');if(desk)desk.textContent=sk.name.toLowerCase();
const ti=$safe('kTouchDashIcon');if(ti)ti.textContent=sk.icon;
const tn=$safe('kTouchDashName');if(tn)tn.textContent=sk.name.toLowerCase();}
const RAID_HINT='🏢 Покорите этажи закрытого комплекса, найдите главную цель на вершине и выберитесь живым... если хватит смелости.';
const BASE_HINT='🏕 Днём добывайте ресурсы, стройте укрепления и крафтите оружие; ночью отбивайте орды зомби.';
const SURVIVAL_HINT='🌲 Открытый мир: исследуйте пустошь, собирайте лут, переживайте волны и смену погоды. Сложность задаётся отдельно ниже.';
const diffHintText=()=>S.gameMode==='raid'?RAID_HINT:(S.gameMode==='base'?BASE_HINT:(SURVIVAL_HINT+(S.settings.speed<1?' · спокойный режим':'')));
function renderControlsHint(){const B=S.settings.binds,t=matchMedia('(pointer:coarse)').matches||isTouch,sk=curSkill();
let desk=`<div><kbd>${keyLabel(B.up)} ${keyLabel(B.left)} ${keyLabel(B.down)} ${keyLabel(B.right)}</kbd>движение</div><div><kbd>ЛКМ</kbd>огонь</div><div><kbd>${keyLabel(B.dash)}${isDashCode('Space')?' / SPACE':''}</kbd>${sk.name.toLowerCase()}</div><div><kbd>${keyLabel(B.reload)}</kbd>перезарядка</div><div><kbd>${keyLabel(B.slot1)} / ${keyLabel(B.slot2)} / ${keyLabel(B.slot3)} / ${keyLabel(B.nextW)}</kbd>оружие</div><div><kbd>${keyLabel(B.pause)}</kbd>пауза</div>`;
if(S.gameMode==='base')desk+=`<div><kbd>${keyLabel(bindOf('build'))}</kbd>стройка</div><div><kbd>ПКМ</kbd>поставить</div><div><kbd>Колесо</kbd>выбор постройки</div><div><kbd>${keyLabel(bindOf('interact'))}</kbd>починка / крафт</div>`;
const touch=`<div><kbd>ЛЕВЫЙ СТИК</kbd>движение</div><div><kbd>ПРАВЫЙ СТИК</kbd>прицел+огонь</div><div><kbd id="kTouchDashIcon">${sk.icon}</kbd><span id="kTouchDashName">${sk.name.toLowerCase()}</span></div><div><kbd>⟳</kbd>перезарядка</div>`;
$safe('kDesk').innerHTML=desk;$safe('kTouch').innerHTML=touch;
$safe('kDesk').style.display=t?'none':'flex';$safe('kTouch').style.display=t?'flex':'none';$safe('btnPause').title='Пауза ('+keyLabel(B.pause)+')';}
function syncModeUI(){const mode=S.gameMode==='raid'?'raid':(S.gameMode==='base'?'base':'survival');for(const b of $safe('modeSeg').querySelectorAll('button'))b.classList.toggle('on',b.dataset.m===mode);$safe('diffSeg').style.display=S.gameMode==='raid'?'none':'';$safe('diffHint').textContent=diffHintText();renderControlsHint();return S.gameMode==='raid';}
function nextHubTip(){if(!TIPS.length)return;let i=hubTipIdx;
  if(TIPS.length>1)while(i===hubTipIdx)i=Math.floor(Math.random()*TIPS.length);else i=0;
  hubTipIdx=i;$safe('menuTip').innerHTML='Совет: '+TIPS[i];}
function renderHub(){const a=S.account;
$safe('profChip').textContent=profName();$safe('lvlBadge').textContent='УР. '+a.level;
$safe('xpFill').style.width=clamp(a.xp/xpNeed(a.level)*100,0,100)+'%';$safe('xpText').textContent=a.xp+' / '+xpNeed(a.level)+' XP';
$safe('btnContinue').disabled=!hasRun;
const [wa,wb,wc]=S.loadout.map((id,i)=>WMAP[id]||WEAPONS[i]),sk=curSkin(),la=$safe('loA'),lb=$safe('loB'),lc=$safe('loC'),ls=$safe('loSkin');
la.querySelector('.ln2').textContent=wa.name;lb.querySelector('.ln2').textContent=wb.name;lc.querySelector('.ln2').textContent=wc.name;ls.querySelector('.ln2').textContent=sk.name;
const csk=curSkill(),lsk=$safe('loSkill');if(lsk)lsk.textContent=csk.icon+' '+csk.name;
for(const [el,w] of [[la,wa],[lb,wb],[lc,wc]]){const cv=el.querySelector('canvas');cv.width=168;cv.height=52;const cc=cv.getContext('2d');cc.imageSmoothingEnabled=false;cc.mozImageSmoothingEnabled=false;cc.webkitImageSmoothingEnabled=false;gunIcon(cv,w,2.2);}
const sc=ls.querySelector('canvas'),scc=sc.getContext('2d');scc.setTransform(1,0,0,1,0,0);scc.clearRect(0,0,sc.width,sc.height);
scc.save();scc.translate(sc.width/2,sc.height*.74);scc.scale(1.85,1.85);drawDude(scc,sk,.7,-.35,{w:wa,rel:0,muz:0,water:false,flash:0,victory:true});scc.restore();
if(menuTour!==0)for(const b of $safe('diffSeg').querySelectorAll('button'))b.classList.toggle('on',b.dataset.d===S.settings.difficulty);
for(const b of $safe('diffSeg2').querySelectorAll('button'))b.classList.toggle('on',b.dataset.d===S.settings.difficulty);
  syncModeUI();
  renderSkillUI();
  $safe('menuTip').onclick=()=>{A.play('click');nextHubTip();};
  nextHubTip();
  renderControlsHint();}
function setLoadout(slot,id){const w=WMAP[id];if(!w||!wUnlocked(w))return;if((slot===2)!==isSlot3Weapon(w))return;
for(let i=0;i<S.loadout.length;i++)if(i!==slot&&S.loadout[i]===id)S.loadout[i]=S.loadout[slot];
  S.loadout[slot]=id;S.loadout=normalizeLoadout(S.loadout);save();renderArsenal();renderHub();A.play('up');toast((hasRun?'Экипировано для следующего забега: ':'Экипировано: ')+WMAP[id].name,1.5);syncHUD();if(window.NET&&NET.active&&typeof NET.updateMyLobbyState==='function')NET.updateMyLobbyState();}
function setArsenalFilter(f){arsF=f;for(const x of $safe('arsFilter').children)x.classList.toggle('on',x.dataset.f===f);
for(const [id,ff] of [['arsASlot','slot1'],['arsBSlot','slot2'],['arsCSlot','slot3']])$safe(id).classList.toggle('on',arsF===ff);renderArsenal();}
const wIconCv=document.createElement('canvas');wIconCv.width=360;wIconCv.height=78;{const wc=wIconCv.getContext('2d');wc.imageSmoothingEnabled=false;wc.mozImageSmoothingEnabled=false;wc.webkitImageSmoothingEnabled=false;}
const wIconCache={};
function weaponIconURL(w){if(!w||!w.id)return '';if(wIconCache[w.id])return wIconCache[w.id];
  gunIcon(wIconCv,w,3.15);const url=wIconCv.toDataURL('image/png');wIconCache[w.id]=url;return url;}
const skPrevCv=document.createElement('canvas');skPrevCv.width=130;skPrevCv.height=120;
const skPrevCache={};
function skinPrevURL(sk){if(!sk||!sk.id)return '';const key=sk.id+':'+(S.loadout[0]||'');if(skPrevCache[key])return skPrevCache[key];
  skinPrev(skPrevCv,sk);const url=skPrevCv.toDataURL('image/png');skPrevCache[key]=url;return url;}
function arsStats(w){
  const dmg=w.pel>1?w.dmg+'×'+w.pel:String(w.dmg);
  const rate=w.cd>0?(1/w.cd).toFixed(1)+' /с':'—';
  let mag='—';
  if(w.kind==='melee')mag='Ближний';
  else if(w.mag!=null)mag=w.mag+' / '+(w.res==null?'∞':w.res);
  else if(w.res!=null)mag=w.res+' шт.';
  const relLabel=w.rel>0?'ПЕРЕЗАР.':'ДАЛЬН.';
  const relVal=w.rel>0?w.rel+' с':(w.range?Math.round(w.range/35)+' м':'—');
  return [['УРОН',dmg],['ТЕМП',rate],['МАГАЗИН',mag],[relLabel,relVal]];
}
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
$safe('arsGrid').innerHTML=list.map(w=>{const un=wUnlocked(w),slots=slotF>=0?[slotF]:(isSlot3Weapon(w)?[2]:[0,1]),favW=fav.has(w.id),eqm=Array.isArray(S.loadout)&&S.loadout.includes(w.id);
const cls=w.cls==='energy'?'en':w.cls==='exotic'?'ex':w.cls==='special'?'sp':w.cls==='grenade'?'gr':w.cls==='melee'?'me':w.cls==='boom'?'bo':'';
const stats=arsStats(w).map(([l,v])=>'<div class="wstat"><span>'+l+'</span><b>'+v+'</b></div>').join('');
const lvlP = clamp(S.account.level / w.lvl, 0, 1);
const bossP = w.boss ? clamp(S.account.bosses / w.boss, 0, 1) : 1;
const prog = Math.min(lvlP, bossP) * 100;
const req=un?'':'<div class="req">🔒 Нужно: '+reqText(w)+'<div class="rp"><i style="width:'+prog+'%"></i></div></div>';
const eq='<div class="eqRow">'+slots.map(slot=>{const eqm=S.loadout[slot]===w.id;
return '<button class="btn'+(eqm?' eq':'')+'" data-w="'+w.id+'" data-s="'+slot+'"'+(un?'':' disabled')+'>'+(eqm?'✓ Слот '+(slot+1):'В слот '+(slot+1))+'</button>';}).join('')+'</div>';
return '<div class="wcard'+(un?'':' locked')+(eqm?' equipped':'')+'"><button class="wfav'+(favW?' on':'')+'" data-fav="'+w.id+'" title="'+(favW?'Убрать из избранного':'В избранное')+'">★</button><div class="wc1"><span class="wname">'+w.name+'</span><span class="wcls '+cls+'">'+w.clsN+'</span></div><img class="wicon" alt="" src="'+weaponIconURL(w)+'"><div class="wd">'+w.desc+'</div><div class="wstats">'+stats+'</div>'+req+eq+'</div>';}).join('');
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
    const sks=SKILL_MAP[s.skill||'dash']||SKILL_MAP.dash;
    const skLine='<div class="sk-skill'+((s.skill&&s.skill!=='dash')?' uniq':'')+'">'+sks.icon+' '+esc(sks.name)+'</div>';
    return '<div class="skcard'+(sel?' sel':'')+(un?'':' locked')+'" data-s="'+s.id+'">'+(sel?'<span class="sbadge">ВЫБРАН</span>':'')+'<img class="skimg" alt="" src="'+skinPrevURL(s)+'"><div class="sn">'+s.name+'</div><div class="su">'+s.uni+'</div>'+skLine+(s.perk?'<div class="sk-perk">'+esc(s.perk)+'</div>':'')+rq+'</div>';}).join('');
for(const el of $safe('skinGrid').children)el.onclick=()=>{const s=SMAP[el.dataset.s];
if(!skUnlocked(s)){toast('🔒 Нужно: '+reqText(s));A.play('dry');return;}
S.skin=s.id;S.skill=s.skill||'dash';save();A.play('up');toast('Персонаж: '+s.name+' · '+curSkill().icon+' '+curSkill().name);renderSkins();renderHub();if(window.NET&&NET.active&&typeof NET.updateMyLobbyState==='function')NET.updateMyLobbyState();};}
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
function syncSettings(){const touchDev=matchMedia('(pointer:coarse)').matches||isTouch;document.body.classList.toggle('touch',touchDev);
$safe('tglSound').checked=S.settings.sound;
$safe('volRow').classList.toggle('disabled',!S.settings.sound);
$safe('volRange').value=Math.round(S.settings.volume*100);$safe('volVal').textContent=Math.round(S.settings.volume*100)+'%';
$safe('tglShake').checked=S.settings.shake;$safe('tglDmg').checked=S.settings.dmg;$safe('tglVib').checked=S.settings.vibrate;
for(const b of $safe('qualSeg').querySelectorAll('button'))b.classList.toggle('on',b.dataset.q===S.settings.quality);
for(const b of $safe('spdSeg').querySelectorAll('button'))b.classList.toggle('on',+b.dataset.s===S.settings.speed);
for(const b of $safe('diffSeg2').querySelectorAll('button'))b.classList.toggle('on',b.dataset.d===S.settings.difficulty);
for(const b of $safe('gripSeg').querySelectorAll('button'))b.classList.toggle('on',b.dataset.g===S.settings.gripStyle);}
function soundBtn(){$safe('btnSound').classList.toggle('muted',!S.settings.sound);$safe('btnSound').classList.toggle('off',!S.settings.sound);}
function setSound(on){S.settings.sound=on;A.setMuted(!on);soundBtn();save();if($safe('tglSound').checked!==on)$safe('tglSound').checked=on;}
function applyQuality(){dynLvl=0;perfAcc=perfN=perfBad=perfGood=perfCool=0;applyDynQuality();if(typeof invalidateBakedChunks==='function')invalidateBakedChunks();}
function applyDynQuality(){const base=S.settings.quality==='high'?760:S.settings.quality==='med'?420:230;partCap=Math.max(90,Math.round(base*DYN_PART[dynLvl]));resize();}
function applyTouchLayout(){const L=S.settings.touchLayout||{},sc=clamp(+L.scale||1,.75,1.45),al=clamp(L.alpha==null?.92:+L.alpha,.4,1);
for(const [id,key] of [['btnDash','dash'],['btnReload','reload'],['btnPing','ping'],['btnBuild','build'],['btnRepair','repair']]){const el=$safe(id),p=L[key];
el.style.opacity=String(al);el.style.transform='scale('+sc+')';el.style.left='';el.style.top='';el.style.right='';el.style.bottom='';
if(p&&typeof p.x==='number'&&typeof p.y==='number'){el.style.left=(p.x*100)+'%';el.style.top=(p.y*100)+'%';el.style.transform='translate(-50%, -50%) scale('+sc+')';}}
const bar=$safe('weaponbar'),bp=L.bar;bar.style.opacity=String(al);bar.style.transform='translateX(-50%) scale('+sc+')';bar.style.left='';bar.style.top='';bar.style.bottom='';
if(bp&&typeof bp.x==='number'&&typeof bp.y==='number'){bar.style.left=(bp.x*100)+'%';bar.style.top=(bp.y*100)+'%';bar.style.bottom='auto';bar.style.transform='translate(-50%, -50%) scale('+sc+')';}}
function renderBinds(){const list=$safe('bindList');if(!list)return;
list.innerHTML=BIND_ACTIONS.map(([id,label])=>`<button class="bindbtn" data-bind="${id}"><span>${label}</span><kbd>${keyLabel(bindOf(id))}</kbd></button>`).join('');
if(rebinding){const b=list.querySelector('[data-bind="'+rebinding+'"]');if(b){b.classList.add('wait');b.querySelector('kbd').textContent='Нажмите клавишу...';}}}
const TE_KEYS=['dash','reload','ping','bar','build','repair'];let teDraft=null,teTouched=null,teDrag=null;
function teInitialPos(key){const ids={dash:'btnDash',reload:'btnReload',ping:'btnPing',bar:'weaponbar',build:'btnBuild',repair:'btnRepair'};const el=$safe(ids[key]||'btnReload'),r=el.getBoundingClientRect();
if(r.width>0&&r.height>0)return{x:clamp((r.left+r.width/2)/innerWidth,.04,.96),y:clamp((r.top+r.height/2)/innerHeight,.06,.94)};
if(key==='bar')return{x:.5,y:.94};if(key==='ping')return{x:.78,y:.82};if(key==='build')return{x:.78,y:.48};if(key==='repair')return{x:.78,y:.64};return{x:.95,y:key==='dash'?.82:.7};}
function syncTEPreview(){if(!teDraft)return;
for(const el of document.querySelectorAll('#touchEditor .te-item')){const key=el.dataset.te,p=teDraft[key]||teInitialPos(key);
el.style.left=(p.x*100)+'%';el.style.top=(p.y*100)+'%';el.style.transform='translate(-50%,-50%) scale('+teDraft.scale+')';el.style.opacity=String(teDraft.alpha);}
$safe('teScaleVal').textContent=Math.round(teDraft.scale*100)+'%';$safe('teAlphaVal').textContent=Math.round(teDraft.alpha*100)+'%';}
function openTouchEditor(){const L=S.settings.touchLayout;
 teDraft={scale:L.scale,alpha:L.alpha,dash:L.dash?Object.assign({},L.dash):null,reload:L.reload?Object.assign({},L.reload):null,ping:L.ping?Object.assign({},L.ping):null,bar:L.bar?Object.assign({},L.bar):null,build:L.build?Object.assign({},L.build):null,repair:L.repair?Object.assign({},L.repair):null};
 teTouched={dash:false,reload:false,ping:false,bar:false,build:false,repair:false};teDrag=null;
$safe('teScale').value=Math.round(teDraft.scale*100);$safe('teAlpha').value=Math.round(teDraft.alpha*100);
syncTEPreview();$safe('touchEditor').classList.add('show');document.body.classList.add('editing-touch');}
function closeTouchEditor(){teDraft=null;teTouched=null;teDrag=null;$safe('touchEditor').classList.remove('show');document.body.classList.remove('editing-touch');}
$safe('pChips').addEventListener('click',e=>{const c=e.target.closest('.chip[data-upg]');if(!c)return;A.play('click');selectPauseChip(c.dataset.upg);});
$safe('pChips').addEventListener('keydown',e=>{if(e.key!=='Enter'&&e.key!==' ')return;const c=e.target.closest('.chip[data-upg]');if(!c)return;e.preventDefault();A.play('click');selectPauseChip(c.dataset.upg);});
$safe('statsSubSeg').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;A.play('tab');bestiarySub=b.dataset.sub;renderStats();});
$safe('tabs').addEventListener('click',e=>{const b=e.target.closest('.tabbtn');if(!b)return;A.play('tab');showTab(b.dataset.t);});
$safe('btnShowAllControls').addEventListener('click',()=>{const on=document.body.classList.toggle('show-all-controls');$safe('btnShowAllControls').textContent=on?'Скрыть лишние настройки управления':'Показать все настройки управления';A.play('click');});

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
