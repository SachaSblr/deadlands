"use strict";

const ENEMY_TYPES=Object.keys(ET);

function netOnESnap(p){
  if(!NET.active||NET.isHost||!p||!Array.isArray(p.list))return;
  if(typeof run==='undefined'||!run||typeof enemies==='undefined')return;
  const wasPhase=run.phase;
  if(typeof p.w==='number')run.wave=p.w;
  if(typeof p.ph==='string')run.phase=p.ph;
  if(typeof p.pt==='number')run.phaseT=p.pt;
  if(typeof p.sc==='number')run.score=p.sc;
  if(typeof p.kl==='number')run.kills=p.kl;
  const byId=new Map();
  for(const e of enemies)if(e&&e.netId!==undefined)byId.set(e.netId,e);
  const seen=new Set();
  for(const rec of p.list){
    if(!Array.isArray(rec))continue;
    const id=rec[0];
    if(id===undefined||id===null)continue;
    seen.add(id);
    const typeIdx=rec[1],x=Number(rec[2])||0,y=Number(rec[3])||0,hp=Number(rec[4])||0,maxhp=Number(rec[5])||1,status=Number(rec[6])||0,bossIdx=Number(rec[7]);
    let e=byId.get(id),isNew=false;
    if(!e){
      if(typeIdx===-1){if(typeof makeBoss!=='function')continue;e=makeBoss(bossIdx<0?0:bossIdx,x,y,run.wave||1);}
      else{if(typeof makeEnemy!=='function')continue;const type=ENEMY_TYPES[typeIdx]||'walker';e=makeEnemy(type,x,y,run.wave||1);}
      if(!e)continue;
      e.netId=id;e.x=x;e.y=y;e.tx=x;e.ty=y;e.spawnT=0;e.step=rand(6);
      enemies.push(e);isNew=true;
    }
    const prevHp=e.hp;
    e.tx=x;e.ty=y;e.hp=hp;e.maxhp=maxhp;
    if(!isNew&&prevHp!==undefined&&hp<prevHp){e.hpShow=1.4;e.flash=.08;}
    e.elite=!!(status&1);
    e.freeze=(status&2)?Math.max(e.freeze||0,1):0;
    e.burn=(status&4)?Math.max(e.burn||0,1):0;
    e.shock=(status&8)?Math.max(e.shock||0,1):0;
    e.acidT=(status&16)?Math.max(e.acidT||0,1):0;
    if(status&32){e.wind=Math.max(e.wind||0,.1);e.chg=Math.max(e.chg||0,.1);}else{e.wind=0;e.chg=0;}
  }
  for(let i=enemies.length-1;i>=0;i--){
    const e=enemies[i];
    if(e&&e.netId!==undefined&&seen.has(e.netId))continue;
    if(e&&!e.dead&&typeof cam!=='undefined'&&dist2(e.x,e.y,cam.x,cam.y)<900*900){
      if(typeof burst==='function')burst(e.x,e.y,e.freeze>0?'frost':'blood',e.isBoss?24:(e.type==='brute'?14:9),e.isBoss?300:180,.6,e.isBoss?7:5,e.freeze>0?'#9be7ff':'#a02428');
      if(typeof A!=='undefined'&&A.play)A.play('kill');
    }
    if(e)e.dead=true;
    enemies.splice(i,1);
  }
  run.boss=null;
  for(const e of enemies){if(e&&e.isBoss&&!e.dead){run.boss=e;break;}}
  const rem=Number(p.rem);
  if(isFinite(rem))run.toSpawn=Math.max(0,rem-enemies.length);
  if(p.rf&&typeof raidFloor!=='undefined'&&raidFloor){
    raidFloor.cleared=!!p.rf.cleared;
    if(raidFloor.lift)raidFloor.lift.open=!!p.rf.open;
    if(raidFloor.hostage)raidFloor.hostage.rescued=!!p.rf.rescued;
    raidFloor.heliAlone=!!p.rf.alone;
    if(p.rf.omega){raidFloor.omegaDown=true;run.omegaDown=true;}
  }
  if(p.ph==='active'&&wasPhase!=='active'&&typeof coopReviveDeadOnWaveStart==='function')coopReviveDeadOnWaveStart();
}

function netOnPHurt(p){
  if(!NET.active||NET.isHost||!p)return;
  if(String(p.targetId||'')!==currentPlayerKey())return;
  if(typeof player==='undefined'||!player||player.dead)return;
  if(typeof damagePlayer==='function')damagePlayer(Number(p.dmg)||0,p.src||'');
}

function netOnPDown(p){
  if(!NET.active||!p)return;
  const id=String(p.id||'');
  if(!id||id===currentPlayerKey())return;
  const rp=NET.remotePlayers.get(id);
  if(rp){rp.downed=true;rp.dead=false;if(isFinite(Number(p.x)))rp.tx=Number(p.x);if(isFinite(Number(p.y)))rp.ty=Number(p.y);}
  if(typeof toast==='function')toast('🆘 '+(rp&&rp.name?rp.name:'Союзник')+' ранен — поднимите его!',2.6);
}

function netOnFxExplode(p){
  if(!NET.active||NET.isHost||!p)return;
  if(typeof explode!=='function')return;
  const o={};
  if(p.o&&typeof p.o==='object')for(const k in p.o){const v=p.o[k];if(typeof v==='number'||typeof v==='string'||typeof v==='boolean')o[k]=v;}
  o.fxOnly=true;
  explode(Number(p.x)||0,Number(p.y)||0,Number(p.r)||0,0,p.src||'',o);
}

function netOnFxVortex(p){
  if(!NET.active||NET.isHost||!p)return;
  if(typeof vorts==='undefined')return;
  vorts.push({kind:p.kind||'grav',x:Number(p.x)||0,y:Number(p.y)||0,r:Number(p.r)||120,life:Number(p.life)||1.2,max:Number(p.max)||Number(p.life)||1.2,dmg:0,visual:true});
}

function netOnPickupSpawn(p){
  if(!NET.active||NET.isHost||!p)return;
  if(typeof pickups==='undefined')return;
  const id=p.netId;
  if(id===undefined||id===null)return;
  for(const k of pickups)if(k&&k.netId===id)return;
  pickups.push({kind:p.kind==='ammo'?'ammo':'medkit',x:Number(p.x)||0,y:Number(p.y)||0,ph:Math.random()*Math.PI*2,life:26,netId:id});
}

function netOnPickupTake(p){
  if(!NET.active||!p)return;
  const id=p.netId;
  if(id===undefined||id===null)return;
  if(typeof pickups!=='undefined')for(let i=pickups.length-1;i>=0;i--)if(pickups[i]&&pickups[i].netId===id)pickups.splice(i,1);
  if(NET.isHost&&!p.relay&&typeof NET.send==='function')NET.send('pickup_take',{netId:id,relay:true});
}

function netOnPropBreak(p){
  if(!NET.active||NET.isHost||!p)return;
  if(typeof chunks==='undefined'||typeof CH==='undefined')return;
  const x=Number(p.x)||0,y=Number(p.y)||0,kind=String(p.kind||'');
  const cx=Math.floor(x/CH),cy=Math.floor(y/CH);
  for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++){
    const c=chunks.get((cx+dx)+','+(cy+dy));
    if(!c||!c.objs)continue;
    let dirty=false;
    for(const o of c.objs){
      if(!o||o.dead||o.broken||o.kind!==kind)continue;
      if(Math.hypot(o.x-x,o.y-y)>48)continue;
      if(kind==='lamp'){o.broken=true;o.solid=false;o.hp=0;o.shake=0;}
      else{o.dead=true;o.broken=true;o.hp=0;o.shake=0;}
      dirty=true;
    }
    if(dirty)c.dirty=true;
  }
}

function netBaseSyncPayload(){
  if(typeof run==='undefined'||!run)return null;
  const arr=typeof structures!=='undefined'&&Array.isArray(structures)?structures:[];
  return {
    res:run.res,
    wTime:+(typeof wTime==='number'?wTime:0).toFixed(2),
    ph:run.phase,
    pt:Math.ceil(run.phaseT||0),
    list:arr.map(s=>[s.id,s.type,Math.round(s.x),Math.round(s.y),s.rot,Math.round(s.hp),Math.round(s.maxhp),+(s.dir||0).toFixed(2),s.oreQueue||0,+(s.smeltT||0).toFixed(1),s.smeltType||'copper'])
  };
}

function netSendBaseSyncNow(){
  if(!NET.active||!NET.isHost||typeof NET.send!=='function')return;
  if(typeof isBaseRun!=='function'||!isBaseRun())return;
  const p=netBaseSyncPayload();
  if(p)NET.send('b_sync',p);
}

function netOnBaseResAdd(p){
  if(!NET.active||NET.isHost||!p)return;
  if(typeof run==='undefined'||!run)return;
  if(typeof isBaseRun==='function'&&!isBaseRun())return;
  if(p.res&&typeof p.res==='object')run.res=Object.assign({},p.res);
  const kind=String(p.kind||'');
  const amount=Math.round(Number(p.amount)||0);
  if(amount>0&&typeof FL==='function'&&typeof p.x==='number'&&typeof p.y==='number'){
    const label=(typeof RES_LABEL!=='undefined'&&RES_LABEL[kind])||kind;
    const col=(typeof RES_COL!=='undefined'&&RES_COL[kind])||'#e9f3e2';
    FL(p.x,p.y,'+'+amount+' '+label,col);
  }
  if(typeof refreshBaseModals==='function')refreshBaseModals();
}

function netOnBaseHitProp(p){
  if(!NET.active||!NET.isHost||!p)return;
  if(typeof run==='undefined'||!run)return;
  if(typeof isBaseRun==='function'&&!isBaseRun())return;
  if(typeof chunks==='undefined'||typeof CH==='undefined')return;
  const x=Number(p.x)||0,y=Number(p.y)||0,kind=String(p.kind||''),dmg=Math.max(0,Number(p.dmg)||0),tool=p.tool||'chop';
  const cx=Math.floor(x/CH),cy=Math.floor(y/CH);
  for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++){
    const c=chunks.get((cx+dx)+','+(cy+dy));
    if(!c||!c.objs)continue;
    for(const o of c.objs){
      if(!o||o.dead||o.broken||o.kind!==kind)continue;
      if(Math.hypot(o.x-x,o.y-y)>48)continue;
      if(kind==='crate'||kind==='barrel'){if(typeof damageBarrel==='function')damageBarrel(o,dmg);}
      else if(typeof damageProp==='function')damageProp(o,dmg,tool);
      return;
    }
  }
}

function netOnBasePlaceReq(p){
  if(!NET.active||!NET.isHost||!p)return;
  if(typeof run==='undefined'||!run)return;
  if(typeof isBaseRun==='function'&&!isBaseRun())return;
  if(typeof hostTryPlaceStructure!=='function')return;
  const type=String(p.type||'');
  const gx=Number(p.x),gy=Number(p.y);
  if(!isFinite(gx)||!isFinite(gy))return;
  const rot=(Math.abs(Number(p.rot)||0)>0.1)?Math.PI/2:0;
  hostTryPlaceStructure(type,gx,gy,rot);
}

function netOnBaseStructAdd(p){
  if(!NET.active||NET.isHost||!p||!p.s)return;
  if(typeof run==='undefined'||!run)return;
  if(typeof isBaseRun==='function'&&!isBaseRun())return;
  if(p.res&&typeof p.res==='object')run.res=Object.assign({},p.res);
  const rec=p.s;
  const def=typeof STRUCT_BY_ID!=='undefined'?STRUCT_BY_ID[rec.type]:null;
  if(!def||rec.id===undefined||rec.id===null)return;
  if(typeof structById==='function'&&structById(rec.id))return;
  const s={
    id:rec.id,type:rec.type,x:Number(rec.x)||0,y:Number(rec.y)||0,
    w:def.w,h:def.h,rot:Number(rec.rot)||0,
    hp:Number(rec.hp)||def.maxhp,maxhp:Number(rec.maxhp)||def.maxhp,
    flash:0.08,cd:0,dir:Number(rec.dir)||0,smelting:0,
    oreQueue:Number(rec.oreQueue)||0,smeltT:Number(rec.smeltT)||0,
    smeltType:String(rec.smeltType||'copper')
  };
  if(typeof structures!=='undefined')structures.push(s);
  const stony=!!def.cost.stone||!!def.cost.ingot;
  if(typeof A!=='undefined'&&A.play)A.play(stony?'mineRock':'chopWood');
  if(typeof burst==='function'){
    burst(s.x,s.y+s.h*0.25,'dirt',10,150,.55,4,stony?'#9aa7b0':'#8a6238');
    if(stony)burst(s.x,s.y,'spark',8,190,.4,2.6,'#ffd23f');
  }
  if(typeof LT==='function')LT(s.x,s.y,100,.7,.18);
  if(typeof FL==='function')FL(s.x,s.y-def.h/2-12,def.icon+' '+def.name,'#8dff3a');
  if(typeof updateBuildGhost==='function')updateBuildGhost();
  if(typeof refreshBaseModals==='function')refreshBaseModals();
}

function netOnBaseStructDel(p){
  if(!NET.active||NET.isHost||!p)return;
  if(typeof run==='undefined'||!run)return;
  if(typeof isBaseRun==='function'&&!isBaseRun())return;
  if(p.res&&typeof p.res==='object')run.res=Object.assign({},p.res);
  if(typeof structures==='undefined'||!Array.isArray(structures))return;
  const id=p.id;
  let removed=null;
  for(let i=structures.length-1;i>=0;i--){
    if(structures[i]&&structures[i].id===id){removed=structures[i];structures.splice(i,1);break;}
  }
  if(removed){
    const def=typeof STRUCT_BY_ID!=='undefined'?STRUCT_BY_ID[removed.type]:null;
    const stony=!!(def&&(def.cost.stone||def.cost.ingot));
    if(typeof burst==='function'){
      burst(removed.x,removed.y,stony?'rock':'dirt',22,200,.75,4.5,stony?'#9aa7b0':'#8a6238');
      burst(removed.x,removed.y,'spark',8,150,.45,2.6,'#ffd23f');
    }
    if(typeof A!=='undefined'&&A.play)A.play('break');
    if(typeof LT==='function')LT(removed.x,removed.y,100,.5,.22);
    if(typeof updateBuildGhost==='function')updateBuildGhost();
  }
  if(typeof ensureBaseModalsValid==='function')ensureBaseModalsValid();
  if(typeof refreshBaseModals==='function')refreshBaseModals();
}

function netOnBaseRepairReq(p){
  if(!NET.active||!NET.isHost||!p)return;
  if(typeof run==='undefined'||!run)return;
  if(typeof isBaseRun==='function'&&!isBaseRun())return;
  if(typeof structById!=='function'||typeof repairStructureOnHost!=='function')return;
  const s=structById(p.structId);
  if(!s)return;
  repairStructureOnHost(s,true);
}

function netOnBaseDemolishReq(p){
  if(!NET.active||!NET.isHost||!p)return;
  if(typeof run==='undefined'||!run)return;
  if(typeof isBaseRun==='function'&&!isBaseRun())return;
  if(typeof structById!=='function'||typeof hostDemolishStructure!=='function')return;
  const s=structById(p.structId);
  if(!s)return;
  hostDemolishStructure(s);
}

function netOnBaseSmeltReq(p){
  if(!NET.active||!NET.isHost||!p)return;
  if(typeof run==='undefined'||!run)return;
  if(typeof isBaseRun==='function'&&!isBaseRun())return;
  if(typeof hostEnqueueSmelt==='function')hostEnqueueSmelt(p.structId,Number(p.count)||0,String(p.metal||''));
}

function netOnBaseCraftReq(p){
  if(!NET.active||!NET.isHost||!p)return;
  if(typeof run==='undefined'||!run)return;
  if(typeof isBaseRun==='function'&&!isBaseRun())return;
  if(typeof recipeById!=='function'||typeof canAfford!=='function'||typeof payCost!=='function')return;
  const r=recipeById(p.recipeId);
  if(!r)return;
  const target=String(p.playerId||'');
  if(!target)return;
  let slot=Number(p.slot);
  if(r.kind==='weapon'){
    if(!Number.isInteger(slot)||slot<0||slot>2)return;
  }else{
    slot=-1;
  }
  if(!canAfford(r.cost))return;
  payCost(r.cost);
  NET.send('b_craft_ok',{targetId:target,recipeId:r.id,slot,res:run.res});
  netSendBaseSyncNow();
}

function netOnBaseCraftOk(p){
  if(!NET.active||NET.isHost||!p)return;
  if(typeof run==='undefined'||!run)return;
  if(typeof isBaseRun==='function'&&!isBaseRun())return;
  if(String(p.targetId||'')!==currentPlayerKey())return;
  if(p.res&&typeof p.res==='object')run.res=Object.assign({},p.res);
  if(typeof recipeById!=='function'||typeof applyCraftedRecipe!=='function')return;
  const r=recipeById(p.recipeId);
  if(!r)return;
  const slot=Number(p.slot);
  applyCraftedRecipe(r,Number.isInteger(slot)?slot:-1);
  if(typeof refreshBaseModals==='function')refreshBaseModals();
}

function netOnBaseSync(p){
  if(!NET.active||NET.isHost||!p)return;
  if(typeof run==='undefined'||!run)return;
  if(typeof isBaseRun==='function'&&!isBaseRun())return;
  const oldSig=typeof resSignature==='function'?resSignature():'';
  if(p.res&&typeof p.res==='object')run.res=Object.assign({},p.res);
  const newSig=typeof resSignature==='function'?resSignature():'';
  const resChanged=oldSig!==newSig;
  if(typeof p.wTime==='number'&&isFinite(p.wTime)){
    if(typeof wTime==='number'&&Math.abs(wTime-p.wTime)>1.5)wTime=p.wTime;
  }
  if(typeof p.ph==='string')run.phase=p.ph;
  if(typeof p.pt==='number')run.phaseT=p.pt;

  let structsChanged=false,removedAny=false;
  if(Array.isArray(p.list)&&typeof structures!=='undefined'&&Array.isArray(structures)){
    const byId=new Map();
    for(const s of structures)if(s&&s.id!==undefined)byId.set(s.id,s);
    const seen=new Set();
    for(const rec of p.list){
      if(!Array.isArray(rec))continue;
      const id=rec[0];
      if(id===undefined||id===null)continue;
      seen.add(id);
      const type=rec[1];
      const x=Number(rec[2])||0,y=Number(rec[3])||0;
      const rot=Number(rec[4])||0;
      const hp=Number(rec[5])||0,maxhp=Number(rec[6])||1;
      const dir=Number(rec[7])||0;
      const oreQueue=Number(rec[8])||0;
      const smeltT=Number(rec[9])||0;
      const smeltType=String(rec[10]||'copper');
      let s=byId.get(id);
      if(!s){
        const def=typeof STRUCT_BY_ID!=='undefined'?STRUCT_BY_ID[type]:null;
        if(!def)continue;
        s={
          id,type,x,y,w:def.w,h:def.h,rot,
          hp,maxhp,flash:0.08,cd:0,dir,smelting:0,oreQueue,smeltT,smeltType
        };
        structures.push(s);
        structsChanged=true;
      }else{
        const prevHp=s.hp;
        s.x=x;s.y=y;
        s.hp=hp;s.maxhp=maxhp;s.dir=dir;s.oreQueue=oreQueue;s.smeltT=smeltT;s.smeltType=smeltType;
        if(prevHp!==undefined&&hp<prevHp)s.flash=0.08;
        if(prevHp!==hp)structsChanged=true;
      }
    }
    for(let i=structures.length-1;i>=0;i--){
      const s=structures[i];
      if(s&&seen.has(s.id))continue;
      if(s){
        const def=typeof STRUCT_BY_ID!=='undefined'?STRUCT_BY_ID[s.type]:null;
        const stony=!!(def&&(def.cost.stone||def.cost.ingot));
        if(typeof burst==='function'){
          burst(s.x,s.y,stony?'rock':'dirt',22,200,.75,4.5,stony?'#9aa7b0':'#8a6238');
          burst(s.x,s.y,'spark',8,150,.45,2.6,'#ffd23f');
        }
        if(typeof LT==='function')LT(s.x,s.y,100,.5,.22);
        s.dead=true;
        structsChanged=true;
        removedAny=true;
      }
      structures.splice(i,1);
    }
  }
  if(removedAny&&typeof A!=='undefined'&&A.play)A.play('break');
  if(typeof ensureBaseModalsValid==='function')ensureBaseModalsValid();
  if(typeof refreshBaseModals==='function'&&(resChanged||structsChanged||activeFurnaceId))refreshBaseModals();
  if(structsChanged&&typeof updateBuildGhost==='function')updateBuildGhost();
}

function netOnBaseTurretFire(p){
  if(!NET.active||NET.isHost||!p)return;
  if(typeof run==='undefined'||!run)return;
  if(typeof isBaseRun==='function'&&!isBaseRun())return;
  const x=Number(p.x)||0,y=Number(p.y)||0,dir=Number(p.dir)||0;
  if(typeof structures!=='undefined'&&Array.isArray(structures)){
    for(const s of structures){
      if(s&&s.type==='turret'&&Math.abs(s.x-x)<20&&Math.abs(s.y-y)<20){s.dir=dir;break;}
    }
  }
  const bx=x+Math.cos(dir)*22,by=y+Math.sin(dir)*22;
  if(typeof bullets!=='undefined'&&Array.isArray(bullets)){
    bullets.push({x:bx,y:by,px:bx,py:by,vx:Math.cos(dir)*900,vy:Math.sin(dir)*900,life:.8,dmg:0,kind:'bullet',blast:0,splash:0,col:'#3fd6ff',r:2.6,weapon:'Авто-турель',pierce:0,hit:[],dead:false,t:0});
  }
  if(typeof A!=='undefined'&&A.play)A.play('smg');
  if(typeof LT==='function')LT(bx,by,45,.3,.05);
  if(typeof burst==='function')burst(bx,by,'spark',3,120,.22,2,'#3fd6ff');
}

function netSendEnemySnapshot(){
    if(!NET.active||!NET.isHost)return;
    if(typeof run==='undefined'||!run||typeof enemies==='undefined'||!Array.isArray(enemies))return;
    const list=[];
    for(const e of enemies){
      if(!e||e.dead)continue;
      const status=(e.elite?1:0)|(e.freeze>0?2:0)|(e.burn>0?4:0)|(e.shock>0?8:0)|(e.acidT>0?16:0)|((e.wind>0||e.chg>0)?32:0);
      const bossIdx=e.isBoss&&typeof BOSSES!=='undefined'?BOSSES.findIndex(b=>b.id===e.boss):-1;
      list.push([e.netId||0,e.isBoss?-1:ENEMY_TYPES.indexOf(e.type),Math.round(e.x),Math.round(e.y),Math.round(e.hp),Math.round(e.maxhp),status,bossIdx]);
    }
    const payload={w:run.wave,ph:run.phase,pt:Math.ceil(run.phaseT||0),rem:enemies.length+(run.toSpawn||0),sc:run.score,kl:run.kills,list};
    if(typeof isRaidRun==='function'&&isRaidRun()&&raidFloor){
      payload.rf={
        open:!!(raidFloor.lift&&raidFloor.lift.open),
        cleared:!!raidFloor.cleared,
        rescued:!!(raidFloor.hostage&&raidFloor.hostage.rescued),
        omega:!!(raidFloor.omegaDown||run.omegaDown),
        alone:!!raidFloor.heliAlone
      };
    }
    NET.send('e_snap',payload);
}

function netAttachSync(ch){
ch.on('broadcast',{event:'fx_explode'},({payload})=>netOnFxExplode(payload));
ch.on('broadcast',{event:'fx_vortex'},({payload})=>netOnFxVortex(payload));
ch.on('broadcast',{event:'pickup_spawn'},({payload})=>netOnPickupSpawn(payload));
ch.on('broadcast',{event:'pickup_take'},({payload})=>netOnPickupTake(payload));
ch.on('broadcast',{event:'prop_break'},({payload})=>netOnPropBreak(payload));
ch.on('broadcast',{event:'b_res_add'},({payload})=>netOnBaseResAdd(payload));
ch.on('broadcast',{event:'b_hit_prop'},({payload})=>netOnBaseHitProp(payload));
ch.on('broadcast',{event:'b_place_req'},({payload})=>netOnBasePlaceReq(payload));
ch.on('broadcast',{event:'b_struct_add'},({payload})=>netOnBaseStructAdd(payload));
ch.on('broadcast',{event:'b_repair_req'},({payload})=>netOnBaseRepairReq(payload));
ch.on('broadcast',{event:'b_demolish_req'},({payload})=>netOnBaseDemolishReq(payload));
ch.on('broadcast',{event:'b_struct_del'},({payload})=>netOnBaseStructDel(payload));
ch.on('broadcast',{event:'b_smelt_req'},({payload})=>netOnBaseSmeltReq(payload));
ch.on('broadcast',{event:'b_craft_req'},({payload})=>netOnBaseCraftReq(payload));
ch.on('broadcast',{event:'b_craft_ok'},({payload})=>netOnBaseCraftOk(payload));
ch.on('broadcast',{event:'b_sync'},({payload})=>netOnBaseSync(payload));
ch.on('broadcast',{event:'b_turret_fire'},({payload})=>netOnBaseTurretFire(payload));
ch.on('broadcast',{event:'e_snap'},({payload})=>netOnESnap(payload));
ch.on('broadcast',{event:'p_hurt'},({payload})=>netOnPHurt(payload));
ch.on('broadcast',{event:'p_down'},({payload})=>netOnPDown(payload));
}

NET.syncTick=function(dt){
  if(!NET.active||!NET.isHost)return;
  NET._eSnapAcc+=dt;
  if(NET._eSnapAcc>=0.066){NET._eSnapAcc=0;if(typeof netSendEnemySnapshot==='function')netSendEnemySnapshot();}
  if(typeof isBaseRun==='function'&&isBaseRun()){
    NET._bSnapAcc+=dt;
    if(NET._bSnapAcc>=0.25){NET._bSnapAcc=0;const bp=netBaseSyncPayload();if(bp)NET.send('b_sync',bp);}
  }else{
    NET._bSnapAcc=0;
  }
};

NET.interpolateEnemies=function(dt){
  if(!NET.active||NET.isHost||typeof enemies==='undefined'||!Array.isArray(enemies))return;
      const ek=clamp(dt*14,0,1);
      for(const e of enemies){
        if(!e||e.dead||e.tx===undefined||e.ty===undefined)continue;
        e.x=lerp(e.x,e.tx,ek);
        e.y=lerp(e.y,e.ty,ek);
        e.step=(e.step||0)+dt*7;
        if(e.flash>0)e.flash=Math.max(0,e.flash-dt);
        if(e.hpShow>0)e.hpShow=Math.max(0,e.hpShow-dt);
        if(e.freeze>0)e.freeze=Math.max(0,e.freeze-dt*.5);
        if(e.burn>0)e.burn=Math.max(0,e.burn-dt*.5);
        if(e.shock>0)e.shock=Math.max(0,e.shock-dt*.5);
        if(e.acidT>0)e.acidT=Math.max(0,e.acidT-dt*.5);
      }
};
NET.sendEnemySnapshot=netSendEnemySnapshot;
