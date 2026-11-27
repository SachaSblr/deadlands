"use strict";

const cv=$('cv'),ctx=cv.getContext('2d'),lcv=document.createElement('canvas'),lx=lcv.getContext('2d');

function shade(hex,f){const h=hex.replace('#','');return 'rgb('+clamp(Math.round(parseInt(h.substr(0,2),16)*f),0,255)+','+clamp(Math.round(parseInt(h.substr(2,2),16)*f),0,255)+','+clamp(Math.round(parseInt(h.substr(4,2),16)*f),0,255)+')';}
function drawMelee(c,w,rel,sw){const g=w.g||{},L=g.len||22;
c.save();if(rel)c.rotate(rel*.5);if(sw){const k=easeOut(clamp(sw,0,1));c.rotate(-1.05+k*2.1);}
c.fillStyle=g.dark||'#3a2a18';rr(c,-L*.34,-2,L*.42,4,1.4);c.fill();
if(g.style==='bat'){c.fillStyle=g.col;rr(c,L*.04,-g.w/2,L*.9,g.w,2.2);c.fill();
c.fillStyle=shade(g.col,1.25);c.fillRect(L*.08,-g.w/2+.5,L*.8,1.1);
c.fillStyle=g.glow||'#ffd23f';for(let i=0;i<3;i++){c.beginPath();c.arc(L*(.3+i*.22),i%2?1.1:-1.1,.8,0,TAU);c.fill();}}
else if(g.style==='machete'){c.fillStyle=g.col;c.beginPath();c.moveTo(L*.05,-2.2);c.lineTo(L*.86,-3.6);c.quadraticCurveTo(L*1.08,-1,L*.94,3.4);c.lineTo(L*.05,2.2);c.closePath();c.fill();
c.strokeStyle=shade(g.col,1.5);c.lineWidth=.8;c.beginPath();c.moveTo(L*.1,-1.4);c.lineTo(L*.86,-2.8);c.stroke();
c.fillStyle=g.dark;c.fillRect(-L*.08,-4,L*.16,8);}
else if(g.style==='pick'){c.strokeStyle=g.dark;c.lineWidth=3;c.beginPath();c.moveTo(-L*.3,0);c.lineTo(L*.5,0);c.stroke();
c.strokeStyle=g.col;c.lineWidth=3.4;c.beginPath();c.moveTo(L*.16,0);c.quadraticCurveTo(L*.56,-11,L*.98,-8);c.moveTo(L*.16,0);c.quadraticCurveTo(L*.56,11,L*.98,8);c.stroke();
c.fillStyle=g.glow||'#ffb020';c.fillRect(L*.1,-2,L*.12,4);}
else if(g.style==='axe'){c.fillStyle=g.col;c.beginPath();c.moveTo(L*.42,-5);c.quadraticCurveTo(L*.88,-9,L*1.02,0);c.quadraticCurveTo(L*.88,9,L*.42,5);c.closePath();c.fill();
c.strokeStyle=shade(g.col,1.4);c.lineWidth=1;c.stroke();c.fillStyle=g.dark;c.fillRect(L*.36,-5.5,L*.16,11);}
else if(g.style==='sword'){c.fillStyle=g.dark;c.fillRect(-L*.08,-4.6,L*.16,9.2);c.fillStyle=g.glow||'#3fd6ff';c.fillRect(L*.02,-1.2,L*.1,2.4);
c.fillStyle=g.col;c.beginPath();c.moveTo(L*.06,-2.4);c.lineTo(L*.96,-1.3);c.lineTo(L*1.08,0);c.lineTo(L*.96,1.3);c.lineTo(L*.06,2.4);c.closePath();c.fill();
c.strokeStyle=shade(g.col,1.4);c.lineWidth=.7;c.beginPath();c.moveTo(L*.1,0);c.lineTo(L*1.02,0);c.stroke();}
else if(g.style==='hammer'){c.fillStyle=g.col;rr(c,L*.3,-g.bw/2,L*.62,g.bw,2.5);c.fill();
c.fillStyle=shade(g.col,1.25);c.fillRect(L*.34,-g.bw/2+.6,L*.54,1.3);
c.fillStyle=g.dark;rr(c,L*.24,-g.bw/2-1,L*.16,g.bw+2,1);c.fill();}
else if(g.style==='chainsaw'){c.fillStyle=g.dark;rr(c,L*.02,-g.w/2-1,L*.32,g.w+2,2);c.fill();
c.fillStyle=g.col;rr(c,L*.3,-4.4,L*.4,8.8,3);c.fill();c.fillStyle=shade(g.col,1.25);c.fillRect(L*.34,-3.2,L*.3,1.4);
c.fillStyle='#8c9498';rr(c,L*.68,-3.2,L*.52,6.4,1.6);c.fill();c.strokeStyle=g.glow||'#ffb020';c.lineWidth=1;c.beginPath();
for(let i=0;i<7;i++){const x=L*(.7+i*.075);c.moveTo(x,-3.2);c.lineTo(x+2,-5);c.moveTo(x,3.2);c.lineTo(x+2,5);}c.stroke();}
else if(g.style==='shield'){const B=g.bw||11;c.fillStyle=g.col;c.beginPath();c.moveTo(L*.08,-B);c.lineTo(L*.7,-B*1.12);c.lineTo(L*1.02,0);c.lineTo(L*.7,B*1.12);c.lineTo(L*.08,B);c.closePath();c.fill();
c.strokeStyle=g.glow||'#3fd6ff';c.lineWidth=2;c.stroke();c.fillStyle=shade(g.col,1.3);rr(c,L*.2,-B*.62,L*.16,B*1.24,2);c.fill();
c.fillStyle=g.dark;c.beginPath();c.arc(L*.52,0,B*.28,0,TAU);c.fill();c.strokeStyle=g.glow||'#3fd6ff';c.lineWidth=1.2;c.stroke();}
else{c.fillStyle=g.col;rr(c,0,-g.w/2,L,g.w,2);c.fill();}
c.restore();}
function drawNadeIcon(c,w){const g=w.g||{},st=g.style||'frag',col=g.col||'#8dff3a';
c.save();
if(st==='molotov'){c.fillStyle='#6b8e23';rr(c,-2,-7,8,13,2);c.fill();c.fillStyle=col;rr(c,-1,-2,6,7,1.5);c.fill();c.fillStyle='#7a4a22';c.fillRect(-1,-10,6,4);}
else if(st==='cryo'){c.fillStyle=col;c.beginPath();c.moveTo(4,-8);c.lineTo(10,-1);c.lineTo(4,8);c.lineTo(-2,-1);c.closePath();c.fill();
c.strokeStyle='#ffffff';c.lineWidth=.9;c.stroke();}
else if(st==='acid'){c.fillStyle='#3d5a1a';rr(c,-2,-7,9,14,3);c.fill();c.fillStyle=col;c.beginPath();c.arc(3,-1,3.2,0,TAU);c.fill();c.fillStyle='#dfffb0';c.beginPath();c.arc(2,-2,1,0,TAU);c.fill();}
else if(st==='mine'){c.fillStyle='#3a3f28';c.beginPath();c.ellipse(4,0,9,5,0,0,TAU);c.fill();c.strokeStyle=col;c.lineWidth=1.4;c.stroke();
c.fillStyle='#ff5040';c.beginPath();c.arc(4,0,1.8,0,TAU);c.fill();}
else if(st==='cluster'){c.fillStyle='#1e8449';rr(c,-2,-7,8,13,2);c.fill();
for(const p of[[0,-3,2.4],[5,-4,2.2],[2,2,2.6],[6,1,2]]){c.fillStyle=col;c.beginPath();c.arc(p[0],p[1],p[2],0,TAU);c.fill();c.strokeStyle=shade(col,.6);c.lineWidth=.8;c.stroke();}}
else if(st==='decoy'){c.globalAlpha=.65;c.fillStyle='#3fd6ff';c.beginPath();c.ellipse(3,-2,4.2,6,0,0,TAU);c.fill();c.strokeStyle='#dffaff';c.lineWidth=1;c.stroke();
c.beginPath();c.arc(3,-8,2.4,0,TAU);c.fill();c.globalAlpha=1;}
else if(st==='nuke'){c.fillStyle='#2b3236';rr(c,-2,-8,10,15,2);c.fill();c.fillStyle=Math.sin(wTime*10)>0?'#ff5040':'#ffd23f';c.beginPath();c.arc(3,-2,3,0,TAU);c.fill();
c.strokeStyle=col;c.lineWidth=1;c.beginPath();c.arc(3,-2,5.4,0,TAU);c.stroke();}
else{c.fillStyle='#1e8449';c.beginPath();c.arc(4,0,5,0,TAU);c.fill();c.strokeStyle='#145a32';c.lineWidth=1.2;c.stroke();c.fillStyle='#0e3d22';c.fillRect(2.5,-7,3,3);}
c.restore();}
function drawGun(c,w,rel,sw){if(w.kind==='melee'){drawMelee(c,w,rel,sw);return;}
if(w.kind==='nade'){drawNadeIcon(c,w);return;}const g=w.g||{},K=w.kind||g.style;
if(K==='saw'||K==='acidblob'||K==='harpoon'||K==='ricochet'||K==='boomerang'||K==='microwave'||K==='blackhole'||K==='nuke'){const L=g.len||20,col=g.col||'#8dff3a',dk=g.dark||'#22303f',gl=g.glow||col;
c.save();if(rel)c.rotate(rel*.55);
if(K==='saw'){c.fillStyle=dk;rr(c,-L*.5,-3.4,L*.82,6.8,2);c.fill();c.fillStyle=col;rr(c,-L*.3,-2.6,L*.5,5.2,1.6);c.fill();
c.save();c.translate(L*.62,0);c.rotate(wTime*9);c.fillStyle='#b8c2cc';c.beginPath();for(let i=0;i<12;i++){const a=i*TAU/12,r=i%2?L*.5:L*.68;i?c.lineTo(Math.cos(a)*r,Math.sin(a)*r):c.moveTo(Math.cos(a)*r,Math.sin(a)*r);}c.closePath();c.fill();
c.fillStyle=dk;c.beginPath();c.arc(0,0,L*.16,0,TAU);c.fill();c.fillStyle=gl;c.beginPath();c.arc(0,0,L*.07,0,TAU);c.fill();c.restore();}
else if(K==='acidblob'){c.fillStyle=dk;rr(c,-L*.5,-3.4,L*.56,6.8,2);c.fill();c.fillStyle='#3d5a1a';c.beginPath();c.ellipse(-L*.16,0,L*.34,6,0,0,TAU);c.fill();c.strokeStyle=gl;c.lineWidth=1.2;c.stroke();
c.globalAlpha=.65+.3*Math.sin(wTime*6);c.fillStyle='#a8d84f';c.beginPath();c.arc(-L*.16,0,L*.2,0,TAU);c.fill();c.globalAlpha=1;
c.fillStyle=dk;rr(c,L*.18,-2.6,L*.5,5.2,1.4);c.fill();c.fillStyle=gl;rr(c,L*.6,-1.6,L*.16,3.2,1);c.fill();}
else if(K==='harpoon'){c.fillStyle=dk;rr(c,-L*.5,-3,L*.44,6,1.6);c.fill();c.fillStyle=col;c.beginPath();c.arc(-L*.28,0,4.6,0,TAU);c.fill();c.strokeStyle=gl;c.lineWidth=1.2;c.stroke();
c.strokeStyle='#cfd8dc';c.lineWidth=2;c.beginPath();c.moveTo(L*.1,0);c.lineTo(L*1.15,0);c.stroke();c.fillStyle='#eceff1';c.beginPath();c.moveTo(L*1.3,0);c.lineTo(L*1.08,-3);c.lineTo(L*1.08,3);c.closePath();c.fill();
c.strokeStyle=gl;c.lineWidth=.8;c.beginPath();c.moveTo(-L*.28,4.6);c.quadraticCurveTo(L*.2,9,L*.95,2);c.stroke();}
else if(K==='ricochet'){c.fillStyle=dk;rr(c,-L*.46,-3,L*.56,6,2);c.fill();c.fillStyle=col;rr(c,-L*.12,-2.6,L*.62,5.2,1.5);c.fill();c.fillStyle=shade(col,1.3);c.fillRect(L*.42,-2.1,L*.5,4.2);
c.fillStyle=dk;c.beginPath();c.arc(L*.04,0,4.2,0,TAU);c.fill();c.strokeStyle=gl;c.lineWidth=1.2;c.stroke();c.fillStyle='#eceff1';c.beginPath();c.arc(L*.04,0,1.6,0,TAU);c.fill();c.fillStyle=dk;rr(c,-L*.3,2.4,4.4,7,1.4);c.fill();}
else if(K==='boomerang'){c.fillStyle=dk;rr(c,-L*.5,-2.6,L*.55,5.2,1.5);c.fill();c.fillStyle=gl;c.fillRect(L*.05,-1,L*.22,2);
c.save();c.translate(L*.55,0);c.rotate(wTime*6);c.globalCompositeOperation='lighter';c.strokeStyle=gl;c.lineWidth=3;c.globalAlpha=.8;c.beginPath();c.arc(0,0,L*.42,-2.4,2.4);c.stroke();c.lineWidth=1.2;c.globalAlpha=1;c.beginPath();c.arc(0,0,L*.3,-2.1,2.1);c.stroke();c.fillStyle=col;c.globalAlpha=.6;c.beginPath();c.arc(0,0,L*.18,0,TAU);c.fill();c.globalAlpha=1;c.globalCompositeOperation='source-over';c.restore();}
else if(K==='microwave'){c.fillStyle=dk;rr(c,-L*.5,-4,L*.7,8,2);c.fill();c.fillStyle=col;rr(c,-L*.3,-3,L*.5,6,1.5);c.fill();c.strokeStyle=gl;c.lineWidth=1.4;
for(let i=0;i<4;i++){c.globalAlpha=.5+.4*Math.sin(wTime*4+i);c.beginPath();c.arc(L*.34+i*2.2,0,3+i*1.2,-1.1,1.1);c.stroke();}c.globalAlpha=1;c.fillStyle=gl;c.beginPath();c.arc(L*.12,0,1.8,0,TAU);c.fill();}
else if(K==='blackhole'){c.fillStyle=dk;rr(c,-L*.5,-4,L*.86,8,2.4);c.fill();c.fillStyle=col;rr(c,-L*.24,-2.8,L*.5,5.6,1.4);c.fill();
c.save();c.translate(L*.46,0);c.globalCompositeOperation='lighter';c.strokeStyle='#b06bff';c.lineWidth=1.4;for(let i=0;i<2;i++){c.globalAlpha=.7-i*.2;c.beginPath();c.ellipse(0,0,L*.3-i*2,3+i*1.6,wTime*2,0,TAU);c.stroke();}c.globalAlpha=1;c.globalCompositeOperation='source-over';c.fillStyle='#05030a';c.beginPath();c.arc(0,0,3.4,0,TAU);c.fill();c.restore();}
else{c.fillStyle=dk;rr(c,-L*.5,-4.2,L*.9,8.4,2);c.fill();c.fillStyle='#3a3f28';rr(c,L*.16,-3,L*.34,6,1);c.fill();c.fillStyle=Math.sin(wTime*10)>0?'#ff5040':'#ffd23f';c.beginPath();c.arc(L*.44,0,2.8,0,TAU);c.fill();c.strokeStyle=gl;c.lineWidth=1;c.beginPath();c.arc(L*.44,0,5.2,0,TAU);c.stroke();}
c.restore();return;}
if(!g.len){c.fillStyle='#1e8449';c.beginPath();c.arc(7,0,4,0,TAU);c.fill();c.strokeStyle='#0e3d22';c.lineWidth=1.2;c.stroke();c.fillStyle='#0e3d22';c.fillRect(5.5,-6,3,3);return;}
c.save();if(rel)c.rotate(rel*.55);const L=g.len;
if(g.stock){c.fillStyle=g.dark;rr(c,-L*.36,-2.6,L*.22,5.2,1.5);c.fill();}
c.fillStyle=g.col;rr(c,-L*.16,-g.w/2,L*.62,g.w,1.8);c.fill();
c.fillStyle=shade(g.col,1.35);c.fillRect(-L*.14,-g.w/2+.6,L*.55,1.1);
c.fillStyle=g.dark;c.fillRect(L*.42,-g.bw/2,L*.52,g.bw);
c.fillStyle=shade(g.dark,.7);c.fillRect(L*.9,-g.bw/2-.4,L*.06,g.bw+.8);
if(g.mag==='box'){c.save();c.translate(L*.1,g.w/2);c.rotate(.22);c.fillStyle=g.dark;rr(c,-2.2,0,4.4,g.magL||8,1);c.fill();c.restore();}
else if(g.mag==='drum'){c.fillStyle=g.dark;c.beginPath();c.arc(L*.1,g.w/2+3.4,5.2,0,TAU);c.fill();c.strokeStyle=shade(g.dark,1.5);c.lineWidth=1;c.stroke();}
else if(g.mag==='cell'){c.fillStyle=g.glow||'#8dff3a';c.globalAlpha=.85;rr(c,0,g.w/2-1,7.5,4.2,1.5);c.fill();c.globalAlpha=1;}
else if(g.mag==='tank'){c.fillStyle=g.dark;c.beginPath();c.arc(-L*.24,.5,5.4,0,TAU);c.fill();c.strokeStyle=g.glow||'#ffb020';c.lineWidth=1.3;c.stroke();}
if(g.scope){c.fillStyle='#0f1710';rr(c,0,-g.w/2-4.2,L*.26,3.4,1);c.fill();c.fillStyle=g.glow||'#8dff3a';c.fillRect(L*.2,-g.w/2-3.4,2,1.8);}
if(g.tip==='prongs'){c.strokeStyle=g.glow;c.lineWidth=1.7;c.beginPath();c.moveTo(L*.9,-3);c.lineTo(L*1.06,-4.4);c.moveTo(L*.9,3);c.lineTo(L*1.06,4.4);c.stroke();}
else if(g.tip==='coil'){c.strokeStyle=g.glow;c.lineWidth=1.3;for(let i=0;i<3;i++){c.beginPath();c.arc(L*(.56+i*.12),0,g.bw/2+2.2,0,TAU);c.stroke();}}
else if(g.tip==='wide'){c.fillStyle=g.dark;rr(c,L*.86,-g.bw/2-1.6,L*.14,g.bw+3.2,1);c.fill();}
else if(g.tip==='limbs'){c.strokeStyle=g.dark;c.lineWidth=2.4;c.beginPath();c.moveTo(L*.58,-9);c.quadraticCurveTo(L*.8,0,L*.58,9);c.stroke();
c.strokeStyle='#cfd8dc';c.lineWidth=.9;c.beginPath();c.moveTo(L*.58,-9);c.lineTo(L*.1,0);c.lineTo(L*.58,9);c.stroke();}
if(g.glow){c.globalCompositeOperation='lighter';c.globalAlpha=.45+.3*Math.sin(wTime*6);c.fillStyle=g.glow;c.beginPath();c.arc(L*.3,0,2.4,0,TAU);c.fill();c.globalAlpha=1;c.globalCompositeOperation='source-over';}
c.restore();}
function drawDude(c,sk,step,dir,o){const bob=Math.sin(step)*1.5,wy=o.water?3:0;
if(!o.water){c.fillStyle='rgba(12,26,12,.5)';c.beginPath();c.ellipse(0,13,11,5,0,0,TAU);c.fill();}
if(sk.cape){c.fillStyle=sk.cape;c.globalAlpha=.8;const fl=Math.sin(wTime*4+step)*3;
c.beginPath();c.moveTo(-6,-6+wy);c.quadraticCurveTo(-13-Math.cos(dir)*7,4+fl+wy,-8-Math.cos(dir)*9,15+wy);
c.lineTo(6-Math.cos(dir)*9,15+wy);c.quadraticCurveTo(11,4+wy,6,-6+wy);c.closePath();c.fill();c.globalAlpha=1;}
if(!o.water){const so=Math.sin(step)*3.4;c.fillStyle=shade(sk.body,.55);
c.fillRect(-5.5,6+bob,4.4,8+so);c.fillRect(1.1,6+bob,4.4,8-so);
c.fillStyle='#191f22';c.fillRect(-5.9,12+bob+so,5.2,3.4);c.fillRect(.7,12+bob-so,5.2,3.4);}
if(sk.pack){c.fillStyle=shade(sk.armor,.7);rr(c,-9,-4+bob+wy,5,10,2);c.fill();}
c.fillStyle=sk.body;c.beginPath();c.ellipse(0,bob+wy,8,9.5,0,0,TAU);c.fill();
c.strokeStyle=shade(sk.body,.5);c.lineWidth=1.4;c.stroke();
c.fillStyle=sk.armor;rr(c,-6,-5+bob+wy,12,10,3);c.fill();
c.fillStyle=sk.accent;c.globalAlpha=.85;c.fillRect(-6,-1+bob+wy,12,1.6);c.globalAlpha=1;
c.fillStyle=shade(sk.armor,1.2);c.beginPath();c.arc(-7.5,-3+bob+wy,3.2,0,TAU);c.arc(7.5,-3+bob+wy,3.2,0,TAU);c.fill();
c.save();c.translate(0,bob+wy-1);c.rotate(dir);
const w=o.w,GL=w&&w.g&&w.g.len?w.g.len:12;
c.strokeStyle=shade(sk.body,.8);c.lineWidth=3.4;c.lineCap='round';c.beginPath();c.moveTo(-2,3);c.lineTo(6,4);c.stroke();
if(w)drawGun(c,w,o.rel||0,o.swing||0);
c.beginPath();c.moveTo(2,-3);c.lineTo(GL*.55,-1);c.stroke();c.lineCap='butt';
c.fillStyle=sk.skin;c.beginPath();c.arc(6,4,2.1,0,TAU);c.fill();c.beginPath();c.arc(GL*.55,-1,2.1,0,TAU);c.fill();
if(o.muz>0&&w&&w.kind!=='nade'&&w.kind!=='melee'&&w.kind!=='beam'){const L=GL+4;c.globalCompositeOperation='lighter';c.fillStyle='#ffe9a0';c.beginPath();
for(let i=0;i<10;i++){const a=i*TAU/10,r=i%2?3.5:10;c.lineTo(L+Math.cos(a)*r,Math.sin(a)*r);}c.closePath();c.fill();c.globalCompositeOperation='source-over';}
c.restore();
const hy=-13+bob+wy,ex=Math.cos(dir)*2.4,ey=Math.sin(dir)*2.2,H2=sk.helm;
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
if(o.water){c.strokeStyle='rgba(174,214,241,.8)';c.lineWidth=1.5;c.beginPath();c.arc(0,wy+5,9.5,0,Math.PI);c.stroke();}
if(o.flash>0){c.globalAlpha=Math.min(.85,o.flash*3);c.fillStyle='#fff';c.beginPath();c.ellipse(0,-2,10,16,0,0,TAU);c.fill();c.globalAlpha=1;}}
function drawPlayer(){const p=player,sk=curSkin(),w=loadoutW()[curW];
ctx.save();ctx.translate(p.x,p.y);
if(p.inv>0&&Math.sin(wTime*30)>0)ctx.globalAlpha=.55;
if(p.dashT>0)ctx.rotate(Math.sin(wTime*40)*.05);
drawDude(ctx,sk,p.step,p.dir,{w,rel:ws[curW].rel>0?1-ws[curW].rel/((w.rel*st.rel)||1):0,swing:p.sw?clamp(p.sw.t/p.sw.dur,0,1):0,muz:p.muz,water:p.inWater,flash:p.flash});
ctx.globalAlpha=1;
if(ws[curW].rel>0&&w.kind!=='beam'){const pr=1-ws[curW].rel/(w.rel*st.rel);
ctx.strokeStyle='rgba(6,12,7,.75)';ctx.lineWidth=4;ctx.beginPath();ctx.arc(0,-28,9,0,TAU);ctx.stroke();
ctx.strokeStyle='#ffb020';ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,-28,9,-Math.PI/2,-Math.PI/2+pr*TAU);ctx.stroke();}
ctx.restore();}
function ovenAura(e,rx,ry){
  if(!(e.ovenTimer>0))return;
  const pulse=.4+.25*Math.sin(wTime*22+(e.ph||0));
  ctx.globalCompositeOperation='lighter';ctx.globalAlpha=pulse;ctx.fillStyle='#ff4fa0';
  ctx.beginPath();ctx.ellipse(0,ry,rx*1.25,rx*1.45,0,0,TAU);ctx.fill();
  ctx.strokeStyle='#ff9a3c';ctx.lineWidth=1.6;ctx.globalAlpha=Math.min(.9,pulse+.25);
  ctx.beginPath();ctx.ellipse(0,ry,rx*(1.4+.12*Math.sin(wTime*16)),rx*1.55,0,0,TAU);ctx.stroke();
  ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
}
function drawEnemy(e){const t=ET[e.type],R=e.r/12,bob=Math.sin(e.step)*1.5*R,wy=e.inWater?3*R:0,dir=Math.atan2(player.y-e.y,player.x-e.x),hurt=1-e.hp/e.maxhp;
ctx.save();ctx.translate(e.x,e.y);
if(e.spawnT>0){const p=1-e.spawnT/.55;ctx.globalAlpha=p;ctx.scale(.4+.6*p,.4+.6*p);}
if(e.lunge>0){const s=1+Math.sin(e.lunge/.18*Math.PI)*.12;ctx.scale(s,s);}
if(e.elite){ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.3+.15*Math.sin(wTime*5+e.ph);ctx.fillStyle='#ffd23f';
ctx.beginPath();ctx.ellipse(0,-4*R,13*R,17*R,0,0,TAU);ctx.fill();ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';}
ovenAura(e,e.r*1.05,-4*R);
if(!e.inWater){ctx.fillStyle='rgba(15,30,12,.5)';ctx.beginPath();ctx.ellipse(0,10*R,10*R,4.5*R,0,0,TAU);ctx.fill();
const so=Math.sin(e.step)*3.2*R;ctx.fillStyle=t.pants;ctx.fillRect(-5.4*R,6*R+bob,4.2*R,8*R+so);ctx.fillRect(1.2*R,6*R+bob,4.2*R,8*R-so);
ctx.fillStyle='#22282c';ctx.fillRect(-5.8*R,12*R+bob+so,5*R,3*R);ctx.fillRect(.8*R,12*R+bob-so,5*R,3*R);}
if(e.type==='bloater'){const pu=1+Math.sin(wTime*5+e.ph)*.06;
ctx.fillStyle=t.skin;ctx.beginPath();ctx.ellipse(0,bob+wy,10.5*R*pu,10.5*R*pu,0,0,TAU);ctx.fill();
ctx.strokeStyle=shade(t.skin,.55);ctx.lineWidth=1.4;ctx.stroke();ctx.fillStyle='rgba(200,255,106,.6)';
for(let i=0;i<5;i++){const a=e.ph+i*1.35;ctx.beginPath();ctx.arc(Math.cos(a)*5.5*R,bob+wy+Math.sin(a)*5.5*R,2.4*R,0,TAU);ctx.fill();}}
else if(e.type==='brute'){ctx.fillStyle=t.shirt;ctx.beginPath();ctx.ellipse(0,bob+wy,9*R,10*R,0,0,TAU);ctx.fill();
ctx.strokeStyle=shade(t.shirt,.5);ctx.lineWidth=1.6;ctx.stroke();
ctx.fillStyle=shade(t.skin,.85);ctx.beginPath();ctx.arc(-8.5*R,bob+wy-5*R,5*R,0,TAU);ctx.arc(8.5*R,bob+wy-5*R,5*R,0,TAU);ctx.fill();
ctx.fillStyle='rgba(30,40,30,.5)';ctx.beginPath();ctx.arc(-3*R,bob+wy+3*R,2.6*R,0,TAU);ctx.arc(4*R,bob+wy,2*R,0,TAU);ctx.fill();}
else{ctx.fillStyle=t.shirt;ctx.beginPath();ctx.ellipse(0,bob+wy,7.6*R,9*R,0,0,TAU);ctx.fill();
ctx.strokeStyle=shade(t.shirt,.5);ctx.lineWidth=1.4;ctx.stroke();
ctx.fillStyle=shade(t.shirt,.7);ctx.beginPath();ctx.moveTo(-7*R,bob+wy+5*R);ctx.lineTo(-3*R,bob+wy+8*R);ctx.lineTo(-1*R,bob+wy+4*R);ctx.closePath();ctx.fill();
ctx.fillStyle=t.skin;ctx.beginPath();ctx.ellipse(-2.5*R,bob+wy+1*R,2.4*R,3.2*R,0,0,TAU);ctx.fill();
if(hurt>.4){ctx.strokeStyle='rgba(230,225,205,.75)';ctx.lineWidth=1.1;ctx.beginPath();ctx.moveTo(-4*R,bob+wy-1*R);ctx.lineTo(1*R,bob+wy-1*R);ctx.moveTo(-4*R,bob+wy+1.6*R);ctx.lineTo(1*R,bob+wy+1.6*R);ctx.stroke();}
if(e.type==='spitter'){const g=e.wind>0?.6+.4*Math.sin(wTime*25):.35;ctx.fillStyle='rgba(164,255,79,'+g+')';
ctx.beginPath();ctx.arc(0,bob+wy+3.5*R,4.6*R,0,TAU);ctx.fill();ctx.fillStyle='rgba(120,200,60,.5)';ctx.beginPath();ctx.arc(-5*R,bob+wy-2*R,2.2*R,0,TAU);ctx.fill();}}
if(hurt>.65){ctx.fillStyle='rgba(140,25,28,.55)';ctx.beginPath();ctx.arc(3*R,bob+wy-2*R,2.4*R,0,TAU);ctx.fill();}
ctx.strokeStyle=t.skin;ctx.lineWidth=3.2*R;ctx.lineCap='round';
const perp=dir+Math.PI/2,reach=e.type==='runner'?13:11;
for(const side of[-4.5,4.5]){const ax=Math.cos(perp)*side*R,ay=bob+wy+Math.sin(perp)*side*R,wig=Math.sin(e.step*1.3+side)*1.2*R;
ctx.beginPath();ctx.moveTo(ax,ay);ctx.lineTo(ax+Math.cos(dir)*reach*R,ay+Math.sin(dir)*reach*R+wig);ctx.stroke();}
ctx.lineCap='butt';ctx.fillStyle=t.skin;ctx.beginPath();ctx.arc(0,bob+wy-11.5*R,6.2*R,0,TAU);ctx.fill();
ctx.strokeStyle=shade(t.skin,.5);ctx.lineWidth=1;ctx.stroke();
ctx.fillStyle=shade(t.skin,.72);ctx.beginPath();ctx.arc(-2.4*R,bob+wy-13.5*R,2.2*R,0,TAU);ctx.fill();
const ex=Math.cos(dir)*2.4*R,ey=Math.sin(dir)*2.2*R;
ctx.fillStyle='#2a1414';ctx.beginPath();ctx.ellipse(ex,bob+wy-9.4*R+ey,3*R,1.7*R,0,0,TAU);ctx.fill();
ctx.globalCompositeOperation='lighter';ctx.fillStyle=e.wind>0||e.chg>0?'#ffd23f':'#ff5040';
ctx.beginPath();ctx.arc(ex-2.2*R,bob+wy-12.6*R+ey,1.25*R,0,TAU);ctx.arc(ex+2.2*R,bob+wy-12.6*R+ey,1.25*R,0,TAU);ctx.fill();ctx.globalCompositeOperation='source-over';
if(e.burn>0){ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.35+.2*Math.sin(wTime*14+e.ph);ctx.fillStyle='#ff6a2a';
ctx.beginPath();ctx.ellipse(0,bob+wy-3*R,9*R,12*R,0,0,TAU);ctx.fill();ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';}
if(e.freeze>0){ctx.globalAlpha=.45;ctx.fillStyle='#9be7ff';ctx.beginPath();ctx.ellipse(0,bob+wy-3*R,9.5*R,13*R,0,0,TAU);ctx.fill();ctx.globalAlpha=1;
ctx.strokeStyle='#dff3ff';ctx.lineWidth=1.2;
for(let i=0;i<3;i++){const a=e.ph+i*2.1,cx2=Math.cos(a)*6*R,cy2=bob+wy-3*R+Math.sin(a)*7*R;
ctx.beginPath();ctx.moveTo(cx2-2.4*R,cy2);ctx.lineTo(cx2+2.4*R,cy2);ctx.moveTo(cx2,cy2-2.4*R);ctx.lineTo(cx2,cy2+2.4*R);ctx.stroke();}}
if(e.flash>0){ctx.globalAlpha=Math.min(1,e.flash*8);ctx.fillStyle='#fff';ctx.beginPath();ctx.ellipse(0,bob+wy-4*R,9.5*R,13*R,0,0,TAU);ctx.fill();ctx.globalAlpha=1;}
if(e.inWater){ctx.strokeStyle='rgba(174,214,241,.7)';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(0,wy+5*R,9.5*R,0,Math.PI);ctx.stroke();}
if(e.hpShow>0&&e.hp<e.maxhp){const w=e.r*2.3,pct=clamp(e.hp/e.maxhp,0,1);
ctx.fillStyle='rgba(6,12,7,.75)';ctx.fillRect(-w/2,-e.r-16,w,4);
ctx.fillStyle=e.elite?'#ffd23f':pct>.5?'#46e08a':pct>.25?'#ffb020':'#ff4757';ctx.fillRect(-w/2,-e.r-16,w*pct,4);}
ctx.restore();}
function drawBoss(e){const R=e.r/16,bob=Math.sin(e.step)*2.4;
ctx.save();ctx.translate(e.x,e.y);
if(e.spawnT>0){const p=1-e.spawnT/1.1;ctx.globalAlpha=p;ctx.scale(.5+.5*p,.5+.5*p);}
ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.16+.08*Math.sin(wTime*3);ctx.fillStyle=e.col;
ctx.beginPath();ctx.arc(0,-6,e.r*1.5,0,TAU);ctx.fill();ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
ovenAura(e,e.r*.95,-6);
ctx.fillStyle='rgba(10,22,10,.55)';ctx.beginPath();ctx.ellipse(4,13*R,e.r*1.05,e.r*.5,0,0,TAU);ctx.fill();
const dir=Math.atan2(player.y-e.y,player.x-e.x),so=Math.sin(e.step)*5*R;
ctx.fillStyle='#2b3242';ctx.fillRect(-9*R,7*R+bob,7*R,11*R+so);ctx.fillRect(2*R,7*R+bob,7*R,11*R-so);
ctx.fillStyle=e.shirt;ctx.beginPath();ctx.ellipse(0,bob,e.r*.85,e.r*.95,0,0,TAU);ctx.fill();ctx.strokeStyle=e.col;ctx.lineWidth=2.5;ctx.stroke();
if(e.boss==='butcher'){ctx.fillStyle='#3a2a2a';ctx.beginPath();ctx.arc(-e.r*.7,bob-e.r*.35,e.r*.35,0,TAU);ctx.arc(e.r*.7,bob-e.r*.35,e.r*.35,0,TAU);ctx.fill();
ctx.save();ctx.rotate(dir);ctx.fillStyle='#b8c2cc';ctx.fillRect(e.r*.5,-4*R,e.r*.9,8*R);
ctx.fillStyle='#8a949e';ctx.beginPath();ctx.moveTo(e.r*1.4,-8*R);ctx.lineTo(e.r*1.75,0);ctx.lineTo(e.r*1.4,8*R);ctx.closePath();ctx.fill();
ctx.fillStyle='rgba(150,25,25,.6)';ctx.fillRect(e.r*1.2,-2*R,e.r*.3,4*R);ctx.restore();}
else if(e.boss==='hive'){for(let i=0;i<6;i++){const a=e.ph+i*1.05+wTime*.4;
ctx.fillStyle='rgba(176,107,255,'+(.4+.3*Math.sin(wTime*4+i))+')';ctx.beginPath();ctx.arc(Math.cos(a)*e.r*.6,bob+Math.sin(a)*e.r*.6,e.r*.22,0,TAU);ctx.fill();}}
else{ctx.fillStyle='#4a5a6a';for(let i=0;i<3;i++){rr(ctx,-e.r*.7,bob-e.r*.5+i*e.r*.42,e.r*1.4,e.r*.3,4);ctx.fill();}
ctx.globalCompositeOperation='lighter';ctx.fillStyle=e.col;ctx.globalAlpha=.5+.4*Math.sin(wTime*5);ctx.beginPath();ctx.arc(0,bob,e.r*.3,0,TAU);ctx.fill();ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';}
ctx.strokeStyle=e.skin;ctx.lineWidth=6*R;ctx.lineCap='round';const perp=dir+Math.PI/2;
for(const side of[-1,1]){const ax=Math.cos(perp)*side*e.r*.6,ay=bob+Math.sin(perp)*side*e.r*.6;
ctx.beginPath();ctx.moveTo(ax,ay);ctx.lineTo(ax+Math.cos(dir)*e.r*.8,ay+Math.sin(dir)*e.r*.8);ctx.stroke();}
ctx.lineCap='butt';ctx.fillStyle=e.skin;ctx.beginPath();ctx.arc(0,bob-e.r*.85,e.r*.42,0,TAU);ctx.fill();
ctx.strokeStyle='rgba(10,16,10,.5)';ctx.lineWidth=2;ctx.stroke();
ctx.globalCompositeOperation='lighter';ctx.fillStyle=e.col;const ex=Math.cos(dir)*e.r*.16,ey=Math.sin(dir)*e.r*.16;
ctx.beginPath();ctx.arc(ex-e.r*.15,bob-e.r*.85+ey,e.r*.09,0,TAU);ctx.arc(ex+e.r*.15,bob-e.r*.85+ey,e.r*.09,0,TAU);ctx.fill();ctx.globalCompositeOperation='source-over';
if(e.freeze>0){ctx.globalAlpha=.35;ctx.fillStyle='#9be7ff';ctx.beginPath();ctx.ellipse(0,bob-e.r*.2,e.r,e.r*1.2,0,0,TAU);ctx.fill();ctx.globalAlpha=1;}
if(e.flash>0){ctx.globalAlpha=Math.min(1,e.flash*8);ctx.fillStyle='#fff';ctx.beginPath();ctx.ellipse(0,bob-e.r*.2,e.r,e.r*1.2,0,0,TAU);ctx.fill();ctx.globalAlpha=1;}
ctx.restore();}
function drawObj(o){
if(o.kind==='cactus'){
ctx.save();if(o.shake>0)ctx.translate(rand(-2,2)*o.shake*4,rand(-1.5,1.5)*o.shake*4);
const tr=o.size*.24,top=o.size*.9;
ctx.fillStyle='rgba(20,40,18,.42)';ctx.beginPath();ctx.ellipse(o.x+4,o.y+5,tr*1.5,tr*.7,0,0,TAU);ctx.fill();
for(const a of o.arms||[]){const ax=o.x+a.side*tr*1.05,ay=o.y+a.dy;
ctx.fillStyle='#2e7d32';ctx.fillRect(Math.min(ax,o.x),ay-tr*.4,Math.abs(ax-o.x),tr*.8);
rr(ctx,ax-tr*.45,ay-a.h,tr*.9,a.h+tr*.5,tr*.45);ctx.fill();ctx.strokeStyle='#1b5e20';ctx.lineWidth=1;ctx.stroke();}
ctx.fillStyle='#2e7d32';rr(ctx,o.x-tr,o.y-top,tr*2,top,tr);ctx.fill();
ctx.strokeStyle='#1b5e20';ctx.lineWidth=1.4;
for(let i=-2;i<=2;i++){const rx=o.x+i*tr*.32;ctx.beginPath();ctx.moveTo(rx,o.y-top+tr*.5);ctx.lineTo(rx,o.y-tr*.2);ctx.stroke();}
ctx.strokeStyle='#c8e6a0';ctx.lineWidth=1;
for(let j=0;j<8;j++){const yy=o.y-top+4+j*(top-8)/8;for(let i=-2;i<=2;i+=2){const xx=o.x+i*tr*.32;ctx.beginPath();ctx.moveTo(xx,yy);ctx.lineTo(xx+i*2.5,yy-2.5);ctx.stroke();}}
if(o.flower){const fy=o.y-top-tr*.25;ctx.fillStyle=o.flower;
for(let i=0;i<5;i++){const a=TAU*i/5;ctx.beginPath();ctx.ellipse(o.x+Math.cos(a)*tr*.42,fy+Math.sin(a)*tr*.42,tr*.34,tr*.22,a,0,TAU);ctx.fill();}
ctx.fillStyle='#ffe082';ctx.beginPath();ctx.arc(o.x,fy,tr*.22,0,TAU);ctx.fill();}
if(o.flash>0){ctx.globalAlpha=Math.min(.75,o.flash*4);ctx.fillStyle='#fff';rr(ctx,o.x-tr,o.y-top,tr*2,top,tr);ctx.fill();ctx.globalAlpha=1;}
o.flash=Math.max(0,o.flash-.016);o.shake=Math.max(0,o.shake-.024);ctx.restore();}
else if(o.kind==='tree'){const tr=o.size*.24;
ctx.save();if(o.shake>0)ctx.translate(rand(-2.5,2.5)*o.shake*4,rand(-2,2)*o.shake*4);
ctx.fillStyle='#3b2615';ctx.beginPath();ctx.ellipse(o.x,o.y,tr,tr*.75,0,0,TAU);ctx.fill();
ctx.fillStyle='#4d331d';ctx.fillRect(o.x-tr,o.y-o.th,tr*2,o.th);
ctx.strokeStyle='#26170b';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(o.x-tr,o.y-o.th);ctx.lineTo(o.x-tr,o.y);ctx.moveTo(o.x+tr,o.y-o.th);ctx.lineTo(o.x+tr,o.y);ctx.stroke();
ctx.strokeStyle='#5d4025';ctx.lineWidth=1.2;
for(let i=0;i<3;i++){const yy=o.y-o.th*(.25+i*.25);ctx.beginPath();ctx.moveTo(o.x-tr*.6,yy);ctx.lineTo(o.x+tr*.3,yy-3);ctx.stroke();}
ctx.fillStyle='#3b2615';ctx.beginPath();ctx.ellipse(o.x-tr,o.y+1,tr*.6,tr*.35,0,0,TAU);ctx.ellipse(o.x+tr,o.y+1,tr*.6,tr*.35,0,0,TAU);ctx.fill();
if(o.flash>0){ctx.globalAlpha=Math.min(.75,o.flash*4);ctx.fillStyle='#fff';ctx.fillRect(o.x-tr,o.y-o.th,tr*2,o.th);ctx.globalAlpha=1;}
o.flash=Math.max(0,o.flash-.016);o.shake=Math.max(0,o.shake-.024);ctx.restore();}
else if(o.kind==='bush'){const sc=1+Math.sin(o.rustle*26)*.07*o.rustle,snow=o.style==='snow',dry=o.style==='savanna';
const touched=o.rustle>0;
if(snow&&touched&&!o._snowTouched&&typeof burst==='function'){const q=Math.max(6,o.size*.35),c=chunkAt(Math.floor(o.x/CH),Math.floor(o.y/CH));
const inSnow=!!c&&biomeAt(o.x,o.y)==='snow'&&biomeAt(o.x+q,o.y)==='snow'&&biomeAt(o.x-q,o.y)==='snow'&&biomeAt(o.x,o.y+q)==='snow'&&biomeAt(o.x,o.y-q)==='snow';
if(inSnow)burst(o.x,o.y-o.size*.35,'frost',7,70,.7,3,'#dce8f0');}
o._snowTouched=touched;o.rustle=Math.max(0,o.rustle-.016);
ctx.fillStyle=snow?'rgba(30,55,72,.32)':'rgba(20,40,18,.4)';ctx.beginPath();ctx.ellipse(o.x+4,o.y+6,o.size*.85,o.size*.5,0,0,TAU);ctx.fill();
ctx.save();ctx.translate(o.x,o.y);ctx.scale(sc,sc);
const dark=snow?'#7f96a6':dry?'#6e662a':'#1e6b2b',light=snow?'#dce8f0':dry?'#8c8238':'#2e8b3c';
for(const b of o.blobs){ctx.fillStyle=dark;ctx.beginPath();ctx.ellipse(b.dx,b.dy,b.r,b.r*.85,0,0,TAU);ctx.fill();}
for(const b of o.blobs){ctx.fillStyle=light;ctx.beginPath();ctx.ellipse(b.dx-2,b.dy-3,b.r*.7,b.r*.6,0,0,TAU);ctx.fill();}
if(snow)for(const b of o.blobs){ctx.fillStyle='#ffffff';ctx.beginPath();ctx.ellipse(b.dx-1,b.dy-b.r*.5,b.r*.75,b.r*.4,0,0,TAU);ctx.fill();}
for(const b of o.berries||[]){if(snow){ctx.fillStyle='#5dade2';ctx.beginPath();ctx.arc(b.dx,b.dy,1.9,0,TAU);ctx.fill();ctx.fillStyle='#d6eaf8';ctx.beginPath();ctx.arc(b.dx-.6,b.dy-.7,.7,0,TAU);ctx.fill();}
else if(!dry){ctx.fillStyle='#e74c3c';ctx.beginPath();ctx.arc(b.dx,b.dy,2.3,0,TAU);ctx.fill();ctx.fillStyle='#fadbd8';ctx.beginPath();ctx.arc(b.dx-.7,b.dy-.8,.9,0,TAU);ctx.fill();}}
ctx.restore();}
else if(o.kind==='boulder'){ctx.save();if(o.shake>0)ctx.translate(rand(-2,2)*o.shake*4,rand(-1.5,1.5)*o.shake*4);
ctx.fillStyle='rgba(20,40,18,.45)';ctx.beginPath();ctx.ellipse(o.x+5,o.y+7,o.size*.95,o.size*.65,0,0,TAU);ctx.fill();
const poly=(p,f,s)=>{ctx.beginPath();for(let i=0;i<p.length;i+=2){const px=o.x+p[i],py=o.y+p[i+1];i?ctx.lineTo(px,py):ctx.moveTo(px,py);}ctx.closePath();ctx.fillStyle=f;ctx.fill();if(s){ctx.strokeStyle=s;ctx.lineWidth=2;ctx.stroke();}};
poly(o.poly,'#616a6b','#34495e');poly(o.top,'#85929e');
const c=o.crack;ctx.strokeStyle='#2c3e50';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(o.x+c[0],o.y+c[1]);ctx.lineTo(o.x+c[2],o.y+c[3]);ctx.lineTo(o.x+c[4],o.y+c[5]);ctx.stroke();
const OC={diamond:['#5dade2','#d6eaf8'],gold:['#f1c40f','#fcf3cf'],iron:['#d5dbdb','#ffffff'],copper:['#d35400','#f5b041']};
if(o.ore){const mc=OC[o.ore][0],gl=OC[o.ore][1];
for(const v of o.veins){ctx.fillStyle=mc;ctx.beginPath();ctx.arc(o.x+v.dx,o.y+v.dy,v.r,0,TAU);ctx.fill();
ctx.globalAlpha=.5+.5*Math.sin(wTime*3+o.ph+v.dx);ctx.fillStyle=gl;ctx.beginPath();ctx.arc(o.x+v.dx-v.r*.3,o.y+v.dy-v.r*.3,v.r*.45,0,TAU);ctx.fill();ctx.globalAlpha=1;}}
if(o.flash>0){ctx.globalAlpha=Math.min(.7,o.flash*4);ctx.fillStyle='#fff';poly(o.poly,'#fff',null);ctx.globalAlpha=1;}
o.flash=Math.max(0,o.flash-.016);o.shake=Math.max(0,o.shake-.024);ctx.restore();}
else if(o.kind==='stump'){ctx.fillStyle='rgba(15,30,12,.4)';ctx.beginPath();ctx.ellipse(o.x+2,o.y+3,o.size*1.05,o.size*.5,0,0,TAU);ctx.fill();
ctx.fillStyle='#4d331d';rr(ctx,o.x-o.size*.7,o.y-o.size*.7,o.size*1.4,o.size*.8,2);ctx.fill();
ctx.fillStyle='#6b4724';ctx.beginPath();ctx.ellipse(o.x,o.y-o.size*.7,o.size*.7,o.size*.3,0,0,TAU);ctx.fill();
ctx.strokeStyle='#3b2615';ctx.lineWidth=1;ctx.beginPath();ctx.arc(o.x,o.y-o.size*.7,o.size*.45,0,TAU);ctx.stroke();}
else if(o.kind==='barrel'){ctx.fillStyle='rgba(15,30,12,.5)';ctx.beginPath();ctx.ellipse(o.x+3,o.y+7,12,6,0,0,TAU);ctx.fill();
const dmg=1-o.hp/34;ctx.fillStyle=o.flash>0?'#fff':dmg>.5?'#8c3a2a':'#a8452e';o.flash=Math.max(0,o.flash-.016);
rr(ctx,o.x-10,o.y-16,20,22,4);ctx.fill();ctx.strokeStyle='#5a2418';ctx.lineWidth=1.5;ctx.stroke();
ctx.fillStyle='#ffb020';ctx.fillRect(o.x-10,o.y-9,20,4);ctx.fillStyle='#2b1a12';
for(let i=0;i<3;i++)ctx.fillRect(o.x-8+i*6,o.y-8.4,3,2.8);
ctx.beginPath();ctx.ellipse(o.x,o.y-16,10,4,0,0,TAU);ctx.fill();
ctx.strokeStyle='#c0392b';ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(o.x,o.y-16,7,2.6,0,0,TAU);ctx.stroke();
if(dmg>.5){ctx.globalAlpha=.4+.4*Math.sin(wTime*12);ctx.fillStyle='#ff3b30';ctx.beginPath();ctx.arc(o.x,o.y-6,4,0,TAU);ctx.fill();ctx.globalAlpha=1;}}
else if(o.kind==='crate'){const dmg=1-o.hp/26;
ctx.fillStyle='rgba(15,30,12,.45)';ctx.beginPath();ctx.ellipse(o.x+3,o.y+7,11,5,0,0,TAU);ctx.fill();
o.flash=Math.max(0,o.flash-.016);
ctx.fillStyle=o.flash>0?'#fff':dmg>.5?'#8a6238':'#9c7342';
rr(ctx,o.x-11,o.y-15,22,20,3);ctx.fill();ctx.strokeStyle='#5d3f22';ctx.lineWidth=1.5;ctx.stroke();
ctx.strokeStyle='#c69a5e';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(o.x-10,o.y-13);ctx.lineTo(o.x+10,o.y+3);ctx.moveTo(o.x+10,o.y-13);ctx.lineTo(o.x-10,o.y+3);ctx.stroke();
ctx.fillStyle='#6b4724';ctx.fillRect(o.x-11,o.y-7,22,3);ctx.fillRect(o.x-11,o.y-1,22,3);
if(dmg>.4){ctx.strokeStyle='#4a3018';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(o.x-4,o.y-14);ctx.lineTo(o.x+1,o.y-6);ctx.lineTo(o.x-3,o.y+1);ctx.stroke();}}
else if(o.kind==='leafpile'){const sc=1+Math.sin(o.rustle*22)*.09*o.rustle;o.rustle=Math.max(0,o.rustle-.016);
ctx.fillStyle='rgba(30,25,10,.28)';ctx.beginPath();ctx.ellipse(o.x+2,o.y+4,o.size*.95,o.size*.42,0,0,TAU);ctx.fill();
ctx.save();ctx.translate(o.x,o.y);ctx.scale(sc,sc);
for(const b of o.blobs){ctx.fillStyle=b.c;ctx.beginPath();ctx.ellipse(b.dx,b.dy,b.r,b.r*.62,b.a,0,TAU);ctx.fill();}
ctx.restore();}
else if(o.kind==='fire'){ctx.fillStyle='#4a4a4a';for(let i=0;i<6;i++){const a=TAU/6*i;ctx.beginPath();ctx.ellipse(o.x+Math.cos(a)*13,o.y+Math.sin(a)*8,4,3,0,0,TAU);ctx.fill();}
ctx.strokeStyle='#4d331d';ctx.lineWidth=4;for(const a of o.logs){ctx.beginPath();ctx.moveTo(o.x-Math.cos(a)*8,o.y-Math.sin(a)*5);ctx.lineTo(o.x+Math.cos(a)*8,o.y+Math.sin(a)*5);ctx.stroke();}
const f=Math.sin(wTime*9+o.ph)*.5+.5;ctx.globalCompositeOperation='lighter';
ctx.fillStyle='#ff6a2a';ctx.beginPath();ctx.ellipse(o.x,o.y-6-f*3,7,11+f*4,0,0,TAU);ctx.fill();
ctx.fillStyle='#ffd23f';ctx.beginPath();ctx.ellipse(o.x,o.y-6-f*2,4,7+f*3,0,0,TAU);ctx.fill();ctx.globalCompositeOperation='source-over';}
else if(o.kind==='lamp'){ctx.fillStyle='rgba(15,30,12,.45)';ctx.beginPath();ctx.ellipse(o.x+4,o.y+5,7,3.5,0,0,TAU);ctx.fill();
if(o.broken){ctx.fillStyle='#2a363c';ctx.fillRect(o.x-2.5,o.y-o.h*.55,5,o.h*.55);
ctx.strokeStyle='#1b2429';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(o.x-2.5,o.y-o.h*.55);ctx.lineTo(o.x+.5,o.y-o.h*.68);ctx.lineTo(o.x+2.5,o.y-o.h*.58);ctx.stroke();}
else{ctx.fillStyle='#3a4a52';ctx.fillRect(o.x-2.5,o.y-o.h,5,o.h);ctx.fillStyle='#2a363c';ctx.beginPath();ctx.ellipse(o.x,o.y,6,3,0,0,TAU);ctx.fill();
const on=darkness()>.2;ctx.fillStyle=on?'#ffe9a0':'#5a6a72';rr(ctx,o.x-7,o.y-o.h-8,14,9,3);ctx.fill();
if(on){ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.35;ctx.fillStyle='#ffd23f';ctx.beginPath();ctx.arc(o.x,o.y-o.h-3,14,0,TAU);ctx.fill();ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';}}
if(o.flash>0){ctx.globalAlpha=Math.min(.75,o.flash*4);ctx.fillStyle='#fff';ctx.fillRect(o.x-3,o.y-o.h,6,o.h);ctx.globalAlpha=1;}
o.flash=Math.max(0,o.flash-.016);o.shake=Math.max(0,o.shake-.024);}}
function drawCanopy(o){const sway=Math.sin(wTime*.9+o.ph)*2,sp=w2s(o.x,o.y),px=o.x+sway+(sp.x-W/2)*.03/ZOOM+(o.shake>0?rand(-2.5,2.5)*o.shake*4:0),py=o.y-o.th+(sp.y-H/2)*.03/ZOOM+(o.shake>0?rand(-2,2)*o.shake*4:0);
let tr=false;const chk=e=>Math.abs(e.x-o.x)<o.size*1.15&&(e.y-o.y)>-o.size*1.5&&(e.y-o.y)<10;
if(player&&mode!=='menu'&&chk(player))tr=true;
if(!tr)for(const e of enemies)if(chk(e)){tr=true;break;}
ctx.globalAlpha=tr?.45:1;
if(o.style==='pine'||o.style==='snowpine'){const sn=o.style==='snowpine';
const L=sn?[[o.size*1.15,'#123521',0],[o.size*.85,'#1a4a2b',.25],[o.size*.55,'#246238',.5]]:[[o.size*1.15,'#153d22',0],[o.size*.85,'#1e5731',.25],[o.size*.55,'#297342',.5]];
for(let i=0;i<3;i++){const lr=L[i][0],ly=py-L[i][2]*o.size*.35;ctx.fillStyle=L[i][1];ctx.beginPath();
for(let j=0;j<18;j++){const a=Math.PI*j/9+i*.35,r=j%2===0?lr:lr*.36,x=px+Math.cos(a)*r,y=ly+Math.sin(a)*r;j?ctx.lineTo(x,y):ctx.moveTo(x,y);}
ctx.closePath();ctx.fill();
if(sn){ctx.fillStyle='#ffffff';ctx.beginPath();ctx.ellipse(px,ly-lr*.28,lr*.62,lr*.22,0,0,TAU);ctx.fill();}}}
else if(o.style==='acacia'){
ctx.fillStyle='#5c7a29';ctx.beginPath();ctx.ellipse(px,py-o.size*.16,o.size*1.25,o.size*.38,0,0,TAU);ctx.fill();
ctx.fillStyle='#739434';ctx.beginPath();ctx.ellipse(px,py-o.size*.28,o.size*1.05,o.size*.3,0,0,TAU);ctx.fill();
ctx.strokeStyle='#4f6b22';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(px-o.size*.7,py+o.size*.06);ctx.quadraticCurveTo(px,py-o.size*.42,px+o.size*.7,py+o.size*.04);ctx.stroke();}
else{const d=o.style==='autumn'?'#9e4714':'#195e24',l=o.style==='autumn'?'#e68a1e':'#278535';
for(const b of o.blobs){ctx.fillStyle=d;ctx.beginPath();ctx.arc(px+b.dx,py+b.dy,b.r,0,TAU);ctx.fill();}
for(const b of o.blobs){ctx.fillStyle=l;ctx.beginPath();ctx.arc(px+b.dx-2,py+b.dy-3,b.r*.85,0,TAU);ctx.fill();}}
ctx.globalAlpha=1;}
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
function drawPickup(k){if(k.life<4&&Math.sin(wTime*12)<0)return;const bob=Math.sin(wTime*3+k.ph)*3,y=k.y-4+bob;
ctx.fillStyle='rgba(15,30,12,.5)';ctx.beginPath();ctx.ellipse(k.x,k.y+6,8,3.5,0,0,TAU);ctx.fill();
ctx.globalAlpha=.25+.15*Math.sin(wTime*4+k.ph);ctx.strokeStyle=k.kind==='medkit'?'#ff5d5d':'#ffb020';ctx.lineWidth=2;
ctx.beginPath();ctx.arc(k.x,y,13+Math.sin(wTime*4+k.ph)*2,0,TAU);ctx.stroke();ctx.globalAlpha=1;
if(k.kind==='medkit'){ctx.fillStyle='#ecf0f1';rr(ctx,k.x-7,y-6,14,12,3);ctx.fill();ctx.fillStyle='#e74c3c';ctx.fillRect(k.x-1.5,y-4,3,8);ctx.fillRect(k.x-4,y-1.5,8,3);}
else{ctx.fillStyle='#7a5a16';rr(ctx,k.x-7,y-5,14,10,2);ctx.fill();ctx.strokeStyle='#ffb020';ctx.lineWidth=1.5;ctx.stroke();
ctx.fillStyle='#ffd23f';for(let i=-1;i<=1;i++)ctx.fillRect(k.x+i*4-1,y-3,2,6);}}
function drawParts(glow){for(const p of parts){if(GLOW.has(p.type)!==glow)continue;const k=p.t/p.life;
switch(p.type){
case'blood':case'acid':case'dirt':ctx.globalAlpha=(1-k)*.85;ctx.fillStyle=p.col;ctx.beginPath();ctx.arc(p.x,p.y,p.size*(1-k*.5),0,TAU);ctx.fill();break;
case'smoke':ctx.globalAlpha=(1-k)*.3;ctx.fillStyle=p.col;ctx.beginPath();ctx.arc(p.x,p.y,p.size,0,TAU);ctx.fill();break;
case'casing':ctx.globalAlpha=Math.min(1,(1-k)*3);ctx.fillStyle='rgba(10,16,10,.4)';ctx.beginPath();ctx.ellipse(p.x+1,p.y+1,2.5,1.5,0,0,TAU);ctx.fill();
ctx.save();ctx.translate(p.x,p.y-p.z*.4);ctx.rotate(p.rot);ctx.fillStyle=p.col;ctx.fillRect(-2.5,-1,5,2);ctx.restore();break;
case'rock':ctx.globalAlpha=Math.min(1,(1-k)*2.5);ctx.fillStyle='rgba(10,16,10,.35)';ctx.beginPath();ctx.ellipse(p.x+1,p.y+1,p.size*.8,p.size*.45,0,0,TAU);ctx.fill();
ctx.save();ctx.translate(p.x,p.y-p.z*.45);ctx.rotate(p.rot);ctx.fillStyle=p.col;ctx.beginPath();
for(let i=0;i<5;i++){const a=TAU/5*i,r=p.size*(i%2?.65:1);i?ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r):ctx.moveTo(Math.cos(a)*r,Math.sin(a)*r);}
ctx.closePath();ctx.fill();ctx.strokeStyle='rgba(20,28,24,.6)';ctx.lineWidth=.8;ctx.stroke();ctx.restore();break;
case'drop':{ctx.globalAlpha=Math.min(1,(1-k)*2.5);const py=p.y-p.z*.65,h=p.size*(2.2-k*.5),w=p.size*.75;ctx.fillStyle=p.col;ctx.beginPath();ctx.ellipse(p.x,py,w,h,0,0,TAU);ctx.fill();ctx.globalAlpha*=.8;ctx.fillStyle='#ffffff';ctx.beginPath();ctx.ellipse(p.x-w*.25,py-h*.25,w*.28,h*.3,0,0,TAU);ctx.fill();break;}
case'leaf':ctx.globalAlpha=Math.min(1,(1-k)*2);ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.rot);ctx.fillStyle=p.col;ctx.fillRect(-p.size/2,-p.size/4,p.size,p.size/2);ctx.restore();break;
case'spark':case'ember':ctx.globalCompositeOperation='lighter';ctx.globalAlpha=1-k;ctx.fillStyle=p.col;ctx.beginPath();ctx.arc(p.x,p.y,p.size*(1-k),0,TAU);ctx.fill();ctx.globalCompositeOperation='source-over';break;
case'fire':ctx.globalCompositeOperation='lighter';ctx.globalAlpha=(1-k)*.9;ctx.fillStyle=k<.4?'#ffd23f':'#ff6a2a';ctx.beginPath();ctx.arc(p.x,p.y,p.size*(1-k*.7),0,TAU);ctx.fill();ctx.globalCompositeOperation='source-over';break;
case'frost':case'void':ctx.globalCompositeOperation='lighter';ctx.globalAlpha=(1-k)*.8;ctx.fillStyle=p.col;
ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.rot+k*3);ctx.fillRect(-p.size/2,-p.size/6,p.size,p.size/3);ctx.fillRect(-p.size/6,-p.size/2,p.size/3,p.size);ctx.restore();ctx.globalCompositeOperation='source-over';break;
case'firefly':{ctx.globalCompositeOperation='lighter';const a=(.4+.6*Math.sin(p.t*3+p.ph))*Math.min(k*4,1,(1-k)*3);
ctx.globalAlpha=Math.max(0,a)*.8;ctx.fillStyle=p.col;ctx.beginPath();ctx.arc(p.x,p.y,p.size,0,TAU);ctx.fill();
ctx.globalAlpha=Math.max(0,a)*.2;ctx.beginPath();ctx.arc(p.x,p.y,p.size*4,0,TAU);ctx.fill();ctx.globalCompositeOperation='source-over';break;}
case'ghost':ctx.globalCompositeOperation='lighter';ctx.globalAlpha=(1-k)*.3;ctx.fillStyle=p.col;ctx.beginPath();ctx.ellipse(p.x,p.y-4,p.size*.6,p.size,0,0,TAU);ctx.fill();ctx.globalCompositeOperation='source-over';break;
case'ring':{ctx.globalCompositeOperation='lighter';const r=p.size*easeOut(k);ctx.globalAlpha=(1-k)*.85;ctx.strokeStyle=p.col;ctx.lineWidth=3*(1-k)+1;
ctx.beginPath();ctx.arc(p.x,p.y,r,p.a0===undefined?0:p.a0,p.a1===undefined?TAU:p.a1);ctx.stroke();
if(k<.25&&p.a0===undefined){ctx.globalAlpha=(1-k*4)*.7;ctx.fillStyle='#fff3d6';ctx.beginPath();ctx.arc(p.x,p.y,r*.5,0,TAU);ctx.fill();}
ctx.globalCompositeOperation='source-over';break;}
case'heal':ctx.globalCompositeOperation='lighter';ctx.globalAlpha=1-k;ctx.fillStyle=p.col;ctx.fillRect(p.x-1,p.y-p.size/2,2,p.size);ctx.fillRect(p.x-p.size/2,p.y-1,p.size,2);ctx.globalCompositeOperation='source-over';break;}}
ctx.globalAlpha=1;}
const w2s=(x,y)=>({x:(x-cam.x)*ZOOM+W/2+shX,y:(y-cam.y)*ZOOM+H/2+shY});
function draw(){ctx.setTransform(DPR,0,0,DPR,0,0);ctx.fillStyle='#070e08';ctx.fillRect(0,0,W,H);
ctx.save();ctx.translate(W/2+shX,H/2+shY);ctx.scale(ZOOM,ZOOM);ctx.translate(-cam.x,-cam.y);
const vw=W/ZOOM,vh=H/ZOOM,L=cam.x-vw/2-80,R=cam.x+vw/2+80,T=cam.y-vh/2-110,B=cam.y+vh/2+110;
const cx1=Math.floor(L/CH),cx2=Math.floor(R/CH),cy1=Math.floor(T/CH),cy2=Math.floor(B/CH);
ctx.imageSmoothingEnabled=false;const vis=[];
for(let cx=cx1;cx<=cx2;cx++)for(let cy=cy1;cy<=cy2;cy++){const c=chunkAt(cx,cy);vis.push(c);ctx.drawImage(c.g,cx*CH,cy*CH,CH,CH);}
ctx.imageSmoothingEnabled=true;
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
for(const z of pools){const k=z.life/z.max,a=Math.min(1,k*3)*.5,g=ctx.createRadialGradient(z.x,z.y,2,z.x,z.y,z.r);
if(z.type==='acid'){g.addColorStop(0,'rgba(150,220,60,'+a*.7+')');g.addColorStop(1,'rgba(90,150,40,0)');}
else{g.addColorStop(0,'rgba(255,150,50,'+a*.8+')');g.addColorStop(1,'rgba(200,60,20,0)');}
ctx.fillStyle=g;ctx.beginPath();ctx.arc(z.x,z.y,z.r,0,TAU);ctx.fill();
ctx.strokeStyle=z.type==='acid'?'rgba(168,216,79,'+a+')':'rgba(255,176,32,'+a+')';ctx.lineWidth=1.5;
ctx.beginPath();ctx.arc(z.x,z.y,z.r*(.9+Math.sin(wTime*3+z.ph)*.04),0,TAU);ctx.stroke();}
for(const v of vorts){const k=1-v.life/v.max,bh=v.kind==='blackhole';ctx.globalCompositeOperation='lighter';
if(bh){for(let i=0;i<4;i++){ctx.strokeStyle=i%2?'rgba(80,20,140,.55)':'rgba(176,107,255,.75)';ctx.lineWidth=2.5;
const a=wTime*(6-i*.6)+i*1.7;ctx.beginPath();ctx.arc(v.x,v.y,v.r*(1-k*.25)*(1-i*.16),a,a+4.6);ctx.stroke();}
ctx.globalCompositeOperation='source-over';ctx.fillStyle='#05030a';ctx.beginPath();ctx.arc(v.x,v.y,v.r*(.28+k*.12),0,TAU);ctx.fill();
ctx.globalCompositeOperation='lighter';ctx.strokeStyle='rgba(176,107,255,.8)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(v.x,v.y,v.r*(.3+k*.1),0,TAU);ctx.stroke();}
else{for(let i=0;i<3;i++){ctx.strokeStyle='rgba(255,79,160,'+(.5-i*.12)+')';ctx.lineWidth=2.5;
ctx.beginPath();ctx.arc(v.x,v.y,v.r*(1-k*.6)*(1-i*.22),wTime*6+i*2,wTime*6+i*2+4.4);ctx.stroke();}
ctx.fillStyle='rgba(255,79,160,.35)';ctx.beginPath();ctx.arc(v.x,v.y,10+Math.sin(wTime*12)*3,0,TAU);ctx.fill();}
ctx.globalCompositeOperation='source-over';}
if(typeof nukes!=='undefined')for(const n of nukes){if(n.dead)continue;const NX=n.tx===undefined?n.x:n.tx,NY=n.ty===undefined?n.y:n.ty,k=clamp(n.t/(n.max||1),0,1),fy=-520*k,fl=Math.sin(wTime*16)>0;
ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.07+.05*Math.sin(wTime*5);ctx.fillStyle='#ff3020';ctx.beginPath();ctx.arc(NX,NY,460,0,TAU);ctx.fill();
ctx.globalAlpha=.5+.25*Math.sin(wTime*7);ctx.strokeStyle='#ff5040';ctx.lineWidth=3;ctx.beginPath();ctx.arc(NX,NY,460,0,TAU);ctx.stroke();
ctx.globalAlpha=.35;ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(NX,NY,460*(.55+.45*Math.abs(Math.sin(wTime*3))),0,TAU);ctx.stroke();
ctx.globalAlpha=.85;ctx.strokeStyle=fl?'#ff3020':'#ffd23f';ctx.lineWidth=5;ctx.beginPath();ctx.arc(NX,NY,24+150*k,0,TAU);ctx.stroke();
ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.fillStyle='rgba(10,4,4,.5)';ctx.beginPath();ctx.ellipse(NX,NY,26+18*k,12+8*k,0,0,TAU);ctx.fill();
ctx.strokeStyle='rgba(255,80,64,.45)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(NX,NY+fy);ctx.lineTo(NX,NY);ctx.stroke();
ctx.save();ctx.translate(NX,NY+fy);rr(ctx,-8,-17,16,34,7);ctx.fillStyle=fl?'#ff3020':'#8c1c14';ctx.fill();ctx.strokeStyle='#ffd23f';ctx.lineWidth=1.5;ctx.stroke();
ctx.fillStyle=fl?'#ffe9a0':'#ff5040';ctx.font='800 16px Rubik,sans-serif';ctx.textAlign='center';ctx.fillText('☢',0,5);
ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.3+.2*Math.sin(wTime*20);ctx.fillStyle='#ff5040';ctx.beginPath();ctx.arc(0,0,20,0,TAU);ctx.fill();ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.restore();
ctx.font='800 16px "Russo One",Rubik,sans-serif';ctx.textAlign='center';ctx.strokeStyle='rgba(6,12,7,.9)';ctx.lineWidth=4;ctx.strokeText('☢ ЯДЕРНЫЙ УДАР!',NX,NY+fy-24);
ctx.fillStyle=fl?'#ff5040':'#ffd23f';ctx.fillText('☢ ЯДЕРНЫЙ УДАР!',NX,NY+fy-24);ctx.restore();}
if(typeof decoy!=='undefined')for(const d of (Array.isArray(decoy)?decoy:(decoy?[decoy]:[]))){if(d.life<=0)continue;const R=11,fl=.35+.25*Math.sin(wTime*22+d.x)+.15*Math.sin(wTime*47);
ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=clamp(fl,0,.75)*clamp(d.life/(d.max||1)*2,0,1);ctx.translate(d.x,d.y);
ctx.fillStyle='rgba(63,214,255,.3)';ctx.strokeStyle='#3fd6ff';ctx.lineWidth=1.4;ctx.beginPath();ctx.ellipse(0,0,R*.85,R*1.1,0,0,TAU);ctx.fill();ctx.stroke();
ctx.beginPath();ctx.arc(0,-R*1.3,R*.55,0,TAU);ctx.fill();ctx.stroke();ctx.strokeStyle='#dffaff';ctx.lineWidth=1;
ctx.beginPath();for(const s of[-1,1]){ctx.moveTo(s*R*.35,R*.2);ctx.lineTo(s*R*.7,R*1.1);ctx.moveTo(s*R*.4,-R*.4);ctx.lineTo(s*R,R*.1);ctx.lineTo(R*1.2,-R*.3);}ctx.stroke();
ctx.globalAlpha*=.6;ctx.beginPath();ctx.arc(0,0,R*1.5+Math.sin(wTime*8)*2,0,TAU);ctx.stroke();ctx.restore();}
for(const e of enemies)if(e.tele&&!e.dead){const t=e.tele,k=clamp(t.t/t.dur,0,1),a=.18+.3*k;ctx.save();
if(t.kind==='line'){ctx.translate(t.x,t.y);ctx.rotate(t.ang);ctx.fillStyle='rgba(255,59,48,'+a+')';ctx.fillRect(0,-16,t.len,32);
ctx.strokeStyle='rgba(255,90,70,'+(.5+.4*Math.sin(wTime*20))+')';ctx.lineWidth=2;ctx.strokeRect(0,-16,t.len*k,32);}
else{ctx.fillStyle='rgba(255,176,32,'+a*.7+')';ctx.beginPath();ctx.arc(t.x,t.y,t.r,0,TAU);ctx.fill();
ctx.strokeStyle='rgba(255,176,32,'+(.6+.3*Math.sin(wTime*18))+')';ctx.lineWidth=3;ctx.beginPath();ctx.arc(t.x,t.y,t.r*k,0,TAU);ctx.stroke();}ctx.restore();}
ctx.fillStyle='#aed6f1';
for(const c of vis)for(const g of c.glints){if(g.x<L||g.x>R||g.y<T||g.y>B)continue;
ctx.globalAlpha=.18+.18*Math.sin(wTime*2+g.ph);ctx.fillRect(g.x-2.5,g.y-1,5,2);}
ctx.globalAlpha=1;
for(const r of ripples){const k=r.t/r.life;ctx.strokeStyle='rgba(174,214,241,'+(1-k)*.6+')';ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(r.x,r.y,r.r,r.r*.6,0,r.a0===undefined?0:r.a0,r.a1===undefined?TAU:r.a1);ctx.stroke();}
for(const k of pickups)drawPickup(k);
const objs=[];
for(const c of vis)for(const o of c.objs){if(o.dead||o.x<L-60||o.x>R+60||o.y<T-90||o.y>B+90)continue;objs.push(o);
if(o.kind==='tree'||o.kind==='cactus'){ctx.fillStyle='rgba(20,40,18,.42)';ctx.beginPath();ctx.ellipse(o.x+14,o.y+18,o.size*.95,o.size*.55,0,0,TAU);ctx.fill();}}
drawParts(false);
const rl=[];
for(const o of objs)rl.push({y:o.y,f:()=>drawObj(o)});
for(const e of enemies)rl.push({y:e.y,f:()=>e.isBoss?drawBoss(e):drawEnemy(e)});
if(mode!=='menu'&&player)rl.push({y:player.y,f:drawPlayer});
for(const g of grens)rl.push({y:g.y,f:()=>drawGren(g)});
rl.sort((a,b)=>a.y-b.y);for(const r of rl)r.f();
for(const d of drones){const x=player.x+Math.cos(d.a)*36,y=player.y+Math.sin(d.a)*36-6;
ctx.fillStyle='rgba(15,30,12,.4)';ctx.beginPath();ctx.ellipse(x,y+12,6,3,0,0,TAU);ctx.fill();
ctx.fillStyle='#1b3a4a';ctx.beginPath();ctx.arc(x,y,5,0,TAU);ctx.fill();ctx.strokeStyle='#3fd6ff';ctx.lineWidth=1.5;ctx.stroke();
ctx.fillStyle='#3fd6ff';ctx.beginPath();ctx.arc(x,y,2+Math.sin(wTime*8+d.a)*.6,0,TAU);ctx.fill();}
for(const b of bullets){
if(b.kind==='rocket'||b.kind==='launcher'){const a=Math.atan2(b.vy,b.vx);
ctx.strokeStyle='#f39c12';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(b.x-Math.cos(a)*12,b.y-Math.sin(a)*12);ctx.lineTo(b.x,b.y);ctx.stroke();
ctx.fillStyle=b.kind==='rocket'?'#c0392b':'#7a5a16';ctx.beginPath();ctx.arc(b.x,b.y,b.r,0,TAU);ctx.fill();ctx.strokeStyle='#ffd23f';ctx.lineWidth=1.5;ctx.stroke();}
else if(b.kind==='nova'||b.kind==='grav'){ctx.globalCompositeOperation='lighter';ctx.fillStyle=b.col;ctx.globalAlpha=.35;
ctx.beginPath();ctx.arc(b.x,b.y,b.r*2.2,0,TAU);ctx.fill();ctx.globalAlpha=1;ctx.beginPath();ctx.arc(b.x,b.y,b.r,0,TAU);ctx.fill();
ctx.strokeStyle=b.col;ctx.lineWidth=2;ctx.beginPath();ctx.arc(b.x,b.y,b.r+4+Math.sin(wTime*10)*2,0,TAU);ctx.stroke();ctx.globalCompositeOperation='source-over';}
else if(b.kind==='flame'){ctx.globalCompositeOperation='lighter';ctx.globalAlpha=Math.max(0,1-b.t/b.life)*.8;ctx.fillStyle=b.t/b.life<.4?'#ffd23f':'#ff6a2a';
ctx.beginPath();ctx.arc(b.x,b.y,b.r*(1+b.t/b.life*2),0,TAU);ctx.fill();ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';}
else if(b.kind==='bolt'){const a=Math.atan2(b.vy,b.vx);ctx.strokeStyle=b.col;ctx.lineWidth=2.4;
ctx.beginPath();ctx.moveTo(b.x-Math.cos(a)*11,b.y-Math.sin(a)*11);ctx.lineTo(b.x,b.y);ctx.stroke();
ctx.fillStyle='#eceff1';ctx.beginPath();ctx.arc(b.x,b.y,1.8,0,TAU);ctx.fill();}
else if(b.kind==='saw'){ctx.save();ctx.translate(b.x,b.y);ctx.rotate(wTime*14+(b.ph||0));ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.45;ctx.fillStyle='#ffb020';
ctx.beginPath();ctx.arc(0,0,b.r*1.9,0,TAU);ctx.fill();ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.fillStyle='#b8c2cc';ctx.beginPath();
for(let i=0;i<10;i++){const an=i*TAU/10,r=i%2?b.r:b.r*1.5;i?ctx.lineTo(Math.cos(an)*r,Math.sin(an)*r):ctx.moveTo(Math.cos(an)*r,Math.sin(an)*r);}ctx.closePath();ctx.fill();
ctx.fillStyle='#37474f';ctx.beginPath();ctx.arc(0,0,b.r*.45,0,TAU);ctx.fill();ctx.strokeStyle='#ffb020';ctx.lineWidth=1;ctx.stroke();ctx.restore();}
else if(b.kind==='acidblob'){const a=Math.atan2(b.vy,b.vx);ctx.globalCompositeOperation='lighter';ctx.fillStyle='rgba(168,216,79,.35)';ctx.beginPath();ctx.arc(b.x,b.y,b.r*2.3,0,TAU);ctx.fill();ctx.globalCompositeOperation='source-over';
ctx.fillStyle=b.col||'#a8d84f';ctx.beginPath();ctx.ellipse(b.x,b.y,b.r*(1+.2*Math.sin(wTime*14)),b.r*.9,a,0,TAU);ctx.fill();
ctx.fillStyle='#dfffb0';ctx.beginPath();ctx.arc(b.x-b.r*.3,b.y-b.r*.3,b.r*.35,0,TAU);ctx.fill();}
else if(b.kind==='harpoon'){const a=Math.atan2(b.vy,b.vx);if(player&&mode!=='menu'){ctx.strokeStyle='rgba(207,216,220,.5)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(player.x,player.y-6);ctx.lineTo(b.x,b.y);ctx.stroke();}
ctx.strokeStyle='#cfd8dc';ctx.lineWidth=2.4;ctx.beginPath();ctx.moveTo(b.x-Math.cos(a)*16,b.y-Math.sin(a)*16);ctx.lineTo(b.x,b.y);ctx.stroke();
ctx.save();ctx.translate(b.x,b.y);ctx.rotate(a);ctx.fillStyle='#eceff1';ctx.beginPath();ctx.moveTo(b.r*2.6,0);ctx.lineTo(-b.r,-b.r*1.2);ctx.lineTo(-b.r*.4,0);ctx.lineTo(-b.r,b.r*1.2);ctx.closePath();ctx.fill();ctx.restore();}
else if(b.kind==='ricochet'){const a=Math.atan2(b.vy,b.vx);ctx.globalCompositeOperation='lighter';ctx.strokeStyle='rgba(255,210,120,.75)';ctx.lineWidth=b.r*1.6;
ctx.beginPath();ctx.moveTo(b.x-Math.cos(a)*22,b.y-Math.sin(a)*22);ctx.lineTo(b.x,b.y);ctx.stroke();ctx.globalCompositeOperation='source-over';
ctx.fillStyle='#ffffff';ctx.beginPath();ctx.arc(b.x,b.y,b.r*1.1,0,TAU);ctx.fill();ctx.fillStyle='#ffd23f';ctx.beginPath();ctx.arc(b.x,b.y,b.r*.5,0,TAU);ctx.fill();}
else if(b.kind==='boomerang'){const ph=b.phase===undefined?clamp(b.t/(b.life||1),0,1):b.phase,a=wTime*10*(ph>.5?-1:1)+ph*TAU;ctx.save();ctx.translate(b.x,b.y);ctx.rotate(a);
ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.55;ctx.fillStyle=b.col||'#b06bff';ctx.beginPath();ctx.arc(0,0,b.r*2.4,0,TAU);ctx.fill();ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
ctx.strokeStyle=b.col||'#b06bff';ctx.lineWidth=b.r*.9;ctx.beginPath();ctx.arc(0,0,b.r*1.3,-2.3,2.3);ctx.stroke();ctx.strokeStyle='#e1befb';ctx.lineWidth=1;ctx.beginPath();ctx.arc(0,0,b.r*.75,-2,2);ctx.stroke();ctx.restore();}
else if(b.kind==='blackhole'){ctx.globalCompositeOperation='lighter';ctx.strokeStyle='#b06bff';ctx.lineWidth=1.5;
for(let i=0;i<3;i++){ctx.globalAlpha=.7-i*.2;const a=wTime*5+i*2;ctx.beginPath();ctx.arc(b.x,b.y,b.r*(1.3+i*.7),a,a+4);ctx.stroke();}ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
ctx.fillStyle='#05030a';ctx.beginPath();ctx.arc(b.x,b.y,b.r*1.2,0,TAU);ctx.fill();ctx.strokeStyle='rgba(176,107,255,.8)';ctx.lineWidth=1;ctx.stroke();}
else{ctx.strokeStyle=b.col;ctx.lineWidth=b.r*1.4;ctx.globalAlpha=.55;ctx.beginPath();ctx.moveTo(b.px,b.py);ctx.lineTo(b.x,b.y);ctx.stroke();ctx.globalAlpha=1;
if(b.kind==='plasma'||b.kind==='cryo'){ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.4;ctx.fillStyle=b.col;ctx.beginPath();ctx.arc(b.x,b.y,b.r*2,0,TAU);ctx.fill();ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';}
ctx.fillStyle=b.col;ctx.beginPath();ctx.arc(b.x,b.y,b.r,0,TAU);ctx.fill();}}
for(const f of meleeFx){const k=f.t/f.dur,r=f.range*(.5+.45*easeOut(k)),a0=f.dir-f.arc/2+f.arc*.35*k,col=f.col||'#8dff3a';
ctx.globalCompositeOperation='lighter';ctx.globalAlpha=(1-k)*.65;ctx.strokeStyle=col;ctx.lineWidth=7*(1-k)+2;
ctx.beginPath();ctx.arc(f.x,f.y,r,a0,a0+f.arc*.9);ctx.stroke();
ctx.globalAlpha=(1-k)*.3;ctx.lineWidth=2;ctx.beginPath();ctx.arc(f.x,f.y,r*.82,a0+.08,a0+f.arc*.82);ctx.stroke();
if(col==='#ff4fa0'){ctx.globalAlpha=(1-k)*.5;ctx.lineWidth=1.4;for(let i=0;i<4;i++){ctx.beginPath();ctx.arc(f.x,f.y,r*(.55+i*.15),a0,a0+f.arc*.9);ctx.stroke();}}
else if(f.range>=200){ctx.globalAlpha=(1-k)*.4;ctx.lineWidth=3;ctx.beginPath();ctx.arc(f.x,f.y,r*1.05,a0,a0+f.arc*.9);ctx.stroke();}
else{ctx.globalAlpha=(1-k)*.2;ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(f.x,f.y);ctx.arc(f.x,f.y,r,a0,a0+f.arc*.9);ctx.closePath();ctx.fill();}
ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';}
for(const s of eshots){const c1=s.friendly?'#9be7ff':'#6fd42c',c2=s.friendly?'#ffffff':'#c8ff6a';
ctx.fillStyle=c1;ctx.beginPath();ctx.arc(s.x,s.y,5+Math.sin(wTime*12+s.ph),0,TAU);ctx.fill();
ctx.fillStyle=c2;ctx.beginPath();ctx.arc(s.x-1,s.y-1,2,0,TAU);ctx.fill();}
for(const o of objs)if(o.kind==='tree')drawCanopy(o);
ctx.restore();
const tt=(wTime/240+.18)%1,sun=Math.sin(tt*TAU);
if(Math.abs(sun)<.3){ctx.fillStyle='rgba(255,110,40,'+(.3-Math.abs(sun))/.3*.09+')';ctx.fillRect(0,0,W,H);}
drawLight();
ctx.save();ctx.translate(W/2+shX,H/2+shY);ctx.scale(ZOOM,ZOOM);ctx.translate(-cam.x,-cam.y);ctx.globalCompositeOperation='lighter';
for(const b of beams){const k=b.life/b.max;ctx.globalAlpha=k;ctx.strokeStyle=b.col;ctx.lineWidth=b.w*k;
ctx.beginPath();ctx.moveTo(b.x1,b.y1);ctx.lineTo(b.x2,b.y2);ctx.stroke();ctx.strokeStyle='#ffffff';ctx.lineWidth=Math.max(1,b.w*k*.35);ctx.stroke();}
if(player&&player.beam&&mode==='play'){const bm=player.beam;ctx.globalAlpha=.85;ctx.strokeStyle='#ffb020';ctx.lineWidth=6+Math.sin(wTime*40)*1.5;
ctx.beginPath();ctx.moveTo(bm.x1,bm.y1);ctx.lineTo(bm.x2,bm.y2);ctx.stroke();ctx.strokeStyle='#fff3c4';ctx.lineWidth=2.2;ctx.stroke();}
for(const z of zaps){const k=z.life/z.max;ctx.globalAlpha=k;ctx.strokeStyle=z.col;ctx.lineWidth=2.6;ctx.beginPath();ctx.moveTo(z.x1,z.y1);
for(let i=1;i<5;i++){const t=i/5;ctx.lineTo(lerp(z.x1,z.x2,t)+rand(-9,9),lerp(z.y1,z.y2,t)+rand(-9,9));}
ctx.lineTo(z.x2,z.y2);ctx.stroke();ctx.strokeStyle='#fff';ctx.lineWidth=1;ctx.stroke();}
ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';drawParts(true);
for(const f of floats){const k=f.t/f.dur;ctx.globalAlpha=1-k*k;ctx.font='800 '+(f.big?17:13)+'px Rubik,sans-serif';ctx.textAlign='center';
ctx.strokeStyle='rgba(6,12,7,.85)';ctx.lineWidth=3;ctx.strokeText(f.txt,f.x,f.y);ctx.fillStyle=f.col;ctx.fillText(f.txt,f.x,f.y);}
ctx.globalAlpha=1;ctx.restore();
if(flashFx>0){ctx.globalAlpha=Math.min(.6,flashFx);ctx.fillStyle=flashCol;ctx.fillRect(0,0,W,H);ctx.globalAlpha=1;}
if(mode!=='menu')drawHUD();}
function drawLight(){const dk=darkness();if(dk<.03)return;
if(S.settings.quality==='low'){ctx.fillStyle='rgba(9,13,36,'+dk*.8+')';ctx.fillRect(0,0,W,H);return;}
const lw=Math.ceil(W*.5),lh=Math.ceil(H*.5);
if(lcv.width!==lw||lcv.height!==lh){lcv.width=lw;lcv.height=lh;}
lx.setTransform(1,0,0,1,0,0);lx.globalCompositeOperation='source-over';lx.fillStyle='rgba(9,13,36,'+dk+')';lx.fillRect(0,0,lw,lh);
lx.globalCompositeOperation='destination-out';
const punch=(wx,wy,r,i,soft)=>{const s=w2s(wx,wy),x=s.x*.5,y=s.y*.5,R=r*ZOOM*.5;
if(x<-R||x>lw+R||y<-R||y>lh+R)return;
const g=lx.createRadialGradient(x,y,R*(soft?.06:.12),x,y,R),a=clamp(i,0,1);
if(soft){g.addColorStop(0,'rgba(0,0,0,'+a+')');g.addColorStop(.38,'rgba(0,0,0,'+(a*.82)+')');g.addColorStop(.52,'rgba(0,0,0,'+(a*.38)+')');g.addColorStop(.78,'rgba(0,0,0,'+(a*.12)+')');g.addColorStop(1,'rgba(0,0,0,0)');}
else{g.addColorStop(0,'rgba(0,0,0,'+a+')');g.addColorStop(1,'rgba(0,0,0,0)');}
lx.fillStyle=g;lx.beginPath();lx.arc(x,y,R,0,TAU);lx.fill();};
if(mode==='menu')punch(cam.x,cam.y,520,.75,true);else punch(player.x,player.y,480+Math.sin(wTime*7)*6,.96,true);
for(const L of lights)punch(L.x,L.y,L.r*(.6+.4*(L.t/L.dur)),L.i*(1-L.t/L.dur));
for(const b of bullets)if(b.kind==='rocket'||b.kind==='nova'||b.kind==='grav'||b.kind==='plasma'||b.kind==='saw'||b.kind==='ricochet'||b.kind==='boomerang'||b.kind==='acidblob'||b.kind==='blackhole')punch(b.x,b.y,90,.7);
for(const g of grens)punch(g.x,g.y,50,.4+.3*Math.sin(wTime*14));
for(const s of eshots)punch(s.x,s.y,45,.5);
for(const z of pools)punch(z.x,z.y,z.r*1.6,z.type==='fire'?.55:.25);
for(const v of vorts)punch(v.x,v.y,v.r,v.kind==='blackhole'?.25:.5);
if(typeof nukes!=='undefined')for(const n of nukes)if(!n.dead)punch(n.tx===undefined?n.x:n.tx,n.ty===undefined?n.y:n.ty,240,.3+.15*Math.sin(wTime*12));
for(const b of beams)punch(b.x2,b.y2,80,.5);
if(player&&player.beam)punch(player.beam.x2,player.beam.y2,90,.6);
for(const e of enemies){if(e.isBoss)punch(e.x,e.y,120,.45);else if(e.wind>0)punch(e.x,e.y,65,.5);}
for(const c of chunks.values())for(const o of c.objs){if(o.dead)continue;
if(o.kind==='fire'&&dist2(o.x,o.y,cam.x,cam.y)<810000)punch(o.x,o.y,170+Math.sin(wTime*8+o.ph)*10,.85);
else if(o.kind==='lamp'&&!o.broken&&o.hp>0&&dist2(o.x,o.y,cam.x,cam.y)<810000)punch(o.x,o.y-o.h,150,.7);}
ctx.drawImage(lcv,0,0,W,H);}
function drawHUD(){const s=uiS;ctx.textAlign='left';ctx.textBaseline='alphabetic';const hw=210*s;
ctx.fillStyle='rgba(9,16,10,.74)';rr(ctx,14,14,hw,70*s,12*s);ctx.fill();ctx.strokeStyle='rgba(63,100,70,.9)';ctx.lineWidth=1.5;ctx.stroke();
ctx.font='800 '+(10*s)+'px Rubik,sans-serif';ctx.fillStyle='#9db498';ctx.fillText('ЗДОРОВЬЕ',26,30*s);
const pct=clamp(player.hp/player.maxhp,0,1),bx=26,by=36*s,bw=hw-72*s,bh=12*s;
ctx.fillStyle='rgba(6,12,7,.9)';rr(ctx,bx,by,bw,bh,5*s);ctx.fill();
if(pct>0){ctx.fillStyle=pct>.5?'#46e08a':pct>.25?'#ffb020':'#ff4757';rr(ctx,bx,by,Math.max(4,bw*pct),bh,5*s);ctx.fill();
if(player.flash>0){ctx.globalAlpha=player.flash*3;ctx.fillStyle='#fff';rr(ctx,bx,by,Math.max(4,bw*pct),bh,5*s);ctx.fill();ctx.globalAlpha=1;}}
ctx.font='800 '+(12*s)+'px Rubik,sans-serif';ctx.fillStyle='#e9f3e2';ctx.textAlign='right';ctx.fillText(Math.ceil(player.hp)+'/'+player.maxhp,14+hw-12,by+bh-1);ctx.textAlign='left';
const dby=52*s,dp=1-clamp(player.dashCd/st.dashCd,0,1);
ctx.fillStyle='rgba(6,12,7,.9)';rr(ctx,bx,dby,bw,6*s,3*s);ctx.fill();
ctx.fillStyle=dp>=1?'#3fd6ff':'rgba(63,214,255,.45)';rr(ctx,bx,dby,Math.max(3,bw*dp),6*s,3*s);ctx.fill();
ctx.font='700 '+(8.5*s)+'px Rubik,sans-serif';ctx.fillStyle=dp>=1?'#3fd6ff':'#6c8167';ctx.fillText('РЫВОК',bx+bw+8,dby+6*s);
const xby=64*s,xp=clamp(S.account.xp/xpNeed(S.account.level),0,1);
ctx.fillStyle='rgba(6,12,7,.9)';rr(ctx,bx,xby,bw,5*s,2.5*s);ctx.fill();ctx.fillStyle='#3fd6ff';rr(ctx,bx,xby,Math.max(2,bw*xp),5*s,2.5*s);ctx.fill();
ctx.fillStyle='#3fd6ff';ctx.fillText('УР.'+S.account.level,bx+bw+8,xby+5*s);
const mobRadar=run&&(isTouch||W<=760);
const isLand=W>H;
const rRad=(mobRadar?(H<440?54:62):90)*s;
const ids=Object.keys(build);
if(ids.length){const startX=mobRadar?22+rRad*2:16,maxX=mobRadar?(isLand?Math.min(W*.48,14+hw+110*s):14+hw+54*s):14+hw-26*s;let cxp=startX,cyp=14+70*s+10;
for(let i=0;i<ids.length&&i<18;i++){const u=UPG.find(x=>x.id===ids[i]);if(!u)continue;
const col=u.r==='e'?'#b06bff':u.r==='r'?'#3fd6ff':'#5dc22a';
ctx.fillStyle='rgba(9,16,10,.8)';rr(ctx,cxp,cyp,26*s,26*s,7*s);ctx.fill();ctx.strokeStyle=col;ctx.lineWidth=1.2;ctx.stroke();
ctx.font=(13*s)+'px system-ui,sans-serif';ctx.textAlign='center';ctx.fillStyle='#e9f3e2';ctx.fillText(u.i,cxp+13*s,cyp+18*s);
if(build[u.id]>1){ctx.font='800 '+(8*s)+'px Rubik,sans-serif';ctx.fillStyle=col;ctx.fillText(build[u.id],cxp+21*s,cyp+9*s);}
ctx.textAlign='left';cxp+=30*s;if(cxp>maxX){cxp=startX;cyp+=30*s;}}}
if(run){const rx=W-16;let ry=76;ctx.textAlign='right';
const pw=Math.min(210*s,W*.46),ph=112*s+18;
ctx.fillStyle='rgba(9,16,10,.74)';rr(ctx,W-8-pw,60,pw,ph,10*s);ctx.fill();ctx.strokeStyle='rgba(63,100,70,.9)';ctx.lineWidth=1.5;ctx.stroke();
ctx.font=(19*s)+'px "Russo One",Rubik,sans-serif';ctx.fillStyle=isBossWave(run.wave)?'#ff5d40':'#ffb020';ctx.fillText('ВОЛНА '+run.wave,rx,ry);ry+=17*s;
ctx.font='700 '+(11*s)+'px Rubik,sans-serif';
if(run.phase==='inter'){ctx.fillStyle='#3fd6ff';ctx.fillText('следующая через '+Math.ceil(run.phaseT)+'с',rx,ry);}
else{ctx.fillStyle='#9db498';ctx.fillText('осталось: '+(enemies.filter(e=>!e.demo).length+run.toSpawn),rx,ry);}
ry+=22*s;ctx.font='800 '+(16*s)+'px Rubik,sans-serif';ctx.fillStyle='#8dff3a';ctx.fillText(String(run.score),rx,ry);
ctx.font='700 '+(9.5*s)+'px Rubik,sans-serif';ctx.fillStyle='#6c8167';ctx.fillText('СЧЁТ',rx,ry+11*s);ry+=28*s;
ctx.font='700 '+(12*s)+'px Rubik,sans-serif';ctx.fillStyle='#e9f3e2';ctx.fillText('☠ '+run.kills,rx,ry);ry+=17*s;
ctx.fillStyle='#9db498';ctx.fillText(fmtTime(run.time),rx,ry);ry+=17*s;
const di=dayInfo();ctx.fillStyle=di[1];ctx.font='700 '+(10.5*s)+'px Rubik,sans-serif';ctx.fillText(di[0],rx,ry);ctx.textAlign='left';
if(run.boss&&!run.boss.dead){const b=run.boss,bwid=Math.min(420,W*(isLand&&W<850?.38:W<720?.86:.5)),bxp=(W-bwid)/2,byp=(!isLand&&W<720)?102:18;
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
for(const e of enemies){const dx=(e.x-player.x)/950*r,dy=(e.y-player.y)/950*r;if(dx*dx+dy*dy>r*r)continue;
ctx.fillStyle=e.isBoss?e.col:e.elite?'#ffd23f':e.type==='brute'?'#ff5d5d':e.type==='spitter'?'#b06bff':'#ff8a70';
ctx.beginPath();ctx.arc(rx+dx,ry+dy,e.isBoss?4.5:e.type==='brute'?3:2,0,TAU);ctx.fill();}
for(const k of pickups){const dx=(k.x-player.x)/950*r,dy=(k.y-player.y)/950*r;if(dx*dx+dy*dy>r*r)continue;
ctx.fillStyle=k.kind==='medkit'?'#46e08a':'#ffb020';ctx.beginPath();ctx.arc(rx+dx,ry+dy,1.8,0,TAU);ctx.fill();}
ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(rx,ry,2.2,0,TAU);ctx.fill();}

if(banner){const k=banner.t/banner.dur,a=k<.12?k/.12:k>.82?(1-k)/.18:1,y=H*.22-(k<.12?(1-k/.12)*24:0);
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
if(mode==='dying'){ctx.fillStyle='rgba(60,5,8,'+clamp(deathT/1.35,0,1)*.5+')';ctx.fillRect(0,0,W,H);}}

function gunIcon(cnv,w,scale){const c=cnv.getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,cnv.width,cnv.height);
c.save();c.translate(cnv.width*.34,cnv.height*.55);c.scale(scale,scale);drawGun(c,w,0);c.restore();}
function skinPrev(cnv,sk){const c=cnv.getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,cnv.width,cnv.height);
c.save();c.translate(cnv.width/2,cnv.height*.68);c.scale(2.1,2.1);drawDude(c,sk,.7,-.35,{w:WMAP[S.loadout[0]]||WEAPONS[0],rel:0,muz:0,water:false,flash:0});c.restore();}
function skinAvatar(cnv,sk){
  const c=cnv.getContext('2d'),w=cnv.width||34,h=cnv.height||34;
  c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,w,h);
  c.save();c.translate(w/2,h*1.06);c.scale(1.1,1.1);
  drawDude(c,sk||SKINS[0],.7,-.35,{w:null,rel:0,muz:0,water:false,flash:0});
  c.restore();
}
