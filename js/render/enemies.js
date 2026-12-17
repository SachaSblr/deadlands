"use strict";
function ovenAura(e,rx,ry){
  if(!(e.ovenTimer>0))return;
  const pulse=.4+.25*Math.sin(wTime*22+(e.ph||0));
  ctx.globalCompositeOperation='lighter';ctx.globalAlpha=pulse;ctx.fillStyle='#ff4fa0';
  ctx.beginPath();ctx.ellipse(0,ry,rx*1.25,rx*1.45,0,0,TAU);ctx.fill();
  ctx.strokeStyle='#ff9a3c';ctx.lineWidth=1.6;ctx.globalAlpha=Math.min(.9,pulse+.25);
  ctx.beginPath();ctx.ellipse(0,ry,rx*(1.4+.12*Math.sin(wTime*16)),rx*1.55,0,0,TAU);ctx.stroke();
  ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
}
function dxGlow(c,x,y,r,col,a){c.save();c.globalCompositeOperation='lighter';c.globalAlpha=a===undefined?.5:a;c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();c.restore();}
function dxBolt(c,x,y,r,col){cir(c,x,y,r,col||'#98a3ad');ln(c,x-r*.5,y-r*.3,x+r*.5,y+r*.3,'rgba(8,12,10,.75)',.6);}
function dxSpike(c,x,y,h,w,col){poly(c,[[x-w,y],[x,y-h],[x+w,y]],col,'rgba(4,10,8,.5)',.6);}
function dxCrystal(c,x,y,h,w,col){poly(c,[[x-w,y],[x-w*.7,y-h*.5],[x,y-h],[x+w*.7,y-h*.5],[x+w,y]],col,'rgba(232,252,255,.75)',.7);ln(c,x,y,x,y-h*.82,'rgba(255,255,255,.75)',.6);}
function dxHex(c,x,y,r,fill,stroke,lw){const pts=[];for(let i=0;i<6;i++){const a=-Math.PI/2+i*TAU/6;pts.push([x+Math.cos(a)*r,y+Math.sin(a)*r]);}poly(c,pts,fill,stroke,lw);}
function dxChain(c,x1,y1,x2,y2,col,lw){c.save();c.strokeStyle=col||'#97a1aa';c.lineWidth=lw||1.4;for(let i=0;i<=5;i++){const p=i/5,x=x1+(x2-x1)*p,y=y1+(y2-y1)*p;c.beginPath();c.ellipse(x,y,(lw||1.4)*1.35,(lw||1.4)*.78,i%2?.55:-.55,0,TAU);c.stroke();}c.restore();}
function dxSplatter(c,x,y,r,col){c.fillStyle=col||'rgba(150,25,25,.8)';for(let i=0;i<5;i++){const a=i*1.9,b=r*(.35+i*.13);c.beginPath();c.arc(x+Math.cos(a)*b,y+Math.sin(a*1.3)*b*.8,Math.max(.4,r*(.25-i*.035)),0,TAU);c.fill();}}
function dxSkull(c,x,y,r,col){cir(c,x,y,r,col||'#d9d2bd','rgba(10,10,14,.7)',.7);cir(c,x-r*.35,y-r*.1,r*.23,'#131019');cir(c,x+r*.35,y-r*.1,r*.23,'#131019');poly(c,[[x-r*.45,y+r*.35],[x+r*.45,y+r*.35],[x+r*.28,y+r*.78],[x-r*.28,y+r*.78]],shade(col||'#d9d2bd',.85));ln(c,x,y+r*.3,x,y+r*.7,'rgba(15,12,18,.75)',.6);}
function dxBossArms(c,e,R,cy,dir,perp,col,lw){c.save();c.strokeStyle=col||e.skin;c.lineWidth=lw||6*R;c.lineCap='round';const hands=[];for(const side of[-1,1]){const ax=Math.cos(perp)*side*e.r*.6,ay=cy+Math.sin(perp)*side*e.r*.6,ex=ax+Math.cos(dir)*e.r*.8,ey=ay+Math.sin(dir)*e.r*.8;c.beginPath();c.moveTo(ax,ay);c.lineTo(ex,ey);c.stroke();hands.push([ex,ey,side]);}c.lineCap='butt';c.restore();return hands;}
function drawStatusAuras(e,R,cy){const ph=wTime*7+(e.ph||0),aw=e.isBoss?e.r*.95:9*R,ah=e.isBoss?e.r*1.2:13*R;
 if(e.burn>0){ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.3+.2*Math.sin(ph*2);ctx.fillStyle='#ff6a2a';ctx.beginPath();ctx.ellipse(0,cy,aw,ah,0,0,TAU);ctx.fill();ctx.globalAlpha=.8;ctx.strokeStyle='#ffd23f';ctx.lineWidth=Math.max(1,R*.8);for(let i=0;i<5;i++){const a=ph+i*TAU/5,x=Math.cos(a)*aw*.65,y=cy+Math.sin(a)*ah*.55;ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+Math.sin(ph+i)*R,y-ah*.3,x+Math.cos(a)*R,y-ah*.62);ctx.stroke();}ctx.restore();}
 if(e.freeze>0){ctx.save();ctx.globalAlpha=.45;ctx.fillStyle='#9be7ff';ctx.beginPath();ctx.ellipse(0,cy,aw*1.05,ah,0,0,TAU);ctx.fill();ctx.strokeStyle='#dff3ff';ctx.lineWidth=1.2;for(let i=0;i<3;i++){const a=ph*.4+i*2.1,cx2=Math.cos(a)*aw*.65,y2=cy+Math.sin(a)*ah*.52;ctx.beginPath();ctx.moveTo(cx2-R*.9,y2);ctx.lineTo(cx2+R*.9,y2);ctx.moveTo(cx2,y2-R*.9);ctx.lineTo(cx2,y2+R*.9);ctx.stroke();}ctx.restore();}
 if(e.shock>0){ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.7+.25*Math.sin(ph*3);ctx.strokeStyle='#7fe3ff';ctx.lineWidth=Math.max(1.2,R*.16);for(let i=0;i<4;i++){const a=ph*1.3+i*TAU/4,x=Math.cos(a)*aw*.8,y=cy+Math.sin(a)*ah*.7,x2=Math.cos(a+.7)*aw*.8,y2=cy+Math.sin(a+.7)*ah*.7;ctx.beginPath();ctx.moveTo(x,y);for(let j=1;j<=3;j++){const t=j/3;ctx.lineTo(lerp(x,x2,t)+Math.sin(ph*5+i*j)*R*.3,lerp(y,y2,t)+Math.cos(ph*4+i*j)*R*.3);}ctx.stroke();}ctx.globalAlpha=.5;ctx.strokeStyle='#ffffff';ctx.lineWidth=.9;ctx.beginPath();ctx.ellipse(0,cy,aw*1.1+Math.sin(ph*2)*R*.2,ah*1.05,0,0,TAU);ctx.stroke();ctx.restore();}
 if(e.acidT>0){ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.25+.15*Math.sin(ph*1.7);ctx.fillStyle='#a8d84f';ctx.beginPath();ctx.ellipse(0,cy,aw*.9,ah*.9,0,0,TAU);ctx.fill();ctx.globalAlpha=.8;ctx.fillStyle='#d6ff6b';for(let i=0;i<6;i++){const a=ph+i*TAU/6,x=Math.cos(a)*aw*.75,y=cy+Math.sin(a)*ah*.6-Math.abs(Math.sin(ph*2+i))*ah*.35;ctx.beginPath();ctx.arc(x,y,Math.max(.8,R*(.1+(i%3)*.04)),0,TAU);ctx.fill();}ctx.restore();}
 if(e.bleed>0){ctx.save();ctx.fillStyle='rgba(162,36,40,.85)';for(let i=0;i<4;i++){const a=ph*.6+i*TAU/4,x=Math.cos(a)*aw*.45,y=cy+ah*.45+((ph*14+i*11)%ah*.5);ctx.beginPath();ctx.ellipse(x,y,Math.max(.8,R*.13),Math.max(1.2,R*.24),0,0,TAU);ctx.fill();}ctx.restore();}
 if(e.stun>0&&!(e.freeze>0)){ctx.save();ctx.globalCompositeOperation='lighter';ctx.fillStyle='#ffd23f';for(let i=0;i<3;i++){const a=ph+i*TAU/3,x=Math.cos(a)*R*1.6,y=cy-ah-R*2.2+Math.sin(a)*R*.6;ctx.beginPath();ctx.arc(x,y,R*.38,0,TAU);ctx.fill();}ctx.restore();}}
// SEC: необязательный параметр c — рисование в локальный контекст (для bestiary), глобал ctx восстанавливается гарантированно
const enemySprCache=new Map();
const ENEMY_CACHE_TYPES=new Set(['walker','runner','brute','bloater','spitter','cryo','thrower']);
const ENEMY_CACHE_SIZE=72,ENEMY_CACHE_HALF=36;
function enemyHasFx(e){return e.elite||e.inWater||e.wind>0||e.chg>0||e.latched||e.heldZombie||e.ovenTimer>0||e.spawnT>0||e.lunge>0||e.tz>0||e.flash>0||e.burn>0||e.freeze>0||e.acidT>0||e.bleed>0||e.shock>0||e.stun>0;}
function enemyCacheOK(e){return !!e&&!e.isBoss&&!e.arm&&ENEMY_CACHE_TYPES.has(e.type)&&!enemyHasFx(e);}
function enemyBake(e,key,db,sb,hb){let s=enemySprCache.get(key);if(s)return s;const S=ENEMY_CACHE_SIZE,H=ENEMY_CACHE_HALF,cv=document.createElement('canvas');cv.width=S;cv.height=S;const g=cv.getContext('2d'),hurt=hb===2?.8:hb===1?.5:0,fake={type:e.type,r:12,maxhp:100,hp:100*(1-hurt),step:sb*(TAU/4),ph:0,x:H,y:H,_dirOverride:db*(TAU/4),elite:false,inWater:false,wind:0,chg:0,lunge:0,spawnT:0,flash:0,tz:0,ovenTimer:0,latched:false,heldZombie:null,isBoss:false,hpShow:0,burn:0,freeze:0,acidT:0,bleed:0,shock:0,stun:0};const pc=ctx,pt=wTime;try{ctx=g;wTime=.7;drawEnemy(fake);}finally{ctx=pc;wTime=pt;}s={cv};if(enemySprCache.size>380)enemySprCache.clear();enemySprCache.set(key,s);return s;}
function drawEnemySmart(e){if(!enemyCacheOK(e)||typeof player==='undefined'||!player){drawEnemy(e);return;}const a=Math.atan2(player.y-e.y,player.x-e.x),db=Math.round((((a%TAU)+TAU)%TAU)/(TAU/4))%4,sb=Math.round((((e.step%TAU)+TAU)%TAU)/(TAU/4))%4,hurt=1-e.hp/Math.max(1,e.maxhp),hb=hurt>.65?2:hurt>.4?1:0,key=e.type+'|'+db+'|'+sb+'|'+hb,s=enemyBake(e,key,db,sb,hb),sc=e.r/12,H=ENEMY_CACHE_HALF,S=ENEMY_CACHE_SIZE;ctx.save();ctx.translate(e.x,e.y);ctx.drawImage(s.cv,-H*sc,-H*sc,S*sc,S*sc);if(e.hpShow>0&&e.hp<e.maxhp){const w=e.r*2.3,pct=clamp(e.hp/e.maxhp,0,1);ctx.fillStyle='rgba(6,12,7,.75)';ctx.fillRect(-w/2,-e.r-16,w,4);ctx.fillStyle=e.elite?'#ffd23f':pct>.5?'#46e08a':pct>.25?'#ffb020':'#ff4757';ctx.fillRect(-w/2,-e.r-16,w*pct,4);}ctx.restore();}
function drawEnemy(e,c){if(c&&c!==ctx){const _prev=ctx;ctx=c;try{return drawEnemy(e);}finally{ctx=_prev;}}const t=ET[e.type],R=e.r/12,bob=Math.sin(e.step)*1.5*R,wy=e.inWater?3*R:0,dir=e._dirOverride!==undefined?e._dirOverride:Math.atan2(player.y-e.y,player.x-e.x),hurt=1-e.hp/e.maxhp,cy=bob+wy,flyZ=e.tz||0;
ctx.save();ctx.translate(e.x,e.y);
if(e.spawnT>0){const p=1-e.spawnT/.55;ctx.globalAlpha=p;ctx.scale(.4+.6*p,.4+.6*p);}
if(e.lunge>0){const s=1+Math.sin(e.lunge/.18*Math.PI)*.12;ctx.scale(s,s);}
if(e.elite){ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.3+.15*Math.sin(wTime*5+e.ph);ctx.fillStyle='#ffd23f';
ctx.beginPath();ctx.ellipse(0,-4*R,13*R,17*R,0,0,TAU);ctx.fill();ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';}
ovenAura(e,e.r*1.05,-4*R);
if(e.type==='hound'){
const hd=e.latched&&player?player.dir:dir;
if(!e.inWater){ctx.fillStyle='rgba(15,30,12,.5)';ctx.beginPath();ctx.ellipse(0,10*R,11*R,4.5*R,0,0,TAU);ctx.fill();}
if(flyZ){ctx.translate(0,-flyZ);ctx.rotate(Math.sin(wTime*9+e.ph)*.14);}
ctx.save();ctx.rotate(hd);ctx.translate(0,wy);
const hf=1*R,bx=hf-8*R,so=Math.sin(e.step*2.3+e.ph)*3*R,tail=Math.sin(wTime*13+e.ph)*4*R;
ctx.strokeStyle=shade(t.pants,.62);ctx.lineWidth=3.6*R;ctx.lineCap='round';
ctx.beginPath();ctx.moveTo(bx-8*R,0);ctx.quadraticCurveTo(bx-14*R,tail*.5,bx-17*R,tail);ctx.stroke();
ctx.strokeStyle=t.pants;ctx.lineWidth=2.2*R;
ctx.beginPath();ctx.moveTo(bx-9*R,-1.4*R);ctx.quadraticCurveTo(bx-14*R,tail*.5-1.5*R,bx-16*R,tail-1.3*R);ctx.stroke();
for(const lx of[bx+5*R,bx-5*R])for(const side of[-3*R,3*R]){ctx.beginPath();ctx.moveTo(lx,side);ctx.lineTo(lx+so*(lx>bx?-1:1),side+Math.sign(side)*3*R-so*.3);ctx.stroke();}
ctx.lineCap='butt';
ctx.fillStyle=t.skin;ctx.beginPath();ctx.ellipse(bx,0,10*R,5.4*R,0,0,TAU);ctx.fill();
ctx.strokeStyle=shade(t.skin,.5);ctx.lineWidth=1.3*R;ctx.stroke();
ctx.strokeStyle='rgba(232,226,204,.7)';ctx.lineWidth=.8*R;
for(let i=-1;i<=1;i++){ctx.beginPath();ctx.moveTo(bx-2*R+i*2.3*R,-2.4*R);ctx.quadraticCurveTo(bx+1*R+i*2.3*R,0,bx-1*R+i*2.3*R,2.4*R);ctx.stroke();}
ctx.fillStyle=t.shirt;ctx.beginPath();ctx.ellipse(bx+2*R,-1*R,5*R,3.6*R,0,0,TAU);ctx.fill();
ctx.fillStyle=shade(t.skin,.9);ctx.beginPath();ctx.ellipse(hf,0,5*R,4*R,0,0,TAU);ctx.fill();
ctx.fillStyle=t.pants;ctx.beginPath();ctx.ellipse(hf+4*R,1*R,3.2*R,2*R,0,0,TAU);ctx.fill();
ctx.fillStyle='#f3eedc';for(let i=-1;i<=1;i++){poly(ctx,[[hf+4*R+i*1.4*R,0],[hf+5*R+i*1.4*R,1.6*R],[hf+3*R+i*1.4*R,1.4*R]],'#f3eedc');}
ctx.fillStyle=shade(t.skin,.7);
ctx.beginPath();ctx.moveTo(hf-1*R,-3*R);ctx.lineTo(hf-3*R,-8*R);ctx.lineTo(hf+1*R,-4*R);ctx.closePath();
ctx.moveTo(hf-1*R,3*R);ctx.lineTo(hf-3*R,8*R);ctx.lineTo(hf+1*R,4*R);ctx.closePath();ctx.fill();
ctx.strokeStyle='#c8a646';ctx.lineWidth=2*R;ctx.beginPath();ctx.ellipse(bx+5*R,0,1.6*R,4.8*R,0,0,TAU);ctx.stroke();
for(let i=-1;i<=1;i++)dxSpike(ctx,bx+4*R+i*2*R,-3.5*R,2.4*R,.8*R,'#e0bf55');
ctx.globalCompositeOperation='lighter';ctx.fillStyle=e.wind>0||e.chg>0?'#ffd23f':'#ff5040';
ctx.beginPath();ctx.arc(hf+3*R,-2*R,1.5*R,0,TAU);ctx.arc(hf+3*R,2*R,1.5*R,0,TAU);ctx.fill();ctx.globalCompositeOperation='source-over';
if(e.arm==='bomb'){const ax=bx-1*R,ay=-6*R;
ctx.fillStyle='#8e1b16';rr(ctx,ax-3.5*R,ay-4*R,7*R,8*R,1.2*R);ctx.fill();
ctx.strokeStyle='#ff6a3c';ctx.lineWidth=1.1*R;ctx.stroke();
ctx.fillStyle='#3d4650';ctx.fillRect(ax-3.5*R,ay-1.2*R,7*R,1.2*R);
for(let i=-1;i<=1;i++){ctx.fillStyle='#b81c14';ctx.fillRect(ax-2.6*R+i*2*R,ay-3*R,1.4*R,5*R);}
const bl=.35+.65*Math.abs(Math.sin(wTime*15+e.ph));dxGlow(ctx,ax+2.8*R,ay-4*R,2*R,'#ff3b30',bl);
ctx.strokeStyle='rgba(216,199,160,.8)';ctx.lineWidth=.7*R;ctx.beginPath();ctx.moveTo(ax+2.8*R,ay-4*R);ctx.quadraticCurveTo(ax+5*R,ay-8*R,ax+3*R,ay-10*R);ctx.stroke();}
ctx.restore();
if(hurt>.55){ctx.fillStyle='rgba(140,25,28,.55)';ctx.beginPath();ctx.arc(-3*R,bob+wy-2*R,2.2*R,0,TAU);ctx.fill();}
if(e.latched){ctx.fillStyle='rgba(162,36,40,.8)';for(let i=0;i<3;i++){ctx.beginPath();ctx.arc((e.latchSide||1)*(i+1)*1.6*R,bob+wy+3*R+i*2*R,(1.1-i*.2)*R,0,TAU);ctx.fill();}}
drawStatusAuras(e,R,bob+wy-3*R);
if(e.flash>0){ctx.globalAlpha=Math.min(1,e.flash*8);ctx.fillStyle='#fff';ctx.beginPath();ctx.ellipse(0,bob+wy-3*R,11*R,8*R,0,0,TAU);ctx.fill();ctx.globalAlpha=1;}
if(e.inWater){ctx.strokeStyle='rgba(174,214,241,.7)';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(0,wy+5*R,10*R,0,Math.PI);ctx.stroke();}
if(e.hpShow>0&&e.hp<e.maxhp){const w=e.r*2.3,pct=clamp(e.hp/e.maxhp,0,1);
ctx.fillStyle='rgba(6,12,7,.75)';ctx.fillRect(-w/2,-e.r-16,w,4);
ctx.fillStyle=e.elite?'#ffd23f':pct>.5?'#46e08a':pct>.25?'#ffb020':'#ff4757';ctx.fillRect(-w/2,-e.r-16,w*pct,4);}
ctx.restore();return;}
if(!e.inWater){ctx.fillStyle='rgba(15,30,12,.5)';ctx.beginPath();ctx.ellipse(0,10*R,10*R,4.5*R,0,0,TAU);ctx.fill();}
if(flyZ){ctx.translate(0,-flyZ);ctx.rotate(Math.sin(wTime*9+e.ph)*.14);}
if(!e.inWater){const so=Math.sin(e.step)*3.2*R;ctx.fillStyle=t.pants;ctx.fillRect(-5.4*R,6*R+bob,4.2*R,8*R+so);ctx.fillRect(1.2*R,6*R+bob,4.2*R,8*R-so);
ctx.fillStyle='#22282c';ctx.fillRect(-5.8*R,12*R+bob+so,5*R,3*R);ctx.fillRect(.8*R,12*R+bob-so,5*R,3*R);}
if(e.type==='bloater'){
const pu=1+Math.sin(wTime*5+e.ph)*.06;
ctx.fillStyle=t.skin;ctx.beginPath();ctx.ellipse(0,cy,10.5*R*pu,10.5*R*pu,0,0,TAU);ctx.fill();
ctx.strokeStyle=shade(t.skin,.5);ctx.lineWidth=1.4;ctx.stroke();
dxGlow(ctx,0,cy,7.5*R,'#8dff4c',.12+.08*Math.sin(wTime*4+e.ph));
for(let i=0;i<7;i++){const a=e.ph+i*.9,br=(1.7+.5*Math.sin(wTime*5+i))*R,bx=Math.cos(a)*6.2*R,by=cy+Math.sin(a)*5.8*R;
cir(ctx,bx,by,br,'rgba(190,255,118,'+(.16+.16*Math.sin(wTime*4+i))+')','rgba(100,175,70,.55)',.8);dxGlow(ctx,bx,by,br*.7,'#b9ff6a',.22);}
ctx.strokeStyle='rgba(128,255,70,.65)';ctx.lineWidth=.9;
for(let i=0;i<3;i++){const a=e.ph+i*2.2,x0=Math.cos(a)*7*R,y0=cy+Math.sin(a)*6*R;ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x0+Math.cos(a+.6)*2*R,y0+Math.sin(a+.6)*2*R);ctx.lineTo(x0+Math.cos(a+1.1)*3*R,y0+Math.sin(a+1.1)*3*R);ctx.stroke();}}
else if(e.type==='brute'){
ctx.fillStyle=t.shirt;ctx.beginPath();ctx.ellipse(0,cy,9.2*R,10.2*R,0,0,TAU);ctx.fill();
ctx.strokeStyle=shade(t.shirt,.46);ctx.lineWidth=1.8;ctx.stroke();
for(const s of[-1,1]){poly(ctx,[[s*5*R,cy-7*R],[s*11*R,cy-6*R],[s*12*R,cy-1*R],[s*6*R,cy-2*R]],'#69737c','#2a3238',1.4);dxBolt(ctx,s*8*R,cy-4*R,.9*R,'#b6c0c8');dxBolt(ctx,s*10*R,cy-2*R,.8*R,'#8d98a2');}
ctx.strokeStyle='rgba(230,220,200,.75)';ctx.lineWidth=1*R;
for(let i=0;i<3;i++)ln(ctx,-4*R+i*1.3*R,cy-4*R+i*2*R,2*R+i*1.3*R,cy+2*R+i*2*R,'rgba(230,220,200,.75)',1*R);
if(e.arm==='riot'){poly(ctx,[[-6.5*R,cy-6*R],[6.5*R,cy-6*R],[5.5*R,cy+5*R],[0,cy+8*R],[-5.5*R,cy+5*R]],'#69737c','#2a3238',1.6);
for(const p of[[-4,-3],[4,-3],[-3,3],[3,3]])dxBolt(ctx,p[0]*R,cy+p[1]*R,1*R,'#b6c0c8');
ln(ctx,0,cy-5*R,0,cy+6*R,'#8d98a2',1*R);
ctx.globalCompositeOperation='lighter';dxGlow(ctx,0,cy+1*R,4*R,'#ffd23f',.18);ctx.globalCompositeOperation='source-over';}
dxSplatter(ctx,-1*R,cy+2*R,2*R);}
else if(e.type==='thrower'){
ctx.fillStyle=t.shirt;ctx.beginPath();ctx.ellipse(0,cy,10.5*R,11*R,0,0,TAU);ctx.fill();
ctx.strokeStyle=shade(t.shirt,.4);ctx.lineWidth=1.8;ctx.stroke();
for(const s of[-1,1]){poly(ctx,[[s*4*R,cy-9*R],[s*10*R,cy-11*R],[s*11*R,cy-5*R],[s*5*R,cy-6*R]],'#6b5236','#2c2118',1.2);dxBolt(ctx,s*8*R,cy-8*R,1*R,'#c7a86f');}
ctx.strokeStyle='rgba(232,220,190,.7)';ctx.lineWidth=1.1*R;
for(let i=0;i<2;i++)ln(ctx,-6*R+i*3*R,cy-5*R+i*2*R,6*R+i*2*R,cy+3*R+i*2*R,'rgba(232,220,190,.65)',1.1*R);
ctx.fillStyle=shade(t.skin,.82);for(const s of[-1,1]){ctx.beginPath();ctx.ellipse(s*7.5*R,cy-6*R,2.8*R,3.4*R,s*.3,0,TAU);ctx.fill();}}
else if(e.type==='runner'){
ctx.fillStyle=t.shirt;ctx.beginPath();ctx.ellipse(0,cy,6.2*R,8.8*R,0,0,TAU);ctx.fill();
ctx.save();ctx.beginPath();ctx.ellipse(0,cy,6.2*R,8.8*R,0,0,TAU);ctx.clip();
for(let i=-3;i<=3;i++)ln(ctx,-7*R,cy+i*2.6*R,7*R,cy+i*2.6*R+1.2*R,'rgba(236,240,225,.5)',1.4*R);
ctx.restore();ctx.strokeStyle=shade(t.shirt,.42);ctx.lineWidth=1.3;ctx.stroke();
poly(ctx,[[-6*R,cy+6*R],[-3*R,cy+9*R],[-1*R,cy+5*R]],shade(t.shirt,.8));
poly(ctx,[[3*R,cy+6*R],[5*R,cy+10*R],[6*R,cy+6*R]],shade(t.shirt,.8));
ctx.strokeStyle='rgba(215,205,185,.6)';ctx.lineWidth=.7*R;
for(let i=0;i<3;i++){ln(ctx,-3*R+i*2*R,cy-5*R,-1*R+i*2*R,cy+4*R,'rgba(215,205,185,.55)',.7*R);}}
else if(e.type==='spitter'){
for(let i=0;i<3;i++)dxSpike(ctx,(-4+i*4)*R,cy-5*R,(5+Math.abs(i-1)*1.6)*R,1.6*R,'#6d9b3d');
ctx.fillStyle=t.shirt;ctx.beginPath();ctx.ellipse(0,cy,7.2*R,8.8*R,0,0,TAU);ctx.fill();
ctx.strokeStyle=shade(t.shirt,.45);ctx.lineWidth=1.4;ctx.stroke();
const g=e.wind>0?.6+.4*Math.sin(wTime*25):.35;
ctx.fillStyle='rgba(164,255,79,'+g+')';ctx.beginPath();ctx.ellipse(0,cy+3*R,4.8*R,5.2*R,0,0,TAU);ctx.fill();
ctx.strokeStyle='rgba(86,160,45,.85)';ctx.lineWidth=.8*R;
for(let i=0;i<6;i++){const a=e.ph+i*1.05;ln(ctx,Math.cos(a)*1.5*R,cy+3*R+Math.sin(a)*1.5*R,Math.cos(a)*4.6*R,cy+3*R+Math.sin(a)*5*R,'rgba(86,160,45,.85)',.8*R);}
dxGlow(ctx,0,cy+3*R,5.2*R,'#a8ff4f',e.wind>0?.5:.25);}
else if(e.type==='cryo'){
ctx.fillStyle=t.shirt;ctx.beginPath();ctx.ellipse(0,cy,7.8*R,9*R,0,0,TAU);ctx.fill();
ctx.strokeStyle=shade(t.shirt,.42);ctx.lineWidth=1.4;ctx.stroke();
for(let i=-2;i<=2;i++)dxCrystal(ctx,i*3.4*R,cy-5*R,(5+Math.abs(i)*1.6)*R,1.5*R,'#a9e9ff');
ctx.strokeStyle='rgba(219,247,255,.85)';ctx.lineWidth=.8;
for(let i=0;i<5;i++){const a=e.ph+i*1.3,x0=Math.cos(a)*5*R,y0=cy+Math.sin(a)*6*R;ctx.beginPath();ctx.moveTo(x0-1.6*R,y0);ctx.lineTo(x0+1.6*R,y0);ctx.moveTo(x0,y0-1.6*R);ctx.lineTo(x0,y0+1.6*R);ctx.stroke();}
ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.35+.2*Math.sin(wTime*4+e.ph);ctx.fillStyle='rgba(127,227,255,.6)';ctx.beginPath();ctx.ellipse(0,cy,8.4*R,9.6*R,0,0,TAU);ctx.fill();ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';}
else if(e.type==='bomber'){
ctx.fillStyle=t.shirt;ctx.beginPath();ctx.ellipse(0,cy,7.8*R,9*R,0,0,TAU);ctx.fill();
ctx.strokeStyle=shade(t.shirt,.45);ctx.lineWidth=1.4;ctx.stroke();
ctx.strokeStyle='#5a3d2c';ctx.lineWidth=2.2*R;
ln(ctx,-6*R,cy-6*R,6*R,cy+5*R,'#5a3d2c',2.2*R);ln(ctx,6*R,cy-6*R,-6*R,cy+5*R,'#5a3d2c',2.2*R);
for(const s of[-1,1])dxBolt(ctx,s*5*R,cy-2*R,.9*R,'#b6a07a');}
else{
ctx.fillStyle=t.shirt;ctx.beginPath();ctx.ellipse(0,cy,7.6*R,9*R,0,0,TAU);ctx.fill();
ctx.strokeStyle=shade(t.shirt,.42);ctx.lineWidth=1.5;ctx.stroke();
for(const p of[[-4,-3,2.6,2.2],[3,1,2.8,2.4],[-1,5,2.2,1.8]])poly(ctx,[[(p[0]-p[2])*R,cy+(p[1]-p[3])*R],[(p[0]+p[2])*R,cy+(p[1]-p[3]+.4)*R],[(p[0]+p[2]-.3)*R,cy+(p[1]+p[3])*R],[(p[0]-p[2]+.3)*R,cy+(p[1]+p[3]-.4)*R]],shade(t.shirt,.72),'rgba(12,16,12,.7)',.8);
poly(ctx,[[-7*R,cy+5*R],[-3*R,cy+8*R],[-1*R,cy+4*R]],shade(t.shirt,.8));
poly(ctx,[[2*R,cy+5*R],[4*R,cy+9*R],[6*R,cy+5*R]],shade(t.shirt,.8));
if(hurt>.4){ctx.fillStyle='rgba(120,20,20,.7)';ctx.beginPath();ctx.ellipse(-1*R,cy+1*R,3.2*R,3.6*R,0,0,TAU);ctx.fill();
ctx.strokeStyle='rgba(235,230,210,.85)';ctx.lineWidth=1*R;
for(let i=0;i<3;i++)ln(ctx,-3.5*R,cy+(-1+i*2)*R,1.5*R,cy+(-1+i*2)*R,'rgba(235,230,210,.85)',1*R);}}
if(hurt>.65){ctx.fillStyle='rgba(140,25,28,.55)';ctx.beginPath();ctx.arc(3*R,bob+wy-2*R,2.4*R,0,TAU);ctx.fill();}
ctx.strokeStyle=t.skin;ctx.lineWidth=(e.type==='brute'?4.4:e.type==='runner'?2.4:e.type==='thrower'?3.8:3.2)*R;ctx.lineCap='round';
const perp=dir+Math.PI/2,reach=(e.type==='runner'?13:e.type==='thrower'?16:11)+(e.arm==='pipe'?10/R:0),hands=[];
for(const side of[-4.5,4.5]){const ax=Math.cos(perp)*side*R,ay=cy+Math.sin(perp)*side*R,wig=Math.sin(e.step*1.3+side)*1.2*R,hx=ax+Math.cos(dir)*reach*R,hy=ay+Math.sin(dir)*reach*R+wig;
ctx.beginPath();ctx.moveTo(ax,ay);ctx.lineTo(hx,hy);ctx.stroke();hands.push([hx,hy]);}
ctx.lineCap='butt';
if(e.arm==='pipe'){ctx.save();ctx.translate(Math.cos(dir)*9*R,cy+Math.sin(dir)*5*R);ctx.rotate(dir);
ctx.strokeStyle='#503b2d';ctx.lineWidth=4.6*R;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(-4*R,0);ctx.lineTo(6*R,0);ctx.lineTo(12*R,1.7*R);ctx.lineTo(15*R,.8*R);ctx.stroke();
ctx.strokeStyle='#a76a3e';ctx.lineWidth=2.4*R;ctx.beginPath();ctx.moveTo(-3*R,-.4*R);ctx.lineTo(6*R,-.4*R);ctx.lineTo(11.5*R,1.2*R);ctx.stroke();
ctx.strokeStyle='#7e3c2c';ctx.lineWidth=.8*R;for(let i=0;i<3;i++)ln(ctx,i*3*R,-1.4*R,i*3*R+1*R,1.4*R,'#7e3c2c',.8*R);
ctx.strokeStyle='#c8332a';ctx.lineWidth=1.4*R;ctx.beginPath();ctx.arc(15*R,.8*R,2.6*R,0,TAU);ctx.stroke();
for(let i=0;i<4;i++){const a=i*TAU/4;ln(ctx,15*R,.8*R,15*R+Math.cos(a)*2.6*R,.8*R+Math.sin(a)*2.6*R,'#c8332a',.9*R);}
dxSplatter(ctx,3*R,1.4*R,1.6*R);ctx.lineCap='butt';ctx.restore();}
if(e.arm==='gun'){ctx.save();ctx.translate(Math.cos(dir)*10*R,cy+Math.sin(dir)*5*R);ctx.rotate(dir);
ctx.fillStyle='#414950';rr(ctx,-1*R,-2.3*R,13*R,4.6*R,.8*R);ctx.fill();ctx.strokeStyle='#20262b';ctx.lineWidth=.9;ctx.stroke();
ctx.fillStyle='#69737d';ctx.fillRect(8*R,-1.3*R,7*R,2.6*R);
poly(ctx,[[1*R,2.2*R],[4*R,2.2*R],[2.6*R,7*R],[-.6*R,6*R]],'#5a3927','#2a1b14',.8);
ctx.strokeStyle='#20262b';ctx.lineWidth=.8;ctx.beginPath();ctx.arc(4*R,2.6*R,1.6*R,Math.PI,0);ctx.stroke();
ctx.fillStyle=e.wind>0?'#ffd23f':'#8b959e';ctx.fillRect(2*R,-3.2*R,1.6*R,1*R);
if(e.wind>0){dxGlow(ctx,2.8*R,-3.2*R,3*R,'#ffd23f',.85);ln(ctx,2.8*R,-3.2*R,16*R,-3.2*R,'rgba(255,210,63,.7)',1);}
ctx.restore();}
if(e.arm==='shard'){ctx.save();ctx.translate(Math.cos(dir)*11*R,cy+Math.sin(dir)*5*R);ctx.rotate(dir);
ctx.strokeStyle='#8fd8ef';ctx.lineWidth=2.2*R;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(-3*R,0);ctx.lineTo(16*R,-5*R);ctx.stroke();ctx.lineCap='butt';
dxCrystal(ctx,16*R,-5*R,5.5*R,1.8*R,'#dff8ff');
ctx.globalCompositeOperation='lighter';dxGlow(ctx,16*R,-5*R,4*R,'#9be7ff',e.wind>0?.85:.45);ctx.globalCompositeOperation='source-over';
ctx.restore();}
if(e.type==='bomber'){ctx.save();ctx.translate(Math.cos(dir)*10*R,cy+Math.sin(dir)*7*R+4*R);ctx.rotate(dir);
ctx.fillStyle='#9e1c14';rr(ctx,-5.5*R,-7*R,11*R,14*R,2*R);ctx.fill();
ctx.strokeStyle='#ff6a3c';ctx.lineWidth=1.3*R;ctx.stroke();
ctx.fillStyle='#3d4650';ctx.fillRect(-5.5*R,-4.4*R,11*R,1.5*R);ctx.fillRect(-5.5*R,3*R,11*R,1.5*R);
poly(ctx,[[0,-2.6*R],[3*R,2*R],[-3*R,2*R]],'#ffc43d','#2a1c10',.8);
ctx.fillStyle='#24170d';ctx.fillRect(-.5*R,-.8*R,1*R,2*R);cir(ctx,0,1.7*R,.55*R,'#24170d');
ctx.strokeStyle='#d8c7a0';ctx.lineWidth=.9*R;ctx.beginPath();ctx.moveTo(2*R,-7*R);ctx.quadraticCurveTo(5*R,-11*R,3*R,-13*R);ctx.stroke();
const fl=.45+.55*Math.abs(Math.sin(wTime*18+e.ph));dxGlow(ctx,3*R,-13*R,(2.2+fl)*R,'#ffd23f',fl);
for(let i=0;i<4;i++){const a=wTime*9+i*TAU/4;dxGlow(ctx,3*R+Math.cos(a)*3*R,-13*R+Math.sin(a)*3*R,.6*R,'#ff8a3c',.8);}
ctx.restore();}
if(e.type==='walker')for(const h of hands){cir(ctx,h[0],h[1],2.2*R,'rgba(150,25,25,.85)');dxSplatter(ctx,h[0],h[1],1.4*R);}
if(e.type==='runner'){ctx.strokeStyle='#ded8c4';ctx.lineWidth=.8*R;for(const h of hands)for(let k=-1;k<=1;k++)ln(ctx,h[0],h[1],h[0]+Math.cos(dir)*3.4*R+Math.cos(perp)*k*1.4*R,h[1]+Math.sin(dir)*3.4*R+Math.sin(perp)*k*1.4*R,'#ded8c4',.8*R);}
if(e.type==='brute')for(const h of hands)dxChain(ctx,h[0]-2*R,h[1]-2*R,h[0]+2*R,h[1]+2*R,'#9aa3ab',1.8);
if(e.type==='brute'&&e.arm==='riot'){ctx.save();ctx.translate(Math.cos(dir)*13*R,cy+Math.sin(dir)*7*R+3*R);ctx.rotate(dir);
ctx.fillStyle='#9aa3ab';rr(ctx,-3*R,-3.4*R,19*R,6.8*R,1.6*R);ctx.fill();ctx.strokeStyle='#5a636b';ctx.lineWidth=1;ctx.stroke();
for(let i=0;i<3;i++){ctx.strokeStyle='#d7dde0';ctx.lineWidth=.9*R;ctx.beginPath();ctx.moveTo(17*R,-2.2*R+i*2.2*R);ctx.lineTo(22*R,-3.4*R+i*2.8*R);ctx.stroke();}
ctx.fillStyle='#6f7a83';ctx.fillRect(-5*R,-1.4*R,3*R,2.8*R);ctx.restore();}
if(e.type==='thrower'){const holding=(e.wind>0&&e.heldZombie&&!e.heldZombie.dead)||e.arm==='holding';
ctx.strokeStyle=t.skin;ctx.lineWidth=3.6*R;ctx.lineCap='round';
if(holding){for(const s of[-1,1]){ctx.beginPath();ctx.moveTo(s*7.5*R,cy-6*R);ctx.lineTo(s*4*R,cy-19*R);ctx.lineTo(s*1*R,cy-23*R);ctx.stroke();cir(ctx,s*1*R,cy-23*R,2.2*R,t.skin);}
ctx.save();ctx.translate(0,cy-25*R);ctx.rotate(Math.sin(wTime*7+e.ph)*.12);
const zt=ET.walker;ctx.fillStyle=zt.shirt;ctx.beginPath();ctx.ellipse(0,0,6*R,7*R,0,0,TAU);ctx.fill();
ctx.fillStyle=zt.skin;cir(ctx,0,-8*R,4.4*R,zt.skin);
ctx.fillStyle='#2a1414';ctx.beginPath();ctx.ellipse(0,-8.5*R,3.4*R,1.6*R,0,0,TAU);ctx.fill();
ctx.globalCompositeOperation='lighter';cir(ctx,-1.6*R,-9*R,.8*R,'#ff5040');cir(ctx,1.6*R,-9*R,.8*R,'#ff5040');ctx.globalCompositeOperation='source-over';
ctx.restore();}
else for(const s of[-1,1]){ctx.beginPath();ctx.moveTo(s*7.5*R,cy-6*R);ctx.lineTo(s*5*R,cy+2*R);ctx.stroke();}
ctx.lineCap='butt';}
ctx.fillStyle=t.skin;ctx.beginPath();ctx.arc(0,cy-11.5*R,6.2*R,0,TAU);ctx.fill();
ctx.strokeStyle=shade(t.skin,.5);ctx.lineWidth=1;ctx.stroke();
ctx.fillStyle=shade(t.skin,.72);ctx.beginPath();ctx.arc(-2.4*R,cy-13.5*R,2.2*R,0,TAU);ctx.fill();
if(e.type==='walker'){ctx.strokeStyle=shade(t.skin,.4);ctx.lineWidth=1.1*R;for(let i=-2;i<=2;i++){const hx=i*2.1*R;ctx.beginPath();ctx.moveTo(hx,cy-16.8*R);ctx.quadraticCurveTo(hx+Math.sin(wTime*2+i)*R,cy-14*R,hx+(i%2?1.2:-1.2)*R,cy-11*R);ctx.stroke();}}
if(e.type==='runner'){ctx.strokeStyle='#c8453a';ctx.lineWidth=2*R;ctx.beginPath();ctx.arc(0,cy-12.6*R,5.4*R,Math.PI*1.08,Math.PI*1.92);ctx.stroke();
poly(ctx,[[-4*R,cy-15*R],[-8*R,cy-16.5*R],[-7*R,cy-13.5*R]],'#c8453a');}
if(e.type==='cryo')for(let i=-1;i<=1;i++)dxCrystal(ctx,i*2.6*R,cy-16.4*R,(3.6+Math.abs(i)*1.2)*R,1.1*R,'#d9f6ff');
if(e.type==='bomber')dxSplatter(ctx,2*R,cy-12.5*R,1.6*R,'rgba(40,34,30,.75)');
if(e.type==='brute'){ctx.fillStyle=shade(t.skin,.6);rr(ctx,-3.4*R,cy-10*R,6.8*R,3.4*R,1*R);ctx.fill();
ctx.strokeStyle='rgba(230,220,200,.7)';ctx.lineWidth=.7*R;ln(ctx,-2.4*R,cy-9.3*R,2.4*R,cy-9.3*R,'rgba(230,220,200,.7)',.7*R);}
if(e.lunge>0&&e.type==='runner'){ctx.strokeStyle='rgba(255,255,255,.55)';ctx.lineWidth=1.2;for(let i=0;i<4;i++){const y=cy-8*R+i*4*R;ln(ctx,-12*R,y,-20*R-4*Math.sin(wTime*20+i),y,'rgba(255,255,255,.55)',1.2);}}
const ex=Math.cos(dir)*2.4*R,ey=Math.sin(dir)*2.2*R;
ctx.fillStyle='#2a1414';ctx.beginPath();ctx.ellipse(ex,cy-9.4*R+ey,3*R,1.7*R,0,0,TAU);ctx.fill();
ctx.globalCompositeOperation='lighter';ctx.fillStyle=e.wind>0||e.chg>0?'#ffd23f':'#ff5040';
ctx.beginPath();ctx.arc(ex-2.2*R,cy-12.6*R+ey,1.25*R,0,TAU);ctx.arc(ex+2.2*R,cy-12.6*R+ey,1.25*R,0,TAU);ctx.fill();ctx.globalCompositeOperation='source-over';
if(e.type==='spitter'){dxGlow(ctx,ex,cy-9.4*R+ey,3.6*R,'#b8ff4f',e.wind>0?.85:.45);
ctx.strokeStyle=e.wind>0?'rgba(200,255,90,.9)':'rgba(150,220,70,.6)';ctx.lineWidth=.9*R;ctx.beginPath();ctx.moveTo(ex,cy-8*R+ey);ctx.quadraticCurveTo(ex+1*R,cy-5*R+ey,ex,cy-3*R+ey);ctx.stroke();}
if(e.type==='bloater'){ctx.globalCompositeOperation='source-over';cir(ctx,ex-2.2*R,cy-12.6*R+ey,1.35*R,'rgba(205,205,180,.8)');cir(ctx,ex+2.2*R,cy-12.6*R+ey,1.35*R,'rgba(205,205,180,.8)');cir(ctx,ex-2.5*R,cy-13*R+ey,.4*R,'#f4f4dd');cir(ctx,ex+1.9*R,cy-13*R+ey,.4*R,'#f4f4dd');}
drawStatusAuras(e,R,bob+wy-3*R);
if(e.flash>0){ctx.globalAlpha=Math.min(1,e.flash*8);ctx.fillStyle='#fff';ctx.beginPath();ctx.ellipse(0,bob+wy-4*R,9.5*R,13*R,0,0,TAU);ctx.fill();ctx.globalAlpha=1;}
if(e.inWater){ctx.strokeStyle='rgba(174,214,241,.7)';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(0,wy+5*R,9.5*R,0,Math.PI);ctx.stroke();}
if(e.hpShow>0&&e.hp<e.maxhp){const w=e.r*2.3,pct=clamp(e.hp/e.maxhp,0,1);
ctx.fillStyle='rgba(6,12,7,.75)';ctx.fillRect(-w/2,-e.r-16,w,4);
ctx.fillStyle=e.elite?'#ffd23f':pct>.5?'#46e08a':pct>.25?'#ffb020':'#ff4757';ctx.fillRect(-w/2,-e.r-16,w*pct,4);}
ctx.restore();}
