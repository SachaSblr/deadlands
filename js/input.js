"use strict";

const keys=new Set(),mouse={x:innerWidth/2,y:innerHeight/2,down:false};
let mStick=null,aStick=null,isTouch=false,tut=null;

$('btnDash').addEventListener('pointerdown',e=>{e.preventDefault();tryDash();});
$('btnReload').addEventListener('pointerdown',e=>{e.preventDefault();if(mode==='play')startRel();});
addEventListener('keydown',e=>{if(e.target&&(e.target.tagName==='INPUT'||e.target.tagName==='TEXTAREA'||e.target.tagName==='SELECT'))return;
const c=e.code;if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Tab'].indexOf(c)>=0)e.preventDefault();
keys.add(c);if(e.repeat)return;
if(c==='KeyM'){setSound(!S.settings.sound);return;}
if(c==='KeyF'){$('btnFull').click();return;}
if(mode==='upgrade'){const m={Digit1:0,Digit2:1,Digit3:2};if(c in m&&cardSet[m[c]])takeCard(m[c]);else if(c==='KeyR')$('btnReroll').click();return;}
if(c==='Escape'||c==='KeyP'){if(mode==='play')pauseGame();else if(mode==='pause')resumeGame();else if(mode==='over')gotoMenu();
else if(mode==='menu'){if($('importBox').classList.contains('show'))$('importBox').classList.remove('show');else if(menuTab!=='play')showTab('play');}return;}
if(c==='KeyR'){if(mode==='over')startGame();else if(mode==='play')startRel();return;}
if(c==='Enter'&&mode==='menu'&&menuTab==='play'){startGame();return;}
if(mode==='play'){if(c==='Space'||c==='ShiftLeft'||c==='ShiftRight')tryDash();
if(c==='KeyQ')selectW((curW+1)%ws.length);const d={Digit1:0,Digit2:1,Digit3:2};if(c in d)selectW(d[c]);}});
addEventListener('keyup',e=>keys.delete(e.code));
addEventListener('blur',()=>{keys.clear();mouse.down=false;if(mode==='play')pauseGame();});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='play')pauseGame();});
addEventListener('online',()=>{flushOutbox();if(scr==='hub'&&menuTab==='leaders')renderLeaders();});
addEventListener('mousemove',e=>{mouse.x=e.clientX;mouse.y=e.clientY;});
cv.addEventListener('mousedown',e=>{if(e.button===0&&mode==='play'){mouse.down=true;firePressed=true;}});
addEventListener('mouseup',e=>{if(e.button===0)mouse.down=false;});
cv.addEventListener('contextmenu',e=>e.preventDefault());
cv.addEventListener('wheel',e=>{e.preventDefault();if(mode!=='play')return;selectW((curW+(e.deltaY>0?1:-1)+ws.length)%ws.length);},{passive:false});
cv.addEventListener('touchstart',e=>{e.preventDefault();isTouch=true;document.body.classList.add('touch');
for(const t of e.changedTouches){const x=t.clientX,y=t.clientY;
if(x<W*.45&&!mStick)mStick={id:t.identifier,ox:x,oy:y,dx:0,dy:0};else if(!aStick)aStick={id:t.identifier,ox:x,oy:y,dx:0,dy:0};}},{passive:false});
cv.addEventListener('touchmove',e=>{e.preventDefault();
for(const t of e.changedTouches)for(const s of[mStick,aStick])if(s&&s.id===t.identifier){
let dx=t.clientX-s.ox,dy=t.clientY-s.oy;const l=Math.hypot(dx,dy);if(l>48){dx=dx/l*48;dy=dy/l*48;}s.dx=dx/48;s.dy=dy/48;}},{passive:false});
function tEnd(e){e.preventDefault();for(const t of e.changedTouches){if(mStick&&mStick.id===t.identifier)mStick=null;if(aStick&&aStick.id===t.identifier)aStick=null;}}
cv.addEventListener('touchend',tEnd,{passive:false});cv.addEventListener('touchcancel',tEnd,{passive:false});
document.addEventListener('gesturestart',e=>e.preventDefault());
if(matchMedia('(pointer:coarse)').matches){isTouch=true;document.body.classList.add('touch');}
