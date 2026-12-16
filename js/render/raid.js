"use strict";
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
