"use strict";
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
