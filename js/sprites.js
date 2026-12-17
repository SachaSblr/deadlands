"use strict";
window.SPRITES = {
  skins: {},
  arms: {},
  flora: {},
  structures: {},
  loadSkin(id) {
    if (this.skins[id]) return this.skins[id];
    const img = new Image();
    const rec = { img, ok: false };
    this.skins[id] = rec;
    img.onload = () => {
      rec.ok = true;
      if (typeof skPrevCache !== 'undefined') for (const k in skPrevCache) delete skPrevCache[k];
      if (typeof scr !== 'undefined' && scr === 'hub') {
        if (typeof renderHub === 'function') renderHub();
        if (typeof menuTab !== 'undefined' && menuTab === 'skins' && typeof renderSkins === 'function') renderSkins();
      }
    };
    img.onerror = () => { rec.ok = false; };
    img.src = 'assets/skins/' + id + '.png';
    return rec;
  },
  getSkin(id) {
    if (!this.skins[id]) this.loadSkin(id);
    const rec = this.skins[id];
    return rec && rec.ok ? rec.img : null;
  },
  loadArms(id) {
    if (this.arms[id]) return this.arms[id];
    const img = new Image();
    const rec = { img, ok: false };
    this.arms[id] = rec;
    img.onload = () => { rec.ok = true; };
    img.onerror = () => { rec.ok = false; };
    img.src = 'assets/skins/' + id + '_arms.png';
    return rec;
  },
  getArms(id) {
    if (!this.arms[id]) this.loadArms(id);
    const rec = this.arms[id];
    return rec && rec.ok ? rec.img : null;
  },
  loadFlora(id) {
    if (this.flora[id]) return this.flora[id];
    const img = new Image();
    const rec = { img, ok: false };
    this.flora[id] = rec;
    img.onload = () => { rec.ok = true; };
    img.onerror = () => { rec.ok = false; };
    img.src = 'assets/flora/' + id + '.png';
    return rec;
  },
  getFlora(id) {
    if (!this.flora[id]) this.loadFlora(id);
    const rec = this.flora[id];
    return rec && rec.ok ? rec.img : null;
  },
  loadStructure(id) {
    if (this.structures[id]) return this.structures[id];
    const img = new Image();
    const rec = { img, ok: false };
    this.structures[id] = rec;
    img.onload = () => { rec.ok = true; };
    img.onerror = () => { rec.ok = false; };
    img.src = 'assets/structures/' + id + '.png';
    return rec;
  },
  getStructure(id) {
    if (!this.structures[id]) this.loadStructure(id);
    const rec = this.structures[id];
    return rec && rec.ok ? rec.img : null;
  }
};
SPRITES.loadSkin('survivor');
SPRITES.loadArms('survivor');
