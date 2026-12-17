const { CLASSES, branchOf } = require('../data/classes');
const { BRANCH_BONUS } = require('../data/branches');
const { scaleSkill } = require('../data/skillbooks');
const { ITEMS, BR_ATTR, brPoints, brStats, DIVINE_SETS, HV_SET, BEAST_SETS, SPECIAL_SETS } = require('../data/items');
const { mountStats, mountPerk, MOUNTS } = require('../data/mounts');
const MGEAR = require('../data/mountgear');
const { rollAffixes, elementBonus, CAP, GEAR_CAP, rescaleFx } = require('../data/affixes');
const Power = require('../../public/js/power');
const { ATTRS } = require('../data/attrs');
const { gemBonus, SOCKETS: GEM_SOCKETS } = require('../data/gems');

// Hệ số chỉ số theo cấp cường hóa: +1..+10 mỗi cấp 12%, +11..+15 mỗi cấp 25%
const plusMult = plus => 1 + Math.min(plus, 10) * 0.12 + Math.max(0, plus - 10) * 0.25;

const MAX_LEVEL = 120;
const INV_SIZE = 48, INV_EXTRA_MAX = 48;   // túi gốc 48 ô, Thẻ Mở Rộng Hành Trang thêm tối đa 48 ô
const invSize = c => INV_SIZE + Math.max(0, Math.min(INV_EXTRA_MAX, c.invExtra | 0));

// kinh nghiệm lên cấp = KN một con quái cùng cấp × số quái cần hạ. Số quái tăng mạnh sau cấp 30 vì cấp cao
// quái đông, chiêu diện rộng hạ rất nhanh (đo mô phỏng: ~200 con/giờ ở cấp 15-45, 1.500-3.700 con/giờ từ cấp 60).
// Mỗi cấp: cấp 10 ≈ 110 con, 30 ≈ 580, 60 ≈ 5.000, 90 ≈ 14.600; cả chặng 1→99 ≈ 500 nghìn con
// (≈ 430 giờ với đồ thường, ≈ 180 giờ với đồ đỉnh).
const monExpAt = L => (8 + L * L * 0.9) * (1 + L / 100);   // trùng công thức KN quái trong data/monsters.js
const killsAt = L => Math.max(10, 7 * Math.pow(L, 1.3) * (L < 15 ? 0.4 + 0.6 * L / 15 : 1) * (1 + Math.max(0, L - 30) / 12));
const expNext = L => Math.round(monExpAt(L) * killsAt(L));
// hệ số KN theo chênh cấp: đánh quái thấp hơn mình quá 8 cấp giảm dần; quái cao hơn mình quá 6 cấp cũng giảm mạnh
// (chặn "kéo cấp": nhân vật cấp thấp đứng cạnh tổ đội cấp cao ăn KN quái cấp cao)
function levelGapK(pl, ml) {
  const d = pl - ml;
  if (d > 8) return Math.max(0.1, 1 - (d - 8) * 0.12);
  if (d < -6) return Math.max(0.02, 1 + (d + 6) * 0.1);
  return 1;
}
const vnDate = () => new Date(Date.now() + 7 * 3600e3);
const vnDay = () => vnDate().toISOString().slice(0, 10);
const vnMinuteOfDay = () => { const d = vnDate(); return d.getUTCHours() * 60 + d.getUTCMinutes(); };
const rand = (a, b) => a + Math.random() * (b - a);
const randInt = (a, b) => Math.floor(rand(a, b + 1));
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
let uidSeq = Date.now() % 1e9;
const newUid = () => (++uidSeq).toString(36);

function newCharacter(name, cls) {
  const cl = CLASSES[cls];
  const c = {
    name, cls, level: 1, exp: 0, gold: 100, knb: 0, fxv: 2,
    hp: cl.base.hp, mp: cl.base.mp,
    map: 'tuong_duong', x: 0, y: 0,
    inv: [], equip: {},
    kills: 0, pvpKills: 0, bossKills: 0, deaths: 0,
    guildId: null,
    tutorial: { step: 0, progress: 0, done: false },
    daily: { date: null, list: [], bonusClaimed: false },
    checkin: { date: null, streak: 0 },
    wheel: { date: null, used: 0, extra: 0 },
    expBuffUntil: 0, created: Date.now(), playTime: 0, power: 0, mounts: {}, mount: null, riding: false,
    skills: {}, hotbar: [1, 2, 3, 4, 5, 6, 7, 0], spSpent: 0,
    quickHp: 'hp1', quickMp: 'mp1'
  };
  addItem(c, 'weapon_0_common', 1);
  addItem(c, 'hp1', 5);
  addItem(c, 'mp1', 5);
  addItem(c, 'scroll_town', 1);
  return c;
}

// hệ của trang bị mới nhận: mua ở tiệm thì theo lựa chọn (c._brPick), rơi ra thì 80% hợp hệ đang tu
function rollBranch(c) {
  if (c && BR_ATTR[c._brPick]) return c._brPick;
  const mine = c && c.cls ? branchOf(c) : 'ngoai';
  return Math.random() < 0.8 ? mine : (mine === 'noi' ? 'ngoai' : 'noi');
}
// giá bán lại cho NPC (1 cái): trang bị 10% giá gốc, vật phẩm khác 15% (cường hoá +20%/cấp) – bán đồ rác không còn là nguồn vàng chính
// giá bán lại cho NPC: trang bị theo độ hiếm (đồ VIP tím ~180–420 lượng tuỳ cấp), +20%/cấp cường hoá; vật phẩm khác 15% giá mua
const SELL_EQ = { common: 25, rare: 80, epic: 300, legendary: 1200, divine: 5000, perfect: 8000 };
function sellUnit(it, plus = 0) {
  if (!it) return 0;
  const pm = 1 + (plus || 0) * 0.2;
  if (it.type === 'equip') return Math.max(1, Math.round((SELL_EQ[it.rarity] || 25) * (0.6 + 0.8 * Math.min(1, (it.lv || 1) / 90)) * pm));
  return Math.floor((it.price || 0) * 0.15 * pm);
}
function isStack(id) { const it = ITEMS[id]; return it && it.type !== 'equip'; }

// binh khí chung -> vũ khí môn phái của nhân vật
function resolveItem(c, id) {
  const it = ITEMS[id];
  if (it && it.generic && c && c.cls && ITEMS[id + '_' + c.cls]) return id + '_' + c.cls;
  return id;
}
// gieo hệ ngũ hành / hiệu ứng cho đồ cũ chưa có, đổi binh khí chung sang vũ khí môn phái
function migrateItems(c) {
  const fix = s => {
    if (!s) return;
    const nid = resolveItem(c, s.id);
    if (nid !== s.id) s.id = nid;
    const it = ITEMS[s.id];
    if (it && it.type === 'equip' && !s.el) Object.assign(s, rollAffixes(it));
    if (it && it.type === 'equip' && !BR_ATTR[s.br]) s.br = branchOf(c);   // đồ cũ chưa có hệ: theo hệ chủ nhân đang tu
  };
  (c.inv || []).forEach(fix);
  Object.values(c.equip || {}).forEach(fix);
  // một lần cho mỗi nhân vật: hiệu ứng % của đồ cũ quy về thang mới (mỗi món tối đa 5%)
  if ((c.fxv | 0) < 2) {
    for (const s of [...(c.inv || []), ...Object.values(c.equip || {}), ...((c.bank && c.bank.items) || [])]) if (s && Array.isArray(s.fx)) s.fx = rescaleFx(s.fx);
    c.fxv = 2;
  }
  // một lần: đồ khác hệ giờ bị giảm 30% chỉ số – đồ ĐANG MẶC được đổi miễn phí sang hệ đang tu
  if ((c.brv | 0) < 1) {
    const my = branchOf(c);
    for (const s of Object.values(c.equip || {})) if (s && BR_ATTR[s.br]) s.br = my;
    c.brv = 1;
  }
}

// số lỗ khảm theo phẩm (data/gems SOCKETS): đá nằm ngoài số lỗ được tháo trả vào túi (khoá theo món); túi đầy thì giữ ở c.gemBack, lần đăng nhập sau trả tiếp.
// Đồ thuê có thời hạn (rentGems) giữ nguyên. Trả về số viên đã trả vào túi.
function trimGems(c) {
  const back = c.gemBack || [];
  for (const s of [...(c.inv || []), ...Object.values(c.equip || {}), ...((c.bank && c.bank.items) || [])]) {
    const it = s && ITEMS[s.id];
    if (!it || it.type !== 'equip' || !Array.isArray(s.gems) || s.rentGems) continue;
    const n = GEM_SOCKETS[it.rarity] | 0;
    if (s.gems.length <= n) continue;
    for (const g of s.gems.slice(n)) if (g && ITEMS[g]) back.push([g, s.bd ? 1 : 0]);
    s.gems = s.gems.slice(0, n);
    if (!s.gems.some(Boolean)) delete s.gems;
  }
  let given = 0;
  const left = [];
  for (const [g, bd] of back) { if (addItem(c, g, 1, 0, null, !!bd)) given++; else left.push([g, bd]); }
  if (left.length) c.gemBack = left; else delete c.gemBack;
  return given;
}

// bind: đồ khoá (mua ở NPC / thưởng nhiệm vụ) – cờ bd: 1, không giao dịch / bán chợ được; không gộp chồng với đồ thường
function addItem(c, id, qty = 1, plus = 0, extra = null, bind = false) {
  if ((c.fxv | 0) < 2) migrateItems(c);   // quà gửi lúc nhân vật offline: quy đổi đồ cũ trước, đồ mới đã theo thang mới
  id = resolveItem(c, id);
  const it = ITEMS[id];
  if (!it || qty <= 0) return false;
  if (isStack(id)) {
    const s = c.inv.find(x => x.id === id && !x.bd === !bind && !x.plus && !x.mgv2);   // Mã Cụ đã tháo (+cấp / V2) là món riêng, không gộp
    if (s) { s.qty += qty; return true; }
    if (c.inv.length >= invSize(c)) return false;
    c.inv.push(bind ? { uid: newUid(), id, qty, bd: 1 } : { uid: newUid(), id, qty });
    return true;
  }
  if (c.inv.length + qty > invSize(c)) return false;
  for (let i = 0; i < qty; i++) {
    const s = Object.assign({ uid: newUid(), id, qty: 1, plus }, extra || rollAffixes(it), bind ? { bd: 1 } : null);
    if (it.type === 'equip' && !BR_ATTR[s.br]) s.br = rollBranch(c);
    c.inv.push(s);
  }
  return true;
}
function freeSlots(c) { return invSize(c) - c.inv.length; }
function countItem(c, id) { return c.inv.filter(x => x.id === id).reduce((s, x) => s + x.qty, 0); }
// trừ đồ thường trước, đồ khoá sau; trả về { bound } (true nếu có dùng tới đồ khoá) hoặc false nếu không đủ
function removeItemById(c, id, qty) {
  if (countItem(c, id) < qty) return false;
  let bound = false;
  for (const pass of [0, 1]) {
    for (let i = c.inv.length - 1; i >= 0 && qty > 0; i--) {
      const s = c.inv[i];
      if (s.id !== id || !s.bd !== !pass) continue;
      const take = Math.min(qty, s.qty);
      s.qty -= take; qty -= take;
      if (pass) bound = true;
      if (s.qty <= 0) c.inv.splice(i, 1);
    }
  }
  return { bound };
}
function removeByUid(c, uid, qty = 1) {
  const i = c.inv.findIndex(x => x.uid === uid);
  if (i < 0 || c.inv[i].qty < qty) return null;
  const s = c.inv[i];
  s.qty -= qty;
  if (s.qty <= 0) c.inv.splice(i, 1);
  return s;
}

// Tính chỉ số nhân vật từ cấp, trang bị, bang hội và buff
function calcStats(c, buffs = [], guildLevel = 0, riding = false) {
  const cl = CLASSES[c.cls];
  const L = c.level - 1;
  const s = {
    maxHp: cl.base.hp + cl.growth.hp * L,
    maxMp: cl.base.mp + cl.growth.mp * L,
    atk: cl.base.atk + cl.growth.atk * L,
    def: cl.base.def + cl.growth.def * L,
    crit: cl.base.crit + cl.growth.crit * L,
    spd: cl.base.spd,
    regen: 0
  };
  const fx = {}, elCount = {};
  // điểm tiềm năng
  for (const k in ATTRS) {
    const n = (c.attr && c.attr[k]) | 0;
    if (!n) continue;
    for (const [sk, v] of Object.entries(ATTRS[k].per)) {
      if (sk === 'hp') s.maxHp += v * n; else if (sk === 'mp') s.maxMp += v * n;
      else if (sk === 'dodge') fx.dodge = (fx.dodge || 0) + v * n; else s[sk] += v * n;
    }
  }
  const addStat = (k, v) => { if (k === 'hp') s.maxHp += v; else if (k === 'mp') s.maxMp += v; else s[k] += v; };
  const gearAttr = {}, myBr = branchOf(c);
  for (const slot in c.equip) {
    const e = c.equip[slot];
    const it = e && ITEMS[e.id];
    if (!it) continue;
    const m = plusMult(e.plus || 0);
    const ist = brStats(it, e.br, myBr);   // chỉ số gốc theo hệ Nội / Ngoại của món; khác hệ đang tu thì chỉ còn 70%
    for (const k in ist) addStat(k, ist[k] * (k === 'crit' || k === 'spd' ? 1 : m));
    // ngũ hành: mỗi món cộng chỉ số theo hệ
    if (e.el) { elCount[e.el] = (elCount[e.el] || 0) + 1; const eb = elementBonus(e.el, it.tier); for (const k in eb) addStat(k, eb[k]); }
    for (const [k, v] of e.fx || []) fx[k] = (fx[k] || 0) + v;
    for (const [k, v] of it.fxFix || []) fx[k] = (fx[k] || 0) + v;   // dòng cố định của món (vũ khí Thanh Long / Chu Tước)
    // hệ trang bị: cộng điểm Sức Mạnh / Nội Công như điểm tiềm năng
    const ba = BR_ATTR[e.br];
    if (ba) { const n = brPoints(it, e.plus); gearAttr[ba] = (gearAttr[ba] || 0) + n; for (const [sk, v] of Object.entries(ATTRS[ba].per)) addStat(sk === 'dodge' ? 'crit' : sk, sk === 'dodge' ? 0 : v * n); }
    // đá khảm: cộng chỉ số, đá cấp 4-5 thêm dòng hiệu ứng
    for (const gid of (e.gems || []).slice(0, GEM_SOCKETS[it.rarity] | 0)) {   // chỉ tính đá trong số lỗ của phẩm
      const gb = gid && gemBonus(gid);
      if (!gb) continue;
      for (const k in gb.stats) addStat(k, gb.stats[k]);
      if (gb.fx) fx[gb.fx[0]] = (fx[gb.fx[0]] || 0) + gb.fx[1];
    }
  }
  // Thần Binh: 3/5 món cùng bộ mở dòng ẩn, đủ 5 món mở thêm dòng thứ hai (items.js DIVINE_SETS)
  const dvCount = {};
  for (const slot in c.equip) { const it = c.equip[slot] && ITEMS[c.equip[slot].id]; if (it && it.set) dvCount[it.set] = (dvCount[it.set] || 0) + 1; }
  const dvSets = [];
  for (const sk in dvCount) {
    const S = DIVINE_SETS[sk] || SPECIAL_SETS[sk], n = dvCount[sk];   // + Set Apple (Hoàn Mỹ)
    if (!S || n < 3) continue;
    dvSets.push({ set: sk, n });
    for (const b of n >= 5 ? [S.b3, S.b5] : [S.b3]) {
      if (b.atk) s.atk *= 1 + b.atk; if (b.hp) s.maxHp *= 1 + b.hp; if (b.def) s.def *= 1 + b.def; if (b.crit) s.crit += b.crit;
      for (const [k, v] of b.fx || []) fx[k] = (fx[k] || 0) + v;
    }
  }
  const sfx = {};   // hiệu ứng từ kích ẩn bộ Tứ Linh: không tính vào trần trang bị (GEAR_CAP), chỉ theo trần chung CAP
  // Thần Khí Huyền Vũ: vũ khí + dây chuyền + nhẫn đều là Huyền Vũ -> kích ẩn theo mốc cường hoá thấp nhất của 3 món
  {
    const hvOf = e => e && ITEMS[e.id] && ITEMS[e.id].hv ? e : null;
    const w = hvOf(c.equip.weapon), a = hvOf(c.equip.amulet), r = [hvOf(c.equip.ring), hvOf(c.equip.ring2)].filter(Boolean).sort((x, y) => (y.plus | 0) - (x.plus | 0))[0];
    if (w && a && r) {
      const mn = Math.min(w.plus | 0, a.plus | 0, r.plus | 0);
      let lv = 0; HV_SET.tiers.forEach((t, i) => { if (mn >= t.plus) lv = i + 1; });
      s.hvSet = { lv, min: mn };
      const t = HV_SET.tiers[lv - 1];
      if (t) { s.maxHp *= 1 + t.hp; s.def *= 1 + t.def; for (const [k, v] of t.fx || []) sfx[k] = (sfx[k] || 0) + v; }
    } else s.hvSet = { lv: 0, min: -1, n: [w, a, r].filter(Boolean).length };
  }
  // Thần Khí Thanh Long / Chu Tước: giống Huyền Vũ – vũ khí + dây chuyền + nhẫn cùng bộ -> kích ẩn theo mốc cường hoá thấp nhất
  for (const [sk, S] of Object.entries(BEAST_SETS)) {
    const of = e => e && ITEMS[e.id] && ITEMS[e.id].beast === sk && ITEMS[e.id].slot !== 'armor' && ITEMS[e.id].slot !== 'pants' ? e : null;
    const w = of(c.equip.weapon), a = of(c.equip.amulet), r = [of(c.equip.ring), of(c.equip.ring2)].filter(Boolean).sort((x, y) => (y.plus | 0) - (x.plus | 0))[0];
    const key = sk + 'Set';
    if (w && a && r) {
      const mn = Math.min(w.plus | 0, a.plus | 0, r.plus | 0);
      let lv = 0; S.tiers.forEach((t, i) => { if (mn >= t.plus) lv = i + 1; });
      s[key] = { lv, min: mn };
      const t = S.tiers[lv - 1];
      if (t) { if (t.atk) s.atk *= 1 + t.atk; if (t.hp) s.maxHp *= 1 + t.hp; if (t.def) s.def *= 1 + t.def; if (t.crit) s.crit += t.crit; for (const [k, v] of t.fx || []) sfx[k] = (sfx[k] || 0) + v; }
    } else s[key] = { lv: 0, min: -1, n: [w, a, r].filter(Boolean).length };
  }
  // đủ 5 món cùng bộ Tứ Linh (vũ khí + dây chuyền + nhẫn + áo + quần): thêm dòng ẩn của bộ (không cần cường hoá)
  {
    const cnt = {};
    for (const slot of ['weapon', 'amulet', 'armor', 'pants']) { const e = c.equip[slot], it = e && ITEMS[e.id]; if (it && it.s5) cnt[it.s5] = (cnt[it.s5] || 0) + 1; }
    const rk = new Set([c.equip.ring, c.equip.ring2].map(e => e && ITEMS[e.id] && ITEMS[e.id].s5).filter(Boolean)); for (const k of rk) cnt[k] = (cnt[k] || 0) + 1;
    s.s5 = cnt;
    for (const k in cnt) {
      if (cnt[k] < 5) continue;
      const F = (k === 'hv' ? HV_SET : BEAST_SETS[k] || {}).full;
      if (!F) continue;
      if (F.atk) s.atk *= 1 + F.atk; if (F.hp) s.maxHp *= 1 + F.hp; if (F.def) s.def *= 1 + F.def;
      for (const [fk, v] of F.fx || []) sfx[fk] = (sfx[fk] || 0) + v;
    }
  }
  // bộ ngũ hành: 3 món cùng hệ +6%, 5 món +12% chỉ số chính của hệ đó
  let setEl = null, setN = 0;
  for (const k in elCount) if (elCount[k] > setN) { setN = elCount[k]; setEl = k; }
  if (setN >= 3) {
    const bonus = setN >= 5 ? 0.12 : 0.06;
    if (setEl === 'kim') s.atk *= 1 + bonus; else if (setEl === 'moc') s.maxHp *= 1 + bonus;
    else if (setEl === 'thuy') { s.maxMp *= 1 + bonus; s.def *= 1 + bonus / 2; } else if (setEl === 'hoa') s.crit += bonus * 50; else if (setEl === 'tho') s.def *= 1 + bonus;
  }
  for (const k in fx) fx[k] = Math.round(Math.min(GEAR_CAP[k] || CAP[k] || 100, fx[k]) * 10) / 10;   // trần riêng cho cả bộ trang bị
  for (const k in sfx) fx[k] = Math.round(Math.min(CAP[k] || 100, (fx[k] || 0) + sfx[k]) * 10) / 10;   // + kích ẩn bộ Tứ Linh
  s.fx = fx; s.set = setN >= 3 ? { el: setEl, n: setN } : null; s.gearAttr = gearAttr; s.dvSets = dvSets;
  s.el = c.equip.weapon && c.equip.weapon.el || null;      // hệ tấn công
  s.del = c.equip.armor && c.equip.armor.el || null;       // hệ phòng thủ
  if (fx.regen) s.regen += fx.regen / 100;
  if (c.mount && c.mounts && c.mounts[c.mount]) {
    const ms = mountStats(c.mount, c.mounts[c.mount].lv);
    const gs = MGEAR.gearStats(c.mount, c.mounts[c.mount].gear, (MOUNTS[c.mount] || {}).rarity, c.mounts[c.mount].gv2);   // Mã Cụ (yên, dây cương… / động cơ, phuộc…)
    for (const k in gs) ms[k] = (ms[k] || 0) + gs[k];
    for (const k in ms) {
      if (k === 'speed') { if (riding) s.spd *= 1 + ms.speed; }
      else if (k === 'hp') s.maxHp += ms.hp; else if (k === 'mp') s.maxMp += ms.mp; else s[k] += ms[k];
    }
  }
  // thú cưng đang theo: cộng thuộc tính (server/data/pets.js)
  if (c.petOn && c.pets) {
    const pe = c.pets.find(x => x.uid === c.petOn);
    if (pe) { const ps = require('../data/pets').ownerStats(pe); for (const k in ps) if (k in s) s[k] += ps[k]; }
  }
  // hệ số nhân sau trang bị (bang, nội công, môn phái, di thư) – gửi máy khách để so đồ ra đúng lực chiến
  const mul = { atk: 1, def: 1, maxHp: 1, maxMp: 1 };
  const mulAll = (k, f) => { s[k] *= f; mul[k] *= f; };
  // thuộc tính riêng của thú cưỡi đang chọn
  if (c.mount && c.mounts && c.mounts[c.mount]) {
    const pk = mountPerk(c.mount, c.mounts[c.mount].lv);
    if (pk) {
      if (pk.k === 'atk' || pk.k === 'def' || pk.k === 'maxHp') mulAll(pk.k, 1 + pk.v / 100);
      else if (pk.k === 'cdr') s.cdr = Math.min(30, (s.cdr || 0) + pk.v);
      else fx[pk.k] = Math.min(CAP[pk.k] || 100, (fx[pk.k] || 0) + pk.v);
    }
  }
  // ngoại trang đang mặc: % công / thủ / sinh lực
  { const of = c.outfit && require('../data/outfits').OUTFITS[c.outfit]; if (of && of.stats) for (const [k, v] of Object.entries(of.stats)) mulAll(k, 1 + v); }
  if (guildLevel > 0) { mulAll('atk', 1 + guildLevel * 0.02); mulAll('def', 1 + guildLevel * 0.02); mulAll('maxHp', 1 + guildLevel * 0.02); }
  // nội công bị động (đã học thì luôn có hiệu lực, mạnh dần theo tầng)
  const ps = cl.branches ? cl.branches[branchOf(c)].passive : cl.extra && cl.extra[1];   // nội công bị động của hệ đang tu
  const FXK = ['dodge', 'dmgred', 'lifesteal', 'reflect', 'critdmg', 'ccres'];
  if (ps && c.skills && c.skills[ps.id]) {
    const pv = scaleSkill(ps, c.skills[ps.id]).passive;
    if (pv.hp) mulAll('maxHp', 1 + pv.hp); if (pv.mp) mulAll('maxMp', 1 + pv.mp); if (pv.atk) mulAll('atk', 1 + pv.atk); if (pv.def) mulAll('def', 1 + pv.def);
    if (pv.spd) s.spd *= 1 + pv.spd; if (pv.crit) s.crit += pv.crit; if (pv.regen) s.regen += pv.regen;
    for (const k of FXK) if (pv[k]) fx[k] = Math.min(CAP[k] || 100, (fx[k] || 0) + pv[k]);
  }
  // lực chiến không tính buff tạm thời (chiêu hỗ trợ, thuốc...): ghi lại hệ số buff và hiệu ứng trước buff để tính riêng
  const fxNoBuff = Object.assign({}, fx), bm = { maxHp: 1, atk: 1, def: 1, crit: 0 }, critNoBuff = s.crit;   // chí mạng trước buff (giới hạn 75% áp sau buff, không được trừ ngược)
  for (const b of buffs) {
    if (b.hp) bm.maxHp *= 1 + b.hp; if (b.atk) bm.atk *= 1 + b.atk; if (b.def) bm.def *= 1 + b.def; if (b.crit) bm.crit += b.crit;
    if (b.hp) s.maxHp *= 1 + b.hp;
    for (const k of FXK) if (b[k]) fx[k] = Math.min(CAP[k] || 100, (fx[k] || 0) + b[k]);
    if (b.atk) s.atk *= 1 + b.atk;
    if (b.def) s.def *= 1 + b.def;
    if (b.spd) s.spd *= 1 + b.spd;
    if (b.crit) s.crit += b.crit;
    if (b.regen) s.regen += b.regen;
  }
  // cấp bậc môn phái: +2% công / thủ / sinh lực mỗi bậc
  const sr = require('../data/sect').sectRank(c);
  if (sr) { mulAll('atk', 1 + sr * 0.02); mulAll('def', 1 + sr * 0.02); mulAll('maxHp', 1 + sr * 0.02); }
  // Võ Mục Di Thư: mỗi lần nghiền ngẫm +3% công / thủ / sinh lực (tối đa 5 lần)
  const vm = Math.min(5, c.vmb | 0);
  if (vm) { mulAll('atk', 1 + vm * 0.03); mulAll('def', 1 + vm * 0.03); mulAll('maxHp', 1 + vm * 0.03); }
  s.spd = Math.min(s.spd, 320);
  s.crit = Math.min(s.crit, 75);
  for (const k of ['maxHp', 'maxMp', 'atk', 'def']) s[k] = Math.round(s[k]);
  s.crit = Math.round(s.crit * 10) / 10;
  // lực chiến (public/js/power.js): bám công thức sát thương thật – công × thưởng điểm hệ × tầng võ công × chí mạng + chống chịu
  const bb = BRANCH_BONUS[branchOf(c)];
  const bonus = bb ? (((c.attr && c.attr[bb.attr]) | 0) + (gearAttr[bb.attr] | 0)) * bb.per : 0;
  const br = cl.branches ? cl.branches[branchOf(c)] : cl;
  let sl = 0, sn = 0;
  for (let i = 1; i <= 5; i++) { const sk = br.skills[i]; const lv = sk && c.skills && c.skills[sk.id]; if (lv) { sl += lv - 1; sn++; } }
  const skillK = 1 + 0.1 * (sn ? sl / sn : 0) * Math.min(1, sn / 5);   // mỗi tầng võ công +10% sát thương (trung bình 5 chiêu)
  s.pc = { atk: Math.round(s.atk / bm.atk), crit: Math.round(Math.min(critNoBuff, 75) * 10) / 10, def: Math.round(s.def / bm.def), hp: Math.round(s.maxHp / bm.maxHp), mp: s.maxMp,
    bonus: Math.round(bonus * 1000) / 1000, per: bb ? bb.per : 0, attr: bb ? bb.attr : null, skillK: Math.round(skillK * 1000) / 1000, fx: fxNoBuff };
  s.mul = { atk: +mul.atk.toFixed(4), def: +mul.def.toFixed(4), hp: +mul.maxHp.toFixed(4), mp: +mul.maxMp.toFixed(4) };
  s.power = Power.calc(s.pc);
  // điểm trang bị (không phụ thuộc phái): bậc, độ hiếm, cường hoá, đá khảm – dùng so chênh lệch đồ khi PK
  let gs = 0;
  for (const slot in c.equip) {
    const e = c.equip[slot], it = e && ITEMS[e.id];
    if (!it) continue;
    gs += (it.tier + 1) * ({ common: 1, rare: 1.3, epic: 1.7, legendary: 2.2 }[it.rarity] || 1) * (1 + (e.plus || 0) * 0.12);
    for (const g of e.gems || []) if (g) gs += 0.6 * (+String(g).slice(-1) || 1);
  }
  s.gs = Math.round(gs * 10) / 10;
  return s;
}

// Vé Treo Máy chỉ trừ giờ khi đang bật Tự động: c.autoTicket = lúc hết hạn (đang chạy), c.tkPause = số ms còn lại (đang tạm dừng)
function tkLeft(c) { return (c.tkPause | 0) > 0 ? c.tkPause : Math.max(0, (c.autoTicket || 0) - Date.now()); }
function tkPause(c) { const now = Date.now(); if ((c.autoTicket || 0) > now) { c.tkPause = c.autoTicket - now; c.autoTicket = 0; return true; } return false; }
function tkResume(c) { if ((c.tkPause | 0) > 0) { c.autoTicket = Date.now() + c.tkPause; c.tkPause = 0; return true; } return false; }

module.exports = { trimGems,
  tkLeft, tkPause, tkResume,
  MAX_LEVEL, INV_SIZE, INV_EXTRA_MAX, invSize, expNext, levelGapK, vnDate, vnDay, vnMinuteOfDay, rand, randInt, dist, clamp, newUid,
  plusMult, newCharacter, addItem, resolveItem, migrateItems, freeSlots, countItem, removeItemById, removeByUid, calcStats, isStack, sellUnit
};
