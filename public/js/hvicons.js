// Icon vẽ riêng cho đồ Huyền Vũ (icon 'hv:<loại>' trong server/data/items.js): vũ khí theo kiểu (w_sword, w_staff…),
// 'amulet' (Hộ Tâm Liên), 'ring' (Quy Giáp Giới – nhẫn trái), 'ring_r' (Thiên Cơ – nhẫn phải Hoàn Mỹ).
// Vẽ kiểu pixel trên lưới 48x48 rồi phóng 2 lần (96x96) cho sắc nét. Chủ đề: mai rùa lục giác ngọc bích + vàng, ánh hào quang.
(function () {
  const cache = {};
  const JADE = ['#0a3a30', '#0e5a4a', '#1f8a70', '#3ad0a8', '#9ff5dc'], GOLD = ['#7a4a10', '#b8860b', '#e8c050', '#fff0a0'];
  const RAIN = ['#ff5a5a', '#ffb03a', '#fff26a', '#5aff8a', '#5ad8ff', '#8a7aff', '#ff6ae0'];
  function hex(g, x, y, r, fill, stroke, lw) {
    g.beginPath();
    for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + i * Math.PI / 3; g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * r, y + Math.sin(a) * r); }
    g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw || 1; g.stroke(); }
  }
  // mai rùa: lục giác lớn chia 7 ô, viền vàng
  function shell(g, x, y, r) {
    hex(g, x, y, r + 1.5, GOLD[1]);
    hex(g, x, y, r, JADE[1]);
    hex(g, x, y, r * 0.42, JADE[3], JADE[0], 1);
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; hex(g, x + Math.cos(a) * r * 0.66, y + Math.sin(a) * r * 0.66, r * 0.3, i % 2 ? JADE[2] : JADE[3], JADE[0], 0.8); }
    g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(Math.round(x - r * 0.5), Math.round(y - r * 0.55), 2, 2);
  }
  function blade(g, x0, y0, x1, y1, w, cols) {   // lưỡi thẳng: dải song song + mép sáng
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
    const pt = (t, o) => [x0 + dx * t + nx * o, y0 + dy * t + ny * o];
    g.beginPath(); g.moveTo(...pt(0, -w)); g.lineTo(...pt(0.88, -w)); g.lineTo(...pt(1, 0)); g.lineTo(...pt(0.88, w)); g.lineTo(...pt(0, w)); g.closePath();
    const gr = g.createLinearGradient(...pt(0, -w), ...pt(0, w)); gr.addColorStop(0, cols[0]); gr.addColorStop(0.5, cols[1]); gr.addColorStop(1, cols[2]);
    g.fillStyle = gr; g.fill(); g.strokeStyle = JADE[0]; g.lineWidth = 1; g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.moveTo(...pt(0.05, -w * 0.4)); g.lineTo(...pt(0.85, -w * 0.4)); g.stroke();
  }
  const STEEL = ['#bff8ea', '#5adcb8', '#1f8a70'];
  function weapon(g, t) {
    switch (t) {
      case 'w_staff':
        g.strokeStyle = GOLD[0]; g.lineWidth = 4; g.beginPath(); g.moveTo(8, 42); g.lineTo(34, 14); g.stroke();
        g.strokeStyle = GOLD[2]; g.lineWidth = 2; g.beginPath(); g.moveTo(8, 42); g.lineTo(34, 14); g.stroke();
        for (let i = 0; i < 4; i++) { g.fillStyle = JADE[3]; g.fillRect(12 + i * 6, 36 - i * 6.5, 3, 3); }
        shell(g, 36, 12, 9); break;
      case 'w_mace':
        g.strokeStyle = '#5a3418'; g.lineWidth = 4; g.beginPath(); g.moveTo(8, 42); g.lineTo(28, 20); g.stroke();
        g.fillStyle = GOLD[2]; g.fillRect(6, 40, 6, 4);
        for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; g.fillStyle = GOLD[2]; g.beginPath(); g.moveTo(32 + Math.cos(a) * 11, 16 + Math.sin(a) * 11); g.lineTo(32 + Math.cos(a + 0.35) * 18, 16 + Math.sin(a + 0.35) * 18); g.lineTo(32 + Math.cos(a + 0.7) * 11, 16 + Math.sin(a + 0.7) * 11); g.fill(); }
        shell(g, 32, 16, 11); break;
      case 'w_dart':
        for (let i = 0; i < 4; i++) { g.save(); g.translate(24, 24); g.rotate(i * Math.PI / 2 + 0.3); blade(g, 0, 0, 0, -20, 4, STEEL); g.restore(); }
        shell(g, 24, 24, 7); break;
      case 'w_saber':
        g.beginPath(); g.moveTo(12, 34); g.quadraticCurveTo(26, 30, 40, 6); g.quadraticCurveTo(34, 26, 15, 39); g.closePath();
        { const gr = g.createLinearGradient(12, 34, 40, 6); gr.addColorStop(0, STEEL[2]); gr.addColorStop(0.5, STEEL[1]); gr.addColorStop(1, STEEL[0]); g.fillStyle = gr; } g.fill();
        g.strokeStyle = JADE[0]; g.lineWidth = 1; g.stroke();
        g.strokeStyle = '#fff'; g.beginPath(); g.moveTo(14, 33); g.quadraticCurveTo(27, 28, 39, 8); g.stroke();
        g.strokeStyle = '#3a1a0a'; g.lineWidth = 4; g.beginPath(); g.moveTo(5, 44); g.lineTo(12, 37); g.stroke();
        shell(g, 13, 36, 5); break;
      case 'w_dual':
        blade(g, 10, 40, 30, 6, 3, STEEL); blade(g, 38, 40, 18, 6, 3, STEEL);
        g.strokeStyle = '#3a1a0a'; g.lineWidth = 3; g.beginPath(); g.moveTo(6, 45); g.lineTo(11, 39); g.moveTo(42, 45); g.lineTo(37, 39); g.stroke();
        shell(g, 12, 38, 4); shell(g, 36, 38, 4); break;
      case 'w_glove':
        g.fillStyle = JADE[1]; g.beginPath(); g.moveTo(12, 44); g.lineTo(12, 18); g.lineTo(36, 18); g.lineTo(38, 44); g.closePath(); g.fill();
        for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? JADE[2] : JADE[3]; g.fillRect(12 + i * 6.3, 8 + (i === 0 || i === 3 ? 4 : 0), 5, 12 - (i === 0 || i === 3 ? 4 : 0)); g.fillStyle = GOLD[2]; g.fillRect(12 + i * 6.3, 8 + (i === 0 || i === 3 ? 4 : 0), 5, 2); }
        g.fillStyle = GOLD[1]; g.fillRect(11, 38, 28, 5); shell(g, 25, 28, 8); break;
      case 'w_talisman':
        g.save(); g.translate(24, 24); g.rotate(-0.25);
        g.fillStyle = '#e8fff6'; g.fillRect(-11, -20, 22, 40); g.fillStyle = JADE[2]; g.fillRect(-11, -20, 22, 3); g.fillRect(-11, 17, 22, 3);
        g.strokeStyle = '#d0302a'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, -14); g.lineTo(0, 12); g.moveTo(-6, -8); g.lineTo(6, -8); g.moveTo(-6, 6); g.lineTo(6, 6); g.stroke();
        shell(g, 0, -1, 5); g.restore(); break;
      default:   // w_sword
        blade(g, 12, 36, 42, 6, 3.5, STEEL);
        g.strokeStyle = '#3a1a0a'; g.lineWidth = 4; g.beginPath(); g.moveTo(5, 43); g.lineTo(12, 36); g.stroke();
        g.fillStyle = GOLD[2]; g.fillRect(3, 42, 4, 4);
        g.strokeStyle = GOLD[2]; g.lineWidth = 3; g.beginPath(); g.moveTo(6, 30); g.lineTo(18, 42); g.stroke();
        shell(g, 13, 36, 5);
    }
  }
  // Áo / Quần Huyền Vũ: thân vải ngọc bích, hoạ tiết lục giác mai rùa, mai rùa ở giữa
  function hexMotif(g, x, y, w, h) { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); for (let r = 0; r < h / 4 + 1; r++) for (let c = 0; c < w / 5 + 1; c++) hex(g, x + c * 5 + (r % 2) * 2.5, y + r * 4.3, 2.4, null, JADE[3], 0.7); g.restore(); }

  // Áo (giáp) và Quần: hoạ tiết theo bộ – vảy rồng / lông vũ, ngọc ở giữa, viền vàng. pal: bảng màu 5 sắc, deco(g,x,y,r): vẽ ngọc / mai rùa
  function garment(g, kind, pal, deco, motif) {
    const [d0, d1, d2, d3, d4] = pal;
    g.lineJoin = 'round';
    if (kind === 'armor') {
      // thân áo
      g.fillStyle = d1; g.strokeStyle = d0; g.lineWidth = 1.2;
      g.beginPath(); g.moveTo(14, 9); g.lineTo(34, 9); g.lineTo(37, 22); g.lineTo(35, 42); g.lineTo(13, 42); g.lineTo(11, 22); g.closePath(); g.fill(); g.stroke();
      { const gr = g.createLinearGradient(12, 0, 36, 0); gr.addColorStop(0, d1); gr.addColorStop(0.5, d2); gr.addColorStop(1, d1); g.fillStyle = gr; g.beginPath(); g.moveTo(16, 11); g.lineTo(32, 11); g.lineTo(34, 22); g.lineTo(33, 40); g.lineTo(15, 40); g.lineTo(14, 22); g.closePath(); g.fill(); }
      motif(g, 15, 15, 18, 22);
      // vai giáp
      for (const sx of [1, -1]) { const x = sx > 0 ? 9 : 39; g.fillStyle = d2; g.strokeStyle = d0; g.beginPath(); g.ellipse(x, 14, 7, 5, sx * 0.4, 0, Math.PI * 2); g.fill(); g.stroke(); g.fillStyle = GOLD[2]; g.beginPath(); g.ellipse(x, 13, 4, 2, sx * 0.4, 0, Math.PI * 2); g.fill(); }
      // cổ áo chữ V + viền vàng
      g.strokeStyle = GOLD[2]; g.lineWidth = 1.6; g.beginPath(); g.moveTo(18, 9); g.lineTo(24, 18); g.lineTo(30, 9); g.stroke();
      g.fillStyle = GOLD[1]; g.fillRect(14, 30, 20, 3); g.fillStyle = GOLD[3]; g.fillRect(14, 30, 20, 1);
      deco(g, 24, 24, 4.5);
      g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1; g.beginPath(); g.moveTo(16, 13); g.lineTo(15, 28); g.stroke();
    } else {   // pants
      g.fillStyle = d1; g.strokeStyle = d0; g.lineWidth = 1.2;
      g.beginPath(); g.moveTo(12, 10); g.lineTo(36, 10); g.lineTo(38, 44); g.lineTo(27, 44); g.lineTo(24, 22); g.lineTo(21, 44); g.lineTo(10, 44); g.closePath(); g.fill(); g.stroke();
      { const gr = g.createLinearGradient(10, 0, 38, 0); gr.addColorStop(0, d1); gr.addColorStop(0.25, d2); gr.addColorStop(0.5, d1); gr.addColorStop(0.75, d2); gr.addColorStop(1, d1); g.fillStyle = gr; g.beginPath(); g.moveTo(13, 13); g.lineTo(35, 13); g.lineTo(36.5, 42); g.lineTo(28.5, 42); g.lineTo(24, 20); g.lineTo(19.5, 42); g.lineTo(11.5, 42); g.closePath(); g.fill(); }
      motif(g, 12, 20, 10, 20); motif(g, 27, 20, 10, 20);
      // thắt lưng vàng + ngọc
      g.fillStyle = GOLD[1]; g.fillRect(11, 8, 26, 6); g.fillStyle = GOLD[3]; g.fillRect(11, 8, 26, 1.5);
      deco(g, 24, 11, 3.2);
      // ống quần bó viền
      g.fillStyle = GOLD[2]; g.fillRect(10, 41, 11, 3); g.fillRect(27, 41, 11, 3);
      g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1; g.beginPath(); g.moveTo(14, 16); g.lineTo(13, 38); g.stroke();
    }
  }
  function draw(kind) {
    const c = document.createElement('canvas'); c.width = c.height = 48; const g = c.getContext('2d');
    const perfect = kind === 'ring_r';
    // hào quang nền
    const gr = g.createRadialGradient(24, 24, 2, 24, 24, 26);
    gr.addColorStop(0, perfect ? 'rgba(255,255,255,.55)' : 'rgba(58,208,168,.45)'); gr.addColorStop(0.6, perfect ? 'rgba(200,150,255,.25)' : 'rgba(255,60,40,.15)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 48, 48);
    if (kind === 'amulet') {
      g.strokeStyle = GOLD[1]; g.lineWidth = 2; g.setLineDash([2, 1.5]); g.beginPath(); g.moveTo(9, 3); g.quadraticCurveTo(10, 22, 24, 22); g.quadraticCurveTo(38, 22, 39, 3); g.stroke(); g.setLineDash([]);
      g.fillStyle = GOLD[2]; g.fillRect(22, 20, 4, 4);
      shell(g, 24, 33, 12);
      g.fillStyle = '#ff4a3a'; g.beginPath(); g.arc(24, 33, 2.6, 0, Math.PI * 2); g.fill(); g.fillStyle = '#fff'; g.fillRect(23, 31.5, 1, 1);
    } else if (kind === 'ring' || perfect) {
      // vòng nhẫn
      g.lineWidth = 5;
      if (perfect) { const rg = g.createLinearGradient(8, 0, 40, 0); RAIN.forEach((x, i) => rg.addColorStop(i / (RAIN.length - 1), x)); g.strokeStyle = rg; }
      else { const rg = g.createLinearGradient(0, 24, 0, 44); rg.addColorStop(0, GOLD[3]); rg.addColorStop(0.5, GOLD[2]); rg.addColorStop(1, GOLD[0]); g.strokeStyle = rg; }
      g.beginPath(); g.ellipse(24, 32, 14, 10, 0, 0, Math.PI * 2); g.stroke();
      g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 1; g.beginPath(); g.ellipse(24, 32, 11.5, 7.5, 0, 0, Math.PI * 2); g.stroke();
      g.strokeStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.ellipse(24, 32, 16, 12, 0, Math.PI * 1.1, Math.PI * 1.5); g.stroke();
      if (perfect) {   // kim cương cầu vồng + lấp lánh
        g.fillStyle = '#fff'; g.beginPath(); g.moveTo(24, 6); g.lineTo(34, 14); g.lineTo(24, 26); g.lineTo(14, 14); g.closePath(); g.fill();
        const facets = [[24, 6, 34, 14, 24, 14], [24, 6, 14, 14, 24, 14], [14, 14, 24, 26, 24, 14], [34, 14, 24, 26, 24, 14]];
        facets.forEach((f, i) => { g.fillStyle = RAIN[(i * 2) % RAIN.length] + 'aa'; g.beginPath(); g.moveTo(f[0], f[1]); g.lineTo(f[2], f[3]); g.lineTo(f[4], f[5]); g.closePath(); g.fill(); });
        g.strokeStyle = '#fff'; g.lineWidth = 1; g.beginPath(); g.moveTo(24, 6); g.lineTo(34, 14); g.lineTo(24, 26); g.lineTo(14, 14); g.closePath(); g.stroke();
        g.fillStyle = '#fff';
        for (const [x, y, s] of [[8, 8, 3], [40, 22, 2], [6, 30, 2], [40, 6, 2]]) { g.fillRect(x - s, y, s * 2 + 1, 1); g.fillRect(x, y - s, 1, s * 2 + 1); }
        g.fillStyle = GOLD[2]; g.fillRect(19, 24, 3, 3); g.fillRect(26, 24, 3, 3);
      } else {
        g.fillStyle = GOLD[1]; g.fillRect(18, 20, 12, 4);
        shell(g, 24, 15, 9);
      }
    } else if (kind === 'armor' || kind === 'pants') garment(g, kind, JADE, (g, x, y, r) => shell(g, x, y, r * 1.5), hexMotif);
    else weapon(g, kind);
    // phóng to giữ nét pixel
    const o = document.createElement('canvas'); o.width = o.height = 96; const og = o.getContext('2d');
    og.imageSmoothingEnabled = false; og.drawImage(c, 0, 0, 96, 96);
    return o;
  }
  function hvIcon(kind) { return cache[kind] || (cache[kind] = draw(kind)); }
  const prev = window.Sprites && Sprites.itemIcon;
  if (prev) Sprites.itemIcon = function (icon, rarity, rcolor, tier) {
    if (typeof icon === 'string' && icon.startsWith('hv:')) return hvIcon(icon.slice(3));
    return prev.apply(this, arguments);
  };
  window.HvIcons = { icon: hvIcon };
})();
