"use strict";
const _visArr=[],_objsArr=[],_rlArr=[],_rlPool=[];
const _RL_CMP=(a,b)=>a.y-b.y;
function rlPush(y,t,o){const i=_rlArr.length;let it=_rlPool[i];if(!it)it=_rlPool[i]={y:0,t:0,o:null};it.y=y;it.t=t;it.o=o;_rlArr.push(it);}
function draw(){if(!cv||!screenCtx||!ctx){console.error('canvas #cv not found');return;}ctx.setTransform(DPR,0,0,DPR,0,0);ctx.fillStyle='#070e08';ctx.fillRect(0,0,W,H);
 sprGenBudget=4;
 if(mode==='cutscene'){drawRaidCutscene();return;}
 const z=camZoom(),tx=Math.round((W/2+shX-cam.x*z)*DPR)/DPR,ty=Math.round((H/2+shY-cam.y*z)*DPR)/DPR;
 ctx.save();ctx.translate(tx,ty);ctx.scale(z,z);
 const vw=W/camZoom(),vh=H/camZoom(),L=cam.x-vw/2-80,R=cam.x+vw/2+80,T=cam.y-vh/2-110,B=cam.y+vh/2+110;
const cx1=Math.floor(L/CH),cx2=Math.floor(R/CH),cy1=Math.floor(T/CH),cy2=Math.floor(B/CH);
ctx.imageSmoothingEnabled=false;const vis=_visArr;vis.length=0;const raid=isRaidRun();
let newChunksThisFrame=0;
for(let cx=cx1;cx<=cx2;cx++)for(let cy=cy1;cy<=cy2;cy++){
  if(raid&&(cx<-4||cx>3||cy<-4||cy>3))continue;
  const ck=cx+','+cy;
  let c=chunks.get(ck);
  if(!c&&chunkBudgetMs>0&&newChunksThisFrame<2){
    c=tryChunkAt(cx,cy);
    if(c)newChunksThisFrame++;
  }
  if(!c){
    if(!raid){ctx.fillStyle=BIO[biomeAt(cx*CH+256,cy*CH+256)].c[0];ctx.fillRect(cx*CH,cy*CH,CH+.75,CH+.75);}
    continue;
  }
  vis.push(c);
  if(!raid){
    if(c.dirty&&chunkBudgetMs>-4){bakeChunk(c);c.dirty=false;}
    if(c.g&&c.g.width>0&&c.g.height>0){
      ctx.drawImage(c.g,cx*CH,cy*CH,CH+.75,CH+.75);
    }else{
      ctx.fillStyle=BIO[biomeAt(cx*CH+256,cy*CH+256)].c[0];
      ctx.fillRect(cx*CH,cy*CH,CH+.75,CH+.75);
    }
  }
}ctx.imageSmoothingEnabled=true;if(raid)drawRaidFloor(L,R,T,B);
if(raid&&raidFloor&&raidFloor.sage)drawRaidSage(raidFloor.sage,L,R,T,B);
if(raid&&raidFloor&&raidFloor.safe)drawRaidSafe(raidFloor.safe,L,R,T,B);
if(typeof icePatches!=='undefined')for(const h of icePatches){if(h.life<=0||(!raid&&(!isWater(h.x,h.y)||isBridge(h.x,h.y))))continue;const k=clamp(h.life/Math.max(.0001,h.max||14),0,1),rr=Math.max(0,h.r*(.35+.65*k));
if(h.x+rr<L||h.x-rr>R||h.y+rr<T||h.y-rr>B)continue;
ctx.save();ctx.translate(h.x,h.y);ctx.scale(1,.62);ctx.globalAlpha=.5+.28*k;
const ig=ctx.createRadialGradient(0,0,rr*.08,0,0,rr);ig.addColorStop(0,'rgba(226,249,255,.9)');ig.addColorStop(.66,'rgba(150,218,244,.72)');ig.addColorStop(1,'rgba(94,172,212,.28)');
ctx.fillStyle=ig;ctx.beginPath();ctx.arc(0,0,rr,0,TAU);ctx.fill();
ctx.strokeStyle='rgba(220,248,255,'+(.55+.35*k)+')';ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(0,0,rr*.96,0,TAU);ctx.stroke();
ctx.strokeStyle='rgba(255,255,255,.42)';ctx.lineWidth=1.2;
for(let i=0;i<5;i++){const a=h.r*.7+i*1.31,c=Math.cos(a),s=Math.sin(a);
ctx.beginPath();ctx.moveTo(c*rr*.12,s*rr*.12);ctx.lineTo(c*rr*(.42+.1*Math.sin(i*2)),s*rr*(.42+.1*Math.cos(i)));ctx.lineTo(c*rr*.78-s*rr*.08,s*rr*.78+c*rr*.08);ctx.stroke();}
ctx.restore();}
if(typeof iceHoles!=='undefined')for(const h of iceHoles){if(h.life<=0)continue;if(isBridge(h.x,h.y))continue;const k=clamp(h.life/Math.max(.0001,h.max||10),0,1),rr=Math.max(0,h.r*(.28+.72*k));
if(h.x+rr<L||h.x-rr>R||h.y+rr<T||h.y-rr>B)continue;
ctx.save();ctx.translate(h.x,h.y);ctx.scale(1,.62);
const hg=ctx.createRadialGradient(0,0,rr*.1,0,0,rr);hg.addColorStop(0,'rgba(8,35,62,.96)');hg.addColorStop(.72,'rgba(17,71,110,.92)');hg.addColorStop(1,'rgba(36,110,157,.85)');
ctx.fillStyle=hg;ctx.beginPath();ctx.arc(0,0,rr,0,TAU);ctx.fill();
ctx.strokeStyle='rgba(228,248,255,'+(.55+.4*k)+')';ctx.lineWidth=3+4*k;ctx.beginPath();ctx.arc(0,0,rr+ctx.lineWidth*.35,0,TAU);ctx.stroke();
ctx.strokeStyle='rgba(133,202,232,'+(.25+.45*k)+')';ctx.lineWidth=1.4;ctx.beginPath();ctx.arc(0,0,rr*.72,0,TAU);ctx.stroke();
ctx.restore();}
for(const sc of scorches){if(!sc.poly)continue;
  const vR=sc.r*2;if(sc.x<L-vR||sc.x>R+vR||sc.y<T-vR||sc.y>B+vR)continue;
  const a=clamp(sc.life/sc.fade,0,1),ph=sc.ph||0;
  ctx.save();ctx.translate(sc.x,sc.y);
  const path=(scale,dx=0,dy=0)=>{ctx.beginPath();for(let i=0;i<sc.poly.length;i++){const p=sc.poly[i],px=p.x*scale+dx,py=p.y*scale+dy;i?ctx.lineTo(px,py):ctx.moveTo(px,py);}ctx.closePath();};
  path(1.16);ctx.globalAlpha=a*.52;ctx.fillStyle=sc.rimCol||'#694d2e';ctx.fill();
  path(.94);ctx.globalAlpha=a*.62;ctx.fillStyle=sc.pitCol||'#3f2c18';ctx.fill();
  path(.78,0,-2);ctx.globalAlpha=a*.32;ctx.fillStyle='rgba(18,12,7,1)';ctx.fill();
  path(.42);ctx.globalAlpha=a*.22;ctx.fillStyle='rgba(20,15,10,1)';ctx.fill();
  ctx.globalAlpha=a*.35;ctx.strokeStyle='rgba(15,11,8,1)';ctx.lineWidth=1.1;
  for(const cr of sc.cracks){ctx.beginPath();for(let i=0;i<cr.length;i++){const p=cr[i];i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y);}ctx.stroke();}
  for(const b of sc.bits){ctx.globalAlpha=a*(b.dark?.5:.55);ctx.fillStyle=b.dark?(sc.pitCol||'#3f2c18'):(sc.rimCol||'#694d2e');ctx.beginPath();ctx.arc(b.x,b.y,b.sz,0,TAU);ctx.fill();}
  const age=Math.max(0,24-sc.life);sc.age=age;const hot=clamp(1-age/3,0,1);
  if(hot>0){ctx.globalCompositeOperation='lighter';
    for(let i=0;i<5;i++){const an=ph+i*TAU/5,d=sc.r*(.08+.3*Math.abs(Math.sin(ph*2+i))),fl=.6+.4*Math.sin(wTime*9+i*2.1);
      ctx.globalAlpha=hot*fl*.9;ctx.fillStyle='rgb(255,'+Math.round(90+60*fl)+',40)';
      ctx.beginPath();ctx.arc(Math.cos(an)*d,Math.sin(an)*d,sc.r*(.045+.03*fl),0,TAU);ctx.fill();}
    ctx.globalCompositeOperation='source-over';}
  ctx.restore();}
for(const z of pools){if(z.life<=0)continue;const k=clamp(z.life/Math.max(.0001,z.max||1),0,1),a=clamp(Math.min(1,k*3)*.5,0,1),zr=Math.max(2,z.r),g=ctx.createRadialGradient(z.x,z.y,2,z.x,z.y,zr);
if(z.type==='acid'){g.addColorStop(0,'rgba(150,220,60,'+a*.7+')');g.addColorStop(1,'rgba(90,150,40,0)');}
else if(z.type==='frost'){g.addColorStop(0,'rgba(210,245,255,'+a*.85+')');g.addColorStop(1,'rgba(110,190,230,0)');}
else{g.addColorStop(0,'rgba(255,150,50,'+a*.8+')');g.addColorStop(1,'rgba(200,60,20,0)');}
ctx.fillStyle=g;ctx.beginPath();ctx.arc(z.x,z.y,zr,0,TAU);ctx.fill();
ctx.strokeStyle=z.type==='acid'?'rgba(168,216,79,'+a+')':z.type==='frost'?'rgba(220,248,255,'+a+')':'rgba(255,176,32,'+a+')';ctx.lineWidth=1.5;
ctx.beginPath();ctx.arc(z.x,z.y,Math.max(0,zr*(.9+Math.sin(wTime*3+z.ph)*.04)),0,TAU);ctx.stroke();}
for(const v of vorts){if(v.life<=0||v.dead)continue;const k=clamp(1-v.life/Math.max(.0001,v.max||1),0,1),vr=Math.max(0,v.r),bh=v.kind==='blackhole';ctx.globalCompositeOperation='lighter';
if(bh){for(let i=0;i<4;i++){ctx.strokeStyle=i%2?'rgba(80,20,140,.55)':'rgba(176,107,255,.75)';ctx.lineWidth=2.5;
const a=wTime*(6-i*.6)+i*1.7;ctx.beginPath();ctx.arc(v.x,v.y,Math.max(0,vr*(1-k*.25)*(1-i*.16)),a,a+4.6);ctx.stroke();}
ctx.globalCompositeOperation='source-over';ctx.fillStyle='#05030a';ctx.beginPath();ctx.arc(v.x,v.y,Math.max(0,vr*(.28+k*.12)),0,TAU);ctx.fill();
ctx.globalCompositeOperation='lighter';ctx.strokeStyle='rgba(176,107,255,.8)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(v.x,v.y,Math.max(0,vr*(.3+k*.1)),0,TAU);ctx.stroke();}
else{for(let i=0;i<3;i++){ctx.strokeStyle='rgba(255,79,160,'+(.5-i*.12)+')';ctx.lineWidth=2.5;
ctx.beginPath();ctx.arc(v.x,v.y,Math.max(0,vr*(1-k*.6)*(1-i*.22)),wTime*6+i*2,wTime*6+i*2+4.4);ctx.stroke();}
ctx.fillStyle='rgba(255,79,160,.35)';ctx.beginPath();ctx.arc(v.x,v.y,Math.max(0,10+Math.sin(wTime*12)*3),0,TAU);ctx.fill();}
ctx.globalCompositeOperation='source-over';}
if(typeof nukes!=='undefined')for(const n of nukes){if(n.dead||n.t<=0||(n.life!==undefined&&n.life<=0))continue;const NX=n.tx===undefined?n.x:n.tx,NY=n.ty===undefined?n.y:n.ty,k=clamp(n.t/Math.max(.0001,n.max||1),0,1);
if(n.kind==='orbital'){
const lock=1-k,pulse=.5+.5*Math.sin(wTime*9),spin=wTime*.7;
ctx.save();ctx.globalCompositeOperation='lighter';
ctx.globalAlpha=.18+.12*pulse;ctx.fillStyle='#3fd6ff';ctx.beginPath();ctx.arc(NX,NY,165,0,TAU);ctx.fill();
ctx.globalAlpha=.55+.3*pulse;ctx.strokeStyle='#3fd6ff';ctx.lineWidth=2;ctx.beginPath();ctx.arc(NX,NY,165,0,TAU);ctx.stroke();
ctx.globalAlpha=.45;ctx.lineWidth=1;ctx.beginPath();ctx.arc(NX,NY,165*Math.max(.05,k),0,TAU);ctx.stroke();
for(let i=0;i<3;i++){const a=spin+i*TAU/3,spread=165*k;
ctx.globalAlpha=.25+.55*k;ctx.strokeStyle=i===1?'#dff6ff':'#3fd6ff';ctx.lineWidth=1.4;
ctx.beginPath();ctx.moveTo(NX+Math.cos(a)*(spread+70),NY-900);ctx.lineTo(NX+Math.cos(a)*spread*.12,NY+Math.sin(a)*spread*.12);ctx.stroke();
ctx.globalAlpha=.5+.35*pulse;ctx.fillStyle='#ffffff';ctx.beginPath();ctx.arc(NX+Math.cos(a)*spread*.12,NY+Math.sin(a)*spread*.12,1.6,0,TAU);ctx.fill();}
ctx.globalAlpha=.9;ctx.strokeStyle='#9be7ff';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(NX,NY);ctx.lineTo(NX,NY-26);ctx.stroke();
ctx.beginPath();ctx.moveTo(NX-11,NY-19);ctx.lineTo(NX+11,NY-19);ctx.stroke();
ctx.beginPath();ctx.ellipse(NX,NY-27,8,4.5,-.25,0,TAU);ctx.stroke();
ctx.globalAlpha=.65+.3*pulse;ctx.fillStyle='#3fd6ff';ctx.beginPath();ctx.arc(NX,NY,4+pulse*2,0,TAU);ctx.fill();
ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
ctx.font='800 15px "Russo One",Rubik,sans-serif';ctx.textAlign='center';ctx.strokeStyle='rgba(4,18,26,.9)';ctx.lineWidth=4;
ctx.strokeText('🛰 ОРБИТАЛЬНЫЙ УДАР',NX,NY-42);ctx.fillStyle=pulse>.5?'#dff6ff':'#3fd6ff';ctx.fillText('🛰 ОРБИТАЛЬНЫЙ УДАР',NX,NY-42);
ctx.font='800 12px Rubik,sans-serif';ctx.fillStyle='#9be7ff';ctx.fillText((1.6*lock).toFixed(1)+'с',NX,NY+18);
ctx.restore();continue;}
const prog=1-k,fl=Math.sin(wTime*16)>0;
ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.07+.05*Math.sin(wTime*5);ctx.fillStyle='#ff3020';ctx.beginPath();ctx.arc(NX,NY,520,0,TAU);ctx.fill();
ctx.globalAlpha=.5+.25*Math.sin(wTime*7);ctx.strokeStyle='#ff5040';ctx.lineWidth=3;ctx.beginPath();ctx.arc(NX,NY,520,0,TAU);ctx.stroke();
ctx.globalAlpha=.35;ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(NX,NY,520*(.55+.45*Math.abs(Math.sin(wTime*3))),0,TAU);ctx.stroke();ctx.restore();
if(prog<.68){
const ang=n.planeAng||0,dx=Math.cos(ang),dy=Math.sin(ang),sx=-dy,sy=dx,pass=(prog-.45)*1500,px=NX+dx*pass,py=NY+dy*pass;
ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.3;ctx.strokeStyle='rgba(223,246,255,.8)';ctx.lineWidth=2;ctx.setLineDash([16,12]);
for(const side of[-1,1]){ctx.beginPath();ctx.moveTo(NX-dx*760+sx*22*side,NY-dy*760+sy*22*side);ctx.lineTo(px-dx*70+sx*22*side,py-dy*70+sy*22*side);ctx.stroke();}
ctx.setLineDash([]);ctx.restore();
ctx.save();ctx.translate(px,py);ctx.rotate(ang);ctx.scale(2.1,2.1);
ctx.fillStyle='rgba(4,7,9,.46)';ctx.strokeStyle='rgba(255,210,63,.22)';ctx.lineWidth=1;
ctx.beginPath();ctx.moveTo(52,0);ctx.lineTo(20,-5);ctx.lineTo(3,-7);ctx.lineTo(-12,-38);ctx.lineTo(-32,-68);ctx.lineTo(-36,-65);ctx.lineTo(-24,-28);ctx.lineTo(-38,-22);ctx.lineTo(-50,-8);ctx.lineTo(-50,8);ctx.lineTo(-38,22);ctx.lineTo(-24,28);ctx.lineTo(-36,65);ctx.lineTo(-32,68);ctx.lineTo(-12,38);ctx.lineTo(3,7);ctx.lineTo(20,5);ctx.closePath();ctx.fill();ctx.stroke();
ctx.beginPath();ctx.moveTo(-34,-4);ctx.lineTo(-56,-20);ctx.lineTo(-56,20);ctx.lineTo(-34,4);ctx.closePath();ctx.fill();
for(const ex of[-2,16])for(const ey of[-26,26]){ctx.beginPath();ctx.ellipse(ex,ey,9,3.6,0,0,TAU);ctx.fill();}
ctx.restore();}
ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.85;ctx.strokeStyle=fl?'#ff3020':'#ffd23f';ctx.lineWidth=5;ctx.beginPath();ctx.arc(NX,NY,24+180*k,0,TAU);ctx.stroke();ctx.restore();
if(prog>=.42){
const fall=clamp((prog-.42)/.58,0,1),wy=NY-640*(1-fall);
ctx.save();ctx.strokeStyle='rgba(255,80,64,.45)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(NX,NY-640);ctx.lineTo(NX,NY);ctx.stroke();
ctx.translate(NX,wy);ctx.rotate(Math.sin(wTime*8)*.06);
ctx.fillStyle='rgba(255,48,32,.18)';ctx.beginPath();ctx.arc(0,0,26,0,TAU);ctx.fill();
ctx.fillStyle=fl?'#ff3020':'#8c1c14';rr(ctx,-8,-17,16,34,7);ctx.fill();ctx.strokeStyle='#ffd23f';ctx.lineWidth=1.5;ctx.stroke();
poly(ctx,[[-8,-10],[-15,-21],[-4,-16]],'#8c1c14','#ffd23f',.8);poly(ctx,[[8,-10],[15,-21],[4,-16]],'#8c1c14','#ffd23f',.8);
poly(ctx,[[-8,10],[-14,20],[-4,16]],'#8c1c14','#ffd23f',.8);poly(ctx,[[8,10],[14,20],[4,16]],'#8c1c14','#ffd23f',.8);
ctx.fillStyle=fl?'#ffe9a0':'#ff5040';ctx.font='800 16px Rubik,sans-serif';ctx.textAlign='center';ctx.fillText('☢',0,5);
const beacon=Math.sin(wTime*18)>0;ctx.globalCompositeOperation='lighter';ctx.globalAlpha=beacon?.9:.3;ctx.fillStyle='#ff3020';ctx.beginPath();ctx.arc(0,-17,beacon?3.5:1.6,0,TAU);ctx.fill();ctx.restore();}
ctx.save();ctx.font='800 16px "Russo One",Rubik,sans-serif';ctx.textAlign='center';ctx.strokeStyle='rgba(6,12,7,.9)';ctx.lineWidth=4;ctx.strokeText('☢ ЯДЕРНЫЙ УДАР!',NX,NY-42);
ctx.fillStyle=fl?'#ff5040':'#ffd23f';ctx.fillText('☢ ЯДЕРНЫЙ УДАР!',NX,NY-42);
ctx.font='800 12px Rubik,sans-serif';ctx.fillStyle='#ffd23f';ctx.fillText((4.5*k).toFixed(1)+'с',NX,NY+18);ctx.restore();}
if(typeof decoy!=='undefined')for(const d of (Array.isArray(decoy)?decoy:(decoy?[decoy]:[]))){if(d.life<=0)continue;const R=11,fl=.35+.25*Math.sin(wTime*22+d.x)+.15*Math.sin(wTime*47);
ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=clamp(fl,0,.75)*clamp(d.life/Math.max(.0001,d.max||1)*2,0,1);ctx.translate(d.x,d.y);
ctx.fillStyle='rgba(63,214,255,.3)';ctx.strokeStyle='#3fd6ff';ctx.lineWidth=1.4;ctx.beginPath();ctx.ellipse(0,0,R*.85,R*1.1,0,0,TAU);ctx.fill();ctx.stroke();
ctx.beginPath();ctx.arc(0,-R*1.3,R*.55,0,TAU);ctx.fill();ctx.stroke();ctx.strokeStyle='#dffaff';ctx.lineWidth=1;
ctx.beginPath();for(const s of[-1,1]){ctx.moveTo(s*R*.35,R*.2);ctx.lineTo(s*R*.7,R*1.1);ctx.moveTo(s*R*.4,-R*.4);ctx.lineTo(s*R,R*.1);ctx.lineTo(R*1.2,-R*.3);}ctx.stroke();
ctx.globalAlpha*=.6;ctx.beginPath();ctx.arc(0,0,R*1.5+Math.sin(wTime*8)*2,0,TAU);ctx.stroke();ctx.restore();}
for(const e of enemies)if(e.tele&&!e.dead){const t=e.tele,k=clamp(t.t/Math.max(.0001,t.dur),0,1),a=.18+.3*k;ctx.save();
if(t.kind==='line'){ctx.translate(t.x,t.y);ctx.rotate(t.ang);ctx.fillStyle='rgba(255,59,48,'+a+')';ctx.fillRect(0,-16,t.len,32);
ctx.strokeStyle='rgba(255,90,70,'+(.5+.4*Math.sin(wTime*20))+')';ctx.lineWidth=2;ctx.strokeRect(0,-16,t.len*k,32);}
else{ctx.fillStyle='rgba(255,176,32,'+a*.7+')';ctx.beginPath();ctx.arc(t.x,t.y,t.r,0,TAU);ctx.fill();
ctx.strokeStyle='rgba(255,176,32,'+(.6+.3*Math.sin(wTime*18))+')';ctx.lineWidth=3;ctx.beginPath();ctx.arc(t.x,t.y,t.r*k,0,TAU);ctx.stroke();}ctx.restore();}
ctx.fillStyle='#aed6f1';
for(const c of vis)for(const g of c.glints){if(g.x<L||g.x>R||g.y<T||g.y>B)continue;
ctx.globalAlpha=.18+.18*Math.sin(wTime*2+g.ph);ctx.fillRect(g.x-2.5,g.y-1,5,2);}
ctx.globalAlpha=1;
for(const r of ripples){if(r.life<=0||r.t>=r.life)continue;const k=clamp(r.t/Math.max(.0001,r.life),0,1),rr=Math.max(0,r.r);ctx.strokeStyle='rgba(174,214,241,'+(1-k)*.6+')';ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(r.x,r.y,rr,rr*.6,0,r.a0===undefined?0:r.a0,r.a1===undefined?TAU:r.a1);ctx.stroke();}
for(const k of pickups)drawPickup(k);
 const objs=_objsArr;objs.length=0;const rl=_rlArr;rl.length=0;
 for(const c of vis)for(const o of c.objs){if(o.isBaked)continue;const pad=Math.max(90,(o.w||o.size||0)*.5+60);if(o.dead||o.x<L-pad||o.x>R+pad||o.y<T-pad||o.y>B+pad)continue;objs.push(o);rlPush(o.y,0,o);
 if(o.kind==='tree')drawTreeShadow(o);else if(o.kind==='cactus')drawCactusShadow(o);else if(o.kind==='bush')drawBushShadow(o);else if(o.kind==='boulder'||o.kind==='barrel'||o.kind==='crate'||o.kind==='lamp')drawPropShadow(o);}
  drawParts(false);
  if(!raid){const M=BAKE_MARGIN,S=CH+2*M;for(const c of vis)if(c._s)ctx.drawImage(c._s,c.cx*CH-M,c.cy*CH-M,S,S);}
 const inView=(x,y,r)=>x>L-r&&x<R+r&&y>T-r&&y<B+r;
 for(const e of enemies){if(e.heldBy&&!e.heldBy.dead)continue;if(!inView(e.x,e.y,e.isBoss?190:90))continue;rlPush(e.y,1,e);}
 if(isRaidRun()&&raidFloor&&raidFloor.hostage&&inView(raidFloor.hostage.x,raidFloor.hostage.y,90))rlPush(raidFloor.hostage.y,2,raidFloor.hostage);
 if(mode!=='menu'&&player)rlPush(player.y,3,null);
 if(typeof NET!=='undefined'&&NET.active&&NET.remotePlayers)for(const rp of NET.remotePlayers.values()){if(rp.dead)continue;if(!inView(rp.x,rp.y,90))continue;rlPush(rp.y,5,rp);}
 if(typeof structures!=='undefined'&&structures.length&&isBaseRun())for(const st of structures){if(st.hp<=0)continue;if(!inView(st.x,st.y,Math.max(st.w,st.h)*.6+40))continue;rlPush(st.y,6,st);}
 for(const g of grens){if(!inView(g.x,g.y,(g.r||20)+80))continue;rlPush(g.y,4,g);}
rl.sort(_RL_CMP);for(let i=0;i<rl.length;i++)safeRenderItem(rl[i]);
drawPings();
drawDieFx();
for(const d of drones){const x=player.x+Math.cos(d.a)*36,y=player.y+Math.sin(d.a)*36-6;
ctx.fillStyle='rgba(15,30,12,.4)';ctx.beginPath();ctx.ellipse(x,y+12,6,3,0,0,TAU);ctx.fill();
ctx.fillStyle='#1b3a4a';ctx.beginPath();ctx.arc(x,y,5,0,TAU);ctx.fill();ctx.strokeStyle='#3fd6ff';ctx.lineWidth=1.5;ctx.stroke();
ctx.fillStyle='#3fd6ff';ctx.beginPath();ctx.arc(x,y,2+Math.sin(wTime*8+d.a)*.6,0,TAU);ctx.fill();}
for(const b of bullets){
if(b.kind==='rocket'||b.kind==='launcher'){const a=Math.atan2(b.vy,b.vx),fl=.55+.45*Math.sin(wTime*30+(b.t||0)*24);
ctx.save();ctx.translate(b.x,b.y);ctx.rotate(a);
ctx.globalCompositeOperation='lighter';dxGlow(ctx,-b.r*2-fl*5,0,b.r*(1.5+fl),'#ff7a2a',fl*.8);ctx.globalCompositeOperation='source-over';
ctx.fillStyle=b.kind==='rocket'?'#c0392b':'#7a5a16';ctx.beginPath();ctx.ellipse(0,0,b.r*1.5,b.r,0,0,TAU);ctx.fill();ctx.strokeStyle='#ffd23f';ctx.lineWidth=1.5;ctx.stroke();
poly(ctx,[[-b.r*1.2,-b.r*.7],[-b.r*2.1,-b.r*1.5],[-b.r*.6,-b.r*.7]],'#d8dde2','#5a6168',.8);
poly(ctx,[[-b.r*1.2,b.r*.7],[-b.r*2.1,b.r*1.5],[-b.r*.6,b.r*.7]],'#d8dde2','#5a6168',.8);
ctx.fillStyle='#ffd23f';ctx.beginPath();ctx.moveTo(-b.r*1.45,-b.r*.65);ctx.lineTo(-b.r*2.4-fl*6,0);ctx.lineTo(-b.r*1.45,b.r*.65);ctx.closePath();ctx.fill();
ctx.fillStyle='#e8f6ff';ctx.beginPath();ctx.arc(b.r*.75,0,b.r*.35,0,TAU);ctx.fill();ctx.restore();}
else if(b.kind==='nova'||b.kind==='grav'){ctx.save();ctx.globalCompositeOperation='lighter';ctx.fillStyle=b.col;ctx.globalAlpha=.35;
ctx.beginPath();ctx.arc(b.x,b.y,b.r*2.2,0,TAU);ctx.fill();ctx.globalAlpha=1;ctx.beginPath();ctx.arc(b.x,b.y,b.r,0,TAU);ctx.fill();
ctx.strokeStyle=b.col;ctx.lineWidth=2;ctx.beginPath();ctx.arc(b.x,b.y,b.r+4+Math.sin(wTime*10)*2,0,TAU);ctx.stroke();
for(let i=0;i<2;i++){ctx.globalAlpha=.7-i*.2;ctx.beginPath();ctx.arc(b.x,b.y,b.r*(2.1+i*.7),wTime*4+i*2.4,wTime*4+i*2.4+2.5);ctx.stroke();}ctx.restore();}
else if(b.kind==='flame'){const fk=clamp(b.t/Math.max(.0001,b.life),0,1);ctx.globalCompositeOperation='lighter';ctx.globalAlpha=(1-fk)*.8;ctx.fillStyle=fk<.4?'#ffd23f':'#ff6a2a';
ctx.beginPath();ctx.arc(b.x,b.y,Math.max(0,b.r*(1+fk*2)),0,TAU);ctx.fill();ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';}
else if(b.kind==='bolt'){const a=Math.atan2(b.vy,b.vx);ctx.strokeStyle=b.col;ctx.lineWidth=2.4;
ctx.beginPath();ctx.moveTo(b.x-Math.cos(a)*11,b.y-Math.sin(a)*11);ctx.lineTo(b.x,b.y);ctx.stroke();
ctx.fillStyle='#eceff1';ctx.beginPath();ctx.arc(b.x,b.y,1.8,0,TAU);ctx.fill();}
else if(b.kind==='saw'){ctx.save();ctx.translate(b.x,b.y);ctx.rotate(wTime*14+(b.ph||0));ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.45;ctx.fillStyle='#ffb020';
ctx.beginPath();ctx.arc(0,0,b.r*1.9,0,TAU);ctx.fill();ctx.globalAlpha=.24;for(let i=1;i<=3;i++){ctx.beginPath();ctx.arc(-i*b.r*.55,0,b.r*(1.9-i*.22),0,TAU);ctx.fill();}ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.fillStyle='#b8c2cc';ctx.beginPath();
for(let i=0;i<10;i++){const an=i*TAU/10,r=i%2?b.r:b.r*1.5;i?ctx.lineTo(Math.cos(an)*r,Math.sin(an)*r):ctx.moveTo(Math.cos(an)*r,Math.sin(an)*r);}ctx.closePath();ctx.fill();
ctx.fillStyle='#37474f';ctx.beginPath();ctx.arc(0,0,b.r*.45,0,TAU);ctx.fill();ctx.strokeStyle='#ffb020';ctx.lineWidth=1;ctx.stroke();ctx.restore();}
else if(b.kind==='acidblob'){const a=Math.atan2(b.vy,b.vx);ctx.globalCompositeOperation='lighter';ctx.fillStyle='rgba(168,216,79,.35)';ctx.beginPath();ctx.arc(b.x,b.y,b.r*2.3,0,TAU);ctx.fill();ctx.globalCompositeOperation='source-over';
ctx.fillStyle=b.col||'#a8d84f';ctx.beginPath();ctx.ellipse(b.x,b.y,b.r*(1+.2*Math.sin(wTime*14)),b.r*.9,a,0,TAU);ctx.fill();
ctx.fillStyle='#dfffb0';ctx.beginPath();ctx.arc(b.x-b.r*.3,b.y-b.r*.3,b.r*.35,0,TAU);ctx.fill();}
else if(b.kind==='harpoon'){const a=Math.atan2(b.vy,b.vx);
if(player&&mode!=='menu'){const p=player,dx=Math.cos(p.dir),dy=Math.sin(p.dir),hx=p.x+dx*15+dy,hy=p.y-1+dy*15-dx;
const rx=b.x-hx,ry=b.y-hy,rl=Math.hypot(rx,ry)||1,nx=-ry/rl,ny=rx/rl,pull=b.phase==='pull',vib=Math.sin(wTime*55+(b.t||0)*20)*1.8;
ctx.save();if(pull)ctx.globalCompositeOperation='lighter';
if(pull){ctx.strokeStyle='rgba(84,205,255,.4)';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(hx,hy);ctx.quadraticCurveTo((hx+b.x)/2+nx*vib,(hy+b.y)/2+ny*vib,b.x,b.y);ctx.stroke();
ctx.strokeStyle='rgba(232,251,255,.95)';ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(hx,hy);ctx.quadraticCurveTo((hx+b.x)/2-nx*vib,(hy+b.y)/2-ny*vib,b.x,b.y);ctx.stroke();
ctx.fillStyle='#7fe3ff';ctx.beginPath();ctx.arc(hx,hy,2.6,0,TAU);ctx.fill();}
else{ctx.strokeStyle='rgba(10,20,24,.75)';ctx.lineWidth=2.2;ctx.beginPath();ctx.moveTo(hx,hy);ctx.lineTo(b.x,b.y);ctx.stroke();
ctx.strokeStyle='rgba(207,216,220,.75)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(hx,hy);ctx.lineTo(b.x,b.y);ctx.stroke();}
ctx.restore();}
ctx.strokeStyle='#cfd8dc';ctx.lineWidth=2.4;ctx.beginPath();ctx.moveTo(b.x-Math.cos(a)*16,b.y-Math.sin(a)*16);ctx.lineTo(b.x,b.y);ctx.stroke();
ctx.save();ctx.translate(b.x,b.y);ctx.rotate(a);ctx.fillStyle='#eceff1';ctx.beginPath();ctx.moveTo(b.r*2.6,0);ctx.lineTo(-b.r,-b.r*1.2);ctx.lineTo(-b.r*.4,0);ctx.lineTo(-b.r,b.r*1.2);ctx.closePath();ctx.fill();ctx.restore();}
else if(b.kind==='ricochet'){const a=Math.atan2(b.vy,b.vx);ctx.globalCompositeOperation='lighter';ctx.strokeStyle='rgba(255,210,120,.75)';ctx.lineWidth=b.r*1.6;
ctx.beginPath();ctx.moveTo(b.x-Math.cos(a)*22,b.y-Math.sin(a)*22);ctx.lineTo(b.x,b.y);ctx.stroke();ctx.globalCompositeOperation='source-over';
ctx.fillStyle='#ffffff';ctx.beginPath();ctx.arc(b.x,b.y,b.r*1.1,0,TAU);ctx.fill();ctx.fillStyle='#ffd23f';ctx.beginPath();ctx.arc(b.x,b.y,b.r*.5,0,TAU);ctx.fill();}
else if(b.kind==='boomerang'){const ph=b.phase===undefined?clamp(b.t/(b.life||1),0,1):b.phase,a=wTime*10*(ph>.5?-1:1)+ph*TAU;ctx.save();ctx.translate(b.x,b.y);ctx.rotate(a);
ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.55;ctx.fillStyle=b.col||'#b06bff';ctx.beginPath();ctx.arc(0,0,b.r*2.4,0,TAU);ctx.fill();ctx.globalAlpha=.2;for(let i=1;i<=3;i++){ctx.beginPath();ctx.arc(-i*b.r*.7,0,b.r*(2.3-i*.35),0,TAU);ctx.fill();}ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
ctx.strokeStyle=b.col||'#b06bff';ctx.lineWidth=b.r*.9;ctx.beginPath();ctx.arc(0,0,b.r*1.3,-2.3,2.3);ctx.stroke();ctx.strokeStyle='#e1befb';ctx.lineWidth=1;ctx.beginPath();ctx.arc(0,0,b.r*.75,-2,2);ctx.stroke();ctx.restore();}
else if(b.kind==='blackhole'){ctx.globalCompositeOperation='lighter';ctx.strokeStyle='#b06bff';ctx.lineWidth=1.5;
for(let i=0;i<3;i++){ctx.globalAlpha=.7-i*.2;const a=wTime*5+i*2;ctx.beginPath();ctx.arc(b.x,b.y,b.r*(1.3+i*.7),a,a+4);ctx.stroke();}ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
ctx.fillStyle='#05030a';ctx.beginPath();ctx.arc(b.x,b.y,b.r*1.2,0,TAU);ctx.fill();ctx.strokeStyle='rgba(176,107,255,.8)';ctx.lineWidth=1;ctx.stroke();}
else if(b.kind==='saberwave'){const a=Math.atan2(b.vy,b.vx),pulse=1+.08*Math.sin(wTime*22+b.t*30);
ctx.save();ctx.translate(b.x,b.y);ctx.rotate(a);ctx.globalCompositeOperation='lighter';
ctx.globalAlpha=.3;ctx.fillStyle='#3fd6ff';ctx.beginPath();ctx.ellipse(0,0,b.r*1.55*pulse,b.r*2.1*pulse,0,0,TAU);ctx.fill();
ctx.globalAlpha=.55;ctx.fillStyle='#ff4fa0';ctx.beginPath();ctx.ellipse(-6,0,b.r*1.15,b.r*1.75,0,0,TAU);ctx.fill();
ctx.globalAlpha=.85;ctx.fillStyle='#3fd6ff';ctx.beginPath();ctx.ellipse(2,0,b.r*.9,b.r*1.5,0,0,TAU);ctx.fill();
ctx.globalAlpha=1;ctx.fillStyle='#ffffff';ctx.beginPath();ctx.ellipse(9,0,b.r*.32,b.r*1.15,0,0,TAU);ctx.fill();
ctx.strokeStyle='#ffd23f';ctx.lineWidth=3;ctx.beginPath();ctx.arc(-2,0,b.r*1.5,-1.2,1.2);ctx.stroke();
ctx.globalCompositeOperation='source-over';ctx.restore();}
else{ctx.strokeStyle=b.col;ctx.lineWidth=b.r*1.4;ctx.globalAlpha=.55;ctx.beginPath();ctx.moveTo(b.px,b.py);ctx.lineTo(b.x,b.y);ctx.stroke();ctx.globalAlpha=1;
if((b.pierce||0)>0){ctx.save();ctx.globalCompositeOperation='lighter';const vx=b.vx||0,vy=b.vy||0,l=Math.hypot(vx,vy)||1,nx=-vy/l,ny=vx/l,mx=(b.px+b.x)/2,my=(b.py+b.y)/2,z=Math.sin(wTime*24+(b.t||0)*12)*b.r*.8;
ctx.globalAlpha=.35;ctx.strokeStyle=b.col||'#ffffff';ctx.lineWidth=b.r*2.8;ctx.beginPath();ctx.moveTo(b.px,b.py);ctx.lineTo(b.x,b.y);ctx.stroke();
ctx.globalAlpha=.95;ctx.strokeStyle='#ffffff';ctx.lineWidth=Math.max(1,b.r*.7);ctx.beginPath();ctx.moveTo(b.px,b.py);ctx.lineTo(mx+nx*z,my+ny*z);ctx.lineTo(b.x,b.y);ctx.stroke();ctx.restore();}
if(b.kind==='plasma'||b.kind==='cryo'){ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.4;ctx.fillStyle=b.col;ctx.beginPath();ctx.arc(b.x,b.y,b.r*2,0,TAU);ctx.fill();ctx.globalAlpha=.7;ctx.strokeStyle=b.col;ctx.lineWidth=1.2;for(let i=0;i<2;i++){ctx.beginPath();ctx.arc(b.x,b.y,b.r*(2.2+i*.8),wTime*5+i*2.1,wTime*5+i*2.1+2.7);ctx.stroke();}ctx.restore();}
ctx.fillStyle=b.col;fxDraw('solid',b.col||'#ffffff',b.x,b.y,b.r);}}
for(const f of meleeFx){if(f.t>=f.dur)continue;const k=clamp(f.t/Math.max(.0001,f.dur),0,1),r=f.range*(.5+.45*easeOut(k)),s=f.side||1,col=f.col||'#8dff3a',fade=1-k;
const sweep=f.arc*.9,a0=f.dir-s*sweep/2+s*sweep*.35*k,a1=a0+s*sweep,ccw=a1<a0;
const outer=r*1.08,inner=r*.72,span=Math.abs(a1-a0),pad=span*.14*(1-k*.35);
const si0=ccw?a0-pad:a0+pad,si1=ccw?a1+pad:a1-pad;
ctx.save();ctx.globalCompositeOperation='lighter';
ctx.globalAlpha=fade*.5;ctx.fillStyle=col;ctx.beginPath();ctx.arc(f.x,f.y,outer,a0,a1,ccw);
ctx.lineTo(f.x+Math.cos(si1)*inner,f.y+Math.sin(si1)*inner);ctx.arc(f.x,f.y,inner,si1,si0,!ccw);ctx.closePath();ctx.fill();
ctx.globalAlpha=fade*.45;ctx.strokeStyle=col;ctx.lineWidth=9*fade+2;ctx.beginPath();ctx.arc(f.x,f.y,outer,a0,a1,ccw);ctx.stroke();
ctx.globalAlpha=fade*.95;ctx.strokeStyle='#f4ffff';ctx.lineWidth=2.4*fade+.6;ctx.beginPath();ctx.arc(f.x,f.y,outer,a0,a1,ccw);ctx.stroke();
ctx.globalAlpha=fade*.28;ctx.strokeStyle=col;ctx.lineWidth=2;ctx.beginPath();ctx.arc(f.x,f.y,inner,si0,si1,ccw);ctx.stroke();
if(col==='#ff4fa0'){ctx.globalAlpha=fade*.4;ctx.lineWidth=1.4;for(let i=0;i<3;i++){ctx.beginPath();ctx.arc(f.x,f.y,inner+(outer-inner)*(i+1)/4,a0,a1,ccw);ctx.stroke();}}
if(f.saber){ctx.globalAlpha=fade*.85;ctx.strokeStyle='#ffffff';ctx.lineWidth=4.5*fade+1;ctx.beginPath();ctx.arc(f.x,f.y,outer,a0,a1,ccw);ctx.stroke();
ctx.globalAlpha=fade*.6;ctx.strokeStyle=col;ctx.lineWidth=14*fade+3;ctx.beginPath();ctx.arc(f.x,f.y,outer,a0,a1,ccw);ctx.stroke();
for(let i=0;i<9;i++){const a=a0+(a1-a0)*(i+.5)/9,rr2=outer+Math.sin(wTime*30+i*2)*3+(i%3)*4;
ctx.globalAlpha=fade*.7;ctx.fillStyle=i%2?'#ffffff':(col==='#3fd6ff'?'#ffd23f':'#9be7ff');ctx.beginPath();ctx.arc(f.x+Math.cos(a)*rr2,f.y+Math.sin(a)*rr2,1.2+(i%3)*.5,0,TAU);ctx.fill();}}
ctx.restore();}
for(const s of eshots){const c1=s.col||(s.friendly?'#9be7ff':s.bullet?'#ffd23f':'#6fd42c'),c2=s.friendly||s.bullet?'#ffffff':'#c8ff6a';
fxDraw('solid',c1,s.x,s.y,5+Math.sin(wTime*12+s.ph));
fxDraw('solid',c2,s.x-1,s.y-1,2);}
drawDomes();
if(raid){for(const o of objs)if(o.kind==='tree')drawCanopy(o);}
else{const M=BAKE_MARGIN,S=CH+2*M;for(const c of vis)if(c._c)ctx.drawImage(c._c,c.cx*CH-M,c.cy*CH-M,S,S);}
if(typeof buildMode!=='undefined'&&buildMode.active&&typeof drawBuildGhost==='function')drawBuildGhost();
ctx.restore();
const tt=(wTime/240+.18)%1,sun=Math.sin(tt*TAU);
if(Math.abs(sun)<.3){ctx.fillStyle='rgba(255,110,40,'+(.3-Math.abs(sun))/.3*.09+')';ctx.fillRect(0,0,W,H);}
drawLight(vis);
 ctx.save();ctx.translate(tx,ty);ctx.scale(z,z);ctx.globalCompositeOperation='lighter';
for(const b of beams){if(b.life<=0||!(b.max>0))continue;const k=clamp(b.life/Math.max(.0001,b.max),0,1);ctx.globalAlpha=k;ctx.strokeStyle=b.col;ctx.lineWidth=Math.max(.01,b.w*k);
ctx.beginPath();ctx.moveTo(b.x1,b.y1);ctx.lineTo(b.x2,b.y2);ctx.stroke();ctx.strokeStyle='#ffffff';ctx.lineWidth=Math.max(1,b.w*k*.35);ctx.stroke();
if(b.kind==='rail'){ctx.save();ctx.globalCompositeOperation='lighter';const dx=b.x2-b.x1,dy=b.y2-b.y1,l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l;
for(const side of[-1,1]){ctx.globalAlpha=k*.8;ctx.strokeStyle=side<0?b.col:'#ffffff';ctx.lineWidth=Math.max(1,b.w*k*.28);ctx.beginPath();
for(let i=0;i<=14;i++){const t=i/14,x=b.x1+dx*t+nx*Math.sin(t*TAU*3+wTime*22+side)*b.w*.9,y=b.y1+dy*t+ny*Math.sin(t*TAU*3+wTime*22+side)*b.w*.9;i?ctx.lineTo(x,y):ctx.moveTo(x,y);}ctx.stroke();}ctx.restore();}}
if(player&&player.beam&&mode==='play'){const bm=player.beam;ctx.globalAlpha=.85;ctx.strokeStyle='#ffb020';ctx.lineWidth=6+Math.sin(wTime*40)*1.5;
ctx.beginPath();ctx.moveTo(bm.x1,bm.y1);ctx.lineTo(bm.x2,bm.y2);ctx.stroke();ctx.strokeStyle='#fff3c4';ctx.lineWidth=2.2;ctx.stroke();
ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.5+.25*Math.sin(wTime*30);ctx.fillStyle='#ffd23f';ctx.beginPath();ctx.arc(bm.x2,bm.y2,11+Math.sin(wTime*35)*3,0,TAU);ctx.fill();
for(let i=0;i<6;i++){const a=wTime*7+i*TAU/6,d=8+(i%3)*5;ctx.globalAlpha=.7;ctx.fillStyle=i%2?'#ffffff':'#ffd23f';ctx.beginPath();ctx.arc(bm.x2+Math.cos(a)*d,bm.y2+Math.sin(a)*d,1.2+(i%2)*.7,0,TAU);ctx.fill();}ctx.restore();}
for(const z of zaps){if(z.life<=0||!(z.max>0))continue;const k=clamp(z.life/Math.max(.0001,z.max),0,1);ctx.globalAlpha=k;ctx.strokeStyle=z.col;ctx.lineWidth=2.6;ctx.beginPath();ctx.moveTo(z.x1,z.y1);
for(let i=1;i<5;i++){const t=i/5;ctx.lineTo(lerp(z.x1,z.x2,t)+rand(-9,9),lerp(z.y1,z.y2,t)+rand(-9,9));}
ctx.lineTo(z.x2,z.y2);ctx.stroke();ctx.strokeStyle='#fff';ctx.lineWidth=1;ctx.stroke();}
ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';drawParts(true);
for(const f of floats){if(f.t>=f.dur)continue;const k=clamp(f.t/Math.max(.0001,f.dur),0,1);ctx.globalAlpha=1-k*k;ctx.font='800 '+(f.big?17:13)+'px Rubik,sans-serif';ctx.textAlign='center';
ctx.strokeStyle='rgba(6,12,7,.85)';ctx.lineWidth=3;ctx.strokeText(f.txt,f.x,f.y);ctx.fillStyle=f.col;ctx.fillText(f.txt,f.x,f.y);}
ctx.globalAlpha=1;ctx.restore();
if(flashFx>0){ctx.globalAlpha=Math.min(.6,flashFx);ctx.fillStyle=flashCol;ctx.fillRect(0,0,W,H);ctx.globalAlpha=1;}
ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
if(mode!=='menu')drawHUD();}
// PERF: свет перебирает только видимые чанки (vis), а не весь chunks.values() каждый кадр
function drawLight(vis){const dk=darkness();if(dk<.03||!vis||!vis.length)return;
if(S.settings.quality==='low'){ctx.fillStyle='rgba(9,13,36,'+dk*.8+')';ctx.fillRect(0,0,W,H);return;}
const lw=Math.ceil(W*.5),lh=Math.ceil(H*.5);
if(lcv.width!==lw||lcv.height!==lh){lcv.width=lw;lcv.height=lh;}
lx.setTransform(1,0,0,1,0,0);lx.globalCompositeOperation='source-over';lx.fillStyle='rgba(9,13,36,'+dk+')';lx.fillRect(0,0,lw,lh);
lx.globalCompositeOperation='destination-out';
const punch=(wx,wy,r,i,soft,s)=>{if(!(r>0))return;s=s||w2s(wx,wy);const x=s.x*.5,y=s.y*.5,R=r*ZOOM*.5;
if(x<-R||x>lw+R||y<-R||y>lh+R)return;
const g=lx.createRadialGradient(x,y,R*(soft?.06:.12),x,y,R),a=clamp(i,0,1);
if(soft){g.addColorStop(0,'rgba(0,0,0,'+a+')');g.addColorStop(.38,'rgba(0,0,0,'+(a*.82)+')');g.addColorStop(.52,'rgba(0,0,0,'+(a*.38)+')');g.addColorStop(.78,'rgba(0,0,0,'+(a*.12)+')');g.addColorStop(1,'rgba(0,0,0,0)');}
else{g.addColorStop(0,'rgba(0,0,0,'+a+')');g.addColorStop(1,'rgba(0,0,0,0)');}
lx.fillStyle=g;lx.beginPath();lx.arc(x,y,R,0,TAU);lx.fill();};
const punchVisible=(wx,wy,r,i,soft)=>{if(!(r>0))return;const s=w2s(wx,wy),x=s.x*.5,y=s.y*.5,R=r*ZOOM*.5;
if(x<-R||x>lw+R||y<-R||y>lh+R)return;punch(wx,wy,r,i,soft,s);};
if(mode==='menu')punchVisible(cam.x,cam.y,520,.75,true);else punchVisible(player.x,player.y,480+Math.sin(wTime*7)*6,.96,true);
for(const L of lights){const lk=clamp(L.t/Math.max(.0001,L.dur||1),0,1);punchVisible(L.x,L.y,L.r*(.6+.4*lk),L.i*(1-lk));}
for(const b of bullets)if(b.kind==='rocket'||b.kind==='nova'||b.kind==='grav'||b.kind==='plasma'||b.kind==='saw'||b.kind==='ricochet'||b.kind==='boomerang'||b.kind==='acidblob'||b.kind==='blackhole')punchVisible(b.x,b.y,90,.7);
for(const g of grens)punchVisible(g.x,g.y,50,.4+.3*Math.sin(wTime*14));
for(const s of eshots)punchVisible(s.x,s.y,45,.5);
for(const z of pools)punchVisible(z.x,z.y,z.r*1.6,z.type==='fire'?.55:.25);
for(const v of vorts)punchVisible(v.x,v.y,v.r,v.kind==='blackhole'?.25:.5);
if(typeof nukes!=='undefined')for(const n of nukes)if(!n.dead)punchVisible(n.tx===undefined?n.x:n.tx,n.ty===undefined?n.y:n.ty,240,.3+.15*Math.sin(wTime*12));
for(const b of beams)punchVisible(b.x2,b.y2,80,.5);
if(player&&player.beam)punchVisible(player.beam.x2,player.beam.y2,90,.6);
for(const e of enemies){if(e.isBoss)punchVisible(e.x,e.y,120,.45);else if(e.wind>0)punchVisible(e.x,e.y,65,.5);}
for(const c of vis)for(const o of c.objs){if(o.dead)continue;
if(o.kind==='fire'&&dist2(o.x,o.y,cam.x,cam.y)<810000)punchVisible(o.x,o.y,170+Math.sin(wTime*8+o.ph)*10,.85);
else if(o.kind==='lamp'&&!o.broken&&o.hp>0&&dist2(o.x,o.y,cam.x,cam.y)<810000)punchVisible(o.x,o.y-o.h,o.bright?220:150,o.bright?.85:.7);}
if(typeof structures!=='undefined'&&isBaseRun())for(const st of structures){if(st.hp<=0||st.type!=='campfire')continue;punchVisible(st.x,st.y,150+Math.sin(wTime*7)*8,.85,true);}
ctx.drawImage(lcv,0,0,W,H);}
function drawHUD(){if(!ctx)return;const s=uiS;ctx.textAlign='left';ctx.textBaseline='alphabetic';const hw=210*s;
ctx.fillStyle='rgba(9,16,10,.74)';rr(ctx,14,14,hw,70*s,12*s);ctx.fill();ctx.strokeStyle='rgba(63,100,70,.9)';ctx.lineWidth=1.5;ctx.stroke();
ctx.font='800 '+(10*s)+'px Rubik,sans-serif';ctx.fillStyle='#9db498';ctx.fillText('ЗДОРОВЬЕ',26,30*s);
const pct=clamp(player.hp/player.maxhp,0,1),bx=26,by=36*s,bw=hw-72*s,bh=12*s;
ctx.fillStyle='rgba(6,12,7,.9)';rr(ctx,bx,by,bw,bh,5*s);ctx.fill();
if(pct>0){ctx.fillStyle=pct>.5?'#46e08a':pct>.25?'#ffb020':'#ff4757';rr(ctx,bx,by,Math.max(4,bw*pct),bh,5*s);ctx.fill();
if(player.flash>0){ctx.globalAlpha=player.flash*3;ctx.fillStyle='#fff';rr(ctx,bx,by,Math.max(4,bw*pct),bh,5*s);ctx.fill();ctx.globalAlpha=1;}}
ctx.font='800 '+(12*s)+'px Rubik,sans-serif';ctx.fillStyle='#e9f3e2';ctx.textAlign='right';ctx.fillText(Math.ceil(player.hp)+'/'+player.maxhp,14+hw-12,by+bh-1);ctx.textAlign='left';
if(S.skin==='phoenix'){const active=player.secondLife===true,lx=26+92*s,ly=19*s,lw=96*s,lh=15*s;
ctx.save();ctx.globalAlpha=active?1:.55;
ctx.fillStyle=active?'rgba(92,54,4,.88)':'rgba(20,22,20,.78)';rr(ctx,lx,ly,lw,lh,6*s);ctx.fill();
ctx.strokeStyle=active?'#ffd23f':'#697168';ctx.lineWidth=1.2;ctx.stroke();
ctx.font='800 '+(8*s)+'px Rubik,sans-serif';ctx.textAlign='center';ctx.fillStyle=active?'#ffd23f':'#8b9288';ctx.fillText('2-Я ЖИЗНЬ',lx+lw/2,ly+11*s);ctx.restore();}
const dby=52*s,sk=curSkill();let dp,skLabel,barCol,labelCol;
if(S.skill==='anchor'){const unused=!player.anchorUsed,active=player.anchorT>0;
  dp=unused?1:(active?clamp(player.anchorT/3,0,1):0);
  skLabel=active?'ЯКОРЬ '+player.anchorT.toFixed(1)+'с':(unused?'ЯКОРЬ 1 / 1':'ЯКОРЬ 0 / 1');
  barCol=unused||active?'#3fd6ff':'rgba(63,214,255,.25)';labelCol=unused||active?'#3fd6ff':'#56655d';
}else{dp=1-clamp(player.dashCd/(st.dashCd||1),0,1);
  skLabel=({dash:'РЫВОК',push:'ВОЛНА',blink:'ТЕЛЕПОРТ',dome:'КУПОЛ',emp:'ЭМИ'}[S.skill]||sk.name.toUpperCase());
  barCol=dp>=1?'#3fd6ff':'rgba(63,214,255,.45)';labelCol=dp>=1?'#3fd6ff':'#6c8167';}
ctx.fillStyle='rgba(6,12,7,.9)';rr(ctx,bx,dby,bw,6*s,3*s);ctx.fill();
ctx.fillStyle=barCol;rr(ctx,bx,dby,Math.max(3,bw*dp),6*s,3*s);ctx.fill();
ctx.font='700 '+(8.5*s)+'px Rubik,sans-serif';ctx.fillStyle=labelCol;ctx.fillText(skLabel,bx+bw+8,dby+6*s);
const xby=64*s,xp=clamp(S.account.xp/xpNeed(S.account.level),0,1);
ctx.fillStyle='rgba(6,12,7,.9)';rr(ctx,bx,xby,bw,5*s,2.5*s);ctx.fill();ctx.fillStyle='#3fd6ff';rr(ctx,bx,xby,Math.max(2,bw*xp),5*s,2.5*s);ctx.fill();
ctx.fillStyle='#3fd6ff';ctx.fillText('УР.'+S.account.level,bx+bw+8,xby+5*s);
const mobRadar=run&&(isTouch||W<=760);
const isLand=W>H;
const rRad=(mobRadar?(H<440?54:62):90)*s;
const ids=Object.keys(build);
if(ids.length){const startX=mobRadar?22+rRad*2:16,maxX=mobRadar?(isLand?Math.min(W*.48,14+hw+110*s):14+hw+54*s):14+hw-26*s;let cxp=startX,cyp=14+70*s+10;
for(let i=0;i<ids.length&&i<18;i++){const u=UPG.find(x=>x.id===ids[i]);if(!u)continue;
const col=u.r==='l'?'#ffd23f':u.r==='e'?'#b06bff':u.r==='r'?'#3fd6ff':'#5dc22a';
ctx.fillStyle='rgba(9,16,10,.8)';rr(ctx,cxp,cyp,26*s,26*s,7*s);ctx.fill();ctx.strokeStyle=col;ctx.lineWidth=1.2;ctx.stroke();
ctx.font=(14*s)+'px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#e9f3e2';ctx.fillText(u.i||'?',cxp+13*s,cyp+13.5*s);ctx.textBaseline='alphabetic';
if(build[u.id]>1){ctx.textBaseline='middle';ctx.font='800 '+(8*s)+'px Rubik,sans-serif';ctx.fillStyle='rgba(6,12,7,.92)';rr(ctx,cxp+15*s,cyp+14*s,10*s,10*s,4*s);ctx.fill();ctx.strokeStyle=col;ctx.lineWidth=.8;ctx.stroke();ctx.fillStyle=col;ctx.fillText(String(build[u.id]),cxp+20*s,cyp+19.5*s);ctx.textBaseline='alphabetic';}
ctx.textAlign='left';cxp+=30*s;if(cxp>maxX){cxp=startX;cyp+=30*s;}}}
if(run&&isBaseRun()&&run.res){
  const list=[['wood','🪵'],['stone','🪨'],['ore','⛏️'],['ingot','🔥'],['chip','🔌'],['cloth','🧬']];
  const pad=10*s,cellW=Math.min(58*s,(W*.9-pad*2)/6),pw=cellW*6+pad*2,ph=30*s;
  const px=W/2-pw/2,py=(run.boss&&!run.boss.dead)?66*s:14*s;
  ctx.fillStyle='rgba(9,16,10,.78)';rr(ctx,px,py,pw,ph,10*s);ctx.fill();
  ctx.strokeStyle='rgba(63,100,70,.9)';ctx.lineWidth=1.5;ctx.stroke();
  ctx.textBaseline='middle';
  for(let i=0;i<list.length;i++){
    const cx=px+pad+cellW*i+cellW/2;
    ctx.textAlign='center';ctx.font=(14*s)+'px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';ctx.fillStyle='#e9f3e2';ctx.fillText(list[i][1],cx-cellW*.2,py+ph/2);
    ctx.textAlign='left';ctx.font='800 '+(12.5*s)+'px Rubik,sans-serif';ctx.fillStyle='#e9f3e2';ctx.fillText(String(run.res[list[i][0]]||0),cx+1*s,py+ph/2+1);
  }
  ctx.textAlign='center';ctx.textBaseline='alphabetic';ctx.font='700 '+(9*s)+'px Rubik,sans-serif';
  const label=run.phase==='night'?('🌙 НОЧЬ '+run.wave+' · '+Math.ceil(Math.max(0,run.phaseT))+' с'):('☀ ДЕНЬ · ПОДГОТОВКА ('+Math.ceil(Math.max(0,run.phaseT))+' с)');
  const lw=ctx.measureText(label).width+20*s,ly=py+ph+5*s;
  ctx.fillStyle='rgba(9,16,10,.72)';rr(ctx,W/2-lw/2,ly,lw,20*s,8*s);ctx.fill();
  ctx.fillStyle=run.phase==='night'?'#ff9a6a':'#ffd23f';ctx.fillText(label,W/2,ly+14*s);
  ctx.textAlign='left';
}
if(typeof buildMode!=='undefined'&&buildMode.active&&typeof drawBuildPanel==='function')drawBuildPanel(s);
if(run&&isRaidRun()){
  const cw=Math.min(330*s,W*.72),cx=W/2,cy=14*s;
  ctx.fillStyle='rgba(9,16,10,.82)';rr(ctx,cx-cw/2,cy,cw,48*s,10*s);ctx.fill();ctx.strokeStyle='rgba(255,176,32,.8)';ctx.lineWidth=1.5;ctx.stroke();
  ctx.textAlign='center';ctx.font='800 '+(16*s)+'px "Russo One",Rubik,sans-serif';ctx.fillStyle=raidFloor&&raidFloor.final?'#8dff3a':'#ffb020';ctx.fillText('ЭТАЖ '+run.wave,cx,cy+20*s);
  ctx.font='700 '+(10*s)+'px Rubik,sans-serif';ctx.fillStyle=raidFloor&&raidFloor.cleared?'#8dff3a':'#9db498';
  ctx.fillText(raidFloor&&raidFloor.cleared?'ЛИФТ ОТКРЫТ':'Врагов: '+(enemies.length+run.toSpawn),cx,cy+36*s);
  ctx.font='800 '+(12*s)+'px "Russo One",Rubik,sans-serif';ctx.fillStyle='#3fd6ff';ctx.fillText('ВРЕМЯ '+fmtTime(run.time,true),cx,cy+65*s);ctx.textAlign='left';
}
if(run){const rx=W-16;let ry=76;ctx.textAlign='right';
const pw=Math.min(210*s,W*.46),ph=112*s+18;
ctx.fillStyle='rgba(9,16,10,.74)';rr(ctx,W-8-pw,60,pw,ph,10*s);ctx.fill();ctx.strokeStyle='rgba(63,100,70,.9)';ctx.lineWidth=1.5;ctx.stroke();
ctx.font=(19*s)+'px "Russo One",Rubik,sans-serif';ctx.fillStyle=isBossWave(run.wave)?'#ff5d40':'#ffb020';ctx.fillText((isRaidRun()?'ЭТАЖ ':(isBaseRun()?'НОЧЬ ':'ВОЛНА '))+run.wave,rx,ry);ry+=17*s;
ctx.font='700 '+(11*s)+'px Rubik,sans-serif';
if(isBaseRun()){
  if(run.phase==='night'){ctx.fillStyle='#ff5d40';ctx.fillText('врагов ночи: '+(enemies.filter(e=>!e.dead&&!e.demo).length+run.toSpawn)+' · '+Math.ceil(Math.max(0,run.phaseT))+'с',rx,ry);}
  else{ctx.fillStyle='#ffd23f';ctx.fillText('до ночи: '+Math.ceil(Math.max(0,run.phaseT))+'с',rx,ry);}
}
else if(run.phase==='inter'){ctx.fillStyle='#3fd6ff';ctx.fillText('следующая через '+Math.ceil(run.phaseT)+'с',rx,ry);}
else{ctx.fillStyle='#9db498';ctx.fillText((isRaidRun()?'Врагов на этаже: ':'осталось: ')+(enemies.filter(e=>!e.demo).length+run.toSpawn),rx,ry);}
ry+=22*s;ctx.font='800 '+(16*s)+'px Rubik,sans-serif';ctx.fillStyle='#8dff3a';ctx.fillText(String(run.score),rx,ry);
ctx.font='700 '+(9.5*s)+'px Rubik,sans-serif';ctx.fillStyle='#6c8167';ctx.fillText('СЧЁТ',rx,ry+11*s);ry+=28*s;
ctx.font='700 '+(12*s)+'px Rubik,sans-serif';ctx.fillStyle='#e9f3e2';ctx.fillText('УБИТО '+run.kills,rx,ry);ry+=17*s;
ctx.fillStyle='#9db498';ctx.fillText(fmtTime(run.time),rx,ry);ry+=17*s;
const di=dayInfo();ctx.fillStyle=di[1];ctx.font='700 '+(10.5*s)+'px Rubik,sans-serif';ctx.fillText(di[0],rx,ry);ctx.textAlign='left';
if(run.boss&&!run.boss.dead){const b=run.boss,bwid=Math.min(420,W*(isLand&&W<850?.38:W<720?.86:.5)),bxp=(W-bwid)/2,byp=(!isLand&&W<720)?102:(isRaidRun()?88:18);
ctx.fillStyle='rgba(9,16,10,.82)';rr(ctx,bxp-8,byp-4,bwid+16,34*s,10*s);ctx.fill();ctx.strokeStyle=b.col;ctx.lineWidth=1.5;ctx.stroke();
ctx.font=(13*s)+'px "Russo One",Rubik,sans-serif';ctx.fillStyle=b.col;ctx.fillText(b.name,bxp,byp+12*s);
ctx.textAlign='right';ctx.font='700 '+(10*s)+'px Rubik,sans-serif';ctx.fillStyle='#9db498';ctx.fillText(b.phase===2?'ЯРОСТЬ':'ФАЗА 1',bxp+bwid,byp+12*s);ctx.textAlign='left';
const hp=clamp(b.hp/b.maxhp,0,1);ctx.fillStyle='rgba(6,12,7,.9)';rr(ctx,bxp,byp+17*s,bwid,9*s,4*s);ctx.fill();
const g=ctx.createLinearGradient(bxp,0,bxp+bwid,0);g.addColorStop(0,b.col);g.addColorStop(1,'#ffb020');
ctx.fillStyle=g;rr(ctx,bxp,byp+17*s,Math.max(3,bwid*hp),9*s,4*s);ctx.fill();}}
if(run){const r=rRad,rx=mobRadar?14+r:24+r,ry=mobRadar?14+70*s+10+r:H-24-r;
ctx.fillStyle='rgba(9,16,10,.76)';ctx.beginPath();ctx.arc(rx,ry,r,0,TAU);ctx.fill();ctx.strokeStyle='rgba(63,100,70,.9)';ctx.lineWidth=1.5;ctx.stroke();
ctx.strokeStyle='rgba(63,100,70,.4)';ctx.beginPath();ctx.arc(rx,ry,r*.55,0,TAU);ctx.stroke();
const sw=wTime*1.4;ctx.strokeStyle='rgba(141,255,58,.35)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(rx,ry);ctx.lineTo(rx+Math.cos(sw)*r,ry+Math.sin(sw)*r);ctx.stroke();
if(run&&isRaidRun()&&raidFloor){
  ctx.save();ctx.beginPath();ctx.arc(rx,ry,r-1,0,TAU);ctx.clip();
  const rs=r/950,th=RAID_THEMES[raidFloor.theme]||RAID_THEMES.office;
  ctx.fillStyle=th.top;ctx.globalAlpha=.7;
  for(const w of raidFloor.walls)ctx.fillRect(rx+(w.x-player.x)*rs,ry+(w.y-player.y)*rs,Math.max(1,w.w*rs),Math.max(1,w.h*rs));
  ctx.globalAlpha=1;
  const L=raidFloor.lift;
  if(L.open){ctx.fillStyle='#8dff3a';ctx.beginPath();ctx.arc(rx+(L.x-player.x)*rs,ry+(L.y-player.y)*rs,3.4,0,TAU);ctx.fill();
    ctx.globalAlpha=.4+.4*Math.sin(wTime*5);ctx.beginPath();ctx.arc(rx+(L.x-player.x)*rs,ry+(L.y-player.y)*rs,7,0,TAU);ctx.fill();ctx.globalAlpha=1;}
  const h=raidFloor.hostage;
  if(h&&!h.rescued){ctx.globalAlpha=.45+.55*Math.sin(wTime*7);ctx.fillStyle='#3fd6ff';
    ctx.beginPath();ctx.arc(rx+(h.x-player.x)*rs,ry+(h.y-player.y)*rs,3,0,TAU);ctx.fill();ctx.globalAlpha=1;}
  const t=raidFloor.easterTerminal;
  if(t&&!t.used){ctx.fillStyle='#5ce1e6';ctx.fillRect(rx+(t.x-player.x)*rs-1.5,ry+(t.y-player.y)*rs-1.5,3,3);}
  ctx.restore();
}
for(const e of enemies){const dx=(e.x-player.x)/950*r,dy=(e.y-player.y)/950*r;if(dx*dx+dy*dy>r*r)continue;
ctx.fillStyle=e.isBoss?e.col:e.elite?'#ffd23f':e.type==='brute'?'#ff5d5d':e.type==='spitter'?'#b06bff':'#ff8a70';
ctx.beginPath();ctx.arc(rx+dx,ry+dy,e.isBoss?4.5:e.type==='brute'?3:2,0,TAU);ctx.fill();}
if(typeof NET!=='undefined'&&NET.active&&NET.remotePlayers)for(const rp of NET.remotePlayers.values()){
if(rp.dead)continue;const dx=(rp.x-player.x)/950*r,dy=(rp.y-player.y)/950*r;if(dx*dx+dy*dy>r*r)continue;
ctx.fillStyle=rp.downed?'#ff4757':'#3fd6ff';ctx.beginPath();ctx.arc(rx+dx,ry+dy,2.2,0,TAU);ctx.fill();}
for(const k of pickups){const dx=(k.x-player.x)/950*r,dy=(k.y-player.y)/950*r;if(dx*dx+dy*dy>r*r)continue;
ctx.fillStyle=k.kind==='medkit'?'#46e08a':'#ffb020';ctx.beginPath();ctx.arc(rx+dx,ry+dy,1.8,0,TAU);ctx.fill();}
ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(rx,ry,2.2,0,TAU);ctx.fill();
if(typeof runTut!=='undefined'&&runTut&&typeof mode!=='undefined'&&mode==='play'){
const tutStick=(cx,cy,label)=>{const pu=.5+.5*Math.sin(wTime*4);
ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.7+.3*pu;ctx.strokeStyle='#8dff3a';ctx.lineWidth=3+2*pu;ctx.shadowColor='#8dff3a';ctx.shadowBlur=18;
ctx.beginPath();ctx.arc(cx,cy,42+5*pu,0,TAU);ctx.stroke();ctx.globalAlpha=.45+.2*pu;ctx.lineWidth=2;ctx.beginPath();ctx.arc(cx,cy,23,0,TAU);ctx.stroke();ctx.restore();
ctx.fillStyle='#8dff3a';ctx.font='800 '+(11*s)+'px Rubik,sans-serif';ctx.textAlign='center';ctx.fillText(label,cx,cy+64*s);ctx.textAlign='left';};
if(runTut.step===0&&runTut.touch){ctx.fillStyle='rgba(3, 7, 4, 0.65)';ctx.fillRect(W*.45,0,W*.55,H);tutStick(W*.16,H*.66,'ЛЕВЫЙ СТИК');}
else if(runTut.step===1&&runTut.touch){ctx.fillStyle='rgba(3, 7, 4, 0.65)';ctx.fillRect(0,0,W*.45,H);tutStick(W*.84,H*.66,'ПРАВЫЙ СТИК');}
else if(runTut.step===4&&runTut.radarFocus){const pu=.5+.5*Math.sin(wTime*6),hole=r+14;
ctx.save();ctx.fillStyle='rgba(3, 7, 4, 0.72)';ctx.beginPath();ctx.rect(0,0,W,H);ctx.moveTo(rx+hole,ry);ctx.arc(rx,ry,hole,0,TAU);ctx.fill('evenodd');ctx.restore();
ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.55+.35*pu;ctx.strokeStyle='#8dff3a';ctx.lineWidth=4+2*pu;ctx.shadowColor='#8dff3a';ctx.shadowBlur=22;ctx.beginPath();ctx.arc(rx,ry,hole+3*pu,0,TAU);ctx.stroke();ctx.restore();
ctx.textAlign='left';ctx.font='800 '+(11*s)+'px Rubik,sans-serif';ctx.fillStyle='#8dff3a';ctx.fillText('РАДАР',rx+r+13,ry-r-8*s);}}}
if(typeof houndSlotBlocked==='function'){
const bar=$('weaponbar'),e=player&&player.latchedBy,latched=!!e;
const state=(latched?'1':'0')+'|'+(latched&&e.latchPart||'');
const first=bar&&bar.children[0];
if(bar!==lastHoundLockBar||first!==lastHoundLockFirst){lastHoundLockBar=bar;lastHoundLockFirst=first;lastHoundLockState=null;}
if(state!==lastHoundLockState){
lastHoundLockState=state;
if(bar)for(let i=0;i<bar.children.length;i++){
const el=bar.children[i],locked=latched&&houndSlotBlocked(i);
let mark=el.querySelector('.hound-lock');
if(locked){
if(!mark){mark=document.createElement('div');mark.className='hound-lock';mark.style.cssText='position:absolute;inset:0;z-index:6;display:flex;align-items:center;justify-content:center;pointer-events:none;background:rgba(70,6,10,.5)';mark.innerHTML='<svg width="34" height="34" viewBox="0 0 32 32" style="filter:drop-shadow(0 0 5px #ff3b30)"><path d="M9 14v-3a7 7 0 0 1 14 0v3" fill="none" stroke="#ff3b30" stroke-width="3"/><rect x="6" y="14" width="20" height="14" rx="3" fill="rgba(22,0,0,.85)" stroke="#ff3b30" stroke-width="3"/><path d="M4 4L28 28" stroke="#ff3b30" stroke-width="4" stroke-linecap="round"/></svg>';el.appendChild(mark);}
mark.style.display='flex';}
else if(mark)mark.style.display='none';}}}

if(banner){const k=clamp(banner.t/Math.max(.0001,banner.dur),0,1),a=k<.12?k/.12:k>.82?(1-k)/.18:1,y=H*.22-(k<.12?(1-k/.12)*24:0);
ctx.globalAlpha=a;ctx.textAlign='center';ctx.font=(34*s)+'px "Russo One",Rubik,sans-serif';
ctx.strokeStyle='rgba(6,12,7,.85)';ctx.lineWidth=6;ctx.strokeText(banner.title,W/2,y);ctx.fillStyle=banner.col;ctx.fillText(banner.title,W/2,y);
if(banner.sub){ctx.font='700 '+(13*s)+'px Rubik,sans-serif';ctx.strokeStyle='rgba(6,12,7,.85)';ctx.lineWidth=4;ctx.strokeText(banner.sub,W/2,y+24*s);ctx.fillStyle='#e9f3e2';ctx.fillText(banner.sub,W/2,y+24*s);}
ctx.globalAlpha=1;ctx.textAlign='left';}
if(mode==='play'){
if(run&&run.chain>=2){const mult=1+.25*Math.min(run.chain-1,8),cx=isTouch?W/2:mouse.x,cy=isTouch?H/2:mouse.y;
ctx.textAlign='center';ctx.font='800 '+(14*s)+'px Rubik,sans-serif';ctx.fillStyle='#ffb020';ctx.fillText('×'+mult.toFixed(2),cx,cy+34*s);
ctx.fillStyle='rgba(255,176,32,.35)';ctx.fillRect(cx-16,cy+40*s,32,3);ctx.fillStyle='#ffb020';ctx.fillRect(cx-16,cy+40*s,32*(run.comboT/2.3),3);ctx.textAlign='left';}
if(!isTouch){const mx=mouse.x,my=mouse.y,gap=6+effSpread()*220;
ctx.strokeStyle='#8dff3a';ctx.lineWidth=1.6;ctx.beginPath();ctx.arc(mx,my,1.6,0,TAU);ctx.stroke();
for(const d of[[1,0],[-1,0],[0,1],[0,-1]]){ctx.beginPath();ctx.moveTo(mx+d[0]*gap,my+d[1]*gap);ctx.lineTo(mx+d[0]*(gap+7),my+d[1]*(gap+7));ctx.stroke();}
ctx.globalAlpha=.25;ctx.beginPath();ctx.arc(mx,my,gap+10,0,TAU);ctx.stroke();ctx.globalAlpha=1;
const sw=ws[curW],w=loadoutW()[curW];
if(sw.rel>0&&w.kind!=='beam'){const pr=1-sw.rel/(w.rel*st.rel);ctx.strokeStyle='#ffb020';ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(mx,my,gap+10,-Math.PI/2,-Math.PI/2+pr*TAU);ctx.stroke();}
const ht=Math.max(hitT,killT);
if(ht>0){ctx.strokeStyle=killT>0?'#ff5040':'#fff';ctx.globalAlpha=ht/.2;ctx.lineWidth=2.5;
for(const d of[[1,1],[-1,1],[1,-1],[-1,-1]]){ctx.beginPath();ctx.moveTo(mx+d[0]*5,my+d[1]*5);ctx.lineTo(mx+d[0]*11,my+d[1]*11);ctx.stroke();}ctx.globalAlpha=1;}}
else{const sp=w2s(player.x,player.y);ctx.strokeStyle='rgba(141,255,58,.5)';ctx.lineWidth=2;
ctx.beginPath();ctx.moveTo(sp.x+Math.cos(player.dir)*24,sp.y+Math.sin(player.dir)*24);ctx.lineTo(sp.x+Math.cos(player.dir)*44,sp.y+Math.sin(player.dir)*44);ctx.stroke();
for(const s2 of[mStick,aStick]){if(!s2)continue;ctx.fillStyle='rgba(141,255,58,.1)';ctx.strokeStyle='rgba(141,255,58,.35)';ctx.lineWidth=2;
ctx.beginPath();ctx.arc(s2.ox,s2.oy,48,0,TAU);ctx.fill();ctx.stroke();
ctx.fillStyle='rgba(141,255,58,.4)';ctx.beginPath();ctx.arc(s2.ox+s2.dx*44,s2.oy+s2.dy*44,22,0,TAU);ctx.fill();}}}
const low=player.hp/player.maxhp<.3&&mode==='play'?.1+.06*Math.sin(wTime*6):0,va=Math.max(hurtFx*.45,low);
if(va>0){const g=ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*.3,W/2,H/2,Math.max(W,H)*.7);
g.addColorStop(0,'rgba(255,40,40,0)');g.addColorStop(1,'rgba(255,30,30,'+va+')');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);}
if(isAdmin()){const label='ADMIN'+(adminState.god?' · GOD':'')+(adminState.freezeEnemies?' · FREEZE':'');
ctx.font='800 '+(10*s)+'px Rubik,sans-serif';const tw=ctx.measureText(label).width;
ctx.fillStyle='rgba(9,16,10,.74)';rr(ctx,W-tw-34,14,tw+20,24*s,8*s);ctx.fill();
ctx.fillStyle='#ffd23f';ctx.textAlign='right';ctx.fillText(label,W-24,30*s);ctx.textAlign='left';}
if(typeof NET!=='undefined'&&NET.active){
  const pm=Math.max(0,Math.round(NET.pingMs||0));
  const pc=pm<80?'#46e08a':pm<180?'#ffb020':'#ff4757';
  const label='NET · '+pm+' мс';
  ctx.font='800 '+(10*s)+'px Rubik,sans-serif';
  const tw=ctx.measureText(label).width,px=14+hw+10;
  ctx.fillStyle='rgba(9,16,10,.78)';rr(ctx,px,14,tw+20*s,22*s,8*s);ctx.fill();
  ctx.strokeStyle=pc;ctx.lineWidth=1;ctx.stroke();
  ctx.fillStyle=pc;ctx.fillText(label,px+10,29*s);
}
drawAllyPointers();
drawPingPointers();
if(mode==='dying'){ctx.fillStyle='rgba(60,5,8,'+clamp(deathT/1.35,0,1)*.5+')';ctx.fillRect(0,0,W,H);}}
function drawAllyPointers(){
  if(typeof NET==='undefined'||!NET.active||!NET.remotePlayers||!player)return;
  const s=uiS,pad=32;
  for(const rp of NET.remotePlayers.values()){
    if(rp.dead||rp.hp<=0)continue;
    const sc=w2s(rp.x,rp.y);
    if(sc.x>=pad&&sc.x<=W-pad&&sc.y>=pad&&sc.y<=H-pad)continue;
    const cx=clamp(sc.x,pad,W-pad),cy=clamp(sc.y,pad,H-pad);
    const ang=Math.atan2(sc.y-cy,sc.x-cx);
    const sk=SMAP[rp.skin]||SKINS[0];
    const col=rp.downed?'#ff4757':((sk&&sk.glow)||'#3fd6ff');
    ctx.save();ctx.translate(cx,cy);ctx.rotate(ang);
    ctx.globalAlpha=rp.downed?(.55+.45*Math.sin(wTime*8)):.95;
    ctx.fillStyle=col;ctx.strokeStyle='rgba(6,12,7,.85)';ctx.lineWidth=1.5;
    ctx.beginPath();ctx.moveTo(11,0);ctx.lineTo(-7,-7);ctx.lineTo(-3,0);ctx.lineTo(-7,7);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.restore();
    const d=Math.hypot(rp.x-player.x,rp.y-player.y);
    const label=String(rp.name||'Игрок').slice(0,20)+' '+Math.round(d/35)+'м';
    const tx=cx-Math.cos(ang)*22,ty=cy-Math.sin(ang)*22;
    ctx.save();ctx.globalAlpha=rp.downed?(.55+.45*Math.sin(wTime*8)):1;
    ctx.font='700 '+(9*s)+'px Rubik,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.strokeStyle='rgba(6,12,7,.9)';ctx.lineWidth=3;ctx.strokeText(label,tx,ty);
    ctx.fillStyle=col;ctx.fillText(label,tx,ty);
    ctx.textBaseline='alphabetic';ctx.textAlign='left';ctx.restore();
  }
}
function drawPingPointers(){
  if(typeof pings==='undefined'||!Array.isArray(pings)||!pings.length)return;
  if(!player)return;
  const s=uiS,pad=32;
  for(const pg of pings){
    const sc=w2s(pg.x,pg.y);
    if(sc.x>=pad&&sc.x<=W-pad&&sc.y>=pad&&sc.y<=H-pad)continue;
    const cx=clamp(sc.x,pad,W-pad),cy=clamp(sc.y,pad,H-pad);
    const ang=Math.atan2(sc.y-cy,sc.x-cx),col=pg.col||'#ffd23f';
    ctx.save();ctx.translate(cx,cy);ctx.rotate(ang);ctx.globalAlpha=.9;
    ctx.fillStyle=col;ctx.strokeStyle='rgba(6,12,7,.85)';ctx.lineWidth=1.5;
    ctx.beginPath();ctx.moveTo(10,0);ctx.lineTo(-6,-6);ctx.lineTo(-2,0);ctx.lineTo(-6,6);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.restore();
    const label=String(pg.name||'Метка').slice(0,16)+' 📍';
    const tx=cx-Math.cos(ang)*22,ty=cy-Math.sin(ang)*22;
    ctx.save();ctx.font='700 '+(9*s)+'px Rubik,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.strokeStyle='rgba(6,12,7,.9)';ctx.lineWidth=3;ctx.strokeText(label,tx,ty);
    ctx.fillStyle=col;ctx.fillText(label,tx,ty);
    ctx.textBaseline='alphabetic';ctx.textAlign='left';ctx.restore();
  }
}

// SEC: отдельный скретч-канвас на каждый вызов — без общего _scratch и реентрантных гонок
function gunIcon(cnv,w,scale){scale=scale||2.1;const c=cnv.getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,cnv.width,cnv.height);
const scratch=document.createElement('canvas'),sc=scratch.getContext('2d',{willReadFrequently:true});
const pad=30,sw=Math.ceil(cnv.width/scale)+pad*2,sh=Math.ceil(cnv.height/scale)+pad*2;
if(scratch.width!==sw||scratch.height!==sh){scratch.width=sw;scratch.height=sh;}
sc.setTransform(1,0,0,1,0,0);sc.clearRect(0,0,sw,sh);sc.save();sc.translate(sw/2,sh/2);drawGun(sc,w,0);sc.restore();
const data=sc.getImageData(0,0,sw,sh).data;let minX=sw,minY=sh,maxX=-1,maxY=-1;
for(let y=0;y<sh;y++)for(let x=0;x<sw;x++)if(data[(y*sw+x)*4+3]>12){if(x<minX)minX=x;if(y<minY)minY=y;if(x>maxX)maxX=x;if(y>maxY)maxY=y;}
if(maxX<0){minX=0;minY=0;maxX=1;maxY=1;}
const bw=maxX-minX+1,bh=maxY-minY+1,fit=Math.min(scale,(cnv.width-6)/bw,(cnv.height-6)/bh);
c.save();c.translate(cnv.width/2,cnv.height/2);c.scale(fit,fit);c.drawImage(scratch,minX,minY,bw,bh,-bw/2,-bh/2,bw,bh);c.restore();}
function skinPrev(cnv,sk){const c=cnv.getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,cnv.width,cnv.height);
c.save();c.translate(cnv.width/2,cnv.height*.68);c.scale(2.1,2.1);drawDude(c,sk,.7,-.35,{w:WMAP[S.loadout[0]]||WEAPONS[0],rel:0,muz:0,water:false,flash:0});c.restore();}
function skinAvatar(cnv,sk){
  const c=cnv.getContext('2d'),w=cnv.width||34,h=cnv.height||34;
  c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,w,h);
  c.save();c.translate(w/2,h*1.06);c.scale(1.1,1.1);
  drawDude(c,sk||SKINS[0],.7,-.35,{w:null,rel:0,muz:0,water:false,flash:0});
  c.restore();
}
function bestiaryPortrait(cnv,kind,id,arm){const c=cnv.getContext('2d'),w=cnv.width||68,h=cnv.height||68;
  c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,w,h);
  // SEC: отдельный скретч-канвас на вызов; глобальный ctx не мутируем (передаём контекст параметром), player восстанавливаем в finally
  const scratch=document.createElement('canvas'),sc=scratch.getContext('2d',{willReadFrequently:true});
  const sw=280,sh=280;
  if(scratch.width!==sw||scratch.height!==sh){scratch.width=sw;scratch.height=sh;}
  sc.setTransform(1,0,0,1,0,0);sc.clearRect(0,0,sw,sh);
  let e;
  if(kind==='boss'){const b=BOSSES.find(x=>x.id===id)||BOSSES[0];
    e={type:'boss',boss:b.id,name:b.name,col:b.col,skin:b.skin,shirt:b.shirt,x:sw/2,y:sh*.58,r:b.r,hp:b.hp,maxhp:b.hp,spd:b.spd,step:.9,ph:1.2,flash:0,freeze:0,burn:0,wind:0,chg:0,spawnT:0,inWater:false,ovenTimer:0};}
  else{const t=ET[id]||ET.walker;
    e={type:id,x:sw/2,y:sh*.66,r:t.r,hp:t.hp,maxhp:t.hp,spd:t.spd,dmg:t.dmg,score:t.score,step:1.1,ph:1.4,arm:arm||null,wind:0,chg:0,lunge:0,flash:0,freeze:0,burn:0,spawnT:0,latched:false,inWater:false,elite:false,hpShow:0,ovenTimer:0};}
  const oldPlayer=player;
  try{player={x:e.x+60,y:e.y-20,dir:0};if(kind==='boss')drawBoss(e,sc);else drawEnemy(e,sc);}
  finally{player=oldPlayer;}
  const data=sc.getImageData(0,0,sw,sh).data;let minX=sw,minY=sh,maxX=-1,maxY=-1;
  for(let y=0;y<sh;y++)for(let x=0;x<sw;x++)if(data[(y*sw+x)*4+3]>12){if(x<minX)minX=x;if(y<minY)minY=y;if(x>maxX)maxX=x;if(y>maxY)maxY=y;}
  if(maxX<0){minX=0;minY=0;maxX=1;maxY=1;}
  const bw=maxX-minX+1,bh=maxY-minY+1,fit=Math.min((w-8)/bw,(h-8)/bh,2.2);
  c.save();c.translate(w/2,h/2);c.scale(fit,fit);c.drawImage(scratch,minX,minY,bw,bh,-bw/2,-bh/2,bw,bh);c.restore();
}

// SEC: none.
// SEC-SERVER: render.js не обращается к серверу. Клиентские данные (leaderboard/friends) обязаны быть
// SEC-SERVER: экранированы на клиенте (см. main.js esc) и валидированы на сервере (см. state.js SEC-SERVER).
