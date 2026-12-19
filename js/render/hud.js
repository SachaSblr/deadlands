"use strict";

const RES_ICON_CV={};
const RES_ICON_PIXELS={
  wood:{pal:{K:'#111612',B:'#8d5524',L:'#b87333',E:'#e0b07a'},rows:[
    '........',
    '..KKKKK.',
    '.KEEBBLK',
    'KEEBBBBK',
    'KEEBBBBK',
    '.KEEBBLK',
    '..KKKKK.',
    '........']},
  stone:{pal:{K:'#111612',D:'#6c7883',S:'#90a4ae',L:'#cfd8dc'},rows:[
    '........',
    '...KKK..',
    '..KSSSK.',
    '.KSLLSSK',
    'KSSLLSSK',
    'KSSSSDDK',
    '.KDDDDK.',
    '..KKKK..']},
  copper_ore:{pal:{K:'#111612',D:'#d96b27',L:'#f39c4f',G:'#2ee6a8'},rows:[
    '..KKKK..',
    '.KDLLDK.',
    'KDLDDLDK',
    'KDLDDGDK',
    'KDDGDDDK',
    '.KDDGDK.',
    '..KDDK..',
    '...KK...']},
  iron_ore:{pal:{K:'#111612',B:'#4a535c',S:'#6c7883',L:'#cfd8dc',W:'#ffffff'},rows:[
    '..KKKK..',
    '.KBSSBK.',
    'KBLLSSBK',
    'KBLSWSSK',
    'KBSSWSSK',
    '.KBSSBK.',
    '..KSSK..',
    '...KK...']},
  gold_ore:{pal:{K:'#111612',R:'#373c42',D:'#525961',G:'#ffb300',Y:'#ffe066'},rows:[
    '..KKKK..',
    '.KDRRDK.',
    'KDRYDRDK',
    'KDRGGRDK',
    'KDDRGRDK',
    '.KDRRDK.',
    '..KDDK..',
    '...KK...']},
  diamond:{pal:{K:'#111612',B:'#0288d1',C:'#4fc3f7',L:'#e1f5fe'},rows:[
    '...KK...',
    '..KLLK..',
    '.KLCCLK.',
    'KLCCCCLK',
    'KLCBCCLK',
    '.KLCCLK.',
    '..KCCK..',
    '...KK...']},
  copper:{pal:{K:'#111612',D:'#b85c1a',L:'#f39c4f',H:'#ffd0a0'},rows:[
    '........',
    '........',
    '.KKKKKK.',
    'KHLLLLDK',
    'KLLLLLDK',
    'KLLLLDDK',
    'KDDDDDDK',
    '.KKKKKK.']},
  iron:{pal:{K:'#111612',D:'#7c8a94',L:'#cfd8dc',H:'#eef4f7'},rows:[
    '........',
    '........',
    '.KKKKKK.',
    'KHLLLLDK',
    'KLLLLLDK',
    'KLLLLDDK',
    'KDDDDDDK',
    '.KKKKKK.']},
  gold:{pal:{K:'#111612',D:'#c99700',L:'#ffe066',H:'#fff6bf'},rows:[
    '........',
    '........',
    '.KKKKKK.',
    'KHLLLLDK',
    'KLLLLLDK',
    'KLLLLDDK',
    'KDDDDDDK',
    '.KKKKKK.']},
  ore:{pal:{K:'#111612',D:'#6c7883',S:'#90a4ae',G:'#7fb8ff'},rows:[
    '........',
    '...KKK..',
    '..KSSSK.',
    '.KSGSSSK',
    'KSGGSSDK',
    'KSSSSDDK',
    '.KDDDDK.',
    '..KKKK..']},
  ingot:{pal:{K:'#111612',D:'#7c8a94',L:'#cfd8dc',H:'#eef4f7'},rows:[
    '........',
    '........',
    '.KKKKKK.',
    'KHLLLLDK',
    'KLLLLLDK',
    'KLLLLDDK',
    'KDDDDDDK',
    '.KKKKKK.']},
  chip:{pal:{K:'#111612',D:'#2b6e4f',G:'#46e08a',L:'#b8ffd6'},rows:[
    '.K.K.K.K',
    '.KGKGKGK',
    'KKKKKKKK',
    'KGGLLGGK',
    'KGLGGDGK',
    'KGGLLGGK',
    'KKKKKKKK',
    '.K.K.K.K']},
  cloth:{pal:{K:'#111612',D:'#7a3d8f',L:'#c06bd6',W:'#f0c8ff'},rows:[
    '........',
    '.KKKKKK.',
    'KLLLLLLK',
    'KLWWLLDK',
    'KLLLLDDK',
    'KLWWLLDK',
    'KLLLLDDK',
    '.KKKKKK.']}
};
function getResIconCanvas(kind){
  if(RES_ICON_CV[kind])return RES_ICON_CV[kind];
  const def=RES_ICON_PIXELS[kind];
  const cv=document.createElement('canvas');cv.width=16;cv.height=16;
  const g=cv.getContext('2d');g.imageSmoothingEnabled=false;
  if(def)for(let y=0;y<8;y++){const row=def.rows[y];for(let x=0;x<8;x++){const ch=row[x];if(ch==='.')continue;g.fillStyle=def.pal[ch]||'#111612';g.fillRect(x*2,y*2,2,2);}}
  RES_ICON_CV[kind]=cv;return cv;
}
const RES_ICON_URL={};
function resIconHTML(kind){
  if(RES_ICON_PIXELS[kind]){
    if(RES_ICON_URL[kind]===undefined){
      try{RES_ICON_URL[kind]=getResIconCanvas(kind).toDataURL('image/png');}
      catch(e){RES_ICON_URL[kind]='';}
    }
    if(RES_ICON_URL[kind])return '<img class="res-px" src="'+RES_ICON_URL[kind]+'" alt="">';
  }
  return (typeof RES_ICON!=='undefined'&&RES_ICON[kind])||'';
}

function drawHUD(){if(!ctx)return;const s=uiS;ctx.textAlign='left';ctx.textBaseline='alphabetic';const hw=210*s;
ctx.fillStyle='rgba(9,16,10,.74)';rr(ctx,14,14,hw,70*s,12*s);ctx.fill();ctx.strokeStyle='rgba(63,100,70,.9)';ctx.lineWidth=1.5;ctx.stroke();
ctx.font='800 '+(10*s)+'px Rubik,sans-serif';ctx.fillStyle='#b9cfb0';ctx.fillText('ЗДОРОВЬЕ',26,30*s);
const pct=clamp(player.hp/player.maxhp,0,1),bx=26,by=36*s,bw=hw-72*s,bh=12*s;
ctx.fillStyle='rgba(6,12,7,.9)';rr(ctx,bx,by,bw,bh,5*s);ctx.fill();
if(pct>0){ctx.fillStyle=pct>.5?'#46e08a':pct>.25?'#ffb020':'#ff4757';rr(ctx,bx,by,Math.max(4,bw*pct),bh,5*s);ctx.fill();
if(player.flash>0){ctx.globalAlpha=player.flash*3;ctx.fillStyle='#fff';rr(ctx,bx,by,Math.max(4,bw*pct),bh,5*s);ctx.fill();ctx.globalAlpha=1;}}
ctx.font='800 '+(13*s)+'px Rubik,sans-serif';ctx.fillStyle='#e9f3e2';ctx.textAlign='right';ctx.fillText(Math.ceil(player.hp)+'/'+player.maxhp,14+hw-12,by+bh-1);ctx.textAlign='left';
if(S.skin==='phoenix'){const active=player.secondLife===true,lx=26+92*s,ly=19*s,lw=96*s,lh=15*s;
ctx.save();ctx.globalAlpha=active?1:.55;
ctx.fillStyle=active?'rgba(92,54,4,.88)':'rgba(20,22,20,.78)';rr(ctx,lx,ly,lw,lh,6*s);ctx.fill();
ctx.strokeStyle=active?'#ffd23f':'#697168';ctx.lineWidth=1.2;ctx.stroke();
ctx.font='800 '+(8*s)+'px Rubik,sans-serif';ctx.textAlign='center';ctx.fillStyle=active?'#ffd23f':'#8b9288';ctx.fillText('2-Я ЖИЗНЬ',lx+lw/2,ly+11*s);ctx.restore();}
const dby=52*s,sk=curSkill();let dp,skLabel,barCol,labelCol;
if(curSkill().id==='anchor'){const unused=!player.anchorUsed,active=player.anchorT>0;
  dp=unused?1:(active?clamp(player.anchorT/3,0,1):0);
  skLabel=active?'ЯКОРЬ '+player.anchorT.toFixed(1)+'с':(unused?'ЯКОРЬ 1 / 1':'ЯКОРЬ 0 / 1');
  barCol=unused||active?'#3fd6ff':'rgba(63,214,255,.25)';labelCol=unused||active?'#3fd6ff':'#56655d';
}else{dp=1-clamp(player.dashCd/(st.dashCd||1),0,1);
  skLabel=({dash:'РЫВОК',push:'ВОЛНА',blink:'ТЕЛЕПОРТ',dome:'КУПОЛ',emp:'ЭМИ'}[curSkill().id]||sk.name.toUpperCase());
  barCol=dp>=1?'#3fd6ff':'rgba(63,214,255,.45)';labelCol=dp>=1?'#3fd6ff':'#6c8167';}
ctx.fillStyle='rgba(6,12,7,.9)';rr(ctx,bx,dby,bw,6*s,3*s);ctx.fill();
ctx.fillStyle=barCol;rr(ctx,bx,dby,Math.max(3,bw*dp),6*s,3*s);ctx.fill();
ctx.font='700 '+(9.5*s)+'px Rubik,sans-serif';ctx.fillStyle=labelCol;ctx.fillText(skLabel,bx+bw+8,dby+6*s);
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
  const list=[['wood',null],['stone',null],['copper_ore',null],['iron_ore',null],['gold_ore',null],['diamond',null],['chip','🔌'],['cloth','🧵']];
  const pad=8*s,cells=list.length;
  const maxW=Math.max(cells*24*s+pad*2,Math.min(W*.56,W-2*(14+hw)));
  const cellW=Math.max(24*s,Math.min(44*s,(maxW-pad*2)/cells)),pw=cellW*cells+pad*2,ph=28*s;
  const px=W/2-pw/2,py=(run.boss&&!run.boss.dead)?66*s:14*s;
  ctx.fillStyle='rgba(9,16,10,.78)';rr(ctx,px,py,pw,ph,10*s);ctx.fill();
  ctx.strokeStyle='rgba(63,100,70,.9)';ctx.lineWidth=1.5;ctx.stroke();
  ctx.textBaseline='middle';
  for(let i=0;i<cells;i++){
    const key=list[i][0],cx=px+pad+cellW*i+cellW/2,emoji=list[i][1];
    if(emoji){ctx.textAlign='center';ctx.font=(11*s)+'px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';ctx.fillStyle='#e9f3e2';ctx.fillText(emoji,cx-cellW*.23,py+ph/2);}
    else{const ic=getResIconCanvas(key),isz=Math.min(16*s,ph-6*s);ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(ic,cx-cellW*.23-isz/2,py+ph/2-isz/2,isz,isz);ctx.restore();}
    ctx.textAlign='left';ctx.font='800 '+(10.5*s)+'px Rubik,sans-serif';ctx.fillStyle=(typeof RES_COL!=='undefined'&&RES_COL[key])||'#e9f3e2';ctx.fillText(String(run.res[key]||0),cx-cellW*.02,py+ph/2+.5*s);
  }
  ctx.textAlign='center';ctx.textBaseline='alphabetic';ctx.font='700 '+(9*s)+'px Rubik,sans-serif';
  const label=run.phase==='night'?('🌙 НОЧЬ '+run.wave+' · '+Math.ceil(Math.max(0,run.phaseT))+' с'):('☀ ДЕНЬ · ПОДГОТОВКА ('+Math.ceil(Math.max(0,run.phaseT))+' с)');
  const lw=ctx.measureText(label).width+20*s,ly=py+ph+5*s;
  ctx.fillStyle='rgba(9,16,10,.72)';rr(ctx,W/2-lw/2,ly,lw,20*s,8*s);ctx.fill();
  ctx.fillStyle=run.phase==='night'?'#ff9a6a':'#ffd23f';ctx.fillText(label,W/2,ly+14*s);
  if(!isTouch&&!buildMode.active){
    const hint='['+keyLabel(bindOf('build'))+'] Стройка · ['+keyLabel(bindOf('interact'))+'] Починка / Крафт · ['+keyLabel(bindOf('demolish'))+'] Снос';
    ctx.font='700 '+(9*s)+'px Rubik,sans-serif';ctx.fillStyle='rgba(210,230,200,.62)';
    ctx.fillText(hint,W/2,ly+20*s+14*s);
  }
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
if(run){const cardW=Math.min(210*s,W*.46),cardX=W-8-cardW,cardY=60,ph=86*s,lx=cardX+12*s,rX=cardX+cardW-12*s;
ctx.fillStyle='rgba(9,16,10,.74)';rr(ctx,cardX,cardY,cardW,ph,10*s);ctx.fill();ctx.strokeStyle='rgba(63,100,70,.9)';ctx.lineWidth=1.5;ctx.stroke();
ctx.textAlign='left';ctx.textBaseline='alphabetic';ctx.font=(16*s)+'px "Russo One",Rubik,sans-serif';ctx.fillStyle=isBossWave(run.wave)?'#ff5d40':'#ffb020';ctx.fillText((isRaidRun()?'ЭТАЖ ':(isBaseRun()?'НОЧЬ ':'ВОЛНА '))+run.wave,lx,cardY+22*s);
let remain,remainCol;
if(isBaseRun()){
  if(run.phase==='night'){remain='врагов: '+(enemies.filter(e=>!e.dead&&!e.demo).length+run.toSpawn)+' · '+Math.ceil(Math.max(0,run.phaseT))+'с';remainCol='#ff5d40';}
  else{remain='до ночи: '+Math.ceil(Math.max(0,run.phaseT))+'с';remainCol='#ffd23f';}
}
else if(run.phase==='inter'){remain='следующая '+Math.ceil(run.phaseT)+'с';remainCol='#3fd6ff';}
else{remain=(isRaidRun()?'Врагов: ':'осталось: ')+(enemies.filter(e=>!e.demo).length+run.toSpawn);remainCol='#9db498';}
ctx.textAlign='right';ctx.font='700 '+(10.5*s)+'px Rubik,sans-serif';ctx.fillStyle=remainCol;ctx.fillText(remain,rX,cardY+22*s,cardW*.52);
ctx.textAlign='left';let scoreFont=22*s;const scoreStr=String(run.score);ctx.font='800 '+scoreFont+'px "Russo One",Rubik,sans-serif';
while(scoreFont>13*s&&ctx.measureText(scoreStr).width>cardW*.5){scoreFont-=1*s;ctx.font='800 '+scoreFont+'px "Russo One",Rubik,sans-serif';}
ctx.fillStyle='#8dff3a';ctx.fillText(scoreStr,lx,cardY+55*s);
const scoreW=ctx.measureText(scoreStr).width,statsX=lx+scoreW+8*s,avail=Math.max(20*s,rX-statsX);
const stats='💀 '+run.kills+' · ⏱ '+fmtTime(run.time),di=dayInfo();
let sfs=9.5*s;ctx.font='700 '+sfs+'px Rubik,sans-serif';
while(sfs>6&&Math.max(ctx.measureText(stats).width,ctx.measureText(di[0]).width)>avail){sfs-=.5;ctx.font='700 '+sfs+'px Rubik,sans-serif';}
ctx.fillStyle='#9db498';ctx.fillText(stats,statsX,cardY+45*s,avail);
ctx.fillStyle=di[1];ctx.fillText(di[0],statsX,cardY+59*s,avail);
ctx.font='700 '+(8.5*s)+'px Rubik,sans-serif';ctx.fillStyle='#6c8167';ctx.fillText('СЧЁТ',lx,cardY+69*s);ctx.textAlign='left';}
if(run.boss&&!run.boss.dead){const b=run.boss,bwid=Math.min(420,W*(isLand&&W<850?.38:W<720?.86:.5)),bxp=(W-bwid)/2,byp=(!isLand&&W<720)?102:(isRaidRun()?88:18);
ctx.fillStyle='rgba(9,16,10,.82)';rr(ctx,bxp-8,byp-4,bwid+16,34*s,10*s);ctx.fill();ctx.strokeStyle=b.col;ctx.lineWidth=1.5;ctx.stroke();
ctx.font=(13*s)+'px "Russo One",Rubik,sans-serif';ctx.fillStyle=b.col;ctx.fillText(b.name,bxp,byp+12*s);
ctx.textAlign='right';ctx.font='700 '+(10*s)+'px Rubik,sans-serif';ctx.fillStyle='#9db498';ctx.fillText(b.phase===2?'ЯРОСТЬ':'ФАЗА 1',bxp+bwid,byp+12*s);ctx.textAlign='left';
const hp=clamp(b.hp/b.maxhp,0,1);ctx.fillStyle='rgba(6,12,7,.9)';rr(ctx,bxp,byp+17*s,bwid,9*s,4*s);ctx.fill();
const g=ctx.createLinearGradient(bxp,0,bxp+bwid,0);g.addColorStop(0,b.col);g.addColorStop(1,'#ffb020');
ctx.fillStyle=g;rr(ctx,bxp,byp+17*s,Math.max(3,bwid*hp),9*s,4*s);ctx.fill();}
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
