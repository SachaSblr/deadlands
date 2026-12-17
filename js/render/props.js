"use strict";

function drawBarrel(o){
  const dmg=clamp(1-o.hp/34,0,1);
  ctx.save();if(o.shake>0)ctx.translate(rand(-2,2)*o.shake*4,rand(-1,1)*o.shake*4);ctx.translate(o.x,o.y);
  ctx.fillStyle='#5a2418';rr(ctx,-10,-16,20,22,4);ctx.fill();
  ctx.fillStyle=o.flash>0?'#fff':dmg>.5?'#8c3a2a':'#a8452e';rr(ctx,-9,-15,18,20,3);ctx.fill();
  ctx.save();rr(ctx,-9,-15,18,20,3);ctx.clip();ctx.fillStyle='#6f2a1e';ctx.fillRect(3,-15,6,20);ctx.fillStyle='#d2603f';ctx.fillRect(-9,-15,3.5,20);ctx.restore();
  for(const yy of [-11,-2]){ctx.strokeStyle='#2f3437';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-9,yy);ctx.lineTo(9,yy);ctx.stroke();ctx.strokeStyle='#b8bec2';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-8,yy-1);ctx.lineTo(8,yy-1);ctx.stroke();}
  ctx.fillStyle='#ffb020';ctx.fillRect(-9,-8,18,4);
  ctx.fillStyle='#2b1a12';for(let i=0;i<4;i++){ctx.beginPath();ctx.moveTo(-8+i*5,-8);ctx.lineTo(-5+i*5,-8);ctx.lineTo(-7+i*5,-4);ctx.closePath();ctx.fill();}
  ctx.fillStyle='#2b1a12';ctx.beginPath();ctx.moveTo(0,-9);ctx.quadraticCurveTo(2.2,-7.2,1.2,-5.4);ctx.quadraticCurveTo(.4,-4.6,-.6,-5.4);ctx.quadraticCurveTo(-1.8,-7.2,0,-9);ctx.fill();
  ctx.fillStyle='#ffb020';ctx.beginPath();ctx.moveTo(0,-7.8);ctx.quadraticCurveTo(1,-6.8,.4,-5.9);ctx.quadraticCurveTo(-.8,-6.4,0,-7.8);ctx.fill();
  ctx.fillStyle='#5a2418';ctx.beginPath();ctx.ellipse(0,-16,10,4,0,0,TAU);ctx.fill();
  ctx.fillStyle=o.flash>0?'#fff':'#7f3424';ctx.beginPath();ctx.ellipse(0,-16,8,3,0,0,TAU);ctx.fill();
  ctx.strokeStyle='#3d4145';ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(0,-16,7,2.4,0,0,TAU);ctx.stroke();
  ctx.fillStyle='#e0b24a';ctx.beginPath();ctx.ellipse(0,-17.2,1.8,1,0,0,TAU);ctx.fill();
  if(dmg>.5){ctx.globalAlpha=.4+.4*Math.sin(wTime*12);ctx.fillStyle='#ff3b30';ctx.beginPath();ctx.arc(3,-6,4,0,TAU);ctx.fill();ctx.globalAlpha=1;}
  o.flash=Math.max(0,o.flash-.016);o.shake=Math.max(0,o.shake-.024);ctx.restore();}
function drawCrate(o){
  const s=o.size||13,w=s*1.62,h=s*1.52,d=s*.42,dmg=clamp(1-o.hp/26,0,1);
  ctx.save();if(o.shake>0)ctx.translate(rand(-2,2)*o.shake*4,rand(-1,1)*o.shake*4);ctx.translate(o.x,o.y);
  ctx.fillStyle=o.flash>0?'#fff':dmg>.5?'#8a6238':'#7d572f';ctx.beginPath();ctx.moveTo(-w/2,-h/2+d);ctx.lineTo(w/2,-h/2+d);ctx.lineTo(w/2,h/2);ctx.lineTo(-w/2,h/2);ctx.closePath();ctx.fill();
  ctx.fillStyle='#6b4724';ctx.beginPath();ctx.moveTo(w/2,-h/2+d);ctx.lineTo(w/2+d,-h/2+d*.4);ctx.lineTo(w/2+d,h/2-d*.3);ctx.lineTo(w/2,h/2);ctx.closePath();ctx.fill();
  ctx.fillStyle=o.flash>0?'#fff':'#b98a4f';ctx.beginPath();ctx.moveTo(-w/2,-h/2+d);ctx.lineTo(-w/2+d,-h/2);ctx.lineTo(w/2+d,-h/2);ctx.lineTo(w/2,-h/2+d);ctx.closePath();ctx.fill();
  ctx.strokeStyle='#5d3f22';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-w/2,-h/2+d);ctx.lineTo(w/2,-h/2+d);ctx.moveTo(-w/2+d,-h/2);ctx.lineTo(w/2+d,-h/2);ctx.stroke();
  ctx.strokeStyle='#8f6437';ctx.lineWidth=1;
  for(let i=1;i<3;i++){const yy=-h/2+d+i*h/3;ctx.beginPath();ctx.moveTo(-w/2,yy);ctx.lineTo(w/2,yy);ctx.stroke();}
  for(let i=-1;i<=1;i++){const xx=i*w/3;ctx.beginPath();ctx.moveTo(xx-d*.5,-h/2+d);ctx.lineTo(xx-d*.5,h/2);ctx.stroke();}
  ctx.strokeStyle='#5d3f22';ctx.lineWidth=s*.19;ctx.beginPath();ctx.moveTo(-w*.42,h*.38);ctx.lineTo(w*.42,-h*.32);ctx.stroke();
  ctx.strokeStyle='#c69a5e';ctx.lineWidth=s*.12;ctx.beginPath();ctx.moveTo(-w*.42,h*.36);ctx.lineTo(w*.42,-h*.34);ctx.stroke();
  ctx.fillStyle='#2e3336';
  for(const sx of [-1,1])for(const sy of [-1,1]){const x=sx<0?-w/2:w/2-d*.55,y=sy<0?-h/2+d:h/2-d*.55;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+sx*w*.16,y);ctx.lineTo(x,y+sy*h*.18);ctx.closePath();ctx.fill();ctx.fillStyle='#9aa1a4';ctx.beginPath();ctx.arc(x+sx*w*.05,y+sy*h*.05,Math.max(.7,s*.045),0,TAU);ctx.fill();ctx.fillStyle='#2e3336';}
  if(dmg>.4){ctx.strokeStyle='#4a3018';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-w*.14,-h*.36);ctx.lineTo(w*.03,-h*.08);ctx.lineTo(-w*.08,h*.24);ctx.lineTo(w*.12,h*.42);ctx.stroke();}
  o.flash=Math.max(0,o.flash-.016);o.shake=Math.max(0,o.shake-.024);ctx.restore();}
function drawLamp(o){
  const h=o.h||36,on=darkness()>.2;
  ctx.save();if(o.shake>0)ctx.translate(rand(-2,2)*o.shake*4,rand(-1,1)*o.shake*4);ctx.translate(o.x,o.y);
  ctx.fillStyle='#6f7375';rr(ctx,-8,-3,16,5,2);ctx.fill();
  ctx.fillStyle='#8b9092';rr(ctx,-6,-6,12,4,2);ctx.fill();
  ctx.fillStyle='#b9bfc1';ctx.beginPath();ctx.ellipse(0,-6,6,2.4,0,0,TAU);ctx.fill();
  ctx.fillStyle='#4c5154';for(const bx of [-4.2,4.2])for(const by of [-4.4,-1]){ctx.beginPath();ctx.arc(bx,by,.85,0,TAU);ctx.fill();}
  const poleH=o.broken?h*.55:h;
  ctx.fillStyle=o.flash>0?'#fff':'#3a4a52';ctx.beginPath();ctx.moveTo(-3,-6);ctx.lineTo(3,-6);ctx.lineTo(1.5,-poleH);ctx.lineTo(-1.5,-poleH);ctx.closePath();ctx.fill();
  ctx.fillStyle='#202a30';ctx.beginPath();ctx.moveTo(.4,-6);ctx.lineTo(3,-6);ctx.lineTo(1.5,-poleH);ctx.lineTo(.5,-poleH);ctx.closePath();ctx.fill();
  ctx.fillStyle='#7b8b92';ctx.beginPath();ctx.moveTo(-2.3,-7);ctx.lineTo(-1.1,-7);ctx.lineTo(-.7,-poleH+1);ctx.lineTo(-1.4,-poleH+1);ctx.closePath();ctx.fill();
  if(o.broken){
    ctx.fillStyle='#2a363c';ctx.beginPath();ctx.moveTo(-1.7,-poleH);ctx.lineTo(-.6,-poleH-3);ctx.lineTo(.4,-poleH-1);ctx.lineTo(1.5,-poleH-3.5);ctx.lineTo(1.7,-poleH);ctx.closePath();ctx.fill();
    ctx.strokeStyle='#14191c';ctx.lineWidth=1;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(0,-poleH-1);ctx.bezierCurveTo(6,-poleH-2,9,-poleH+7,4,-poleH+15);ctx.stroke();
    for(let i=0;i<3;i++)if(Math.sin(wTime*9+i*2.1)>.55){ctx.fillStyle=i%2?'#ffe082':'#8dff3a';ctx.beginPath();ctx.arc(4+Math.sin(wTime*11+i)*2,-poleH+15+Math.cos(wTime*7+i)*2,.9,0,TAU);ctx.fill();}
    for(let i=0;i<4;i++){const a=o.ph+i*1.7,d=9+i%2*3;ctx.fillStyle='#b8d4e8';ctx.beginPath();ctx.moveTo(Math.cos(a)*d,2+Math.sin(a)*d*.4);ctx.lineTo(Math.cos(a)*d+3,2+Math.sin(a)*d*.4+1);ctx.lineTo(Math.cos(a)*d+1,2+Math.sin(a)*d*.4+3);ctx.closePath();ctx.fill();}
  }else{
    ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle='#1b2429';ctx.lineWidth=3.4;ctx.beginPath();ctx.moveTo(0,-h);ctx.bezierCurveTo(3,-h-5,8,-h-6,9,-h+1);ctx.stroke();
    ctx.strokeStyle='#6d7c83';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-.4,-h-1);ctx.bezierCurveTo(3,-h-6,8,-h-7,8.6,-h);ctx.stroke();
    if(on){const g=ctx.createRadialGradient(9,-h+5,1,9,-h+5,24);g.addColorStop(0,'rgba(255,214,102,.42)');g.addColorStop(1,'rgba(255,190,60,0)');ctx.globalCompositeOperation='lighter';ctx.fillStyle=g;ctx.beginPath();ctx.arc(9,-h+5,24,0,TAU);ctx.fill();ctx.globalCompositeOperation='source-over';}
    ctx.fillStyle='#263137';ctx.beginPath();ctx.moveTo(5,-h+1);ctx.lineTo(13,-h+1);ctx.lineTo(12,-h+10);ctx.lineTo(6,-h+10);ctx.closePath();ctx.fill();
    ctx.fillStyle=on?'#ffe9a0':'#5a6a72';ctx.beginPath();ctx.moveTo(6.4,-h+2);ctx.lineTo(11.6,-h+2);ctx.lineTo(11,-h+8.5);ctx.lineTo(7,-h+8.5);ctx.closePath();ctx.fill();
    ctx.strokeStyle='#1b2429';ctx.lineWidth=.8;for(let i=0;i<3;i++){const x=7.5+i*1.5;ctx.beginPath();ctx.moveTo(x,-h+2.5);ctx.lineTo(x,-h+8);ctx.stroke();}
    ctx.strokeStyle='#1b2429';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(6.5,-h+5);ctx.lineTo(11.5,-h+5);ctx.stroke();
    ctx.fillStyle='#3a4a52';ctx.beginPath();ctx.moveTo(4.5,-h+1);ctx.lineTo(13.5,-h+1);ctx.lineTo(12,-h-1);ctx.lineTo(6,-h-1);ctx.closePath();ctx.fill();
  }
  if(o.flash>0){ctx.globalAlpha=Math.min(.75,o.flash*4);ctx.fillStyle='#fff';ctx.fillRect(-3,-poleH,6,poleH+3);ctx.globalAlpha=1;}
  o.flash=Math.max(0,o.flash-.016);o.shake=Math.max(0,o.shake-.024);ctx.restore();}
function flameTongue(cx,cy,w,h,seed){const sway=Math.sin(wTime*8+seed)*w*.28;ctx.beginPath();ctx.moveTo(cx-w*.5,cy);ctx.quadraticCurveTo(cx-w*.62,cy-h*.45,cx+sway,cy-h);ctx.quadraticCurveTo(cx+w*.52,cy-h*.5,cx+w*.5,cy);ctx.closePath();}
function drawFire(o){
  ctx.save();ctx.translate(o.x,o.y);
  if(!o.overPit){
  for(let i=0;i<8;i++){const a=o.ph+i*TAU/8,rx=Math.cos(a)*13,ry=Math.sin(a)*7,rr=4.2+.7*Math.sin(i*2.1);
    ctx.fillStyle='rgba(20,18,14,.42)';ctx.beginPath();ctx.ellipse(rx+2,ry+2,rr*1.15,rr*.62,0,0,TAU);ctx.fill();
    ctx.fillStyle='#5d5b55';ctx.strokeStyle='#34322e';ctx.lineWidth=1;ctx.beginPath();
    for(let j=0;j<6;j++){const an=TAU*j/6+i*.3,x=rx+Math.cos(an)*rr*(.85+.15*Math.sin(j+i)),y=ry+Math.sin(an)*rr*.68;j?ctx.lineTo(x,y):ctx.moveTo(x,y);}
    ctx.closePath();ctx.fill();ctx.stroke();
    ctx.fillStyle='#8a8578';ctx.beginPath();ctx.ellipse(rx-1,ry-1.4,rr*.66,rr*.36,0,0,TAU);ctx.fill();}
  ctx.fillStyle='#2b2926';ctx.beginPath();ctx.ellipse(0,1,10.5,4.8,0,0,TAU);ctx.fill();
  ctx.fillStyle='#45403a';for(let i=0;i<12;i++){const a=o.ph+i*1.7,d=3+Math.abs(Math.sin(i*2.3))*7;ctx.beginPath();ctx.ellipse(Math.cos(a)*d,Math.sin(a)*d*.42,.7,.45,0,0,TAU);ctx.fill();}
  for(let i=0;i<6;i++){const a=o.ph+i*2.4,d=2.5+Math.abs(Math.cos(i))*6,gl=.55+.45*Math.sin(wTime*6+i*1.9);ctx.globalAlpha=gl;ctx.fillStyle=i%2?'#ff5a1f':'#c62828';ctx.beginPath();ctx.arc(Math.cos(a)*d,Math.sin(a)*d*.4,1.2+gl*.8,0,TAU);ctx.fill();ctx.globalAlpha=1;}
  for(let i=0;i<(o.logs||[]).length;i++){const a=o.logs[i];ctx.save();ctx.rotate(-a);ctx.fillStyle='#2b1d16';ctx.strokeStyle='#17100c';ctx.lineWidth=1;rr(ctx,-9,-2.2,18,4.4,2);ctx.fill();ctx.stroke();
    ctx.fillStyle='#5a3a23';ctx.fillRect(-8,-1.6,16,.8);
    ctx.globalCompositeOperation='lighter';ctx.strokeStyle='rgba(255,112,24,'+(.5+.4*Math.sin(wTime*7+i*2))+')';ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(-7,.4);ctx.quadraticCurveTo(-2,-.6,2,.3);ctx.quadraticCurveTo(5,1,8,-.2);ctx.stroke();ctx.globalCompositeOperation='source-over';
    for(const sx of [-1,1]){ctx.fillStyle='#4a2f1d';ctx.beginPath();ctx.ellipse(sx*9,0,1.6,2.2,0,0,TAU);ctx.fill();ctx.strokeStyle='#24160e';ctx.lineWidth=.6;ctx.beginPath();ctx.ellipse(sx*9,0,1,1.5,0,0,TAU);ctx.stroke();ctx.beginPath();ctx.ellipse(sx*9,0,.5,.8,0,0,TAU);ctx.stroke();}
    ctx.restore();}
  }
  ctx.globalCompositeOperation='lighter';
  const tongues=[[-4,8,6],[-1,13,7.5],[3,11,6.5],[6,6,5]];
  for(let i=0;i<tongues.length;i++){const t=tongues[i],x=t[0],h=t[1]+Math.sin(wTime*9+i*2.1)*2,w=t[2],base=-3-i%2*1.5;
    ctx.globalAlpha=.85;ctx.fillStyle='#d94712';flameTongue(x,base,w,h,o.ph+i*1.7);ctx.fill();
    ctx.globalAlpha=.95;ctx.fillStyle='#ff9b21';flameTongue(x,base,w*.68,h*.74,o.ph+i*1.7+1);ctx.fill();
    ctx.globalAlpha=1;ctx.fillStyle='#fff0b0';flameTongue(x,base,w*.34,h*.42,o.ph+i*1.7+2);ctx.fill();}
  ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.restore();}

function drawBench(o){
const w=o.w||32,h=o.h||9,rad=34;
sprPut(o,'_poiSpr','poi_bench',sprBounds(-rad,-rad,rad*2,rad*2),()=>paintBench(stillObj(o,{x:0,y:0,ang:0,flash:0,ph:0}),32,9));
ctx.save();ctx.translate(o.x,o.y);sprDraw(o,'_poiSpr',0,0);
if(o.flash>0){ctx.globalAlpha=Math.min(.7,o.flash*4);ctx.fillStyle='#fff';rr(ctx,-w*.5,-h*.5,w,h,h*.45);ctx.fill();ctx.globalAlpha=1;}
ctx.restore();o.flash=Math.max(0,o.flash-.016);
}
function paintBench(o,w,h){
const hw=w*.5,hh=h*.5,by=-hh;
ctx.save();
ctx.fillStyle='rgba(8,12,8,.28)';ctx.beginPath();ctx.ellipse(3,hh*.95,hw*.92,hh*.95,0,0,TAU);ctx.fill();
for(const s of[-1,1]){
  const x=s*(hw-4.5);
  ctx.fillStyle='rgba(20,14,8,.28)';ctx.beginPath();ctx.ellipse(x+1.5,hh+.8,3.8,2.8,0,0,TAU);ctx.fill();
  ctx.fillStyle='#4a321d';ctx.beginPath();ctx.ellipse(x,hh-.2,3.6,2.7,0,0,TAU);ctx.fill();
  ctx.fillStyle='#7a5630';ctx.beginPath();ctx.ellipse(x,hh-.2,2.9,2.1,0,0,TAU);ctx.fill();
  ctx.strokeStyle='#3a2412';ctx.lineWidth=.75;for(let k=1;k<=3;k++){ctx.beginPath();ctx.ellipse(x,hh-.2,2.9*k/4,2.1*k/4,0,0,TAU);ctx.stroke();}
}
ctx.fillStyle='#3b2615';rr(ctx,-hw,by,w,h,hh*.55);ctx.fill();
const g=ctx.createLinearGradient(0,by,0,by+h);g.addColorStop(0,'#8a6236');g.addColorStop(.55,'#6f4b28');g.addColorStop(1,'#53361c');
ctx.fillStyle=g;rr(ctx,-hw+1,by+1,w-2,h-2,hh*.45);ctx.fill();
ctx.save();rr(ctx,-hw+1,by+1,w-2,h-2,hh*.45);ctx.clip();
for(let i=0;i<7;i++){const yy=by+1.5+i*(h-3)/7;ln(ctx,-hw+2,yy,hw-2,yy+(i%2?.35:-.25),i%2?'rgba(52,32,17,.32)':'rgba(186,140,84,.2)',.75);}
for(let i=0;i<3;i++){const x=-hw+5+i*((w-10)/2),yy=by+h*.55;ctx.strokeStyle='rgba(48,29,15,.5)';ctx.lineWidth=.8;ctx.beginPath();ctx.ellipse(x,yy,2.1,1.1,.15,0,TAU);ctx.stroke();}
ctx.restore();
ctx.fillStyle='rgba(214,176,122,.32)';rr(ctx,-hw+2,by+1,w-4,1.4,1);ctx.fill();
for(const s of[-1,1]){
  const x=s*(hw-1.1);
  ctx.fillStyle='#cfa671';ctx.beginPath();ctx.ellipse(x,by+hh,3.1,hh*.95,0,0,TAU);ctx.fill();
  ctx.strokeStyle='#6a4524';ctx.lineWidth=.9;ctx.beginPath();ctx.ellipse(x,by+hh,3.1,hh*.95,0,0,TAU);ctx.stroke();
  for(let k=1;k<=3;k++){ctx.strokeStyle=k%2?'#a97844':'#83592f';ctx.lineWidth=.65;ctx.beginPath();ctx.ellipse(x,by+hh,3.1*k/4,hh*.95*k/4,0,0,TAU);ctx.stroke();}
  ctx.fillStyle='#5a3a1f';ctx.beginPath();ctx.ellipse(x-.15,by+hh+.1,.7,.45,0,0,TAU);ctx.fill();
}
ctx.restore();
}
function drawTent(o){
const v=(o.variant|0)||0,w=o.w||44,h=o.h||26,rad=96;
sprPut(o,'_poiSpr','poi_tent_'+v,sprBounds(-rad,-rad,rad*2,rad*2),()=>paintTent(stillObj(o,{x:0,y:0,ang:0,flash:0,ph:0,variant:v}),44,26));
ctx.save();ctx.translate(o.x,o.y);sprDraw(o,'_poiSpr',0,0);
if(o.flash>0){ctx.globalAlpha=Math.min(.7,o.flash*4);poly(ctx,[[-w*.5,h*.5],[-w*.08,-h*1.7],[w*.08,-h*1.7],[w*.5,h*.5]],'#fff');ctx.globalAlpha=1;}
ctx.restore();o.flash=Math.max(0,o.flash-.016);
}
function paintTent(o,w,h){
const v=(o.variant|0)||0,hw=w*.5,hh=h*.5,topY=-hh,ridge=-hh-h*1.1,frontY=hh,backY=topY+h*.22;
const pal=v?{base:'#b8aa8d',side:'#8f836a',shade:'#72684f',dark:'#4e4634',seam:'rgba(70,60,42,.28)',hi:'rgba(236,228,206,.28)',flap:'#5a5240',rope:'#cdbf98'}:{base:'#7f8856',side:'#606844',shade:'#4b5234',dark:'#343924',seam:'rgba(44,50,30,.32)',hi:'rgba(190,202,140,.24)',flap:'#424935',rope:'#d2c79d'};
ctx.save();
ctx.fillStyle='rgba(8,14,8,.26)';ctx.beginPath();ctx.ellipse(3,hh+.5,hw*1.02,hh*.92,0,0,TAU);ctx.fill();
for(const s of[-1,1]){
  const pts=[[s*hw*.08,ridge,s*hw*.08,s*(hw*.08)+s*10,ridge+3],[s*hw,frontY,s*hw+s*9,frontY+2],[s*hw*.86,frontY+hh*.42,s*hw*.86+s*9,frontY+hh*.42+2]];
  for(const p of pts){
    ln(ctx,p[0],p[1],p[2],p[3],pal.rope,1.2);
    ln(ctx,p[2]-1.2,p[3]+2.2,p[2]+1.8,p[3]-1.8,'#7a5c38',2.2);
    ln(ctx,p[2]-1.2,p[3]+2.2,p[2]+1.8,p[3]-1.8,'#b28a57',.7);
  }
}
poly(ctx,[[-hw,frontY],[-hw*.08,ridge],[hw*.08,ridge],[hw,frontY],[hw*.86,frontY+hh*.42],[-hw*.86,frontY+hh*.42]],pal.dark,'rgba(28,32,20,.32)',1.1);
poly(ctx,[[-hw,frontY],[-hw*.08,ridge],[0,frontY+hh*.28]],pal.base,pal.dark,1);
poly(ctx,[[0,frontY+hh*.28],[hw*.08,ridge],[hw,frontY]],pal.side,pal.dark,1);
poly(ctx,[[-hw*.86,frontY+hh*.42],[-hw,frontY],[0,frontY+hh*.28],[-.05*w,backY]],pal.shade,'rgba(30,34,22,.22)',.8);
poly(ctx,[[hw*.86,frontY+hh*.42],[hw,frontY],[0,frontY+hh*.28],[.05*w,backY]],'#00000000','rgba(30,34,22,.16)',.6);
for(let i=1;i<=5;i++){
  const t=i/6;
  ln(ctx,-hw+(hw-.03*w)*t,frontY-(frontY-ridge)*t*.97,-.03*w*(1-t),ridge+(frontY+hh*.28-ridge)*t,pal.seam,1);
  ln(ctx,hw-(hw-.03*w)*t,frontY-(frontY-ridge)*t*.97,.03*w*(1-t),ridge+(frontY+hh*.28-ridge)*t,pal.seam,1);
}
for(let i=0;i<4;i++){const y=ridge+10+i*8;ln(ctx,-hw*.55+i*2,y,hw*.55-i*2,y,pal.hi,.7);}
ln(ctx,-hw*.08,ridge,hw*.08,ridge,'#d7cca8',2.4);
ln(ctx,-hw*.06,ridge+2.2,hw*.06,ridge+2.2,'rgba(60,52,34,.5)',1);
poly(ctx,[[hw*.16,ridge+8],[hw*.46,frontY-1],[hw*.14,frontY+1]],pal.flap,'rgba(24,28,18,.4)',.9);
poly(ctx,[[hw*.18,ridge+11],[hw*.4,frontY-3],[hw*.2,frontY-1]],'#201d18');
ctx.fillStyle='rgba(92,78,58,.85)';ctx.fillRect(hw*.24,frontY-5,hw*.11,3.2);
ctx.fillStyle='rgba(136,118,86,.55)';ctx.fillRect(hw*.25,frontY-4.5,hw*.09,1.1);
ln(ctx,hw*.18,ridge+11,hw*.4,frontY-3,pal.rope,.8);
ctx.restore();
}
function drawFirepit(o){
const r=o.r||12,rad=52;
sprPut(o,'_poiSpr','poi_firepit',sprBounds(-rad,-rad,rad*2,rad*2),()=>paintFirepit(stillObj(o,{x:0,y:0,flash:0,ang:0,ph:0}),12));
ctx.save();ctx.translate(o.x,o.y);sprDraw(o,'_poiSpr',0,0);
ctx.globalCompositeOperation='lighter';
for(let i=0;i<5;i++){const an=(o.ph||0)+i*1.5,d=12*.28+i*.5;ctx.globalAlpha=.22+.25*Math.sin(wTime*5+i*1.7);
ctx.fillStyle=i%2?'#ff6a1f':'#ffb020';ctx.beginPath();ctx.arc(Math.cos(an)*d,Math.sin(an)*d*.55-1,1.2+12*.06,0,TAU);ctx.fill();}
ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.restore();
}
function paintFirepit(o,r){
ctx.save();
ctx.fillStyle='rgba(8,8,6,.34)';ctx.beginPath();ctx.ellipse(2,4,r*1.8,r*1.15,0,0,TAU);ctx.fill();
ctx.fillStyle='#2a241c';ctx.beginPath();ctx.ellipse(0,1,r*1.22,r*.8,0,0,TAU);ctx.fill();
for(let i=0;i<10;i++){
  const an=TAU*i/10,d=r*(1.0+.08*hash2(i,7,seed+783)),x=Math.cos(an)*d,y=Math.sin(an)*d*.72,sr=r*(.3+hash2(7,i,seed+784)*.06),rrad=sr*(.9+hash2(i,9,seed+785)*.18);
  ctx.beginPath();for(let j=0;j<7;j++){const a=TAU*j/7+an*.25,px=x+Math.cos(a)*rrad,py=y+Math.sin(a)*rrad*.72;j?ctx.lineTo(px,py):ctx.moveTo(px,py);}ctx.closePath();
  ctx.fillStyle=i%3===0?'#5a5852':i%2?'#78746c':'#69655d';ctx.fill();ctx.strokeStyle='#2a2823';ctx.lineWidth=1;ctx.stroke();
  ctx.fillStyle='rgba(34,31,27,.32)';ctx.beginPath();ctx.ellipse(x-rrad*.18,y-rrad*.12,rrad*.62,rrad*.36,an,0,TAU);ctx.fill();
}
ctx.fillStyle='rgba(20,16,12,.52)';ctx.beginPath();ctx.ellipse(0,1,r*.72,r*.46,0,0,TAU);ctx.fill();
for(let i=0;i<10;i++){const an=i*2.4,d=r*.36,px=Math.cos(an)*d,py=Math.sin(an)*d*.58;
  ctx.fillStyle=i%3===0?'#ff7a24':i%2?'#a83a12':'#c95618';ctx.beginPath();ctx.ellipse(px,py,1.3+r*.06,.85+r*.04,an,0,TAU);ctx.fill();}
const logs=[0.25,-0.55,1.9];
for(let i=0;i<logs.length;i++){
  ctx.save();ctx.rotate(logs[i]);
  ctx.fillStyle='#2a1b11';rr(ctx,-r*.88,-1.9,r*1.76,3.8,1.7);ctx.fill();
  ctx.strokeStyle='#160e09';ctx.lineWidth=.75;ctx.stroke();
  ctx.fillStyle='#614024';ctx.fillRect(-r*.76,-1.2,r*1.52,.85);
  for(const s of[-1,1]){ctx.fillStyle='#d2b07e';ctx.beginPath();ctx.ellipse(s*r*.88,0,1.6,2,0,0,TAU);ctx.fill();ctx.strokeStyle='#6a4a2a';ctx.lineWidth=.65;ctx.beginPath();ctx.ellipse(s*r*.88,0,1.6,2,0,0,TAU);ctx.stroke();for(let k=1;k<=2;k++){ctx.strokeStyle='#8a6538';ctx.beginPath();ctx.ellipse(s*r*.88,0,1.6*k/3,2*k/3,0,0,TAU);ctx.stroke();}}
  ctx.restore();
}
for(const s of[-1,1]){ln(ctx,s*6,-2,s*17,-38,'#2f2620',2.4);ln(ctx,s*6,-2,s*17,-38,'#5a4c40',.8);}
ln(ctx,-15,-36,15,-36,'#332922',2.2);ln(ctx,-15,-36,15,-36,'#66594d',.7);
ln(ctx,-1,-34,-1,-22,'#444038',1.3);ln(ctx,1,-34,1,-22,'#6a6558',.7);
ctx.save();ctx.translate(0,-18);
ctx.fillStyle='rgba(10,10,10,.28)';ctx.beginPath();ctx.ellipse(2,5,9,3.5,0,0,TAU);ctx.fill();
ctx.fillStyle='#2c3135';ctx.beginPath();ctx.moveTo(-9,-7);ctx.quadraticCurveTo(0,-10,9,-7);ctx.lineTo(7,3.5);ctx.quadraticCurveTo(0,7,-7,3.5);ctx.closePath();ctx.fill();
ctx.strokeStyle='#171b1e';ctx.lineWidth=1.1;ctx.stroke();
ctx.fillStyle='#465057';ctx.beginPath();ctx.ellipse(0,-7,9,2.9,0,0,TAU);ctx.fill();ctx.strokeStyle='#1a1f22';ctx.lineWidth=.9;ctx.stroke();
ctx.fillStyle='#1b2024';ctx.beginPath();ctx.ellipse(0,-7,7.4,2.1,0,0,TAU);ctx.fill();
ctx.restore();
ctx.restore();
}

function drawWoodpile(o){
const w=o.w||28,h=o.h||12,rad=36;
sprPut(o,'_poiSpr','poi_woodpile',sprBounds(-rad,-rad,rad*2,rad*2),()=>paintWoodpile(stillObj(o,{x:0,y:0,ang:0,flash:0,ph:0}),28,12));
ctx.save();ctx.translate(o.x,o.y);sprDraw(o,'_poiSpr',0,0);
if(o.flash>0){ctx.globalAlpha=Math.min(.7,o.flash*4);ctx.fillStyle='#fff';rr(ctx,-w*.5,-h*.5,w,h,4);ctx.fill();ctx.globalAlpha=1;}
ctx.restore();o.flash=Math.max(0,o.flash-.016);
}
function paintWoodpile(o,w,h){
const hw=w*.5,hh=h*.5;
ctx.save();
ctx.fillStyle='rgba(8,12,8,.26)';ctx.beginPath();ctx.ellipse(3,hh*.9,hw*1.02,hh*.72,0,0,TAU);ctx.fill();
for(let row=0;row<3;row++){
  const y=hh*.45-row*4.8,count=row===2?3:4,x0=-hw+3+(row%2?2.5:0),len=6.6;
  for(let i=0;i<count;i++){
    const x=x0+i*7.1,yy=y+(i%2?-.5:.3);
    ctx.fillStyle='rgba(20,14,8,.2)';rr(ctx,x-len*.5+1,yy-2,len,4.2,2);ctx.fill();
    ctx.fillStyle=row%2?'#5f4023':'#6b4728';rr(ctx,x-len*.5,yy-2,len,4,2);ctx.fill();
    ctx.strokeStyle='rgba(36,22,12,.48)';ctx.lineWidth=.65;ctx.stroke();
    ctx.fillStyle='rgba(180,134,78,.26)';ctx.fillRect(x-len*.42,yy-1.3,len*.84,.7);
    for(const s of[-1,1]){
      ctx.fillStyle='#d3b285';ctx.beginPath();ctx.ellipse(x+s*len*.5,yy,1.6,2,0,0,TAU);ctx.fill();
      ctx.strokeStyle='#7a5530';ctx.lineWidth=.65;ctx.stroke();
      for(let k=1;k<=2;k++){ctx.strokeStyle=k===1?'#9a7040':'#7f5931';ctx.beginPath();ctx.ellipse(x+s*len*.5,yy,1.6*k/3,2*k/3,0,0,TAU);ctx.stroke();}
      ctx.fillStyle='#654321';ctx.beginPath();ctx.ellipse(x+s*len*.5-.1,yy+.1,.4,.5,0,0,TAU);ctx.fill();
    }
  }
}
ctx.restore();
}
