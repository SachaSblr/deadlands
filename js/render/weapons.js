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
