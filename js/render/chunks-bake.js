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
