// Vật phẩm: trang bị theo bậc (tier) và độ hiếm, thuốc, vật phẩm đặc biệt.
const TIERS = [1, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 110, 120];
const TIER_PREFIX = ['Sơ Cấp', 'Thanh Đồng', 'Bạch Ngân', 'Hoàng Kim', 'Huyền Thiết', 'Long Văn', 'Thần Binh', 'Tiên Phẩm', 'Thánh Phẩm', 'Chí Tôn', 'Thái Cổ', 'Hồng Hoang', 'Vô Thượng'];
const TIER_MAX = TIERS.length - 1;
// bậc trang bị theo cấp quái / người chơi. Bậc cấp 120 (Vô Thượng) rơi từ quái / boss cấp 115 trở lên (quái cao nhất cấp 119)
const tierOfLv = lv => lv >= 115 ? TIER_MAX : Math.max(0, Math.min(TIER_MAX, Math.floor(lv / 10)));

const RARITY = {
  common:    { name: 'Thường',    color: '#d0d0d0', mult: 1.0 },
  rare:      { name: 'Hiếm',      color: '#4fa3ff', mult: 1.45 },
  epic:      { name: 'VIP',       color: '#c060ff', mult: 1.95 },
  legendary: { name: 'Truyền Kỳ', color: '#ff9b2f', mult: 2.7 }
};

const SLOTS = {
  weapon: { name: 'Vũ khí',  names: ['Mộc Kiếm', 'Thiết Kiếm', 'Bách Luyện Đao', 'Hàn Băng Kiếm', 'Huyền Thiết Thương', 'Long Tuyền Kiếm', 'Ỷ Thiên Kiếm', 'Tru Tiên Kiếm', 'Hiên Viên Kiếm', 'Bàn Cổ Thần Kiếm', 'Thái Cổ Thần Kiếm', 'Hồng Hoang Đế Kiếm', 'Vô Thượng Thiên Kiếm'] },
  helmet: { name: 'Nón',     names: ['Bố Cân', 'Thiết Khôi', 'Ngân Quan', 'Kim Quan', 'Huyền Khôi', 'Long Quan', 'Thiên Quan', 'Tử Kim Quan', 'Cửu Long Quan', 'Hỗn Nguyên Thiên Quan', 'Thái Cổ Đế Quan', 'Hồng Hoang Thần Quan', 'Vô Thượng Thiên Quan'] },
  armor:  { name: 'Áo',      names: ['Bố Y', 'Bì Giáp', 'Ngân Giáp', 'Kim Lũ Y', 'Huyền Thiết Giáp', 'Long Lân Giáp', 'Thiên Tàm Bảo Y', 'Tử Hà Tiên Y', 'Cửu Long Chiến Giáp', 'Hỗn Nguyên Thánh Y', 'Thái Cổ Long Giáp', 'Hồng Hoang Đế Bào', 'Vô Thượng Thánh Giáp'] },
  boots:  { name: 'Giày',    names: ['Thảo Hài', 'Bì Ngoa', 'Ngân Ngoa', 'Truy Phong Ngoa', 'Đạp Tuyết Ngoa', 'Long Vân Ngoa', 'Thần Hành Ngoa', 'Lưu Vân Tiên Ngoa', 'Cửu Long Ngoa', 'Phi Thiên Thánh Ngoa', 'Thái Cổ Đạp Vân Ngoa', 'Hồng Hoang Thần Ngoa', 'Vô Thượng Lăng Không Ngoa'] },
  ring:   { name: 'Nhẫn',    names: ['Đồng Giới', 'Thiết Giới', 'Ngân Giới', 'Kim Giới', 'Phỉ Thúy Giới', 'Long Châu Giới', 'Càn Khôn Giới', 'Tử Ngọc Tiên Giới', 'Cửu Long Giới', 'Hỗn Nguyên Thánh Giới', 'Thái Cổ Thần Giới', 'Hồng Hoang Đế Giới', 'Vô Thượng Càn Khôn Giới'] },
  amulet: { name: 'Dây chuyền', names: ['Mộc Bội', 'Đồng Bội', 'Ngân Bội', 'Ngọc Bội', 'Hàn Ngọc Bội', 'Long Phượng Bội', 'Thái Cực Bội', 'Tử Vi Tiên Bội', 'Cửu Long Bội', 'Hỗn Nguyên Thánh Bội', 'Thái Cổ Thần Bội', 'Hồng Hoang Đế Bội', 'Vô Thượng Thiên Bội'] },
  gloves: { name: 'Găng tay', names: ['Bố Thủ Sáo', 'Bì Thủ Sáo', 'Ngân Hộ Uyển', 'Kim Hộ Uyển', 'Huyền Thiết Hộ Thủ', 'Long Lân Hộ Thủ', 'Thiên Tàm Thủ Sáo', 'Tử Hà Tiên Thủ', 'Cửu Long Hộ Thủ', 'Hỗn Nguyên Thánh Thủ', 'Thái Cổ Thần Thủ', 'Hồng Hoang Đế Thủ', 'Vô Thượng Thánh Thủ'] },
  pants:  { name: 'Quần',    names: ['Bố Khố', 'Bì Khố', 'Ngân Giáp Khố', 'Kim Lũ Khố', 'Huyền Thiết Khố', 'Long Lân Khố', 'Thiên Tàm Khố', 'Tử Hà Tiên Khố', 'Cửu Long Chiến Khố', 'Hỗn Nguyên Thánh Khố', 'Thái Cổ Long Khố', 'Hồng Hoang Đế Khố', 'Vô Thượng Thánh Khố'] },
  // áo choàng không rơi, không bán: chế tạo ở bản đồ môn phái (NPC Chưởng Phi Phong) bằng nguyên liệu
  cloak:  { name: 'Áo choàng', craft: true, names: ['Bố Phi Phong', 'Bì Phi Phong', 'Ngân Văn Phi Phong', 'Kim Tuyến Phi Phong', 'Huyền Vũ Phi Phong', 'Long Văn Phi Phong', 'Thiên Tàm Phi Phong', 'Tử Hà Tiên Phi Phong', 'Cửu Long Phi Phong', 'Hỗn Nguyên Thánh Bào', 'Thái Cổ Phi Phong', 'Hồng Hoang Thần Phi Phong', 'Vô Thượng Thiên Y'] }
};
// ô trang bị rơi từ quái / rương / phó bản (áo choàng chỉ chế tạo)
const DROP_SLOTS = ['weapon', 'helmet', 'armor', 'boots', 'ring', 'amulet', 'gloves', 'pants'];
// ô mặc trên người: nhẫn có 2 ô (ring = nhẫn trái, ring2 = nhẫn phải), cùng nhận món loại 'ring'
const EQUIP_SLOTS = ['weapon', 'helmet', 'armor', 'boots', 'ring', 'ring2', 'amulet', 'gloves', 'pants', 'cloak'];
const SLOT_TYPE = s => s === 'ring2' ? 'ring' : s;

function slotStats(slot, t) {
  switch (slot) {
    case 'weapon': return { atk: 6 + t * 15 };
    case 'helmet': return { def: 2 + t * 5, hp: 10 + t * 30 };
    case 'armor':  return { def: 4 + t * 8, hp: 20 + t * 60 };
    case 'boots':  return { def: 1 + t * 4, spd: 5 + t * 3 };
    case 'ring':   return { atk: 2 + t * 6, crit: 1 + t };
    case 'amulet': return { hp: 15 + t * 40, mp: 10 + t * 20, crit: 1 + t * 0.5 };
    case 'gloves': return { atk: 2 + t * 5, crit: 0.5 + t * 0.4 };
    case 'pants':  return { def: 2 + t * 6, hp: 15 + t * 45 };
    case 'cloak':  return { def: 2 + t * 4, hp: 20 + t * 50, mp: 10 + t * 15 };
  }
  return {};
}

// Hệ trang bị (mỗi món một hệ, gắn khi nhận đồ): Ngoại công cộng Sức Mạnh, Nội công cộng Nội Công.
// Mặc đúng hệ đang tu thì điểm này còn tăng % sát thương võ công của hệ (như điểm tiềm năng).
const BR_ATTR = { ngoai: 'str', noi: 'ene' };
const brPoints = (it, plus) => Math.round((1 + it.tier * 1.2) * RARITY[it.rarity].mult * (1 + (plus || 0) * 0.04));
// Chỉ số gốc theo hệ của món đồ (trước đây đồ Nội và đồ Ngoại giống hệt nhau, chỉ khác dòng điểm hệ):
// Ngoại công (binh khí, cận chiến): công, thủ, chí mạng cao hơn, ít nội lực.
// Nội công (vận khí, đánh tầm xa): nhiều nội lực (mọi món đều có), sinh lực cao hơn, thủ / chí mạng thấp hơn (hệ Nội đã có xuyên thủ 20%).
const BR_STAT = {
  ngoai: { atk: 1.06, def: 1.1,  crit: 1.2, hp: 1,    mp: 0.5, mpAdd: 0 },
  noi:   { atk: 1,    def: 0.95, crit: 0.8, hp: 1.08, mp: 1.8, mpAdd: 1 }
};
// Mặc đồ khác hệ đang tu (đồ Nội trên người tu Ngoại và ngược lại): chỉ số gốc chỉ còn 70%
const BR_OFF_K = 0.7;
function brStats(it, br, wearer) {
  const k = BR_STAT[br];
  if (!k || !it.stats) return it.stats;
  const off = wearer && wearer !== br ? BR_OFF_K : 1, o = {};
  for (const s in it.stats) o[s] = s === 'spd' ? it.stats[s] : Math.round(it.stats[s] * (k[s] || 1) * off * 10) / 10;
  if (k.mpAdd) o.mp = Math.round(((o.mp || 0) + (6 + it.tier * 10) * RARITY[it.rarity].mult * off) * 10) / 10;
  if (o.mp === 0) delete o.mp;
  if (o.crit) o.crit = Math.min(CRIT_MAX, o.crit);
  return o;
}

const ITEMS = {};
const ITEM_K = 0.65;   // hệ số chỉ số trang bị (giảm 35% để quái / boss không quá yếu)
const ITEM_HP_K = 1.3;  // sinh lực từ trang bị: nhiều hơn bản gốc 30% (đồ thiên về trâu máu, công / thủ giữ ở 0,65)
const CRIT_MAX = 5;    // chí mạng trên 1 món tối đa 5% (nhẫn / dây chuyền Truyền Kỳ bậc cao nhất)

// Trang bị
Object.keys(SLOTS).forEach(slot => {
  TIERS.forEach((lv, t) => {
    Object.entries(RARITY).forEach(([rk, r]) => {
      const base = slotStats(slot, t);
      const stats = {};
      for (const k in base) stats[k] = Math.round(base[k] * r.mult * 10) / 10;
      if (rk === 'epic' || rk === 'legendary') {
        // Đồ VIP có thêm chỉ số phụ
        stats.crit = Math.round(((stats.crit || 0) + 2 + t) * 10) / 10;
        stats.hp = Math.round((stats.hp || 0) + 30 + t * 40);
      }
      if (rk === 'legendary') stats.atk = Math.round((stats.atk || 0) + 5 + t * 6);
      for (const k in stats) if (k !== 'spd') stats[k] = Math.round(stats[k] * (k === 'hp' ? ITEM_HP_K : ITEM_K) * 10) / 10;   // công / thủ đã giảm; máu tăng (trừ tốc độ chạy)
      if (stats.crit) stats.crit = Math.min(CRIT_MAX, Math.round(stats.crit * 0.25 * 10) / 10);
      const id = `${slot}_${t}_${rk}`;
      const prefix = rk === 'common' ? TIER_PREFIX[t] : rk === 'rare' ? 'Tinh Luyện' : rk === 'epic' ? 'Bảo' : 'Thần';
      ITEMS[id] = {
        id, type: 'equip', slot, tier: t, rarity: rk,
        name: `${SLOTS[slot].names[t]} ${prefix}`,
        lv, stats,
        price: Math.round((40 + t * t * 900 + t * 300) * (rk === 'common' ? 1 : rk === 'rare' ? 3 : rk === 'epic' ? 8 : 20)),
        icon: slot, craft: SLOTS[slot].craft || undefined
      };
    });
  });
});

// ---- THẦN BINH (đỏ): chỉ rơi từ 3 boss triệu hồi (server/game/divine.js). 3 bộ × 5 món (nón, áo, quần, giày, găng).
// Chỉ số trên cả Truyền Kỳ bậc cao nhất, 3 dòng hiệu ứng, 5 lỗ khảm. Mặc 3/5 món cùng bộ mở dòng ẩn, đủ 5 món mở thêm dòng thứ hai.
// b3 / b5: atk / hp / def = % cộng thêm; crit = điểm chí mạng; fx = dòng hiệu ứng cộng vào bộ
const DIVINE_SETS = {
  xv: { name: 'Xích Viêm', color: '#ff5a2a', boss: 'boss_xichviem', b3: { atk: 0.12, fx: [['burn', 8]] }, b5: { atk: 0.10, fx: [['pierce', 8]] },
        d3: 'Tấn công +12%, Thiêu đốt +8%', d5: 'Tấn công thêm +10%, Xuyên giáp +8%' },
  hb: { name: 'Huyền Băng', color: '#5ad0ff', boss: 'boss_huyenbang', b3: { hp: 0.15, fx: [['freeze', 5]] }, b5: { def: 0.10, fx: [['dmgred', 8]] },
        d3: 'Sinh lực +15%, Đóng băng +5%', d5: 'Phòng thủ +10%, Giảm sát thương +8%' },
  ld: { name: 'Lôi Đình', color: '#b890ff', boss: 'boss_loidinh', b3: { crit: 6, fx: [['critdmg', 20]] }, b5: { fx: [['double', 8], ['stun', 5]] },
        d3: 'Chí mạng +6%, Bạo kích +20%', d5: 'Liên kích +8%, Choáng +5%' }
};
const DV_SLOTS = { helmet: 'Thần Khôi', armor: 'Thần Giáp', pants: 'Thần Khố', boots: 'Thần Ngoa', gloves: 'Thần Thủ' };
RARITY.divine = { name: 'Thần Binh', color: '#ff3a3a', mult: 3.3 };
for (const [sk, S] of Object.entries(DIVINE_SETS)) for (const [slot, nm] of Object.entries(DV_SLOTS)) {
  const t = TIER_MAX, base = slotStats(slot, t), stats = {};
  for (const k in base) stats[k] = Math.round(base[k] * RARITY.divine.mult * 10) / 10;
  stats.crit = Math.round(((stats.crit || 0) + 4 + t) * 10) / 10;
  stats.hp = Math.round((stats.hp || 0) + 80 + t * 60);
  stats.atk = Math.round((stats.atk || 0) + 10 + t * 9);
  for (const k in stats) if (k !== 'spd') stats[k] = Math.round(stats[k] * (k === 'hp' ? ITEM_HP_K : ITEM_K) * 10) / 10;
  if (stats.crit) stats.crit = Math.min(CRIT_MAX, Math.round(stats.crit * 0.25 * 10) / 10);
  const id = `dv_${sk}_${slot}`;
  ITEMS[id] = { id, type: 'equip', slot, tier: t, rarity: 'divine', set: sk, name: `${S.name} ${nm}`, lv: 60, stats, price: 3000000, icon: slot };
}
// mảnh lệnh bài: rơi ở quái cấp 50+, tinh anh, boss; gom 100 mảnh (Sử dụng) thành 1 lệnh triệu hồi
for (const [sk, S] of Object.entries(DIVINE_SETS)) {
  ITEMS[`dv_frag_${sk}`] = { id: `dv_frag_${sk}`, type: 'use', name: `Mảnh ${S.name} Lệnh`, desc: `Mảnh lệnh bài triệu hồi Boss ${S.name}. Rơi ở quái cấp 50 trở lên, quái tinh anh và Boss. Gom đủ 100 mảnh rồi Sử dụng để ghép thành ${S.name} Triệu Hồi Lệnh.`,
    effect: { dvFrag: sk }, price: 500, icon: 'dv_frag_' + sk, rarity: 'epic', stack: true };
  ITEMS[`dv_token_${sk}`] = { id: `dv_token_${sk}`, type: 'use', name: `${S.name} Triệu Hồi Lệnh`, desc: `Dùng ở bãi luyện công (không dùng trong thành, phó bản, khoáng động) để triệu hồi Boss ${S.name} – 200 triệu sinh lực, đánh rất đau. Toàn máy chủ được báo. Người ra đòn kết liễu được nhặt đồ trước 8 giây; có cơ hội rơi Thần Binh bộ ${S.name}.`,
    effect: { dvSummon: sk }, price: 0, icon: 'dv_token_' + sk, rarity: 'divine', stack: true };
}

// Vũ khí riêng của từng môn phái (cùng chỉ số với binh khí chung cùng bậc/độ hiếm).
// Binh khí chung (weapon_<bậc>_<độ hiếm>) rơi ra / mua ở tiệm sẽ tự đổi thành vũ khí môn phái của người nhận.
const CLASS_WEAPON = {
  thieulam:   { type: 'Côn',      icon: 'w_staff',    names: ['Mộc Côn', 'Thiết Côn', 'Tề Mi Côn', 'Hàng Ma Côn', 'Kim Cang Côn', 'La Hán Thần Côn', 'Đạt Ma Trượng', 'Bồ Đề Thiền Trượng', 'Cửu Long Kim Cang Trượng', 'Như Lai Thánh Trượng', 'Thái Cổ Thiền Trượng', 'Hồng Hoang Thiền Trượng', 'Vô Thượng Thiền Trượng'] },
  thienvuong: { type: 'Chùy',     icon: 'w_mace',     names: ['Mộc Chùy', 'Thiết Chùy', 'Lưu Tinh Chùy', 'Bá Vương Chùy', 'Lôi Thần Chùy', 'Thiên Vương Chùy', 'Phá Thiên Thần Chùy', 'Tử Lôi Tiên Chùy', 'Cửu Long Bá Chùy', 'Khai Thiên Thánh Chùy', 'Thái Cổ Bá Chùy', 'Hồng Hoang Bá Chùy', 'Vô Thượng Bá Chùy'] },
  duongmon:   { type: 'Ám khí',   icon: 'w_dart',     names: ['Phi Tiêu', 'Thiết Liên Tử', 'Mai Hoa Tiêu', 'Bạo Vũ Châm', 'Truy Hồn Tiêu', 'Khổng Tước Linh', 'Thiên Cơ Nỗ', 'Tử Vân Tiên Tiêu', 'Cửu Long Thần Nỗ', 'Vạn Tiễn Thánh Cơ', 'Thái Cổ Thần Nỗ', 'Hồng Hoang Thần Nỗ', 'Vô Thượng Thần Nỗ'] },
  ngudoc:     { type: 'Đao độc',  icon: 'w_saber',    names: ['Đoản Đao', 'Lục Độc Đao', 'Xà Nha Đao', 'Hắc Cổ Đao', 'Bích Lân Đao', 'Vạn Độc Đao', 'Ngũ Độc Thần Đao', 'Tử Cổ Tiên Đao', 'Cửu Long Độc Đao', 'Vạn Cổ Thánh Đao', 'Thái Cổ Cổ Đao', 'Hồng Hoang Cổ Đao', 'Vô Thượng Cổ Đao'] },
  ngamy:      { type: 'Kiếm',     icon: 'w_sword',    names: ['Trúc Kiếm', 'Thiết Kiếm', 'Thanh Phong Kiếm', 'Lăng Ba Kiếm', 'Băng Tâm Kiếm', 'Phật Quang Kiếm', 'Ỷ Thiên Kiếm', 'Tử Liên Tiên Kiếm', 'Cửu Long Phật Kiếm', 'Đại Từ Thánh Kiếm', 'Thái Cổ Phật Kiếm', 'Hồng Hoang Phật Kiếm', 'Vô Thượng Phật Kiếm'] },
  thuyyen:    { type: 'Song đao', icon: 'w_dual',     names: ['Song Đoản Đao', 'Song Thiết Đao', 'Uyên Ương Đao', 'Lưu Nguyệt Song Đao', 'Băng Phách Song Đao', 'Hàn Nguyệt Song Đao', 'Thúy Yên Thần Đao', 'Tử Nguyệt Tiên Đao', 'Cửu Long Song Đao', 'Nhật Nguyệt Thánh Đao', 'Thái Cổ Song Đao', 'Hồng Hoang Song Đao', 'Vô Thượng Song Đao'] },
  caibang:    { type: 'Hộ thủ',   icon: 'w_glove',    names: ['Bố Hộ Thủ', 'Thiết Hộ Thủ', 'Hổ Trảo Thủ', 'Kim Ti Thủ Sáo', 'Long Lân Thủ Sáo', 'Hàng Long Thủ Sáo', 'Thiên Long Thần Thủ', 'Tử Kim Tiên Thủ', 'Cửu Long Thần Thủ', 'Đả Cẩu Thánh Thủ', 'Thái Cổ Thần Thủ', 'Hồng Hoang Thần Thủ', 'Vô Thượng Thần Thủ'] },
  vodang:     { type: 'Kiếm',     icon: 'w_sword',    names: ['Mộc Kiếm', 'Thanh Đồng Kiếm', 'Thái Cực Kiếm', 'Chân Vũ Kiếm', 'Thất Tinh Kiếm', 'Huyền Thiên Kiếm', 'Thái Cực Thần Kiếm', 'Tử Tiêu Tiên Kiếm', 'Cửu Long Chân Vũ Kiếm', 'Vô Cực Thánh Kiếm', 'Thái Cổ Chân Kiếm', 'Hồng Hoang Chân Kiếm', 'Vô Thượng Chân Kiếm'] },
  conlon:     { type: 'Phù chú',  icon: 'w_talisman', names: ['Hoàng Phù', 'Lôi Phù', 'Tử Kim Phù', 'Thiên Sư Phù', 'Cửu Thiên Lôi Phù', 'Thái Thượng Phù', 'Côn Lôn Thần Phù', 'Tử Tiêu Tiên Phù', 'Cửu Long Lôi Phù', 'Ngọc Thanh Thánh Phù', 'Thái Cổ Lôi Phù', 'Hồng Hoang Lôi Phù', 'Vô Thượng Lôi Phù'] }
};
TIERS.forEach((lv, t) => ['common', 'rare', 'epic', 'legendary'].forEach(rk => {
  const g = ITEMS[`weapon_${t}_${rk}`];
  g.generic = true;
  g.name = `Binh Khí ${TIER_PREFIX[t]}${rk === 'common' ? '' : ' (' + RARITY[rk].name + ')'}`;
  for (const [cls, w] of Object.entries(CLASS_WEAPON)) {
    const prefix = rk === 'common' ? TIER_PREFIX[t] : rk === 'rare' ? 'Tinh Luyện' : rk === 'epic' ? 'Bảo' : 'Thần';
    ITEMS[`weapon_${t}_${rk}_${cls}`] = Object.assign({}, g, { id: `weapon_${t}_${rk}_${cls}`, generic: false, cls, wtype: w.type, name: `${w.names[t]} ${prefix}`, icon: w.icon });
  }
}));

// ---- THẦN KHÍ: vũ khí Thần Binh (đỏ) theo môn phái, chỉ đào được bằng Tàng Bảo Đồ (server/game/treasure.js).
// Chỉ số như món Thần Binh (gấp 3.3 lần chỉ số gốc bậc cao nhất), đổi phái thì đổi theo phái mới như vũ khí môn phái.
const DV_WEAPON = { thieulam: 'Kim Cang Phục Ma Thần Trượng', thienvuong: 'Bá Vương Phá Thiên Chùy', duongmon: 'Thiên La Bạo Vũ Thần Cơ', ngudoc: 'Vạn Cổ Thực Tâm Đao',
  ngamy: 'Từ Hàng Phổ Độ Kiếm', thuyyen: 'Băng Phách Nguyệt Ảnh Song Đao', caibang: 'Hàng Long Thần Thủ', vodang: 'Chân Vũ Đãng Ma Kiếm', conlon: 'Ngũ Lôi Thiên Cương Phù' };
for (const [cls, nm] of Object.entries(DV_WEAPON)) {
  const t = TIER_MAX, base = slotStats('weapon', t), stats = {};
  for (const k in base) stats[k] = Math.round(base[k] * RARITY.divine.mult * 10) / 10;
  stats.atk = Math.round((stats.atk || 0) + 10 + t * 12);
  stats.crit = 4 + t;
  stats.hp = Math.round((stats.hp || 0) + 80 + t * 60);
  for (const k in stats) if (k !== 'spd') stats[k] = Math.round(stats[k] * (k === 'hp' ? ITEM_HP_K : ITEM_K) * 10) / 10;
  stats.crit = Math.min(CRIT_MAX, Math.round(stats.crit * 0.25 * 10) / 10);
  const id = `dv_wp_${cls}`, w = CLASS_WEAPON[cls];
  ITEMS[id] = { id, type: 'equip', slot: 'weapon', tier: t, rarity: 'divine', cls, wtype: w.type, name: `Thần Khí · ${nm}`, lv: 60, stats, price: 5000000, icon: w.icon, dvWeapon: true };
}
// ---- BỘ THẦN KHÍ HUYỀN VŨ (vũ khí theo phái + dây chuyền + nhẫn): chủ yếu sinh lực / phòng thủ. Chỉ có từ quay Huyền Vũ Bảo Hạp (Nguyên Bảo, server/game/gacha.js).
// Đeo đủ 3 món mở KÍCH ẨN theo mốc cường hoá THẤP NHẤT của 3 món (HV_SET.tiers, util.calcStats).
const HV_WEAPON = { thieulam: 'Huyền Vũ Trấn Sơn Trượng', thienvuong: 'Huyền Vũ Thiết Bích Chùy', duongmon: 'Huyền Vũ Quy Giáp Cơ', ngudoc: 'Huyền Vũ Hàn Đàm Đao',
  ngamy: 'Huyền Vũ Thủy Nguyệt Kiếm', thuyyen: 'Huyền Vũ Sương Phong Song Đao', caibang: 'Huyền Vũ Kim Cương Thủ', vodang: 'Huyền Vũ Thái Hư Kiếm', conlon: 'Huyền Vũ Bắc Đẩu Phù' };
const HV_SET = {
  name: 'Huyền Vũ', color: '#3ad0a8',
  tiers: [
    { plus: 9,  hp: 0.10, def: 0.10, d: 'Cả 3 món từ +9: Sinh lực +10%, Phòng thủ +10%' },
    { plus: 12, hp: 0.20, def: 0.18, fx: [['dmgred', 6]], d: 'Cả 3 món từ +12: Sinh lực +20%, Phòng thủ +18%, Giảm sát thương +6%' },
    { plus: 15, hp: 0.32, def: 0.28, fx: [['dmgred', 10], ['reflect', 6]], d: 'Cả 3 món +15: Sinh lực +32%, Phòng thủ +28%, Giảm sát thương +10%, Phản đòn +6%' }
  ]
};
HV_SET.full = { hp: 0.08, fx: [['dmgred', 5]], d: 'Đủ 5 món (thêm Áo + Quần): Sinh lực +8%, Giảm sát thương +5%' };
const HV_DESC = 'Bộ Thần Khí Huyền Vũ (vũ khí + dây chuyền + nhẫn trái + áo + quần) – chỉ có từ 5 Máy Quay Huyền Vũ ở Tương Dương, mỗi máy ra 1 món, 5 💎 / lượt, tỉ lệ 1%, quay đủ 100 lần ở một máy chắc chắn trúng. Đeo đủ vũ khí + dây chuyền + nhẫn mở KÍCH ẨN theo mốc cường hoá thấp nhất: ' + HV_SET.tiers.map(t => t.d).join(' · ') + '. ' + HV_SET.full.d + '.';
for (const [cls, nm] of Object.entries(HV_WEAPON)) {
  const w = CLASS_WEAPON[cls], id = `hv_wp_${cls}`;
  ITEMS[id] = { id, type: 'equip', slot: 'weapon', tier: TIER_MAX, rarity: 'divine', cls, wtype: w.type, name: `Thần Khí · ${nm}`, lv: 60, stats: { atk: 300, hp: 3600, def: 150, crit: 1.5 }, price: 5000000, icon: 'hv:' + w.icon, hv: 1, s5: 'hv', hvk: 'wp', desc: HV_DESC };
}
ITEMS.hv_amulet = { id: 'hv_amulet', type: 'equip', slot: 'amulet', tier: TIER_MAX, rarity: 'divine', name: 'Thần Khí · Huyền Vũ Hộ Tâm Liên', lv: 60, stats: { hp: 5200, def: 160, mp: 500 }, price: 5000000, icon: 'hv:amulet', hv: 1, s5: 'hv', hvk: 'amulet', desc: HV_DESC };
ITEMS.hv_armor = { id: 'hv_armor', type: 'equip', slot: 'armor', tier: TIER_MAX, rarity: 'divine', name: 'Thần Khí · Huyền Vũ Quy Giáp Bào', lv: 60, stats: { hp: 5200, def: 280, atk: 40 }, price: 5000000, icon: 'hv:armor', s5: 'hv', hvk: 'armor', desc: HV_DESC };
ITEMS.hv_pants = { id: 'hv_pants', type: 'equip', slot: 'pants', tier: TIER_MAX, rarity: 'divine', name: 'Thần Khí · Huyền Vũ Trấn Hải Khố', lv: 60, stats: { hp: 4200, def: 220, atk: 30 }, price: 5000000, icon: 'hv:pants', s5: 'hv', hvk: 'pants', desc: HV_DESC };
ITEMS.hv_ring = { id: 'hv_ring', type: 'equip', slot: 'ring', side: 'ring', tier: TIER_MAX, rarity: 'divine', name: 'Thần Khí · Huyền Vũ Quy Giáp Giới (Nhẫn Trái)', lv: 60, stats: { hp: 3400, def: 130, atk: 60 }, price: 5000000, icon: 'hv:ring', hv: 1, s5: 'hv', hvk: 'ring', desc: '💍 NHẪN TRÁI – chỉ đeo được ở ô Nhẫn trái. ' + HV_DESC };
// ---- NHẪN PHẢI HOÀN MỸ (phẩm 'perfect' – cao hơn Thần Binh): cấp 1 đã đeo được, Sinh lực / Phòng thủ mạnh hơn đồ Thần Khí.
// Chỉ có từ Máy Quay Thiên Cơ (10 Nguyên Bảo / lượt, server/game/gacha.js). Không tính vào kích ẩn bộ Huyền Vũ.
RARITY.perfect = { name: 'Hoàn Mỹ', color: '#ffffff', mult: 3.6 };
ITEMS.hv_ring_r = { id: 'hv_ring_r', type: 'equip', slot: 'ring', side: 'ring2', tier: TIER_MAX, rarity: 'perfect', name: 'Hoàn Mỹ · Thiên Cơ Huyền Vũ Giới (Nhẫn Phải)', lv: 1, stats: { hp: 7200, def: 300, mp: 400 }, price: 8000000, icon: 'hv:ring_r', hvk: 'ringr',
  desc: '💍 NHẪN PHẢI – chỉ đeo được ở ô Nhẫn phải. Phẩm HOÀN MỸ (trên cả Thần Binh): cấp 1 đã đeo được, Sinh lực và Phòng thủ mạnh hơn mọi món Thần Khí. Chỉ có từ Máy Quay Thiên Cơ ở Tương Dương (phía Nam), 10 💎 / lượt, tỉ lệ 1%, quay đủ 100 lần chắc chắn trúng.' };
// ---- BỘ THẦN KHÍ THANH LONG (bộ CÔNG) và CHU TƯỚC (bộ CÂN BẰNG: máu + thiêu đốt + hồi máu): vũ khí theo phái + dây chuyền + nhẫn trái.
// Mỗi bộ 3 máy quay riêng (server/game/gacha.js): Thanh Long ở Long Môn Trấn, Chu Tước ở Thành Đô Phủ. Đeo đủ 3 món mở kích ẩn như Huyền Vũ.
// fxFix: dòng hiệu ứng cố định của món (util.calcStats). Dùng chung ô vũ khí / dây chuyền / nhẫn trái nên mỗi người chỉ mặc được 1 bộ.
const BEAST_SETS = {
  tl: { name: 'Thanh Long', color: '#4aa8ff', emoji: '🐉', where: 'Long Môn Trấn', frag: 'tl_frag', fragName: 'Thanh Long Tinh Phách',
    weapon: { thieulam: 'Hàng Ma Trượng', thienvuong: 'Liệt Thiên Chùy', duongmon: 'Long Lân Tiêu', ngudoc: 'Phệ Hồn Đao', ngamy: 'Phi Vân Kiếm', thuyyen: 'Song Nguyệt Đao', caibang: 'Phá Không Thủ', vodang: 'Thái Cực Kiếm', conlon: 'Lôi Ấn Phù' },
    wpStats: { atk: 560, crit: 3, hp: 1200 }, wpFx: [['critdmg', 10]],
    amulet: ['Long Châu Liên', { atk: 200, crit: 2.5, hp: 1800, mp: 300 }], ring: ['Long Trảo Giới', { atk: 180, crit: 2, hp: 1400 }],
    armor: ['Long Lân Giáp', { hp: 3000, def: 150, atk: 160, crit: 2 }], pants: ['Phi Vân Khố', { hp: 2400, def: 110, atk: 130, crit: 2 }],
    full: { atk: 0.08, fx: [['critdmg', 10]], d: 'Đủ 5 món (thêm Áo + Quần): Tấn công +8%, Bạo kích +10%' },
    tiers: [
      { plus: 9, atk: 0.10, crit: 2, d: 'Cả 3 món từ +9: Tấn công +10%, Chí mạng +2%' },
      { plus: 12, atk: 0.18, crit: 4, fx: [['critdmg', 15]], d: 'Cả 3 món từ +12: Tấn công +18%, Chí mạng +4%, Bạo kích +15%' },
      { plus: 15, atk: 0.28, crit: 6, fx: [['critdmg', 25], ['pierce', 10], ['lifesteal', 3]], d: 'Cả 3 món +15: Tấn công +28%, Chí mạng +6%, Bạo kích +25%, Xuyên giáp +10%, Hấp huyết +3%' }
    ] },
  ct: { name: 'Chu Tước', color: '#ff7a2a', emoji: '🔥', where: 'Thành Đô Phủ', frag: 'ct_frag', fragName: 'Chu Tước Tinh Phách',
    weapon: { thieulam: 'Phần Thiên Trượng', thienvuong: 'Viêm Dương Chùy', duongmon: 'Hỏa Vũ Tiêu', ngudoc: 'Liệt Diễm Đao', ngamy: 'Phượng Minh Kiếm', thuyyen: 'Song Dực Đao', caibang: 'Hỏa Vân Thủ', vodang: 'Niết Bàn Kiếm', conlon: 'Thiên Hỏa Phù' },
    wpStats: { atk: 450, crit: 2, hp: 2000 }, wpFx: [['burn', 10]],
    amulet: ['Hỏa Linh Liên', { atk: 150, hp: 2600, mp: 500 }], ring: ['Phượng Vũ Giới', { atk: 130, hp: 2200, def: 60 }],
    armor: ['Hỏa Vũ Bào', { hp: 4400, def: 190, atk: 100, crit: 1 }], pants: ['Niết Bàn Khố', { hp: 3600, def: 150, atk: 80, crit: 1 }],
    full: { hp: 0.06, fx: [['burn', 5], ['regen', 0.3]], d: 'Đủ 5 món (thêm Áo + Quần): Sinh lực +6%, Thiêu đốt +5%, Hồi 0,3% sinh lực / giây' },
    tiers: [
      { plus: 9, atk: 0.06, hp: 0.08, fx: [['burn', 6]], d: 'Cả 3 món từ +9: Tấn công +6%, Sinh lực +8%, Thiêu đốt +6%' },
      { plus: 12, atk: 0.12, hp: 0.14, fx: [['burn', 10], ['regen', 0.4]], d: 'Cả 3 món từ +12: Tấn công +12%, Sinh lực +14%, Thiêu đốt +10%, Hồi 0,4% sinh lực / giây' },
      { plus: 15, atk: 0.18, hp: 0.20, fx: [['burn', 15], ['regen', 0.6], ['dodge', 6]], d: 'Cả 3 món +15: Tấn công +18%, Sinh lực +20%, Thiêu đốt +15%, Hồi 0,6% sinh lực / giây, Né tránh +6%' }
    ] }
};
for (const [sk, S] of Object.entries(BEAST_SETS)) {
  const DESC = `Bộ Thần Khí ${S.name} (vũ khí + dây chuyền + nhẫn trái + áo + quần) – chỉ có từ 5 Máy Quay ${S.name} ở ${S.where}, mỗi máy ra 1 món, 5 💎 / lượt, tỉ lệ 1%, quay đủ 100 lần ở một máy chắc chắn trúng. Đeo đủ vũ khí + dây chuyền + nhẫn mở KÍCH ẨN theo mốc cường hoá thấp nhất: ` + S.tiers.map(t => t.d).join(' · ') + `. ${S.full.d}. Không mặc chung với bộ Thần Khí khác (cùng ô).`;
  const fxTxt = S.wpFx.map(([k, v]) => `${k === 'critdmg' ? 'Bạo kích' : k === 'burn' ? 'Thiêu đốt' : k} +${v}%`).join(', ');
  for (const [cls, nm] of Object.entries(S.weapon)) {
    const w = CLASS_WEAPON[cls], id = `${sk}_wp_${cls}`;
    ITEMS[id] = { id, type: 'equip', slot: 'weapon', tier: TIER_MAX, rarity: 'divine', cls, wtype: w.type, name: `Thần Khí · ${S.name} ${nm}`, lv: 60, stats: Object.assign({}, S.wpStats), fxFix: S.wpFx, price: 5000000, icon: sk + ':' + w.icon, beast: sk, s5: sk, hvk: sk + 'wp', desc: `Dòng cố định: ${fxTxt}. ` + DESC };
  }
  ITEMS[`${sk}_amulet`] = { id: `${sk}_amulet`, type: 'equip', slot: 'amulet', tier: TIER_MAX, rarity: 'divine', name: `Thần Khí · ${S.name} ${S.amulet[0]}`, lv: 60, stats: S.amulet[1], price: 5000000, icon: sk + ':amulet', beast: sk, s5: sk, hvk: sk + 'amulet', desc: DESC };
  ITEMS[`${sk}_ring`] = { id: `${sk}_ring`, type: 'equip', slot: 'ring', side: 'ring', tier: TIER_MAX, rarity: 'divine', name: `Thần Khí · ${S.name} ${S.ring[0]} (Nhẫn Trái)`, lv: 60, stats: S.ring[1], price: 5000000, icon: sk + ':ring', beast: sk, s5: sk, hvk: sk + 'ring', desc: '💍 NHẪN TRÁI – chỉ đeo được ở ô Nhẫn trái. ' + DESC };
  ITEMS[`${sk}_armor`] = { id: `${sk}_armor`, type: 'equip', slot: 'armor', tier: TIER_MAX, rarity: 'divine', name: `Thần Khí · ${S.name} ${S.armor[0]}`, lv: 60, stats: S.armor[1], price: 5000000, icon: sk + ':armor', beast: sk, s5: sk, hvk: sk + 'armor', desc: DESC };
  ITEMS[`${sk}_pants`] = { id: `${sk}_pants`, type: 'equip', slot: 'pants', tier: TIER_MAX, rarity: 'divine', name: `Thần Khí · ${S.name} ${S.pants[0]}`, lv: 60, stats: S.pants[1], price: 5000000, icon: sk + ':pants', beast: sk, s5: sk, hvk: sk + 'pants', desc: DESC };
  ITEMS[S.frag] = { id: S.frag, type: 'material', name: S.fragName, desc: 'Đã ngừng dùng – khi đăng nhập tự đổi thành 2.000 lượng mỗi viên.', price: 0, icon: 'mount_ess', rarity: 'epic', stack: true, material: true, noSell: true };
}
// ---- SET APPLE (phẩm Hoàn Mỹ, 5 món như bộ Thần Binh: mũ, áo, quần, giày, găng) – chỉ quản trị viên tặng.
// Chỉ số ~ Thần Binh × (3,6 / 3,3), 6 lỗ khảm, cấp 1 đã mặc được. Kích ẩn như Thần Binh: 3 món / 5 món cùng bộ (SPECIAL_SETS -> util.calcStats).
// Mặc lên người: áo nhuộm đỏ táo (look 'ap'), táo xoay quanh người + chữ SET APPLE nhấp nháy (public/js/beastfx.js, world.appearance ap[17]).
const SPECIAL_SETS = {
  ap: { name: 'Apple', color: '#ff3a4a', emoji: '🍎', b3: { atk: 0.12, hp: 0.12, fx: [['lifesteal', 5]] }, b5: { def: 0.12, fx: [['critdmg', 20], ['dmgred', 8], ['regen', 0.5]] },
    d3: 'Tấn công +12%, Sinh lực +12%, Hấp huyết +5%', d5: 'Phòng thủ +12%, Bạo kích +20%, Giảm sát thương +8%, Hồi 0,5% sinh lực / giây' }
};
{
  const A = SPECIAL_SETS.ap, DESC = `🍎 SET APPLE – phẩm HOÀN MỸ (chữ cầu vồng nhấp nháy), cấp 1 đã mặc được, 6 lỗ khảm. Mặc lên người: áo đỏ táo, táo xoay quanh người và chữ SET APPLE nhấp nháy. Kích ẩn (3 món): ${A.d3}. Đủ 5 món: ${A.d5}.`;
  const AP = {
    helmet: ['Apple Kim Quan', { def: 146, hp: 2890, crit: 2.9, atk: 84 }], armor: ['Apple Hồng Bào', { def: 236, hp: 4636, crit: 2.9, atk: 84 }],
    pants: ['Apple Lục Khố', { def: 175, hp: 3764, crit: 2.9, atk: 84 }], boots: ['Apple Phong Ngoa', { def: 116, spd: 135, crit: 2.9, hp: 1144, atk: 84 }],
    gloves: ['Apple Thần Thủ', { atk: 231, crit: 5, hp: 1144 }]
  };
  for (const [slot, [nm, stats]] of Object.entries(AP))
    ITEMS[`ap_${slot}`] = { id: `ap_${slot}`, type: 'equip', slot, tier: TIER_MAX, rarity: 'perfect', set: 'ap', name: `Hoàn Mỹ · ${nm}`, lv: 1, stats, price: 8000000, icon: 'ap:' + slot, noSell: true, look: slot === 'armor' ? 'ap' : undefined, desc: DESC };
}
ITEMS.hv_frag = { id: 'hv_frag', type: 'material', name: 'Huyền Vũ Tinh Phách', desc: 'Đã ngừng dùng – khi đăng nhập tự đổi thành 2.000 lượng mỗi viên.', price: 0, icon: 'mount_ess', rarity: 'epic', stack: true, material: true, noSell: true };
ITEMS.tb_frag = { id: 'tb_frag', type: 'use', name: 'Mảnh Tàng Bảo Đồ', desc: 'Một góc tấm bản đồ kho báu cũ nát. Rơi từ Boss bang (5%). Gom đủ 4 mảnh rồi Sử dụng để ghép thành Tàng Bảo Đồ hoàn chỉnh.',
  effect: { tbFrag: 1 }, price: 2000, icon: 'tb_frag', rarity: 'epic', stack: true };
ITEMS.tb_map = { id: 'tb_map', type: 'use', name: 'Tàng Bảo Đồ', desc: 'Tấm bản đồ kho báu hoàn chỉnh, ghi một câu đố về nơi chôn giấu. Sử dụng để đọc câu đố; tìm đúng chỗ thì hiện nút ⛏ Đào – đào lên được 1 món Thần Khí (vũ khí Thần Binh đúng môn phái). Phải mang Tàng Bảo Đồ trong túi mới đào được.',
  effect: { tbMap: 1 }, price: 0, icon: 'tb_map', rarity: 'legendary', stack: true, noTrade: true, noSell: true };

// Vật phẩm tiêu hao
const CONSUMABLES = [
  { id: 'hp1', name: 'Kim Sang Dược', desc: 'Hồi 150 sinh lực', effect: { hp: 150 }, price: 15, icon: 'potion_r' },
  { id: 'hp2', name: 'Ngọc Linh Tán', desc: 'Hồi 600 sinh lực', effect: { hp: 600 }, price: 60, lv: 15, icon: 'potion_r2' },
  { id: 'hp3', name: 'Cửu Chuyển Hoàn Hồn Đan', desc: 'Hồi 2000 sinh lực', effect: { hp: 2000 }, price: 220, lv: 35, icon: 'potion_r3' },
  { id: 'hp4', name: 'Thiên Sơn Tuyết Liên', desc: 'Hồi 5000 sinh lực', effect: { hp: 5000 }, price: 600, lv: 50, icon: 'potion_r4' },
  { id: 'hp5', name: 'Bát Bảo Thần Đan', desc: 'Hồi 12000 sinh lực', effect: { hp: 12000 }, price: 1500, lv: 70, icon: 'potion_r5' },
  { id: 'hp6', name: 'Tục Mệnh Kim Đan', desc: 'Hồi 25% sinh lực tối đa (hợp người nhiều máu)', effect: { hpPct: 25 }, price: 900, lv: 40, icon: 'potion_r6' },
  { id: 'mp1', name: 'Thanh Tâm Tán', desc: 'Hồi 80 nội lực', effect: { mp: 80 }, price: 15, icon: 'potion_b' },
  { id: 'mp2', name: 'Bích Linh Đan', desc: 'Hồi 300 nội lực', effect: { mp: 300 }, price: 60, lv: 15, icon: 'potion_b2' },
  { id: 'mp3', name: 'Đại Hoàn Đan', desc: 'Hồi 1000 nội lực', effect: { mp: 1000 }, price: 220, lv: 35, icon: 'potion_b3' },
  { id: 'mp4', name: 'Tử Kim Linh Chi', desc: 'Hồi 2500 nội lực', effect: { mp: 2500 }, price: 600, lv: 50, icon: 'potion_b4' },
  { id: 'mp5', name: 'Thái Thanh Ngọc Lộ', desc: 'Hồi 6000 nội lực', effect: { mp: 6000 }, price: 1500, lv: 70, icon: 'potion_b5' },
  { id: 'mp6', name: 'Tẩy Tủy Linh Đan', desc: 'Hồi 25% nội lực tối đa (hợp người nhiều nội lực)', effect: { mpPct: 25 }, price: 900, lv: 40, icon: 'potion_b6' },
  { id: 'scroll_town', name: 'Hồi Thành Phù', desc: 'Niệm phép 3 giây rồi về thành gần nhất (bị đánh hoặc di chuyển sẽ hủy). Nút 🏠 cạnh bản đồ mini.', effect: { town: 1 }, price: 50, icon: 'scroll' },
  { id: 'exp_x2', name: 'Song Bội Kinh Nghiệm', desc: 'Nhân đôi kinh nghiệm trong 30 phút', effect: { expBuff: 30 * 60000 }, price: 2000, icon: 'book' },
  { id: 'stone', name: 'Huyền Tinh Thạch', desc: 'Nguyên liệu cường hóa trang bị +1 đến +15. Từ +11 trở lên cần thêm Thiên Tinh Thạch (và nhiều Huyền Tinh Thạch hơn).', price: 300, icon: 'stone', material: true },
  { id: 'thien_tam_ti', name: 'Thiên Tàm Ti', desc: 'Tơ tằm trời quý hiếm. Nguyên liệu chế tạo Áo choàng ở bản đồ môn phái (NPC Chưởng Phi Phong). Rơi ít từ quái, nhiều hơn ở tinh anh và Boss; đổi được bằng điểm cống hiến môn phái.', price: 600, icon: 'silk', material: true, rarity: 'rare' },
  { id: 'stone2', name: 'Thiên Tinh Thạch', desc: 'Nguyên liệu quý để cường hóa +11 đến +15 (dùng cùng Huyền Tinh Thạch). Rơi từ Boss, quái cấp cao, sự kiện.', price: 8000, icon: 'stone2', material: true },
  { id: 'month_card', name: 'Thẻ Tháng', desc: 'Sử dụng để kích hoạt 30 ngày Thẻ Tháng (cộng dồn): +5% kinh nghiệm suốt thời hạn, mỗi ngày nhận 30 Nguyên Bảo + 1 Rương Thủ Lĩnh ở bảng 👑 Đặc Quyền (bấm số 💎 trên cùng). Không thể giao dịch.', effect: { mcard: 1 }, price: 0, icon: 'ticket', rarity: 'legendary', noSell: true, noTrade: true },
  { id: 'loa_tg', name: 'Loa Thế Giới', desc: 'Gõ /loa nội dung trong ô chat: lời nhắn chạy chữ to trên đầu màn hình của mọi người chơi và hiện ở kênh Thế Giới. Mỗi lần dùng 1 cái. Mua ở Kỳ Trân Các.', effect: { loa: 1 }, price: 0, icon: 'scroll', rarity: 'rare', noSell: true },
  { id: 'lucky_stone', name: 'Đá May Mắn', desc: 'Bỏ vào lò rèn khi cường hoá: tỉ lệ thành công gấp đôi (cộng thêm tối đa 15%). Mất đá dù thành công hay thất bại. Mua ở Kỳ Trân Các.', price: 0, icon: 'lucky', material: true, rarity: 'epic', noSell: true },
  { id: 'insure', name: 'Bảo Hiểm Phù', desc: 'Khi cường hóa từ +10 trở lên mà thất bại, giữ nguyên cấp thay vì rớt về +1.', price: 15000, icon: 'insure', material: true },
  // ---- câu cá & nấu ăn (server/game/fishing.js) ----
  { id: 'can_cau', name: 'Cần Câu Trúc', desc: 'Đứng sát mép nước (sông, hồ – kể cả trong thành) rồi Sử dụng hoặc bấm nút 🎣 để câu cá. Mỗi lần câu tốn 1 Mồi Câu. Không mất khi dùng.', effect: { fish: 1 }, price: 3000, icon: 'rod' },
  { id: 'moi_cau', name: 'Mồi Câu', desc: 'Mồi giun trộn cám. Mỗi lần thả câu tốn 1 mồi.', price: 30, icon: 'bait', material: true },
  { id: 'fish_chep', name: 'Cá Chép', desc: 'Cá thường. Nguyên liệu nấu ăn ở Đầu Bếp Tửu Lâu (Tương Dương).', price: 120, icon: 'fish_c', material: true },
  { id: 'fish_tram', name: 'Cá Trắm', desc: 'Cá thường. Nguyên liệu nấu ăn.', price: 150, icon: 'fish_c2', material: true },
  { id: 'fish_ro', name: 'Cá Rô Đồng', desc: 'Cá thường. Nguyên liệu nấu ăn.', price: 90, icon: 'fish_c3', material: true },
  { id: 'fish_qua', name: 'Cá Quả', desc: 'Cá hiếm. Nguyên liệu nấu món ngon.', price: 600, icon: 'fish_r', material: true, rarity: 'rare' },
  { id: 'fish_chinh', name: 'Cá Chình Sông', desc: 'Cá hiếm, ưa nước sâu. Nguyên liệu nấu món ngon.', price: 900, icon: 'fish_r2', material: true, rarity: 'rare' },
  { id: 'fish_tam', name: 'Tầm Long Ngư', desc: 'Cá quý cực hiếm. Nấu Tầm Long Ngư Thang hoặc bán được giá cao.', price: 4000, icon: 'fish_e', material: true, rarity: 'epic' },
  { id: 'fish_kimlong', name: 'Kim Long Ngư', desc: 'Cá thần vảy vàng trong truyền thuyết – vạn lần câu mới gặp. Nấu Kim Long Yến (món mạnh nhất) hoặc bán giá rất cao.', price: 30000, icon: 'fish_l', material: true, rarity: 'legendary' },
  { id: 'fish_junk', name: 'Giày Rách', desc: 'Câu phải rác… bán cho NPC được vài đồng.', price: 5, icon: 'junk', material: true },
  { id: 'dish_nuong', name: 'Cá Nướng Than Hồng', desc: 'Ăn: +10% kinh nghiệm trong 30 phút. Ăn thêm cùng món thì cộng dồn thời gian (tối đa 8 giờ); ăn món khác thì thay món cũ.', effect: { food: 'dish_nuong' }, price: 400, icon: 'dish1' },
  { id: 'dish_canh', name: 'Canh Cá Chua', desc: 'Ăn: +3% công, +3% thủ trong 30 phút.', effect: { food: 'dish_canh' }, price: 1500, icon: 'dish2', rarity: 'rare' },
  { id: 'dish_lau', name: 'Lẩu Cá Thập Cẩm', desc: 'Ăn: +15% kinh nghiệm, +4% sinh lực tối đa trong 45 phút.', effect: { food: 'dish_lau' }, price: 4000, icon: 'dish3', rarity: 'rare' },
  { id: 'dish_tam', name: 'Tầm Long Ngư Thang', desc: 'Ăn: +18% kinh nghiệm, +2% công trong 45 phút.', effect: { food: 'dish_tam' }, price: 9000, icon: 'dish4', rarity: 'epic' },
  { id: 'dish_kimlong', name: 'Kim Long Yến', desc: 'Ăn: +25% kinh nghiệm, +5% công, thủ, sinh lực tối đa trong 60 phút.', effect: { food: 'dish_kimlong' }, price: 40000, icon: 'dish5', rarity: 'legendary' },
  { id: 'mount_food', name: 'Mã Linh Đan', desc: 'Thức ăn cho thú cưỡi, +100 kinh nghiệm thú cưỡi.', price: 400, icon: 'food', material: true },
  { id: 'mount_ess', name: 'Mã Cụ Tinh Hoa', desc: 'Tinh hoa luyện ra khi RÃ trang bị Truyền Kỳ (bảng Thú Cưỡi → Rã đồ). Dùng cùng ngọc khảm và ngân lượng để nâng cấp Mã Cụ của thú cưỡi: Yên, Dây Cương, Bàn Đạp, Giáp Thú – xe máy là Động Cơ, Bình Xăng Con, Phuộc, Ống Pô.', price: 2000, icon: 'mount_ess', material: true, stack: true, rarity: 'epic' },
  { id: 'mount_stone', name: 'Long Huyết Thạch', desc: 'Dùng để đột phá thú cưỡi ở cấp 10, 20, 30, 40.', price: 6000, icon: 'blood', material: true },
  { id: 'title_supreme', name: 'Lệnh Bài: Thiên Hạ Đệ Nhất', desc: 'Dùng để mở khoá vĩnh viễn danh hiệu quà tặng 【Thiên Hạ Đệ Nhất】 có hiệu ứng riêng và đeo ngay. Chưa dùng thì tặng, giao dịch hay bán ở chợ được.', effect: { title: 'g_supreme' }, price: 0, icon: 'title_supreme', rarity: 'legendary' },
  { id: 'title_master', name: 'Lệnh Bài: Cao Thủ Võ Lâm', desc: 'Dùng để mở khoá vĩnh viễn danh hiệu quà tặng 【Cao Thủ Võ Lâm】 có hiệu ứng riêng và đeo ngay. Chưa dùng thì tặng, giao dịch hay bán ở chợ được.', effect: { title: 'g_master' }, price: 0, icon: 'title_master', rarity: 'epic' },
  { id: 'title_novice', name: 'Lệnh Bài: Sơ Nhập Giang Hồ', desc: 'Dùng để mở khoá vĩnh viễn danh hiệu quà tặng 【Sơ Nhập Giang Hồ】 có hiệu ứng riêng và đeo ngay. Chưa dùng thì tặng, giao dịch hay bán ở chợ được.', effect: { title: 'g_novice' }, price: 0, icon: 'title_novice', rarity: 'rare' },
  { id: 'title_snow', name: 'Lệnh Bài: Băng Tâm Tiên Tử', desc: 'Dùng để mở khoá vĩnh viễn danh hiệu quà tặng 【Băng Tâm Tiên Tử】 có hiệu ứng riêng và đeo ngay. Chưa dùng thì tặng, giao dịch hay bán ở chợ được.', effect: { title: 'g_snow' }, price: 0, icon: 'title_snow', rarity: 'epic' },
  { id: 'title_sakura', name: 'Lệnh Bài: Hoa Đào Tiên Duyên', desc: 'Dùng để mở khoá vĩnh viễn danh hiệu quà tặng 【Hoa Đào Tiên Duyên】 có hiệu ứng riêng và đeo ngay. Chưa dùng thì tặng, giao dịch hay bán ở chợ được.', effect: { title: 'g_sakura' }, price: 0, icon: 'title_sakura', rarity: 'epic' },
  { id: 'title_dragon', name: 'Lệnh Bài: Long Ngâm Cửu Thiên', desc: 'Dùng để mở khoá vĩnh viễn danh hiệu quà tặng 【Long Ngâm Cửu Thiên】 có hiệu ứng riêng và đeo ngay. Chưa dùng thì tặng, giao dịch hay bán ở chợ được.', effect: { title: 'g_dragon' }, price: 0, icon: 'title_dragon', rarity: 'legendary' },
  { id: 'title_phoenix', name: 'Lệnh Bài: Phượng Hoàng Niết Bàn', desc: 'Dùng để mở khoá vĩnh viễn danh hiệu quà tặng 【Phượng Hoàng Niết Bàn】 có hiệu ứng riêng và đeo ngay. Chưa dùng thì tặng, giao dịch hay bán ở chợ được.', effect: { title: 'g_phoenix' }, price: 0, icon: 'title_phoenix', rarity: 'legendary' },
  { id: 'title_thunder', name: 'Lệnh Bài: Lôi Thần Giáng Thế', desc: 'Dùng để mở khoá vĩnh viễn danh hiệu quà tặng 【Lôi Thần Giáng Thế】 có hiệu ứng riêng và đeo ngay. Chưa dùng thì tặng, giao dịch hay bán ở chợ được.', effect: { title: 'g_thunder' }, price: 0, icon: 'title_thunder', rarity: 'epic' },
  { id: 'title_shadow', name: 'Lệnh Bài: Ám Dạ Sát Thần', desc: 'Dùng để mở khoá vĩnh viễn danh hiệu quà tặng 【Ám Dạ Sát Thần】 có hiệu ứng riêng và đeo ngay. Chưa dùng thì tặng, giao dịch hay bán ở chợ được.', effect: { title: 'g_shadow' }, price: 0, icon: 'title_shadow', rarity: 'epic' },
  { id: 'title_jade', name: 'Lệnh Bài: Ngọc Diện Công Tử', desc: 'Dùng để mở khoá vĩnh viễn danh hiệu quà tặng 【Ngọc Diện Công Tử】 có hiệu ứng riêng và đeo ngay. Chưa dùng thì tặng, giao dịch hay bán ở chợ được.', effect: { title: 'g_jade' }, price: 0, icon: 'title_jade', rarity: 'epic' },
  { id: 'title_galaxy', name: 'Lệnh Bài: Tinh Hà Vạn Lý', desc: 'Dùng để mở khoá vĩnh viễn danh hiệu quà tặng 【Tinh Hà Vạn Lý】 có hiệu ứng riêng và đeo ngay. Chưa dùng thì tặng, giao dịch hay bán ở chợ được.', effect: { title: 'g_galaxy' }, price: 0, icon: 'title_galaxy', rarity: 'epic' },
  { id: 'title_moon', name: 'Lệnh Bài: Nguyệt Hạ Thi Nhân', desc: 'Dùng để mở khoá vĩnh viễn danh hiệu quà tặng 【Nguyệt Hạ Thi Nhân】 có hiệu ứng riêng và đeo ngay. Chưa dùng thì tặng, giao dịch hay bán ở chợ được.', effect: { title: 'g_moon' }, price: 0, icon: 'title_moon', rarity: 'epic' },
  { id: 'title_love', name: 'Lệnh Bài: Thiên Trường Địa Cửu', desc: 'Dùng để mở khoá vĩnh viễn danh hiệu quà tặng 【Thiên Trường Địa Cửu】 có hiệu ứng riêng và đeo ngay. Chưa dùng thì tặng, giao dịch hay bán ở chợ được.', effect: { title: 'g_love' }, price: 0, icon: 'title_love', rarity: 'epic' },
  { id: 'title_rich', name: 'Lệnh Bài: Phú Khả Địch Quốc', desc: 'Dùng để mở khoá vĩnh viễn danh hiệu quà tặng 【Phú Khả Địch Quốc】 có hiệu ứng riêng và đeo ngay. Chưa dùng thì tặng, giao dịch hay bán ở chợ được.', effect: { title: 'g_rich' }, price: 0, icon: 'title_rich', rarity: 'legendary' },
  { id: 'title_yinyang', name: 'Lệnh Bài: Thái Cực Chân Nhân', desc: 'Dùng để mở khoá vĩnh viễn danh hiệu quà tặng 【Thái Cực Chân Nhân】 có hiệu ứng riêng và đeo ngay. Chưa dùng thì tặng, giao dịch hay bán ở chợ được.', effect: { title: 'g_yinyang' }, price: 0, icon: 'title_yinyang', rarity: 'epic' },
  { id: 'title_rainbow', name: 'Lệnh Bài: Thất Thải Lưu Ly', desc: 'Dùng để mở khoá vĩnh viễn danh hiệu quà tặng 【Thất Thải Lưu Ly】 có hiệu ứng riêng và đeo ngay. Chưa dùng thì tặng, giao dịch hay bán ở chợ được.', effect: { title: 'g_rainbow' }, price: 0, icon: 'title_rainbow', rarity: 'legendary' },
  { id: 'mine_ticket', name: 'Vé Vào Khoáng Động', desc: 'Dùng để vào Khoáng Động đào đá khảm trong 10 phút (cấp 25+; cấp 55+ vào Huyền Tinh Mật Cảnh, đá cấp cao hơn). Mỗi ngày tối đa 3 lượt. Cần Cuốc Chim để đào.', effect: { mine: 1 }, price: 0, icon: 'ticket' },
  { id: 'pickaxe', name: 'Cuốc Chim', desc: 'Dụng cụ đào đá trong Khoáng Động: mỗi cuốc dùng được 50 lần đào. Hết lượt sẽ tự lấy cuốc mới trong túi.', effect: { pick: 50 }, price: 0, icon: 'pickaxe' },
  { id: 'comu_vip', name: 'Vé Cổ Mộ VIP', desc: 'Bấm Sử dụng là hiện ngay bảng vào Cổ Mộ Bí Cảnh, không cần luyện công chờ gặp lối vào. Lần dùng đầu kích hoạt vé: trong 24 giờ được vào Cổ Mộ 10 lần (mỗi lần 30 phút). Vé tự mất khi hết 10 lượt hoặc hết 24 giờ. Bấm Bỏ qua không mất lượt.', effect: { comuVip: 1 }, price: 0, noSell: true, icon: 'ticket', rarity: 'legendary' },
  { id: 'auto_ticket', name: 'Vé Treo Máy 8 giờ', desc: 'Sử dụng để được treo máy thêm đúng 8 giờ (cộng dồn): khi tắt game / rời trang máy chủ vẫn treo hộ ở bãi luyện. Bị quái hạ gục thì tự về thành và tắt Tự động, vé tạm dừng không tốn giờ. Không có vé vẫn bật Tự động được khi đang mở game.', effect: { autoTicket: 8 }, price: 0, icon: 'ticket', rarity: 'rare' },
  { id: 'auto_ticket_2h', name: 'Vé Treo Máy 2 giờ', desc: 'Sử dụng để được treo máy thêm đúng 2 giờ (cộng dồn): khi tắt game / rời trang máy chủ vẫn treo hộ ở bãi luyện; bị quái hạ gục thì tự về thành, vé tạm dừng. Chỉ trừ giờ khi bật Tự động.', effect: { autoTicket: 2 }, price: 0, icon: 'ticket', rarity: 'rare' },
  { id: 'auto_ticket_4h', name: 'Vé Treo Máy 4 giờ', desc: 'Sử dụng để được treo máy thêm đúng 4 giờ (cộng dồn): khi tắt game / rời trang máy chủ vẫn treo hộ ở bãi luyện; bị quái hạ gục thì tự về thành, vé tạm dừng. Chỉ trừ giờ khi bật Tự động.', effect: { autoTicket: 4 }, price: 0, icon: 'ticket', rarity: 'rare' },
  { id: 'auto_ticket_6h', name: 'Vé Treo Máy 6 giờ', desc: 'Sử dụng để được treo máy thêm đúng 6 giờ (cộng dồn): khi tắt game / rời trang máy chủ vẫn treo hộ ở bãi luyện; bị quái hạ gục thì tự về thành, vé tạm dừng. Chỉ trừ giờ khi bật Tự động.', effect: { autoTicket: 6 }, price: 0, icon: 'ticket', rarity: 'rare' },
  { id: 'auto_dig', name: 'Bùa Tự Đào', desc: 'Dùng trong Khoáng Động: nhân vật tự đi tới mỏ đá gần nhất và đào liên tục tới hết lượt 10 phút đang có (vẫn cần Cuốc Chim). Mỗi lá dùng cho 1 lượt vào hang.', effect: { autoDig: 1 }, price: 0, icon: 'auto_dig' },
  // tiền dạng vật phẩm: bày bán ở Kỳ Trân Các / làm quà sự kiện qua bảng quản trị. Sử dụng (hoặc Dùng hết) để cộng vào túi tiền.
  { id: 'ngan_luong_10k', name: 'Túi Ngân Lượng (10.000)', desc: 'Sử dụng để nhận 10.000 ngân lượng. Có thể giao dịch, bày bán ở chợ.', effect: { addGold: 10000 }, price: 0, noSell: true, stack: true, icon: 'luong_s', rarity: 'common' },
  { id: 'ngan_luong_100k', name: 'Thỏi Bạc (100.000 lượng)', desc: 'Sử dụng để nhận 100.000 ngân lượng. Có thể giao dịch, bày bán ở chợ.', effect: { addGold: 100000 }, price: 0, noSell: true, stack: true, icon: 'luong_m', rarity: 'rare' },
  { id: 'ngan_luong_1m', name: 'Ngân Phiếu (1.000.000 lượng)', desc: 'Sử dụng để nhận 1.000.000 ngân lượng. Có thể giao dịch, bày bán ở chợ.', effect: { addGold: 1000000 }, price: 0, noSell: true, stack: true, icon: 'luong_l', rarity: 'epic' },
  { id: 'ngan_luong_10m', name: 'Đại Ngân Phiếu (10.000.000 lượng)', desc: 'Sử dụng để nhận 10.000.000 ngân lượng. Có thể giao dịch, bày bán ở chợ.', effect: { addGold: 10000000 }, price: 0, noSell: true, stack: true, icon: 'luong_l', rarity: 'legendary' },
  { id: 'nguyen_bao_10', name: 'Nguyên Bảo (10)', desc: 'Sử dụng để nhận 10 Nguyên Bảo 💎. Không thể giao dịch.', effect: { addKnb: 10 }, price: 0, noSell: true, noTrade: true, stack: true, icon: 'nb_s', rarity: 'rare' },
  { id: 'nguyen_bao_100', name: 'Hộp Nguyên Bảo (100)', desc: 'Sử dụng để nhận 100 Nguyên Bảo 💎. Không thể giao dịch.', effect: { addKnb: 100 }, price: 0, noSell: true, noTrade: true, stack: true, icon: 'nb_m', rarity: 'epic' },
  { id: 'nguyen_bao_1000', name: 'Rương Nguyên Bảo (1.000)', desc: 'Sử dụng để nhận 1.000 Nguyên Bảo 💎. Không thể giao dịch.', effect: { addKnb: 1000 }, price: 0, noSell: true, noTrade: true, stack: true, icon: 'nb_l', rarity: 'legendary' },
  { id: 'lucky_chest', name: 'Rương Bí Ẩn', desc: 'Mở ra nhận vật phẩm ngẫu nhiên, có thể ra đồ VIP!', effect: { chest: 1 }, price: 5000, icon: 'chest' },
  { id: 'boss_chest', name: 'Rương Thủ Lĩnh', desc: 'Rương quà sự kiện: chắc chắn có trang bị Hiếm trở lên theo cấp nhân vật', effect: { chest: 2 }, price: 20000, icon: 'chest_gold' },
  // Rương Thủ Lĩnh theo cấp Boss: boss rơi rương đúng bậc của nó, mở ra trang bị đúng bậc đó (rương thấp ra đồ cấp thấp)
  ...TIERS.map((lv, t) => ({ id: 'boss_chest_' + t, name: `Rương Thủ Lĩnh ${TIER_PREFIX[t]}`, desc: `Rương rơi từ Boss cấp ${lv === 1 ? 1 : lv}–${lv === 1 ? 9 : lv + 9}. Mở ra chắc chắn có trang bị bậc ${TIER_PREFIX[t]} (yêu cầu cấp ${lv}) loại Hiếm trở lên, có cơ hội nhỏ ra Truyền Kỳ.`, effect: { chest: 2, tier: t }, price: 10000 * (t + 1), icon: 'chest_gold' })),
  { id: 'tieu_chest_dong', name: 'Rương Tiêu Đồng', desc: 'Rương hàng văng ra khi xe Tiêu Đồng bị cướp. Mở nhận ngân lượng, Huyền Tinh.', effect: { tieuChest: 'dong' }, price: 600, icon: 'chest' },
  { id: 'tieu_chest_bac', name: 'Rương Tiêu Bạc', desc: 'Rương hàng văng ra khi xe Tiêu Bạc bị cướp. Mở nhận nhiều ngân lượng, Huyền Tinh, có thể ra trang bị.', effect: { tieuChest: 'bac' }, price: 2500, icon: 'chest', rarity: 'rare' },
  { id: 'tieu_chest_vang', name: 'Rương Tiêu Vàng', desc: 'Rương hàng quý văng ra khi xe Tiêu Vàng bị cướp. Mở nhận rất nhiều ngân lượng, có thể ra đồ VIP, Nguyên Bảo.', effect: { tieuChest: 'vang' }, price: 6000, icon: 'chest_gold', rarity: 'epic' },
  // Võ Mục Di Thư (cốt truyện): 7 tàn quyển rơi ngẫu nhiên từ Boss phó bản, gom đủ ghép thành bộ binh thư
  ...['Nhất', 'Nhị', 'Tam', 'Tứ', 'Ngũ', 'Lục', 'Thất'].map((n, i) => ({ id: 'vm_tq' + (i + 1), name: `Võ Mục Tàn Quyển · ${n}`, rarity: i === 6 ? 'legendary' : 'epic',
    desc: `Tàn quyển thứ ${i + 1} của binh thư "Võ Mục Di Thư" do Nhạc Vũ Mục để lại. Gom đủ 7 tàn quyển rồi Sử dụng để ghép thành Võ Mục Di Thư. Rơi ngẫu nhiên (không phải lần nào cũng có) khi hạ Boss phó bản${i === 6 ? ' – quyển Thất hiếm nhất' : ''}.`,
    effect: { vmCombine: 1 }, price: 20000 * (i + 1), icon: 'vm_scroll' })),
  { id: 'vm_tamphap', name: 'Võ Mục Tâm Pháp', rarity: 'legendary', desc: 'Bí quyết lĩnh hội binh thư do anh linh Nhạc Vũ Mục truyền lại. Có Tâm Pháp mới nghiền ngẫm được Võ Mục Di Thư – mỗi lần học tiêu hao 1 Tâm Pháp. Chỉ người gây sát thương cao nhất lên boss thế giới Nhạc Vũ Mục Anh Linh mới nhận được.', price: 200000, lv: 50, icon: 'vm_scroll', material: true, effect: { vmTam: 1 } },
  { id: 'vm_dithu', name: 'Võ Mục Di Thư', rarity: 'legendary', desc: 'Binh thư tuyệt thế của Nhạc Vũ Mục. Nghiền ngẫm (Sử dụng) để vĩnh viễn tăng 3% công, thủ và sinh lực. Mỗi lần nghiền ngẫm cần 1 Võ Mục Tâm Pháp (rơi từ Nhạc Vũ Mục Anh Linh). Mỗi nhân vật chỉ học được tối đa 5 lần (sách thừa không bị mất, có thể bán hoặc giao dịch).', effect: { vmStudy: 1 }, price: 500000, lv: 50, icon: 'vm_book' },
  { id: 'rebirth_stone', name: 'Đá Hồi Sinh', desc: 'Viên đá kỳ lạ… nghe nói từng làm một đại cao thủ vấp ngã mà quên sạch võ công. Cần 1 viên để Chết Đi Sống Lại (trùng sinh) từ lần thứ 2 trở đi (lần đầu miễn phí). Rơi cực hiếm từ quái (~1/12.500).', price: 50000, rarity: 'legendary', type: 'material', icon: 'rebirth_stone' },
  { id: 'wheel_ticket', name: 'Vé Vòng Quay', desc: 'Thêm 1 lượt quay Vòng Quay May Mắn', effect: { wheel: 1 }, price: 3000, icon: 'ticket' },
  { id: 'doi_phai', name: 'Chuyển Phái Lệnh', desc: 'Sử dụng để đổi sang môn phái khác (từ cấp 10, mỗi 3 ngày một lần). Giữ nguyên cấp, trang bị, điểm tiềm năng; võ công đã lĩnh ngộ chuyển sang chiêu cùng ô của phái mới (điểm võ học hoàn lại), vũ khí môn phái đổi thành vũ khí phái mới cùng bậc. Giữ nguyên điểm cống hiến và chức vụ môn phái (Hộ Pháp, Trưởng Lão…), Tuyệt Kỹ Giang Hồ và Long Ấn (cả tầng đã luyện); chỉ nhiệm vụ môn phái đang làm dở bị huỷ.', effect: { changeClass: 1 }, price: 0, icon: 'ticket', rarity: 'legendary', noTrade: true },
  { id: 'inv_card', name: 'Thẻ Mở Rộng Hành Trang', desc: 'Sử dụng để mở thêm 8 ô túi đồ (tối đa 96 ô).', effect: { invExpand: 8 }, price: 0, icon: 'bag', rarity: 'epic' },
  { id: 'rename_card', name: 'Thẻ Đổi Tên', desc: 'Sử dụng để đổi tên nhân vật (3-14 ký tự, không trùng tên người khác). Không thể giao dịch. Lần mua đầu tiên miễn phí.', effect: { rename: 1 }, price: 50000, icon: 'ticket', rarity: 'epic', noTrade: true },
  // thú cưng: các vật phẩm pet_<loài> sinh tự động từ server/data/pets.js (cuối file)
  { id: 'pk_pardon', name: 'Lệnh Bài Xoá Tội', desc: 'Sử dụng để trừ 5 điểm sát khí. Hết sát khí thì hết bị truy nã và tắt được chế độ Đồ sát (đồ sát không đi được Xa Phu, không dùng được Hồi Thành Phù, không mua bán với NPC). Chỉ bán bằng Nguyên Bảo ở Kỳ Trân Các – kẻ đồ sát vẫn mua được.', effect: { pardon: 1 }, price: 30000, icon: 'ticket', rarity: 'epic' },
  { id: 'stall_token', name: 'Lệnh Bài Bán Hàng', desc: 'Mở gian hàng ở bất kỳ chỗ trống nào trong Chợ Phiên (đi Xa Phu) trong 6 giờ để treo bán đồ cho người chơi khác (thoát game vẫn bán, thuế chợ 5%). Dùng lệnh bài hoặc bấm nút "🏪 Sạp hàng của tôi" trong chợ.', effect: { stall: 1 }, price: 20000, icon: 'ticket', rarity: 'rare' },
  { id: 'tay_tuy_kinh', name: 'Tẩy Tủy Kinh', desc: 'Sử dụng để tẩy điểm võ học: mọi võ công đã học trở về tầng 1, hoàn lại toàn bộ điểm võ học để cộng lại. Cũng dùng để đổi hệ Nội công / Ngoại công từ cấp 20 (bảng Võ Công).', effect: { resetSkill: 1 }, price: 60000, icon: 'book_wash', rarity: 'epic' },
  { id: 'tay_tiem_nang', name: 'Tẩy Tiềm Năng Đan', desc: 'Sử dụng để tẩy toàn bộ điểm tiềm năng (Sức Mạnh, Thân Pháp, Sinh Khí, Nội Công) mà không tốn ngân lượng, rồi cộng lại theo hệ võ công.', effect: { resetAttr: 1 }, price: 40000, icon: 'book_attr', rarity: 'epic' },
  { id: 'event_token', name: 'Hoa Đăng', desc: 'Vật phẩm sự kiện. Đổi quà tại Lễ Quan. Nhặt về là đồ khoá, không giao dịch được.', price: 0, icon: 'lantern', material: true }
];
CONSUMABLES.forEach(c => { ITEMS[c.id] = Object.assign({ type: 'use', lv: c.lv || 1, rarity: 'common', stack: true }, c); });
for (const id of ['stone', 'stone2', 'insure', 'mount_food', 'mount_stone', 'moi_cau', 'fish_chep', 'fish_tram', 'fish_ro', 'fish_qua', 'fish_chinh', 'fish_tam', 'fish_kimlong', 'fish_junk']) ITEMS[id].type = 'material';
// ---- Chọi gà (server/game/cockfight.js) ----
ITEMS.trung_ga = { id: 'trung_ga', type: 'use', name: 'Trứng Gà Chọi', desc: 'Sử dụng để ấp nở 1 con gà chọi ngẫu nhiên: thường 72% · hiếm 22% · quý 5,5% · huyền thoại 0,5%, sao tư chất 1-5. Bán ở Chủ Trường Gà (Tương Dương).', effect: { egg: 'trung_ga' }, price: 30000, icon: 'egg', rarity: 'rare', stack: true };
ITEMS.trung_ga_quy = { id: 'trung_ga_quy', type: 'use', name: 'Trứng Gà Quý', desc: 'Trứng gà nòi quý: hiếm 45% · quý 30% · huyền thoại 5%, sao tư chất cao hơn. Sử dụng để ấp nở.', effect: { egg: 'trung_ga_quy' }, price: 350000, icon: 'egg_q', rarity: 'epic', stack: true };
ITEMS.thoc = { id: 'thoc', type: 'use', name: 'Thóc', desc: 'Cho gà chọi đang chọn ăn: +40 thể lực, +15 kinh nghiệm. Sử dụng hoặc bấm Cho ăn ở bảng Trường Gà.', effect: { thoc: 1 }, price: 300, icon: 'thoc', stack: true };

// ---- Câu cá (server/data/fish.js): cá, cần câu, mồi, món ăn – ghi đè bản cũ ở danh sách trên ----
{
  const F = require('./fish');
  const fishDesc = f => `${{ c: 'Cá thường', r: 'Cá hiếm', e: 'Cá quý', l: 'Cá huyền thoại' }[f.g]} – sức ${'★'.repeat(f.lv)}.${f.pred ? ' Cá dữ: chỉ ăn mồi thịt / cá mồi sống.' : ''}${f.tier ? ` Chỉ có ở bãi luyện cấp cao.` : ''} Bán cho Đầu Bếp Tửu Lâu ${f.sell.toLocaleString('vi-VN')} lượng / con hoặc dùng nấu ăn.`;
  for (const [id, f] of Object.entries(F.FISH)) ITEMS[id] = { id, type: 'material', name: f.name, desc: fishDesc(f), price: f.sell, icon: f.icon, material: true, rarity: F.GROUP_RARITY[f.g], fish: f.g };
  for (const [id, r] of Object.entries(F.RODS)) ITEMS[id] = { id, type: 'use', name: r.name, desc: `Cần câu sức ${'★'.repeat(r.p)} · độ bền ${r.dur}. Cần càng tốt kéo cá to càng dễ; cá khoẻ hơn sức cần thì rất khó kéo và dễ gãy cần. Gần hết độ bền dễ gãy. Sử dụng: chọn cần này rồi thả câu.`, effect: { fish: 1, rod: id }, price: r.price, icon: id, rarity: ['common', 'common', 'rare', 'epic', 'legendary'][r.p - 1], stack: true };
  for (const [id, b] of Object.entries(F.BAITS)) ITEMS[id] = { id, type: 'use', name: b.name, desc: `${b.desc} Mỗi lần thả câu tốn 1 mồi. Sử dụng: chọn làm mồi đang dùng.`, effect: { bait: id }, price: b.price, icon: id === 'moi_cau' ? 'bait' : id, rarity: b.price >= 3000 ? 'epic' : b.price >= 400 ? 'rare' : 'common', stack: true };
  for (const [id, d] of Object.entries(F.DISHES)) ITEMS[id] = { id, type: 'use', name: d.name, desc: `Ăn: ${[d.buff.exp ? `+${Math.round(d.buff.exp * 100)}% kinh nghiệm` : '', d.buff.atk ? `+${Math.round(d.buff.atk * 100)}% công` : '', d.buff.def ? `+${Math.round(d.buff.def * 100)}% thủ` : '', d.buff.hp ? `+${Math.round(d.buff.hp * 100)}% sinh lực tối đa` : ''].filter(Boolean).join(', ')} trong ${d.min} phút. Ăn thêm cùng món thì cộng dồn thời gian (tối đa 8 giờ); ăn món khác thì thay món cũ.`, effect: { food: id }, price: Math.round(d.gold * 0.8), icon: d.icon, rarity: d.rarity || 'common' };
}
ITEMS.stone2.rarity = 'epic'; ITEMS.insure.rarity = 'rare'; ITEMS.mount_stone.rarity = 'rare';

// Sách võ công môn phái
const { BOOKS } = require('./skillbooks');
const { CLASSES: _CL } = require('./classes');
for (const [id, b] of Object.entries(BOOKS)) {
  ITEMS[id] = { id, type: 'use', name: `Sách: ${b.name}`, desc: `Võ công ${_CL[b.cls].name}. Sử dụng để lĩnh ngộ (yêu cầu cấp ${b.lv}).`,
    effect: { learn: b.skillId }, cls: b.cls, price: b.price, lv: b.lv, rarity: b.idx >= 5 ? 'legendary' : b.idx >= 4 ? 'epic' : b.idx >= 2 ? 'rare' : 'common', icon: 'skillbook', stack: true };
}

// Bí kíp Long Ấn
const { DRAGONS } = require('./dragons');
for (const [el, d] of Object.entries(DRAGONS)) {
  ITEMS[d.book] = { id: d.book, type: 'use', name: `Bí Kíp ${d.name}`, desc: `Lĩnh ngộ Long Ấn: ${d.desc}`, effect: { dragon: el },
    price: 120000, lv: d.lv, rarity: 'epic', icon: 'book_' + el, stack: true };
}

// Bí kíp Tuyệt Kỹ Giang Hồ (chỉ rơi từ Boss)
const { JIANGHU } = require('./jianghu');
for (const [k, j] of Object.entries(JIANGHU)) {
  ITEMS[j.book] = { id: j.book, type: 'use', name: `Bí Kíp ${j.name}`, desc: `Tuyệt Kỹ Giang Hồ (môn phái nào cũng học được, cần cấp ${j.lv}): ${j.desc}`, effect: { jianghu: k },
    price: 300000, lv: j.lv, rarity: 'legendary', icon: j.book, stack: true };
}

// Thú cưỡi (vật phẩm dùng để thuần phục)
const { MOUNTS } = require('./mounts');
for (const m of Object.values(MOUNTS)) {
  ITEMS['mount_' + m.id] = { id: 'mount_' + m.id, type: 'use', name: 'Thú cưỡi: ' + m.name, desc: `Sử dụng để thuần phục ${m.name} (+${Math.round(m.speed * 100)}% tốc độ khi cưỡi).${m.perk ? ` Thuộc tính riêng – ${m.perk.name}: ${m.perk.text.replace('{v}', m.perk.v)} (mạnh dần theo cấp thú).` : ''}`,
    effect: { mount: m.id }, price: m.price, lv: m.lv, rarity: m.rarity, icon: 'saddle', stack: true };
  if (m.noSale) { ITEMS['mount_' + m.id].noSale = true; ITEMS['mount_' + m.id].desc += ' Sắp mở bán.'; }
}
ITEMS.event_token.type = 'material';
// ---------- Lễ Hội Giáng Sinh (server/game/noel.js) ----------
ITEMS.noel_candy = { id: 'noel_candy', type: 'material', name: 'Kẹo Giáng Sinh', desc: 'Vật phẩm sự kiện Lễ Hội Giáng Sinh: quái rơi khi sự kiện diễn ra. Đổi quà ở bảng Sự kiện → 🎄 Giáng Sinh. Nhặt về là đồ khoá.', price: 0, icon: 'nx:candy', rarity: 'rare', stack: true, material: true, noSell: true };
ITEMS.noel_sock = { id: 'noel_sock', type: 'use', name: 'Tất Giáng Sinh', desc: 'Ông Già Noel nhét quà vào tất: mở ra nhận nhiều Kẹo Giáng Sinh, có thể kèm Rương Bí Ẩn, Thiên Tinh Thạch hoặc Hộp Quà Giáng Sinh. Nhận từ Người Tuyết Tinh Nghịch và Quà Noel mỗi ngày.', effect: { noelSock: 1 }, price: 0, icon: 'nx:stocking', rarity: 'rare', stack: true, noSell: true };
ITEMS.noel_box = { id: 'noel_box', type: 'use', name: 'Hộp Quà Giáng Sinh', desc: 'Mở ra nhận quà ngẫu nhiên: Kẹo Giáng Sinh, ngân lượng, Thiên Tinh Thạch, Rương Bí Ẩn, Đá May Mắn, Rương Thủ Lĩnh, hiếm có Trứng Linh Thú.', effect: { noelBox: 1 }, price: 0, icon: 'nx:gift_red', rarity: 'epic', stack: true, noSell: true };

// Ngoại trang (đổi màu bộ áo của phái) – vật phẩm dùng để mở khoá vào tủ đồ
const { OUTFITS } = require('./outfits');
for (const o of Object.values(OUTFITS)) {
  ITEMS['outfit_' + o.id] = { id: 'outfit_' + o.id, type: 'use', name: 'Ngoại trang: ' + o.name, desc: `Sử dụng để mở khoá ngoại trang ${o.name} – ${o.sheet ? `bộ đồ thiết kế riêng (${o.desc}), phái nào mặc cũng được` : 'đổi màu bộ áo của phái'}, khi mặc: ${Object.entries(o.stats || {}).map(([k, v]) => `${{ atk: 'Công', def: 'Phòng thủ', maxHp: 'Sinh lực' }[k]} +${Math.round(v * 100)}%`).join(', ')}. Mặc / cởi ở bảng Nhân vật.`,
    effect: { outfit: o.id }, price: 0, lv: 1, rarity: o.rarity, icon: o.sheet ? 'of:' + o.id : o.id === 'noel' ? 'nx:santa_hat' : 'armor_3', stack: true };
}

// Đá khảm 5 loại × 5 cấp (data/gems.js)
for (const g of require('./gems').gemItems()) ITEMS[g.id] = g;
for (const g of require('./mountgear').v2Items()) ITEMS[g.id] = g;
for (const g of require('./mountgear').v1Items()) ITEMS[g.id] = g;   // Mã Cụ thường: rơi từ Boss, lắp để mở ô   // Mã Cụ V2 (Thần Phẩm): chỉ rơi từ Boss

function equipId(slot, t, rarity) { return `${slot}_${t}_${rarity}`; }

// ---------- Thú cưng (Linh Thú) ----------
{
  const PT = require('./pets');
  for (const P of Object.values(PT.PETS).filter(P => !P.base))
    ITEMS['pet_' + P.id] = { id: 'pet_' + P.id, type: 'use', name: 'Linh Thú: ' + P.name, desc: `${P.desc} Sử dụng để thu nhận vào bảng 🐾 Thú cưng. Kỹ năng: ${P.skill.name} – ${P.skill.text}.${P.vac ? ` Bị động: ${P.vac.name} – ${P.vac.text}.` : ''} Tư chất (chỉ số) ngẫu nhiên 85–110% mỗi con.`, effect: { petAdd: P.id }, price: 0, lv: 1, icon: 'pet:' + P.id, rarity: P.ultra || P.price >= 300 ? 'legendary' : 'epic', stack: true, noSell: true };
  ITEMS.pet_egg = { id: 'pet_egg', type: 'use', name: 'Trứng Linh Thú', desc: `Sử dụng để ấp nở 1 thú cưng ngẫu nhiên (Tiên Mộc Linh, Cơ Quan Khuyển, Huyền Miêu, Hỏa Linh Tử, siêu hiếm ~1% ra Hồng Long Ấu Thú). ${Math.round(PT.RARE_EGG * 100)}% nở ra phẩm chất HIẾM (chỉ số x${PT.RARE_K}). Tư chất ngẫu nhiên 90–125% (cao hơn pet mua). Rơi từ Boss và sự kiện.`, effect: { petEgg: 1 }, price: 0, lv: 1, icon: 'egg', rarity: 'epic', stack: true, noSell: true };
  ITEMS.pet_meat = { id: 'pet_meat', type: 'material', name: 'Thịt Tươi', desc: 'Quái rơi ra. Cho thú cưng ăn ở bảng 🐾 Thú cưng: +60 kinh nghiệm thú cưng mỗi miếng.', price: 20, icon: 'food', rarity: 'common', stack: true, material: true };
  ITEMS.pet_reroll = { id: 'pet_reroll', type: 'material', name: 'Tẩy Linh Phù', desc: 'Dùng ở bảng 🐾 Thú cưng: quay lại ngẫu nhiên tư chất (chỉ số) của 1 thú cưng – pet mua 85–110%, pet nở từ trứng 90–125%. Kết quả mới thay hẳn kết quả cũ.', price: 0, icon: 'scroll', rarity: 'epic', stack: true, material: true, noSell: true };
  ITEMS.drop_charm = { id: 'drop_charm', type: 'use', name: 'Bùa Phúc Lộc', desc: 'Sử dụng: nhân đôi tỉ lệ rơi đồ khi bạn hạ quái thường / tinh anh trong 1 giờ (cộng dồn, tối đa 6 giờ). Không áp dụng cho Boss.', effect: { dropBuff: 3600000 }, price: 0, icon: 'scroll', rarity: 'epic', stack: true, noSell: true };
  ITEMS.pet_food = { id: 'pet_food', type: 'material', name: 'Linh Thú Đan', desc: 'Cho thú cưng ăn ở bảng 🐾 Thú cưng: +300 kinh nghiệm thú cưng mỗi viên.', price: 0, icon: 'food', rarity: 'rare', stack: true, material: true, noSell: true };
  ITEMS.pet_stone = { id: 'pet_stone', type: 'material', name: 'Linh Thú Thạch', desc: 'Nâng sao thú cưng ở bảng 🐾 Thú cưng (tối đa 5 sao, mỗi sao +15% thuộc tính và +10% sát thương). Rơi từ Boss, mua ở Kỳ Trân Các.', price: 0, icon: 'mount_ess', rarity: 'epic', stack: true, material: true, noSell: true };
}
module.exports = { SPECIAL_SETS, BEAST_SETS, DIVINE_SETS, HV_SET, ITEMS, RARITY, SLOTS, TIERS, TIER_MAX, tierOfLv, DROP_SLOTS, EQUIP_SLOTS, SLOT_TYPE, equipId, CLASS_WEAPON, BR_ATTR, brPoints, BR_STAT, BR_OFF_K, brStats };
