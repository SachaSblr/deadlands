"use strict";
function lbDiff(d){return DIFFS[d]?d:'normal';}
function lbDate(v){if(!v)return '';const d=new Date(v);return isNaN(d.getTime())?String(v).slice(0,10):d.toLocaleDateString('ru-RU');}
function flagHTML(cc){cc=String(cc||'').toUpperCase();if(!/^[A-Z]{2}$/.test(cc))return '';
const names={RU:'Россия',BY:'Беларусь',KZ:'Казахстан',UA:'Украина',UZ:'Узбекистан',KG:'Кыргызстан',AM:'Армения',AZ:'Азербайджан',GE:'Грузия',PL:'Польша',DE:'Германия',LT:'Литва',LV:'Латвия',EE:'Эстония',US:'США',GB:'Великобритания',FR:'Франция',TR:'Турция',CN:'Китай',JP:'Япония',KR:'Южная Корея',BR:'Бразилия'};
const R=(x,y,w,h,f)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+f+'"/>';
const C=(x,y,r,f)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'"/>';
const L=(x1,y1,x2,y2,s,w)=>'<path d="M'+x1+' '+y1+'L'+x2+' '+y2+'" stroke="'+s+'" stroke-width="'+w+'" stroke-linecap="round"/>';
const H=(...cs)=>cs.map((c,i)=>R(0,i*13/cs.length,18,13/cs.length+.08,c)).join('');
const V=(...cs)=>cs.map((c,i)=>R(i*18/cs.length,0,18/cs.length+.08,13,c)).join('');
const star=(cx,cy,r,f)=>{let d='';for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.46:r;d+=(i?'L':'M')+(cx+Math.cos(a)*q).toFixed(1)+' '+(cy+Math.sin(a)*q).toFixed(1);}return '<path d="'+d+'Z" fill="'+f+'"/>';};
const crescent=(x,y,r,fg,bg)=>C(x,y,r,fg)+C(x+r*.42,y-r*.18,r*.86,bg);
let p='';
if(cc==='RU')p=H('#ffffff','#0039a6','#d52b1e');
else if(cc==='BY')p=H('#e62338','#e62338','#0f9b52')+R(0,0,3.6,13,'#ffffff')+R(4.2,0,1.5,13,'#d9a441');
else if(cc==='KZ')p=R(0,0,18,13,'#00a3e3')+star(9,5.2,3.2,'#f9c92b')+R(0,9.2,18,.75,'#f9c92b')+R(0,10.6,18,.45,'#f9c92b');
else if(cc==='UA')p=H('#0057b7','#ffd700');
else if(cc==='UZ')p=H('#0099b5','#ffffff','#1eb53a')+crescent(3.5,4.3,1.7,'#ffffff','#0099b5')+star(5.8,2.4,.55,'#ffffff')+star(7.2,3.8,.45,'#ffffff')+star(6.3,5.2,.4,'#ffffff');
else if(cc==='KG')p=R(0,0,18,13,'#e42b30')+star(9,6.5,3.9,'#ffdd00')+C(9,6.5,1.1,'#e42b30');
else if(cc==='AM')p=H('#d90012','#0033a0','#f2a800');
else if(cc==='AZ')p=H('#00aae4','#e30a17','#009a49')+crescent(5,6.5,2.4,'#ffffff','#e30a17')+star(7.7,6.5,1.2,'#ffffff');
else if(cc==='GE')p=R(0,0,18,13,'#ffffff')+R(6.8,0,4.4,13,'#e00')+R(0,4.5,18,4,'#e00')+R(3,1.8,1,3,'#e00')+R(2,2.8,3,1,'#e00')+R(14,1.8,1,3,'#e00')+R(13,2.8,3,1,'#e00')+R(3,9.2,1,3,'#e00')+R(2,10.2,3,1,'#e00')+R(14,9.2,1,3,'#e00')+R(13,10.2,3,1,'#e00');
else if(cc==='PL')p=H('#ffffff','#d52b1e');
else if(cc==='DE')p=H('#111111','#dd0000','#ffce00');
else if(cc==='LT')p=H('#ffd200','#009b3e','#c8102e');
else if(cc==='LV')p=H('#9e3039','#ffffff','#9e3039');
else if(cc==='EE')p=H('#4891d9','#111111','#ffffff');
else if(cc==='US'){for(let i=0;i<13;i++)p+=R(0,i,18,1.02,i%2?'#ffffff':'#b22234');p+=R(0,0,7.7,7,'#3c3b6e');for(let r=0;r<4;r++)for(let q=0;q<5;q++)p+=C(1.1+q*1.5,1+r*1.6,.3,'#ffffff');}
else if(cc==='GB')p=R(0,0,18,13,'#012169')+L(0,0,18,13,'#ffffff',3.4)+L(18,0,0,13,'#ffffff',3.4)+L(0,0,18,13,'#c8102e',1.6)+L(18,0,0,13,'#c8102e',1.6)+R(7,0,4,13,'#ffffff')+R(0,4.5,18,4,'#ffffff')+R(8,0,2,13,'#c8102e')+R(0,5.5,18,2,'#c8102e');
else if(cc==='FR')p=V('#002395','#ffffff','#ed2939');
else if(cc==='TR')p=R(0,0,18,13,'#e30a17')+crescent(5,6.5,2.8,'#ffffff','#e30a17')+star(10.5,6.5,2,'#ffffff');
else if(cc==='CN'){p=R(0,0,18,13,'#de2910')+star(4,4.3,2.7,'#ffde00')+star(8.8,2,.85,'#ffde00')+star(10.7,4,.85,'#ffde00')+star(10.7,6.5,.85,'#ffde00')+star(8.8,8.4,.85,'#ffde00');}
else if(cc==='JP')p=R(0,0,18,13,'#ffffff')+C(9,6.5,3.6,'#bc002d');
else if(cc==='KR'){p=R(0,0,18,13,'#ffffff')+C(9,6.5,3.2,'#cd2e3a')+'<path d="M9 3.3A3.2 3.2 0 0 0 9 9.7A2.6 2.6 0 0 1 9 3.3Z" fill="#0047a0"/>'+L(1.6,2,4.4,2,'#111',.9)+L(1.6,3.6,4.4,3.6,'#111',.9)+R(2.6,1.1,.8,3.6,'#111')+L(13.6,10.6,16.4,10.6,'#111',.9)+L(13.6,9,16.4,9,'#111',.9)+R(14.6,8.7,.8,3.6,'#111');}
else if(cc==='BR')p=R(0,0,18,13,'#009c3b')+'<path d="M9 1.2L16.6 6.5L9 11.8L1.4 6.5Z" fill="#ffdf00"/>'+C(9,6.5,2.4,'#002776')+L(6.9,5.8,11.1,5.8,'#ffffff',.7);
return '<span class="lb-flag" title="'+esc(names[cc]||cc)+'">'+(p?'<svg viewBox="0 0 18 13" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">'+p+'</svg>':'<b>'+cc+'</b>')+'</span>';}
function lbAvatar(id,online){return '<div class="lb-ava"><canvas class="lb-cv" width="34" height="34" data-s="'+esc(id||'survivor')+'"></canvas>'+(online?'<span class="on-dot" title="В сети"></span>':'')+'</div>';}
function paintLbAvatars(){for(const c of $safe('lbList').querySelectorAll('canvas.lb-cv'))skinAvatar(c,SMAP[c.dataset.s]||SKINS[0]);}
let lastLbRows=[],lbTapStart=null,lbCountry='',friendRows=[],selectedFriend=null,friendReqId=0,lbAbortCtl=null;
function friendId(f){return String((f&&(f.friend_id||f.id||f.player_id||f.friend_player_id||f.key))||'');}
function friendName(f){return String((f&&(f.name||f.player_name||f.friend_name||f.display_name))||'Игрок');}
function friendSkin(f){return String((f&&(f.skin||f.player_skin))||'survivor');}
function friendCountry(f){return String((f&&(f.country||f.country_code||f.p_country))||'');}
function friendOnline(f){return !!f&&!!(f.is_online||f.online||f.status==='online');}
function friendStats(f){
  let st=(f&&(f.stats||f.p_stats||f.player_stats))||{};
  if(typeof st==='string'){try{st=JSON.parse(st);}catch(e){st={};}}
  if(!st||typeof st!=='object')return {};
  if(!st.byWeapon&&st.by_weapon)st.byWeapon=st.by_weapon;
  if(!st.byEnemy&&st.by_enemy)st.byEnemy=st.by_enemy;
  if(!st.bestScore&&st.best_score)st.bestScore=st.best_score;
  if(!st.bestWave&&st.best_wave)st.bestWave=st.best_wave;
  if(!st.maxCombo&&st.max_combo)st.maxCombo=st.max_combo;
  return st;
}
function friendNum(f,keys){
  const st=friendStats(f);
  for(const k of keys){const v=k&&f?f[k]:undefined;if(v!==undefined&&v!==null)return Number(v)||0;
    const sv=st[k];if(sv!==undefined&&sv!==null)return Number(sv)||0;}
  return 0;
}
function paintFriendAvatars(){for(const c of $safe('friendsList').querySelectorAll('canvas.lb-cv'))skinAvatar(c,SMAP[c.dataset.s]||SKINS[0]);}
function renderMyFriendCode(){const code=(S.friendCodes&&S.friendCodes[S.pid])||'';$safe('myFriendCode').textContent=code||(isRatingBlocked()?'—':'DL-————');}
function friendRowHTML(f,i){
  const on=friendOnline(f),lvl=friendNum(f,['lvl','level'])||1,best=friendNum(f,['best_score','bestScore','score']),wave=friendNum(f,['best_wave','bestWave','wave']);
  return '<div class="friend-row" data-idx="'+i+'">'+lbAvatar(friendSkin(f),on)+flagHTML(friendCountry(f))+
    '<span class="fr-name">'+esc(friendName(f))+'<span class="fr-meta">ур. '+lvl+' · рекорд '+best+' · в.'+wave+'</span></span>'+
    '<span class="friend-status '+(on?'on':'off')+'">'+(on?'🟢 В сети':'⚪ Не в сети')+'</span>'+
    '<button class="btn sm" data-fact="compare">⚔ Сравнить</button><button class="btn sm fr-del" data-fact="remove" title="Удалить друга">×</button></div>';
}
async function renderFriends(){
  renderMyFriendCode();
  if(isRatingBlocked()){$safe('friendsList').innerHTML='<div class="empty">🛠 Режим администратора — друзья недоступны</div>';return;}
  const req=++friendReqId;
  $safe('friendsList').innerHTML='<div class="empty">Загрузка списка друзей…</div>';
  const data=await fetchFriends();
  if(req!==friendReqId)return;
  if(!Array.isArray(data)){$safe('friendsList').innerHTML='<div class="empty">⚠ Не удалось загрузить друзей</div>';return;}
  friendRows=data;
  if(!data.length){$safe('friendsList').innerHTML='<div class="empty">Друзей пока нет. Отправь кому-нибудь свой код или ссылку.</div>';
    if(selectedFriend){selectedFriend=null;$safe('friendCompareBox').style.display='none';}return;}
  $safe('friendsList').innerHTML=data.map(friendRowHTML).join('');
  paintFriendAvatars();
  if(selectedFriend){const still=friendRows.find(f=>friendId(f)===friendId(selectedFriend));
    if(still){selectedFriend=still;renderFriendCompare();}else{selectedFriend=null;$safe('friendCompareBox').style.display='none';}}
}
function cmpBars(el,myData,frData){
  const keys=new Set(Object.keys(myData||{}).concat(Object.keys(frData||{})));
  const rows=Array.from(keys).map(k=>[k,Number((myData||{})[k])||0,Number((frData||{})[k])||0]).filter(x=>x[1]>0||x[2]>0)
    .sort((x,y)=>Math.max(y[1],y[2])-Math.max(x[1],x[2]));
  if(!rows.length){el.innerHTML='<div class="empty" style="padding:8px 0">Пока пусто</div>';return;}
  const max=Math.max(1,rows.reduce((m,x)=>Math.max(m,x[1],x[2]),0));
  el.innerHTML=rows.map(x=>'<div class="cmpbar"><span class="bl">'+esc(x[0])+'</span><span class="bt">'+
    '<span class="cf-my" style="width:'+(x[1]/max*100).toFixed(1)+'%"></span>'+
    '<span class="cf-fr" style="width:'+(x[2]/max*100).toFixed(1)+'%"></span></span>'+
    '<span class="bv"><span class="vmy">'+x[1]+'</span><span class="vfr">'+x[2]+'</span></span></div>').join('');
}
function renderFriendCompare(){
  if(!selectedFriend)return;
  const a=S.account,fs=friendStats(selectedFriend),name=friendName(selectedFriend);
  const acc=m=>(m.shots||0)>0?Math.min(100,(m.hits||0)/m.shots*100).toFixed(1)+'%':'—';
  const myAcc=acc(a),frAcc=acc({shots:friendNum(selectedFriend,['shots']),hits:friendNum(selectedFriend,['hits'])});
  $safe('cmpTitle').textContent='Ты vs '+name;
  $safe('cmpLegend').innerHTML='<span class="me"><i></i>Ты · '+esc(profName())+'</span><span class="fr"><i></i>'+esc(name)+'</span>';
  const cell=(label,mv,fv)=>'<div class="cmp-cell"><div class="l">'+label+'</div><div class="v"><span class="vmy">'+esc(mv)+'</span><span class="vfr">'+esc(fv)+'</span></div></div>';
  const cells=[
    ['Рекорд',a.bestScore||0,friendNum(selectedFriend,['best_score','bestScore','score'])],
    ['Лучшая волна',a.bestWave||0,friendNum(selectedFriend,['best_wave','bestWave','wave'])],
    ['Убийств',a.kills||0,friendNum(selectedFriend,['kills'])],
    ['Боссов',a.bosses||0,friendNum(selectedFriend,['bosses'])],
    ['Точность',myAcc,frAcc],
    ['Макс. серия',a.maxCombo||0,friendNum(selectedFriend,['max_combo','maxCombo'])],
    ['Время в игре',fmtTime(a.totalTime||0),fmtTime(friendNum(selectedFriend,['total_time','totalTime']))]
  ];
  $safe('cmpGrid').innerHTML=cells.map(x=>cell(x[0],x[1],x[2])).join('');
  cmpBars($safe('cmpWeaponBars'),a.byWeapon||{},fs.byWeapon||{});
  cmpBars($safe('cmpEnemyBars'),a.byEnemy||{},fs.byEnemy||{});
  $safe('friendCompareBox').style.display='block';
}
async function addFriendFlow(code){
  code=String(code||'').trim().toUpperCase();
  if(!code){toast('Введите код друга');A.play('dry');return false;}
  if(!/^DL-[A-Z0-9]{6}$/.test(code)){toast('Код друга: DL-XXXXXX');A.play('dry');return false;}
  const res=await addFriendByCode(code);
  if(!res){toast('Не удалось добавить друга',2.4);A.play('dry');return false;}
  toast('🤝 Друг добавлен: '+res.name,3);A.play('up');
  await renderFriends();
  return true;
}
async function handleFriendInvite(){
  let code='';
  try{code=new URLSearchParams(location.search).get('friend')||'';}catch(e){}
  if(!code)return;
  // SEC: deep-link не должен молча добавлять друга — только после явного подтверждения (default deny)
  if(/^DL-[A-Z0-9]{6}$/i.test(String(code).trim())&&window.confirm('Добавить друга по приглашению '+code+'?'))await addFriendFlow(code);
  try{const u=new URL(location.href);u.searchParams.delete('friend');history.replaceState(null,'',u.pathname+u.search+u.hash);}
  catch(e){try{history.replaceState(null,'',location.pathname+location.hash);}catch(_){}}
}
const LB_COUNTRIES=[['BY','Беларусь'],['RU','Россия'],['KZ','Казахстан'],['UA','Украина'],['UZ','Узбекистан'],['KG','Кыргызстан'],['AM','Армения'],['AZ','Азербайджан'],['GE','Грузия'],['PL','Польша'],['DE','Германия'],['LT','Литва'],['LV','Латвия'],['EE','Эстония'],['US','США'],['GB','Великобритания'],['FR','Франция'],['TR','Турция'],['CN','Китай'],['JP','Япония'],['KR','Южная Корея'],['BR','Бразилия']];
function countryName(code){const row=LB_COUNTRIES.find(x=>x[0]===String(code||'').toUpperCase());return row?row[1]:String(code||'—');}
function countryFlag(code){const cc=String(code||'').toUpperCase();return /^[A-Z]{2}$/.test(cc)?String.fromCodePoint(...[...cc].map(c=>127397+c.charCodeAt(0))):'🏳️';}
function syncCountrySelect(){const sel=$safe('countrySelect');if(!sel)return;
if(!lbCountry)lbCountry=getCountryCode()||'BY';
if(!LB_COUNTRIES.some(x=>x[0]===lbCountry))lbCountry='BY';
sel.innerHTML=LB_COUNTRIES.map(x=>'<option value="'+x[0]+'">'+x[0]+' — '+x[1]+'</option>').join('');sel.value=lbCountry;}
function closeLbDetail(){$safe('lbDetailModal').classList.remove('show');lbTapStart=null;}
function openLbDetail(r){
  if(!r)return;
  const sk=SMAP[r.skin]||SKINS[0],dc=DIFFS[r.diff]?r.diff:'normal',raid=dc==='raid';
  const glow=(String(sk.glow||'#8dff3a').replace(/[^#0-9a-fA-F]/g,'')||'#8dff3a');
  const tm=Number(r.time)||0;
  const cells=[
    [raid?'Этаж':'Волна',esc(r.wave)],
    ['Убийства',esc(r.kills||0)],
    ['Уровень',esc(r.lvl||1)],
    ['Персонаж',esc(sk.name)],
    ['Дата забега',esc(lbDate(r.date))]
  ];
  if(tm>0)cells.push(['⏱ Время','<span class="cy">'+esc(fmtTime(tm))+'</span>']);
  const gear=(Array.isArray(r.loadout)?r.loadout:[]).map(id=>WMAP[id]).filter(Boolean).slice(0,3);
  let gearHTML='';
  if(gear.length){
    const cards=[];
    for(let i=0;i<3;i++){const w=gear[i];cards.push(w?'<div class="lbd-w"><img src="'+weaponIconURL(w)+'" alt=""><span>'+esc(w.name)+'</span></div>':'<div class="lbd-w"><span>—</span></div>');}
    gearHTML='<div class="sect" style="margin:12px 0 6px;text-align:center">Снаряжение забега</div><div class="lbd-gear">'+cards.join('')+'</div>';
  }
  $safe('lbDetailBody').innerHTML='<div class="lbd-head">'+
    '<div class="lbd-portrait" style="--lbd-glow:'+glow+'"><canvas width="96" height="96"></canvas></div>'+
    '<div class="lbd-title"><span class="lbd-rank">#'+esc(r.rank)+'</span>'+
      '<div class="lbd-name">'+esc(r.name||'Игрок')+(r.isMe?' <small>· ты</small>':'')+'</div>'+
      '<div class="lbd-badges">'+flagHTML(r.country)+(r.isOnline?'<span class="lbd-on on">🟢 В сети</span>':'<span class="lbd-on off">⚪ Не в сети</span>')+'<span class="dc '+dc+'">'+DIFFS[dc].label+'</span></div>'+
    '</div></div>'+
    '<div class="lbd-score">'+esc(r.score)+'</div>'+
    '<div class="lbd-sub">'+(r.isMe?'Ваш рекорд':'Рекорд игрока')+(r.bosses===null?'':' · боссов '+esc(r.bosses||0))+'</div>'+
    '<div class="lbd-grid">'+cells.map(c=>'<div class="cell"><div class="l">'+c[0]+'</div><div class="v">'+c[1]+'</div></div>').join('')+'</div>'+gearHTML;
  const cnv=$safe('lbDetailBody').querySelector('canvas');if(cnv)skinPrev(cnv,sk);
  $safe('lbDetailModal').classList.add('show');
}
function renderLocalList(){
const recs=S.records.filter(r=>lbF==='all'||r.diff===lbF).slice().sort((a,b)=>b.score-a.score||b.time-a.time).slice(0,50);
lastLbRows=recs.map((r,i)=>({rank:i+1,name:r.name||'Игрок',skin:r.skin||'survivor',country:r.country||'',isOnline:r.pid===S.pid,isMe:r.pid===S.pid,diff:lbDiff(r.diff),score:r.score||0,wave:r.wave||1,kills:r.kills||0,lvl:r.lvl||1,date:r.date||'',time:r.time||0,bosses:r.bosses||0,loadout:Array.isArray(r.loadout)?r.loadout:[]}));
    $safe('lbList').innerHTML=lastLbRows.length?lastLbRows.map((v,i)=>{const dc=v.diff,me=v.isMe,sk=(SMAP[v.skin]||SKINS[0]).name;
const meta='ур. '+esc(v.lvl||1)+' · '+esc(sk)+' · '+esc(v.kills||0)+' уб.'+(dc==='raid'&&v.time>0?' · ⏱ '+fmtTime(v.time):'');
return '<div class="recrow r'+(i+1)+(me?' me':'')+'" data-idx="'+i+'"><span class="rk">'+(i+1)+'</span>'+lbAvatar(v.skin,v.isOnline)+flagHTML(v.country)+'<span class="nm"'+(me?' style="color:var(--acid)"':'')+'>'+esc(v.name)+'</span><span class="mt">'+meta+'</span><span class="dc '+dc+'">'+DIFFS[dc].label+'</span><span class="sc">'+v.score+'</span><span class="wv">'+(dc==='raid'?'Этаж ':'Волна ')+v.wave+'</span><span class="dt">'+esc(lbDate(v.date))+'</span></div>';}).join(''):'<div class="empty">Пока нет рекордов. Сыграй забег!</div>';
paintLbAvatars();return;}
function friendLbRows(data){
  return (data||[]).map(f=>{
    const score=friendNum(f,['best_score','bestScore','score']);
    const wave=friendNum(f,['best_wave','bestWave','wave']);
    const time=friendNum(f,['best_time','bestTime','run_time','time']);
    const diff=f.difficulty||f.diff||lbF;
    return {player_name:friendName(f),skin:friendSkin(f),country:friendCountry(f),is_online:friendOnline(f),is_me:!!(f.is_me||friendId(f)===currentPlayerKey()),difficulty:diff,diff:diff,score:score,wave:wave||1,kills:friendNum(f,['kills']),lvl:friendNum(f,['lvl','level'])||1,created_at:f.created_at||f.date||'',run_time:time,bosses:friendNum(f,['bosses']),loadout:Array.isArray(f.loadout)?f.loadout:[]};
  }).sort((a,b)=>b.score-a.score||b.wave-a.wave);
}
function renderOnlineList(rows,emptyMsg){
  lastLbRows=rows.map((r,i)=>({rank:i+1,name:r.player_name||'Игрок',skin:r.skin||'survivor',country:r.country||r.country_code||r.p_country||'',isOnline:Boolean(r.is_me||r.is_online),isMe:Boolean(r.is_me),diff:lbDiff(r.difficulty),score:r.score||0,wave:r.wave||1,kills:r.kills||0,lvl:r.lvl||1,date:r.created_at||'',time:Number(r.run_time??r.time??0)||null,bosses:r.bosses??r.p_bosses??null,loadout:Array.isArray(r.loadout)?r.loadout:[]}));
  if(!rows.length){$safe('lbList').innerHTML='<div class="empty">'+(emptyMsg||'Онлайн-топ пока пуст в этой лиге')+'</div>';return;}
 $safe('lbList').innerHTML=lastLbRows.map((v,i)=>{const dc=v.diff,me=v.isMe,sk=(SMAP[v.skin]||SKINS[0]).name,on=v.isOnline;
     const meta='ур. '+esc(v.lvl||1)+' · '+esc(sk)+' · '+esc(v.kills||0)+' уб.'+(dc==='raid'&&v.time>0?' · ⏱ '+fmtTime(v.time):'');
     return '<div class="recrow r'+(i+1)+(me?' me':'')+'" data-idx="'+i+'"><span class="rk">'+(i+1)+'</span>'+lbAvatar(v.skin,on)+flagHTML(v.country)+'<span class="nm"'+(me?' style="color:var(--acid)"':'')+'>'+esc(v.name)+(me?' <small style="color:var(--acid)">· ты</small>':'')+'</span><span class="mt">'+meta+'</span><span class="dc '+dc+'">'+DIFFS[dc].label+'</span><span class="sc">'+v.score+'</span><span class="wv">'+(dc==='raid'?'Этаж ':'Волна ')+v.wave+'</span><span class="dt">'+esc(lbDate(v.date))+'</span></div>';}).join('');
paintLbAvatars();}



async function renderLeaders(){
pingOnline();
const sel=$safe('profSelect');
sel.innerHTML=S.profiles.map(p=>'<option value="'+p.id+'"'+(p.id===S.pid?' selected':'')+'>'+esc(p.name)+'</option>').join('');
$safe('btnDelProf').disabled=S.profiles.length<=1;if($safe('btnDelProf').disabled){delProfArm=false;$safe('btnDelProf').textContent='🗑';}
$safe('countryRow').style.display=leadersSource==='country'?'flex':'none';
if(leadersSource==='country')syncCountrySelect();
for(const b of $safe('lbSource').children)b.classList.toggle('on',b.dataset.src===leadersSource);
updatePending();
const reqId=++lbReqId,countryMode=leadersSource==='country';
// SEC: отменяем предыдущий запрос рейтинга, чтобы старый ответ не перезаписал новый UI
if(lbAbortCtl)lbAbortCtl.abort();
lbAbortCtl=typeof AbortController!=='undefined'?new AbortController():null;
const lbSignal=lbAbortCtl?lbAbortCtl.signal:undefined;
  if(leadersSource==='online'||countryMode){
    const status=countryMode?flagHTML(lbCountry)+' Онлайн · топ страны: '+countryName(lbCountry):'🌐 Онлайн · мировой рейтинг';
    $safe('lbDesc').textContent=countryMode?('Рекорды игроков страны '+countryName(lbCountry)+'. Выберите другой регион, чтобы сравнить результаты.'):'Глобальный топ игроков Deadlands 2.0. Первый забег синхронизируется с сервером.';
    $safe('leagueStats').innerHTML='<span class="league">Топ-50 · Рекорд: <b>'+S.account.bestScore+'</b> · '+fmtTime(S.account.bestTime)+'</span>';
    $safe('lbStatus').textContent=countryMode?('⏳ Загрузка топа страны: '+countryName(lbCountry)+'...'):'⏳ Загрузка глобального рейтинга...';
    $safe('lbList').innerHTML='<div class="empty">Загрузка…</div>';
    try{
      const data=await fetchOnlineLeaderboard(lbF,countryMode?lbCountry:'',lbSignal);
      if(reqId!==lbReqId)return;
      if(Array.isArray(data)){
        renderOnlineList(data,countryMode?'В этой стране пока нет рекордов. Станьте первым!':undefined);$safe('lbStatus').innerHTML=status;
      }else if(netDenied){renderLocalList();$safe('lbStatus').textContent='⚠ Сервер отклонил запрос (403) · показан локальный топ';}
      else{renderLocalList();$safe('lbStatus').textContent='⚠ Не удалось загрузить рейтинг · показан локальный топ';}
    }catch(e){renderLocalList();$safe('lbStatus').textContent='⚠ Ошибка сети, показан локальный топ';return;}
  }else if(leadersSource==='friends'){
    $safe('lbDesc').textContent='Рекорды среди ваших друзей. Нажмите на строку, чтобы открыть статистику забега.';
    $safe('leagueStats').innerHTML='<span class="league">Друзья · Рекорд: <b>'+S.account.bestScore+'</b> · '+fmtTime(S.account.bestTime)+'</span>';
    $safe('lbStatus').textContent='⏳ Загрузка рейтинга друзей...';
    $safe('lbList').innerHTML='<div class="empty">Загрузка…</div>';
    try{
      const data=await fetchFriendsLeaderboard(lbF,lbSignal);
      if(reqId!==lbReqId)return;
      if(Array.isArray(data)){renderOnlineList(friendLbRows(data),'Нет рекордов друзей в этой лиге');$safe('lbStatus').textContent='👥 Рейтинг друзей';}
      else{$safe('lbList').innerHTML='<div class="empty">⚠ Не удалось загрузить рейтинг друзей</div>';$safe('lbStatus').textContent='⚠ Рейтинг друзей недоступен';}
    }catch(e){$safe('lbList').innerHTML='<div class="empty">⚠ Ошибка сети, рейтинг друзей недоступен</div>';$safe('lbStatus').textContent='⚠ Ошибка сети';return;}
  }else{
    $safe('lbDesc').textContent='Локальная таблица рекордов на этом устройстве.';
    $safe('leagueStats').innerHTML='<span class="league">Рекорд: <b>'+S.account.bestScore+'</b> · '+fmtTime(S.account.bestTime)+'</span>';
    $safe('lbStatus').textContent='💾 Локальное хранилище';
    renderLocalList();}
}
const ADMIN_TIME={dawn:206.4,day:16.8,dusk:76.8,night:144};
function syncAdminUI(){const on=isAdmin();
  $safe('btnAdmin').style.display=on?'flex':'none';$safe('btnAdmin').classList.toggle('on',on);
  $safe('admGod').checked=!!(on&&adminState.god);$safe('admFreeze').checked=!!(on&&adminState.freezeEnemies);
  const t=(wTime/240+.18)%1,timeKey=t<.08?'dawn':t<.42?'day':t<.58?'dusk':'night';
  for(const b of $safe('admTimeSeg').querySelectorAll('button'))b.classList.toggle('on',b.dataset.t===timeKey);
  for(const b of $safe('admZoomSeg').querySelectorAll('button'))b.classList.toggle('on',Math.abs((+b.dataset.z)-adminState.zoomMul)<.001);
  if(!on){$safe('adminPassModal').classList.remove('show');$safe('adminPanel').classList.remove('show');}}
function adminNeedRun(){if(!hasRun||!run||!player){toast('Нужен активный забег');A.play('dry');return false;}return true;}
function adminRefreshViews(){renderHub();if(menuTab==='arsenal')renderArsenal();if(menuTab==='skins')renderSkins();if(menuTab==='stats')renderStats();if(menuTab==='leaders')renderLeaders();if(menuTab==='friends')renderFriends();}
function closeProfileOverlays(){
  for(const id of ['adminPanel','adminPassModal','safeModal','creatorLetterModal','touchEditor','lbDetailModal']){const el=$(id);if(el)el.classList.remove('show');}
  document.body.classList.remove('editing-touch');
  if(typeof rebinding!=='undefined')rebinding=null;
  if(typeof teDraft!=='undefined'){teDraft=null;teTouched=null;teDrag=null;}
  if(typeof lbTapStart!=='undefined')lbTapStart=null;}
function onProfileChanged(){
  closeProfileOverlays();
  keys.clear();mStick=null;aStick=null;mouse.down=false;firePressed=false;beamOn=false;
  if(player)player.beam=null;
  slowT=0;tScale=1;
  if(!isAdmin()){S.adminAuth=false;resetAdminState();}
  setAdminSession(isAdmin());
  bindActiveProfileData();save();
  resize();
  hasRun=false;const resumed=loadRun();
  if(!resumed){initDemo();buildSlots();}else if(player)spawnFxPlayer();
  syncAdminUI();renderHub();renderLeaders();renderStats();if(menuTab==='friends')renderFriends();
  return resumed;}
function closeAdminPass(restore){
  $safe('adminPassModal').classList.remove('show');
  if(!restore||!adminPassPrevPid)return;
  const oldKey=currentPlayerKey(),pid=adminPassPrevPid;adminPassPrevPid=null;
  S.pid=pid;S.adminAuth=false;setAdminSession(false);resetAdminState();setOffline(oldKey);pingOnline();syncFriendProfile();
  onProfileChanged();toast('Профиль переключён',1.5);}
function openAdminPass(prevPid){adminPassPrevPid=prevPid||null;$safe('adminPassModal').classList.add('show');$safe('adminPassInput').value='';setTimeout(()=>$safe('adminPassInput').focus(),50);A.play('click');}
function activateAdmin(){if($safe('adminPassInput').value.trim()!==SECRETS.adminPass){A.play('dry');toast('Неверный пароль');return;}
  let p=S.profiles.find(p=>isAdminName(p.name));const oldKey=currentPlayerKey();setOffline(oldKey);
  if(!p){p={id:uid(),name:'admin'};S.profiles.push(p);}
  S.pid=p.id;S.adminAuth=true;setAdminSession(true);resetAdminState();adminPassPrevPid=null;$safe('newProfName').value='';
  onProfileChanged();pingOnline();syncFriendProfile();A.play('up');toast('🛠 Режим администратора активирован',3);}
$safe('btnAdmin').onclick=()=>{if(!isAdmin())return;A.play('click');$safe('adminPanel').classList.toggle('show');syncAdminUI();};
$safe('btnAdminPanelClose').onclick=()=>{A.play('click');$safe('adminPanel').classList.remove('show');};
$safe('adminPanel').addEventListener('click',e=>{if(e.target===$safe('adminPanel'))$safe('adminPanel').classList.remove('show');});
$safe('btnAdminPassCancel').onclick=()=>{A.play('click');closeAdminPass(true);};
$safe('adminPassModal').addEventListener('click',e=>{if(e.target===$safe('adminPassModal'))closeAdminPass(true);});
$safe('btnAdminPassOk').onclick=activateAdmin;
$safe('adminPassInput').addEventListener('keydown',e=>{if(e.key==='Enter')activateAdmin();else if(e.key==='Escape')closeAdminPass(true);});
$safe('admGod').onchange=e=>{adminState.god=e.target.checked;A.play('click');toast(adminState.god?'💗 Бессмертие включено':'💗 Бессмертие выключено',1.5);};
$safe('admFreeze').onchange=e=>{adminState.freezeEnemies=e.target.checked;A.play('click');toast(adminState.freezeEnemies?'🧊 Враги заморожены':'🧊 Враги снова двигаются',1.5);};
$safe('admHealAmmo').onclick=()=>{if(!adminNeedRun())return;player.hp=player.maxhp;player.bleed=0;
  const lw=loadoutW();for(let i=0;i<ws.length;i++){const w=lw[i],s=ws[i];s.ammo=w.kind==='beam'?100:magSize(w);if(s.res!==null)s.res=maxAmmoRes(w);s.rel=0;s.cd=0;}
  syncHUD();A.play('heal');toast('💊 HP и патроны восстановлены');};
$safe('admResetCd').onclick=()=>{if(!adminNeedRun())return;player.dashCd=0;swapCd=0;player.beam=null;beamOn=false;for(const s of ws)s.rel=0;syncHUD();A.play('swap');toast('⚡ КД сброшены');};
$safe('admCard').onclick=()=>{if(!adminNeedRun())return;openUpgrade(false,0);A.play('card');};
$safe('admTimeSeg').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;wTime=ADMIN_TIME[b.dataset.t]||0;syncAdminUI();A.play('click');toast('🌅 '+b.textContent,1.5);});
$safe('admZoomSeg').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;adminState.zoomMul=+b.dataset.z;resize();syncAdminUI();A.play('click');toast('🔍 Масштаб '+b.textContent,1.5);});
$safe('admNextWave').onclick=()=>{if(!adminNeedRun())return;const n=run.wave+1;nextWave();A.play('wave');toast('▶ Волна '+n,1.5);};
$safe('admSpawnBoss').onclick=()=>{if(!adminNeedRun())return;spawnBoss();A.play('roar');toast('👑 Босс заспавнен');};
$safe('admKillAll').onclick=()=>{if(!adminNeedRun())return;let n=0;for(const e of [...enemies])if(!e.dead){killEnemy(e,'Админ');n++;}A.play('nova');toast('💀 Убито: '+n);};
for(const b of document.querySelectorAll('#adminPanel [data-w]'))b.onclick=()=>{if(!adminNeedRun())return;const w=+b.dataset.w;
  if(isRaidRun()){clearField();setupRaidFloor(w);$safe('adminPanel').classList.remove('show');syncAdminUI();A.play('wave');toast('⚡ Этаж '+w,1.5);return;}
  run.wave=w;run.phase='inter';run.phaseT=.2;run.toSpawn=0;run.boss=null;for(const e of enemies)e.dead=true;startWave();$safe('adminPanel').classList.remove('show');syncAdminUI();A.play('wave');toast('⚡ Волна '+w,1.5);};
$safe('admAddXp').onclick=()=>{addXp(5000);save();adminRefreshViews();A.play('up');toast('⭐ +5000 XP');};
$safe('admAddKills').onclick=()=>{S.account.kills+=100;save();adminRefreshViews();A.play('up');toast('☠ +100 убийств');};
addEventListener('keydown',e=>{if(e.code!=='Escape')return;
  if($safe('adminPassModal').classList.contains('show')){closeAdminPass(true);return;}
  if($safe('adminPanel').classList.contains('show')){$safe('adminPanel').classList.remove('show');}},true);
$safe('lbFilter').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;lbF=b.dataset.f;
for(const x of $safe('lbFilter').children)x.classList.toggle('on',x===b);A.play('click');renderLeaders();});
$safe('lbSource').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;leadersSource=b.dataset.src;A.play('click');renderLeaders();});
$safe('countrySelect').onchange=e=>{lbCountry=e.target.value;A.play('click');renderLeaders();};
$safe('btnLbRefresh').onclick=()=>{A.play('click');flushOutbox();renderLeaders();};
$safe('btnFlush').onclick=()=>{A.play('click');flushOutbox();};
$safe('btnCloseLbDetail').onclick=()=>{A.play('click');closeLbDetail();};
$safe('btnCloseLbDetailX').onclick=()=>{A.play('click');closeLbDetail();};
async function copyFriendText(text,msg){
  if(!text){toast('Код друга ещё не получен');A.play('dry');return;}
  try{if(navigator.clipboard&&navigator.clipboard.writeText){await navigator.clipboard.writeText(text);toast(msg,2.2);A.play('up');return;}}catch(e){}
  try{const ta=document.createElement('textarea');ta.value=text;ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();
    const ok=document.execCommand('copy');ta.remove();if(ok){toast(msg,2.2);A.play('up');return;}}catch(e){}
  toast('Не удалось скопировать');A.play('dry');
}
$safe('btnCopyFriendCode').onclick=()=>copyFriendText((S.friendCodes&&S.friendCodes[S.pid])||'','📋 Код скопирован');
$safe('btnShareFriendLink').onclick=async()=>{
  const code=(S.friendCodes&&S.friendCodes[S.pid])||'';
  if(!code){toast('Код друга ещё не получен');A.play('dry');return;}
  const link=location.origin+location.pathname+'?friend='+code;
  try{if(navigator.share){await navigator.share({title:'Deadlands 2.0',text:'Добавь меня в друзья!',url:link});A.play('up');return;}}
  catch(e){if(e&&e.name==='AbortError')return;}
  copyFriendText(link,'🔗 Ссылка скопирована');
};
$safe('btnAddFriend').onclick=()=>addFriendFlow($safe('friendCodeInput').value);
$safe('friendCodeInput').addEventListener('keydown',e=>{if(e.key==='Enter')addFriendFlow(e.target.value);});
$safe('btnCloseFriendCompare').onclick=()=>{selectedFriend=null;$safe('friendCompareBox').style.display='none';A.play('click');};
$safe('friendsList').addEventListener('click',e=>{
  const row=e.target.closest('.friend-row');if(!row)return;
  const f=friendRows[+row.dataset.idx];if(!f)return;
  const btn=e.target.closest('[data-fact]'),act=btn?btn.dataset.fact:'';
  if(act==='remove'){
    (async()=>{const ok=await removeFriendById(friendId(f));
      if(ok){toast('Друг удалён: '+friendName(f),2);A.play('up');
        if(selectedFriend&&friendId(selectedFriend)===friendId(f)){selectedFriend=null;$safe('friendCompareBox').style.display='none';}
        renderFriends();
      }else{toast('Не удалось удалить друга');A.play('dry');}
    })();
    return;
  }
  selectedFriend=f;renderFriendCompare();A.play('click');
});
$safe('lbDetailModal').addEventListener('click',e=>{if(e.target===$safe('lbDetailModal'))closeLbDetail();});
$safe('lbList').addEventListener('pointerdown',e=>{lbTapStart={x:e.clientX,y:e.clientY};});
$safe('lbList').addEventListener('pointercancel',()=>{lbTapStart=null;});
$safe('lbList').addEventListener('click',e=>{const row=e.target.closest('.recrow');if(!row)return;const tap=lbTapStart;lbTapStart=null;
  if(tap&&Math.hypot(e.clientX-tap.x,e.clientY-tap.y)>=10)return;
  const r=lastLbRows[+row.dataset.idx];if(!r)return;A.play('click');openLbDetail(r);});
addEventListener('keydown',e=>{const m=$safe('lbDetailModal');if(e.code==='Escape'&&m&&m.classList.contains('show')){e.preventDefault();e.stopPropagation();closeLbDetail();}},true);

$safe('profSelect').onchange=e=>{
const oldKey=currentPlayerKey(),prevPid=S.pid,p=S.profiles.find(x=>x.id===e.target.value);
if(!p||p.id===S.pid)return;
setOffline(oldKey);
S.pid=p.id;S.adminAuth=false;resetAdminState();
onProfileChanged();pingOnline();syncFriendProfile();
if(isAdminName(p.name)){openAdminPass(prevPid);return;}
A.play('click');toast('Профиль переключён',1.5);};
$safe('btnNewProf').onclick=()=>{const v=$safe('newProfName').value.trim().replace(/\s+/g,' ');
if(v.length<2||!/^[A-Za-z\u0410-\u044F\u0401\u04510-9_#\- ]{2,20}$/.test(v)){toast('Имя: 2–20 символов (буквы, цифры, _ - #)');A.play('dry');return;}
    if(isAdminName(v)){openAdminPass(S.pid);return;}
    if(S.profiles.some(p=>p.name.toLowerCase()===v.toLowerCase())){toast('Такой профиль уже есть');return;}
    const p={id:uid(),name:v},oldKey=currentPlayerKey();S.profiles.push(p);S.pid=p.id;S.adminAuth=false;resetAdminState();setOffline(oldKey);$safe('newProfName').value='';
    onProfileChanged();pingOnline();syncFriendProfile();A.play('up');toast('Профиль создан: '+v,2);};
$safe('btnDelProf').onclick=()=>{
  if(S.profiles.length<=1){toast('Нельзя удалить единственный профиль');A.play('dry');return;}
  if(!delProfArm){delProfArm=true;$safe('btnDelProf').textContent='Точно?';setTimeout(()=>{delProfArm=false;$safe('btnDelProf').textContent='🗑';},3000);return;}
  const idx=S.profiles.findIndex(p=>p.id===S.pid);
  if(idx<0){delProfArm=false;$safe('btnDelProf').textContent='🗑';return;}
  const oldKey=currentPlayerKey();setOffline(oldKey);clearRun();
  const removed=S.profiles.splice(idx,1)[0];
  if(S.accounts)delete S.accounts[removed.id];
  if(S.profileGear)delete S.profileGear[removed.id];
  S.pid=S.profiles[0].id;S.adminAuth=false;resetAdminState();
  onProfileChanged();pingOnline();syncFriendProfile();A.play('up');toast('Профиль удалён: '+removed.name,2);
  delProfArm=false;$safe('btnDelProf').textContent='🗑';};
$safe('btnExport').onclick=()=>{try{const blob=new Blob([JSON.stringify({v:1,game:'deadlands-arsenal',records:S.records},null,1)],{type:'application/json'});
  const url=URL.createObjectURL(blob),a2=document.createElement('a');a2.href=url;a2.download='deadlands-league.json';a2.click();
  setTimeout(()=>URL.revokeObjectURL(url),2000);A.play('up');toast('Рекорды экспортированы',2);}catch(e){toast('Ошибка экспорта');}};
$safe('btnImport').onclick=()=>{$safe('importBox').classList.toggle('show');$safe('fileImport').click();};
$safe('btnImportCancel').onclick=()=>$safe('importBox').classList.remove('show');
function mergeRecords(txt){try{const d=JSON.parse(txt),arr=Array.isArray(d)?d:d.records;if(!Array.isArray(arr))throw 0;
  const have=new Set(S.records.map(r=>r.id));let merged=0;
  for(const r of arr.slice(0,200)){if(!r||typeof r.score!=='number'||!isFinite(r.score)||!r.name)continue;const id=String(r.id||uid()).slice(0,40);if(have.has(id))continue;have.add(id);
    const sc=Math.max(0,Math.floor(r.score)),wv=Math.max(1,Math.floor(r.wave||1)),tm=Math.max(0,Math.floor(r.time||0));
    S.records.push({id,pid:String(r.pid||'ext').slice(0,40),name:String(r.name).trim().slice(0,20)||'Игрок',score:clamp(sc,0,MAX_SCORE),wave:wv,diff:Object.prototype.hasOwnProperty.call(DIFFS,r.diff)?r.diff:'normal',time:tm,skin:String(r.skin||'survivor').slice(0,24),country:String(r.country||r.country_code||'').slice(0,2).toUpperCase(),kills:clamp(Math.max(0,Math.floor(r.kills||0)),0,1e9),bosses:clamp(Math.max(0,Math.floor(r.bosses||0)),0,1e9),lvl:clamp(Math.max(1,Math.floor(r.lvl||1)),1,1000),date:String(r.date||new Date().toLocaleDateString('ru-RU')).slice(0,10)});merged++;}
  S.records.sort((a,b)=>b.score-a.score);S.records=S.records.slice(0,200);save();leadersSource='local';renderLeaders();A.play('up');toast('Импортировано записей: '+merged,2.5);}catch(e){toast('Ошибка импорта');}}
$safe('btnDoImport').onclick=()=>{mergeRecords($safe('importText').value);$safe('importText').value='';$safe('importBox').classList.remove('show');};
$safe('fileImport').onchange=e=>{const f=e.target.files&&e.target.files[0];if(!f)return;
const rd=new FileReader();rd.onload=()=>{mergeRecords(String(rd.result));$safe('importBox').classList.remove('show');};rd.readAsText(f);e.target.value='';};
