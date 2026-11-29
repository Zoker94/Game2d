// stats: % cộng thêm khi đang mặc (công / thủ / sinh lực)
// Ngoại trang: "nhuộm" lại bộ áo của phái (giữ nguyên kiểu áo, nếp vải, bóng đổ – game đổi màu theo bảng dưới).
// Vai màu: robe (áo chính), robe2 (lớp áo phụ / lót), trim (viền), pants (quần), belt (đai). Thiếu vai nào thì giữ màu gốc của phái.
// bán ở Kỳ Trân Các.
const OUTFITS = {
  bach_y:    { name: 'Bạch Y Thư Sinh',  rarity: 'rare', stats: { maxHp: 0.04 },      fx: '#e8f2ff',
               colors: { robe: '#f4f6fa', robe2: '#cdd5e4', trim: '#3a3e52', pants: '#e4e7ee', belt: '#3a3e52', sleevecol: '#cdd5e4', cape: '#3a3e52' } },
  hac_long:  { name: 'Hắc Long Bào',     rarity: 'epic', stats: { atk: 0.05, def: 0.03 },      fx: '#ffd040',
               colors: { robe: '#24242e', robe2: '#3c3020', trim: '#e2b23e', pants: '#1a1a22', belt: '#e2b23e', sleevecol: '#3c3020', cape: '#e2b23e' } },
  hong_lien: { name: 'Hồng Liên Tiên Y', rarity: 'epic', stats: { maxHp: 0.06, def: 0.03 },      fx: '#ff8cc6',
               colors: { robe: '#ff7eb2', robe2: '#ffd2e6', trim: '#ffffff', pants: '#f8bcd4', belt: '#c2306e', sleevecol: '#ffd2e6', cape: '#c2306e' } },
  bang_tam:  { name: 'Băng Tâm Ngọc Y',  rarity: 'legendary', stats: { def: 0.07, maxHp: 0.06 }, fx: '#9ef0ff',
               colors: { robe: '#a6e6ff', robe2: '#e8faff', trim: '#2a78b0', pants: '#cfeeff', belt: '#2a78b0', sleevecol: '#e8faff', cape: '#2a78b0' } },
  xich_hoa:  { name: 'Xích Hỏa Chiến Bào', rarity: 'legendary', stats: { atk: 0.07, maxHp: 0.05 }, fx: '#ff7a2a',
               colors: { robe: '#cf2414', robe2: '#ff9422', trim: '#2c1a10', pants: '#3a1a12', belt: '#ffd040', sleevecol: '#ff9422', cape: '#2c1a10' } },
  noel:      { name: 'Áo Giáng Sinh', rarity: 'legendary', stats: { maxHp: 0.06, atk: 0.04 }, event: 'noel', fx: '#ffffff',
               colors: { robe: '#d01c24', robe2: '#ffffff', trim: '#ffffff', pants: '#b01418', belt: '#2a1a10', sleevecol: '#ffffff', cape: '#ffffff' } },
  // ---- ngoại trang thiết kế riêng (sheet: true): bộ đồ vẽ sẵn cho mọi phái – thay cả áo, kiểu tóc / mũ, phụ kiện (tools/outfit_sheets.py) ----
  am_da:        { name: 'Ám Dạ Sát Thủ',        rarity: 'epic',      sheet: true, stats: { atk: 0.06, maxHp: 0.03 }, fx: '#ff3040', desc: 'nón lá đen, khăn che mặt, khăn quàng đỏ, đai dao chéo ngực', colors: { robe: '#16141c', trim: '#c81e2e' } },
  kim_giap:     { name: 'Kim Giáp Tướng Quân',  rarity: 'legendary', sheet: true, stats: { def: 0.07, maxHp: 0.06 }, fx: '#ffd040', desc: 'giáp vàng toàn thân, giáp vai lớn, băng trán vàng, áo bào đỏ', colors: { robe: '#e0a830', trim: '#8a1414' } },
  ma_ton:       { name: 'Ma Tôn Huyết Ảnh',     rarity: 'legendary', sheet: true, stats: { atk: 0.07, maxHp: 0.05 }, fx: '#ff2a3a', desc: 'sừng ma, tóc bạc, áo đen huyết sắc, khăn choàng đỏ máu', colors: { robe: '#120a10', trim: '#ff2a3a' } },
  trang_nguyen: { name: 'Trạng Nguyên Hồng Bào', rarity: 'epic',     sheet: true, stats: { maxHp: 0.06, def: 0.03 }, fx: '#ffd040', desc: 'mũ quan, áo đỏ tay vàng, đai vàng, hoa văn mây', colors: { robe: '#c41a26', trim: '#ffd040' } },
  vu_co:        { name: 'Tây Vực Vũ Cơ',        rarity: 'epic',      sheet: true, stats: { atk: 0.04, def: 0.04 }, fx: '#18c0c0', desc: 'khăn quấn đầu, mạng che mặt, trang sức vàng, áo xanh ngọc', colors: { robe: '#18a0a0', trim: '#ffd040' } },
  han_bang:     { name: 'Hàn Băng Tiên Tử',     rarity: 'legendary', sheet: true, stats: { def: 0.06, maxHp: 0.07 }, fx: '#9ef0ff', desc: 'tóc bạc búi đôi, áo trắng tay rộng, khăn choàng, dải lụa xanh băng', colors: { robe: '#e8faff', trim: '#2a78b0' } }
};
for (const id in OUTFITS) OUTFITS[id].id = id;
module.exports = { OUTFITS };
