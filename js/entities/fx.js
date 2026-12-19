"use strict";

function P(p){p.t=0;parts.push(p);if(parts.length>partCap)parts.splice(0,parts.length-partCap);}
function burst(x,y,type,n,spd,life,size,col){for(let i=0;i<n;i++){const a=rand(TAU),s=rand(spd*.3,spd);P({type,x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:rand(life*.6,life),size:rand(size*.6,size),col,ph:rand(TAU),rot:rand(TAU),vr:rand(-6,6),z:0,vz:0});}}
function chips(x,y,n,spd,life,size,col){for(let i=0;i<n;i++){const a=rand(TAU),s=rand(spd*.35,spd);P({type:'rock',x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:rand(life*.6,life),size:rand(size*.6,size),col,ph:0,rot:rand(TAU),vr:rand(-9,9),z:rand(4,10),vz:rand(110,220)});}}
function FL(x,y,txt,col,big){
  let n=0;
  for(const f of floats){
    if((f.dur-f.t)>f.dur*.65&&Math.abs(f.x-x)<=50&&Math.abs(f.y-y)<=35)n++;
  }
  if(n>0){y-=n*16;x+=(n%2===1?14:-14);}
  floats.push({x,y,txt,col,t:0,dur:big?1.1:.8,big});
  if(floats.length>45)floats.splice(0,floats.length-45);
}
const RES_LABEL={wood:'Дерево',stone:'Камень',ore:'Руда',ingot:'Слиток',chip:'Микросхема',cloth:'Плоть',copper_ore:'Медная руда',iron_ore:'Железная руда',gold_ore:'Золотая руда',diamond:'Алмаз',copper:'Медный слиток',iron:'Железный слиток',gold:'Золотой слиток'};
const RES_COL={wood:'#c99a5b',stone:'#9aa7b0',ore:'#7fb8ff',ingot:'#ff9a3c',chip:'#5ce1e6',cloth:'#c06bd6',copper_ore:'#e67e22',iron_ore:'#cfd8dc',gold_ore:'#ffd54f',diamond:'#4fc3f7',copper:'#f39c4f',iron:'#cfd8dc',gold:'#ffe066'};
function addResource(kind,amount,x,y){
  if(!isBaseRun()||!run||!run.res)return;
  amount=Math.round(amount)||0;if(amount<=0)return;
  const rb=curSkin().bonus;if(rb&&rb.res)amount=Math.round(amount*rb.res);
  if(typeof NET!=='undefined'&&NET.active){
    if(!NET.isHost)return;
    run.res[kind]=(run.res[kind]||0)+amount;
    if(typeof x==='number'&&typeof y==='number')FL(x,y,'+'+amount+' '+(RES_LABEL[kind]||kind),RES_COL[kind]||'#e9f3e2');
    if(typeof NET.send==='function')NET.send('b_res_add',{kind,amount,x:Math.round(x),y:Math.round(y),res:run.res});
    return;
  }
  run.res[kind]=(run.res[kind]||0)+amount;
  if(typeof x==='number'&&typeof y==='number')FL(x,y,'+'+amount+' '+(RES_LABEL[kind]||kind),RES_COL[kind]||'#e9f3e2');
}
function LT(x,y,r,i,dur){lights.push({x,y,r,i,t:0,dur});}
function BAN(t,s,c){banner={title:t,sub:s,col:c||'#8dff3a',t:0,dur:2.7};}
function shake(v){trauma=Math.min(1,trauma+v);}
function flash(a,c){flashFx=Math.max(flashFx,a);flashCol=c||'#fff';}
function pool(x,y,r,life,type){pools.push({x,y,r,life,max:life,type,tick:0,ph:rand(TAU)});}
function ovenDelay(){
  const now=wTime;
  ovenTimes=ovenTimes.filter(t=>now-t<1);
  const marks=ovenTimes.concat(ovenQueue.filter(e=>e&&!e.dead&&e.ovenAt>now).map(e=>e.ovenAt)).sort((a,b)=>a-b);
  let at=now+.1;
  for(let i=0;i<8;i++){
    const recent=marks.filter(t=>t>at-1&&t<=at+.0001);
    if(recent.length<3)break;
    at=recent[0]+1.001;
  }
  return Math.max(.1,at-now);
}
function queueOven(e){
  if(!e||e.dead||e.spawnT>0||e.ovenTimer>0)return;
  const delay=ovenDelay();
  e.ovenTimer=delay;e.ovenAt=wTime+delay;
  if(ovenQueue.indexOf(e)<0)ovenQueue.push(e);
  burst(e.x,e.y,'ember',5,110,.35,2.6,'#ff4fa0');
}
function detonateOven(e){
  if(!e||e.dead)return;
  const i=ovenQueue.indexOf(e);if(i>=0)ovenQueue.splice(i,1);
  e.ovenTimer=0;e.ovenAt=0;
  ovenTimes=ovenTimes.filter(t=>wTime-t<1);ovenTimes.push(wTime);
  explode(e.x,e.y,75,45,'Печь',{small:true,col:'#ff4fa0',hurt:false,knock:false});
}
function dropNuke(w,dmg,ox,oy,odir){
  const x=ox===undefined?player.x:ox,y=oy===undefined?player.y:oy,tx=x,ty=y,t=(w&&w.fuse)||4.5,dir=odir===undefined?player.dir:odir;
  if(typeof nukes!=='undefined')nukes.push({x,y,tx,ty,t,max:t,dead:false,kind:'nuke',col:'#a8ff3a',dmg:dmg||0,blast:(w&&w.blast)||520,weapon:w?w.name:'Ядерный заряд',planeAng:dir+rand(-.35,.35)});
  LT(tx,ty,220,1,.45);
  P({type:'ring',x:tx,y:ty,vx:0,vy:0,life:.35,size:140,col:'#a8ff3a',ph:0,rot:0,vr:0,z:0,vz:0});
  P({type:'ring',x:tx,y:ty,vx:0,vy:0,life:.6,size:260,col:'#ffd23f',ph:0,rot:0,vr:0,z:0,vz:0});
  FL(tx,ty-18,'✈ АВИАУДАР ВЫЗВАН (4.5с)','#ffd23f',true);
}
function nukeBlast(n){
  if(run&&run.mode==='raid'){
    // SEC: катсцену запускаем только из игрового режима, иначе откладываем — защита от реентрантного запуска
    if(typeof mode!=='undefined'&&mode==='play')startRaidCutscene('nuke_collapse');
    else setTimeout(()=>{if(typeof startRaidCutscene==='function')startRaidCutscene('nuke_collapse');},0);
    n.dead=true;
    return;
  }
  const x=n.tx===undefined?n.x:n.tx,y=n.ty===undefined?n.y:n.ty;
  A.play('nukeBoom');flash(.95,'#ffffff');shake(1);slowT=.65;tScale=.45;
  const sizes=[520*1.6,520*1.25,520,520*.72,520*.45,520*.22],cols=['#ffffff','#dff6ff','#a8ff3a','#ffd23f','#ffffff','#a8ff3a'];
  for(let i=0;i<6;i++)P({type:'ring',x,y,vx:0,vy:0,life:.5+i*.18,size:sizes[i],col:cols[i],ph:0,rot:0,vr:0,z:0,vz:0});
  burst(x,y,'void',36,720,1.2,10,'#a8ff3a');
  for(let i=0;i<96;i++){
    const a=rand(TAU),r=rand(0,85),sp=rand(12,90),typ=i%3===0?'ember':i%3===1?'fire':'smoke';
    P({type:typ,x:x+Math.cos(a)*r,y:y+Math.sin(a)*r*.55,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp*.5-rand(8,60),z:rand(0,25),vz:rand(190,520),life:rand(1.1,2.4),size:typ==='smoke'?rand(10,20):rand(5,12),rot:rand(TAU),vr:rand(-2,2),ph:0,col:typ==='smoke'?(i%5?'#3b3b3b':'#666666'):typ==='fire'?'#ffd23f':'#ff6a2a'});
  }
  for(let i=0;i<48;i++){
    const a=rand(TAU),d=rand(80,240);
    P({type:'smoke',x:x+Math.cos(a)*d,y:y+Math.sin(a)*d*.35,vx:Math.cos(a)*rand(25,90),vy:Math.sin(a)*rand(12,45),z:rand(170,330),vz:rand(15,110),life:rand(1.6,3.2),size:rand(14,28),rot:rand(TAU),vr:rand(-1.5,1.5),ph:0,col:i%3?'#4a4a4a':'#777777'});
  }
  LT(x,y,600,1,.6);
  if(!isWater(x,y))scorch(x,y,520);
  for(const o of nearObjs(x,y,380)){
    if(o.dead||Math.hypot(o.x-x,o.y-y)>380)continue;
    if((o.kind==='tree'||o.kind==='cactus'||o.kind==='barrel'||o.kind==='crate')&&typeof damageProp==='function')damageProp(o,1800,'nuke');
    else if(o.kind==='bush'||o.kind==='leafpile'){
      o.dead=true;const c=chunkAt(Math.floor(o.x/CH),Math.floor(o.y/CH));if(c)c.dirty=true;
      burst(o.x,o.y,'fire',8,240,.7,5,'#ff6a2a');
    }
  }
  const killsBefore=run?run.kills:0;
  explode(x,y,520,4500,'Судный день',{hurt:180,nuke:true,col:'#a8ff3a'});
  if(run&&run.kills-killsBefore>=50)grantAch('nuke_multi');
  pool(x,y,380,14,'fire');pool(x,y,520,12,'acid');
  n.dead=true;
}
function dropOrbital(w,dmg,ox,oy,odir){
  const bx=ox===undefined?player.x:ox,by=oy===undefined?player.y:oy,dir=odir===undefined?player.dir:odir;
  const tx=bx+Math.cos(dir)*95,ty=by+Math.sin(dir)*95,t=(w&&w.fuse)||1.6;
  if(typeof nukes!=='undefined')nukes.push({x:tx,y:ty,tx,ty,t,max:t,dead:false,kind:'orbital',col:'#3fd6ff',dmg:dmg||950,blast:(w&&w.blast)||165,weapon:w?w.name:'Орбитальный удар «Зенит»'});
  LT(tx,ty,220,.8,.45);
  P({type:'ring',x:tx,y:ty,vx:0,vy:0,life:.4,size:165,col:'#3fd6ff',ph:0,rot:0,vr:0,z:0,vz:0});
  P({type:'ring',x:tx,y:ty,vx:0,vy:0,life:.75,size:80,col:'#dff6ff',ph:0,rot:0,vr:0,z:0,vz:0});
  for(let i=0;i<8;i++){const a=rand(TAU),d=rand(60,150);zaps.push({x1:tx+Math.cos(a)*d,y1:ty+Math.sin(a)*d,x2:tx,y2:ty,life:.28,max:.28,col:i%2?'#ffffff':'#3fd6ff'});}
  FL(tx,ty-18,'🛰 ЦЕЛЬ ЗАХВАЧЕНА!','#3fd6ff',true);
}
function orbitalBlast(n){
  const x=n.tx===undefined?n.x:n.tx,y=n.ty===undefined?n.y:n.ty;
  const downHeli=!!(run&&run.mode==='raid'&&run.wave>=45&&typeof mode!=='undefined'&&mode!=='cutscene');
  if(downHeli&&typeof grantAch==='function')grantAch('friendly_fire');
  A.play('orbitalBoom');flash(.45,'#dff6ff');shake(.75);
  beams.push({x1:x,y1:y-900,x2:x,y2:y,life:.55,max:.55,col:'#3fd6ff',w:34});
  P({type:'ring',x,y,vx:0,vy:0,life:.6,size:165,col:'#dff6ff',ph:0,rot:0,vr:0,z:0,vz:0});
  P({type:'ring',x,y,vx:0,vy:0,life:.45,size:110,col:'#3fd6ff',ph:0,rot:0,vr:0,z:0,vz:0});
  P({type:'ring',x,y,vx:0,vy:0,life:.3,size:55,col:'#ffffff',ph:0,rot:0,vr:0,z:0,vz:0});
  for(let i=0;i<14;i++){const a=rand(TAU),d=rand(110,230);zaps.push({x1:x,y1:y,x2:x+Math.cos(a)*d,y2:y+Math.sin(a)*d,life:rand(.18,.42),max:.42,col:i%2?'#ffffff':'#3fd6ff'});}
  LT(x,y,340,1,.5);burst(x,y,'frost',24,360,.75,5,'#dff6ff');
  explode(x,y,165,950,'Орбитальный удар «Зенит»',{kind:'nova',hurt:35,col:'#3fd6ff'});
  scorch(x,y,165);pool(x,y,90,4,'fire');n.dead=true;
  // SEC: катсцену запускаем только из игрового режима, иначе откладываем — защита от реентрантного запуска
  if(downHeli){if(typeof mode!=='undefined'&&mode==='play')startRaidCutscene('orbital_heli');else setTimeout(()=>startRaidCutscene('orbital_heli'),0);}
}
const GLOW=new Set(['spark','fire','firefly','ghost','ring','heal','ember','frost','void']);
function fxAirstrikeMarker(w,x,y,dir){
  if(typeof nukes==='undefined'||!w)return;
  const orb=w.kind==='orbital';
  const tx=orb?x+Math.cos(dir)*95:x,ty=orb?y+Math.sin(dir)*95:y;
  const t=w.fuse||(orb?1.6:4.5);
  nukes.push({x:tx,y:ty,tx,ty,t,max:t,dead:false,kind:orb?'orbital':'nuke',col:w.col||'#a8ff3a',dmg:0,blast:w.blast,weapon:w.name,planeAng:dir+rand(-.35,.35),visual:true});
  LT(tx,ty,220,.8,.45);
  P({type:'ring',x:tx,y:ty,vx:0,vy:0,life:.6,size:orb?165:260,col:w.col||'#a8ff3a',ph:0,rot:0,vr:0,z:0,vz:0});
}
function fxSpecialShot(wId,kind,x,y,dir,w){
  if(!w)return;
  if(kind==='rail'||wId==='rail'){
    const len=w.range||620;
    beams.push({x1:x,y1:y,x2:x+Math.cos(dir)*len,y2:y+Math.sin(dir)*len,life:.28,max:.28,col:w.col||'#ffb020',w:7,kind:'rail'});
    LT(x,y,150,1,.12);flash(.1,w.col||'#ffb020');shake(.3);
  }else if(kind==='tesla'){
    let src={x,y},hit=[];
    for(let i=0;i<(w.chain||3);i++){
      let best=null,bd=Math.pow(i===0?(w.range||260):210,2);
      for(const e of enemies){if(e.dead||e.spawnT>0||hit.includes(e))continue;const dd=dist2(src.x,src.y,e.x,e.y);if(dd<bd){bd=dd;best=e;}}
      if(best){zaps.push({x1:src.x,y1:src.y,x2:best.x,y2:best.y,life:.22,max:.22,col:w.col||'#7fe3ff'});hit.push(best);src={x:best.x,y:best.y};}
      else{zaps.push({x1:src.x,y1:src.y,x2:src.x+rand(-90,90),y2:src.y+rand(-90,90),life:.15,max:.15,col:w.col||'#7fe3ff'});break;}
    }
    A.play('tesla');shake(.2);
  }
}
function updateParts(dt){for(const p of parts){p.t+=dt;
switch(p.type){
case'blood':case'acid':case'dirt':p.vx*=Math.exp(-6*dt);p.vy*=Math.exp(-6*dt);p.x+=p.vx*dt;p.y+=p.vy*dt;break;
case'smoke':p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=Math.exp(-1.5*dt);p.vy*=Math.exp(-1.5*dt);p.size+=16*dt;p.z=(p.z||0)+(p.vz||0)*dt;p.vz=(p.vz||0)*Math.exp(-.9*dt);break;
case'spark':case'frost':case'void':p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=Math.exp(-3.5*dt);p.vy*=Math.exp(-3.5*dt);break;
case'fire':case'ember':p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=Math.exp(-3.5*dt);p.vy*=Math.exp(-3.5*dt);p.z=(p.z||0)+(p.vz||0)*dt;p.vz=(p.vz||0)*Math.exp(-.9*dt);break;
case'casing':case'rock':{const rock=p.type==='rock';p.z+=p.vz*dt;p.vz-=(rock?1150:900)*dt;
if(p.z<0){p.z=0;p.vz*=rock?-.35:-.4;p.vx*=rock?.55:.6;p.vy*=rock?.55:.6;if(Math.abs(p.vz)<(rock?55:40))p.vz=0;}
p.x+=p.vx*dt;p.y+=p.vy*dt;p.rot+=p.vr*dt;break;}
case'drop':p.vz-=1250*dt;p.z+=p.vz*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.z<=0&&p.vz<0){p.t=p.life;if(Math.random()<.35)ripples.push({x:p.x,y:p.y,r:2,life:.55,t:0});}break;
case'leaf':p.vx+=Math.sin(p.t*3+p.ph)*20*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.rot+=p.vr*dt;break;
case'firefly':p.vx=Math.sin(p.t*.7+p.ph)*14;p.vy=Math.cos(p.t*.9+p.ph)*11;p.x+=p.vx*dt;p.y+=p.vy*dt;break;
case'heal':p.y+=p.vy*dt;p.vy-=20*dt;break;}}
parts=parts.filter(p=>p.t<p.life);}
