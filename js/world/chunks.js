"use strict";

const chunkGroundPool=[];
const chunkLayerPool=[];
function getGroundCanvas(){
  const c=chunkGroundPool.pop();
  if(c){if(c.width!==256)c.width=256;if(c.height!==256)c.height=256;return c;}
  const n=document.createElement('canvas');n.width=256;n.height=256;return n;
}
function getLayerCanvas(px){
  const c=chunkLayerPool.pop();
  if(c){if(c.width!==px)c.width=px;if(c.height!==px)c.height=px;return c;}
  const n=document.createElement('canvas');n.width=px;n.height=px;return n;
}
let chunkBudgetMs = 0;
// SEC/PERF: жёсткий лимит объектов на чанк — защита от раздувания памяти на «плохих» сидах
const MAX_CHUNK_OBJS = 60;
const _gridH = new Float32Array(4096);
const _gridBridge = new Uint8Array(4096);
const _gridPath = new Uint8Array(4096);
function tryChunkAt(cx,cy){
  const key=cx+','+cy;
  const cached=chunks.get(key);
  if(cached)return cached;
  if(chunkBudgetMs<=0)return null;
  const t0=performance.now();
  // SEC: снапшот глобальных гридов — при превышении бюджета восстанавливаем, чтобы не портить соседние чанки
  const hSnap=_gridH.slice(),bSnap=_gridBridge.slice(),pSnap=_gridPath.slice();
  const made=chunkAt(cx,cy);
  const dt=performance.now()-t0,heavy=dt>16;
  if(made&&heavy){_gridH.set(hSnap);_gridBridge.set(bSnap);_gridPath.set(pSnap);made.heavy=true;}
  chunkBudgetMs-=dt;
  return made;
}
function recycleAllChunks(){
  for(const v of chunks.values())recycleChunkCanvas(v);
  chunks.clear();
}
function recycleChunkCanvas(v){
  if(!v)return;
  if(v.g){if(chunkGroundPool.length<45)chunkGroundPool.push(v.g);v.g=null;}
  for(const k of ['_s','_c']){
    const cv2=v[k];
    if(cv2){if(chunkLayerPool.length<90)chunkLayerPool.push(cv2);v[k]=null;}
  }
}
function invalidateBakedChunks(){
  if(typeof chunks==='undefined'||!chunks)return;
  chunkLayerPool.length=0;
  for(const c of chunks.values()){
    if(!c)continue;
    c._s=null;
    c._c=null;
    c._bakeScale=null;
    if(c.objs)for(const o of c.objs){o.isBaked=false;o.isBakedTop=false;}
    c.dirty=true;
  }
}
function treeLeafBlobs(size,rng,style){
  const blobs=[{dx:0,dy:0,r:size*.62}];
  for(let j=0;j<4;j++){const ba=rng()*TAU,bd=size*(.18+rng()*.22),r=size*(.46+rng()*.2);blobs.push({dx:Math.cos(ba)*bd,dy:Math.sin(ba)*bd,r});}
  return blobs;
}
function prewarmChunk(){
  if(chunkBudgetMs<=0||!player||!chunks||typeof isRaidRun==='function'&&isRaidRun())return;
  const pcx=Math.floor(player.x/CH),pcy=Math.floor(player.y/CH),vx=player.vx||0,vy=player.vy||0,sp=Math.hypot(vx,vy);
  // PERF: chunk prewarm ahead of movement direction (avoid streaming hitches).
  if(sp<10)return;
  const ux=sp>30?vx/sp:0,uy=sp>30?vy/sp:0,cand=[];
  if(sp>30){
    for(const step of[1,2,3,4])for(const side of[-1,0,1]){
      cand.push([pcx+Math.round(ux*step-uy*side*step*.7),pcy+Math.round(uy*step+ux*side*step*.7)]);
    }
  }else{
    for(const[dx,dy]of[[1,0],[0,1],[-1,0],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]])cand.push([pcx+dx,pcy+dy]);
  }
  const seen=new Set();
  let made=0;
  for(const[cx,cy]of cand){
    if(chunkBudgetMs<=1||made>=2)break;
    const k=cx+','+cy;
    if(seen.has(k))continue;
    seen.add(k);
    if(chunks.has(k))continue;
    const c=tryChunkAt(cx,cy);
    if(c){made++; if(c.dirty&&typeof bakeChunk==='function'){bakeChunk(c);c.dirty=false;}}
  }
}

const CH=512;
const BIO={snow:{c:['#dce8f0','#d8e4ed','#e1eaf2','#d5e2eb'],s:'#b0c4d4',d:'#ffffff'},taiga:{c:['#2f5c33','#336137','#2b5730','#36653a'],s:'#26492a',d:'#3a6e3e'},meadow:{c:['#3e7a36','#417f39','#3a7433','#44823c'],s:'#356b2e',d:'#4a8a3e'},swamp:{c:['#3c5a3b','#41603f','#38553a','#456544'],s:'#2f4a30',d:'#4a6e48'},autumn:{c:['#6f6c33','#75713a','#6a6630','#7a7440'],s:'#5c582a',d:'#847c42'},savanna:{c:['#8c8238','#968b3e','#827832','#9e9244'],s:'#6e662a',d:'#b0a252'},desert:{c:['#dcc06f','#dfc373','#d9bd6b','#ddc271'],s:'#c2a158',d:'#f0d99a'}};
function heightCore(x,y,bi){
const swK=bi.w.swamp;
const rx=x*.8-y*.6,ry=x*.6+y*.8;
const wx=rx+(vnoise(rx,ry,460,seed+17)-.5)*220;
const wy=ry+(vnoise(rx,ry,460,seed+19)-.5)*220;
const rx2=wx*.28-wy*.96,ry2=wx*.96+wy*.28;
const ridge=Math.abs(vnoise(wx,wy,1900,seed+101)-.5)*2,rw=.085+.015*vnoise(rx2,ry2,700,seed+103),river=ridge<rw?(1-ridge/rw)*.65:0;
let h=.51+vnoise(wx,wy,1200,1337)*.15+vnoise(rx2,ry2,520,7331)*.11+vnoise(wx,wy,160,991)*.1*(1-river*.88);
const ln=vnoise(rx2,ry2,1350,seed+404)*.7+vnoise(wx,wy,540,seed+406)*.3;
const lake=ln<.21?Math.pow((.21-ln)/.21,1.4)*(.55+.45*vnoise(rx2,ry2,240,seed+405)):0;
h-=1-(1-river)*(1-lake*.22);
if(swK>0){const sx=x*.8-y*.6+(vnoise(x,y,240,seed+71)-.5)*95,sy=x*.6+y*.8+(vnoise(x,y,240,seed+73)-.5)*95;
const sn=vnoise(sx,sy,260,seed+77)*.65+vnoise(sx,sy,95,seed+79)*.35;
if(sn<.36)h-=Math.pow((.36-sn)/.36,1.2)*.075*swK;}
const d=Math.hypot(x,y);if(d<380)h+=(1-d/380)*.35;return h;}
function heightAt(x,y){return heightCore(x,y,biomeInfo(x,y));}
function heightAndBiomeAt(x,y){const bi=biomeInfo(x,y);return{h:heightCore(x,y,bi),bi};}
function mixHex(a,b,t){t=clamp(t,0,1);const n=h=>parseInt(h.slice(1),16),x=n(a),y=n(b),r=Math.round(((x>>16)&255)*(1-t)+((y>>16)&255)*t),g=Math.round(((x>>8)&255)*(1-t)+((y>>8)&255)*t),bl=Math.round((x&255)*(1-t)+(y&255)*t);return '#'+((1<<24)|(r<<16)|(g<<8)|bl).toString(16).slice(1);}
function mixMultiHex(w,getter){let r=0,g=0,b=0,tot=0;
for(const k in w){const v=parseInt(getter(k).slice(1),16),a=w[k];r+=((v>>16)&255)*a;g+=((v>>8)&255)*a;b+=(v&255)*a;tot+=a;}
if(tot<=.001)return getter('meadow');
tot=tot||1;return '#'+((1<<24)|(Math.round(r/tot)<<16)|(Math.round(g/tot)<<8)|Math.round(b/tot)).toString(16).slice(1);}
const _groundImg=(typeof ImageData!=='undefined')?new ImageData(256,256):null;
const _groundU32=_groundImg?new Uint32Array(_groundImg.data.buffer):null;
function _rgbHex(h){const n=parseInt(h.slice(1),16);return [(n>>16)&255,(n>>8)&255,n&255];}
function _packRgb(r,g,b){return (255<<24)|((b&255)<<16)|((g&255)<<8)|(r&255);}
function _mixPack(a,b,t){t=t<0?0:t>1?1:t;const it=1-t;const ar=a&255,ag=(a>>>8)&255,ab=(a>>>16)&255;const br=b&255,bg=(b>>>8)&255,bb=(b>>>16)&255;return _packRgb((ar*it+br*t+.5)|0,(ag*it+bg*t+.5)|0,(ab*it+bb*t+.5)|0);}
function _mixRgbToPack(ar,ag,ab,br,bg,bb,t){t=t<0?0:t>1?1:t;const it=1-t;return _packRgb((ar*it+br*t+.5)|0,(ag*it+bg*t+.5)|0,(ab*it+bb*t+.5)|0);}
function _mixMultiPack(w,getRgb){let r=0,g=0,b=0,tot=0;for(const k in w){const v=getRgb(k),a=w[k];r+=v[0]*a;g+=v[1]*a;b+=v[2]*a;tot+=a;}if(tot<=.001){const m=getRgb('meadow');return _packRgb((m[0]+.5)|0,(m[1]+.5)|0,(m[2]+.5)|0);}const inv=1/(tot||1);return _packRgb((r*inv+.5)|0,(g*inv+.5)|0,(b*inv+.5)|0);}
const _BIO_RGB=(function(){const o={};for(const k in BIO){const b=BIO[k];o[k]={c:b.c.map(_rgbHex),s:_rgbHex(b.s),d:_rgbHex(b.d)};}return o;})();
function climateAt(x,y){const cx=x*.866-y*.5,cy=x*.5+y*.866;
const wx=cx+(vnoise(cx,cy,850,seed+61)-.5)*320;
const wy=cy+(vnoise(cx,cy,850,seed+67)-.5)*320;
return{t:vnoise(wx,wy,4200,seed+11),h:vnoise(wx,wy,3800,seed+22)};}
function biomeInfo(x,y){const c=climateAt(x,y),t=c.t,h=c.h;
const zone=(v,a,b,f)=>clamp(Math.min((v-a)/f,(b-v)/f)+.5,0,1);
const raw=[['snow',zone(t,-1,.28,.18)],['taiga',zone(t,.28,.44,.18)*(1-zone(h,.62,2,.18)*.7)],['meadow',zone(t,.44,.62,.18)*zone(h,.36,.62,.18)],['swamp',zone(h,.62,2,.18)],['autumn',zone(t,.62,.78,.18)*zone(h,.38,.64,.18)],['savanna',zone(t,.56,.80,.18)*zone(h,-1,.48,.18)],['desert',zone(t,.78,2,.18)*zone(h,-1,.46,.18)]];
let sum=0;const w={};for(const r of raw)sum+=r[1];sum=sum||1;for(const r of raw)w[r[0]]=r[1]/sum;
raw.sort((a,b)=>b[1]-a[1]);return{b:raw[0][0],alt:raw[1][0],mix:raw[1][1]/(raw[0][1]+raw[1][1]||1),w};}
function biomeAt(x,y){return biomeInfo(x,y).b;}
function swampWaterAt(x,y,h){return false;}
function waterAt(x,y,h){return h<.33;}
function isWater(x,y){return roadIsWater(x,y);}
function isIce(x,y){if(!isWater(x,y))return false;if(typeof iceHoles!=='undefined'&&iceHoles.some(h=>h.life>0&&dist2(x,y,h.x,h.y)<h.r*h.r))return false;if(climateAt(x,y).t<.28)return true;return typeof icePatches!=='undefined'&&icePatches.some(p=>p.life>0&&dist2(x,y,p.x,p.y)<p.r*p.r);}
function isShore(x,y){const h=heightAt(x,y);return h>=.315&&h<.345;}
function isBridge(x,y){return roadIsBridge(x,y);}
function isPath(x,y){return roadIsPath(x,y);}
function landAt(x,y,r){const d=Math.max(r*.85,18),h0=heightAt(x,y);
if(h0<.385||waterAt(x,y,h0))return false;
const h1=heightAt(x-d,y),h2=heightAt(x+d,y),h3=heightAt(x,y-d),h4=heightAt(x,y+d);
return h1>=.385&&h2>=.385&&h3>=.385&&h4>=.385&&!waterAt(x-d,y,h1)&&!waterAt(x+d,y,h2)&&!waterAt(x,y-d,h3)&&!waterAt(x,y+d,h4);}
function gridIdxAt(x0,y0,x,y){const ix=Math.floor((x-x0)/8),iy=Math.floor((y-y0)/8);return ix>=0&&ix<64&&iy>=0&&iy<64?iy*64+ix:-1;}
function gridPathAt(x0,y0,x,y){const i=gridIdxAt(x0,y0,x,y);return i>=0&&_gridPath[i]===1;}
function chunkAt(cx,cy){const key=cx+','+cy;let c=chunks.get(key);if(c)return c;
const rng=mulberry32((hash2(cx,cy,seed)*4294967295)>>>0),g=getGroundCanvas();
const gc=g.getContext('2d');gc.setTransform(1,0,0,1,0,0);gc.globalAlpha=1;gc.globalCompositeOperation='source-over';gc.clearRect(0,0,256,256);const x0=cx*CH,y0=cy*CH,objs=[],glints=[],bioC=biomeAt(x0+256,y0+256),wet=new Uint8Array(4096);
const roadData=isRaidRun()?{paths:[],bridges:[],nodes:[]}:roadsInBox(x0,y0,x0+CH,y0+CH);
_gridBridge.fill(0);_gridPath.fill(0);
for(const m of roadData.bridges){
const pad=m.w*.5+8,co=Math.cos(m.ang),si=Math.sin(m.ang),hw=m.w*.5;
const ix0=Math.max(0,Math.floor((Math.min(m.ax,m.bx)-pad-x0)/8)),ix1=Math.min(63,Math.ceil((Math.max(m.ax,m.bx)+pad-x0)/8));
const iy0=Math.max(0,Math.floor((Math.min(m.ay,m.by)-pad-y0)/8)),iy1=Math.min(63,Math.ceil((Math.max(m.ay,m.by)+pad-y0)/8));
for(let iy=iy0;iy<=iy1;iy++)for(let ix=ix0;ix<=ix1;ix++){const wx=x0+ix*8+4,wy=y0+iy*8+4,dx=wx-m.ax,dy=wy-m.ay,proj=dx*co+dy*si;
if(proj<0||proj>m.len)continue;
if(Math.abs(-dx*si+dy*co)<=hw)_gridBridge[iy*64+ix]=1;}}
for(const p of roadData.paths){const pts=p.pts||p;
for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i];
const ix0=Math.max(0,Math.floor((Math.min(a.x,b.x)-24-x0)/8)),ix1=Math.min(63,Math.ceil((Math.max(a.x,b.x)+24-x0)/8));
const iy0=Math.max(0,Math.floor((Math.min(a.y,b.y)-24-y0)/8)),iy1=Math.min(63,Math.ceil((Math.max(a.y,b.y)+24-y0)/8));
for(let iy=iy0;iy<=iy1;iy++)for(let ix=ix0;ix<=ix1;ix++){if(roadSegDist2(x0+ix*8+4,y0+iy*8+4,a.x,a.y,b.x,b.y)<=361)_gridPath[iy*64+ix]=1;}}}
if(_groundU32){
for(let iy=0;iy<64;iy++)for(let ix=0;ix<64;ix++){const gx=cx*64+ix,gy=cy*64+iy,wx=x0+ix*8+4,wy=y0+iy*8+4;
const bi=biomeInfo(wx,wy),h=heightCore(wx,wy,bi),b=bi.b,w=bi.w,swK=w.swamp,snowK=w.snow,bridge=_gridBridge[iy*64+ix]===1,wat=h<.33;const gi=iy*64+ix;_gridH[gi]=h;
const sandRaw=hash2(gx,gy,seed+8)<.5?_rgbHex('#c2b280'):_rgbHex('#b3a374');
const shoreCol=_mixRgbToPack(sandRaw[0],sandRaw[1],sandRaw[2],78,75,52,swK*.85);const shoreCol2=_mixPack(shoreCol,_packRgb(184,201,214),snowK);
const soft=_mixMultiPack(w,k=>{const a=_BIO_RGB[k].c[0],bb=_BIO_RGB[k].c[1],tt=vnoise(wx,wy,480,seed+5);return [(a[0]*(1-tt)+bb[0]*tt+.5)|0,(a[1]*(1-tt)+bb[1]*tt+.5)|0,(a[2]*(1-tt)+bb[2]*tt+.5)|0];});
const grassCol=hash2(gx,gy,seed+5)<.35?_mixPack(soft,_mixMultiPack(w,k=>_BIO_RGB[k].c[2]),.3):soft;const groundCol=grassCol;
let col;
if(wat){const riverWater=_mixRgbToPack(23,63,95,46,134,193,clamp((h-.22)/.11,0,1));const baseWater=_mixPack(riverWater,_packRgb(39,89,82),swK*.8);const wt=climateAt(wx,wy).t;const cold=wt<.28;
col=cold?_mixPack(_mixPack(baseWater,_packRgb(191,228,245),.82),_packRgb(244,251,255),clamp((.28-wt)/.18,0,1)):_mixPack(baseWater,_packRgb(142,197,232),clamp((0.36-wt)/0.14,0,1));
if(cold)col=_mixPack(col,hash2(gx,gy,seed+52)<.5?_packRgb(234,248,255):_packRgb(159,208,232),.2);
if(h>.322&&!bridge)col=_mixPack(col,_mixPack(col,shoreCol2,.55),(h-.322)/.008);}
else if(h<.356)col=h>.345?_mixPack(shoreCol2,groundCol,(h-.345)/.011):shoreCol2;
else col=groundCol;
const row=iy*4,baseX=ix*4;
for(let dy=0;dy<4;dy++){let idx=(row+dy)*256+baseX;_groundU32[idx++]=col;_groundU32[idx++]=col;_groundU32[idx++]=col;_groundU32[idx]=col;}
}
gc.putImageData(_groundImg,0,0);
}else{
gc.save();gc.scale(.5,.5);
for(let iy=0;iy<64;iy++)for(let ix=0;ix<64;ix++){const gx=cx*64+ix,gy=cy*64+iy,px=ix*8,py=iy*8,wx=x0+px+4,wy=y0+py+4;
const bi=biomeInfo(wx,wy),h=heightCore(wx,wy,bi),b=bi.b,w=bi.w,swK=w.swamp,snowK=w.snow,bridge=_gridBridge[iy*64+ix]===1,wat=h<.33;const gi=iy*64+ix;_gridH[gi]=h;
const sandRaw=hash2(gx,gy,seed+8)<.5?'#c2b280':'#b3a374',shoreCol=mixHex(mixHex(sandRaw,'#4e4b34',swK*.85),'#b8c9d6',snowK);
const soft=mixHex(mixMultiHex(w,k=>BIO[k].c[0]),mixMultiHex(w,k=>BIO[k].c[1]),vnoise(wx,wy,480,seed+5)),grassCol=hash2(gx,gy,seed+5)<.35?mixHex(soft,mixMultiHex(w,k=>BIO[k].c[2]),.3):soft,groundCol=grassCol;
let col,cold=false;
if(wat){const riverWater=mixHex('#173f5f','#2e86c1',clamp((h-.22)/.11,0,1)),baseWater=mixHex(riverWater,'#275952',swK*.8),wt=climateAt(wx,wy).t;const iceK=clamp((0.36-wt)/0.14,0,1);cold=wt<.28;
col=cold?mixHex(mixHex(baseWater,'#bfe4f5',.82),'#f4fbff',clamp((.28-wt)/.18,0,1)):mixHex(baseWater,'#8ec5e8',iceK);
if(cold)col=mixHex(col,hash2(gx,gy,seed+52)<.5?'#eaf8ff':'#9fd0e8',.2);
if(h>.322&&!bridge)col=mixHex(col,mixHex(col,shoreCol,.55),(h-.322)/.008);}
else if(h<.356)col=h>.345?mixHex(shoreCol,groundCol,(h-.345)/.011):shoreCol;
else col=groundCol;
gc.fillStyle=col;gc.fillRect(px,py,8,8);}
gc.restore();
}
gc.save();gc.scale(.5,.5);
for(let iy=0;iy<64;iy++)for(let ix=0;ix<64;ix++){const gx=cx*64+ix,gy=cy*64+iy,px=ix*8,py=iy*8,wx=x0+px+4,wy=y0+py+4;
const bi=biomeInfo(wx,wy),h=_gridH[iy*64+ix],b=bi.b,w=bi.w,swK=w.swamp,snowK=w.snow,pal={c:[0,1,2,3].map(i=>mixMultiHex(w,k=>BIO[k].c[i])),s:mixMultiHex(w,k=>BIO[k].s),d:mixMultiHex(w,k=>BIO[k].d)},wat=h<.33;
if(!wat&&h>=.365){const h1=hash2(gx,gy,seed+6);
if(snowK>.5){if(snowK>.82&&h1<.14){gc.fillStyle='#ffffff';gc.beginPath();gc.ellipse(px+4,py+5,3.5,2,0,0,TAU);gc.fill();}
else if(h1>.93){gc.strokeStyle='#8a7a66';gc.lineWidth=1;const bx=px+4,by=py+4;gc.beginPath();gc.moveTo(bx-2,by+1);gc.lineTo(bx,by-1);gc.lineTo(bx+2,by-2);gc.stroke();}}
else if(w.desert>.3){if(h1<.65){gc.save();gc.globalAlpha=clamp((w.desert-.3)/.5,0,1);gc.strokeStyle=pal.d;gc.lineWidth=1;gc.beginPath();gc.moveTo(px+1,py+3);gc.quadraticCurveTo(px+4,py+1,px+7,py+3);gc.moveTo(px+1,py+6);gc.quadraticCurveTo(px+4,py+4,px+7,py+6);gc.stroke();gc.restore();}}
else if(b==='savanna'){if(h1<.3){gc.strokeStyle='#9a8a3a';gc.lineWidth=1;const bx=px+3,by=py+6;gc.beginPath();gc.moveTo(bx,by);gc.lineTo(bx-1,by-4);gc.moveTo(bx+1,by);gc.lineTo(bx+3,by-5);gc.stroke();}
else if(h1<.46){gc.fillStyle='#8b8372';gc.beginPath();gc.ellipse(px+5,py+5,2,1.4,0,0,TAU);gc.fill();}}
else{if(h1<.025){gc.fillStyle='#6b5636';gc.fillRect(px+((hash2(gx,gy,seed+1)*5)|0),py+((hash2(gx,gy,seed+2)*5)|0),3,2);}
if(h1>=.025&&h1<.2){gc.fillStyle=h1<.1?pal.s:pal.d;gc.fillRect(px+((hash2(gx,gy,seed+1)*6)|0),py+((hash2(gx,gy,seed+2)*6)|0),2,2);}
if(h1>.88&&b!=='swamp'){gc.strokeStyle=pal.d;gc.lineWidth=1;const bx=px+4,by=py+5;gc.beginPath();gc.moveTo(bx,by);gc.lineTo(bx-2,by-4);gc.moveTo(bx,by);gc.lineTo(bx+2,by-5);gc.stroke();}}}
if(wat){wet[iy*64+ix]=1;const cold=climateAt(wx,wy).t<.28,iceK=clamp((0.36-climateAt(wx,wy).t)/0.14,0,1);
if(cold&&hash2(gx,gy,seed+34)<.62){gc.strokeStyle=hash2(gx,gy,seed+35)<.5?'rgba(255,255,255,.9)':'rgba(133,202,232,.9)';gc.lineWidth=1;const bx=px+2+(hash2(gx,gy,seed+36)*2|0),by=py+2+(hash2(gx,gy,seed+38)*2|0);gc.beginPath();gc.moveTo(bx,by);gc.lineTo(bx+3,by+2);gc.lineTo(bx+6,by+1);gc.moveTo(bx+3,by+2);gc.lineTo(bx+4,by+5);gc.stroke();}
if(cold&&hash2(gx,gy,seed+39)<.14){gc.strokeStyle='rgba(63,131,175,.75)';gc.lineWidth=1;const bx=px+1+(hash2(gx,gy,seed+40)*3|0),by=py+1+(hash2(gx,gy,seed+41)*3|0);gc.beginPath();gc.moveTo(bx,by);gc.lineTo(bx+4,by+3);gc.lineTo(bx+7,by+2);gc.stroke();}
if(!cold&&iceK>.5&&hash2(gx,gy,seed+34)<.12){gc.strokeStyle='#ffffff';gc.lineWidth=1;const bx=px+2,by=py+3;gc.beginPath();gc.moveTo(bx,by);gc.lineTo(bx+3,by+2);gc.lineTo(bx+6,by+1);gc.stroke();}
if(!cold&&hash2(gx,gy,seed+9)<.035)glints.push({x:wx,y:wy,ph:hash2(gx,gy,seed+3)*TAU});}
if(snowK<.5&&h>=.327&&h<.343&&hash2(gx,gy,seed+24)<.14){const stems=1+((hash2(gx,gy,seed+27)*2)|0);for(let k=0;k<stems;k++){const rx=px+1+hash2(gx*3+k,gy*5,seed+25)*6,ry=py+6+hash2(gx*7+k,gy*11,seed+26)*2;
gc.strokeStyle='#1e8449';gc.lineWidth=1.5;gc.beginPath();gc.moveTo(rx,ry);gc.lineTo(rx-2,ry-8);gc.stroke();gc.strokeStyle='#27ae60';gc.beginPath();gc.moveTo(rx,ry);gc.lineTo(rx+2,ry-7);gc.stroke();gc.fillStyle='#6e2c00';gc.beginPath();gc.ellipse(rx-2,ry-9,1.5,2.5,0,0,TAU);gc.fill();}}}
for(const p of poisInBox(x0,y0,x0+CH,y0+CH))drawPoiGround(gc,x0,y0,p);
drawRoadBridgesOnly(gc,x0,y0,roadData);
for(let mi=0;mi<4096;mi++)if(_gridPath[mi]&&(_gridH[mi]<.345||wet[mi]))_gridPath[mi]=0;
if(bioC==='swamp'||biomeAt(x0+64,y0+448)==='swamp')for(let i=0;i<70;i++){const lx2=rng()*CH,ly2=rng()*CH,wx=x0+lx2,wy=y0+ly2,mi=((ly2/8)|0)*64+((lx2/8)|0);
if(_gridBridge[mi])continue;
if(!wet[mi]&&_gridH[mi]>=.47)continue;
if(rng()<.5){gc.fillStyle='#4f6b43';gc.beginPath();gc.ellipse(lx2,ly2,rng()*7+4,rng()*4+2,rng()*TAU,0,TAU);gc.fill();gc.fillStyle='#6f8a4a';gc.beginPath();gc.ellipse(lx2-1,ly2-1,rng()*3+1,1.5,0,0,TAU);gc.fill();}
else{gc.strokeStyle=rng()<.5?'#7f9b4a':'#9aae5c';gc.lineWidth=1.6;for(let j=0;j<randi(3,6);j++){const rx=lx2+rng()*14-7,ry=ly2+rng()*4-2;gc.beginPath();gc.moveTo(rx,ry);gc.lineTo(rx+rng()*5-2.5,ry-rng()*12-6);gc.stroke();}}}
for(let i=0;i<26;i++){const lx2=rng()*CH,ly2=rng()*CH,wx=x0+lx2,wy=y0+ly2,mi=((ly2/8)|0)*64+((lx2/8)|0),hh=_gridH[mi];
if(hh<.39||(hh<.33&&!_gridBridge[mi]))continue;
const b=biomeAt(wx,wy),roll=rng();
if(b==='autumn'&&roll<.5){gc.fillStyle=choice(['#b06a28','#c47a2e','#a85f20']);gc.save();gc.translate(lx2,ly2);gc.rotate(rng()*TAU);gc.fillRect(-3,-1.5,6,3);gc.restore();}
else if(b==='snow'&&roll<.5){gc.strokeStyle='#8a7a66';gc.lineWidth=1;gc.beginPath();gc.moveTo(lx2-3,ly2+2);gc.lineTo(lx2,ly2-1);gc.lineTo(lx2+3,ly2-3);gc.stroke();}
else if(b==='savanna'&&roll<.5){gc.strokeStyle=choice(['#9a8a3a','#b0a252']);gc.lineWidth=1.2;for(let j=0;j<randi(2,4);j++){const bx=lx2+j*2-3,by=ly2+2;gc.beginPath();gc.moveTo(bx,by);gc.lineTo(bx+rng()*4-2,by-rng()*7-3);gc.stroke();}}
else if((b==='meadow'||b==='taiga'||b==='swamp')&&roll<.42){gc.strokeStyle=choice(b==='taiga'?['#1e4d26','#2a5e30']:['#2d6a2e','#3e8e41','#52b755']);gc.lineWidth=1.6;for(let j=0;j<randi(3,5);j++){const bx=lx2+rng()*10-5,by=ly2+rng()*6-3;gc.beginPath();gc.moveTo(bx,by);gc.lineTo(bx+rng()*6-3,by-rng()*6-6);gc.stroke();}}
else if(roll<.6){gc.fillStyle='#7f8c8d';gc.beginPath();gc.ellipse(lx2,ly2,rng()*3+2,rng()*2+1.5,0,0,TAU);gc.fill();gc.fillStyle='#aeb6bf';gc.beginPath();gc.ellipse(lx2-1,ly2-1,1.5,1,0,0,TAU);gc.fill();}
else if(roll<.74&&b==='meadow'){gc.strokeStyle='#27ae60';gc.lineWidth=1;gc.beginPath();gc.moveTo(lx2,ly2+4);gc.lineTo(lx2,ly2);gc.stroke();gc.fillStyle=choice(['#f4d03f','#ffffff','#85c1e9','#f1948a']);gc.beginPath();gc.arc(lx2,ly2,2.4,0,TAU);gc.fill();}
else if(b==='swamp'&&roll<.8){gc.fillStyle='#e8dcc8';gc.fillRect(lx2-1,ly2-3,2,4);gc.fillStyle='#c0392b';gc.beginPath();gc.arc(lx2,ly2-4,3,Math.PI,0);gc.fill();}}
function place(kind,size,opt){opt=opt||{};if(objs.length>=MAX_CHUNK_OBJS)return null;for(let a=0;a<12;a++){const ox=opt.x!==undefined?opt.x:x0+size+12+rng()*(CH-2*(size+12)),oy=opt.y!==undefined?opt.y:y0+size+12+rng()*(CH-2*(size+12));
const bw=biomeInfo(ox,oy).w;let roll=rng(),acc=0,b='meadow';for(const k in bw){acc+=bw[k];if(roll<acc){b=k;break;}}
if(kind==='tree'&&b==='desert'){kind='cactus';size=size*(.8+rng()*.45);}
if(kind==='bush'&&b==='desert')continue;
const m=size+12,edge=opt.force?2:m;
if(ox<x0+edge||ox>x0+CH-edge||oy<y0+edge||oy>y0+CH-edge)continue;
if(!opt.force&&Math.hypot(ox,oy)<size+150)continue;
if(objs.some(o=>Math.hypot(ox-o.x,oy-o.y)<size+o.size+12))continue;
if(!opt.force&&nearbyPoi(ox,oy,POI_SPAWN_CLEAR_RADIUS))continue;
const pi=gridIdxAt(x0,y0,ox,oy);
if(pi>=0&&_gridBridge[pi])continue;
if(pi>=0&&_gridPath[pi]&&(kind==='tree'||kind==='boulder'||kind==='cactus')&&!opt.force)continue;
if(!landAt(ox,oy,size))continue;
const o={kind,x:ox,y:oy,size,ph:rng()*TAU,rustle:0,flash:0};
if(kind==='tree'){o.style=b==='taiga'?'pine':b==='snow'?'snowpine':b==='autumn'?'autumn':b==='savanna'?'acacia':'oak';o.hitR=size*.24;o.solid=true;o.th=20+size*.38;o.hp=100;o.maxhp=100;o.dead=false;o.shake=0;o.blobs=treeLeafBlobs(size,rng,o.style);}
else if(kind==='cactus'){o.size=size;o.solid=true;o.hitR=size*.25;o.hp=70;o.maxhp=70;o.dead=false;o.shake=0;o.arms=[];
for(let j=0;j<randi(1,3);j++)o.arms.push({side:rng()<.5?-1:1,dy:-size*(.3+rng()*.35),h:size*(.28+rng()*.2)});
if(rng()<.35)o.flower=choice(['#ff5252','#ffd740','#ff6e40']);}
else if(kind==='bush'){o.style=b;o.blobs=[];for(let j=0;j<4;j++){const ba=rng()*TAU,bd=size*.2+rng()*size*.25;o.blobs.push({dx:Math.cos(ba)*bd,dy:Math.sin(ba)*bd,r:size*.5+rng()*size*.25});}
o.berries=[];if(rng()<.45)for(let j=0;j<randi(4,7);j++)o.berries.push({dx:rng()*size*1.1-size*.55,dy:rng()*size-size*.55});}
else if(kind==='boulder'){o.hitR=size*.72;o.solid=true;o.hp=100;o.maxhp=100;o.dead=false;o.shake=0;o.poly=[];o.top=[];
for(let j=0;j<9;j++){const ang=TAU/9*j,r2=size*(.78+rng()*.3);o.poly.push(Math.cos(ang)*r2,Math.sin(ang)*r2*.88);o.top.push(Math.cos(ang)*r2*.62-size*.14,Math.sin(ang)*r2*.5-size*.16);}
o.crack=[rng()*size*.3-size*.4,rng()*size*.4-size*.2,rng()*size*.2,rng()*size*.35-size*.1,rng()*size*.3+size*.15,rng()*size*.4-size*.25];
const or=opt.ore!==undefined?opt.ore:rng();o.ore=or<.03?'diamond':or<.11?'gold':or<.27?'iron':or<.52?'copper':null;if(b==='snow'&&!o.ore&&rng()<.25)o.ore='diamond';o.veins=[];
if(o.ore)for(let j=0;j<randi(2,5);j++){const va=rng()*TAU,vd=size*.1+rng()*size*.48;o.veins.push({dx:Math.cos(va)*vd,dy:Math.sin(va)*vd*.78,r:2.5+rng()*2});}}
else if(kind==='barrel'){o.hitR=10;o.solid=true;o.hp=34;o.dead=false;}
else if(kind==='crate'){o.hitR=Math.round(size*.72);o.solid=true;o.hp=26;o.dead=false;}
else if(kind==='leafpile'){o.blobs=[];for(let j=0;j<randi(5,8);j++){const ba=rng()*TAU,bd=size*.5*rng();o.blobs.push({dx:Math.cos(ba)*bd,dy:Math.sin(ba)*bd*.6,r:size*.22+rng()*size*.18,a:rng()*TAU,c:choice(['#b06a28','#c47a2e','#d4883a','#9c5a22'])});}}
else if(kind==='fire'){o.logs=[];for(let j=0;j<3;j++)o.logs.push(rng()*TAU);}
else if(kind==='lamp'){o.hitR=6.5;o.solid=true;o.h=34+rng()*8;o.hp=20;o.maxhp=20;o.dead=false;o.broken=false;}
objs.push(o);return o;}return null;}
for(let i=0;i<randi(13,19);i++){const r=rng();place(r<.48?'tree':r<.78?'bush':'boulder',r<.48?24+rng()*14:r<.78?14+rng()*8:18+rng()*12);}
if(rng()<.25){const px=x0+90+rng()*(CH-180),py=y0+90+rng()*(CH-180),onPath=gridPathAt(x0,y0,px,py)||gridPathAt(x0,y0,px+36,py)||gridPathAt(x0,y0,px,py+36);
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
if(rng()<.14||(gridPathAt(x0,y0,fx,fy)&&rng()<.4))place('fire',14,{x:fx,y:fy});
const lx=x0+40+rng()*(CH-80),ly=y0+40+rng()*(CH-80);
if(rng()<.12||(gridPathAt(x0,y0,lx,ly)&&rng()<.45))place('lamp',8,{x:lx,y:ly});
if(bioC==='autumn'||biomeAt(x0+448,y0+64)==='autumn')for(let i=0;i<randi(3,6);i++)if(rng()<.65)place('leafpile',14+rng()*8);
 for(const p of poisInBox(x0,y0,x0+CH,y0+CH))for(const src of poiObjects(p)){
  if(objs.length>=MAX_CHUNK_OBJS)break;
  if(Math.floor(src.x/CH)!==cx||Math.floor(src.y/CH)!==cy)continue;
 const o=Object.assign({},src,{ph:src.ph!==undefined?src.ph:rng()*TAU,flash:0,shake:0});
 if(o.w!==undefined&&o.h!==undefined){
  o.kind=o.kind||'wall';
  if(o.hitR===undefined)o.hitR=Math.hypot(o.w,o.h)*.5;
  if(o.solid===undefined)o.solid=true;
  if(o.solid){if(o.hp===undefined)o.hp=90;if(o.maxhp===undefined)o.maxhp=o.hp;if(o.dead===undefined)o.dead=false;}
  else{o.dead=!!o.dead;}
 }
 objs.push(o);
}
c={g,objs,glints,cx,cy,swampy:bioC==='swamp'};
if(!isRaidRun())bakeChunk(c);
chunks.set(key,c);
const vz=Math.max(.35,ZOOM),visX=Math.ceil((W/vz)/CH+3),visY=Math.ceil((H/vz)/CH+3),maxChunks=Math.max(96,visX*visY+32);
if(chunks.size>maxChunks){const ax=Math.floor(cam.x/CH),ay=Math.floor(cam.y/CH),keepX=Math.ceil((W/vz)/(2*CH))+2,keepY=Math.ceil((H/vz)/(2*CH))+2;
for(const[k,v]of chunks)if(!v.dirty&&(Math.abs(v.cx-ax)>keepX||Math.abs(v.cy-ay)>keepY)){recycleChunkCanvas(v);chunks.delete(k);}}
return c;}
function isSolidRect(o){return !!(o&&o.w&&o.h);}
function solidExtent(o,r){
if(isSolidRect(o)){const ca=Math.abs(Math.cos(o.ang||0)),sa=Math.abs(Math.sin(o.ang||0));
return{x:ca*o.w*.5+sa*o.h*.5+r,y:sa*o.w*.5+ca*o.h*.5+r};}
const hr=(o.hitR||o.r||0)+r;return{x:hr,y:hr};
}
function solidClosest(o,x,y){
if(isSolidRect(o)){
const a=o.ang||0,ca=Math.cos(a),sa=Math.sin(a),dx=x-o.x,dy=y-o.y,lx=dx*ca+dy*sa,ly=-dx*sa+dy*ca;
const qx=clamp(lx,-o.w*.5,o.w*.5),qy=clamp(ly,-o.h*.5,o.h*.5);
return{x:o.x+qx*ca-qy*sa,y:o.y+qx*sa+qy*ca};
}
return{x:o.x,y:o.y};
}
function solidCircleHit(o,x,y,r){
if(isSolidRect(o)){
const a=o.ang||0,ca=Math.cos(a),sa=Math.sin(a),dx=x-o.x,dy=y-o.y,lx=dx*ca+dy*sa,ly=-dx*sa+dy*ca;
const qx=clamp(lx,-o.w*.5,o.w*.5),qy=clamp(ly,-o.h*.5,o.h*.5),ex=lx-qx,ey=ly-qy;
return ex*ex+ey*ey<=r*r;
}
const hr=(o.hitR||o.r||0)+r;return dist2(x,y,o.x,o.y)<=hr*hr;
}
function solidNormal(o,x,y,fx,fy){
const q=solidClosest(o,x,y);let dx=x-q.x,dy=y-q.y,d=Math.hypot(dx,dy);
if(d<.0001){
if(isSolidRect(o)){
const a=o.ang||0,ca=Math.cos(a),sa=Math.sin(a),lx=(x-o.x)*ca+(y-o.y)*sa,ly=-(x-o.x)*sa+(y-o.y)*ca;
if(Math.abs(lx)/(o.w*.5||1)>Math.abs(ly)/(o.h*.5||1)){dx=(lx>=0?1:-1)*ca;dy=(lx>=0?1:-1)*sa;}
else{dx=-(ly>=0?1:-1)*sa;dy=(ly>=0?1:-1)*ca;}
}else{dx=fx||1;dy=fy||0;}
d=1;
}
return{x:dx/d,y:dy/d};
}
function eachSolid(x,y,r,fn){const x1=Math.floor((x-r)/CH),x2=Math.floor((x+r)/CH),y1=Math.floor((y-r)/CH),y2=Math.floor((y+r)/CH);
for(let cx=x1;cx<=x2;cx++)for(let cy=y1;cy<=y2;cy++){const c=chunks.get(cx+','+cy);if(!c)continue;
for(const o of c.objs){if(!o.solid||o.dead)continue;const ex=solidExtent(o,r);if(Math.abs(o.x-x)>ex.x||Math.abs(o.y-y)>ex.y)continue;if(solidCircleHit(o,x,y,r)&&fn(o))return;}}
if(typeof isBaseRun==='function'&&isBaseRun()&&typeof structures!=='undefined'&&structures.length){
const byId=typeof STRUCT_BY_ID!=='undefined'?STRUCT_BY_ID:null;
for(const s of structures){if(s.hp<=0)continue;const def=byId?byId[s.type]:null;if(!def||!def.solid)continue;
const o={x:s.x,y:s.y,w:s.w,h:s.h,ang:s.rot};
const ex=solidExtent(o,r);if(Math.abs(o.x-x)>ex.x||Math.abs(o.y-y)>ex.y)continue;
if(solidCircleHit(o,x,y,r)&&fn(s))return;}}}
function nearObjs(x,y,r,out=[]){out.length=0;const x1=Math.floor((x-r)/CH),x2=Math.floor((x+r)/CH),y1=Math.floor((y-r)/CH),y2=Math.floor((y+r)/CH);
for(let cx=x1;cx<=x2;cx++)for(let cy=y1;cy<=y2;cy++){const c=chunks.get(cx+','+cy);if(c)for(const o of c.objs)out.push(o);}return out;}
function moveEnt(e,dx,dy){const pad=Math.max(Math.abs(dx),Math.abs(dy))+70;
e.x+=dx;e.y+=dy;
for(let pass=0;pass<4;pass++){
eachSolid(e.x,e.y,e.r+pad,o=>{
const wall=isSolidRect(o),q=solidClosest(o,e.x,e.y),hr=(wall?0:o.hitR)+e.r;
const vx=e.x-q.x,vy=e.y-q.y,d2=vx*vx+vy*vy;
if(d2<hr*hr){
const d=Math.sqrt(d2);
if(d<.0001){const n=solidNormal(o,e.x,e.y,e.vx,e.vy);e.x+=n.x*(hr+.01);e.y+=n.y*(hr+.01);}
else{const ov=hr-d+.01;e.x+=(vx/d)*ov;e.y+=(vy/d)*ov;}
}
return false;});}}
function steerDir(e,tx,ty){
let sx=tx,sy=ty;
const look=e.r+26;
eachSolid(e.x,e.y,look+45,o=>{
if(!o.hitR||o.hitR<=0||o.dead)return false;
const wall=isSolidRect(o),q=solidClosest(o,e.x,e.y),vx=e.x-q.x,vy=e.y-q.y,d=Math.hypot(vx,vy)||.001,lim=(wall?0:o.hitR)+look;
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
function scorch(x,y,r){if(isWater(x,y))return;
const dry=(an,d)=>{let q=d;while(q>0&&isWater(x+Math.cos(an)*q,y+Math.sin(an)*q))q-=.1;return q;};
const near=scorches.find(s=>dist2(s.x,s.y,x,y)<Math.pow(r*.55,2));
if(near){near.life=Math.max(near.life,24);near.age=0;return;}
const w=biomeInfo(x,y).w,sandy=w.desert>.45||w.savanna>.45;
const rimCol=w.snow>.5?'#b8cad9':sandy?'#b8964e':'#694d2e',pitCol=w.snow>.5?'#4a3b2c':sandy?'#85672e':'#3f2c18';
const poly=[],cracks=[],bits=[];
for(let i=0;i<12;i++){const an=TAU/12*i,rr=dry(an,r*.52*rand(.8,1.15));poly.push({x:Math.cos(an)*rr,y:Math.sin(an)*rr});}
for(let i=0;i<5;i++){const an=rand(TAU),bend=rand(-.18,.18),d0r=r*.12,d1r=r*rand(.55,.85),dmr=(d0r+d1r)/2,d0=dry(an,d0r),dm=dry(an+bend,dmr),d1=dry(an,d1r);
cracks.push([{x:Math.cos(an)*d0,y:Math.sin(an)*d0},{x:Math.cos(an+bend)*dm,y:Math.sin(an+bend)*dm},{x:Math.cos(an)*d1,y:Math.sin(an)*d1}]);}
for(let i=0;i<16;i++){const an=rand(TAU),d=dry(an,r*rand(.45,.95));bits.push({x:Math.cos(an)*d,y:Math.sin(an)*d,sz:rand(1.8,4.5),dark:Math.random()<.55});}
scorches.push({x,y,r:r*.52,life:24,fade:8,age:0,ph:rand(TAU),poly,cracks,bits,rimCol,pitCol});if(scorches.length>70)scorches.shift();}

// SEC: none (world/chunks.js — клиентская генерация чанков).
// SEC-SERVER: не применимо; лимит объектов и восстановление гридов — клиентская устойчивость, не античит.
