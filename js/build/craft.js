"use strict";

const SMELT_TIME = 4.0;
const SMELT_ORE = 2;
const SMELT_WOOD = 1;
const SMELT_RECIPES = {
  copper: { ore: 'copper_ore', out: 'copper', name: 'Медный слиток', time: 3.0, col: '#f39c4f' },
  iron:   { ore: 'iron_ore',   out: 'iron',   name: 'Железный слиток', time: 4.5, col: '#cfd8dc' },
  gold:   { ore: 'gold_ore',   out: 'gold',   name: 'Золотой слиток', time: 6.0, col: '#ffe066' }
};
function smeltRecipe(s) {
  return SMELT_RECIPES[(s && s.smeltType) || 'copper'] || SMELT_RECIPES.copper;
}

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

let _furnaceUiSig = '';
function renderFurnaceModal(s) {
  if (!s) return;
  if (!SMELT_RECIPES[s.smeltType]) s.smeltType = 'copper';
  const rec = smeltRecipe(s);
  const res = (run && run.res) ? run.res : {};
  const sig = s.smeltType + '|' + Math.floor(res.wood || 0) + '|' + Object.keys(SMELT_RECIPES).map(k => Math.floor(res[SMELT_RECIPES[k].ore] || 0) + ':' + Math.floor(res[SMELT_RECIPES[k].out] || 0)).join('|');
  if (sig !== _furnaceUiSig) {
    _furnaceUiSig = sig;
    const metals = document.getElementById('furnaceMetals');
    if (metals) {
      metals.innerHTML = Object.keys(SMELT_RECIPES).map(k => {
        const r = SMELT_RECIPES[k];
        const on = k === s.smeltType;
        return '<button class="btn sm fm' + (on ? ' on' : '') + '" data-metal="' + k + '"' + (on ? ' style="border-color:' + r.col + ';box-shadow:0 0 12px ' + r.col + '44"' : '') + '>'
          + resIconHTML(r.ore) + resIconHTML(r.out) + esc(r.name.replace(' слиток', '')) + ' <b>' + Math.floor(res[r.ore] || 0) + '</b>→<b>' + Math.floor(res[r.out] || 0) + '</b></button>';
      }).join('');
    }
    const resRow = document.getElementById('furnaceResRow');
    if (resRow) {
      resRow.innerHTML = '<span>' + resIconHTML(rec.ore) + ' Руда <b>' + Math.floor(res[rec.ore] || 0) + '</b></span>'
        + '<span>' + resIconHTML('wood') + ' Дерево <b>' + Math.floor(res.wood || 0) + '</b></span>'
        + '<span>' + resIconHTML(rec.out) + ' Слитки <b>' + Math.floor(res[rec.out] || 0) + '</b></span>';
    }
    const b1 = document.getElementById('btnSmelt1');
    if (b1) b1.innerHTML = '+1 слиток (' + SMELT_ORE + ' ' + resIconHTML(rec.ore) + '+ ' + SMELT_WOOD + ' ' + resIconHTML('wood') + ')';
    const b5 = document.getElementById('btnSmelt5');
    if (b5) b5.innerHTML = '+5 слитков (' + (SMELT_ORE * 5) + ' ' + resIconHTML(rec.ore) + '+ ' + (SMELT_WOOD * 5) + ' ' + resIconHTML('wood') + ')';
    const ba = document.getElementById('btnSmeltAll');
    if (ba) ba.innerHTML = 'Загрузить всё (' + SMELT_ORE + ' ' + resIconHTML(rec.ore) + '+ ' + SMELT_WOOD + ' ' + resIconHTML('wood') + ' на слиток)';
  }
  const q = Math.max(0, Math.floor(s.oreQueue || 0));
  const t = Math.max(0, Number(s.smeltT) || 0);
  const pct = q > 0 ? clamp(t / rec.time, 0, 1) : 0;
  const bar = document.getElementById('furnaceProgBar');
  if (bar) bar.style.width = (pct * 100).toFixed(1) + '%';
  const txt = document.getElementById('furnaceQueueTxt');
  if (txt) txt.textContent = 'В очереди: ' + q + ' ' + rec.name.toLowerCase() + ' · осталось ' + (q > 0 ? Math.ceil(rec.time - t) : 0) + ' с';
}

function doSmeltEnqueue(s, want) {
  if (!s || want <= 0 || !run || !run.res) return false;
  const rec = smeltRecipe(s);
  if ((run.res[rec.ore] || 0) < want * SMELT_ORE || (run.res.wood || 0) < want * SMELT_WOOD) return false;
  run.res[rec.ore] = Math.max(0, (run.res[rec.ore] || 0) - want * SMELT_ORE);
  run.res.wood = Math.max(0, (run.res.wood || 0) - want * SMELT_WOOD);
  s.oreQueue = (s.oreQueue || 0) + want;
  if (!(s.smeltT >= 0)) s.smeltT = 0;
  return true;
}
function hostEnqueueSmelt(structId, count, metal) {
  if (!isBaseRun() || !run || !run.res) return false;
  const s = structById(structId);
  if (!s) return false;
  let metalChanged = false;
  if (metal && SMELT_RECIPES[metal] && (s.oreQueue || 0) <= 0 && (s.smeltType || 'copper') !== metal) {
    s.smeltType = metal;
    metalChanged = true;
  }
  const rec = smeltRecipe(s);
  const maxN = Math.min(
    Math.floor((run.res[rec.ore] || 0) / SMELT_ORE),
    Math.floor((run.res.wood || 0) / SMELT_WOOD)
  );
  const want = Math.min(Math.max(0, Math.floor(Number(count)) || 0), maxN);
  if (want <= 0) {
    if (metalChanged) {
      if (activeFurnaceId === s.id) renderFurnaceModal(s);
      if (typeof netSendBaseSyncNow === 'function') netSendBaseSyncNow();
      return true;
    }
    return false;
  }
  doSmeltEnqueue(s, want);
  A.play('click');
  FL(s.x, s.y - 26, '🔥 +' + want + ' в очередь', '#ffb020');
  if (typeof netSendBaseSyncNow === 'function') netSendBaseSyncNow();
  return true;
}
function setFurnaceMetal(metal) {
  const s = structById(activeFurnaceId);
  if (!s || !SMELT_RECIPES[metal]) return;
  if ((s.smeltType || 'copper') === metal) return;
  if ((s.oreQueue || 0) > 0) {
    A.play('dry');
    FL(s.x, s.y - 26, 'Сначала доплавьте текущую партию', '#ffb020');
    return;
  }
  if (typeof NET !== 'undefined' && NET.active && !NET.isHost && isBaseRun()) {
    if (typeof NET.send === 'function') NET.send('b_smelt_req', { structId: activeFurnaceId, count: 0, metal });
    A.play('click');
    return;
  }
  s.smeltType = metal;
  A.play('click');
  renderFurnaceModal(s);
  if (typeof netSendBaseSyncNow === 'function') netSendBaseSyncNow();
}
function enqueueSmelt(times) {
  if (!isBaseRun() || !run || !run.res) return;
  const s = structById(activeFurnaceId);
  if (!s) { A.play('dry'); return; }
  const rec = smeltRecipe(s);
  const maxN = Math.min(
    Math.floor((run.res[rec.ore] || 0) / SMELT_ORE),
    Math.floor((run.res.wood || 0) / SMELT_WOOD)
  );
  const want = times === 'all' ? maxN : Math.min(Math.max(1, Math.floor(times) || 1), Math.max(0, maxN));
  if (typeof NET !== 'undefined' && NET.active && !NET.isHost && isBaseRun()) {
    if (want <= 0) {
      A.play('dry');
      FL(s.x, s.y - 26, 'Нужно 2 руды + 1 дерево', '#ff4757');
      renderFurnaceModal(s);
      return;
    }
    if (typeof NET.send === 'function') NET.send('b_smelt_req', { structId: activeFurnaceId, count: want, metal: s.smeltType || 'copper' });
    A.play('click');
    return;
  }
  if (want <= 0) {
    A.play('dry');
    FL(s.x, s.y - 26, 'Нужно 2 руды + 1 дерево', '#ff4757');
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
  return ['wood', 'stone', 'ore', 'ingot', 'chip', 'cloth', 'copper', 'iron', 'gold', 'copper_ore', 'iron_ore', 'gold_ore', 'diamond'].map(k => run.res[k] || 0).join('|');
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
  bar.innerHTML = order.map(k => '<span title="' + (RES_LABEL[k] || k) + '">' + resIconHTML(k) + (run && run.res ? Math.floor(run.res[k] || 0) : 0) + '</span>').join('');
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
    return '<b class="' + (ok ? 'ok' : 'lack') + '">' + resIconHTML(k) + ' ' + have + '/' + r.cost[k] + '</b>';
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
  const metals = document.getElementById('furnaceMetals');
  if (metals) metals.addEventListener('click', e => {
    const b = e.target.closest('button[data-metal]');
    if (!b) return;
    setFurnaceMetal(b.dataset.metal);
  });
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

