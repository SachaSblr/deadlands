"use strict";

const NET_VER='2.3.0';
const NET_ALPHABET='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const NET_MAX_PLAYERS=4;
const NET_PING_EVERY=4000;
const NET_BULLET_KINDS=new Set(['bullet','bolt','rocket','launcher','plasma','cryo','flame','saw','acidblob','ricochet','boomerang','nova','grav','blackhole','harpoon']);
const ENEMY_TYPES=Object.keys(ET);

let netClient=null,netJoinedAt=0,netSelfReady=false,netHostSeen=false,netJoinChecked=false;
let netPingTimer=null,netJoinTimer=null;

function netEl(id){return document.getElementById(id);}

function netSupabaseClient(){
  if(netClient)return netClient;
  const lib=window.supabase;
  if(!lib||typeof lib.createClient!=='function')return null;
  try{
    netClient=lib.createClient(SUPABASE_URL,SUPABASE_KEY,{
      auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}
    });
  }catch(e){netClient=null;}
  return netClient;
}

function netGenCode(){
  let code='';
  for(let i=0;i<6;i++)code+=NET_ALPHABET[(Math.random()*NET_ALPHABET.length)|0];
  return code;
}

function netMyKey(){return currentPlayerKey();}

function netSelfPresence(){
  return {
    id:netMyKey(),
    name:profName(),
    skin:S.skin,
    skill:S.skill,
    loadout:Array.isArray(S.loadout)?S.loadout.slice(0,3):[],
    ready:!!NET.isHost||!!netSelfReady,
    isHost:!!NET.isHost,
    ver:NET_VER,
    ping:Math.max(0,Math.round(NET.pingMs||0)),
    joinedAt:netJoinedAt||Date.now()
  };
}

function netTrack(){
  const ch=NET.channel;
  if(!ch)return;
  if(ch.state&&ch.state!=='joined')return;
  try{
    const p=ch.track(netSelfPresence());
    if(p&&typeof p.catch==='function')p.catch(()=>{});
  }catch(e){}
}

function netReadMetas(){
  const ch=NET.channel;
  let state=null;
  try{state=ch&&ch.presenceState?ch.presenceState():null;}catch(e){state=null;}
  const metas=[];
  if(!state||typeof state!=='object')return metas;
  for(const key of Object.keys(state)){
    const arr=state[key];
    if(!Array.isArray(arr))continue;
    for(const meta of arr)if(meta&&typeof meta==='object')metas.push(meta);
  }
  return metas;
}

function netStopPing(){
  if(netPingTimer){clearInterval(netPingTimer);netPingTimer=null;}
}

function netStartPing(){
  netStopPing();
  if(NET.isHost)return;
  const tick=()=>{
    if(!NET.active||NET.isHost||!netJoinChecked)return;
    NET.send('ping_req',{t:performance.now(),from:netMyKey()});
  };
  tick();
  netPingTimer=setInterval(tick,NET_PING_EVERY);
}

function netClearJoinTimer(){
  if(netJoinTimer){clearInterval(netJoinTimer);netJoinTimer=null;}
}

function netValidateGuest(){
  if(NET.isHost||netJoinChecked)return true;
  const metas=netReadMetas();
  const myId=netMyKey();
  const hostMeta=metas.find(m=>m&&m.isHost)||null;
  if(!hostMeta)return false;
  const ids=new Set();
  for(const m of metas)if(m&&m.id)ids.add(m.id);
  ids.delete(myId);
  if(ids.size>=NET_MAX_PLAYERS){toast('Комната заполнена (макс. 4)');NET.leaveRoom();return true;}
  if(hostMeta.ver!==NET_VER){toast('Версия игры не совпадает. Обновите страницу!');NET.leaveRoom();return true;}
  netClearJoinTimer();
  netJoinChecked=true;
  netHostSeen=true;
  netJoinedAt=Date.now();
  netSelfReady=false;
  netTrack();
  netStartPing();
  NET.renderLobby();
  return true;
}

function netOnPresence(isLeave){
  if(!NET.active||!NET.channel)return;
  const metas=netReadMetas();
  const myId=netMyKey();
  const hostMeta=metas.find(m=>m&&m.isHost)||null;

  if(!NET.isHost&&!netJoinChecked){
    if(hostMeta)netValidateGuest();
    return;
  }

  if(!NET.isHost&&netJoinChecked){
    if(!hostMeta){
      if(netHostSeen){toast('Хост закрыл комнату');NET.leaveRoom();}
      return;
    }
    netHostSeen=true;
  }

  const next=new Map();
  for(const m of metas){
    const id=m&&m.id?String(m.id):'';
    if(!id||id===myId)continue;
    next.set(id,{
      id,
      name:String(m.name||'Игрок').slice(0,20),
      skin:m.skin||'survivor',
      skill:m.skill||'dash',
      loadout:Array.isArray(m.loadout)?m.loadout.slice(0,3):[],
      ready:!!m.ready,
      isHost:!!m.isHost,
      ping:Math.max(0,Math.round(Number(m.ping)||0)),
      joinedAt:Number(m.joinedAt)||0,
      ver:m.ver
    });
  }
  NET.peers=next;
  if(isLeave&&NET.remotePlayers&&NET.remotePlayers.size&&typeof hasRun!=='undefined'&&hasRun){
    for(const id of Array.from(NET.remotePlayers.keys())){
      if(next.has(id))continue;
      const rp=NET.remotePlayers.get(id);
      NET.remotePlayers.delete(id);
      toast((rp&&rp.name?rp.name:'Игрок')+' покинул бой');
    }
  }
  NET.renderLobby();
}

function netOnPingReq(p){
  if(!NET.isHost||!NET.channel)return;
  const t=p&&p.t;
  if(typeof t!=='number'||!isFinite(t))return;
  NET.send('ping_res',{t,to:p.from||''});
}

function netOnPingRes(p){
  if(!NET.active||NET.isHost)return;
  if(!p||typeof p.t!=='number'||!isFinite(p.t))return;
  if(p.to&&p.to!==netMyKey())return;
  NET.pingMs=Math.max(0,Math.round(performance.now()-p.t));
  netTrack();
  NET.renderLobby();
}

function netOnPState(p){
  if(!NET.active||!Array.isArray(p))return;
  const id=String(p[0]||'');
  if(!id||id===currentPlayerKey())return;
  let rp=NET.remotePlayers.get(id);
  if(!rp){
    const peer=NET.peers.get(id)||{};
    rp={
      id,
      name:peer.name||'Игрок',
      skin:peer.skin||'survivor',
      skill:peer.skill||'dash',
      loadout:Array.isArray(peer.loadout)?peer.loadout.slice(0,3):[],
      x:Number(p[1])||0,y:Number(p[2])||0,
      tx:Number(p[1])||0,ty:Number(p[2])||0,
      dir:(Number(p[3])||0)/100,tdir:(Number(p[3])||0)/100,
      vx:0,vy:0,step:0,
      hp:Number(p[6])||0,maxhp:Number(p[7])||100,
      curW:Number(p[8])||0,muz:0,sw:null,
      dashT:0,shieldT:0,inWater:false,onIce:false,flash:0,
      downed:false,dead:false,lastUpdate:performance.now()
    };
    NET.remotePlayers.set(id,rp);
  }
  rp.tx=Number(p[1])||0;rp.ty=Number(p[2])||0;
  rp.tdir=(Number(p[3])||0)/100;
  rp.vx=Number(p[4])||0;rp.vy=Number(p[5])||0;
  rp.hp=Number(p[6])||0;rp.maxhp=Number(p[7])||1;
  rp.curW=Number(p[8])||0;
  rp.dashT=p[9]?0.2:0;rp.shieldT=p[10]?0.55:0;
  rp.inWater=!!p[11];rp.onIce=!!p[12];
  rp.downed=!!p[13];rp.dead=!!p[14];
  rp.downT=p[15]!==undefined?(Number(p[15])||0)/10:0;
  rp.reviveProg=p[16]!==undefined?(Number(p[16])||0)/100:0;
  rp.lastUpdate=performance.now();
}

function netOnPFire(p){
  if(!NET.active||!p)return;
  const id=String(p.id||'');
  if(!id||id===currentPlayerKey())return;
  const rp=NET.remotePlayers.get(id);
  if(!rp)return;
  const w=WMAP[p.wId];
  if(!w)return;
  const dir=Number(p.dir)||0;
  rp.muz=0.05;
  const nearCamera=typeof cam!=='undefined'&&dist2(rp.x,rp.y,cam.x,cam.y)<900*900;
  if(nearCamera&&w.snd&&typeof A!=='undefined'&&A.play)A.play(w.snd);
  if(w.kind==='melee'){
    const arc=w.arc||1.2,range=w.range||70;
    rp.sw={t:0,dur:0.25,dir,arc,side:1};
    if(typeof meleeFx!=='undefined')meleeFx.push({x:rp.x,y:rp.y,dir,arc,range,t:0,dur:0.25,col:w.col,side:1});
    return;
  }
  if(!NET_BULLET_KINDS.has(w.kind))return;
  const mx=rp.x+Math.cos(dir)*20,my=rp.y+Math.sin(dir)*20;
  const b={
    x:mx,y:my,px:mx,py:my,
    vx:Math.cos(dir)*w.spd,vy:Math.sin(dir)*w.spd,
    life:w.life,dmg:w.dmg*netDmgMul(p),kind:w.kind,
    blast:w.blast||0,splash:w.splash||0,col:w.col,r:w.r,
    weapon:w.name,pierce:w.pierce||0,hit:[],dead:false,t:0,
    remote:true,ownerId:id,owner:rp
  };
  if(w.kind==='saw'){b.bounces=0;b.maxBounces=4;}
  if(w.kind==='harpoon'||w.id==='harpoon'){b.phase='fly';b.pullT=0;b.pullMax=.28;b.target=null;b.item=null;}
  if(w.kind==='acidblob'){b.poolR=36;b.poolLife=4.5;}
  if(w.kind==='ricochet')b.ric=0;
  if(w.kind==='boomerang'){b.phase='out';b.originX=mx;b.originY=my;b.hover=.55;b.tickCd=0;}
  bullets.push(b);
}

function netOnPBeam(p){
  if(!NET.active||!p)return;
  const id=String(p.id||'');
  if(!id||id===currentPlayerKey())return;
  const w=WMAP[p.wId];
  if(!w)return;
  const x=Number(p.x)||0,y=Number(p.y)||0,dir=Number(p.dir)||0;
  if(w.kind==='beam'){
    const mx=x+Math.cos(dir)*20,my=y+Math.sin(dir)*20,len=w.range;
    if(typeof beams!=='undefined')beams.push({x1:mx,y1:my,x2:mx+Math.cos(dir)*len,y2:my+Math.sin(dir)*len,life:.12,max:.12,col:w.col,w:6,kind:'rail'});
  }else if(w.kind==='microwave'){
    if(typeof meleeFx!=='undefined')meleeFx.push({x,y,dir,arc:1.1,range:w.range,t:0,dur:.18,col:w.col});
  }else return;
  if(!NET.isHost)return;
  if(typeof mode!=='undefined'&&mode!=='play')return;
  if(typeof run==='undefined'||!run)return;
  if(typeof enemies==='undefined'||!Array.isArray(enemies))return;
  const mul=(typeof p.dmgMul==='number'&&p.dmgMul>0)?p.dmgMul:((typeof st!=='undefined'&&st&&st.dmg)?st.dmg:1);
  const dmg=w.dmg*mul*.1;
  if(w.kind==='beam'){
    const mx=x+Math.cos(dir)*20,my=y+Math.sin(dir)*20,cs=Math.cos(dir),sn=Math.sin(dir),len=w.range;
    for(const e of enemies){
      if(!e||e.dead)continue;
      const t=(e.x-mx)*cs+(e.y-my)*sn;
      if(t<0||t>len)continue;
      const px=mx+cs*t,py=my+sn*t;
      if(dist2(px,py,e.x,e.y)<Math.pow(e.r+8,2)&&typeof hurtEnemy==='function')hurtEnemy(e,dmg,w.name,cs,sn,true);
    }
    if(typeof eachSolid==='function'&&typeof solidCircleHit==='function'){
      eachSolid(mx,my,len,o=>{const t=(o.x-mx)*cs+(o.y-my)*sn;if(t<0||t>len)return false;const px=mx+cs*t,py=my+sn*t;
        if(solidCircleHit(o,px,py,8)){if(o.kind==='lamp'&&typeof damageProp==='function')damageProp(o,dmg,'beam');else if((o.kind==='barrel'||o.kind==='crate')&&typeof damageBarrel==='function')damageBarrel(o,dmg);}return false;});
    }
  }else{
    for(const e of enemies){
      if(!e||e.dead||e.spawnT>0)continue;
      if(typeof inSector==='function'&&inSector(x,y,dir,w.range,1.1,e.x,e.y,e.r)&&typeof hurtEnemy==='function')hurtEnemy(e,dmg,w.name,Math.cos(dir),Math.sin(dir),true);
    }
  }
}

function netOnRaidFloor(p){
  if(!NET.active||NET.isHost||!p)return;
  if(typeof hasRun!=='undefined'&&!hasRun)return;
  if(typeof run==='undefined'||!run||typeof player==='undefined'||!player)return;
  const n=Math.floor(Number(p.floor));
  if(!isFinite(n))return;
  if(typeof clearField==='function')clearField();
  if(typeof setupRaidFloor==='function')setupRaidFloor(n);
}

function netOnRaidCs(p){
  if(!NET.active||NET.isHost||!p)return;
  if(typeof run==='undefined'||!run)return;
  if(typeof startRaidCutscene==='function')startRaidCutscene(String(p.kind||''));
}

function netOnMatchStart(p){
  if(!NET.active||NET.isHost)return;
  if(!p||typeof p.seed!=='number'||!isFinite(p.seed))return;
  if(p.ver&&p.ver!==NET_VER){toast('Версия игры не совпадает. Обновите страницу!');return;}
  if(p.gameMode==='raid'||p.gameMode==='survival')S.gameMode=p.gameMode;
  if(p.difficulty&&DIFFS[p.difficulty])S.settings.difficulty=p.difficulty;
  save();
  netStopPing();
  toast('▶ Кооп-бой начался!',2.2);
  if(typeof startCoopRun==='function')startCoopRun(p.seed);
}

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

function netOnCoopOver(){
  if(!NET.active)return;
  NET._coopOver=true;
  if(typeof hasRun!=='undefined'&&hasRun&&typeof finishRun==='function')finishRun();
}

function netOnPingMark(p){
  if(!NET.active||!p)return;
  if(typeof pings==='undefined'||!Array.isArray(pings))return;
  const x=Number(p.x)||0,y=Number(p.y)||0,name=String(p.name||'Игрок').slice(0,20);
  pings.push({x,y,name,col:'#3fd6ff',life:4.5,max:4.5});
  if(typeof A!=='undefined'&&A.play)A.play('tab');
}

function netOnCoopUpg(p){
  if(!NET.active||NET.isHost||!p)return;
  if(typeof openUpgrade==='function')openUpgrade(!!p.bw,Number(p.bonus)||0,false);
}

function netDmgMul(p){
  if(p&&typeof p.dmgMul==='number'&&p.dmgMul>0)return p.dmgMul;
  return (typeof st!=='undefined'&&st&&st.dmg)?st.dmg:1;
}

function netOnPMelee(p){
  if(!NET.active||!NET.isHost||!p)return;
  const id=String(p.id||'');
  if(!id||id===currentPlayerKey())return;
  const rp=NET.remotePlayers.get(id);
  if(!rp)return;
  const w=WMAP[p.wId];
  if(!w)return;
  const dir=Number(p.dir)||0;
  rp.muz=0.05;
  rp.sw={t:0,dur:0.25,dir,arc:w.arc||1.2,side:1};
  if(typeof meleeFx!=='undefined')meleeFx.push({x:rp.x,y:rp.y,dir,arc:w.arc||1.2,range:w.range||70,t:0,dur:0.25,col:w.col,side:1,saber:w.id==='lightsaber'});
  if(typeof mode!=='undefined'&&mode!=='play')return;
  if(typeof run==='undefined'||!run)return;
  if(typeof executeMeleeHit==='function')executeMeleeHit(rp,dir,w,netDmgMul(p),Number(p.crit)||0,!!p.saberSuper);
  NET.send('p_fire',{id,x:Math.round(rp.x),y:Math.round(rp.y),dir:+(dir.toFixed(3)),wId:p.wId});
}

function netOnPNade(p){
  if(!NET.active||!p)return;
  const id=String(p.id||'');
  if(!id||id===currentPlayerKey())return;
  const w=WMAP[p.wId];
  if(!w||typeof grens==='undefined')return;
  const x=Number(p.x)||0,y=Number(p.y)||0,dir=Number(p.dir)||0;
  const nt=w.nadeType||'frag';
  const dmg=NET.isHost?w.dmg*netDmgMul(p):0;
  grens.push({x,y,vx:Number(p.vx)||Math.cos(dir)*w.spd,vy:Number(p.vy)||Math.sin(dir)*w.spd,z:8,vz:Number(p.vz)||250,fuse:w.fuse,rot:0,weapon:w.name,dmg,blast:w.blast,nadeType:nt,mine:nt==='mine',armed:false,visual:!NET.isHost,ownerId:id});
}

function netOnPSpecial(p){
  if(!NET.active||!p)return;
  const id=String(p.id||'');
  if(!id||id===currentPlayerKey())return;
  const w=WMAP[p.wId];
  if(!w)return;
  const x=Number(p.x)||0,y=Number(p.y)||0,dir=Number(p.dir)||0;
  if(NET.isHost){
    if(typeof mode!=='undefined'&&mode!=='play')return;
    if(typeof run==='undefined'||!run)return;
    const dmg=w.dmg*netDmgMul(p);
    if(w.kind==='rail'&&typeof fireRail==='function')fireRail(x,y,dir,w,dmg);
    else if(w.kind==='tesla'&&typeof fireTesla==='function')fireTesla(x,y,w,dmg);
  }else if(typeof fxSpecialShot==='function')fxSpecialShot(w.id,w.kind,x,y,dir,w);
}

function netOnPAirstrike(p){
  if(!NET.active||!p)return;
  const id=String(p.id||'');
  if(!id||id===currentPlayerKey())return;
  const w=WMAP[p.wId];
  if(!w)return;
  const x=Number(p.x)||0,y=Number(p.y)||0,dir=Number(p.dir)||0;
  if(NET.isHost){
    if(typeof mode!=='undefined'&&mode!=='play')return;
    if(typeof run==='undefined'||!run)return;
    const dmg=w.dmg*netDmgMul(p);
    if(w.kind==='nuke'&&typeof dropNuke==='function')dropNuke(w,dmg,x,y,dir);
    else if(w.kind==='orbital'&&typeof dropOrbital==='function')dropOrbital(w,dmg,x,y,dir);
  }else if(typeof fxAirstrikeMarker==='function')fxAirstrikeMarker(w,x,y,dir);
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
    list:arr.map(s=>[s.id,s.type,Math.round(s.x),Math.round(s.y),s.rot,Math.round(s.hp),Math.round(s.maxhp),+(s.dir||0).toFixed(2),s.oreQueue||0,+(s.smeltT||0).toFixed(1)])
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
    oreQueue:Number(rec.oreQueue)||0,smeltT:Number(rec.smeltT)||0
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
  if(typeof hostEnqueueSmelt==='function')hostEnqueueSmelt(p.structId,Number(p.count)||0);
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
      let s=byId.get(id);
      if(!s){
        const def=typeof STRUCT_BY_ID!=='undefined'?STRUCT_BY_ID[type]:null;
        if(!def)continue;
        s={
          id,type,x,y,w:def.w,h:def.h,rot,
          hp,maxhp,flash:0.08,cd:0,dir,smelting:0,oreQueue,smeltT
        };
        structures.push(s);
        structsChanged=true;
      }else{
        const prevHp=s.hp;
        s.x=x;s.y=y;
        s.hp=hp;s.maxhp=maxhp;s.dir=dir;s.oreQueue=oreQueue;s.smeltT=smeltT;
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

function netAttach(code){
  const sb=netSupabaseClient();
  if(!sb)return false;
  let ch;
  try{
    ch=sb.channel('dl_room_'+code,{config:{broadcast:{self:false},presence:{key:netMyKey()}}});
  }catch(e){return false;}
  NET.channel=ch;
  ch.on('presence',{event:'sync'},()=>netOnPresence(false));
  ch.on('presence',{event:'join'},()=>netOnPresence(false));
  ch.on('presence',{event:'leave'},()=>netOnPresence(true));
  ch.on('broadcast',{event:'ping_req'},({payload})=>netOnPingReq(payload));
  ch.on('broadcast',{event:'ping_res'},({payload})=>netOnPingRes(payload));
  ch.on('broadcast',{event:'p_state'},({payload})=>netOnPState(payload));
  ch.on('broadcast',{event:'p_fire'},({payload})=>netOnPFire(payload));
  ch.on('broadcast',{event:'p_beam'},({payload})=>netOnPBeam(payload));
  ch.on('broadcast',{event:'p_melee'},({payload})=>netOnPMelee(payload));
  ch.on('broadcast',{event:'p_nade'},({payload})=>netOnPNade(payload));
  ch.on('broadcast',{event:'p_special_shot'},({payload})=>netOnPSpecial(payload));
  ch.on('broadcast',{event:'p_airstrike'},({payload})=>netOnPAirstrike(payload));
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
  ch.on('broadcast',{event:'raid_floor'},({payload})=>netOnRaidFloor(payload));
  ch.on('broadcast',{event:'raid_cs'},({payload})=>netOnRaidCs(payload));
  ch.on('broadcast',{event:'p_hurt'},({payload})=>netOnPHurt(payload));
  ch.on('broadcast',{event:'p_down'},({payload})=>netOnPDown(payload));
  ch.on('broadcast',{event:'coop_over'},()=>netOnCoopOver());
  ch.on('broadcast',{event:'ping_mark'},({payload})=>netOnPingMark(payload));
  ch.on('broadcast',{event:'coop_upg'},({payload})=>netOnCoopUpg(payload));
  ch.on('broadcast',{event:'match_start'},({payload})=>netOnMatchStart(payload));
  try{
    ch.subscribe((status)=>{
      if(status==='SUBSCRIBED'){
        if(NET.isHost){
          netJoinedAt=netJoinedAt||Date.now();
          netSelfReady=true;
          netTrack();
          NET.renderLobby();
        }
      }else if(status==='CHANNEL_ERROR'||status==='TIMED_OUT'){
        if(NET.active){
          toast('Не удалось подключиться к комнате');
          NET.leaveRoom();
        }
      }
    });
  }catch(e){return false;}
  return true;
}

function netPlayerEntries(){
  const self={
    id:netMyKey(),
    name:profName(),
    skin:S.skin,
    skill:S.skill,
    loadout:Array.isArray(S.loadout)?S.loadout.slice(0,3):[],
    ready:NET.isHost?true:!!netSelfReady,
    isHost:!!NET.isHost,
    ping:netSelfReady?Math.round(NET.pingMs||0):0,
    joinedAt:netJoinedAt||0,
    self:true
  };
  const others=Array.from(NET.peers.values()).sort((a,b)=>{
    if(!!b.isHost!==!!a.isHost)return b.isHost?1:-1;
    return (a.joinedAt||0)-(b.joinedAt||0);
  });
  return [self].concat(others).slice(0,NET_MAX_PLAYERS);
}

const NET={
  active:false,
  roomCode:'',
  isHost:false,
  channel:null,
  peers:new Map(),
  remotePlayers:new Map(),
  pingMs:0,
  _stateAcc:0,
  _eSnapAcc:0,
  _bSnapAcc:0,
  _nextNetId:1,
  _coopOver:false,

  initRemotePlayers(){
    NET.remotePlayers=new Map();
    NET._stateAcc=0;
    NET._eSnapAcc=0;
    NET._bSnapAcc=0;
    NET._nextNetId=1;
    NET._coopOver=false;
    if(!NET.active)return;
    const my=currentPlayerKey();
    const baseY=(typeof S!=='undefined'&&S.gameMode==='raid')?430:0;
    const peers=Array.from(NET.peers.values()).filter(p=>p&&p.id&&p.id!==my);
    const n=Math.max(1,peers.length+1);
    peers.forEach((p,i)=>{
      const a=-Math.PI/2+((i+1)/n)*TAU;
      const rad=80;
      const x=Math.cos(a)*rad,y=baseY+Math.sin(a)*rad;
      NET.remotePlayers.set(p.id,{
        id:p.id,
        name:p.name||'Игрок',
        skin:p.skin||'survivor',
        skill:p.skill||'dash',
        loadout:Array.isArray(p.loadout)?p.loadout.slice(0,3):[],
        x,y,tx:x,ty:y,dir:0,tdir:0,vx:0,vy:0,step:0,
        hp:100,maxhp:100,curW:0,muz:0,sw:null,
        dashT:0,shieldT:0,inWater:false,onIce:false,flash:0,
        downed:false,dead:false,lastUpdate:performance.now()
      });
    });
  },

  tick(dt){
    if(!NET.active)return;
    if(typeof hasRun==='undefined'||!hasRun||typeof player==='undefined'||!player)return;
    NET._stateAcc+=dt;
    if(NET._stateAcc>=0.05){
      NET._stateAcc=Math.min(NET._stateAcc-0.05,0.05);
      NET.send('p_state',[
        currentPlayerKey(),
        Math.round(player.x),Math.round(player.y),
        Math.round(player.dir*100),
        Math.round(player.vx),Math.round(player.vy),
        Math.round(player.hp),Math.round(player.maxhp),
        curW,
        player.dashT>0?1:0,
        player.shieldT>0?1:0,
        player.inWater?1:0,
        player.onIce?1:0,
        player.downed?1:0,
        (player.dead||mode==='dying'||mode==='over')?1:0,
        Math.round((player.downT||0)*10),
        Math.round((player.reviveProg||0)*100)
      ]);
    }
    if(NET.isHost){
      NET._eSnapAcc+=dt;
      if(NET._eSnapAcc>=0.066){NET._eSnapAcc=0;NET.sendEnemySnapshot();}
      if(typeof isBaseRun==='function'&&isBaseRun()){
        NET._bSnapAcc+=dt;
        if(NET._bSnapAcc>=0.25){NET._bSnapAcc=0;const bp=netBaseSyncPayload();if(bp)NET.send('b_sync',bp);}
      }else{
        NET._bSnapAcc=0;
      }
    }
  },

  sendEnemySnapshot(){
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
  },

  interpolate(dt){
    if(!NET.active)return;
    if(NET.remotePlayers.size){
      const k=clamp(dt*16,0,1);
      for(const rp of NET.remotePlayers.values()){
        rp.x=lerp(rp.x,rp.tx,k);
        rp.y=lerp(rp.y,rp.ty,k);
        const dd=Math.atan2(Math.sin(rp.tdir-rp.dir),Math.cos(rp.tdir-rp.dir));
        rp.dir+=dd*k;
        if(Math.hypot(rp.vx,rp.vy)>20)rp.step+=dt*10;
        rp.muz=Math.max(0,rp.muz-dt);
        rp.flash=Math.max(0,rp.flash-dt);
        rp.inv=Math.max(0,(rp.inv||0)-dt);
        if(rp.sw){rp.sw.t+=dt;if(rp.sw.t>=rp.sw.dur)rp.sw=null;}
      }
    }
    if(!NET.isHost&&typeof enemies!=='undefined'&&Array.isArray(enemies)){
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
    }
  },

  createRoom(){
    if(NET.active)NET.leaveRoom();
    if(!netSupabaseClient()){
      toast('Кооператив недоступен: нет соединения');
      return false;
    }
    NET.active=true;
    NET.isHost=true;
    NET.roomCode=netGenCode();
    NET.peers=new Map();
    NET.remotePlayers=new Map();
    NET.pingMs=0;
    NET._stateAcc=0;
    NET._eSnapAcc=0;
    NET._bSnapAcc=0;
    NET._nextNetId=1;
    NET._coopOver=false;
    netJoinedAt=Date.now();
    netSelfReady=true;
    netJoinChecked=true;
    netHostSeen=true;
    netClearJoinTimer();
    if(!netAttach(NET.roomCode)){
      NET.leaveRoom();
      toast('Не удалось создать комнату');
      return false;
    }
    NET.renderLobby();
    return true;
  },

  joinRoom(code){
    const normalized=String(code||'').trim().toUpperCase();
    if(!normalized){toast('Введите код комнаты');return false;}
    if(!/^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{6}$/.test(normalized)){
      toast('Неверный код комнаты');
      return false;
    }
    if(NET.active)NET.leaveRoom();
    if(!netSupabaseClient()){
      toast('Кооператив недоступен: нет соединения');
      return false;
    }
    NET.active=true;
    NET.isHost=false;
    NET.roomCode=normalized;
    NET.peers=new Map();
    NET.remotePlayers=new Map();
    NET.pingMs=0;
    NET._stateAcc=0;
    NET._eSnapAcc=0;
    NET._bSnapAcc=0;
    NET._nextNetId=1;
    NET._coopOver=false;
    netJoinChecked=false;
    netHostSeen=false;
    netSelfReady=false;
    netJoinedAt=0;
    netClearJoinTimer();
    if(!netAttach(normalized)){
      NET.leaveRoom();
      toast('Не удалось подключиться к комнате');
      return false;
    }
    let netJoinPolls=0;
    netJoinTimer=setInterval(()=>{
      if(!NET.active||NET.isHost||netJoinChecked){netClearJoinTimer();return;}
      if(netValidateGuest()){netClearJoinTimer();return;}
      netJoinPolls++;
      if(netJoinPolls>=8){
        netClearJoinTimer();
        toast('Комната не найдена');
        NET.leaveRoom();
      }
    },400);
    NET.renderLobby();
    return true;
  },

  leaveRoom(){
    netStopPing();
    netClearJoinTimer();
    const ch=NET.channel;
    NET.channel=null;
    if(ch){
      try{if(typeof ch.untrack==='function')ch.untrack();}catch(e){}
      try{ch.unsubscribe();}catch(e){}
    }
    NET.active=false;
    NET.roomCode='';
    NET.isHost=false;
    NET.peers=new Map();
    NET.remotePlayers=new Map();
    NET.pingMs=0;
    NET._stateAcc=0;
    NET._eSnapAcc=0;
    NET._bSnapAcc=0;
    NET._nextNetId=1;
    NET._coopOver=false;
    netJoinChecked=false;
    netHostSeen=false;
    netSelfReady=false;
    netJoinedAt=0;
    NET.renderLobby();
  },

  toggleReady(){
    if(!NET.active||NET.isHost||!netJoinChecked)return false;
    netSelfReady=!netSelfReady;
    netTrack();
    NET.renderLobby();
    return netSelfReady;
  },

  updateMyLobbyState(){
    if(!NET.active||!NET.channel)return;
    if(!NET.isHost&&!netJoinChecked)return;
    netTrack();
  },

  send(event,payload){
    const ch=NET.channel;
    if(!NET.active||!ch)return false;
    if(ch.state&&ch.state!=='joined')return false;
    try{
      ch.send({type:'broadcast',event,payload:payload||{}});
      return true;
    }catch(e){return false;}
  },

  startCoopMatch(){
    if(!NET.active||!NET.isHost){
      toast('Начать матч может только хост');
      return false;
    }
    const peers=Array.from(NET.peers.values());
    if(!peers.length){toast('Пригласите хотя бы одного игрока');return false;}
    if(!peers.every(p=>p.ready)){toast('Не все игроки готовы');return false;}
    const ch=NET.channel;
    if(!ch||(ch.state&&ch.state!=='joined')){toast('Комната ещё подключается…');return false;}
    const matchSeed=randi(0,1e9);
    if(!NET.send('match_start',{
      seed:matchSeed,
      gameMode:S.gameMode,
      difficulty:S.settings.difficulty,
      ver:NET_VER
    })){toast('Не удалось запустить матч');return false;}
    netStopPing();
    toast('▶ Кооп-бой начался!',2.2);
    if(typeof startCoopRun==='function')startCoopRun(matchSeed);
    return true;
  },

  renderLobby(){
    const setup=netEl('coopSetup'),lobby=netEl('coopLobby');
    if(!setup||!lobby)return;
    const active=!!NET.active;
    setup.style.display=active?'none':'';
    lobby.style.display=active?'':'none';
    const codeEl=netEl('coopRoomCode');
    if(codeEl)codeEl.textContent=NET.roomCode||'------';

    const slotsEl=netEl('coopSlots');
    if(slotsEl&&active){
      const entries=netPlayerEntries();
      let html='';
      for(let i=0;i<NET_MAX_PLAYERS;i++){
        const p=entries[i];
        if(!p){
          html+='<div class="coop-slot empty"><span>Свободный слот '+(i+1)+'</span></div>';
          continue;
        }
        const skill=(typeof SKILL_MAP!=='undefined'&&SKILL_MAP[p.skill])?SKILL_MAP[p.skill].icon:'';
        const ping=p.self||p.isHost?Math.round(NET.pingMs||0):Math.round(p.ping||0);
        const pingTxt=ping>0?ping+' мс':'—';
        html+='<div class="coop-slot'+(p.self?' self':'')+(p.ready?' ready':'')+'">'
          +'<canvas class="coop-av" width="40" height="40" data-skin="'+esc(p.skin||'survivor')+'"></canvas>'
          +'<div class="coop-info"><div class="coop-name">'+esc(p.name||'Игрок')
          +(p.isHost?' <span class="coop-crown">👑</span>':'')
          +(p.self?' <span class="coop-you">вы</span>':'')+'</div>'
          +'<div class="coop-meta"><span class="coop-skill">'+esc(skill)+'</span>'
          +(p.ready?'<span class="coop-ready">✅ Готов</span>':'<span class="coop-wait">⏳ Не готов</span>')
          +'<span class="coop-ping">📶 '+esc(pingTxt)+'</span></div></div>'
          +'</div>';
      }
      slotsEl.innerHTML=html;
      for(const cv of slotsEl.querySelectorAll('canvas[data-skin]')){
        const sk=(typeof SMAP!=='undefined'&&SMAP[cv.dataset.skin])||(typeof SKINS!=='undefined'?SKINS[0]:null);
        if(sk&&typeof skinAvatar==='function'){try{skinAvatar(cv,sk);}catch(e){}}
      }
    }

    const readyBtn=netEl('btnToggleReady'),startBtn=netEl('btnStartCoop'),leaveBtn=netEl('btnLeaveRoom');
    if(readyBtn){
      readyBtn.style.display=active&&!NET.isHost?'':'none';
      readyBtn.textContent=netSelfReady?'⏳ Не готов':'✅ Готов';
    }
    if(startBtn){
      const allReady=active&&NET.isHost&&NET.peers.size>0&&Array.from(NET.peers.values()).every(p=>p.ready);
      startBtn.style.display=active&&NET.isHost?'':'none';
      startBtn.disabled=!allReady;
    }
    if(leaveBtn)leaveBtn.style.display=active?'':'none';
  }
};

window.NET=NET;

window.addEventListener('beforeunload',()=>{
  try{if(NET.active)NET.leaveRoom();}catch(e){}
});
