// Icon vẽ riêng cho đồ Thanh Long (icon 'tl:<loại>' trong server/data/items.js): vũ khí theo kiểu (w_sword, w_staff…),
// 'amulet' (Long Châu Liên), 'ring' (Long Trảo Giới – nhẫn trái).
// Vẽ trên lưới 48x48 rồi phóng 2 lần (96x96). Chủ đề: rồng xanh phương Đông – vảy lam ngọc, long châu phát sáng, viền vàng, tia sét.
(function () {
  const cache = {};
  const AZ = ['#06163a', '#0c2f72', '#1a5cc8', '#3a9bff', '#a8e4ff'], GOLD = ['#7a4a10', '#b8860b', '#e8c050', '#fff0a0'];
  // long châu: ngọc tròn phát sáng, có xoáy mây bên trong
  function pearl(g, x, y, r) {
    const gl = g.createRadialGradient(x, y, 0, x, y, r * 2.2);
    gl.addColorStop(0, 'rgba(160,230,255,.75)'); gl.addColorStop(1, 'rgba(60,150,255,0)');
    g.fillStyle = gl; g.beginPath(); g.arc(x, y, r * 2.2, 0, Math.PI * 2); g.fill();
    const gr = g.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r);
    gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.35, AZ[4]); gr.addColorStop(0.8, AZ[3]); gr.addColorStop(1, AZ[2]);
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 0.8; g.beginPath(); g.arc(x, y, r * 0.55, Math.PI * 0.2, Math.PI * 1.3); g.stroke();
    g.strokeStyle = AZ[1]; g.lineWidth = 0.8; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.stroke();
  }
  // móng rồng vàng giữ long châu (3 vuốt)
  function claws(g, x, y, r) {
    g.fillStyle = GOLD[2]; g.strokeStyle = GOLD[0]; g.lineWidth = 0.8;
    for (const a of [Math.PI * 0.6, Math.PI * 0.5 + Math.PI, Math.PI * 1.9]) {
      g.beginPath();
      g.moveTo(x + Math.cos(a - 0.35) * (r + 3), y + Math.sin(a - 0.35) * (r + 3));
      g.quadraticCurveTo(x + Math.cos(a) * (r + 5), y + Math.sin(a) * (r + 5), x + Math.cos(a + 0.5) * (r - 1), y + Math.sin(a + 0.5) * (r - 1));
      g.lineTo(x + Math.cos(a + 0.2) * (r + 1), y + Math.sin(a + 0.2) * (r + 1));
      g.closePath(); g.fill(); g.stroke();
    }
  }
  // thân rồng uốn lượn dọc một đường cong, có vảy và vây lưng
  function dragon(g, pts, w) {
    g.lineCap = 'round'; g.lineJoin = 'round';
    const path = () => { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length - 1; i++) { const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2; g.quadraticCurveTo(pts[i][0], pts[i][1], mx, my); } const l = pts[pts.length - 1]; g.lineTo(l[0], l[1]); };
    g.strokeStyle = AZ[0]; g.lineWidth = w + 2; path(); g.stroke();
    g.strokeStyle = AZ[2]; g.lineWidth = w; path(); g.stroke();
    g.strokeStyle = AZ[3]; g.lineWidth = w * 0.45; path(); g.stroke();
    g.setLineDash([1, 2]); g.strokeStyle = AZ[4]; g.lineWidth = 1; path(); g.stroke(); g.setLineDash([]);
    // đầu rồng ở điểm cuối: sừng vàng + mắt đỏ
    const [hx, hy] = pts[pts.length - 1], [px, py] = pts[pts.length - 2], a = Math.atan2(hy - py, hx - px);
    g.save(); g.translate(hx, hy); g.rotate(a);
    g.fillStyle = AZ[2]; g.strokeStyle = AZ[0]; g.lineWidth = 1;
    g.beginPath(); g.moveTo(-3, -w * 0.9); g.lineTo(5, -w * 0.5); g.lineTo(6, w * 0.3); g.lineTo(-3, w * 0.9); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = GOLD[2]; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-2, -w * 0.8); g.lineTo(-7, -w * 1.8); g.moveTo(0, -w * 0.7); g.lineTo(-3, -w * 1.9); g.stroke();
    g.fillStyle = '#ff3a2a'; g.fillRect(1, -w * 0.35, 2, 1.5);
    g.strokeStyle = AZ[4]; g.lineWidth = 0.8; g.beginPath(); g.moveTo(5, w * 0.1); g.quadraticCurveTo(10, w * 0.6, 12, -w * 0.2); g.stroke();   // râu rồng
    g.restore();
  }
  function blade(g, x0, y0, x1, y1, w) {   // lưỡi thẳng lam ngọc, gân vàng giữa
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
    const pt = (t, o) => [x0 + dx * t + nx * o, y0 + dy * t + ny * o];
    g.beginPath(); g.moveTo(...pt(0, -w)); g.lineTo(...pt(0.86, -w)); g.lineTo(...pt(1, 0)); g.lineTo(...pt(0.86, w)); g.lineTo(...pt(0, w)); g.closePath();
    const gr = g.createLinearGradient(...pt(0, -w), ...pt(0, w)); gr.addColorStop(0, AZ[4]); gr.addColorStop(0.5, AZ[3]); gr.addColorStop(1, AZ[1]);
    g.fillStyle = gr; g.fill(); g.strokeStyle = AZ[0]; g.lineWidth = 1; g.stroke();
    g.strokeStyle = GOLD[2]; g.lineWidth = 0.8; g.beginPath(); g.moveTo(...pt(0.04, 0)); g.lineTo(...pt(0.8, 0)); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.moveTo(...pt(0.05, -w * 0.55)); g.lineTo(...pt(0.84, -w * 0.55)); g.stroke();
  }
  function guard(g, x, y, a) {   // chắn tay hình đầu rồng vàng
    g.save(); g.translate(x, y); g.rotate(a);
    g.fillStyle = GOLD[2]; g.strokeStyle = GOLD[0]; g.lineWidth = 1;
    g.beginPath(); g.moveTo(-8, -2); g.quadraticCurveTo(0, -6, 8, -2); g.lineTo(6, 3); g.quadraticCurveTo(0, 0, -6, 3); g.closePath(); g.fill(); g.stroke();
    g.restore();
  }
  function bolt(g, x, y, s) {   // tia sét nhỏ
    g.strokeStyle = '#e8f6ff'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + s * 0.5, y + s * 0.5); g.lineTo(x + s * 0.1, y + s * 0.55); g.lineTo(x + s * 0.6, y + s); g.stroke();
  }
  function weapon(g, t) {
    switch (t) {
      case 'w_staff':
        dragon(g, [[8, 44], [14, 34], [10, 28], [20, 24], [16, 16], [26, 14]], 3);
        g.strokeStyle = GOLD[0]; g.lineWidth = 3; g.beginPath(); g.moveTo(6, 46); g.lineTo(34, 16); g.stroke();
        g.strokeStyle = GOLD[2]; g.lineWidth = 1.5; g.beginPath(); g.moveTo(6, 46); g.lineTo(34, 16); g.stroke();
        claws(g, 37, 11, 6); pearl(g, 37, 11, 6); bolt(g, 40, 22, 7); break;
      case 'w_mace':
        g.strokeStyle = '#3a2410'; g.lineWidth = 4; g.beginPath(); g.moveTo(7, 43); g.lineTo(27, 21); g.stroke();
        g.fillStyle = GOLD[2]; g.fillRect(5, 41, 6, 4); g.fillRect(22, 23, 6, 3);
        for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g.fillStyle = i % 2 ? GOLD[2] : AZ[3]; g.beginPath(); g.moveTo(32 + Math.cos(a - 0.3) * 10, 16 + Math.sin(a - 0.3) * 10); g.lineTo(32 + Math.cos(a) * 17, 16 + Math.sin(a) * 17); g.lineTo(32 + Math.cos(a + 0.3) * 10, 16 + Math.sin(a + 0.3) * 10); g.fill(); }
        g.fillStyle = AZ[1]; g.beginPath(); g.arc(32, 16, 10, 0, Math.PI * 2); g.fill();
        pearl(g, 32, 16, 7); break;
      case 'w_dart':
        for (let i = 0; i < 4; i++) { g.save(); g.translate(24, 24); g.rotate(i * Math.PI / 2 + 0.3); blade(g, 0, 0, 0, -21, 4); g.restore(); }
        claws(g, 24, 24, 6); pearl(g, 24, 24, 6); bolt(g, 36, 34, 8); break;
      case 'w_saber':
        g.beginPath(); g.moveTo(12, 34); g.quadraticCurveTo(26, 30, 41, 5); g.quadraticCurveTo(35, 26, 15, 39); g.closePath();
        { const gr = g.createLinearGradient(12, 34, 41, 5); gr.addColorStop(0, AZ[1]); gr.addColorStop(0.5, AZ[3]); gr.addColorStop(1, AZ[4]); g.fillStyle = gr; } g.fill();
        g.strokeStyle = AZ[0]; g.lineWidth = 1; g.stroke();
        g.strokeStyle = GOLD[2]; g.lineWidth = 0.8; g.beginPath(); g.moveTo(17, 34); g.quadraticCurveTo(28, 27, 37, 12); g.stroke();
        g.strokeStyle = '#fff'; g.lineWidth = 1; g.beginPath(); g.moveTo(14, 33); g.quadraticCurveTo(27, 28, 40, 7); g.stroke();
        g.strokeStyle = '#2a1608'; g.lineWidth = 4; g.beginPath(); g.moveTo(4, 45); g.lineTo(12, 37); g.stroke();
        guard(g, 13, 37, -0.8); pearl(g, 4, 45, 2.5); bolt(g, 30, 34, 8); break;
      case 'w_dual':
        blade(g, 10, 40, 30, 5, 3); blade(g, 38, 40, 18, 5, 3);
        g.strokeStyle = '#2a1608'; g.lineWidth = 3; g.beginPath(); g.moveTo(5, 46); g.lineTo(11, 39); g.moveTo(43, 46); g.lineTo(37, 39); g.stroke();
        guard(g, 11, 39, -0.5); guard(g, 37, 39, 0.5);
        pearl(g, 24, 22, 4); break;
      case 'w_glove':
        g.fillStyle = AZ[1]; g.beginPath(); g.moveTo(12, 44); g.lineTo(12, 18); g.lineTo(36, 18); g.lineTo(38, 44); g.closePath(); g.fill();
        for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { g.strokeStyle = AZ[3]; g.lineWidth = 0.8; g.beginPath(); g.arc(15 + c * 6 + (r % 2) * 3, 24 + r * 5, 3, 0, Math.PI); g.stroke(); }   // vảy rồng
        for (let i = 0; i < 4; i++) { const sh = i === 0 || i === 3 ? 4 : 0; g.fillStyle = AZ[2]; g.fillRect(12 + i * 6.3, 8 + sh, 5, 12 - sh); g.fillStyle = GOLD[2]; g.beginPath(); g.moveTo(12 + i * 6.3, 8 + sh); g.lineTo(14.5 + i * 6.3, 3 + sh); g.lineTo(17 + i * 6.3, 8 + sh); g.fill(); }   // móng vuốt vàng
        g.fillStyle = GOLD[1]; g.fillRect(11, 39, 28, 5); pearl(g, 25, 30, 5); break;
      case 'w_talisman':
        g.save(); g.translate(24, 24); g.rotate(-0.25);
        g.fillStyle = '#eaf4ff'; g.fillRect(-11, -20, 22, 40); g.fillStyle = AZ[2]; g.fillRect(-11, -20, 22, 3); g.fillRect(-11, 17, 22, 3);
        g.strokeStyle = '#d0302a'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-6, -13); g.lineTo(6, -13); g.moveTo(0, -13); g.lineTo(0, 12); g.moveTo(-6, 12); g.lineTo(6, 12); g.stroke();
        g.restore();
        dragon(g, [[10, 40], [18, 36], [14, 28], [26, 26], [22, 16], [34, 12]], 2.5);
        pearl(g, 39, 8, 3.5); bolt(g, 36, 30, 9); break;
      default:   // w_sword
        dragon(g, [[6, 26], [12, 32], [18, 22], [26, 26], [30, 14], [38, 12]], 2.2);
        blade(g, 12, 36, 43, 5, 3.5);
        g.strokeStyle = '#2a1608'; g.lineWidth = 4; g.beginPath(); g.moveTo(4, 44); g.lineTo(12, 36); g.stroke();
        guard(g, 12, 36, -0.8); pearl(g, 4, 44, 2.6);
    }
  }
  function draw(kind) {
    const c = document.createElement('canvas'); c.width = c.height = 48; const g = c.getContext('2d');
    // hào quang lam + chút vàng
    const gr = g.createRadialGradient(24, 24, 2, 24, 24, 26);
    gr.addColorStop(0, 'rgba(70,160,255,.5)'); gr.addColorStop(0.6, 'rgba(255,200,80,.14)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 48, 48);
    if (kind === 'amulet') {   // Long Châu Liên: dây vàng, rồng cuộn quanh long châu
      g.strokeStyle = GOLD[1]; g.lineWidth = 2; g.setLineDash([2, 1.5]); g.beginPath(); g.moveTo(9, 2); g.quadraticCurveTo(10, 20, 24, 20); g.quadraticCurveTo(38, 20, 39, 2); g.stroke(); g.setLineDash([]);
      g.fillStyle = GOLD[2]; g.fillRect(22, 18, 4, 4);
      dragon(g, [[14, 30], [16, 42], [30, 44], [36, 32], [30, 24], [20, 25]], 3);
      pearl(g, 25, 33, 6.5); bolt(g, 5, 30, 8);
    } else if (kind === 'ring') {   // Long Trảo Giới: vòng vàng chạm vảy, vuốt rồng giữ long châu
      g.lineWidth = 5;
      { const rg = g.createLinearGradient(0, 24, 0, 44); rg.addColorStop(0, GOLD[3]); rg.addColorStop(0.5, GOLD[2]); rg.addColorStop(1, GOLD[0]); g.strokeStyle = rg; }
      g.beginPath(); g.ellipse(24, 33, 14, 10, 0, 0, Math.PI * 2); g.stroke();
      g.strokeStyle = AZ[2]; g.lineWidth = 1; g.setLineDash([2, 2]); g.beginPath(); g.ellipse(24, 33, 14, 10, 0, 0, Math.PI * 2); g.stroke(); g.setLineDash([]);
      g.strokeStyle = 'rgba(0,0,0,.45)'; g.beginPath(); g.ellipse(24, 33, 11.5, 7.5, 0, 0, Math.PI * 2); g.stroke();
      g.strokeStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.ellipse(24, 33, 16, 12, 0, Math.PI * 1.1, Math.PI * 1.5); g.stroke();
      g.fillStyle = GOLD[1]; g.fillRect(18, 21, 12, 4);
      claws(g, 24, 14, 7); pearl(g, 24, 14, 7);
      g.fillStyle = '#fff'; for (const [x, y, s] of [[8, 8, 2], [40, 6, 2]]) { g.fillRect(x - s, y, s * 2 + 1, 1); g.fillRect(x, y - s, 1, s * 2 + 1); }
    } else weapon(g, kind);
    const o = document.createElement('canvas'); o.width = o.height = 96; const og = o.getContext('2d');
    og.imageSmoothingEnabled = false; og.drawImage(c, 0, 0, 96, 96);
    return o;
  }
  function tlIcon(kind) { return cache[kind] || (cache[kind] = draw(kind)); }
  const prev = window.Sprites && Sprites.itemIcon;
  if (prev) Sprites.itemIcon = function (icon) {
    if (typeof icon === 'string' && icon.startsWith('tl:')) return tlIcon(icon.slice(3));
    return prev.apply(this, arguments);
  };
  window.TlIcons = { icon: tlIcon };
})();
