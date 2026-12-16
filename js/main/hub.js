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
let menuTour=null,runTut=null,tutHighlights=[],diffSub=0,tutAdvanceLock=0,menuTutFocus=[];
const DIFF_TUT=[
{d:'easy',text:'Лёгкая сложность — если вы впервые играете в подобные игры: враги слабее, урон по вам ×0.6.'},
{d:'normal',text:'Обычная сложность — для тех, у кого уже есть опыт: классический баланс выживания.'},
{d:'night',text:'Кошмар — для тех, кто готов испытать себя на прочность: толпы больше, урон выше, но множитель очков ×1.5.'}];
const MENU_TUT=[
{diff:true,tab:'play',focus:()=>['#diffSeg button[data-d="'+DIFF_TUT[diffSub].d+'"]'],title:'Выбор сложности',text:DIFF_TUT[0].text},
{tab:'play',focus:['#loA','#loB','#loC','#tabs .tabbtn[data-t="arsenal"]'],title:'Снаряжение и Арсенал',text:'Нажмите на карточки оружия или вкладку «Арсенал», чтобы выбрать основное (1 слот), запасное (2 слот) и ближний бой, гранаты или ядерку (3 слот).'},
{tab:'play',focus:['#loSkin','#tabs .tabbtn[data-t="skins"]'],title:'Персонажи',text:'Нажмите на карточку персонажа или вкладку «Скины» — там открываются герои из разных вселенных с уникальными пассивными бонусами.'},
{tab:'leaders',source:'online',focus:['#tabs .tabbtn[data-t="leaders"]','#lbSource [data-src="online"]'],title:'Мировой онлайн-топ',text:'Здесь отображается мировой онлайн-топ с флагами стран и зелёными точками игроков в сети. Между ним и «Моей лигой» есть «Топ страны». Нажмите на игрока, чтобы посмотреть статистику матча.'},
{tab:'leaders',source:'local',focus:['#lbSource [data-src="local"]','.profRow'],title:'Моя лига и профили',text:'Во вкладке «Моя лига» хранятся ваши личные рекорды на этом устройстве. Здесь же можно создать или переключить профиль игрока.'},
{tab:'stats',focus:['#tabs .tabbtn[data-t="stats"]'],title:'Статистика',text:'В «Статистике» собраны ваши достижения, точность стрельбы, убийства по каждому оружию и прогресс побед над всеми 10 боссами.'},
{tab:'settings',focus:['#tabs .tabbtn[data-t="settings"]'],title:'Настройки и сохранение боя',text:'В «Настройках» регулируются звук, тряска, качество графики и темп игры. Зайти сюда или поставить паузу (⏸ / ESC) можно прямо в бою — забег сохранится, и вы всегда сможете продолжить!'},
{when:()=>tutVisible($safe('btnFull')),tab:'play',focus:['#btnFull'],title:'Полноэкранный режим',text:'Разворачивает игру на весь экран без рамок браузера (клавиша F на ПК).'},
{tab:'play',focus:['#btnNew'],title:'Готовы к бою!',text:'Нажмите «В БОЙ», чтобы перейти к короткому обучению управлению прямо на полигоне!'}];
const RADAR_TUT_TEXT=()=>'Это радар: красные точки — враги, цветные крупные — боссы, зелёные и жёлтые — аптечки и патроны. В любой момент боя можно нажать паузу ⏸ (или '+keyLabel(bindOf('pause'))+'), чтобы зайти в настройки или выйти в меню — прогресс сохранится, и вы сможете продолжить забег. Теперь вы готовы к бою!';
const COMBAT_TUT=[
{title:'Движение',pc:()=>`Нажмите ${keyLabel(bindOf('up'))}, ${keyLabel(bindOf('left'))}, ${keyLabel(bindOf('down'))}, ${keyLabel(bindOf('right'))} (или стрелки), чтобы двигаться`,touch:'Потяните левый стик (в левой части экрана), чтобы двигаться',focus:()=>[]},
{title:'Прицел и огонь',pc:'Наведите прицел мышью и нажмите ЛКМ для выстрела',touch:'Потяните правый стик (в правой части экрана), чтобы прицелиться и стрелять',focus:()=>[]},
{title:'Перезарядка и оружие',pc:()=>`Нажмите ${keyLabel(bindOf('reload'))} для перезарядки и клавиши ${keyLabel(bindOf('slot1'))}, ${keyLabel(bindOf('slot2'))}, ${keyLabel(bindOf('slot3'))} (или ${keyLabel(bindOf('nextW'))} / колесо мыши) для смены оружия`,touch:'Нажмите на кнопку ⟳ для перезарядки и на слоты оружия внизу экрана для переключения',focus:t=>t?['#weaponbar','#btnReload']:['#weaponbar']},
{title:'Навык',pc:()=>`Нажмите ${keyLabel(bindOf('dash'))}${isDashCode('Space')?' или SPACE':''}: ${curSkill().name.toLowerCase()} — ${curSkill().desc}`,touch:()=>`Нажмите кнопку ${curSkill().icon} справа: ${curSkill().name.toLowerCase()} — ${curSkill().desc}`,focus:t=>t?['#btnDash']:[]},
{title:'Радар и пауза',pc:RADAR_TUT_TEXT,touch:RADAR_TUT_TEXT,focus:()=>['#btnPause']}];
function tutTouch(){return !!(isTouch||(typeof matchMedia==='function'&&matchMedia('(pointer:coarse)').matches));}
function tutVisible(el){if(!el)return false;if(el.style&&el.style.display==='none')return false;return typeof getComputedStyle!=='function'||getComputedStyle(el).display!=='none';}
function menuTutSteps(){return MENU_TUT.filter(s=>!s.when||s.when());}
function clearTutHighlights(){for(const el of tutHighlights)el.classList.remove('tut-highlight');tutHighlights=[];document.body.classList.remove('tut-on');}
function syncTutTapHint(){const el=$safe('tutTapHint');if(!el)return;const show=menuTour===0&&diffSub<2&&!runTut;el.classList.toggle('show',!!show);el.classList.toggle('bottom',$safe('tutBox').classList.contains('bottom'));}
function showTutBox(step,total,title,text,next,focus){clearTutHighlights();
$safe('tutStep').textContent='ШАГ '+step+'/'+total;$safe('tutTitle').textContent=title;$safe('tutText').textContent=text;
$safe('btnTutNext').textContent=next||'Понятно →';$safe('tutBox').classList.add('show');
for(const sel of focus||[]){const el=document.querySelector(sel);if(el){el.classList.add('tut-highlight');tutHighlights.push(el);if(typeof el.scrollIntoView==='function')el.scrollIntoView({block:'nearest'});}}
document.body.classList.toggle('tut-on',tutHighlights.length>0);
const first=tutHighlights[0],rect=first&&typeof first.getBoundingClientRect==='function'?first.getBoundingClientRect():null;
$safe('tutBox').classList.toggle('bottom',!!rect&&rect.top<innerHeight*.45);syncTutTapHint();}
function hideTutBox(){$safe('tutBox').classList.remove('show','bottom');const hint=$safe('tutTapHint');if(hint)hint.classList.remove('show','bottom');clearTutHighlights();}
function setDiffTutorialVisual(d){for(const b of $safe('diffSeg').querySelectorAll('button'))b.classList.toggle('on',b.dataset.d===d);}
function restoreDifficultySetting(){for(const seg of[$safe('diffSeg'),$safe('diffSeg2')])for(const b of seg.querySelectorAll('button'))b.classList.toggle('on',b.dataset.d===S.settings.difficulty);
syncModeUI();}
function startMenuTour(){if(menuTour!==null||runTut)return;diffSub=0;showMenuTutStep(0);}
function showMenuTutStep(i){const steps=menuTutSteps(),prev=menuTour;menuTour=i;const s=steps[i];
if(s.source)leadersSource=s.source;
showTab(s.tab);
if(prev===0&&i!==0)restoreDifficultySetting();
if(s.diff)setDiffTutorialVisual(DIFF_TUT[diffSub].d);
const text=s.diff?DIFF_TUT[diffSub].text:s.text,focus=typeof s.focus==='function'?s.focus():s.focus;
menuTutFocus=focus||[];
showTutBox(i+1,steps.length,s.title,text,i===steps.length-1?'В бой →':'Понятно →',focus);}
function nextMenuTut(){if(menuTour===null)return;if(menuTour===0){showMenuTutStep(1);return;}const steps=menuTutSteps();if(menuTour<steps.length-1){showMenuTutStep(menuTour+1);return;}
hideTutBox();menuTour=null;menuTutFocus=[];startGame();}
function skipTutorial(){if(menuTour===0)restoreDifficultySetting();S.tutDone=true;save();hideTutBox();menuTour=null;menuTutFocus=[];
if(runTut){const wasInter=run&&run.phase==='inter';runTut=null;if(wasInter)startWave();}}
function beginCombatTutorial(){if(!run||run.wave!==1)return;runTut={step:0,touch:tutTouch(),sx:player.x,sy:player.y,shots:run.shots,radarAt:0};
run.phase='inter';run.phaseT=999;showCombatTutStep(0);}
function showCombatTutStep(i){if(!runTut)return;runTut.step=i;runTut.radarFocus=i===4;
if(i===1)runTut.shots=run.shots;
if(i===4)runTut.radarAt=performance.now();
const s=COMBAT_TUT[i],txt=runTut.touch?s.touch:s.pc;showTutBox(i+1,COMBAT_TUT.length,s.title,typeof txt==='function'?txt():txt,i===COMBAT_TUT.length-1?'В бой!':'Понятно →',s.focus(runTut.touch));}
function tutAction(kind){if(!runTut||mode!=='play')return;
if(kind==='swap'&&runTut.step===2)showCombatTutStep(3);
else if(kind==='dash'&&runTut.step===3)showCombatTutStep(4);}
function nextCombatTut(){if(!runTut)return;if(runTut.step<COMBAT_TUT.length-1)showCombatTutStep(runTut.step+1);else finishCombatTutorial();}
function finishCombatTutorial(){if(!runTut)return;S.tutDone=true;save();hideTutBox();runTut=null;
if(run&&run.phase==='inter')startWave();}
function updateCombatTutorial(){if(!runTut||mode!=='play')return;const t=runTut.step;
if(t===0){if(runTut.touch){if(mStick&&Math.hypot(mStick.dx,mStick.dy)>.25)nextCombatTut();}
else if(Math.hypot(player.x-runTut.sx,player.y-runTut.sy)>45)nextCombatTut();}
else if(t===1){if(runTut.touch){if(aStick&&Math.hypot(aStick.dx,aStick.dy)>.2)nextCombatTut();}
else if(run.shots>runTut.shots||(player.sw&&player.sw.t>0)||beamOn)nextCombatTut();}
else if(t===3){if(player.dashT>0)nextCombatTut();}
else if(t===4&&performance.now()-runTut.radarAt>=4000)finishCombatTutorial();}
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
function renderSkillUI(){const sk=curSkill(),seg=$safe('skillSeg');
for(const b of seg.querySelectorAll('button')){const s=SKILL_MAP[b.dataset.skill],open=!!s&&skillUnlocked(s);
b.classList.toggle('on',b.dataset.skill===S.skill);b.classList.toggle('locked',!open);
const label=b.textContent.replace(/^🔒\s*/,'');b.textContent=(open?'':'🔒 ')+label;}
$safe('skillHint').textContent=skillHintText(sk);
const icon=$safe('btnDash').querySelector('span');if(icon)icon.textContent=sk.icon;
$safe('btnDash').title=sk.name+' — '+sk.desc;
const desk=$safe('kDashName');if(desk)desk.textContent=sk.name.toLowerCase();
const ti=$safe('kTouchDashIcon');if(ti)ti.textContent=sk.icon;
const tn=$safe('kTouchDashName');if(tn)tn.textContent=sk.name.toLowerCase();}
const RAID_HINT='🏢 Покорите этажи закрытого комплекса, найдите главную цель на вершине и выберитесь живым... если хватит смелости.';
const BASE_HINT='🏕 Днём добывайте ресурсы, стройте укрепления и крафтите оружие; ночью отбивайте орды зомби.';
const diffHintText=()=>S.gameMode==='raid'?RAID_HINT:(S.gameMode==='base'?BASE_HINT:(DIFFS[S.settings.difficulty].hint+(S.settings.speed<1?' · спокойный режим':'')));
function syncModeUI(){const mode=S.gameMode==='raid'?'raid':(S.gameMode==='base'?'base':'survival');for(const b of $safe('modeSeg').querySelectorAll('button'))b.classList.toggle('on',b.dataset.m===mode);$safe('diffSeg').style.display=S.gameMode==='raid'?'none':'';$safe('diffHint').textContent=diffHintText();return S.gameMode==='raid';}
function nextHubTip(){if(!TIPS.length)return;let i=hubTipIdx;
  if(TIPS.length>1)while(i===hubTipIdx)i=Math.floor(Math.random()*TIPS.length);else i=0;
  hubTipIdx=i;$safe('menuTip').innerHTML='Совет: '+TIPS[i];}
function renderHub(){const a=S.account;
$safe('profChip').textContent=profName();$safe('lvlBadge').textContent='УР. '+a.level;
$safe('xpFill').style.width=clamp(a.xp/xpNeed(a.level)*100,0,100)+'%';$safe('xpText').textContent=a.xp+' / '+xpNeed(a.level)+' XP';
$safe('btnContinue').disabled=!hasRun;
const [wa,wb,wc]=S.loadout.map((id,i)=>WMAP[id]||WEAPONS[i]),sk=curSkin(),la=$safe('loA'),lb=$safe('loB'),lc=$safe('loC'),ls=$safe('loSkin');
la.querySelector('.ln2').textContent=wa.name;lb.querySelector('.ln2').textContent=wb.name;lc.querySelector('.ln2').textContent=wc.name;ls.querySelector('.ln2').textContent=sk.name;
gunIcon(la.querySelector('canvas'),wa,1.7);gunIcon(lb.querySelector('canvas'),wb,1.7);gunIcon(lc.querySelector('canvas'),wc,1.7);
const sc=ls.querySelector('canvas'),scc=sc.getContext('2d');scc.setTransform(1,0,0,1,0,0);scc.clearRect(0,0,sc.width,sc.height);
scc.save();scc.translate(sc.width/2,sc.height*.72);scc.scale(1.5,1.5);drawDude(scc,sk,.7,-.35,{w:wa,rel:0,muz:0,water:false,flash:0});scc.restore();
if(menuTour!==0)for(const b of $safe('diffSeg').querySelectorAll('button'))b.classList.toggle('on',b.dataset.d===S.settings.difficulty);
for(const b of $safe('diffSeg2').querySelectorAll('button'))b.classList.toggle('on',b.dataset.d===S.settings.difficulty);
  syncModeUI();
  renderSkillUI();
  $safe('menuTip').onclick=()=>{A.play('click');nextHubTip();};
  nextHubTip();
const t=matchMedia('(pointer:coarse)').matches||isTouch,B=S.settings.binds;
$safe('kDesk').innerHTML=`<div><kbd>${keyLabel(B.up)} ${keyLabel(B.left)} ${keyLabel(B.down)} ${keyLabel(B.right)}</kbd>движение</div><div><kbd>ЛКМ</kbd>огонь</div><div><kbd>${keyLabel(B.dash)}${isDashCode('Space')?' / SPACE':''}</kbd>${curSkill().name.toLowerCase()}</div><div><kbd>${keyLabel(B.reload)}</kbd>перезарядка</div><div><kbd>${keyLabel(B.slot1)} / ${keyLabel(B.slot2)} / ${keyLabel(B.slot3)} / ${keyLabel(B.nextW)}</kbd>оружие</div><div><kbd>${keyLabel(B.pause)}</kbd>пауза</div>`;
$safe('kDesk').style.display=t?'none':'flex';$safe('kTouch').style.display=t?'flex':'none';$safe('btnPause').title='Пауза ('+keyLabel(B.pause)+')';}
function setLoadout(slot,id){const w=WMAP[id];if(!w||!wUnlocked(w))return;if((slot===2)!==isSlot3Weapon(w))return;
for(let i=0;i<S.loadout.length;i++)if(i!==slot&&S.loadout[i]===id)S.loadout[i]=S.loadout[slot];
  S.loadout[slot]=id;S.loadout=normalizeLoadout(S.loadout);save();renderArsenal();renderHub();A.play('up');toast((hasRun?'Экипировано для следующего забега: ':'Экипировано: ')+WMAP[id].name,1.5);syncHUD();if(window.NET&&NET.active&&typeof NET.updateMyLobbyState==='function')NET.updateMyLobbyState();}
function setArsenalFilter(f){arsF=f;for(const x of $safe('arsFilter').children)x.classList.toggle('on',x.dataset.f===f);
for(const [id,ff] of [['arsASlot','slot1'],['arsBSlot','slot2'],['arsCSlot','slot3']])$safe(id).classList.toggle('on',arsF===ff);renderArsenal();}
const wIconCv=document.createElement('canvas');wIconCv.width=240;wIconCv.height=52;
const wIconCache={};
function weaponIconURL(w){if(!w||!w.id)return '';if(wIconCache[w.id])return wIconCache[w.id];
  gunIcon(wIconCv,w,2.1);const url=wIconCv.toDataURL('image/png');wIconCache[w.id]=url;return url;}
const skPrevCv=document.createElement('canvas');skPrevCv.width=130;skPrevCv.height=120;
const skPrevCache={};
function skinPrevURL(sk){if(!sk||!sk.id)return '';const key=sk.id+':'+(S.loadout[0]||'');if(skPrevCache[key])return skPrevCache[key];
  skinPrev(skPrevCv,sk);const url=skPrevCv.toDataURL('image/png');skPrevCache[key]=url;return url;}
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
const BL=['УРОН','ТЕМП','МАГ','ДАЛЬ'],BC=['','a','c','v'];
$safe('arsGrid').innerHTML=list.map(w=>{const un=wUnlocked(w),slots=slotF>=0?[slotF]:(isSlot3Weapon(w)?[2]:[0,1]),favW=fav.has(w.id);
const cls=w.cls==='energy'?'en':w.cls==='exotic'?'ex':w.cls==='special'?'sp':w.cls==='grenade'?'gr':w.cls==='melee'?'me':w.cls==='boom'?'bo':'';
const bars=w.bars.map((v,i)=>'<div class="bar"><span class="bl">'+BL[i]+'</span><span class="bt"><span class="bf '+BC[i]+'" style="width:'+(v*100)+'%"></span></span></div>').join('');
const lvlP = clamp(S.account.level / w.lvl, 0, 1);
const bossP = w.boss ? clamp(S.account.bosses / w.boss, 0, 1) : 1;
const prog = Math.min(lvlP, bossP) * 100;
const req=un?'':'<div class="req">🔒 Нужно: '+reqText(w)+'<div class="rp"><i style="width:'+prog+'%"></i></div></div>';
const eq='<div class="eqRow">'+slots.map(slot=>{const eqm=S.loadout[slot]===w.id;
return '<button class="btn'+(eqm?' eq':'')+'" data-w="'+w.id+'" data-s="'+slot+'"'+(un?'':' disabled')+'>'+(eqm?'✓ Слот '+(slot+1):'В слот '+(slot+1))+'</button>';}).join('')+'</div>';
return '<div class="wcard'+(un?'':' locked')+'"><button class="wfav'+(favW?' on':'')+'" data-fav="'+w.id+'" title="'+(favW?'Убрать из избранного':'В избранное')+'">★</button><div class="wc1"><span class="wname">'+w.name+'</span><span class="wcls '+cls+'">'+w.clsN+'</span></div><img class="wicon" alt="" src="'+weaponIconURL(w)+'"><div class="wd">'+w.desc+'</div><div class="bars">'+bars+'</div>'+req+eq+'</div>';}).join('');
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
    return '<div class="skcard'+(sel?' sel':'')+(un?'':' locked')+'" data-s="'+s.id+'">'+(sel?'<span class="sbadge">ВЫБРАН</span>':'')+'<img class="skimg" alt="" src="'+skinPrevURL(s)+'"><div class="sn">'+s.name+'</div><div class="su">'+s.uni+'</div>'+(s.perk?'<div class="sk-perk">'+esc(s.perk)+'</div>':'')+rq+'</div>';}).join('');
for(const el of $safe('skinGrid').children)el.onclick=()=>{const s=SMAP[el.dataset.s];
if(!skUnlocked(s)){toast('🔒 Нужно: '+reqText(s));A.play('dry');return;}
S.skin=s.id;save();A.play('up');toast('Персонаж: '+s.name);renderSkins();renderHub();if(window.NET&&NET.active&&typeof NET.updateMyLobbyState==='function')NET.updateMyLobbyState();};}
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
function syncSettings(){$safe('tglSound').checked=S.settings.sound;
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
for(const [id,key] of [['btnDash','dash'],['btnReload','reload']]){const el=$safe(id),p=L[key];
el.style.opacity=String(al);el.style.transform='scale('+sc+')';el.style.left='';el.style.top='';el.style.right='';el.style.bottom='';
if(p&&typeof p.x==='number'&&typeof p.y==='number'){el.style.left=(p.x*100)+'%';el.style.top=(p.y*100)+'%';el.style.transform='translate(-50%, -50%) scale('+sc+')';}}
const bar=$safe('weaponbar'),bp=L.bar;bar.style.opacity=String(al);bar.style.transform='translateX(-50%) scale('+sc+')';bar.style.left='';bar.style.top='';bar.style.bottom='';
if(bp&&typeof bp.x==='number'&&typeof bp.y==='number'){bar.style.left=(bp.x*100)+'%';bar.style.top=(bp.y*100)+'%';bar.style.bottom='auto';bar.style.transform='translate(-50%, -50%) scale('+sc+')';}}
function renderBinds(){const list=$safe('bindList');if(!list)return;
list.innerHTML=BIND_ACTIONS.map(([id,label])=>`<button class="bindbtn" data-bind="${id}"><span>${label}</span><kbd>${keyLabel(bindOf(id))}</kbd></button>`).join('');
if(rebinding){const b=list.querySelector('[data-bind="'+rebinding+'"]');if(b){b.classList.add('wait');b.querySelector('kbd').textContent='Нажмите клавишу...';}}}
const TE_KEYS=['dash','reload','bar'];let teDraft=null,teTouched=null,teDrag=null;
function teInitialPos(key){const el=key==='bar'?$safe('weaponbar'):$safe(key==='dash'?'btnDash':'btnReload'),r=el.getBoundingClientRect();
if(r.width>0&&r.height>0)return{x:clamp((r.left+r.width/2)/innerWidth,.04,.96),y:clamp((r.top+r.height/2)/innerHeight,.06,.94)};
if(key==='bar')return{x:.5,y:.94};return{x:.95,y:key==='dash'?.82:.7};}
function syncTEPreview(){if(!teDraft)return;
for(const el of document.querySelectorAll('#touchEditor .te-item')){const key=el.dataset.te,p=teDraft[key]||teInitialPos(key);
el.style.left=(p.x*100)+'%';el.style.top=(p.y*100)+'%';el.style.transform='translate(-50%,-50%) scale('+teDraft.scale+')';el.style.opacity=String(teDraft.alpha);}
$safe('teScaleVal').textContent=Math.round(teDraft.scale*100)+'%';$safe('teAlphaVal').textContent=Math.round(teDraft.alpha*100)+'%';}
function openTouchEditor(){const L=S.settings.touchLayout;
teDraft={scale:L.scale,alpha:L.alpha,dash:L.dash?Object.assign({},L.dash):null,reload:L.reload?Object.assign({},L.reload):null,bar:L.bar?Object.assign({},L.bar):null};
teTouched={dash:false,reload:false,bar:false};teDrag=null;
$safe('teScale').value=Math.round(teDraft.scale*100);$safe('teAlpha').value=Math.round(teDraft.alpha*100);
syncTEPreview();$safe('touchEditor').classList.add('show');document.body.classList.add('editing-touch');}
function closeTouchEditor(){teDraft=null;teTouched=null;teDrag=null;$safe('touchEditor').classList.remove('show');document.body.classList.remove('editing-touch');}
$safe('pChips').addEventListener('click',e=>{const c=e.target.closest('.chip[data-upg]');if(!c)return;A.play('click');selectPauseChip(c.dataset.upg);});
$safe('pChips').addEventListener('keydown',e=>{if(e.key!=='Enter'&&e.key!==' ')return;const c=e.target.closest('.chip[data-upg]');if(!c)return;e.preventDefault();A.play('click');selectPauseChip(c.dataset.upg);});
$safe('statsSubSeg').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;A.play('tab');bestiarySub=b.dataset.sub;renderStats();});
$safe('tabs').addEventListener('click',e=>{const b=e.target.closest('.tabbtn');if(!b)return;A.play('tab');showTab(b.dataset.t);});
$safe('btnTutNext').onclick=()=>{A.play('click');if(runTut){if(runTut.step===COMBAT_TUT.length-1)finishCombatTutorial();else nextCombatTut();}else if(menuTour===0)showMenuTutStep(1);else nextMenuTut();};
$safe('btnTutSkip').onclick=()=>{A.play('click');skipTutorial();};
function tutorialGlobalPointer(e){if(menuTour!==0||diffSub>=2||!tutVisible($safe('tutBox')))return;
const t=e.target;
if(t&&typeof t.closest==='function'&&(t.closest('#btnTutSkip')||t.closest('#btnTutNext')||t.closest('#diffSeg button')))return;
const now=performance.now();if(now-tutAdvanceLock<250)return;tutAdvanceLock=now;
e.preventDefault();e.stopPropagation();A.play('click');diffSub++;showMenuTutStep(0);}
function tutorialMenuAdvance(e){if(menuTour===null||menuTour===0||runTut||!tutVisible($safe('tutBox')))return;
const t=e.target;if(!t||typeof t.closest!=='function')return;
if(t.closest('#btnTutSkip')||t.closest('#btnTutNext'))return;
let hit=false;for(const sel of menuTutFocus){try{if(t.closest(sel)){hit=true;break;}}catch(_){}}
if(!hit)return;
const now=performance.now();if(now-tutAdvanceLock<250)return;tutAdvanceLock=now;
e.preventDefault();e.stopPropagation();A.play('click');nextMenuTut();}
document.addEventListener('pointerdown',tutorialGlobalPointer,true);
document.addEventListener('click',tutorialGlobalPointer,true);
document.addEventListener('pointerdown',tutorialMenuAdvance,true);
document.addEventListener('click',tutorialMenuAdvance,true);
for(const b of document.querySelectorAll('.btnReplayTut'))b.onclick=()=>{A.play('click');S.tutDone=false;save();hideTutBox();menuTour=null;runTut=null;mode='menu';showScreen('hub');showTab('play');startMenuTour();};
addEventListener('keydown',e=>{if(e.repeat||!runTut||runTut.touch||mode!=='play')return;
if(runTut.step===2&&[bindOf('reload'),bindOf('nextW'),bindOf('slot1'),bindOf('slot2'),bindOf('slot3')].includes(e.code))tutAction('swap');
else if(runTut.step===3&&(isDashCode(e.code)||e.code==='ShiftRight'))tutAction('dash');});
$safe('weaponbar').addEventListener('click',()=>tutAction('swap'));
$safe('btnReload').addEventListener('pointerdown',()=>tutAction('swap'));
$safe('btnDash').addEventListener('pointerdown',()=>tutAction('dash'));
cv.addEventListener('wheel',()=>tutAction('swap'),{passive:true});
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
