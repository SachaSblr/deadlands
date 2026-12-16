"use strict";
const NEW_SKIN_IDS={valkyrie:1,silver:1,madmax:1,witcher:1,sarah:1,gigachad:1,hunk:1,malenia:1,neo:1,isaac:1,doomguy:1,guts:1,freeman:1,vergil:1};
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
let col,row;const noGun=!!(o.dying||o.downed||o.reviving);
const skillAnim=!!(o.shieldT>0||(o.dashCd!==undefined&&typeof st!=='undefined'&&typeof S!=='undefined'&&S.skill!=='dash'&&((st.dashCd||0)-o.dashCd)<0.25));
if(rows>=11&&o.dying){row=9;col=Math.min(7,Math.floor((o.deathProg||0)*8));}
else if(rows>=11&&o.downed){row=10;col=Math.floor(wTime*3.5)%4;}
else if(rows>=11&&o.reviving){row=10;col=4+(Math.floor(wTime*5)%4);}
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
drawDude(ctx,sk,p.step,p.dir,{w,rel:ws[curW].rel>0?1-ws[curW].rel/((w.rel*st.rel)||1):0,swing:p.sw?clamp(p.sw.t/p.sw.dur,0,1):0,swingSide:p.sw?p.sw.side||1:1,muz:p.muz,water:p.inWater,flash:p.flash,moving:Math.hypot(p.vx||0,p.vy||0)>15,dying:pDying,deathProg:pDeathProg,downed:!!p.downed,reviving:pReviving,dashing:(p.dashT||0)>0,shieldT:p.shieldT,dashCd:p.dashCd});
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
  drawDude(ctx,sk,rp.step,rp.dir,{w,rel:0,swing:sw,swingSide:rp.sw?rp.sw.side||1:1,muz:rp.muz,water:rp.inWater,flash:rp.flash,moving:Math.hypot(rp.vx||0,rp.vy||0)>15,dying:false,deathProg:0,downed:!!rp.downed,reviving:rpReviving,dashing:(rp.dashT||0)>0,shieldT:rp.shieldT,dashCd:rp.dashCd});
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
// SEC: необязательный параметр c — рисование в локальный контекст (для bestiary), глобал ctx восстанавливается гарантированно
function drawBoss(e,c){if(c&&c!==ctx){const _prev=ctx;ctx=c;try{return drawBoss(e);}finally{ctx=_prev;}}const R=e.r/16,bob=Math.sin(e.step)*2.4,dir=Math.atan2(player.y-e.y,player.x-e.x),perp=dir+Math.PI/2,so=Math.sin(e.step)*5*R,cy=bob,ex=Math.cos(dir)*e.r*.16,ey=Math.sin(dir)*e.r*.16;
ctx.save();ctx.translate(e.x,e.y);
if(e.spawnT>0){const p=1-e.spawnT/1.1;ctx.globalAlpha=p;ctx.scale(.5+.5*p,.5+.5*p);}
ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.16+.08*Math.sin(wTime*3);ctx.fillStyle=e.col;
ctx.beginPath();ctx.arc(0,-6,e.r*1.5,0,TAU);ctx.fill();ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
ovenAura(e,e.r*.95,-6);
ctx.fillStyle='rgba(10,22,10,.55)';ctx.beginPath();ctx.ellipse(4,13*R,e.r*1.05,e.r*.5,0,0,TAU);ctx.fill();
ctx.fillStyle='#2b3242';ctx.fillRect(-9*R,7*R+bob,7*R,11*R+so);ctx.fillRect(2*R,7*R+bob,7*R,11*R-so);
if(e.boss==='butcher'){
dxChain(ctx,-e.r*.75,cy-e.r*.55,e.r*.25,cy-e.r*1.1,'#9aa3ab',2.2);
ctx.fillStyle=e.shirt;ctx.beginPath();ctx.ellipse(0,cy,e.r*.85,e.r*.95,0,0,TAU);ctx.fill();ctx.strokeStyle='rgba(10,16,10,.7)';ctx.lineWidth=2;ctx.stroke();
poly(ctx,[[-e.r*.55,cy-e.r*.35],[e.r*.55,cy-e.r*.35],[e.r*.7,cy+e.r*.9],[-e.r*.7,cy+e.r*.9]],'#4a2d26','rgba(15,10,8,.8)',2);
ctx.strokeStyle='#6b4235';ctx.lineWidth=3*R;ln(ctx,-e.r*.45,cy-e.r*.5,e.r*.5,cy+e.r*.4,'#6b4235',3*R);ln(ctx,e.r*.45,cy-e.r*.5,-e.r*.5,cy+e.r*.4,'#6b4235',3*R);
dxSplatter(ctx,-e.r*.2,cy+e.r*.25,e.r*.22);
const hands=dxBossArms(ctx,e,R,cy,dir,perp,'#8a6b52',6.5*R);
cir(ctx,0,cy-e.r*.85,e.r*.42,e.skin,'rgba(10,16,10,.6)',2);
poly(ctx,[[-e.r*.32,cy-e.r*.78],[e.r*.32,cy-e.r*.78],[e.r*.24,cy-e.r*.58],[-e.r*.24,cy-e.r*.58]],'#aeb8c2','#4b555e',1.6);
dxBolt(ctx,-e.r*.24,cy-e.r*.7,.08*e.r);dxBolt(ctx,e.r*.24,cy-e.r*.7,.08*e.r);
dxGlow(ctx,ex-e.r*.15,cy-e.r*.95+ey,e.r*.1,'#ff5040',.8);dxGlow(ctx,ex+e.r*.15,cy-e.r*.95+ey,e.r*.1,'#ff5040',.8);
for(const h of hands)cir(ctx,h[0],h[1],2.6*R,'rgba(135,25,25,.85)');
ctx.save();ctx.translate(Math.cos(dir)*e.r*.95,cy+Math.sin(dir)*e.r*.55);ctx.rotate(dir);
gripC(ctx,-e.r*.35,0,e.r*.55,e.r*.3,0,'#2a1712','#4a2a20');
poly(ctx,[[e.r*.1,-e.r*.22],[e.r*1.25,-e.r*.34],[e.r*1.55,0],[e.r*1.25,e.r*.34],[e.r*.1,e.r*.22]],'#cfd7df','#56616b',2);
ctx.strokeStyle='#8d1f1b';ctx.lineWidth=2*R;ln(ctx,e.r*.25,0,e.r*1.25,0,'#8d1f1b',2*R);
ctx.strokeStyle='#eef4f8';ctx.lineWidth=.9;for(let i=0;i<5;i++){const x=e.r*.35+i*e.r*.2;ln(ctx,x,-e.r*.3,x+e.r*.06,-e.r*.2,'#eef4f8',.9);ln(ctx,x,e.r*.3,x+e.r*.06,e.r*.2,'#eef4f8',.9);}
dxSplatter(ctx,e.r*.8,0,e.r*.22);ctx.restore();
}
else if(e.boss==='hive'){
dxHex(ctx,0,cy-e.r*.45,e.r*1.22,'#3a2445','#160f1c',3);
for(let i=0;i<7;i++){const a=e.ph+i*TAU/7,cx=Math.cos(a)*e.r*.62,cyy=cy-e.r*.45+Math.sin(a)*e.r*.62;
dxHex(ctx,cx,cyy,e.r*.28,'rgba(176,107,255,'+(.35+.3*Math.sin(wTime*4+i))+')','rgba(90,50,120,.85)',1);dxGlow(ctx,cx,cyy,e.r*.24,'#b06bff',.35);}
ctx.strokeStyle='rgba(180,255,80,.8)';ctx.lineWidth=2;
for(let i=0;i<3;i++){const x=(-.6+i*.6)*e.r,y=cy+e.r*.45;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+Math.sin(wTime*3+i)*2,y+e.r*.35);ctx.stroke();cir(ctx,x+Math.sin(wTime*3+i)*2,y+e.r*.4,e.r*.07,'#b8ff4f');}
ctx.fillStyle=e.shirt;ctx.beginPath();ctx.ellipse(0,cy,e.r*.72,e.r*.9,0,0,TAU);ctx.fill();ctx.strokeStyle='#26331c';ctx.lineWidth=2;ctx.stroke();
const hands=dxBossArms(ctx,e,R,cy,dir,perp,'#6d8f52',5*R);
cir(ctx,0,cy-e.r*.82,e.r*.4,'#8fae69','rgba(10,16,10,.6)',2);
poly(ctx,[[e.r*.1,cy-e.r*.72],[e.r*.62,cy-e.r*.8],[e.r*.2,cy-e.r*.52]],'#5d7a3c','#27331c',1.4);
poly(ctx,[[e.r*.1,cy-e.r*.52],[e.r*.62,cy-e.r*.44],[e.r*.2,cy-e.r*.72]],'#5d7a3c','#27331c',1.4);
dxGlow(ctx,ex,cy-e.r*.9+ey,e.r*.12,'#c8ff5a',.85);
}
else if(e.boss==='colossus'){
ctx.fillStyle='#3f4a55';ctx.beginPath();ctx.ellipse(0,cy,e.r*.9,e.r*.98,0,0,TAU);ctx.fill();ctx.strokeStyle='#1a2028';ctx.lineWidth=2.4;ctx.stroke();
for(let i=0;i<3;i++){rr(ctx,-e.r*.72,cy-e.r*.5+i*e.r*.42,e.r*1.44,e.r*.32,4);ctx.fillStyle=i%2?'#596675':'#6b7886';ctx.fill();ctx.strokeStyle='#26303a';ctx.lineWidth=1.4;ctx.stroke();dxBolt(ctx,-e.r*.6,cy-e.r*.34+i*e.r*.42,.08*e.r);dxBolt(ctx,e.r*.6,cy-e.r*.34+i*e.r*.42,.08*e.r);}
dxGlow(ctx,0,cy,e.r*.42,'#5fd0ff',.55+.25*Math.sin(wTime*5));cir(ctx,0,cy,e.r*.28,'#1c5f82','#9be7ff',2);cir(ctx,0,cy,e.r*.14,'#9be7ff');
for(const s of[-1,1]){poly(ctx,[[s*e.r*.55,cy-e.r*.65],[s*e.r*1.05,cy-e.r*.5],[s*e.r*1.1,cy-e.r*.1],[s*e.r*.6,cy-e.r*.2]],'#737f8b','#242c34',1.6);dxBolt(ctx,s*e.r*.82,cy-e.r*.4,.09*e.r);}
const hands=dxBossArms(ctx,e,R,cy,dir,perp,'#69737d',7.5*R);
ctx.fillStyle='#98a3ae';ctx.beginPath();ctx.arc(0,cy-e.r*.85,e.r*.4,0,TAU);ctx.fill();ctx.strokeStyle='#1a2028';ctx.lineWidth=2;ctx.stroke();
ctx.fillStyle='#9be7ff';ctx.fillRect(-e.r*.25,cy-e.r*.93,e.r*.5,e.r*.14);
for(const h of hands){ctx.save();ctx.translate(h[0],h[1]);ctx.rotate(dir);
rr(ctx,-e.r*.2,-e.r*.17,e.r*.75,e.r*.34,3);ctx.fillStyle='#4a555f';ctx.fill();ctx.strokeStyle='#1d242b';ctx.lineWidth=1.4;ctx.stroke();
ctx.fillStyle='#85919c';ctx.fillRect(e.r*.45,-e.r*.1,e.r*.85,e.r*.2);
ctx.strokeStyle='#2a323a';ctx.lineWidth=2;ctx.strokeRect(e.r*.45,-e.r*.1,e.r*.85,e.r*.2);
if(e.wind>0||e.chg>0)dxGlow(ctx,e.r*1.35,0,e.r*.2,'#9be7ff',.8);
ctx.restore();}
}
else if(e.boss==='frostlord'){
poly(ctx,[[-e.r*.8,cy-e.r*.5],[0,cy-e.r*1.15],[e.r*.8,cy-e.r*.5],[e.r*1.05,cy+e.r],[0,cy+e.r*.8],[-e.r*1.05,cy+e.r]],'rgba(200,235,250,.95)','#4b7f9e',2);
ctx.fillStyle=e.shirt;ctx.beginPath();ctx.ellipse(0,cy,e.r*.78,e.r*.92,0,0,TAU);ctx.fill();ctx.strokeStyle='#4b7f9e';ctx.lineWidth=2;ctx.stroke();
ctx.strokeStyle='rgba(235,252,255,.9)';ctx.lineWidth=1.4;for(let i=0;i<5;i++){const a=e.ph+i*1.3,x=Math.cos(a)*e.r*.5,y=cy+Math.sin(a)*e.r*.55;ln(ctx,x-e.r*.12,y,x+e.r*.12,y,'rgba(235,252,255,.9)',1.4);ln(ctx,x,y-e.r*.12,x,y+e.r*.12,'rgba(235,252,255,.9)',1.4);}
const hands=dxBossArms(ctx,e,R,cy,dir,perp,'#a8c8d8',5.5*R);
cir(ctx,0,cy-e.r*.85,e.r*.38,e.skin,'rgba(10,16,10,.6)',2);
for(let i=-2;i<=2;i++)dxCrystal(ctx,i*e.r*.19,cy-e.r*1.12,(e.r*(.35+.22*Math.abs(i))),e.r*.1,'#d9f6ff');
const h=hands[1]||hands[0];ctx.save();ctx.translate(h[0],h[1]);ctx.rotate(-.5+Math.sin(wTime*.8)*.06);
ctx.strokeStyle='#7a5a43';ctx.lineWidth=4*R;ln(ctx,0,e.r*.5,e.r*1.25,-e.r*.9,'#7a5a43',4*R);
ctx.save();ctx.translate(e.r*1.25,-e.r*.9);ctx.rotate(wTime*.8);dxCrystal(ctx,0,0,e.r*.55,e.r*.16,'#bfeaff');dxGlow(ctx,0,-e.r*.28,e.r*.3,'#7fe3ff',.6+.25*Math.sin(wTime*4));ctx.restore();ctx.restore();
}
else if(e.boss==='pyro'){
for(const s of[-1,1]){ctx.save();ctx.translate(s*e.r*.52,cy-e.r*.25);ctx.rotate(s*.16);
rr(ctx,-e.r*.2,-e.r*.6,e.r*.4,e.r*1.2,8);ctx.fillStyle='#8d2f1c';ctx.fill();ctx.strokeStyle='#ff7a2a';ctx.lineWidth=2;ctx.stroke();
ctx.fillStyle='#ffd23f';ctx.fillRect(-e.r*.18,-e.r*.3,e.r*.36,e.r*.12);ctx.fillRect(-e.r*.18,e.r*.16,e.r*.36,e.r*.12);ctx.restore();}
ctx.fillStyle=e.shirt;ctx.beginPath();ctx.ellipse(0,cy,e.r*.82,e.r*.94,0,0,TAU);ctx.fill();ctx.strokeStyle='#2a1a14';ctx.lineWidth=2;ctx.stroke();
ctx.strokeStyle='#ff7a2a';ctx.lineWidth=2.4*R;ln(ctx,-e.r*.5,cy-e.r*.3,e.r*.5,cy+e.r*.2,'#ff7a2a',2.4*R);
const hands=dxBossArms(ctx,e,R,cy,dir,perp,'#7a3a26',6*R);
dxSkull(ctx,0,cy-e.r*.85,e.r*.4,'#ded4bd');
dxGlow(ctx,ex-e.r*.15,cy-e.r*.95+ey,e.r*.14,'#ff8a2a',.9);dxGlow(ctx,ex+e.r*.15,cy-e.r*.95+ey,e.r*.14,'#ff8a2a',.9);
for(let i=0;i<4;i++)dxSpike(ctx,(i-1.5)*e.r*.18,cy-e.r*1.15,(.25+.1*Math.sin(wTime*8+i))*e.r,e.r*.08,'#ffb020');
for(const h of hands){ctx.save();ctx.translate(h[0],h[1]);ctx.rotate(dir);
rr(ctx,-e.r*.16,-e.r*.14,e.r*.55,e.r*.28,3);ctx.fillStyle='#4b4f54';ctx.fill();ctx.strokeStyle='#202428';ctx.lineWidth=1.2;ctx.stroke();
ctx.fillStyle='#ff8a2a';poly(ctx,[[e.r*.35,-e.r*.1],[e.r*(e.wind>0?1.15:.75),0],[e.r*.35,e.r*.1]],'rgba(255,122,42,.85)');
dxGlow(ctx,e.r*.55,0,e.r*.22,'#ffd23f',e.wind>0?.9:.45);ctx.restore();}
}
else if(e.boss==='necromancer'){
poly(ctx,[[-e.r*.72,cy-e.r*.5],[0,cy-e.r*1.15],[e.r*.72,cy-e.r*.5],[e.r*1.05,cy+e.r],[0,cy+e.r*.85],[-e.r*1.05,cy+e.r]],'#1d1230','#0a0712',2);
ctx.fillStyle=e.shirt;ctx.beginPath();ctx.ellipse(0,cy,e.r*.75,e.r*.9,0,0,TAU);ctx.fill();ctx.strokeStyle='#7d5cff';ctx.lineWidth=2;ctx.stroke();
ctx.strokeStyle='#a978ff';ctx.lineWidth=1.6;for(let i=0;i<5;i++){const a=e.ph+i*1.3,x=Math.cos(a)*e.r*.45,y=cy+Math.sin(a)*e.r*.5;ctx.beginPath();ctx.arc(x,y,e.r*.07,a,a+2.2);ctx.stroke();}
const hands=dxBossArms(ctx,e,R,cy,dir,perp,'#6b5a82',5*R);
dxSkull(ctx,0,cy-e.r*.85,e.r*.4,'#cfc7b4');
poly(ctx,[[-e.r*.3,cy-e.r*1.1],[-e.r*.5,cy-e.r*1.55],[-e.r*.14,cy-e.r*1.18]],'#cfc7b4','#0a0712',1.2);
poly(ctx,[[e.r*.3,cy-e.r*1.1],[e.r*.5,cy-e.r*1.55],[e.r*.14,cy-e.r*1.18]],'#cfc7b4','#0a0712',1.2);
dxGlow(ctx,ex-e.r*.14,cy-e.r*.94+ey,e.r*.1,'#b06bff',.8);dxGlow(ctx,ex+e.r*.14,cy-e.r*.94+ey,e.r*.1,'#b06bff',.8);
for(let i=0;i<3;i++){const a=wTime*.9+i*TAU/3;dxSkull(ctx,Math.cos(a)*e.r*.95,cy-e.r*.75+Math.sin(a)*e.r*.6,e.r*.13,'#cfc7b4');}
const h=hands[1]||hands[0];ctx.save();ctx.translate(h[0],h[1]);ctx.rotate(-.3);
ctx.strokeStyle='#d8cdb0';ctx.lineWidth=3.4*R;ln(ctx,0,e.r*.5,e.r*1.3,-e.r*1.05,'#d8cdb0',3.4*R);
ctx.save();ctx.translate(e.r*1.3,-e.r*1.05);dxGlow(ctx,0,0,e.r*.34,'#b06bff',.65+.25*Math.sin(wTime*5));cir(ctx,0,0,e.r*.2,'#4a167f','#b06bff',2);ctx.strokeStyle='#d7a8ff';ctx.lineWidth=1.6;ctx.beginPath();ctx.arc(0,0,e.r*.28,wTime,wTime+2.4);ctx.stroke();ctx.restore();ctx.restore();
}
else if(e.boss==='behemoth'){
for(let i=0;i<4;i++){ctx.save();ctx.translate((i-1.5)*e.r*.4,cy-e.r*.45);ctx.rotate((i-1.5)*.12);
rr(ctx,-e.r*.18,-e.r*.55,e.r*.36,e.r*1.1,5);ctx.fillStyle=i%2?'#7a6a3a':'#8c7a42';ctx.fill();ctx.strokeStyle='#3a3220';ctx.lineWidth=1.4;ctx.stroke();dxBolt(ctx,0,-e.r*.36,.07*e.r);dxBolt(ctx,0,e.r*.36,.07*e.r);ctx.restore();}
ctx.fillStyle=e.shirt;ctx.beginPath();ctx.ellipse(0,cy,e.r*.95,e.r*1.05,0,0,TAU);ctx.fill();ctx.strokeStyle='#332c1b';ctx.lineWidth=2.4;ctx.stroke();
for(const s of[-1,1]){poly(ctx,[[s*e.r*.62,cy-e.r*.7],[s*e.r*1.1,cy-e.r*.5],[s*e.r*1.15,cy],[s*e.r*.68,cy-e.r*.15]],'#6f6337','#332c1b',1.6);dxBolt(ctx,s*e.r*.9,cy-e.r*.4,.09*e.r);}
const hands=dxBossArms(ctx,e,R,cy,dir,perp,'#6d6238',8*R);
ctx.fillStyle=e.skin;ctx.beginPath();ctx.ellipse(0,cy-e.r*.82,e.r*.48,e.r*.4,0,0,TAU);ctx.fill();ctx.strokeStyle='#332c1b';ctx.lineWidth=2;ctx.stroke();
ctx.fillStyle=shade(e.skin,.7);rr(ctx,-e.r*.3,cy-e.r*.62,e.r*.6,e.r*.3,6);ctx.fill();
ctx.strokeStyle='#e6dcc0';ctx.lineWidth=3*R;ctx.lineCap='round';
ctx.beginPath();ctx.moveTo(-e.r*.3,cy-e.r*.65);ctx.quadraticCurveTo(-e.r*.75,cy-e.r*.35,-e.r*.42,cy-e.r*.05);ctx.stroke();
ctx.beginPath();ctx.moveTo(e.r*.3,cy-e.r*.65);ctx.quadraticCurveTo(e.r*.75,cy-e.r*.35,e.r*.42,cy-e.r*.05);ctx.stroke();ctx.lineCap='butt';
dxGlow(ctx,ex-e.r*.16,cy-e.r*.92+ey,e.r*.1,'#ffb020',.8);dxGlow(ctx,ex+e.r*.16,cy-e.r*.92+ey,e.r*.1,'#ffb020',.8);
for(const h of hands){cir(ctx,h[0],h[1],e.r*.24,'#5d542f','#2c2618',2);for(let i=0;i<5;i++){const a=i*TAU/5;dxSpike(ctx,h[0]+Math.cos(a)*e.r*.2,h[1]+Math.sin(a)*e.r*.2,e.r*.22,e.r*.07,'#b7ab7e');}}
}
else if(e.boss==='storm'){
for(const s of[-1,1]){ctx.save();ctx.translate(s*e.r*.72,cy-e.r*.62);
for(let j=0;j<3;j++){ctx.strokeStyle='#c07b3a';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(0,-j*e.r*.17,e.r*(.24-j*.04),e.r*.07,0,0,TAU);ctx.stroke();dxGlow(ctx,0,-j*e.r*.17,e.r*.13,'#9be7ff',.35);}
ctx.restore();}
ctx.strokeStyle='#dff3ff';ctx.lineWidth=2.4;ctx.beginPath();ctx.moveTo(-e.r*.72,cy-e.r*.95);
for(let i=1;i<6;i++){const p=i/6,x=-e.r*.72+e.r*1.44*p,y=cy-e.r*.95+Math.sin(wTime*18+i)*e.r*.12;ctx.lineTo(x,y);}
ctx.lineTo(e.r*.72,cy-e.r*.95);ctx.stroke();
ctx.fillStyle='#4a5360';ctx.beginPath();ctx.ellipse(0,cy,e.r*.84,e.r*.95,0,0,TAU);ctx.fill();ctx.strokeStyle='#9be7ff';ctx.lineWidth=2;ctx.stroke();
const hands=dxBossArms(ctx,e,R,cy,dir,perp,'#7c8794',6.5*R);
cir(ctx,0,cy-e.r*.85,e.r*.38,e.skin,'rgba(10,16,10,.6)',2);
for(let i=-2;i<=2;i++)dxCrystal(ctx,i*e.r*.18,cy-e.r*1.12,e.r*(.3+.12*Math.abs(i)),e.r*.08,'#dff3ff');
dxGlow(ctx,ex,cy-e.r*.93+ey,e.r*.16,'#9be7ff',.8);
const h=hands[1]||hands[0];ctx.save();ctx.translate(h[0],h[1]);ctx.rotate(dir);
ctx.strokeStyle='#7a5a43';ctx.lineWidth=4*R;ln(ctx,-e.r*.3,0,e.r*1.2,0,'#7a5a43',4*R);
poly(ctx,[[e.r*.9,-e.r*.32],[e.r*1.45,-e.r*.4],[e.r*1.65,0],[e.r*1.45,e.r*.4],[e.r*.9,e.r*.32]],'#b7c2cc','#3a444d',2);
dxGlow(ctx,e.r*1.35,0,e.r*.32,'#9be7ff',.55+.35*Math.abs(Math.sin(wTime*12)));
for(let i=0;i<4;i++){const a=wTime*14+i*TAU/4;dxGlow(ctx,e.r*1.45+Math.cos(a)*e.r*.3,Math.sin(a)*e.r*.3,.06*e.r,'#dff3ff',.9);}
ctx.restore();
}
else if(e.boss==='plague'){
ctx.fillStyle='#2f3d1c';ctx.beginPath();ctx.ellipse(0,cy-e.r*1.25,e.r*.95,e.r*.22,0,0,TAU);ctx.fill();ctx.strokeStyle='#141c0d';ctx.lineWidth=2;ctx.stroke();
rr(ctx,-e.r*.4,cy-e.r*1.62,e.r*.8,e.r*.42,6);ctx.fillStyle='#3a4a22';ctx.fill();ctx.strokeStyle='#141c0d';ctx.lineWidth=2;ctx.stroke();
ctx.fillStyle=e.shirt;ctx.beginPath();ctx.ellipse(0,cy,e.r*.78,e.r*.94,0,0,TAU);ctx.fill();ctx.strokeStyle='#141c0d';ctx.lineWidth=2;ctx.stroke();
for(let i=0;i<4;i++)cir(ctx,0,cy-e.r*.5+i*e.r*.35,e.r*.045,'#c8a646');
const hands=dxBossArms(ctx,e,R,cy,dir,perp,'#7d8c58',5.5*R);
for(const s of[-1,0,1]){rr(ctx,s*e.r*.28-e.r*.1,cy-e.r*.32,e.r*.2,e.r*.42,5);ctx.fillStyle='rgba(168,216,79,.85)';ctx.fill();ctx.strokeStyle='#1d2a12';ctx.lineWidth=1;ctx.stroke();dxGlow(ctx,s*e.r*.28,cy-e.r*.12,e.r*.14,'#a8d84f',.5);}
ctx.save();ctx.translate(0,cy-e.r*.85);ctx.rotate(dir);
poly(ctx,[[-e.r*.25,-e.r*.2],[e.r*.45,-e.r*.12],[e.r*.78,0],[e.r*.45,e.r*.12],[-e.r*.25,e.r*.2]],'#4a4f38','#151a10',1.6);
cir(ctx,-e.r*.1,-e.r*.22,e.r*.13,'#a8d84f','#151a10',1.2);cir(ctx,-e.r*.1,e.r*.22,e.r*.13,'#a8d84f','#151a10',1.2);dxGlow(ctx,-e.r*.1,-e.r*.22,e.r*.1,'#d6ff6b',.8);dxGlow(ctx,-e.r*.1,e.r*.22,e.r*.1,'#d6ff6b',.8);ctx.restore();
const h=hands[1]||hands[0];ctx.save();ctx.translate(h[0],h[1]);ctx.rotate(-.35);
ctx.strokeStyle='#6d4a2f';ctx.lineWidth=4*R;ln(ctx,0,e.r*.6,e.r*1.25,-e.r*.9,'#6d4a2f',4*R);
ctx.save();ctx.translate(e.r*1.25,-e.r*.9);poly(ctx,[[-e.r*.2,0],[e.r*.2,0],[e.r*.12,e.r*.3],[-e.r*.12,e.r*.3]],'#4a5550','#172019',1.4);
dxGlow(ctx,0,-e.r*.1,e.r*.25,'#a8d84f',.5+.25*Math.sin(wTime*4));for(let i=0;i<3;i++){const a=wTime*2+i*TAU/3;cir(ctx,Math.cos(a)*e.r*.22,-e.r*.3-Math.sin(a)*e.r*.25,e.r*.06,'rgba(168,216,79,.7)');}ctx.restore();ctx.restore();
}
else{
for(const s of[-1,1])poly(ctx,[[s*e.r*.55,cy-e.r*.6],[s*e.r*1.35,cy-e.r*1.1],[s*e.r*1.15,cy+e.r*.15],[s*e.r*.6,cy+e.r*.55]],'#394452','#151c25',2);
ctx.fillStyle='#687482';ctx.beginPath();ctx.ellipse(0,cy,e.r*.9,e.r*.98,0,0,TAU);ctx.fill();ctx.strokeStyle='#151c25';ctx.lineWidth=2.4;ctx.stroke();
for(let i=0;i<3;i++){rr(ctx,-e.r*.55,cy-e.r*.5+i*e.r*.42,e.r*1.1,e.r*.3,4);ctx.fillStyle=i%2?'#7d8996':'#8b97a4';ctx.fill();ctx.strokeStyle='#242d37';ctx.lineWidth=1.2;ctx.stroke();dxBolt(ctx,-e.r*.42,cy-e.r*.35+i*e.r*.42,.06*e.r);dxBolt(ctx,e.r*.42,cy-e.r*.35+i*e.r*.42,.06*e.r);}
for(let i=-1;i<=1;i++){dxGlow(ctx,0,cy+i*e.r*.35,e.r*.22,i===0?'#ff4fa0':'#9be7ff',.6+.25*Math.sin(wTime*6+i));cir(ctx,0,cy+i*e.r*.35,e.r*.13,i===0?'#ff4fa0':'#5fd0ff','#e7f6ff',1.4);}
for(const s of[-1,1]){ctx.save();ctx.translate(s*e.r*.72,cy-e.r*.62);ctx.rotate(dir);
rr(ctx,-e.r*.24,-e.r*.16,e.r*.55,e.r*.32,4);ctx.fillStyle='#4a5562';ctx.fill();ctx.strokeStyle='#1a222b';ctx.lineWidth=1.2;ctx.stroke();
ctx.fillStyle='#85919d';ctx.fillRect(e.r*.25,-e.r*.07,e.r*.75,e.r*.14);dxGlow(ctx,e.r*.95,0,e.r*.16,'#ff4fa0',.7+.25*Math.sin(wTime*8+s));ctx.restore();}
const hands=dxBossArms(ctx,e,R,cy,dir,perp,'#8d97a4',7*R);
ctx.fillStyle='#9aa4b0';ctx.beginPath();ctx.arc(0,cy-e.r*.85,e.r*.4,0,TAU);ctx.fill();ctx.strokeStyle='#151c25';ctx.lineWidth=2;ctx.stroke();
ctx.fillStyle='#ff4fa0';ctx.fillRect(-e.r*.26,cy-e.r*.92,e.r*.52,e.r*.14);
const h=hands[1]||hands[0];ctx.save();ctx.translate(h[0],h[1]);ctx.rotate(dir);
rr(ctx,-e.r*.25,-e.r*.22,e.r*.85,e.r*.44,4);ctx.fillStyle='#4a5562';ctx.fill();ctx.strokeStyle='#151c25';ctx.lineWidth=1.4;ctx.stroke();
ctx.fillStyle='#85919d';ctx.fillRect(e.r*.5,-e.r*.12,e.r*1.05,e.r*.24);
for(let i=0;i<3;i++){ctx.strokeStyle='#2a333d';ctx.lineWidth=2;ctx.strokeRect(e.r*(.55+i*.3),-e.r*.14,e.r*.14,e.r*.28);}
dxGlow(ctx,e.r*1.6,0,e.r*.3,'#ff4fa0',.65+.3*Math.sin(wTime*9));ctx.restore();
}
drawStatusAuras(e,R,bob-e.r*.2);
if(e.flash>0){ctx.globalAlpha=Math.min(1,e.flash*8);ctx.fillStyle='#fff';ctx.beginPath();ctx.ellipse(0,bob-e.r*.2,e.r,e.r*1.2,0,0,TAU);ctx.fill();ctx.globalAlpha=1;}
ctx.restore();}
