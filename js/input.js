"use strict";

const keys=new Set(),mouse={x:innerWidth/2,y:innerHeight/2,down:false};
// SEC: не полагаемся на необъявленный глобал cv — берём общий window.__cv с проверкой
const cvEl=(typeof window!=='undefined'&&window.__cv)||document.getElementById('cv');
if(!cvEl)console.error('canvas #cv not found (input)');
let mStick=null,aStick=null,isTouch=false,tut=null;
function keyLabel(code){if(!code)return '—';
const map={Space:'SPACE',Escape:'ESC',Enter:'ENTER',Tab:'TAB',Backspace:'BACK',Delete:'DEL',Insert:'INS',Home:'HOME',End:'END',PageUp:'PGUP',PageDown:'PGDN',ShiftLeft:'SHIFT',ShiftRight:'SHIFT',ControlLeft:'CTRL',ControlRight:'CTRL',AltLeft:'ALT',AltRight:'ALT',MetaLeft:'META',MetaRight:'META',CapsLock:'CAPS',ArrowUp:'↑',ArrowDown:'↓',ArrowLeft:'←',ArrowRight:'→',Minus:'-',Equal:'=',Period:'.',Comma:',',Semicolon:';',Quote:'"',Slash:'/',Backslash:'\\',BracketLeft:'[',BracketRight:']',Backquote:'`'};
if(map[code])return map[code];
if(/^Key[A-Z]$/.test(code))return code.slice(3);
if(/^Digit\d$/.test(code))return code.slice(5);
if(/^Numpad\d$/.test(code))return 'NUM '+code.slice(6);
return String(code).replace(/^(Numpad|Browser|Media)/,'').toUpperCase().slice(0,10);}
function bindOf(a){return (S.settings&&S.settings.binds&&S.settings.binds[a])||defSave().settings.binds[a];}
function slotIndex(c){return [bindOf('slot1'),bindOf('slot2'),bindOf('slot3')].indexOf(c);}
function isDashCode(c){if(c===bindOf('dash'))return true;if(c==='ShiftRight'&&bindOf('dash')==='ShiftLeft')return true;if(c==='Space')return !Object.values(S.settings.binds||{}).includes('Space');return false;}
function closeTopModal(){const order=[['furnaceModal',()=>{if(typeof closeFurnaceModal==='function'){A.play('click');closeFurnaceModal();}}],['workbenchModal',()=>{if(typeof closeWorkbenchModal==='function'){A.play('click');closeWorkbenchModal();}}],['touchEditor',()=>{if(typeof rebinding!=='undefined')rebinding=null;closeTouchEditor();}],['adminPassModal',()=>closeAdminPass(true)],['adminPanel',()=>{const el=$('adminPanel');if(el)el.classList.remove('show');}],['lbDetailModal',closeLbDetail]];
for(const [id,fn] of order){const el=$(id);if(el&&el.classList.contains('show')){fn();return true;}}return false;}
addEventListener('keydown',e=>{if(!e.isTrusted)return;const c=e.code;if(c!=='Escape'&&c!==bindOf('pause'))return;if(closeTopModal()){e.preventDefault();e.stopImmediatePropagation();}},true);

// SEC: блокируем синтетические (не isTrusted) нажатия на боевых кнопках
$('btnDash').addEventListener('pointerdown',e=>{if(!e.isTrusted)return;e.preventDefault();tryDash();});
$('btnReload').addEventListener('pointerdown',e=>{if(!e.isTrusted)return;e.preventDefault();if(mode==='play')startRel();});
const btnPingEl=$('btnPing');if(btnPingEl)btnPingEl.addEventListener('pointerdown',e=>{if(!e.isTrusted)return;e.preventDefault();pingAtCursor();});
const btnBuildEl=$('btnBuild');if(btnBuildEl)btnBuildEl.addEventListener('pointerdown',e=>{if(!e.isTrusted)return;e.preventDefault();toggleBuildMode();});
const btnRepairEl=$('btnRepair');if(btnRepairEl)btnRepairEl.addEventListener('pointerdown',e=>{if(!e.isTrusted)return;e.preventDefault();repairOrInteractStructure();});
addEventListener('keydown',e=>{if(!e.isTrusted)return;if(typeof rebinding!=='undefined'&&rebinding)return;if(e.target&&(e.target.tagName==='INPUT'||e.target.tagName==='TEXTAREA'||e.target.tagName==='SELECT'))return;
const c=e.code;if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Tab'].indexOf(c)>=0)e.preventDefault();
if(typeof isBaseModalOpen==='function'&&isBaseModalOpen()){
  if(c===bindOf('interact')||c==='Escape'){if(typeof closeBaseModals==='function'){A.play('click');closeBaseModals();}e.preventDefault();}
  return;
}
keys.add(c);if(e.repeat)return;
if(c==='KeyM'){setSound(!S.settings.sound);return;}
if(c==='KeyF'&&mode!=='play'){$('btnFull').click();return;}
if(scr==='upgrade'&&mode!=='upgrade'){const si=slotIndex(c);if(si>=0&&cardSet&&cardSet[si])takeCard(si);return;}
if(mode==='upgrade'){const si=slotIndex(c);if(si>=0&&cardSet[si])takeCard(si);else if(c===bindOf('reload'))$('btnReroll').click();return;}
if(mode==='play'&&typeof buildMode!=='undefined'&&buildMode.active){
if(c==='Escape'){toggleBuildMode(false);e.preventDefault();return;}
 if(c===bindOf('build')){toggleBuildMode(false);return;}
 if(c>='Digit1'&&c<='Digit7'){buildMode.idx=Number(c.slice(5))-1;A.play('click');updateBuildGhost();return;}
 if(c==='KeyR'){buildMode.rot=buildMode.rot?0:Math.PI/2;A.play('click');updateBuildGhost();return;}
 if(c===bindOf('interact')){repairOrInteractStructure();return;}
 if(c===bindOf('demolish')){demolishNearestStructure();return;}
}
if(c===bindOf('build')){toggleBuildMode();return;}
if(mode==='play'&&isBaseRun()){
if(c===bindOf('interact')){repairOrInteractStructure();return;}
if(c===bindOf('demolish')){demolishNearestStructure();return;}
}
if(c===bindOf('pause')||c==='KeyP'){if(mode==='play')pauseGame();else if(mode==='pause')resumeGame();else if(mode==='over')gotoMenu();
else if(mode==='menu'){if($('importBox').classList.contains('show'))$('importBox').classList.remove('show');else if(menuTab!=='play')showTab('play');}return;}
if(c===bindOf('reload')){if(mode==='over')startGame();else if(mode==='play')startRel();return;}
if(c==='Enter'&&mode==='menu'&&menuTab==='play'){startGame();return;}
if(mode==='play'){if(c==='KeyG'){pingAtCursor();return;}if(isDashCode(c))tryDash();
if(c===bindOf('nextW'))selectW((curW+1)%ws.length);const si=slotIndex(c);if(si>=0)selectW(si);}});
addEventListener('keyup',e=>keys.delete(e.code));
addEventListener('blur',()=>{keys.clear();mouse.down=false;if(mode==='play'&&!(typeof NET!=='undefined'&&NET.active))pauseGame();});
document.addEventListener('visibilitychange',()=>{if(document.hidden){keys.clear();mouse.down=false;if(mode==='play'&&!(typeof NET!=='undefined'&&NET.active))pauseGame();A.suspend();}else if(S.settings.sound&&!document.hidden)A.onForeground();});
addEventListener('online',()=>{flushOutbox();if(scr==='hub'&&menuTab==='leaders')renderLeaders();});
addEventListener('mousemove',e=>{mouse.x=e.clientX;mouse.y=e.clientY;});
cvEl&&cvEl.addEventListener('mousedown',e=>{if(mode!=='play')return;if(typeof isBaseModalOpen==='function'&&isBaseModalOpen())return;if(typeof buildMode!=='undefined'&&buildMode.active){if(e.button===0){e.preventDefault();if(typeof handleBuildPanelTap==='function'&&handleBuildPanelTap(e.clientX,e.clientY))return;mouse.down=true;firePressed=true;}else if(e.button===2){e.preventDefault();if(typeof tryPlaceStructure==='function')tryPlaceStructure();}return;}if(e.button===0){mouse.down=true;firePressed=true;}else if(e.button===2){e.preventDefault();if(typeof tryDash==='function')tryDash();}else if(e.button===1){e.preventDefault();pingAtCursor();}});
addEventListener('mouseup',e=>{if(e.button===0)mouse.down=false;});
cvEl&&cvEl.addEventListener('contextmenu',e=>e.preventDefault());
cvEl&&cvEl.addEventListener('wheel',e=>{e.preventDefault();if(mode!=='play')return;if(typeof isBaseModalOpen==='function'&&isBaseModalOpen())return;if(typeof isBaseRun==='function'&&isBaseRun()&&typeof buildMode!=='undefined'&&buildMode.active&&typeof STRUCT_DEFS!=='undefined'){buildMode.idx=(buildMode.idx+(e.deltaY>0?1:-1)+STRUCT_DEFS.length)%STRUCT_DEFS.length;A.play('click');if(typeof updateBuildGhost==='function')updateBuildGhost();return;}selectW((curW+(e.deltaY>0?1:-1)+ws.length)%ws.length);},{passive:false});
cvEl&&cvEl.addEventListener('touchstart',e=>{e.preventDefault();isTouch=true;document.body.classList.add('touch');
if(typeof isBaseModalOpen==='function'&&isBaseModalOpen())return;
if(typeof buildMode!=='undefined'&&buildMode.active){for(const t of e.changedTouches){if(typeof handleBuildPanelTap==='function'&&handleBuildPanelTap(t.clientX,t.clientY))return;}}
for(const t of e.changedTouches){const x=t.clientX,y=t.clientY;
if(x<W*.45&&!mStick)mStick={id:t.identifier,ox:x,oy:y,dx:0,dy:0};else if(!aStick)aStick={id:t.identifier,ox:x,oy:y,dx:0,dy:0};}},{passive:false});
cvEl&&cvEl.addEventListener('touchmove',e=>{e.preventDefault();
for(const t of e.changedTouches)for(const s of[mStick,aStick])if(s&&s.id===t.identifier){
let dx=t.clientX-s.ox,dy=t.clientY-s.oy;const l=Math.hypot(dx,dy);if(l>48){dx=dx/l*48;dy=dy/l*48;}s.dx=dx/48;s.dy=dy/48;}},{passive:false});
function tEnd(e){e.preventDefault();for(const t of e.changedTouches){if(mStick&&mStick.id===t.identifier)mStick=null;if(aStick&&aStick.id===t.identifier)aStick=null;}}
cvEl&&cvEl.addEventListener('touchend',tEnd,{passive:false});cvEl&&cvEl.addEventListener('touchcancel',tEnd,{passive:false});
document.addEventListener('gesturestart',e=>e.preventDefault());
if(matchMedia('(pointer:coarse)').matches){isTouch=true;document.body.classList.add('touch');}

// SEC: none.
// SEC-SERVER: не применимо (input.js — только клиентский ввод).
