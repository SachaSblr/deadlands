"use strict";

const NET_VER='2.3.0';
const NET_ALPHABET='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const NET_MAX_PLAYERS=4;
const NET_PING_EVERY=4000;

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

function netOnPresence(){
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

function netAttach(code){
  const sb=netSupabaseClient();
  if(!sb)return false;
  let ch;
  try{
    ch=sb.channel('dl_room_'+code,{config:{broadcast:{self:false},presence:{key:netMyKey()}}});
  }catch(e){return false;}
  NET.channel=ch;
  ch.on('presence',{event:'sync'},()=>netOnPresence());
  ch.on('presence',{event:'join'},()=>netOnPresence());
  ch.on('presence',{event:'leave'},()=>netOnPresence());
  ch.on('broadcast',{event:'ping_req'},({payload})=>netOnPingReq(payload));
  ch.on('broadcast',{event:'ping_res'},({payload})=>netOnPingRes(payload));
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
  pingMs:0,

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
    NET.pingMs=0;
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
    NET.pingMs=0;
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
    NET.pingMs=0;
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
