"use strict";
const NEW_SKIN_IDS={valkyrie:1,silver:1,madmax:1,witcher:1,sarah:1,gigachad:1,hunk:1,malenia:1,neo:1,isaac:1,doomguy:1,guts:1,freeman:1,vergil:1,hulk:1};
function isTwoHanded(w){
  if(!w)return false;
  const id=w.id;
  if(id==='pistol'||id==='revolver'||id==='bat'||id==='machete'||id==='sword'||id==='lightsaber'||id==='axe'||id==='pickaxe'||id==='nade'||id==='nuke'||id==='orbital')return false;
  if(w.kind==='nade'||w.kind==='nuke'||w.kind==='orbital')return false;
  return true;
}
function drawDude(c,sk,step,dir,o){const grip=(typeof S !== 'undefined' && S.settings && S.settings.gripStyle)||'tactical';const body=(window.SPRITES&&sk)?SPRITES.getSkin(sk.id):null;
if(body){const rows=Math.max(8,Math.round(body.naturalHeight/64)),fw=body.naturalWidth/8,fh=body.naturalHeight/rows;
const dirIdx=((Math.round(dir/(Math.PI/4))%8)+8)%8,cardIdx=((Math.round(dir/(Math.PI/2))%4)+4)%4;
let col,row;const noGun=!!(o.dying||o.downed||o.reviving||(o.victory&&rows>=12));
const skillAnim=!!(o.shieldT>0||(o.dashCd!==undefined&&typeof st!=='undefined'&&typeof S!=='undefined'&&curSkill().id!=='dash'&&((st.dashCd||0)-o.dashCd)<0.25));
if(rows>=11&&o.dying){row=9;col=Math.min(7,Math.floor((o.deathProg||0)*8));}
else if(rows>=11&&o.downed){row=10;col=Math.floor(wTime*3.5)%4;}
else if(rows>=11&&o.reviving){row=10;col=4+(Math.floor(wTime*4)%4);}
else if(rows>=12&&o.victory){row=11;col=Math.floor(wTime*5)%8;}
else if(rows>=9&&o.dashing){row=8;col=cardIdx*2+(Math.floor(wTime*12)%2);}
else{row=dirIdx;if((o.muz||0)>0||(o.swing||0)>0||skillAnim)col=6+(Math.floor(wTime*16)%2);else if(o.moving)col=2+(Math.floor(step*1.4)%4);else col=Math.floor(wTime*2.5)%2;}
const wy=o.water?3:0,sw=o.swing||0,swSide=o.swingSide||1,swAng=sw>0?(-1.15+easeOut(sw)*2.3)*swSide:0;
if(!o.water){c.fillStyle='rgba(12,26,12,.5)';c.beginPath();c.ellipse(0,13,11,5,0,0,TAU);c.fill();}
const w=o.w,twoH=isTwoHanded(w);
const lookingUp=Math.sin(dir)<-0.35;
const cx=0,cy=wy+2;
const fx=Math.cos(dir),fy=Math.sin(dir);
const side=(Math.sin(dir)<-0.35)?4.5:1.5;
const rx=-fy*side,ry=fx*side;
const dist=(grip==='arcade')?9:6.5;
const hx=cx+fx*dist+rx,hy=cy+fy*dist+ry;
const shX=cx+rx*1.4,shY=cy+ry*1.4;
const gunLen=(o.w&&o.w.g&&o.w.g.len)||18;
const foreX=Math.max(6,Math.min(18,gunLen*0.48));
const reloading=(o.rel||0)>0&&!!w&&w.kind!=='melee';
const relTilt=reloading?(fx<0?-0.55:0.55):0;
const drawWeapon=()=>{
if(grip==='tactical'){
  c.save();c.lineCap='round';c.strokeStyle='#1a1c20';c.lineWidth=6;c.beginPath();c.moveTo(shX,shY);c.lineTo(hx,hy);c.stroke();c.strokeStyle=sk.body;c.lineWidth=4;c.beginPath();c.moveTo(shX,shY);c.lineTo(hx,hy);c.stroke();c.restore();
}
if(w){const L=(w.g&&w.g.len)||20;
  const glove=(x,y)=>{x=Math.round(x);y=Math.round(y);c.fillStyle='#1a1c20';c.fillRect(x-2,y-2,5,5);c.fillStyle=sk.skin;c.fillRect(x-1,y-1,3,3);};
  const flash=()=>{if((o.muz||0)>0&&w.kind!=='nade'&&w.kind!=='melee'&&w.kind!=='beam'){const ml=L+4;c.save();c.globalCompositeOperation='lighter';c.fillStyle='#ffe9a0';c.beginPath();for(let i=0;i<10;i++){const a=i*TAU/10,r=i%2?3.5:10;c.lineTo(ml+Math.cos(a)*r,Math.sin(a)*r);}c.closePath();c.fill();c.restore();}};
  c.save();c.translate(hx,hy);c.rotate(dir+swAng*0.55+relTilt);if(fx<0)c.scale(1,-1);
  drawGun(c,w,o.rel||0,o.swing||0,side);flash();glove(0,2);
  const rl=reloading?Math.sin((1-clamp(o.rel||0,0,1))*Math.PI):0;
  if(twoH)glove(foreX-4*rl,1+5*rl);
  c.restore();}
return;};
if(!noGun&&lookingUp)drawWeapon();
const smooth=c.imageSmoothingEnabled;c.imageSmoothingEnabled=false;
const flashOn=(o.flash||0)>0;if(flashOn)c.filter='brightness(2.2)';
if(o.water){c.save();c.beginPath();c.rect(-26,-32,52,37);c.clip();}
c.drawImage(body,col*fw,row*fh,fw,fh,-23,-23+wy,46,46);
if(o.water)c.restore();
if(flashOn)c.filter='none';
c.imageSmoothingEnabled=smooth;
if(!noGun&&!lookingUp)drawWeapon();
if(o.water){c.strokeStyle='rgba(174,214,241,.8)';c.lineWidth=1.5;c.beginPath();c.arc(0,wy+5,9.5,0,Math.PI);c.stroke();}
return;}
const bob=Math.sin(step)*1.5,wy=o.water?3:0,sw=o.swing||0,side=o.swingSide||1;
const swAng=sw>0?(-1.15+easeOut(sw)*2.3)*side:0,lunge=sw>0?Math.sin(sw*Math.PI)*5:0;
if(!o.water){c.fillStyle='rgba(12,26,12,.5)';c.beginPath();c.ellipse(0,13,11,5,0,0,TAU);c.fill();}
if(sk.cape){c.fillStyle=sk.cape;c.globalAlpha=.8;const fl=Math.sin(wTime*4+step)*3;
c.beginPath();c.moveTo(-6,-6+wy);c.quadraticCurveTo(-13-Math.cos(dir)*7,4+fl+wy,-8-Math.cos(dir)*9,15+wy);
c.lineTo(6-Math.cos(dir)*9,15+wy);c.quadraticCurveTo(11,4+wy,6,-6+wy);c.closePath();c.fill();c.globalAlpha=1;}
if(!o.water){const so=Math.sin(step)*3.4;c.fillStyle=shade(sk.body,.55);
c.fillRect(-5.5,6+bob,4.4,8+so);c.fillRect(1.1,6+bob,4.4,8-so);
c.fillStyle='#191f22';c.fillRect(-5.9,12+bob+so,5.2,3.4);c.fillRect(.7,12+bob-so,5.2,3.4);}
c.save();c.translate(Math.cos(dir)*lunge,Math.sin(dir)*lunge);
if(sw>0){c.translate(0,bob+wy-2);c.rotate(swAng*.32);c.translate(0,-bob-wy+2);}
if(sk.id==='witcher'){c.save();c.lineCap='round';for(const s of[-1,1]){const x1=s*8.5,y1=10,x2=-s*8,y2=-17;c.strokeStyle='#0d1216';c.lineWidth=3.4;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();c.strokeStyle='#cfd8dc';c.lineWidth=1.6;c.beginPath();c.moveTo(x1,y1*.78);c.lineTo(x2,y2);c.stroke();c.strokeStyle='#6b4a2b';c.lineWidth=2.3;c.beginPath();c.moveTo(x1,y1);c.lineTo(x1-s*1.6,y1+3.4);c.stroke();c.strokeStyle='#b0bec5';c.lineWidth=1.5;c.beginPath();c.moveTo(x1-s*2.4,y1+2.2);c.lineTo(x1+s*2.4,y1+2.2);c.stroke();}c.restore();}
if(sk.pack){c.fillStyle=shade(sk.armor,.7);rr(c,-9,-4+bob+wy,5,10,2);c.fill();}
c.fillStyle=sk.body;c.beginPath();c.ellipse(0,bob+wy,8,9.5,0,0,TAU);c.fill();
c.strokeStyle=shade(sk.body,.5);c.lineWidth=1.4;c.stroke();
c.fillStyle=sk.armor;rr(c,-6,-5+bob+wy,12,10,3);c.fill();
c.fillStyle=sk.accent;c.globalAlpha=.85;c.fillRect(-6,-1+bob+wy,12,1.6);c.globalAlpha=1;
c.fillStyle=shade(sk.armor,1.2);c.beginPath();c.arc(-7.5,-3+bob+wy,3.2,0,TAU);c.arc(7.5,-3+bob+wy,3.2,0,TAU);c.fill();
if(sk.id==='silver'){c.fillStyle='#607d8b';c.beginPath();c.arc(-8.2,-3+bob+wy,4.4,0,TAU);c.fill();c.fillStyle='#b0bec5';c.beginPath();c.arc(-8.2,-3.4+bob+wy,3.8,0,TAU);c.fill();c.strokeStyle='#263238';c.lineWidth=1;c.stroke();c.fillStyle='#eceff1';c.beginPath();c.arc(-9.2,-4.6+bob+wy,1.2,0,TAU);c.fill();c.strokeStyle='#607d8b';c.lineWidth=1.2;c.beginPath();c.moveTo(-8.6,bob+wy);c.lineTo(-7.6,5.4+bob+wy);c.stroke();}
if(sk.id==='madmax'){c.fillStyle='#1c1b1a';c.strokeStyle='#0b0b0b';c.lineWidth=1;c.beginPath();c.moveTo(4.5,-6+bob+wy);c.quadraticCurveTo(9.5,-9+bob+wy,13,-4.5+bob+wy);c.quadraticCurveTo(12.4,bob+wy,7.6,1.4+bob+wy);c.closePath();c.fill();c.stroke();c.fillStyle='#4e342e';c.beginPath();c.arc(9.2,-3.8+bob+wy,1.2,0,TAU);c.fill();c.strokeStyle='#757575';c.lineWidth=.9;c.beginPath();c.moveTo(6,-4+bob+wy);c.lineTo(11.8,-3+bob+wy);c.stroke();}
if(sk.id==='gigachad'){c.fillStyle='#757575';c.beginPath();c.arc(-9.2,-3.6+bob+wy,4.4,0,TAU);c.arc(9.2,-3.6+bob+wy,4.4,0,TAU);c.fill();c.fillStyle='#9e9e9e';c.beginPath();c.arc(-9.2,-4+bob+wy,3.6,0,TAU);c.fill();c.beginPath();c.arc(9.2,-4+bob+wy,3.6,0,TAU);c.fill();c.strokeStyle='#424242';c.lineWidth=1;c.beginPath();c.arc(-9.2,-4+bob+wy,3.6,0,TAU);c.stroke();c.beginPath();c.arc(9.2,-4+bob+wy,3.6,0,TAU);c.stroke();}
if(sk.id==='guts'){c.fillStyle='#141414';c.strokeStyle='#3a3a3a';c.lineWidth=1;c.beginPath();c.moveTo(-9,-5+bob+wy);c.quadraticCurveTo(-4,-10+bob+wy,0,-8.5+bob+wy);c.quadraticCurveTo(4,-10+bob+wy,9,-5+bob+wy);c.quadraticCurveTo(6,-1+bob+wy,0,-2+bob+wy);c.quadraticCurveTo(-6,-1+bob+wy,-9,-5+bob+wy);c.closePath();c.fill();c.stroke();}
if(sk.id==='freeman'){c.fillStyle='#bf360c';c.strokeStyle='#4e1a06';c.lineWidth=1;c.beginPath();c.moveTo(-8.4,-4.4+bob+wy);c.lineTo(-3.6,-8.2+bob+wy);c.lineTo(0,-6.6+bob+wy);c.lineTo(3.6,-8.2+bob+wy);c.lineTo(8.4,-4.4+bob+wy);c.lineTo(5,-2+bob+wy);c.lineTo(0,-3.4+bob+wy);c.lineTo(-5,-2+bob+wy);c.closePath();c.fill();c.stroke();c.fillStyle='#e65100';c.beginPath();c.moveTo(-6.8,-4.8+bob+wy);c.lineTo(-3.8,-6.4+bob+wy);c.lineTo(-4.6,-3.6+bob+wy);c.closePath();c.moveTo(6.8,-4.8+bob+wy);c.lineTo(3.8,-6.4+bob+wy);c.lineTo(4.6,-3.6+bob+wy);c.closePath();c.fill();}
if(sk.id==='vergil'){c.fillStyle='#0d47a1';c.strokeStyle='#b0bec5';c.lineWidth=1.2;c.beginPath();c.moveTo(-8.6,-4.6+bob+wy);c.lineTo(-3.4,-8.6+bob+wy);c.lineTo(0,-6.6+bob+wy);c.lineTo(3.4,-8.6+bob+wy);c.lineTo(8.6,-4.6+bob+wy);c.lineTo(5,-1.8+bob+wy);c.lineTo(0,-3.6+bob+wy);c.lineTo(-5,-1.8+bob+wy);c.closePath();c.fill();c.stroke();}
c.save();c.translate(0,bob+wy-1);c.rotate(dir+swAng*.55);
const w=o.w,GL=w&&w.g&&w.g.len?w.g.len:12;
c.strokeStyle=shade(sk.body,.8);c.lineWidth=3.4;c.lineCap='round';c.beginPath();c.moveTo(-2,3);c.lineTo(6,4);c.stroke();
if(w)drawGun(c,w,o.rel||0,o.swing||0,side);
c.beginPath();c.moveTo(2,-3);c.lineTo(GL*.55,-1);c.stroke();c.lineCap='butt';
c.fillStyle=sk.skin;c.beginPath();c.arc(6,4,2.1,0,TAU);c.fill();c.beginPath();c.arc(GL*.55,-1,2.1,0,TAU);c.fill();
if(o.muz>0&&w&&w.kind!=='nade'&&w.kind!=='melee'&&w.kind!=='beam'){const L=GL+4;c.globalCompositeOperation='lighter';c.fillStyle='#ffe9a0';c.beginPath();
for(let i=0;i<10;i++){const a=i*TAU/10,r=i%2?3.5:10;c.lineTo(L+Math.cos(a)*r,Math.sin(a)*r);}c.closePath();c.fill();c.globalCompositeOperation='source-over';}
c.restore();
const hy=-13+bob+wy,ex=Math.cos(dir)*2.4,ey=Math.sin(dir)*2.2,H2=sk.helm;
if(NEW_SKIN_IDS[sk.id]&&sk.hair){const dx=Math.cos(dir),dy=Math.sin(dir),px=-dy,py=dx,sway=Math.sin(step*2.2+wTime*2.4)*2.6,fl=1+.08*Math.sin(step*1.7);
c.save();c.translate(0,hy);c.fillStyle=sk.hair;c.strokeStyle='rgba(10,10,14,.8)';c.lineWidth=1.1;c.lineJoin='round';
for(let i=0;i<3;i++){const o=(i-1)*3.05,ln=9.2+i*1.35,ax=-dx*1.6+px*o*.5,ay=-dy*1.6+py*o*.5,bx=-dx*ln*.52+px*(o*.95+sway*.55),by=-dy*ln*.52+py*(o*.95+sway*.55),tx=-dx*ln*fl+px*(o*1.05+sway),ty=-dy*ln*fl+py*(o*1.05+sway);
c.beginPath();c.moveTo(ax,ay);c.quadraticCurveTo(bx,by,tx,ty);c.quadraticCurveTo(bx+px*2.4,by+py*2.4,ax+px*1.5,ay+py*1.5);c.closePath();c.fill();c.stroke();}
c.restore();}
c.fillStyle=sk.skin;c.beginPath();c.arc(0,hy,6.2,0,TAU);c.fill();c.strokeStyle=shade(sk.body,.5);c.lineWidth=1;c.stroke();
if(H2==='none'){c.fillStyle=sk.hair;c.beginPath();c.arc(0,hy,6.2,Math.PI,0);c.fill();
c.fillStyle='#1c2833';c.beginPath();c.arc(ex-2,hy+ey,1.1,0,TAU);c.arc(ex+2,hy+ey,1.1,0,TAU);c.fill();}
else if(H2==='gas'){c.fillStyle=shade(sk.armor,1.1);c.beginPath();c.arc(0,hy,6.4,0,TAU);c.fill();
c.fillStyle='#20262a';c.beginPath();c.arc(0,hy+1.5,4.4,0,TAU);c.fill();
c.fillStyle=sk.glow;c.globalAlpha=.9;c.beginPath();c.arc(ex-2.2,hy-1+ey*.4,1.7,0,TAU);c.arc(ex+2.2,hy-1+ey*.4,1.7,0,TAU);c.fill();c.globalAlpha=1;
c.fillStyle='#2b3236';c.beginPath();c.arc(-3.4,hy+3.4,2,0,TAU);c.arc(3.4,hy+3.4,2,0,TAU);c.fill();}
else if(H2==='power'){c.fillStyle=sk.armor;rr(c,-6.6,hy-6.4,13.2,12.4,3.4);c.fill();c.strokeStyle=shade(sk.armor,1.4);c.lineWidth=1.1;c.stroke();
c.globalCompositeOperation='lighter';c.fillStyle=sk.glow;c.fillRect(ex-3.6,hy-1.6,7.2,2.4);c.fillRect(ex-.9,hy-1.6,1.8,5);c.globalCompositeOperation='source-over';
c.fillStyle=shade(sk.armor,.7);c.fillRect(-6.6,hy+4.4,13.2,1.6);}
else if(H2==='visor'){c.fillStyle=sk.armor;c.beginPath();c.arc(0,hy,6.4,Math.PI,0);c.fill();c.fillRect(-6.4,hy-1,12.8,3);
c.globalCompositeOperation='lighter';c.fillStyle=sk.glow;c.globalAlpha=.9;rr(c,ex-4.4,hy-.6,8.8,2.6,1.2);c.fill();c.globalAlpha=1;c.globalCompositeOperation='source-over';
c.fillStyle=shade(sk.skin,.9);c.beginPath();c.arc(0,hy+3.4,3.4,0,Math.PI);c.fill();}
else if(H2==='nvg'){c.fillStyle=sk.hair;c.beginPath();c.arc(0,hy,6.3,Math.PI,0);c.fill();c.fillStyle='#15181b';c.fillRect(-6,hy-2.4,12,2.6);
c.globalCompositeOperation='lighter';c.fillStyle=sk.glow;for(let i=-1;i<2;i++){c.beginPath();c.arc(ex+i*2.6,hy+.6,1.5,0,TAU);c.fill();}
c.globalCompositeOperation='source-over';c.fillStyle='#20262a';c.fillRect(-2.6,hy+3,5.2,2.6);}
else if(H2==='void'){c.fillStyle=sk.armor;c.beginPath();c.moveTo(-7,hy+4);c.quadraticCurveTo(0,hy-11,7,hy+4);c.closePath();c.fill();
c.fillStyle='#0c0818';c.beginPath();c.arc(0,hy+1,4.6,0,TAU);c.fill();
c.globalCompositeOperation='lighter';c.fillStyle=sk.glow;c.beginPath();c.arc(ex-2,hy+ey*.5,1.5,0,TAU);c.arc(ex+2,hy+ey*.5,1.5,0,TAU);c.fill();
for(let i=0;i<3;i++){const a=wTime*1.6+i*2.1;c.globalAlpha=.5+.4*Math.sin(wTime*3+i);c.beginPath();c.arc(Math.cos(a)*9,hy-4+Math.sin(a)*4,1.1,0,TAU);c.fill();}
c.globalAlpha=1;c.globalCompositeOperation='source-over';}
else if(H2==='halo'){c.fillStyle=sk.armor;c.beginPath();c.arc(0,hy,6.3,Math.PI,0);c.fill();
c.fillStyle='#1c2833';c.beginPath();c.arc(ex-2,hy+ey,1.1,0,TAU);c.arc(ex+2,hy+ey,1.1,0,TAU);c.fill();
c.globalCompositeOperation='lighter';c.strokeStyle=sk.glow;c.lineWidth=2;c.globalAlpha=.75+.2*Math.sin(wTime*3);
c.beginPath();c.ellipse(0,hy-9,7,2.4,0,0,TAU);c.stroke();c.globalAlpha=1;c.globalCompositeOperation='source-over';}
else if(H2==='horns'){c.fillStyle=sk.armor;c.beginPath();c.arc(0,hy,6.3,0,TAU);c.fill();
c.fillStyle=shade(sk.armor,.6);c.beginPath();c.moveTo(-5,hy-3);c.lineTo(-9,hy-10);c.lineTo(-2.6,hy-5.4);c.closePath();c.moveTo(5,hy-3);c.lineTo(9,hy-10);c.lineTo(2.6,hy-5.4);c.closePath();c.fill();
c.globalCompositeOperation='lighter';c.fillStyle=sk.glow;c.beginPath();c.arc(ex-2.2,hy+ey,1.5,0,TAU);c.arc(ex+2.2,hy+ey,1.5,0,TAU);c.fill();c.globalCompositeOperation='source-over';}
else if(H2==='cap'){c.fillStyle=sk.hair;c.beginPath();c.arc(0,hy,6.2,Math.PI,0);c.fill();c.fillStyle=sk.armor;rr(c,-6.4,hy-2.2,12.8,2.6,1.2);c.fill();
c.fillStyle='#1c2833';c.beginPath();c.arc(ex-2,hy+ey,1.1,0,TAU);c.fill();
c.globalCompositeOperation='lighter';c.strokeStyle=sk.glow;c.lineWidth=1.3;c.beginPath();c.arc(ex+2.2,hy+ey,2.4,0,TAU);c.stroke();
c.globalAlpha=.6;c.beginPath();c.arc(ex+2.2,hy+ey,2.4,wTime*3,wTime*3+1.6);c.stroke();c.globalAlpha=1;c.globalCompositeOperation='source-over';}
else if(H2==='energy'){c.globalCompositeOperation='lighter';c.fillStyle=sk.glow;c.globalAlpha=.55;c.beginPath();c.arc(0,hy,8.4,0,TAU);c.fill();c.globalAlpha=1;
c.fillStyle='#ffffff';c.beginPath();c.arc(0,hy,4.6,0,TAU);c.fill();c.fillStyle=sk.accent;c.beginPath();c.arc(ex-2,hy+ey*.6,1.3,0,TAU);c.arc(ex+2,hy+ey*.6,1.3,0,TAU);c.fill();c.globalCompositeOperation='source-over';}
if(sk.id==='silver'){c.fillStyle='#0b0d10';rr(c,ex-5.2,hy+ey-1.5,10.4,2.8,1.2);c.fill();c.fillStyle='#263238';c.fillRect(ex-1,hy+ey-1.2,2,1.4);c.save();c.globalCompositeOperation='lighter';c.fillStyle=sk.glow;c.globalAlpha=.75+.25*Math.sin(wTime*7);c.beginPath();c.arc(ex+2.6,hy+ey-.1,1.35,0,TAU);c.fill();c.restore();}
if(sk.id==='madmax'){c.fillStyle='#c9b18a';c.strokeStyle='#6f5b3e';c.lineWidth=.8;c.beginPath();c.moveTo(-6.2,hy-4.4);c.lineTo(6.2,hy-5);c.lineTo(6.3,hy-1.8);c.lineTo(-6.1,hy-1.2);c.closePath();c.fill();c.stroke();c.fillStyle='rgba(80,60,40,.55)';c.beginPath();c.arc(-3.2,hy-3.2,.9,0,TAU);c.arc(2.4,hy-2.5,1.1,0,TAU);c.fill();}
if(sk.id==='witcher'){c.fillStyle='#ffd54f';c.strokeStyle='#33240a';c.lineWidth=.7;for(const s of[-1,1]){c.save();c.translate(ex+s*2.1,hy+ey);c.rotate(s*.35);c.beginPath();c.ellipse(0,0,1.7,.95,0,0,TAU);c.fill();c.stroke();c.fillStyle='#1a1408';c.beginPath();c.ellipse(0,0,.45,.85,0,0,TAU);c.fill();c.restore();}}
if(sk.id==='sarah'||sk.id==='neo'){const gr=sk.id==='neo'?'#00e676':'#455a64';c.fillStyle='#0a0a0a';rr(c,ex-5.4,hy+ey-1.3,4.8,2.4,.7);c.fill();rr(c,ex+.6,hy+ey-1.3,4.8,2.4,.7);c.fill();c.strokeStyle=gr;c.lineWidth=.8;rr(c,ex-5.4,hy+ey-1.3,4.8,2.4,.7);c.stroke();rr(c,ex+.6,hy+ey-1.3,4.8,2.4,.7);c.stroke();c.beginPath();c.moveTo(ex-.6,hy+ey-.3);c.lineTo(ex+.6,hy+ey-.3);c.stroke();}
if(sk.id==='gigachad'){c.fillStyle='#9e9e9e';c.strokeStyle='#424242';c.lineWidth=.9;c.beginPath();c.moveTo(-4.4,hy+1.6);c.lineTo(-3.6,hy+5.4);c.lineTo(0,hy+7.4);c.lineTo(3.6,hy+5.4);c.lineTo(4.4,hy+1.6);c.closePath();c.fill();c.stroke();c.fillStyle='#bdbdbd';c.beginPath();c.moveTo(-3.4,hy+2.2);c.lineTo(-2.8,hy+5);c.lineTo(0,hy+6.4);c.lineTo(2.8,hy+5);c.lineTo(3.4,hy+2.2);c.closePath();c.fill();c.strokeStyle='#616161';c.lineWidth=.8;c.beginPath();c.moveTo(-1.8,hy+3.2);c.lineTo(-1.4,hy+5.8);c.moveTo(1.8,hy+3.2);c.lineTo(1.4,hy+5.8);c.stroke();}
if(sk.id==='hunk'){c.fillStyle='#0c0c0c';c.strokeStyle='#2a2a2a';c.lineWidth=1;c.beginPath();c.ellipse(0,hy+1.2,5.6,5.8,0,0,TAU);c.fill();c.stroke();c.fillStyle='#161616';c.beginPath();c.arc(ex-2.1,hy-.2,1.8,0,TAU);c.arc(ex+2.1,hy-.2,1.8,0,TAU);c.fill();c.save();c.globalCompositeOperation='lighter';c.fillStyle='#ff1744';c.globalAlpha=.75+.25*Math.sin(wTime*8);c.beginPath();c.arc(ex-2.1,hy-.2,1.15,0,TAU);c.arc(ex+2.1,hy-.2,1.15,0,TAU);c.fill();c.restore();c.fillStyle='#101010';c.strokeStyle='#333';c.lineWidth=1;c.beginPath();c.arc(0,hy+4.4,2.5,0,TAU);c.fill();c.stroke();c.fillStyle='#2b2b2b';c.beginPath();c.arc(0,hy+4.4,1.2,0,TAU);c.fill();}
if(sk.id==='malenia'){c.fillStyle='#ffd54f';c.strokeStyle='#8d6e1a';c.lineWidth=1;c.beginPath();c.arc(0,hy-1.2,6,Math.PI,0);c.closePath();c.fill();c.stroke();c.fillStyle='#f9a825';c.fillRect(-6,hy-2.4,12,1.6);c.fillStyle='#fff59d';c.beginPath();c.arc(-2.2,hy-4,1.5,0,TAU);c.fill();for(const s of[-1,1]){c.fillStyle='#ffd54f';c.strokeStyle='#8d6e1a';c.lineWidth=.8;c.beginPath();c.moveTo(s*5.4,hy-2.2);c.quadraticCurveTo(s*10.5,hy-6.8,s*10.2,hy-1.4);c.quadraticCurveTo(s*9.2,hy+2.2,s*5.8,hy+1.6);c.closePath();c.fill();c.stroke();c.strokeStyle='#c8a415';c.lineWidth=.7;c.beginPath();c.moveTo(s*6.2,hy-.8);c.lineTo(s*9.3,hy-2.8);c.moveTo(s*6.4,hy+.4);c.lineTo(s*9.1,hy+.2);c.stroke();}c.fillStyle='#1c2833';c.beginPath();c.arc(ex-2,hy+ey,1.1,0,TAU);c.arc(ex+2,hy+ey,1.1,0,TAU);c.fill();}
if(sk.id==='isaac'){c.fillStyle='#3e2723';c.strokeStyle='#1a0f0c';c.lineWidth=1;c.beginPath();c.arc(0,hy,6.5,Math.PI,0);c.lineTo(6.2,hy+4.2);c.lineTo(3.4,hy+6.2);c.lineTo(-3.4,hy+6.2);c.lineTo(-6.2,hy+4.2);c.closePath();c.fill();c.stroke();c.fillStyle='#5d4037';c.beginPath();c.ellipse(-2,hy-3.4,2.8,1.4,-.3,0,TAU);c.fill();c.save();c.globalCompositeOperation='lighter';c.fillStyle='#00e5ff';for(let i=0;i<3;i++){c.globalAlpha=.82-.12*i;rr(c,-4.8+i*.4,hy-2.6+i*2.2,9.6-i*.8,1.25,.65);c.fill();}c.restore();c.fillStyle='#1a0f0c';c.fillRect(-4.2,hy+4.6,8.4,1.2);}
if(sk.id==='doomguy'){c.fillStyle='#2e7d32';c.strokeStyle='#0d3311';c.lineWidth=1.1;c.beginPath();c.arc(0,hy-.4,6.9,Math.PI,0);c.lineTo(6.7,hy+4.4);c.lineTo(4.2,hy+6.5);c.lineTo(-4.2,hy+6.5);c.lineTo(-6.7,hy+4.4);c.closePath();c.fill();c.stroke();c.fillStyle='#1b5e20';c.beginPath();c.moveTo(-5.2,hy-4.4);c.quadraticCurveTo(0,hy-7.2,5.2,hy-4.4);c.lineTo(4.2,hy-2.8);c.quadraticCurveTo(0,hy-4.8,-4.2,hy-2.8);c.closePath();c.fill();c.save();c.globalCompositeOperation='lighter';c.fillStyle='#ffb300';c.globalAlpha=.95;rr(c,-5.6,hy-.2,11.2,3.4,1.5);c.fill();c.globalAlpha=.35;c.fillStyle='#fff3c4';rr(c,-4.4,hy+.2,8.8,1.2,.6);c.fill();c.restore();c.fillStyle='#1b5e20';c.fillRect(-2.2,hy+3.4,4.4,1.6);}
if(sk.id==='guts'){c.fillStyle='#eceff1';c.beginPath();c.moveTo(-3.4,hy-6);c.quadraticCurveTo(-.8,hy-3.8,-2.2,hy+1.6);c.quadraticCurveTo(0,hy-2,2.6,hy-5.8);c.closePath();c.fill();c.strokeStyle='rgba(120,130,135,.8)';c.lineWidth=.6;c.beginPath();c.moveTo(-1.2,hy-4.6);c.quadraticCurveTo(-.6,hy-1.4,-1.4,hy+.8);c.stroke();}
if(sk.id==='freeman'){c.fillStyle='rgba(176,190,197,.18)';c.strokeStyle='#263238';c.lineWidth=1.2;rr(c,ex-5,hy+ey-1.4,4.4,3,.9);c.fill();c.stroke();rr(c,ex+.6,hy+ey-1.4,4.4,3,.9);c.fill();c.stroke();c.beginPath();c.moveTo(ex-.6,hy+ey-.4);c.lineTo(ex+.6,hy+ey-.4);c.stroke();c.strokeStyle='rgba(255,255,255,.85)';c.lineWidth=.7;c.beginPath();c.moveTo(ex-3.8,hy+ey+.8);c.lineTo(ex-1.2,hy+ey-1);c.moveTo(ex+1.8,hy+ey+.8);c.lineTo(ex+4.4,hy+ey-1);c.stroke();c.fillStyle='rgba(255,255,255,.9)';c.beginPath();c.arc(ex,hy+ey-.8,.65,0,TAU);c.fill();c.strokeStyle='rgba(255,255,255,.75)';c.lineWidth=.5;c.beginPath();c.moveTo(ex-1.1,hy+ey-.8);c.lineTo(ex+1.1,hy+ey-.8);c.moveTo(ex,hy+ey-1.9);c.lineTo(ex,hy+ey+.3);c.stroke();}
if(sk.id==='vergil'){c.fillStyle='#f5f5f5';c.strokeStyle='#90a4ae';c.lineWidth=.8;c.lineJoin='round';for(let i=-1;i<=1;i++){const sx=i*2.8,tx=sx-Math.cos(dir)*2.8+i*1.2,ty=hy-9.5-Math.abs(i)*.6;c.beginPath();c.moveTo(sx-1.6,hy-5.2);c.quadraticCurveTo(sx-.6,hy-8.2,tx,ty);c.quadraticCurveTo(sx+1.6,hy-7.4,sx+1.6,hy-5.2);c.closePath();c.fill();c.stroke();}c.fillStyle='#e0f7fa';c.beginPath();c.moveTo(-6,hy-2.6);c.quadraticCurveTo(-2,hy-6.4,2.6,hy-4.6);c.lineTo(3.8,hy-3);c.quadraticCurveTo(0,hy-4.2,-4.4,hy-1.8);c.closePath();c.fill();}
if(sk.id==='archon'){c.save();c.globalCompositeOperation='lighter';c.strokeStyle=sk.glow;c.lineWidth=1.4;c.globalAlpha=.7+.3*Math.sin(wTime*9);
for(let i=0;i<3;i++){const a=wTime*2.4+i*2.09,r2=11+i*2;c.beginPath();c.moveTo(Math.cos(a)*r2,hy+Math.sin(a)*r2*.5);c.lineTo(Math.cos(a+.7)*(r2+5),hy+Math.sin(a+.7)*(r2+4));c.lineTo(Math.cos(a+1.3)*(r2+2),hy+Math.sin(a+1.3)*(r2+3));c.stroke();}c.restore();}
if(sk.id==='reaper'){c.save();c.globalCompositeOperation='lighter';c.fillStyle=sk.glow;c.globalAlpha=.45+.25*Math.sin(wTime*5);
for(let i=0;i<5;i++){const a=wTime*1.4+i*1.26;c.beginPath();c.arc(Math.cos(a)*10,hy-4+Math.sin(a)*7,1.2,0,TAU);c.fill();}c.restore();}
if(sk.id==='phoenix'){c.save();c.globalCompositeOperation='lighter';c.strokeStyle=sk.glow;c.lineWidth=1.6;c.globalAlpha=.6+.3*Math.sin(wTime*7);
c.beginPath();c.ellipse(0,hy-8,8+Math.sin(wTime*5)*1.5,2.6,0,0,TAU);c.stroke();c.fillStyle='#ff6a2a';
for(let i=0;i<7;i++){const a=wTime*2+i*.9;c.beginPath();c.arc(Math.cos(a)*9,hy-2-Math.abs(Math.sin(a))*8,1.1,0,TAU);c.fill();}c.restore();}
if(o.water){c.strokeStyle='rgba(174,214,241,.8)';c.lineWidth=1.5;c.beginPath();c.arc(0,wy+5,9.5,0,Math.PI);c.stroke();}
if(o.flash>0){c.globalAlpha=Math.min(.85,o.flash*3);c.fillStyle='#fff';c.beginPath();c.ellipse(0,-2,10,16,0,0,TAU);c.fill();c.globalAlpha=1;}c.restore();}
function fxBolt(c,x1,y1,x2,y2,segs,col,w){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x1,y1);
for(let i=1;i<segs;i++){const t=i/segs;c.lineTo(lerp(x1,x2,t)+Math.sin(wTime*19+i*3.3+x1*.02)*8,lerp(y1,y2,t)+Math.cos(wTime*23+i*2.1+y1*.02)*4);}
c.lineTo(x2,y2);c.stroke();}
function drawPhoenixFeather(c,x,y,len,ang,alpha){c.save();c.translate(x,y);c.rotate(ang);c.globalAlpha=alpha;
const g=c.createLinearGradient(0,0,0,-len);g.addColorStop(0,'#ff6a2a');g.addColorStop(.55,'#ffd23f');g.addColorStop(1,'#fff6c8');
c.fillStyle=g;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-len*.3,-len*.5,0,-len);c.quadraticCurveTo(len*.3,-len*.5,0,0);c.fill();
c.strokeStyle='rgba(255,255,255,.7)';c.lineWidth=.7;c.beginPath();c.moveTo(0,-1);c.lineTo(0,-len*.9);c.stroke();c.restore();}
function drawPhoenixWing(c,side,span,flap,alpha){c.save();c.translate(side*5,-25);c.scale(side,1);c.rotate(flap);
for(let tier=0;tier<2;tier++){
const reach=span*(tier?.79:1),tipY=tier?-52:-28;
const g=c.createLinearGradient(0,0,reach,tipY);g.addColorStop(0,'rgba(255,246,200,.95)');g.addColorStop(.42,'rgba(255,178,40,.82)');g.addColorStop(1,'rgba(255,79,24,0)');
c.globalAlpha=alpha*(tier?.48:.72);c.fillStyle=g;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(reach*.34,-72-tier*28,reach,tipY);
c.quadraticCurveTo(reach*.74,tipY+28,reach*.28,13-tier*8);c.closePath();c.fill();
for(let i=0;i<12;i++){
const f=i/11,bx=reach*(.08+f*.86),by=5+f*tipY*.62+Math.sin(f*Math.PI)*10,len=17+f*27+(tier?5:0);
c.save();c.translate(bx,by);c.rotate(-.34-f*.2);
const fg=c.createLinearGradient(0,0,len*.5,-len);fg.addColorStop(0,'rgba(255,90,24,.95)');fg.addColorStop(.55,'rgba(255,200,60,.9)');fg.addColorStop(1,'rgba(255,246,200,.25)');
c.globalAlpha=alpha*(tier?.46:.75)*(1-f*.18);c.fillStyle=fg;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-len*.22,-len*.55,len*.2,-len);c.quadraticCurveTo(len*.5,-len*.48,0,0);c.fill();
c.strokeStyle='rgba(255,244,190,.55)';c.lineWidth=.8;c.beginPath();c.moveTo(1,-1);c.quadraticCurveTo(len*.16,-len*.5,len*.2,-len*.94);c.stroke();c.restore();}}
c.restore();}
function drawPhoenixRise(p,sk){
const k=clamp(1-p.phoenixRiseT/1.35,0,1),a=clamp(Math.min(k*9,(1-k)*3.2),0,1),eo=easeOut(clamp(k/.5,0,1));
ctx.save();ctx.globalCompositeOperation='lighter';
const core=ctx.createRadialGradient(0,-24,2,0,-24,78);core.addColorStop(0,'rgba(255,255,235,.85)');core.addColorStop(.35,'rgba(255,210,63,.5)');core.addColorStop(1,'rgba(255,106,42,0)');
ctx.globalAlpha=a*.8;ctx.fillStyle=core;ctx.beginPath();ctx.arc(0,-24,78,0,TAU);ctx.fill();
ctx.save();ctx.translate(0,13);ctx.scale(1,.42);
for(let i=0;i<4;i++){const rad=20+eo*(116+i*15),spin=wTime*(i%2?.55:-.48);ctx.globalAlpha=a*(.7-i*.13);ctx.strokeStyle=i%2?'#ffd23f':'#ff6a2a';ctx.lineWidth=3-i*.5;ctx.beginPath();ctx.arc(0,0,rad,spin,spin+TAU);ctx.stroke();}
ctx.globalAlpha=a*.9;ctx.strokeStyle='#fff0b0';ctx.lineWidth=2;
for(let i=0;i<16;i++){const ang=i*TAU/16+wTime*.5,r=118+eo*18;ctx.beginPath();ctx.moveTo(Math.cos(ang)*r*.84,Math.sin(ang)*r*.84);ctx.lineTo(Math.cos(ang)*r*1.05,Math.sin(ang)*r*1.05);ctx.stroke();}
ctx.restore();
for(let s=0;s<3;s++){ctx.beginPath();for(let j=0;j<=60;j++){const q=j/60,ang=q*TAU*2.1+wTime*4.6+s*TAU/3,r=9+q*(36+eo*58),x=Math.cos(ang)*r,y=8-q*(120+eo*75)+Math.sin(ang)*r*.24;j?ctx.lineTo(x,y):ctx.moveTo(x,y);}
ctx.globalAlpha=a*(.18+s*.04);ctx.strokeStyle=s===1?'#ffd23f':(s===2?'#ff6a2a':'#fff0b0');ctx.lineWidth=4-s*.8;ctx.stroke();}
const flap=-.52+.42*Math.sin(k*TAU*1.35-1.1),span=155*(.34+.66*eo)*(.94+.06*Math.sin(wTime*8));
for(const side of[-1,1])drawPhoenixWing(ctx,side,span,flap,a);
for(let i=0;i<22;i++){const ph=(k*1.2+i/22)%1,x=Math.sin(ph*6+i*2.1)*(15+ph*78),y=12-ph*205;drawPhoenixFeather(ctx,x,y,13+(i%4)*3.5,Math.sin(wTime*3+i)*.42,a*(1-ph)*.9);}
ctx.restore();}
function drawSpawnScene(p,sk){
const k=clamp(1-p.spawnFx/.85,0,1),a=clamp(p.spawnFx/.85,0,1),col=sk.glow,theme=p.spawnTheme||skinTheme(sk.id),eo=easeOut(k);
ctx.save();ctx.globalCompositeOperation='lighter';
const g=ctx.createLinearGradient(0,22,0,-112);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.5,col);g.addColorStop(1,'rgba(255,255,255,0)');
ctx.globalAlpha=a*.28;ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(0,-38,20+eo*9,56+eo*18,0,0,TAU);ctx.fill();
ctx.globalAlpha=a*.55;ctx.strokeStyle=col;ctx.lineWidth=2;
for(let i=0;i<2;i++){ctx.beginPath();ctx.ellipse(0,12,17+eo*50+i*14,6+eo*17+i*5,0,0,TAU);ctx.stroke();}
ctx.restore();
if(theme==='heavy'){
const fall=clamp(k/.5,0,1),land=easeOut(fall),cy=-290*(1-land),open=clamp((k-.48)/.34,0,1);
ctx.save();ctx.globalCompositeOperation='lighter';
const heat=ctx.createRadialGradient(0,12,2,0,12,105);heat.addColorStop(0,'rgba(255,176,32,'+(a*.4*land).toFixed(3)+')');heat.addColorStop(1,'rgba(255,79,24,0)');
ctx.globalAlpha=1;ctx.fillStyle=heat;ctx.save();ctx.translate(0,12);ctx.scale(1,.42);ctx.beginPath();ctx.arc(0,0,105,0,TAU);ctx.fill();ctx.restore();ctx.restore();
ctx.save();ctx.translate(0,cy);ctx.rotate(Math.sin(wTime*5)*.05*(1-land));ctx.globalAlpha=a;
if(fall<1){ctx.save();ctx.globalCompositeOperation='lighter';for(let i=0;i<15;i++){const q=i/15;ctx.globalAlpha=a*(1-q)*.7;ctx.fillStyle=i%2?'#ffb020':'#ff6a2a';ctx.beginPath();ctx.ellipse(Math.sin(wTime*13+i)*3,34+q*112,17-q*11,30-q*18,0,0,TAU);ctx.fill();}ctx.restore();}
for(const side of[-1,1])for(let row=0;row<2;row++){ctx.save();ctx.translate(side*20,-8+row*28);ctx.rotate(side*(row?-.75:.75)*open);ctx.scale(side,1);
ctx.fillStyle=row?'#66512f':'#24508c';rr(ctx,-1,-8,42,16,3);ctx.fill();ctx.strokeStyle='#ffb020';ctx.lineWidth=1.6;ctx.stroke();
ctx.fillStyle='rgba(255,176,32,'+(.3+.45*open).toFixed(3)+')';ctx.fillRect(4,-2,30,4);ctx.restore();}
ctx.fillStyle='#16366c';rr(ctx,-23,-39,46,78,10);ctx.fill();ctx.strokeStyle='#ff5040';ctx.lineWidth=2.2;ctx.stroke();
ctx.fillStyle='#0b1c3a';rr(ctx,-15,-30,30,20,7);ctx.fill();ctx.strokeStyle='#3fd6ff';ctx.lineWidth=1.4;ctx.stroke();
ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=a*.6;ctx.fillStyle='#8fdcff';ctx.fillRect(-11,-26,22,5);ctx.restore();
ctx.globalAlpha=a;ctx.fillStyle='#ffb020';ctx.fillRect(-18,10,36,5);
for(const q of[[-12,-34],[12,-34],[-12,29],[12,29]])cir(ctx,q[0],q[1],1.7,'#d7a75c');ctx.restore();
if(k>.48){const q=clamp((k-.48)/.52,0,1);ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=a*(1-q*.4);ctx.strokeStyle='#d7a75c';ctx.lineWidth=2.5;ctx.beginPath();ctx.ellipse(0,12,35+q*95,13+q*34,0,0,TAU);ctx.stroke();
for(let i=0;i<18;i++){const ang=i*2.4,d=q*(35+(i%5)*18);ctx.globalAlpha=a*(1-q)*.7;ctx.fillStyle=i%2?'#8a7a5c':'#ffb020';ctx.beginPath();ctx.arc(Math.cos(ang)*d,12+Math.sin(ang)*d*.42,3+(i%3)*2,0,TAU);ctx.fill();}
ctx.restore();}}
else if(theme==='cyber'){
const dial=42+eo*40;
ctx.save();ctx.translate(0,12);ctx.scale(1,.42);ctx.globalCompositeOperation='lighter';
for(let i=0;i<4;i++){ctx.globalAlpha=a*(.75-i*.14);ctx.strokeStyle=i%2?'#b06bff':'#3fd6ff';ctx.lineWidth=2.4-i*.35;ctx.setLineDash(i===2?[6,8]:[]);const spin=wTime*(i%2?-.7:.7);ctx.beginPath();ctx.arc(0,0,dial*(.34+i*.22),spin,spin+TAU);ctx.stroke();}
ctx.setLineDash([]);ctx.globalAlpha=a*.85;ctx.lineWidth=1.6;
for(let i=0;i<24;i++){const ang=i*TAU/24,r=dial*(i%3?1.02:1.13);ctx.beginPath();ctx.moveTo(Math.cos(ang)*dial*.9,Math.sin(ang)*dial*.9);ctx.lineTo(Math.cos(ang)*r,Math.sin(ang)*r);ctx.stroke();}
for(let h=0;h<2;h++){const ang=wTime*(h?-.45:1.2)+h*2.1;ctx.globalAlpha=a*(h?.75:.95);ctx.strokeStyle=h?'#b06bff':'#dff6ff';ctx.lineWidth=h?2:3;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(Math.cos(ang)*dial*(h?.65:.86),Math.sin(ang)*dial*(h?.65:.86));ctx.stroke();}
cir(ctx,0,0,5,'#dff6ff');ctx.restore();
ctx.save();ctx.globalCompositeOperation='lighter';
for(let i=0;i<9;i++){const x=-44+i*11,sg=ctx.createLinearGradient(x,8,x,-62);sg.addColorStop(0,'rgba(63,214,255,0)');sg.addColorStop(.5,'rgba(63,214,255,.55)');sg.addColorStop(1,'rgba(176,107,255,0)');ctx.globalAlpha=a*(.2+.4*Math.abs(Math.sin(wTime*8+i)));ctx.fillStyle=sg;ctx.fillRect(x,-62,2.4,70);}
const sy=-64+eo*78;ctx.globalAlpha=a*.8;ctx.strokeStyle='#dff6ff';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-58,sy);ctx.lineTo(58+Math.sin(wTime*17)*8,sy);ctx.stroke();ctx.restore();}
else if(theme==='storm'){
ctx.save();ctx.globalCompositeOperation='lighter';
const boltA=a*(1-clamp((k-.42)/.35,0,1));
ctx.globalAlpha=boltA*.85;fxBolt(ctx,-8,-250,-2,-8,11,'rgba(63,214,255,.55)',12);
ctx.globalAlpha=boltA;fxBolt(ctx,-8,-250,-2,-8,11,'#dff6ff',4);
for(let b=0;b<4;b++){const sy=-185+b*42,sx=Math.sin(b*3.1+wTime*15)*7;ctx.globalAlpha=boltA*(.85-b*.12);fxBolt(ctx,sx,sy,sx+(b%2?80:-92),sy+58,6,b%2?'#9be7ff':'#ffffff',3-b*.4);}
ctx.save();ctx.translate(0,12);ctx.scale(1,.4);ctx.globalAlpha=a*(1-clamp((k-.7)/.3,0,1));ctx.strokeStyle='#dff6ff';ctx.lineWidth=2;const ice=42+eo*74;
for(let i=0;i<8;i++){const ang=i*TAU/8+wTime*.25;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(Math.cos(ang)*ice,Math.sin(ang)*ice);ctx.stroke();
for(let j=1;j<4;j++){const d=ice*(.25+j*.2),x=Math.cos(ang)*d,y=Math.sin(ang)*d;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+Math.cos(ang+.8)*d*.28,y+Math.sin(ang+.8)*d*.28);ctx.moveTo(x,y);ctx.lineTo(x+Math.cos(ang-.8)*d*.28,y+Math.sin(ang-.8)*d*.28);ctx.stroke();}}
ctx.restore();ctx.restore();}
else if(theme==='void'){
ctx.save();ctx.translate(0,12);ctx.scale(1,.44);
const vg=ctx.createRadialGradient(0,0,2,0,0,70+eo*28);vg.addColorStop(0,'rgba(0,0,0,.98)');vg.addColorStop(.52,'rgba(42,11,58,.9)');vg.addColorStop(1,'rgba(125,92,255,0)');
ctx.globalAlpha=a*.95;ctx.fillStyle=vg;ctx.beginPath();ctx.arc(0,0,70+eo*28,0,TAU);ctx.fill();ctx.globalCompositeOperation='lighter';
for(let i=0;i<5;i++){ctx.globalAlpha=a*(.8-i*.12);ctx.strokeStyle=i%2?'#ff3b30':'#b06bff';ctx.lineWidth=3-i*.4;const ang=wTime*(i%2?-.9:.9)+i*1.3;ctx.beginPath();ctx.arc(0,0,20+eo*(38+i*12),ang,ang+4.6);ctx.stroke();}
ctx.restore();
ctx.save();ctx.globalCompositeOperation='lighter';
for(let i=0;i<8;i++){const ph=(k+i/8)%1,x=(i%2?1:-1)*(14+ph*56),y=10-ph*120;ctx.globalAlpha=a*(1-ph)*.55;ctx.strokeStyle=i%3?'#7d5cff':'#b06bff';ctx.lineWidth=4-i*.25;ctx.beginPath();ctx.moveTo(x,y+28);ctx.quadraticCurveTo(x+(i%2?24:-24),y+10,x*.7,y-18);ctx.stroke();}
ctx.restore();}
else if(theme==='holy'){
ctx.save();ctx.globalCompositeOperation='lighter';
const hg=ctx.createLinearGradient(0,-260,0,20);hg.addColorStop(0,'rgba(255,246,200,0)');hg.addColorStop(.45,'rgba(255,210,63,.42)');hg.addColorStop(1,'rgba(255,255,255,.28)');
ctx.globalAlpha=a*.85;ctx.fillStyle=hg;ctx.beginPath();ctx.moveTo(-24-eo*26,-250);ctx.lineTo(24+eo*26,-250);ctx.lineTo(62+eo*28,16);ctx.lineTo(-62-eo*28,16);ctx.closePath();ctx.fill();
for(let i=0;i<7;i++){const x=-54+i*18;ctx.globalAlpha=a*(.2+.3*Math.abs(Math.sin(wTime*5+i)));ctx.strokeStyle=i%2?'#fff3c4':'#ffd23f';ctx.lineWidth=i%3?1:2;ctx.beginPath();ctx.moveTo(x,-248);ctx.lineTo(x*1.4,10);ctx.stroke();}
for(let i=0;i<3;i++){ctx.save();ctx.translate(0,-16-i*22);ctx.scale(1,.36);ctx.globalAlpha=a*(.8-i*.18);ctx.strokeStyle=i===1?'#ffffff':'#ffd23f';ctx.lineWidth=2-i*.4;const rad=24+eo*36+i*14,spin=wTime*(i%2?-.7:.7);ctx.beginPath();ctx.arc(0,0,rad,spin,spin+TAU);ctx.stroke();
for(let j=0;j<12;j++){const ang=spin+j*TAU/12;ctx.beginPath();ctx.moveTo(Math.cos(ang)*rad*.9,Math.sin(ang)*rad*.9);ctx.lineTo(Math.cos(ang)*rad*1.1,Math.sin(ang)*rad*1.1);ctx.stroke();}ctx.restore();}
ctx.restore();}
else if(theme==='rad'){
ctx.save();ctx.globalCompositeOperation='lighter';
for(let i=0;i<4;i++){const yy=12-i*22*(.4+eo*.6),rad=20+i*20+eo*18;ctx.globalAlpha=a*(.65-i*.13);ctx.strokeStyle=i%2?'#8dff3a':'#a8ff3a';ctx.lineWidth=2.6-i*.4;ctx.beginPath();ctx.ellipse(0,yy,rad,rad*.38,0,0,TAU);ctx.stroke();}
ctx.save();ctx.translate(0,12);ctx.scale(1,.44);ctx.rotate(wTime*.9);ctx.globalAlpha=a*.85;ctx.fillStyle='rgba(168,255,58,.82)';
for(let i=0;i<3;i++){const ang=i*TAU/3;ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,50+eo*12,ang-.42,ang+.42);ctx.closePath();ctx.fill();}
ctx.globalCompositeOperation='source-over';cir(ctx,0,0,15+eo*4,'#0d1a0b');ctx.restore();ctx.restore();}
else if(theme==='fire'){
ctx.save();ctx.globalCompositeOperation='lighter';
for(let s=0;s<3;s++)for(let j=0;j<48;j++){const q=j/47,ang=q*TAU*1.7+wTime*6+s*TAU/3,rad=12+q*(46+eo*38),x=Math.cos(ang)*rad,y=8+q*38-Math.sin(ang)*rad*.36-q*eo*36;
ctx.globalAlpha=a*(1-q)*.75;ctx.fillStyle=s===0?'#ffd23f':(s===1?'#ff6a2a':'#fff0b0');ctx.beginPath();ctx.arc(x,y,(4-q*3)*(1+eo*.3),0,TAU);ctx.fill();}
const fg=ctx.createLinearGradient(0,-68,0,16);fg.addColorStop(0,'rgba(255,106,42,0)');fg.addColorStop(.5,'rgba(255,176,32,.55)');fg.addColorStop(1,'rgba(255,246,200,.7)');
ctx.globalAlpha=a*.7;ctx.fillStyle=fg;ctx.beginPath();ctx.ellipse(0,-26,22+eo*12,54+eo*16,0,0,TAU);ctx.fill();ctx.restore();}
else{
const rx=66+eo*12;
ctx.save();ctx.translate(0,12);ctx.scale(1,.42);ctx.globalCompositeOperation='lighter';ctx.globalAlpha=a*.7;ctx.strokeStyle='#8dff3a';ctx.lineWidth=1.5;
ctx.beginPath();ctx.arc(0,0,rx,0,TAU);ctx.stroke();
ctx.save();ctx.beginPath();ctx.ellipse(0,0,rx,28,0,0,TAU);ctx.clip();
for(let x=-rx;x<=rx;x+=11){ctx.globalAlpha=a*(Math.abs(x)<2?.5:.24);ctx.beginPath();ctx.moveTo(x,-30);ctx.lineTo(x,30);ctx.stroke();}
for(let y=-28;y<=28;y+=9){ctx.globalAlpha=a*.24;ctx.beginPath();ctx.moveTo(-rx,y);ctx.lineTo(rx,y);ctx.stroke();}
ctx.restore();
ctx.globalAlpha=a*.85;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-rx,0);ctx.lineTo(-14,0);ctx.moveTo(14,0);ctx.lineTo(rx,0);ctx.moveTo(0,-30);ctx.lineTo(0,-14);ctx.moveTo(0,14);ctx.lineTo(0,30);ctx.stroke();
for(const s of[-1,1])for(const t of[-1,1]){ctx.beginPath();ctx.moveTo(s*rx*.78,t*28);ctx.lineTo(s*rx*.78,t*17);ctx.lineTo(s*rx*.62,t*17);ctx.stroke();}
ctx.restore();
ctx.save();ctx.globalCompositeOperation='lighter';const sy=-70+eo*92,sg=ctx.createLinearGradient(0,sy-9,0,sy+9);sg.addColorStop(0,'rgba(141,255,58,0)');sg.addColorStop(.5,'rgba(141,255,58,.4)');sg.addColorStop(1,'rgba(141,255,58,0)');
ctx.globalAlpha=a*.8;ctx.fillStyle=sg;ctx.fillRect(-74,sy-9,148,18);ctx.strokeStyle='#dfffb0';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(-74,sy);ctx.lineTo(74+Math.sin(wTime*18)*9,sy);ctx.stroke();ctx.restore();
ctx.save();for(let i=0;i<8;i++){const x=Math.sin(i*2.7)*(20+i*7),y=8+Math.cos(i*1.9)*(4+i*2);ctx.globalAlpha=a*.2;ctx.fillStyle=i%2?'#5a6a5a':'#3f4b42';ctx.beginPath();ctx.ellipse(x,y,16+eo*9,8+eo*5,0,0,TAU);ctx.fill();}ctx.restore();}}
function drawPlayer(){const p=player,sk=curSkin(),w=loadoutW()[curW];
ctx.save();ctx.translate(p.x,p.y);
if(p.phoenixRiseT>0)drawPhoenixRise(p,sk);
else if(p.spawnFx>0)drawSpawnScene(p,sk);
if(p.chillT>0){const k=clamp(p.chillT/2,0,1)*(.72+.28*Math.sin(wTime*5));
ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.3*k;
const fg=ctx.createRadialGradient(0,12,3,0,12,42);fg.addColorStop(0,'rgba(127,227,255,.5)');fg.addColorStop(1,'rgba(127,227,255,0)');
ctx.fillStyle=fg;ctx.beginPath();ctx.ellipse(0,12,42,20,0,0,TAU);ctx.fill();
ctx.strokeStyle='#9be7ff';ctx.lineWidth=1.4;
for(let i=0;i<3;i++){ctx.globalAlpha=.28*k*(1-i*.18);const rr=19+i*11+Math.sin(wTime*4+i)*3;ctx.beginPath();ctx.ellipse(0,14,rr,rr*.38,0,0,TAU);ctx.stroke();}
ctx.globalAlpha=.75*k;ctx.fillStyle='#dff3ff';
for(let i=0;i<8;i++){const ang=wTime*2+i*TAU/8,r=18+(i%3)*9,sx=Math.cos(ang)*r,sy=12+Math.sin(ang)*r*.34+Math.sin(wTime*6+i)*2;
ctx.beginPath();ctx.moveTo(sx,sy-2.4);ctx.lineTo(sx+2.4,sy);ctx.lineTo(sx,sy+2.4);ctx.lineTo(sx-2.4,sy);ctx.closePath();ctx.fill();}
ctx.restore();}
if(p.anchorT>0){const k=clamp(p.anchorT/3,0,1),pulse=.7+.3*Math.sin(wTime*7);
ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.9*k;
const ag=ctx.createRadialGradient(0,8,4,0,8,40);ag.addColorStop(0,'rgba(63,214,255,.04)');ag.addColorStop(.65,'rgba(63,214,255,'+(.18*k*pulse).toFixed(3)+')');ag.addColorStop(1,'rgba(63,214,255,0)');
ctx.fillStyle=ag;ctx.beginPath();ctx.ellipse(0,8,40,25,0,0,TAU);ctx.fill();
ctx.strokeStyle='#3fd6ff';ctx.lineWidth=1.8;
for(let i=0;i<3;i++){ctx.globalAlpha=k*(.85-i*.2)*pulse;ctx.beginPath();ctx.ellipse(0,8,27+i*6,11+i*5,wTime*(i%2?1.7:-1.6)+i*TAU/3,0,TAU);ctx.stroke();}
ctx.globalAlpha=k*.95;ctx.fillStyle='#dff3ff';
for(let i=0;i<6;i++){const a=wTime*2.2+i*TAU/6;ctx.beginPath();ctx.arc(Math.cos(a)*34,8+Math.sin(a)*16,1.7,0,TAU);ctx.fill();}
ctx.restore();}
if(p.inv>0&&Math.sin(wTime*30)>0)ctx.globalAlpha=.55;
if(p.dashT>0)ctx.rotate(Math.sin(wTime*40)*.05);
const pDying=(p===player&&mode==='dying'),pDeathProg=typeof deathT!=='undefined'?clamp(deathT/1.35,0,1):0;
const pReviving=!p.downed&&!p.dead&&typeof NET!=='undefined'&&NET.active&&!!NET.remotePlayers&&Array.from(NET.remotePlayers.values()).some(rp=>rp.downed&&dist2(p.x,p.y,rp.x,rp.y)<56*56);
const pVictory=!!(typeof run!=='undefined'&&run&&run.raidWon)||!!(isRaidRun()&&raidFloor&&raidFloor.final&&raidFloor.cleared);
drawDude(ctx,sk,p.step,p.dir,{w,rel:ws[curW].rel>0?1-ws[curW].rel/((w.rel*st.rel)||1):0,swing:p.sw?clamp(p.sw.t/p.sw.dur,0,1):0,swingSide:p.sw?p.sw.side||1:1,muz:p.muz,water:p.inWater,flash:p.flash,moving:Math.hypot(p.vx||0,p.vy||0)>15,dying:pDying,deathProg:pDeathProg,downed:!!p.downed,reviving:pReviving,victory:pVictory,dashing:(p.dashT||0)>0,shieldT:p.shieldT,dashCd:p.dashCd});
ctx.globalAlpha=1;
if(isRaidRun()&&raidFloor&&raidFloor.hostage&&raidFloor.hostage.rescued){
  const side=Math.cos(p.dir)<0?-1:1;
  ctx.save();ctx.translate(side*7,-17+Math.sin(p.step)*1.5);ctx.rotate(side*.08);ctx.scale(side*.6,.6);drawHostageBody();ctx.restore();
}
if(ws[curW].rel>0&&w.kind!=='beam'){const pr=1-ws[curW].rel/(w.rel*st.rel);
ctx.strokeStyle='rgba(6,12,7,.75)';ctx.lineWidth=4;ctx.beginPath();ctx.arc(0,-28,9,0,TAU);ctx.stroke();
ctx.strokeStyle='#ffb020';ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,-28,9,-Math.PI/2,-Math.PI/2+pr*TAU);ctx.stroke();}
if(p.downed){ctx.globalAlpha=1;ctx.textAlign='center';ctx.font='700 11px Rubik,sans-serif';ctx.fillStyle='#ff4757';ctx.fillText('🆘 '+Math.ceil(p.downT||0)+'с',0,-44);if((p.reviveProg||0)>0){ctx.strokeStyle='#46e08a';ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,20,-Math.PI/2,-Math.PI/2+TAU*clamp(p.reviveProg,0,1));ctx.stroke();}}
ctx.restore();}
function drawAlly(rp){
  if(!rp||rp.dead)return;
  const sk=SMAP[rp.skin]||SKINS[0];
  const w=WMAP[(rp.loadout&&rp.loadout[rp.curW])||'pistol']||WMAP.pistol||WEAPONS[0];
  const sw=rp.sw?clamp(rp.sw.t/(rp.sw.dur||0.25),0,1):0;
  ctx.save();ctx.translate(rp.x,rp.y);
  if(rp.downed)ctx.globalAlpha=.65;
  const rpReviving=!rp.downed&&!rp.dead&&typeof NET!=='undefined'&&NET.active&&!!NET.remotePlayers&&Array.from(NET.remotePlayers.values()).some(r=>r!==rp&&r.downed&&dist2(rp.x,rp.y,r.x,r.y)<56*56);
  const rpVictory=!!(typeof run!=='undefined'&&run&&run.raidWon)||!!(isRaidRun()&&raidFloor&&raidFloor.final&&raidFloor.cleared);
  drawDude(ctx,sk,rp.step,rp.dir,{w,rel:0,swing:sw,swingSide:rp.sw?rp.sw.side||1:1,muz:rp.muz,water:rp.inWater,flash:rp.flash,moving:Math.hypot(rp.vx||0,rp.vy||0)>15,dying:false,deathProg:0,downed:!!rp.downed,reviving:rpReviving,victory:rpVictory,dashing:(rp.dashT||0)>0,shieldT:rp.shieldT,dashCd:rp.dashCd});
  ctx.globalAlpha=1;
  const name=String(rp.name||'Игрок').slice(0,20);
  const pct=clamp((rp.hp||0)/Math.max(1,rp.maxhp||1),0,1),bw=32;
  ctx.textAlign='center';ctx.textBaseline='alphabetic';
  ctx.font='700 9px Rubik,sans-serif';
  ctx.strokeStyle='rgba(6,12,7,.85)';ctx.lineWidth=3;ctx.strokeText(name,0,-33);
  ctx.fillStyle=rp.downed?'#ff9a9a':'#dff6ff';ctx.fillText(name,0,-33);
  ctx.fillStyle='rgba(6,12,7,.85)';ctx.fillRect(-bw/2,-27,bw,3.5);
  ctx.fillStyle=rp.downed?'#ff4757':(pct>.5?'#46e08a':pct>.25?'#ffb020':'#ff4757');
  ctx.fillRect(-bw/2,-27,Math.max(1,bw*pct),3.5);
  if(rp.downed){ctx.font='700 10px Rubik,sans-serif';ctx.fillStyle='#ff4757';ctx.fillText('🆘 '+Math.ceil(rp.downT||0)+'с',0,-42);if((rp.reviveProg||0)>0){ctx.strokeStyle='#46e08a';ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,20,-Math.PI/2,-Math.PI/2+TAU*clamp(rp.reviveProg,0,1));ctx.stroke();}}
  ctx.textAlign='left';
  ctx.restore();
}
function drawPings(){
  if(typeof pings==='undefined'||!Array.isArray(pings)||!pings.length)return;
  for(const pg of pings){
    const a=clamp(pg.life/0.6,0,1),pulse=.6+.4*Math.sin(wTime*6);
    ctx.save();ctx.globalAlpha=a;
    ctx.strokeStyle=pg.col||'#ffd23f';ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(pg.x,pg.y,16+6*pulse,0,TAU);ctx.stroke();
    ctx.globalAlpha=a*.35;ctx.fillStyle=pg.col||'#ffd23f';ctx.beginPath();ctx.arc(pg.x,pg.y,16,0,TAU);ctx.fill();
    ctx.globalAlpha=a;ctx.fillStyle='#e9fbff';ctx.font='700 10px Rubik,sans-serif';ctx.textAlign='center';
    ctx.strokeStyle='rgba(6,12,7,.85)';ctx.lineWidth=3;ctx.strokeText(pg.name,pg.x,pg.y-26);ctx.fillText(pg.name,pg.x,pg.y-26);
    ctx.textAlign='left';ctx.restore();
  }
}
