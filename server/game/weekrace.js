// Đua Top Tuần: 4 bảng xếp hạng chạy từ 00:00 Thứ 6 tới hết 23:59 Thứ 5 (giờ Việt Nam). Tuần đầu tiên gộp từ lúc mở máy chủ
// (Thứ 5, 05/11/2026) tới hết Thứ 5 12/11/2026. Hết tuần máy chủ tự trao thưởng top 10
// mỗi bảng (online nhận ngay, offline nhận khi vào game), thông báo toàn máy chủ rồi mở tuần mới.
//   level – số CẤP TĂNG THÊM trong tuần (tính cả phần kinh nghiệm lẻ; trùng sinh tính như lên tiếp: 1 lần = 120 cấp)
//   power – LỰC CHIẾN TĂNG THÊM trong tuần
//   boss  – số Boss hạ được trong tuần                 topup – Nguyên Bảo nạp trong tuần (không tính thưởng x2)
// Cấp / lực chiến lấy mốc lúc nhân vật xuất hiện lần đầu trong tuần (online lúc sang tuần: mốc ngay 00:00 Thứ 6) -> người mới,
// người cày chăm vẫn thắng được người đã mạnh sẵn. Tuần đầu (tới 12/11/2026) chưa có mốc: tính theo cấp / lực chiến hiện tại.
// Tài khoản quản trị / chủ server không tham gia xếp hạng. Bộ đếm theo tuần nằm ở c.wk = { w, boss, knb, lv0, pw0 }, tuần trước ở c.wkPrev.
const U = require('./util');
const { isOwner } = require('../owner');

const BOARDS = [
  { k: 'level', name: 'Top Cấp Độ', icon: '📈', unit: 'cấp tăng trong tuần', title: 'wk_level' },
  { k: 'power', name: 'Top Lực Chiến', icon: '⚔️', unit: 'lực chiến tăng trong tuần', title: 'wk_power' },
  { k: 'boss', name: 'Top Săn Boss', icon: '👹', unit: 'boss', title: 'wk_boss' },
  { k: 'topup', name: 'Top Nạp Tuần', icon: '💎', unit: 'Nguyên Bảo', title: 'wk_topup' },
  { k: 'pk', name: 'Top Đồ Sát', icon: '🩸', unit: 'lần hạ đối thủ ngang tầm', title: 'wk_pk' }
];
const { TITLES } = require('../data/titles');
const REWARD = [
  { knb: 150, items: [['boss_chest', 4], ['stone2', 4]] },
  { knb: 100, items: [['boss_chest', 3], ['stone2', 3]] },
  { knb: 50, items: [['boss_chest', 2], ['stone2', 2]] }
];
const REWARD_TOP10 = { knb: 15, items: [['lucky_chest', 2], ['boss_chest', 1]] };
// Server Tương Dương: tuần đang chạy lúc đổi thưởng (tuần số 2968, kết thúc 0:00 Thứ 6 27/11/2026) vẫn trao mức thưởng CŨ; từ tuần sau dùng mức mới ở trên
const OLD_WEEK = 2968;
const OLD_REWARD = [
  { knb: 500, items: [['boss_chest', 2], ['stone2', 3]] },
  { knb: 300, items: [['boss_chest', 1], ['stone2', 2]] },
  { knb: 200, items: [['boss_chest', 1], ['stone2', 1]] }
];
const OLD_TOP10 = { knb: 50, items: [['lucky_chest', 2]] };
const IS_MAIN = require('../realm').IS_MAIN;
// Top 1 Nạp Tuần: thêm bộ Thần Binh (5 món, đồ khoá) dùng 7 ngày – hết hạn tự biến mất (world.sweepRent), ngọc đang khảm trả lại túi
const RENT_SET = 'xv', RENT_DAYS = 7;
const DV_PARTS = ['helmet', 'armor', 'pants', 'boots', 'gloves'];
const RENT_WPN_PLUS = 15, RENT_WPN_GEMS = ['gem_ruby_5', 'gem_amethyst_5', 'gem_emerald_5', 'gem_topaz_5', 'gem_sapphire_5'];   // vũ khí Thần Binh của phái: +15, khảm đủ 3 đá cấp 5 (đá đi kèm, không tháo / không trả lại)
const ANNOUNCE_MIN = 30;   // phút: nhắc toàn máy chủ về Đua Top Nạp
const rewardsOf = w => (IS_MAIN && w === OLD_WEEK ? [...OLD_REWARD, OLD_TOP10] : [...REWARD, REWARD_TOP10]);
const DAY = 86400000, VN = 7 * 3600000;
// số thứ tự tuần: tuần bắt đầu 00:00 Thứ 6 (01/01/1970 là Thứ 5 nên ngày Thứ 6 đầu tiên là ngày số 1)
const rawWeek = t => Math.floor((Math.floor((t + VN) / DAY) - 1) / 7);
const FIRST_WEEK = rawWeek(Date.UTC(2026, 10, 12, 5));   // tuần chứa Thứ 5 12/11/2026: mọi thời điểm trước đó (kể cả ngày mở 05/11) tính vào tuần đầu
const weekId = (t = Date.now()) => Math.max(rawWeek(t), FIRST_WEEK);
const weekEnd = (w = weekId()) => ((w + 1) * 7 + 1) * DAY - VN;   // 00:00 Thứ 6 tuần sau = hết 23:59 Thứ 5 (giờ VN)
const GAIN_FROM = FIRST_WEEK + 1;   // từ tuần này: Cấp Độ / Lực Chiến xếp theo phần tăng trong tuần
// "cấp tổng" để đo phần tăng: trùng sinh = +120 cấp, cộng phần kinh nghiệm lẻ của cấp đang có
const lvTotal = c => (c.rebirth | 0) * 120 + (c.level | 0) + Math.min(0.999, (c.exp || 0) / Math.max(1, U.expNext(c.level | 0)));

class WeekRace {
  constructor(world, features, db) { this.w = world; this.f = features; this.db = db; world.weekRace = this; }
  get data() {
    const d = this.db.data.weekRace || (this.db.data.weekRace = { wid: weekId(), last: null, v: 2 });
    if (d.v !== 2) { d.v = 2; d.wid = weekId(); }   // đổi lịch tuần (Thứ 2 -> Thứ 6): không trao thưởng nhầm tuần cũ
    return d;
  }
  wk(c) {
    const w = weekId();
    if (!c.wk || c.wk.w !== w || c.wk.v !== 2) {
      if (c.wk && c.wk.w !== w) c.wkPrev = c.wk;   // giữ tuần trước để trao thưởng đúng nếu sang tuần trước lúc chốt bảng
      c.wk = { w, boss: 0, knb: 0, v: 2, lv0: lvTotal(c), pw0: c.power || 0 };   // mốc đầu tuần
    }
    if (c.wk.lv0 == null) { c.wk.lv0 = lvTotal(c); c.wk.pw0 = c.power || 0; }   // bộ đếm cũ chưa có mốc
    return c.wk;
  }
  add(c, key, n) { if (c) { this.wk(c)[key] = (this.wk(c)[key] || 0) + n; } }
  score(c, k, w) {
    const wk = c.wk && c.wk.w === w ? c.wk : c.wkPrev && c.wkPrev.w === w ? c.wkPrev : null;
    if (k === 'level' || k === 'power') {
      if (w < GAIN_FROM) return k === 'level' ? (c.rebirth | 0) * 1e13 + c.level * 1e10 + (c.exp || 0) : c.power || 0;   // tuần đầu: theo hiện tại
      if (!wk || wk.lv0 == null) return 0;
      // tuần đang chạy: hiện tại - mốc; tuần đã qua (đã sang tuần mới): mốc tuần mới - mốc tuần đó
      const nxt = wk === c.wkPrev && c.wk && c.wk.lv0 != null ? c.wk : null;
      const g = k === 'level' ? (nxt ? nxt.lv0 : lvTotal(c)) - wk.lv0 : (nxt ? nxt.pw0 : c.power || 0) - (wk.pw0 || 0);
      return g > 0 ? g : 0;
    }
    return wk ? (k === 'boss' ? wk.boss || 0 : k === 'pk' ? wk.pk || 0 : wk.knb || 0) : 0;
  }
  shown(c, k, w) {
    if (k === 'level' && w < GAIN_FROM) return c.level;
    if (k === 'level') return Math.floor(this.score(c, k, w) * 10) / 10;   // cấp tăng: 1 chữ số lẻ (tính cả kinh nghiệm)
    return Math.round(this.score(c, k, w));
  }
  rank(k, w = weekId(), n = 10) {
    const users = Object.values(this.db.data.users).filter(u => u.character && !u.banned && !u.isAdmin && !isOwner(u) && !u.streamer && !u.bot);
    return users.map(u => ({ u, s: this.score(u.character, k, w) })).filter(x => x.s > 0).sort((a, b) => b.s - a.s).slice(0, n);
  }
  rewardOf(i, w) { const R = rewardsOf(w); return i < 3 ? R[i] : R[3]; }
  // gọi mỗi phút: sang tuần mới thì trao thưởng tuần cũ
  onMinute() {
    const d = this.data, w = weekId();
    if (d.wid !== w) {
      const prev = d.wid; d.wid = w;
      if (prev) this.finish(prev);
      this.db.markDirty();
    }
    for (const p of this.w.players.values()) if (p.c && (!p.c.wk || p.c.wk.w !== w || p.c.wk.lv0 == null)) this.wk(p.c);   // ai đang online: đặt mốc đầu tuần ngay
    for (const p of this.w.players.values()) if (p.c && !p.user.bot) this.w.sweepRent(p.c, p);   // đồ có thời hạn hết hạn
    const mn = Math.floor(Date.now() / 60000);
    if (mn % ANNOUNCE_MIN === 15 && this.w.players.size) try { this.remind(); } catch (e) { console.error('weekrace remind', e); }
  }
  finish(w) {
    const last = { w, at: Date.now(), boards: {} }, lines = [];
    for (const b of BOARDS) {
      const r = this.rank(b.k, w);
      last.boards[b.k] = r.map(x => [x.u.character.name, this.shown(x.u.character, b.k, w)]);
      r.forEach((x, i) => {
        const rw = this.rewardOf(i, w), p = this.w.players.get(x.u.id);
        if (p) this.w.giveReward(p, rw, `🏆 ${b.name} – hạng ${i + 1}`); else this.f.giveOffline(x.u.character, rw);
        if (i === 0) this.giveTitle(x.u.character, p, b.title, Date.now() + 7 * DAY);   // hạng 1: danh hiệu riêng đúng 7 ngày
        if (i === 0 && b.k === 'topup') this.giveRentSet(x.u.character, p);   // hạng 1 Top Nạp: bộ Thần Binh 7 ngày
      });
      if (r[0]) lines.push(`${b.icon} ${b.name}: ${r[0].u.character.name}`);
    }
    this.data.last = last;
    this.f.announce(`🏆 ĐUA TOP TUẦN đã kết thúc! ${lines.join(' · ') || 'Chưa có ai lọt bảng.'} Top 10 mỗi bảng đã nhận thưởng – tuần mới bắt đầu!`);
    this.db.log('event', `Đua top tuần ${w}: ${lines.join(' | ')}`);
  }
  // bộ Thần Binh thuê 7 ngày (đồ khoá, không bán / giao dịch được); túi đầy vẫn nhận (vượt ô)
  giveRentSet(c, p) {
    const until = Date.now() + RENT_DAYS * DAY, { DIVINE_SETS } = require('../data/items');
    for (const slot of DV_PARTS) {
      const tmp = { inv: [], cls: c.cls, branch: c.branch, fxv: c.fxv, invExtra: 99 };
      if (!U.addItem(tmp, `dv_${RENT_SET}_${slot}`, 1, 0, null, true)) continue;
      const s = tmp.inv[0]; s.rent = until; s.bd = 1;
      c.inv.push(s);
    }
    // Thần Khí (vũ khí Thần Binh) của phái: +15, khảm đủ đá cấp 5
    const { ITEMS } = require('../data/items'), wid = `dv_wp_${c.cls}`;
    let wname = '';
    if (ITEMS[wid]) {
      const tmp = { inv: [], cls: c.cls, branch: c.branch, fxv: c.fxv, invExtra: 99 };
      if (U.addItem(tmp, wid, 1, RENT_WPN_PLUS, null, true)) {
        const s = tmp.inv[0]; s.rent = until; s.bd = 1; s.plus = RENT_WPN_PLUS; s.gems = RENT_WPN_GEMS.slice(); s.rentGems = 1;
        c.inv.push(s); wname = ITEMS[wid].name;
      }
    }
    const nm = DIVINE_SETS[RENT_SET].name;
    if (p) { p.dirtyMe = true; this.w.toast(p, `🔴 Top 1 Nạp Tuần: nhận bộ Thần Binh ${nm} (5 món)${wname ? ` + ${wname} +${RENT_WPN_PLUS} khảm đủ đá cấp 5` : ''} dùng ${RENT_DAYS} ngày – mở túi đồ để mặc!`, 'reward'); }
    this.f.announce(`🔴 ${c.name} – Top 1 Nạp Tuần – nhận bộ Thần Binh ${nm}${wname ? ` + Thần Khí ${wname.replace(/^Thần Khí · /, '')} +${RENT_WPN_PLUS}` : ''} dùng ${RENT_DAYS} ngày!`);
    this.db.log('event', `${c.name} nhận bộ Thần Binh ${nm} ${RENT_DAYS} ngày (Top 1 Nạp Tuần)`);
    this.db.markDirty();
  }
  // nhắc toàn máy chủ mỗi 30 phút: còn bao lâu, ai đang dẫn đầu Top Nạp, thưởng hạng 1
  remind() {
    const w = weekId(), left = weekEnd(w) - Date.now(), r = this.rank('topup', w, 1)[0];
    const d = Math.floor(left / DAY), h = Math.floor(left % DAY / 3600000), m = Math.floor(left % 3600000 / 60000);
    const t = d ? `${d} ngày ${h} giờ` : h ? `${h} giờ ${m} phút` : `${m} phút`;
    const { DIVINE_SETS } = require('../data/items');
    this.f.announce(`💎 ĐUA TOP NẠP TUẦN còn ${t}! Hạng 1 nhận bộ Thần Binh ${DIVINE_SETS[RENT_SET].name} + Thần Khí +15 khảm đủ đá (7 ngày) + danh hiệu 【${TITLES.wk_topup.name}】 7 ngày + ${rewardsOf(w)[0].knb} 💎. ${r ? `Đang dẫn đầu: ${r.u.character.name}` : 'Chưa ai lọt bảng – cơ hội cho bạn!'} (bấm 🏆 để xem)`);
  }
  // trao danh hiệu đua top: tự đeo luôn, nhớ danh hiệu cũ để trả lại khi hết hạn
  giveTitle(c, p, id, until) {
    const T = TITLES[id]; if (!T) return;
    c.weekTitles = c.weekTitles || {};
    for (const k of Object.keys(c.weekTitles)) if (c.weekTitles[k] < Date.now()) delete c.weekTitles[k];
    c.weekTitles[id] = until;
    if (!(c.title && TITLES[c.title] && TITLES[c.title].week)) c.titlePrev = c.title || '';
    c.title = id;
    if (p) { p.dirtyMe = true; this.w.toast(p, `🏅 Bạn nhận danh hiệu 【${T.name}】 trong 7 ngày – đã tự đeo!`, 'reward'); }
    this.f.announce(`🏅 ${c.name} đoạt danh hiệu 【${T.name}】 (${T.desc.split(' – ')[0]})!`);
  }
  view(p) {
    const w = weekId();
    return {
      endsAt: weekEnd(w),
      boards: BOARDS.map(b => {
        const r = this.rank(b.k, w, 1000), i = r.findIndex(x => x.u.id === p.userId);
        return { k: b.k, name: b.name, icon: b.icon, unit: b.unit, title: b.title, top: r.slice(0, 3).map(x => [x.u.character.name, this.shown(x.u.character, b.k, w)]), me: i >= 0 ? i + 1 : 0, mine: this.shown(p.c, b.k, w) };
      }),
      reward: rewardsOf(w), gain: w >= GAIN_FROM
    };
  }
}

module.exports = { WeekRace, weekId, weekEnd, BOARDS, RENT_SET, RENT_DAYS };
