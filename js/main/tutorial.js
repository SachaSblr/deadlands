"use strict";

let menuTour=null,runTut=null,tutHighlights=[],diffSub=0,tutAdvanceLock=0,menuTutFocus=[];
const DIFF_TUT=[
{d:'easy',text:'Лёгкая сложность — если вы впервые играете в подобные игры: враги слабее, урон по вам ×0.6.'},
{d:'normal',text:'Обычная сложность — для тех, у кого уже есть опыт: классический баланс выживания.'},
{d:'night',text:'Кошмар — для тех, кто готов испытать себя на прочность: толпы больше, урон выше, но множитель очков ×1.5.'}];
const MENU_TUT=[
{diff:true,tab:'play',focus:()=>['#diffSeg button[data-d="'+DIFF_TUT[diffSub].d+'"]'],title:'Выбор сложности',text:DIFF_TUT[0].text},
{tab:'play',focus:['#loA','#loB','#loC','#tabs .tabbtn[data-t="arsenal"]'],title:'Снаряжение и Арсенал',text:'Нажмите на карточки оружия или вкладку «Арсенал», чтобы выбрать основное (1 слот), запасное (2 слот) и ближний бой, гранаты или ядерку (3 слот).'},
{tab:'play',focus:['#loSkin','#tabs .tabbtn[data-t="skins"]'],title:'Персонажи',text:'Нажмите на карточку персонажа или вкладку «Скины» — там открываются герои из разных вселенных с уникальными пассивными бонусами и тактическим навыком.'},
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
