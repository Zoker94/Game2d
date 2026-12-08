// 🐢 Huyền Vũ Bảo Hạp – quay bằng Nguyên Bảo để săn bộ Thần Khí Huyền Vũ (vũ khí theo phái + dây chuyền + nhẫn, data/items.js HV_SET).
//  - 4 máy (k = wp | amulet | ring | ringr) đặt 4 nơi ở Tương Dương, máy nào ra đúng món của máy đó.
//  - 1 lượt 5 Nguyên Bảo, 10 lượt 50 (máy Thiên Cơ – Nhẫn Phải Hoàn Mỹ: 10 / 100) (tính vào Tích Tiêu). Mọi phần thưởng là đồ khoá.
//  - Mỗi lượt: rơi 1 món theo bảng POOL (Thần Khí 1%) và luôn kèm FRAG_PER Huyền Vũ Tinh Phách.
//  - Bảo hiểm riêng từng máy: lượt thứ PITY chưa ra Thần Khí thì chắc chắn ra.
//  - Đổi Tinh Phách: FRAG_EX Tinh Phách = 1 món Thần Khí tuỳ chọn.
// Dữ liệu nhân vật: c.hvg = { total, got, m: { wp|amulet|ring: { n: số lượt từ lần ra gần nhất, t: tổng lượt máy đó, g: số lần ra } } }
const U = require('./util');
const { ITEMS } = require('../data/items');

const COST = { 1: 5, 10: 50 }, COST_K = { ringr: { 1: 10, 10: 100 } };
const costOf = k => COST_K[k] || COST;
const PITY = 100, FRAG_PER = 1, FRAG_EX = 200;
const POOL = [   // trọng số trên 10.000 (1 lượt = 5 Nguyên Bảo nên quà quý để rất hiếm)
  { k: 'piece', w: 100 },
  { k: 'boss', w: 50, items: [['boss_chest', 1]] },
  { k: 'luck', w: 50, items: [['lucky_stone', 1]] },
  { k: 'insure', w: 50, items: [['insure', 1]] },
  { k: 'stone2', w: 100, items: [['stone2', 1]] },
  { k: 'chest', w: 300, items: [['lucky_chest', 1]] },
  { k: 'frag', w: 1500, items: [['hv_frag', 2]] },
  { k: 'stone', w: 1500, items: [['stone', 1]] },
  { k: 'pet', w: 1450, items: [['pet_food', 1]] },
  { k: 'gold', w: 4900, gold: 5000 }
];
const MNAME = { wp: 'Thần Binh', amulet: 'Hộ Tâm Liên', ring: 'Quy Giáp Giới', ringr: 'Thiên Cơ' };
const PIECES = ['wp', 'amulet', 'ring', 'ringr'];
const NO_EX = new Set(['ringr']);   // Nhẫn Phải Hoàn Mỹ không đổi bằng Tinh Phách
const pieceId = (c, k) => k === 'wp' ? `hv_wp_${c.cls}` : k === 'amulet' ? 'hv_amulet' : k === 'ringr' ? 'hv_ring_r' : 'hv_ring';

class Gacha {
  constructor(world) { this.w = world; world.gacha = this; }
  st(c) {
    const s = c.hvg || (c.hvg = { total: 0, got: 0 });
    if (!s.m) { s.m = {}; if (s.n) s.m.wp = { n: Math.min(PITY - 1, s.n), t: 0, g: 0 }; delete s.n; }   // dữ liệu cũ: lượt bảo hiểm dồn vào máy Thần Binh
    for (const k of PIECES) if (!s.m[k]) s.m[k] = { n: 0, t: 0, g: 0 };
    return s;
  }
  // đang có món nào (túi, đang mặc, kho)
  owned(c) {
    const has = {};
    const chk = s => { const it = s && ITEMS[s.id]; if (it && it.hvk) has[it.hvk] = 1; };
    (c.inv || []).forEach(chk); Object.values(c.equip || {}).forEach(chk); ((c.bank && c.bank.items) || []).forEach(chk);
    return has;
  }
  view(p, res, k) {
    const c = p.c, s = this.st(c), has = this.owned(c);
    const ms = Object.fromEntries(PIECES.map(x => [x, { n: s.m[x].n, t: s.m[x].t, g: s.m[x].g, left: Math.max(1, PITY - s.m[x].n) }]));
    return { k: k || null, big: !!(res && res.some(r => r.big)), cost: costOf(k), costs: Object.fromEntries(PIECES.map(x => [x, costOf(x)])), noEx: [...NO_EX], pity: PITY, ms, total: s.total, frags: U.countItem(c, 'hv_frag'), fragEx: FRAG_EX, fragPer: FRAG_PER, knb: c.knb | 0,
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
    if (!PIECES.includes(k)) k = 'wp';   // máy nào ra món đó
    const c = p.c, w = this.w, cost = costOf(k)[n];
    if (!cost) return;
    if (p.trade) return w.toast(p, 'Đang giao dịch', 'error');
    if (c.inv.length + 3 > U.invSize(c)) return w.toast(p, 'Túi đồ sắp đầy – dọn bớt rồi quay', 'error');
    if (!w.payKnb(c, cost)) return w.toast(p, `Cần ${cost} Nguyên Bảo`, 'error');
    const s = this.st(c), m = s.m[k], res = [], give = { gold: 0, items: [] };
    const add = (id, q) => { const f = give.items.find(x => x[0] === id); if (f) f[1] += q; else give.items.push([id, q]); };
    for (let i = 0; i < n; i++) {
      m.n++; m.t++; s.total++;
      let x = this.roll();
      const pity = m.n >= PITY;
      if (pity) x = POOL[0];   // bảo hiểm
      if (x.k === 'piece') {
        const id = pieceId(c, k), at = m.t, gap = m.n;
        m.n = 0; m.g++; s.got++;
        add(id, 1); res.push({ id, q: 1, big: 1, at: m.t });
        w.features.brag(`🎰 ${c.name} quay Máy ${MNAME[k]} lần thứ ${at}${pity ? ' (bảo hiểm)' : ''} trúng [${ITEMS[id].name}]!`);
        w.db.log('gacha', `${c.name} ra ${ITEMS[id].name} (máy ${MNAME[k]}, lượt thứ ${at}, ${gap} lượt kể từ lần trúng trước)`, { user: p.userId });
      } else if (x.gold) { give.gold += x.gold; res.push({ gold: x.gold }); }
      else for (const [id, q] of x.items) { add(id, q); res.push({ id, q }); }
      add('hv_frag', FRAG_PER);
    }
    w.giveReward(p, give, `🎰 Máy ${MNAME[k]} x${n}`, { bind: true });
    const big = res.some(r => r.big);
    w.toast(p, big ? `🎉 Trúng ${k === 'ringr' ? 'Nhẫn Hoàn Mỹ' : 'Thần Khí'}! Máy ${MNAME[k]} đã quay ${m.t} lần` : `🎰 Máy ${MNAME[k]}: đã quay ${m.t} lần · còn ${PITY - m.n} lần chắc chắn trúng ${k === 'ringr' ? 'Nhẫn Hoàn Mỹ' : 'Thần Khí'}`, big ? 'reward' : 'info');
    // máy quay trên bản đồ sáng lên cho người xung quanh thấy (trúng Thần Khí: ánh đỏ rực)
    w.io.to('map:' + p.mapId).emit('gachaFx', { k, big: big ? 1 : 0, name: c.name, n });
    w.db.log('gacha', `${c.name} quay máy ${MNAME[k]} x${n} (−${cost} Nguyên Bảo)`, { user: p.userId });
    p.dirtyMe = true; w.db.markDirty();
    this.send(p, res, k);
  }
  exchange(p, k) {
    const c = p.c, w = this.w;
    if (!PIECES.includes(k) || NO_EX.has(k)) return;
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
