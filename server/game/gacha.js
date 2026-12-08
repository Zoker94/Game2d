// 🐢 Huyền Vũ Bảo Hạp – quay bằng Nguyên Bảo để săn bộ Thần Khí Huyền Vũ (vũ khí theo phái + dây chuyền + nhẫn, data/items.js HV_SET).
//  - 1 lượt 30 Nguyên Bảo, 10 lượt 270 (tính vào Tích Tiêu). Mọi phần thưởng là đồ khoá.
//  - Mỗi lượt: rơi 1 món theo bảng POOL (Thần Khí ~0,8%) và luôn kèm 2 Huyền Vũ Tinh Phách.
//  - Bảo hiểm: quay đủ PITY lượt chưa ra Thần Khí thì lượt tiếp theo chắc chắn ra; Thần Khí ưu tiên món còn thiếu.
//  - Đổi Tinh Phách: FRAG_EX Tinh Phách = 1 món Thần Khí tuỳ chọn.
// Dữ liệu nhân vật: c.hvg = { n: số lượt từ lần ra Thần Khí gần nhất, total, got }
const U = require('./util');
const { ITEMS } = require('../data/items');

const COST = { 1: 30, 10: 270 };
const PITY = 150, FRAG_PER = 2, FRAG_EX = 250;
const POOL = [   // trọng số trên 10.000
  { k: 'piece', w: 80 },
  { k: 'boss', w: 300, items: [['boss_chest', 1]] },
  { k: 'luck', w: 150, items: [['lucky_stone', 1]] },
  { k: 'stone2', w: 400, items: [['stone2', 2]] },
  { k: 'insure', w: 250, items: [['insure', 1]] },
  { k: 'frag', w: 1400, items: [['hv_frag', 6]] },
  { k: 'stone', w: 1200, items: [['stone', 5]] },
  { k: 'chest', w: 1000, items: [['lucky_chest', 1]] },
  { k: 'pet', w: 1200, items: [['pet_food', 3]] },
  { k: 'gold', w: 4020, gold: 30000 }
];
const PIECES = ['wp', 'amulet', 'ring'];
const pieceId = (c, k) => k === 'wp' ? `hv_wp_${c.cls}` : k === 'amulet' ? 'hv_amulet' : 'hv_ring';

class Gacha {
  constructor(world) { this.w = world; world.gacha = this; }
  st(c) { return c.hvg || (c.hvg = { n: 0, total: 0, got: 0 }); }
  // đang có món nào (túi, đang mặc, kho)
  owned(c) {
    const has = {};
    const chk = s => { const it = s && ITEMS[s.id]; if (!it || !it.hv) return; has[it.slot === 'weapon' ? 'wp' : it.slot === 'amulet' ? 'amulet' : 'ring'] = 1; };
    (c.inv || []).forEach(chk); Object.values(c.equip || {}).forEach(chk); ((c.bank && c.bank.items) || []).forEach(chk);
    return has;
  }
  view(p, res, k) {
    const c = p.c, s = this.st(c), has = this.owned(c);
    return { k: k || null, big: !!(res && res.some(r => r.big)), cost: COST, pity: PITY, left: Math.max(1, PITY - s.n), total: s.total, frags: U.countItem(c, 'hv_frag'), fragEx: FRAG_EX, fragPer: FRAG_PER, knb: c.knb | 0,
      pieces: PIECES.map(k => ({ k, id: pieceId(c, k), has: !!has[k] })), rate: POOL.find(x => x.k === 'piece').w / 100,
      pool: POOL.filter(x => x.k !== 'piece').map(x => ({ items: x.items, gold: x.gold })), res: res || null, hvSet: p.stats && p.stats.hvSet };
  }
  send(p, res, k) { p.socket.emit('gacha', this.view(p, res, k)); }
  pickPiece(c) {
    const has = this.owned(c), miss = PIECES.filter(k => !has[k]);
    const list = miss.length ? miss : PIECES;
    return list[U.randInt(0, list.length - 1)];
  }
  roll() {
    let r = Math.random() * 10000;
    for (const x of POOL) { if ((r -= x.w) < 0) return x; }
    return POOL[POOL.length - 1];
  }
  spin(p, n, k) {
    if (!PIECES.includes(k)) k = null;   // máy nào ra món đó; không chọn máy (nút ở Kỳ Trân) thì ưu tiên món còn thiếu
    const c = p.c, w = this.w, cost = COST[n];
    if (!cost) return;
    if (p.trade) return w.toast(p, 'Đang giao dịch', 'error');
    if (c.inv.length + 3 > U.invSize(c)) return w.toast(p, 'Túi đồ sắp đầy – dọn bớt rồi quay', 'error');
    if (!w.payKnb(c, cost)) return w.toast(p, `Cần ${cost} Nguyên Bảo`, 'error');
    const s = this.st(c), res = [], give = { gold: 0, items: [] };
    const add = (id, q) => { const f = give.items.find(x => x[0] === id); if (f) f[1] += q; else give.items.push([id, q]); };
    for (let i = 0; i < n; i++) {
      s.n++; s.total++;
      let x = this.roll();
      if (s.n >= PITY) x = POOL[0];   // bảo hiểm
      if (x.k === 'piece') {
        const pk = k || this.pickPiece(c), id = pieceId(c, pk);
        s.n = 0; s.got++;
        add(id, 1); res.push({ id, q: 1, big: 1 });
        w.features.brag(`🐢 ${c.name} quay Huyền Vũ Bảo Hạp nhận được [${ITEMS[id].name}]!`);
        w.db.log('gacha', `${c.name} ra ${ITEMS[id].name} (lượt ${s.total})`, { user: p.userId });
      } else if (x.gold) { give.gold += x.gold; res.push({ gold: x.gold }); }
      else for (const [id, q] of x.items) { add(id, q); res.push({ id, q }); }
      add('hv_frag', FRAG_PER);
    }
    w.giveReward(p, give, `🐢 Huyền Vũ Bảo Hạp x${n}`, { bind: true });
    // máy quay trên bản đồ sáng lên cho người xung quanh thấy (trúng Thần Khí: ánh đỏ rực)
    w.io.to('map:' + p.mapId).emit('gachaFx', { k: k || 'wp', big: res.some(r => r.big) ? 1 : 0, name: c.name });
    w.db.log('gacha', `${c.name} quay Huyền Vũ Bảo Hạp x${n} (−${cost} Nguyên Bảo)`, { user: p.userId });
    p.dirtyMe = true; w.db.markDirty();
    this.send(p, res, k);
  }
  exchange(p, k) {
    const c = p.c, w = this.w;
    if (!PIECES.includes(k)) return;
    if (U.countItem(c, 'hv_frag') < FRAG_EX) return w.toast(p, `Cần ${FRAG_EX} Huyền Vũ Tinh Phách`, 'error');
    const id = pieceId(c, k);
    if (!U.removeItemById(c, 'hv_frag', FRAG_EX)) return;
    w.giveReward(p, { items: [[id, 1]] }, '🐢 Đổi Tinh Phách', { bind: true });
    w.features.brag(`🐢 ${c.name} gom đủ Tinh Phách, đổi được [${ITEMS[id].name}]!`);
    w.db.log('gacha', `${c.name} đổi ${FRAG_EX} Tinh Phách lấy ${ITEMS[id].name}`, { user: p.userId });
    p.dirtyMe = true; w.db.markDirty();
    this.send(p, [{ id, q: 1, big: 1 }]);
  }
  action(p, d) {
    if (!d) return;
    if (d.op === 'view') return this.send(p, null, d.k);
    if (d.op === 'spin') return this.spin(p, d.n === 10 ? 10 : 1, d.k);
    if (d.op === 'ex') return this.exchange(p, d.k);
  }
}

module.exports = { Gacha, COST, PITY, FRAG_EX };
