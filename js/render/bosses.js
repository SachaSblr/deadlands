"use strict";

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
