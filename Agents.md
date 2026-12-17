# AGENTS.md — Мёртвые земли: Арсенал

## Архитектура и общие правила
- Vanilla JS (глобальные скрипты без сборщика) + HTML5 Canvas (`index.html`) + CSS (`css/style.css`).
- Сервис-воркер `sw.js` кэширует все файлы по списку `ASSETS` — при добавлении/переименовании/удалении любого файла обязательно обновляй `ASSETS` и версию `CACHE` в `sw.js` (сейчас `deadlands-arsenal-v2.4.0`).
- Все модули подключаются обычными `<script>` в строгом порядке из `index.html`; глобальные функции/переменные доступны между файлами в рамках этого порядка.
- Старые монолитные файлы (`js/config.js`, `js/audio.js`, `js/map.js`, `js/world.js`, `js/build.js`, `js/net.js`, `js/render/world.js`, `js/render/characters.js`) удалены и разбиты по папкам ниже.

## Структура `js/`
- `js/utils.js` — `fmtTime` (форматирование времени).
- `js/config/`:
  - `weapons.js` — математика/хелперы (`clamp`, `rand`, `randi`, `dist2`, `easeOut`, `mulberry32`, `hash2`, `vnoise`, `esc`, `rr`, `md5`, `TAU`), `WEAPONS`, `WMAP`, `isSlot3Weapon`, `DIFFS`, `SKILLS`, `SKILL_MAP`, `curSkill`, `CREATOR_CARD`.
  - `enemies.js` — типы врагов `ET`, боссы `BOSSES`, `BESTIARY_INFO`, улучшения `UPG`, редкости `RAR`.
  - `skins.js` — `SKINS`, `SMAP`, достижения `ACH`, советы `TIPS`, прогрессия и разблокировки (`xpNeed`, `addXp`, `wUnlocked`, `skUnlocked`, `reqText`, `skillUnlocked`, `skillProgress`, `skillReqText`, `grantAch`, `checkKillUnlocks`, `checkBossUnlocks`).
- `js/sprites.js` — загрузка пиксельных спрайт-листов скинов (`SPRITES.loadSkin`, `SPRITES.getSkin`, `SPRITES.loadArms`, `SPRITES.getArms`) и менеджер будущих 2D-спрайтов (`SPRITES.flora`, `SPRITES.structures`, `loadFlora`/`getFlora`, `loadStructure`/`getStructure`; пока PNG нет — возвращают `null`).
- `js/state.js` — Supabase API и `SB_HEADERS`, `localStorage`-сейвы (`S`), профили, админ-сессия, оффлайн-очередь, глобальные массивы/переменные сущностей (`W`, `seed`, `wTime`, `player`, `run`, `hurtFx`, `partCap` и др.).
- `js/audio/`:
  - `engine.js` — ядро WebAudio (`A`, `initAudio`, мастер-шина, `A.ctx`, `A.muted`, задержка).
  - `sfx.js` — синтез звуковых эффектов (`A.play`, `A.groan`).
  - `music.js` — фоновая музыка (`A.music`).
- `js/net/`:
  - `lobby.js` — Supabase Realtime-клиент, создание/поиск/покидание комнат, presence и `NET.peers`, пинги, синхронизация игроков и их действий (`p_state`, `p_fire`, `p_beam`, `p_melee`, `p_nade`, `p_special_shot`, `p_airstrike`, `raid_floor`, `raid_cs`, `match_start`, `coop_over`, `coop_upg`, `ping_mark`), ядро объекта `NET` (`tick`, `interpolate`, `send`, `renderLobby`, `createRoom`, `joinRoom`, `leaveRoom`, `toggleReady`, `startCoopMatch`).
  - `sync.js` — хост/гость-синхронизация врагов (`netOnESnap`, `netSendEnemySnapshot`, `NET.syncTick`), урона (`netOnPHurt`, `netOnPDown`), эффектов (`fx_explode`, `fx_vortex`), лута и пропсов (`pickup_spawn`, `pickup_take`, `prop_break`), построек/ресурсов/крафта/ремонта/турелей базы (`netBaseSyncPayload`, `netSendBaseSyncNow`, `b_*`), `netAttachSync`, `NET.interpolateEnemies`.
- `js/world/`:
  - `chunks.js` — биомы, высоты, генерация чанков (`chunkAt`, `tryChunkAt`, `prewarmChunk`), пулы канвасов, коллизии и физика (`moveEnt`, `eachSolid`, `isSolidRect`, `solidClosest`, `solidNormal`).
  - `poi.js` — точки интереса и планировки (`POI_TEMPLATES`, `poiLayout`, `getPoi`, `nearbyPoi`).
  - `roads.js` — дороги/мосты (`buildRoadEdge`, `roadQuery`, `drawRoadNetwork`).
  - `raid.js` — геометрия «Штурма» (`buildRaidFloor`, `resolveWallCircle`, `raidSpawnPoint`).
- `js/build/`:
  - `place.js` — режим строительства базы, сетка, `STRUCT_DEFS`/`STRUCT_BY_ID`, коллизии и установка/ремонт/разбор/уничтожение построек, `updateStructures`, отрисовка построек и призрака (`drawStructure`, `drawBuildGhost`, `drawBuildPanel`), общие хелперы (`buildDims`, `structDims`, `canAfford`, `payCost`, `costText`, `structById`, `RES_ICON`, `BUILD_FONT`).
  - `craft.js` — плавильная печь, верстак, рецепты и крафт (`CRAFT_RECIPES`, `initBaseCraftUI`, `openFurnace`, `openWorkbench`, `renderFurnaceModal`, `renderWorkbench`, `enqueueSmelt`, `craftStart`, `craftWeapon`, модалки базы).
- `js/entities/`:
  - `fx.js` — частицы, лужи, авиаудары (`dropNuke`, `dropOrbital`), ресурсы базы (`RES_LABEL`, `RES_COL`, `addResource`), всплывающие тексты/баннеры (`FL`, `BAN`).
  - `player.js` — статы (`recalc`), спавн игрока, `initRun`/`initDemo`, логика этажей штурма (`setupRaidFloor`, `updateRaidFloor`, `startRaidCutscene`), хелперы хватки гончей/союзников.
  - `weapons.js` — стрельба, перезарядка, ближний бой (`executeMeleeHit`, `swingMelee`), гранаты, взрывы, вихри, рэйл/тесла (`fireRail`, `fireTesla`), взаимодействие оружия с пропсами, рывок/навык (`tryDash`).
  - `combat.js` — спавн/урон/смерть врагов и боссов (`makeEnemy`, `makeBoss`, `spawnEnemy`, `spawnBoss`, `hurtEnemy`, `killEnemy`), урон игроку (`damagePlayer`), прицеливание и дроп.
  - `waves.js` — волны (`startWave`, `waveDone`, `nextWave`), карточки улучшений (`openUpgrade`), ИИ боссов (`updateBoss`), погода/время суток (`darkness`, `ambient`).
- `js/render/`:
  - `weapons.js` — векторная отрисовка пушек, ближнего боя и гранат (`drawGun`, `drawMelee`, `drawNadeIcon`).
  - `player.js` — персонаж, скины, анимации спавна/феникса/подъёма, союзники (`drawDude`, `drawPlayer`, `drawAlly`, `drawPings`).
  - `enemies.js` — враги, статус-ауры и кэш отрисовки (`drawEnemy`, `drawEnemySmart`, `drawStatusAuras`).
  - `bosses.js` — отрисовка боссов и их рук/механик (`drawBoss`).
  - `flora.js` — деревья, кактусы, кусты, листья, камни и кроны (`drawTree*`, `drawCactus*`, `drawBoulder`, `drawBush*`, `drawLeafPile`, `drawCanopy`, `paintCanopy`, `drawStump`).
  - `props.js` — бочки, ящики, лампы, костры, верстаки, палатки, костровища, поленницы (`drawBarrel`, `drawCrate`, `drawLamp`, `drawFire`, `drawBench`, `drawTent`, `drawFirepit`, `drawWoodpile`).
  - `structures.js` — стены, парапеты, колодцы, руины/аванпосты и пропсы мира (`drawWall`, `drawParapet`, `drawWell`, `drawRuin*`, `drawOutpost*`, `drawObj`).
  - `chunks-bake.js` — общие константы и кэш спрайтов (`sprBounds`, `stillObj`, `objStamp`, `safeRenderItem`, `sprPut`, `sprDraw`, `fxSpr`, `fxDraw`), запекание слоёв чанка (`BAKE_*`, `bakeLayerPrep`, `bakeChunk`) и общие рендер-хелперы (`drawHostage*`, `drawGren`, `drawPickup`, `drawParts`, `drawDomes`, `drawDieFx`).
  - `raid.js` — интерьеры этажей штурма, терминалы/сейф, вертолёт и катсцены (`drawRaidFloor`, `drawRaidCutscene`).
  - `hud.js` — интерфейс боя (`drawHUD`), радар, указатели союзников и пингов (`drawAllyPointers`, `drawPingPointers`).
  - `previews.js` — превью иконок оружия, скинов, аватаров и портретов бестиария (`gunIcon`, `skinPrev`, `skinAvatar`, `bestiaryPortrait`).
  - `core.js` — главный рендер `draw()`, освещение `drawLight()`, сортировка видимых объектов.
- `js/input.js` — клавиатура, мышь, сенсорные стики, бинды и горячие клавиши.
- `js/main/`:
  - `base-cycle.js` — цикл дня/ночи на базе (`startBaseNight`, `updateBaseCycle`), механика гарпуна (`harpoonHook`, `harpoonRelease`, `harpoonPull`) и хватки/укуса гончей (`latchHound`, `releaseHound`, `updateHoundLatch`).
  - `loop.js` — общие глобалы/настройки и хелперы (`SECRETS`, `$safe`, `stubEl`, `isBaseRun`, `piercesRaidWalls`, `reflectAtWall`, качество и бинды) и основной физический шаг игры `step(dt)`.
  - `tutorial.js` — обучение (`MENU_TUT`, `COMBAT_TUT`, `DIFF_TUT`, `showTutBox`, `startMenuTour`, `beginCombatTutorial`, `updateCombatTutorial`, обработчики кнопок и подсказок).
  - `hub.js` — экраны/оверлеи, вкладки меню (Игра, Арсенал, Скины, Статистика, Бестиарий, Настройки), рендер меню, биндов и сенсорного редактора, сейф-код.
  - `admin.js` — админ-панель (`ADMIN_TIME`, `syncAdminUI`, `adminNeedRun`, `adminRefreshViews`, `closeProfileOverlays`, `onProfileChanged`, `closeAdminPass`, `openAdminPass`, `activateAdmin`, обработчики `#adminPanel` и `#adminPassModal`).
  - `social.js` — лидерборды, страны, друзья, локальные рекорды, профили, импорт/экспорт записей.
  - `boot.js` — HUD-слоты (`buildSlots`, `syncHUD`), старт/пауза/конец забега (`startGame`, `pauseGame`, `resumeGame`, `finishRun`), кооп-лобби, DOM-обработчики кнопок, `resize`, `frame`/`requestAnimationFrame`.

## Точный порядок `<script>` в `index.html`
1. `js/utils.js`
2. `js/config/weapons.js`
3. `js/config/enemies.js`
4. `js/config/skins.js`
5. `js/sprites.js`
6. CDN `https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2`
7. `js/state.js`
8. `js/net/lobby.js`
9. `js/net/sync.js`
10. `js/audio/engine.js`
11. `js/audio/sfx.js`
12. `js/audio/music.js`
13. `js/world/chunks.js`
14. `js/world/poi.js`
15. `js/world/roads.js`
16. `js/world/raid.js`
17. `js/build/place.js`
18. `js/build/craft.js`
19. `js/entities/fx.js`
20. `js/entities/player.js`
21. `js/entities/weapons.js`
22. `js/entities/combat.js`
23. `js/entities/waves.js`
24. `js/render/weapons.js`
25. `js/render/player.js`
26. `js/render/enemies.js`
27. `js/render/bosses.js`
28. `js/render/flora.js`
29. `js/render/props.js`
30. `js/render/structures.js`
31. `js/render/chunks-bake.js`
32. `js/render/raid.js`
33. `js/render/hud.js`
34. `js/render/previews.js`
35. `js/render/core.js`
36. `js/input.js`
37. `js/main/base-cycle.js`
38. `js/main/loop.js`
39. `js/main/tutorial.js`
40. `js/main/hub.js`
41. `js/main/admin.js`
42. `js/main/social.js`
43. `js/main/boot.js`

## Стандарт спрайт-листов скинов (`assets/skins/<id>.png`)
- Размер `512x768 px` — 8 столбцов × 12 строк, клетка `64x64 px`.
- Строки 0–7 — направления (→ ↘ ↓ ↙ ← ↖ ↑ ↗): 0–1 стойка, 2–5 ходьба, 6–7 стрельба.
- Строка 8 — рывок (4 направления × 2 кадра).
- Строка 9 — смерть (8 кадров).
- Строка 10 — кооп: кадры 0–3 нокдаун, кадры 4–7 подъём союзника.
- Строка 11 — победа (8 кадров, без оружия в руках).
- Генератор-шаблон: `sprite-template.html`.
- Заготовки будущих 2D-спрайтов: `assets/flora/<id>.png` и `assets/structures/<id>.png` (менеджер в `js/sprites.js`, пока файлов нет — `getFlora`/`getStructure` возвращают `null`).

## Строгие правила экономии контекста для агента
1. **НЕ читай файлы целиком.** Сначала найди нужную функцию или ID через `grep`/`Select-String`, затем читай только диапазон ±60 строк (для больших файлов — точечные окна по границам функций).
2. **Игнорируй** `.git/`, `.vscode/`, `.tmp_bake/`, `manifest.json`, PNG/SVG иконки и сгенерированные артефакты.
3. **Не трогай** `sw.js` и `index.html`, если не менялся список файлов; при изменении списка синхронно правь `index.html` и `ASSETS`/`CACHE` в `sw.js`.
4. Делай точечные правки строго в целевом модуле, не переписывай соседние файлы без необходимости.
5. При механическом разделении больших файлов проверяй синтаксис (`node --check`) и границы перенесённых функций.
