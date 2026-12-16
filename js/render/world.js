"use strict";
const SUN_ANGLE=.42,SUN_DX=Math.cos(SUN_ANGLE),SUN_DY=Math.sin(SUN_ANGLE),SPR_MAX=220;
let sprGenBudget=4;
const poiSprCache=new Map();
function sprBounds(x,y,w,h){
  const size=v=>clamp(Math.max(2,Math.ceil(Number(v)||2)),2,SPR_MAX);
  return{x:Math.round(Number(x)||0),y:Math.round(Number(y)||0),w:size(w),h:size(h)};
}
function stillObj(o,over){return Object.assign(Object.create(o),over||{});}
function objStamp(o){return[o.kind,o.style,o.size,o.hp,o.maxhp,o.broken,o.ore,o.flower,o.h,Math.round((o.ph||0)*100),(o.blobs||[]).length,(o.arms||[]).length,(o.veins||[]).length].join('|');}
let _giDepth=0,_giSave=null,_giRestore=null;
function _giSaveW(){_giDepth++;return _giSave.apply(this,arguments);}
function _giRestoreW(){if(_giDepth>0){_giDepth--;return _giRestore.apply(this,arguments);}}
function safeRenderItem(it){
  const c=ctx;_giSave=c.save;_giRestore=c.restore;_giDepth=0;
  c.save();c.save=_giSaveW;c.restore=_giRestoreW;
  try{const o=it.o;switch(it.t){case 0:drawObj(o);break;case 1:if(o.isBoss)drawBoss(o);else drawEnemySmart(o);break;case 2:drawHostage(o);break;case 3:drawPlayer();break;case 4:drawGren(o);break;case 5:drawAlly(o);break;case 6:drawStructure(o,false);break;}}
  catch(err){console.warn('Render item skipped:',err);}
  finally{
    while(_giDepth>0){_giDepth--;_giRestore.call(c);}
    _giRestore.call(c);
    c.save=_giSave;c.restore=_giRestore;
  }
}
function sprPut(o,slot,key,bounds,paint){
  const shared=typeof key==='string'&&key.startsWith('poi_');
  if(shared&&poiSprCache.has(key)){
    const hit=poiSprCache.get(key);
    o[slot]=hit.c;o[slot+'B']=hit.b;o[slot+'Key']=key;
    return;
  }
  if(o[slot+'Key']===key&&o[slot])return;
  bounds=sprBounds(bounds.x,bounds.y,bounds.w,bounds.h);
  if(sprGenBudget<=0){
    o[slot]=null;o[slot+'B']=null;o[slot+'Key']='';
    ctx.save();ctx.translate(o.x,o.y-(slot==='_canopySpr'?(o.th||0):0));
    ctx.beginPath();ctx.rect(bounds.x,bounds.y,bounds.w,bounds.h);ctx.clip();
    try{paint();}finally{ctx.restore();}
    return;
  }
  sprGenBudget--;
  const c=document.createElement('canvas');c.width=bounds.w;c.height=bounds.h;
  const prev=ctx;ctx=c.getContext('2d');ctx.setTransform(1,0,0,1,0,0);
  try{ctx.translate(-bounds.x,-bounds.y);paint();}finally{ctx=prev;}
  o[slot]=c;o[slot+'B']=bounds;o[slot+'Key']=key;
  if(shared)poiSprCache.set(key,{c,b:bounds});
}
function sprDraw(o,slot,x,y,sx,sy,alpha){
  const c=o[slot],b=o[slot+'B'];if(!c||!b)return;
  ctx.save();if(alpha!==undefined)ctx.globalAlpha=alpha;ctx.translate(x,y);ctx.scale(sx||1,sy||1);ctx.drawImage(c,b.x,b.y);ctx.restore();
}
const fxSprCache=new Map();
function colToRgba(col,a){
  col=String(col||'#ffffff').trim();
  let m=/^#([0-9a-f]{6})$/i.exec(col);
  if(m){const n=parseInt(m[1],16);return'rgba('+((n>>16)&255)+','+((n>>8)&255)+','+(n&255)+','+a+')';}
  m=/^#([0-9a-f]{3})$/i.exec(col);
  if(m){const s=m[1];return'rgba('+parseInt(s[0]+s[0],16)+','+parseInt(s[1]+s[1],16)+','+parseInt(s[2]+s[2],16)+','+a+')';}
  return a>=1?col:null;
}
function fxSpr(type,col){
  const key=type+'|'+col;
  let c=fxSprCache.get(key);if(c)return c;
  const S=32,R=16;c=document.createElement('canvas');c.width=c.height=S;
  const g=c.getContext('2d');g.translate(R,R);
  if(type==='glow'){
    const inner=colToRgba(col,1),mid=colToRgba(col,.72),out=colToRgba(col,0);
    if(out){const grd=g.createRadialGradient(0,0,0,0,0,R);grd.addColorStop(0,inner);grd.addColorStop(.35,mid);grd.addColorStop(1,out);g.fillStyle=grd;g.beginPath();g.arc(0,0,R,0,TAU);g.fill();}
    else{g.fillStyle=col;g.beginPath();g.arc(0,0,R*.8,0,TAU);g.fill();}
  }else{
    g.fillStyle=col;g.beginPath();g.arc(0,0,R*.92,0,TAU);g.fill();
  }
  fxSprCache.set(key,c);return c;
}
function fxDraw(type,col,x,y,r){if(!(r>0))return;ctx.drawImage(fxSpr(type,col),x-r,y-r,r*2,r*2);}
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
function propPath(p){ctx.beginPath();for(let i=0;i<p.length;i+=2){const x=p[i],y=p[i+1];i?ctx.lineTo(x,y):ctx.moveTo(x,y);}ctx.closePath();}
function shadowCapsule(x1,y1,x2,y2,w,col){ctx.strokeStyle=col;ctx.lineWidth=w;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();}
function drawPropShadow(o){
  const col='rgba(26,36,32,.34)',foot='rgba(78,56,28,.18)',s=o.size||13;
  const h=o.kind==='boulder'?s*.8:o.kind==='barrel'?16:o.kind==='crate'?s*1.15:(o.broken?o.h*.34:o.h*.88)||12;
  const tx=h*.58,ty=h*.26,w=o.kind==='barrel'?18:o.kind==='crate'?s*1.28:5.5;
  const b=sprBounds(-s*1.6-tx,-s*.7,s*3.2+tx*2,s*1.8+ty*2);
  sprPut(o,'_shd',objStamp(o)+'|propSh',b,()=>{
    ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
    if(o.kind==='boulder'){
      shadowCapsule(0,0,tx,ty,s*.7,col);
      ctx.save();ctx.translate(tx,ty);ctx.scale(1.05,.52);ctx.fillStyle=col;ctx.beginPath();
      for(let i=0;i<(o.poly||[]).length;i+=2){const x=o.poly[i],y=o.poly[i+1]*.62;i?ctx.lineTo(x,y):ctx.moveTo(x,y);}
      ctx.closePath();ctx.fill();ctx.restore();
      ctx.fillStyle=foot;ctx.beginPath();ctx.ellipse(2,4,s*.86,s*.48,0,0,TAU);ctx.fill();
    }else if(o.kind==='barrel'||o.kind==='crate'){
      shadowCapsule(0,0,tx,ty,w,col);
      ctx.save();ctx.translate(tx,ty);ctx.scale(1.05,.52);ctx.fillStyle=col;ctx.beginPath();ctx.ellipse(0,0,w*.48,w*.22,0,0,TAU);ctx.fill();ctx.restore();
      ctx.fillStyle=foot;ctx.beginPath();ctx.ellipse(2,3,w*.48,w*.22,0,0,TAU);ctx.fill();
    }else if(o.kind==='lamp'){
      shadowCapsule(0,0,tx,ty,5.5,col);
      if(!o.broken){ctx.save();ctx.translate(tx,ty);ctx.scale(1.05,.52);ctx.fillStyle=col;ctx.beginPath();ctx.ellipse(0,0,6,3,0,0,TAU);ctx.fill();ctx.restore();}
      ctx.fillStyle=foot;ctx.beginPath();ctx.ellipse(2,3,7,3.2,0,0,TAU);ctx.fill();
    }
    ctx.restore();
  });
  sprDraw(o,'_shd',o.x,o.y);}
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
const POI_WALL_PAL={concrete:{base:'#787f7b',top:'#a7aea9',dark:'#444b49',seam:'#585f5d'},brick:{base:'#7d5c4b',top:'#a87a62',dark:'#4a342b',seam:'#5c4337'},metal:{base:'#5c6b73',top:'#95a6af',dark:'#2e383f',seam:'#3d484f'},steel:{base:'#8b9ba5',top:'#c5d3da',dark:'#495a64',seam:'#60727c'},sandbag:{base:'#8e8058',top:'#b7a975',dark:'#5d5338',seam:'#756a49'},wood:{base:'#6b4c2e',top:'#977149',dark:'#3b2917',seam:'#50371f'},log:{base:'#5b3d24',top:'#8b6338',dark:'#2d1e11',seam:'#43301b'}};
function drawWall(o){
const w=o.w||60,h=o.h||18,mat=o.mat||'concrete',pal=POI_WALL_PAL[mat]||POI_WALL_PAL.concrete;
const rad=Math.hypot(w,h)*.5+26;
sprPut(o,'_poiSpr','poi_wall_'+w+'x'+h+'_'+mat,sprBounds(-rad,-rad,rad*2,rad*2),()=>paintWall(stillObj(o,{x:0,y:0,ang:0,flash:0,ph:0}),w,h,mat,pal));
ctx.save();ctx.translate(o.x,o.y);sprDraw(o,'_poiSpr',0,0);
if(o.flash>0){ctx.globalAlpha=Math.min(.7,o.flash*4);ctx.fillStyle='#fff';ctx.fillRect(-w*.5,-h*.5,w,h);ctx.globalAlpha=1;}
ctx.restore();o.flash=Math.max(0,o.flash-.016);
}
function paintWall(o,w,h,mat,pal){
const v=o.ph||0;
ctx.save();
ctx.fillStyle='rgba(4,8,6,.4)';ctx.fillRect(-w*.5+10,-h*.5+12,w,h);
ctx.fillStyle='rgba(6,10,8,.52)';ctx.fillRect(-w*.5+6,-h*.5+8,w,h);
ctx.fillStyle=pal.base;ctx.fillRect(-w*.5,-h*.5,w,h);
ctx.fillStyle=pal.top;ctx.fillRect(-w*.5,-h*.5,w,Math.max(3,h*.27));
ctx.fillStyle=pal.dark;ctx.fillRect(-w*.5,h*.5-Math.max(3,h*.22),w,Math.max(3,h*.22));
ctx.strokeStyle='rgba(10,14,12,.82)';ctx.lineWidth=1.4;ctx.strokeRect(-w*.5,-h*.5,w,h);
if(mat==='brick'){
for(let row=0,y=-h*.5+9;y<h*.5-3;y+=9,row++){
ln(ctx,-w*.5,y,w*.5,y,pal.seam,1);
for(let x=-w*.5+(row%2?12:0);x<w*.5;x+=24)ln(ctx,x,y-9,x,y,pal.seam,1);
}
for(let i=0;i<7;i++){const x=-w*.5+(i+.5)*w/7,y=-h*.5+hash2(i,v,seed+771)*3;
poly(ctx,[[x,y],[x+w/12,y],[x+w/16,y-3-hash2(i,v,seed+772)*3],[x+2,y-1]],pal.dark);}
}else if(mat==='metal'||mat==='steel'){
for(let x=-w*.5+8;x<w*.5;x+=13){ln(ctx,x,-h*.5+1,x,h*.5-1,pal.seam,1);ln(ctx,x+1,-h*.5+2,x+1,h*.5-2,pal.top,.7);}
ctx.fillStyle=pal.dark;for(let x=-w*.5+7;x<w*.5;x+=13)for(const yy of[-h*.5+3,h*.5-3]){ctx.beginPath();ctx.arc(x,yy,1.2,0,TAU);ctx.fill();}
ln(ctx,-w*.5+2,-h*.5+3,w*.5-2,-h*.5+3,'rgba(237,248,252,.35)',1);
for(let i=0;i<6;i++){const x=-w*.5+hash2(i,v,seed+773)*w,y=-h*.5+hash2(v,i,seed+774)*h;ln(ctx,x,y,x+2+i%3*3,y+1,pal.dark,.7);}
}else if(mat==='sandbag'){
ctx.fillStyle='rgba(24,22,14,.5)';ctx.fillRect(-w*.5+2,-h*.5+7,w-4,h*.44);
for(let row=0;row<2;row++)for(let x=-w*.5+4+(row?10:0);x<w*.5-3;x+=20){
const yy=-h*.27+row*h*.52+(hash2(x,row+v,seed+775)-.5)*1.4;
ctx.fillStyle=pal.dark;ctx.beginPath();ctx.ellipse(x+1,yy+1.2,10,h*.4,0,0,TAU);ctx.fill();
ctx.fillStyle=pal.base;ctx.beginPath();ctx.ellipse(x,yy,9.5,h*.36,0,0,TAU);ctx.fill();
ctx.fillStyle=pal.top;ctx.beginPath();ctx.ellipse(x-1,yy-h*.12,6,h*.15,0,0,TAU);ctx.fill();
ctx.strokeStyle='rgba(78,69,45,.55)';ctx.lineWidth=.8;ctx.beginPath();ctx.ellipse(x,yy,9.5,h*.36,0,0,TAU);ctx.stroke();
}
}else{
for(let x=-w*.5+14;x<w*.5;x+=22){ln(ctx,x,-h*.5+1,x,h*.5-1,pal.seam,1);ln(ctx,x+1,-h*.5+2,x+1,h*.5-2,'rgba(211,219,213,.22)',.7);}
ln(ctx,-w*.5+2,0,w*.5-2,0,'rgba(38,44,41,.34)',.9);
if(mat==='wood'||mat==='log')for(let i=0;i<4;i++){const yy=-h*.5+h*(i+.5)/4;ln(ctx,-w*.5+3,yy,w*.5-3,yy+Math.sin(i*2.1+v)*1.2,'rgba(34,22,13,.42)',.8);}
else for(let i=0;i<4;i++){const x=-w*.5+4+hash2(i,v,seed+776)*(w-10);ln(ctx,x,-h*.5+2,x+4+hash2(v,i,seed+777)*4,h*.5-2,'rgba(30,35,33,.58)',.9);}
}
if(mat!=='sandbag'){
ctx.strokeStyle='rgba(36,40,38,.85)';ctx.lineWidth=1.5;
for(let i=0;i<2;i++){const x=w*.5-2+i*3,y=-h*.25+i*h*.4;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+6+i*2,y-1.5);ctx.stroke();}
}
for(let i=0;i<6;i++){
const x=(hash2(i,v,seed+778)-.5)*w,y=-h*.5+hash2(v,i,seed+779)*h,s=1.5+hash2(i,v,seed+780)*3;
poly(ctx,[[x,y],[x+s,y+s*.6],[x-s*.8,y+s*.9]],pal.dark);
}
ctx.restore();
}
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
function drawParapet(o){
const w=o.w||42,h=o.h||13,rad=Math.hypot(w,h)*.5+24;
sprPut(o,'_poiSpr','poi_parapet_'+w+'x'+h,sprBounds(-rad,-rad,rad*2,rad*2),()=>paintParapet(stillObj(o,{x:0,y:0,ang:0,flash:0,ph:0}),w,h));
ctx.save();ctx.translate(o.x,o.y);sprDraw(o,'_poiSpr',0,0);
if(o.flash>0){ctx.globalAlpha=Math.min(.7,o.flash*4);ctx.fillStyle='#fff';rr(ctx,-w*.5,-h*.65,w,h*1.3,h*.4);ctx.fill();ctx.globalAlpha=1;}
ctx.restore();o.flash=Math.max(0,o.flash-.016);
}
function paintParapet(o,w,h){
const hw=w*.5,hh=h*.5,ph=o.ph||0;
ctx.save();
ctx.fillStyle='rgba(12,16,12,.36)';ctx.beginPath();ctx.ellipse(4,6,hw*1.03,hh*.72,0,0,TAU);ctx.fill();
const body=()=>{ctx.beginPath();ctx.moveTo(-hw+2,hh*.5);ctx.lineTo(-hw+3,-hh*.15);ctx.quadraticCurveTo(0,-hh-5,hw-3,-hh*.15);ctx.lineTo(hw-1,hh*.5);ctx.quadraticCurveTo(0,hh*.78,-hw+2,hh*.5);ctx.closePath();};
ctx.fillStyle='#464c45';body();ctx.fill();ctx.strokeStyle='#30352f';ctx.lineWidth=1.2;ctx.stroke();
ctx.save();ctx.translate(0,-1);ctx.fillStyle='#7b8277';body();ctx.fill();ctx.restore();
for(let i=0;i<5;i++){
const step=(w-8)/5,x=-hw+4+i*step,top=-hh-2+Math.sin(Math.PI*(i+.5)/5)*4;
const col=['#848b80','#737a71','#949a8f','#6d746b'][((i+Math.round(ph*4))%4+4)%4];
poly(ctx,[[x,top],[x+step-1.3,top+.5],[x+step-2.4,top+h*.74],[x+.8,top+h*.76]],col,'#4c534b',.8);
ln(ctx,x+1.2,top+.8,x+step-2.1,top+1.3,'rgba(222,230,219,.36)',.7);
}
poly(ctx,[[-hw+1,-hh*.28],[-hw+6,-hh*.08],[-hw+2,hh*.5]],'#3c423b');
poly(ctx,[[hw-1,-hh*.2],[hw-6,hh*.08],[hw-2,hh*.5]],'#3c423b');
ln(ctx,-hw+11,hh*.2,-hw+15,-hh*.2,'rgba(44,49,43,.72)',.9);
ln(ctx,hw-14,-hh*.1,hw-9,hh*.38,'rgba(44,49,43,.68)',.9);
ln(ctx,2,-hh+1,5,hh*.4,'rgba(44,49,43,.55)',.8);
for(let i=0;i<5;i++){const x=-hw+6+i*(w-12)/4+(hash2(i,o.ph,seed+1044)-.5)*4,y=-hh+1+hash2(o.ph,i,seed+1045)*3;
ctx.fillStyle=i%2?'rgba(73,103,48,.62)':'rgba(96,121,58,.5)';ctx.beginPath();ctx.ellipse(x,y,2.5+hash2(i,o.ph,seed+1046)*2,1.2,0,0,TAU);ctx.fill();}
ctx.restore();
}
function drawWell(o){
const r=o.size||22,rad=104,needCache=o._poiSprKey!=='poi_well';
if(needCache&&sprGenBudget<=0)sprGenBudget=1;
sprPut(o,'_poiSpr','poi_well',sprBounds(-rad,-rad,rad*2,rad*2),()=>paintWell(stillObj(o,{x:0,y:0,ang:0,flash:0,ph:0}),r));
if(needCache&&sprGenBudget<=0)sprGenBudget=0;
ctx.save();ctx.translate(o.x,o.y);sprDraw(o,'_poiSpr',0,0);
if(o.flash>0){ctx.globalAlpha=Math.min(.7,o.flash*4);ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(0,-4,r+3,0,TAU);ctx.fill();ctx.globalAlpha=1;}
ctx.restore();o.flash=Math.max(0,o.flash-.016);
}
function paintWell(o,r){
const R=r||22,top=-8,bot=8,ph=o.ph||0,sx=SUN_DX*9,sy=SUN_DY*9+5;
ctx.save();
for(let k=3;k>=1;k--){ctx.globalAlpha=.08+.045*(3-k);ctx.fillStyle='#080d0a';ctx.beginPath();ctx.ellipse(sx*k*.5,sy*k*.5+4,R*(1.14+k*.12),R*(.5+k*.06),0,0,TAU);ctx.fill();}
ctx.globalAlpha=1;
for(let i=0;i<8;i++){const a=TAU*i/8+ph*.2,d=R*(.9+hash2(o.ph,i,seed+1047)*.24);
ctx.fillStyle=i%2?'rgba(64,96,45,.62)':'rgba(86,117,55,.5)';ctx.beginPath();ctx.ellipse(Math.cos(a)*d,Math.sin(a)*d*.5+4,3.5+hash2(i,o.ph,seed+1048)*4,1.8,0,0,TAU);ctx.fill();}
ctx.fillStyle='#7b8379';ctx.beginPath();ctx.moveTo(-R,top);ctx.lineTo(R,top);ctx.lineTo(R*.94,bot);ctx.quadraticCurveTo(0,bot+R*.2,-R*.94,bot);ctx.closePath();ctx.fill();
ctx.strokeStyle='#3f463f';ctx.lineWidth=1.4;ctx.stroke();
for(let row=0;row<3;row++){
const y0=top+3+row*5.2,count=7-row,step=R*1.78/count;
for(let i=0;i<count;i++){
const x=-R*.89+i*step+(row%2?step*.4:0);if(x+step*.8>R*.9)continue;
const col=['#6f766e','#858c82','#767d74','#92988e'][((i+row*2+Math.round(ph*3))%4+4)%4];
poly(ctx,[[x,y0],[x+step-1.2,y0+.4],[x+step-2.2,y0+4.4],[x+.8,y0+4.7]],col,'#4c534b',.8);
ln(ctx,x+1,y0+.7,x+step-2,y0+1,'rgba(218,224,214,.35)',.7);
}}
ctx.fillStyle='#989e94';ctx.beginPath();ctx.ellipse(0,top,R,R*.42,0,0,TAU);ctx.fill();
ctx.strokeStyle='#444b44';ctx.lineWidth=1.5;ctx.stroke();
ctx.fillStyle='#10191d';ctx.beginPath();ctx.ellipse(0,top-1,R*.72,R*.3,0,0,TAU);ctx.fill();
ctx.fillStyle='#274c5b';ctx.beginPath();ctx.ellipse(0,top+R*.05,R*.64,R*.24,0,0,TAU);ctx.fill();
ctx.fillStyle='rgba(94,151,172,.5)';ctx.beginPath();ctx.ellipse(-R*.2,top+R*.04,R*.3,R*.09,0,0,TAU);ctx.fill();
ctx.strokeStyle='rgba(191,231,245,.55)';ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(-R*.18,top+R*.02,R*.28,R*.1,0,0,TAU);ctx.stroke();
ln(ctx,-R*.4,top+R*.08,-R*.22,top+R*.02,'rgba(224,246,252,.35)',.8);
for(let i=0;i<8;i++){const a=TAU*i/8+ph*.1,x=Math.cos(a)*R*.86,y=top+Math.sin(a)*R*.36;
ctx.fillStyle=i%2?'#8e958b':'#767d74';ctx.beginPath();ctx.ellipse(x,y,2.6,1.5,a,0,TAU);ctx.fill();
ctx.strokeStyle='rgba(48,54,48,.6)';ctx.lineWidth=.7;ctx.stroke();}
ctx.strokeStyle='#5a6259';ctx.lineWidth=1.2;ctx.beginPath();ctx.ellipse(0,top-1,R*.72,R*.3,0,0,TAU);ctx.stroke();
ctx.strokeStyle='rgba(225,232,222,.58)';ctx.lineWidth=1.6;ctx.beginPath();ctx.ellipse(0,top,R-1.4,R*.42-1,0,Math.PI*1.05,Math.PI*1.9);ctx.stroke();
const px=R*.78,postTop=-60,postBot=top+2;
for(const s of[-1,1]){
const x=s*px;
poly(ctx,[[x-4,postBot],[x+4,postBot],[x+3.2,postTop],[x-3.2,postTop+2]],'#6b4729','#2f1f13',1.2);
ln(ctx,x-1.4,postBot-2,x-1,-46,'rgba(178,132,78,.45)',.8);
ln(ctx,x+2,postBot-6,x+1.6,-40,'rgba(47,29,17,.6)',.7);
poly(ctx,[[x-5,postTop+2],[x+5,postTop+2],[x+3,postTop+8],[x-3,postTop+8]],'#8c673d','#3a2717',.8);
ctx.fillStyle='#495150';ctx.fillRect(x-4,top-2,8,3);
}
ln(ctx,-px+2,-43,px-2,-31,'#7b5530',3.4);
ln(ctx,-px+2,-43,px-2,-31,'#3b2818',.9);
ln(ctx,px-2,-43,-px+2,-31,'#6b4829',3.2);
ln(ctx,px-2,-43,-px+2,-31,'#332114',.9);
ctx.save();ctx.translate(0,-44);
ctx.fillStyle='#4b311d';rr(ctx,-px-2,-5,(px+2)*2,10,5);ctx.fill();
ctx.strokeStyle='#2a1a10';ctx.lineWidth=1;ctx.stroke();
ctx.fillStyle='#a47643';ctx.fillRect(-px+2,-3.4,(px-2)*2,1.4);
for(let i=0;i<7;i++){const x=-px+5+i*((px*2-10)/6);ctx.strokeStyle=i%2?'#d6c29a':'#9b8762';ctx.lineWidth=1.1;ctx.beginPath();ctx.ellipse(x,0,1.5,5.2,0,0,TAU);ctx.stroke();}
ctx.restore();
ctx.strokeStyle='#3c4243';ctx.lineWidth=2.2;ctx.beginPath();ctx.arc(px+5,-44,5,-Math.PI*.6,Math.PI*.9);ctx.stroke();
ctx.strokeStyle='#949c9d';ctx.lineWidth=.8;ctx.beginPath();ctx.arc(px+5,-44,5,-Math.PI*.6,Math.PI*.2);ctx.stroke();
ln(ctx,px+9,-44,px+14,-48,'#3c4243',2.2);
ln(ctx,px+13,-49,px+16,-48,'#6c7475',3);
ln(ctx,-2,-40,-3,-25,'#d2c093',1.4);
ln(ctx,3,-40,4,-25,'#b8a678',1.3);
ctx.save();ctx.translate(0,-21);
ctx.strokeStyle='#63513a';ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(0,-6,7,Math.PI*1.1,Math.PI*1.9);ctx.stroke();
poly(ctx,[[-6,-4],[6,-4],[8,5],[-8,5]],'#6b4a2b','#302015',1);
ctx.fillStyle='rgba(34,38,37,.9)';ctx.fillRect(-8,-1,16,1.6);ctx.fillRect(-8.8,3,17.6,1.6);
for(let i=-2;i<=2;i++)ln(ctx,i*2.5,-3,i*2.8,4,'rgba(159,116,67,.55)',.6);
ctx.restore();
ctx.save();ctx.translate(-R-14,6);ctx.rotate(-.12+ph*.03);
ctx.fillStyle='rgba(10,14,10,.35)';ctx.beginPath();ctx.ellipse(2,5,11,4,0,0,TAU);ctx.fill();
poly(ctx,[[-9,-7],[9,-7],[7,6],[-7,6]],'#5b3f26','#2b1d12',1.1);
ctx.strokeStyle='#41494a';ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(-8.4,-4);ctx.lineTo(8.4,-4);ctx.moveTo(-7.6,3);ctx.lineTo(7.6,3);ctx.stroke();
ln(ctx,-2,-6,1,-1,'rgba(29,19,11,.75)',1);
ln(ctx,1,-1,-1,5,'rgba(29,19,11,.7)',.9);
ctx.restore();
poly(ctx,[[-R-19,-47],[3,-80],[R+19,-47],[R+14,-42],[-R-14,-42]],'#3c2e1c','#21180f',1.2);
poly(ctx,[[-R-16,-46],[0,-76],[R+16,-46]],'#6b5637','#2c2115',1.4);
for(let y=-70;y<=-50;y+=5){const hw2=(R+16)*(y+46)/30;ln(ctx,-hw2,y,hw2,y,'rgba(43,32,20,.6)',.9);ln(ctx,-hw2,y+.8,hw2,y+.8,'rgba(178,148,98,.28)',.6);}
for(let i=-2;i<=2;i++){const x=i*(R+16)/3;ln(ctx,x,-46-30*(1-Math.abs(x)/(R+16)),x,-46,'rgba(43,32,20,.42)',.7);}
poly(ctx,[[-R-16,-46],[-R-12,-52],[-R-9,-45],[-R-5,-50],[-R-3,-45]],'#3c2e1c');
poly(ctx,[[R+16,-46],[R+12,-51],[R+8,-45],[R+4,-49],[R+2,-45]],'#332718');
for(let i=0;i<4;i++){const x=-R-8+hash2(i,o.ph,seed+1049)*(R+4),y=-46+(1-Math.abs(x)/(R+16))*24;
ctx.fillStyle=i%2?'rgba(74,101,48,.62)':'rgba(96,120,58,.48)';ctx.beginPath();ctx.ellipse(x,y,2.6+hash2(o.ph,i,seed+1050)*2.4,1.3,0,0,TAU);ctx.fill();}
const ridgeY=-76,ridgeT=(ridgeY+47)/(-33),ridgeX1=-R-19+ridgeT*(R+22)+1,ridgeX2=3+(ridgeY+80)/33*(R+16)-1;
ctx.fillStyle='#3c2c1b';rr(ctx,ridgeX1,ridgeY-3,ridgeX2-ridgeX1,6,3);ctx.fill();
ctx.strokeStyle='#20170f';ctx.lineWidth=1;ctx.stroke();
ln(ctx,ridgeX1+2,ridgeY,ridgeX2-2,ridgeY,'rgba(176,137,84,.5)',.9);
ctx.restore();
}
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
function paintStoneBlock(x,y,w,h,top,col,edge){
  ctx.fillStyle='rgba(20,24,20,.22)';ctx.fillRect(x+3,y+4,w,h);
  ctx.fillStyle=col;ctx.fillRect(x,y,w,h);
  ctx.fillStyle=edge;ctx.fillRect(x,y+h-Math.max(2,h*.18),w,Math.max(2,h*.18));
  ctx.fillStyle=top;ctx.fillRect(x,y,w,Math.max(2,h*.2));
  ctx.strokeStyle='rgba(42,48,42,.55)';ctx.lineWidth=1;ctx.strokeRect(x+.5,y+.5,w-1,h-1);
  ctx.strokeStyle='rgba(210,220,206,.14)';ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(x+2,y+2);ctx.lineTo(x+w-3,y+2);ctx.stroke();
}
function paintMoss(x,y,w,h,a){
  ctx.save();ctx.globalAlpha=a;ctx.fillStyle='#6f9850';
  for(let i=0;i<4;i++){const mx=x+2+i*(w-4)/4,my=y+1+Math.sin(i*1.7+x*.1)*1.5;ctx.beginPath();ctx.ellipse(mx+2,my,3.2,1.8,0,0,TAU);ctx.fill();}
  ctx.fillStyle='#8db864';for(let i=0;i<3;i++){const mx=x+4+i*(w-8)/3,my=y+1+Math.sin(i*1.7+x*.1)*1.5;ctx.beginPath();ctx.ellipse(mx,my+1,2.2,1.2,0,0,TAU);ctx.fill();}
  ctx.restore();
}
function paintVine(x,y,len,sway){
  ctx.strokeStyle='#587a3e';ctx.lineWidth=1.5;ctx.lineCap='round';
  ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+sway,y+len*.45,x+sway*.5,y+len);ctx.stroke();
  ctx.fillStyle='#7ea857';
  for(let i=1;i<=3;i++){const t=i/4,px=x+(x+sway-x)*t*1.2+sway*.2*t,py=y+len*t;ctx.beginPath();ctx.ellipse(px,py,2.2,1.1,t*.4,0,TAU);ctx.fill();}
}
function ruinPal(mat){
  if(mat==='sandstone'||mat==='outpost')return{base:'#b08a56',top:'#d7b87a',dark:'#6f5330',seam:'#8a693f',moss:'#8d9a52',vine:'#9a8748',leaf:'#b7a15e',shadow:'rgba(30,24,14,.28)'};
  return{base:'#8a9187',top:'#bcc5b8',dark:'#525a51',seam:'#6a7268',moss:'#6f9850',vine:'#587a3e',leaf:'#8fc060',shadow:'rgba(8,12,8,.28)'};
}
function paintStoneBlock25(x,y,w,h,top,face,dark,edge){
  ctx.fillStyle='rgba(20,24,20,.22)';ctx.fillRect(x+3,y+4,w,h);
  ctx.fillStyle=face;ctx.fillRect(x,y,w,h);
  ctx.fillStyle=dark;ctx.fillRect(x,y+h-Math.max(3,h*.22),w,Math.max(3,h*.22));
  ctx.fillStyle=top;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+w,y);ctx.lineTo(x+w-3,y+Math.max(3,h*.18));ctx.lineTo(x+3,y+Math.max(3,h*.18));ctx.closePath();ctx.fill();
  ctx.strokeStyle=edge;ctx.lineWidth=1.2;ctx.strokeRect(x+.5,y+.5,w-1,h-1);
  ctx.strokeStyle='rgba(220,228,214,.14)';ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(x+2,y+2);ctx.lineTo(x+w-3,y+2);ctx.stroke();
}
function paintMossCap(x,y,w,h,a,col){
  ctx.save();ctx.globalAlpha=a;ctx.fillStyle=col||'#6f9850';
  for(let i=0;i<5;i++){const mx=x+2+i*(w-4)/5,my=y+1+Math.sin(i*1.7+x*.1)*1.2;ctx.beginPath();ctx.ellipse(mx+2,my,3.4,1.9,0,0,TAU);ctx.fill();}
  ctx.fillStyle='rgba(170,210,120,.55)';for(let i=0;i<3;i++){const mx=x+4+i*(w-8)/3,my=y+1+Math.sin(i*1.7+x*.1)*1.2;ctx.beginPath();ctx.ellipse(mx,my+1,2.1,1.1,0,0,TAU);ctx.fill();}
  ctx.restore();
}
function paintVine25(x,y,len,sway,col,leaf){
  ctx.strokeStyle=col||'#587a3e';ctx.lineWidth=1.5;ctx.lineCap='round';
  ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+sway,y+len*.45,x+sway*.5,y+len);ctx.stroke();
  ctx.fillStyle=leaf||'#7ea857';
  for(let i=1;i<=4;i++){const t=i/5,px=x+sway*t*.9,py=y+len*t;ctx.beginPath();ctx.ellipse(px,py,2.3,1.1,t*.35,0,TAU);ctx.fill();}
}
function drawRuinPillar(o){drawRuinColumn(o,false);}
function drawOutpostPillar(o){drawRuinColumn(o,true);}
function drawRuinColumn(o,outpost){
  const w=o.w||30,h=o.h||62,rad=110,pal=ruinPal(outpost?'outpost':o.mat);
  const key=(outpost?'poi_outpost_pillar_':'poi_ruin_pillar_')+w+'x'+h;
  sprPut(o,'_poiSpr',key,sprBounds(-rad,-80,rad*2,160),()=>paintRuinColumn(stillObj(o,{x:0,y:0,flash:0}),w,h,pal,outpost));
  ctx.save();ctx.translate(o.x,o.y);sprDraw(o,'_poiSpr',0,0);
  if(o.flash>0){ctx.globalAlpha=Math.min(.7,o.flash*4);ctx.fillStyle='#fff';rr(ctx,-w*.5,-h*.5,w,h,2);ctx.fill();ctx.globalAlpha=1;}
  ctx.restore();o.flash=Math.max(0,o.flash-.016);
}
function paintRuinColumn(o,w,h,pal,outpost){
  const hw=w*.5,hh=h*.5,baseY=hh,rows=5,bh=11,topY=baseY-rows*bh;
  ctx.save();
  ctx.fillStyle=pal.shadow;ctx.beginPath();ctx.ellipse(7,baseY+4,hw*1.15,10,0,0,TAU);ctx.fill();
  for(let r=0;r<rows;r++){
    const by=baseY-(r+1)*bh,off=(r%2?2:-2),bw=w-4-Math.abs(off),bx=-bw*.5+off*.2;
    const jag=r===rows-1;
    if(jag){
      const pts=[[bx,by+4],[bx+bw*.18,by-2],[bx+bw*.48,by+3],[bx+bw*.72,by-1],[bx+bw,by+4],[bx+bw,by+bh],[bx,by+bh]];
      ctx.fillStyle='rgba(20,24,20,.22)';ctx.beginPath();ctx.moveTo(pts[0][0]+4,pts[0][1]+4);for(let i=1;i<pts.length;i++)ctx.lineTo(pts[i][0]+4,pts[i][1]+4);ctx.closePath();ctx.fill();
      ctx.fillStyle=pal.base;ctx.beginPath();ctx.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)ctx.lineTo(pts[i][0],pts[i][1]);ctx.closePath();ctx.fill();
      ctx.fillStyle=pal.top;ctx.beginPath();ctx.moveTo(pts[0][0],pts[0][1]);ctx.lineTo(pts[1][0],pts[1][1]);ctx.lineTo(pts[2][0],pts[2][1]);ctx.lineTo(pts[3][0],pts[3][1]);ctx.lineTo(pts[4][0],pts[4][1]);ctx.lineTo(pts[4][0],pts[4][1]+3);ctx.lineTo(pts[0][0],pts[0][1]+3);ctx.closePath();ctx.fill();
      ctx.strokeStyle='#242924';ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)ctx.lineTo(pts[i][0],pts[i][1]);ctx.closePath();ctx.stroke();
      ctx.strokeStyle='rgba(52,58,50,.45)';ctx.lineWidth=.9;ctx.beginPath();ctx.moveTo(bx+bw*.45,by+2);ctx.lineTo(bx+bw*.52,by+bh-2);ctx.stroke();
    }else{
      paintStoneBlock25(bx,by,bw,bh-1,pal.top,r%2?pal.base:pal.seam,r%2?pal.seam:pal.dark,'#242924');
      if(r===1||r===2){ctx.strokeStyle='rgba(52,58,50,.42)';ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(bx+4,by+3);ctx.lineTo(bx+10,by+bh-3);ctx.stroke();}
    }
    if(r>=rows-2)paintMossCap(bx+1,by-1,bw-2,5,.78,pal.moss);
    if(r===1)paintMossCap(bx+3,by+bh*.35,bw-6,4,.28,pal.moss);
  }
  paintVine25(-hw+4,topY+8,34,-5,pal.vine,pal.leaf); paintVine25(hw-5,topY+6,28,4,pal.vine,pal.leaf);
  if(!outpost)paintVine25(1,topY+12,22,-2,pal.vine,pal.leaf);
  ctx.fillStyle=outpost?'#8f8a4a':'#59783e';ctx.beginPath();ctx.ellipse(-hw+1,baseY-2,5,3,-.2,0,TAU);ctx.fill();
  ctx.fillStyle=outpost?'#b5a35d':'#7ea658';ctx.beginPath();ctx.ellipse(hw-1,baseY-3,4.5,2.6,.2,0,TAU);ctx.fill();
  ctx.fillStyle=outpost?'#a79352':'#6f9750';ctx.beginPath();ctx.ellipse(0,baseY-1,3.5,2,0,0,TAU);ctx.fill();
  ctx.restore();
}
function drawRuinWall(o){drawRuinWallKind(o,false);}
function drawOutpostWall(o){drawRuinWallKind(o,true);}
function drawRuinWallKind(o,outpost){
  const w=o.w||56,h=o.h||22,rad=100,pal=ruinPal(outpost?'outpost':o.mat);
  const key=(outpost?'poi_outpost_wall_':'poi_ruin_wall_')+w+'x'+h;
  sprPut(o,'_poiSpr',key,sprBounds(-rad,-rad-80,rad*2,rad*2+80),()=>paintRuinWallKind(stillObj(o,{x:0,y:0,flash:0}),w,h,pal,outpost));
  ctx.save();ctx.translate(o.x,o.y);sprDraw(o,'_poiSpr',0,0);
  if(o.flash>0){ctx.globalAlpha=Math.min(.7,o.flash*4);ctx.fillStyle='#fff';rr(ctx,-w*.5,-h*.5,w,h,2);ctx.fill();ctx.globalAlpha=1;}
  ctx.restore();o.flash=Math.max(0,o.flash-.016);
}
function paintRuinWallKind(o,w,h,pal,outpost){
  const hw=w*.5,hh=h*.5,baseY=hh,rows=3,bh=11,topY=baseY-rows*bh;
  ctx.save();
  ctx.fillStyle=pal.shadow;ctx.beginPath();ctx.ellipse(6,baseY+4,hw*.98,8,0,0,TAU);ctx.fill();
  for(let r=0;r<rows;r++){
    const by=baseY-(r+1)*bh,cols=r<2?4:3,cw=w/cols;
    for(let c=0;c<cols;c++){
      const bx=-hw+c*cw+1+(r%2?cw*.25:0),bw=cw-2-(r%2&&c===cols-1?cw*.25:0);
      if(bx+bw<-hw||bx>hw)continue;
      const bbx=Math.max(bx,-hw+1),bbw=Math.min(bw,hw-bbx-1);
      if(bbw<6)continue;
      const broken=r===rows-1&&(c===1||(cols===4&&c===2));
      if(broken){
        const pts=[[bbx,by+bh*.55],[bbx+bbw*.3,by+1],[bbx+bbw*.75,by+bh*.35],[bbx+bbw,by+bh*.2],[bbx+bbw,by+bh],[bbx,by+bh]];
        ctx.fillStyle='rgba(20,24,20,.2)';ctx.beginPath();ctx.moveTo(pts[0][0]+3,pts[0][1]+3);for(let i=1;i<pts.length;i++)ctx.lineTo(pts[i][0]+3,pts[i][1]+3);ctx.closePath();ctx.fill();
        ctx.fillStyle=c%2?pal.base:pal.seam;ctx.beginPath();ctx.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)ctx.lineTo(pts[i][0],pts[i][1]);ctx.closePath();ctx.fill();
        ctx.strokeStyle='#242924';ctx.lineWidth=1.2;ctx.stroke();
        paintMossCap(bbx+2,by+2,bbw-4,4,.55,pal.moss);
      }else{
        paintStoneBlock25(bbx,by,bbw,bh-2,pal.top,r%2?pal.base:pal.seam,c%2?pal.seam:pal.dark,'#242924');
        if(r===1&&c===0){ctx.strokeStyle='rgba(48,54,46,.5)';ctx.lineWidth=.9;ctx.beginPath();ctx.moveTo(bbx+bbw*.3,by+2);ctx.lineTo(bbx+bbw*.45,by+bh-3);ctx.lineTo(bbx+bbw*.6,by+bh-5);ctx.stroke();}
        if(r>=rows-2)paintMossCap(bbx+2,by,bbw-4,5,.62,pal.moss);
      }
    }
  }
  paintVine25(-hw+8,topY+8,26,-4,pal.vine,pal.leaf); paintVine25(hw*.15,topY+10,22,5,pal.vine,pal.leaf);
  for(const fx of [[-hw+7,baseY-1,1],[hw-14,baseY-2,-1],[0,baseY-1,1]]){
    ctx.strokeStyle=outpost?'#9a8748':'#6f9750';ctx.lineWidth=1.2;for(let i=0;i<3;i++){const a=(i-1)*.45*fx[2];ctx.beginPath();ctx.moveTo(fx[0],fx[1]);ctx.quadraticCurveTo(fx[0]+Math.sin(a)*5,fx[1]-5,fx[0]+Math.sin(a)*8,fx[1]-7-Math.abs(i-1)*1.5);ctx.stroke();}
    ctx.fillStyle=outpost?'#b5a35d':'#8fc060';ctx.beginPath();ctx.ellipse(fx[0],fx[1]-1,3.2,1.8,0,0,TAU);ctx.fill();
  }
  ctx.restore();
}
function drawRuinFallen(o){drawRuinFallenKind(o,false);}
function drawOutpostFallen(o){drawRuinFallenKind(o,true);}
function drawRuinFallenKind(o,outpost){
  const w=o.w||44,h=o.h||14,rad=60,pal=ruinPal(outpost?'outpost':o.mat);
  const ang=o.ang||0,key=(outpost?'poi_outpost_fallen_':'poi_ruin_fallen_')+w+'x'+h+'_'+ang.toFixed(2);
  sprPut(o,'_poiSpr',key,sprBounds(-rad,-rad-20,rad*2,rad*2+40),()=>paintRuinFallenKind(stillObj(o,{x:0,y:0,ang:0,flash:0}),w,h,pal,outpost,ang));
  ctx.save();ctx.translate(o.x,o.y);sprDraw(o,'_poiSpr',0,0);ctx.restore();
}
function paintRuinFallenKind(o,w,h,pal,outpost,ang){
  const hw=w*.5,hh=h*.5;
  ctx.save();
  ctx.rotate(ang||0);
  ctx.fillStyle=pal.shadow;ctx.beginPath();ctx.ellipse(4,hh*.8,hw*.95,hh*.85,0,0,TAU);ctx.fill();
  ctx.fillStyle=pal.dark;rr(ctx,-hw,-hh,w,h,4);ctx.fill();
  ctx.fillStyle=pal.base;rr(ctx,-hw+2,-hh+2,w-10,h-4,3);ctx.fill();
  ctx.fillStyle=pal.top;rr(ctx,-hw+2,-hh+1,w-14,4,2);ctx.fill();
  ctx.strokeStyle='#242924';ctx.lineWidth=1.2;ctx.strokeRect(-hw+.5,-hh+.5,w-1,h-1);
  for(let x=-hw+10;x<hw-8;x+=12){ln(ctx,x,-hh+2,x,hh-2,'rgba(58,66,56,.35)',1);}
  ctx.fillStyle=pal.seam;ctx.beginPath();ctx.ellipse(hw-4,0,4,hh*.8,0,0,TAU);ctx.fill();ctx.strokeStyle='#242924';ctx.stroke();
  ctx.strokeStyle='rgba(80,70,50,.35)';for(let i=0;i<3;i++){ctx.beginPath();ctx.arc(hw-4,0,1.2+i*1.2,-.8,.8);ctx.stroke();}
  paintMossCap(-hw+6,-hh,16,5,.55,pal.moss); paintMossCap(2,-hh+1,12,4,.35,pal.moss);
  paintVine25(-hw+10,-hh+1,14,4,pal.vine,pal.leaf);
  ctx.restore();
}
function drawRuinRubble(o){drawRuinRubbleKind(o,false);}
function drawOutpostRubble(o){drawRuinRubbleKind(o,true);}
function drawRuinRubbleKind(o,outpost){
  const w=o.w||24,h=o.h||16,rad=36,pal=ruinPal(outpost?'outpost':o.mat);
  const key=(outpost?'poi_outpost_rubble_':'poi_ruin_rubble_')+w+'x'+h;
  sprPut(o,'_poiSpr',key,sprBounds(-rad,-rad-18,rad*2,rad*2+22),()=>paintRuinRubbleKind(stillObj(o,{x:0,y:0,flash:0}),w,h,pal,outpost));
  ctx.save();ctx.translate(o.x,o.y);sprDraw(o,'_poiSpr',0,0);ctx.restore();
}
function paintRuinRubbleKind(o,w,h,pal,outpost){
  ctx.save();
  ctx.fillStyle=pal.shadow;ctx.beginPath();ctx.ellipse(2,h*.35,w*.55,h*.45,0,0,TAU);ctx.fill();
  const stones=[[-w*.28,0,w*.32,h*.46,pal.base],[w*.14,-h*.08,w*.26,h*.4,pal.seam],[-w*.02,h*.18,w*.22,h*.32,pal.top],[w*.3,h*.1,w*.16,h*.26,pal.dark]];
  for(const s of stones){
    ctx.fillStyle='rgba(20,24,20,.18)';ctx.beginPath();ctx.ellipse(s[0]+2,s[1]+2,s[2],s[3],.2,0,TAU);ctx.fill();
    ctx.fillStyle=s[4];ctx.beginPath();ctx.ellipse(s[0],s[1],s[2],s[3],.2,0,TAU);ctx.fill();
    ctx.strokeStyle='#242924';ctx.lineWidth=1;ctx.stroke();
    ctx.fillStyle='rgba(196,206,190,.12)';ctx.beginPath();ctx.ellipse(s[0]-s[2]*.15,s[1]-s[3]*.25,s[2]*.55,s[3]*.25,-.2,0,TAU);ctx.fill();
    ctx.fillStyle=outpost?'rgba(170,150,80,.28)':'rgba(110,148,72,.32)';ctx.beginPath();ctx.ellipse(s[0]-s[2]*.2,s[1]-s[3]*.35,s[2]*.42,s[3]*.28,0,0,TAU);ctx.fill();
  }
  ctx.fillStyle=pal.leaf;for(let i=0;i<4;i++){ctx.beginPath();ctx.ellipse(-w*.22+i*w*.18,h*.22,2.8,1.7,i*.2,0,TAU);ctx.fill();}
  ctx.restore();
}
function drawObj(o){
if(o.kind==='parapet'){drawParapet(o);return;}
if(o.kind==='ruin_pillar'){drawRuinPillar(o);return;}
if(o.kind==='ruin_wall'){drawRuinWall(o);return;}
if(o.kind==='ruin_fallen'){drawRuinFallen(o);return;}
if(o.kind==='ruin_rubble'){drawRuinRubble(o);return;}
if(o.kind==='outpost_pillar'){drawOutpostPillar(o);return;}
if(o.kind==='outpost_wall'){drawOutpostWall(o);return;}
if(o.kind==='outpost_fallen'){drawOutpostFallen(o);return;}
if(o.kind==='outpost_rubble'){drawOutpostRubble(o);return;}
if(o.kind==='wall'||o.kind==='sandbags'){drawWall(o);return;}
if(o.kind==='bench'){drawBench(o);return;}
if(o.kind==='tent'){drawTent(o);return;}
if(o.kind==='firepit'){drawFirepit(o);return;}
if(o.kind==='well'){drawWell(o);return;}
if(o.kind==='canopy'){drawCanopy(o);return;}
if(o.kind==='woodpile'){drawWoodpile(o);return;}
if(o.kind==='cactus'){drawCactusBody(o);}
else if(o.kind==='tree'){drawTreeTrunk(o);}
else if(o.kind==='bush'){drawBush(o);}
else if(o.kind==='boulder'){drawBoulder(o);}
else if(o.kind==='stump'){drawStump(o);}
else if(o.kind==='barrel'){drawBarrel(o);}
else if(o.kind==='crate'){drawCrate(o);}
else if(o.kind==='leafpile'){drawLeafPile(o);}
else if(o.kind==='fire'){drawFire(o);}
else if(o.kind==='lamp'){drawLamp(o);}}
// PERF/STAGE1: запекание статики чанка в отдельные слои (земля остаётся в c.g).
// Слой c._s — тени + тела деревьев/камней/кустов/кактусов/листвы/пней.
// Слой c._c — кроны деревьев (рисуются поверх всего, как раньше).
const BAKE_BODY=new Set(['tree','cactus','bush','boulder','leafpile','stump']);
const BAKE_SHADOW={tree:drawTreeShadow,cactus:drawCactusShadow,bush:drawBushShadow,boulder:drawPropShadow};
const BAKE_MARGIN=48;
﻿function bakeScaleForQuality(){return (typeof S!=='undefined'&&S.settings&&S.settings.quality==='low')?.5:1;}
function bakeLayerPrep(g,px,sc){g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.clearRect(0,0,px,px);g.scale(sc,sc);}
function bakeChunk(c){
  if(!c)return;
  const M=BAKE_MARGIN,sc=bakeScaleForQuality(),PX=Math.ceil((CH+2*M)*sc),x0=c.cx*CH-M,y0=c.cy*CH-M;
  const prep=cv2=>{const g=cv2.getContext('2d');bakeLayerPrep(g,PX,sc);g.translate(-x0,-y0);return g;};
  let s=c._s,top=c._c;
  if(!s||s.width!==PX||s.height!==PX)s=c._s=getLayerCanvas(PX);
  if(!top||top.width!==PX||top.height!==PX)top=c._c=getLayerCanvas(PX);
  c._bakeScale=sc;
  const list=[],tops=[];
  for(const o of c.objs){if(o.dead)continue;if(BAKE_BODY.has(o.kind))list.push(o);if(o.kind==='tree')tops.push(o);}
  list.sort((a,b)=>a.y-b.y);tops.sort((a,b)=>a.y-b.y);
  const prevCtx=ctx,prevBudget=sprGenBudget;
  try{
    ctx=prep(s);sprGenBudget=0;
    for(const o of list){const f=o.flash,sh=o.shake,ru=o.rustle;o.flash=0;o.shake=0;o.rustle=0;const fn=BAKE_SHADOW[o.kind];if(fn)fn(o);o.flash=f;o.shake=sh;o.rustle=ru;}
    for(const o of list){const f=o.flash,sh=o.shake,ru=o.rustle;o.flash=0;o.shake=0;o.rustle=0;drawObj(o);o.flash=f;o.shake=sh;o.rustle=ru;}
    ctx=prep(top);sprGenBudget=0;
    for(const o of tops){const f=o.flash,sh=o.shake;o.flash=0;o.shake=0;drawCanopy(o);o.flash=f;o.shake=sh;}
  }finally{ctx=prevCtx;sprGenBudget=prevBudget;}
  for(const o of list)o.isBaked=true;
  for(const o of tops)o.isBakedTop=true;
}

function drawHostageBody(){
  ctx.save();
  ctx.fillStyle='rgba(0,0,0,.5)';ctx.beginPath();ctx.ellipse(0,6,16,4.5,0,0,TAU);ctx.fill();
  poly(ctx,[[-12,-4],[8,-5],[13,1],[12,5],[-11,5]],'#eef3f5','#b8c8d0',1.2);
  ln(ctx,-10,0,12,0,'#b8c8d0',1.2);
  poly(ctx,[[-8,-4],[-12,-9],[-4,-5]],'#e6edf1','#b8c8d0',1);
  poly(ctx,[[4,-5],[9,-10],[10,-4]],'#e6edf1','#b8c8d0',1);
  poly(ctx,[[11,2],[16,4],[15,6],[11,5]],'#29333c');
  cir(ctx,-15,0,6.8,'#d8b89a','#7b5b45',1.2);
  ctx.fillStyle='#29333c';ctx.beginPath();ctx.arc(-15,-2,6.8,Math.PI,TAU);ctx.fill();
  poly(ctx,[[-22,-3],[-24,-8],[-20,-6],[-19,-11],[-16,-7],[-13,-11],[-12,-7],[-8,-9],[-9,-3]],'#29333c');
  ln(ctx,-18,1,-16,1.6,'#4b352c',1);ln(ctx,-16,1.6,-14,1,'#4b352c',1);
  ctx.restore();
}
function drawHostage(h){
  if(!h||h.rescued)return;
  ctx.save();ctx.translate(h.x,h.y);
  ctx.rotate(Math.sin(wTime*2.2+(h.bob||0))*.025);
  drawHostageBody();
  ctx.globalAlpha=.45+.55*(.5+.5*Math.sin(wTime*6));
  ctx.font='900 11px Rubik,sans-serif';ctx.textAlign='center';ctx.textBaseline='alphabetic';
  ctx.strokeStyle='rgba(4,12,20,.9)';ctx.lineWidth=4;ctx.strokeText('СПАСИТЕ ПЛЕННИЦУ!',0,23);
  ctx.fillStyle='#3fd6ff';ctx.fillText('СПАСИТЕ ПЛЕННИЦУ!',0,23);
  ctx.restore();ctx.textAlign='left';
}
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
function drawGren(g){ctx.fillStyle='rgba(15,30,12,.5)';ctx.beginPath();ctx.ellipse(g.x,g.y+2,4,2.5,0,0,TAU);ctx.fill();
const gy=g.y-g.z*.5,t=g.nadeType||'frag';
if(t==='mine'&&g.armed){ctx.save();ctx.setLineDash([4,4]);ctx.strokeStyle='rgba(255, 176, 32, 0.35)';ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(g.x,g.y,70,0,TAU);ctx.stroke();ctx.restore();}
ctx.save();ctx.translate(g.x,gy);ctx.rotate(g.mine&&g.armed?0:g.rot);
if(t==='molotov'){ctx.fillStyle='#6b8e23';rr(ctx,-3,-7,6,12,2);ctx.fill();ctx.fillStyle='#ff6a2a';rr(ctx,-2.4,-2,4.8,6.5,1.5);ctx.fill();ctx.fillStyle='#7a4a22';ctx.fillRect(-2,-9,4,3);}
else if(t==='cryo'){ctx.fillStyle='#9be7ff';ctx.beginPath();ctx.moveTo(0,-7);ctx.lineTo(6,0);ctx.lineTo(0,7);ctx.lineTo(-6,0);ctx.closePath();ctx.fill();ctx.strokeStyle='#dff3ff';ctx.lineWidth=1;ctx.stroke();}
else if(t==='acid'){ctx.fillStyle='#3d5a1a';rr(ctx,-4,-6,8,12,3);ctx.fill();ctx.fillStyle='#a8d84f';ctx.beginPath();ctx.arc(0,0,3,0,TAU);ctx.fill();}
else if(t==='mine'){ctx.fillStyle='#3a3f28';ctx.beginPath();ctx.ellipse(0,0,7,4,0,0,TAU);ctx.fill();ctx.strokeStyle='#8dff3a';ctx.lineWidth=1.3;ctx.stroke();
ctx.fillStyle=g.armed&&Math.sin(wTime*12)>0?'#ff5040':'#5a2a20';ctx.beginPath();ctx.arc(0,0,1.6,0,TAU);ctx.fill();}
else if(t==='cluster'){ctx.fillStyle='#1e8449';rr(ctx,-4,-6,8,12,3);ctx.fill();
for(const p of[[-2,-3,2.2],[3,-4,2],[0,3,2.4],[4,2,1.8]]){ctx.fillStyle='#8dff3a';ctx.beginPath();ctx.arc(p[0],p[1],p[2],0,TAU);ctx.fill();}}
else if(t==='decoy'){ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.6;ctx.fillStyle='#3fd6ff';ctx.beginPath();ctx.ellipse(0,0,5,7,0,0,TAU);ctx.fill();
ctx.strokeStyle='#dffaff';ctx.lineWidth=1;ctx.stroke();ctx.beginPath();ctx.arc(0,-7,2.6,0,TAU);ctx.fill();ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';}
else if(t==='nuke'){ctx.fillStyle='#2b3236';rr(ctx,-4,-7,8,13,2);ctx.fill();ctx.fillStyle=Math.sin(wTime*12)>0?'#ff5040':'#ffd23f';ctx.beginPath();ctx.arc(0,-1,2.6,0,TAU);ctx.fill();
ctx.strokeStyle='#8dff3a';ctx.lineWidth=1;ctx.beginPath();ctx.arc(0,-1,5,0,TAU);ctx.stroke();}
else{ctx.fillStyle='#1e8449';ctx.beginPath();ctx.arc(0,0,4.5,0,TAU);ctx.fill();ctx.strokeStyle='#145a32';ctx.lineWidth=1.5;ctx.stroke();
ctx.fillStyle='#0e3d22';ctx.fillRect(-1.5,-6,3,3);}
ctx.restore();
if(t==='decoy')ctx.fillStyle=Math.sin(wTime*18)>0?'#3fd6ff':'#dffaff';
else if(t==='nuke')ctx.fillStyle=Math.sin(wTime*30)>0?'#ff5040':'#8dff3a';
else if(t!=='mine')ctx.fillStyle=(g.fuse<.5?Math.sin(wTime*40)>0:Math.sin(wTime*14)>0)?'#ff5040':'#ffd23f';
else ctx.fillStyle=g.armed&&Math.sin(wTime*12)>0?'#ff5040':'#ffb020';
if(t!=='mine'){ctx.beginPath();ctx.arc(g.x,gy-1,1.6,0,TAU);ctx.fill();}}
function drawPickup(k){if(k.life<4&&Math.sin(wTime*12)<0)return;const bob=Math.sin(wTime*3+k.ph)*3,y=k.y-4+bob,med=k.kind==='medkit';
ctx.fillStyle='rgba(15,30,12,.5)';ctx.beginPath();ctx.ellipse(k.x,k.y+6,8,3.5,0,0,TAU);ctx.fill();
ctx.globalAlpha=.25+.15*Math.sin(wTime*4+k.ph);ctx.strokeStyle=med?'#ff5d5d':'#ffb020';ctx.lineWidth=2;
ctx.beginPath();ctx.arc(k.x,y,13+Math.sin(wTime*4+k.ph)*2,0,TAU);ctx.stroke();ctx.globalAlpha=1;
ctx.save();ctx.translate(k.x,y);
const face=med?'#d9e0e2':'#6b6a35',top=med?'#f2f5f5':'#8d8a4a',side=med?'#aeb8bb':'#4b4a27',edge=med?'#7f8a8e':'#3f3e20',metal=med?'#9aa1a4':'#c0a63c';
ctx.lineCap='round';ctx.lineJoin='round';
ctx.strokeStyle=edge;ctx.lineWidth=2.4;ctx.beginPath();ctx.moveTo(-4,-7);ctx.quadraticCurveTo(0,-12,4,-7);ctx.stroke();
ctx.strokeStyle=metal;ctx.lineWidth=.9;ctx.beginPath();ctx.moveTo(-3.4,-7.4);ctx.quadraticCurveTo(0,-10.8,3.4,-7.4);ctx.stroke();
ctx.fillStyle=face;ctx.strokeStyle=edge;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-9,-5);ctx.lineTo(9,-5);ctx.lineTo(9,6);ctx.lineTo(-9,6);ctx.closePath();ctx.fill();ctx.stroke();
ctx.fillStyle=side;ctx.beginPath();ctx.moveTo(9,-5);ctx.lineTo(12,-8);ctx.lineTo(12,4);ctx.lineTo(9,6);ctx.closePath();ctx.fill();ctx.stroke();
ctx.fillStyle=top;ctx.beginPath();ctx.moveTo(-9,-5);ctx.lineTo(-6,-9);ctx.lineTo(12,-9);ctx.lineTo(9,-5);ctx.closePath();ctx.fill();ctx.stroke();
if(med){ctx.fillStyle='#d32f2f';ctx.beginPath();ctx.moveTo(-8,-6);ctx.lineTo(-6,-8.4);ctx.lineTo(11,-8.4);ctx.lineTo(9,-6);ctx.closePath();ctx.fill();
  ctx.fillStyle='#e74c3c';ctx.fillRect(-1.5,-3,3,7);ctx.fillRect(-4,-.5,8,3);
  ctx.fillStyle='#ffffff';ctx.globalAlpha=.45;ctx.fillRect(-8,-4.6,16,.8);ctx.globalAlpha=1;
}else{ctx.fillStyle='#3f3e20';ctx.beginPath();ctx.moveTo(-5,-8.4);ctx.lineTo(10,-8.4);ctx.lineTo(8,-6.6);ctx.lineTo(-6.6,-6.6);ctx.closePath();ctx.fill();
  for(let i=-1;i<=1;i++){ctx.fillStyle='#f1c40f';rr(ctx,i*3.5-.9,-8.8,1.8,4.4,.5);ctx.fill();ctx.beginPath();ctx.moveTo(i*3.5-.9,-8.8);ctx.lineTo(i*3.5,-10.2);ctx.lineTo(i*3.5+.9,-8.8);ctx.closePath();ctx.fill();ctx.fillStyle='#fff0a8';ctx.fillRect(i*3.5-.5,-8.2,.5,2.4);}}
for(const lx of [-5,5]){ctx.fillStyle=metal;rr(ctx,lx-1.3,-5.8,2.6,4.3,.6);ctx.fill();ctx.fillStyle=edge;ctx.beginPath();ctx.arc(lx,-3.7,.6,0,TAU);ctx.fill();}
ctx.restore();}
// PERF: отсечка частиц за пределами камеры (частицы живут в мировых координатах).
function drawParts(glow){const _z=camZoom(),_vw=W/_z,_vh=H/_z,_L=cam.x-_vw/2-150,_R=cam.x+_vw/2+150,_T=cam.y-_vh/2-150,_B=cam.y+_vh/2+150;for(const p of parts){if(p.t>=p.life)continue;if(p.x<_L||p.x>_R||p.y<_T||p.y>_B)continue;const k=clamp(p.t/Math.max(.0001,p.life),0,1);if(GLOW.has(p.type)!==glow)continue;
switch(p.type){
case'blood':case'acid':case'dirt':ctx.globalAlpha=(1-k)*.85;fxDraw('solid',p.col,p.x,p.y,Math.max(0,p.size*(1-k*.5)));break;
case'smoke':ctx.globalAlpha=(1-k)*.3;fxDraw('solid',p.col,p.x,p.y-(p.z||0)*.45,Math.max(0,p.size));break;
case'casing':ctx.globalAlpha=Math.min(1,(1-k)*3);ctx.fillStyle='rgba(10,16,10,.4)';ctx.beginPath();ctx.ellipse(p.x+1,p.y+1,2.5,1.5,0,0,TAU);ctx.fill();
ctx.save();ctx.translate(p.x,p.y-p.z*.4);ctx.rotate(p.rot);ctx.fillStyle=p.col;ctx.fillRect(-2.5,-1,5,2);ctx.restore();break;
case'rock':ctx.globalAlpha=Math.min(1,(1-k)*2.5);ctx.fillStyle='rgba(10,16,10,.35)';ctx.beginPath();ctx.ellipse(p.x+1,p.y+1,Math.max(0,p.size*.8),Math.max(0,p.size*.45),0,0,TAU);ctx.fill();
ctx.save();ctx.translate(p.x,p.y-p.z*.45);ctx.rotate(p.rot);ctx.fillStyle=p.col;ctx.beginPath();
for(let i=0;i<5;i++){const a=TAU/5*i,r=p.size*(i%2?.65:1);i?ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r):ctx.moveTo(Math.cos(a)*r,Math.sin(a)*r);}
ctx.closePath();ctx.fill();ctx.strokeStyle='rgba(20,28,24,.6)';ctx.lineWidth=.8;ctx.stroke();ctx.restore();break;
case'drop':{ctx.globalAlpha=Math.min(1,(1-k)*2.5);const py=p.y-p.z*.65,h=Math.max(0,p.size*(2.2-k*.5)),w=Math.max(0,p.size*.75);ctx.fillStyle=p.col;ctx.beginPath();ctx.ellipse(p.x,py,w,h,0,0,TAU);ctx.fill();ctx.globalAlpha*=.8;ctx.fillStyle='#ffffff';ctx.beginPath();ctx.ellipse(p.x-w*.25,py-h*.25,Math.max(0,w*.28),Math.max(0,h*.3),0,0,TAU);ctx.fill();break;}
case'leaf':ctx.globalAlpha=Math.min(1,(1-k)*2);ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.rot);ctx.fillStyle=p.col;ctx.fillRect(-p.size/2,-p.size/4,p.size,p.size/2);ctx.restore();break;
case'spark':ctx.globalCompositeOperation='lighter';ctx.globalAlpha=1-k;fxDraw('glow',p.col,p.x,p.y,Math.max(0,p.size*(1-k)));ctx.globalCompositeOperation='source-over';break;
case'ember':ctx.globalCompositeOperation='lighter';ctx.globalAlpha=1-k;fxDraw('glow',p.col,p.x,p.y-(p.z||0)*.55,Math.max(0,p.size*(1-k)));ctx.globalCompositeOperation='source-over';break;
case'fire':ctx.globalCompositeOperation='lighter';ctx.globalAlpha=(1-k)*.9;fxDraw('glow',k<.4?'#ffd23f':'#ff6a2a',p.x,p.y-(p.z||0)*.5,Math.max(0,p.size*(1-k*.7)));ctx.globalCompositeOperation='source-over';break;
case'frost':case'void':ctx.globalCompositeOperation='lighter';ctx.globalAlpha=(1-k)*.8;ctx.fillStyle=p.col;
ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.rot+k*3);ctx.fillRect(-p.size/2,-p.size/6,p.size,p.size/3);ctx.fillRect(-p.size/6,-p.size/2,p.size/3,p.size);ctx.restore();ctx.globalCompositeOperation='source-over';break;
case'firefly':{ctx.globalCompositeOperation='lighter';const a=(.4+.6*Math.sin(p.t*3+p.ph))*Math.min(k*4,1,(1-k)*3);
ctx.globalAlpha=Math.max(0,a)*.8;ctx.fillStyle=p.col;ctx.beginPath();ctx.arc(p.x,p.y,Math.max(0,p.size),0,TAU);ctx.fill();
ctx.globalAlpha=Math.max(0,a)*.2;ctx.beginPath();ctx.arc(p.x,p.y,Math.max(0,p.size*4),0,TAU);ctx.fill();ctx.globalCompositeOperation='source-over';break;}
case'ghost':ctx.globalCompositeOperation='lighter';ctx.globalAlpha=(1-k)*.3;ctx.fillStyle=p.col;ctx.beginPath();ctx.ellipse(p.x,p.y-4,Math.max(0,p.size*.6),Math.max(0,p.size),0,0,TAU);ctx.fill();ctx.globalCompositeOperation='source-over';break;
case'ring':{ctx.globalCompositeOperation='lighter';const r=Math.max(0,p.size*easeOut(k));ctx.globalAlpha=(1-k)*.85;ctx.strokeStyle=p.col;ctx.lineWidth=3*(1-k)+1;
ctx.beginPath();ctx.arc(p.x,p.y,r,p.a0===undefined?0:p.a0,p.a1===undefined?TAU:p.a1);ctx.stroke();
if(k<.25&&p.a0===undefined){ctx.globalAlpha=(1-k*4)*.7;ctx.fillStyle='#fff3d6';ctx.beginPath();ctx.arc(p.x,p.y,Math.max(0,r*.5),0,TAU);ctx.fill();}
ctx.globalCompositeOperation='source-over';break;}
case'heal':ctx.globalCompositeOperation='lighter';ctx.globalAlpha=1-k;ctx.fillStyle=p.col;ctx.fillRect(p.x-1,p.y-p.size/2,2,p.size);ctx.fillRect(p.x-p.size/2,p.y-1,p.size,2);ctx.globalCompositeOperation='source-over';break;}}
ctx.globalAlpha=1;}
const camZoom=()=>ZOOM*(typeof deathZoom!=='undefined'?deathZoom:1);
const w2s=(x,y)=>({x:(x-cam.x)*camZoom()+W/2+shX,y:(y-cam.y)*camZoom()+H/2+shY});
function drawDomes(){for(const d of domes){if(d.life<=0)continue;const k=clamp(d.life/Math.max(.0001,d.max||3.5),0,1),dr=Math.max(0,d.r),flick=d.life<.8?.45+.55*Math.random():1;
ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=flick;
const g=ctx.createRadialGradient(d.x,d.y,dr*.18,d.x,d.y,dr);
g.addColorStop(0,'rgba(63,214,255,.02)');g.addColorStop(.7,'rgba(63,214,255,'+(.13*k).toFixed(3)+')');g.addColorStop(1,'rgba(63,214,255,'+(.32*k).toFixed(3)+')');
ctx.fillStyle=g;ctx.beginPath();ctx.arc(d.x,d.y,dr,0,TAU);ctx.fill();
ctx.strokeStyle='rgba(63,214,255,'+(.45+.4*k).toFixed(3)+')';ctx.lineWidth=2.6;ctx.beginPath();ctx.arc(d.x,d.y,dr,0,TAU);ctx.stroke();
ctx.strokeStyle='rgba(223,249,255,'+(.25+.3*k).toFixed(3)+')';ctx.lineWidth=1;
for(let i=0;i<3;i++){ctx.beginPath();ctx.arc(d.x,d.y,Math.max(0,dr*(.6+i*.13)+Math.sin(wTime*5+i)*2),0,TAU);ctx.stroke();}
ctx.strokeStyle='rgba(63,214,255,'+(.2+.25*k).toFixed(3)+')';
for(let i=0;i<18;i++){const a=wTime*.4+i*TAU/18,x=d.x+Math.cos(a)*dr,y=d.y+Math.sin(a)*dr;ctx.beginPath();ctx.arc(x,y,9,0,TAU);ctx.stroke();}
ctx.strokeStyle='rgba(232,252,255,'+(.5*k).toFixed(3)+')';ctx.lineWidth=1.6;ctx.beginPath();ctx.arc(d.x,d.y,Math.max(0,dr-7),wTime*1.1,wTime*1.1+Math.PI*.7);ctx.stroke();
ctx.restore();}}
function fxSilhouette(c,col,alpha){c.save();c.globalAlpha=alpha;c.fillStyle=col;
c.beginPath();c.arc(0,-33,7,0,TAU);c.fill();
c.beginPath();c.moveTo(-9,-24);c.quadraticCurveTo(0,-30,9,-24);c.lineTo(11,2);c.lineTo(5,4);c.lineTo(6,18);c.lineTo(2,18);c.lineTo(0,6);c.lineTo(-2,18);c.lineTo(-6,18);c.lineTo(-5,4);c.lineTo(-11,2);c.closePath();c.fill();c.restore();}
function drawDieFx(){for(const f of dieFx){if(f.t>=f.dur)continue;const k=clamp(f.t/Math.max(.0001,f.dur),0,1),a=clamp(Math.min(k*6,(1-k)*2.4),0,1),col=f.col||'#ffb020';
ctx.save();ctx.translate(f.x,f.y);
if(f.theme==='fire'){
ctx.save();ctx.globalCompositeOperation='lighter';
const white=clamp((.24-k)*5,0,1);glowC(ctx,0,-14,20+white*46,'#ffffff',a*(.3+white*.6));fxSilhouette(ctx,'#ffffff',a*white);
const ash=clamp((k-.1)/.9,0,1);
for(let i=0;i<54;i++){const ph=(ash*1.25+i/54)%1,ang=i*2.4+ph*TAU*1.7,rad=8+ph*(28+(i%5)*13),x=Math.cos(ang)*rad,y=10-ph*185;
ctx.globalAlpha=a*(1-ph)*.85;ctx.fillStyle=i%4===0?'#ffffff':(i%3?'#7a6a5a':'#ffd23f');ctx.beginPath();ctx.ellipse(x,y,1.2+(i%3)*.8,2+ph*4,ang,0,TAU);ctx.fill();}
for(let s=0;s<3;s++){ctx.beginPath();for(let j=0;j<=42;j++){const q=j/42,ang=q*TAU*2+wTime*5+s*2.1,rad=6+q*(26+s*8),x=Math.cos(ang)*rad,y=8-q*150;j?ctx.lineTo(x,y):ctx.moveTo(x,y);}
ctx.globalAlpha=a*(1-ash)*.5;ctx.strokeStyle=s===1?'#ffd23f':'#ff6a2a';ctx.lineWidth=2+s;ctx.stroke();}
ctx.restore();}
else if(f.theme==='storm'){
ctx.save();ctx.globalCompositeOperation='lighter';
const shatter=clamp((k-.45)/.55,0,1);
fxSilhouette(ctx,'rgba(190,235,255,.95)',a*(1-clamp(shatter*1.8,0,1)));
if(k<.55)for(let i=0;i<18;i++){const ang=i*2.399,d=8+(i%5)*8;dxCrystal(ctx,Math.cos(ang)*d,-22+Math.sin(ang)*d*.9,7+(i%4)*3,2+(i%3),i%3?'#dff3ff':'#9be7ff');}
for(let i=0;i<40;i++){const ang=i*2.399,d=shatter*(18+(i%9)*13),x=Math.cos(ang)*d,y=-14+Math.sin(ang)*d*.75-shatter*40;
ctx.save();ctx.translate(x,y);ctx.rotate(ang+shatter*4);ctx.globalAlpha=a*(1-shatter)*.85;poly(ctx,[[0,-6],[3,5],[-3,5]],i%3?'#dff3ff':'#9be7ff','#ffffff',.7);ctx.restore();}
for(let i=0;i<7;i++){const ang=i*TAU/7,d=shatter*95;ctx.globalAlpha=a*(1-shatter)*.8;fxBolt(ctx,Math.cos(ang)*d*.35,-14+Math.sin(ang)*d*.3,Math.cos(ang)*d,-14+Math.sin(ang)*d*.7,5,'#dff6ff',1.6);}
ctx.restore();}
else if(f.theme==='cyber'){
ctx.save();ctx.globalCompositeOperation='lighter';
const dis=clamp(k/.85,0,1);
for(let row=0;row<9;row++)for(let q=0;q<7;q++){const seed=(row*7+q)/63,rise=clamp((dis-seed)*2.2,0,1),x=-15+q*5+Math.sin(seed*30+wTime*4)*rise*8,y=-42+row*7-rise*120;
ctx.globalAlpha=a*(1-rise*.7)*(.5+.5*Math.abs(Math.sin(seed*40)));ctx.fillStyle=(row+q)%3?'#3fd6ff':'#ff4fa0';ctx.fillRect(x,y,3.4,3.4);}
for(let i=0;i<7;i++){const gy=-38+i*13+Math.sin(wTime*9+i)*3;ctx.globalAlpha=a*.55;ctx.fillStyle=i%2?'rgba(63,214,255,.55)':'rgba(176,107,255,.55)';ctx.fillRect(-70+Math.sin(wTime*11+i)*18,gy,90+(i%3)*42,1.6+i%2);}
ctx.restore();}
else if(f.theme==='void'){
ctx.save();const pull=clamp(k/.8,0,1);
ctx.save();ctx.translate(0,12);ctx.scale(1,.44);
const vg=ctx.createRadialGradient(0,0,2,0,0,15+pull*115);vg.addColorStop(0,'rgba(4,0,10,.99)');vg.addColorStop(.5,'rgba(42,11,58,.9)');vg.addColorStop(1,'rgba(125,92,255,0)');
ctx.globalAlpha=a;ctx.fillStyle=vg;ctx.beginPath();ctx.arc(0,0,15+pull*115,0,TAU);ctx.fill();ctx.globalCompositeOperation='lighter';
for(let i=0;i<9;i++){const ang=i*TAU/9+wTime*(i%2?2:-2);ctx.globalAlpha=a*(.7-i*.05);ctx.strokeStyle=i%2?'#ff3b30':'#b06bff';ctx.lineWidth=3-i*.2;ctx.beginPath();ctx.arc(0,0,(15+pull*115)*(.35+i*.07),ang,ang+4.1);ctx.stroke();}
ctx.restore();
ctx.save();ctx.globalCompositeOperation='lighter';
for(let i=0;i<12;i++){const ang=i*TAU/12,p=(1-pull)*(40+i*8)+4,x=Math.cos(ang)*p,y=-12+Math.sin(ang)*p*.8;ctx.globalAlpha=a*pull;ctx.strokeStyle=i%3?'#b06bff':'#7d5cff';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x*.35,y*.35,0,-6);ctx.stroke();}
const collapse=clamp((k-.85)/.15,0,1);glowC(ctx,0,-4,6+collapse*26,'#ffffff',a*collapse*.85);ctx.restore();ctx.restore();}
else if(f.theme==='holy'){
ctx.save();ctx.globalCompositeOperation='lighter';
const rise=clamp(k/.85,0,1),bg=ctx.createLinearGradient(0,-260,0,18);bg.addColorStop(0,'rgba(255,246,200,0)');bg.addColorStop(.5,'rgba(255,210,63,.38)');bg.addColorStop(1,'rgba(255,255,255,.28)');
ctx.globalAlpha=a*.8;ctx.fillStyle=bg;poly(ctx,[[-18-rise*22,-250],[18+rise*22,-250],[46+rise*26,14],[-46-rise*26,14]]);
fxSilhouette(ctx,'#fff6c8',a*(1-rise*.55));ctx.save();ctx.translate(0,-rise*140);fxSilhouette(ctx,'#ffffff',a*(1-rise)*.85);ctx.restore();
for(let i=0;i<3;i++){ctx.save();ctx.translate(0,-rise*30-i*8);ctx.scale(1,.42);ctx.globalAlpha=a*(1-rise*.4)*(.7-i*.15);ctx.strokeStyle=i===1?'#ffffff':'#ffd23f';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,18+rise*(70+i*30),0,TAU);ctx.stroke();ctx.restore();}
for(let i=0;i<14;i++){const ang=i*2.4,d=rise*(30+i*10);ctx.globalAlpha=a*.6;ctx.fillStyle=i%2?'#ffd23f':'#ffffff';ctx.beginPath();ctx.arc(Math.cos(ang)*d,10-rise*180-Math.abs(Math.sin(ang))*d*.6,1.2+(i%3),0,TAU);ctx.fill();}
ctx.restore();}
else{
const base=f.theme==='rad'?'#a8ff3a':(f.theme==='heavy'?'#ffb020':'#8dff3a'),overload=clamp(k/.55,0,1),burstK=clamp((k-.58)/.42,0,1);
ctx.save();ctx.globalCompositeOperation='lighter';
glowC(ctx,0,-16,10+overload*32,base,a*(.4+overload*.5));fxSilhouette(ctx,'rgba(180,190,180,.5)',a*(1-overload*.7));
for(let i=0;i<26;i++){const ang=i*2.4,d=overload*(12+(i%7)*15);ctx.globalAlpha=a*(1-overload*.35);ctx.fillStyle=i%3?'#ffffff':base;ctx.beginPath();ctx.arc(Math.cos(ang)*d,-16+Math.sin(ang)*d*.7,1+(i%3)*.7,0,TAU);ctx.fill();}
ctx.restore();
ctx.save();for(let i=0;i<9;i++){const ang=i*TAU/9+Math.sin(wTime*2+i)*.2,d=overload*(22+i*9);ctx.globalAlpha=a*.24;ctx.fillStyle=i%2?'#4a4a4a':'#6e6e6e';ctx.beginPath();ctx.ellipse(Math.cos(ang)*d,10+Math.sin(ang)*d*.35,12+overload*8,6+overload*5,0,0,TAU);ctx.fill();}ctx.restore();
ctx.save();ctx.globalCompositeOperation='lighter';const shock=burstK*(170+(f.theme==='heavy'?60:0));ctx.globalAlpha=a*(1-burstK)*.85;ctx.strokeStyle=base;ctx.lineWidth=8*(1-burstK)+1;ctx.beginPath();ctx.ellipse(0,10,shock,shock*.42,0,0,TAU);ctx.stroke();
ctx.globalAlpha=a*(1-burstK)*.5;ctx.strokeStyle='#ffffff';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(0,10,shock*.82,shock*.35,0,0,TAU);ctx.stroke();ctx.restore();}
ctx.restore();}}
