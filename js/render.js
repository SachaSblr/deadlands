"use strict";

// SEC: безопасное получение canvas — при отсутствии #cv игра не должна падать
const cv=document.getElementById('cv');
if(!cv)console.error('canvas #cv not found');
const screenCtx=cv?cv.getContext('2d'):null,lcv=document.createElement('canvas'),lx=lcv.getContext('2d');
let ctx=screenCtx;
// SEC: общий безопасный указатель на canvas для других модулей (input.js и т.п.)
window.__cv=cv||null;
let lastHoundLockState=null,lastHoundLockBar=null,lastHoundLockFirst=null;

function shade(hex,f){const h=hex.replace('#','');return 'rgb('+clamp(Math.round(parseInt(h.substr(0,2),16)*f),0,255)+','+clamp(Math.round(parseInt(h.substr(2,2),16)*f),0,255)+','+clamp(Math.round(parseInt(h.substr(4,2),16)*f),0,255)+')';}
function poly(c,pts,fill,stroke,lw){c.beginPath();for(let i=0;i<pts.length;i++){const p=pts[i];if(i)c.lineTo(p[0],p[1]);else c.moveTo(p[0],p[1]);}c.closePath();if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=lw||1;c.stroke();}}
function ln(c,x1,y1,x2,y2,col,lw){c.strokeStyle=col;c.lineWidth=lw||1;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();}
function cir(c,x,y,r,fill,stroke,lw){c.beginPath();c.arc(x,y,r,0,TAU);if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=lw||1;c.stroke();}}
function glowC(c,x,y,r,col,a){c.save();c.globalCompositeOperation='lighter';c.globalAlpha=a===undefined?.55:a;c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();c.restore();}
function gripC(c,x,y,w,h,ang,dk,wood){c.save();c.translate(x,y);c.rotate(ang||0);const base=wood||dk;
poly(c,[[-w*.5,0],[w*.5,0],[w*.43,h],[-w*.37,h]],base,shade(dk,1.35),.7);
poly(c,[[-w*.5,0],[-w*.26,0],[-w*.19,h],[-w*.37,h]],shade(dk,.62));
ln(c,-w*.34,1,w*.3,1,shade(base,1.4),.6);
for(let i=1;i<5;i++){const yy=i*h/5;ln(c,-w*.42,yy,w*.35,yy-.5,shade(base,.6),.45);}
c.restore();}
function trigC(c,x,y,s,col){c.strokeStyle=col;c.lineWidth=1;c.beginPath();c.moveTo(x-2.4*s,y);c.quadraticCurveTo(x,y+4.6*s,x+2.8*s,y);c.stroke();
c.beginPath();c.moveTo(x-.7*s,y+.4*s);c.lineTo(x+.5*s,y+2.5*s);c.stroke();}
function haftC(c,x1,x2,y,h,wood,dk,wrap){poly(c,[[x1,y-h*.5],[x2,y-h*.42],[x2,y+h*.42],[x1,y+h*.5]],wood,shade(dk,1.3),.7);
ln(c,x1+1,y-h*.25,x2-1,y-h*.3,shade(wood,1.35),.7);
if(wrap){for(let i=0;i<5;i++){const x=x1+1+i*2.2;ln(c,x,y-h*.5,x+1.8,y+h*.5,shade(dk,.7),.8);}}}
function coilC(c,x,y,r,col,n){c.strokeStyle=col||'#c98b45';c.lineWidth=1.1;for(let i=0;i<(n||3);i++){c.beginPath();c.ellipse(x+i*r*.48,y,r*.3,r,0,0,TAU);c.stroke();}}
function cellC(c,x,y,w,h,col){c.fillStyle='#0b1118';rr(c,x,y,w,h,1.2);c.fill();c.fillStyle=col;c.globalAlpha=.85;rr(c,x+1,y+1,w-2,h-2,1);c.fill();c.globalAlpha=1;
ln(c,x+1.4,y+1.4,x+w-1.4,y+1.4,shade(col,1.5),.6);}
function ventsC(c,x,y,w,h,col,n){for(let i=0;i<(n||4);i++)ln(c,x+i*w/(n||4),y,x+i*w/(n||4),y+h,col,.6);}
function scopeC(c,x,y,w,h,gl){c.fillStyle='#0f1710';rr(c,x,y,w,h,1.2);c.fill();c.strokeStyle='#44515a';c.lineWidth=.7;c.stroke();
c.fillStyle='#1b2b33';rr(c,x+w-2,y+1,2,h-2,.7);c.fill();c.fillStyle=gl;c.globalAlpha=.9;c.fillRect(x+w-1.6,y+2,1.2,h-4);c.globalAlpha=1;
rr(c,x+w*.25,y+h,w*.18,2,.6);c.fillStyle='#44515a';c.fill();}
function drawMelee(c,w,rel,sw,side){const g=w.g||{},L=g.len||22,col=g.col||'#b8c2cc',dk=g.dark||'#3a2a18',gl=g.glow||col,B=g.bw||6,W=g.w||4,st=g.style||w.id;
c.save();if(rel)c.rotate(rel*.5);if(sw){const k=easeOut(clamp(sw,0,1));c.rotate((-1.15+k*2.3)*(side||1));}
if(st==='pick'){haftC(c,-L*.35,L*.75,0,3.4,dk,shade(dk,.6),true);
const x=L*.58,H=L*.34;
poly(c,[[x-2,-2],[x+2,-H*.3],[x+1,-H*.76],[x-3.8,-H],[x-5.6,-H*.74],[x-4,-H*.35]],col,shade(dk,1.15),.8);
poly(c,[[x-4,H*.3],[x-3.4,H*.78],[x+4,H*.78],[x+5,H*.46],[x+2,H*.16]],shade(col,.9),shade(dk,1.15),.8);
ln(c,x-3.4,H*.72,x+3.6,H*.72,shade(col,1.45),.8);
rr(c,x-2.3,-3.3,4.6,6.6,1.8);c.fillStyle=shade(dk,.8);c.fill();c.strokeStyle=shade(col,1.25);c.lineWidth=1;c.stroke();cir(c,x,0,1.3,gl);}
else if(st==='hammer'){haftC(c,-L*.38,L*.88,0,4,dk,shade(dk,.6),true);
rr(c,-L*.34,-3,L*.2,6,2);c.fillStyle=shade(dk,1.18);c.fill();
const x1=L*.54,x2=L*.83,b=B*.5;
poly(c,[[x1,-b+1],[x1+2,-b],[x2-2,-b],[x2,-b+1.6],[x2,b-1.6],[x2-2,b],[x1+2,b],[x1,b-1]],col,shade(dk,1.2),1);
c.fillStyle=shade(col,1.35);c.fillRect(x1+2,-b+.7,x2-x1-4,1.1);
rr(c,x1-5,-b-1,4,b*2+2,1);c.fillStyle=shade(col,.82);c.fill();c.strokeStyle=shade(dk,1.3);c.lineWidth=.8;c.stroke();
ln(c,x2-1,-b+2,x2-1,b-2,shade(col,1.5),.8);}
else if(st==='axe'){c.beginPath();c.moveTo(-L*.34,1.8);c.quadraticCurveTo(L*.3,2.4,L*.82,-1.2);c.lineTo(L*.82,-4.4);c.quadraticCurveTo(L*.28,-.4,-L*.34,-1.4);c.closePath();
c.fillStyle=dk;c.fill();c.strokeStyle=shade(dk,1.35);c.lineWidth=.7;c.stroke();
c.strokeStyle=shade(dk,1.5);c.lineWidth=.7;c.beginPath();c.moveTo(-L*.3,-.5);c.quadraticCurveTo(L*.28,.3,L*.78,-3.6);c.stroke();
poly(c,[[L*.38,-3],[L*.5,-6],[L*.82,-9],[L*1,-5.5],[L*.94,0],[L*1,5.5],[L*.82,9],[L*.5,6],[L*.38,3]],col,shade(dk,1.2),.9);
rr(c,L*.34,-4,L*.11,8,1);c.fillStyle=shade(col,.75);c.fill();c.strokeStyle=shade(dk,1.2);c.lineWidth=.7;c.stroke();
poly(c,[[L*.47,-6.4],[L*.62,-7.8],[L*.7,-6.6],[L*.56,-5.6]],shade(col,1.2));
c.strokeStyle=shade(col,1.5);c.lineWidth=.9;c.beginPath();c.moveTo(L*.96,-5.2);c.quadraticCurveTo(L*1.02,0,L*.94,4.8);c.stroke();}
else if(st==='bat'){poly(c,[[-L*.08,-1.8],[L*.7,-3.4],[L*.92,-2.5],[L*.92,2.5],[L*.7,3.4],[-L*.08,1.8]],col,shade(dk,1.25),.8);
ln(c,L*.02,-1.6,L*.86,-2.6,shade(col,1.45),.8);
for(let i=0;i<4;i++){const x=-L*.3+i*2.6;ln(c,x,-2.1,x+1.8,2.1,'#15181b',1.5);}
for(const p of[[L*.67,-2.5,-1],[L*.77,2.6,1],[L*.85,-2,1],[L*.9,1.5,-1],[L*.73,0,1]]){ln(c,p[0],p[1],p[0]+1.5,p[2]*2.2,'#cfd8dc',1);cir(c,p[0]+1.6,p[1]+p[2]*2.2,.9,'#eceff1');}}
else if(st==='machete'){haftC(c,-L*.3,L*.04,0,4.2,dk,shade(dk,.65),true);
rr(c,L*.02,-4.6,2.4,9.2,1);c.fillStyle=shade(dk,1.25);c.fill();
poly(c,[[L*.06,-2.2],[L*.7,-4.2],[L*1.02,-1.6],[L*.9,3.6],[L*.06,2.2]],col,shade(dk,1.2),.8);
ln(c,L*.1,2,L*.88,3.2,shade(col,1.6),1);ln(c,L*.12,-1,L*.76,-3,shade(col,.65),.7);
cir(c,L*.03,0,1.2,gl);}
else if(st==='sword'){haftC(c,-L*.3,L*.05,0,3.8,dk,shade(dk,.6),true);
for(let i=0;i<5;i++){const x=-L*.27+i*L*.06;ln(c,x,-1.8,x+2.4,1.8,shade(dk,1.7),.55);ln(c,x,1.8,x+2.4,-1.8,shade(dk,1.7),.55);}
cir(c,L*.05,0,3.6,shade(dk,1.2),gl,1.1);
poly(c,[[L*.08,-2.6],[L*.8,-2.1],[L*1.08,0],[L*.8,1.8],[L*.08,2.6]],col,shade(dk,1.2),.8);
ln(c,L*.11,2.1,L*1.04,.4,shade(col,1.6),.9);ln(c,L*.12,-.6,L*.9,-1.1,shade(col,.62),.6);}
else if(st==='chainsaw'){c.strokeStyle=dk;c.lineWidth=3;c.beginPath();c.moveTo(-L*.2,-3);c.quadraticCurveTo(-L*.05,-11,L*.2,-5);c.stroke();
rr(c,-L*.16,-4.4,L*.4,8.8,2);c.fillStyle=dk;c.fill();ventsC(c,-L*.12,-3.4,L*.32,6.8,shade(col,1.2),5);
poly(c,[[L*.2,-4.6],[L*.34,-3.4],[L*.34,3.4],[L*.2,4.6]],shade(col,1.1),shade(dk,1.2),.8);
rr(c,L*.32,-3.1,L*.72,6.2,1.5);c.fillStyle='#8c9498';c.fill();
c.strokeStyle=shade(col,1.4);c.lineWidth=1;c.beginPath();c.moveTo(L*.36,-3.1);c.quadraticCurveTo(L*1.06,0,L*.36,3.1);c.stroke();
for(let i=0;i<11;i++){const x=L*(.36+i*.065);ln(c,x,-3.1,x+1.6,-4.7,'#dfe8ec',.9);ln(c,x,3.1,x+1.6,4.7,'#dfe8ec',.9);}
cir(c,L*.7,0,1.8,dk,gl,.8);glowC(c,L*.7,0,3,gl,.35);}
else if(st==='shield'){const b=B;poly(c,[[-L*.28,-b*.7],[L*.2,-b],[L*.74,-b*.9],[L*.98,0],[L*.74,b*.9],[L*.2,b],[-L*.28,b*.7]],col,shade(dk,1.2),1.2);
poly(c,[[-L*.22,-b*.55],[L*.16,-b*.78],[L*.68,-b*.7],[L*.84,0],[L*.68,b*.7],[L*.16,b*.78],[-L*.22,b*.55]],shade(col,1.18),null,0);
for(let i=0;i<3;i++)ln(c,L*(.02+i*.22),-b*.72,L*(.04+i*.24),b*.72,shade(dk,1.4),.8);
rr(c,L*.38,-b*.16,L*.36,b*.32,1);c.fillStyle='#0b1118';c.fill();c.strokeStyle=gl;c.lineWidth=.9;c.stroke();
cir(c,L*.02,0,b*.24,shade(dk,.9),shade(col,1.4),.9);
c.save();c.globalAlpha=.55+.25*Math.sin(wTime*4);poly(c,[[-L*.28,-b*.7],[L*.2,-b],[L*.74,-b*.9],[L*.98,0],[L*.74,b*.9],[L*.2,b],[-L*.28,b*.7]],null,gl,2);c.restore();}
else if(st==='lightsaber'){
const charged=typeof player!=='undefined'&&player&&(player.saberCharge||0)>=12,vib=Math.sin(wTime*46)*.55;
const x0=L*.12,x1=L*1.05,c1=charged?'#ff4fa0':col,c2=charged?'#ffd23f':'#ffffff';
haftC(c,-L*.34,L*.02,0,3.6,'#c7d0d6',dk,true);
for(let i=0;i<4;i++){const gx=-L*.3+i*L*.055;ln(c,gx,-2.1,gx+1.4,2.1,'#1a2228',.9);ln(c,gx,2.1,gx+1.4,-2.1,'#1a2228',.9);}
cir(c,-L*.02,0,1.7,'#ffd23f','#8a6a12',.7);
poly(c,[[x0-3,-3.2],[x0+1.6,-4],[x0+3.6,-2],[x0+3.6,2],[x0+1.6,4],[x0-3,3.2]],'#9aa7ae','#263238',.8);
c.save();c.globalCompositeOperation='lighter';
c.globalAlpha=.46+.14*Math.sin(wTime*8);c.fillStyle=c1;rr(c,x0-3,-W*1.7,(x1-x0)+7,W*3.4,W*1.7);c.fill();
c.globalAlpha=.32;c.fillStyle=c2;rr(c,x0-1,-W*1.2,(x1-x0)+4,W*2.4,W*1.2);c.fill();
c.restore();
c.fillStyle='#ffffff';rr(c,x0,-W*.42,(x1-x0),W*.84,W*.42);c.fill();
ln(c,x0+2,vib-1.1,x1-1,vib-1.1,c2,.85);ln(c,x0+2,-vib+1.1,x1-1,-vib+1.1,c1,.85);}
else{poly(c,[[-L*.3,-W*.5],[L*.9,-W*.5],[L,W*.1],[L*.9,W*.5],[-L*.3,W*.5]],col,shade(dk,1.2),.8);gripC(c,-L*.2,W*.5,4,8,0,dk,dk);}
c.restore();}
function drawNadeIcon(c,w){const g=w.g||{},st=g.style||w.nadeType||'frag',col=g.col||'#8dff3a';c.save();
if(st==='frag'){c.fillStyle='#1e8449';c.beginPath();c.ellipse(4,0,6,6,0,0,TAU);c.fill();c.strokeStyle='#145a32';c.lineWidth=1;c.stroke();
for(let i=0;i<4;i++)ln(c,4-5+i*2.6,-4.8,4-5+i*2.6,4.8,shade('#1e8449',.62),.5);
c.strokeStyle='#a9b5af';c.lineWidth=1.1;c.beginPath();c.arc(1,-7,2.6,0,TAU);c.stroke();
ln(c,3,-6.5,6.5,-8.4,'#cfd8dc',.9);rr(c,4,-8.6,3.2,1.6,.6);c.fillStyle='#7f8c8d';c.fill();
c.fillStyle=shade('#1e8449',1.4);c.beginPath();c.ellipse(2,-2,1.8,2.4,-.5,0,TAU);c.fill();}
else if(st==='molotov'){c.save();c.translate(4,0);c.rotate(-.16);
c.fillStyle='#5a7a2e';rr(c,-4,-5,8,12,2.4);c.fill();c.strokeStyle='#263a16';c.lineWidth=.8;c.stroke();
c.fillStyle=col;rr(c,-3,-1,6,7,1.8);c.fill();c.fillStyle='#6b8e23';rr(c,-2,-8,4,4,1);c.fill();
c.fillStyle='#7a4a22';rr(c,-2.6,-9.6,5.2,2.6,1);c.fill();
glowC(c,0,-11,4.2,'#ff6a2a',.5);const f=Math.sin(wTime*8)*.7;
poly(c,[[-2,-9.4],[-1.2,-13-f],[0,-10.6],[1.4,-14+f],[2.4,-9.4]],'#ffd23f');c.restore();}
else if(st==='cryo'){c.fillStyle='rgba(155,231,255,.22)';c.beginPath();c.ellipse(4,0,8,9,0,0,TAU);c.fill();
c.strokeStyle='#dffaff';c.lineWidth=1;c.stroke();
poly(c,[[4,-8],[10,-1],[4,8],[-2,-1]],col,'#eaffff',.9);
poly(c,[[4,-8],[4,8],[-2,-1]],shade(col,1.35));
ln(c,-2,-1,10,-1,'#ffffff',.7);ln(c,4,-8,4,8,'#ffffff',.5);
for(const p of[[-1,-5],[9,3],[4,-7]])cir(c,p[0],p[1],.8,'#ffffff');}
else if(st==='acid'){c.fillStyle='#3d5a1a';rr(c,0,-8,7,5,1.2);c.fill();c.fillStyle='#263d12';c.beginPath();c.ellipse(4,2,6.6,6.2,0,0,TAU);c.fill();
c.strokeStyle=shade(col,.55);c.lineWidth=.9;c.stroke();c.fillStyle=col;c.beginPath();c.ellipse(4,3,5.4,4.8,0,0,TAU);c.fill();
c.strokeStyle='#dfffb0';c.lineWidth=.7;c.beginPath();c.moveTo(-1,1);c.quadraticCurveTo(2,-.2,4,1);c.quadraticCurveTo(7,2.2,9,.8);c.stroke();
for(const p of[[2,2,1],[6,4,1.3],[4,-1,.8],[7,0,.7]])cir(c,p[0],p[1],p[2],'#e6ffb0',null,0);}
else if(st==='mine'){ln(c,-1,4,-4,8,'#4b5038',1.8);ln(c,9,4,12,8,'#4b5038',1.8);
poly(c,[[-2,-2],[4,-6],[11,-2],[11,3],[4,6],[-2,3]],'#3a3f28',col,1.2);
ln(c,4,-5,4,5,shade(col,1.1),.8);ln(c,0,-2,9,-2,shade(col,1.1),.6);
poly(c,[[3,-2],[6,-4],[9,-2],[6,0]],'#111');cir(c,6,-2,1.9,Math.sin(wTime*9)>0?'#ff5040':'#7a1512');}
else if(st==='cluster'){rr(c,-1,-7,9,14,2.5);c.fillStyle='#1e8449';c.fill();c.strokeStyle='#145a32';c.lineWidth=.9;c.stroke();
for(const p of[[0,-3,2.4],[6,-4,2.2],[2,2,2.6],[7,1,2]]){cir(c,p[0],p[1],p[2],col,shade(col,.55),.7);cir(c,p[0]-.6,p[1]-.7,.6,'#e6ffb0');}
ln(c,1,-5,7,4,'#b0b7ac',.8);ln(c,7,-4,1,4,'#b0b7ac',.8);}
else if(st==='decoy'){c.fillStyle='#24343a';rr(c,0,4,8,4,1);c.fill();ln(c,4,4,4,7,'#5ce1e6',1);
c.save();c.globalAlpha=.55+.25*Math.sin(wTime*5);c.fillStyle='#5ce1e6';cir(c,4,-6,2.2,'#5ce1e6');
poly(c,[[4,-4],[7,1],[6,4],[2,4],[1,1]],'#5ce1e6');c.strokeStyle='#dffaff';c.lineWidth=.8;
c.beginPath();c.ellipse(4,-1,7,7.6,0,0,TAU);c.stroke();c.globalAlpha=.35;c.beginPath();c.ellipse(4,-1,9.2,9.4,0,0,TAU);c.stroke();c.restore();}
else if(st==='orbital'){
const pulse=.5+.5*Math.sin(wTime*7);
c.save();c.globalCompositeOperation='lighter';c.strokeStyle=col;c.globalAlpha=.3+.2*pulse;c.lineWidth=.85;
c.beginPath();c.ellipse(3,-1,10,5.4,-.35,0,TAU);c.stroke();
c.beginPath();c.ellipse(3,-1,10,5.4,.65,0,TAU);c.stroke();c.restore();
c.fillStyle='#24343b';rr(c,1.5,-4.5,5,9,1.4);c.fill();c.strokeStyle='#6f8792';c.lineWidth=.8;c.stroke();
ln(c,4,-4.5,4,-11.5,'#a9c0ca',1.1);ln(c,2,-8.5,6,-8.5,'#a9c0ca',.9);ln(c,2.6,-10.6,5.4,-10.6,'#a9c0ca',.9);
glowC(c,4,-1,5.5,col,.4+pulse*.25);cir(c,4,-1,2.4,'#dff6ff',col,1);cir(c,4,-1,.9,'#ffffff');
c.save();c.globalCompositeOperation='lighter';c.globalAlpha=.5+.4*pulse;c.fillStyle='#ffffff';c.beginPath();c.arc(4,-11.5,1.4,0,TAU);c.fill();c.restore();}
else if(st==='nuke'){c.fillStyle='#2b3236';rr(c,-2,-8,12,16,2.4);c.fill();c.strokeStyle='#5a6266';c.lineWidth=.9;c.stroke();
c.fillStyle='#111';c.fillRect(-2,-3,12,2);c.fillStyle=col;c.globalAlpha=.7;c.fillRect(-1.6,-2.6,11.2,.6);c.globalAlpha=1;
for(let i=0;i<3;i++)c.fillRect(-1+i*4.2,5,2,1.4);
c.fillStyle=col;for(let i=0;i<3;i++){const a=i*TAU/3;c.beginPath();c.moveTo(4,-1);c.arc(4,-1,4,a-.48,a+.48);c.closePath();c.fill();}
cir(c,4,-1,1.4,'#111');cir(c,10,-6,1.1,Math.sin(wTime*10)>0?'#ff5040':'#ffd23f');}
else{cir(c,4,0,6,'#1e8449','#145a32',1.1);rr(c,3,-8,2,3,1);c.fillStyle='#0e3d22';c.fill();}
c.restore();}
function drawEnergyBase(c,g){const L=g.len||22,col=g.col||'#3fd6ff',dk=g.dark||'#14203a',gl=g.glow||col;
poly(c,[[-L*.32,-3.2],[L*.26,-3.8],[L*.4,0],[L*.26,3.8],[-L*.32,3.2]],dk,shade(dk,1.55),1);
poly(c,[[-L*.24,-2.7],[L*.16,-3.1],[L*.28,0],[L*.16,3.1],[-L*.24,2.7]],shade(col,.82),null,0);
rr(c,-L*.2,-4.4,L*.24,1.5,.6);c.fillStyle=shade(dk,1.4);c.fill();
rr(c,L*.02,-4,L*.2,1.4,.6);c.fillStyle=shade(dk,1.2);c.fill();
cellC(c,-L*.26,3.3,4.2,3,gl);cellC(c,-L*.12,3.3,4.2,3,gl);
gripC(c,-L*.08,3.1,4.4,8,.12,dk,dk);trigC(c,L*.04,3.8,1,shade(dk,1.9));
return {L:L,col:col,dk:dk,gl:gl};}
function drawSprayer(c,g,fuel,gl){const L=g.len||22,col=g.col||fuel,dk=g.dark||'#22303f';
poly(c,[[-L*.4,-3.2],[L*.25,-3.4],[L*.38,0],[L*.25,3.4],[-L*.4,3.2]],dk,shade(dk,1.4),1);
poly(c,[[-L*.28,-2.5],[L*.14,-2.7],[L*.22,0],[L*.14,2.7],[-L*.28,2.5]],col,null,0);
gripC(c,-L*.1,3,4.6,8,.12,dk,dk);trigC(c,L*.06,3.7,1,shade(dk,1.8));
c.fillStyle=dk;c.beginPath();c.ellipse(-L*.28,7.4,5,5.6,0,0,TAU);c.fill();c.strokeStyle=gl;c.lineWidth=1;c.stroke();
c.fillStyle=fuel;c.globalAlpha=.8;c.beginPath();c.ellipse(-L*.28,7.6,3.4,4,0,0,TAU);c.fill();c.globalAlpha=1;
c.strokeStyle='#1b2428';c.lineWidth=1.5;c.beginPath();c.moveTo(-L*.28,2.4);c.quadraticCurveTo(-L*.45,1,L*.16,2.4);c.stroke();
rr(c,L*.28,-2.8,L*.44,5.6,1.4);c.fillStyle=shade(dk,1.25);c.fill();ventsC(c,L*.32,-2.2,L*.36,4.4,gl,5);
rr(c,L*.72,-2,L*.14,4,1);c.fillStyle=shade(dk,1.5);c.fill();cir(c,L*.82,0,1.5,gl);glowC(c,L*.84,0,3.4,gl,.38);}
function drawGun(c,w,rel,sw,side){if(w.kind==='melee'){drawMelee(c,w,rel,sw,side);return;}
const g=w.g||{};if(w.kind==='nade'||w.kind==='nuke'||(!g.len&&g.style)){drawNadeIcon(c,w);return;}
const L=g.len||20,col=g.col||'#8dff3a',dk=g.dark||'#22303f',gl=g.glow||col,bw=g.bw||4;c.save();if(rel)c.rotate(rel*.55);
switch(w.id){
case 'pistol':
rr(c,-L*.22,-3,L*.78,5.4,1);c.fillStyle=dk;c.fill();c.strokeStyle=shade(dk,1.5);c.lineWidth=.7;c.stroke();
rr(c,-L*.2,-2.5,L*.52,3.3,.8);c.fillStyle=shade(dk,1.45);c.fill();ventsC(c,-L*.18,-2.4,L*.24,3.1,'#aab6bd',5);
rr(c,L*.5,-1.8,L*.16,3.6,.7);c.fillStyle=shade(col,.75);c.fill();poly(c,[[-L*.24,-2.8],[-L*.14,-4.6],[-L*.05,-2.8]],shade(dk,1.3));
gripC(c,-L*.08,2.5,5.4,8.4,-.14,dk,'#6b4423');trigC(c,L*.07,3.1,1,'#b8c2cc');ln(c,L*.63,-3,L*.63,-4.6,'#dfe8ec',.8);break;
case 'smg':
rr(c,-L*.28,-3,L*.72,6,1.4);c.fillStyle=dk;c.fill();rr(c,-L*.2,-2.4,L*.44,3.8,.8);c.fillStyle=shade(dk,1.5);c.fill();
ventsC(c,L*.42,-2.3,L*.46,4.6,'#aab6bd',6);ln(c,L*.9,-3,L*.98,-3,shade(dk,1.6),2);
ln(c,-L*.28,-1,-L*.48,-3,shade(dk,1.4),1.6);ln(c,-L*.48,-3,-L*.46,2,shade(dk,1.4),1.4);
poly(c,[[L*.02,3],[L*.2,3],[L*.16,13],[L*.04,15],[L*-.02,12]],dk,shade(dk,1.5),.8);
gripC(c,-L*.1,3,4.6,7.6,-.1,dk,dk);trigC(c,L*.05,3.2,.95,'#aab6bd');cir(c,L*.86,-3.6,.8,gl);break;
case 'shotgun':
poly(c,[[-L*.46,-2],[-L*.18,-3],[-L*.08,-2.4],[-L*.05,3],[-L*.2,4],[-L*.44,2.4]],col,shade(dk,1.4),1);
rr(c,-L*.12,-3,L*.4,6,1.4);c.fillStyle=dk;c.fill();rr(c,L*.22,-1.8,L*.78,3.6,.8);c.fillStyle=shade(dk,1.6);c.fill();
rr(c,L*.27,2,L*.38,3.4,1);c.fillStyle=col;c.fill();ventsC(c,L*.3,2.2,L*.32,3,shade(dk,1.3),5);
rr(c,L*.24,-2.3,L*.7,.8,.4);c.fillStyle=shade(dk,1.5);c.fill();gripC(c,-L*.02,2.6,4.6,7.4,-.1,dk,col);
trigC(c,L*.1,3.3,1,'#aab6bd');ln(c,L*.96,-1.8,L*.96,-3.4,'#dfe8ec',.8);break;
case 'ak':
poly(c,[[-L*.44,-2.4],[-L*.16,-3],[-L*.1,-2],[-L*.08,3],[-L*.18,4],[-L*.42,2.4]],col,shade(dk,1.4),1);
rr(c,-L*.12,-3.4,L*.44,6.8,1.2);c.fillStyle=dk;c.fill();rr(c,-L*.1,-2.8,L*.36,2,.6);c.fillStyle=shade(dk,1.5);c.fill();
rr(c,L*.28,-1.9,L*.7,3.8,1);c.fillStyle=col;c.fill();ventsC(c,L*.32,-1.6,L*.34,3.2,shade(dk,1.35),5);
rr(c,L*.82,-1.2,L*.18,2.4,.6);c.fillStyle=shade(dk,1.7);c.fill();ln(c,L*.34,-2.6,L*.9,-2.6,shade(dk,1.5),1.3);
poly(c,[[L*.02,3],[L*.2,3],[L*.16,13],[L*.03,15],[L*-.04,11]],dk,shade(dk,1.5),.8);
gripC(c,-L*.08,2.9,4.5,7.8,-.12,dk,dk);trigC(c,L*.07,3.4,1,'#aab6bd');ln(c,L*.9,-2,L*.9,-4,'#dfe8ec',.9);break;
case 'm4':
ln(c,-L*.42,-2,-L*.1,-2,'#59666e',2);ln(c,-L*.42,2,-L*.1,2,'#59666e',2);rr(c,-L*.46,-3,2.4,6,1);c.fillStyle='#59666e';c.fill();
rr(c,-L*.1,-3,L*.42,6,1.3);c.fillStyle=dk;c.fill();rr(c,L*.3,-2.8,L*.34,5.6,1);c.fillStyle=shade(dk,1.35);c.fill();
for(let i=0;i<7;i++)rr(c,-L*.08+i*L*.07,-3.7,L*.035,.9,.2),c.fillStyle='#aab6bd',c.fill();
scopeC(c,L*.02,-6.6,L*.22,3.2,gl);rr(c,L*.02,3,L*.18,10,1);c.fillStyle=shade(dk,1.2);c.fill();
rr(c,L*.7,-1.7,L*.3,3.4,.8);c.fillStyle=shade(dk,1.6);c.fill();gripC(c,-L*.04,3,4.4,7.6,-.1,dk,dk);trigC(c,L*.08,3.3,1,'#aab6bd');break;
case 'crossbow':
poly(c,[[-L*.44,-2],[-L*.12,-3],[-L*.02,-2],[-L*.02,3],[-L*.16,4],[-L*.42,2.6]],col,shade(dk,1.4),1);
rr(c,-L*.12,-2.4,L*.66,4.8,1.2);c.fillStyle=dk;c.fill();rr(c,L*.05,-1,L*.78,2,1);c.fillStyle=shade(dk,1.5);c.fill();
c.strokeStyle=dk;c.lineWidth=3;c.beginPath();c.moveTo(L*.6,-9);c.quadraticCurveTo(L*.88,0,L*.6,9);c.stroke();
cir(c,L*.6,-9,1.6,'#b8c2cc');cir(c,L*.6,9,1.6,'#b8c2cc');c.strokeStyle='#cfd8dc';c.lineWidth=.7;
c.beginPath();c.moveTo(L*.6,-9);c.lineTo(L*.08,0);c.lineTo(L*.6,9);c.stroke();
ln(c,L*.08,0,L*1.16,0,'#cfd8dc',1.4);poly(c,[[L*1.16,0],[L*1.02,-2.4],[L*.94,0],[L*1.02,2.4]],'#eceff1');
poly(c,[[L*.08,0],[L*.2,-1.6],[L*.22,0],[L*.2,1.6]],'#ff3b30');gripC(c,-L*.06,2.6,4.4,7.6,-.15,dk,dk);trigC(c,L*.04,3.1,1,'#b8c2cc');break;
case 'lmg':
rr(c,-L*.38,-4,L*.72,8,1.6);c.fillStyle=dk;c.fill();rr(c,-L*.32,-3.2,L*.5,6.4,1.2);c.fillStyle=col;c.fill();
for(let i=0;i<6;i++)cir(c,-L*.3+i*L*.1,-2.4,1.5,shade(col,1.35),shade(dk,1.4),.5);
rr(c,L*.28,-2.6,L*.66,5.2,1.4);c.fillStyle=shade(dk,1.4);c.fill();ventsC(c,L*.34,-2,L*.54,4,dk,6);
c.strokeStyle=shade(dk,1.5);c.lineWidth=2;c.beginPath();c.moveTo(-L*.12,-4.4);c.quadraticCurveTo(L*.04,-8.4,L*.26,-4.4);c.stroke();
rr(c,-L*.02,-4.8,L*.24,1.2,.4);c.fillStyle=shade(dk,1.7);c.fill();
ln(c,L*.5,2.6,L*.66,9,shade(dk,1.5),1.4);ln(c,L*.6,2.6,L*.44,9,shade(dk,1.5),1.4);
gripC(c,-L*.1,4,4.8,8,.1,dk,dk);trigC(c,L*.06,4.2,1,'#aab6bd');break;
case 'sniper':
poly(c,[[-L*.46,-3.4],[-L*.12,-3],[-L*.08,-2],[-L*.08,2],[-L*.14,3.4],[-L*.46,3]],null,shade(dk,1.6),2);
poly(c,[[-L*.42,-2.2],[-L*.16,-2],[-L*.16,-.6],[-L*.42,-.8]],col,shade(dk,1.3),.7);
rr(c,-L*.1,-3,L*.4,6,1.3);c.fillStyle=dk;c.fill();rr(c,L*.28,-1.3,L*.72,2.6,.7);c.fillStyle=shade(dk,1.7);c.fill();
rr(c,L*.96,-2,L*.12,4,.7);c.fillStyle=shade(dk,1.4);c.fill();ventsC(c,L*.99,-1.6,L*.06,3.2,'#aab6bd',3);
scopeC(c,-L*.04,-6.4,L*.52,3.4,gl);rr(c,L*.02,3,L*.16,8,1);c.fillStyle=shade(dk,1.3);c.fill();
gripC(c,-L*.12,2.9,4.4,7.6,-.1,dk,dk);trigC(c,L*.02,3.4,.9,'#aab6bd');break;
case 'rpg':
rr(c,-L*.45,-bw*.5,L*1.4,bw,2);c.fillStyle=dk;c.fill();poly(c,[[-L*.45,-bw*.5],[-L*.58,-bw*.9],[-L*.58,bw*.9],[-L*.45,bw*.5]],shade(dk,1.3),shade(dk,1.7),.8);
rr(c,L*.02,-bw*.62,L*.44,bw*1.24,1);c.fillStyle=col;c.fill();ventsC(c,L*.06,-bw*.5,L*.36,bw,shade(dk,1.3),5);
rr(c,L*.12,-bw*.5-2,L*.16,2,.5);c.fillStyle=shade(dk,1.6);c.fill();rr(c,L*.3,-bw*.5-1,L*.24,1.2,.5);c.fillStyle=gl;c.fill();
poly(c,[[L*.95,-bw*.5],[L*1.12,-bw*.36],[L*1.22,0],[L*1.12,bw*.36],[L*.95,bw*.5]],shade(col,1.1),shade(dk,1.5),.9);
gripC(c,-L*.04,bw*.5,5,9,.1,dk,dk);gripC(c,L*.4,bw*.5,4.4,8,0,dk,dk);trigC(c,L*.1,bw*.5+1.2,1,'#aab6bd');break;
case 'sawgun':
rr(c,-L*.42,-4,L*.7,8,2);c.fillStyle=dk;c.fill();rr(c,-L*.3,-3.1,L*.46,6.2,1.4);c.fillStyle=col;c.fill();
ventsC(c,-L*.24,-2.6,L*.34,5.2,shade(dk,1.5),5);gripC(c,-L*.12,3.6,4.6,8,.1,dk,dk);trigC(c,L*.04,4,1,'#aab6bd');
c.strokeStyle=shade(dk,1.6);c.lineWidth=3;c.beginPath();c.arc(L*.55,0,L*.46,Math.PI*.55,Math.PI*1.45);c.stroke();
c.save();c.translate(L*.55,0);c.rotate(wTime*9);c.fillStyle='#b8c2cc';c.beginPath();for(let i=0;i<28;i++){const a=i*TAU/28,r=i%2?L*.42:L*.5;i?c.lineTo(Math.cos(a)*r,Math.sin(a)*r):c.moveTo(Math.cos(a)*r,Math.sin(a)*r);}c.closePath();c.fill();
cir(c,0,0,L*.13,dk,gl,1);cir(c,0,0,L*.05,gl);c.restore();break;
case 'flame':drawSprayer(c,g,'#b71c1c','#ff9a3c');break;
case 'acidgun':drawSprayer(c,g,'#3d5a1a','#a8d84f');break;
case 'launcher':
poly(c,[[-L*.44,-2.4],[-L*.14,-3],[-L*.08,3],[-L*.18,4],[-L*.42,2.4]],col,shade(dk,1.4),1);
rr(c,-L*.14,-3.2,L*.5,6.4,1.4);c.fillStyle=dk;c.fill();cir(c,L*.06,0,5.2,shade(col,.8),shade(dk,1.6),1);
for(let i=0;i<6;i++){const a=i*TAU/6+.2;cir(c,L*.06+Math.cos(a)*3.2,Math.sin(a)*3.2,1.3,'#141c20','#8d99a0',.5);}
rr(c,L*.36,-2.4,L*.46,4.8,1.2);c.fillStyle=shade(dk,1.6);c.fill();rr(c,L*.8,-2.8,L*.06,5.6,.8);c.fillStyle=shade(dk,1.8);c.fill();
gripC(c,-L*.06,3.1,4.6,8,-.1,dk,dk);trigC(c,L*.1,3.5,1,'#aab6bd');rr(c,L*.18,-4.2,L*.14,1.2,.4);c.fillStyle=gl;c.fill();break;
case 'rail':{const e=drawEnergyBase(c,g);ln(c,L*.25,-2.6,L*1.06,-2.6,'#c98b45',1.8);ln(c,L*.25,2.6,L*1.06,2.6,'#c98b45',1.8);
coilC(c,L*.36,0,2.8,gl,4);cir(c,L*1.02,0,1.8,gl);glowC(c,L*1.02,0,4.2,gl,.4);scopeC(c,L*.02,-6,L*.2,2.8,e.gl);break;}
case 'plasma':{const e=drawEnergyBase(c,g);cellC(c,L*.06,-5.4,4,2.6,e.gl);coilC(c,L*.4,0,3.4,'#c98b45',3);
rr(c,L*.66,-2.6,L*.26,5.2,1);c.fillStyle=shade(e.dk,1.5);c.fill();glowC(c,L*.92,0,4,gl,.5);cir(c,L*.92,0,2,gl,'#e8d6ff',.7);break;}
case 'tesla':{const e=drawEnergyBase(c,g);ln(c,L*.76,-3,L*1.12,-5.4,'#b8c2cc',1.5);ln(c,L*.76,3,L*1.12,5.4,'#b8c2cc',1.5);
for(let i=0;i<3;i++){const y=Math.sin(wTime*8+i*2)*2;ln(c,L*1.12,-5.4,L*1.12+y,5.4,gl,.7);}
cir(c,L*.88,0,2.4,gl);glowC(c,L*.88,0,4.6,gl,.4);break;}
case 'cryo':{const e=drawEnergyBase(c,g);c.fillStyle=shade(e.dk,1.3);c.beginPath();c.ellipse(-L*.3,0,L*.2,5.6,0,0,TAU);c.fill();c.strokeStyle=gl;c.lineWidth=1;c.stroke();
rr(c,L*.3,-3.4,L*.5,6.8,1.5);c.fillStyle='#bfefff';c.fill();for(let i=0;i<3;i++)ln(c,L*(.4+i*.14),-2.8,L*(.44+i*.14),2.8,'#ffffff',.7);
ln(c,L*.8,0,L*.92,0,gl,2);ln(c,L*.86,-2,L*.86,2,gl,2);glowC(c,L*.84,0,3.4,gl,.35);break;}
case 'beam':{const e=drawEnergyBase(c,g);scopeC(c,L*.02,-6,L*.24,3,gl);coilC(c,L*.42,0,3,'#c98b45',4);
rr(c,L*.78,-2.6,L*.2,5.2,1.4);c.fillStyle=shade(e.dk,1.6);c.fill();cir(c,L*.98,0,2.2,gl,'#fff3c4',.8);glowC(c,L*.98,0,4,gl,.35);break;}
case 'grav':{const e=drawEnergyBase(c,g);ln(c,L*.78,-4,L*1.06,-5.5,'#b8c2cc',1.4);ln(c,L*.78,4,L*1.06,5.5,'#b8c2cc',1.4);
c.save();c.translate(L*.86,0);c.globalCompositeOperation='lighter';c.strokeStyle=gl;c.lineWidth=1.3;for(let i=0;i<3;i++){c.globalAlpha=.7-i*.18;c.beginPath();c.ellipse(0,0,L*.22-i*1.4,2.6+i*1.3,wTime*2,0,TAU);c.stroke();}c.restore();
cir(c,L*.86,0,2,gl);break;}
case 'microwave':{const e=drawEnergyBase(c,g);rr(c,L*.26,-3.4,L*.56,6.8,1.3);c.fillStyle=shade(e.dk,1.4);c.fill();ventsC(c,L*.32,-2.8,L*.44,5.6,gl,6);
for(let i=0;i<3;i++){const y=Math.sin(wTime*5+i)*2;ln(c,L*.34,-2.2,L*.92,y,gl,.6);ln(c,L*.34,2.2,L*.92,y,gl,.6);}
cir(c,L*.84,0,2.2,gl);glowC(c,L*.84,0,4,gl,.3);break;}
case 'nova':{const e=drawEnergyBase(c,g);rr(c,L*.5,-4,L*.24,8,1.6);c.fillStyle=shade(e.dk,1.6);c.fill();
c.save();c.translate(L*.84,0);c.globalCompositeOperation='lighter';for(let i=0;i<2;i++){c.globalAlpha=.55-i*.2;c.strokeStyle=gl;c.lineWidth=1.2;c.beginPath();c.ellipse(0,0,L*.24-i*2,4+i*1.2,wTime*1.6,0,TAU);c.stroke();}c.restore();
glowC(c,L*.84,0,5,gl,.5);cir(c,L*.84,0,2.6,'#ffffff');break;}
case 'blackhole':{const e=drawEnergyBase(c,g);rr(c,L*.42,-4,L*.32,8,1.5);c.fillStyle=shade(e.dk,1.5);c.fill();
c.save();c.translate(L*.78,0);c.globalCompositeOperation='lighter';c.strokeStyle=gl;c.lineWidth=1.3;for(let i=0;i<2;i++){c.globalAlpha=.7-i*.22;c.beginPath();c.ellipse(0,0,L*.24-i*1.6,3+i*1.6,wTime*2,0,TAU);c.stroke();}c.restore();
cir(c,L*.78,0,3.2,'#05030a','#7d5cff',1);break;}
case 'harpoon':
poly(c,[[-L*.44,-2.4],[-L*.12,-3],[-L*.04,3],[-L*.18,4],[-L*.42,2.4]],col,shade(dk,1.4),1);
rr(c,-L*.12,-3,L*.56,6,1.3);c.fillStyle=dk;c.fill();rr(c,L*.02,-3.8,L*.76,1.2,.5);c.fillStyle=shade(dk,1.6);c.fill();
cir(c,-L*.08,7,5.1,shade(dk,1.2),gl,1);cir(c,-L*.08,7,3.2,null,gl,1);cir(c,-L*.08,7,1.6,gl);
ln(c,L*.1,0,L*1.16,0,'#cfd8dc',1.8);poly(c,[[L*1.3,0],[L*1.08,-2.8],[L*1.08,2.8]],'#eceff1');
ln(c,L*1.12,0,L*1.02,-2.6,gl,1);ln(c,L*1.12,0,L*1.02,2.6,gl,1);
c.strokeStyle=gl;c.lineWidth=.7;c.beginPath();c.moveTo(-L*.08,9);c.quadraticCurveTo(L*.4,12,L*1.02,3);c.stroke();
gripC(c,-L*.06,3,4.4,7.6,-.12,dk,dk);trigC(c,L*.08,3.3,1,'#b8c2cc');break;
case 'revolver':
rr(c,L*.06,-2.2,L*.86,4.4,1);c.fillStyle=dk;c.fill();rr(c,L*.58,-2.8,L*.1,1,.4);c.fillStyle='#dfe8ec';c.fill();
cir(c,L*.04,0,4.4,shade(col,.85),shade(dk,1.6),1);
for(let i=0;i<6;i++){const a=i*TAU/6;ln(c,L*.04+Math.cos(a)*1.4,Math.sin(a)*1.4,L*.04+Math.cos(a)*3.6,Math.sin(a)*3.6,shade(col,1.35),.8);}
rr(c,L*.5,2.2,L*.34,2,1);c.fillStyle=shade(dk,1.2);c.fill();poly(c,[[-L*.12,2.2],[L*.06,2.6],[L*.02,11],[-L*.16,12],[-L*.3,8],[-L*.28,4]],'#6b4423',shade(dk,1.5),1);
poly(c,[[-L*.2,-2.6],[-L*.08,-4.2],[L*.02,-2.6]],shade(dk,1.4));gripC(c,-L*.12,3,4.6,7.4,-.18,'#6b4423',dk);trigC(c,L*.08,3.1,1,'#b8c2cc');break;
case 'boomerang':
rr(c,-L*.32,-2.6,L*.6,5.2,1.5);c.fillStyle=dk;c.fill();rr(c,-L*.2,-2,L*.3,4,1);c.fillStyle=col;c.fill();
gripC(c,-L*.14,2.4,4.2,7.6,-.12,dk,dk);poly(c,[[L*.18,-3],[L*.34,-2],[L*.34,2],[L*.18,3]],shade(dk,1.5),gl,.8);trigC(c,L*.03,3,1,gl);
c.save();c.translate(L*.56,0);c.rotate(wTime*6);c.globalCompositeOperation='lighter';c.strokeStyle=gl;c.lineWidth=3;c.globalAlpha=.8;
c.beginPath();c.arc(0,0,L*.42,-2.4,2.4);c.stroke();c.lineWidth=1.2;c.globalAlpha=1;c.beginPath();c.arc(0,0,L*.3,-2.1,2.1);c.stroke();c.restore();break;
default:
poly(c,[[-L*.34,-3],[L*.28,-3.4],[L*.4,0],[L*.28,3.4],[-L*.34,3]],dk,shade(dk,1.5),1);
rr(c,L*.32,-bw*.5,L*.6,bw,1);c.fillStyle=shade(dk,1.4);c.fill();gripC(c,-L*.1,3,4.4,8,.1,dk,dk);trigC(c,L*.04,3.4,1,gl);glowC(c,L*.3,0,3,gl,.35);
}
c.restore();}
function drawDude(c,sk,step,dir,o){const bob=Math.sin(step)*1.5,wy=o.water?3:0,sw=o.swing||0,side=o.swingSide||1;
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
if(sk.pack){c.fillStyle=shade(sk.armor,.7);rr(c,-9,-4+bob+wy,5,10,2);c.fill();}
c.fillStyle=sk.body;c.beginPath();c.ellipse(0,bob+wy,8,9.5,0,0,TAU);c.fill();
c.strokeStyle=shade(sk.body,.5);c.lineWidth=1.4;c.stroke();
c.fillStyle=sk.armor;rr(c,-6,-5+bob+wy,12,10,3);c.fill();
c.fillStyle=sk.accent;c.globalAlpha=.85;c.fillRect(-6,-1+bob+wy,12,1.6);c.globalAlpha=1;
c.fillStyle=shade(sk.armor,1.2);c.beginPath();c.arc(-7.5,-3+bob+wy,3.2,0,TAU);c.arc(7.5,-3+bob+wy,3.2,0,TAU);c.fill();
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
drawDude(ctx,sk,p.step,p.dir,{w,rel:ws[curW].rel>0?1-ws[curW].rel/((w.rel*st.rel)||1):0,swing:p.sw?clamp(p.sw.t/p.sw.dur,0,1):0,swingSide:p.sw?p.sw.side||1:1,muz:p.muz,water:p.inWater,flash:p.flash});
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
  drawDude(ctx,sk,rp.step,rp.dir,{w,rel:0,swing:sw,swingSide:rp.sw?rp.sw.side||1:1,muz:rp.muz,water:rp.inWater,flash:rp.flash});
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
function drawRaidTerminal(t){
  ctx.save();ctx.translate(t.x,t.y);
  ctx.fillStyle='rgba(0,0,0,.5)';ctx.beginPath();ctx.ellipse(3,20,24,7,0,0,TAU);ctx.fill();
  ctx.fillStyle='#263b44';rr(ctx,-t.r,-t.r*.8,t.r*2,t.r*1.5,5);ctx.fill();
  ctx.strokeStyle=t.used?'#8dff3a':'#5ce1e6';ctx.lineWidth=2;ctx.stroke();
  ctx.fillStyle=t.used?'#15311d':'#0b2830';rr(ctx,-t.r+5,-t.r*.8+5,t.r*2-10,t.r*.9,3);ctx.fill();
  ctx.textAlign='center';ctx.font='800 10px "Russo One",Rubik,sans-serif';ctx.fillStyle=t.used?'#8dff3a':'#dff6ff';
  ctx.fillText(t.used?'S.A.C.H.A. OK':'S.A.C.H.A. OS',0,-3);
  ctx.fillStyle='#3b5661';ctx.fillRect(-5,t.r*.7,10,t.r*.55);
  ctx.fillStyle='#2a4049';rr(ctx,-13,t.r*1.17,26,5,2);ctx.fill();
  ctx.globalAlpha=.45+.45*Math.sin(wTime*4);ctx.strokeStyle=t.used?'#8dff3a':'#5ce1e6';ctx.lineWidth=1.5;
  ctx.beginPath();ctx.arc(0,0,t.r+6+(t.holdT||0)*1.5,0,TAU);ctx.stroke();ctx.globalAlpha=1;
  ctx.textAlign='left';ctx.restore();
}
function drawRaidSage(s,L,R,T,B){
  if(!s||s.x+58<L||s.x-58>R||s.y+72<T||s.y-72>B)return;
  ctx.save();ctx.translate(s.x,s.y);
  ctx.fillStyle='rgba(0,0,0,.48)';ctx.beginPath();ctx.ellipse(2,18,21,7,0,0,TAU);ctx.fill();
  ctx.strokeStyle='#8a6b28';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(14,18);ctx.lineTo(18,-36);ctx.stroke();
  ctx.save();ctx.globalAlpha=.55+.45*Math.sin(wTime*2.4);ctx.shadowColor='#ffd23f';ctx.shadowBlur=12;
  ctx.fillStyle='#ffd23f';ctx.beginPath();ctx.arc(18,-38,5,0,TAU);ctx.fill();ctx.restore();
  ctx.fillStyle='#241b0f';ctx.beginPath();ctx.moveTo(-15,18);ctx.lineTo(-11,-18);ctx.lineTo(10,-18);ctx.lineTo(16,18);ctx.closePath();ctx.fill();
  ctx.strokeStyle='#6b5220';ctx.lineWidth=2;ctx.stroke();
  ctx.fillStyle='#cbb996';ctx.beginPath();ctx.arc(0,-27,10,0,TAU);ctx.fill();
  ctx.fillStyle='#d8dde0';ctx.beginPath();ctx.moveTo(-9,-25);ctx.quadraticCurveTo(0,-5,9,-25);ctx.quadraticCurveTo(0,1,-9,-25);ctx.fill();
  ctx.fillStyle='#33291a';ctx.beginPath();ctx.moveTo(-11,-32);ctx.quadraticCurveTo(0,-47,11,-32);ctx.closePath();ctx.fill();
  ctx.fillStyle='#ffd23f';ctx.fillRect(-5,-31,2,2);ctx.fillRect(3,-31,2,2);
  ctx.globalAlpha=s.talked?.28:(.45+.45*Math.sin(wTime*5));ctx.textAlign='center';ctx.font='800 11px "Russo One",Rubik,sans-serif';ctx.fillStyle='#ffd23f';
  ctx.fillText('МУДРЕЦ',0,-55);ctx.globalAlpha=1;ctx.textAlign='left';ctx.restore();
}
function drawRaidSafe(s,L,R,T,B){
  if(!s||s.x+62<L||s.x-62>R||s.y+72<T||s.y-72>B)return;
  ctx.save();ctx.translate(s.x,s.y);
  ctx.fillStyle='rgba(0,0,0,.55)';rr(ctx,-27,-21,62,58,8);ctx.fill();
  const g=ctx.createLinearGradient(-30,-30,30,30);g.addColorStop(0,'#6d7a83');g.addColorStop(.45,'#313a41');g.addColorStop(1,'#171d22');
  ctx.fillStyle=g;rr(ctx,-29,-30,58,58,7);ctx.fill();ctx.strokeStyle='#93a3ad';ctx.lineWidth=2;ctx.stroke();
  ctx.fillStyle='#3d4850';rr(ctx,-22,-23,44,44,5);ctx.fill();ctx.strokeStyle='#1b2227';ctx.lineWidth=2;ctx.stroke();
  ctx.fillStyle='#101619';rr(ctx,-17,-16,15,19,3);ctx.fill();
  ctx.fillStyle=s.opened?'#8dff3a':'#5ce1e6';
  for(let y=0;y<3;y++)for(let x=0;x<2;x++)ctx.fillRect(-14+x*6,-13+y*6,3,3);
  ctx.fillStyle=s.opened?'#8dff3a':'#ff4757';ctx.beginPath();ctx.arc(13,-16,4,0,TAU);ctx.fill();
  ctx.globalAlpha=.5+.5*Math.sin(wTime*4);ctx.fillStyle=s.opened?'#8dff3a':'#ff4757';ctx.beginPath();ctx.arc(13,-16,7,0,TAU);ctx.fill();ctx.globalAlpha=1;
  ctx.strokeStyle='#b7c4cc';ctx.lineWidth=4;ctx.beginPath();ctx.arc(9,8,9,0,TAU);ctx.stroke();
  for(let i=0;i<4;i++){const a=i*Math.PI/2+.3;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(9+Math.cos(a)*4,8+Math.sin(a)*4);ctx.lineTo(9+Math.cos(a)*11,8+Math.sin(a)*11);ctx.stroke();}
  ctx.textAlign='center';ctx.font='800 12px "Russo One",Rubik,sans-serif';ctx.fillStyle='#ffd23f';
  ctx.fillText('СЕЙФ',0,-44);ctx.textAlign='left';ctx.restore();
}
const RAID_THEMES={
  office:{floor:'#25292c',hall:'#2c3135',grid:'rgba(190,205,210,.08)',zone:'rgba(255,176,32,.28)',wall:'#4b5257',top:'#767e84',seam:'rgba(184,198,204,.16)',label:'#e8f0f2',accent:'#ffb020'},
  cryo:{floor:'#1d303d',hall:'#244454',grid:'rgba(155,231,255,.11)',zone:'rgba(63,214,255,.34)',wall:'#416478',top:'#8bc6dc',seam:'rgba(190,235,255,.22)',label:'#dff6ff',accent:'#9be7ff'},
  reactor:{floor:'#1c1d1a',hall:'#292a22',grid:'rgba(255,176,32,.09)',zone:'rgba(255,176,32,.42)',wall:'#4f4b3c',top:'#a08c4b',seam:'rgba(255,205,80,.2)',label:'#f2dc9a',accent:'#ffb020'},
  penthouse:{floor:'#14161b',hall:'#1d2028',grid:'rgba(225,205,145,.07)',zone:'rgba(225,205,145,.3)',wall:'#3b3d47',top:'#8b846f',seam:'rgba(225,205,145,.18)',label:'#f5e7c0',accent:'#d8b45c'}
};
function drawRaidFloor(L,R,T,B){
  const f=raidFloor;if(!f)return;
  const th=RAID_THEMES[f.theme]||RAID_THEMES.office;
  ctx.fillStyle=th.floor;ctx.fillRect(-780,-560,1560,1120);
  ctx.fillStyle=th.hall;ctx.fillRect(-744,-120,1488,240);
  ctx.strokeStyle=th.grid;ctx.lineWidth=1;
  for(let x=-780;x<=780;x+=80){ctx.beginPath();ctx.moveTo(x,-560);ctx.lineTo(x,560);ctx.stroke();}
  for(let y=-560;y<=560;y+=80){ctx.beginPath();ctx.moveTo(-780,y);ctx.lineTo(780,y);ctx.stroke();}
  if(f.theme==='reactor'){
    ctx.save();ctx.beginPath();ctx.rect(-744,-108,1488,216);ctx.clip();ctx.globalAlpha=.16;
    for(let x=-820;x<820;x+=36){ctx.fillStyle=((x/36|0)&1)?'#ffb020':'#101010';ctx.beginPath();
      ctx.moveTo(x,-108);ctx.lineTo(x+18,-108);ctx.lineTo(x-18,108);ctx.lineTo(x-36,108);ctx.fill();}
    ctx.restore();
  }
  if(f.theme==='penthouse'){
    ctx.save();ctx.globalAlpha=.16;ctx.strokeStyle='#d8b45c';ctx.lineWidth=1.5;
    for(let i=0;i<7;i++){ctx.beginPath();ctx.moveTo(-780+i*260,-560);ctx.bezierCurveTo(-480+i*260,-200,700-i*260,220,-120+i*260,560);ctx.stroke();}
    ctx.restore();
  }
  if(f.theme==='cryo'){
    ctx.save();ctx.globalAlpha=.14;ctx.fillStyle='#dff6ff';
    for(let i=0;i<26;i++){const x=-760+((i*277)%1520),y=-540+((i*419)%1080);ctx.beginPath();ctx.arc(x,y,2+(i%4),0,TAU);ctx.fill();}
    ctx.restore();
  }
  ctx.save();ctx.setLineDash([18,14]);ctx.strokeStyle=th.zone;ctx.lineWidth=2;
  for(const c of[-520,0,520]){ctx.strokeRect(c-220,-480,440,360);ctx.strokeRect(c-220,120,440,360);}
  ctx.setLineDash([]);ctx.restore();
  for(const v of f.vents){
    if(v.x+70<L||v.x-70>R||v.y+40<T||v.y-40>B)continue;
    ctx.fillStyle='rgba(8,14,20,.82)';rr(ctx,v.x-v.r,v.y-v.r*.55,v.r*2,v.r*1.1,4);ctx.fill();
    ctx.strokeStyle=th.wall;ctx.lineWidth=2;ctx.stroke();
    ctx.strokeStyle=th.top;ctx.globalAlpha=.6;ctx.lineWidth=2;
    for(let i=-2;i<=2;i++){const y=v.y+i*5;ctx.beginPath();ctx.moveTo(v.x-v.r+7,y);ctx.lineTo(v.x+v.r-7,y);ctx.stroke();}
    ctx.globalAlpha=1;
  }
  ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';ctx.globalAlpha=.16;
  ctx.font='900 92px "Russo One",Rubik,sans-serif';ctx.fillStyle=th.label;ctx.fillText(f.label,0,-10);
  ctx.font='800 34px "Russo One",Rubik,sans-serif';ctx.fillStyle=th.accent;ctx.fillText('ЭТАЖ '+f.floor,0,52);ctx.restore();ctx.textBaseline='alphabetic';
  for(const w of f.walls){
    if(w.x+w.w<L||w.x>R||w.y+w.h<T||w.y>B)continue;
    ctx.fillStyle='rgba(0,0,0,.55)';ctx.fillRect(w.x+7,w.y+9,w.w,w.h);
    ctx.fillStyle=th.wall;ctx.fillRect(w.x,w.y,w.w,w.h);
    ctx.fillStyle=th.top;ctx.fillRect(w.x,w.y,w.w,Math.min(8,w.h));
    ctx.strokeStyle='rgba(8,12,16,.8)';ctx.lineWidth=2;ctx.strokeRect(w.x,w.y,w.w,w.h);
    ctx.strokeStyle=th.seam;ctx.lineWidth=1;
    for(let y=w.y+18;y<w.y+w.h-6;y+=26){ctx.beginPath();ctx.moveTo(w.x+3,y);ctx.lineTo(w.x+w.w-3,y);ctx.stroke();}
  }
  if(f.easterTerminal)drawRaidTerminal(f.easterTerminal);
  if(f.basement){
    const b=f.basement;
    if(b.x+70>=L&&b.x-70<=R&&b.y+70>=T&&b.y-70<=B){
      ctx.save();ctx.translate(b.x,b.y);
      ctx.fillStyle='rgba(0,0,0,.55)';ctx.beginPath();ctx.ellipse(3,18,28,9,0,0,TAU);ctx.fill();
      ctx.fillStyle='#171d21';ctx.beginPath();ctx.arc(0,0,b.r,0,TAU);ctx.fill();
      ctx.strokeStyle='#ffb020';ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,b.r,0,TAU);ctx.stroke();
      ctx.globalAlpha=.45+.45*Math.sin(wTime*5);ctx.fillStyle='#ffd23f';ctx.textAlign='center';ctx.font='900 20px "Russo One",Rubik,sans-serif';
      ctx.fillText('ВНИЗ',0,7);ctx.globalAlpha=1;
      if((b.holdT||0)>0){ctx.strokeStyle='#8dff3a';ctx.lineWidth=4;ctx.beginPath();ctx.arc(0,0,b.r+6,-Math.PI/2,-Math.PI/2+TAU*clamp(b.holdT/1.2,0,1));ctx.stroke();}
      ctx.font='800 11px "Russo One",Rubik,sans-serif';ctx.fillStyle='#ffd23f';ctx.fillText('ПОДВАЛ',0,-38);ctx.textAlign='left';ctx.restore();
    }
  }
  if(f.roofPad){
    const p=f.roofPad;
    ctx.save();ctx.translate(p.x,p.y);
    ctx.fillStyle='rgba(10,14,18,.9)';ctx.beginPath();ctx.ellipse(0,0,p.rx,p.ry,0,0,TAU);ctx.fill();
    ctx.strokeStyle='rgba(255,210,63,.75)';ctx.lineWidth=3;ctx.setLineDash([14,10]);
    ctx.beginPath();ctx.ellipse(0,0,p.rx*.88,p.ry*.85,0,0,TAU);ctx.stroke();ctx.setLineDash([]);
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='900 40px "Russo One",Rubik,sans-serif';
    ctx.fillStyle=f.lift.open?'rgba(141,255,58,.85)':'rgba(210,220,225,.55)';ctx.fillText('H',0,2);
    for(const a of[0,Math.PI/2,Math.PI,Math.PI*1.5]){
      ctx.globalAlpha=.45+.45*Math.sin(wTime*6+a);ctx.fillStyle=f.lift.open?'#8dff3a':'#ffd23f';
      ctx.beginPath();ctx.arc(Math.cos(a)*p.rx*.93,Math.sin(a)*p.ry*.91,4,0,TAU);ctx.fill();}
    ctx.globalAlpha=1;
    ctx.save();ctx.translate(p.x+12,p.y+6);ctx.scale(.46,.46);drawHeliBody(0,-10,0,wTime*(f.lift.open?18:2));ctx.restore();
    if(f.heliAlone&&f.hostage&&!f.hostage.rescued){
      ctx.globalAlpha=.55+.45*Math.sin(wTime*6);ctx.font='800 13px "Russo One",Rubik,sans-serif';
      ctx.textAlign='center';ctx.fillStyle='#ffb020';ctx.strokeStyle='rgba(6,10,14,.9)';ctx.lineWidth=4;
      const warn='ВНИМАНИЕ: Улететь без пленника?';ctx.strokeText(warn,0,-82);ctx.fillText(warn,0,-82);
      ctx.globalAlpha=1;ctx.textAlign='center';
    }
    ctx.restore();ctx.textBaseline='alphabetic';
  }
  const l=f.lift;if(l.x+l.r<L||l.x-l.r>R||l.y+l.r<T||l.y-l.r>B)return;
  ctx.save();ctx.translate(l.x,l.y);
  ctx.fillStyle='rgba(0,0,0,.55)';ctx.beginPath();ctx.ellipse(4,9,l.r*1.12,l.r*.72,0,0,TAU);ctx.fill();
  ctx.fillStyle='#1d2327';rr(ctx,-l.r,-l.r,l.r*2,l.r*2,8);ctx.fill();
  ctx.strokeStyle='#78848b';ctx.lineWidth=4;ctx.stroke();
  const doorW=l.r-.8,slide=l.open?doorW*.62:0;
  ctx.fillStyle='#59646b';ctx.fillRect(-l.r+3,-l.r+5,doorW-slide,l.r*2-10);
  ctx.fillRect(slide,-l.r+5,doorW-slide,l.r*2-10);
  ctx.strokeStyle='rgba(200,214,220,.45)';ctx.lineWidth=1.5;
  ctx.beginPath();ctx.moveTo(-slide,-l.r+8);ctx.lineTo(-slide,l.r-8);ctx.moveTo(slide,-l.r+8);ctx.lineTo(slide,l.r-8);ctx.stroke();
  const lit=l.open?'#8dff3a':'#ff4757';ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.55+.35*Math.sin(wTime*5);
  ctx.fillStyle=lit;ctx.beginPath();ctx.arc(0,-l.r-10,5,0,TAU);ctx.fill();ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
  ctx.textAlign='center';ctx.font='800 12px "Russo One",Rubik,sans-serif';ctx.fillStyle=lit;
  ctx.fillText(f.final?'ВЫХОД НА КРЫШУ':(l.open?'ЛИФТ ОТКРЫТ':'ЛИФТ ЗАКРЫТ'),0,l.r+24);
  if(l.radioT>0){
    ctx.globalAlpha=clamp(l.radioT/1.2,0,1);ctx.font='800 11px Rubik,sans-serif';
    ctx.fillStyle='#ffb020';ctx.strokeStyle='rgba(4,8,12,.92)';ctx.lineWidth=4;
    const msg='Двери бронированные, гений. Сначала зачисти этаж!';
    ctx.strokeText(msg,0,-l.r-42);ctx.fillText(msg,0,-l.r-42);ctx.globalAlpha=1;
  }
  ctx.restore();ctx.textAlign='left';
}
function csRand(i,seed){const v=Math.sin(i*127.1+(seed||0)*311.7)*43758.5453;return v-Math.floor(v);}
function drawNukeCollapseScene(c){
  const t=c.t,seed=c.seed||0;
  const sky=ctx.createLinearGradient(0,0,0,720);sky.addColorStop(0,'#040711');sky.addColorStop(.62,'#101a2e');sky.addColorStop(1,'#251c24');
  ctx.fillStyle=sky;ctx.fillRect(0,0,1280,720);
  for(let i=0;i<110;i++){const x=csRand(i,seed)*1280,y=csRand(i+200,seed)*430,a=.25+.55*csRand(i+400,seed);
    ctx.globalAlpha=a*(.7+.3*Math.sin(wTime*2+i));ctx.fillStyle='#dfe9ff';ctx.fillRect(x,y,1.5,1.5);}
  ctx.globalAlpha=1;cir(ctx,1110,96,42,'#c9d7e6','#eef6ff',2);cir(ctx,1096,86,7,'#9fb0c3');
  ctx.fillStyle='#0a0f19';for(let i=0;i<26;i++){const bx=i*52,bh=70+csRand(i+700,seed)*130;ctx.fillRect(bx,640-bh,44,bh);}
  const ground=640,top=118,x0=360,bw=560,floors=16,fh=(ground-top)/floors;
  const fall=clamp(t/1.18,0,1);
  if(fall<1){
    const bx=1120+(770-1120)*fall,by=30+(390-30)*fall;
    ctx.save();ctx.translate(bx,by);ctx.rotate(-.68);
    ctx.globalCompositeOperation='lighter';ctx.strokeStyle='rgba(255,176,32,.45)';ctx.lineWidth=7;
    ctx.beginPath();ctx.moveTo(20,-52);ctx.lineTo(2,-8);ctx.stroke();ctx.globalCompositeOperation='source-over';
    poly(ctx,[[-13,-22],[13,-22],[17,18],[-17,18]],'#9aa7ad','#39434a',2);
    poly(ctx,[[-13,-22],[0,-32],[13,-22]],'#d7e2e8','#39434a',1.5);
    poly(ctx,[[-17,18],[-30,30],[-8,22]],'#5d6a72','#2a3237',1);
    poly(ctx,[[17,18],[30,30],[8,22]],'#5d6a72','#2a3237',1);
    ctx.fillStyle='#a8ff3a';ctx.fillRect(-4,-8,8,8);ctx.restore();
  }
  const boom=t-1.18;
  if(boom>=0&&boom<.55){ctx.globalAlpha=Math.max(0,1-boom/.55);ctx.fillStyle='#ffffff';ctx.fillRect(0,0,1280,720);ctx.globalAlpha=1;}
  const k=clamp((t-1.48)/3.15,0,1);
  ctx.save();ctx.translate(Math.sin(t*40)*Math.max(0,1-k)*2,0);
  for(let i=0;i<floors;i++){
    const fi=clamp((k-i*.035)/.42,0,1),e=fi*fi,base=top+i*fh;
    const y=base+e*(ground-base-fh*.4),h=Math.max(4,fh*(1-e*.74));
    ctx.globalAlpha=1-e*.22;
    ctx.fillStyle=i%2?'#242b33':'#1c232a';ctx.fillRect(x0,y,bw,h);
    ctx.fillStyle='#39434b';ctx.fillRect(x0-8,y,bw+16,5);
    ctx.strokeStyle='rgba(8,12,16,.9)';ctx.lineWidth=1;ctx.strokeRect(x0,y,bw,h);
    for(let col=0;col<11;col++){
      const wx=x0+18+col*49,lit=csRand(i*17+col,seed)>.42&&e<.6;
      ctx.fillStyle=lit?(csRand(col+i*3+9,seed)>.5?'#ffd98a':'#9fe6ff'):'#0c1219';
      ctx.globalAlpha=(lit?.75:.9)*(1-e*.3);ctx.fillRect(wx,y+9,26,Math.max(3,h-18));
    }
    ctx.globalAlpha=1;
  }
  ctx.restore();
  if(k>.12){
    const ph=24+120*k;
    poly(ctx,[[x0-30,ground],[x0+70,ground-ph],[x0+200,ground-ph*.72],[x0+330,ground-ph],[x0+490,ground-ph*.6],[x0+bw+40,ground]],'#191d22','#0b0e12',2);
  }
  if(boom>0){
    for(let i=0;i<34;i++){
      const life=(t*22+i*47)%190,smx=x0+csRand(i+31,seed)*bw,y=ground-life*.9;
      ctx.globalAlpha=clamp(life/190,0,1)*.42;ctx.fillStyle=i%3?'#2f343a':'#4b5158';
      ctx.beginPath();ctx.arc(smx,y,16+life*.24,0,TAU);ctx.fill();
    }
    ctx.globalAlpha=1;
    for(let i=0;i<48;i++){
      const p=(t*150+i*37)%430,x=x0+csRand(i+90,seed)*bw;
      ctx.globalAlpha=clamp(1-p/430,0,1);ctx.fillStyle=i%2?'#ffb020':'#ff5a2a';
      ctx.save();ctx.translate(x+Math.sin(t*3+i)*24,ground-p);ctx.rotate(t*4+i);ctx.fillRect(-2.5,-2.5,5,5);ctx.restore();
    }
    ctx.globalAlpha=1;
  }
  ctx.fillStyle='#070a0e';ctx.fillRect(0,ground,1280,80);
}
function drawHeliBody(x,y,ang,rot){
  ctx.save();ctx.translate(x,y);ctx.rotate(ang);
  ctx.save();ctx.rotate(rot);ctx.strokeStyle='rgba(224,238,244,.8)';ctx.lineWidth=6;ctx.lineCap='round';
  ctx.beginPath();ctx.moveTo(-118,0);ctx.lineTo(118,0);ctx.moveTo(0,-118);ctx.lineTo(0,118);ctx.stroke();ctx.restore();
  poly(ctx,[[-24,-14],[-96,-8],[-118,-4],[-118,4],[-84,8],[-24,14]],'#3b4a55','#1b252c',2);
  poly(ctx,[[-108,-8],[-112,-40],[-102,-40],[-94,-8]],'#2d3941','#151d22',1.5);
  ctx.save();ctx.translate(-108,-40);ctx.rotate(rot*1.8);ctx.strokeStyle='#d8e6ec';ctx.lineWidth=3;
  ctx.beginPath();ctx.moveTo(-18,0);ctx.lineTo(18,0);ctx.moveTo(0,-18);ctx.lineTo(0,18);ctx.stroke();ctx.restore();
  ctx.fillStyle='#374852';ctx.beginPath();ctx.ellipse(0,0,62,27,0,0,TAU);ctx.fill();ctx.strokeStyle='#121a20';ctx.lineWidth=3;ctx.stroke();
  ctx.fillStyle='#9bdcf5';ctx.beginPath();ctx.ellipse(28,-4,22,18,0,0,TAU);ctx.fill();ctx.strokeStyle='#d8f2ff';ctx.lineWidth=2;ctx.stroke();
  ctx.fillStyle='#ff5d40';ctx.fillRect(-54,-24,7,5);ctx.fillRect(-54,19,7,5);
  ctx.strokeStyle='#1e272d';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(-34,26);ctx.lineTo(-40,42);ctx.lineTo(42,42);ctx.lineTo(36,26);ctx.moveTo(-14,26);ctx.lineTo(-14,42);ctx.moveTo(18,26);ctx.lineTo(18,42);ctx.stroke();
  ctx.restore();
}
function drawHeliEscapeScene(c,solo){
  const t=c.t,seed=c.seed||0;
  const sky=ctx.createLinearGradient(0,0,0,720);sky.addColorStop(0,solo?'#100d1e':'#101936');sky.addColorStop(.52,solo?'#3d2738':'#41405c');sky.addColorStop(.78,'#d46b52');sky.addColorStop(1,'#ffc07a');
  ctx.fillStyle=sky;ctx.fillRect(0,0,1280,720);
  for(let i=0;i<60;i++){const x=csRand(i+600,seed)*1280,y=csRand(i+660,seed)*260;ctx.globalAlpha=clamp(1-t*.35,0,1)*(.2+.4*csRand(i+710,seed));ctx.fillStyle='#e8f0ff';ctx.fillRect(x,y,1.5,1.5);}
  ctx.globalAlpha=1;cir(ctx,1060,410,54,'#ffdca3','#fff0cd',3);
  for(let i=0;i<7;i++){const x=((t*18+i*260)%1500)-160,y=170+i*31;ctx.globalAlpha=.16;ctx.fillStyle='#e7c6bb';ctx.beginPath();ctx.ellipse(x,y,120,17,0,0,TAU);ctx.fill();}
  ctx.globalAlpha=1;
  const bx=90,bw=760,topY=404,ground=720,floors=9,fh=(ground-topY)/floors,k=clamp((t-2.35)/3.6,0,1);
  ctx.fillStyle='#0c1117';ctx.fillRect(bx-24,topY-10,bw+48,18);
  for(let i=0;i<floors;i++){
    const fi=clamp((k-i*.045)/.5,0,1),e=fi*fi,base=topY+i*fh;
    const y=base+e*(ground-base-fh*.3),h=Math.max(5,fh*(1-e*.72));
    ctx.globalAlpha=1-e*.28;ctx.fillStyle=i%2?'#1d242c':'#171e25';ctx.fillRect(bx,y,bw,h);
    ctx.fillStyle='#303a42';ctx.fillRect(bx-6,y,bw+12,4);
    for(let col=0;col<14;col++){
      const lit=csRand(i*23+col+50,seed)>.55;
      ctx.fillStyle=lit?'#ffc86b':'#0b1118';ctx.globalAlpha=(lit?.8:.9)*(1-e*.3);
      ctx.fillRect(bx+20+col*52,y+8,26,Math.max(3,h-16));
    }
    ctx.globalAlpha=1;
  }
  for(let i=0;i<9;i++){
    const et=(t*.75+i*.41)%3.1,wx=bx+60+csRand(i+310,seed)*(bw-120),wy=topY+35+csRand(i+410,seed)*(ground-topY-70);
    if(et<1.15){const p=et/1.15,r=12+p*44;ctx.globalCompositeOperation='lighter';ctx.globalAlpha=(1-p)*.9;
      ctx.fillStyle=i%2?'#ff5a2a':'#ffd23f';ctx.beginPath();ctx.arc(wx,wy,r,0,TAU);ctx.fill();ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;}
  }
  if(k>.1){for(let i=0;i<22;i++){const life=(t*26+i*53)%180;ctx.globalAlpha=clamp(life/180,0,1)*.35;ctx.fillStyle=i%2?'#343a40':'#565e65';
    ctx.beginPath();ctx.arc(bx+csRand(i+510,seed)*bw,ground-life,20+life*.2,0,TAU);ctx.fill();}ctx.globalAlpha=1;}
  const runP=easeOut(clamp(t/2.05,0,1)),heroX=210+runP*450,heroY=topY-4;
  const figure=(x,y,coat)=>{
    ctx.fillStyle='rgba(0,0,0,.45)';ctx.beginPath();ctx.ellipse(x,y+8,15,4,0,0,TAU);ctx.fill();
    ctx.strokeStyle='#20272d';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(x-4,y+2);ctx.lineTo(x-5,y+10);ctx.moveTo(x+4,y+2);ctx.lineTo(x+6,y+10);ctx.stroke();
    poly(ctx,[[x-9,y-16],[x+9,y-16],[x+11,y+3],[x-11,y+3]],coat,'#1b232a',1.4);
    cir(ctx,x,y-23,7,'#d8b89a','#6d4d3a',1.2);
    ctx.fillStyle=coat==='#eef3f5'?'#2d3941':'#3a8b4a';ctx.beginPath();ctx.arc(x,y-26,7,Math.PI,TAU);ctx.fill();
  };
  figure(heroX,heroY,'#3a8b4a');if(!solo)figure(heroX-32,heroY,'#eef3f5');
  const fly=easeOut(clamp((t-2.0)/3.5,0,1));
  drawHeliBody(680+fly*760,352-fly*300,-.16*fly,t*19);
  ctx.fillStyle='#070a0e';ctx.fillRect(0,690,1280,30);
}
function drawOrbitalHeliScene(c){
  const t=c.t,seed=c.seed||0,fall=easeOut(clamp(t/2.1,0,1));
  const sky=ctx.createLinearGradient(0,0,0,720);sky.addColorStop(0,'#03060e');sky.addColorStop(.55,'#161d2c');sky.addColorStop(1,'#4a2118');
  ctx.fillStyle=sky;ctx.fillRect(0,0,1280,720);
  for(let i=0;i<90;i++){const x=csRand(i+900,seed)*1280,y=csRand(i+990,seed)*300;
    ctx.globalAlpha=.2+.5*csRand(i+1100,seed);ctx.fillStyle='#dfe9ff';ctx.fillRect(x,y,1.5,1.5);}
  ctx.globalAlpha=1;
  for(let i=0;i<14;i++){const bx=i*96-20,bh=260+csRand(i+1200,seed)*220;
    ctx.fillStyle='#0a0f16';ctx.fillRect(bx,640-bh,80,bh);
    ctx.fillStyle=csRand(i+1300,seed)>.6?'#40341c':'#131b26';ctx.fillRect(bx+16,640-bh+18,18,12);}
  ctx.fillStyle='#151a20';ctx.fillRect(0,640,1280,80);
  ctx.fillStyle='rgba(10,14,18,.95)';ctx.beginPath();ctx.ellipse(650,632,150,34,0,0,TAU);ctx.fill();
  ctx.strokeStyle='rgba(255,210,63,.7)';ctx.lineWidth=4;ctx.setLineDash([16,12]);ctx.beginPath();ctx.ellipse(650,632,132,26,0,0,TAU);ctx.stroke();ctx.setLineDash([]);
  ctx.textAlign='center';ctx.font='900 34px "Russo One",Rubik,sans-serif';ctx.fillStyle='rgba(255,210,63,.75)';ctx.fillText('H',650,644);ctx.textAlign='left';
  if(t<1.05){
    ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=clamp(1-t/1.05,0,1)*.9;
    ctx.strokeStyle='#9be7ff';ctx.lineWidth=14;ctx.beginPath();ctx.moveTo(690,-60);ctx.lineTo(650,600);ctx.stroke();
    ctx.strokeStyle='#ffffff';ctx.lineWidth=4;ctx.stroke();ctx.restore();
  }
  const hx=760-110*fall,hy=-160+720*fall,ang=.9*fall;
  ctx.save();ctx.translate(hx,hy);ctx.rotate(ang);
  for(let i=0;i<14;i++){const p=(t*30+i*21)%110;ctx.globalAlpha=clamp(1-p/110,0,1)*.75;
    ctx.fillStyle=i%3?'#ff6a2a':'#ffd23f';ctx.beginPath();ctx.arc(-rand(0,1)*20+Math.sin(i*3)*12,p*.6-30,6+p*.16,0,TAU);ctx.fill();}
  ctx.globalAlpha=1;drawHeliBody(0,0,0,t*24);ctx.restore();
  if(t>=2.0){
    const k=clamp((t-2.0)/1.5,0,1);
    ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=(1-k)*.95;
    for(let i=0;i<5;i++){ctx.fillStyle=i%2?'#ffffff':'#ffd23f';ctx.beginPath();ctx.arc(650+Math.sin(i*2.3)*28,610+Math.cos(i*1.7)*16,(170-i*25)*(1-k*.35),0,TAU);ctx.fill();}
    ctx.restore();
    for(let i=0;i<34;i++){const p=(t*36+i*53)%250,lx=650+csRand(i+1400,seed)*230-115;
      ctx.globalAlpha=clamp(1-p/250,0,1)*.5;ctx.fillStyle=i%3?'#3a3734':'#5c4a3c';
      ctx.beginPath();ctx.arc(lx,620-p,12+p*.13,0,TAU);ctx.fill();}
    ctx.globalAlpha=1;
  }
  const heroX=250+Math.sin(t*4)*Math.max(0,1-t)*4,heroY=640;
  ctx.fillStyle='rgba(0,0,0,.5)';ctx.beginPath();ctx.ellipse(heroX,heroY+6,16,5,0,0,TAU);ctx.fill();
  ctx.strokeStyle='#20272d';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(heroX-5,heroY-4);ctx.lineTo(heroX-7,heroY+6);ctx.moveTo(heroX+5,heroY-4);ctx.lineTo(heroX+7,heroY+6);ctx.stroke();
  ctx.fillStyle='#3a8b4a';ctx.fillRect(heroX-11,heroY-36,22,32);
  ctx.fillStyle='#d8b89a';ctx.beginPath();ctx.arc(heroX,heroY-44,8,0,TAU);ctx.fill();
  ctx.fillStyle='#26313a';ctx.beginPath();ctx.arc(heroX,heroY-46,8,Math.PI,TAU);ctx.fill();
  ctx.fillStyle='#070a0e';ctx.fillRect(0,690,1280,30);
}
function drawRpgDialog(c){
  const pad=Math.max(12,14*uiS),bh=clamp(H*.26,126,196),y=H-bh-pad;
  ctx.save();ctx.fillStyle='rgba(0,0,0,.94)';rr(ctx,pad,y,W-pad*2,bh,2);ctx.fill();
  ctx.strokeStyle='#ffffff';ctx.lineWidth=4;ctx.stroke();
  const fs=clamp(18*uiS,15,24),lh=fs*1.48,maxW=W-pad*2-44;
  ctx.font='700 '+fs+'px Rubik,sans-serif';ctx.textAlign='left';ctx.textBaseline='alphabetic';
  const shown='* '+c.text.slice(0,Math.floor(c.shown)),words=shown.split(' '),lines=[];let line='';
  for(const word of words){const test=line?line+' '+word:word;
    if(line&&ctx.measureText(test).width>maxW){lines.push(line);line=word;}else line=test;}
  lines.push(line);
  const maxLines=Math.max(1,Math.floor((bh-42)/lh)),start=Math.max(0,lines.length-maxLines);
  ctx.fillStyle='#ffffff';
  for(let i=start;i<lines.length;i++)ctx.fillText(lines[i],pad+22,y+32+(i-start)*lh);
  if(c.shown>=c.text.length){
    ctx.globalAlpha=.55+.45*Math.sin(wTime*5);ctx.font='700 '+clamp(13*uiS,11,16)+'px Rubik,sans-serif';
    ctx.textAlign='right';ctx.fillStyle='#ffffff';ctx.fillText('Нажмите, чтобы продолжить ▶',W-pad-22,y+bh-16);
  }
  ctx.restore();ctx.globalAlpha=1;ctx.textAlign='left';
}
function drawRaidCutscene(){
  ctx.setTransform(DPR,0,0,DPR,0,0);ctx.fillStyle='#05070c';ctx.fillRect(0,0,W,H);
  const c=raidCutscene;if(!c)return;
  const sc=Math.min(W/1280,H/720);
  ctx.save();ctx.translate(W/2,H/2);ctx.scale(sc,sc);ctx.translate(-640,-360);
  if(c.kind==='nuke_collapse')drawNukeCollapseScene(c);
  else if(c.kind==='orbital_heli')drawOrbitalHeliScene(c);
  else drawHeliEscapeScene(c,c.kind==='heli_alone');
  ctx.restore();drawRpgDialog(c);
}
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
