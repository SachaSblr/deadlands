"use strict";

let structures = [];
let buildMode = { active: false, idx: 0, rot: 0, gx: 0, gy: 0, valid: false, reason: '' };
const BUILD_GRID = 36;

const STRUCT_DEFS = [
  { id: 'wood_wall', name: 'Деревянная стена', icon: '🪵', w: 68, h: 20, solid: true, maxhp: 320, cost: { wood: 15 }, repairCost: { wood: 2 }, desc: 'Базовое укрытие' },
  { id: 'stone_wall', name: 'Каменная стена', icon: '🧱', w: 68, h: 22, solid: true, maxhp: 950, cost: { stone: 20, wood: 5 }, repairCost: { stone: 2 }, desc: 'Выдержит даже таран громилы' },
  { id: 'spikes', name: 'Колючие шипы', icon: '🌵', w: 56, h: 56, solid: false, maxhp: 260, cost: { wood: 10, stone: 5 }, repairCost: { wood: 2 }, desc: 'Замедляют и ранят проходящих врагов' },
  { id: 'workbench', name: 'Верстак', icon: '🛠', w: 54, h: 36, solid: true, maxhp: 500, cost: { wood: 25, stone: 15 }, repairCost: { wood: 3 }, desc: 'Крафт оружия, патронов и аптечек [E]' },
  { id: 'furnace', name: 'Плавильная печь', icon: '🔥', w: 48, h: 48, solid: true, maxhp: 600, cost: { stone: 30, wood: 10 }, repairCost: { stone: 3 }, desc: 'Плавка руды в слитки [E]' },
  { id: 'turret', name: 'Авто-турель', icon: '🔫', w: 36, h: 36, solid: true, maxhp: 400, cost: { ingot: 12, chip: 3 }, repairCost: { ingot: 1 }, desc: 'Автоматически расстреливает зомби' },
  { id: 'campfire', name: 'Костёр-маяк', icon: '🏕', w: 42, h: 42, solid: false, maxhp: 350, cost: { wood: 15, stone: 10 }, repairCost: { wood: 2 }, desc: 'Освещает базу ночью и лечит союзников рядом' }
];
const STRUCT_BY_ID = {};
for (const d of STRUCT_DEFS) STRUCT_BY_ID[d.id] = d;
const RES_ICON = { wood: '🪵', stone: '🪨', ore: '⛏️', ingot: '🔥', chip: '🔌', cloth: '🧬' };
const BUILD_FONT = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';

const SMELT_TIME = 4.0;
const SMELT_ORE = 2;
const SMELT_WOOD = 1;

const CRAFT_CATS = [
  ['consumable', '💊 Расходники'],
  ['tier1', '🔫 Оружие I'],
  ['tier2', '⚡ Оружие II'],
  ['tier3', '🌌 Оружие III']
];

const CRAFT_RECIPES = [
  { id: 'medkit', cat: 'consumable', kind: 'consumable', icon: '💊', name: 'Полевая аптечка', desc: 'Восстанавливает +50 HP. При полном HP даёт +100 очков.', cost: { cloth: 4, wood: 2 } },
  { id: 'ammo_pack', cat: 'consumable', kind: 'consumable', icon: '📦', name: 'Ящик патронов', desc: 'Пополняет боезапас всех трёх слотов на +50% от максимума.', cost: { ingot: 2, stone: 4 } },
  { id: 'nade_frag', cat: 'consumable', kind: 'consumable', icon: '💣', name: 'Гранаты РГД (×4)', desc: 'Экипирует гранаты в слот 3 или добавляет +4 к запасу.', cost: { ingot: 2, cloth: 2 }, weapon: 'nade' },
  { id: 'nade_molotov', cat: 'consumable', kind: 'consumable', icon: '🔥', name: 'Коктейль Молотова (×4)', desc: 'Экипирует молотов в слот 3 или добавляет +4 к запасу.', cost: { cloth: 3, wood: 4 }, weapon: 'molotov' },
  { id: 'nade_cryo', cat: 'consumable', kind: 'consumable', icon: '❄️', name: 'Крио-граната (×4)', desc: 'Экипирует крио-гранаты в слот 3 или добавляет +4 к запасу.', cost: { ingot: 2, chip: 1 }, weapon: 'cryonade' },

  { id: 'smg', cat: 'tier1', kind: 'weapon', weapon: 'smg', name: 'ПП «Вихрь»', cost: { ingot: 4, wood: 10 } },
  { id: 'shotgun', cat: 'tier1', kind: 'weapon', weapon: 'shotgun', name: 'Дробовик «Кабан»', cost: { ingot: 5, wood: 12 } },
  { id: 'machete', cat: 'tier1', kind: 'weapon', weapon: 'machete', name: 'Мачете «Хищник»', cost: { ingot: 3, wood: 6 } },
  { id: 'crossbow', cat: 'tier1', kind: 'weapon', weapon: 'crossbow', name: 'Арбалет «Оса»', cost: { ingot: 4, wood: 15, cloth: 3 } },

  { id: 'ak', cat: 'tier2', kind: 'weapon', weapon: 'ak', name: 'АК «Тайга»', cost: { ingot: 8, wood: 10, chip: 1 } },
  { id: 'm4', cat: 'tier2', kind: 'weapon', weapon: 'm4', name: 'М4 «Фантом»', cost: { ingot: 9, chip: 2 } },
  { id: 'lmg', cat: 'tier2', kind: 'weapon', weapon: 'lmg', name: 'Пулемёт «Шквал»', cost: { ingot: 12, chip: 2 } },
  { id: 'sniper', cat: 'tier2', kind: 'weapon', weapon: 'sniper', name: 'СВД «Гюрза»', cost: { ingot: 10, chip: 2 } },
  { id: 'flame', cat: 'tier2', kind: 'weapon', weapon: 'flame', name: 'Огнемёт «Дракон»', cost: { ingot: 10, chip: 2, cloth: 6 } },
  { id: 'rpg', cat: 'tier2', kind: 'weapon', weapon: 'rpg', name: 'РПГ «Молот»', cost: { ingot: 12, chip: 3 } },

  { id: 'rail', cat: 'tier3', kind: 'weapon', weapon: 'rail', name: 'Рельса «Гаусс»', cost: { ingot: 16, chip: 5 } },
  { id: 'plasma', cat: 'tier3', kind: 'weapon', weapon: 'plasma', name: 'Плазма «Квазар»', cost: { ingot: 16, chip: 5 } },
  { id: 'tesla', cat: 'tier3', kind: 'weapon', weapon: 'tesla', name: 'Тесла «Гроза»', cost: { ingot: 15, chip: 5 } },
  { id: 'cryo', cat: 'tier3', kind: 'weapon', weapon: 'cryo', name: 'Криоган «Мороз»', cost: { ingot: 14, chip: 4 } },
  { id: 'lightsaber', cat: 'tier3', kind: 'weapon', weapon: 'lightsaber', name: 'Лазерный меч «Солярис»', cost: { ingot: 20, chip: 7, cloth: 10 } },
  { id: 'nova', cat: 'tier3', kind: 'weapon', weapon: 'nova', name: 'Аннигилятор «Нова»', cost: { ingot: 25, chip: 8, cloth: 12 } }
];

let activeFurnaceId = null;
let activeWorkbenchId = null;
let wbCat = 'consumable';
let wbPending = null;
let wbResSig = '';

function buildDims(def, rot) {
  const swapped = !!rot;
  return { w: swapped ? def.h : def.w, h: swapped ? def.w : def.h };
}
function structDims(s) {
  return s.rot ? { w: s.h, h: s.w } : { w: s.w, h: s.h };
}
function canAfford(cost) {
  if (!run || !run.res || !cost) return true;
  for (const k in cost) if ((run.res[k] || 0) < cost[k]) return false;
  return true;
}
function payCost(cost) {
  if (!run || !run.res) return;
  for (const k in cost) run.res[k] = Math.max(0, (run.res[k] || 0) - cost[k]);
}
function costText(cost, spaced) {
  const out = [];
  for (const k in cost) out.push((RES_ICON[k] || k) + (spaced ? ' ' : '') + cost[k]);
  return out.join(spaced ? '  ' : ' ');
}
function nearestStructure(range) {
  if (!player || !structures.length) return null;
  const r2 = (range || 75) * (range || 75);
  let best = null, bd = r2;
  for (const s of structures) {
    if (s.hp <= 0) continue;
    const d = dist2(player.x, player.y, s.x, s.y);
    if (d < bd) { bd = d; best = s; }
  }
  return best;
}

function toggleBuildMode(force) {
  if (!isBaseRun() || mode !== 'play' || !player || player.downed || player.dead) return;
  const want = force === undefined ? !buildMode.active : !!force;
  buildMode.active = want;
  if (want) {
    mouse.down = false;
    firePressed = false;
    updateBuildGhost();
  }
  A.play('click');
}

function syncBuildTouchButtons() {
  const show = typeof isTouch !== 'undefined' && isTouch && isBaseRun() && mode === 'play';
  const b = document.getElementById('btnBuild'), r = document.getElementById('btnRepair');
  if (b) b.style.display = show ? 'flex' : 'none';
  if (r) r.style.display = show ? 'flex' : 'none';
}

function placementBlocked(def, gx, gy, rot) {
  const dims = buildDims(def, rot);
  const hw = dims.w / 2, hh = dims.h / 2;
  const pts = [[0, 0], [-hw, -hh], [hw, -hh], [-hw, hh], [hw, hh], [0, -hh], [0, hh], [-hw, 0], [hw, 0]];
  for (const p of pts) if (isWater(gx + p[0], gy + p[1])) return true;
  for (const p of pts) {
    let hit = false;
    eachSolid(gx + p[0], gy + p[1], 3, () => { hit = true; return true; });
    if (hit) return true;
  }
  for (const s of structures) {
    if (s.hp <= 0) continue;
    const sd = structDims(s);
    if (Math.abs(s.x - gx) < (sd.w + dims.w) / 2 + 2 && Math.abs(s.y - gy) < (sd.h + dims.h) / 2 + 2) return true;
  }
  for (const lp of allLivingPlayers()) {
    const lr = lp.r || 13;
    if (Math.abs(lp.x - gx) < hw + lr && Math.abs(lp.y - gy) < hh + lr) return true;
  }
  for (const e of enemies) {
    if (e.dead || e.spawnT > 0) continue;
    if (Math.abs(e.x - gx) < hw + e.r && Math.abs(e.y - gy) < hh + e.r) return true;
  }
  return false;
}

function updateBuildGhost() {
  if (!buildMode.active || !player) return;
  const def = STRUCT_DEFS[buildMode.idx] || STRUCT_DEFS[0];
  const dims = buildDims(def, buildMode.rot);
  let wx, wy;
  if (typeof isTouch !== 'undefined' && isTouch) {
    wx = player.x + Math.cos(player.dir) * 75;
    wy = player.y + Math.sin(player.dir) * 75;
  } else {
    wx = (mouse.x - W / 2) / ZOOM + cam.x;
    wy = (mouse.y - H / 2) / ZOOM + cam.y;
  }
  const gx = Math.round(wx / BUILD_GRID) * BUILD_GRID;
  const gy = Math.round(wy / BUILD_GRID) * BUILD_GRID;
  buildMode.gx = gx; buildMode.gy = gy;
  let valid = true, reason = '';
  if (Math.hypot(gx - player.x, gy - player.y) > 230) {
    valid = false; reason = 'Слишком далеко';
  } else if (!canAfford(def.cost)) {
    valid = false; reason = 'Не хватает ресурсов';
  } else if (placementBlocked(def, gx, gy, buildMode.rot)) {
    valid = false; reason = 'Место занято';
  }
  buildMode.valid = valid;
  buildMode.reason = reason;
}

function makeStructureObject(def, gx, gy, rot) {
  return {
    id: uid(), type: def.id, x: gx, y: gy,
    w: def.w, h: def.h, rot: rot || 0, hp: def.maxhp, maxhp: def.maxhp,
    flash: 0, cd: 0, dir: 0, smelting: 0, oreQueue: 0, smeltT: 0
  };
}

function hostTryPlaceStructure(type, gx, gy, rot) {
  if (!isBaseRun() || !run || !run.res) return false;
  const def = STRUCT_BY_ID[type];
  if (!def) return false;
  if (!canAfford(def.cost)) return false;
  if (placementBlocked(def, gx, gy, rot)) return false;
  const dims = buildDims(def, rot);
  payCost(def.cost);
  const s = makeStructureObject(def, gx, gy, rot);
  structures.push(s);
  const stony = !!def.cost.stone || !!def.cost.ingot;
  A.play(stony ? 'mineRock' : 'chopWood');
  burst(gx, gy + dims.h * 0.25, 'dirt', 10, 150, .55, 4, stony ? '#9aa7b0' : '#8a6238');
  if (stony) burst(gx, gy, 'spark', 8, 190, .4, 2.6, '#ffd23f');
  LT(gx, gy, 100, .7, .18);
  flash(.1, '#8dff3a');
  FL(gx, gy - dims.h / 2 - 12, def.icon + ' ' + def.name, '#8dff3a');
  updateBuildGhost();
  if (typeof NET !== 'undefined' && NET.active && NET.isHost && typeof NET.send === 'function') {
    NET.send('b_struct_add', { s, res: run.res });
  }
  return true;
}

function tryPlaceStructure() {
  if (!buildMode.active || !player) return;
  const def = STRUCT_DEFS[buildMode.idx] || STRUCT_DEFS[0];
  updateBuildGhost();
  if (!buildMode.valid) {
    A.play('dry');
    FL(buildMode.gx, buildMode.gy - 20, buildMode.reason || 'Нельзя строить', '#ff4757');
    return;
  }
  if (typeof NET !== 'undefined' && NET.active && !NET.isHost && isBaseRun()) {
    if (typeof NET.send === 'function') {
      NET.send('b_place_req', { id: currentPlayerKey(), type: def.id, x: buildMode.gx, y: buildMode.gy, rot: buildMode.rot });
    }
    A.play('click');
    return;
  }
  hostTryPlaceStructure(def.id, buildMode.gx, buildMode.gy, buildMode.rot);
}

function repairStructureOnHost(s, silent) {
  if (!s) return false;
  const def = STRUCT_BY_ID[s.type];
  if (!def) return false;
  if (s.hp >= s.maxhp) return false;
  if (!def.repairCost || !canAfford(def.repairCost)) {
    if (!silent) {
      A.play('dry');
      FL(s.x, s.y - 24, 'Не хватает ресурсов', '#ff4757');
    }
    return false;
  }
  payCost(def.repairCost);
  s.hp = Math.min(s.maxhp, s.hp + 120);
  FL(s.x, s.y - 24, '+120 HP 🔧', '#46e08a');
  A.play('ready');
  burst(s.x, s.y - 8, 'heal', 8, 80, .6, 4, '#46e08a');
  LT(s.x, s.y, 70, .45, .12);
  updateBuildGhost();
  if (typeof netSendBaseSyncNow === 'function') netSendBaseSyncNow();
  return true;
}

function repairOrInteractStructure() {
  if (!isBaseRun() || mode !== 'play' || !player) return;
  const s = nearestStructure(75);
  if (!s) return;
  const def = STRUCT_BY_ID[s.type];
  if (!def) return;
  if (s.hp < s.maxhp) {
    if (typeof NET !== 'undefined' && NET.active && !NET.isHost && isBaseRun()) {
      if (!def.repairCost || !canAfford(def.repairCost)) {
        A.play('dry');
        FL(s.x, s.y - 24, 'Не хватает ресурсов', '#ff4757');
        return;
      }
      if (typeof NET.send === 'function') NET.send('b_repair_req', { structId: s.id });
      A.play('click');
      return;
    }
    repairStructureOnHost(s);
    return;
  }
  if (s.type === 'workbench' || s.type === 'furnace') {
    if (s.type === 'workbench') openWorkbench(s); else openFurnace(s);
  } else {
    A.play('click');
    FL(s.x, s.y - 24, 'Постройка в порядке', '#9db498');
  }
}
function structById(id) {
  for (const s of structures) if (s.id === id) return s;
  return null;
}
function isBaseModalOpen() {
  const f = document.getElementById('furnaceModal');
  const w = document.getElementById('workbenchModal');
  return !!((f && f.classList.contains('show')) || (w && w.classList.contains('show')));
}
function isWorkbenchOpen() {
  const w = document.getElementById('workbenchModal');
  return !!(w && w.classList.contains('show'));
}
function closeFurnaceModal() {
  const m = document.getElementById('furnaceModal');
  if (m) m.classList.remove('show');
  activeFurnaceId = null;
}
function closeWorkbenchModal() {
  const m = document.getElementById('workbenchModal');
  if (m) m.classList.remove('show');
  activeWorkbenchId = null;
  wbPending = null;
}
function closeBaseModals() {
  closeFurnaceModal();
  closeWorkbenchModal();
}
function ensureBaseModalsValid() {
  let closed = false;
  if (activeFurnaceId && !structById(activeFurnaceId)) { closeFurnaceModal(); closed = true; }
  if (activeWorkbenchId && !structById(activeWorkbenchId)) { closeWorkbenchModal(); closed = true; }
  if (closed && typeof toast === 'function') toast('Постройка была разрушена!');
  return closed;
}
function refreshBaseModals() {
  if (activeFurnaceId && typeof structById === 'function') {
    const s = structById(activeFurnaceId);
    if (s) renderFurnaceModal(s);
  }
  if (isWorkbenchOpen()) renderWorkbench();
}
function enterBaseModalLockdown() {
  if (typeof buildMode !== 'undefined') {
    buildMode.active = false;
    buildMode.valid = false;
    buildMode.reason = '';
  }
  if (typeof keys !== 'undefined') keys.clear();
  mouse.down = false;
  if (typeof firePressed !== 'undefined') firePressed = false;
  if (typeof mStick !== 'undefined') {
    mStick = null;
    aStick = null;
  }
}

function renderFurnaceModal(s) {
  if (!s) return;
  const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
  set('furnaceOre', run && run.res ? Math.floor(run.res.ore || 0) : 0);
  set('furnaceWood', run && run.res ? Math.floor(run.res.wood || 0) : 0);
  set('furnaceIngot', run && run.res ? Math.floor(run.res.ingot || 0) : 0);
  const q = Math.max(0, Math.floor(s.oreQueue || 0));
  const t = Math.max(0, Number(s.smeltT) || 0);
  const pct = q > 0 ? clamp(t / SMELT_TIME, 0, 1) : 0;
  const bar = document.getElementById('furnaceProgBar');
  if (bar) bar.style.width = (pct * 100).toFixed(1) + '%';
  const txt = document.getElementById('furnaceQueueTxt');
  if (txt) txt.textContent = 'В очереди: ' + q + ' слитков · осталось ' + (q > 0 ? Math.ceil(SMELT_TIME - t) : 0) + ' с';
}

function doSmeltEnqueue(s, want) {
  if (!s || want <= 0 || !run || !run.res) return false;
  run.res.ore = Math.max(0, (run.res.ore || 0) - want * SMELT_ORE);
  run.res.wood = Math.max(0, (run.res.wood || 0) - want * SMELT_WOOD);
  s.oreQueue = (s.oreQueue || 0) + want;
  if (!(s.smeltT >= 0)) s.smeltT = 0;
  return true;
}
function hostEnqueueSmelt(structId, count) {
  if (!isBaseRun() || !run || !run.res) return false;
  const s = structById(structId);
  if (!s) return false;
  const maxN = Math.min(
    Math.floor((run.res.ore || 0) / SMELT_ORE),
    Math.floor((run.res.wood || 0) / SMELT_WOOD)
  );
  const want = Math.min(Math.max(0, Math.floor(Number(count)) || 0), maxN);
  if (want <= 0) return false;
  doSmeltEnqueue(s, want);
  A.play('click');
  FL(s.x, s.y - 26, '🔥 +' + want + ' в очередь', '#ffb020');
  if (typeof netSendBaseSyncNow === 'function') netSendBaseSyncNow();
  return true;
}
function enqueueSmelt(times) {
  if (!isBaseRun() || !run || !run.res) return;
  const s = structById(activeFurnaceId);
  if (!s) { A.play('dry'); return; }
  const maxN = Math.min(
    Math.floor((run.res.ore || 0) / SMELT_ORE),
    Math.floor((run.res.wood || 0) / SMELT_WOOD)
  );
  const want = times === 'all' ? maxN : Math.min(Math.max(1, Math.floor(times) || 1), Math.max(0, maxN));
  if (typeof NET !== 'undefined' && NET.active && !NET.isHost && isBaseRun()) {
    if (want <= 0) {
      A.play('dry');
      FL(s.x, s.y - 26, 'Нужно 2 ⛏️ + 1 🪵', '#ff4757');
      renderFurnaceModal(s);
      return;
    }
    if (typeof NET.send === 'function') NET.send('b_smelt_req', { structId: activeFurnaceId, count: want });
    A.play('click');
    return;
  }
  if (want <= 0) {
    A.play('dry');
    FL(s.x, s.y - 26, 'Нужно 2 ⛏️ + 1 🪵', '#ff4757');
    renderFurnaceModal(s);
    return;
  }
  doSmeltEnqueue(s, want);
  A.play('click');
  FL(s.x, s.y - 26, '🔥 +' + want + ' в очередь', '#ffb020');
  renderFurnaceModal(s);
  if (typeof netSendBaseSyncNow === 'function') netSendBaseSyncNow();
}

function openFurnace(s) {
  if (!s || !isBaseRun() || mode !== 'play') return;
  enterBaseModalLockdown();
  closeBaseModals();
  activeFurnaceId = s.id;
  renderFurnaceModal(s);
  const m = document.getElementById('furnaceModal');
  if (m) m.classList.add('show');
  A.play('click');
}

function resSignature() {
  if (!run || !run.res) return '';
  return ['wood', 'stone', 'ore', 'ingot', 'chip', 'cloth'].map(k => run.res[k] || 0).join('|');
}
function recipeById(id) {
  for (const r of CRAFT_RECIPES) if (r.id === id) return r;
  return null;
}
function wbWeapon(r) {
  return r && r.weapon && typeof WMAP !== 'undefined' ? (WMAP[r.weapon] || null) : null;
}
function renderWorkbenchResBar() {
  const bar = document.getElementById('wbResBar');
  if (!bar) return;
  const order = ['wood', 'stone', 'ore', 'ingot', 'chip', 'cloth'];
  bar.innerHTML = order.map(k => '<span title="' + (RES_LABEL[k] || k) + '"><i>' + RES_ICON[k] + '</i>' + (run && run.res ? Math.floor(run.res[k] || 0) : 0) + '</span>').join('');
}
function craftCardHTML(r) {
  const w = wbWeapon(r);
  const afford = canAfford(r.cost);
  const icon = w
    ? '<img class="wicon" alt="" src="' + weaponIconURL(w) + '">'
    : '<div class="wb-emoji">' + (r.icon || '📦') + '</div>';
  const cost = Object.keys(r.cost).map(k => {
    const have = run && run.res ? (run.res[k] || 0) : 0;
    const ok = have >= r.cost[k];
    return '<b class="' + (ok ? 'ok' : 'lack') + '">' + RES_ICON[k] + ' ' + have + '/' + r.cost[k] + '</b>';
  }).join('');
  let act;
  if (wbPending === r.id) {
    const slots = isSlot3Weapon(w) ? [2, 1] : [0, 1];
    act = '<div class="wb-slotrow">' + slots.map(sl => '<button class="btn sm wb-slot" data-recipe="' + r.id + '" data-slot="' + sl + '">В слот ' + (sl + 1) + '</button>').join('') + '<button class="btn sm wb-cancel" data-cancel="1" title="Отмена">×</button></div>';
  } else {
    act = '<button class="btn sm wb-craft" data-recipe="' + r.id + '"' + (afford ? '' : ' disabled') + '>Скрафтить</button>';
  }
  const cls = w ? (w.cls === 'energy' ? 'en' : w.cls === 'exotic' ? 'ex' : w.cls === 'boom' ? 'bo' : w.cls === 'melee' ? 'me' : w.cls === 'grenade' ? 'gr' : '') : '';
  return '<div class="wb-card">'
    + '<div class="wb-top"><span class="wb-name">' + esc(r.name) + '</span>'
    + (w ? '<span class="wcls ' + cls + '">' + esc(w.clsN) + '</span>' : '') + '</div>'
    + icon
    + '<div class="wb-desc">' + esc(r.desc || '') + '</div>'
    + '<div class="wb-cost">' + cost + '</div>'
    + act
    + '</div>';
}
function renderWorkbench() {
  if (!run || !run.res) return;
  if (!CRAFT_CATS.some(c => c[0] === wbCat)) wbCat = 'consumable';
  renderWorkbenchResBar();
  const tabs = document.getElementById('wbTabs');
  if (tabs) for (const b of tabs.querySelectorAll('button[data-cat]')) b.classList.toggle('on', b.dataset.cat === wbCat);
  if (wbPending) {
    const pr = recipeById(wbPending);
    if (!pr || !canAfford(pr.cost)) wbPending = null;
  }
  const grid = document.getElementById('wbGrid');
  if (!grid) return;
  grid.innerHTML = CRAFT_RECIPES.filter(r => r.cat === wbCat).map(craftCardHTML).join('');
  wbResSig = resSignature();
}
function updateWorkbenchLive() {
  if (!isWorkbenchOpen()) return;
  if (resSignature() !== wbResSig) renderWorkbench();
}
function equipNade(id) {
  const w = typeof WMAP !== 'undefined' ? WMAP[id] : null;
  if (!w || !run || !Array.isArray(run.loadout)) return;
  const slot = 2;
  if (run.loadout[slot] === id && ws[slot]) {
    const s = ws[slot];
    s.res = Math.min(maxAmmoRes(w), (s.res || 0) + 4);
  } else {
    run.loadout[slot] = id;
    ws[slot] = { ammo: magSize(w), res: Math.min(maxAmmoRes(w), 3), rel: 0, cd: 0 };
  }
  buildSlots();
  selectW(slot);
  if (player) FL(player.x, player.y - 26, 'Гранаты ×4 · слот 3', '#8dff3a', true);
}
function applyConsumableEffect(r) {
  if (!run) return 'ready';
  if (r.id === 'medkit') {
    if (player && !player.dead) {
      if (player.hp < player.maxhp) {
        player.hp = Math.min(player.maxhp, player.hp + 50);
        FL(player.x, player.y - 26, '+50 HP', '#46e08a', true);
        burst(player.x, player.y - 6, 'heal', 10, 80, .6, 4, '#46e08a');
        return 'heal';
      }
      run.score += 100;
      FL(player.x, player.y - 26, '+100 очков', '#ffb020', true);
      return 'up';
    }
    return 'ready';
  }
  if (r.id === 'ammo_pack') {
    let added = 0;
    const lw = loadoutW();
    for (let i = 0; i < ws.length; i++) {
      const w = lw[i], s = ws[i];
      if (!w || !s || s.res === null) continue;
      const mx = maxAmmoRes(w);
      if (s.res < mx) {
        const before = s.res;
        s.res = Math.min(mx, s.res + Math.ceil(mx * 0.5));
        added += s.res - before;
      }
    }
    if (added > 0) {
      if (player) FL(player.x, player.y - 26, '+' + added + ' патр.', '#ffb020', true);
      return 'ammo';
    }
    run.score += 50;
    if (player) FL(player.x, player.y - 26, 'Боезапас полон · +50 очков', '#ffb020');
    return 'up';
  }
  if (r.weapon) {
    equipNade(r.weapon);
    return 'unlock';
  }
  return 'ready';
}
function applyCraftedRecipe(r, slot) {
  if (!r || !run) return;
  if (r.kind === 'weapon') {
    const w = wbWeapon(r);
    if (!w) return;
    if (!Number.isInteger(slot) || slot < 0 || slot > 2) return;
    run.loadout[slot] = w.id;
    ws[slot] = { ammo: magSize(w), res: w.res === null ? null : w.res, rel: 0, cd: 0 };
    wbPending = null;
    buildSlots();
    selectW(slot);
    A.play('unlock');
    if (player) FL(player.x, player.y - 26, w.name + ' · слот ' + (slot + 1), '#8dff3a', true);
    if (isWorkbenchOpen()) renderWorkbench();
    return;
  }
  const snd = applyConsumableEffect(r);
  A.play(snd);
  if (isWorkbenchOpen()) renderWorkbench();
}
function craftStart(id) {
  const r = recipeById(id);
  if (!r) return;
  if (!canAfford(r.cost)) {
    A.play('dry');
    toast('Не хватает ресурсов');
    return;
  }
  if (typeof NET !== 'undefined' && NET.active && !NET.isHost && isBaseRun()) {
    if (r.kind === 'weapon') {
      wbPending = id;
      A.play('click');
      renderWorkbench();
      return;
    }
    if (typeof NET.send === 'function') NET.send('b_craft_req', { playerId: currentPlayerKey(), recipeId: id, slot: -1 });
    A.play('click');
    return;
  }
  if (r.kind === 'weapon') {
    wbPending = id;
    A.play('click');
    renderWorkbench();
    return;
  }
  payCost(r.cost);
  const snd = applyConsumableEffect(r);
  A.play(snd);
  renderWorkbench();
  if (typeof netSendBaseSyncNow === 'function') netSendBaseSyncNow();
}
function craftWeapon(id, slot) {
  const r = recipeById(id);
  if (!r || r.kind !== 'weapon') return;
  const w = wbWeapon(r);
  if (!w) return;
  if (!Number.isInteger(slot) || slot < 0 || slot > 2) return;
  if (!canAfford(r.cost)) {
    A.play('dry');
    toast('Не хватает ресурсов');
    return;
  }
  if (typeof NET !== 'undefined' && NET.active && !NET.isHost && isBaseRun()) {
    if (typeof NET.send === 'function') NET.send('b_craft_req', { playerId: currentPlayerKey(), recipeId: id, slot });
    A.play('click');
    return;
  }
  payCost(r.cost);
  run.loadout[slot] = w.id;
  ws[slot] = { ammo: magSize(w), res: w.res === null ? null : w.res, rel: 0, cd: 0 };
  wbPending = null;
  buildSlots();
  selectW(slot);
  A.play('unlock');
  if (player) FL(player.x, player.y - 26, w.name + ' · слот ' + (slot + 1), '#8dff3a', true);
  renderWorkbench();
  if (typeof netSendBaseSyncNow === 'function') netSendBaseSyncNow();
}
function openWorkbench(s) {
  if (!s || !isBaseRun() || mode !== 'play') return;
  enterBaseModalLockdown();
  closeBaseModals();
  activeWorkbenchId = s.id;
  wbCat = 'consumable';
  wbPending = null;
  wbResSig = '';
  renderWorkbench();
  const m = document.getElementById('workbenchModal');
  if (m) m.classList.add('show');
  A.play('click');
}

function initBaseCraftUI() {
  const on = (id, ev, fn) => { const el = document.getElementById(id); if (el) el.addEventListener(ev, fn); };
  on('btnFurnaceClose', 'click', () => { A.play('click'); closeFurnaceModal(); });
  on('btnSmelt1', 'click', () => enqueueSmelt(1));
  on('btnSmelt5', 'click', () => enqueueSmelt(5));
  on('btnSmeltAll', 'click', () => enqueueSmelt('all'));
  on('btnWorkbenchClose', 'click', () => { A.play('click'); closeWorkbenchModal(); });
  const tabs = document.getElementById('wbTabs');
  if (tabs) tabs.addEventListener('click', e => {
    const b = e.target.closest('button[data-cat]');
    if (!b) return;
    wbCat = b.dataset.cat;
    wbPending = null;
    A.play('click');
    renderWorkbench();
  });
  const grid = document.getElementById('wbGrid');
  if (grid) grid.addEventListener('click', e => {
    const craft = e.target.closest('.wb-craft');
    if (craft) { craftStart(craft.dataset.recipe); return; }
    const slot = e.target.closest('.wb-slot');
    if (slot) { craftWeapon(slot.dataset.recipe, Number(slot.dataset.slot)); return; }
    if (e.target.closest('[data-cancel]')) {
      wbPending = null;
      A.play('click');
      renderWorkbench();
    }
  });
  const f = document.getElementById('furnaceModal');
  if (f) f.addEventListener('click', e => { if (e.target === f) closeFurnaceModal(); });
  const w = document.getElementById('workbenchModal');
  if (w) w.addEventListener('click', e => { if (e.target === w) closeWorkbenchModal(); });
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initBaseCraftUI);
else initBaseCraftUI();

function hostDemolishStructure(s) {
  if (!s) return;
  const def = STRUCT_BY_ID[s.type];
  const i = structures.indexOf(s);
  if (i >= 0) structures.splice(i, 1);
  let got = 0;
  if (def && def.cost) {
    for (const k in def.cost) {
      const back = Math.floor(def.cost[k] * 0.5);
      if (back > 0 && run && run.res) { run.res[k] = (run.res[k] || 0) + back; got += back; }
    }
  }
  A.play('break');
  burst(s.x, s.y, 'dirt', 16, 170, .65, 4.2, '#8a6238');
  burst(s.x, s.y, 'rock', 8, 160, .55, 3.4, '#9aa7b0');
  FL(s.x, s.y - 24, got > 0 ? 'Разобрано · +' + got + ' ресурсов' : 'Разобрано', '#ffb020');
  updateBuildGhost();
  if (typeof NET !== 'undefined' && NET.active && NET.isHost && typeof NET.send === 'function') {
    NET.send('b_struct_del', { id: s.id, res: run ? run.res : null });
  }
}

function demolishNearestStructure() {
  if (!isBaseRun() || mode !== 'play' || !player) return;
  const s = nearestStructure(75);
  if (!s) return;
  if (typeof NET !== 'undefined' && NET.active && !NET.isHost && isBaseRun()) {
    if (typeof NET.send === 'function') NET.send('b_demolish_req', { structId: s.id });
    A.play('click');
    return;
  }
  hostDemolishStructure(s);
}

function destroyStructure(s) {
  if (!s || s.dead) return;
  s.dead = true;
  const def = STRUCT_BY_ID[s.type];
  const stony = def && (def.cost.stone || def.cost.ingot);
  burst(s.x, s.y, stony ? 'rock' : 'dirt', 22, 200, .75, 4.5, stony ? '#9aa7b0' : '#8a6238');
  burst(s.x, s.y, 'spark', 8, 150, .45, 2.6, '#ffd23f');
  A.play('break');
  LT(s.x, s.y, 100, .5, .22);
  if (typeof NET !== 'undefined' && NET.active && NET.isHost && typeof NET.send === 'function') {
    NET.send('b_struct_del', { id: s.id, res: run ? run.res : null });
  }
}
function structContact(s, x, y, r) {
  const d = structDims(s);
  return Math.abs(x - s.x) <= d.w / 2 + r && Math.abs(y - s.y) <= d.h / 2 + r;
}

function updateStructures(wdt) {
  if (!isBaseRun() || !structures.length) return;
  const netGuest = typeof NET !== 'undefined' && NET.active && !NET.isHost;
  if (!netGuest) for (const e of enemies) if (e.structAtkCd > 0) e.structAtkCd = Math.max(0, e.structAtkCd - wdt);
  let changed = false;
  for (const s of structures) {
    if (s.hp <= 0) continue;
    if (s.flash > 0) s.flash = Math.max(0, s.flash - wdt);
    if (s.cd > 0) s.cd = Math.max(0, s.cd - wdt);
    const def = STRUCT_BY_ID[s.type];
    if (!def) continue;
    if (netGuest) {
      if (def.id === 'furnace') {
        if ((s.oreQueue || 0) > 0) {
          s.smeltT = (Number(s.smeltT) || 0) + wdt;
          if (Math.random() < wdt * 9) P({ type: 'ember', x: s.x + rand(-9, 9), y: s.y - 14 + rand(-5, 3), vx: rand(-14, 14), vy: rand(-58, -24), life: rand(.35, .75), size: rand(1.6, 3.2), col: '#ffb020', ph: 0, rot: 0, vr: 0, z: 0, vz: 0 });
          if (Math.random() < wdt * 3.5) P({ type: 'smoke', x: s.x + rand(-8, 8), y: s.y - 22 + rand(-4, 4), vx: rand(-12, 12), vy: rand(-40, -16), life: rand(.7, 1.25), size: rand(4, 9), col: '#5a6a5a', ph: 0, rot: 0, vr: 0, z: 0, vz: 0 });
          if (Math.random() < wdt * 2.5) LT(s.x, s.y - 8, 70, .4, .18);
          while (s.oreQueue > 0 && s.smeltT >= SMELT_TIME) {
            s.oreQueue--;
            s.smeltT -= SMELT_TIME;
          }
          if (s.oreQueue <= 0) s.smeltT = 0;
        } else if (s.smeltT) {
          s.smeltT = 0;
        }
        if (activeFurnaceId === s.id) renderFurnaceModal(s);
      } else if (def.id === 'campfire') {
        if (Math.random() < wdt * 4) P({ type: 'ember', x: s.x + rand(-7, 7), y: s.y - 8, vx: rand(-12, 12), vy: rand(-46, -20), life: .5, size: 2.6, col: '#ff9a3c', ph: 0, rot: 0, vr: 0, z: 0, vz: 0 });
      }
      continue;
    }
    if (def.id === 'spikes') {
      const d = structDims(s);
      for (const e of enemies) {
        if (e.dead || e.spawnT > 0) continue;
        if (Math.abs(e.x - s.x) <= d.w / 2 + e.r * 0.5 && Math.abs(e.y - s.y) <= d.h / 2 + e.r * 0.5) {
          e.spikeT = Math.max(e.spikeT || 0, .25);
          e.hp -= 18 * wdt;
          if (Math.random() < wdt * 5) P({ type: 'blood', x: e.x + rand(-7, 7), y: e.y - 6, vx: rand(-14, 14), vy: rand(-24, -6), life: .35, size: 2.4, col: '#a02428', ph: 0, rot: 0, vr: 0, z: 0, vz: 0 });
          if (e.hp <= 0) killEnemy(e, 'Шипы');
        }
      }
      s.hp -= 4 * wdt;
      if (s.hp <= 0) { destroyStructure(s); changed = true; continue; }
    } else if (def.id === 'turret') {
      if (s.cd <= 0) {
        let best = null, bd = 330 * 330;
        for (const e of enemies) {
          if (e.dead || e.spawnT > 0) continue;
          const dd = dist2(e.x, e.y, s.x, s.y);
          if (dd < bd) { bd = dd; best = e; }
        }
        if (best) {
          s.cd = .28;
          const a = Math.atan2(best.y - s.y, best.x - s.x);
          s.dir = a;
          const bx = s.x + Math.cos(a) * 22, by = s.y + Math.sin(a) * 22;
          bullets.push({ x: bx, y: by, px: bx, py: by, vx: Math.cos(a) * 900, vy: Math.sin(a) * 900, life: .8, dmg: 22, kind: 'bullet', blast: 0, splash: 0, col: '#3fd6ff', r: 2.6, weapon: 'Авто-турель', pierce: 0, hit: [], dead: false, t: 0 });
          if (typeof NET !== 'undefined' && NET.active && NET.isHost && typeof NET.send === 'function') {
            NET.send('b_turret_fire', { x: Math.round(s.x), y: Math.round(s.y), dir: +(s.dir.toFixed(3)) });
          }
          A.play('smg');
          LT(bx, by, 45, .3, .05);
          burst(bx, by, 'spark', 3, 120, .22, 2, '#3fd6ff');
        }
      }
    } else if (def.id === 'furnace') {
      if ((s.oreQueue || 0) > 0) {
        s.smeltT = (Number(s.smeltT) || 0) + wdt;
        if (Math.random() < wdt * 9) P({ type: 'ember', x: s.x + rand(-9, 9), y: s.y - 14 + rand(-5, 3), vx: rand(-14, 14), vy: rand(-58, -24), life: rand(.35, .75), size: rand(1.6, 3.2), col: '#ffb020', ph: 0, rot: 0, vr: 0, z: 0, vz: 0 });
        if (Math.random() < wdt * 3.5) P({ type: 'smoke', x: s.x + rand(-8, 8), y: s.y - 22 + rand(-4, 4), vx: rand(-12, 12), vy: rand(-40, -16), life: rand(.7, 1.25), size: rand(4, 9), col: '#5a6a5a', ph: 0, rot: 0, vr: 0, z: 0, vz: 0 });
        if (Math.random() < wdt * 2.5) LT(s.x, s.y - 8, 70, .4, .18);
        while (s.oreQueue > 0 && s.smeltT >= SMELT_TIME) {
          s.oreQueue--;
          s.smeltT -= SMELT_TIME;
          if (run && run.res) addResource('ingot', 1, s.x, s.y - 26);
          if (player && dist2(player.x, player.y, s.x, s.y) < 260 * 260) A.play('ready');
          LT(s.x, s.y - 10, 90, .5, .22);
        }
        if (s.oreQueue <= 0) s.smeltT = 0;
      } else if (s.smeltT) {
        s.smeltT = 0;
      }
      if (activeFurnaceId === s.id) renderFurnaceModal(s);
    } else if (def.id === 'campfire') {
      const r2 = 110 * 110;
      for (const lp of allLivingPlayers()) {
        if (dist2(lp.x, lp.y, s.x, s.y) > r2) continue;
        if (lp.dead || lp.downed || !(lp.hp > 0) || !(lp.hp < lp.maxhp)) continue;
        lp.hp = Math.min(lp.maxhp, lp.hp + 2.5 * wdt);
      }
      if (Math.random() < wdt * 4) P({ type: 'ember', x: s.x + rand(-7, 7), y: s.y - 8, vx: rand(-12, 12), vy: rand(-46, -20), life: .5, size: 2.6, col: '#ff9a3c', ph: 0, rot: 0, vr: 0, z: 0, vz: 0 });
    }
    if (def.solid) {
      const lim = Math.max(s.w, s.h) * 0.5 + 10;
      for (const e of enemies) {
        if (e.dead || e.spawnT > 0 || e.structAtkCd > 0) continue;
        const reach = e.r + lim;
        if (dist2(e.x, e.y, s.x, s.y) > reach * reach) continue;
        if (!structContact(s, e.x, e.y, e.r + 8)) continue;
        e.structAtkCd = 1.0;
        s.hp -= (e.dmg || 12) * 1.4;
        s.flash = .14;
        const stony = !!def.cost.stone || !!def.cost.ingot;
        burst(s.x + (e.x - s.x) * 0.3, s.y, stony ? 'rock' : 'dirt', 7, 130, .5, 3, stony ? '#9aa7b0' : '#8a6238');
        A.play(stony ? 'mineRock' : 'chopWood');
        if (s.hp <= 0) { destroyStructure(s); changed = true; break; }
      }
    }
  }
  if (isWorkbenchOpen()) updateWorkbenchLive();
  if (changed) structures = structures.filter(s => !s.dead);
}

function drawStructure(s, ghost) {
  if (!s || s.dead) return;
  const def = STRUCT_BY_ID[s.type];
  if (!def) return;
  const dw = s.w, dh = s.h, x0 = -dw / 2, y0 = -dh / 2;
  if (!ghost) {
    ctx.fillStyle = 'rgba(0,0,0,.26)';
    ctx.beginPath();
    ctx.ellipse(s.x, s.y + dh * 0.3, Math.max(dw, dh) * 0.5, Math.max(dw, dh) * 0.2, 0, 0, TAU);
    ctx.fill();
  }
  ctx.save();
  ctx.translate(s.x, s.y);
  ctx.rotate(s.rot || 0);
  if (ghost) ctx.globalAlpha = 0.52;
  if (def.id === 'wood_wall') {
    ctx.fillStyle = '#6b4423'; rr(ctx, x0, y0, dw, dh, 4); ctx.fill();
    ctx.strokeStyle = '#3a2412'; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.strokeStyle = 'rgba(52,31,15,.6)'; ctx.lineWidth = 1;
    for (let yy = y0 + 5; yy < y0 + dh; yy += 6) { ctx.beginPath(); ctx.moveTo(x0 + 3, yy); ctx.lineTo(x0 + dw - 3, yy); ctx.stroke(); }
    ctx.fillStyle = '#8a5a30'; ctx.fillRect(x0 + 2, y0 + 2, 4, dh - 4); ctx.fillRect(x0 + dw - 6, y0 + 2, 4, dh - 4);
    ctx.strokeStyle = 'rgba(30,18,8,.55)'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(x0 + 7, y0 + 4); ctx.lineTo(x0 + dw - 7, y0 + dh - 4); ctx.moveTo(x0 + dw - 7, y0 + 4); ctx.lineTo(x0 + 7, y0 + dh - 4); ctx.stroke();
  } else if (def.id === 'stone_wall') {
    ctx.fillStyle = '#7d8187'; rr(ctx, x0, y0, dw, dh, 4); ctx.fill();
    ctx.strokeStyle = '#4a4e54'; ctx.lineWidth = 1.5; ctx.stroke();
    for (let ry = y0 + 3, row = 0; ry < y0 + dh - 2; ry += 7, row++) {
      const off = row % 2 ? 6 : 0;
      for (let bx = x0 + 2 - off; bx < x0 + dw - 2; bx += 13) {
        ctx.fillStyle = (row + ((bx / 13) | 0)) % 2 ? '#8b9096' : '#6f747a';
        ctx.fillRect(Math.max(x0 + 2, bx), ry, 11, 5);
        ctx.strokeStyle = 'rgba(50,54,60,.55)'; ctx.lineWidth = .7;
        ctx.strokeRect(Math.max(x0 + 2, bx), ry, 11, 5);
      }
    }
  } else if (def.id === 'spikes') {
    ctx.fillStyle = '#4a3b2a'; rr(ctx, x0 + 2, y0 + dh - 12, dw - 4, 10, 3); ctx.fill();
    ctx.strokeStyle = '#2c2116'; ctx.lineWidth = 1.2; ctx.stroke();
    const n = 5;
    for (let i = 0; i < n; i++) {
      const bx = x0 + 6 + (dw - 12) * i / (n - 1);
      ctx.beginPath(); ctx.moveTo(bx - 5, y0 + dh - 10); ctx.lineTo(bx, y0 + 4); ctx.lineTo(bx + 5, y0 + dh - 10); ctx.closePath();
      ctx.fillStyle = i % 2 ? '#c4ccd4' : '#9aa4ae'; ctx.fill();
      ctx.strokeStyle = '#5a6168'; ctx.lineWidth = 1; ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = .8; ctx.beginPath(); ctx.moveTo(bx - 1, y0 + dh - 11); ctx.lineTo(bx, y0 + 8); ctx.stroke();
    }
  } else if (def.id === 'workbench') {
    ctx.fillStyle = '#5b3a1e';
    ctx.fillRect(x0 + 5, y0 + dh * 0.35, 5, dh * 0.62);
    ctx.fillRect(x0 + dw - 10, y0 + dh * 0.35, 5, dh * 0.62);
    ctx.fillStyle = '#8a5a30'; rr(ctx, x0 + 1, y0 + dh * 0.28, dw - 2, 9, 2); ctx.fill();
    ctx.strokeStyle = '#3a2412'; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.strokeStyle = '#d8dde2'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x0 + 10, y0 + dh * 0.22); ctx.lineTo(x0 + 22, y0 + dh * 0.22); ctx.stroke();
    ctx.fillStyle = '#9aa7b0'; ctx.fillRect(x0 + 9, y0 + dh * 0.14, 13, 5);
    ctx.strokeStyle = '#b8c2cc'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(x0 + dw - 14, y0 + dh * 0.19, 4, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x0 + dw - 14, y0 + dh * 0.25); ctx.lineTo(x0 + dw - 18, y0 + dh * 0.31); ctx.stroke();
  } else if (def.id === 'furnace') {
    ctx.fillStyle = '#6f6a62'; rr(ctx, x0 + 4, y0 + 6, dw - 8, dh - 8, 4); ctx.fill();
    ctx.strokeStyle = '#3f3a34'; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.fillStyle = '#57534d'; ctx.fillRect(x0 + dw * 0.58, y0, 10, 14);
    ctx.strokeStyle = 'rgba(40,36,32,.7)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(x0 + 8, y0 + dh * 0.4); ctx.lineTo(x0 + dw - 8, y0 + dh * 0.4); ctx.stroke();
    const glow = 0.65 + 0.35 * Math.sin(wTime * 7);
    ctx.fillStyle = '#2a1a12'; rr(ctx, x0 + dw * 0.28, y0 + dh * 0.55, dw * 0.44, dh * 0.3, 3); ctx.fill();
    ctx.fillStyle = 'rgba(255,' + Math.round(120 + 70 * glow) + ',40,.95)';
    rr(ctx, x0 + dw * 0.32, y0 + dh * 0.62, dw * 0.36, dh * 0.16, 2); ctx.fill();
    ctx.fillStyle = '#ffd23f';
    ctx.beginPath(); ctx.arc(x0 + dw * 0.4, y0 + dh * 0.68, 1.6, 0, TAU); ctx.arc(x0 + dw * 0.6, y0 + dh * 0.66, 1.3, 0, TAU); ctx.fill();
  } else if (def.id === 'turret') {
    ctx.fillStyle = '#3a4550'; ctx.beginPath(); ctx.ellipse(0, dh * 0.12, dw * 0.42, dh * 0.3, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#6c7a86'; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.fillStyle = '#2c343c'; rr(ctx, x0 + 3, y0 + dh * 0.62, 12, 10, 2); ctx.fill();
    ctx.strokeStyle = '#5ce1e6'; ctx.lineWidth = 1; ctx.stroke();
    ctx.save(); ctx.rotate((s.dir || 0) - (s.rot || 0));
    ctx.fillStyle = '#5a6670'; ctx.fillRect(0, -3, Math.max(dw, dh) * 0.46, 6);
    ctx.strokeStyle = '#2c343c'; ctx.lineWidth = 1; ctx.strokeRect(0, -3, Math.max(dw, dh) * 0.46, 6);
    ctx.fillStyle = '#8a97a2'; ctx.fillRect(Math.max(dw, dh) * 0.42, -4, 6, 8);
    ctx.restore();
    ctx.fillStyle = '#5ce1e6'; ctx.beginPath(); ctx.arc(0, 0, 3 + Math.sin(wTime * 8) * 0.6, 0, TAU); ctx.fill();
    ctx.fillStyle = '#1b2329'; ctx.beginPath(); ctx.arc(0, 0, 1.4, 0, TAU); ctx.fill();
  } else if (def.id === 'campfire') {
    ctx.fillStyle = '#4a3b2a';
    for (let i = 0; i < 6; i++) { const a = i * TAU / 6; ctx.beginPath(); ctx.ellipse(Math.cos(a) * dw * 0.32, Math.sin(a) * dw * 0.18 + 4, 4, 2.6, a, 0, TAU); ctx.fill(); }
    ctx.save(); ctx.rotate(0.5); ctx.fillStyle = '#5b3a1e'; ctx.fillRect(-dw * 0.35, -3, dw * 0.7, 6); ctx.restore();
    ctx.save(); ctx.rotate(-0.6); ctx.fillStyle = '#6b4423'; ctx.fillRect(-dw * 0.35, -3, dw * 0.7, 6); ctx.restore();
    if (!ghost) {
      const fl = 0.8 + 0.2 * Math.sin(wTime * 11) + 0.1 * Math.sin(wTime * 23);
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const gg = ctx.createRadialGradient(0, -4, 2, 0, -4, 22 * fl);
      gg.addColorStop(0, 'rgba(255,210,63,.85)'); gg.addColorStop(.5, 'rgba(255,120,40,.4)'); gg.addColorStop(1, 'rgba(255,80,20,0)');
      ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(0, -4, 22 * fl, 0, TAU); ctx.fill();
      ctx.fillStyle = '#ff7a2a'; ctx.beginPath(); ctx.moveTo(-7, 2); ctx.quadraticCurveTo(-3, -12 * fl, 0, -16 * fl); ctx.quadraticCurveTo(5, -10 * fl, 7, 2); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.moveTo(-3, 2); ctx.quadraticCurveTo(0, -7 * fl, 2, 2); ctx.closePath(); ctx.fill();
      ctx.restore();
    } else {
      ctx.fillStyle = 'rgba(255,150,50,.5)'; ctx.beginPath(); ctx.arc(0, -4, 12, 0, TAU); ctx.fill();
    }
  }
  if (!ghost && s.flash > 0) {
    ctx.globalAlpha = Math.min(0.6, s.flash * 4);
    ctx.fillStyle = '#ffffff';
    rr(ctx, x0, y0, dw, dh, 4); ctx.fill();
    ctx.globalAlpha = 1;
  }
  ctx.restore();
  if (ghost) return;
  const d = structDims(s);
  if (s.hp < s.maxhp) {
    const bw = clamp(Math.max(d.w, d.h) * 0.9, 36, 88), bh = 5 * (uiS || 1);
    const bx = s.x - bw / 2, by = s.y - Math.max(d.w, d.h) * 0.5 - 14;
    const pct = clamp(s.hp / s.maxhp, 0, 1);
    ctx.fillStyle = 'rgba(6,12,7,.85)'; rr(ctx, bx - 1, by - 1, bw + 2, bh + 2, 3); ctx.fill();
    ctx.fillStyle = pct > .5 ? '#46e08a' : pct > .25 ? '#ffb020' : '#ff4757';
    rr(ctx, bx, by, Math.max(2, bw * pct), bh, 2); ctx.fill();
  }
  if (player && isBaseRun() && mode === 'play' && s.hp < s.maxhp && dist2(player.x, player.y, s.x, s.y) < 75 * 75) {
    ctx.save();
    ctx.font = '800 ' + clamp(9.5 * (uiS || 1), 8, 13) + 'px Rubik,sans-serif';
    ctx.textAlign = 'center';
    ctx.strokeStyle = 'rgba(6,12,7,.9)'; ctx.lineWidth = 3;
    ctx.strokeText('[E] Починить', s.x, s.y - Math.max(d.w, d.h) * 0.5 - 19);
    ctx.fillStyle = '#46e08a';
    ctx.fillText('[E] Починить', s.x, s.y - Math.max(d.w, d.h) * 0.5 - 19);
    ctx.restore();
  }
}

function drawBuildGhost() {
  if (!buildMode.active || !player || mode !== 'play') return;
  const def = STRUCT_DEFS[buildMode.idx] || STRUCT_DEFS[0];
  const dims = buildDims(def, buildMode.rot);
  const gx = buildMode.gx, gy = buildMode.gy;
  const col = buildMode.valid ? '#46e08a' : '#ff4757';
  ctx.save();
  ctx.strokeStyle = col;
  ctx.globalAlpha = .16;
  ctx.lineWidth = 1;
  for (let i = -2; i <= 3; i++) {
    const x = gx + i * BUILD_GRID, y = gy + i * BUILD_GRID;
    ctx.beginPath(); ctx.moveTo(x, gy - 2 * BUILD_GRID); ctx.lineTo(x, gy + 3 * BUILD_GRID); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(gx - 2 * BUILD_GRID, y); ctx.lineTo(gx + 3 * BUILD_GRID, y); ctx.stroke();
  }
  ctx.globalAlpha = .12;
  ctx.fillStyle = col;
  ctx.fillRect(gx - BUILD_GRID / 2, gy - BUILD_GRID / 2, BUILD_GRID, BUILD_GRID);
  ctx.restore();
  drawStructure({ type: def.id, x: gx, y: gy, w: def.w, h: def.h, rot: buildMode.rot, hp: def.maxhp, maxhp: def.maxhp, dir: player.dir, flash: 0 }, true);
  ctx.save();
  ctx.translate(gx, gy);
  ctx.rotate(buildMode.rot || 0);
  ctx.globalAlpha = .95;
  ctx.strokeStyle = col;
  ctx.lineWidth = 2.6;
  rr(ctx, -def.w / 2, -def.h / 2, def.w, def.h, 5);
  ctx.stroke();
  ctx.restore();
  const label = costText(def.cost, true);
  const ly = gy - Math.max(dims.w, dims.h) / 2 - 15;
  ctx.save();
  ctx.font = '800 12px Rubik,sans-serif';
  ctx.textAlign = 'center';
  ctx.strokeStyle = 'rgba(6,12,7,.9)'; ctx.lineWidth = 3.4;
  ctx.strokeText(label, gx, ly);
  ctx.fillStyle = buildMode.valid ? '#e9f3e2' : '#ff4757';
  ctx.fillText(label, gx, ly);
  ctx.restore();
}

function drawBuildPanel(s) {
  if (!buildMode.active || mode !== 'play') return;
  const defs = STRUCT_DEFS;
  const pad = 6 * s;
  const cellW = Math.max(40 * s, Math.min(64 * s, (W - 24 * s) / defs.length));
  const ph = clamp(44 * s, 42, 58);
  const pw = cellW * defs.length + pad * 2;
  const px = W / 2 - pw / 2;
  const py = H - ((typeof isTouch !== 'undefined' && isTouch) ? 150 * s : 92 * s) - ph - 22 * s;
  ctx.save();
  ctx.fillStyle = 'rgba(9,16,10,.85)';
  rr(ctx, px, py, pw, ph, 10 * s); ctx.fill();
  ctx.strokeStyle = 'rgba(141,255,58,.75)'; ctx.lineWidth = 1.5; ctx.stroke();
  for (let i = 0; i < defs.length; i++) {
    const d = defs[i], cx = px + pad + cellW * i, sel = i === buildMode.idx, ok = canAfford(d.cost);
    if (sel) {
      ctx.fillStyle = 'rgba(141,255,58,.16)';
      rr(ctx, cx + 1, py + 2 * s, cellW - 2, ph - 4 * s, 7 * s); ctx.fill();
      ctx.strokeStyle = ok ? '#8dff3a' : '#ff4757'; ctx.lineWidth = 1.4; ctx.stroke();
    }
    ctx.textAlign = 'center';
    ctx.font = (16 * s) + 'px ' + BUILD_FONT;
    ctx.fillStyle = '#e9f3e2';
    ctx.fillText(d.icon, cx + cellW / 2, py + ph * 0.46);
    ctx.textAlign = 'left';
    ctx.font = '800 ' + (8 * s) + 'px Rubik,sans-serif';
    ctx.fillStyle = sel ? '#8dff3a' : '#6c8167';
    ctx.fillText(String(i + 1), cx + 3 * s, py + 10 * s);
    ctx.textAlign = 'center';
    ctx.font = '700 ' + (7.5 * s) + 'px Rubik,sans-serif';
    ctx.fillStyle = ok ? '#9db498' : '#ff4757';
    ctx.fillText(costText(d.cost), cx + cellW / 2, py + ph - 4 * s);
  }
  const hint = '[ЛКМ] Построить · [R] Повернуть · [E] Починить · [X] Разобрать · [B] Выход';
  ctx.font = '700 ' + (8.5 * s) + 'px Rubik,sans-serif';
  const hw = ctx.measureText(hint).width + 16 * s, hy = py + ph + 3 * s;
  ctx.fillStyle = 'rgba(9,16,10,.78)';
  rr(ctx, W / 2 - hw / 2, hy, hw, 16 * s, 7 * s); ctx.fill();
  ctx.fillStyle = '#9db498'; ctx.textAlign = 'center';
  ctx.fillText(hint, W / 2, hy + 11 * s);
  ctx.textAlign = 'left';
  ctx.restore();
}

// SEC: none (build.js — клиентская логика строительства базы).
