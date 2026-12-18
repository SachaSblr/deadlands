"use strict";

const SKINS=[
{id:'survivor',name:'Выживший',uni:'Мёртвые земли',lvl:1,body:'#2980b9',armor:'#1f6391',accent:'#ffd23f',skin:'#f5cba7',helm:'none',hair:'#4a2311',glow:'#ffd23f',perk:'+10% к получаемому XP'},
{id:'stalker',name:'Сталкер Зоны',uni:'Зона отчуждения',lvl:2,body:'#4a5d3a',armor:'#3a4a2e',accent:'#8dff3a',skin:'#d9c9a8',helm:'gas',hair:'#2e3a22',glow:'#a8ff5a',pack:1,perk:'−30% урона от кислоты'},
{id:'marine',name:'Космодесант «Прайм»',uni:'Далёкое будущее',lvl:4,body:'#2456a8',armor:'#1a3f80',accent:'#ff3b30',skin:'#e8c39e',helm:'power',hair:'#122a52',glow:'#ff5040',pack:1,perk:'+15 к макс. HP'},
{id:'doom',name:'Истребитель',uni:'Адские врата',lvl:6,kills:150,body:'#3e7a34',armor:'#2e5a26',accent:'#ffb020',skin:'#e8c39e',helm:'visor',hair:'#3a2a18',glow:'#ffd23f',pack:1,perk:'+10% урон в ближнем бою и дробовиков'},
{id:'ronin',name:'Кибер-ронин',uni:'Неон-сити 2077',lvl:8,body:'#1c1c2e',armor:'#2a2a44',accent:'#ff4fa0',skin:'#e8c9a8',helm:'none',hair:'#16161f',glow:'#ff4fa0',trail:'void',cape:'#ff4fa0',perk:'+12% скорость атаки ближнего боя и +8% скорость бега'},
{id:'ghost',name:'Призрак-Ops',uni:'Тёмные операции',lvl:10,body:'#23272b',armor:'#15181b',accent:'#46e08a',skin:'#c9a882',helm:'nvg',hair:'#101315',glow:'#7dff5a',pack:1,perk:'+6% к шансу критического удара'},
{id:'void',name:'Пустотный рейнджер',uni:'За гранью звёзд',lvl:13,body:'#241a3a',armor:'#34265a',accent:'#b06bff',skin:'#b9a8d9',helm:'void',hair:'#1a1230',glow:'#b06bff',trail:'void',skill:'blink',perk:'−15% перезарядка рывка'},
{id:'hulk',name:'Халк',uni:'Гамма-шторм',lvl:14,body:'#2e7d32',armor:'#4a148c',accent:'#76ff03',skin:'#43a047',helm:'none',hair:'#1b5e20',glow:'#76ff03',skill:'push',perk:'+45 к макс. HP и +20% урон в ближнем бою',bonus:{maxHp:45,melee:.2}},
{id:'paladin',name:'Паладин Солнца',uni:'Священная война',lvl:16,boss:1,body:'#b8860b',armor:'#d4a017',accent:'#fff3c4',skin:'#f0d5b8',helm:'halo',hair:'#8a6a10',glow:'#ffd23f',trail:'ember',cape:'#d4a017',skill:'dome',perk:'+0.5 HP/сек регенерации'},
{id:'cryohunter',name:'Крио-охотник',uni:'Ледяная пустошь',lvl:19,body:'#7fb6d9',armor:'#a8d4ea',accent:'#3fd6ff',skin:'#dbeaf5',helm:'visor',hair:'#5a8aa8',glow:'#9be7ff',trail:'frost',perk:'Иммунитет к обморожению и +20% длительность заморозки'},
{id:'inferno',name:'Инферно',uni:'Пекло',lvl:22,boss:3,body:'#5a1a12',armor:'#7c2418',accent:'#ff6a2a',skin:'#d9a882',helm:'horns',hair:'#2a0e08',glow:'#ff6a2a',trail:'ember',perk:'−40% урона от огня и +15% урон горения'},
{id:'chrono',name:'Хроно-агент',uni:'Петля времени',lvl:25,body:'#14484a',armor:'#1d6a6e',accent:'#3fd6ff',skin:'#e8d5c0',helm:'cap',hair:'#0e3234',glow:'#3fd6ff',trail:'void',skill:'anchor',perk:'−12% время перезарядки оружия'},
{id:'novaavatar',name:'Аватар Нова',uni:'Чистая энергия',lvl:30,boss:5,body:'#cfe8ff',armor:'#ffffff',accent:'#3fd6ff',skin:'#ffffff',helm:'energy',hair:'#9be7ff',glow:'#9be7ff',trail:'frost',perk:'+10% урон энерго- и экзотического оружия'},
{id:'isotope',name:'Изотоп',uni:'Последний заряд',lvl:60,boss:5,kills:1000,body:'#3f6b1f',armor:'#667d1e',accent:'#a8ff3a',skin:'#d9c9a0',helm:'visor',hair:'#2f3a14',glow:'#a8ff3a',trail:'ember',cape:'#a8ff3a',perk:'+10% урон всего оружия и +15% радиус взрывов'},
{id:'archon',name:'Штормовой Архонт',uni:'Цитадель бурь',lvl:45,boss:4,body:'#dceeff',armor:'#9fd8ff',accent:'#3fd6ff',skin:'#eaf7ff',helm:'energy',hair:'#6fb6ff',glow:'#3fd6ff',trail:'frost',perk:'Раз в 5 сек при атаке бьёт цепной молнией'},
{id:'reaper',name:'Теневой Жнец',uni:'Грань пустоты',lvl:75,boss:8,kills:2500,body:'#2a0d14',armor:'#4a0e17',accent:'#ff3b30',skin:'#b896a0',helm:'void',hair:'#16060b',glow:'#ff3b30',trail:'void',cape:'#4a0e17',perk:'Убийства ускоряют на 12% на 2 сек и восстанавливают 2 HP'},
{id:'phoenix',name:'Возрождённый Феникс',uni:'Вечное пламя',lvl:100,boss:12,kills:5000,body:'#8a2f0d',armor:'#ff8a1f',accent:'#ffd23f',skin:'#ffe0b0',helm:'halo',hair:'#ff6a2a',glow:'#ffb020',trail:'ember',cape:'#ff6a2a',perk:'Вторая жизнь: 1 раз за забег воскрешает с 50% HP и огненной волной'},
{id:'valkyrie',name:'Валькирия',uni:'Поле павших',lvl:105,body:'#8e24aa',armor:'#6a1b9a',accent:'#f1c40f',skin:'#f0d5b8',helm:'none',hair:'#e67e22',glow:'#f1c40f',perk:'+8% скорость перезарядки и +3% шанс крита',bonus:{rel:.92,crit:.03}},
{id:'silver',name:'Джонни «Сильвер»',uni:'Пиратская вольница',lvl:115,body:'#212121',armor:'#111111',accent:'#d32f2f',skin:'#d9b38c',helm:'none',hair:'#1a1a1a',glow:'#d32f2f',perk:'+5% урон и +4% шанс крита',bonus:{dmg:.05,crit:.04}},
{id:'madmax',name:'Безумный Макс',uni:'Дорога ярости',lvl:125,body:'#3e2723',armor:'#2b1a17',accent:'#795548',skin:'#d9a882',helm:'none',hair:'#2b1a17',glow:'#ffb300',perk:'+7% урон и +5% скорость бега',bonus:{dmg:.07,speed:.05}},
{id:'witcher',name:'Ведьмак Пустошей',uni:'Серая стража',lvl:140,body:'#263238',armor:'#1c262b',accent:'#b0bec5',skin:'#e8d5c0',helm:'none',hair:'#eceff1',glow:'#b0bec5',perk:'+15% урон в ближнем бою и +2% вампиризм',bonus:{melee:.15,ls:.02,regen:.3}},
{id:'sarah',name:'Сара «Т-800»',uni:'Машина возмездия',lvl:155,body:'#37474f',armor:'#263238',accent:'#90a4ae',skin:'#e8c39e',helm:'none',hair:'#5d4037',glow:'#90a4ae',perk:'+9% урон и +6% скорость атаки',bonus:{dmg:.09,rof:.94}},
{id:'gigachad',name:'Гигачад',uni:'Зал легенд',lvl:170,body:'#616161',armor:'#424242',accent:'#e0e0e0',skin:'#bdbdbd',helm:'none',hair:'#3e3e3e',glow:'#e0e0e0',perk:'+60 макс. HP и −10% получаемый урон',bonus:{maxHp:60,dr:.9}},
{id:'hunk',name:'Ханк «Жнец»',uni:'Корпорация «Амбрелла»',lvl:185,body:'#1c1c1c',armor:'#101010',accent:'#b71c1c',skin:'#c9a882',helm:'gas',hair:'#101315',glow:'#b71c1c',perk:'+8% скорострельность и +10% урон',bonus:{rof:.92,dmg:.1}},
{id:'malenia',name:'Маления',uni:'Гниющие земли',lvl:200,body:'#b71c1c',armor:'#7f1414',accent:'#ffd54f',skin:'#e8c9a8',helm:'none',hair:'#d84315',glow:'#ffd54f',cape:'#b71c1c',perk:'+10% скорость атаки, +4% вампиризм и регенерация',bonus:{rof:.9,ls:.04,regen:.6}},
{id:'neo',name:'Нео «Избранный»',uni:'Матрица',lvl:215,body:'#0d0d0d',armor:'#000000',accent:'#00e676',skin:'#c9a882',helm:'none',hair:'#101315',glow:'#00e676',cape:'#00e676',skill:'blink',perk:'+8% скорость бега и −15% перезарядка рывка',bonus:{speed:.08,dashCd:.85}},
{id:'isaac',name:'Айзек «Инженер»',uni:'Ишимура',lvl:230,body:'#4e342e',armor:'#3e2723',accent:'#00e5ff',skin:'#d9b38c',helm:'visor',hair:'#2b1a17',glow:'#00e5ff',skill:'emp',perk:'+15% броня и +12% урон',bonus:{dr:.85,dmg:.12}},
{id:'doomguy',name:'Думгай «Палач»',uni:'Адские врата',lvl:245,body:'#2e7d32',armor:'#1b5e20',accent:'#ffb300',skin:'#e8c39e',helm:'visor',hair:'#3a2a18',glow:'#ffb300',perk:'+14% урон и +70 макс. HP',bonus:{dmg:.14,maxHp:70}},
{id:'guts',name:'Берсерк «Гатс»',uni:'Чёрный мечник',lvl:265,body:'#121212',armor:'#0a0a0a',accent:'#757575',skin:'#d9a882',helm:'none',hair:'#1a1a1a',glow:'#9e9e9e',cape:'#757575',perk:'+16% урон и +25% урон в ближнем бою',bonus:{dmg:.16,melee:.25}},
{id:'freeman',name:'Гордон «Фримен»',uni:'Чёрная Меза',lvl:285,body:'#e65100',armor:'#bf360c',accent:'#37474f',skin:'#e8c39e',helm:'none',hair:'#4a2311',glow:'#ffb300',skill:'emp',perk:'+16% урон, +15% опыт и +15% ресурсы',bonus:{dmg:.16,xp:1.15,res:1.15}},
{id:'vergil',name:'Абсолют «Мотивация»',uni:'Демоническая кровь',lvl:300,body:'#1565c0',armor:'#0d47a1',accent:'#e0f7fa',skin:'#e8d5c0',helm:'none',hair:'#f5f5f5',glow:'#e0f7fa',cape:'#e0f7fa',perk:'Максимальные бонусы ко всем характеристикам',bonus:{dmg:.2,rof:.9,rel:.9,mag:1.15,crit:.08,speed:.1,maxHp:80,dr:.85,ls:.03,regen:.5,melee:.2,dashCd:.85,xp:1.1,res:1.1}}];
const SMAP={};SKINS.forEach(s=>SMAP[s.id]=s);
const ACH=[{id:'kill1',n:'Первая кровь',d:'Убейте первого зомби',i:'🩸'},{id:'kill100',n:'Зачистка',d:'100 убийств за всё время',i:'💀'},{id:'kill1000',n:'Мясорубка',d:'1000 убийств за всё время',i:'☠'},{id:'kill5000',n:'Армия мёртвых',d:'5000 убийств за всё время',i:'🧟'},{id:'boss1',n:'Охотник на боссов',d:'Победите первого босса',i:'👑'},{id:'boss5',n:'Легенда охоты',d:'Победите 5 боссов',i:'🏆'},{id:'boss15',n:'Гроза титанов',d:'Победите 15 боссов',i:'🔱'},{id:'wave10',n:'Ветеран',d:'Доживите до 10-й волны',i:'🎖'},{id:'wave20',n:'Неумирающий',d:'Доживите до 20-й волны',i:'⚔'},{id:'wave35',n:'Хозяин пустошей',d:'Доживите до 35-й волны',i:'🔥'},{id:'combo15',n:'Серийный убийца',d:'Серия из 15 убийств',i:'⚡'},{id:'nightmare',n:'В самое пекло',d:'Дойдите до 10-й волны на сложности «Кошмар»',i:'😈'},{id:'all_weapons',n:'Оружейный мастер',d:'Убейте хотя бы 1 врага из каждого оружия',i:'🔫'},{id:'all_skins',n:'Многоликий',d:'Сыграйте хотя бы 1 забег за каждого персонажа',i:'🎭'},{id:'lvl100',n:'Абсолют',d:'Достигните 100-го уровня аккаунта',i:'💠',secret:true},{id:'wave50_boss',n:'Убийца Омеги',d:'Победите Омега-Разрушителя на вершине комплекса',i:'🌌',secret:true},{id:'phoenix_rise',n:'Из пепла',d:'Возродитесь с помощью второй жизни Феникса',i:'🪶',secret:true},{id:'glass_win',n:'На волоске',d:'Пройдите 5 волн подряд с картой «Стеклянная пушка»',i:'💎',secret:true},{id:'nuke_multi',n:'Армагеддон',d:'Уничтожьте 25+ врагов одним ядерным ударом',i:'☢️',secret:true},{id:'barrel_bowl',n:'Страйк!',d:'Взорвите толкнутую битой или щитом бочку об врага',i:'🎳',secret:true},{id:'gynophobia',n:'Боязнь женщин',d:'Победить Омегу на вершине комплекса, но улететь на вертолёте одному, оставив пленницу',i:'🏃',secret:true},{id:'friendly_fire',n:'Дружественный огонь',d:'Сбейте собственный вертолёт орбитальным ударом «Зенит»',i:'🛰',secret:true},{id:'nuke_low',n:'Под завалами',d:'Вызвать ядерный удар в здании ниже 5-го этажа и погибнуть под обломками',i:'🧱',secret:true},{id:'nuke_high',n:'Полёт вниз',d:'Обрушить небоскрёб ядерным ударом на 5+ этаже и разбиться при падении',i:'🪂',secret:true},{id:'suicide_master',n:'Самоубийца',d:'Испытать оба способа гибели от ядерного удара внутри комплекса',i:'💀',secret:true},{id:'creator_bday',n:'День рождения создателя',d:'Подобрать пароль и открыть секретный сейф в подвале комплекса',i:'🎂',secret:true},{id:'fire_extinguish',n:'Пожарный-любитель',d:'Потушить горящий костёр ледяным лучом Криогана',i:'🧯',secret:true},{id:'ammo_waster',n:'Перевод патронов',d:'Сделать 150 выстрелов подряд впустую, никуда не попав',i:'💸',secret:true},{id:'one_hp_survive',n:'На одном дыхании',d:'Убить 10 врагов подряд, имея ровно 1 HP (без «Стеклянной пушки»)',i:'🫀',secret:true}];
const TIPS=[
'Катаны, мачете и силовой щит отражают вражеские плевки и пули обратно в нападающих.',
'На замёрзших озёрах и в крио-секторах персонажа и зомби заносит по инерции — используйте это для дрифта.',
'Криомант способен замораживать открытую воду, прокладывая ледяной мост прямо к вам.',
'Гончая вцепляется мёртвой хваткой: при укусе за руку оружие автоматически переключится на свободный слот.',
'Швырятель хватает мелких зомби и кидает их по воздуху — держите дистанцию, чтобы не поймать Подрывника.',
'Кислота разъедает броню врагов: отравленные цели получают +15% дополнительного урона от любых атак.',
'Электричество от Теслы и ЭМИ-импульса бьёт дальше, если враги стоят в воде.',
'У каждого персонажа свой тактический навык: у большинства это Рывок, а у избранных героев — Ударная волна, Телепорт, Якорь, Купол или ЭМИ.',
'Тактический навык привязан к персонажу — выберите героя во вкладке «Скины», чтобы сменить стиль боя.',
'Компромиссные карточки дают огромный прирост силы, но требуют осторожной игры из-за штрафа к здоровью.',
'У каждого персонажа есть свой пассивный бонус и тактический навык — изучите карточки во вкладке «Скины».',
'Поставьте ★ в правом верхнем углу карточки оружия, чтобы закрепить любимые стволы вверху Арсенала.',
'В «Настройках» можно переназначить любые клавиши на ПК или перетащить и увеличить кнопки на экране телефона.',
'На сенсорном экране можно менять слоты оружия вторым или третьим пальцем прямо во время бега и стрельбы.',
'В «Бестиарии» (вкладка «Статистика») описания способностей врагов и боссов открываются по мере их изучения в бою.',
'Выстрел из Криогана «Абсолютный ноль» способен потушить даже горящий костёр.',
'В «Штурме здания» используйте бетонные стены как укрытие от плевков и пуль — но помните, что рельсотрон пробивает перегородки.',
'Будьте осторожны с тяжёлым вооружением внутри закрытого комплекса — обрушить перекрытия проще, чем кажется.',
'Нажмите на любого игрока в таблице лидеров, чтобы увидеть, с каким оружием и персонажем он поставил рекорд.',
'Добавьте друзей по коду во вкладке «Друзья», чтобы соревноваться в личной таблице и сравнивать графики убийств.',
'В любую секунду боя можно нажать паузу — прогресс автоматически сохраняется, и вы сможете продолжить позже.',
'Толкнув взрывную бочку битой или силовым щитом, можно отправить её прямо в гущу толпы.',
'Нажмите SHIFT, чтобы применить тактический навык и переломить исход схватки.',
'Элитные враги светятся золотом и дают больше наград.',
'В режиме «База» стройте укрепления днём, а крафтите оружие и плавьте руду у верстака и печи до наступления ночи.'
];
const xpNeed=l=>60+28*l+3.5*l*l,curSkin=()=>SMAP[S.skin]||SKINS[0];
function wUnlocked(w,acc){if(!acc&&isAdmin())return true;const a=acc||S.account||{level:1,bosses:0};return (a.level||1)>=w.lvl&&(a.bosses||0)>=(w.boss||0);}
function skUnlocked(s,acc){if(!acc&&isAdmin())return true;const a=acc||S.account||{level:1,kills:0,bosses:0};return (a.level||1)>=s.lvl&&(a.kills||0)>=(s.kills||0)&&(a.bosses||0)>=(s.boss||0);}
function reqText(o){const p=[];if(o.lvl)p.push('ур. '+o.lvl);if(o.kills)p.push(o.kills+' убийств');if(o.boss)p.push(o.boss+' босса');return p.join(' · ');}
function skillProgress(sk,acc){const a=acc||S.account||{},byWeapon=a.byWeapon||{};let cur=0;
for(const id of sk.reqWeapons||[]){const w=WMAP[id];if(w)cur+=Number(byWeapon[w.name]||0);}
return {cur,need:sk.reqKills||0,bossCur:Number(a.bosses||0),bossNeed:sk.reqBoss||0};}
function skillUnlocked(sk,acc){if(!sk)return false;if(!acc&&isAdmin())return true;if(!sk.reqKills)return true;const p=skillProgress(sk,acc);
return p.cur>=sk.reqKills&&(!sk.reqBoss||p.bossCur>=sk.reqBoss);}
function skillReqText(sk){if(!sk||!sk.reqKills)return 'открыт сразу';const p=skillProgress(sk);
const names=(sk.reqWeapons||[]).map(id=>WMAP[id]?WMAP[id].name:id);
const list=names.length>1?names.slice(0,-1).join(', ')+' или '+names[names.length-1]:names[0]||'';
return p.cur+' / '+p.need+' уб. ('+list+')'+(p.bossNeed?' · '+p.bossCur+' / '+p.bossNeed+' боссов':'');}
function checkSkillUnlocks(){if(isAdmin())return;const a=S.account;a.unlockedSkills=a.unlockedSkills||{};
for(const sk of SKILLS){if(!sk.reqKills||!skillUnlocked(sk)||a.unlockedSkills[sk.id])continue;
a.unlockedSkills[sk.id]=1;save();A.play('unlock');toast('⚡ Открыт тактический навык: '+sk.name,3.5);}}
function addXp(n){const a=S.account;a.xp+=Math.round(n);let ups=0,q=[];
while(a.xp>=xpNeed(a.level)){a.xp-=xpNeed(a.level);a.level++;ups++;
WEAPONS.filter(w=>w.lvl===a.level&&!w.boss).forEach(w=>q.push('🔓 Оружие: '+w.name));
SKINS.filter(s=>s.lvl===a.level&&!s.kills&&!s.boss).forEach(s=>q.push('🎭 Скин: '+s.name));}
if(a.level>=100)grantAch('lvl100');
if(ups){A.play('lvl');vib([25,30,45]);if(run){BAN('УРОВЕНЬ '+a.level+'!','Аккаунт стал сильнее','#3fd6ff');burst(player.x,player.y,'heal',20,140,.9,6,'#3fd6ff');}
q.forEach((m,i)=>setTimeout(()=>toast(m,3),400+i*900));save();}}
function grantAch(id){const a=S.account;if(a.ach[id])return;const d=ACH.find(x=>x.id===id);if(!d)return;a.ach[id]=1;A.play('ach');if(d.secret)A.play('secretAch');toast(d.secret?'🔮 Секретное достижение: '+d.n:'🏆 Достижение: '+d.n,d.secret?3.5:3);save();}
function checkKillUnlocks(){SKINS.forEach(s=>{if(s.kills&&S.account.kills===s.kills&&S.account.level>=s.lvl&&S.account.bosses>=(s.boss||0)){A.play('unlock');toast('🎭 Открыт скин: '+s.name,3);}});}
function checkBossUnlocks(){WEAPONS.forEach(w=>{if(w.boss&&S.account.bosses===w.boss&&S.account.level>=w.lvl){A.play('unlock');toast('🔓 Открыто оружие: '+w.name,3);}});
SKINS.forEach(s=>{if(s.boss&&S.account.bosses===s.boss&&S.account.level>=s.lvl&&S.account.kills>=(s.kills||0)){A.play('unlock');toast('🎭 Открыт скин: '+s.name,3);}});}

// SEC: none. config.js — клиентские константы/утилиты.
// SEC-SERVER: md5 здесь используется только для подписи/интегрити на клиенте; сервер обязан использовать криптостойкий HMAC и не доверять клиентской подписи как единственной защите.
