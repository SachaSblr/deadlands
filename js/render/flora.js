"use strict";
function barkPalette(style){
  if(style==='pine'||style==='snowpine')return{dark:'#3a2013',mid:'#6e3f24',light:'#a7653a',shadow:'#321a0f',line:'#a47048'};
  if(style==='acacia')return{dark:'#3d4527',mid:'#626d3c',light:'#929b5d',shadow:'#30371e',line:'#8a9259'};
  return{dark:'#2a1a0e',mid:'#4d331d',light:'#77502a',shadow:'#241509',line:'#6a4626'};
}
function foliagePath(cx,cy,r,seed,lobes){ctx.beginPath();
  const steps=(lobes||7)*2;
  for(let i=0;i<steps;i++){const a=TAU*i/steps+(seed||0)*.13,rad=r*(i%2?.78+.06*Math.sin(seed+i):.94+.06*Math.cos(seed*.7+i*1.7)),x=cx+Math.cos(a)*rad,y=cy+Math.sin(a)*rad*.86;i?ctx.lineTo(x,y):ctx.moveTo(x,y);}
  ctx.closePath();}
function pineTierPath(cx,cy,r,seed,droop){ctx.beginPath();
  for(let i=0;i<20;i++){const a=TAU*i/20+seed*.17,spike=i%2===0,rad=r*(spike?.96+.05*Math.sin(seed+i*1.7):.58+.05*Math.cos(seed+i)),x=cx+Math.cos(a)*rad,y=cy+Math.sin(a)*rad*.68+(Math.sin(a)>0?rad*(droop||.1):0);i?ctx.lineTo(x,y):ctx.moveTo(x,y);}
  ctx.closePath();}
function drawTreeShadow(o){
  const h=o.th*.78+o.size*.45,sx=h*.58,sy=h*.26,style=o.style||'oak';
  const b=sprBounds(-o.size*.7,-o.size*.25,o.size*2.3+sx,o.size*1.35+sy);
  sprPut(o,'_shd',objStamp(o)+'|treeSh',b,()=>{
    ctx.save();ctx.fillStyle='rgba(13,30,13,.34)';
    ctx.beginPath();ctx.moveTo(-3,-2);ctx.lineTo(3,1);ctx.lineTo(sx+4,sy+3);ctx.lineTo(sx-4,sy-3);ctx.closePath();ctx.fill();
    ctx.translate(sx,sy);ctx.scale(1.05,.52);
    if(style==='pine'||style==='snowpine'){
      for(let i=0;i<4;i++){const r=o.size*(1.02-i*.2),y=o.size*(.06-i*.28);pineTierPath(-o.size*.05,y,r,o.ph+i*1.7,.18);ctx.fillStyle='rgba(12,28,12,.3)';ctx.fill();}
    }else if(style==='acacia'){
      const w=o.size*.42,l=o.size*1.18;ctx.fillStyle='rgba(13,30,13,.3)';
      ctx.beginPath();ctx.ellipse(-o.size*.08,-w*.36,l*.92,w*.27,0,0,TAU);ctx.fill();
      ctx.beginPath();ctx.ellipse(o.size*.08,0,l,w*.25,0,0,TAU);ctx.fill();
      ctx.beginPath();ctx.ellipse(-o.size*.06,w*.36,l*.88,w*.25,0,0,TAU);ctx.fill();
    }else{
      ctx.fillStyle='rgba(11,28,12,.32)';
      for(let i=0;i<(o.blobs||[]).length;i++){const blob=o.blobs[i],x=blob.dx*.82+SUN_DX*o.size*.12,y=blob.dy*.52+SUN_DY*o.size*.1;foliagePath(x,y,blob.r*.92,o.ph+i*2.1,6);ctx.fill();}
      ctx.fillStyle='rgba(9,24,10,.22)';ctx.beginPath();ctx.ellipse(0,0,o.size*.72,o.size*.45,0,0,TAU);ctx.fill();
    }
    ctx.restore();
  });
  sprDraw(o,'_shd',o.x,o.y);}
function drawTreeTrunk(o){
  const key=objStamp(o)+'|trunk',b=sprBounds(-o.size*.7,-o.th-o.size*1.1,o.size*1.4,o.th+o.size*1.9);
  sprPut(o,'_spr',key,b,()=>paintTreeTrunk(stillObj(o,{x:0,y:0,flash:0,shake:0})));
  ctx.save();if(o.shake>0)ctx.translate(rand(-2.5,2.5)*o.shake*4,rand(-2,2)*o.shake*4);
  sprDraw(o,'_spr',o.x,o.y);
  if(o.flash>0){const style=o.style||'oak',upright=style==='pine'||style==='snowpine'||style==='acacia',tr=o.size*.24,th=upright&&style!=='acacia'?o.th+o.size*.12:o.th,lean=upright?0:Math.sin(o.ph)*tr*.18;
    ctx.globalAlpha=Math.min(.75,o.flash*4);ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(o.x-tr*1.08,o.y+2);ctx.lineTo(o.x+lean-tr*.5,o.y-th);ctx.lineTo(o.x+lean+tr*.5,o.y-th);ctx.lineTo(o.x+tr*1.08,o.y+2);ctx.closePath();ctx.fill();ctx.globalAlpha=1;}
  ctx.restore();o.flash=Math.max(0,o.flash-.016);o.shake=Math.max(0,o.shake-.024);}
function paintTreeTrunk(o){
  const style=o.style||'oak',pal=barkPalette(style),tr=o.size*.24,upright=style==='pine'||style==='snowpine'||style==='acacia',th=upright&&style!=='acacia'?o.th+o.size*.12:o.th,lean=upright?0:Math.sin(o.ph)*tr*.18;
  ctx.save();if(o.shake>0)ctx.translate(rand(-2.5,2.5)*o.shake*4,rand(-2,2)*o.shake*4);
  ctx.translate(o.x,o.y);
  ctx.fillStyle='rgba(17,34,14,.32)';ctx.beginPath();ctx.ellipse(3,4,tr*1.5,tr*.72,0,0,TAU);ctx.fill();
  for(let i=0;i<4;i++){const a=o.ph+i*TAU/4+.28,len=tr*(1.45+.28*Math.sin(o.ph+i*2.1)),ex=Math.cos(a)*len,ey=Math.sin(a)*len*.52;
    ctx.fillStyle=pal.dark;ctx.beginPath();ctx.moveTo(-tr*.22,0);ctx.quadraticCurveTo(ex*.46,ey*.32-tr*.18,ex,ey);ctx.lineTo(ex*.72,ey+tr*.22);ctx.quadraticCurveTo(ex*.24,ey*.36,tr*.22,tr*.12);ctx.closePath();ctx.fill();
    ctx.strokeStyle=pal.light;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-tr*.1,1);ctx.quadraticCurveTo(ex*.48,ey*.28,ex*.92,ey);ctx.stroke();}
  const topL=lean-tr*.5,topR=lean+tr*.5;
  ctx.fillStyle=pal.mid;ctx.beginPath();ctx.moveTo(-tr*1.08,2);ctx.lineTo(topL,-th);ctx.lineTo(topR,-th);ctx.lineTo(tr*1.08,2);ctx.closePath();ctx.fill();
  ctx.globalAlpha=.72;ctx.fillStyle=pal.light;ctx.beginPath();ctx.moveTo(-tr*1.08,2);ctx.lineTo(topL,-th);ctx.lineTo(lean-tr*.08,-th);ctx.lineTo(-tr*.12,2);ctx.closePath();ctx.fill();
  ctx.fillStyle=pal.shadow;ctx.beginPath();ctx.moveTo(lean+tr*.04,-th);ctx.lineTo(topR,-th);ctx.lineTo(tr*1.08,2);ctx.lineTo(tr*.18,2);ctx.closePath();ctx.fill();ctx.globalAlpha=1;
  ctx.strokeStyle=pal.line;ctx.lineWidth=1.1;
  for(let i=0;i<5;i++){const off=(i-2)*tr*.34;ctx.beginPath();ctx.moveTo(off,-th*.08);ctx.bezierCurveTo(off+Math.sin(o.ph+i)*tr*.22,-th*.38,off-Math.cos(o.ph+i)*tr*.18,-th*.7,off+lean*.5,-th*.95);ctx.stroke();}
  if(o.style==='pine'||o.style==='snowpine'){
    ctx.strokeStyle=pal.light;ctx.lineWidth=1;
    for(let i=0;i<6;i++){const yy=-tr*.4-i*(th-tr*.2)/6;ctx.beginPath();ctx.moveTo(-tr*.85+i*tr*.05,yy);ctx.lineTo(0,yy-tr*.22);ctx.lineTo(tr*.85-i*tr*.05,yy);ctx.stroke();}
  }else{
    const ac=o.style==='acacia',branches=ac?2:3;ctx.lineCap='round';
    for(let i=0;i<branches;i++){const side=i%2?1:-1,startY=-th*(ac?.58:.66+i*.04),reach=o.size*(ac?.42:.3+.07*i),endY=-th-o.size*(ac?.3:.18+.05*i);
      ctx.strokeStyle=pal.shadow;ctx.lineWidth=tr*(ac?.7:.5-i*.07);ctx.beginPath();ctx.moveTo(lean+side*tr*.15,startY);ctx.quadraticCurveTo(lean+side*reach*.5,startY-tr*.5,lean+side*reach,endY);ctx.stroke();
      ctx.strokeStyle=pal.light;ctx.lineWidth=Math.max(1,tr*.16);ctx.beginPath();ctx.moveTo(lean+side*tr*.1,startY-1);ctx.quadraticCurveTo(lean+side*reach*.48,startY-tr*.52,lean+side*reach-side*2,endY+1);ctx.stroke();}
    if(o.style==='oak'||o.style==='autumn'){
      if(Math.sin(o.ph*2.7)>.1){const ky=-th*.48;ctx.fillStyle=pal.shadow;ctx.beginPath();ctx.ellipse(-tr*.18,ky,tr*.34,tr*.5,.1,0,TAU);ctx.fill();ctx.strokeStyle=pal.light;ctx.lineWidth=1.2;ctx.stroke();}
      else{ctx.strokeStyle=pal.shadow;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(tr*.42,-th*.55);ctx.lineTo(tr*.78,-th*.68);ctx.stroke();}}
  }
  if(o.flash>0){ctx.globalAlpha=Math.min(.75,o.flash*4);ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(-tr*1.08,2);ctx.lineTo(topL,-th);ctx.lineTo(topR,-th);ctx.lineTo(tr*1.08,2);ctx.closePath();ctx.fill();ctx.globalAlpha=1;}
  o.flash=Math.max(0,o.flash-.016);o.shake=Math.max(0,o.shake-.024);ctx.restore();}
function drawStump(o){
  const pal=barkPalette(o.style||'oak'),s=o.size,rx=s*.7,ry=s*.3,topY=-s*.68;
  ctx.save();if(o.shake>0)ctx.translate(rand(-2,2)*o.shake*4,rand(-1.5,1.5)*o.shake*4);
  ctx.fillStyle='rgba(15,30,12,.4)';ctx.beginPath();ctx.ellipse(o.x+3,o.y+4,s*1.05,s*.5,0,0,TAU);ctx.fill();
  ctx.translate(o.x,o.y);
  for(let i=0;i<4;i++){const a=o.ph+i*TAU/4+.22,len=s*(.85+.18*Math.sin(o.ph+i*1.7)),ex=Math.cos(a)*len,ey=Math.sin(a)*len*.42;
    ctx.fillStyle=pal.dark;ctx.beginPath();ctx.moveTo(-rx*.16,s*.05);ctx.quadraticCurveTo(ex*.45,ey*.3,ex,ey);ctx.lineTo(ex*.72,ey+s*.12);ctx.closePath();ctx.fill();
    ctx.strokeStyle=pal.light;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-rx*.08,s*.06);ctx.quadraticCurveTo(ex*.48,ey*.26,ex*.9,ey);ctx.stroke();}
  ctx.fillStyle=pal.mid;ctx.beginPath();ctx.moveTo(-rx,topY);ctx.lineTo(-rx*.92,s*.08);ctx.lineTo(-rx*.5,s*.2);ctx.lineTo(0,s*.25);ctx.lineTo(rx*.55,s*.18);ctx.lineTo(rx,s*.04);ctx.lineTo(rx*.95,topY);ctx.closePath();ctx.fill();
  ctx.fillStyle=pal.shadow;ctx.globalAlpha=.65;ctx.beginPath();ctx.moveTo(rx*.12,topY);ctx.lineTo(rx,s*.04);ctx.lineTo(rx*.55,s*.18);ctx.lineTo(0,s*.25);ctx.closePath();ctx.fill();ctx.globalAlpha=1;
  ctx.fillStyle=pal.light;ctx.beginPath();ctx.ellipse(0,topY,rx,ry,0,0,TAU);ctx.fill();
  ctx.strokeStyle=pal.dark;ctx.lineWidth=1.4;ctx.stroke();
  for(let i=1;i<=4;i++){ctx.strokeStyle=i%2?'#a98758':'#6b4724';ctx.lineWidth=i===1?1.6:1;ctx.beginPath();ctx.ellipse(0,topY,rx*i/5,ry*i/5,0,0,TAU);ctx.stroke();}
  ctx.fillStyle=pal.dark;ctx.beginPath();ctx.ellipse(-rx*.12,topY,ry*.16,ry*.1,0,0,TAU);ctx.fill();
  for(let i=0;i<6;i++){const a=o.ph+i*1.1,d=s*(.72+.18*Math.sin(i*2.3+o.ph)),cx=Math.cos(a)*d,cy=Math.sin(a)*d*.42;
    ctx.fillStyle=i%2?pal.light:pal.mid;ctx.save();ctx.translate(cx,cy);ctx.rotate(a);ctx.fillRect(-s*.1,-s*.04,s*.2,s*.08);ctx.restore();}
  if(o.flash>0){ctx.globalAlpha=Math.min(.75,o.flash*4);ctx.fillStyle='#fff';ctx.beginPath();ctx.ellipse(0,topY,rx,ry,0,0,TAU);ctx.fill();ctx.globalAlpha=1;}
  o.flash=Math.max(0,o.flash-.016);o.shake=Math.max(0,o.shake-.024);ctx.restore();}
const CACTUS_SHADOW_H=.82;
function cactusMetrics(o){return{tr:o.size*.24,top:o.size*.9};}
function cactusArmCurve(o,a,m){const side=a.side||1,h=-a.dy,reach=m.tr*1.55+a.h*.55;
  return[{x:side*m.tr*.62,y:-h+m.tr*.12},{x:side*m.tr*1.05,y:-h-m.tr*.18},{x:side*(reach+m.tr*.12),y:-h-a.h*.78},{x:side*reach,y:-h-a.h}];}
function cubicPt(p,t){const u=1-t;return{x:u*u*u*p[0].x+3*u*u*t*p[1].x+3*u*t*t*p[2].x+t*t*t*p[3].x,y:u*u*u*p[0].y+3*u*u*t*p[1].y+3*u*t*t*p[2].y+t*t*t*p[3].y};}
function cubicTan(p,t){const u=1-t;return{x:3*u*u*(p[1].x-p[0].x)+6*u*t*(p[2].x-p[1].x)+3*t*t*(p[3].x-p[2].x),y:3*u*u*(p[1].y-p[0].y)+6*u*t*(p[2].y-p[1].y)+3*t*t*(p[3].y-p[2].y)};}
function traceCubic(p){ctx.beginPath();ctx.moveTo(p[0].x,p[0].y);ctx.bezierCurveTo(p[1].x,p[1].y,p[2].x,p[2].y,p[3].x,p[3].y);}
function drawCactusShadow(o){
  const m=cactusMetrics(o),sx=m.top*.58,sy=m.top*.26;
  const b=sprBounds(-o.size*1.15,-o.size*.35,o.size*2.7+sx,o.size*1.5+sy);
  sprPut(o,'_shd',objStamp(o)+'|cactusSh',b,()=>{
    ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
    ctx.fillStyle='rgba(78,56,28,.28)';ctx.beginPath();ctx.ellipse(2,3,m.tr*1.8,m.tr*.9,0,0,TAU);ctx.fill();
    shadowCapsule(0,0,sx,sy,m.tr*1.5,'rgba(78,56,28,.3)');
    ctx.translate(sx,sy);ctx.scale(1.05,.52);
    for(const arm of o.arms||[]){const p=cactusArmCurve(o,arm,m);ctx.strokeStyle='rgba(78,56,28,.3)';ctx.lineWidth=m.tr*1.5;traceCubic(p);ctx.stroke();}
    shadowCapsule(0,-m.top,0,0,m.tr*1.95,'rgba(78,56,28,.36)');
    ctx.fillStyle='rgba(126,96,49,.26)';ctx.beginPath();ctx.ellipse(0,0,m.tr*1.35,m.tr*.62,0,0,TAU);ctx.fill();
    ctx.restore();
  });
  sprDraw(o,'_shd',o.x,o.y);}
function drawCactusBody(o){
  const m=cactusMetrics(o),tr=m.tr,top=m.top;
  const b=sprBounds(-o.size*1.1,-top-o.size*.8,o.size*2.2,top+o.size*1.7);
  sprPut(o,'_spr',objStamp(o)+'|cactus',b,()=>paintCactusBody(stillObj(o,{x:0,y:0,flash:0,shake:0})));
  ctx.save();if(o.shake>0)ctx.translate(rand(-2,2)*o.shake*4,rand(-1.5,1.5)*o.shake*4);
  sprDraw(o,'_spr',o.x,o.y);
  if(o.flash>0){ctx.globalAlpha=Math.min(.75,o.flash*4);ctx.fillStyle='#fff';rr(ctx,o.x-tr,o.y-top,tr*2,top,tr);ctx.fill();ctx.globalAlpha=1;}
  ctx.restore();o.flash=Math.max(0,o.flash-.016);o.shake=Math.max(0,o.shake-.024);}
function paintCactusBody(o){
  const m=cactusMetrics(o),tr=m.tr,top=m.top;
  ctx.save();if(o.shake>0)ctx.translate(rand(-2,2)*o.shake*4,rand(-1.5,1.5)*o.shake*4);
  ctx.translate(o.x,o.y);
  ctx.fillStyle='#a98748';ctx.beginPath();ctx.ellipse(0,4,tr*1.85,tr*.82,0,0,TAU);ctx.fill();
  ctx.fillStyle='#c2a158';ctx.beginPath();ctx.ellipse(0,2,tr*1.68,tr*.7,0,0,TAU);ctx.fill();
  ctx.fillStyle='rgba(236,210,146,.55)';ctx.beginPath();ctx.ellipse(-tr*.38,0,tr*.72,tr*.26,0,0,TAU);ctx.fill();
  const arms=o.arms||[];
  for(let i=0;i<arms.length;i++){
    const p=cactusArmCurve(o,arms[i],m),aw=tr*1.42;ctx.lineCap='round';ctx.lineJoin='round';
    traceCubic(p);ctx.strokeStyle='#174d1b';ctx.lineWidth=aw+3;ctx.stroke();
    ctx.save();ctx.translate(aw*.16,aw*.1);traceCubic(p);ctx.strokeStyle='#206124';ctx.lineWidth=aw*.62;ctx.stroke();ctx.restore();
    traceCubic(p);ctx.strokeStyle='#2e7d32';ctx.lineWidth=aw;ctx.stroke();
    ctx.save();ctx.translate(-aw*.2,-aw*.12);traceCubic(p);ctx.strokeStyle='#4caf50';ctx.lineWidth=aw*.26;ctx.stroke();ctx.restore();
    traceCubic(p);ctx.strokeStyle='#1b5e20';ctx.lineWidth=1.1;ctx.stroke();
    for(let j=0;j<7;j++){const t=.1+j*.13,pt=cubicPt(p,t),tn=cubicTan(p,t),l=Math.hypot(tn.x,tn.y)||1,nx=-tn.y/l,ny=tn.x/l,wag=Math.sin(o.ph*2+j*1.7+i)*.6;
      ctx.strokeStyle='#dbe9a8';ctx.lineWidth=.75;
      for(const s of [-1,1]){ctx.beginPath();ctx.moveTo(pt.x+nx*s*aw*.32,pt.y+ny*s*aw*.32);ctx.lineTo(pt.x+nx*s*(aw*.6+wag),pt.y+ny*s*(aw*.6+wag));ctx.stroke();}}
  }
  ctx.fillStyle='#174d1b';rr(ctx,-tr-1.5,-top-1.5,(tr+1.5)*2,top+3.5,tr+1.5);ctx.fill();
  ctx.fillStyle='#2e7d32';rr(ctx,-tr,-top,tr*2,top,tr);ctx.fill();
  ctx.globalAlpha=.9;ctx.fillStyle='#206124';ctx.beginPath();ctx.moveTo(tr*.05,-top+tr*.35);ctx.quadraticCurveTo(tr*.35,-top*.5,tr*.95,-top+tr*.4);ctx.lineTo(tr*.95,-tr*.15);ctx.quadraticCurveTo(tr*.5,0,tr*.05,0);ctx.closePath();ctx.fill();
  ctx.globalAlpha=.85;ctx.fillStyle='#4caf50';ctx.beginPath();ctx.moveTo(-tr*.72,-top+tr*.55);ctx.quadraticCurveTo(-tr*.96,-top*.45,-tr*.72,-tr*.25);ctx.lineTo(-tr*.5,-tr*.2);ctx.quadraticCurveTo(-tr*.72,-top*.5,-tr*.48,-top+tr*.6);ctx.closePath();ctx.fill();ctx.globalAlpha=1;
  for(let i=-2;i<=2;i++){const off=i*tr*.28,wob=Math.sin(o.ph+i)*tr*.08;
    ctx.strokeStyle=i===2?'#174d1b':'#1b5e20';ctx.lineWidth=i===0?1.6:1.1;ctx.beginPath();ctx.moveTo(off+wob,-top+tr*.65);ctx.bezierCurveTo(off-wob,-top*.6,off+Math.cos(o.ph+i)*tr*.08,-top*.3,off,-tr*.22);ctx.stroke();
    ctx.strokeStyle='rgba(106,190,86,.75)';ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(off-1.2+wob,-top+tr*.7);ctx.bezierCurveTo(off-1.2-wob,-top*.6,off-1.2+Math.cos(o.ph+i)*tr*.08,-top*.3,off-1.2,-tr*.24);ctx.stroke();}
  ctx.strokeStyle='#dbe9a8';ctx.lineWidth=.8;
  for(let j=0;j<9;j++){const yy=-top+tr*.7+j*(top-tr*.85)/8;
    for(const off of [-tr*.82,0,tr*.82]){const lean=Math.sin(o.ph*1.7+j*1.3+off)*.8;ctx.beginPath();ctx.moveTo(off,yy);ctx.lineTo(off+(off<0?-2.6:off>0?2.6:lean),yy-2.4);ctx.stroke();}}
  if(o.flower){
    const fy=-top-tr*.18;
    for(let row=0;row<2;row++){const n=row?5:7,ring=tr*(row?.28:.52),rx=tr*(row?.24:.36),ry=tr*(row?.16:.22);ctx.fillStyle=row?shade(o.flower,1.12):shade(o.flower,.78);
      for(let i=0;i<n;i++){const a=TAU*i/n+o.ph*.1+row*.3;ctx.beginPath();ctx.ellipse(Math.cos(a)*ring,fy+Math.sin(a)*ring,rx,ry,a,0,TAU);ctx.fill();}}
    ctx.fillStyle='#f9a825';ctx.beginPath();ctx.arc(0,fy,tr*.25,0,TAU);ctx.fill();
    ctx.fillStyle='#ffe082';ctx.beginPath();ctx.arc(-tr*.04,fy-tr*.03,tr*.16,0,TAU);ctx.fill();}
  if(o.flash>0){ctx.globalAlpha=Math.min(.75,o.flash*4);ctx.fillStyle='#fff';rr(ctx,-tr,-top,tr*2,top,tr);ctx.fill();ctx.globalAlpha=1;}
  o.flash=Math.max(0,o.flash-.016);o.shake=Math.max(0,o.shake-.024);ctx.restore();}
function drawBoulder(o){
  const s=o.size,b=sprBounds(-s*1.35,-s*1.25,s*2.7,s*2.5);
  sprPut(o,'_spr',objStamp(o)+'|boulder',b,()=>paintBoulder(stillObj(o,{x:0,y:0,flash:0,shake:0,noSparkle:true})));
  ctx.save();if(o.shake>0)ctx.translate(rand(-2,2)*o.shake*4,rand(-1.5,1.5)*o.shake*4);
  sprDraw(o,'_spr',o.x,o.y);
  if(o.ore){const gl=({diamond:'#d6eaf8',gold:'#fcf3cf',iron:'#ffffff',copper:'#f5b041'})[o.ore];
    if(gl){ctx.save();ctx.translate(o.x,o.y);ctx.fillStyle=gl;
      for(const v of o.veins||[]){ctx.globalAlpha=.45+.55*Math.sin(wTime*3+o.ph+v.dx);ctx.beginPath();ctx.moveTo(v.dx-v.r*.35,v.dy-v.r*.5);ctx.lineTo(v.dx+v.r*.2,v.dy-v.r*.2);ctx.lineTo(v.dx-v.r*.1,v.dy+v.r*.2);ctx.closePath();ctx.fill();}
      ctx.globalAlpha=1;ctx.restore();}}
  if(o.flash>0){ctx.save();ctx.translate(o.x,o.y);ctx.globalAlpha=Math.min(.7,o.flash*4);propPath(o.poly);ctx.fillStyle='#fff';ctx.fill();ctx.globalAlpha=1;ctx.restore();}
  ctx.restore();o.flash=Math.max(0,o.flash-.016);o.shake=Math.max(0,o.shake-.024);}
function paintBoulder(o){
  const s=o.size;
  ctx.save();if(o.shake>0)ctx.translate(rand(-2,2)*o.shake*4,rand(-1.5,1.5)*o.shake*4);ctx.translate(o.x,o.y);
  propPath(o.poly);ctx.fillStyle='#687378';ctx.fill();ctx.strokeStyle='#34495e';ctx.lineWidth=2;ctx.stroke();
  ctx.save();propPath(o.poly);ctx.clip();ctx.fillStyle='#465054';ctx.beginPath();ctx.moveTo(s*.95,-s*.12);ctx.lineTo(s*.62,s*.78);ctx.lineTo(-s*.08,s*.98);ctx.lineTo(s*.05,s*.08);ctx.closePath();ctx.fill();ctx.restore();
  propPath(o.top);ctx.fillStyle='#8c989e';ctx.fill();ctx.strokeStyle='#5f6b70';ctx.lineWidth=1;ctx.stroke();
  ctx.save();propPath(o.top);ctx.clip();ctx.fillStyle='rgba(226,238,242,.24)';ctx.beginPath();ctx.moveTo(-s*.76,-s*.42);ctx.lineTo(-s*.18,-s*.64);ctx.lineTo(-s*.42,-s*.12);ctx.closePath();ctx.fill();ctx.restore();
  const c=o.crack||[];
  if(c.length>=6){ctx.strokeStyle='#2c3e50';ctx.lineWidth=1.7;ctx.beginPath();ctx.moveTo(c[0],c[1]);ctx.lineTo(c[2],c[3]);ctx.lineTo(c[4],c[5]);ctx.stroke();
    ctx.strokeStyle='rgba(198,212,216,.35)';ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(c[0]-1,c[1]-1);ctx.lineTo(c[2]-1,c[3]-1);ctx.lineTo(c[4]-1,c[5]-1);ctx.stroke();
    ctx.strokeStyle='#36474f';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(c[2],c[3]);ctx.lineTo(c[2]+s*.12,c[3]-s*.18);ctx.moveTo(c[2],c[3]);ctx.lineTo(c[2]-s*.14,c[3]+s*.1);ctx.stroke();}
  for(let i=0;i<3;i++){const a=o.ph+i*2.2,dx=Math.cos(a)*s*.72,dy=Math.sin(a)*s*.46+s*.12,r=s*(.075+i*.012);
    ctx.fillStyle='#7d888c';ctx.strokeStyle='#3f494d';ctx.lineWidth=1;ctx.beginPath();
    for(let j=0;j<5;j++){const an=TAU*j/5+a*.3,x=dx+Math.cos(an)*r*(.8+.2*Math.sin(j+i)),y=dy+Math.sin(an)*r*.68;j?ctx.lineTo(x,y):ctx.moveTo(x,y);}
    ctx.closePath();ctx.fill();ctx.stroke();}
  const OC={diamond:['#5dade2','#d6eaf8'],gold:['#f1c40f','#fcf3cf'],iron:['#d5dbdb','#ffffff'],copper:['#d35400','#f5b041']};
  if(o.ore){const mc=OC[o.ore][0],gl=OC[o.ore][1];
    for(const v of o.veins||[]){ctx.fillStyle='#2d3438';ctx.beginPath();for(let j=0;j<6;j++){const a=TAU*j/6+v.dx*.1,r=v.r*1.5,x=v.dx+Math.cos(a)*r,y=v.dy+Math.sin(a)*r*.78;j?ctx.lineTo(x,y):ctx.moveTo(x,y);}ctx.closePath();ctx.fill();
      ctx.fillStyle=mc;ctx.strokeStyle='#263238';ctx.lineWidth=1;ctx.beginPath();for(let j=0;j<5;j++){const a=TAU*j/5+v.dy*.1,r=v.r*(j%2?.72:1.15),x=v.dx+Math.cos(a)*r,y=v.dy+Math.sin(a)*r*.82;j?ctx.lineTo(x,y):ctx.moveTo(x,y);}ctx.closePath();ctx.fill();ctx.stroke();
      ctx.globalAlpha=o.noSparkle?.8:.45+.55*Math.sin(wTime*3+o.ph+v.dx);ctx.fillStyle=gl;ctx.beginPath();ctx.moveTo(v.dx-v.r*.35,v.dy-v.r*.5);ctx.lineTo(v.dx+v.r*.2,v.dy-v.r*.2);ctx.lineTo(v.dx-v.r*.1,v.dy+v.r*.2);ctx.closePath();ctx.fill();ctx.globalAlpha=1;}}
  if(o.flash>0){ctx.globalAlpha=Math.min(.7,o.flash*4);propPath(o.poly);ctx.fillStyle='#fff';ctx.fill();ctx.globalAlpha=1;}
  o.flash=Math.max(0,o.flash-.016);o.shake=Math.max(0,o.shake-.024);ctx.restore();}
function drawBushShadow(o){
  const h=o.size*.72,sx=h*.58,sy=h*.26,col=o.style==='snow'?'rgba(35,58,72,.3)':'rgba(24,38,18,.32)';
  const b=sprBounds(-o.size*1.15,-o.size*.45,o.size*2.6+sx,o.size*1.5+sy);
  sprPut(o,'_shd',objStamp(o)+'|bushSh',b,()=>{
    ctx.save();ctx.fillStyle=col;ctx.beginPath();ctx.ellipse(2,4,o.size*.82,o.size*.42,0,0,TAU);ctx.fill();
    shadowCapsule(0,0,sx,sy,o.size*.55,col);
    ctx.translate(sx,sy);ctx.scale(1.05,.52);
    for(const blob of o.blobs||[]){ctx.beginPath();ctx.ellipse(blob.dx,blob.dy,blob.r*.92,blob.r*.72,0,0,TAU);ctx.fill();}
    ctx.restore();
  });
  sprDraw(o,'_shd',o.x,o.y);}
function bushTick(o){
  const touched=o.rustle>0,dry=o.style==='savanna';
  if(o.style==='snow'&&touched&&!o._snowTouched&&typeof burst==='function'){const q=Math.max(6,o.size*.35),c=chunkAt(Math.floor(o.x/CH),Math.floor(o.y/CH));
    const inSnow=!!c&&biomeAt(o.x,o.y)==='snow'&&biomeAt(o.x+q,o.y)==='snow'&&biomeAt(o.x-q,o.y)==='snow'&&biomeAt(o.x,o.y+q)==='snow'&&biomeAt(o.x,o.y-q)==='snow';
    if(inSnow)burst(o.x,o.y-o.size*.35,'frost',7,70,.7,3,'#dce8f0');}
  else if(touched&&!o._snowTouched&&typeof burst==='function')burst(o.x,o.y-o.size*.35,dry?'dirt':'leaf',5,60,.5,2.5,dry?'#b09a4a':'#4c8b3b');
  o._snowTouched=touched;o.rustle=Math.max(0,o.rustle-.016);}
function drawBush(o){
  const s=o.size,b=sprBounds(-s*1.45,-s*1.35,s*2.9,s*2.7);
  bushTick(o);
  sprPut(o,'_spr',objStamp(o)+'|bush',b,()=>paintBush(stillObj(o,{x:0,y:0,flash:0,shake:0,rustle:0})));
  const sc=1+Math.sin(o.rustle*26)*.07*o.rustle;
  sprDraw(o,'_spr',o.x,o.y,sc,sc);
  if(o.flash>0){ctx.save();ctx.translate(o.x,o.y);ctx.scale(sc,sc);ctx.globalAlpha=Math.min(.7,o.flash*4);ctx.fillStyle='#fff';
    for(const blob of o.blobs||[]){foliagePath(blob.dx,blob.dy,blob.r*.96,o.ph+2.3,7);ctx.fill();}
    ctx.globalAlpha=1;ctx.restore();o.flash=Math.max(0,o.flash-.016);}}
function paintBush(o){
  const snow=o.style==='snow',dry=o.style==='savanna',sc=1+Math.sin(o.rustle*26)*.07*o.rustle;
  ctx.save();ctx.translate(o.x,o.y);ctx.scale(sc,sc);
  const dark=snow?'#5a7180':dry?'#554d24':'#123f1c',main=snow?'#7f96a6':dry?'#6e662a':'#1e6b2b',light=snow?'#dce8f0':dry?'#8c8238':'#2e8b3c';
  ctx.lineCap='round';ctx.lineJoin='round';
  for(let i=0;i<5;i++){const a=o.ph+i*TAU/5,len=o.size*(.42+.1*Math.sin(o.ph+i*1.7));ctx.strokeStyle=dark;ctx.lineWidth=Math.max(1,o.size*.05);ctx.beginPath();ctx.moveTo(0,2);ctx.quadraticCurveTo(Math.cos(a)*len*.5,-len*.28,Math.cos(a)*len,Math.sin(a)*len*.38);ctx.stroke();}
  for(let i=0;i<(o.blobs||[]).length;i++){const b=o.blobs[i];foliagePath(b.dx+1,b.dy+4,b.r*1.05,o.ph+i*2.3,6);ctx.fillStyle=dark;ctx.fill();}
  for(let i=0;i<(o.blobs||[]).length;i++){const b=o.blobs[i];foliagePath(b.dx,b.dy,b.r*.96,o.ph+i*1.7,7);ctx.fillStyle=main;ctx.fill();ctx.strokeStyle=dark;ctx.lineWidth=1;ctx.stroke();}
  for(let i=0;i<(o.blobs||[]).length;i++){const b=o.blobs[i];foliagePath(b.dx-3,b.dy-4,b.r*.7,o.ph+i*2.9,6);ctx.globalAlpha=.9;ctx.fillStyle=light;ctx.fill();ctx.globalAlpha=1;
    for(let j=0;j<6;j++){const a=o.ph*.4+i*1.3+j*TAU/6,ex=b.dx+Math.cos(a)*b.r*.88,ey=b.dy+Math.sin(a)*b.r*.7;ctx.save();ctx.translate(ex,ey);ctx.rotate(a);ctx.fillStyle=j%2?light:main;ctx.beginPath();ctx.moveTo(0,-b.r*.22);ctx.lineTo(b.r*.24,0);ctx.lineTo(0,b.r*.2);ctx.lineTo(-b.r*.14,0);ctx.closePath();ctx.fill();ctx.restore();}}
  if(snow){for(const b of o.blobs||[]){ctx.fillStyle='#b8d4e8';ctx.beginPath();ctx.ellipse(b.dx-1,b.dy-b.r*.38+2,b.r*.74,b.r*.34,0,0,TAU);ctx.fill();ctx.fillStyle='#f4fbff';ctx.beginPath();ctx.ellipse(b.dx-2,b.dy-b.r*.52,b.r*.7,b.r*.3,0,0,TAU);ctx.fill();}}
  if(dry){ctx.strokeStyle='#4f4720';ctx.lineWidth=1.4;for(let i=0;i<7;i++){const a=o.ph+i*TAU/7,len=o.size*(.55+.12*Math.sin(i*2.1));ctx.beginPath();ctx.moveTo(Math.cos(a)*o.size*.2,Math.sin(a)*o.size*.1);ctx.lineTo(Math.cos(a)*len,-len*.35);ctx.stroke();ctx.beginPath();ctx.moveTo(Math.cos(a)*len*.65,-len*.23);ctx.lineTo(Math.cos(a)*len*.8+3,-len*.38);ctx.stroke();}}
  for(const b of o.berries||[]){ctx.strokeStyle=dark;ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(b.dx,b.dy+2);ctx.lineTo(b.dx-1,b.dy-2);ctx.stroke();
    for(let i=0;i<3;i++){const bx=b.dx+(i-1)*2.6,by=b.dy+Math.sin(i*1.9+o.ph)*1.5;ctx.fillStyle=snow?'#5dade2':'#e74c3c';ctx.beginPath();ctx.arc(bx,by,snow?1.7:2.2,0,TAU);ctx.fill();ctx.fillStyle=snow?'#d6eaf8':'#fadbd8';ctx.beginPath();ctx.arc(bx-.6,by-.7,.75,0,TAU);ctx.fill();}}
  ctx.restore();}
function leafShape(x,y,r,a,fill){ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.fillStyle=fill;ctx.strokeStyle='#5c3518';ctx.lineWidth=.6;ctx.beginPath();ctx.moveTo(0,-r);ctx.lineTo(r*.42,-r*.56);ctx.lineTo(r*.68,-r*.1);ctx.lineTo(r*.4,r*.34);ctx.lineTo(r*.2,r*.9);ctx.lineTo(0,r*.5);ctx.lineTo(-r*.2,r*.9);ctx.lineTo(-r*.4,r*.34);ctx.lineTo(-r*.68,-r*.1);ctx.lineTo(-r*.42,-r*.56);ctx.closePath();ctx.fill();ctx.stroke();ctx.strokeStyle='rgba(80,44,18,.7)';ctx.lineWidth=.7;ctx.beginPath();ctx.moveTo(0,-r*.78);ctx.lineTo(0,r*.7);ctx.stroke();ctx.restore();}
function drawLeafPile(o){
  const sc=1+Math.sin(o.rustle*22)*.09*o.rustle,s=o.size;o.rustle=Math.max(0,o.rustle-.016);
  ctx.save();ctx.fillStyle='rgba(30,25,10,.28)';ctx.beginPath();ctx.ellipse(o.x+2,o.y+4,s*1.05,s*.48,0,0,TAU);ctx.fill();
  ctx.translate(o.x,o.y);ctx.scale(sc,sc);
  ctx.fillStyle='#5c3518';ctx.beginPath();ctx.ellipse(0,2,s*.92,s*.4,0,0,TAU);ctx.fill();
  ctx.fillStyle='#7a4a21';ctx.beginPath();ctx.ellipse(-s*.1,0,s*.78,s*.33,0,0,TAU);ctx.fill();
  const palette=['#8b1e1e','#c96418','#d99a1f','#b06a28','#a83a12'];
  for(let i=0;i<(o.blobs||[]).length;i++){const b=o.blobs[i],col=b.c||palette[i%palette.length];leafShape(b.dx,b.dy,b.r,b.a,col);}
  for(let i=0;i<2;i++){const a=o.ph+i*2.4,len=s*(.7+.2*Math.sin(i));ctx.strokeStyle='#5c3518';ctx.lineWidth=1.2;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(-Math.cos(a)*s*.5,Math.sin(a)*s*.2);ctx.lineTo(Math.cos(a)*len,Math.sin(a)*len*.35);ctx.stroke();ctx.beginPath();ctx.moveTo(Math.cos(a)*len*.5,Math.sin(a)*len*.18);ctx.lineTo(Math.cos(a)*len*.7+3,Math.sin(a)*len*.25-3);ctx.stroke();}
  ctx.restore();}
function drawCanopy(o){
const w=(o.w||104)*.5,h=(o.h||62)*.5;
ctx.save();ctx.translate(o.x,o.y);
ctx.fillStyle='rgba(8,12,8,.4)';ctx.beginPath();ctx.ellipse(4,8,w*.95,h*.32,0,0,TAU);ctx.fill();
ctx.strokeStyle='#4b3826';ctx.lineWidth=3;ctx.lineCap='round';
for(const sx of[-1,1])for(const sy of[-1,1]){ctx.beginPath();ctx.moveTo(sx*w*.86,sy*h*.7);ctx.lineTo(sx*w*.72,sy*h*.58-18);ctx.stroke();}
poly(ctx,[[-w,-h*.18],[-w*.72,-h*.58],[w*.72,-h*.58],[w,-h*.18],[w*.82,h*.5],[-w*.82,h*.5]],'#6c6146','#3a3427',1.4);
for(let i=-2;i<=2;i++){const x=i*w*.32;poly(ctx,[[x-w*.14,-h*.52],[x+w*.14,-h*.52],[x+w*.1,h*.48],[x-w*.1,h*.48]],i%2?'rgba(150,131,91,.55)':'rgba(72,62,43,.45)');}
ln(ctx,-w*.86,-h*.18,w*.86,-h*.18,'#9a8c66',2);
ctx.fillStyle='#3a3427';for(let x=-w*.78;x<=w*.78;x+=16)ctx.fillRect(x,h*.48,7,3);
ctx.restore();}
function canopyTR(o){
  const chk=e=>Math.abs(e.x-o.x)<o.size*1.15&&(e.y-o.y)>-o.size*1.5&&(e.y-o.y)<10;
  if(player&&mode!=='menu'&&chk(player))return true;
  for(const e of enemies)if(chk(e))return true;
  return false;}
function drawCanopy(o){
  const s=o.size,b=sprBounds(-s*1.4,-s*1.45,s*2.8,s*2.15);
  sprPut(o,'_canopySpr',objStamp(o)+'|canopy',b,()=>paintCanopy(stillObj(o,{x:0,y:o.th,shake:0,flash:0}),true));
  const sway=Math.sin(wTime*.9+o.ph)*1.4;
  const px=o.x+sway+(o.shake>0?rand(-2.5,2.5)*o.shake*4:0),py=o.y-o.th+(o.shake>0?rand(-2,2)*o.shake*4:0);
  ctx.save();if(canopyTR(o))ctx.globalAlpha=.42;
  if(o._canopySpr)sprDraw(o,'_canopySpr',px,py);ctx.restore();}
function paintCanopy(o,paint){
  const sway=paint?0:Math.sin(wTime*.9+o.ph)*1.4;
  const px=o.x+sway+(o.shake>0?rand(-2.5,2.5)*o.shake*4:0),py=o.y-o.th+(o.shake>0?rand(-2,2)*o.shake*4:0);
  const tr=!paint&&canopyTR(o);
  ctx.save();ctx.globalAlpha=tr?.42:1;
  const style=o.style||'oak';
  if(style==='pine'||style==='snowpine'){
    const sn=style==='snowpine',layers=[{r:1.12,y:.14},{r:.88,y:-.16},{r:.62,y:-.44},{r:.36,y:-.7}];
    for(let i=0;i<layers.length;i++){const L=layers[i],r=o.size*L.r,cy=py+o.size*L.y,cx=px+sway*(i/4);
      pineTierPath(cx+2,cy+5,r,o.ph+i*1.9,.17);ctx.fillStyle=sn?'#0d2b3a':'#0d2b19';ctx.fill();
      pineTierPath(cx,cy,r,o.ph+i*1.9,.15);ctx.fillStyle=sn?['#1a4a35','#215a3e','#2a6b48','#367b52'][i]:['#153d22','#1e5731','#297342','#35864b'][i];ctx.fill();
      if(sn){pineTierPath(cx-1,cy+2,r*.9,o.ph+i*1.9+2,.12);ctx.fillStyle='#b8d4e8';ctx.fill();pineTierPath(cx-2,cy-2,r*.82,o.ph+i*1.9+3,.1);ctx.fillStyle='#eaf6ff';ctx.fill();}
      ctx.strokeStyle='#8fce7a';ctx.lineWidth=1.2;
      for(let j=0;j<10;j++){const a=TAU*j/10+o.ph*.2+i*.3,rad=r*(.84+.1*Math.sin(j*2.3+i));ctx.beginPath();ctx.moveTo(cx+Math.cos(a)*rad,cy+Math.sin(a)*rad*.68);ctx.lineTo(cx+Math.cos(a)*(rad+3),cy+Math.sin(a)*(rad+3)*.68+(Math.sin(a)>0?2:0));ctx.stroke();}}
    pineTierPath(px-1,py-o.size*.88,o.size*.2,o.ph+7,.05);ctx.fillStyle=sn?'#eaf6ff':'#3f9a55';ctx.fill();
  }else if(style==='acacia'){
    ctx.strokeStyle='#4f6b22';ctx.lineWidth=2;ctx.lineCap='round';
    for(let i=-2;i<=2;i++){const bx=px+i*o.size*.2;ctx.beginPath();ctx.moveTo(bx,py+o.size*.08);ctx.quadraticCurveTo(px+i*o.size*.12,py-o.size*.3,px+i*o.size*.34,py-o.size*.44);ctx.stroke();}
    const layers=[['#455e1e',.16,.42,1.24],['#64852c',.27,.34,1.08],['#85ab3c',.36,.25,.92]];
    for(let i=0;i<layers.length;i++){const L=layers[i];ctx.fillStyle=L[0];ctx.beginPath();ctx.ellipse(px+(i-1)*o.size*.06,py-o.size*L[1],o.size*L[3],o.size*L[2],0,0,TAU);ctx.fill();}
    for(let i=0;i<10;i++){const a=TAU*i/10+o.ph*.3,d=o.size*(.72+.08*Math.sin(i*2.1+o.ph));ctx.fillStyle=i%2?'#85ab3c':'#64852c';ctx.beginPath();ctx.ellipse(px+Math.cos(a)*d,py-o.size*.36+Math.sin(a)*o.size*.2,o.size*.13,o.size*.07,a,0,TAU);ctx.fill();}
  }else{
    const au=style==='autumn',dark=au?'#6e2c12':'#12441b',light=au?'#f0a326':'#359c42',blobs=o.blobs||[];
    for(let i=0;i<blobs.length;i++){const b=blobs[i];foliagePath(px+b.dx+2,py+b.dy+5,b.r*1.04,o.ph+i*2.3,6);ctx.fillStyle=dark;ctx.fill();ctx.strokeStyle=au?'#4b1e0c':'#0c3014';ctx.lineWidth=1.2;ctx.stroke();}
    for(let i=0;i<blobs.length;i++){const b=blobs[i];foliagePath(px+b.dx,py+b.dy,b.r,o.ph+i*1.7,7);ctx.fillStyle=au?(i%2?'#b54714':'#c96418'):'#216e2d';ctx.fill();ctx.strokeStyle=dark;ctx.lineWidth=1;ctx.stroke();}
    for(let i=0;i<blobs.length;i++){const b=blobs[i];foliagePath(px+b.dx-3,py+b.dy-4,b.r*.76,o.ph+i*2.9,6);ctx.fillStyle=light;ctx.globalAlpha=(tr?.42:1)*.92;ctx.fill();ctx.globalAlpha=tr?.42:1;}
    for(let i=0;i<blobs.length;i++){const b=blobs[i];for(let j=0;j<4;j++){const a=o.ph*.4+i*1.7+j*TAU/4,ex=px+b.dx+Math.cos(a)*b.r*.88,ey=py+b.dy+Math.sin(a)*b.r*.72;ctx.fillStyle=j%2?light:(au?'#c96418':'#216e2d');ctx.beginPath();ctx.ellipse(ex,ey,b.r*.16,b.r*.09,a,0,TAU);ctx.fill();}}
  }
  ctx.restore();}
