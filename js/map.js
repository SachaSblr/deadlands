"use strict";

const CH=512;
const BIO={snow:{c:['#dce8f0','#d8e4ed','#e1eaf2','#d5e2eb'],s:'#b0c4d4',d:'#ffffff'},taiga:{c:['#2f5c33','#336137','#2b5730','#36653a'],s:'#26492a',d:'#3a6e3e'},meadow:{c:['#3e7a36','#417f39','#3a7433','#44823c'],s:'#356b2e',d:'#4a8a3e'},swamp:{c:['#3c5a3b','#41603f','#38553a','#456544'],s:'#2f4a30',d:'#4a6e48'},autumn:{c:['#6f6c33','#75713a','#6a6630','#7a7440'],s:'#5c582a',d:'#847c42'},savanna:{c:['#8c8238','#968b3e','#827832','#9e9244'],s:'#6e662a',d:'#b0a252'},desert:{c:['#dcc06f','#dfc373','#d9bd6b','#ddc271'],s:'#c2a158',d:'#f0d99a'}};
function heightAt(x,y){
const rx=x*.8-y*.6,ry=x*.6+y*.8;
const wx=rx+(vnoise(rx,ry,420,seed+17)-.5)*150;
const wy=ry+(vnoise(rx,ry,420,seed+19)-.5)*150;
const rx2=wx*.6+wy*.8,ry2=-wx*.8+wy*.6;
const ridge=Math.abs(vnoise(wx,wy,1900,seed+101)-.5)*2,rw=.085+.015*vnoise(rx2,ry2,700,seed+103),river=ridge<rw?(1-ridge/rw)*.65:0;
let h=.455+vnoise(wx,wy,1200,1337)*.22+vnoise(rx2,ry2,480,7331)*.12+vnoise(wx,wy,140,991)*.12*(1-river*.85);
const ln=vnoise(rx2,ry2,1350,seed+404),lake=ln<.24?Math.pow((.24-ln)/.24,1.4)*(.55+.45*vnoise(wx,wy,220,seed+405)):0;
h-=1-(1-river)*(1-lake*.32);
const d=Math.hypot(x,y);if(d<380)h+=(1-d/380)*.35;return h;}
function mixHex(a,b,t){t=clamp(t,0,1);const n=h=>parseInt(h.slice(1),16),x=n(a),y=n(b),r=Math.round(((x>>16)&255)*(1-t)+((y>>16)&255)*t),g=Math.round(((x>>8)&255)*(1-t)+((y>>8)&255)*t),bl=Math.round((x&255)*(1-t)+(y&255)*t);return '#'+((1<<24)|(r<<16)|(g<<8)|bl).toString(16).slice(1);}
function climateAt(x,y){const cx=x*.866-y*.5,cy=x*.5+y*.866;
const wx=cx+(vnoise(cx,cy,850,seed+61)-.5)*320;
const wy=cy+(vnoise(cx,cy,850,seed+67)-.5)*320;
return{t:vnoise(wx,wy,4200,seed+11),h:vnoise(wx,wy,3800,seed+22)};}
function biomeInfo(x,y){const c=climateAt(x,y),t=c.t,h=c.h;
const up=(v,b)=>clamp(.5+(v-b)/.06,0,.5),down=(v,b)=>clamp(.5-(v-b)/.06,0,.5);
if(t<.28)return{b:'snow',alt:'taiga',mix:up(t,.28)};
if(t<.34){const ms=down(t,.28),mm=up(t,.44);return ms>=mm?{b:'taiga',alt:'snow',mix:ms}:{b:'taiga',alt:'meadow',mix:mm};}
if(t<.44)return{b:'taiga',alt:'meadow',mix:up(t,.44)};
if(h>.62)return{b:'swamp',alt:'meadow',mix:down(h,.62)};
if(t>=.78){if(h<.45){const mt=down(t,.78),mh=up(h,.45);return{b:'desert',alt:'savanna',mix:Math.max(mt,mh)};}
const mt=down(t,.78),mh=down(h,.45);return mt>=mh?{b:'savanna',alt:'autumn',mix:mt}:{b:'savanna',alt:'desert',mix:mh};}
if(t>.62){if(h<.38){const mh=up(h,.38),md=up(t,.78);return md>=mh?{b:'savanna',alt:'desert',mix:md}:{b:'savanna',alt:'autumn',mix:mh};}
const mt=down(t,.62),mh=down(h,.38),ms=up(t,.78);
if(ms>=mt&&ms>=mh)return{b:'autumn',alt:'savanna',mix:ms};
return mt>=mh?{b:'autumn',alt:'meadow',mix:mt}:{b:'autumn',alt:'savanna',mix:mh};}
const mt=down(t,.44),mh=up(h,.62),ma=up(t,.62);
if(ma>=mt&&ma>=mh)return{b:'meadow',alt:'autumn',mix:ma};
if(mh>=mt)return{b:'meadow',alt:'swamp',mix:mh};
return{b:'meadow',alt:'taiga',mix:mt};}
function biomeAt(x,y){return biomeInfo(x,y).b;}
function swampWaterAt(x,y,h){
const bi=biomeInfo(x,y);
const swK=bi.b==='swamp'?(1-bi.mix):(bi.alt==='swamp'?bi.mix:0);
if(swK<=.25||h>=.375)return false;
const sx=x*.8-y*.6+(vnoise(x,y,260,seed+71)-.5)*90;
const sy=x*.6+y*.8+(vnoise(x,y,260,seed+73)-.5)*90;
const n=vnoise(sx,sy,240,seed+77)*.65+vnoise(sx,sy,95,seed+79)*.35;
return n>(.76-swK*.12);
}
function waterAt(x,y,h){return h<.33||swampWaterAt(x,y,h);}
function isWater(x,y){const h=heightAt(x,y),wat=waterAt(x,y,h);if(!wat)return false;if(bridgeAt(x,y,h,true))return false;return true;}
function isShore(x,y){const h=heightAt(x,y);return h>=.315&&h<.345;}
function pathField(x,y){
const wx=x+(vnoise(x,y,680,seed+301)-.5)*340+(vnoise(x,y,210,seed+302)-.5)*85;
const wy=y+(vnoise(x,y,680,seed+305)-.5)*340+(vnoise(x,y,210,seed+306)-.5)*85;
return vnoise(wx,wy,1450,seed+303)-.5;
}
function pathMetric(x,y){
const v=pathField(x,y),e=16;
const gx=(pathField(x+e,y)-v)/e,gy=(pathField(x,y+e)-v)/e;
const grad=Math.hypot(gx,gy)||.0005;
return{dist:Math.abs(v)/grad,lim:21+5*vnoise(x,y,240,seed+307),ang:Math.atan2(gy,gx)};
}
function pathAt(x,y,h,water){if(h<=.354||water)return false;const pm=pathMetric(x,y);return pm.dist<pm.lim;}
function bridgeAt(x,y,h,wat){
if(h>=.344)return false;
const pm=pathMetric(x,y);
if(pm.dist>=pm.lim+2)return false;
const tx=-Math.sin(pm.ang),ty=Math.cos(pm.ang);
const cross=(dx,dy)=>{let seen=wat;
for(let s=16;s<=240;s+=24){const ax=x+dx*s,ay=y+dy*s;if(waterAt(ax,ay,heightAt(ax,ay)))seen=true;else if(seen)return true;}
return false;};
if(wat?(cross(tx,ty)&&cross(-tx,-ty)):(cross(tx,ty)||cross(-tx,-ty)))return true;
const e=12,gx=(heightAt(x+e,y)-heightAt(x-e,y))/(2*e),gy=(heightAt(x,y+e)-heightAt(x,y-e))/(2*e),gl=Math.hypot(gx,gy);
if(gl<.0005)return false;
const nx=gx/gl,ny=gy/gl;
return wat?(cross(nx,ny)&&cross(-nx,-ny)):(cross(nx,ny)||cross(-nx,-ny));
}
function isBridge(x,y){const h=heightAt(x,y);return bridgeAt(x,y,h,waterAt(x,y,h));}
function isPath(x,y){const h=heightAt(x,y);return pathAt(x,y,h,waterAt(x,y,h));}
function landAt(x,y,r){const d=Math.max(r*.85,18);if(heightAt(x,y)<.385||isWater(x,y))return false;
return heightAt(x-d,y)>=.385&&heightAt(x+d,y)>=.385&&heightAt(x,y-d)>=.385&&heightAt(x,y+d)>=.385&&!isWater(x-d,y)&&!isWater(x+d,y)&&!isWater(x,y-d)&&!isWater(x,y+d);}
function chunkAt(cx,cy){const key=cx+','+cy;let c=chunks.get(key);if(c)return c;
const rng=mulberry32((hash2(cx,cy,seed)*4294967295)>>>0),g=document.createElement('canvas');g.width=256;g.height=256;
const gc=g.getContext('2d');gc.scale(.5,.5);const x0=cx*CH,y0=cy*CH,objs=[],glints=[],bioC=biomeAt(x0+256,y0+256),wet=new Uint8Array(4096);
for(let iy=0;iy<64;iy++)for(let ix=0;ix<64;ix++){const gx=cx*64+ix,gy=cy*64+iy,px=ix*8,py=iy*8,wx=x0+px+4,wy=y0+py+4,h=heightAt(wx,wy),bi=biomeInfo(wx,wy),b=bi.b,base=BIO[b],alt=BIO[bi.alt],m=bi.mix,snowK=b==='snow'?(1-m):(bi.alt==='snow'?m:0),pal={c:base.c.map((v,i)=>mixHex(v,alt.c[i],m)),s:mixHex(base.s,alt.s,m),d:mixHex(base.d,alt.d,m)},sw=swampWaterAt(wx,wy,h),wat=h<.33||sw,path=pathAt(wx,wy,h,wat),bridge=bridgeAt(wx,wy,h,wat),pm=bridge?pathMetric(wx,wy):null;let col,iceK=0;
if(wat){const baseWater=sw?'#3a7ca5':mixHex('#173f5f','#2e86c1',clamp((h-.22)/.11,0,1));iceK=clamp((0.36-climateAt(wx,wy).t)/0.14,0,1);col=mixHex(baseWater,'#8ec5e8',iceK);}
else if(h<.352){const sandCol=hash2(gx,gy,seed+8)<.5?'#c2b280':'#b3a374';col=mixHex(sandCol,'#b8c9d6',snowK);}
else if(path){const dirtPathCol=hash2(gx,gy,seed+12)<.5?'#6b5636':'#75603c',snowPathCol=hash2(gx,gy,seed+12)<.5?'#9eb5c9':'#8da6bc';col=mixHex(dirtPathCol,snowPathCol,snowK);}
else{const soft=mixHex(pal.c[0],pal.c[1],vnoise(wx,wy,480,seed+5));col=hash2(gx,gy,seed+5)<.35?mixHex(soft,pal.c[2],.3):soft;}
gc.fillStyle=col;gc.fillRect(px,py,8,8);
if(bridge){gc.save();gc.translate(px+4,py+4);gc.rotate(pm.ang);
for(let k=-1;k<=1;k++){const oy=k*3;gc.fillStyle=hash2(gx,gy,seed+15+k)<.5?'#7d4e24':'#69401c';gc.fillRect(-5,oy-1.2,10,2.4);gc.fillStyle='#3b2412';gc.fillRect(-5,oy+1.2,10,.7);}
if(pm.dist>pm.lim-1){gc.fillStyle='#4a2c11';gc.fillRect(-5,-5,1.5,10);gc.fillRect(3.5,-5,1.5,10);}
gc.restore();}
if(path){const bx=px+((hash2(gx,gy,seed+13)*6)|0),by=py+((hash2(gx,gy,seed+14)*6)|0);
gc.fillStyle=mixHex('#5c4a2e','#7d96aa',snowK);
if(snowK>.5){gc.fillRect(bx,by,2,1);gc.fillRect(bx+2,by+2,1,2);}
else gc.fillRect(bx,by,2,2);}
if(!wat&&!path&&h>=.365){const h1=hash2(gx,gy,seed+6);
if(snowK>.5){if(snowK>.82&&h1<.14){gc.fillStyle='#ffffff';gc.beginPath();gc.ellipse(px+4,py+5,3.5,2,0,0,TAU);gc.fill();}
else if(h1>.93){gc.strokeStyle='#8a7a66';gc.lineWidth=1;const bx=px+4,by=py+4;gc.beginPath();gc.moveTo(bx-2,by+1);gc.lineTo(bx,by-1);gc.lineTo(bx+2,by-2);gc.stroke();}}
else if(b==='desert'){if(h1<.65){gc.strokeStyle=pal.d;gc.lineWidth=1;gc.beginPath();gc.moveTo(px+1,py+3);gc.quadraticCurveTo(px+4,py+1,px+7,py+3);gc.moveTo(px+1,py+6);gc.quadraticCurveTo(px+4,py+4,px+7,py+6);gc.stroke();}}
else if(b==='savanna'){if(h1<.3){gc.strokeStyle='#9a8a3a';gc.lineWidth=1;const bx=px+3,by=py+6;gc.beginPath();gc.moveTo(bx,by);gc.lineTo(bx-1,by-4);gc.moveTo(bx+1,by);gc.lineTo(bx+3,by-5);gc.stroke();}
else if(h1<.46){gc.fillStyle='#8b8372';gc.beginPath();gc.ellipse(px+5,py+5,2,1.4,0,0,TAU);gc.fill();}}
else{if(h1<.025){gc.fillStyle='#6b5636';gc.fillRect(px+((hash2(gx,gy,seed+1)*5)|0),py+((hash2(gx,gy,seed+2)*5)|0),3,2);}
if(h1>=.025&&h1<.2){gc.fillStyle=h1<.1?pal.s:pal.d;gc.fillRect(px+((hash2(gx,gy,seed+1)*6)|0),py+((hash2(gx,gy,seed+2)*6)|0),2,2);}
if(h1>.88&&b!=='swamp'){gc.strokeStyle=pal.d;gc.lineWidth=1;const bx=px+4,by=py+5;gc.beginPath();gc.moveTo(bx,by);gc.lineTo(bx-2,by-4);gc.moveTo(bx,by);gc.lineTo(bx+2,by-5);gc.stroke();}}}
if(wat){wet[iy*64+ix]=1;if(!bridge&&iceK>.5&&hash2(gx,gy,seed+34)<.12){gc.strokeStyle='#ffffff';gc.lineWidth=1;const bx=px+2,by=py+3;gc.beginPath();gc.moveTo(bx,by);gc.lineTo(bx+3,by+2);gc.lineTo(bx+6,by+1);gc.stroke();}
if(!bridge&&hash2(gx,gy,seed+9)<.035)glints.push({x:wx,y:wy,ph:hash2(gx,gy,seed+3)*TAU});}
if(!bridge&&snowK<.5&&h>=.327&&h<.343&&hash2(gx,gy,seed+24)<.14){const stems=1+((hash2(gx,gy,seed+27)*2)|0);for(let k=0;k<stems;k++){const rx=px+1+hash2(gx*3+k,gy*5,seed+25)*6,ry=py+6+hash2(gx*7+k,gy*11,seed+26)*2;
gc.strokeStyle='#1e8449';gc.lineWidth=1.5;gc.beginPath();gc.moveTo(rx,ry);gc.lineTo(rx-2,ry-8);gc.stroke();gc.strokeStyle='#27ae60';gc.beginPath();gc.moveTo(rx,ry);gc.lineTo(rx+2,ry-7);gc.stroke();gc.fillStyle='#6e2c00';gc.beginPath();gc.ellipse(rx-2,ry-9,1.5,2.5,0,0,TAU);gc.fill();}}}
if(bioC==='swamp'||biomeAt(x0+64,y0+448)==='swamp')for(let i=0;i<70;i++){const lx2=rng()*CH,ly2=rng()*CH,wx=x0+lx2,wy=y0+ly2,mi=((ly2/8)|0)*64+((lx2/8)|0);
if(isBridge(wx,wy))continue;
if(!wet[mi]&&heightAt(wx,wy)>=.47)continue;
if(rng()<.5){gc.fillStyle='#4f6b43';gc.beginPath();gc.ellipse(lx2,ly2,rng()*7+4,rng()*4+2,rng()*TAU,0,TAU);gc.fill();gc.fillStyle='#6f8a4a';gc.beginPath();gc.ellipse(lx2-1,ly2-1,rng()*3+1,1.5,0,0,TAU);gc.fill();}
else{gc.strokeStyle=rng()<.5?'#7f9b4a':'#9aae5c';gc.lineWidth=1.6;for(let j=0;j<randi(3,6);j++){const rx=lx2+rng()*14-7,ry=ly2+rng()*4-2;gc.beginPath();gc.moveTo(rx,ry);gc.lineTo(rx+rng()*5-2.5,ry-rng()*12-6);gc.stroke();}}}
for(let i=0;i<26;i++){const lx2=rng()*CH,ly2=rng()*CH,wx=x0+lx2,wy=y0+ly2,hh=heightAt(wx,wy);
if(hh<.39||isWater(wx,wy))continue;
const b=biomeAt(wx,wy),roll=rng();
if(b==='autumn'&&roll<.5){gc.fillStyle=choice(['#b06a28','#c47a2e','#a85f20']);gc.save();gc.translate(lx2,ly2);gc.rotate(rng()*TAU);gc.fillRect(-3,-1.5,6,3);gc.restore();}
else if(b==='snow'&&roll<.5){gc.strokeStyle='#8a7a66';gc.lineWidth=1;gc.beginPath();gc.moveTo(lx2-3,ly2+2);gc.lineTo(lx2,ly2-1);gc.lineTo(lx2+3,ly2-3);gc.stroke();}
else if(b==='savanna'&&roll<.5){gc.strokeStyle=choice(['#9a8a3a','#b0a252']);gc.lineWidth=1.2;for(let j=0;j<randi(2,4);j++){const bx=lx2+j*2-3,by=ly2+2;gc.beginPath();gc.moveTo(bx,by);gc.lineTo(bx+rng()*4-2,by-rng()*7-3);gc.stroke();}}
else if((b==='meadow'||b==='taiga'||b==='swamp')&&roll<.42){gc.strokeStyle=choice(b==='taiga'?['#1e4d26','#2a5e30']:['#2d6a2e','#3e8e41','#52b755']);gc.lineWidth=1.6;for(let j=0;j<randi(3,5);j++){const bx=lx2+rng()*10-5,by=ly2+rng()*6-3;gc.beginPath();gc.moveTo(bx,by);gc.lineTo(bx+rng()*6-3,by-rng()*6-6);gc.stroke();}}
else if(roll<.6){gc.fillStyle='#7f8c8d';gc.beginPath();gc.ellipse(lx2,ly2,rng()*3+2,rng()*2+1.5,0,0,TAU);gc.fill();gc.fillStyle='#aeb6bf';gc.beginPath();gc.ellipse(lx2-1,ly2-1,1.5,1,0,0,TAU);gc.fill();}
else if(roll<.74&&b==='meadow'){gc.strokeStyle='#27ae60';gc.lineWidth=1;gc.beginPath();gc.moveTo(lx2,ly2+4);gc.lineTo(lx2,ly2);gc.stroke();gc.fillStyle=choice(['#f4d03f','#ffffff','#85c1e9','#f1948a']);gc.beginPath();gc.arc(lx2,ly2,2.4,0,TAU);gc.fill();}
else if(b==='swamp'&&roll<.8){gc.fillStyle='#e8dcc8';gc.fillRect(lx2-1,ly2-3,2,4);gc.fillStyle='#c0392b';gc.beginPath();gc.arc(lx2,ly2-4,3,Math.PI,0);gc.fill();}}
function place(kind,size,opt){opt=opt||{};for(let a=0;a<12;a++){const ox=opt.x!==undefined?opt.x:x0+size+12+rng()*(CH-2*(size+12)),oy=opt.y!==undefined?opt.y:y0+size+12+rng()*(CH-2*(size+12));
const b=biomeAt(ox,oy);
if(kind==='tree'&&b==='desert'){kind='cactus';size=size*(.8+rng()*.45);}
if(kind==='bush'&&b==='desert')continue;
const m=size+12;
if(ox<x0+m||ox>x0+CH-m||oy<y0+m||oy>y0+CH-m)continue;
if(Math.hypot(ox,oy)<size+150||!landAt(ox,oy,size))continue;
if(isBridge(ox,oy))continue;
if((kind==='tree'||kind==='boulder'||kind==='cactus')&&isPath(ox,oy))continue;
if(objs.some(o=>Math.hypot(ox-o.x,oy-o.y)<size+o.size+12))continue;
const o={kind,x:ox,y:oy,size,ph:rng()*TAU,rustle:0,flash:0};
if(kind==='tree'){o.style=b==='taiga'?'pine':b==='snow'?'snowpine':b==='autumn'?'autumn':b==='savanna'?'acacia':'oak';o.hitR=size*.24;o.solid=true;o.th=20+size*.38;o.hp=100;o.maxhp=100;o.dead=false;o.shake=0;o.blobs=[];
if(o.style!=='pine'&&o.style!=='snowpine')for(let j=0;j<5;j++){const ba=rng()*TAU,bd=size*.25+rng()*size*.27;o.blobs.push({dx:Math.cos(ba)*bd,dy:Math.sin(ba)*bd,r:size*.52+rng()*size*.2});}}
else if(kind==='cactus'){o.size=size;o.solid=true;o.hitR=size*.25;o.hp=70;o.maxhp=70;o.dead=false;o.shake=0;o.arms=[];
for(let j=0;j<randi(1,3);j++)o.arms.push({side:rng()<.5?-1:1,dy:-size*(.3+rng()*.35),h:size*(.28+rng()*.2)});
if(rng()<.35)o.flower=choice(['#ff5252','#ffd740','#ff6e40']);}
else if(kind==='bush'){o.style=b;o.blobs=[];for(let j=0;j<4;j++){const ba=rng()*TAU,bd=size*.2+rng()*size*.25;o.blobs.push({dx:Math.cos(ba)*bd,dy:Math.sin(ba)*bd,r:size*.5+rng()*size*.25});}
o.berries=[];if(rng()<.45)for(let j=0;j<randi(4,7);j++)o.berries.push({dx:rng()*size*1.1-size*.55,dy:rng()*size-size*.55});}
else if(kind==='boulder'){o.hitR=size*.8;o.solid=true;o.hp=100;o.maxhp=100;o.dead=false;o.shake=0;o.poly=[];o.top=[];
for(let j=0;j<9;j++){const ang=TAU/9*j,r2=size*(.78+rng()*.3);o.poly.push(Math.cos(ang)*r2,Math.sin(ang)*r2*.82);o.top.push(Math.cos(ang)*r2*.62-size*.14,Math.sin(ang)*r2*.5-size*.16);}
o.crack=[rng()*size*.3-size*.4,rng()*size*.4-size*.2,rng()*size*.2,rng()*size*.35-size*.1,rng()*size*.3+size*.15,rng()*size*.4-size*.25];
const or=opt.ore!==undefined?opt.ore:rng();o.ore=or<.03?'diamond':or<.11?'gold':or<.27?'iron':or<.52?'copper':null;if(b==='snow'&&!o.ore&&rng()<.25)o.ore='diamond';o.veins=[];
if(o.ore)for(let j=0;j<randi(2,5);j++){const va=rng()*TAU,vd=size*.1+rng()*size*.48;o.veins.push({dx:Math.cos(va)*vd,dy:Math.sin(va)*vd*.78,r:2.5+rng()*2});}}
else if(kind==='barrel'){o.hitR=11;o.solid=true;o.hp=34;o.dead=false;}
else if(kind==='crate'){o.hitR=size*.62;o.solid=true;o.hp=26;o.dead=false;}
else if(kind==='leafpile'){o.blobs=[];for(let j=0;j<randi(5,8);j++){const ba=rng()*TAU,bd=size*.5*rng();o.blobs.push({dx:Math.cos(ba)*bd,dy:Math.sin(ba)*bd*.6,r:size*.22+rng()*size*.18,a:rng()*TAU,c:choice(['#b06a28','#c47a2e','#d4883a','#9c5a22'])});}}
else if(kind==='fire'){o.logs=[];for(let j=0;j<3;j++)o.logs.push(rng()*TAU);}
else if(kind==='lamp'){o.hitR=5;o.solid=true;o.h=34+rng()*8;}
objs.push(o);return o;}return null;}
for(let i=0;i<randi(13,19);i++){const r=rng();place(r<.48?'tree':r<.78?'bush':'boulder',r<.48?24+rng()*14:r<.78?14+rng()*8:18+rng()*12);}
if(rng()<.25){const px=x0+90+rng()*(CH-180),py=y0+90+rng()*(CH-180),onPath=isPath(px,py)||isPath(px+36,py)||isPath(px,py+36);
if(Math.hypot(px,py)>230&&landAt(px,py,80)&&rng()<(onPath?.55:.18)){
if(rng()<.5){if(place('fire',14,{x:px,y:py})){
for(let i=0;i<randi(1,2);i++){const a=rng()*TAU,d=30+rng()*22;place('lamp',8,{x:px+Math.cos(a)*d,y:py+Math.sin(a)*d});}
for(let i=0;i<randi(2,3);i++){const a=rng()*TAU,d=34+rng()*26;place('barrel',12,{x:px+Math.cos(a)*d,y:py+Math.sin(a)*d});}
for(let i=0;i<randi(2,4);i++){const a=rng()*TAU,d=26+rng()*30;place('crate',13,{x:px+Math.cos(a)*d,y:py+Math.sin(a)*d});}
}}else{
for(let i=0;i<randi(3,5);i++){const a=rng()*TAU,d=rng()*44,ore=i%2===0?choice(['iron','copper','gold']):null;place('boulder',18+rng()*12,{x:px+Math.cos(a)*d,y:py+Math.sin(a)*d,ore:ore});}
for(let i=0;i<randi(2,3);i++){const a=rng()*TAU,d=38+rng()*26;place('boulder',14+rng()*8,{x:px+Math.cos(a)*d,y:py+Math.sin(a)*d,ore:'copper'});}
}}}
for(let i=0;i<randi(1,3);i++)if(rng()<.55)place('barrel',12);
const fx=x0+40+rng()*(CH-80),fy=y0+40+rng()*(CH-80);
if(rng()<.14||(isPath(fx,fy)&&rng()<.4))place('fire',14,{x:fx,y:fy});
const lx=x0+40+rng()*(CH-80),ly=y0+40+rng()*(CH-80);
if(rng()<.12||(isPath(lx,ly)&&rng()<.45))place('lamp',8,{x:lx,y:ly});
if(bioC==='autumn'||biomeAt(x0+448,y0+64)==='autumn')for(let i=0;i<randi(3,6);i++)if(rng()<.65)place('leafpile',14+rng()*8);
c={g,objs,glints,cx,cy,swampy:bioC==='swamp'};chunks.set(key,c);
if(chunks.size>62){const ax=Math.floor(cam.x/CH),ay=Math.floor(cam.y/CH);for(const[k,v]of chunks)if(!v.dirty&&Math.max(Math.abs(v.cx-ax),Math.abs(v.cy-ay))>3)chunks.delete(k);}
return c;}
function eachSolid(x,y,r,fn){const x1=Math.floor((x-r)/CH),x2=Math.floor((x+r)/CH),y1=Math.floor((y-r)/CH),y2=Math.floor((y+r)/CH);
for(let cx=x1;cx<=x2;cx++)for(let cy=y1;cy<=y2;cy++){const c=chunkAt(cx,cy);
for(const o of c.objs){if(!o.solid||o.dead)continue;const hr=o.hitR+r;if(Math.abs(o.x-x)>hr||Math.abs(o.y-y)>hr)continue;if(dist2(x,y,o.x,o.y)<hr*hr&&fn(o))return;}}}
function nearObjs(x,y,r){const out=[],x1=Math.floor((x-r)/CH),x2=Math.floor((x+r)/CH),y1=Math.floor((y-r)/CH),y2=Math.floor((y+r)/CH);
for(let cx=x1;cx<=x2;cx++)for(let cy=y1;cy<=y2;cy++)for(const o of chunkAt(cx,cy).objs)out.push(o);return out;}
function moveEnt(e,dx,dy){const pad=Math.max(Math.abs(dx),Math.abs(dy))+70;
e.x+=dx;e.y+=dy;
for(let pass=0;pass<2;pass++){
eachSolid(e.x,e.y,e.r+pad,o=>{
const hr=o.hitR+e.r,vx=e.x-o.x,vy=e.y-o.y,d2=vx*vx+vy*vy;
if(d2<hr*hr){const d=Math.sqrt(d2)||.001,ov=hr-d;e.x+=(vx/d)*ov;e.y+=(vy/d)*ov;}
return false;});}}
function steerDir(e,tx,ty){
let sx=tx,sy=ty;
const look=e.r+26;
eachSolid(e.x,e.y,look+45,o=>{
if(!o.hitR||o.hitR<=0||o.dead)return false;
const vx=e.x-o.x,vy=e.y-o.y,d=Math.hypot(vx,vy)||.001,lim=o.hitR+look;
if(d<lim){
const w=(lim-d)/lim,nx=vx/d,ny=vy/d;
const side=(tx*(-ny)+ty*nx)>=0?1:-1;
sx+=(nx*0.55+(-ny*side)*1.45)*w*1.9;
sy+=(ny*0.55+(nx*side)*1.45)*w*1.9;
}return false;});
const l=Math.hypot(sx,sy)||1,nx=sx/l,ny=sy/l;
if(e.smx===undefined){e.smx=nx;e.smy=ny;}
else{e.smx=lerp(e.smx,nx,.22);e.smy=lerp(e.smy,ny,.22);const sl=Math.hypot(e.smx,e.smy)||1;e.smx/=sl;e.smy/=sl;}
return{x:e.smx,y:e.smy};}


function stamp(x,y,big){const rad=24,x1=Math.floor((x-rad)/CH),x2=Math.floor((x+rad)/CH),y1=Math.floor((y-rad)/CH),y2=Math.floor((y+rad)/CH);
for(let cx=x1;cx<=x2;cx++)for(let cy=y1;cy<=y2;cy++){const c=chunkAt(cx,cy),gc=c.g.getContext('2d'),lx2=x-cx*CH,ly2=y-cy*CH;c.dirty=true;
gc.fillStyle='rgba(112,20,22,.42)';
for(let i=0;i<(big?7:3);i++){const a=rand(TAU),d=rand(0,big?10:6);gc.beginPath();gc.ellipse(lx2+Math.cos(a)*d,ly2+Math.sin(a)*d,rand(3,big?8:5),rand(2,big?5:3.5),rand(TAU),0,TAU);gc.fill();}
if(big){gc.strokeStyle='rgba(226,220,198,.6)';gc.lineWidth=3;gc.fillStyle='rgba(226,220,198,.55)';
for(let i=0;i<2;i++){const a=rand(TAU),d=rand(0,12),bx=lx2+Math.cos(a)*d,by=ly2+Math.sin(a)*d;gc.beginPath();gc.moveTo(bx-6,by-2);gc.lineTo(bx+6,by+2);gc.stroke();gc.beginPath();gc.arc(bx-6,by-2,2.5,0,TAU);gc.arc(bx+6,by+2,2.5,0,TAU);gc.fill();}}}}
function scorch(x,y,r){const rad=r*.6,x1=Math.floor((x-rad)/CH),x2=Math.floor((x+rad)/CH),y1=Math.floor((y-rad)/CH),y2=Math.floor((y+rad)/CH);
for(let cx=x1;cx<=x2;cx++)for(let cy=y1;cy<=y2;cy++){const c=chunkAt(cx,cy),gc=c.g.getContext('2d'),lx2=x-cx*CH,ly2=y-cy*CH;c.dirty=true;
const g=gc.createRadialGradient(lx2,ly2,2,lx2,ly2,rad);g.addColorStop(0,'rgba(16,12,9,.8)');g.addColorStop(1,'rgba(16,12,9,0)');gc.fillStyle=g;gc.beginPath();gc.arc(lx2,ly2,rad,0,TAU);gc.fill();}}
