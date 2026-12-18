"use strict";

let menuTour=null,runTut=null,tutHighlights=[];
const MENU_MEMO={title:'Быстрый старт',text:'Выберите режим и снаряжение на этом экране и нажмите «В БОЙ». Все подсказки по управлению появятся прямо в первом бою.'};
const COMBAT_TUT=[
 {title:'Движение',pc:'Двигайтесь: WASD или стрелки',touch:'Двигайтесь левым стиком',focus:()=>[]},
 {title:'Стрельба',pc:'Прицел мышью · ЛКМ — огонь',touch:'Стреляйте правым стиком',focus:()=>[]},
 {title:'Оружие и навык',pc:'Оружие: 1–3 / Колесо · Навык: SHIFT',touch:'Оружие внизу · Навык справа',focus:t=>t?['#weaponbar','#btnDash']:['#weaponbar']}];
function tutTouch(){return !!(isTouch||(typeof matchMedia==='function'&&matchMedia('(pointer:coarse)').matches));}
function clearTutHighlights(){for(const el of tutHighlights)el.classList.remove('tut-highlight');tutHighlights=[];document.body.classList.remove('tut-on');}
function showTutBox(step,total,title,text,next,focus){clearTutHighlights();
 const sk=$safe('btnTutSkip');if(sk)sk.style.display=total>1?'':'none';
 $safe('tutStep').textContent=total>1?'ШАГ '+step+'/'+total:'ПОДСКАЗКА';$safe('tutTitle').textContent=title;$safe('tutText').textContent=text;
 $safe('btnTutNext').textContent=next||'Понятно';$safe('tutBox').classList.add('show');
 for(const sel of focus||[]){const el=document.querySelector(sel);if(el){el.classList.add('tut-highlight');tutHighlights.push(el);if(typeof el.scrollIntoView==='function')el.scrollIntoView({block:'nearest'});}}
 document.body.classList.toggle('tut-on',tutHighlights.length>0);
 const first=tutHighlights[0],rect=first&&typeof first.getBoundingClientRect==='function'?first.getBoundingClientRect():null;
 $safe('tutBox').classList.toggle('bottom',!!rect&&rect.top<innerHeight*.45);}
function hideTutBox(){$safe('tutBox').classList.remove('show','bottom');const hint=$safe('tutTapHint');if(hint)hint.classList.remove('show','bottom');clearTutHighlights();}
function startMenuTour(){if(menuTour!==null||runTut)return;if(!S.tutDone){if(typeof S.combatTutDone!=='boolean')S.combatTutDone=false;S.tutDone=true;save();}}
function showMenuMemo(){menuTour=null;runTut=null;showTutBox(1,1,MENU_MEMO.title,MENU_MEMO.text,'Понятно',[]);}
function skipTutorial(){
 if(runTut){S.combatTutDone=true;save();const wasInter=run&&run.phase==='inter';runTut=null;hideTutBox();if(wasInter)startWave();}
 else{S.tutDone=true;save();hideTutBox();menuTour=null;}}
function beginCombatTutorial(){if(!run||run.wave!==1)return;runTut={step:0,touch:tutTouch(),sx:player.x,sy:player.y,shots:run.shots,autoAt:0};
 run.phase='inter';run.phaseT=999;showCombatTutStep(0);}
function showCombatTutStep(i){if(!runTut)return;runTut.step=i;
 if(i===1)runTut.shots=run.shots;
 if(i===2)runTut.autoAt=performance.now();
 const s=COMBAT_TUT[i],txt=runTut.touch?s.touch:s.pc;
 showTutBox(i+1,COMBAT_TUT.length,s.title,txt,i===COMBAT_TUT.length-1?'Понятно':'Далее →',s.focus(runTut.touch));}
function tutAction(kind){if(!runTut||mode!=='play'||runTut.step!==2)return;finishCombatTutorial();}
function nextCombatTut(){if(!runTut)return;if(runTut.step<COMBAT_TUT.length-1)showCombatTutStep(runTut.step+1);else finishCombatTutorial();}
function finishCombatTutorial(){if(!runTut)return;S.tutDone=true;S.combatTutDone=true;save();hideTutBox();runTut=null;
 if(run&&run.phase==='inter')startWave();}
function updateCombatTutorial(){if(!runTut||mode!=='play')return;
 if(runTut.step===0){if(runTut.touch){if(mStick&&Math.hypot(mStick.dx,mStick.dy)>.25)nextCombatTut();}
 else if(Math.hypot(player.x-runTut.sx,player.y-runTut.sy)>45)nextCombatTut();}
 else if(runTut.step===1){if(runTut.touch){if(aStick&&Math.hypot(aStick.dx,aStick.dy)>.2)nextCombatTut();}
 else if(run.shots>runTut.shots||(player.sw&&player.sw.t>0)||beamOn)nextCombatTut();}
 else if(runTut.step===2&&performance.now()-runTut.autoAt>=4000)finishCombatTutorial();}
$safe('btnTutNext').onclick=()=>{A.play('click');if(runTut){if(runTut.step===COMBAT_TUT.length-1)finishCombatTutorial();else nextCombatTut();}else hideTutBox();};
$safe('btnTutSkip').onclick=()=>{A.play('click');skipTutorial();};
for(const b of document.querySelectorAll('.btnReplayTut'))b.onclick=()=>{A.play('click');S.tutDone=true;S.combatTutDone=false;save();hideTutBox();runTut=null;menuTour=null;mode='menu';showScreen('hub');showTab('play');showMenuMemo();};
addEventListener('keydown',e=>{if(e.repeat||!runTut||runTut.touch||mode!=='play')return;
if([bindOf('reload'),bindOf('nextW'),bindOf('slot1'),bindOf('slot2'),bindOf('slot3')].includes(e.code))tutAction('swap');
else if(isDashCode(e.code)||e.code==='ShiftRight')tutAction('dash');});
$safe('weaponbar').addEventListener('click',()=>tutAction('swap'));
$safe('btnReload').addEventListener('pointerdown',()=>tutAction('swap'));
$safe('btnDash').addEventListener('pointerdown',()=>tutAction('dash'));
cv.addEventListener('wheel',()=>tutAction('swap'),{passive:true});
