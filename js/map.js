"use strict";

const CH=512;
const BIO={meadow:{c:['#3e7a36','#417f39','#3a7433','#44823c'],s:'#356b2e',d:'#4a8a3e'},taiga:{c:['#2f5c33','#336137','#2b5730','#36653a'],s:'#26492a',d:'#3a6e3e'},autumn:{c:['#6f6c33','#75713a','#6a6630','#7a7440'],s:'#5c582a',d:'#847c42'},swamp:{c:['#3c5a3b','#41603f','#38553a','#456544'],s:'#2f4a30',d:'#4a6e48'}};
function riverDist(x,y){const d=Math.hypot(x,y);if(d<340)return 1;const n1=vnoise(x,y,2400,seed+101),n2=vnoise(x,y,650,seed+202)*.22;let r=Math.abs((n1+n2)/1.22-.5);if(d<520)r+=(1-(d-340)/180)*.25;return r;}
function riverThr(x,y){return .011+.008*vnoise(x,y,1100,seed+303);}
function biomeAt(x,y){const t=vnoise(x,y,2800,seed+11),h=vnoise(x,y,2500,seed+22);if(t<.43)return'taiga';if(t>.60&&h<.48)return'autumn';if(h>.63)return'swamp';return'meadow';}
const LAKE_CACHE=new Map();
function lakesFor(cx,cy){const key=seed+':'+cx+','+cy;let arr=LAKE_CACHE.get(key);if(arr)return arr;
const rng=mulberry32((hash2(cx,cy,seed+909)*4294967295)>>>0),x0=cx*CH,y0=cy*CH,bio=biomeAt(x0+256,y0+256),out=[];
function add(wx,wy,wr,pud){const sh=[],wa=[],de=[],reeds=[],glints=[];
const LN=30,lp1=rng()*TAU,lp2=rng()*TAU;
for(let i=0;i<LN;i++){const a=TAU/LN*i,w=1+.09*Math.sin(a*3+lp1)+.06*Math.sin(a*5+lp2)+(rng()-.5)*.04,dw=1+.08*Math.sin(a*4+lp2)+(rng()-.5)*.03;
sh.push(Math.cos(a)*wr*w,Math.sin(a)*wr*w);wa.push(Math.cos(a)*(wr-8)*w,Math.sin(a)*(wr-8)*w);de.push(Math.cos(a)*wr*.55*dw*(rng()*.15+.92),Math.sin(a)*wr*.55*dw*(rng()*.15+.92));}
for(let i=0;i<(pud?2:6);i++){const a=rng()*TAU,d=rng()*wr*.6;glints.push({x:wx+Math.cos(a)*d,y:wy+Math.sin(a)*d,ph:rng()*TAU});}
if(!pud)for(let i=0;i<randi(4,6);i++){const a=rng()*TAU,d=wr*(rng()*.13+.85);reeds.push({x:wx+Math.cos(a)*d,y:wy+Math.sin(a)*d});}
out.push({x:wx,y:wy,r:wr,pud,sh,wa,de,reeds,glints});}
if(cx%2===0&&cy%2===0&&rng()<.22){const wr=rng()*60+150,wx=x0+200+rng()*112,wy=y0+200+rng()*112;if(Math.hypot(wx,wy)>wr+170&&riverDist(wx,wy)>.05)add(wx,wy,wr,false);}
else if(rng()<.2){const wr=rng()*40+60,wx=x0+wr+30+rng()*(CH-2*wr-60),wy=y0+wr+30+rng()*(CH-2*wr-60);if(Math.hypot(wx,wy)>wr+170&&riverDist(wx,wy)>.05)add(wx,wy,wr,false);}
for(let i=0;i<(bio==='swamp'?2:1);i++)if(rng()<(bio==='swamp'?.6:.14)){const pr=rng()*22+26,px=x0+pr+20+rng()*(CH-2*pr-40),py=y0+pr+20+rng()*(CH-2*pr-40);if(riverDist(px,py)>.05&&!out.some(l=>Math.hypot(px-l.x,py-l.y)<l.r+pr+40))add(px,py,pr,true);}
if(LAKE_CACHE.size>300)LAKE_CACHE.clear();LAKE_CACHE.set(key,out);return out;}
function drawLakeAt(gc,l,x0,y0){const lx=l.x-x0,ly=l.y-y0;
const poly=(p,f)=>{gc.fillStyle=f;gc.beginPath();for(let i=0;i<p.length;i+=2){const px=lx+p[i],py=ly+p[i+1];i?gc.lineTo(px,py):gc.moveTo(px,py);}gc.closePath();gc.fill();};
poly(l.sh,l.pud?'#8a7a4a':'#c2b280');poly(l.wa,l.pud?'#3a7ca5':'#2e86c1');
if(!l.pud){poly(l.de,'#173f5f');gc.strokeStyle='rgba(174,214,241,.5)';gc.lineWidth=2;gc.beginPath();gc.arc(lx,ly,l.r*.6,Math.PI*1.15,Math.PI*1.55);gc.stroke();gc.beginPath();gc.arc(lx,ly,l.r*.35,Math.PI*1.85,Math.PI*2.15);gc.stroke();
for(const r of l.reeds){const rx=r.x-x0,ry=r.y-y0;gc.strokeStyle='#1e8449';gc.lineWidth=2;gc.beginPath();gc.moveTo(rx,ry);gc.lineTo(rx-3,ry-13);gc.stroke();gc.strokeStyle='#27ae60';gc.beginPath();gc.moveTo(rx,ry);gc.lineTo(rx+3,ry-11);gc.stroke();gc.fillStyle='#6e2c00';gc.beginPath();gc.ellipse(rx-3,ry-14,2,3.5,0,0,TAU);gc.fill();}}}
function chunkAt(cx,cy){const key=cx+','+cy;let c=chunks.get(key);if(c)return c;
const rng=mulberry32((hash2(cx,cy,seed)*4294967295)>>>0),g=document.createElement('canvas');g.width=256;g.height=256;
const gc=g.getContext('2d');gc.scale(.5,.5);const x0=cx*CH,y0=cy*CH,objs=[],glints=[],bioC=biomeAt(x0+256,y0+256),lakes=lakesFor(cx,cy),wet=new Uint8Array(1024),allLakes=[];
for(let ncx=cx-1;ncx<=cx+1;ncx++)for(let ncy=cy-1;ncy<=cy+1;ncy++)for(const l of lakesFor(ncx,ncy)){
if(l.x+l.r<x0||l.x-l.r>x0+CH||l.y+l.r<y0||l.y-l.r>y0+CH)continue;
allLakes.push(l);drawLakeAt(gc,l,x0,y0);
for(const gl of l.glints)if(gl.x>=x0&&gl.x<=x0+CH&&gl.y>=y0&&gl.y<=y0+CH)glints.push(gl);}
const inLake=(x,y,p)=>allLakes.some(l=>Math.hypot(x-l.x,y-l.y)<l.r+p);
const edgeSpecks=(gx,gy,px,py)=>{gc.fillStyle=hash2(gx,gy,seed+15)<.5?'#6b8f4a':'#8a9f5a';
for(let k=0;k<3;k++){const ex=px+((hash2(gx*3+k,gy*7,seed+16)*16)|0),ey=py+((hash2(gx*5+k,gy*11,seed+19)*16)|0);gc.fillRect(ex,ey,2+((hash2(gx+k,gy+k,seed+22)*3)|0),2);}};
for(let iy=0;iy<32;iy++)for(let ix=0;ix<32;ix++){const gx=cx*32+ix,gy=cy*32+iy,px=ix*16,py=iy*16,wx=x0+px+8,wy=y0+py+8,rd=riverDist(wx,wy),th=riverThr(wx,wy),lake=inLake(wx,wy,0),edge=inLake(wx,wy,10)&&!inLake(wx,wy,-4);let col=null,wat=false;
if(rd<th*.5){col='#173f5f';wat=true;}else if(rd<th){col='#2e86c1';wat=true;}
else if(rd<th+.014)col=hash2(gx,gy,seed+8)<.5?'#c2b280':'#b3a374';
else if(lake){if(edge)edgeSpecks(gx,gy,px,py);continue;}
else{const b=biomeAt(wx,wy),pal=BIO[b];
if(b==='swamp'&&vnoise(wx,wy,150,seed+77)>.74){col='#3a7ca5';wat=true;}
else if(vnoise(wx,wy,340,seed+55)>.66){gc.fillStyle=hash2(gx,gy,seed+12)<.5?'#6b5636':'#75603c';gc.fillRect(px,py,16,16);gc.fillStyle='#5c4a2e';gc.fillRect(px+((hash2(gx,gy,seed+13)*12)|0),py+((hash2(gx,gy,seed+14)*12)|0),3,3);if(edge)edgeSpecks(gx,gy,px,py);continue;}
else{gc.fillStyle=pal.c[(hash2(gx,gy,seed+5)*4)|0];gc.fillRect(px,py,16,16);
const h1=hash2(gx,gy,seed+6);
if(h1<.3){gc.fillStyle=h1<.15?pal.s:pal.d;gc.fillRect(px+((hash2(gx,gy,seed+1)*12)|0),py+((hash2(gx,gy,seed+2)*12)|0),3,3);}
if(h1>.82&&b!=='swamp'){gc.strokeStyle=pal.d;gc.lineWidth=1.4;const bx=px+8,by=py+10;gc.beginPath();gc.moveTo(bx,by);gc.lineTo(bx-3,by-7);gc.moveTo(bx,by);gc.lineTo(bx+3,by-8);gc.moveTo(bx,by);gc.lineTo(bx,by-9);gc.stroke();}
if(edge)edgeSpecks(gx,gy,px,py);continue;}}
if(col){gc.fillStyle=col;gc.fillRect(px,py,16,16);}
if(wat){wet[iy*32+ix]=1;if(hash2(gx,gy,seed+9)<.05)glints.push({x:wx,y:wy,ph:hash2(gx,gy,seed+3)*TAU});}}
if(bioC==='swamp'||biomeAt(x0+64,y0+448)==='swamp')for(let i=0;i<70;i++){const lx2=rng()*CH,ly2=rng()*CH,wx=x0+lx2,wy=y0+ly2,mi=((ly2/16)|0)*32+((lx2/16)|0);
if(!wet[mi]&&!inLake(wx,wy,26)&&riverDist(wx,wy)>riverThr(wx,wy)+.03)continue;
if(rng()<.5){gc.fillStyle='#4f6b43';gc.beginPath();gc.ellipse(lx2,ly2,rng()*7+4,rng()*4+2,rng()*TAU,0,TAU);gc.fill();gc.fillStyle='#6f8a4a';gc.beginPath();gc.ellipse(lx2-1,ly2-1,rng()*3+1,1.5,0,0,TAU);gc.fill();}
else{gc.strokeStyle=rng()<.5?'#7f9b4a':'#9aae5c';gc.lineWidth=1.6;for(let j=0;j<randi(3,6);j++){const rx=lx2+rng()*14-7,ry=ly2+rng()*4-2;gc.beginPath();gc.moveTo(rx,ry);gc.lineTo(rx+rng()*5-2.5,ry-rng()*12-6);gc.stroke();}}}
for(let i=0;i<26;i++){const lx2=rng()*CH,ly2=rng()*CH,wx=x0+lx2,wy=y0+ly2;
if(riverDist(wx,wy)<riverThr(wx,wy)+.012||inLake(wx,wy,6))continue;
const b=biomeAt(wx,wy),roll=rng();
if(b==='autumn'&&roll<.5){gc.fillStyle=choice(['#b06a28','#c47a2e','#a85f20']);gc.save();gc.translate(lx2,ly2);gc.rotate(rng()*TAU);gc.fillRect(-3,-1.5,6,3);gc.restore();}
else if(roll<.42){gc.strokeStyle=choice(b==='taiga'?['#1e4d26','#2a5e30']:['#2d6a2e','#3e8e41','#52b755']);gc.lineWidth=1.6;for(let j=0;j<randi(3,5);j++){const bx=lx2+rng()*10-5,by=ly2+rng()*6-3;gc.beginPath();gc.moveTo(bx,by);gc.lineTo(bx+rng()*6-3,by-rng()*6-6);gc.stroke();}}
else if(roll<.6){gc.fillStyle='#7f8c8d';gc.beginPath();gc.ellipse(lx2,ly2,rng()*3+2,rng()*2+1.5,0,0,TAU);gc.fill();gc.fillStyle='#aeb6bf';gc.beginPath();gc.ellipse(lx2-1,ly2-1,1.5,1,0,0,TAU);gc.fill();}
else if(roll<.74&&b==='meadow'){gc.strokeStyle='#27ae60';gc.lineWidth=1;gc.beginPath();gc.moveTo(lx2,ly2+4);gc.lineTo(lx2,ly2);gc.stroke();gc.fillStyle=choice(['#f4d03f','#ffffff','#85c1e9','#f1948a']);gc.beginPath();gc.arc(lx2,ly2,2.4,0,TAU);gc.fill();}
else if(b==='swamp'&&roll<.8){gc.fillStyle='#e8dcc8';gc.fillRect(lx2-1,ly2-3,2,4);gc.fillStyle='#c0392b';gc.beginPath();gc.arc(lx2,ly2-4,3,Math.PI,0);gc.fill();}}
function place(kind,size,opt){opt=opt||{};for(let a=0;a<12;a++){const m=size+12,ox=opt.x!==undefined?opt.x:x0+m+rng()*(CH-2*m),oy=opt.y!==undefined?opt.y:y0+m+rng()*(CH-2*m);
if(ox<x0+m||ox>x0+CH-m||oy<y0+m||oy>y0+CH-m)continue;
if(Math.hypot(ox,oy)<size+150||riverDist(ox,oy)<riverThr(ox,oy)+.02)continue;
if(inLake(ox,oy,size+26))continue;
if(objs.some(o=>Math.hypot(ox-o.x,oy-o.y)<size+o.size+12))continue;
const o={kind,x:ox,y:oy,size,ph:rng()*TAU,rustle:0,flash:0};
if(kind==='tree'){const b=biomeAt(ox,oy);o.style=b==='taiga'?'pine':b==='autumn'?'autumn':'oak';o.hitR=size*.24;o.solid=true;o.th=20+size*.38;o.hp=100;o.maxhp=100;o.dead=false;o.shake=0;o.blobs=[];
if(o.style!=='pine')for(let j=0;j<5;j++){const ba=rng()*TAU,bd=size*.25+rng()*size*.27;o.blobs.push({dx:Math.cos(ba)*bd,dy:Math.sin(ba)*bd,r:size*.52+rng()*size*.2});}}
else if(kind==='bush'){o.blobs=[];for(let j=0;j<4;j++){const ba=rng()*TAU,bd=size*.2+rng()*size*.25;o.blobs.push({dx:Math.cos(ba)*bd,dy:Math.sin(ba)*bd,r:size*.5+rng()*size*.25});}
o.berries=[];if(rng()<.45)for(let j=0;j<randi(4,7);j++)o.berries.push({dx:rng()*size*1.1-size*.55,dy:rng()*size-size*.55});}
else if(kind==='boulder'){o.hitR=size*.8;o.solid=true;o.hp=100;o.maxhp=100;o.dead=false;o.shake=0;o.poly=[];o.top=[];
for(let j=0;j<9;j++){const ang=TAU/9*j,r2=size*(.78+rng()*.3);o.poly.push(Math.cos(ang)*r2,Math.sin(ang)*r2*.82);o.top.push(Math.cos(ang)*r2*.62-size*.14,Math.sin(ang)*r2*.5-size*.16);}
o.crack=[rng()*size*.3-size*.4,rng()*size*.4-size*.2,rng()*size*.2,rng()*size*.35-size*.1,rng()*size*.3+size*.15,rng()*size*.4-size*.25];
const or=opt.ore!==undefined?opt.ore:rng();o.ore=or<.03?'diamond':or<.11?'gold':or<.27?'iron':or<.52?'copper':null;o.veins=[];
if(o.ore)for(let j=0;j<randi(2,5);j++){const va=rng()*TAU,vd=size*.1+rng()*size*.48;o.veins.push({dx:Math.cos(va)*vd,dy:Math.sin(va)*vd*.78,r:2.5+rng()*2});}}
else if(kind==='barrel'){o.hitR=11;o.solid=true;o.hp=34;o.dead=false;}
else if(kind==='crate'){o.hitR=size*.62;o.solid=true;o.hp=26;o.dead=false;}
else if(kind==='leafpile'){o.blobs=[];for(let j=0;j<randi(5,8);j++){const ba=rng()*TAU,bd=size*.5*rng();o.blobs.push({dx:Math.cos(ba)*bd,dy:Math.sin(ba)*bd*.6,r:size*.22+rng()*size*.18,a:rng()*TAU,c:choice(['#b06a28','#c47a2e','#d4883a','#9c5a22'])});}}
else if(kind==='fire'){o.logs=[];for(let j=0;j<3;j++)o.logs.push(rng()*TAU);}
else if(kind==='lamp'){o.hitR=5;o.solid=true;o.h=34+rng()*8;}
objs.push(o);return o;}return null;}
for(let i=0;i<randi(13,19);i++){const r=rng();place(r<.48?'tree':r<.78?'bush':'boulder',r<.48?24+rng()*14:r<.78?14+rng()*8:18+rng()*12);}
if(rng()<.25){const px=x0+90+rng()*(CH-180),py=y0+90+rng()*(CH-180);
if(Math.hypot(px,py)>230&&riverDist(px,py)>riverThr(px,py)+.035&&!inLake(px,py,80)){
if(rng()<.5){if(place('fire',14,{x:px,y:py})){
for(let i=0;i<randi(1,2);i++){const a=rng()*TAU,d=30+rng()*22;place('lamp',8,{x:px+Math.cos(a)*d,y:py+Math.sin(a)*d});}
for(let i=0;i<randi(2,3);i++){const a=rng()*TAU,d=34+rng()*26;place('barrel',12,{x:px+Math.cos(a)*d,y:py+Math.sin(a)*d});}
for(let i=0;i<randi(2,4);i++){const a=rng()*TAU,d=26+rng()*30;place('crate',13,{x:px+Math.cos(a)*d,y:py+Math.sin(a)*d});}
}}else{
for(let i=0;i<randi(3,5);i++){const a=rng()*TAU,d=rng()*44,ore=i%2===0?choice(['iron','copper','gold']):null;place('boulder',18+rng()*12,{x:px+Math.cos(a)*d,y:py+Math.sin(a)*d,ore:ore});}
for(let i=0;i<randi(2,3);i++){const a=rng()*TAU,d=38+rng()*26;place('boulder',14+rng()*8,{x:px+Math.cos(a)*d,y:py+Math.sin(a)*d,ore:'copper'});}
}}}
for(let i=0;i<randi(1,3);i++)if(rng()<.55)place('barrel',12);
if(rng()<.2)place('fire',14);if(rng()<.16)place('lamp',8);
if(bioC==='autumn'||biomeAt(x0+448,y0+64)==='autumn')for(let i=0;i<randi(3,6);i++)if(rng()<.65)place('leafpile',14+rng()*8);
c={g,objs,lakes,glints,cx,cy,swampy:bioC==='swamp'};chunks.set(key,c);
if(chunks.size>62){const ax=Math.floor(cam.x/CH),ay=Math.floor(cam.y/CH);for(const[k,v]of chunks)if(!v.dirty&&Math.max(Math.abs(v.cx-ax),Math.abs(v.cy-ay))>3)chunks.delete(k);}
return c;}
function eachSolid(x,y,r,fn){const x1=Math.floor((x-r)/CH),x2=Math.floor((x+r)/CH),y1=Math.floor((y-r)/CH),y2=Math.floor((y+r)/CH);
for(let cx=x1;cx<=x2;cx++)for(let cy=y1;cy<=y2;cy++){const c=chunkAt(cx,cy);
for(const o of c.objs){if(!o.solid||o.dead)continue;const hr=o.hitR+r;if(Math.abs(o.x-x)>hr||Math.abs(o.y-y)>hr)continue;if(dist2(x,y,o.x,o.y)<hr*hr&&fn(o))return;}}}
function nearObjs(x,y,r){const out=[],x1=Math.floor((x-r)/CH),x2=Math.floor((x+r)/CH),y1=Math.floor((y-r)/CH),y2=Math.floor((y+r)/CH);
for(let cx=x1;cx<=x2;cx++)for(let cy=y1;cy<=y2;cy++)for(const o of chunkAt(cx,cy).objs)out.push(o);return out;}
function isWater(x,y){if(riverDist(x,y)<riverThr(x,y))return true;const ccx=Math.floor(x/CH),ccy=Math.floor(y/CH);
for(let ncx=ccx-1;ncx<=ccx+1;ncx++)for(let ncy=ccy-1;ncy<=ccy+1;ncy++)for(const l of lakesFor(ncx,ncy))if(dist2(x,y,l.x,l.y)<Math.pow(l.r*.92,2))return true;
return biomeAt(x,y)==='swamp'&&vnoise(x,y,150,seed+77)>.74;}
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


function stamp(x,y,big){const c=chunkAt(Math.floor(x/CH),Math.floor(y/CH)),gc=c.g.getContext('2d'),lx2=x-c.cx*CH,ly2=y-c.cy*CH;c.dirty=true;
gc.fillStyle='rgba(112,20,22,.42)';
for(let i=0;i<(big?7:3);i++){const a=rand(TAU),d=rand(0,big?10:6);gc.beginPath();gc.ellipse(lx2+Math.cos(a)*d,ly2+Math.sin(a)*d,rand(3,big?8:5),rand(2,big?5:3.5),rand(TAU),0,TAU);gc.fill();}
if(big){gc.strokeStyle='rgba(226,220,198,.6)';gc.lineWidth=3;gc.fillStyle='rgba(226,220,198,.55)';
for(let i=0;i<2;i++){const a=rand(TAU),d=rand(0,12),bx=lx2+Math.cos(a)*d,by=ly2+Math.sin(a)*d;gc.beginPath();gc.moveTo(bx-6,by-2);gc.lineTo(bx+6,by+2);gc.stroke();gc.beginPath();gc.arc(bx-6,by-2,2.5,0,TAU);gc.arc(bx+6,by+2,2.5,0,TAU);gc.fill();}}}
function scorch(x,y,r){const c=chunkAt(Math.floor(x/CH),Math.floor(y/CH)),gc=c.g.getContext('2d'),lx2=x-c.cx*CH,ly2=y-c.cy*CH;c.dirty=true;
const g=gc.createRadialGradient(lx2,ly2,2,lx2,ly2,r*.55);g.addColorStop(0,'rgba(16,12,9,.8)');g.addColorStop(1,'rgba(16,12,9,0)');gc.fillStyle=g;gc.beginPath();gc.arc(lx2,ly2,r*.55,0,TAU);gc.fill();}
