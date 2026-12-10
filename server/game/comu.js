// Cổ Mộ Bí Cảnh: người đang luyện công ở bãi quái, mỗi ngày được "phát hiện lối vào Cổ Mộ" đúng 1 lần (sau một quãng luyện ngẫu nhiên).
// Trước khi mở hiện bảng hỏi, bảng tồn tại 3 phút: Vào thì được đưa vào Cổ Mộ riêng, Bỏ qua / hết giờ là mất lượt hôm nay.
// Cổ Mộ tồn tại 30 phút: quái là bản yếu của quái bãi đang luyện (ít máu, đánh nhẹ) nhưng kinh nghiệm và ngân lượng nhiều hơn.
// LUẬT GẶP: chỉ khi đang tự luyện công (hạ quái) ở bản đồ luyện công khu thường – KHÔNG tính Khu VIP, trong thành, lúc đang dùng Vé Treo Máy
// hay máy chủ treo hộ (những lúc đó phút luyện đứng yên, không mất lượt). Đủ 60 phút trong ngày là chắc chắn gặp.
// Bảng mời (3 phút) hết giờ mà chưa bấm Vào: mất lượt hôm đó, như bấm Bỏ qua. Mất kết nối trong Cổ Mộ: vào lại game được đưa thẳng về Cổ Mộ (còn giờ).
// Hết giờ Cổ Mộ / tự rời / dịch chuyển: về lại đúng chỗ đang luyện.
const U = require('./util');
const { MAPS, TILE, generateInstance, baseOf } = require('../data/maps');
const { MONSTERS } = require('../data/monsters');

const LIFE = 30 * 60000, OFFER_MS = 3 * 60000;   // bảng hỏi chờ 3 phút (người đang treo kịp thấy)
const TRAIN_MIN = process.env.COMU_TEST ? [1, 1] : [60, 60];   // đúng 60 phút luyện / treo là chắc chắn gặp             // phút luyện công (có hạ quái) trong ngày trước khi gặp Cổ Mộ: ngẫu nhiên trong khoảng này
const MOD = { hp: 0.35, atk: 0.4, def: 0.6, exp: 2.5, gold: 2.5 };   // ngân lượng: con nào cũng rơi, mỗi đống x2 (world.js) -> 5 lần lượng gốc mỗi con   // quái Cổ Mộ: yếu hơn, thưởng nhiều hơn
const NAME = 'Cổ Mộ Bí Cảnh';
const LOG_DAYS = 14;
const VIP_ID = 'comu_vip', VIP_N = 10, VIP_MS = 24 * 3600e3;   // Vé Cổ Mộ VIP: 24 giờ, 10 lượt vào   // nhật ký vào Cổ Mộ (trang quản trị): giữ 14 ngày
let seq = 1;
const cache = new Map();
const weak = tpl => {
  let t = cache.get(tpl.id);
  if (!t) {
    t = Object.assign({}, tpl, { hp: Math.max(1, Math.round(tpl.hp * MOD.hp)), atk: Math.max(1, Math.round(tpl.atk * MOD.atk)), def: Math.round((tpl.def || 0) * MOD.def),
      exp: Math.round(tpl.exp * MOD.exp), gold: Math.round((tpl.gold || 0) * MOD.gold), respawn: 5000, comu: true });
    cache.set(tpl.id, t);
  }
  return t;
};

class Comu {
  constructor(world) { this.w = world; this.inst = new Map(); }   // mapId -> { id, uid, endAt, ret }
  today() { return U.vnDay(); }
  isComu(mapId) { return !!(MAPS[mapId] && MAPS[mapId].comu); }
  // đang treo máy VIP: Vé Treo Máy đang chạy (chỉ chạy khi bật Tự động) hoặc máy chủ treo hộ lúc thoát game
  vipAfk(p) { return !!(p.offline || ((p.c.autoTicket || 0) > Date.now() && !((p.c.tkPause | 0) > 0))); }
  trainingMap(mapId) {
    const d = MAPS[mapId];
    return !!(d && !d.town && !d.safe && !d.instance && !d.pvp && !d.vip && !d.gemMine && (d.spawns || []).length);   // Khu VIP (khu treo máy) không gặp Cổ Mộ
  }
  st(c) { const d = this.today(); if (!c.comu || c.comu.d !== d) c.comu = { d, m: 0, need: U.randInt(TRAIN_MIN[0], TRAIN_MIN[1]) }; return c.comu; }

  // mỗi phút: cộng phút luyện công, đủ thì mời
  onMinute(now) {
    for (const p of this.w.players.values()) {
      const c = p.c;
      if (!c || p.dead || c.level < 10 || p.comuOffer || this.isComu(p.mapId)) continue;
      if (!this.trainingMap(p.mapId)) continue;   // thành, Khu VIP, phó bản…: không tính, không mất lượt
      if (p.user && p.user.bot) continue;
      if (this.vipAfk(p)) continue;               // đang dùng Vé Treo Máy / máy chủ treo hộ: không tính, không mất lượt
      if ((c.comuGift | 0) > 0) { this.offer(p, now, true); continue; }   // lượt quản trị viên tặng: đứng ở bãi luyện khu thường là gặp ngay
      const s = this.st(c);
      if (s.shown) continue;
      if (s.m >= s.need) { this.offer(p, now); continue; }   // đủ giờ lúc treo offline: vào game ra bãi là gặp
      if (!(p.lastKillAt > now - 90000)) continue;   // phải đang hạ quái
      s.m++;
      if (s.m >= s.need) this.offer(p, now);
    }
  }
  offer(p, now, gift) {
    const s = this.st(p.c);
    if (gift) { p.c.comuGift = Math.max(0, (p.c.comuGift | 0) - 1); p.comuGiftOffer = 1; }
    else { s.shown = 1; p.comuGiftOffer = 0; }   // mỗi ngày chỉ gặp 1 lần, dù vào hay không
    p.comuOffer = now + OFFER_MS;
    p.socket.emit('comuOffer', { until: p.comuOffer, now, life: LIFE / 60000, name: NAME });
    this.w.db.markDirty();
  }
  // Vé Cổ Mộ VIP: lần đầu dùng kích hoạt 24 giờ / 10 lượt (c.comuVip); mỗi lần dùng hiện ngay bảng vào. Hết lượt / hết giờ: mất 1 vé.
  vipState(c) {
    const v = c.comuVip;
    if (v && (v.n <= 0 || Date.now() >= v.until)) { c.comuVip = null; U.removeItemById(c, VIP_ID, 1); this.w.db.markDirty(); return { expired: 1 }; }
    return v ? { v } : {};
  }
  useVip(p, uid) {
    const w = this.w, c = p.c, err = t => w.toast(p, t, 'error');
    if (c.level < 10) return err('Cần đạt cấp 10 để vào Cổ Mộ');
    if (this.isComu(p.mapId)) return err('Bạn đang ở trong Cổ Mộ rồi');
    if (p.comuOffer) return err('Bảng vào Cổ Mộ đang mở');
    const d = MAPS[p.mapId];
    if (!d || d.instance || d.tongkim || d.hoason || d.siege || d.duelArena || d.pvp || d.id === 'dai_hoi') return err('Không dùng vé được ở đây (phó bản / sự kiện / đấu trường)');
    if (p.dead || p.duel || p.trade || w.escort.carts.has(p.userId)) return err('Không dùng vé được lúc này');
    let st = this.vipState(c);
    if (st.expired) w.toast(p, '🪦 Vé Cổ Mộ VIP cũ đã hết hạn.', 'info');
    if (!st.v) {
      if (U.countItem(c, VIP_ID) < 1) return;
      c.comuVip = { until: Date.now() + VIP_MS, n: VIP_N };
      w.toast(p, `🪦 Đã kích hoạt Vé Cổ Mộ VIP: ${VIP_N} lượt vào Cổ Mộ trong 24 giờ.`, 'reward');
    }
    const v = c.comuVip, now = Date.now();
    p.comuGiftOffer = 0; p.comuVipOffer = 1;
    p.comuOffer = now + OFFER_MS;
    p.socket.emit('comuOffer', { until: p.comuOffer, now, life: LIFE / 60000, name: NAME, vip: { n: v.n, until: v.until } });
    p.dirtyMe = true; w.db.markDirty();
  }
  action(p, d) {
    if (d && d.op === 'leave') return this.leave(p, 'recall');
    if (!d || !p.comuOffer) return;
    const ok = d.op === 'enter' && Date.now() <= p.comuOffer;
    p.comuOffer = 0;
    p.socket.emit('comuOffer', null);
    if (p.comuVipOffer) {   // vào bằng Vé Cổ Mộ VIP: bỏ qua không mất lượt
      p.comuVipOffer = 0;
      if (d.op !== 'enter') return this.w.toast(p, 'Đã đóng bảng – Vé Cổ Mộ VIP không bị trừ lượt.', 'info');
      if (!ok) return;
      const st = this.vipState(p.c);
      if (!st.v) return this.w.toast(p, 'Vé Cổ Mộ VIP đã hết hạn.', 'error');
      if (!this.open(p, true)) return;
      st.v.n--;
      const left = st.v.n;
      if (left <= 0) { p.c.comuVip = null; U.removeItemById(p.c, VIP_ID, 1); }
      setTimeout(() => this.w.toast(p, left > 0 ? `🎫 Vé Cổ Mộ VIP còn ${left} lượt (hết hạn sau ${Math.ceil((st.v.until - Date.now()) / 3600e3)} giờ).` : '🎫 Vé Cổ Mộ VIP đã dùng hết 10 lượt.', 'info'), 1500);
      p.dirtyMe = true; this.w.db.markDirty();
      return;
    }
    if (d.op !== 'enter') { this.addLog(p, { skip: 1 }); p.comuGiftOffer = 0; }
    if (d.op !== 'enter') return this.w.toast(p, 'Bạn đã bỏ qua lối vào Cổ Mộ. Ngày mai có thể gặp lại.', 'info');
    if (!ok) return this.w.toast(p, 'Lối vào Cổ Mộ đã khép lại…', 'error');
    this.open(p);
  }
  open(p, vip) {
    const w = this.w, c = p.c;
    if (p.dead || p.duel || p.trade || (!vip && !this.trainingMap(p.mapId)) || w.escort.carts.has(p.userId) || this.isComu(p.mapId)) { w.toast(p, vip ? 'Không vào Cổ Mộ được lúc này' : 'Lối vào Cổ Mộ đã khép lại (bạn đã rời bãi luyện công)', 'error'); return false; }
    const uniq = this.pickMons(c.level);   // quái theo đúng cấp nhân vật (không theo bãi đang đứng)
    if (!uniq.length) { w.toast(p, 'Lối vào Cổ Mộ đã khép lại…', 'error'); return false; }
    const ret = { map: p.mapId, x: p.x, y: p.y };
    this.create(p, ret, Date.now() + LIFE, this.addLog(p, { map: MAPS[ret.map] ? MAPS[ret.map].name : ret.map }), uniq);
    w.toast(p, `🪦 Bước vào ${NAME}! Quái ở đây yếu hơn nhưng cho nhiều kinh nghiệm và ngân lượng. Lối ra sẽ khép sau 30 phút.`, 'reward');
    return true;
  }
  // dựng phòng Cổ Mộ riêng (mới vào, hoặc dựng lại khi người chơi vào lại game mà máy chủ đã khởi động lại)
  create(p, ret, endAt, log, uniq) {
    const w = this.w, c = p.c;
    uniq = uniq || this.pickMons(c.level);
    const mapId = `comu_${seq++}`;
    const map = generateInstance(mapId, { name: NAME, theme: 'tomb', w: 44, h: 34, seed: 900 + (seq % 50), lv: (L => `${Math.min(...L)}-${Math.max(...L)}`)(uniq.map(id => MONSTERS[id].lv)), tier: Math.min(9, Math.floor(c.level / 10)), home: p.mapId,
      spawns: uniq.flatMap(id => [[id, 9], [id, 8]]).slice(0, 6) });
    map.comu = true; map.noPk = true;
    MAPS[mapId] = map;
    w.maps[mapId] = { def: map, players: new Set(), monsters: new Map(), drops: new Map() };
    for (const sp of map.spawns) for (let i = 0; i < sp.count; i++) w.spawnMonster(mapId, weak(MONSTERS[sp.mon]), sp, { noElite: true });
    const I = { id: mapId, uid: p.userId, endAt, ret, at: Date.now(), log };
    this.inst.set(mapId, I);
    c.comuRun = { map: mapId, endAt, ret, logT: log ? log.t : 0 };
    c.pbReturn = ret.map;   // Cổ Mộ đã đóng hẳn: đăng nhập lại ở bãi luyện cũ
    if (p.recall) w.cancelRecall(p);
    w.enterMap(p, mapId, (map.center.x + 0.5) * TILE, (map.center.y + 0.5) * TILE);
    this.sync(p);
    p.dirtyMe = true; w.db.markDirty();
    return I;
  }
  // mất kết nối / thoát game giữa chừng: giữ phòng và lượt tới hết giờ (máy chủ.removePlayer gọi)
  onDisconnect(p) {
    const I = this.inst.get(p.mapId), run = p.c.comuRun;
    if (!I || !run) return;
    I.away = 1;
    if (I.log) { I.log.dc = (I.log.dc | 0) + 1; this.w.db.markDirty(); }
  }
  // vào lại game: còn giờ Cổ Mộ thì đưa thẳng vào lại (máy chủ vừa khởi động lại: dựng phòng mới với thời gian còn lại)
  onLogin(p) {
    const c = p.c, run = c.comuRun;
    if (!run) return false;
    if (!run.endAt || Date.now() >= run.endAt - 15000) { c.comuRun = null; c.pbReturn = null; return false; }
    let I = this.inst.get(run.map);
    if (!I || I.uid !== p.userId || !this.w.maps[I.id]) {
      const log = (this.w.db.data.comuLog || []).find(e => e.uid === p.userId && e.t === run.logT) || null;
      I = this.create(p, run.ret, run.endAt, log);
    } else {
      const m = MAPS[I.id];
      this.w.enterMap(p, I.id, (m.center.x + 0.5) * TILE, (m.center.y + 0.5) * TILE);
      this.sync(p);
    }
    I.away = 0;
    const left = Math.ceil((run.endAt - Date.now()) / 60000);
    setTimeout(() => this.w.toast(p, `🪦 Tiếp tục ${NAME} – còn ${left} phút.`, 'reward'), 1500);
    return true;
  }
  // 3 loại quái bãi luyện công có cấp gần cấp nhân vật nhất (ưu tiên không cao hơn quá 2 cấp)
  pickMons(lv) {
    if (!this.pool) {
      const s = new Set();
      for (const m of Object.values(MAPS)) if (!m.town && !m.safe && !m.instance && !m.base && !m.pvp) for (const sp of m.spawns || []) s.add(sp.mon);
      this.pool = [...s].filter(id => MONSTERS[id] && !MONSTERS[id].boss && !MONSTERS[id].event);
    }
    const score = id => { const d = MONSTERS[id].lv - lv; return d > 2 ? d * 3 : Math.abs(d); };
    return [...this.pool].sort((a, b) => score(a) - score(b)).slice(0, 3);
  }
  sync(p) {
    const I = this.inst.get(p.mapId);
    p.socket.emit('comu', I ? { name: NAME, endAt: I.endAt, now: Date.now() } : null);
  }
  // rời Cổ Mộ bằng mọi cách (hết giờ, Hồi Thành Phù, chết về thành, dịch chuyển): huỷ lượt, map tự đóng
  onExit(p, fromMapId) {
    const I = this.inst.get(fromMapId);
    if (!I) return;
    if (I.log && !I.log.out) { I.log.out = Date.now(); I.log.kills = (p.c.kills | 0) - (I.log.k0 | 0); this.w.db.markDirty(); }
    p.c.comuRun = null; p.c.pbReturn = null;
    p.socket.emit('comu', null);
  }
  leave(p, why) {
    const I = this.inst.get(p.mapId);
    if (!I) return;
    const r = I.ret, ok = r && MAPS[r.map] && this.w.maps[r.map];
    if (ok) this.w.enterMap(p, r.map, r.x, r.y); else this.w.teleport(p, 'tuong_duong');
    if (why === 'time') this.w.toast(p, '⏳ Cổ Mộ đã khép lại – bạn trở về bãi luyện công', 'info');
    else if (why === 'recall') this.w.toast(p, 'Đã rời Cổ Mộ', 'info');
  }
  // chết trong Cổ Mộ: đứng dậy ngay tại Cổ Mộ (50% máu) thay vì về thành
  onRespawn(p) {
    const I = this.inst.get(p.mapId);
    if (!I) return false;
    p.c.hp = Math.round(p.stats.maxHp * 0.5); p.c.mp = Math.round(p.stats.maxMp * 0.5);
    p.weakUntil = 0; p.dodgeUntil = Date.now() + 3000;
    p.socket.emit('revived', { here: false });
    const m = MAPS[I.id];
    p.x = (m.center.x + 0.5) * TILE; p.y = (m.center.y + 0.5) * TILE; p.socket.emit('pos', { x: p.x, y: p.y });
    p.dirtyMe = true;
    return true;
  }
  tick(now) {
    const min = Math.floor(now / 60000);
    if (this.lastMin !== min) { this.lastMin = min; try { this.onMinute(now); } catch (e) { console.error('[comu]', e); } }
    for (const p of this.w.players.values()) if (p.comuOffer && p.comuVipOffer && now > p.comuOffer + 2000) { p.comuOffer = 0; p.comuVipOffer = 0; p.socket.emit('comuOffer', null); }   // vé VIP: hết giờ không mất lượt
    for (const p of this.w.players.values()) if (p.comuOffer && now > p.comuOffer + 2000) {
      // hết giờ mà chưa bấm Vào: MẤT LƯỢT hôm đó (như bấm Bỏ qua; lượt quản trị viên tặng cũng mất)
      p.comuOffer = 0; p.socket.emit('comuOffer', null);
      this.w.toast(p, '🪦 Lối vào Cổ Mộ đã khép lại – bạn đã bỏ lỡ lượt hôm nay.', 'error');
      {   // ghi lại cho quản trị viên: gộp 1 dòng / người / ngày
        const L = this.w.db.data.comuLog || [], e = L.find(x => x.miss && x.uid === p.userId && x.day === this.today());
        if (e) { e.n = (e.n | 0) + 1; e.out = now; this.w.db.markDirty(); } else this.addLog(p, { miss: 1, n: 1, out: now });
      }
      p.comuGiftOffer = 0;
      this.w.db.markDirty();
    }
    for (const I of this.inst.values()) {
      const m = this.w.maps[I.id];
      if (!m) { this.inst.delete(I.id); continue; }
      if (now >= I.endAt) for (const q of [...m.players]) this.leave(q, 'time');
      if (m.players.size === 0 && now - I.at > 5000 && !(I.away && now < I.endAt)) this.destroy(I);   // chủ phòng mất kết nối: giữ phòng tới hết giờ
    }
  }
  // tình trạng Cổ Mộ hôm nay cho người chơi tự xem (bảng 🎉 Sự kiện)
  status(p) {
    const c = p.c, s = this.st(c), today = this.today(), now = Date.now();
    const L = (this.w.db.data.comuLog || []).filter(x => x.uid === p.userId && x.day === today);
    const entered = L.filter(x => !x.skip && !x.miss), last = L[L.length - 1];
    const extra = this.w.extra ? (this.w.extra.st(c).comu | 0) : 0;
    let state, why = '';
    const run = c.comuRun && c.comuRun.endAt > now ? c.comuRun : null;
    if (run && this.isComu(p.mapId)) state = 'in';
    else if (!s.shown) state = s.m >= s.need ? 'ready' : 'count';
    else if (p.comuOffer) state = 'offer';
    else if (last && last.miss && !entered.some(x => x.t > last.t)) state = 'miss';
    else if (last && last.skip) state = 'skip';
    else state = entered.length ? 'done' : 'used';
    // chỗ đang đứng có được tính giờ không
    if (c.level < 10) why = 'Cần đạt cấp 10';
    else if (this.isComu(p.mapId)) why = '';
    else if (!MAPS[p.mapId] || MAPS[p.mapId].town || MAPS[p.mapId].safe) why = 'Đang ở trong thành – không tính giờ';
    else if (MAPS[p.mapId].vip) why = 'Đang ở Khu VIP – không tính giờ';
    else if (!this.trainingMap(p.mapId)) why = 'Bản đồ này không tính giờ (phó bản, đấu trường…)';
    else if (this.vipAfk(p)) why = 'Đang dùng Vé Treo Máy – không tính giờ (tắt Tự động để vé tạm dừng)';
    return { state, m: Math.min(s.m | 0, s.need | 0), need: s.need | 0, why, counting: !why && !this.isComu(p.mapId), left: run ? Math.ceil((run.endAt - now) / 60000) : 0,
      gift: c.comuGift | 0, extra, extraMax: this.w.extra ? (require('./extra').EXTRA.comu.max) : 0, entered: entered.length, life: LIFE / 60000 };
  }
  // nhật ký Cổ Mộ cho trang quản trị: db.data.comuLog = [{ t (giờ vào), out (giờ ra), day, uid, name, lv, gift, skip, map }]
  addLog(p, extra) {
    const db = this.w.db, L = db.data.comuLog || (db.data.comuLog = []), now = Date.now();
    const e = Object.assign({ t: now, out: 0, day: this.today(), uid: p.userId, name: p.c.name, lv: p.c.level, gift: p.comuGiftOffer ? 1 : 0, vip: p.comuVipOffer ? 1 : 0, k0: p.c.kills | 0 }, extra || {});
    L.push(e);
    const cut = now - LOG_DAYS * 86400000;
    while (L.length && (L[0].t < cut || L.length > 20000)) L.shift();
    db.markDirty();
    return e;
  }
  // quản trị viên tặng lượt Cổ Mộ: người đang ở bãi luyện công gặp lối vào trong vòng 1 phút, chưa ở bãi thì gặp khi ra bãi
  gift(c, n, p) {
    c.comuGift = Math.max(0, Math.min(20, (c.comuGift | 0) + n));
    if (p) this.w.toast(p, `🪦 Quản trị viên tặng bạn ${n} lượt vào ${NAME}! Ra bãi luyện công (cấp 10+) là gặp lối vào.`, 'reward');
    return c.comuGift;
  }
  destroy(I) {
    this.inst.delete(I.id);
    delete this.w.maps[I.id];
    delete MAPS[I.id];
  }
}
module.exports = { Comu, LIFE, OFFER_MS };
